import { ArrowDownRight, ArrowUpRight, MapPin } from 'lucide-react';
import { FacilityBooking } from '../features/venue/facility-booking';
import { site } from '../features/venue/site';

export default function Home() {
  return <main className="shell">
    <section className="metro-hero">
      <div className="metro-hero-copy">
        <div className="metro-location"><MapPin size={15}/>{site.location}</div>
        <h1>One roof.<br/><em>More ways<br className="hidden sm:inline"/> to play.</em></h1>
        <p>Book indoor futsal, badminton, swimming, and cricket practice at Metroplex Sporting Complex.</p>
        <div className="metro-actions"><a href="#facilities" className="button metro-primary">Explore facilities <ArrowDownRight size={18}/></a>
          <a href="#schedule" className="metro-text-link">Book a session <ArrowUpRight size={17}/></a></div>
      </div>
      <div className="metro-hero-picture" role="img" aria-label="Illustration of a covered indoor football pitch"/>
    </section>
    <FacilityBooking/>
  </main>;
}
