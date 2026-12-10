import Link from "next/link";
import { ArrowRight, Briefcase, CheckCircle2, FileImage, Mail, MapPin, Phone, Clock } from "lucide-react";
import { careersContent, company } from "@/lib/content";

export const metadata = {
  alternates: { canonical: "/careers" },
  title: "Careers | 4 Open Positions at Shree Ganesh Enterprises (SGE)",
  description:
    "Explore 4 active job openings at Shree Ganesh Enterprises (SGE), New Delhi: Accountant, MEP Engineer & Tender Specialist, Site Engineer, and AutoCAD & 3ds Max 3D Draftsman.",
};

export default function CareersPage() {
  return (
    <main style={{ maxWidth: 1140, margin: "0 auto", padding: "56px 20px 80px" }}>
      {/* Corporate Hero Header */}
      <section
        style={{
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
          color: "#f8fafc",
          borderRadius: 20,
          padding: "44px 36px",
          marginBottom: 40,
          border: "1px solid rgba(148, 163, 184, 0.2)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 28,
        }}
      >
        <div style={{ maxWidth: 660 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "5px 12px",
              borderRadius: 999,
              backgroundColor: "rgba(200, 24, 29, 0.18)",
              border: "1px solid rgba(239, 68, 68, 0.45)",
              color: "#fca5a5",
              fontSize: "0.75rem",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              marginBottom: 14,
            }}
          >
            {company.name} &bull; Est. {company.founded} &bull; {company.iso}
          </div>
          <h1
            style={{
              margin: "0 0 12px",
              fontSize: "clamp(1.9rem, 3.6vw, 2.75rem)",
              fontWeight: 800,
              lineHeight: 1.15,
              color: "#ffffff",
            }}
          >
            Build Landmark MEP &amp; Infrastructure Projects With Us
          </h1>
          <p style={{ margin: 0, color: "#cbd5e1", fontSize: "1.02rem", lineHeight: 1.6 }}>
            We are hiring across Engineering, Tendering, Site Execution, 3D CAD Design, and Finance at our New Delhi headquarters and NCR project sites.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 260 }}>
          <Link
            href="/careers/posters"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: "13px 20px",
              backgroundColor: "#c8181d",
              color: "#ffffff",
              borderRadius: 10,
              fontWeight: 700,
              textDecoration: "none",
              fontSize: "0.92rem",
            }}
          >
            <FileImage size={17} /> Hiring Poster Studio (4 Roles)
          </Link>
          <a
            href={`tel:+91${company.phones[0]}`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: "11px 18px",
              backgroundColor: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(148,163,184,0.3)",
              color: "#f8fafc",
              borderRadius: 10,
              fontWeight: 600,
              textDecoration: "none",
              fontSize: "0.88rem",
            }}
          >
            <Phone size={15} /> HR Desk: +91 {company.phones[0]}
          </a>
        </div>
      </section>

      {/* 4 Open Vacancies Grid */}
      <section style={{ marginBottom: 48 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 24,
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: "1.65rem", fontWeight: 800, color: "#0f172a" }}>
              {careersContent.openRolesHeading}
            </h2>
            <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "0.92rem" }}>
              Immediate joining opportunities &bull; Full-time positions at Chattarpur Pahadi, New Delhi &amp; Delhi NCR
            </p>
          </div>
          <Link
            href="/careers/posters"
            style={{
              color: "#c8181d",
              fontWeight: 700,
              fontSize: "0.88rem",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            Download Shareable Job Posters <ArrowRight size={15} />
          </Link>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(460px, 1fr))",
            gap: 22,
          }}
        >
          {careersContent.roles.map((role, idx) => (
            <article
              key={role.title}
              style={{
                backgroundColor: "#ffffff",
                borderRadius: 16,
                border: "1px solid #e2e8f0",
                padding: "26px 26px 24px",
                boxShadow: "0 4px 18px rgba(15, 23, 42, 0.04)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 16,
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    marginBottom: 10,
                  }}
                >
                  <span
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      color: "#c8181d",
                      backgroundColor: "rgba(200, 24, 29, 0.08)",
                      padding: "4px 10px",
                      borderRadius: 6,
                    }}
                  >
                    0{idx + 1} &bull; {role.department}
                  </span>
                  <span
                    style={{
                      fontSize: "0.74rem",
                      fontWeight: 700,
                      color: "#0f172a",
                      backgroundColor: "#f1f5f9",
                      padding: "4px 10px",
                      borderRadius: 6,
                    }}
                  >
                    {role.type}
                  </span>
                </div>

                <h3 style={{ margin: "0 0 10px", fontSize: "1.3rem", fontWeight: 800, color: "#0f172a" }}>
                  {role.title}
                </h3>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 14,
                    fontSize: "0.82rem",
                    color: "#475569",
                    fontWeight: 600,
                    marginBottom: 12,
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <Clock size={14} color="#c8181d" /> {role.experience}
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <MapPin size={14} color="#64748b" /> {role.location}
                  </span>
                </div>

                <p style={{ margin: "0 0 14px", color: "#475569", fontSize: "0.92rem", lineHeight: 1.55 }}>
                  {role.summary}
                </p>

                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 7 }}>
                  {role.requirements.map((req) => (
                    <li
                      key={req}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 8,
                        color: "#334155",
                        fontSize: "0.86rem",
                        lineHeight: 1.45,
                      }}
                    >
                      <CheckCircle2 size={15} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 10,
                  paddingTop: 14,
                  borderTop: "1px solid #f1f5f9",
                }}
              >
                <a
                  href={`mailto:${careersContent.contactEmail}?subject=${encodeURIComponent(`Application: ${role.title} - SGE`)}`}
                  style={{
                    flex: 1,
                    minWidth: 160,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    padding: "10px 16px",
                    backgroundColor: "#0f172a",
                    color: "#ffffff",
                    borderRadius: 8,
                    fontWeight: 700,
                    textDecoration: "none",
                    fontSize: "0.86rem",
                  }}
                >
                  <Mail size={15} /> Apply via Email
                </a>
                <Link
                  href="/careers/posters"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    padding: "10px 14px",
                    backgroundColor: "#f8fafc",
                    border: "1px solid #cbd5e1",
                    color: "#0f172a",
                    borderRadius: 8,
                    fontWeight: 700,
                    textDecoration: "none",
                    fontSize: "0.84rem",
                  }}
                >
                  <Briefcase size={14} /> View Poster
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Bottom Application Strip */}
      <section
        style={{
          backgroundColor: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: 16,
          padding: "28px 32px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
        }}
      >
        <div>
          <h3 style={{ margin: "0 0 6px", fontSize: "1.25rem", fontWeight: 800, color: "#0f172a" }}>
            Walk-In &amp; Direct Resume Submission
          </h3>
          <p style={{ margin: 0, color: "#475569", fontSize: "0.9rem" }}>
            {company.address} &bull; Call {company.phones[0]} / {company.phones[1]}
          </p>
        </div>
        <a
          href={`mailto:${careersContent.contactEmail}?subject=Job Application - Shree Ganesh Enterprises`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "12px 22px",
            backgroundColor: "#c8181d",
            color: "#ffffff",
            fontWeight: 700,
            borderRadius: 10,
            textDecoration: "none",
            fontSize: "0.92rem",
          }}
        >
          <Mail size={16} /> Email CV to {careersContent.contactEmail}
        </a>
      </section>
    </main>
  );
}
