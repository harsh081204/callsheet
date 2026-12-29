
import Link from 'next/link';
import MobileNav from './components/MobileNav';
import './globals.css';

export const metadata = {
  title: 'Call Sheet — Make Your Film',
  description:
    'Find your people. Build your crew. Bring your filmmaking vision to life.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="app-header">
          <Link href="/" className="brand" aria-label="Call Sheet home">
            <span className="brand-mark">◉</span>
            <span className="brand-name">
              CALL<span>SHEET</span>
            </span>
          </Link>

          <nav className="header-links" aria-label="Main navigation">
            <Link href="/" className="header-link">
              My workspace
            </Link>

            <Link href="/discover" className="header-link">
              Discover films
            </Link>

            <Link href="/profile" className="header-link">
              My profile
            </Link>

            <Link href="/films/new" className="header-link">
              Create a film
            </Link>

            <Link href="/applications" className="header-link">
              My applications
            </Link>
          </nav>

          <div className="header-actions">
            <Link href="/films/new" className="btn btn-primary header-cta">
              + New film
            </Link>
            <MobileNav />
          </div>
        </header>

        <main>{children}</main>

        <footer className="app-footer">
          <span>© {new Date().getFullYear()} Call Sheet</span>
          <span>Made for people who believe in cinema.</span>
        </footer>
      </body>
    </html>
  );
}
