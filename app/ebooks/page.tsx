import type { Metadata } from "next";
import Image from "next/image";
import SectionHeading from "@/components/SectionHeading";
import { BookOpen, Download, MessageCircle, ShieldCheck, FileText, ListChecks } from "lucide-react";
import { company } from "@/lib/content";
import manifest from "@/lib/ebooks-manifest.json";

type EbookEntry = {
  slug: string;
  number: number;
  title: string;
  subtitle: string;
  level: string;
  accent: string;
  pages: number;
  chapters: string[];
  summary: string;
  audience: string;
  whatYouLearn: string[];
  cover: string;
  sample: string;
  pdf: string;
  promptYaml?: string;
};

const ebooks = manifest as EbookEntry[];

export const metadata: Metadata = {
  title: "Fire Safety & MEP E-Books by Shree Ganesh Enterprises",
  description:
    "Professional e-books on fire fighting design, fire pump rooms, sprinkler and fire alarm design, Fire NOC, cable sizing, HT cable testing and site engineering calculations. Free samples available.",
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
      <section
        style={{
          background: "linear-gradient(135deg, #0B132B 0%, #14213d 100%)",
          color: "#fff",
          padding: "3.5rem 1.5rem 3rem",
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
            <BookOpen size={13} /> SGE Knowledge Library
          </span>
          <h1 style={{ fontSize: "clamp(1.8rem, 3.4vw, 2.7rem)", margin: "0.8rem 0 0.5rem", fontWeight: 800, lineHeight: 1.15 }}>
            Fire Safety &amp; MEP E-Books for Engineers, Owners and Facility Teams
          </h1>
          <p style={{ maxWidth: 720, color: "#cbd5e1", fontSize: "1rem", margin: 0 }}>
            Practical, checklist-driven guides built from real site questions: fire fighting design, pump rooms, sprinklers,
            fire alarm, Fire NOC, cable sizing, HT testing and daily site calculations. Each e-book carries worked examples,
            field forms and a Hindi–English glossary.
          </p>
          <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", marginTop: "1.5rem", fontSize: "0.85rem", color: "#e2e8f0" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><FileText size={15} /> {ebooks.length} e-books</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><ListChecks size={15} /> {totalPages}+ pages</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><ShieldCheck size={15} /> Standards-referenced, edition-check notes</span>
          </div>
        </div>
      </section>

      <section style={{ maxWidth: 1180, margin: "0 auto", padding: "2.5rem 1.5rem" }}>
        <SectionHeading
          eyebrow="Catalog"
          title="Choose your guide"
          subtitle="Download a free sample (cover, contents and opening pages) or message us on WhatsApp to enquire about the full e-book. Pricing is shared on enquiry."
        />

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem", marginTop: "1.5rem" }}>
          {ebooks.map((e) => (
            <article
              key={e.slug}
              style={{
                border: "1px solid var(--line)",
                borderRadius: 12,
                overflow: "hidden",
                backgroundColor: "#fff",
                display: "flex",
                flexDirection: "column",
                boxShadow: "0 6px 18px rgba(11,19,43,0.06)",
              }}
            >
              <div style={{ backgroundColor: "#0B132B", padding: "1.25rem", display: "flex", justifyContent: "center" }}>
                <Image
                  src={e.cover}
                  alt={`${e.title} cover`}
                  width={200}
                  height={283}
                  style={{ width: 200, height: "auto", borderRadius: 4, boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}
                />
              </div>
              <div style={{ padding: "1.1rem 1.25rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.55rem", flex: 1 }}>
                <div style={{ display: "flex", gap: "0.4rem", alignItems: "center", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "0.68rem", fontWeight: 800, color: "#fff", backgroundColor: e.accent, padding: "0.15rem 0.5rem", borderRadius: 4 }}>
                    E-BOOK {String(e.number).padStart(2, "0")}
                  </span>
                  <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>{e.level}</span>
                  <span style={{ fontSize: "0.7rem", color: "var(--muted)", marginLeft: "auto" }}>
                    {e.chapters.length} chapters &middot; {e.pages} pages
                  </span>
                </div>
                <h3 style={{ margin: 0, fontSize: "1.08rem", color: "var(--navy)", lineHeight: 1.25 }}>{e.title}</h3>
                <p style={{ margin: 0, fontSize: "0.82rem", fontWeight: 600, color: "var(--brand)" }}>{e.subtitle}</p>
                <p style={{ margin: 0, fontSize: "0.84rem", color: "#475569", lineHeight: 1.5 }}>{e.summary}</p>
                {e.whatYouLearn.length > 0 && (
                  <ul style={{ margin: "0.2rem 0 0", paddingLeft: "1.1rem", fontSize: "0.8rem", color: "#334155" }}>
                    {e.whatYouLearn.slice(0, 3).map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                )}
                {e.chapters.length > 0 && (
                  <details style={{ marginTop: "0.3rem", fontSize: "0.78rem", color: "#475569" }}>
                    <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--navy)" }}>
                      View all {e.chapters.length} chapters
                    </summary>
                    <ol style={{ margin: "0.4rem 0 0", paddingLeft: "1.2rem", lineHeight: 1.5 }}>
                      {e.chapters.map((ch) => (
                        <li key={ch}>{ch}</li>
                      ))}
                    </ol>
                  </details>
                )}
                <div style={{ display: "flex", gap: "0.45rem", marginTop: "auto", paddingTop: "0.8rem", flexWrap: "wrap" }}>
                  <a
                    href={e.pdf}
                    download
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "0.5rem 0.75rem",
                      borderRadius: 8,
                      backgroundColor: "var(--navy)",
                      color: "#fff",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      textDecoration: "none",
                    }}
                  >
                    <Download size={14} /> Download PDF
                  </a>
                  <a
                    href={e.sample}
                    download
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "0.5rem 0.75rem",
                      borderRadius: 8,
                      border: "1px solid var(--navy)",
                      color: "var(--navy)",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      textDecoration: "none",
                    }}
                  >
                    <FileText size={14} /> Free Sample
                  </a>
                  <a
                    href={wa(`Hello SGE, I want to enquire about the e-book "${e.title}" (E-book ${String(e.number).padStart(2, "0")}). Please share price and team licence details.`)}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "0.5rem 0.75rem",
                      borderRadius: 8,
                      backgroundColor: "#25D366",
                      color: "#fff",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      textDecoration: "none",
                    }}
                  >
                    <MessageCircle size={14} /> Enquire
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div
          style={{
            marginTop: "2.5rem",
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
            <h3 style={{ margin: 0, color: "var(--navy)" }}>Full Library Bundle</h3>
            <p style={{ margin: "0.3rem 0 0", color: "#475569", fontSize: "0.88rem" }}>
              All {ebooks.length} e-books together for teams, training institutes and AMC clients. Ask for bundle and
              company-licence pricing.
            </p>
          </div>
          <a
            href={wa("Hello SGE, I want to enquire about the full e-book library bundle. Please share pricing and licence options.")}
            target="_blank"
            rel="noreferrer"
            style={{
              padding: "0.65rem 1.1rem",
              borderRadius: 8,
              backgroundColor: "var(--navy)",
              color: "#fff",
              fontWeight: 700,
              fontSize: "0.85rem",
              textDecoration: "none",
            }}
          >
            Enquire about the bundle
          </a>
        </div>

        <div style={{ marginTop: "2rem" }}>
          <h3 style={{ color: "var(--navy)", marginBottom: "0.5rem" }}>Coming next</h3>
          <ul style={{ margin: 0, paddingLeft: "1.2rem", color: "#475569", fontSize: "0.9rem", lineHeight: 1.8 }}>
            {upcoming.map((u) => (
              <li key={u}>{u}</li>
            ))}
          </ul>
        </div>

        <p style={{ marginTop: "2rem", fontSize: "0.76rem", color: "var(--muted)", maxWidth: 780 }}>
          These e-books are educational references and do not replace a stamped design, statutory approval or the current
          editions of the National Building Code, BIS standards and local Fire Service rules.
        </p>
      </section>
    </main>
  );
}
