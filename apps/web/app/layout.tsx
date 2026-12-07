import type { Metadata } from 'next';
import { Navigation } from '../features/ui/navigation';
import { site } from '../features/venue/site';
import './styles.css';

const educationalDemo = process.env.NEXT_PUBLIC_EDUCATIONAL_DEMO === 'true';
export const metadata: Metadata = {
  title: site.name + (educationalDemo ? ' | Educational demo' : ' | Indoor sports in Dhaka'),
  description: educationalDemo ? 'An educational multi-facility booking demo using sample data.' : 'Explore indoor futsal, badminton, swimming, cricket, gym access and 8-ball pool at Metroplex in Dhaka.',
  ...(educationalDemo ? { robots: { index: false, follow: false } } : {}),
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>
    <Navigation/>
    {children}
    <footer className="footer shell"><div><strong>{site.name}</strong><p>{site.location}</p></div><a href={site.contact} className="font-semibold text-moss hover:underline">Metroplex on Facebook</a></footer>
  </body></html>;
}
