'use client';

import { useEffect, useState } from 'react';
import { Clock3, Copy } from 'lucide-react';
import { api, errorMessage, money, Notice, Reservation, hours } from '../shared';
import { Button } from '../ui/button';

export function PaymentForm({ reservation, onSubmitted, onExpired }: { reservation: Reservation; onSubmitted: () => void; onExpired?: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);
  const seconds = Math.max(0, Math.ceil((Date.parse(reservation.expiresAt) - now) / 1000));
  const simulated = reservation.method === 'Simulated transfer';
  return <>
    <div className="transfer">
      <strong>{reservation.facilityName}</strong>
      {simulated ? <Notice>Practice payment only. Do not send money. Enter a fictional sender number and transaction ID below.</Notice> : <>
      <div className="row"><div><small>{reservation.method} · Send money</small><strong>{reservation.recipient}</strong></div>
        <button type="button" className="icon-button" aria-label="Copy payment number" onClick={async () => {
          try { await navigator.clipboard.writeText(reservation.recipient); setCopied(true); }
          catch { setCopied(false); }
        }}><Copy size={17}/></button></div>
      {copied && <small role="status">Number copied</small>}</>}
      {reservation.couponCode && <div className="row"><span>{reservation.couponCode} saved {money(reservation.discount)}</span><strong>{money(reservation.price)} total</strong></div>}
      <div className="row"><span>Minimum advance</span><strong>{money(reservation.advance)}</strong></div>
    </div>
    {seconds === 0 ? <div className="stack"><Notice error>This hold has expired. Check availability and choose a new slot.</Notice>{onExpired && <Button variant="secondary" onClick={onExpired}>Choose a new slot</Button>}</div> :
      <><p className="hold-time"><Clock3 size={15}/> Held for {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')} (until {hours(reservation.expiresAt)})</p>
      <form className="form" onSubmit={async event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setBusy(true); setError('');
        try {
          await api('/bookings/' + reservation.id + '/payment', 'POST', { sender: data.get('sender'), reference: data.get('reference'), amount: Number(data.get('amount')) });
          onSubmitted();
        } catch (error) { setError(errorMessage(error)); }
        finally { setBusy(false); }
      }}>
        <label>Sender mobile number<input name="sender" required type="tel" placeholder="01XXXXXXXXX"/></label>
        <label>Transaction ID<input name="reference" required minLength={4} maxLength={80} placeholder="e.g. A1B2C3D4"/></label>
        <label>Amount sent (৳)<input name="amount" type="number" min={reservation.advance} max={reservation.price} defaultValue={reservation.advance} required/></label>
        {error && <Notice error>{error}</Notice>}
        <Button disabled={busy}>{busy ? 'Submitting…' : 'Submit payment for review'}</Button>
      </form></>}
  </>;
}
