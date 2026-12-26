"use client";

import { useState } from "react";
import {
  FileText,
  ShieldCheck,
  CheckCircle2,
  Download,
  ExternalLink,
  Award,
  Building2,
  Scale,
  Send,
  Lock,
} from "lucide-react";
import { credentialDocumentsData } from "@/lib/companyProjects";
import { company, gstRegistrations } from "@/lib/content";

export default function TenderPrequalificationVault() {
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const categories = [
    "All",
    "Legal & Statutory",
    "Financial Capability",
    "Experience & Certificates",
    "Corporate Deck",
  ];

  const filteredDocs = credentialDocumentsData.filter((doc) => {
    if (activeCategory === "All") return true;
    return doc.category === activeCategory;
  });

  const primaryPhone = company.phones[0] || "9871936847";
  const tenderWaUrl = `https://wa.me/91${primaryPhone}?text=${encodeURIComponent(
    "Hello S.S. Engineers Tender Desk, we are prequalifying MEP/Fire contractors for an upcoming project. Please share your complete audited tender pack."
  )}`;

  return (
    <div
      id="tender-dossier"
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "20px",
        border: "1px solid var(--line)",
        boxShadow: "0 10px 30px rgba(11,19,43,0.06)",
        overflow: "hidden",
      }}
    >
      {/* Top Banner */}
      <div
        style={{
          backgroundColor: "var(--navy)",
          color: "#ffffff",
          padding: "2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1.5rem",
        }}
      >
        <div>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              fontSize: "0.74rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--brand)",
              backgroundColor: "rgba(200,24,29,0.15)",
              padding: "0.25rem 0.65rem",
              borderRadius: "4px",
              marginBottom: "0.5rem",
            }}
          >
            <ShieldCheck size={13} /> Institutional Tender Verification Vault
          </span>
          <h3
            style={{
              fontSize: "clamp(1.3rem, 2.2vw, 1.75rem)",
              fontWeight: 800,
              margin: 0,
              fontFamily: "var(--font-heading)",
            }}
          >
            Contractor Prequalification &amp; Compliance Dossier
          </h3>
          <p style={{ margin: "0.4rem 0 0", fontSize: "0.88rem", color: "#cbd5e1", maxWidth: "650px" }}>
            Direct access to official certificates, statutory filings, tax registrations, and performance records for PMC consultants, architects, and government tender authorities.
          </p>
        </div>

        <a
          href={tenderWaUrl}
          target="_blank"
          rel="noreferrer"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.85rem 1.35rem",
            borderRadius: "10px",
            backgroundColor: "var(--brand)",
            color: "#ffffff",
            fontWeight: 700,
            fontSize: "0.9rem",
            textDecoration: "none",
            boxShadow: "0 4px 12px rgba(200,24,29,0.35)",
          }}
        >
          <Send size={15} /> Request Full Tender Pack →
        </a>
      </div>

      {/* Summary Matrix Strip */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1px",
          backgroundColor: "var(--line)",
          borderBottom: "1px solid var(--line)",
        }}
      >
        {[
          { label: "Statutory Standards", value: "NBC 2016 Part 4 & 8", sub: "DFS & CEA Compliant" },
          { label: "Dual GSTIN Filings", value: "Delhi & Haryana", sub: "Active & Good Standing" },
          { label: "MSME Classification", value: "Govt. of India", sub: "Udyam Registered" },
          { label: "Statutory Manpower", value: "EPFO & ESIC", sub: "100% On-Site Compliant" },
          { label: "Litigation Record", value: "NIL / Clear", sub: "Zero Active Disputes" },
        ].map((item, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: "#ffffff",
              padding: "1.2rem 1.4rem",
            }}
          >
            <span style={{ fontSize: "0.72rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
              {item.label}
            </span>
            <strong style={{ fontSize: "1.1rem", color: "var(--navy)", display: "block", marginTop: "0.2rem" }}>
              {item.value}
            </strong>
            <span style={{ fontSize: "0.74rem", color: "#22c55e", fontWeight: 600 }}>
              ✓ {item.sub}
            </span>
          </div>
        ))}
      </div>

      {/* Category Tabs */}
      <div style={{ padding: "1.5rem 2rem 0" }}>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: "0.5rem 1rem",
                borderRadius: "8px",
                fontSize: "0.82rem",
                fontWeight: 600,
                cursor: "pointer",
                border: activeCategory === cat ? "1px solid var(--navy)" : "1px solid var(--line)",
                backgroundColor: activeCategory === cat ? "var(--navy)" : "#ffffff",
                color: activeCategory === cat ? "#ffffff" : "var(--muted)",
                transition: "all 0.15s ease",
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Documents Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: "1.25rem",
          padding: "1.5rem 2rem 2rem",
        }}
      >
        {filteredDocs.map((doc) => (
          <div
            key={doc.id}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              padding: "1.35rem",
              border: "1px solid var(--line)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              transition: "transform 0.15s ease, box-shadow 0.15s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "var(--shadow)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "0.6rem",
                }}
              >
                <span
                  style={{
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    padding: "0.2rem 0.5rem",
                    borderRadius: "4px",
                    backgroundColor: "var(--surface-alt)",
                    color: "var(--navy)",
                    border: "1px solid var(--line)",
                  }}
                >
                  {doc.badge}
                </span>

                <span style={{ fontSize: "0.72rem", color: "var(--muted)" }}>
                  {doc.category}
                </span>
              </div>

              <h4
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  color: "var(--navy)",
                  margin: "0 0 0.4rem",
                  lineHeight: 1.35,
                }}
              >
                {doc.title}
              </h4>

              <p style={{ fontSize: "0.78rem", color: "var(--muted)", margin: "0 0 0.85rem" }}>
                {doc.description}
              </p>

              {doc.referenceNo && (
                <div
                  style={{
                    fontSize: "0.74rem",
                    color: "var(--navy)",
                    backgroundColor: "var(--surface-alt)",
                    padding: "0.35rem 0.6rem",
                    borderRadius: "6px",
                    marginBottom: "1rem",
                    fontFamily: "monospace",
                  }}
                >
                  Ref: {doc.referenceNo}
                </div>
              )}
            </div>

            <div
              style={{
                display: "flex",
                gap: "0.5rem",
                borderTop: "1px solid var(--line)",
                paddingTop: "0.85rem",
              }}
            >
              <a
                href={doc.pdfUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  flex: 1,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.4rem",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  color: "var(--navy)",
                  backgroundColor: "var(--surface-alt)",
                  border: "1px solid var(--line)",
                  padding: "0.55rem 0.8rem",
                  borderRadius: "6px",
                  textDecoration: "none",
                  transition: "background-color 0.15s ease",
                }}
              >
                <ExternalLink size={13} /> View Official PDF
              </a>

              <a
                href={doc.pdfUrl}
                download
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.8rem",
                  color: "var(--brand)",
                  backgroundColor: "rgba(200,24,29,0.06)",
                  border: "1px solid rgba(200,24,29,0.2)",
                  padding: "0.55rem 0.75rem",
                  borderRadius: "6px",
                  textDecoration: "none",
                }}
                title="Direct Download"
              >
                <Download size={14} />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
