'use client';

import { ArrowUpRight, Goal, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { site } from '../venue/site';

const links = [
  { href: '/#facilities', label: 'Facilities' },
  { href: '/#schedule', label: 'Book' },
  { href: '/tournaments', label: 'Tournaments' },
  { href: '/about', label: 'About us' },
  { href: '/faq', label: 'FAQ' },
  { href: '/rules', label: 'Rules & regulations' },
  { href: '/account', label: 'My account' },
  { href: '/admin', label: 'Admin' },
];

export function Navigation() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  return <header className="topbar"><nav className="shell nav" aria-label="Main">
    <Link href="/" className="brand metro-brand" onClick={() => setOpen(false)}><span className="brand-icon"><Goal size={22}/></span><span>{site.wordmark}<small>SPORTING COMPLEX</small></span></Link>
    <button type="button" className="icon-button nav-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="main-links" onClick={() => setOpen(value => !value)}>
      {open ? <X size={19}/> : <Menu size={19}/>}
    </button>
    <div id="main-links" className="nav-links site-links" data-open={open}>
      {links.map(({ href, label }) => <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}
        className={href === '/admin' ? 'admin-link' : undefined} onClick={() => setOpen(false)}>
        {label}{href === '/admin' && <ArrowUpRight size={14}/>}
      </Link>)}
    </div>
  </nav></header>;
}
