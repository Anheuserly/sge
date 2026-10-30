"use client";

import { useState, useId } from "react";
import Image from "next/image";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import { company, appLinks } from "@/lib/content";
import {
  companyProjectsData,
  credentialDocumentsData,
} from "@/lib/companyProjects";

export default function AboutProjectsCredentialsHub() {
  const [selectedSector, setSelectedSector] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeCredentialCat, setActiveCredentialCat] = useState<string>("All");
  const searchInputId = useId();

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
              Select any project below to open its full engineering case study,
              site gallery, technical specifications, and completion certificates.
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
              placeholder="Search by project name, client (Voltas, Adani, Flipkart, DLF), location, or discipline..."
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

        {/* Projects Grid — Each Card Links to Dedicated Case Study Page */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: "1.25rem",
          }}
        >
          {filteredProjects.map((proj) => {
            const hasCert = !!proj.completionCertPdf;
            const hasWO = !!proj.workOrderPdf;

            return (
              <Link
                key={proj.id}
                href={`/about/projects/${proj.slug}`}
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: "16px",
                  overflow: "hidden",
                  border: "1px solid var(--line)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  textDecoration: "none",
                  transition:
                    "transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-3px)";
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
                  {/* Visual Image Header */}
                  <div
                    style={{
                      position: "relative",
                      height: "175px",
                      width: "100%",
                      backgroundColor: "var(--navy)",
                    }}
                  >
                    <Image
                      src={proj.heroImage}
                      alt={proj.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 380px"
                      style={{ objectFit: "cover" }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "linear-gradient(180deg, rgba(11,19,43,0.45) 0%, transparent 45%, rgba(11,19,43,0.75) 100%)",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: "0.75rem",
                        left: "0.85rem",
                        right: "0.85rem",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "0.68rem",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                          padding: "0.24rem 0.6rem",
                          borderRadius: "4px",
                          backgroundColor: "var(--navy)",
                          color: "#ffffff",
                        }}
                      >
                        {proj.sector}
                      </span>
                      <span
                        style={{
                          fontSize: "0.68rem",
                          fontWeight: 700,
                          padding: "0.24rem 0.6rem",
                          borderRadius: "4px",
                          backgroundColor:
                            proj.status === "Completed"
                              ? "#ffffff"
                              : "var(--brand)",
                          color:
                            proj.status === "Completed"
                              ? "var(--navy)"
                              : "#ffffff",
                        }}
                      >
                        ● {proj.status}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div style={{ padding: "1.25rem 1.25rem 0.85rem" }}>
                    <h3
                      style={{
                        fontSize: "1.06rem",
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
                        padding: "0.65rem 0.85rem",
                        borderRadius: "8px",
                        border: "1px solid var(--line)",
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
                </div>

                <div
                  style={{
                    padding: "0.75rem 1.25rem 1.15rem",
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
                      fontSize: "0.82rem",
                    }}
                  >
                    Full Case Study →
                  </span>
                </div>
              </Link>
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
          <h2 style={{ margin: "0 0 0.35rem", fontFamily: "Arial, Helvetica, sans-serif", letterSpacing: "0" }}>
            Contact <span style={{ fontFamily: "Arial, Helvetica, sans-serif", textTransform: "uppercase" }}>SHREE GANESH ENTERPRISES</span>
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
