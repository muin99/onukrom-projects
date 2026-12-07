'use client';

import { useEffect, useState } from 'react';
import { Account, api, Booking, errorMessage, Notice, SignIn } from '../shared';
import { Button } from '../ui/button';
import { BookingList } from './booking-list';
import { Profile } from './profile';

export function Bookings() {
  const [user, setUser] = useState<Account | null>();
  const [bookings, setBookings] = useState<Booking[]>();
  const [error, setError] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    api<Account | null>('/auth/me').then(setUser).catch(error => { setError(errorMessage(error)); setUser(null); });
  }, []);

  const signedIn = Boolean(user);
  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    api<Booking[]>('/bookings').then(result => { if (active) { setBookings(result); setBookingError(''); } })
      .catch(error => { if (active) setBookingError(errorMessage(error)); });
    return () => { active = false; };
  }, [signedIn, revision]);

  return <main className="shell inner">
    <div className="section-heading"><div><h1>My account</h1><p>{user ? 'Welcome, ' + user.name : 'Sign in to manage your player profile and bookings.'}</p></div>
      {user && <Button variant="secondary" onClick={async () => {
        try {
          await api('/auth/logout', 'POST'); setUser(null); setBookings(undefined); setError(''); setBookingError('');
        } catch (error) { setError(errorMessage(error)); }
      }}>Sign out</Button>}</div>
    {error && <Notice error>{error}</Notice>}
    {user === undefined ? <Notice>Loading your account…</Notice> : !user ? <section className="card login"><h2>Sign in</h2><SignIn onSignIn={account => { setError(''); setUser(account); }}/></section> :
      <div className="account-grid">
        <Profile onSave={name => setUser(account => account ? { ...account, name } : account)}/>
        {bookingError ? <div className="stack"><Notice error>{bookingError}</Notice><Button variant="secondary" onClick={() => { setBookingError(''); setRevision(value => value + 1); }}>Retry loading bookings</Button></div> :
          <BookingList bookings={bookings} onPayment={() => setRevision(value => value + 1)}/>}
      </div>}
  </main>;
}
