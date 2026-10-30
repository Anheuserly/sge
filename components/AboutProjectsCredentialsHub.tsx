"use client";

import { useState, useId, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import { company, appLinks } from "@/lib/content";
import {
  companyProjectsData,
  credentialDocumentsData,
  ProjectRecord,
} from "@/lib/companyProjects";

export default function AboutProjectsCredentialsHub() {
  const [selectedSector, setSelectedSector] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeProject, setActiveProject] = useState<ProjectRecord | null>(null);
  const [activeCredentialCat, setActiveCredentialCat] = useState<string>("All");
  const searchInputId = useId();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveProject(null);
      }
    };
    if (activeProject) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeProject]);

  const sectors = [
    "All",
    "Data Center",
    "Commercial",
    "Industrial",
    "Residential",
    "Healthcare",
    "Institutional",
    "Hospitality",
  ];

  const credentialCategories = [
    "All",
    "Legal & Statutory",
    "Financial Capability",
    "Experience & Certificates",
    "Corporate Deck",
  ];

  const filteredProjects = companyProjectsData.filter((p) => {
    const matchesSector =
      selectedSector === "All" || p.sector === selectedSector;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.client.toLowerCase().includes(q) ||
      p.location.toLowerCase().includes(q) ||
      p.officerName.toLowerCase().includes(q) ||
      p.disciplines.some((d) => d.toLowerCase().includes(q));
    return matchesSector && matchesSearch;
  });

  const filteredCredentials = credentialDocumentsData.filter((doc) => {
    return (
      activeCredentialCat === "All" || doc.category === activeCredentialCat
    );
  });

  const totalValue = companyProjectsData
    .reduce((acc, p) => acc + p.costInLacs, 0)
    .toFixed(2);

  return (
    <div style={{ marginTop: "3rem" }}>
      {/* Sticky Quick Jump Navigation Bar (Strict 3-Color Palette) */}
      <div
        style={{
          display: "flex",
          gap: "0.6rem",
          justifyContent: "center",
          flexWrap: "wrap",
          position: "sticky",
          top: "4.75rem",
          zIndex: 30,
          backgroundColor: "rgba(255, 255, 255, 0.96)",
          backdropFilter: "blur(10px)",
          padding: "0.55rem",
          borderRadius: "12px",
          boxShadow: "0 4px 20px rgba(11, 19, 43, 0.06)",
          border: "1px solid var(--line)",
          maxWidth: "680px",
          margin: "0 auto 3.5rem",
        }}
      >
        <a
          href="#projects"
          style={{
            padding: "0.5rem 1.15rem",
            borderRadius: "8px",
            backgroundColor: "var(--navy)",
            color: "#ffffff",
            textDecoration: "none",
            fontSize: "0.84rem",
            fontWeight: 700,
          }}
        >
          Projects &amp; Track Record
        </a>
        <a
          href="#credentials"
          style={{
            padding: "0.5rem 1.15rem",
            borderRadius: "8px",
            backgroundColor: "var(--surface-alt)",
            border: "1px solid var(--line)",
            color: "var(--navy)",
            textDecoration: "none",
            fontSize: "0.84rem",
            fontWeight: 700,
          }}
        >
          Credentials &amp; PDFs
        </a>
        <a
          href="#contact"
          style={{
            padding: "0.5rem 1.15rem",
            borderRadius: "8px",
            backgroundColor: "var(--brand)",
            color: "#ffffff",
            textDecoration: "none",
            fontSize: "0.84rem",
            fontWeight: 700,
          }}
        >
          Contact &amp; Desks
        </a>
      </div>

      {/* ======================================================== */}
      {/* SECTION 1: PROJECTS & TRACK RECORD                       */}
      {/* ======================================================== */}
      <section
        id="projects"
        style={{
          scrollMarginTop: "6rem",
          marginBottom: "4.5rem",
          backgroundColor: "var(--surface-alt)",
          borderRadius: "20px",
          padding: "clamp(1.75rem, 3.5vw, 2.75rem)",
          border: "1px solid var(--line)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: "1.5rem",
            marginBottom: "2rem",
          }}
        >
          <div>
            <span className="eyebrow">Verified Track Record</span>
            <h2 style={{ margin: "0 0 0.35rem" }}>
              Completed &amp; Secured Projects
            </h2>
            <p className="muted" style={{ margin: 0, maxWidth: "620px" }}>
              Click any project card to inspect contract value, dates, verifying
              officer reference, and official signed certificates.
            </p>
          </div>

          <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
            <div>
              <span
                style={{
                  display: "block",
                  fontSize: "1.5rem",
                  fontWeight: 800,
                  color: "var(--navy)",
                  fontFamily: "var(--font-heading)",
                }}
              >
                {companyProjectsData.length} Projects
              </span>
              <span style={{ fontSize: "0.78rem", color: "var(--muted)", fontWeight: 600 }}>
                Zero Litigation Record
              </span>
            </div>
            <div style={{ borderLeft: "1px solid var(--line)", paddingLeft: "1.5rem" }}>
              <span
                style={{
                  display: "block",
                  fontSize: "1.5rem",
                  fontWeight: 800,
                  color: "var(--brand)",
                  fontFamily: "var(--font-heading)",
                }}
              >
                ₹{totalValue} L+
              </span>
              <span style={{ fontSize: "0.78rem", color: "var(--muted)", fontWeight: 600 }}>
                Audited Contract Volume
              </span>
            </div>
          </div>
        </div>

        {/* Search & Sector Filters */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.85rem",
            marginBottom: "1.75rem",
          }}
        >
          <div>
            <label htmlFor={searchInputId} style={{ display: "none" }}>
              Search projects
            </label>
            <input
              id={searchInputId}
              type="text"
              placeholder="Search by project name, client (Voltas, Adani, Flipkart, DLF), location, or officer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: "100%",
                padding: "0.8rem 1.15rem",
                borderRadius: "10px",
                border: "1px solid var(--line)",
                fontSize: "0.92rem",
                backgroundColor: "#ffffff",
              }}
            />
          </div>

          <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
            {sectors.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSelectedSector(sec)}
                style={{
                  padding: "0.42rem 0.9rem",
                  borderRadius: "8px",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  border:
                    selectedSector === sec
                      ? "1px solid var(--navy)"
                      : "1px solid var(--line)",
                  backgroundColor:
                    selectedSector === sec ? "var(--navy)" : "#ffffff",
                  color: selectedSector === sec ? "#ffffff" : "var(--muted)",
                  transition: "all 0.15s ease",
                }}
              >
                {sec}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))",
            gap: "1.15rem",
          }}
        >
          {filteredProjects.map((proj) => {
            const hasCert = !!proj.completionCertPdf;
            const hasWO = !!proj.workOrderPdf;

            return (
              <div
                key={proj.id}
                onClick={() => setActiveProject(proj)}
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: "14px",
                  padding: "1.35rem",
                  border: "1px solid var(--line)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  cursor: "pointer",
                  transition: "transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.borderColor = "var(--navy)";
                  e.currentTarget.style.boxShadow = "var(--shadow)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.borderColor = "var(--line)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "0.65rem",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                        padding: "0.22rem 0.55rem",
                        borderRadius: "6px",
                        backgroundColor: "var(--surface-alt)",
                        border: "1px solid var(--line)",
                        color: "var(--navy)",
                      }}
                    >
                      {proj.sector}
                    </span>
                    <span
                      style={{
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        color:
                          proj.status === "Completed"
                            ? "var(--navy)"
                            : "var(--brand)",
                      }}
                    >
                      ● {proj.status}
                    </span>
                  </div>

                  <h3
                    style={{
                      fontSize: "1.05rem",
                      fontWeight: 700,
                      color: "var(--navy)",
                      margin: "0 0 0.35rem",
                      lineHeight: 1.35,
                    }}
                  >
                    {proj.name}
                  </h3>

                  <p
                    style={{
                      fontSize: "0.82rem",
                      color: "var(--muted)",
                      margin: "0 0 0.85rem",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {proj.location}
                  </p>

                  <div
                    style={{
                      backgroundColor: "var(--surface-alt)",
                      padding: "0.7rem 0.85rem",
                      borderRadius: "8px",
                      border: "1px solid var(--line)",
                      marginBottom: "0.85rem",
                      fontSize: "0.82rem",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <span
                      style={{
                        color: "var(--muted)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {proj.client.split("\n")[0]}
                    </span>
                    <strong
                      style={{
                        color: "var(--navy)",
                        fontWeight: 800,
                        whiteSpace: "nowrap",
                      }}
                    >
                      ₹{proj.costInLacs.toFixed(2)} L
                    </strong>
                  </div>
                </div>

                <div
                  style={{
                    paddingTop: "0.65rem",
                    borderTop: "1px solid var(--line)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    {hasCert && (
                      <span
                        style={{
                          fontSize: "0.68rem",
                          backgroundColor: "var(--navy)",
                          color: "#ffffff",
                          padding: "0.18rem 0.5rem",
                          borderRadius: "4px",
                          fontWeight: 600,
                        }}
                      >
                        Certificate PDF
                      </span>
                    )}
                    {hasWO && (
                      <span
                        style={{
                          fontSize: "0.68rem",
                          backgroundColor: "var(--surface-alt)",
                          border: "1px solid var(--line)",
                          color: "var(--navy)",
                          padding: "0.18rem 0.5rem",
                          borderRadius: "4px",
                          fontWeight: 600,
                        }}
                      >
                        Work Order
                      </span>
                    )}
                  </div>

                  <span
                    style={{
                      color: "var(--brand)",
                      fontWeight: 700,
                      fontSize: "0.8rem",
                    }}
                  >
                    Inspect →
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {filteredProjects.length === 0 && (
          <div style={{ textAlign: "center", padding: "2.5rem 1rem", color: "var(--muted)" }}>
            <p>No matching projects found.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedSector("All");
                setSearchQuery("");
              }}
              className="button ghost small"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* ======================================================== */}
      {/* PROJECT DETAILS MODAL                                    */}
      {/* ======================================================== */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            backgroundColor: "rgba(11, 19, 43, 0.72)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveProject(null);
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "18px",
              maxWidth: "660px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "2rem",
              boxShadow: "0 24px 48px rgba(11, 19, 43, 0.25)",
              border: "1px solid var(--line)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "1rem",
                marginBottom: "1rem",
              }}
            >
              <div>
                <span className="eyebrow" style={{ marginBottom: "0.25rem" }}>
                  Project #{activeProject.id} • {activeProject.sector} • {activeProject.contractorEntity}
                </span>
                <h3 style={{ fontSize: "1.35rem", margin: 0 }}>
                  {activeProject.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close dialog"
                style={{
                  background: "var(--surface-alt)",
                  border: "1px solid var(--line)",
                  borderRadius: "8px",
                  width: "34px",
                  height: "34px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1rem",
                  cursor: "pointer",
                  color: "var(--navy)",
                  flexShrink: 0,
                }}
              >
                ✕
              </button>
            </div>

            <p
              style={{
                color: "var(--muted)",
                fontSize: "0.92rem",
                lineHeight: 1.55,
                marginBottom: "1.25rem",
                backgroundColor: "var(--surface-alt)",
                padding: "0.9rem 1rem",
                borderRadius: "10px",
                border: "1px solid var(--line)",
              }}
            >
              {activeProject.description}
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "0.85rem",
                marginBottom: "1.25rem",
              }}
            >
              <div
                style={{
                  border: "1px solid var(--line)",
                  padding: "0.8rem 1rem",
                  borderRadius: "10px",
                }}
              >
                <span style={{ fontSize: "0.74rem", color: "var(--muted)", display: "block" }}>
                  Contract Work Value
                </span>
                <strong style={{ fontSize: "1.15rem", color: "var(--brand)" }}>
                  ₹{activeProject.costInLacs.toFixed(2)} Lacs
                </strong>
              </div>

              <div
                style={{
                  border: "1px solid var(--line)",
                  padding: "0.8rem 1rem",
                  borderRadius: "10px",
                }}
              >
                <span style={{ fontSize: "0.74rem", color: "var(--muted)", display: "block" }}>
                  Status &amp; Litigation
                </span>
                <strong style={{ fontSize: "0.92rem", color: "var(--navy)" }}>
                  {activeProject.status} ({activeProject.litigation})
                </strong>
              </div>

              <div
                style={{
                  border: "1px solid var(--line)",
                  padding: "0.8rem 1rem",
                  borderRadius: "10px",
                }}
              >
                <span style={{ fontSize: "0.74rem", color: "var(--muted)", display: "block" }}>
                  Commencement Date
                </span>
                <strong style={{ fontSize: "0.92rem", color: "var(--navy)" }}>
                  {activeProject.commencementDate}
                </strong>
              </div>

              <div
                style={{
                  border: "1px solid var(--line)",
                  padding: "0.8rem 1rem",
                  borderRadius: "10px",
                }}
              >
                <span style={{ fontSize: "0.74rem", color: "var(--muted)", display: "block" }}>
                  Duration &amp; Completion
                </span>
                <strong style={{ fontSize: "0.92rem", color: "var(--navy)" }}>
                  {activeProject.duration} ({activeProject.actualCompletionDate})
                </strong>
              </div>
            </div>

            <div
              style={{
                backgroundColor: "var(--surface-alt)",
                border: "1px solid var(--line)",
                borderRadius: "10px",
                padding: "1rem",
                marginBottom: "1.25rem",
                fontSize: "0.88rem",
              }}
            >
              <div style={{ marginBottom: "0.65rem" }}>
                <strong style={{ color: "var(--navy)" }}>Sponsoring Organization:</strong>
                <p style={{ margin: "0.15rem 0 0", color: "var(--ink)" }}>{activeProject.client}</p>
                <p style={{ margin: "0.1rem 0 0", color: "var(--muted)", fontSize: "0.8rem" }}>
                  {activeProject.clientAddress}
                </p>
              </div>

              <div style={{ borderTop: "1px solid var(--line)", paddingTop: "0.65rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                <div>
                  <span style={{ fontSize: "0.75rem", color: "var(--muted)", display: "block" }}>
                    Reference Officer:
                  </span>
                  <strong style={{ color: "var(--navy)" }}>{activeProject.officerName}</strong>
                </div>
                <a
                  href={`tel:${activeProject.officerPhone.replace(/\s+/g, "")}`}
                  style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid var(--line)",
                    padding: "0.35rem 0.75rem",
                    borderRadius: "6px",
                    color: "var(--brand)",
                    fontWeight: 700,
                    fontSize: "0.82rem",
                  }}
                >
                  Call +91 {activeProject.officerPhone}
                </a>
              </div>
            </div>

            {(activeProject.completionCertPdf ||
              activeProject.workOrderPdf ||
              activeProject.clientLetterPdf) && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {activeProject.completionCertPdf && (
                  <a
                    href={encodeURI(activeProject.completionCertPdf)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      backgroundColor: "var(--navy)",
                      padding: "0.75rem 1rem",
                      borderRadius: "8px",
                      color: "#ffffff",
                      fontWeight: 700,
                      fontSize: "0.86rem",
                    }}
                  >
                    <span>Official Completion Certificate (PDF)</span>
                    <span>Open ↗</span>
                  </a>
                )}

                {activeProject.workOrderPdf && (
                  <a
                    href={encodeURI(activeProject.workOrderPdf)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      backgroundColor: "var(--surface-alt)",
                      border: "1px solid var(--line)",
                      padding: "0.75rem 1rem",
                      borderRadius: "8px",
                      color: "var(--navy)",
                      fontWeight: 700,
                      fontSize: "0.86rem",
                    }}
                  >
                    <span>Contract Work Order (PDF)</span>
                    <span>Open ↗</span>
                  </a>
                )}

                {activeProject.clientLetterPdf && (
                  <a
                    href={encodeURI(activeProject.clientLetterPdf)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      backgroundColor: "var(--surface-alt)",
                      border: "1px solid var(--line)",
                      padding: "0.75rem 1rem",
                      borderRadius: "8px",
                      color: "var(--navy)",
                      fontWeight: 700,
                      fontSize: "0.86rem",
                    }}
                  >
                    <span>Client Satisfaction Letter (PDF)</span>
                    <span>Open ↗</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SECTION 2: COMPANY CREDENTIALS & STATUTORY VAULT         */}
      {/* ======================================================== */}
      <section
        id="credentials"
        style={{
          scrollMarginTop: "6rem",
          marginBottom: "4.5rem",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: "1rem",
            marginBottom: "1.75rem",
          }}
        >
          <div>
            <span className="eyebrow">Statutory &amp; Financial Records</span>
            <h2 style={{ margin: "0 0 0.35rem" }}>Official Credential Vault</h2>
            <p className="muted" style={{ margin: 0 }}>
              Verified registrations, audited balance sheets, and completion certificates.
            </p>
          </div>

          <a
            href={encodeURI("/credential/SGE PPT 2025.pdf")}
            target="_blank"
            rel="noopener noreferrer"
            className="button"
          >
            Download SGE Profile Deck 2025 (PDF) ↗
          </a>
        </div>

        {/* Category Filter Pills */}
        <div
          style={{
            display: "flex",
            gap: "0.45rem",
            flexWrap: "wrap",
            marginBottom: "1.5rem",
          }}
        >
          {credentialCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCredentialCat(cat)}
              style={{
                padding: "0.42rem 0.95rem",
                borderRadius: "8px",
                fontSize: "0.8rem",
                fontWeight: 600,
                cursor: "pointer",
                border:
                  activeCredentialCat === cat
                    ? "1px solid var(--navy)"
                    : "1px solid var(--line)",
                backgroundColor:
                  activeCredentialCat === cat ? "var(--navy)" : "#ffffff",
                color: activeCredentialCat === cat ? "#ffffff" : "var(--muted)",
                transition: "all 0.15s ease",
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Credentials Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "1.15rem",
          }}
        >
          {filteredCredentials.map((doc) => (
            <div
              key={doc.id}
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "14px",
                padding: "1.35rem",
                border: "1px solid var(--line)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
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
                      color: "var(--brand)",
                    }}
                  >
                    {doc.category}
                  </span>
                  <span
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 600,
                      backgroundColor: "var(--surface-alt)",
                      border: "1px solid var(--line)",
                      color: "var(--navy)",
                      padding: "0.18rem 0.5rem",
                      borderRadius: "4px",
                    }}
                  >
                    {doc.badge}
                  </span>
                </div>

                <h4
                  style={{
                    fontSize: "1rem",
                    fontWeight: 700,
                    color: "var(--navy)",
                    margin: "0 0 0.35rem",
                    lineHeight: 1.35,
                  }}
                >
                  {doc.title}
                </h4>

                <p style={{ fontSize: "0.8rem", color: "var(--muted)", margin: "0 0 0.5rem" }}>
                  {doc.issuingAuthority}
                  {doc.referenceNo ? ` • ${doc.referenceNo}` : ""}
                </p>

                <p style={{ fontSize: "0.84rem", color: "var(--muted)", margin: "0 0 1.15rem", lineHeight: 1.45 }}>
                  {doc.description}
                </p>
              </div>

              <a
                href={encodeURI(doc.pdfUrl)}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  backgroundColor: "var(--surface-alt)",
                  border: "1px solid var(--line)",
                  color: "var(--navy)",
                  padding: "0.55rem 0.9rem",
                  borderRadius: "8px",
                  fontWeight: 700,
                  fontSize: "0.82rem",
                  textDecoration: "none",
                }}
              >
                <span>Open PDF Document</span>
                <span style={{ color: "var(--brand)" }}>↗</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* ======================================================== */}
      {/* SECTION 3: DIRECT CONTACT & HELPLINES                    */}
      {/* ======================================================== */}
      <section
        id="contact"
        style={{
          scrollMarginTop: "6rem",
          marginBottom: "2rem",
          backgroundColor: "var(--surface-alt)",
          borderRadius: "20px",
          padding: "clamp(1.75rem, 3.5vw, 2.75rem)",
          border: "1px solid var(--line)",
        }}
      >
        <div style={{ marginBottom: "2rem" }}>
          <span className="eyebrow">Direct Engagement</span>
          <h2 style={{ margin: "0 0 0.35rem" }}>
            Contact Shree Ganesh Enterprises
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            Head office, 24/7 helplines, departmental desks, and online service requests.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "2rem",
            alignItems: "start",
          }}
        >
          {/* Left Column: Direct Info & Desks */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div
              style={{
                backgroundColor: "#ffffff",
                padding: "1.5rem",
                borderRadius: "14px",
                border: "1px solid var(--line)",
              }}
            >
              <h3 style={{ fontSize: "1.1rem", marginBottom: "0.85rem" }}>
                Corporate Headquarters
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.88rem", color: "var(--muted)" }}>
                <div>
                  <strong style={{ color: "var(--navy)", display: "block" }}>Registered Address:</strong>
                  <span>{company.address}</span>
                </div>
                <div>
                  <strong style={{ color: "var(--navy)", display: "block" }}>24/7 Helplines:</strong>
                  <a href="tel:+919871936847" style={{ color: "var(--brand)", fontWeight: 700 }}>+91 98719 36847</a>
                  {" / "}
                  <a href="tel:+918527378555" style={{ color: "var(--brand)", fontWeight: 700 }}>+91 85273 78555</a>
                  {" / "}
                  <a href="tel:+918171486963" style={{ color: "var(--brand)", fontWeight: 700 }}>+91 81714 86963</a>
                </div>
                <div>
                  <strong style={{ color: "var(--navy)", display: "block" }}>Primary Email:</strong>
                  <a href="mailto:support@amcmep.in" style={{ color: "var(--brand)", fontWeight: 600 }}>support@amcmep.in</a>
                  {" • "}
                  <a href="mailto:admin@amcmep.in" style={{ color: "var(--brand)", fontWeight: 600 }}>admin@amcmep.in</a>
                </div>
              </div>
            </div>

            <div
              style={{
                backgroundColor: "#ffffff",
                padding: "1.5rem",
                borderRadius: "14px",
                border: "1px solid var(--line)",
              }}
            >
              <h3 style={{ fontSize: "1.1rem", marginBottom: "0.85rem" }}>
                Departmental Desks
              </h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                  gap: "0.65rem",
                  fontSize: "0.82rem",
                }}
              >
                {[
                  { role: "Administration & Electrical", name: "Nishu Thakur", email: "nishu@amcmep.in" },
                  { role: "Core Systems & Operations", name: "Shubham Kumar", email: "shubham@amcmep.in" },
                  { role: "HVAC & Architecture", name: "Shashank Saini", email: "shashank@amcmep.in" },
                  { role: "Technical Leadership", name: "Anil Saini", email: "anil@amcmep.in" },
                  { role: "Electrical Engineering", name: "Electrical Desk", email: "electrical@amcmep.in" },
                  { role: "Tenders & Estimations", name: "Tender Desk", email: "tenders@amcmep.in" },
                ].map((desk) => (
                  <div
                    key={desk.email}
                    style={{
                      padding: "0.6rem 0.75rem",
                      backgroundColor: "var(--surface-alt)",
                      borderRadius: "8px",
                      border: "1px solid var(--line)",
                    }}
                  >
                    <span style={{ display: "block", color: "var(--muted)", fontSize: "0.7rem", fontWeight: 600 }}>
                      {desk.role}
                    </span>
                    <strong style={{ color: "var(--navy)", display: "block" }}>{desk.name}</strong>
                    <a href={`mailto:${desk.email}`} style={{ color: "var(--brand)", fontWeight: 600 }}>
                      {desk.email}
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                backgroundColor: "var(--navy)",
                color: "#ffffff",
                padding: "1.5rem",
                borderRadius: "14px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "1rem",
              }}
            >
              <div>
                <strong style={{ display: "block", fontSize: "1rem", marginBottom: "0.2rem" }}>
                  {appLinks.name}
                </strong>
                <span style={{ fontSize: "0.82rem", color: "#cbd5e1" }}>
                  Available on iOS &amp; Android
                </span>
              </div>
              <div style={{ display: "flex", gap: "0.6rem" }}>
                <Link href={appLinks.appStore} target="_blank" rel="noreferrer">
                  <Image src="/badges/app-store.svg" alt="App Store" width={120} height={36} />
                </Link>
                <Link href={appLinks.playStore} target="_blank" rel="noreferrer">
                  <Image src="/badges/google-play.svg" alt="Google Play" width={120} height={36} />
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div
            style={{
              backgroundColor: "#ffffff",
              padding: "1.75rem",
              borderRadius: "14px",
              border: "1px solid var(--line)",
            }}
          >
            <h3 style={{ fontSize: "1.2rem", marginBottom: "0.35rem" }}>
              Send a Project or Service Inquiry
            </h3>
            <p className="muted" style={{ fontSize: "0.88rem", marginBottom: "1.25rem" }}>
              Our engineering team responds within 2 business hours.
            </p>
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
