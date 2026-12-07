'use client';

import { useState } from 'react';
import { Button } from './ui/button';

export interface Account { name: string; login: string; role: 'customer' | 'admin' }
export interface Venue { price: number; advance: number; duration: number; method: string; paymentsReady: boolean; sampleSchedule?: boolean }
export interface Slot { id: string; startsAt: string; endsAt: string; price: number; advance: number; status: string; enabled?: boolean; priceOverride?: number | null }
export interface Reservation { id: string; expiresAt: string; price: number; advance: number; method: string; recipient: string; couponCode: string | null; discount: number; facilityName: string }
export interface Booking extends Reservation { startsAt: string; endsAt: string; status: string; amount: number | null; reference: string | null; sender: string | null; totalReceived: number; name?: string; phone?: string }
export interface Credentials { login: string; password: string }

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch('/api' + path, {
    method, cache: 'no-store', headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.message ?? 'The service is unavailable. Please try again.');
  return result;
}

export function dhakaDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}
export function addDays(day: string, shift: number) {
  return new Date(Date.parse(day) + 86400000 * shift).toISOString().slice(0, 10);
}
export function calendar(day: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(new Date(day));
}
export function hours(value: string, input = false) {
  return new Intl.DateTimeFormat(input ? 'en-GB' : 'en-US', {
    timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit', hourCycle: input ? 'h23' : 'h12',
  }).format(new Date(value));
}
export const duration = (slot: Pick<Slot, 'startsAt' | 'endsAt'>) => (Date.parse(slot.endsAt) - Date.parse(slot.startsAt)) / 60000;
export const money = (amount: number) => '৳' + new Intl.NumberFormat('en-GB').format(amount);
export const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong.';
export const read = (form: FormData, field: string) => String(form.get(field) ?? '');
export const optionalNumber = (form: FormData, field: string) => read(form, field) === '' ? null : Number(form.get(field));

export function Notice({ children, error = false }: { children: React.ReactNode; error?: boolean }) {
  return <p className={error ? 'notice error' : 'notice'} role={error ? 'alert' : 'status'}>{children}</p>;
}

export function SignIn({ onSignIn }: { onSignIn: (account: Account) => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return <form className="form" onSubmit={async event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true); setError('');
    try { onSignIn(await api<Account>('/auth/login', 'POST', { login: data.get('login'), password: data.get('password') })); }
    catch (error) { setError(errorMessage(error)); }
    finally { setBusy(false); }
  }}>
    <label>Account ID or email<input name="login" autoComplete="username" required /></label>
    <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
    {error && <Notice error>{error}</Notice>}
    <Button disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
  </form>;
}

export function Status({ status }: { status: string }) {
  const labels: Record<string, string> = { held: 'Awaiting payment', pending: 'Pending verification', accepted: 'Confirmed', rejected: 'Payment rejected', expired: 'Expired', closed: 'Closed', past: 'Past', reserved: 'Reserved', available: 'Available', tournament: 'Tournament' };
  return <span className={'status ' + status}>{labels[status] ?? status}</span>;
}
