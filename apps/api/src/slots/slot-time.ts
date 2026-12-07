import { BadRequestException } from '@nestjs/common';
import { date, integer, time } from '../input.js';

export const dayMs = 86400000;
export const localTime = (day: string, minutes: number) => new Date(Date.parse(day + 'T00:00:00+06:00') + minutes * 60000);
const courtTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export function localMinutes(value: Date) {
  return time(courtTime.format(value));
}

export function dateRange(from: unknown, to: unknown) {
  const start = date(from);
  const end = date(to ?? from);
  const days = (Date.parse(end) - Date.parse(start)) / dayMs;
  if (days < 0 || days > 90) throw new BadRequestException('Choose a date range of up to 91 days.');
  return { start, end, days };
}

export function priceOverride(price: unknown) {
  return price == null ? null : integer(price, 'Slot price', 1, 1000000);
}
