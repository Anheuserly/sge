import Image from "next/image";
import Link from "next/link";
import { company } from "@/lib/content";

export default function Footer() {
  return (
    <footer
      style={{
        backgroundColor: "var(--navy)",
        color: "#ffffff",
        paddingTop: "3.5rem",
        paddingBottom: "2.25rem",
        borderTop: "1px solid rgba(255, 255, 255, 0.1)",
      }}
    >
      <div
        className="container"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: "2.25rem",
          marginBottom: "3rem",
          alignItems: "start",
        }}
      >
        {/* Brand Logo */}
        <div style={{ display: "flex", alignItems: "flex-start" }}>
          <Link href="/" style={{ display: "inline-block" }}>
            <Image
              src="/shreeganeshlogo.jpeg"
              alt="SGE Logo"
              width={60}
              height={60}
              style={{
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid rgba(255, 255, 255, 0.18)",
              }}
            />
          </Link>
        </div>

        {/* Company */}
        <div>
          <h4
            style={{
              color: "#ffffff",
              fontSize: "0.86rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: "1rem",
            }}
          >
            Company
          </h4>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "flex",
              flexDirection: "column",
              gap: "0.65rem",
            }}
          >
            <li>
              <Link
                href="/about"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Know About Us
              </Link>
            </li>
            <li>
              <Link
                href="/about#projects"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Completed Projects
              </Link>
            </li>
            <li>
              <Link
                href="/about#credentials"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Company Credentials
              </Link>
            </li>
            <li>
              <Link
                href="/about#contact"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Contact &amp; Helplines
              </Link>
            </li>
            <li>
              <Link
                href="/team"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Leadership Team
              </Link>
            </li>
            <li>
              <Link
                href="/careers"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Careers
              </Link>
            </li>
          </ul>
        </div>

        {/* Platform Solutions */}
        <div>
          <h4
            style={{
              color: "#ffffff",
              fontSize: "0.86rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: "1rem",
            }}
          >
            Platform
          </h4>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "flex",
              flexDirection: "column",
              gap: "0.65rem",
            }}
          >
            <li>
              <Link
                href="/about-platform"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                About AMC MEP Platform
              </Link>
            </li>
            <li>
              <Link
                href="/capabilities"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Platform Capabilities
              </Link>
            </li>
            <li>
              <Link
                href="/tools"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                MEP Calculators &amp; Sizing Suite
              </Link>
            </li>
            <li>
              <Link
                href="/ebooks"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Fire Safety &amp; MEP E-Books
              </Link>
            </li>
            <li>
              <Link
                href="/pricing"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Client &amp; Business Plans
              </Link>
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
                <span>AMC MEP App</span>
                <span style={{ fontSize: "0.75rem" }}>↗</span>
              </a>
            </li>
            <li>
              <a
                href="https://amcmep.in/login"
                target="_blank"
                rel="noreferrer"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                One App Web Login
              </a>
            </li>
          </ul>
        </div>

        {/* Education & Media */}
        <div>
          <h4
            style={{
              color: "#ffffff",
              fontSize: "0.86rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: "1rem",
            }}
          >
            Education
          </h4>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "flex",
              flexDirection: "column",
              gap: "0.65rem",
            }}
          >
            <li>
              <Link
                href="/activity"
                style={{ color: "#cbd5e1", fontWeight: 600, textDecoration: "none", fontSize: "0.88rem" }}
              >
                Activity &amp; Video Gallery
              </Link>
            </li>
            <li>
              <Link
                href="/academy"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Anil Saini Fire Academy
              </Link>
            </li>
            <li>
              <a
                href="https://www.youtube.com/@AnilSainiFireAcademy"
                target="_blank"
                rel="noreferrer"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Fire Safety YouTube
              </a>
            </li>
            <li>
              <a
                href="https://www.youtube.com/@anilsainibusinesscoach"
                target="_blank"
                rel="noreferrer"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Anil Saini Business Coach
              </a>
            </li>
            <li>
              <Link
                href="/compliance"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Compliance Norms
              </Link>
            </li>
            <li>
              <Link
                href="/blog"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Industry Insights
              </Link>
            </li>
          </ul>
        </div>

        {/* Support & Help */}
        <div>
          <h4
            style={{
              color: "#ffffff",
              fontSize: "0.86rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: "1rem",
            }}
          >
            Support
          </h4>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "flex",
              flexDirection: "column",
              gap: "0.65rem",
            }}
          >
            <li>
              <Link
                href="/help"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Help Center
              </Link>
            </li>
            <li>
              <Link
                href="/help/account-recovery"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Account Recovery
              </Link>
            </li>
            <li>
              <Link
                href="/help/password-reset"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Password Reset
              </Link>
            </li>
            <li>
              <Link
                href="/delete-account"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                Delete Account
              </Link>
            </li>
            <li>
              <Link
                href="/help/complaints"
                style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.88rem" }}
              >
                File a Complaint
              </Link>
            </li>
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
          <Link href="/privacy" style={{ color: "#94a3b8", fontSize: "0.84rem", textDecoration: "none" }}>
            Privacy Policy
          </Link>
          <Link href="/accessibility" style={{ color: "#94a3b8", fontSize: "0.84rem", textDecoration: "none" }}>
            Accessibility Statement
          </Link>
          <Link href="/delete-account" style={{ color: "#94a3b8", fontSize: "0.84rem", textDecoration: "none" }}>
            Delete Account
          </Link>
          <Link href="/terms" style={{ color: "#94a3b8", fontSize: "0.84rem", textDecoration: "none" }}>
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
}
