
import Link from 'next/link';
import DesktopNav from './components/DesktopNav';
import MobileNav from './components/MobileNav';
import StorageNotice from './components/StorageNotice';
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
            <span className="brand-mark" aria-hidden="true">◉</span>
            <span className="brand-name">
              CALL<span>SHEET</span>
            </span>
          </Link>

          <DesktopNav />

          <div className="header-actions">
            <Link href="/films/new" className="btn btn-primary header-cta">
              + New film
            </Link>
            <MobileNav />
          </div>
        </header>

        <main>
          <StorageNotice />
          {children}
        </main>

        <footer className="app-footer">
          <span>© {new Date().getFullYear()} Call Sheet</span>
          <span>Made for people who believe in cinema.</span>
          <span>Data is stored locally in your browser.</span>
        </footer>
      </body>
    </html>
  );
}
