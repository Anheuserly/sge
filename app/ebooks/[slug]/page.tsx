import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Layers,
  ListChecks,
  MessageCircle,
  ShieldCheck,
  Calculator,
  TvMinimalPlay,
} from "lucide-react";
import { company } from "@/lib/content";
import manifest from "@/lib/ebooks-manifest.json";
import type { EbookEntry } from "../page";

const ebooks = manifest as EbookEntry[];

export function generateStaticParams() {
  return ebooks.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const book = ebooks.find((e) => e.slug === slug);
  if (!book) {
    return { title: "E-Book Not Found | SGE" };
  }
  return {
    title: `${book.title} — ${book.subtitle} | SGE E-Books`,
    description: book.summary,
    keywords: [
      book.title,
      book.level,
      "Shree Ganesh Enterprises",
      "MEP E-Book",
      "Fire Safety Manual",
      "Anil Saini Fire Academy",
    ],
  };
}

export default async function EbookDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const book = ebooks.find((e) => e.slug === slug);
  if (!book) notFound();

  const phone = company.phones[0] || "9871936847";
  const waUrl = `https://wa.me/91${phone}?text=${encodeURIComponent(
    `Hello SGE, I am viewing "${book.title}" (${book.docCode || `E-Book ${book.number}`}) on sge.org.in/ebooks/${book.slug}. Please share licensing / hardcopy / team access details.`
  )}`;

  const otherBooks = ebooks.filter((e) => e.slug !== book.slug).slice(0, 3);
  const numStr = String(book.number).padStart(2, "0");

  return (
    <main>
      {/* Top Dark Studio Product Showcase */}
      <section
        style={{
          background: "linear-gradient(135deg, #0B132B 0%, #132040 100%)",
          color: "#ffffff",
          padding: "2rem 1.5rem 3rem",
          borderBottom: `4px solid ${book.accent}`,
        }}
      >
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          {/* Breadcrumb */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.75rem" }}>
            <Link
              href="/ebooks"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                color: "#cbd5e1",
                textDecoration: "none",
                fontSize: "0.84rem",
                fontWeight: 700,
              }}
            >
              <ArrowLeft size={15} /> Back to All {ebooks.length} E-Books
            </Link>
            {book.docCode && (
              <span
                style={{
                  fontSize: "0.74rem",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: "#e2e8f0",
                  border: "1px solid rgba(255,255,255,0.25)",
                  background: "rgba(255,255,255,0.06)",
                  padding: "0.28rem 0.65rem",
                  borderRadius: 6,
                }}
              >
                {book.docCode}
              </span>
            )}
          </div>

          {/* 2-Column Hero Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
              gap: "2.25rem",
              alignItems: "center",
            }}
          >
            {/* Left Cover Display */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: 14,
                  padding: "1.5rem",
                  display: "flex",
                  justifyContent: "center",
                  width: "100%",
                  maxWidth: 360,
                }}
              >
                <Image
                  src={book.cover}
                  alt={`${book.title} cover`}
                  width={300}
                  height={424}
                  priority
                  style={{
                    width: "100%",
                    maxWidth: 280,
                    height: "auto",
                    borderRadius: 6,
                    boxShadow: "0 20px 45px rgba(0, 0, 0, 0.65)",
                  }}
                />
              </div>
              <div style={{ display: "flex", gap: "1rem", marginTop: "0.9rem", fontSize: "0.78rem", color: "#cbd5e1", flexWrap: "wrap", justifyContent: "center" }}>
                <span>{book.pages} Printable A4 Pages</span>
                <span>&bull;</span>
                <span>{book.chapters.length} Chapters</span>
                <span>&bull;</span>
                <span>1st Edition 2026</span>
              </div>
            </div>

            {/* Right Book Specs & Download Actions */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                <span
                  style={{
                    backgroundColor: book.accent,
                    color: "#ffffff",
                    fontSize: "0.72rem",
                    fontWeight: 800,
                    padding: "0.22rem 0.6rem",
                    borderRadius: 4,
                    letterSpacing: "0.06em",
                  }}
                >
                  E-BOOK {numStr}
                </span>
                <span
                  style={{
                    backgroundColor: "rgba(255,255,255,0.12)",
                    color: "#e2e8f0",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    padding: "0.22rem 0.6rem",
                    borderRadius: 4,
                    textTransform: "uppercase",
                  }}
                >
                  {book.level} Level
                </span>
                <span
                  style={{
                    backgroundColor: "rgba(255,255,255,0.08)",
                    color: "#cbd5e1",
                    fontSize: "0.72rem",
                    fontWeight: 600,
                    padding: "0.22rem 0.6rem",
                    borderRadius: 4,
                  }}
                >
                  English + Hinglish Glossary
                </span>
              </div>

              <h1 style={{ margin: 0, fontSize: "clamp(1.7rem, 3vw, 2.45rem)", fontWeight: 800, lineHeight: 1.15 }}>
                {book.title}
              </h1>
              <p style={{ margin: 0, fontSize: "1.05rem", color: "#93c5fd", fontWeight: 600, lineHeight: 1.4 }}>
                {book.subtitle}
              </p>

              <p style={{ margin: "0.2rem 0 0", fontSize: "0.94rem", color: "#cbd5e1", lineHeight: 1.65 }}>
                {book.summary}
              </p>

              <div
                style={{
                  backgroundColor: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.14)",
                  borderRadius: 10,
                  padding: "0.85rem 1rem",
                  fontSize: "0.84rem",
                  color: "#e2e8f0",
                }}
              >
                <strong style={{ color: "#ffffff", display: "block", marginBottom: "0.2rem" }}>Who Should Read This Guide</strong>
                {book.audience}
              </div>

              {/* Action Buttons Row */}
              <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", marginTop: "0.35rem" }}>
                <a
                  href={book.pdf}
                  download
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "0.75rem 1.25rem",
                    borderRadius: 8,
                    backgroundColor: book.accent,
                    color: "#ffffff",
                    fontSize: "0.88rem",
                    fontWeight: 800,
                    textDecoration: "none",
                    boxShadow: "0 8px 20px rgba(0,0,0,0.28)",
                  }}
                >
                  <Download size={16} /> Download Full PDF ({book.pages} Pages)
                </a>

                <a
                  href={book.sample}
                  download
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "0.75rem 1.1rem",
                    borderRadius: 8,
                    border: "1px solid rgba(255,255,255,0.35)",
                    backgroundColor: "rgba(255,255,255,0.08)",
                    color: "#ffffff",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  <FileText size={15} /> Download Free Sample
                </a>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "0.75rem 1.1rem",
                    borderRadius: 8,
                    backgroundColor: "#25D366",
                    color: "#ffffff",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  <MessageCircle size={15} /> Enquire / Bulk License
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Sections */}
      <section style={{ maxWidth: 1180, margin: "0 auto", padding: "2.5rem 1.5rem", display: "grid", gap: "2.5rem" }}>
        {/* 1. What You Will Learn */}
        {book.whatYouLearn.length > 0 && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "1rem" }}>
              <ListChecks size={20} color={book.accent} />
              <h2 style={{ margin: 0, fontSize: "1.4rem", color: "var(--navy)" }}>Key Skills &amp; Takeaways Inside</h2>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "0.85rem" }}>
              {book.whatYouLearn.map((item) => (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    gap: "0.65rem",
                    alignItems: "flex-start",
                    padding: "0.95rem 1.05rem",
                    borderRadius: 10,
                    backgroundColor: "#f8fafc",
                    border: "1px solid var(--line)",
                    fontSize: "0.88rem",
                    color: "#1e293b",
                    lineHeight: 1.45,
                  }}
                >
                  <CheckCircle2 size={18} color={book.accent} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. Complete Chapter Syllabus */}
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Layers size={20} color={book.accent} />
              <h2 style={{ margin: 0, fontSize: "1.4rem", color: "var(--navy)" }}>
                Complete Syllabus ({book.chapters.length} Chapters)
              </h2>
            </div>
            <span style={{ fontSize: "0.82rem", color: "var(--muted)", fontWeight: 600 }}>
              Includes Worked SI Examples, Field Checklists, Blank Log Templates, FAQs &amp; Bilingual Glossary
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: "0.75rem" }}>
            {book.chapters.map((chapter, idx) => (
              <div
                key={chapter}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.85rem 1rem",
                  borderRadius: 10,
                  backgroundColor: "#ffffff",
                  border: "1px solid var(--line)",
                }}
              >
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 6,
                    backgroundColor: "var(--navy)",
                    color: "#ffffff",
                    fontSize: "0.76rem",
                    fontWeight: 800,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0f172a" }}>{chapter}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Live Interactive PDF Reader */}
        <div
          style={{
            border: "1px solid var(--line)",
            borderRadius: 14,
            overflow: "hidden",
            backgroundColor: "#0f172a",
            boxShadow: "0 12px 28px rgba(11,19,43,0.1)",
          }}
        >
          <div
            style={{
              padding: "0.9rem 1.25rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.75rem",
              borderBottom: "1px solid rgba(255,255,255,0.12)",
              color: "#ffffff",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <BookOpen size={18} color="#38bdf8" />
              <div>
                <strong style={{ fontSize: "0.94rem", display: "block" }}>Interactive PDF Reader &amp; Full Manual Preview</strong>
                <span style={{ fontSize: "0.74rem", color: "#94a3b8" }}>
                  Scroll pages directly below or open full-screen in a dedicated browser tab
                </span>
              </div>
            </div>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <a
                href={book.pdf}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "0.45rem 0.85rem",
                  borderRadius: 6,
                  border: "1px solid rgba(255,255,255,0.25)",
                  color: "#e2e8f0",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                <ExternalLink size={14} /> Open Full Screen
              </a>
              <a
                href={book.pdf}
                download
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "0.45rem 0.85rem",
                  borderRadius: 6,
                  backgroundColor: book.accent,
                  color: "#ffffff",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                <Download size={14} /> Save PDF
              </a>
            </div>
          </div>

          <iframe
            src={`${book.pdf}#toolbar=1&navpanes=0&view=FitH`}
            title={`${book.title} PDF Viewer`}
            style={{ width: "100%", height: "720px", border: 0, display: "block", backgroundColor: "#1e293b" }}
          />
        </div>

        {/* 4. Topic Inspiration & Engineering Calculators Cross-Link */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.25rem" }}>
          {book.sourceVideos && book.sourceVideos.length > 0 && (
            <div style={{ padding: "1.25rem", borderRadius: 12, border: "1px solid var(--line)", backgroundColor: "#f8fafc" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "0.65rem" }}>
                <TvMinimalPlay size={18} color="#dc2626" />
                <h3 style={{ margin: 0, fontSize: "1rem", color: "var(--navy)" }}>Based on Channel Topic Series</h3>
              </div>
              <p style={{ margin: "0 0 0.6rem", fontSize: "0.82rem", color: "#475569" }}>
                Expanded from site questions covered on <strong>Anil Saini Fire Academy</strong>:
              </p>
              <ul style={{ margin: 0, paddingLeft: "1.15rem", fontSize: "0.82rem", color: "#334155", lineHeight: 1.6 }}>
                {book.sourceVideos.map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
            </div>
          )}

          <div style={{ padding: "1.25rem", borderRadius: 12, border: "1px solid var(--line)", backgroundColor: "#f8fafc" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "0.65rem" }}>
              <Calculator size={18} color="var(--brand)" />
              <h3 style={{ margin: 0, fontSize: "1rem", color: "var(--navy)" }}>Companion SGE Calculators</h3>
            </div>
            <p style={{ margin: "0 0 0.75rem", fontSize: "0.82rem", color: "#475569" }}>
              Run live project checks alongside the worked formulas in this guide:
            </p>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <Link href="/tools/pipe-schedules" style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", padding: "0.38rem 0.7rem", borderRadius: 6, background: "#fff", border: "1px solid #cbd5e1", textDecoration: "none" }}>
                3D Steel &amp; Pipe Weights
              </Link>
              <Link href="/tools/fire-hydraulics" style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", padding: "0.38rem 0.7rem", borderRadius: 6, background: "#fff", border: "1px solid #cbd5e1", textDecoration: "none" }}>
                Fire Hydraulics
              </Link>
              <Link href="/tools/cable-voltage-drop" style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", padding: "0.38rem 0.7rem", borderRadius: 6, background: "#fff", border: "1px solid #cbd5e1", textDecoration: "none" }}>
                Cable Voltage Drop
              </Link>
              <Link href="/tools" style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--brand)", padding: "0.38rem 0.7rem", borderRadius: 6, background: "#fff", border: "1px solid var(--brand)", textDecoration: "none" }}>
                All MEP Tools →
              </Link>
            </div>
          </div>
        </div>

        {/* 5. Explore Related E-Books */}
        <div>
          <h2 style={{ margin: "0 0 1rem", fontSize: "1.25rem", color: "var(--navy)" }}>More Manuals in the SGE Library</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem" }}>
            {otherBooks.map((ob) => (
              <Link
                key={ob.slug}
                href={`/ebooks/${ob.slug}`}
                style={{
                  display: "flex",
                  gap: "0.85rem",
                  alignItems: "center",
                  padding: "0.85rem",
                  borderRadius: 10,
                  border: "1px solid var(--line)",
                  backgroundColor: "#ffffff",
                  textDecoration: "none",
                }}
              >
                <Image
                  src={ob.cover}
                  alt={`${ob.title} cover`}
                  width={56}
                  height={79}
                  style={{ width: 56, height: "auto", borderRadius: 4, flexShrink: 0, boxShadow: "0 4px 10px rgba(0,0,0,0.18)" }}
                />
                <div style={{ minWidth: 0 }}>
                  <span style={{ fontSize: "0.66rem", fontWeight: 800, color: ob.accent, display: "block" }}>
                    E-BOOK {String(ob.number).padStart(2, "0")} &bull; {ob.pages}p
                  </span>
                  <strong style={{ fontSize: "0.88rem", color: "var(--navy)", display: "block", lineHeight: 1.25 }}>
                    {ob.title}
                  </strong>
                  <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "inline-flex", alignItems: "center", gap: 4, marginTop: "0.2rem" }}>
                    Read Guide <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Legal Notice Strip */}
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "1rem 1.2rem", borderRadius: 10, backgroundColor: "#f8fafc", border: "1px solid var(--line)", fontSize: "0.78rem", color: "#475569" }}>
          <ShieldCheck size={18} color="var(--navy)" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            Educational field-reference guide by Shree Ganesh Enterprises (SGE). Always confirm design values and statutory compliance against current NBC, BIS, and State Fire Service / DISCOM regulations.
          </span>
        </div>
      </section>
    </main>
  );
}
