import Link from "next/link";
import Image from "next/image";
import { appLinks, company } from "@/lib/content";

export const metadata = {
  alternates: { canonical: "/about-platform" },
  title: "About AMC MEP Platform | Shree Ganesh Enterprises (SGE)",
  description:
    "Learn how Shree Ganesh Enterprises (SGE) engineered and operates the AMC MEP 24x7 platform — bringing 28+ years of field engineering expertise into a modern digital operations engine.",
};

export default function AboutPlatformPage() {
  return (
    <main id="main-content" className="container mx-auto px-4 py-12" style={{ maxWidth: "1150px" }}>
      {/* Hero */}
      <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
        <span
          style={{
            backgroundColor: "rgba(200, 24, 29, 0.08)",
            color: "var(--brand)",
            padding: "0.4rem 1.1rem",
            borderRadius: "30px",
            fontSize: "0.8rem",
            fontWeight: 800,
            letterSpacing: "0.5px",
            textTransform: "uppercase",
            display: "inline-block",
            marginBottom: "0.75rem",
          }}
        >
          Developer &amp; Operating Organization
        </span>
        <h1
          style={{
            fontSize: "clamp(2rem, 3.8vw, 3rem)",
            fontWeight: 800,
            marginBottom: "1rem",
            fontFamily: "var(--font-heading)",
            color: "var(--navy)",
          }}
        >
          SGE &amp; The AMC MEP 24x7 One Ecosystem
        </h1>
        <p
          style={{
            color: "#64748b",
            fontSize: "1.1rem",
            maxWidth: "780px",
            margin: "0 auto 2rem",
            lineHeight: 1.6,
          }}
        >
          Shree Ganesh Enterprises (SGE) is the primary developer organization and operational backbone behind the <strong>AMC MEP 24x7 One platform</strong>. We combine 28+ years of MEP field engineering with cutting-edge mobile dispatch systems.
        </p>

        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          <a
            href="https://amcmep.in/?utm_source=sge&utm_medium=cta&utm_campaign=platform"
            target="_blank"
            rel="noreferrer"
            style={{
              padding: "0.8rem 1.75rem",
              backgroundColor: "var(--brand)",
              color: "white",
              borderRadius: "8px",
              fontWeight: 700,
              textDecoration: "none",
              fontSize: "0.95rem",
              boxShadow: "0 4px 14px rgba(200, 24, 29, 0.3)",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span>Launch AMC MEP Platform</span>
            <span>↗</span>
          </a>
          <Link
            href="/pricing"
            style={{
              padding: "0.8rem 1.75rem",
              backgroundColor: "#f1f5f9",
              color: "var(--navy)",
              borderRadius: "8px",
              fontWeight: 700,
              textDecoration: "none",
              fontSize: "0.95rem",
              border: "1px solid #cbd5e1",
            }}
          >
            View Membership Plans
          </Link>
        </div>
      </div>

      {/* Narrative Section: SGE Legacy meets AMC MEP Innovation */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "2.5rem",
          marginBottom: "4rem",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <span style={{ color: "var(--brand)", fontWeight: 800, fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px" }}>
            The Genesis
          </span>
          <h2 style={{ fontSize: "clamp(1.7rem, 2.8vw, 2.2rem)", color: "var(--navy)", margin: 0, fontFamily: "var(--font-heading)" }}>
            Why SGE Engineered AMC MEP
          </h2>
          <p style={{ color: "#475569", lineHeight: 1.65, fontSize: "1rem", margin: 0 }}>
            Founded in 1997 by Anil Saini, Shree Ganesh Enterprises built its reputation through execution of complex MEP, fire fighting, and electrical infrastructure across 1,200+ major facilities in India.
          </p>
          <p style={{ color: "#475569", lineHeight: 1.65, fontSize: "1rem", margin: 0 }}>
            In 2024, SGE digitalized this institutional knowledge into <strong>AMC MEP 24x7</strong> — an integrated mobile cloud application solving the critical challenges of facility management: slow emergency response times, missing equipment maintenance history, manual paper job sheets, and delayed statutory compliance audits.
          </p>
        </div>

        <div
          style={{
            backgroundColor: "#09131f",
            color: "white",
            padding: "2.5rem",
            borderRadius: "20px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
          }}
        >
          <h3 style={{ fontSize: "1.3rem", fontWeight: 800, marginBottom: "1.25rem", color: "white" }}>
            Dual Role Ecosystem
          </h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <li style={{ display: "flex", gap: "0.75rem" }}>
              <span style={{ color: "var(--brand)", fontSize: "1.2rem" }}>🏢</span>
              <div>
                <strong style={{ color: "white" }}>SGE.org.in (The Trust Anchor):</strong>
                <p style={{ margin: "0.2rem 0 0", color: "#94a3b8", fontSize: "0.88rem", lineHeight: 1.5 }}>
                  Corporate developer portal, statutory compliance records (NBC 2016), technical education (Anil Saini Fire Academy), and public institutional credentials.
                </p>
              </div>
            </li>
            <li style={{ display: "flex", gap: "0.75rem" }}>
              <span style={{ color: "#38bdf8", fontSize: "1.2rem" }}>📱</span>
              <div>
                <strong style={{ color: "white" }}>AMCMEP.in (The Application Platform):</strong>
                <p style={{ margin: "0.2rem 0 0", color: "#94a3b8", fontSize: "0.88rem", lineHeight: 1.5 }}>
                  Real-time mobile &amp; web interface where building owners submit breakdown tickets, technicians log telemetry readings offline, and contractors bid on projects.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* Trust & Metrics Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1.5rem",
          marginBottom: "4rem",
        }}
      >
        {[
          { label: "Engineering Heritage", value: "28+ Years", sub: "Founded in 1997" },
          { label: "Facilities Managed", value: "1,200+", sub: "Commercial & Industrial" },
          { label: "Standardized Codes", value: "NBC 2016", sub: "Part 4 Life Safety Norms" },
          { label: "Emergency SLA", value: "15–30 Min", sub: "Critical Breakdown Dispatch" },
        ].map((stat, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: "white",
              padding: "1.75rem",
              borderRadius: "16px",
              border: "1px solid #e2e8f0",
              textAlign: "center",
              boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
            }}
          >
            <span style={{ fontSize: "2rem", fontWeight: 900, color: "var(--brand)", display: "block", marginBottom: "0.3rem" }}>
              {stat.value}
            </span>
            <strong style={{ color: "var(--navy)", fontSize: "1rem", display: "block" }}>
              {stat.label}
            </strong>
            <small style={{ color: "#64748b", fontSize: "0.8rem" }}>{stat.sub}</small>
          </div>
        ))}
      </div>

      {/* Outbound Funnel Strip */}
      <div
        style={{
          backgroundColor: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: "20px",
          padding: "3rem 2rem",
          textAlign: "center",
        }}
      >
        <h2 style={{ fontSize: "1.8rem", color: "var(--navy)", margin: "0 0 0.75rem", fontFamily: "var(--font-heading)" }}>
          Ready to Modernize Your Building Operations?
        </h2>
        <p style={{ color: "#64748b", maxWidth: "600px", margin: "0 auto 1.75rem", fontSize: "1rem", lineHeight: 1.55 }}>
          Access transparent breakdown logging, digital PPM reports, and certified MEP technicians directly on your phone.
        </p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          <a
            href="https://amcmep.in/?utm_source=sge&utm_medium=cta&utm_campaign=platform"
            target="_blank"
            rel="noreferrer"
            style={{
              padding: "0.75rem 1.6rem",
              backgroundColor: "var(--brand)",
              color: "white",
              borderRadius: "8px",
              fontWeight: 700,
              textDecoration: "none",
              fontSize: "0.92rem",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <span>Open AMC MEP Web App</span>
            <span>↗</span>
          </a>
          <Link href={appLinks.appStore} target="_blank" rel="noreferrer">
            <Image src="/badges/app-store.svg" alt="App Store" width={135} height={40} />
          </Link>
          <Link href={appLinks.playStore} target="_blank" rel="noreferrer">
            <Image src="/badges/google-play.svg" alt="Google Play" width={135} height={40} />
          </Link>
        </div>
      </div>
    </main>
  );
}
