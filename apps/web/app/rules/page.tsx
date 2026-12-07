import type { Metadata } from 'next';
import Link from 'next/link';
import { InfoPage } from '../../features/info/info-page';
import { site } from '../../features/venue/site';

export const metadata: Metadata = { title: 'Rules and regulations | ' + site.name };

export default function RulesPage() {
  return <InfoPage title="Rules and regulations" description="What to check before you book and how to share the facilities with other visitors.">
    <section className="card info-card"><h2>Bookings and payments</h2><ul>
      <li>Check the date, kickoff time, duration, price, and minimum advance before you reserve.</li>
      <li>Send the advance using the payment instructions shown for your reservation and submit the transfer details before the hold expires.</li>
      <li>Check for a confirmed booking in <Link href="/account">My account</Link> before heading to the venue.</li>
    </ul></section>
    <section className="card info-card"><h2>At the complex</h2><ul>
      <li>Be ready at the start of your session and leave the activity area on time.</li>
      <li>Use equipment and clothing appropriate to the activity and follow the venue staff’s instructions.</li>
      <li>Respect other visitors, keep shared areas clean, and tell staff about injuries or unsafe conditions.</li>
    </ul></section>
    <section className="card info-card"><h2>Changes and cancellations</h2><p>Speak with the venue if you need to change or cancel a reservation. Keep your booking details and transaction ID handy.</p></section>
  </InfoPage>;
}
