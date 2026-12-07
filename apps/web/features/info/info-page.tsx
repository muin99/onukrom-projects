import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

export function InfoPage({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return <main className="shell inner info-page">
    <header className="info-heading">
      <h1>{title}</h1><p>{description}</p>
    </header>
    <div className="info-content">{children}</div>
  </main>;
}

export function BookingLink() {
  return <Link href="/#schedule" className="button primary">Find a slot <ArrowUpRight size={17}/></Link>;
}
