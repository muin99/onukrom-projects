import { calendar, money } from '../../shared';
import type { FinanceReport } from './finance-types';

export function RevenueChart({ report }: { report: FinanceReport }) {
  const [year, month] = report.period.split('-').map(Number);
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const received = new Map(report.daily.map(row => [row.day, row]));
  const peak = Math.max(1, ...report.daily.map(row => row.cash + row.transfer));
  const buckets = Array.from({ length: days }, (_, index) => {
    const day = report.period + '-' + String(index + 1).padStart(2, '0');
    return { day, number: index + 1, cash: received.get(day)?.cash ?? 0, transfer: received.get(day)?.transfer ?? 0 };
  });
  return <section className="card admin-form">
    <div className="row"><h2>Daily revenue</h2><div className="finance-legend"><span>Cash</span><span>Verified transfers</span></div></div>
    {report.total === 0 ? <p className="muted">No cash receipts or verified transfers this month.</p> :
      <figure className="finance-graph" aria-label="Daily cash and verified transfers">
        <div className="finance-bars">
          {buckets.map(({ day, number, cash, transfer }) => {
            const label = calendar(day, { month: 'short', day: 'numeric' }) + ' · Cash ' + money(cash) + ' · Transfers ' + money(transfer);
            return <div key={day} className="finance-column" title={label} aria-label={label} role="img">
              <div className="finance-track">
                <div className="finance-bar-cash" style={{ height: (100 * cash / peak) + '%' }}/>
                <div className="finance-bar-transfer" style={{ height: (100 * transfer / peak) + '%' }}/>
              </div>
              <span>{number === 1 || number === days || number % 5 === 0 ? number : ''}</span>
            </div>;
          })}
        </div>
        <figcaption className="muted small">Highest day {money(peak)} · Dhaka time</figcaption>
      </figure>}
  </section>;
}
