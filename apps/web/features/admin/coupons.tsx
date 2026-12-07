'use client';

import { useEffect, useState } from 'react';
import { Tag } from 'lucide-react';
import { api, errorMessage, money, Notice, optionalNumber, read } from '../shared';
import { Button } from '../ui/button';
import { useAction } from './use-action';
import { CouponKickoffs, KickoffWindow } from './coupon-kickoffs';

interface Coupon {
  id: string;
  code: string;
  type: 'fixed' | 'percentage';
  value: number;
  minimumSpend: number;
  usageLimit: number | null;
  startsOn: string | null;
  endsOn: string | null;
  kickoffSchedule: KickoffWindow[];
  enabled: boolean;
  inUse: number;
}

function CouponForm({ coupon, onSave }: { coupon?: Coupon; onSave: () => void }) {
  const [type, setType] = useState<Coupon['type']>(coupon?.type ?? 'fixed');
  const [kickoffs, setKickoffs] = useState(() => (coupon?.kickoffSchedule ?? []).map((row, index) => ({ ...row, id: index + 1 })));
  const action = useAction();
  return <form className="form" onSubmit={event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    void action.run(async () => {
      await api(coupon ? '/admin/coupons/' + coupon.id : '/admin/coupons', coupon ? 'PUT' : 'POST', {
        code: read(data, 'code'), type, value: Number(data.get('value')), minimumSpend: optionalNumber(data, 'minimumSpend') ?? 0,
        usageLimit: optionalNumber(data, 'usageLimit'), startsOn: read(data, 'startsOn'), endsOn: read(data, 'endsOn'), enabled: data.has('enabled'),
        kickoffSchedule: kickoffs.map(({ from, before }) => ({ from, before })),
      });
      if (!coupon) { form.reset(); setType('fixed'); setKickoffs([]); }
      onSave();
      return coupon ? 'Coupon updated.' : 'Coupon created.';
    });
  }}>
    <div className="fields">
      <label>Coupon code<input name="code" className="uppercase" placeholder="e.g. KICKOFF10" minLength={3} maxLength={24} pattern="[A-Za-z0-9\u002D]+" required defaultValue={coupon?.code}/></label>
      <label>Discount type<select className="form-select" value={type} onChange={event => setType(event.target.value as Coupon['type'])}>
        <option value="fixed">Fixed amount</option><option value="percentage">Percentage</option>
      </select></label>
      <label>{type === 'fixed' ? 'Discount (৳)' : 'Discount (%)'}<input name="value" type="number" min={1} max={type === 'fixed' ? 1000000 : 100} required defaultValue={coupon?.value}/></label>
      <label>Minimum slot price (৳)<input name="minimumSpend" type="number" min={0} max={1000000} placeholder="No minimum" defaultValue={coupon?.minimumSpend || ''}/></label>
      <label>Valid from<input name="startsOn" type="date" defaultValue={coupon?.startsOn ?? ''}/></label>
      <label>Valid through<input name="endsOn" type="date" defaultValue={coupon?.endsOn ?? ''}/></label>
      <label>Total usage limit<input name="usageLimit" type="number" min={1} max={1000000} placeholder="Unlimited" defaultValue={coupon?.usageLimit ?? ''}/></label>
    </div>
    <CouponKickoffs rows={kickoffs} onChange={setKickoffs}/>
    <label><input type="checkbox" name="enabled" defaultChecked={coupon?.enabled ?? true}/> Coupon enabled</label>
    <p className="muted small">Leave dates blank for open-ended validity. Dates use Dhaka time. Discounts leave at least ৳1 payable.</p>
    {(action.error || action.message) && <Notice error={Boolean(action.error)}>{action.error || action.message}</Notice>}
    <Button disabled={action.busy}>{coupon ? 'Save coupon' : 'Create coupon'}</Button>
  </form>;
}

export function CouponsPanel() {
  const [coupons, setCoupons] = useState<Coupon[]>();
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const refresh = () => setRevision(current => current + 1);

  useEffect(() => {
    let active = true;
    api<Coupon[]>('/admin/coupons').then(list => { if (active) { setCoupons(list); setError(''); } })
      .catch(error => { if (active) setError(errorMessage(error)); });
    return () => { active = false; };
  }, [revision]);

  return <div className="admin-columns">
    <section className="card admin-form"><div className="calendar-title"><span className="calendar-icon"><Tag size={19}/></span><h2>Create a coupon</h2></div><CouponForm onSave={refresh}/></section>
    <section className="card admin-form">
      <h2>Manage coupons</h2>
      {error ? <Notice error>{error}</Notice> : !coupons ? <Notice>Loading coupons…</Notice> : !coupons.length ? <p className="muted">No coupons created yet.</p> :
        coupons.map(coupon => <details key={coupon.id} className="slot-editor">
          <summary><span>{coupon.code} · {coupon.type === 'fixed' ? money(coupon.value) : coupon.value + '%'} off</span><span className={coupon.enabled ? 'status' : 'status closed'}>{coupon.enabled ? 'Enabled' : 'Disabled'}</span></summary>
          <p className="muted small mt-2">{coupon.inUse}{coupon.usageLimit === null ? '' : ' of ' + coupon.usageLimit} uses taken or held{coupon.endsOn ? ' · Valid through ' + coupon.endsOn : ''}</p>
          <CouponForm coupon={coupon} onSave={refresh}/>
        </details>)}
    </section>
  </div>;
}
