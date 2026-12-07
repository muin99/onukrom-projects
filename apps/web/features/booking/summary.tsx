'use client';

import Link from 'next/link';
import { ArrowRight, CalendarDays, Check, Clock3, LockKeyhole, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Account, api, calendar, Credentials, duration, errorMessage, hours, money, Notice, Reservation, Slot, Venue } from '../shared';
import { PaymentForm } from './payment-form';
import { CouponEntry, CouponQuote } from './coupon-entry';
import { Button } from '../ui/button';

export function Summary({ facilityName, slot, day, venue, account, onChange, onCheckout, onReset }: {
  facilityName: string; slot?: Slot; day: string; venue: Venue | null; account: Account | null; onChange: () => void;
  onCheckout: (active: boolean) => void; onReset: () => void;
}) {
  const [hold, setHold] = useState<Reservation | null>(null);
  const [credentials, setCredentials] = useState<Credentials | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [quote, setQuote] = useState<CouponQuote | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const price = quote?.price ?? slot?.price ?? 0;
  const advance = quote?.advance ?? slot?.advance ?? 0;
  return <aside id="booking-summary" className="card summary booking-ticket scroll-mt-4" aria-label="Booking summary">
    <header className="ticket-header"><span className="ticket-icon"><Ticket size={21}/></span><h2>{submitted ? 'Payment submitted' : hold ? 'Pay the advance' : 'Booking summary'}</h2></header>
    <div className="ticket-body">
    {credentials && <details className="credentials" open><summary>Save your new account details</summary>
      <p>Use these to sign in and track your bookings. Your password is shown once.</p>
      <div>Account ID <code>{credentials.login}</code></div><div>Password <code>{credentials.password}</code></div>
    </details>}
    {submitted ? <div className="done"><div className="brand-icon"><Check size={22}/></div><p>The venue will review your transfer. Your booking will show as pending until the admin confirms it.</p><Link className="button primary" href="/account">View my bookings <ArrowRight size={17}/></Link><Button variant="secondary" onClick={onReset}>Book another slot</Button></div> :
      hold ? <><PaymentForm reservation={hold} onSubmitted={() => { setSubmitted(true); onChange(); }} onExpired={onReset}/><Link href="/account">View reservation in My bookings</Link></> :
      slot ? <>
        <div className="summary-info"><strong>{facilityName}</strong><div><CalendarDays size={17}/>{calendar(day, { weekday: 'long', month: 'long', day: 'numeric' })}</div><div><Clock3 size={17}/>{hours(slot.startsAt)} – {hours(slot.endsAt)} · {duration(slot)} min</div></div>
        <dl className="cost">
          <div><dt>Slot price</dt><dd>{money(quote?.subtotal ?? slot.price)}</dd></div>
          {quote && <><div className="coupon-discount"><dt>Coupon discount</dt><dd>−{money(quote.discount)}</dd></div><div><dt>Total after discount</dt><dd>{money(price)}</dd></div></>}
          <div className="advance-cost"><dt>Minimum advance</dt><dd>{money(advance)}</dd></div>
          <div><dt>Balance if you pay the minimum</dt><dd>{money(price - advance)}</dd></div>
        </dl>
        <CouponEntry slotId={slot.id} quote={quote} onChange={next => { setQuote(next); setError(''); }} onChecking={setCheckingCoupon}/>
        <form className="form" onSubmit={async event => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setBusy(true); setError(''); onCheckout(true);
          try {
            const result = await api<{ booking: Reservation; guest: Credentials | null }>('/bookings', 'POST', { slotId: slot.id, name: data.get('name'), phone: data.get('phone'), couponCode: quote?.couponCode });
            setHold(result.booking); setCredentials(result.guest); onChange();
          } catch (error) { setError(errorMessage(error)); onCheckout(false); onChange(); }
          finally { setBusy(false); }
        }}>
          {!account && <><label>Full name<input name="name" required autoComplete="name" /></label><label>Mobile number<input name="phone" required type="tel" autoComplete="tel" /></label></>}
          {error && <Notice error>{error}</Notice>}
          {venue && !venue.paymentsReady && <Notice>Online booking opens once the venue adds its payment number.</Notice>}
          <Button disabled={busy || checkingCoupon || !venue?.paymentsReady}>{busy ? 'Reserving…' : 'Continue to payment'}<ArrowRight size={17}/></Button>
          {!account && <p className="muted small">Already have an account? <Link href="/account">Sign in</Link></p>}
        </form>
      </> : <div className="summary-empty"><span className="empty-icon"><CalendarDays size={25}/></span><strong>No slot selected</strong><p>Choose an available time to see your price and minimum advance.</p></div>}
      <div className="summary-note"><LockKeyhole size={15}/> Payments are verified by the venue.</div>
    </div>
  </aside>;
}
