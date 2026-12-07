'use client';

import { Plus, X } from 'lucide-react';
import { Button } from '../ui/button';

export interface KickoffWindow {
  from: string;
  before: string | null;
}

interface KickoffRow extends KickoffWindow { id: number }

export function CouponKickoffs({ rows, onChange }: { rows: KickoffRow[]; onChange: (rows: KickoffRow[]) => void }) {
  function update(id: number, change: Partial<KickoffWindow>) {
    onChange(rows.map(row => row.id === id ? { ...row, ...change } : row));
  }

  return <fieldset className="space-y-3">
    <legend>Eligible daily kickoff times</legend>
    <p className="muted small">{rows.length ? 'Dhaka time. Leave “Before” blank to allow only the exact kickoff time.' : 'All kickoff times are eligible. Add a time or range to restrict this coupon.'}</p>
    {rows.map((row, index) => <div key={row.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-2">
      <label>From<input type="time" aria-label={'From time ' + (index + 1)} value={row.from} required onChange={event => update(row.id, { from: event.target.value })}/></label>
      <label>Before<input type="time" aria-label={'Before time ' + (index + 1)} value={row.before ?? ''} onChange={event => update(row.id, { before: event.target.value || null })}/></label>
      <button type="button" className="icon-button mb-1" aria-label={'Remove kickoff time ' + (index + 1)} onClick={() => onChange(rows.filter(item => item.id !== row.id))}><X size={16}/></button>
    </div>)}
    <Button type="button" variant="secondary" disabled={rows.length >= 24} onClick={() => onChange([...rows, { id: (rows.at(-1)?.id ?? 0) + 1, from: '', before: null }])}><Plus size={16}/> Add kickoff time</Button>
  </fieldset>;
}

