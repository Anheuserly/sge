import Image from "next/image";
import Link from "next/link";
import HeaderSearch from "./HeaderSearch";

export default function Header() {
  return (
    <header className="site-header" suppressHydrationWarning style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: 'white', padding: '0.75rem 0' }}>
      <div className="container header-inner" suppressHydrationWarning style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link className="brand" href="/" suppressHydrationWarning style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', textDecoration: 'none' }}>
          <Image
            src="/shreeganeshlogo.jpeg"
            alt="Shree Ganesh Enterprises logo"
            width={52}
            height={52}
            style={{ borderRadius: "50%", objectFit: "cover", boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
            priority
          />
          <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
            SHREE GANESH ENTERPRISES
          </span>
        </Link>
        
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '0 1.5rem' }}>
          <HeaderSearch />
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <nav className="header-nav" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link href="/services" style={{ textDecoration: 'none', color: '#334155', fontWeight: 600, fontSize: '0.9rem' }}>
              Services
            </Link>
            <Link href="/about-platform" style={{ textDecoration: 'none', color: '#334155', fontWeight: 600, fontSize: '0.9rem' }}>
              Platform
            </Link>
            <Link href="/pricing" style={{ textDecoration: 'none', color: '#334155', fontWeight: 600, fontSize: '0.9rem' }}>
              Pricing
            </Link>
            <Link href="/projects" style={{ textDecoration: 'none', color: '#334155', fontWeight: 600, fontSize: '0.9rem' }}>
              Projects
            </Link>
            <Link href="/activity" style={{ textDecoration: 'none', color: '#dc2626', fontWeight: 700, fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', backgroundColor: '#fef2f2', padding: '0.3rem 0.65rem', borderRadius: '20px', border: '1px solid #fee2e2' }}>
              <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#dc2626' }}></span>
              Activity
            </Link>
            <Link href="/academy" style={{ textDecoration: 'none', color: '#334155', fontWeight: 600, fontSize: '0.9rem' }}>
              Academy
            </Link>
            <Link href="/contact" style={{ textDecoration: 'none', color: '#334155', fontWeight: 600, fontSize: '0.9rem' }}>
              Contact
            </Link>
          </nav>

          <a
            href="https://amcmep.in/?utm_source=sge&utm_medium=cta&utm_campaign=platform"
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              backgroundColor: 'var(--brand)',
              color: 'white',
              padding: '0.42rem 0.85rem',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '0.82rem',
              textDecoration: 'none',
              boxShadow: '0 2px 6px rgba(200, 24, 29, 0.25)',
              whiteSpace: 'nowrap',
            }}
          >
            <span>Launch AMC MEP</span>
            <span style={{ fontSize: '0.75rem' }}>↗</span>
          </a>

          <Link href="/bucket" suppressHydrationWarning style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#f1f5f9', color: 'var(--navy)', transition: 'background-color 0.2s' }} aria-label="Bucket / Cart">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}
