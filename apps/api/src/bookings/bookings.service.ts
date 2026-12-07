import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { DataSource, In, LessThanOrEqual, Not } from 'typeorm';
import { AuthService, Request, Response } from '../auth/auth.service.js';
import { Input, phone, string, uuid } from '../input.js';
import { Slot } from '../slots/slot.entity.js';
import { VenueService } from '../venue/venue.service.js';
import { CouponsService } from '../coupons/coupons.service.js';
import { FacilitiesService } from '../facilities/facilities.service.js';
import { hasTournament } from '../tournaments/tournament-availability.js';
import { cashTotals } from '../finance/booking-totals.js';
import { Booking, BookingStatus } from './booking.entity.js';

@Injectable()
export class BookingsService {
  constructor(private readonly db: DataSource, private readonly auth: AuthService, private readonly venue: VenueService, private readonly coupons: CouponsService, private readonly facilities: FacilitiesService) {}

  async hold(body: Input, request: Request, response: Response) {
    const slotId = uuid(body.slotId);
    const signedIn = await this.auth.current(request);
    const result = await this.db.transaction(async manager => {
      const slots = manager.getRepository(Slot);
      const scheduled = await slots.findOneBy({ id: slotId, enabled: true });
      if (!scheduled) throw new ConflictException('This slot is no longer available.');
      const facility = await this.facilities.get(scheduled.facilitySlug, manager, true, 'pessimistic_read');
      const slot = await slots.findOne({ where: { id: slotId }, lock: { mode: 'pessimistic_write' } });
      const now = new Date();
      if (!slot?.enabled || slot.startsAt <= now) throw new ConflictException('This slot is no longer available.');
      if (await hasTournament(manager, facility.slug, slot.startsAt, slot.endsAt)) {
        throw new ConflictException('This slot is reserved for a tournament.');
      }
      const repository = manager.getRepository(Booking);
      await repository.update({ slotId, status: BookingStatus.Held, expiresAt: LessThanOrEqual(now) }, { status: BookingStatus.Expired });
      if (await repository.existsBy({ slotId, status: In([BookingStatus.Held, BookingStatus.Pending, BookingStatus.Accepted]) })) {
        throw new ConflictException('Someone has already reserved this slot. Choose another time.');
      }
      const settings = await this.venue.settings(manager);
      const { method, recipient } = this.venue.paymentInstructions(settings);
      if (!recipient) throw new BadRequestException('Online booking opens once the venue configures payment details.');
      const subtotal = slot.price ?? facility.price ?? settings.price;
      const promotion = body.couponCode == null || body.couponCode === ''
        ? { couponId: null, couponCode: null, discount: 0 }
        : await this.coupons.quote(body.couponCode, subtotal, slot.startsAt, manager);
      const { couponCode, discount } = promotion;
      const price = subtotal - discount;
      const advance = Math.min(price, facility.advance ?? settings.advance);
      const guest = signedIn ? null : await this.auth.createGuest(manager, string(body.name, 'Name'), phone(body.phone));
      const account = signedIn ?? guest!.account;
      const expiresAt = new Date(Math.min(+now + 15 * 60000, +slot.startsAt));
      const saved = await repository.save(repository.create({ slotId, accountId: account.id, price, advance, method, recipient, expiresAt, ...promotion }));
      const token = guest ? await this.auth.issue(manager, account.id) : null;
      return { booking: { id: saved.id, expiresAt, price, advance, method, recipient, couponCode, discount, facilityName: facility.name }, guest, token };
    });
    if (result.token) this.auth.attachSession(response, result.token);
    return { booking: result.booking, guest: result.guest && { login: result.guest.account.login, password: result.guest.password } };
  }

  async list(accountId?: string) {
    const admin = accountId === undefined;
    const entries = await this.db.getRepository(Booking).find({
      where: admin ? { status: Not(In([BookingStatus.Held, BookingStatus.Expired])) } : { accountId },
      withDeleted: true,
      relations: { slot: { facility: true }, payment: true, account: admin },
      order: { createdAt: 'DESC' },
    });
    const records = admin ? entries.filter(entry => entry.payment) : entries;
    const received = await cashTotals(this.db.manager, records.map(record => record.id));
    const now = new Date();
    return records.map(({ id, price, advance, method, recipient, expiresAt, status, slot, payment, account, couponCode, discount }) => ({
      id, price, advance, method, recipient, expiresAt, couponCode, discount,
      facilityName: slot.facility.name,
      status: status === BookingStatus.Held && expiresAt <= now ? BookingStatus.Expired : status,
      startsAt: slot.startsAt, endsAt: slot.endsAt,
      amount: payment?.amount ?? null, sender: payment?.sender ?? null, reference: payment?.reference ?? null,
      totalReceived: (received.get(id) ?? 0) + (status === BookingStatus.Accepted ? payment?.amount ?? 0 : 0),
      submittedAt: payment?.submittedAt ?? null, reviewedAt: payment?.reviewedAt ?? null,
      ...(admin ? { name: account.name, phone: account.phone } : {}),
    }));
  }
}
