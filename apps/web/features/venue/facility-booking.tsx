'use client';

import { ArrowDownRight, ArrowUpRight, CalendarDays } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Schedule } from '../booking/schedule';
import { api, errorMessage, Notice } from '../shared';
import { Facility, facilityImage, facilityOrder, site, sportLabel } from './site';

export function FacilityBooking() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [selected, setSelected] = useState<string>();
  const [locked, setLocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api<Facility[]>('/facilities').then(result => {
      if (!active) return;
      const priority = (sport: string) => facilityOrder.indexOf(sport) === -1 ? facilityOrder.length : facilityOrder.indexOf(sport);
      const sorted = [...result].sort((a, b) => priority(a.sport) - priority(b.sport));
      setFacilities(sorted);
      setSelected(sorted.find(facility => facility.bookable)?.slug);
    }).catch(error => { if (active) setError(errorMessage(error)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const bookable = facilities.filter(facility => facility.bookable);
  const current = bookable.find(facility => facility.slug === selected);

  return <>
    <section id="facilities" className="facility-section">
      <div className="section-heading metro-heading"><div><h2>Explore the complex</h2><p>Find a facility and choose how you want to play.</p></div></div>
      {locked && <Notice>Finish your current reservation before switching facilities.</Notice>}
      {error && <Notice error>{error}</Notice>}
      {loading && <Notice>Loading facilities…</Notice>}
      {!loading && !error && !facilities.length && <Notice>No facilities are listed yet.</Notice>}
      <div className="facility-grid">
        {facilities.map(facility => <article className="facility-card" key={facility.slug}>
          <div className="facility-photo" style={{ backgroundImage: 'url(' + facilityImage(facility.sport) + ')' }}>
            <span>{sportLabel[facility.sport] ?? 'Facility'}</span>
          </div>
          <div className="facility-body">
            <h3>{facility.name}</h3><p>{facility.description}</p>
            {facility.bookable ? <a className="facility-action" href="#schedule" aria-disabled={locked && current?.slug !== facility.slug} onClick={event => {
              if (locked && current?.slug !== facility.slug) { event.preventDefault(); return; }
              setSelected(facility.slug);
            }}>View availability <ArrowDownRight size={18}/></a> :
              <a className="facility-action" href={site.contact}>Ask about access <ArrowUpRight size={18}/></a>}
          </div>
        </article>)}
      </div>
      {!loading && facilities.length > 0 && <p className="muted small mt-3">Facility images are illustrative.</p>}
    </section>
    <section id="schedule" className="booking-section metro-booking">
      <div className="section-heading metro-heading"><div><h2>Book a session</h2><p>Choose a facility, then pick a date and time.</p></div><span className="time-zone"><CalendarDays size={15}/> Dhaka time</span></div>
      {current ? <>
        <div className="facility-switch" role="group" aria-label="Booking facility">
          {bookable.map(facility => <button key={facility.slug} aria-pressed={selected === facility.slug} disabled={locked && selected !== facility.slug} onClick={() => setSelected(facility.slug)}>{facility.name}</button>)}
        </div>
        <Schedule key={current.slug} facility={current} onCheckout={setLocked}/>
      </> : !loading && <Notice>Contact Metroplex to ask about facility availability.</Notice>}
    </section>
  </>;
}

