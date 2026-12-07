'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, ChartColumn, LayoutGrid, Settings, Trophy, Wallet } from 'lucide-react';
import { Account, api, errorMessage, Notice, SignIn } from '../shared';
import { SlotsPanel } from './slots';
import { PaymentsPanel } from './payments';
import { SettingsPanel } from './settings';
import { CouponsPanel } from './coupons';
import { FacilitiesPanel } from './facilities';
import { TournamentsPanel } from './tournaments';
import { FinancePanel } from './finance/finance-panel';

const tabs = [{ name: 'Payments', icon: Wallet }, { name: 'Finance', icon: ChartColumn }, { name: 'Facilities', icon: LayoutGrid }, { name: 'Slots', icon: CalendarDays }, { name: 'Tournaments', icon: Trophy }, { name: 'Settings', icon: Settings }] as const;

export function Dashboard() {
  const [account, setAccount] = useState<Account | null | undefined>();
  const [error, setError] = useState('');
  const [active, setActive] = useState<typeof tabs[number]['name']>('Payments');
  const [settingsTab, setSettingsTab] = useState<'venue' | 'coupons'>('venue');
  useEffect(() => {
    api<Account | null>('/auth/me').then(setAccount).catch(error => { setError(errorMessage(error)); setAccount(null); });
  }, []);
  return <main className="shell inner">
    <div className="section-heading"><div><span className="eyebrow">VENUE MANAGEMENT</span><h1>Admin dashboard</h1><p>Manage facilities, schedules, prices, and payments.</p></div>
      {account && <button className="button secondary" onClick={async () => {
        try { await api('/auth/logout', 'POST'); setAccount(null); setError(''); }
        catch (error) { setError(errorMessage(error)); }
      }}>Sign out</button>}</div>
    {error && <Notice error>{error}</Notice>}
    {account === undefined ? <Notice>Loading dashboard…</Notice> : account?.role !== 'admin' ? <section className="card login"><h2>Admin sign in</h2>
      {account && <Notice error>Use a venue admin account to open the dashboard.</Notice>}<SignIn onSignIn={user => { setAccount(user); setError(''); }}/></section> :
      <><nav className="tabs" aria-label="Dashboard sections">{tabs.map(({ name, icon: Icon }) => <button key={name} aria-pressed={active === name} onClick={() => setActive(name)}><Icon size={17}/>{name}</button>)}</nav>
      {active === 'Payments' ? <PaymentsPanel/> : active === 'Finance' ? <FinancePanel/> : active === 'Slots' ? <SlotsPanel/> : active === 'Facilities' ? <FacilitiesPanel/> : active === 'Tournaments' ? <TournamentsPanel/> :
        <><div className="tabs" role="group" aria-label="Settings sections">
          <button aria-pressed={settingsTab === 'venue'} onClick={() => setSettingsTab('venue')}>Booking defaults</button>
          <button aria-pressed={settingsTab === 'coupons'} onClick={() => setSettingsTab('coupons')}>Coupons</button>
        </div>{settingsTab === 'venue' ? <SettingsPanel/> : <CouponsPanel/>}</>}</>}
  </main>;
}
