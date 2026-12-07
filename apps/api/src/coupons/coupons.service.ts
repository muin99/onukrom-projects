import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager, In } from 'typeorm';
import { activeBookings } from '../bookings/booking-availability.js';
import { Booking } from '../bookings/booking.entity.js';
import { date, databaseConflict, Input, integer, string, uuid } from '../input.js';
import { Slot } from '../slots/slot.entity.js';
import { VENUE, VenueService } from '../venue/venue.service.js';
import { Coupon, DiscountType } from './coupon.entity.js';
import { allowsKickoff, parseKickoffSchedule } from './kickoff-schedule.js';
import { FacilitiesService } from '../facilities/facilities.service.js';
import { hasTournament } from '../tournaments/tournament-availability.js';

const calendar = new Intl.DateTimeFormat('en-CA', { timeZone: VENUE.timezone, year: 'numeric', month: '2-digit', day: '2-digit' });

function normalizeCode(value: unknown) {
  const code = string(value, 'Coupon code', 24, 3).toUpperCase();
  if (!/^[A-Z0-9-]+$/.test(code)) throw new BadRequestException('Use letters, numbers, and hyphens in the coupon code.');
  return code;
}

function fields(body: Input) {
  const type = body?.type;
  if (type !== DiscountType.Fixed && type !== DiscountType.Percentage) throw new BadRequestException('Choose a discount type.');
  const startsOn = body.startsOn == null || body.startsOn === '' ? null : date(body.startsOn);
  const endsOn = body.endsOn == null || body.endsOn === '' ? null : date(body.endsOn);
  if (startsOn && endsOn && endsOn < startsOn) throw new BadRequestException('End date must be on or after the start date.');
  if (typeof body.enabled !== 'boolean') throw new BadRequestException('Specify whether the coupon is enabled.');
  return {
    code: normalizeCode(body.code), type, enabled: body.enabled, startsOn, endsOn,
    value: integer(body.value, 'Discount', 1, type === DiscountType.Percentage ? 100 : 1000000),
    minimumSpend: integer(body.minimumSpend ?? 0, 'Minimum spend', 0, 1000000),
    usageLimit: body.usageLimit == null ? null : integer(body.usageLimit, 'Usage limit', 1, 1000000),
    ...(body.kickoffSchedule === undefined ? {} : { kickoffSchedule: parseKickoffSchedule(body.kickoffSchedule) }),
  };
}

@Injectable()
export class CouponsService {
  constructor(private readonly db: DataSource, private readonly venue: VenueService, private readonly facilities: FacilitiesService) {}

  async list() {
    const coupons = await this.db.getRepository(Coupon).find({ order: { code: 'ASC' } });
    if (!coupons.length) return [];
    const ids = In(coupons.map(coupon => coupon.id));
    const bookings = await this.db.getRepository(Booking).find({
      select: { couponId: true },
      where: activeBookings(new Date()).map(condition => ({ ...condition, couponId: ids })),
    });
    const counts = new Map<string, number>();
    for (const { couponId } of bookings) {
      if (couponId) counts.set(couponId, (counts.get(couponId) ?? 0) + 1);
    }
    return coupons.map(coupon => ({ ...coupon, inUse: counts.get(coupon.id) ?? 0 }));
  }

  async save(body: Input, id?: string) {
    const data = fields(body);
    const repository = this.db.getRepository(Coupon);
    try {
      if (!id) return await repository.save(repository.create(data));
      const result = await repository.update(uuid(id), data);
      if (!result.affected) throw new NotFoundException('Coupon was not found.');
      return { updated: true };
    } catch (error) {
      databaseConflict(error, '23505', 'A coupon with this code already exists.');
    }
  }

  async preview(body: Input) {
    const slot = await this.db.getRepository(Slot).findOneBy({ id: uuid(body?.slotId), enabled: true });
    if (!slot || slot.startsAt <= new Date()) throw new BadRequestException('This slot is no longer available.');
    if (await hasTournament(this.db.manager, slot.facilitySlug, slot.startsAt, slot.endsAt)) {
      throw new BadRequestException('This slot is reserved for a tournament.');
    }
    if (await this.db.getRepository(Booking).exists({ where: activeBookings(new Date()).map(condition => ({ ...condition, slotId: slot.id })) })) {
      throw new BadRequestException('This slot is already reserved.');
    }
    const settings = await this.venue.settings();
    const facility = await this.facilities.get(slot.facilitySlug, this.db.manager, true);
    const subtotal = slot.price ?? facility.price ?? settings.price;
    const { couponCode, discount } = await this.quote(body.code, subtotal, slot.startsAt);
    const price = subtotal - discount;
    return { couponCode, discount, subtotal, price, advance: Math.min(price, facility.advance ?? settings.advance) };
  }

  async quote(code: unknown, subtotal: number, kickoff: Date, transaction?: EntityManager) {
    const couponCode = normalizeCode(code);
    const manager = transaction ?? this.db.manager;
    const coupon = await manager.getRepository(Coupon).findOne({
      where: { code: couponCode },
      lock: transaction ? { mode: 'pessimistic_write' } : undefined,
    });
    const now = new Date();
    const today = calendar.format(now);
    if (!coupon?.enabled || (coupon.startsOn && today < coupon.startsOn) || (coupon.endsOn && today > coupon.endsOn)) {
      throw new BadRequestException('This coupon is unavailable.');
    }
    if (!allowsKickoff(coupon.kickoffSchedule, kickoff)) {
      throw new BadRequestException('This coupon is unavailable for the selected kickoff time.');
    }
    if (subtotal < coupon.minimumSpend) throw new BadRequestException('This coupon requires a slot price of at least ৳' + coupon.minimumSpend + '.');
    if (coupon.usageLimit !== null) {
      const count = await manager.getRepository(Booking).count({
        where: activeBookings(now).map(condition => ({ ...condition, couponId: coupon.id })),
      });
      if (count >= coupon.usageLimit) throw new BadRequestException('This coupon has reached its usage limit.');
    }
    const amount = coupon.type === DiscountType.Fixed ? coupon.value : Math.floor(subtotal * coupon.value / 100);
    const discount = Math.min(amount, subtotal - 1);
    if (discount < 1) throw new BadRequestException('This coupon does not reduce the price of this slot.');
    return { couponId: coupon.id, couponCode, discount };
  }
}
