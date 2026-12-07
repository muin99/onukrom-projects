'use client';

import { useRef, useState } from 'react';
import { Banknote } from 'lucide-react';
import { api, calendar, dhakaDate, hours, money, Notice, read } from '../../shared';
import { Button } from '../../ui/button';
import { useAction } from '../use-action';
import type { CashBooking } from './finance-types';

export function CashEntry({ bookings, onSave }: { bookings: CashBooking[]; onSave: () => void }) {
  const [bookingId, setBookingId] = useState('');
  const pendingId = useRef('');
  const action = useAction();
  const booking = bookings.find(item => item.id === bookingId);
  return <section className="card admin-form">
    <div className="calendar-title"><span className="calendar-icon"><Banknote size={19}/></span><h2>Record cash received</h2></div>
    <p className="muted">Apply cash to a booking or record a standalone receipt for a walk-in or other income.</p>
    <form className="form" onChange={() => { pendingId.current = ''; }} onSubmit={event => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = new FormData(form);
      pendingId.current ||= crypto.randomUUID();
      const id = pendingId.current;
      void action.run(async () => {
        await api('/admin/finance/cash', 'POST', { id, bookingId: booking?.id, amount: Number(data.get('amount')), description: read(data, 'description') });
        form.reset(); pendingId.current = ''; setBookingId(''); onSave();
        return 'Cash recorded. Receipt ' + id.slice(0, 8).toUpperCase() + '.';
      });
    }}>
      <label>Apply to<select className="form-select" name="booking" value={bookingId} onChange={event => setBookingId(event.target.value)}>
        <option value="">Standalone cash receipt</option>
        {bookings.map(item => <option key={item.id} value={item.id}>
          {item.name} · {item.facility} · {calendar(dhakaDate(new Date(item.startsAt)), { month: 'short', day: 'numeric' })} {hours(item.startsAt)} · {money(item.balance)} due
        </option>)}
      </select></label>
      {booking && <p className="muted small">{money(booking.balance)} outstanding{booking.status === 'held' ? ' · Pay at least ' + money(booking.minimum) + ' to confirm' : ''}</p>}
      <div className="fields">
        <label>Cash received (৳)<input name="amount" type="number" min={booking?.minimum ?? 1} max={booking?.balance ?? 1000000} step={1} required/></label>
        <label>Description{booking ? ' (optional)' : ''}<input name="description" maxLength={200} placeholder="e.g. Walk-in badminton" required={!booking}/></label>
      </div>
      {(action.error || action.message) && <Notice error={Boolean(action.error)}>{action.error || action.message}</Notice>}
      <Button disabled={action.busy}>{action.busy ? 'Recording…' : 'Record cash payment'}</Button>
    </form>
  </section>;
}
