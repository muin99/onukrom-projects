import { BadRequestException } from '@nestjs/common';
import { time } from '../input.js';
import { localMinutes } from '../slots/slot-time.js';

export interface KickoffWindow {
  from: string;
  before: string | null;
}

export function parseKickoffSchedule(value: unknown): KickoffWindow[] {
  if (!Array.isArray(value) || value.length > 24) {
    throw new BadRequestException('Set up to 24 daily kickoff times or ranges.');
  }
  return value.map(row => {
    if (!row || typeof row !== 'object') throw new BadRequestException('Enter a kickoff time for each row.');
    const from = typeof row.from === 'string' ? row.from.trim() : row.from;
    const start = time(from);
    const before = typeof row.before === 'string' ? row.before.trim() : row.before;
    if (before === '' || before == null) return { from, before: null };
    const end = time(before);
    if (end <= start) throw new BadRequestException('The end of a kickoff range must be after its start.');
    return { from, before };
  });
}

export function allowsKickoff(schedule: KickoffWindow[], startsAt: Date): boolean {
  if (!schedule.length) return true;
  const kickoff = localMinutes(startsAt);
  return schedule.some(({ from, before }) => {
    const start = time(from);
    return before === null ? kickoff === start : kickoff >= start && kickoff < time(before);
  });
}
