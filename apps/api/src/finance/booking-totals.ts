import { EntityManager, In } from 'typeorm';
import { CashReceipt } from './cash-receipt.entity.js';

export async function cashTotals(manager: EntityManager, bookingIds: string[]) {
  const totals = new Map<string, number>();
  if (!bookingIds.length) return totals;
  const receipts = await manager.getRepository(CashReceipt).find({
    select: { bookingId: true, amount: true }, where: { bookingId: In(bookingIds) },
  });
  for (const { bookingId, amount } of receipts) {
    if (bookingId) totals.set(bookingId, (totals.get(bookingId) ?? 0) + amount);
  }
  return totals;
}
