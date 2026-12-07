'use client';

import { useState } from 'react';
import { Tag } from 'lucide-react';
import { api, errorMessage, money, Notice } from '../shared';
import { Button } from '../ui/button';

export interface CouponQuote { couponCode: string; discount: number; subtotal: number; price: number; advance: number }

export function CouponEntry({ slotId, quote, onChange, onChecking }: {
  slotId: string; quote: CouponQuote | null; onChange: (quote: CouponQuote | null) => void; onChecking: (checking: boolean) => void;
}) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  return <details className="coupon-entry" open={quote ? true : undefined}>
    <summary><Tag size={16}/>{quote ? quote.couponCode + ' applied' : 'Have a coupon?'}</summary>
    {quote ? <div className="row"><strong>You save {money(quote.discount)}</strong><Button variant="secondary" type="button" onClick={() => onChange(null)}>Remove</Button></div> :
      <form className="form" onSubmit={async event => {
        event.preventDefault();
        const code = new FormData(event.currentTarget).get('code');
        setBusy(true); onChecking(true); setError('');
        try { onChange(await api<CouponQuote>('/coupons/preview', 'POST', { slotId, code })); }
        catch (error) { setError(errorMessage(error)); }
        finally { setBusy(false); onChecking(false); }
      }}>
        <div className="coupon-input">
          <input name="code" className="uppercase" aria-label="Coupon code" placeholder="Enter code" maxLength={24} required/>
          <Button variant="secondary" disabled={busy}>{busy ? 'Checking…' : 'Apply'}</Button>
        </div>
        {error && <Notice error>{error}</Notice>}
      </form>}
  </details>;
}
