'use client';

import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { api, calendar, dhakaDate, errorMessage, hours, Notice, read } from '../shared';
import { WindowFields } from '../tournaments/window-fields';
import { Button } from '../ui/button';
import { useAction } from './use-action';

interface Request {
  id: string;
  title: string;
  organizer: string;
  phone: string;
  teams: number;
  details: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  facility: { name: string };
  requestedStartsAt: string;
  requestedEndsAt: string;
  approvedStartsAt: string | null;
  approvedEndsAt: string | null;
}

const labels = { pending: 'Pending review', approved: 'Approved', rejected: 'Declined', cancelled: 'Released' };

function windowLabel(start: string, end: string) {
  return calendar(dhakaDate(new Date(start)), { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) + ' · ' + hours(start) + ' – ' + hours(end);
}

function ReviewCard({ request, onReview }: { request: Request; onReview: (message: string) => void }) {
  const action = useAction();

  function review(status: Exclude<Request['status'], 'pending'>, window?: FormData) {
    void action.run(async () => {
      const times = window && { date: read(window, 'date'), start: read(window, 'start'), end: read(window, 'end') };
      await api('/admin/tournaments/' + request.id, 'PATCH', { status, ...times });
      onReview(status === 'approved' ? 'Tournament approved. The chosen time is blocked.' : status === 'cancelled' ? 'Tournament released. Regular availability has been restored.' : 'Request declined.');
      return '';
    });
  }

  return <article className="card admin-form">
    <div className="row"><h2>{request.title}</h2><span className={'status ' + (request.status === 'cancelled' ? 'closed' : request.status)}>{labels[request.status]}</span></div>
    <dl className="tournament-details">
      <div><dt>Facility</dt><dd>{request.facility.name}</dd></div>
      <div><dt>Organizer</dt><dd>{request.organizer}</dd></div>
      <div><dt>Contact</dt><dd>{request.phone}</dd></div>
      <div><dt>Teams</dt><dd>{request.teams}</dd></div>
      <div><dt>Requested time</dt><dd>{windowLabel(request.requestedStartsAt, request.requestedEndsAt)}</dd></div>
      {request.approvedStartsAt && request.approvedEndsAt && <div><dt>Approved window</dt><dd>{windowLabel(request.approvedStartsAt, request.approvedEndsAt)}</dd></div>}
    </dl>
    {request.details && <p className="muted whitespace-pre-wrap wrap-anywhere">{request.details}</p>}
    {request.status === 'pending' && <form className="form" onSubmit={event => { event.preventDefault(); review('approved', new FormData(event.currentTarget)); }}>
      <h3>Time to block</h3>
      <WindowFields initial={{ date: dhakaDate(new Date(request.requestedStartsAt)), start: hours(request.requestedStartsAt, true), end: hours(request.requestedEndsAt, true) }}/>
      <div className="review-actions"><Button disabled={action.busy}>Approve and block time</Button><Button type="button" variant="secondary" disabled={action.busy} onClick={() => review('rejected')}>Decline request</Button></div>
    </form>}
    {request.status === 'approved' && <Button variant="secondary" disabled={action.busy} onClick={() => review('cancelled')}>Release tournament time</Button>}
    {action.error && <Notice error>{action.error}</Notice>}
  </article>;
}

export function TournamentsPanel() {
  const [requests, setRequests] = useState<Request[]>();
  const [showAll, setShowAll] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    api<Request[]>('/admin/tournaments').then(result => { if (active) { setError(''); setRequests(result); } })
      .catch(error => { if (active) setError(errorMessage(error)); });
    return () => { active = false; };
  }, [revision]);
  const visible = requests?.filter(request => showAll || request.status === 'pending');
  return <section className="stack">
    <div className="row"><div className="calendar-title"><span className="calendar-icon"><Trophy size={19}/></span><h2>Tournament requests</h2></div>
      <div className="tabs compact" role="group" aria-label="Tournament request filters">
        <button aria-pressed={!showAll} onClick={() => setShowAll(false)}>Pending</button><button aria-pressed={showAll} onClick={() => setShowAll(true)}>All requests</button>
      </div>
    </div>
    {message && <Notice>{message}</Notice>}
    {error ? <Notice error>{error}</Notice> : !visible ? <Notice>Loading requests…</Notice> : !visible.length ? <div className="card muted">No {showAll ? 'tournament requests' : 'pending requests'}.</div> :
      visible.map(request => <ReviewCard key={request.id} request={request} onReview={result => { setMessage(result); setRevision(value => value + 1); }}/>)}
  </section>;
}
