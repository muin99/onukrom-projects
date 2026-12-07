'use client';

import { useEffect, useState } from 'react';
import { api, errorMessage, Notice, optionalNumber, read } from '../shared';
import { Button } from '../ui/button';
import { Facility, sportLabel } from '../venue/site';
import { useAction } from './use-action';

interface ManagedFacility extends Facility {
  visible: boolean;
  price: number | null;
  advance: number | null;
  duration: number | null;
}

function FacilityForm({ facility, refresh }: { facility?: ManagedFacility; refresh: () => void }) {
  const action = useAction();
  return <form className="form" onSubmit={event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    void action.run(async () => {
      await api(facility ? '/admin/facilities/' + encodeURIComponent(facility.slug) : '/admin/facilities', facility ? 'PUT' : 'POST', {
        slug: read(data, 'slug'), name: read(data, 'name'), description: read(data, 'description'), sport: read(data, 'sport'),
        price: optionalNumber(data, 'price'), advance: optionalNumber(data, 'advance'), duration: optionalNumber(data, 'duration'),
        bookable: data.has('bookable'), visible: data.has('visible'),
      });
      if (!facility) form.reset();
      refresh();
      return facility ? 'Facility saved.' : 'Facility added.';
    });
  }}>
    <div className="fields">
      <label>Name<input name="name" required maxLength={80} defaultValue={facility?.name}/></label>
      {!facility && <label>URL identifier<input name="slug" required maxLength={45} placeholder="e.g. badminton-court-2"/></label>}
      <label>Category<select className="form-select" name="sport" defaultValue={facility?.sport ?? 'other'}>
        {Object.entries(sportLabel).map(([id, label]) => <option key={id} value={id}>{id === 'other' ? 'Other facility' : label}</option>)}
      </select></label>
    </div>
    <label>Description<textarea className="form-select" name="description" rows={3} maxLength={320} required defaultValue={facility?.description}/></label>
    <div className="fields">
      <label>Default price (৳)<input type="number" min={1} max={1000000} placeholder="Venue default" name="price" defaultValue={facility?.price ?? ''}/></label>
      <label>Minimum advance (৳)<input type="number" min={1} max={1000000} placeholder="Venue default" name="advance" defaultValue={facility?.advance ?? ''}/></label>
      <label>Default duration (minutes)<input type="number" min={15} max={480} placeholder="Venue default" name="duration" defaultValue={facility?.duration ?? ''}/></label>
    </div>
    <label><input type="checkbox" name="visible" defaultChecked={facility?.visible ?? true}/> Show in public catalog</label>
    <label><input type="checkbox" name="bookable" defaultChecked={facility?.bookable ?? false}/> Allow online booking</label>
    {(action.message || action.error) && <Notice error={Boolean(action.error)}>{action.error || action.message}</Notice>}
    <Button disabled={action.busy}>{facility ? 'Save facility' : 'Add facility'}</Button>
  </form>;
}

export function FacilitiesPanel() {
  const [facilities, setFacilities] = useState<ManagedFacility[]>();
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const refresh = () => setRevision(value => value + 1);
  useEffect(() => {
    let active = true;
    api<ManagedFacility[]>('/admin/facilities').then(result => { if (active) { setFacilities(result); setError(''); } })
      .catch(error => { if (active) setError(errorMessage(error)); });
    return () => { active = false; };
  }, [revision]);
  return <div className="admin-columns">
    <section className="card admin-form"><h2>Add a facility</h2><p className="muted">Add each independently bookable court or area as its own facility.</p><FacilityForm refresh={refresh}/></section>
    <section className="card admin-form"><h2>Manage facilities</h2>
      {error && <Notice error>{error}</Notice>}
      {!facilities && !error && <Notice>Loading facilities…</Notice>}
      {facilities?.map(facility => <details key={facility.slug} className="slot-editor">
        <summary><span>{facility.name}</span><span className={facility.visible && facility.bookable ? 'status' : 'status closed'}>{!facility.visible ? 'Hidden' : facility.bookable ? 'Bookable' : 'Inquiry only'}</span></summary>
        <FacilityForm facility={facility} refresh={refresh}/>
      </details>)}
    </section>
  </div>;
}
