import type { Metadata } from 'next';
import { CalendarDays, Goal, Wallet } from 'lucide-react';
import { BookingLink, InfoPage } from '../../features/info/info-page';
import { site } from '../../features/venue/site';

export const metadata: Metadata = { title: 'About us | ' + site.name };

export default function AboutPage() {
  return <InfoPage title="About Metroplex" description="An indoor multi-sport complex in Khilkhet, Dhaka, with spaces for games, practice, and training.">
    <div className="about-pitch" role="img" aria-label="Illustration of an indoor football pitch"/>
    <section className="card info-card">
      <h2>Plan your next match</h2>
      <div className="info-steps">
        <div><CalendarDays size={21}/><h3>Choose a facility</h3><p>Check available dates, session lengths, and prices.</p></div>
        <div><Wallet size={21}/><h3>Send the advance</h3><p>Use the payment details at checkout and submit your transaction ID.</p></div>
        <div><Goal size={21}/><h3>Check your confirmation</h3><p>See when the venue approves your booking in My account.</p></div>
      </div>
      <BookingLink/>
    </section>
  </InfoPage>;
}
