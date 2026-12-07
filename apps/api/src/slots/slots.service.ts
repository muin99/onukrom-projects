import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { And, DataSource, In, LessThan, MoreThan, MoreThanOrEqual, Not } from 'typeorm';
import { activeBookings } from '../bookings/booking-availability.js';
import { Booking } from '../bookings/booking.entity.js';
import { date, databaseConflict, Input, integer, time, uuid } from '../input.js';
import { VenueService } from '../venue/venue.service.js';
import { Slot } from './slot.entity.js';
import { dateRange, dayMs, localMinutes, localTime, priceOverride } from './slot-time.js';
import { FacilitiesService } from '../facilities/facilities.service.js';
import { tournamentWindows } from '../tournaments/tournament-availability.js';

@Injectable()
export class SlotsService {
  constructor(private readonly db: DataSource, private readonly venue: VenueService, private readonly facilities: FacilitiesService) {}

  async list(from: unknown, to: unknown, slug: unknown, admin = false) {
    const { start, end } = dateRange(from, to);
    const now = new Date();
    const facility = await this.facilities.get(slug, this.db.manager, !admin);
    const [slots, settings, tournaments] = await Promise.all([
      this.db.getRepository(Slot).find({
        where: { facilitySlug: facility.slug, startsAt: And(MoreThanOrEqual(localTime(start, 0)), LessThan(localTime(end, 1440))), ...(admin ? {} : { enabled: true }) },
        order: { startsAt: 'ASC' },
      }),
      this.venue.settings(),
      tournamentWindows(this.db.manager, facility.slug, localTime(start, 0), localTime(end, 1440)),
    ]);
    const ids = In(slots.map(slot => slot.id));
    const reserved = await this.db.getRepository(Booking).find({
      select: { slotId: true }, where: activeBookings(now).map(where => ({ ...where, slotId: ids })),
    });
    const reservedIds = new Set(reserved.map(booking => booking.slotId));
    return slots.map(({ id, startsAt, endsAt, enabled, price: override }) => {
      const price = override ?? facility.price ?? settings.price;
      const tournament = tournaments.some(window => window.approvedStartsAt! < endsAt && window.approvedEndsAt! > startsAt);
      const status = !enabled ? 'closed' : startsAt <= now ? 'past' : reservedIds.has(id) ? 'reserved' : tournament ? 'tournament' : 'available';
      return { id, startsAt, endsAt, price, advance: Math.min(price, facility.advance ?? settings.advance), status, ...(admin ? { enabled, priceOverride: override } : {}) };
    });
  }

  async generate(body: Input) {
    const { start, days } = dateRange(body.from, body.to);
    const begin = time(body.start);
    const end = body.end === '24:00' ? 1440 : time(body.end);
    const facility = await this.facilities.get(body.facility);
    const duration = body.duration == null ? facility.duration ?? (await this.venue.settings()).duration : integer(body.duration, 'Duration', 15, 480);
    if (end - begin < duration) throw new BadRequestException('The time window must fit at least one slot.');
    const weekdays = body.weekdays;
    if (weekdays !== undefined && (!Array.isArray(weekdays) || !weekdays.length || weekdays.some(day => !Number.isInteger(day) || day < 0 || day > 6))) {
      throw new BadRequestException('Select valid weekdays.');
    }
    const price = priceOverride(body.price);
    const slots: Pick<Slot, 'startsAt' | 'endsAt' | 'price' | 'facilitySlug'>[] = [];
    const now = new Date();
    for (let offset = 0; offset <= days; offset++) {
      const calendar = new Date(Date.parse(start) + offset * dayMs);
      if (Array.isArray(weekdays) && !weekdays.includes(calendar.getUTCDay())) continue;
      const day = calendar.toISOString().slice(0, 10);
      for (let minute = begin; minute + duration <= end; minute += duration) {
        const startsAt = localTime(day, minute);
        if (startsAt > now) slots.push({ startsAt, endsAt: localTime(day, minute + duration), price, facilitySlug: facility.slug });
      }
    }
    if (!slots.length) throw new BadRequestException('The selected window contains no future slots.');
    try {
      await this.db.getRepository(Slot).insert(slots);
      return { count: slots.length };
    } catch (error) {
      databaseConflict(error, '23P01', 'The schedule overlaps an existing slot. No slots were created.');
    }
  }

  async update(id: string, body: Input) {
    uuid(id);
    const day = date(body.date);
    const startsAt = localTime(day, time(body.start));
    const endsAt = new Date(+startsAt + integer(body.duration, 'Duration', 15, 480) * 60000);
    if (endsAt > localTime(day, 1440) || startsAt <= new Date()) throw new BadRequestException('Select a future time window within the same day.');
    const enabled = body.enabled;
    if (typeof enabled !== 'boolean') throw new BadRequestException('Specify whether the slot is open.');
    const price = priceOverride(body.price);
    try {
      return await this.db.transaction(async manager => {
        const repository = manager.getRepository(Slot);
        const target = await repository.findOneBy({ id });
        if (!target) throw new NotFoundException('Slot was not found.');
        const affected = await repository.find({
          where: [{ id }, { id: Not(id), facilitySlug: target.facilitySlug, startsAt: LessThan(endsAt), endsAt: MoreThan(startsAt) }],
          order: { id: 'ASC' },
          lock: { mode: 'pessimistic_write' },
        });
        const slot = affected.find(candidate => candidate.id === id);
        if (!slot) throw new NotFoundException('Slot was not found.');
        const timeChanged = +slot.startsAt !== +startsAt || +slot.endsAt !== +endsAt;
        const replaced = timeChanged ? affected.filter(candidate => candidate.id !== id) : [];
        if (timeChanged || slot.enabled !== enabled) {
          const now = new Date();
          if (slot.startsAt <= now || startsAt <= now || replaced.some(candidate => candidate.startsAt <= now)) {
            throw new ConflictException('An edit cannot change a slot that has already started.');
          }
          const reserved = await manager.getRepository(Booking).find({
            select: { slotId: true },
            where: activeBookings(now).map(where => ({ ...where, slotId: In([id, ...replaced.map(candidate => candidate.id)]) })),
          });
          if (reserved.some(booking => booking.slotId === id)) {
            throw new ConflictException('This slot has an active booking. Its timing and availability are locked.');
          }
          if (reserved.length) {
            throw new ConflictException('The requested time overlaps a slot with an active booking. No slots were changed.');
          }
        }
        if (replaced.length) await repository.softDelete({ id: In(replaced.map(candidate => candidate.id)) });
        await repository.update(id, { startsAt, endsAt, price, enabled });
        return { updated: true, removedCount: replaced.length };
      });
    } catch (error) {
      databaseConflict(error, '23P01', 'The schedule changed while saving. Refresh the schedule and try again.');
    }
  }

  async bulkPrice(body: Input) {
    const price = priceOverride(body.price);
    return this.updateRange(body, { price });
  }

  async bulkDuration(body: Input) {
    const duration = integer(body.duration, 'Duration', 15, 480);
    try {
      return await this.updateRange(body, { duration });
    } catch (error) {
      databaseConflict(error, '23P01', 'The new duration would overlap another slot. No durations were changed.');
    }
  }

  private async updateRange(body: Input, change: { price: number | null } | { duration: number }) {
    const { start, end } = dateRange(body.from, body.to);
    const facility = await this.facilities.get(body.facility);
    const begin = body.start ? time(body.start) : 0;
    const finish = body.end ? time(body.end) : 1440;
    if (finish <= begin) throw new BadRequestException('End time must follow start time.');
    return this.db.transaction(async manager => {
      const repository = manager.getRepository(Slot);
      const slots = await repository.find({
        where: { facilitySlug: facility.slug, startsAt: And(MoreThanOrEqual(localTime(start, 0)), LessThan(localTime(end, 1440)), MoreThan(new Date())) },
        order: { id: 'ASC' }, lock: { mode: 'pessimistic_write' },
      });
      const selected = slots.filter(slot => {
        const minutes = localMinutes(slot.startsAt);
        return minutes >= begin && minutes < finish;
      });
      if ('price' in change) {
        if (selected.length) await repository.update({ id: In(selected.map(slot => slot.id)) }, { price: change.price });
        return { count: selected.length };
      }
      const changed = selected.filter(slot => +slot.endsAt - +slot.startsAt !== change.duration * 60000);
      if (!changed.length) return { count: 0 };
      if (changed.some(slot => localMinutes(slot.startsAt) + change.duration > 1440)) {
        throw new BadRequestException('The new duration must keep each slot within the same day.');
      }
      const ids = In(changed.map(slot => slot.id));
      if (await manager.getRepository(Booking).exists({
        where: activeBookings(new Date()).map(where => ({ ...where, slotId: ids })),
      })) throw new ConflictException('The selection includes an active booking. No durations were changed.');
      for (const slot of changed) slot.endsAt = new Date(+slot.startsAt + change.duration * 60000);
      await repository.save(changed, { chunk: 100 });
      return { count: changed.length };
    });
  }
}
