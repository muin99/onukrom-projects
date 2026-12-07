'use client';

import { useEffect, useState } from 'react';
import { api, calendar, dhakaDate, errorMessage, hours, money, Notice } from '../../shared';
import { CashEntry } from './cash-entry';
import { RevenueChart } from './revenue-chart';
import type { CashBooking, FinanceReport, Receipt } from './finance-types';

function Ledger({ entries }: { entries: Receipt[] }) {
  return <section className="card admin-form">
    <h2>Receipts ledger</h2>
    {entries.length === 0 ? <p className="muted">No receipts for this month.</p> :
      <div className="finance-table-wrap"><table className="finance-table">
        <thead><tr><th scope="col">Date</th><th scope="col">Receipt</th><th scope="col">Description</th><th scope="col">Recorded by</th><th scope="col">Amount</th></tr></thead>
        <tbody>{entries.map(entry => <tr key={entry.method + ':' + entry.id + ':' + entry.bookingId}>
          <td>{calendar(dhakaDate(new Date(entry.at)), { month: 'short', day: 'numeric' })} <span className="muted">{hours(entry.at)}</span></td>
          <td><span className={'status ' + (entry.method === 'cash' ? '' : 'closed')}>{entry.method === 'cash' ? 'Cash' : 'Transfer'}</span><code title={entry.id}>{entry.method === 'cash' ? entry.id.slice(0, 8).toUpperCase() : entry.id}</code></td>
          <td>{entry.description}{entry.facility && <span className="muted block">{entry.facility}</span>}</td>
          <td>{entry.staff ?? '—'}</td><td>{money(entry.amount)}</td>
        </tr>)}</tbody>
      </table></div>}
  </section>;
}

export function FinancePanel() {
  const [month, setMonth] = useState('');
  const [revision, setRevision] = useState(0);
  const [report, setReport] = useState<FinanceReport>();
  const [bookings, setBookings] = useState<CashBooking[]>([]);
  const [error, setError] = useState('');
  useEffect(() => { setMonth(dhakaDate().slice(0, 7)); }, []);
  useEffect(() => {
    if (!month) return;
    let active = true;
    Promise.all([api<FinanceReport>('/admin/finance?month=' + month), api<CashBooking[]>('/admin/finance/bookings')])
      .then(([totals, options]) => { if (active) { setReport(totals); setBookings(options); setError(''); } })
      .catch(error => { if (active) setError(errorMessage(error)); });
    return () => { active = false; };
  }, [month, revision]);

  const stats = report && [
    { label: 'Revenue received', value: report.total },
    { label: 'Cash received', value: report.cashTotal },
    { label: 'Verified transfers', value: report.transferTotal },
    { label: 'Transfers pending review', value: report.pendingTotal },
  ];
  return <div className="stack finance-panel">
    <div className="row"><div><h2>Monthly finances</h2><p className="muted small">Cash receipts and verified transfers, grouped by receipt date in Dhaka.</p></div>
      <label className="form text-sm font-semibold">Report month<input type="month" value={month} onChange={event => { if (event.target.value) { setMonth(event.target.value); setReport(undefined); } }}/></label></div>
    {error && <Notice error>{error}</Notice>}
    {!report && !error && <Notice>Loading finances…</Notice>}
    {report && <>
      <div className="finance-stats">{stats?.map(({ label, value }, index) => <div className={'card finance-stat' + (index === 0 ? ' finance-total' : '')} key={label}>
        <span>{label}</span><strong>{money(value)}</strong>
      </div>)}</div>
      <div className="admin-columns"><RevenueChart report={report}/><CashEntry bookings={bookings} onSave={() => { setMonth(dhakaDate().slice(0, 7)); setRevision(value => value + 1); }}/></div>
      <Ledger entries={report.entries}/>
    </>}
  </div>;
}
