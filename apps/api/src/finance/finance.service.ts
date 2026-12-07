import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { And, DataSource, LessThan, MoreThan, MoreThanOrEqual } from 'typeorm';
import { Booking, BookingStatus } from '../bookings/booking.entity.js';
import { date, Input, integer, string, uuid } from '../input.js';
import { Payment } from '../payments/payment.entity.js';
import { localTime } from '../slots/slot-time.js';
import { cashTotals } from './booking-totals.js';
import { CashReceipt } from './cash-receipt.entity.js';

const dhaka = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' });

function monthWindow(value: unknown) {
  const period = value === undefined ? dhaka.format(new Date()).slice(0, 7) : string(value, 'Month', 7, 7);
  const first = date(period + '-01');
  const from = localTime(first, 0);
  const days = new Date(Date.UTC(Number(period.slice(0, 4)), Number(period.slice(5)), 0)).getUTCDate();
  return { period, from, to: new Date(+from + days * 86400000) };
}

@Injectable()
export class FinanceService {
  constructor(private readonly db: DataSource) {}

  async record(body: Input, adminId: string) {
    const id = uuid(body?.id);
    const bookingId = body.bookingId ? uuid(body.bookingId) : null;
    const amount = integer(body.amount, 'Cash amount', 1, 1000000);
    const note = typeof body.description === 'string' ? body.description.trim() : '';
    const description = note ? string(note, 'Description', 200) : bookingId ? 'Booking cash payment' : string(note, 'Description', 200);
    const sameReceipt = (receipt: CashReceipt) => {
      if (receipt.amount !== amount || receipt.bookingId !== bookingId || receipt.description !== description || receipt.recordedById !== adminId) {
        throw new ConflictException('This receipt number already exists.');
      }
      return { id: receipt.id, amount: receipt.amount };
    };
    try {
      return await this.db.transaction(async manager => {
        const receipts = manager.getRepository(CashReceipt);
        const bookings = manager.getRepository(Booking);
        const booking = bookingId ? await bookings.findOne({ where: { id: bookingId }, lock: { mode: 'pessimistic_write' } }) : null;
        const previous = await receipts.findOneBy({ id });
        if (previous) return sameReceipt(previous);
        if (bookingId && !booking) throw new NotFoundException('Booking was not found.');
        if (booking) {
          if (booking.status === BookingStatus.Pending) throw new ConflictException('Review the pending transfer before recording cash.');
          const held = booking.status === BookingStatus.Held && booking.expiresAt > new Date();
          if (!held && booking.status !== BookingStatus.Accepted) throw new ConflictException('This reservation is no longer eligible for payment.');
          const transfer = held ? null : await manager.getRepository(Payment).findOneBy({ bookingId: booking.id });
          const existingCash = (await cashTotals(manager, [booking.id])).get(booking.id) ?? 0;
          const balance = booking.price - (transfer?.amount ?? 0) - existingCash;
          if (held && amount < booking.advance) throw new BadRequestException('Cash must cover the minimum advance to confirm this reservation.');
          if (amount > balance) throw new BadRequestException('Cash exceeds the outstanding balance of ৳' + balance + '.');
          if (held) await bookings.update(booking.id, { status: BookingStatus.Accepted });
        }
        await receipts.insert({ id, bookingId, amount, description, recordedById: adminId });
        return { id, amount };
      });
    } catch (error) {
      if ((error as { code?: string } | null)?.code !== '23505') throw error;
      const receipt = await this.db.getRepository(CashReceipt).findOneBy({ id });
      if (!receipt) throw error;
      return sameReceipt(receipt);
    }
  }

  async bookingOptions() {
    const bookings = await this.db.getRepository(Booking).find({
      where: [{ status: BookingStatus.Accepted }, { status: BookingStatus.Held, expiresAt: MoreThan(new Date()) }],
      relations: { payment: true, account: true, slot: { facility: true } },
      order: { createdAt: 'DESC' },
    });
    const totals = await cashTotals(this.db.manager, bookings.map(booking => booking.id));
    return bookings.map(({ id, account, slot, price, advance, status, payment }) => ({
      id, name: account.name, facility: slot.facility.name, startsAt: slot.startsAt, status,
      balance: price - (payment?.amount ?? 0) - (totals.get(id) ?? 0),
      minimum: status === BookingStatus.Held ? advance : 1,
    })).filter(booking => booking.balance > 0);
  }

  async report(value: unknown) {
    const { period, from, to } = monthWindow(value);
    const receivedInMonth = And(MoreThanOrEqual(from), LessThan(to));
    const [cash, transfers, pendingTransfers] = await Promise.all([
      this.db.getRepository(CashReceipt).find({
        where: { recordedAt: receivedInMonth },
        relations: { recordedBy: true, booking: { slot: { facility: true } } },
      }),
      this.db.getRepository(Payment).find({
        where: { reviewedAt: receivedInMonth, booking: { status: BookingStatus.Accepted } },
        relations: { reviewer: true, booking: { slot: { facility: true } } },
      }),
      this.db.getRepository(Payment).find({
        select: { amount: true },
        where: { submittedAt: receivedInMonth, booking: { status: BookingStatus.Pending } },
      }),
    ]);
    const entries = [
      ...cash.map(receipt => ({
        id: receipt.id, method: 'cash', amount: receipt.amount, description: receipt.description,
        at: receipt.recordedAt, bookingId: receipt.bookingId, staff: receipt.recordedBy.name,
        facility: receipt.booking?.slot.facility.name ?? null,
      })),
      ...transfers.map(payment => ({
        id: payment.reference, method: 'transfer', amount: payment.amount, description: payment.method,
        at: payment.reviewedAt!, bookingId: payment.bookingId, staff: payment.reviewer?.name ?? null,
        facility: payment.booking.slot.facility.name,
      })),
    ].sort((a, b) => +b.at - +a.at);
    const daily = new Map<string, { cash: number; transfer: number }>();
    for (const entry of entries) {
      const day = dhaka.format(entry.at);
      const amounts = daily.get(day) ?? { cash: 0, transfer: 0 };
      if (entry.method === 'cash') amounts.cash += entry.amount;
      else amounts.transfer += entry.amount;
      daily.set(day, amounts);
    }
    const cashTotal = cash.reduce((sum, receipt) => sum + receipt.amount, 0);
    const transferTotal = transfers.reduce((sum, payment) => sum + payment.amount, 0);
    return { period, cashTotal, transferTotal, total: cashTotal + transferTotal, pendingTotal: pendingTransfers.reduce((sum, payment) => sum + payment.amount, 0),
      daily: Array.from(daily, ([day, amounts]) => ({ day, ...amounts })), entries };
  }
}
