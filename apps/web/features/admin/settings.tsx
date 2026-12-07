'use client';

import { useEffect, useState } from 'react';
import { api, errorMessage, Notice } from '../shared';
import { useAction } from './use-action';
import { Button } from '../ui/button';

interface Settings { price: number; advance: number; duration: number; method: string; recipient: string }
export function SettingsPanel() {
  const [settings, setSettings] = useState<Settings>();
  const [loadError, setLoadError] = useState('');
  const action = useAction();
  useEffect(() => { api<Settings>('/admin/settings').then(setSettings).catch(error => setLoadError(errorMessage(error))); }, []);
  if (!settings) return <Notice error={Boolean(loadError)}>{loadError || 'Loading venue settings…'}</Notice>;
  return <section className="card admin-form">
    <h2>Booking defaults</h2><p className="muted">Default price applies to slots without an override. Duration applies when generating new slots.</p>
    <form className="form" onSubmit={event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      void action.run(async () => {
        const next = await api<Settings>('/admin/settings', 'PUT', { price: Number(data.get('price')), advance: Number(data.get('advance')), duration: Number(data.get('duration')), method: data.get('method'), recipient: data.get('recipient') });
        setSettings(next);
        return 'Venue settings saved.';
      });
    }}>
      <div className="fields"><label>Default slot price (৳)<input required name="price" type="number" min="1" max="1000000" defaultValue={settings.price}/></label>
      <label>Minimum advance (৳)<input required name="advance" type="number" min="1" defaultValue={settings.advance}/></label>
      <label>Default duration (minutes)<input required name="duration" type="number" min="15" max="480" defaultValue={settings.duration}/></label></div>
      <h3>Manual payment</h3>
      <div className="fields"><label>Payment method<input required name="method" placeholder="e.g. bKash" defaultValue={settings.method}/></label>
      <label>Recipient mobile number<input name="recipient" type="tel" defaultValue={settings.recipient}/></label></div>
      <p className="muted small">Leave the recipient number blank to pause new online reservations.</p>
      {(action.error || action.message) && <Notice error={Boolean(action.error)}>{action.error || action.message}</Notice>}
      <Button disabled={action.busy}>Save settings</Button>
    </form>
  </section>;
}
