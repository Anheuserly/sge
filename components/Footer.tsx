import Image from "next/image";
import Link from "next/link";
import { company } from "@/lib/content";

export default function Footer() {
  return (
    <footer
      style={{
        backgroundColor: "var(--navy)",
        color: "#ffffff",
        paddingTop: "4rem",
        paddingBottom: "2.25rem",
        borderTop: "1px solid rgba(255, 255, 255, 0.1)",
      }}
    >
      <div
        className="container"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "2.25rem",
          marginBottom: "3rem",
          alignItems: "start",
        }}
      >
        {/* Brand Identity */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: "0.75rem", textDecoration: "none" }}>
            <Image
              src="/shreeganeshlogo.jpeg"
              alt="SGE Logo"
              width={54}
              height={54}
              style={{
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid rgba(255, 255, 255, 0.2)",
              }}
            />
            <span style={{ color: "#ffffff", fontWeight: 800, fontSize: "0.92rem", lineHeight: 1.25 }}>
              SHREE GANESH ENTERPRISES
            </span>
          </Link>
          <p style={{ color: "#94a3b8", fontSize: "0.82rem", lineHeight: 1.6, margin: 0 }}>
            Turnkey Fire Protection, HT/LT Electrical, HVAC, Plumbing &amp; 24x7 Digital AMC across India since {company.founded}.
          </p>
        </div>

        {/* Company */}
        <div>
          <h4 style={{ color: "#ffffff", fontSize: "0.82rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "1rem" }}>
            Company
          </h4>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            <li><Link href="/about" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Know About Us</Link></li>
            <li><Link href="/about#projects" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Completed Projects</Link></li>
            <li><Link href="/about#credentials" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Company Credentials</Link></li>
            <li><Link href="/#vendors-gallery" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Vendors &amp; Partners</Link></li>
            <li><Link href="/clients" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Enterprise Clients</Link></li>
            <li><Link href="/team" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Leadership Team</Link></li>
            <li><Link href="/careers" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Careers</Link></li>
            <li><Link href="/about#contact" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Contact &amp; Helplines</Link></li>
          </ul>
        </div>

        {/* Engineering & Tools */}
        <div>
          <h4 style={{ color: "#ffffff", fontSize: "0.82rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "1rem" }}>
            Engineering &amp; 3D
          </h4>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            <li><Link href="/services" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Turnkey MEP Services</Link></li>
            <li><Link href="/tools" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>MEP Calculators Suite</Link></li>
            <li><Link href="/tools/firestudio" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>FireStudio 3D Simulator</Link></li>
            <li><Link href="/tools/gas-suppression" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Gas Suppression Sizing</Link></li>
            <li><Link href="/map" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>3D Ecosystem Map</Link></li>
            <li><Link href="/sgeboard" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>SGE Board</Link></li>
            <li><Link href="/offer" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Special MEP Offers</Link></li>
          </ul>
        </div>

        {/* Platform Solutions */}
        <div>
          <h4 style={{ color: "#ffffff", fontSize: "0.82rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "1rem" }}>
            AMC MEP Platform
          </h4>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            <li><Link href="/about-platform" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>About AMC MEP Platform</Link></li>
            <li><Link href="/capabilities" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Platform Capabilities</Link></li>
            <li><Link href="/pricing" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Client &amp; Business Plans</Link></li>
            <li><Link href="/partner" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Partner With Us</Link></li>
            <li>
              <a href="https://amcmep.in/login" target="_blank" rel="noreferrer" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>
                One App Web Login
              </a>
            </li>
            <li style={{ marginTop: "0.35rem" }}>
              <a
                href="https://amcmep.in/?utm_source=sge&utm_medium=cta&utm_campaign=footer"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  backgroundColor: "var(--brand)",
                  color: "#ffffff",
                  padding: "0.45rem 0.9rem",
                  borderRadius: "8px",
                  fontWeight: 700,
                  fontSize: "0.82rem",
                  textDecoration: "none",
                }}
              >
                <span>Launch AMC MEP App</span>
                <span style={{ fontSize: "0.75rem" }}>↗</span>
              </a>
            </li>
          </ul>
        </div>

        {/* Education & Academy */}
        <div>
          <h4 style={{ color: "#ffffff", fontSize: "0.82rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "1rem" }}>
            Academy &amp; Resources
          </h4>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            <li><Link href="/ebooks" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Fire &amp; Business E-Books (39)</Link></li>
            <li><Link href="/academy" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Anil Saini Fire Academy</Link></li>
            <li><Link href="/activity" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Activity &amp; Video Gallery</Link></li>
            <li><Link href="/compliance" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Compliance Norms</Link></li>
            <li><Link href="/blog" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Industry Insights</Link></li>
            <li><a href="https://www.youtube.com/@AnilSainiFireAcademy" target="_blank" rel="noreferrer" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Fire Academy YouTube</a></li>
            <li><a href="https://www.youtube.com/@anilsainibusinesscoach" target="_blank" rel="noreferrer" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Business Coach YouTube</a></li>
          </ul>
        </div>

        {/* Support */}
        <div>
          <h4 style={{ color: "#ffffff", fontSize: "0.82rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "1rem" }}>
            Support
          </h4>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            <li><Link href="/help" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Help Center</Link></li>
            <li><Link href="/help/account-recovery" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Account Recovery</Link></li>
            <li><Link href="/help/password-reset" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Password Reset</Link></li>
            <li><Link href="/delete-account" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>Delete Account</Link></li>
            <li><Link href="/help/complaints" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.86rem" }}>File a Complaint</Link></li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div
        className="container"
        style={{
          borderTop: "1px solid rgba(255, 255, 255, 0.1)",
          paddingTop: "1.5rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <p style={{ color: "#94a3b8", fontSize: "0.84rem", margin: 0 }} suppressHydrationWarning>
          © {new Date().getFullYear()} {company.name}. All rights reserved.
        </p>
        <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
          <Link href="/privacy" style={{ color: "#94a3b8", fontSize: "0.84rem", textDecoration: "none" }}>Privacy Policy</Link>
          <Link href="/accessibility" style={{ color: "#94a3b8", fontSize: "0.84rem", textDecoration: "none" }}>Accessibility</Link>
          <Link href="/delete-account" style={{ color: "#94a3b8", fontSize: "0.84rem", textDecoration: "none" }}>Delete Account</Link>
          <Link href="/terms" style={{ color: "#94a3b8", fontSize: "0.84rem", textDecoration: "none" }}>Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}
