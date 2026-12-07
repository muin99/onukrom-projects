export interface Receipt {
  id: string;
  method: 'cash' | 'transfer';
  amount: number;
  description: string;
  at: string;
  bookingId: string | null;
  staff: string | null;
  facility: string | null;
}

export interface FinanceReport {
  period: string;
  cashTotal: number;
  transferTotal: number;
  total: number;
  pendingTotal: number;
  daily: { day: string; cash: number; transfer: number }[];
  entries: Receipt[];
}

export interface CashBooking {
  id: string;
  name: string;
  facility: string;
  startsAt: string;
  status: 'held' | 'accepted';
  balance: number;
  minimum: number;
}
