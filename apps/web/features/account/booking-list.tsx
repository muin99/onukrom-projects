'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, CalendarDays, History } from 'lucide-react';
import { Booking, calendar, dhakaDate, hours, money, Notice, Status } from '../shared';
import { PaymentForm } from '../booking/payment-form';

export function BookingList({ bookings, onPayment }: { bookings?: Booking[]; onPayment: () => void }) {
  const [tab, setTab] = useState<'upcoming' | 'history'>('upcoming');
  if (!bookings) return <Notice>Loading booking history…</Notice>;
  const now = Date.now();
  const isUpcoming = (booking: Booking) => Date.parse(booking.endsAt) > now && !['rejected', 'expired'].includes(booking.status);
  const upcoming = bookings.filter(isUpcoming).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const history = bookings.filter(booking => !isUpcoming(booking)).sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));
  const visible = tab === 'upcoming' ? upcoming : history;

  return <section aria-label="Bookings" className="stack">
    <div className="tabs compact" role="group" aria-label="Booking views">
      <button aria-pressed={tab === 'upcoming'} onClick={() => setTab('upcoming')}><CalendarDays size={16}/> Upcoming ({upcoming.length})</button>
      <button aria-pressed={tab === 'history'} onClick={() => setTab('history')}><History size={16}/> Booking history ({history.length})</button>
    </div>
    {visible.length === 0 ? <section className="card booking-empty">
      <h2>{tab === 'upcoming' ? 'No upcoming bookings' : 'No previous bookings yet'}</h2>
      {tab === 'upcoming' && <Link className="button primary" href="/#schedule">Find a slot <ArrowRight size={17}/></Link>}
    </section> : visible.map(booking => <article className="card booking-record" key={booking.id}>
      <div className="row booking-item"><div>
        <h2>{calendar(dhakaDate(new Date(booking.startsAt)), { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</h2>
        <p>{booking.facilityName} · {hours(booking.startsAt)} – {hours(booking.endsAt)} · {money(booking.price)}</p>
      </div><Status status={booking.status}/></div>
      {booking.couponCode && <p className="muted small">Coupon {booking.couponCode} · {money(booking.discount)} saved</p>}
      {booking.reference && booking.amount !== null && booking.status !== 'accepted' && <p className="muted small">Transfer {booking.reference} · {money(booking.amount)} reported</p>}
      {booking.status === 'accepted' && <p className="muted small">{money(booking.totalReceived)} received · {money(booking.price - booking.totalReceived)} remaining</p>}
      {tab === 'upcoming' && booking.status === 'held' && <details><summary>Complete manual payment</summary><PaymentForm reservation={booking} onSubmitted={onPayment}/></details>}
    </article>)}
  </section>;
}
