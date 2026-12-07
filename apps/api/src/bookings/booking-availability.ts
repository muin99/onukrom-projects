import { FindOptionsWhere, In, MoreThan } from 'typeorm';
import { Booking, BookingStatus } from './booking.entity.js';

export function activeBookings(now: Date): FindOptionsWhere<Booking>[] {
  return [
    { status: In([BookingStatus.Pending, BookingStatus.Accepted]) },
    { status: BookingStatus.Held, expiresAt: MoreThan(now) },
  ];
}
