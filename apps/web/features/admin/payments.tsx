'use client';

import { useEffect, useState } from 'react';
import { api, Booking, calendar, dhakaDate, errorMessage, hours, money, Notice, Status } from '../shared';
import { useAction } from './use-action';

function Review({ booking, refresh }: { booking: Booking; refresh: () => void }) {
  const action = useAction();
  return <article className="card">
    <div className="row booking-item"><div><h2>{booking.name}</h2><p className="muted">{calendar(dhakaDate(new Date(booking.startsAt)), { weekday: 'short', month: 'short', day: 'numeric' })} · {hours(booking.startsAt)} – {hours(booking.endsAt)}</p></div><Status status={booking.status}/></div>
    <dl className="payment-grid"><div><dt>Facility</dt><dd>{booking.facilityName}</dd></div><div><dt>Transfer reported</dt><dd>{money(booking.amount!)}</dd></div><div><dt>Minimum advance</dt><dd>{money(booking.advance)}</dd></div><div><dt>Payment method</dt><dd>{booking.method}</dd></div><div><dt>Transaction ID</dt><dd>{booking.reference}</dd></div><div><dt>Sender</dt><dd>{booking.sender}</dd></div><div><dt>Recipient</dt><dd>{booking.recipient}</dd></div><div><dt>Customer phone</dt><dd>{booking.phone || '—'}</dd></div></dl>
    {booking.couponCode && <p className="muted small mb-3">Coupon {booking.couponCode} · {money(booking.discount)} discount · {money(booking.price)} total</p>}
    {booking.status === 'pending' && <div className="review-actions">
      <button className="button primary" disabled={action.busy} onClick={() => review('accepted')}>Accept payment</button>
      <button className="button secondary reject" disabled={action.busy} onClick={() => review('rejected')}>Reject payment</button>
    </div>}
    {action.error && <Notice error>{action.error}</Notice>}
  </article>;

  function review(status: 'accepted' | 'rejected') {
    void action.run(async () => {
      await api('/admin/bookings/' + booking.id + '/payment', 'PATCH', { status });
      refresh();
      return 'Review saved.';
    });
  }
}

export function PaymentsPanel() {
  const [bookings, setBookings] = useState<Booking[]>();
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [all, setAll] = useState(false);
  useEffect(() => {
    let current = true;
    api<Booking[]>('/admin/bookings').then(result => { if (current) { setBookings(result); setError(''); } })
      .catch(error => { if (current) setError(errorMessage(error)); });
    return () => { current = false; };
  }, [revision]);
  const visible = bookings?.filter(booking => all || booking.status === 'pending');
  return <div className="stack">
    <div className="row"><h2>Manual transfers</h2><div className="tabs compact"><button aria-pressed={!all} onClick={() => setAll(false)}>Pending</button><button aria-pressed={all} onClick={() => setAll(true)}>All</button></div></div>
    {error ? <Notice error>{error}</Notice> : !visible ? <Notice>Loading transfers…</Notice> : visible.length === 0 ? <div className="card muted">No {all ? '' : 'pending '}transfers.</div> :
      visible.map(booking => <Review key={booking.id} booking={booking} refresh={() => setRevision(value => value + 1)}/>)}
  </div>;
}
