'use client';

import { ArrowUpRight, CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, Moon, Sun, Sunrise } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Account, addDays, api, calendar, dhakaDate, duration, errorMessage, hours, money, Notice, Slot, Venue } from '../shared';
import { Summary } from './summary';
import type { Facility } from '../venue/site';

const filters = [
  { id: 'all', label: 'All times', icon: Clock3 },
  { id: 'morning', label: 'Morning', icon: Sunrise },
  { id: 'afternoon', label: 'Afternoon', icon: Sun },
  { id: 'evening', label: 'Evening', icon: Moon },
] as const;
type TimeFilter = typeof filters[number]['id'];

function timeOfDay(slot: Slot): Exclude<TimeFilter, 'all'> {
  const hour = Number(hours(slot.startsAt, true).slice(0, 2));
  if (hour < 12) return 'morning';
  return hour < 18 ? 'afternoon' : 'evening';
}

export function Schedule({ facility, onCheckout }: { facility: Facility; onCheckout: (active: boolean) => void }) {
  const [today, setToday] = useState('');
  const [first, setFirst] = useState('');
  const [day, setDay] = useState('');
  const [slots, setSlots] = useState<Slot[]>([]);
  const [venue, setVenue] = useState<Venue | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [selected, setSelected] = useState<Slot>();
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [summaryKey, setSummaryKey] = useState(0);
  const [checkoutInProgress, setCheckoutInProgress] = useState(false);
  const [filter, setFilter] = useState<TimeFilter>('all');
  const refresh = useCallback(() => {
    setRevision(value => value + 1);
    api<Account | null>('/auth/me').then(setAccount).catch(() => undefined);
  }, []);
  useEffect(() => {
    const timer = window.setInterval(() => setRevision(value => value + 1), 30000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    const date = dhakaDate();
    setToday(date); setFirst(date); setDay(date);
    api<Venue>('/venue').then(setVenue).catch(() => undefined);
    api<Account | null>('/auth/me').then(setAccount).catch(() => undefined);
  }, []);
  useEffect(() => {
    if (!day) return;
    let active = true;
    api<Slot[]>('/slots?from=' + day + '&facility=' + encodeURIComponent(facility.slug)).then(result => {
      if (active) { setSlots(result); setError(''); }
    }).catch(error => {
      if (active) { setSlots([]); setError(errorMessage(error)); }
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [day, revision, facility.slug]);
  const dates = first ? Array.from({ length: 7 }, (_, index) => addDays(first, index)) : [];
  const available = slots.filter(slot => slot.status === 'available').length;
  const visible = filter === 'all' ? slots : slots.filter(slot => timeOfDay(slot) === filter);
  const weekLabel = first && calendar(first, { month: 'long', year: 'numeric' });
  function chooseDay(date: string) {
    if (date !== day) {
      setLoading(true); setError(''); setDay(date); setFilter('all');
      if (!checkoutInProgress) { setSelected(undefined); setSummaryKey(key => key + 1); }
    }
  }
  function page(shift: number) {
    const next = addDays(first, shift);
    setFirst(next); chooseDay(next);
  }
  return <div className="booking-grid">
      <div className="card schedule booking-calendar">
        {venue?.sampleSchedule && <div className="mb-4"><Notice>Preview schedule. Times and prices are sample data.</Notice></div>}
        <div className="row"><div className="calendar-title"><span className="calendar-icon"><CalendarDays size={20}/></span><div><h3>Select a date</h3>{weekLabel && <p>{weekLabel}</p>}</div></div><div className="arrows">
          {first && first !== today && <button className="calendar-today" onClick={() => { setFirst(today); chooseDay(today); }}>Today</button>}
          <button className="icon-button" aria-label="Previous week" disabled={!first || first <= today} onClick={() => page(-7)}><ChevronLeft size={18}/></button>
          <button className="icon-button" aria-label="Next week" disabled={!first} onClick={() => page(7)}><ChevronRight size={18}/></button>
        </div></div>
        <div className="days">{dates.map(date => <button key={date} className={date === day ? 'date chosen' : 'date'} aria-pressed={date === day} onClick={() => chooseDay(date)}>
          <span>{calendar(date, { weekday: 'short' })}</span><strong>{calendar(date, { day: 'numeric' })}</strong><span>{date === today ? 'Today' : calendar(date, { month: 'short' })}</span>
        </button>)}</div>
        <div className="row slots-heading"><div><h3>Session times</h3>{day && <p>{calendar(day, { weekday: 'long', day: 'numeric', month: 'long' })}</p>}</div>{!loading && !error && <span className="count" role="status"><span className="availability-dot" data-open={available > 0}/>{available} available</span>}</div>
        {!loading && !error && slots.length > 0 && <div className="time-filters" role="group" aria-label="Filter kickoff times">
          {filters.map(({ id, label, icon: Icon }) => <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}><Icon size={15}/>{label}</button>)}
        </div>}
        {loading ? <div className="slots" role="status"><span className="sr-only">Loading schedule…</span>{[1, 2, 3, 4].map(item => <div className="slot-placeholder" key={item}/>)}</div> : error ? <div className="schedule-error"><Notice error>{error}</Notice><button className="button secondary" onClick={() => { setLoading(true); refresh(); }}>Retry</button></div> :
          visible.length === 0 ? <div className="empty"><Clock3 size={24}/><strong>{slots.length ? 'No times in this part of the day' : 'No slots scheduled'}</strong><span>{slots.length ? 'Try a different time filter.' : 'Choose another date to check its availability.'}</span></div> :
          <div className="slots">{visible.map(slot => <button key={slot.id} className={selected?.id === slot.id ? 'slot selected' : 'slot'} disabled={slot.status !== 'available' || checkoutInProgress}
            aria-pressed={selected?.id === slot.id} onClick={() => {
              setSelected(slot); setSummaryKey(key => key + 1);
              if (window.matchMedia('(max-width: 1023px)').matches) document.getElementById('booking-summary')?.scrollIntoView({ block: 'start' });
            }}>
            <div className="slot-top"><Clock3 size={14}/>{selected?.id === slot.id ? <Check size={15}/> : slot.status === 'available' && <ArrowUpRight className="slot-arrow" size={15}/>}</div>
            <strong>{hours(slot.startsAt)}</strong>
            <div className="slot-details"><small>{duration(slot)} min</small><span>{slot.status === 'available' ? money(slot.price) : slot.status === 'past' ? 'Past' : slot.status === 'tournament' ? 'Tournament' : 'Reserved'}</span></div>
          </button>)}</div>}
      </div>
      <Summary key={summaryKey} facilityName={facility.name} slot={selected} day={selected ? dhakaDate(new Date(selected.startsAt)) : day} venue={venue} account={account}
        onChange={refresh} onCheckout={active => { setCheckoutInProgress(active); onCheckout(active); }} onReset={() => {
          setCheckoutInProgress(false); onCheckout(false); setSelected(undefined); setSummaryKey(key => key + 1); refresh();
        }}/>
    </div>;
}
