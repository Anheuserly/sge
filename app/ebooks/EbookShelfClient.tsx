"use client";

import Image from "next/image";
import { ArrowUpRight, BookOpen, CheckCircle2, ExternalLink, Sparkles } from "lucide-react";
import type { EbookEntry } from "./page";

type BundleConfig = {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  price: string;
  cover: string;
  url: string;
  accent: string;
  gradient: string;
  minVol: number;
  maxVol: number;
  highlights: string[];
};

const BUNDLES: BundleConfig[] = [
  {
    id: "fire-mep",
    badge: "Bundle 01 • 12 PDF Manuals",
    title: "Fire Fighting, MEP & Site Engineering",
    subtitle: "Complete field engineering library covering NBC 2016, pump houses, sprinklers, alarms, NOC & site math.",
    price: "₹99",
    cover: "/ebooks/bundles/fire-mep-bundle.jpg",
    url: "https://superprofile.bio/vp/fire-fighting--mep---site-engineering-12-e-books-bundle",
    accent: "#9f2d20",
    gradient: "linear-gradient(135deg, #142234 0%, #6b1d14 100%)",
    minVol: 1,
    maxVol: 12,
    highlights: [
      "12 Print-Ready A4 Engineering Handbooks (Vol. 01 – Vol. 12)",
      "NBC 2016 Part IV, NFPA & IS Code Design References",
      "Worked SI Calculations, Pump & Cable Sizing Checklists",
    ],
  },
  {
    id: "nlp-mindset",
    badge: "Bundle 02 • 12 PDF Playbooks",
    title: "NLP, Mindset & Business Mastery",
    subtitle: "Subconscious mind rewiring, NLP techniques, goal setting, business systems & daily execution workbooks.",
    price: "₹99",
    cover: "/ebooks/bundles/nlp-mindset-bundle.jpg",
    url: "https://superprofile.bio/vp/nlp--mindset---business-mastery-12-e-books-bundle",
    accent: "#b45309",
    gradient: "linear-gradient(135deg, #1e1b4b 0%, #78350f 100%)",
    minVol: 13,
    maxVol: 24,
    highlights: [
      "12 Practical NLP & Business Growth E-Books (Vol. 13 – Vol. 24)",
      "Hindi + Hinglish Action Frameworks by Coach Anil Saini",
      "Daily Execution Templates, Scripts & Goal Workbooks",
    ],
  },
  {
    id: "khud-se-milne",
    badge: "Bundle 03 • 9 Episode E-Books",
    title: "Khud Se Milne Ka Samay (Ep. 1 to 9)",
    subtitle: "All 9 episodes of the signature self-discovery & inner clarity series compiled into separate digital e-books.",
    price: "₹99",
    cover: "/ebooks/bundles/khud-se-milne-bundle.jpg",
    url: "https://superprofile.bio/vp/khud-se-milne-ka-samay-ep1-to-9-ebooks-bundle",
    accent: "#0f766e",
    gradient: "linear-gradient(135deg, #0f172a 0%, #115e59 100%)",
    minVol: 25,
    maxVol: 33,
    highlights: [
      "9 Separate Episode E-Books (Episodes 1 to 9 Complete Series)",
      "Deep Reflection Exercises & Life Clarity Prompts",
      "Instant Digital ZIP Download via SuperProfile",
    ],
  },
];

export default function EbookShelfClient({ ebooks }: { ebooks: EbookEntry[] }) {
  return (
    <div>
      {/* Storefront Header Banner */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          padding: "1.15rem 1.35rem",
          borderRadius: 12,
          background: "linear-gradient(135deg, #142234 0%, #6b1d14 100%)",
          color: "#ffffff",
          marginBottom: "1.75rem",
          boxShadow: "0 10px 28px rgba(15, 23, 42, 0.14)",
        }}
      >
        <div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: "0.72rem",
              fontWeight: 800,
              color: "#fde68a",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            <Sparkles size={14} /> Official SuperProfile Digital Store • Instant Download
          </div>
          <h2 style={{ fontSize: "1.22rem", fontWeight: 800, margin: "0.25rem 0 0.2rem", color: "#ffffff" }}>
            3 Complete E-Book Bundles — ₹99 Each
          </h2>
          <p style={{ margin: 0, fontSize: "0.86rem", color: "#e2e8f0" }}>
            All {ebooks.length} volumes are now exclusively available as curated digital bundles on SuperProfile with instant UPI/Card checkout.
          </p>
        </div>

        <a
          href="https://superprofile.bio/coachanilsaininlp"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
            padding: "0.7rem 1.15rem",
            borderRadius: 8,
            background: "#ffffff",
            color: "#142234",
            fontWeight: 800,
            fontSize: "0.85rem",
            textDecoration: "none",
            whiteSpace: "nowrap",
          }}
        >
          Visit SuperProfile Store <ExternalLink size={15} />
        </a>
      </div>

      {/* 3 Bundle Cards Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
          gap: "1.5rem",
        }}
      >
        {BUNDLES.map((bundle) => {
          const includedBooks = ebooks.filter(
            (e) => e.number >= bundle.minVol && e.number <= bundle.maxVol
          );
          const totalPages = includedBooks.reduce((sum, b) => sum + b.pages, 0);

          return (
            <article
              key={bundle.id}
              style={{
                display: "flex",
                flexDirection: "column",
                borderRadius: 12,
                overflow: "hidden",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
              }}
            >
              {/* Cover Image */}
              <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9", backgroundColor: "#0f172a" }}>
                <Image
                  src={bundle.cover}
                  alt={bundle.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 420px"
                  style={{ objectFit: "cover" }}
                />
                <div
                  style={{
                    position: "absolute",
                    top: 12,
                    left: 12,
                    padding: "0.3rem 0.65rem",
                    borderRadius: 999,
                    backgroundColor: "rgba(15, 23, 42, 0.85)",
                    color: "#fde68a",
                    fontSize: "0.72rem",
                    fontWeight: 800,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                  }}
                >
                  {bundle.badge}
                </div>
                <div
                  style={{
                    position: "absolute",
                    bottom: 12,
                    right: 12,
                    padding: "0.35rem 0.75rem",
                    borderRadius: 8,
                    backgroundColor: bundle.accent,
                    color: "#ffffff",
                    fontSize: "0.95rem",
                    fontWeight: 900,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                  }}
                >
                  {bundle.price} Only
                </div>
              </div>

              {/* Card Body */}
              <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", flex: 1, gap: "0.85rem" }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.18rem", fontWeight: 800, color: "var(--navy)", lineHeight: 1.28 }}>
                    {bundle.title}
                  </h3>
                  <p style={{ margin: "0.4rem 0 0", fontSize: "0.85rem", color: "#475569", lineHeight: 1.5 }}>
                    {bundle.subtitle}
                  </p>
                </div>

                {/* Quick Stats */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.9rem",
                    fontSize: "0.76rem",
                    fontWeight: 700,
                    color: "#334155",
                    padding: "0.55rem 0.75rem",
                    borderRadius: 6,
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <BookOpen size={14} color={bundle.accent} />
                    {includedBooks.length} E-Books
                  </span>
                  <span>&bull;</span>
                  <span>{totalPages.toLocaleString("en-IN")}+ Pages</span>
                  <span>&bull;</span>
                  <span>Instant ZIP</span>
                </div>

                {/* Highlights */}
                <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: "0.42rem" }}>
                  {bundle.highlights.map((item) => (
                    <li
                      key={item}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 7,
                        fontSize: "0.81rem",
                        color: "#1e293b",
                        lineHeight: 1.4,
                      }}
                    >
                      <CheckCircle2 size={15} color={bundle.accent} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Included Volumes List */}
                {includedBooks.length > 0 && (
                  <details
                    style={{
                      borderTop: "1px solid #e2e8f0",
                      paddingTop: "0.7rem",
                      fontSize: "0.8rem",
                      color: "#334155",
                    }}
                  >
                    <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--navy)" }}>
                      View all {includedBooks.length} included titles
                    </summary>
                    <ol style={{ margin: "0.55rem 0 0", paddingLeft: "1.2rem", display: "grid", gap: "0.28rem", lineHeight: 1.4 }}>
                      {includedBooks.map((b) => (
                        <li key={b.slug}>{b.title}</li>
                      ))}
                    </ol>
                  </details>
                )}

                {/* Buy CTA */}
                <div style={{ marginTop: "auto", paddingTop: "0.4rem" }}>
                  <a
                    href={bundle.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 7,
                      width: "100%",
                      padding: "0.82rem 1rem",
                      borderRadius: 8,
                      background: bundle.gradient,
                      color: "#ffffff",
                      fontSize: "0.9rem",
                      fontWeight: 800,
                      textDecoration: "none",
                      boxShadow: "0 4px 12px rgba(15, 23, 42, 0.16)",
                    }}
                  >
                    Get Bundle for {bundle.price} on SuperProfile <ArrowUpRight size={16} />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
