import Image from "next/image";
import { aboutContent } from "@/lib/content";
import AboutProjectsCredentialsHub from "@/components/AboutProjectsCredentialsHub";

export const metadata = {
  alternates: { canonical: "/about" },
  title: "About SGE | Projects, Credentials & Contact Hub",
  description:
    "Comprehensive corporate hub for Shree Ganesh Enterprises (SGE) — three decades of turnkey MEP contracting, audited completed projects, statutory credentials, and direct engineering helplines.",
};

export default function AboutPage() {
  return (
    <main className="container" style={{ padding: "2.5rem 0 4rem" }}>
      {/* Visual Hero Banner for About Page */}
      <div
        style={{
          position: "relative",
          borderRadius: "20px",
          overflow: "hidden",
          minHeight: "340px",
          display: "flex",
          alignItems: "flex-end",
          backgroundColor: "var(--navy)",
          marginBottom: "3rem",
          boxShadow: "var(--shadow)",
        }}
      >
        <Image
          src="/banners/slide-sge-turnkey-mep.jpg"
          alt="Shree Ganesh Enterprises MEP Infrastructure"
          fill
          priority
          style={{ objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, rgba(11, 19, 43, 0.92) 0%, rgba(11, 19, 43, 0.65) 55%, rgba(11, 19, 43, 0.2) 100%)",
          }}
        />
        <div
          style={{
            position: "relative",
            zIndex: 2,
            padding: "clamp(1.75rem, 4vw, 3rem)",
            maxWidth: "740px",
          }}
        >
          <span
            style={{
              display: "inline-block",
              backgroundColor: "var(--brand)",
              color: "#ffffff",
              padding: "0.3rem 0.85rem",
              borderRadius: "6px",
              fontSize: "0.74rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              marginBottom: "0.85rem",
            }}
          >
            {aboutContent.badge} • Established July 1997
          </span>
          <h1
            style={{
              color: "#ffffff",
              fontSize: "clamp(1.85rem, 3.4vw, 2.75rem)",
              margin: "0 0 0.65rem",
              lineHeight: 1.12,
            }}
          >
            {aboutContent.title}
          </h1>
          <p
            style={{
              color: "rgba(255, 255, 255, 0.86)",
              fontSize: "1rem",
              lineHeight: 1.55,
              margin: 0,
            }}
          >
            {aboutContent.subtitle}
          </p>
        </div>
      </div>

      {/* Corporate Overview & Key Metrics */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "2.5rem",
          alignItems: "center",
          marginBottom: "3.5rem",
        }}
      >
        <div>
          <span className="eyebrow">Engineering Heritage</span>
          <h2 style={{ marginBottom: "0.85rem" }}>
            {aboutContent.story.heading}
          </h2>
          <p style={{ color: "var(--muted)", fontSize: "0.96rem", lineHeight: 1.65 }}>
            {aboutContent.story.p1}
          </p>
          <p style={{ color: "var(--muted)", fontSize: "0.96rem", lineHeight: 1.65, marginBottom: "1.5rem" }}>
            {aboutContent.story.p2}
          </p>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <a href="#projects" className="button">
              Completed Projects ↓
            </a>
            <a href="#credentials" className="button ghost">
              Statutory Credentials ↓
            </a>
            <a href="#contact" className="button ghost">
              Contact Desks ↓
            </a>
          </div>
        </div>

        <div
          style={{
            backgroundColor: "var(--navy)",
            borderRadius: "18px",
            padding: "2rem",
            color: "#ffffff",
            display: "grid",
            gap: "1.35rem",
          }}
        >
          {aboutContent.stats.map((stat, sIdx) => (
            <div
              key={sIdx}
              style={
                sIdx > 0
                  ? {
                      borderTop: "1px solid rgba(255, 255, 255, 0.12)",
                      paddingTop: "1.15rem",
                    }
                  : undefined
              }
            >
              <span
                style={{
                  fontSize: "2.1rem",
                  fontWeight: 800,
                  color: stat.color,
                  fontFamily: "var(--font-heading)",
                }}
              >
                {stat.value}
              </span>
              <h3 style={{ fontSize: "1.05rem", color: "#ffffff", margin: "0.2rem 0 0.3rem" }}>
                {stat.label}
              </h3>
              <p style={{ color: "#cbd5e1", fontSize: "0.86rem", margin: 0 }}>
                {stat.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Core Engineering Disciplines */}
      <div style={{ marginBottom: "1rem" }}>
        <div style={{ marginBottom: "1.5rem" }}>
          <span className="eyebrow">Core Capabilities</span>
          <h2 style={{ margin: 0 }}>{aboutContent.pillarsHeading}</h2>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "1.15rem",
          }}
        >
          {aboutContent.pillars.map((item, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: "#ffffff",
                padding: "1.5rem",
                borderRadius: "14px",
                border: "1px solid var(--line)",
              }}
            >
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  color: "var(--brand)",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}
              >
                {item.metric}
              </span>
              <h3 style={{ fontSize: "1.08rem", margin: "0.4rem 0 0.45rem" }}>
                {item.title}
              </h3>
              <p style={{ color: "var(--muted)", fontSize: "0.88rem", lineHeight: 1.55, margin: 0 }}>
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Projects, Credentials & Contact Hub */}
      <AboutProjectsCredentialsHub />
    </main>
  );
}
