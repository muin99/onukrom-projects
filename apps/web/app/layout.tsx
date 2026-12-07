import type { Metadata } from 'next';
import { Navigation } from '../features/ui/navigation';
import { site } from '../features/venue/site';
import './styles.css';

export const metadata: Metadata = { title: site.name + ' | Indoor sports in Dhaka', description: 'Explore indoor futsal, badminton, swimming, cricket, gym access and 8-ball pool at Metroplex in Dhaka.' };

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>
    <Navigation/>
    {children}
    <footer className="footer shell"><div><strong>{site.name}</strong><p>{site.location}</p></div><a href={site.contact} className="font-semibold text-moss hover:underline">Metroplex on Facebook</a></footer>
  </body></html>;
}
