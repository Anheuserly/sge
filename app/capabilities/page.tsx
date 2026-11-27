import Link from "next/link";
import Image from "next/image";
import SectionHeading from "@/components/SectionHeading";
import { appLinks, company } from "@/lib/content";

export const metadata = {
  alternates: { canonical: "/capabilities" },
  title: "Platform Capabilities | AMC MEP 24x7 & SGE",
  description:
    "Explore the technological capabilities of the AMC MEP 24x7 One App platform: real-time technician dispatch, QR asset tagging, offline mode, and telemetry logs.",
};

const capabilitiesList = [
  {
    icon: "⚡",
    title: "15–30 Min SLA Breakdown Dispatch",
    desc: "Automated routing algorithms assign incoming emergency breakdown tickets to the closest verified technician with GPS tracking and live status updates.",
  },
  {
    icon: "🎛️",
    title: "Plant Room Telemetry & Health Checks",
    desc: "Log live 3-phase electrical readings (R-Y-B Voltage, Current Amperes), water header pressures (kg/cm² / Bar), and chiller delta-T temperatures directly on mobile.",
  },
  {
    icon: "🏷️",
    title: "QR-Code Asset Tagging & History",
    desc: "Weatherproof QR stickers placed on chillers, pumps, and LT panels let technicians and building managers scan on-site to inspect full maintenance history.",
  },
  {
    icon: "📶",
    title: "Offline Field Mode",
    desc: "Designed for underground basements with zero cellular reception. Technicians capture high-resolution photos and fill PPM checklists offline; data auto-syncs when signal returns.",
  },
  {
    icon: "✍️",
    title: "Customer Digital Signature Sign-Off",
    desc: "Work Completion Reports (WCR) with Before & After photo logs are countersigned digitally by the client on glass before ticket closure.",
  },
  {
    icon: "📑",
    title: "GST Invoicing & SAC 998717 Automation",
    desc: "Instant GST-compliant commercial invoices, CAMC/NAMC proposals, and automated UPI QR scan-to-pay settlement generated in 1 click.",
  },
];

export default function CapabilitiesPage() {
  return (
    <main className="container mx-auto px-4 py-12" style={{ maxWidth: "1150px" }}>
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
          Technology &amp; Field Automation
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
          AMC MEP Platform Capabilities
        </h1>
        <p
          style={{
            color: "#64748b",
            fontSize: "1.1rem",
            maxWidth: "750px",
            margin: "0 auto",
            lineHeight: 1.6,
          }}
        >
          {company.name} integrates traditional 30+ year field craftsmanship with modern mobile systems — providing clients, contractors, and building owners complete operational transparency.
        </p>
      </div>

      {/* Capabilities Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "1.75rem",
          marginBottom: "4rem",
        }}
      >
        {capabilitiesList.map((item, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: "white",
              padding: "2rem",
              borderRadius: "16px",
              border: "1px solid #e2e8f0",
              boxShadow: "0 4px 15px rgba(0,0,0,0.03)",
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#f8fafc",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.5rem",
                border: "1px solid #e2e8f0",
              }}
            >
              {item.icon}
            </div>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--navy)", margin: 0 }}>
              {item.title}
            </h3>
            <p style={{ color: "#64748b", fontSize: "0.92rem", lineHeight: 1.55, margin: 0 }}>
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      {/* App Download Showcase Banner */}
      <div
        style={{
          backgroundColor: "#09131f",
          color: "white",
          borderRadius: "24px",
          padding: "3.5rem 2.5rem",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "2.5rem",
        }}
      >
        <div style={{ maxWidth: "580px" }}>
          <span
            style={{
              color: "var(--brand)",
              fontSize: "0.8rem",
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "1px",
            }}
          >
            Digital Ecosystem
          </span>
          <h2
            style={{
              fontSize: "clamp(1.8rem, 3vw, 2.4rem)",
              fontFamily: "var(--font-heading)",
              margin: "0.75rem 0",
              color: "white",
            }}
          >
            Experience {appLinks.name}
          </h2>
          <p style={{ color: "#94a3b8", fontSize: "1rem", lineHeight: 1.6, marginBottom: "2rem" }}>
            Whether you are a building owner seeking reliable fire &amp; HVAC uptime, or an MEP contractor expanding your service team with Silver, Gold, or Platinum plans — AMC MEP is built for you.
          </p>

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
            <Link
              href="/pricing"
              style={{
                padding: "0.75rem 1.6rem",
                backgroundColor: "var(--brand)",
                color: "white",
                borderRadius: "8px",
                fontWeight: 700,
                textDecoration: "none",
                fontSize: "0.92rem",
              }}
            >
              Explore Pricing Plans →
            </Link>
            <Link href={appLinks.appStore} target="_blank" rel="noreferrer">
              <Image src="/badges/app-store.svg" alt="App Store" width={140} height={42} />
            </Link>
            <Link href={appLinks.playStore} target="_blank" rel="noreferrer">
              <Image src="/badges/google-play.svg" alt="Google Play" width={140} height={42} />
            </Link>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "center" }}>
          <Image
            src="/app-screens/media_1789380613259.png"
            alt="AMC MEP 24x7 Mobile Interface"
            width={240}
            height={480}
            style={{
              borderRadius: "28px",
              boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
              border: "4px solid rgba(255,255,255,0.1)",
              objectFit: "cover",
            }}
          />
        </div>
      </div>
    </main>
  );
}
