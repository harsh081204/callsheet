'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const NAV_LINKS = [
  { href: '/', label: 'My films' },
  { href: '/dashboard', label: 'Contributor hub' },
  { href: '/discover', label: 'Discover films' },
  { href: '/applications', label: 'My applications' },
  { href: '/profile', label: 'My profile' },
];

export function isActivePath(pathname, href) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function DesktopNav() {
  const pathname = usePathname();

  return (
    <nav className="header-links" aria-label="Main navigation">
      {NAV_LINKS.map((item) => {
        const active = isActivePath(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`header-link${active ? ' active' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
