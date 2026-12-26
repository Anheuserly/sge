import Image from "next/image";
import Link from "next/link";
import HeaderSearch from "./HeaderSearch";

export default function Header() {
  return (
    <header
      className="site-header"
      suppressHydrationWarning
      style={{
        borderBottom: "1px solid var(--line)",
        backgroundColor: "rgba(255, 255, 255, 0.97)",
        padding: "0.65rem 0",
      }}
    >
      <div
        className="container header-inner"
        suppressHydrationWarning
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1.25rem",
        }}
      >
        <Link
          className="brand"
          href="/"
          suppressHydrationWarning
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            textDecoration: "none",
            flexShrink: 0,
          }}
        >
          <Image
            src="/shreeganeshlogo.jpeg"
            alt="Shree Ganesh Enterprises logo"
            width={46}
            height={46}
            style={{
              borderRadius: "50%",
              objectFit: "cover",
              border: "1px solid var(--line)",
            }}
            priority
          />
          <span
            style={{
              fontSize: "1.08rem",
              fontWeight: 700,
              color: "var(--navy)",
              letterSpacing: "0.02em",
              fontFamily: "Arial, Helvetica, sans-serif",
              textTransform: "uppercase",
            }}
          >
            SHREE GANESH ENTERPRISES
          </span>
        </Link>

        <div
          style={{
            flex: 1,
            display: "flex",
            justifyContent: "center",
            padding: "0 1rem",
          }}
        >
          <HeaderSearch />
        </div>

        <div style={{ display: "flex", gap: "1.1rem", alignItems: "center" }}>
          <nav
            className="header-nav"
            style={{ display: "flex", alignItems: "center", gap: "1.15rem" }}
          >
            <Link
              href="/about"
              style={{
                textDecoration: "none",
                color: "var(--navy)",
                fontWeight: 600,
                fontSize: "0.88rem",
              }}
            >
              About
            </Link>
            <Link
              href="/services"
              style={{
                textDecoration: "none",
                color: "var(--navy)",
                fontWeight: 600,
                fontSize: "0.88rem",
              }}
            >
              Services
            </Link>
            <Link
              href="/tools"
              style={{
                textDecoration: "none",
                color: "var(--navy)",
                fontWeight: 600,
                fontSize: "0.88rem",
              }}
            >
              Tools
            </Link>
            <Link
              href="/map"
              style={{
                textDecoration: "none",
                color: "var(--brand)",
                fontWeight: 700,
                fontSize: "0.88rem",
              }}
            >
              3D Map
            </Link>
            <Link
              href="/ebooks"
              style={{
                textDecoration: "none",
                color: "var(--navy)",
                fontWeight: 600,
                fontSize: "0.88rem",
              }}
            >
              E-Books
            </Link>
            <Link
              href="/about-platform"
              style={{
                textDecoration: "none",
                color: "var(--navy)",
                fontWeight: 600,
                fontSize: "0.88rem",
              }}
            >
              Platform
            </Link>
            <Link
              href="/pricing"
              style={{
                textDecoration: "none",
                color: "var(--navy)",
                fontWeight: 600,
                fontSize: "0.88rem",
              }}
            >
              Pricing
            </Link>
            <Link
              href="/activity"
              style={{
                textDecoration: "none",
                color: "var(--navy)",
                fontWeight: 600,
                fontSize: "0.88rem",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  backgroundColor: "var(--brand)",
                }}
              />
              Activity
            </Link>
            <Link
              href="/academy"
              style={{
                textDecoration: "none",
                color: "var(--navy)",
                fontWeight: 600,
                fontSize: "0.88rem",
              }}
            >
              Academy
            </Link>
          </nav>

          <Link
            href="/bucket"
            suppressHydrationWarning
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "38px",
              height: "38px",
              borderRadius: "8px",
              backgroundColor: "var(--surface-alt)",
              border: "1px solid var(--line)",
              color: "var(--navy)",
            }}
            aria-label="Bucket / Cart"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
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
