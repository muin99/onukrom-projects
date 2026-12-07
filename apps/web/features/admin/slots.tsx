'use client';

import { useEffect, useState } from 'react';
import { addDays, api, dhakaDate, duration, errorMessage, hours, money, Notice, optionalNumber, read, Slot, Status } from '../shared';
import { useAction } from './use-action';
import { Button } from '../ui/button';
import type { Facility } from '../venue/site';

function BulkForm({ existing, today, facility, afterSave }: { existing: boolean; today: string; facility: string; afterSave: () => void }) {
  const action = useAction();
  const [mode, setMode] = useState<'prices' | 'durations'>('prices');
  const pricing = existing && mode === 'prices';
  const durationUpdate = existing && mode === 'durations';
  return <section className="card admin-form">
    <h2>{existing ? 'Bulk edit slots' : 'Create slots'}</h2>
    {existing && <div className="tabs compact">
      <button aria-pressed={pricing} onClick={() => setMode('prices')}>Price</button>
      <button aria-pressed={durationUpdate} onClick={() => setMode('durations')}>Duration</button>
    </div>}
    <p className="muted">{pricing ? 'Leave the price blank to restore the venue default.' : durationUpdate ? 'Keep the same start times and change how long each selected slot runs.' : 'Use the same date in both fields for one day. Leave duration blank to use the venue default.'}</p>
    <form className="form" onSubmit={event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const weekdays = data.getAll('weekday').map(Number);
      void action.run(async () => {
        const path = '/admin/slots/' + (existing ? mode : 'generate');
        const body = { facility, from: data.get('from'), to: data.get('to'), start: read(data, 'start'), end: read(data, 'end'), price: optionalNumber(data, 'price'),
          ...(pricing ? {} : { duration: optionalNumber(data, 'duration'), weekdays: weekdays.length ? weekdays : undefined }) };
        const result = await api<{ count: number }>(path, existing ? 'PATCH' : 'POST', body);
        afterSave();
        return result.count + (existing ? ' slots updated.' : ' slots created.');
      });
    }}>
      <div className="fields"><label>From date<input name="from" type="date" min={today} defaultValue={today} required/></label><label>Through date<input name="to" type="date" min={today} defaultValue={existing ? today : addDays(today, 6)} required/></label></div>
      <div className="fields"><label>{existing ? 'Starts at or after' : 'Start time'}<input name="start" type="time" required={!existing} defaultValue={existing ? '' : '08:00'}/></label><label>{existing ? 'Starts before' : 'End time'}<input name="end" type="time" required={!existing} defaultValue={existing ? '' : '23:00'}/></label></div>
      <div className="fields">
        {!pricing && <label>Duration (minutes)<input name="duration" type="number" min="15" max="480" required={durationUpdate} placeholder={existing ? 'e.g. 60' : 'Venue default'}/></label>}
        {!durationUpdate && <label>Price override (৳)<input name="price" type="number" min="1" max="1000000" placeholder="Venue default"/></label>}
      </div>
      {!existing && <fieldset><legend>Weekdays (all if none selected)</legend><div className="checks">
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((day, index) => <label key={day}><input type="checkbox" name="weekday" value={index}/>{day}</label>)}
      </div></fieldset>}
      {(action.error || action.message) && <Notice error={Boolean(action.error)}>{action.error || action.message}</Notice>}
      <Button disabled={action.busy}>{pricing ? 'Apply bulk price' : durationUpdate ? 'Apply bulk duration' : 'Create slots'}</Button>
    </form>
  </section>;
}

function SlotEditor({ slot, afterSave }: { slot: Slot; afterSave: (message: string) => void }) {
  const action = useAction();
  return <details className="slot-editor">
    <summary><span>{hours(slot.startsAt)} – {hours(slot.endsAt)} · {money(slot.price)}</span><Status status={slot.status}/></summary>
    {slot.status !== 'past' && <form className="form" onSubmit={event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      void action.run(async () => {
        const { removedCount } = await api<{ removedCount: number }>('/admin/slots/' + slot.id, 'PATCH', { date: data.get('date'), start: data.get('start'), duration: Number(data.get('duration')), enabled: data.has('enabled'), price: optionalNumber(data, 'price') });
        afterSave(removedCount ? 'Slot saved. Removed ' + removedCount + ' overlapping ' + (removedCount === 1 ? 'slot.' : 'slots.') : 'Slot saved.');
        return '';
      });
    }}>
      <div className="fields">
        <label>Date<input name="date" type="date" required defaultValue={dhakaDate(new Date(slot.startsAt))}/></label>
        <label>Start time<input name="start" type="time" required defaultValue={hours(slot.startsAt, true)}/></label>
        <label>Duration (minutes)<input name="duration" type="number" min="15" max="480" required defaultValue={duration(slot)}/></label>
        <label>Price override (৳)<input name="price" type="number" min="1" max="1000000" placeholder="Venue default" defaultValue={slot.priceOverride ?? ''}/></label>
      </div>
      <label className="check"><input name="enabled" type="checkbox" defaultChecked={slot.enabled}/> Available for booking</label>
      <p className="muted small">Changing the date, time, or duration removes overlapping slots that have no active booking.</p>
      {(action.error || action.message) && <Notice error={Boolean(action.error)}>{action.error || action.message}</Notice>}
      <Button variant="secondary" disabled={action.busy}>Save slot</Button>
    </form>}
  </details>;
}

export function SlotsPanel() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [facility, setFacility] = useState('');
  const [today] = useState(dhakaDate);
  const [day, setDay] = useState(today);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [revision, setRevision] = useState(0);
  const afterSave = () => setRevision(value => value + 1);
  useEffect(() => {
    let active = true;
    api<Facility[]>('/admin/facilities').then(result => {
      if (active) { setFacilities(result); setFacility((result.find(item => item.slug === 'futsal') ?? result[0])?.slug ?? ''); }
    }).catch(error => { if (active) setError(errorMessage(error)); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!day || !facility) return;
    let current = true;
    api<Slot[]>('/admin/slots?from=' + day + '&facility=' + encodeURIComponent(facility)).then(result => { if (current) { setSlots(result); setError(''); } })
      .catch(error => { if (current) { setSlots([]); setError(errorMessage(error)); } });
    return () => { current = false; };
  }, [revision, day, facility]);
  if (!facility) return <Notice error={Boolean(error)}>{error || 'Loading facilities…'}</Notice>;
  return <div className="stack">
    <div className="card"><label className="row font-semibold">Schedule facility <select className="form-select" value={facility} onChange={event => { setMessage(''); setSlots([]); setFacility(event.target.value); }}>
      {facilities.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}
    </select></label></div>
    <div className="admin-columns" key={facility}><BulkForm today={today} facility={facility} existing={false} afterSave={afterSave}/><BulkForm today={today} facility={facility} existing afterSave={afterSave}/></div>
    <section className="card"><div className="row"><h2>Edit individual slots</h2><input type="date" aria-label="Date to edit" value={day} onChange={event => { setMessage(''); setSlots([]); setDay(event.target.value); }}/></div>
      {message && <Notice>{message}</Notice>}
      {error && <Notice error>{error}</Notice>}
      {slots.length ? slots.map(slot => <SlotEditor key={slot.id + slot.startsAt + slot.endsAt + slot.priceOverride + slot.enabled} slot={slot} afterSave={result => { setMessage(result); afterSave(); }}/>) : <p className="muted">No slots for the selected date.</p>}
    </section>
  </div>;
}
