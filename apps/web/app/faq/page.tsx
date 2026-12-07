import type { Metadata } from 'next';
import Link from 'next/link';
import { BookingLink, InfoPage } from '../../features/info/info-page';
import { site } from '../../features/venue/site';

export const metadata: Metadata = { title: 'Frequently asked questions | ' + site.name };

const questions = [
  { question: 'Can I host a tournament at Metroplex?', answer: <>Yes. Use the <Link href="/tournaments">tournament request form</Link> to send the facility, date, time, and team count. The venue reviews the request before reserving the time.</> },
  { question: 'Which facilities can I book online?', answer: <>Check the <Link href="/#facilities">facility catalog</Link>. Choose View availability for an online schedule or use the inquiry link for access details.</> },
  { question: 'Do I need an account to book?', answer: <>You can book as a guest using your name and contact number. We create an account when you reserve the slot. Save the account ID and password shown during checkout.</> },
  { question: 'How long is a session and how much does it cost?', answer: <>The schedule shows each facility’s session duration and price. Select a slot to see its minimum advance and remaining balance.</> },
  { question: 'How do I pay the advance?', answer: <>Send the advance to the number shown in checkout. Submit the sender number, transaction ID, and amount sent before the hold expires.</> },
  { question: 'When is my booking confirmed?', answer: <>The venue reviews your payment manually. Open <Link href="/account">My account</Link> to check whether the transfer is pending or the booking is confirmed.</> },
  { question: 'What if I miss the payment window?', answer: <>The slot is held for up to 15 minutes, or until kickoff if it is sooner. If the hold expires before you submit your transfer details, check the schedule again. If you already sent money, keep the transaction ID and speak with the venue before sending another payment.</> },
  { question: 'Where can I see previous bookings?', answer: <>Sign in to <Link href="/account">My account</Link> and open Booking history. You can also update your player profile there.</> },
];

export default function FaqPage() {
  return <InfoPage title="Frequently asked questions" description="Answers about booking a slot, paying the advance, and managing your account.">
    <section className="card faq-list" aria-label="Booking questions">
      {questions.map(({ question, answer }) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
    </section>
    <BookingLink/>
  </InfoPage>;
}
