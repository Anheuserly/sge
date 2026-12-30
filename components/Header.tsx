import Image from "next/image";
import Link from "next/link";
import HeaderSearch from "./HeaderSearch";

const PRIMARY_NAV = [
  { label: "Services", href: "/services" },
  { label: "Partners", href: "/#vendors-gallery" },
  { label: "Tools", href: "/tools" },
  { label: "About", href: "/about" },
];

export default function Header() {
  return (
    <header
      className="site-header"
      suppressHydrationWarning
      style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        borderBottom: "1px solid var(--line)",
        backgroundColor: "rgba(255, 255, 255, 0.94)",
        backdropFilter: "blur(12px)",
        padding: "0.7rem 0",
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
            width={42}
            height={42}
            style={{
              borderRadius: "50%",
              objectFit: "cover",
              border: "1px solid var(--line)",
            }}
            priority
          />
          <span
            style={{
              fontSize: "1.02rem",
              fontWeight: 800,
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
            padding: "0 0.75rem",
          }}
        >
          <HeaderSearch />
        </div>

        <div style={{ display: "flex", gap: "1.25rem", alignItems: "center" }}>
          <nav
            className="header-nav"
            style={{ display: "flex", alignItems: "center", gap: "1.35rem" }}
          >
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  textDecoration: "none",
                  color: "var(--navy)",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  whiteSpace: "nowrap",
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/about#contact"
            style={{
              textDecoration: "none",
              backgroundColor: "var(--brand)",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.84rem",
              padding: "0.52rem 1rem",
              borderRadius: "8px",
              whiteSpace: "nowrap",
            }}
          >
            Get Quote
          </Link>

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
              flexShrink: 0,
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
