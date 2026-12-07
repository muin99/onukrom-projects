import { EntityManager, LessThan, MoreThan } from 'typeorm';
import { TournamentRequest, TournamentStatus } from './tournament.entity.js';

function approvedOverlap(facilitySlug: string, startsAt: Date, endsAt: Date) {
  return { facilitySlug, status: TournamentStatus.Approved, approvedStartsAt: LessThan(endsAt), approvedEndsAt: MoreThan(startsAt) };
}

export function hasTournament(manager: EntityManager, facilitySlug: string, startsAt: Date, endsAt: Date) {
  return manager.getRepository(TournamentRequest).existsBy(approvedOverlap(facilitySlug, startsAt, endsAt));
}

export function tournamentWindows(manager: EntityManager, facilitySlug: string, startsAt: Date, endsAt: Date) {
  return manager.getRepository(TournamentRequest).find({
    where: approvedOverlap(facilitySlug, startsAt, endsAt),
    select: { approvedStartsAt: true, approvedEndsAt: true },
  });
}
