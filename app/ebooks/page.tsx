import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { company } from "@/lib/content";
import manifest from "@/lib/ebooks-manifest.json";
import EbookShelfClient from "./EbookShelfClient";

export type EbookEntry = {
  slug: string;
  number: number;
  docCode?: string;
  title: string;
  subtitle: string;
  level: string;
  accent: string;
  coverBg?: string;
  coverInk?: string;
  isLightCover?: boolean;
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
  alternates: { canonical: "/ebooks" },
  title: "Fire Safety, MEP & Business Growth E-Books Library | Shree Ganesh Enterprises",
  description:
    "Explore SGE's 24-volume e-book library: Fire Fighting & MEP Engineering manuals (NBC 2016, pumps, sprinklers, cables, Fire NOC) plus Business Coaching, Mindset, NLP, and Digital Growth playbooks.",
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
      {/* Editorial Publication Header */}
      <section
        style={{
          backgroundColor: "var(--navy)",
          color: "#ffffff",
          padding: "2.8rem 1.5rem 2.4rem",
          borderBottom: "3px solid var(--brand)",
        }}
      >
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <p
            style={{
              margin: 0,
              fontSize: "0.72rem",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#94a3b8",
            }}
          >
            SGE Technical Publications &middot; 1st Edition 2026
          </p>
          <h1
            style={{
              fontSize: "clamp(1.75rem, 3.2vw, 2.5rem)",
              margin: "0.55rem 0 0.5rem",
              fontWeight: 800,
              lineHeight: 1.15,
              color: "#ffffff",
            }}
          >
            Fire Safety, MEP &amp; Business Growth Library
          </h1>
          <p style={{ maxWidth: 680, color: "#cbd5e1", fontSize: "0.96rem", margin: 0, lineHeight: 1.55 }}>
            Field engineering manuals (NBC 2016, pump houses, sprinklers, electrical kA calculations) alongside Business Coaching, NLP, Mindset, and Digital Monetization playbooks by Anil Saini &amp; Shree Ganesh Enterprises.
          </p>

          <div
            style={{
              display: "flex",
              gap: "1.25rem 2rem",
              flexWrap: "wrap",
              marginTop: "1.4rem",
              paddingTop: "1rem",
              borderTop: "1px solid rgba(255,255,255,0.12)",
              fontSize: "0.8rem",
              color: "#e2e8f0",
            }}
          >
            <span>
              <strong style={{ color: "#ffffff" }}>{ebooks.length}</strong> Volumes
            </span>
            <span>
              <strong style={{ color: "#ffffff" }}>{totalPages}</strong> Printable A4 Pages
            </span>
            <span>
              <strong style={{ color: "#ffffff" }}>NBC 2016 / IS / NFPA</strong> Referenced
            </span>
            <span>
              <strong style={{ color: "#ffffff" }}>100+ Indian &amp; World</strong> Languages (Live Translator)
            </span>
          </div>
        </div>
      </section>

      {/* Shelf Controls + Clean Book Grid */}
      <section style={{ maxWidth: 1180, margin: "0 auto", padding: "2.25rem 1.5rem 3rem" }}>
        <EbookShelfClient ebooks={ebooks} />

        {/* Enterprise Team Licensing Bar */}
        <div
          style={{
            marginTop: "3rem",
            padding: "1.5rem 1.6rem",
            borderRadius: 8,
            background: "#f8fafc",
            border: "1px solid var(--line)",
            borderLeft: "4px solid var(--navy)",
            display: "flex",
            gap: "1.25rem",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: "1.12rem", color: "var(--navy)" }}>
              Complete 12-Volume Site &amp; Corporate License
            </h2>
            <p style={{ margin: "0.3rem 0 0", color: "#475569", fontSize: "0.86rem", maxWidth: 640 }}>
              Equip your site engineers, AMC maintenance crew, or MEP design team with all {ebooks.length} printable manuals and editable checklists.
            </p>
          </div>
          <a
            href={wa("Hello SGE, I want to enquire about the complete 12-volume e-book library bundle. Please share corporate/team licence pricing.")}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              padding: "0.72rem 1.15rem",
              borderRadius: 6,
              backgroundColor: "#25D366",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.84rem",
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
          >
            <MessageCircle size={15} /> Enquire Bundle on WhatsApp
          </a>
        </div>

        {/* Upcoming Batch 02 Index */}
        <div style={{ marginTop: "2.25rem" }}>
          <h3 style={{ color: "var(--navy)", marginBottom: "0.75rem", fontSize: "0.95rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            In Production &mdash; Batch 02
          </h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
              gap: "0.75rem",
            }}
          >
            {upcoming.map((title, idx) => (
              <div
                key={title}
                style={{
                  padding: "0.8rem 0.95rem",
                  border: "1px solid var(--line)",
                  borderRadius: 6,
                  background: "#ffffff",
                  fontSize: "0.83rem",
                  color: "#334155",
                  display: "flex",
                  gap: "0.6rem",
                  alignItems: "flex-start",
                }}
              >
                <span style={{ fontWeight: 800, color: "#94a3b8", fontSize: "0.76rem", marginTop: 1 }}>
                  {String(idx + 13).padStart(2, "0")}
                </span>
                <span>{title}</span>
              </div>
            ))}
          </div>
        </div>

        <p style={{ marginTop: "2rem", fontSize: "0.76rem", color: "var(--muted)", maxWidth: 820, lineHeight: 1.5 }}>
          Educational reference manuals prepared by Shree Ganesh Enterprises (SGE). Always confirm against current editions of the National Building Code of India, BIS standards, and local State Fire Service / DISCOM rules.
        </p>
      </section>
    </main>
  );
}
