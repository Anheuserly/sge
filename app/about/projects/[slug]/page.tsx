import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { companyProjectsData } from "@/lib/companyProjects";

export function generateStaticParams() {
  return companyProjectsData.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = companyProjectsData.find((p) => p.slug === slug);
  if (!project) {
    return { title: "Project Not Found | Shree Ganesh Enterprises" };
  }
  return {
    title: `${project.name} | SGE Project Case Study`,
    description: project.description,
    alternates: { canonical: `/about/projects/${project.slug}` },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = companyProjectsData.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  const relatedProjects = companyProjectsData
    .filter((p) => p.id !== project.id)
    .slice(0, 3);

  return (
    <main className="container" style={{ padding: "2rem 0 4.5rem" }}>
      {/* Breadcrumb Navigation */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <Link
          href="/about#projects"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.45rem",
            color: "var(--navy)",
            fontWeight: 700,
            fontSize: "0.88rem",
            backgroundColor: "var(--surface-alt)",
            border: "1px solid var(--line)",
            padding: "0.5rem 1rem",
            borderRadius: "8px",
          }}
        >
          <span>←</span> Back to All Projects
        </Link>

        <span style={{ fontSize: "0.82rem", color: "var(--muted)", fontWeight: 600 }}>
          Project #{project.id} of {companyProjectsData.length} • Executed by{" "}
          <strong style={{ color: "var(--navy)" }}>{project.contractorEntity}</strong>
        </span>
      </div>

      {/* Full-Width Hero Image Banner */}
      <div
        style={{
          position: "relative",
          borderRadius: "20px",
          overflow: "hidden",
          minHeight: "clamp(320px, 44vw, 460px)",
          display: "flex",
          alignItems: "flex-end",
          backgroundColor: "var(--navy)",
          marginBottom: "2rem",
          boxShadow: "var(--shadow)",
        }}
      >
        <Image
          src={project.heroImage}
          alt={project.name}
          fill
          priority
          sizes="(max-width: 1280px) 100vw, 1220px"
          style={{ objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, rgba(11, 19, 43, 0.92) 0%, rgba(11, 19, 43, 0.65) 55%, rgba(11, 19, 43, 0.2) 100%), linear-gradient(180deg, transparent 40%, rgba(11, 19, 43, 0.85) 100%)",
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 2,
            padding: "clamp(1.75rem, 4vw, 3rem)",
            maxWidth: "820px",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: "0.6rem",
              flexWrap: "wrap",
              marginBottom: "0.85rem",
            }}
          >
            <span
              style={{
                backgroundColor: "var(--brand)",
                color: "#ffffff",
                padding: "0.3rem 0.8rem",
                borderRadius: "6px",
                fontSize: "0.74rem",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              {project.sector} Sector
            </span>
            <span
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.16)",
                backdropFilter: "blur(6px)",
                color: "#ffffff",
                padding: "0.3rem 0.8rem",
                borderRadius: "6px",
                fontSize: "0.74rem",
                fontWeight: 700,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              ● {project.status}
            </span>
          </div>

          <h1
            style={{
              color: "#ffffff",
              fontSize: "clamp(1.85rem, 3.5vw, 2.85rem)",
              margin: "0 0 0.65rem",
              lineHeight: 1.12,
            }}
          >
            {project.name}
          </h1>

          <p
            style={{
              color: "rgba(255, 255, 255, 0.86)",
              fontSize: "1rem",
              margin: 0,
              lineHeight: 1.5,
            }}
          >
            📍 {project.location}
          </p>
        </div>
      </div>

      {/* 4-Column Key Contract Metrics Bar */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem",
          marginBottom: "3rem",
        }}
      >
        <div
          style={{
            backgroundColor: "var(--surface-alt)",
            border: "1px solid var(--line)",
            borderRadius: "14px",
            padding: "1.25rem 1.4rem",
          }}
        >
          <span style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
            Audited Contract Value
          </span>
          <strong
            style={{
              fontSize: "1.55rem",
              color: "var(--brand)",
              fontFamily: "var(--font-heading)",
              fontWeight: 800,
            }}
          >
            ₹{project.costInLacs.toFixed(2)} Lacs
          </strong>
        </div>

        <div
          style={{
            backgroundColor: "var(--surface-alt)",
            border: "1px solid var(--line)",
            borderRadius: "14px",
            padding: "1.25rem 1.4rem",
          }}
        >
          <span style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
            Commencement Date
          </span>
          <strong
            style={{
              fontSize: "1.25rem",
              color: "var(--navy)",
              fontFamily: "var(--font-heading)",
              fontWeight: 800,
            }}
          >
            {project.commencementDate}
          </strong>
        </div>

        <div
          style={{
            backgroundColor: "var(--surface-alt)",
            border: "1px solid var(--line)",
            borderRadius: "14px",
            padding: "1.25rem 1.4rem",
          }}
        >
          <span style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
            Stipulated &amp; Actual Completion
          </span>
          <strong
            style={{
              fontSize: "1.15rem",
              color: "var(--navy)",
              fontFamily: "var(--font-heading)",
              fontWeight: 800,
            }}
          >
            {project.duration} ({project.actualCompletionDate})
          </strong>
        </div>

        <div
          style={{
            backgroundColor: "var(--surface-alt)",
            border: "1px solid var(--line)",
            borderRadius: "14px",
            padding: "1.25rem 1.4rem",
          }}
        >
          <span style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
            Arbitration / Litigation Status
          </span>
          <strong
            style={{
              fontSize: "1.25rem",
              color: "var(--navy)",
              fontFamily: "var(--font-heading)",
              fontWeight: 800,
            }}
          >
            {project.litigation}
          </strong>
        </div>
      </div>

      {/* Main 2-Column Case Study Content */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: "2.5rem",
          alignItems: "start",
          marginBottom: "4rem",
        }}
      >
        {/* Left Column: Executive Summary, Scope of Work & Visual Photo Gallery */}
        <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
          <section>
            <span className="eyebrow">Project Overview</span>
            <h2 style={{ fontSize: "1.55rem", marginBottom: "0.85rem" }}>
              Executive Engineering Summary
            </h2>
            <p
              style={{
                color: "var(--muted)",
                fontSize: "1rem",
                lineHeight: 1.7,
                margin: "0 0 1.25rem",
              }}
            >
              {project.executiveSummary}
            </p>

            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {project.disciplines.map((d) => (
                <span
                  key={d}
                  style={{
                    backgroundColor: "var(--surface-alt)",
                    border: "1px solid var(--line)",
                    color: "var(--navy)",
                    padding: "0.38rem 0.85rem",
                    borderRadius: "6px",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                  }}
                >
                  {d}
                </span>
              ))}
            </div>
          </section>

          {/* Detailed Scope of Work */}
          <section
            style={{
              backgroundColor: "var(--surface-alt)",
              border: "1px solid var(--line)",
              borderRadius: "16px",
              padding: "1.75rem",
            }}
          >
            <span className="eyebrow">Deliverables &amp; Execution</span>
            <h3 style={{ fontSize: "1.3rem", marginBottom: "1rem" }}>
              Detailed Technical Scope of Work
            </h3>
            <ul className="checklist" style={{ margin: 0 }}>
              {project.scopeOfWork.map((item, idx) => (
                <li
                  key={idx}
                  style={{
                    color: "var(--ink)",
                    fontSize: "0.94rem",
                    lineHeight: 1.6,
                    marginBottom: "0.75rem",
                  }}
                >
                  {item}
                </li>
              ))}
            </ul>
          </section>

          {/* Site & Plant Photo Gallery */}
          <section>
            <span className="eyebrow">Visual Documentation</span>
            <h3 style={{ fontSize: "1.35rem", marginBottom: "1.15rem" }}>
              Plant Room &amp; Infrastructure Gallery
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: "1.15rem",
              }}
            >
              {project.gallery.map((photo, idx) => (
                <div
                  key={idx}
                  style={{
                    borderRadius: "14px",
                    overflow: "hidden",
                    border: "1px solid var(--line)",
                    backgroundColor: "#ffffff",
                  }}
                >
                  <div style={{ position: "relative", height: "210px", width: "100%" }}>
                    <Image
                      src={photo.url}
                      alt={photo.caption}
                      fill
                      sizes="(max-width: 768px) 100vw, 420px"
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <div style={{ padding: "0.85rem 1rem" }}>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.84rem",
                        fontWeight: 600,
                        color: "var(--navy)",
                      }}
                    >
                      {photo.caption}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Client Info, Technical Specs & Official Certificates */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Sponsoring Organization Card (No personal reference phone/name) */}
          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid var(--line)",
              borderRadius: "16px",
              padding: "1.6rem",
              boxShadow: "var(--shadow)",
            }}
          >
            <span className="eyebrow">Client Details</span>
            <h3 style={{ fontSize: "1.15rem", marginBottom: "0.75rem" }}>
              Sponsoring Organization
            </h3>
            <p
              style={{
                fontSize: "1rem",
                fontWeight: 700,
                color: "var(--navy)",
                margin: "0 0 0.35rem",
              }}
            >
              {project.client}
            </p>
            <p style={{ fontSize: "0.86rem", color: "var(--muted)", margin: 0 }}>
              {project.clientAddress}
            </p>
          </div>

          {/* Technical Specifications Table */}
          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid var(--line)",
              borderRadius: "16px",
              padding: "1.6rem",
            }}
          >
            <span className="eyebrow">System Parameters</span>
            <h3 style={{ fontSize: "1.15rem", marginBottom: "1rem" }}>
              Technical Specifications
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {project.technicalSpecs.map((spec, idx) => (
                <div
                  key={idx}
                  style={{
                    paddingBottom: idx < project.technicalSpecs.length - 1 ? "0.75rem" : 0,
                    borderBottom:
                      idx < project.technicalSpecs.length - 1
                        ? "1px solid var(--line)"
                        : "none",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "1rem",
                    fontSize: "0.86rem",
                  }}
                >
                  <span style={{ color: "var(--muted)", fontWeight: 500 }}>
                    {spec.label}
                  </span>
                  <strong style={{ color: "var(--navy)", textAlign: "right" }}>
                    {spec.value}
                  </strong>
                </div>
              ))}
            </div>
          </div>

          {/* Official Certificates & Work Orders */}
          {(project.completionCertPdf ||
            project.workOrderPdf ||
            project.clientLetterPdf) && (
            <div
              style={{
                backgroundColor: "var(--navy)",
                color: "#ffffff",
                borderRadius: "16px",
                padding: "1.6rem",
              }}
            >
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "var(--brand)",
                  backgroundColor: "#ffffff",
                  padding: "0.2rem 0.55rem",
                  borderRadius: "4px",
                  display: "inline-block",
                  marginBottom: "0.65rem",
                }}
              >
                Verified Credentials
              </span>
              <h3 style={{ fontSize: "1.15rem", color: "#ffffff", marginBottom: "0.5rem" }}>
                Official Contract Documents
              </h3>
              <p style={{ fontSize: "0.84rem", color: "#cbd5e1", marginBottom: "1.15rem" }}>
                Inspect the official signed work orders and completion certificates issued for this project.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                {project.completionCertPdf && (
                  <a
                    href={encodeURI(project.completionCertPdf)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      backgroundColor: "var(--brand)",
                      color: "#ffffff",
                      padding: "0.8rem 1rem",
                      borderRadius: "8px",
                      fontWeight: 700,
                      fontSize: "0.86rem",
                      textDecoration: "none",
                    }}
                  >
                    <span>Completion Certificate (PDF)</span>
                    <span>Open ↗</span>
                  </a>
                )}

                {project.workOrderPdf && (
                  <a
                    href={encodeURI(project.workOrderPdf)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      backgroundColor: "rgba(255, 255, 255, 0.12)",
                      border: "1px solid rgba(255, 255, 255, 0.22)",
                      color: "#ffffff",
                      padding: "0.8rem 1rem",
                      borderRadius: "8px",
                      fontWeight: 600,
                      fontSize: "0.86rem",
                      textDecoration: "none",
                    }}
                  >
                    <span>Contract Work Order (PDF)</span>
                    <span>Open ↗</span>
                  </a>
                )}

                {project.clientLetterPdf && (
                  <a
                    href={encodeURI(project.clientLetterPdf)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      backgroundColor: "rgba(255, 255, 255, 0.12)",
                      border: "1px solid rgba(255, 255, 255, 0.22)",
                      color: "#ffffff",
                      padding: "0.8rem 1rem",
                      borderRadius: "8px",
                      fontWeight: 600,
                      fontSize: "0.86rem",
                      textDecoration: "none",
                    }}
                  >
                    <span>Client Appreciation Letter (PDF)</span>
                    <span>Open ↗</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Direct Consultation CTA */}
          <div
            style={{
              backgroundColor: "var(--surface-alt)",
              border: "1px solid var(--line)",
              borderRadius: "16px",
              padding: "1.5rem",
            }}
          >
            <h4 style={{ fontSize: "1rem", marginBottom: "0.35rem" }}>
              Planning a Similar MEP Project?
            </h4>
            <p style={{ fontSize: "0.84rem", color: "var(--muted)", marginBottom: "1rem" }}>
              Connect with our engineering desk for turnkey tenders, BOQ estimation, or AMC coverage.
            </p>
            <Link href="/about#contact" className="button" style={{ width: "100%" }}>
              Contact Engineering Desk →
            </Link>
          </div>
        </div>
      </div>

      {/* More Completed Projects Navigation */}
      <section
        style={{
          borderTop: "1px solid var(--line)",
          paddingTop: "3rem",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1.5rem",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            <span className="eyebrow">Portfolio</span>
            <h2 style={{ fontSize: "1.5rem", margin: 0 }}>Other Executed Projects</h2>
          </div>
          <Link href="/about#projects" className="button ghost small">
            View All {companyProjectsData.length} Projects →
          </Link>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "1.25rem",
          }}
        >
          {relatedProjects.map((rel) => (
            <Link
              key={rel.id}
              href={`/about/projects/${rel.slug}`}
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "14px",
                overflow: "hidden",
                border: "1px solid var(--line)",
                display: "flex",
                flexDirection: "column",
                textDecoration: "none",
              }}
            >
              <div style={{ position: "relative", height: "165px", width: "100%" }}>
                <Image
                  src={rel.heroImage}
                  alt={rel.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 380px"
                  style={{ objectFit: "cover" }}
                />
                <span
                  style={{
                    position: "absolute",
                    top: "0.75rem",
                    left: "0.75rem",
                    backgroundColor: "var(--navy)",
                    color: "#ffffff",
                    fontSize: "0.68rem",
                    fontWeight: 700,
                    padding: "0.2rem 0.55rem",
                    borderRadius: "4px",
                    textTransform: "uppercase",
                  }}
                >
                  {rel.sector}
                </span>
              </div>
              <div style={{ padding: "1.15rem", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <h3 style={{ fontSize: "1.02rem", margin: "0 0 0.35rem" }}>{rel.name}</h3>
                  <p style={{ fontSize: "0.8rem", color: "var(--muted)", margin: "0 0 0.75rem" }}>
                    {rel.location}
                  </p>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "0.65rem", borderTop: "1px solid var(--line)" }}>
                  <strong style={{ fontSize: "0.86rem", color: "var(--navy)" }}>
                    ₹{rel.costInLacs.toFixed(2)} Lacs
                  </strong>
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--brand)" }}>
                    View Case Study →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
