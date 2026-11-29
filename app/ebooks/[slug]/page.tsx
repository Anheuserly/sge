import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Check,
  FileText,
  Lock,
  MessageCircle,
  ShieldCheck,
  TvMinimalPlay,
} from "lucide-react";
import { company } from "@/lib/content";
import manifest from "@/lib/ebooks-manifest.json";
import type { EbookEntry } from "../page";

function getBundleForVolume(num: number) {
  if (num <= 12) {
    return {
      name: "Fire Fighting, MEP & Site Engineering (12 E-Books Bundle)",
      url: "https://superprofile.bio/vp/fire-fighting--mep---site-engineering-12-e-books-bundle",
    };
  }
  if (num <= 24) {
    return {
      name: "NLP, Mindset & Business Mastery (12 E-Books Bundle)",
      url: "https://superprofile.bio/vp/nlp--mindset---business-mastery-12-e-books-bundle",
    };
  }
  return {
    name: "Khud Se Milne Ka Samay — Episodes 1 to 9 Bundle",
    url: "https://superprofile.bio/vp/khud-se-milne-ka-samay-ep1-to-9-ebooks-bundle",
  };
}

const ebooks = manifest as EbookEntry[];

type ToolLink = { href: string; label: string };

const BOOK_TOOLS: Record<string, ToolLink[]> = {
  "fire-fighting-system-a-to-z": [
    { href: "/tools/fire-hydraulics", label: "Fire Hydraulics" },
    { href: "/tools/water-sump-pumping", label: "Water Sump & Pumping" },
    { href: "/tools/standards-codes", label: "Standards & Codes" },
  ],
  "fire-protection-design-handbook-nbc-2016": [
    { href: "/tools/standards-codes", label: "Standards & Codes" },
    { href: "/tools/fire-hydraulics", label: "Fire Hydraulics" },
    { href: "/tools/water-sump-pumping", label: "Water Sump & Pumping" },
  ],
  "fire-pump-house-installation-operation": [
    { href: "/tools/fire-hydraulics", label: "Fire Hydraulics" },
    { href: "/tools/water-sump-pumping", label: "Water Sump & Pumping" },
    { href: "/tools/pipe-schedules", label: "3D Steel & Pipe Weights" },
  ],
  "pump-controller-pressure-switch-field-manual": [
    { href: "/tools/fire-hydraulics", label: "Fire Hydraulics" },
    { href: "/tools/water-sump-pumping", label: "Water Sump & Pumping" },
    { href: "/tools/cable-voltage-drop", label: "Cable Voltage Drop" },
  ],
  "sprinkler-system-design-workbook": [
    { href: "/tools/fire-hydraulics", label: "Fire Hydraulics" },
    { href: "/tools/pipe-schedules", label: "3D Steel & Pipe Weights" },
    { href: "/tools/standards-codes", label: "Standards & Codes" },
  ],
  "fire-alarm-design-cable-calculation": [
    { href: "/tools/cable-voltage-drop", label: "Cable Voltage Drop" },
    { href: "/tools/standards-codes", label: "Standards & Codes" },
    { href: "/tools/basement-ventilation", label: "Basement Ventilation" },
  ],
  "special-hazard-suppression-guide": [
    { href: "/tools/gas-suppression", label: "Gas Suppression" },
    { href: "/tools/standards-codes", label: "Standards & Codes" },
    { href: "/tools/basement-ventilation", label: "Basement Ventilation" },
  ],
  "fire-noc-building-approval-playbook": [
    { href: "/tools/standards-codes", label: "Standards & Codes" },
    { href: "/tools/basement-ventilation", label: "Basement Ventilation" },
    { href: "/tools/fire-hydraulics", label: "Fire Hydraulics" },
  ],
  "fire-extinguishers-home-office-safety": [
    { href: "/tools/standards-codes", label: "Standards & Codes" },
    { href: "/tools/gas-suppression", label: "Gas Suppression" },
    { href: "/tools/fire-hydraulics", label: "Fire Hydraulics" },
  ],
  "cable-sizing-lt-panel-short-circuit-guide": [
    { href: "/tools/cable-voltage-drop", label: "Cable Voltage Drop" },
    { href: "/tools/transformer-sizing", label: "Transformer Sizing" },
    { href: "/tools/electrical-earthing", label: "Electrical Earthing" },
  ],
  "ht-cable-hipot-testing-fault-location": [
    { href: "/tools/electrical-earthing", label: "Electrical Earthing" },
    { href: "/tools/transformer-sizing", label: "Transformer Sizing" },
    { href: "/tools/cable-voltage-drop", label: "Cable Voltage Drop" },
  ],
  "site-engineer-calculation-handbook": [
    { href: "/tools/pipe-schedules", label: "3D Steel & Pipe Weights" },
    { href: "/tools/fire-hydraulics", label: "Fire Hydraulics" },
    { href: "/tools/cable-voltage-drop", label: "Cable Voltage Drop" },
  ],
};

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
    alternates: { canonical: `/ebooks/${book.slug}` },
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
  const idx = ebooks.findIndex((e) => e.slug === slug);
  if (idx === -1) notFound();

  const book = ebooks[idx];
  const prevBook = idx > 0 ? ebooks[idx - 1] : null;
  const nextBook = idx < ebooks.length - 1 ? ebooks[idx + 1] : null;

  // Cyclic next 3 manuals so every book links to relevant follow-on volumes
  const relatedBooks = [1, 2, 3].map((offset) => ebooks[(idx + offset) % ebooks.length]);

  const phone = company.phones[0] || "9871936847";
  const waUrl = `https://wa.me/91${phone}?text=${encodeURIComponent(
    `Hello SGE, I am viewing "${book.title}" (${book.docCode || `E-Book ${book.number}`}) on sge.org.in/ebooks/${book.slug}. Please share licensing / hardcopy / team access details.`
  )}`;

  const numStr = String(book.number).padStart(2, "0");
  const tools = BOOK_TOOLS[book.slug] || BOOK_TOOLS["site-engineer-calculation-handbook"];

  const isLight = Boolean(book.isLightCover);
  const heroBg = book.coverBg || "var(--navy)";
  const heroInk = isLight ? "#0B132B" : "#ffffff";
  const heroSub = isLight ? book.accent : "#93c5fd";
  const heroMuted = isLight ? "#475569" : "#cbd5e1";
  const heroMeta = isLight ? "#64748b" : "#94a3b8";
  const heroBorder = isLight ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.12)";
  const heroCardBg = isLight ? "#ffffff" : "rgba(255,255,255,0.05)";
  const stageBg = isLight ? "#e2e8f0" : "rgba(255,255,255,0.06)";

  return (
    <main>
      {/* Editorial Monograph Header matched to Book Palette */}
      <section
        style={{
          backgroundColor: heroBg,
          color: heroInk,
          padding: "1.75rem 1.5rem 2.8rem",
          borderBottom: `4px solid ${book.accent}`,
        }}
      >
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          {/* Top Navigation Bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.75rem",
              paddingBottom: "1.25rem",
              marginBottom: "1.75rem",
              borderBottom: `1px solid ${heroBorder}`,
            }}
          >
            <Link
              href="/ebooks"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                color: heroMuted,
                textDecoration: "none",
                fontSize: "0.82rem",
                fontWeight: 700,
              }}
            >
              <ArrowLeft size={15} /> All {ebooks.length} E-Books
            </Link>

            <span
              style={{
                fontSize: "0.74rem",
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: heroMeta,
              }}
            >
              Volume {numStr} &middot; {book.level} &middot; {book.docCode || `SGE-EB-2026-${numStr}`}
            </span>
          </div>

          {/* 2-Column Cover + Spec Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
              gap: "2.5rem",
              alignItems: "start",
            }}
          >
            {/* Left: Framed Physical Cover */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div
                style={{
                  backgroundColor: stageBg,
                  border: `1px solid ${heroBorder}`,
                  borderRadius: 8,
                  padding: "1.5rem",
                  display: "flex",
                  justifyContent: "center",
                  width: "100%",
                  maxWidth: 340,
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
                    maxWidth: 265,
                    height: "auto",
                    borderRadius: 3,
                    boxShadow: "5px 0 0 rgba(148,163,184,0.35), 0 18px 40px rgba(0, 0, 0, 0.35)",
                  }}
                />
              </div>
            </div>

            {/* Right: Title, Summary, Specs Table, Actions */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <h1
                  style={{
                    margin: 0,
                    fontSize: "clamp(1.75rem, 3vw, 2.45rem)",
                    fontWeight: 800,
                    lineHeight: 1.14,
                    color: heroInk,
                  }}
                >
                  {book.title}
                </h1>
                <p style={{ margin: "0.45rem 0 0", fontSize: "1.05rem", color: heroSub, fontWeight: 700, lineHeight: 1.4 }}>
                  {book.subtitle}
                </p>
              </div>

              <p style={{ margin: 0, fontSize: "0.94rem", color: heroMuted, lineHeight: 1.65 }}>
                {book.summary}
              </p>

              {/* Clean Technical Spec Strip */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                  gap: "0.75rem",
                  padding: "0.9rem 1rem",
                  backgroundColor: heroCardBg,
                  border: `1px solid ${heroBorder}`,
                  borderRadius: 6,
                }}
              >
                <div>
                  <span style={{ display: "block", fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.08em", color: heroMeta }}>
                    Extent
                  </span>
                  <strong style={{ fontSize: "0.88rem", color: heroInk }}>{book.pages} A4 Pages</strong>
                </div>
                <div>
                  <span style={{ display: "block", fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.08em", color: heroMeta }}>
                    Chapters
                  </span>
                  <strong style={{ fontSize: "0.88rem", color: heroInk }}>{book.chapters.length} Modules</strong>
                </div>
                <div>
                  <span style={{ display: "block", fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.08em", color: heroMeta }}>
                    Glossary
                  </span>
                  <strong style={{ fontSize: "0.88rem", color: heroInk }}>English + Hinglish</strong>
                </div>
                <div>
                  <span style={{ display: "block", fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.08em", color: heroMeta }}>
                    Format
                  </span>
                  <strong style={{ fontSize: "0.88rem", color: heroInk }}>Print-Ready PDF</strong>
                </div>
              </div>

              <p style={{ margin: 0, fontSize: "0.84rem", color: heroMuted, lineHeight: 1.5 }}>
                <strong style={{ color: heroInk }}>Intended For:</strong> {book.audience}
              </p>

              {/* Primary Actions */}
              <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", marginTop: "0.25rem" }}>
                <a
                  href={getBundleForVolume(book.number).url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "0.75rem 1.2rem",
                    borderRadius: 6,
                    backgroundColor: book.accent,
                    color: "#ffffff",
                    fontSize: "0.86rem",
                    fontWeight: 800,
                    textDecoration: "none",
                    boxShadow: "0 6px 18px rgba(0,0,0,0.22)",
                  }}
                >
                  Get in ₹99 SuperProfile Bundle <ArrowUpRight size={15} />
                </a>

                <a
                  href={book.sample}
                  download
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "0.75rem 1.05rem",
                    borderRadius: 6,
                    border: `1px solid ${isLight ? "#94a3b8" : "rgba(255,255,255,0.3)"}`,
                    backgroundColor: isLight ? "#ffffff" : "transparent",
                    color: heroInk,
                    fontSize: "0.84rem",
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  <FileText size={15} /> Free Sample
                </a>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "0.75rem 1.05rem",
                    borderRadius: 6,
                    backgroundColor: "#25D366",
                    color: "#ffffff",
                    fontSize: "0.84rem",
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  <MessageCircle size={15} /> Team / Bulk License
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <section style={{ maxWidth: 1180, margin: "0 auto", padding: "2.5rem 1.5rem", display: "grid", gap: "2.75rem" }}>
        {/* 1. Key Skills & Takeaways (Clean Editorial Checklist) */}
        {book.whatYouLearn.length > 0 && (
          <div>
            <h2 style={{ margin: "0 0 1rem", fontSize: "1.32rem", color: "var(--navy)" }}>
              What This Manual Covers
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: "0.65rem 2rem",
                borderTop: "1px solid var(--line)",
                paddingTop: "1rem",
              }}
            >
              {book.whatYouLearn.map((item) => (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    gap: "0.6rem",
                    alignItems: "flex-start",
                    paddingBottom: "0.65rem",
                    borderBottom: "1px solid #f1f5f9",
                    fontSize: "0.88rem",
                    color: "#1e293b",
                    lineHeight: 1.48,
                  }}
                >
                  <Check size={16} color={book.accent} style={{ flexShrink: 0, marginTop: 3 }} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. Complete Chapter Syllabus (Architectural 2-Column Index) */}
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "0.5rem",
              marginBottom: "0.9rem",
            }}
          >
            <h2 style={{ margin: 0, fontSize: "1.32rem", color: "var(--navy)" }}>
              Table of Contents ({book.chapters.length} Chapters)
            </h2>
            <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
              Includes worked SI examples, field checklists, log templates &amp; FAQs
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              borderTop: "2px solid var(--navy)",
            }}
          >
            {book.chapters.map((chapter, chIdx) => (
              <div
                key={chapter}
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: "0.85rem",
                  padding: "0.75rem 0.6rem",
                  borderBottom: "1px solid var(--line)",
                }}
              >
                <span
                  style={{
                    fontSize: "0.78rem",
                    fontWeight: 800,
                    color: book.accent,
                    minWidth: 24,
                  }}
                >
                  {String(chIdx + 1).padStart(2, "0")}
                </span>
                <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0f172a", lineHeight: 1.35 }}>
                  {chapter}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. SuperProfile Bundle Access Callout */}
        <div
          style={{
            padding: "1.5rem",
            borderRadius: 10,
            border: "1px solid #cbd5e1",
            background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
          }}
        >
          <div style={{ maxWidth: 660 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.75rem", fontWeight: 800, color: book.accent, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              <Lock size={14} /> Full {book.pages}-Page Digital Manual
            </div>
            <h2 style={{ margin: "0.3rem 0 0.35rem", fontSize: "1.22rem", color: "var(--navy)" }}>
              Included in {getBundleForVolume(book.number).name}
            </h2>
            <p style={{ margin: 0, fontSize: "0.88rem", color: "#475569", lineHeight: 1.55 }}>
              Full PDF downloads are now available exclusively inside our ₹99 SuperProfile bundle. Get instant access to this manual along with the complete collection.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
            <a
              href={getBundleForVolume(book.number).url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                padding: "0.8rem 1.25rem",
                borderRadius: 8,
                backgroundColor: book.accent,
                color: "#ffffff",
                fontSize: "0.88rem",
                fontWeight: 800,
                textDecoration: "none",
              }}
            >
              Buy Bundle for ₹99 <ArrowUpRight size={15} />
            </a>
            <Link
              href="/ebooks"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                padding: "0.8rem 1.1rem",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                color: "var(--navy)",
                fontSize: "0.86rem",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              View All 3 Bundles
            </Link>
          </div>
        </div>

        {/* 4. Topic Series & Context-Aware Companion Calculators */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.25rem" }}>
          {book.sourceVideos && book.sourceVideos.length > 0 && (
            <div style={{ padding: "1.25rem", borderRadius: 8, border: "1px solid var(--line)", backgroundColor: "#f8fafc" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "0.55rem" }}>
                <TvMinimalPlay size={17} color="#dc2626" />
                <h3 style={{ margin: 0, fontSize: "0.98rem", color: "var(--navy)" }}>Channel Topic Series</h3>
              </div>
              <p style={{ margin: "0 0 0.55rem", fontSize: "0.82rem", color: "#475569" }}>
                Expanded from field questions covered on <strong>Anil Saini Fire Academy</strong>:
              </p>
              <ul style={{ margin: 0, paddingLeft: "1.15rem", fontSize: "0.82rem", color: "#334155", lineHeight: 1.6 }}>
                {book.sourceVideos.map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
            </div>
          )}

          <div style={{ padding: "1.25rem", borderRadius: 8, border: "1px solid var(--line)", backgroundColor: "#f8fafc" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "0.55rem" }}>
              <Calculator size={17} color="var(--brand)" />
              <h3 style={{ margin: 0, fontSize: "0.98rem", color: "var(--navy)" }}>Companion SGE Calculators</h3>
            </div>
            <p style={{ margin: "0 0 0.75rem", fontSize: "0.82rem", color: "#475569" }}>
              Run live engineering checks alongside the formulas in this volume:
            </p>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {tools.map((t) => (
                <Link
                  key={t.href}
                  href={t.href}
                  style={{
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    color: "var(--navy)",
                    padding: "0.4rem 0.75rem",
                    borderRadius: 5,
                    background: "#ffffff",
                    border: "1px solid #cbd5e1",
                    textDecoration: "none",
                  }}
                >
                  {t.label}
                </Link>
              ))}
              <Link
                href="/tools"
                style={{
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  color: "var(--brand)",
                  padding: "0.4rem 0.75rem",
                  borderRadius: 5,
                  background: "#ffffff",
                  border: "1px solid var(--brand)",
                  textDecoration: "none",
                }}
              >
                All MEP Tools &rarr;
              </Link>
            </div>
          </div>
        </div>

        {/* 5. Previous / Next Volume Navigation */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
            padding: "1rem 0",
            borderTop: "1px solid var(--line)",
            borderBottom: "1px solid var(--line)",
          }}
        >
          {prevBook ? (
            <Link
              href={`/ebooks/${prevBook.slug}`}
              style={{ display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none", color: "var(--navy)" }}
            >
              <ArrowLeft size={16} />
              <span>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)", textTransform: "uppercase" }}>
                  Previous &middot; Vol. {String(prevBook.number).padStart(2, "0")}
                </span>
                <strong style={{ fontSize: "0.88rem" }}>{prevBook.title}</strong>
              </span>
            </Link>
          ) : (
            <span />
          )}

          {nextBook && (
            <Link
              href={`/ebooks/${nextBook.slug}`}
              style={{ display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none", color: "var(--navy)", textAlign: "right" }}
            >
              <span>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)", textTransform: "uppercase" }}>
                  Next &middot; Vol. {String(nextBook.number).padStart(2, "0")}
                </span>
                <strong style={{ fontSize: "0.88rem" }}>{nextBook.title}</strong>
              </span>
              <ArrowRight size={16} />
            </Link>
          )}
        </div>

        {/* 6. Continue Reading in the Series */}
        <div>
          <h2 style={{ margin: "0 0 0.9rem", fontSize: "1.18rem", color: "var(--navy)" }}>Continue in the SGE Library</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem" }}>
            {relatedBooks.map((ob) => (
              <Link
                key={ob.slug}
                href={`/ebooks/${ob.slug}`}
                style={{
                  display: "flex",
                  gap: "0.85rem",
                  alignItems: "center",
                  padding: "0.85rem",
                  borderRadius: 8,
                  border: "1px solid var(--line)",
                  backgroundColor: "#ffffff",
                  textDecoration: "none",
                }}
              >
                <Image
                  src={ob.cover}
                  alt={`${ob.title} cover`}
                  width={54}
                  height={76}
                  style={{ width: 54, height: "auto", borderRadius: 3, flexShrink: 0, boxShadow: "0 4px 10px rgba(0,0,0,0.16)" }}
                />
                <div style={{ minWidth: 0 }}>
                  <span style={{ fontSize: "0.66rem", fontWeight: 800, color: ob.accent, display: "block" }}>
                    VOL. {String(ob.number).padStart(2, "0")} &middot; {ob.pages} pp
                  </span>
                  <strong style={{ fontSize: "0.86rem", color: "var(--navy)", display: "block", lineHeight: 1.25 }}>
                    {ob.title}
                  </strong>
                  <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "inline-flex", alignItems: "center", gap: 4, marginTop: "0.2rem" }}>
                    Read Manual <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Legal Notice Strip */}
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "0.95rem 1.15rem", borderRadius: 8, backgroundColor: "#f8fafc", border: "1px solid var(--line)", fontSize: "0.78rem", color: "#475569" }}>
          <ShieldCheck size={17} color="var(--navy)" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            Educational field-reference guide by Shree Ganesh Enterprises (SGE). Always confirm design values and statutory compliance against current NBC, BIS, and State Fire Service / DISCOM regulations.
          </span>
        </div>
      </section>
    </main>
  );
}
