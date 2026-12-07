import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Booking, BookingStatus } from '../bookings/booking.entity.js';
import { databaseConflict, Input, integer, phone, string, uuid } from '../input.js';
import { Payment } from './payment.entity.js';

@Injectable()
export class PaymentsService {
  constructor(private readonly db: DataSource) {}

  async submit(id: string, accountId: string, body: Input) {
    uuid(id);
    const sender = phone(body.sender);
    const reference = string(body.reference, 'Transaction ID', 80, 4).toUpperCase();
    try {
      return await this.db.transaction(async manager => {
        const bookings = manager.getRepository(Booking);
        const payments = manager.getRepository(Payment);
        const booking = await bookings.findOne({ where: { id, accountId }, lock: { mode: 'pessimistic_write' } });
        if (!booking) throw new NotFoundException('Booking was not found.');
        const amount = integer(body.amount, 'Amount sent', booking.advance, booking.price);
        if ([BookingStatus.Pending, BookingStatus.Accepted].includes(booking.status) &&
            await payments.existsBy({ bookingId: id, sender, reference, amount })) {
          return { status: booking.status };
        }
        if (booking.status !== BookingStatus.Held || booking.expiresAt <= new Date()) throw new ConflictException('This reservation is no longer awaiting payment.');
        await payments.insert({ bookingId: id, method: booking.method, sender, reference, amount });
        await bookings.update(id, { status: BookingStatus.Pending });
        return { status: BookingStatus.Pending };
      });
    } catch (error) {
      databaseConflict(error, '23505', 'This transaction reference has already been submitted.');
    }
  }

  async review(id: string, adminId: string, body: Input) {
    uuid(id);
    const status = body.status;
    if (status !== BookingStatus.Accepted && status !== BookingStatus.Rejected) throw new BadRequestException('Choose accept or reject.');
    return this.db.transaction(async manager => {
      const bookings = manager.getRepository(Booking);
      const booking = await bookings.findOne({ where: { id }, lock: { mode: 'pessimistic_write' } });
      if (!booking) throw new NotFoundException('Booking was not found.');
      if (booking.status === status) return { status };
      if (booking.status !== BookingStatus.Pending) throw new ConflictException('Only pending payments can be reviewed.');
      await manager.getRepository(Payment).update(id, { reviewerId: adminId, reviewedAt: new Date() });
      await bookings.update(id, { status });
      return { status };
    });
  }
}
