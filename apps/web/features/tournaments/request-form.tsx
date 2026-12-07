'use client';

import { CalendarDays, Check, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api, errorMessage, Notice, read } from '../shared';
import { Button } from '../ui/button';
import type { Facility } from '../venue/site';
import { WindowFields } from './window-fields';

export function TournamentRequestForm() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState('');

  useEffect(() => {
    let active = true;
    api<Facility[]>('/facilities').then(result => { if (active) setFacilities(result); })
      .catch(error => { if (active) setLoadError(errorMessage(error)); });
    return () => { active = false; };
  }, []);

  return <section className="card admin-form">
    {receipt ? <div className="stack">
      <div className="calendar-title"><span className="calendar-icon"><Check size={21}/></span><h2>Request received</h2></div>
      <p>Metroplex will review the requested time. The venue can contact you using the number you provided.</p>
      <p className="muted small wrap-anywhere">Request reference <strong>{receipt}</strong></p>
      <Button variant="secondary" onClick={() => { setReceipt(''); setError(''); }}>Submit another request</Button>
    </div> : <>
      <div className="calendar-title"><span className="calendar-icon"><Trophy size={21}/></span><h2>Tournament details</h2></div>
      <form className="form" onSubmit={async event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setBusy(true); setError('');
        try {
          const result = await api<{ id: string }>('/tournaments/requests', 'POST', {
            title: read(data, 'title'), organizer: read(data, 'organizer'), phone: read(data, 'phone'), facility: read(data, 'facility'),
            date: read(data, 'date'), start: read(data, 'start'), end: read(data, 'end'), details: read(data, 'details').trim(), teams: Number(data.get('teams')),
          });
          setReceipt(result.id);
        } catch (error) { setError(errorMessage(error)); }
        finally { setBusy(false); }
      }}>
        <div className="fields">
          <label>Tournament name<input name="title" maxLength={100} required/></label>
          <label>Facility<select name="facility" className="form-select" defaultValue="" required>
            <option value="" disabled>{facilities.length ? 'Choose a facility' : 'No facilities loaded'}</option>
            {facilities.map(facility => <option key={facility.slug} value={facility.slug}>{facility.name}</option>)}
          </select></label>
          <label>Organizer name<input name="organizer" autoComplete="name" maxLength={100} required/></label>
          <label>Contact number<input name="phone" type="tel" autoComplete="tel" maxLength={20} required/></label>
          <label>Number of teams<input name="teams" type="number" min={2} max={256} required/></label>
        </div>
        <div className="calendar-title"><CalendarDays size={17}/><h3>Preferred window <span className="muted small font-normal">Dhaka time</span></h3></div>
        <WindowFields/>
        <label>Additional details (optional)<textarea className="form-select" name="details" rows={4} maxLength={1200} placeholder="Tell us about the format, equipment, or setup you need."/></label>
        <p className="muted small">Include any setup and cleanup time in your requested window. The facility is reserved after approval.</p>
        {(loadError || error) && <Notice error>{loadError || error}</Notice>}
        <Button disabled={busy || !facilities.length}>{busy ? 'Submitting…' : 'Send tournament request'}</Button>
      </form>
    </>}
  </section>;
}
