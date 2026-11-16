import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import { BookOpen, FileText, ListChecks, ShieldCheck, ArrowRight, MessageCircle } from "lucide-react";
import { company } from "@/lib/content";
import manifest from "@/lib/ebooks-manifest.json";

export type EbookEntry = {
  slug: string;
  number: number;
  docCode?: string;
  title: string;
  subtitle: string;
  level: string;
  accent: string;
  pages: number;
  chapters: string[];
  summary: string;
  audience: string;
  whatYouLearn: string[];
  sourceVideos?: string[];
  cover: string;
  sample: string;
  pdf: string;
  promptYaml?: string;
};

const ebooks = manifest as EbookEntry[];

export const metadata: Metadata = {
  title: "Fire Safety & MEP E-Books Library | Shree Ganesh Enterprises",
  description:
    "Explore SGE's 12-volume technical e-book library on fire fighting design (NBC 2016), pump houses, pressure switches, sprinklers, fire alarm loops, Fire NOC, LT cable kA sizing, 11 kV testing, and site engineering calculations.",
  keywords: [
    "fire fighting e-book",
    "NBC 2016 fire design guide",
    "fire NOC checklist",
    "fire pump room manual",
    "sprinkler design workbook",
    "cable sizing guide",
    "MEP e-books India",
  ],
};

const upcoming = [
  "AMC & Preventive Maintenance Playbook for MEP",
  "Emergency Response Plan & Mock Drill Kit",
  "Hospital & High-Rise Fire Safety Compliance Guide",
  "Fire Hydrant Flow Testing & Ring-Main Commissioning",
];

export default function EbooksPage() {
  const phone = company.phones[0] || "9871936847";
  const wa = (text: string) => `https://wa.me/91${phone}?text=${encodeURIComponent(text)}`;
  const totalPages = ebooks.reduce((a, e) => a + e.pages, 0);

  return (
    <main>
      <style>{`
        .ebook-card {
          display: flex;
          flex-direction: column;
          text-decoration: none;
          border: 1px solid var(--line);
          border-radius: 14px;
          overflow: hidden;
          background: #ffffff;
          box-shadow: 0 6px 18px rgba(11, 19, 43, 0.06);
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .ebook-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 16px 32px rgba(11, 19, 43, 0.14);
          border-color: var(--navy);
        }
        .ebook-card:hover .ebook-cta {
          color: var(--brand);
        }
      `}</style>

      {/* Hero Header */}
      <section
        style={{
          background: "linear-gradient(135deg, #0B132B 0%, #14213d 100%)",
          color: "#fff",
          padding: "3.2rem 1.5rem 2.8rem",
        }}
      >
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              fontSize: "0.74rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: "#fca5a5",
              backgroundColor: "rgba(200,24,29,0.2)",
              padding: "0.3rem 0.7rem",
              borderRadius: 4,
            }}
          >
            <BookOpen size={13} /> SGE Technical Knowledge Library
          </span>
          <h1 style={{ fontSize: "clamp(1.8rem, 3.3vw, 2.6rem)", margin: "0.75rem 0 0.45rem", fontWeight: 800, lineHeight: 1.15 }}>
            Fire Safety &amp; MEP Engineering E-Books
          </h1>
          <p style={{ maxWidth: 700, color: "#cbd5e1", fontSize: "0.98rem", margin: 0 }}>
            Click any book below to open its full manual overview, complete chapter syllabus, live inline PDF reader, free sample, and full download.
          </p>
          <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", marginTop: "1.35rem", fontSize: "0.84rem", color: "#e2e8f0" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <FileText size={15} /> {ebooks.length} Volumes
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <ListChecks size={15} /> {totalPages} Total Pages
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <ShieldCheck size={15} /> Standards-Referenced &amp; Bilingual Glossaries
            </span>
          </div>
        </div>
      </section>

      {/* Minimal Gallery Grid: Cover + Title Only (Click opens full detail page) */}
      <section style={{ maxWidth: 1180, margin: "0 auto", padding: "2.5rem 1.5rem" }}>
        <SectionHeading
          eyebrow="Complete 12-Book Library"
          title="Select an E-Book to Read &amp; Download"
          subtitle="Clean covers on the shelf — click any volume to inspect chapters, worked examples, live preview, and PDF downloads."
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
            gap: "1.5rem",
            marginTop: "1.5rem",
          }}
        >
          {ebooks.map((e) => (
            <Link key={e.slug} href={`/ebooks/${e.slug}`} className="ebook-card">
              {/* Front Cover Showcase */}
              <div
                style={{
                  position: "relative",
                  background: "linear-gradient(180deg, #0B132B 0%, #152244 100%)",
                  padding: "1.35rem 1.25rem",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    top: 10,
                    right: 10,
                    fontSize: "0.68rem",
                    fontWeight: 700,
                    color: "#e2e8f0",
                    backgroundColor: "rgba(15, 23, 42, 0.78)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    padding: "0.2rem 0.45rem",
                    borderRadius: 6,
                  }}
                >
                  {e.pages} Pages
                </span>
                <Image
                  src={e.cover}
                  alt={`${e.title} front cover`}
                  width={220}
                  height={311}
                  style={{
                    width: "100%",
                    maxWidth: 205,
                    height: "auto",
                    borderRadius: 5,
                    boxShadow: "0 14px 28px rgba(0, 0, 0, 0.55)",
                  }}
                />
              </div>

              {/* Concise Title & Level Block Below Cover */}
              <div style={{ padding: "1rem 1.15rem 1.15rem", display: "flex", flexDirection: "column", flex: 1, gap: "0.35rem" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.4rem" }}>
                  <span
                    style={{
                      fontSize: "0.66rem",
                      fontWeight: 800,
                      color: "#ffffff",
                      backgroundColor: e.accent,
                      padding: "0.14rem 0.48rem",
                      borderRadius: 4,
                      letterSpacing: "0.04em",
                    }}
                  >
                    E-BOOK {String(e.number).padStart(2, "0")}
                  </span>
                  <span style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>
                    {e.level}
                  </span>
                </div>

                <h3 style={{ margin: "0.2rem 0 0", fontSize: "1.02rem", fontWeight: 800, color: "var(--navy)", lineHeight: 1.28 }}>
                  {e.title}
                </h3>

                <p style={{ margin: 0, fontSize: "0.8rem", color: "#475569", lineHeight: 1.4 }}>
                  {e.subtitle}
                </p>

                <span
                  className="ebook-cta"
                  style={{
                    marginTop: "auto",
                    paddingTop: "0.7rem",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    color: "var(--navy)",
                  }}
                >
                  Open Full Guide &amp; PDF <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Full Library Bundle Box */}
        <div
          style={{
            marginTop: "2.75rem",
            padding: "1.5rem",
            borderRadius: 12,
            background: "#f8fafc",
            border: "1px solid var(--line)",
            display: "flex",
            gap: "1rem",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h3 style={{ margin: 0, color: "var(--navy)" }}>Complete 12-Volume Enterprise Bundle</h3>
            <p style={{ margin: "0.3rem 0 0", color: "#475569", fontSize: "0.88rem" }}>
              Equip your entire site team, engineering department, or AMC facility crew with all {ebooks.length} volumes. Ask for corporate pricing.
            </p>
          </div>
          <a
            href={wa("Hello SGE, I want to enquire about the complete 12-volume e-book library bundle. Please share corporate/team licence pricing.")}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "0.7rem 1.15rem",
              borderRadius: 8,
              backgroundColor: "#25D366",
              color: "#fff",
              fontWeight: 700,
              fontSize: "0.85rem",
              textDecoration: "none",
            }}
          >
            <MessageCircle size={15} /> Enquire Bundle on WhatsApp
          </a>
        </div>

        {/* Coming Next */}
        <div style={{ marginTop: "2rem" }}>
          <h3 style={{ color: "var(--navy)", marginBottom: "0.45rem", fontSize: "1rem" }}>Planned Second Batch</h3>
          <ul style={{ margin: 0, paddingLeft: "1.2rem", color: "#475569", fontSize: "0.88rem", lineHeight: 1.75 }}>
            {upcoming.map((u) => (
              <li key={u}>{u}</li>
            ))}
          </ul>
        </div>

        <p style={{ marginTop: "2rem", fontSize: "0.76rem", color: "var(--muted)", maxWidth: 800 }}>
          Educational reference manuals prepared by Shree Ganesh Enterprises (SGE). Always confirm against current editions of the National Building Code of India, BIS standards, and local State Fire Service / DISCOM rules.
        </p>
      </section>
    </main>
  );
}
