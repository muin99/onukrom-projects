import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, In, LessThan, MoreThan } from 'typeorm';
import { Booking, BookingStatus } from '../bookings/booking.entity.js';
import { FacilitiesService } from '../facilities/facilities.service.js';
import { date, Input, integer, phone, string, time, uuid } from '../input.js';
import { Slot } from '../slots/slot.entity.js';
import { localTime } from '../slots/slot-time.js';
import { hasTournament } from './tournament-availability.js';
import { TournamentRequest, TournamentStatus } from './tournament.entity.js';

function windowFrom(body: Input) {
  const day = date(body?.date);
  const startsAt = localTime(day, time(body.start));
  const endsAt = localTime(day, body.end === '24:00' || body.end === '00:00' ? 1440 : time(body.end));
  if (endsAt <= startsAt) throw new BadRequestException('Choose an end time after the start time.');
  return { startsAt, endsAt };
}

@Injectable()
export class TournamentsService {
  constructor(private readonly db: DataSource, private readonly facilities: FacilitiesService) {}

  async submit(body: Input) {
    const { startsAt, endsAt } = windowFrom(body);
    if (startsAt <= new Date()) throw new BadRequestException('Choose a tournament time in the future.');
    const facility = await this.facilities.get(string(body.facility, 'Facility', 45));
    if (!facility.visible) throw new NotFoundException('This facility is unavailable.');
    const repository = this.db.getRepository(TournamentRequest);
    const saved = await repository.save(repository.create({
      facilitySlug: facility.slug,
      title: string(body.title, 'Tournament name', 100),
      organizer: string(body.organizer, 'Organizer name', 100),
      phone: phone(body.phone),
      teams: integer(body.teams, 'Number of teams', 2, 256),
      details: body.details === undefined || body.details === '' ? '' : string(body.details, 'Details', 1200),
      requestedStartsAt: startsAt, requestedEndsAt: endsAt,
    }));
    return { id: saved.id, status: saved.status };
  }

  list() {
    return this.db.getRepository(TournamentRequest).find({ relations: { facility: true }, order: { createdAt: 'DESC' } });
  }

  async review(id: string, body: Input) {
    uuid(id);
    const status = body?.status;
    if (status !== TournamentStatus.Approved && status !== TournamentStatus.Rejected && status !== TournamentStatus.Cancelled) {
      throw new BadRequestException('Choose approve, decline, or release.');
    }

    return this.db.transaction(async manager => {
      const requests = manager.getRepository(TournamentRequest);
      const existing = await requests.findOneBy({ id });
      if (!existing) throw new NotFoundException('Tournament request was not found.');
      await this.facilities.get(existing.facilitySlug, manager, false, 'pessimistic_write');
      const request = await requests.findOneByOrFail({ id });
      if (request.status === status) return { status };
      if (status === TournamentStatus.Cancelled ? request.status !== TournamentStatus.Approved : request.status !== TournamentStatus.Pending) {
        throw new ConflictException('This request has already been reviewed.');
      }
      if (status === TournamentStatus.Approved) {
        const { startsAt, endsAt } = windowFrom(body);
        const now = new Date();
        if (startsAt <= now) throw new BadRequestException('Choose a tournament time in the future.');
        if (await hasTournament(manager, request.facilitySlug, startsAt, endsAt)) {
          throw new ConflictException('This time overlaps an approved tournament at this facility.');
        }
        const slots = await manager.getRepository(Slot).find({
          where: { facilitySlug: request.facilitySlug, startsAt: LessThan(endsAt), endsAt: MoreThan(startsAt) },
          select: { id: true }, order: { id: 'ASC' }, lock: { mode: 'pessimistic_write' },
        });
        if (slots.length) {
          const bookings = await manager.getRepository(Booking).find({
            where: { slotId: In(slots.map(slot => slot.id)), status: In([BookingStatus.Held, BookingStatus.Pending, BookingStatus.Accepted]) },
            order: { id: 'ASC' }, lock: { mode: 'pessimistic_write' },
          });
          if (bookings.some(booking => booking.status !== BookingStatus.Held || booking.expiresAt > new Date())) {
            throw new ConflictException('This time overlaps an active booking. Choose another time or a shorter window.');
          }
        }
        await requests.update(id, { status, approvedStartsAt: startsAt, approvedEndsAt: endsAt });
      } else {
        await requests.update(id, { status });
      }
      return { status };
    });
  }
}
