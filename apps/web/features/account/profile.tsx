'use client';

import { MapPin, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api, errorMessage, Notice } from '../shared';
import { Button } from '../ui/button';

interface PlayerProfile {
  name: string;
  login: string;
  phone: string;
  area: string | null;
  bloodGroup: string | null;
}

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export function Profile({ onSave }: { onSave: (name: string) => void }) {
  const [profile, setProfile] = useState<PlayerProfile>();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    api<PlayerProfile>('/profile').then(value => { if (active) setProfile(value); })
      .catch(error => { if (active) setError(errorMessage(error)); });
    return () => { active = false; };
  }, []);

  return <section className="card player-profile">
    <div className="player-heading"><span className="calendar-icon"><UserRound size={21}/></span><div><h2>Player profile</h2>
      {profile?.area && <p><MapPin size={14}/>{profile.area}</p>}</div></div>
    {!profile && <Notice error={Boolean(error)}>{error || 'Loading profile…'}</Notice>}
    {profile && <form className="form" onSubmit={async event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      setSaving(true); setMessage(''); setError('');
      try {
        const updated = await api<PlayerProfile>('/profile', 'PUT', {
          name: data.get('name'), phone: data.get('phone'), area: data.get('area'), bloodGroup: data.get('bloodGroup'),
        });
        setProfile(updated);
        onSave(updated.name);
        setMessage('Profile saved.');
      } catch (error) { setError(errorMessage(error)); }
      finally { setSaving(false); }
    }}>
      <p className="profile-id">Account ID <strong>{profile.login}</strong></p>
      <label>Profile name<input name="name" autoComplete="name" maxLength={100} defaultValue={profile.name} required/></label>
      <label>Contact number<input name="phone" type="tel" autoComplete="tel" maxLength={20} defaultValue={profile.phone} required/></label>
      <label>Area <small>Optional</small><input name="area" maxLength={100} defaultValue={profile.area ?? ''} placeholder="e.g. Mirpur"/></label>
      <label>Blood group <small>Optional</small><select name="bloodGroup" defaultValue={profile.bloodGroup ?? ''}>
        <option value="">Prefer not to say</option>{bloodGroups.map(group => <option key={group}>{group}</option>)}
      </select></label>
      <p className="muted small">Your area and blood group are visible only in your profile.</p>
      {(message || error) && <Notice error={Boolean(error)}>{error || message}</Notice>}
      <Button disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</Button>
    </form>}
  </section>;
}
