import Link from "next/link";
import { complianceContent } from "@/lib/content";

export const metadata = {
  alternates: { canonical: "/compliance" }, 
  title: "Statutory & Digital Compliance | SGE Platform",
  description: "Statutory MEP engineering, NBC 2016 fire safety codes, GIGW 3.0, and WCAG 2.1 AA compliance frameworks adhered to by Shree Ganesh Enterprises.",
};

const standardsBadges = [
  { label: "NBC 2016 Part 4", desc: "Life Safety & Fire Protection Code", badge: "Statutory Building Code" },
  { label: "CEA Regulations", desc: "Central Electricity Authority Standards", badge: "Electrical Safety" },
  { label: "GIGW 3.0", desc: "Guidelines for Indian Govt Websites", badge: "Digital Procurement" },
  { label: "WCAG 2.1 Level AA", desc: "Digital Accessibility Conformance", badge: "Accessibility" },
  { label: "CPCB IV+", desc: "Central Pollution Control Board Norms", badge: "DG Emission & STP" },
  { label: "Delhi Fire Service", desc: "Fire Safety Act & Rule 33 Compliant", badge: "NOC Verification" },
];

export default function CompliancePage() {
  return (
    <main id="main-content" className="container mx-auto px-4 py-16" style={{ maxWidth: '960px' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <span style={{ backgroundColor: 'rgba(22, 163, 74, 0.08)', color: '#16a34a', padding: '0.4rem 1.1rem', borderRadius: '30px', fontSize: '0.8rem', fontWeight: 800, letterSpacing: '0.5px', textTransform: 'uppercase', display: 'inline-block', marginBottom: '0.75rem' }}>
          Statutory, Engineering &amp; Digital Standards
        </span>
        <h1 style={{ fontSize: 'clamp(2.2rem, 3.8vw, 3rem)', marginBottom: '1rem', fontFamily: 'var(--font-heading)', color: 'var(--navy)', fontWeight: 800 }}>
          {complianceContent.title}
        </h1>
        <p style={{ fontSize: '1.1rem', color: '#64748b', lineHeight: 1.6, maxWidth: '720px', margin: '0 auto' }}>
          {complianceContent.subtitle}
        </p>
      </div>

      {/* Standards Badges Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', marginBottom: '3rem' }}>
        {standardsBadges.map((std, sIdx) => (
          <div key={sIdx} style={{ backgroundColor: '#ffffff', padding: '1.25rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
            <span style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--brand)', display: 'block', marginBottom: '0.35rem' }}>
              {std.badge}
            </span>
            <strong style={{ fontSize: '1.1rem', color: 'var(--navy)', display: 'block', marginBottom: '0.25rem' }}>
              {std.label}
            </strong>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
              {std.desc}
            </p>
          </div>
        ))}
      </div>

      <div style={{ backgroundColor: '#f8fafc', padding: '1.75rem', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '3rem' }}>
        <h3 style={{ fontSize: '1.2rem', color: 'var(--navy)', marginTop: 0, marginBottom: '0.5rem', fontWeight: 700 }}>
          Institutional Responsibility
        </h3>
        <p style={{ fontSize: '0.96rem', color: '#334155', lineHeight: 1.7, margin: 0 }}>
          {complianceContent.description}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        {complianceContent.sections.map((section, idx) => (
          <div key={idx} style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
            <h2 style={{ fontSize: '1.15rem', color: 'var(--navy)', marginBottom: '0.5rem', fontWeight: 700 }}>
              {section.title}
            </h2>
            <p style={{ fontSize: '0.92rem', color: '#64748b', lineHeight: 1.6, margin: 0 }}>
              {section.description}
            </p>
          </div>
        ))}
      </div>

      {/* Cross link to Accessibility Statement */}
      <div style={{ backgroundColor: '#ffffff', padding: '1.5rem 2rem', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h4 style={{ margin: '0 0 0.25rem', color: 'var(--navy)', fontSize: '1.05rem' }}>Digital Accessibility Conformance</h4>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b' }}>Read our complete WCAG 2.1 AA and GIGW 3.0 conformance statement.</p>
        </div>
        <Link href="/accessibility" style={{ padding: '0.55rem 1.25rem', borderRadius: '8px', border: '1px solid #cbd5e1', color: 'var(--navy)', textDecoration: 'none', fontWeight: 600, fontSize: '0.88rem' }}>
          View Accessibility Statement &rarr;
        </Link>
      </div>
    </main>
  );
}
