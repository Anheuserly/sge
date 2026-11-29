"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X } from "lucide-react";
import type { EbookEntry } from "./page";

type DisciplineKey =
  | "all"
  | "fire-academy"
  | "business-coach"
  | "fire-design"
  | "pumps-controls"
  | "alarm-suppression"
  | "noc-compliance"
  | "electrical-calc"
  | "mindset-nlp"
  | "success-goals"
  | "health-wealth";

const DISCIPLINES: { key: DisciplineKey; label: string }[] = [
  { key: "all", label: "All Volumes" },
  { key: "fire-academy", label: "Fire Academy (1–12)" },
  { key: "business-coach", label: "Business Coach (13–33)" },
  { key: "fire-design", label: "Fire & Hydraulics" },
  { key: "pumps-controls", label: "Pumps & Controls" },
  { key: "alarm-suppression", label: "Alarm & Suppression" },
  { key: "noc-compliance", label: "NBC & Fire NOC" },
  { key: "electrical-calc", label: "Electrical & Site Math" },
  { key: "mindset-nlp", label: "Mindset & NLP" },
  { key: "success-goals", label: "Success & Goals" },
  { key: "health-wealth", label: "Health, Business & Life" },
];

const SLUG_TO_DISCIPLINE: Record<string, DisciplineKey> = {
  "fire-fighting-system-a-to-z": "fire-design",
  "fire-protection-design-handbook-nbc-2016": "fire-design",
  "sprinkler-system-design-workbook": "fire-design",
  "fire-pump-house-installation-operation": "pumps-controls",
  "pump-controller-pressure-switch-field-manual": "pumps-controls",
  "fire-alarm-design-cable-calculation": "alarm-suppression",
  "special-hazard-suppression-guide": "alarm-suppression",
  "fire-extinguishers-home-office-safety": "alarm-suppression",
  "fire-noc-building-approval-playbook": "noc-compliance",
  "cable-sizing-lt-panel-short-circuit-guide": "electrical-calc",
  "ht-cable-hipot-testing-fault-location": "electrical-calc",
  "site-engineer-calculation-handbook": "electrical-calc",
  "subconscious-mind-rewiring-10x": "mindset-nlp",
  "nlp-memory-ras-brain-training": "mindset-nlp",
  "positive-attitude-belief-behavior": "mindset-nlp",
  "emotional-immunity-cortisol-fear-reset": "mindset-nlp",
  "beat-procrastination-five-minute-rule": "success-goals",
  "five-ds-and-3c-growth-blueprint": "success-goals",
  "khud-se-milne-ka-samay-silence-osho": "success-goals",
  "shine-goal-setting-napoleon-hill-g10": "success-goals",
  "natural-health-superfoods-60-trillion-cells": "health-wealth",
  "online-business-ai-tools-monetization": "health-wealth",
  "relationships-parenting-generational-wisdom": "health-wealth",
  "business-coach-daily-execution-workbook": "health-wealth",
  "khud-se-milne-ka-samay-ep1": "mindset-nlp",
  "khud-se-milne-ka-samay-ep2": "mindset-nlp",
  "khud-se-milne-ka-samay-ep3": "mindset-nlp",
  "khud-se-milne-ka-samay-ep4": "mindset-nlp",
  "khud-se-milne-ka-samay-ep5": "mindset-nlp",
  "khud-se-milne-ka-samay-ep6": "mindset-nlp",
  "khud-se-milne-ka-samay-ep7": "mindset-nlp",
  "khud-se-milne-ka-samay-ep8": "mindset-nlp",
  "khud-se-milne-ka-samay-ep9": "mindset-nlp",
};

export default function EbookShelfClient({ ebooks }: { ebooks: EbookEntry[] }) {
  const [discipline, setDiscipline] = useState<DisciplineKey>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ebooks.filter((book) => {
      const cat = SLUG_TO_DISCIPLINE[book.slug] || "fire-design";
      const isBusiness = book.number >= 13;
      if (discipline === "fire-academy" && isBusiness) return false;
      if (discipline === "business-coach" && !isBusiness) return false;
      if (discipline !== "all" && discipline !== "fire-academy" && discipline !== "business-coach" && cat !== discipline) {
        return false;
      }
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.subtitle.toLowerCase().includes(q) ||
        book.level.toLowerCase().includes(q) ||
        (book.docCode || "").toLowerCase().includes(q) ||
        book.chapters.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [ebooks, discipline, query]);

  return (
    <div>
      <style>{`
        .sge-shelf-controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.9rem;
          padding-bottom: 1.25rem;
          border-bottom: 1px solid var(--line);
          margin-bottom: 1.75rem;
        }
        .sge-filter-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
        }
        .sge-filter-btn {
          appearance: none;
          border: 1px solid var(--line);
          background: #ffffff;
          color: #334155;
          font-size: 0.78rem;
          font-weight: 600;
          padding: 0.42rem 0.78rem;
          border-radius: 6px;
          cursor: pointer;
          transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
        }
        .sge-filter-btn:hover {
          border-color: #94a3b8;
          color: var(--navy);
        }
        .sge-filter-btn[data-active="true"] {
          background: var(--navy);
          border-color: var(--navy);
          color: #ffffff;
        }
        .sge-shelf-search {
          position: relative;
          min-width: 240px;
          flex: 0 1 290px;
        }
        .sge-shelf-search input {
          width: 100%;
          height: 2.3rem;
          padding: 0 2rem 0 2.1rem;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          font-size: 0.82rem;
          color: var(--ink);
          background: #ffffff;
        }
        .sge-shelf-search input:focus {
          outline: 2px solid var(--navy);
          border-color: var(--navy);
        }
        .sge-book-card {
          display: flex;
          flex-direction: column;
          text-decoration: none;
          border: 1px solid var(--line);
          border-radius: 8px;
          background: #ffffff;
          overflow: hidden;
          transition: border-color 0.18s ease, box-shadow 0.18s ease;
        }
        .sge-book-card:hover {
          border-color: var(--navy);
          box-shadow: 0 10px 26px rgba(11, 19, 43, 0.08);
        }
        .sge-book-mat {
          background: #f1f5f9;
          border-bottom: 1px solid var(--line);
          padding: 1.5rem 1.4rem;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .sge-book-cover {
          width: 100%;
          max-width: 196px;
          height: auto;
          border-radius: 3px;
          box-shadow:
            4px 0 0 #e2e8f0,
            6px 12px 24px -6px rgba(11, 19, 43, 0.34);
          transition: transform 0.2s ease;
        }
        .sge-book-card:hover .sge-book-cover {
          transform: translateY(-3px);
        }
        .sge-book-meta {
          padding: 1rem 1.15rem 1.2rem;
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          flex: 1;
        }
        .sge-book-kicker {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #64748b;
        }
        .sge-book-title {
          margin: 0.1rem 0 0;
          font-size: 1rem;
          font-weight: 700;
          color: var(--navy);
          line-height: 1.3;
        }
        .sge-book-sub {
          margin: 0;
          font-size: 0.8rem;
          color: #475569;
          line-height: 1.42;
        }
      `}</style>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          padding: "0.9rem 1.15rem",
          borderRadius: 12,
          background: "linear-gradient(135deg, #142234 0%, #6b1d14 100%)",
          color: "#ffffff",
          marginBottom: "1rem",
        }}
      >
        <div>
          <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#fde68a", letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Instant Digital Bundles • 12 PDF Handbooks Each
          </div>
          <div style={{ fontSize: "1rem", fontWeight: 800, marginTop: 2 }}>
            Fire &amp; MEP Engineering (₹99) • NLP, Mindset &amp; Business Mastery (₹99)
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          <a
            href="https://superprofile.bio/vp/fire-fighting--mep---site-engineering-12-e-books-bundle"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: "0.55rem 0.95rem",
              borderRadius: 8,
              background: "#9f2d20",
              border: "1px solid rgba(255,255,255,0.28)",
              color: "#ffffff",
              fontWeight: 800,
              fontSize: "0.82rem",
              textDecoration: "none",
            }}
          >
            Fire &amp; MEP Bundle (₹99) →
          </a>
          <a
            href="https://superprofile.bio/vp/nlp--mindset---business-mastery-12-e-books-bundle"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: "0.55rem 0.95rem",
              borderRadius: 8,
              background: "#b45309",
              border: "1px solid rgba(255,255,255,0.28)",
              color: "#ffffff",
              fontWeight: 800,
              fontSize: "0.82rem",
              textDecoration: "none",
            }}
          >
            NLP &amp; Business Bundle (₹99) →
          </a>
          <a
            href="https://superprofile.bio/coachanilsaininlp"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: "0.55rem 0.9rem",
              borderRadius: 8,
              background: "rgba(255,255,255,0.12)",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.82rem",
              textDecoration: "none",
            }}
          >
            Open Store
          </a>
        </div>
      </div>

      <div className="sge-shelf-controls">
        <div className="sge-filter-tabs" role="tablist" aria-label="Filter e-books by discipline">
          {DISCIPLINES.map((d) => {
            const count =
              d.key === "all"
                ? ebooks.length
                : ebooks.filter((b) => SLUG_TO_DISCIPLINE[b.slug] === d.key).length;
            return (
              <button
                key={d.key}
                type="button"
                role="tab"
                aria-selected={discipline === d.key}
                data-active={discipline === d.key}
                className="sge-filter-btn"
                onClick={() => setDiscipline(d.key)}
              >
                {d.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="sge-shelf-search">
          <Search
            size={14}
            color="#64748b"
            style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, NBC, pump, cable..."
            aria-label="Search e-books"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              style={{
                position: "absolute",
                right: 6,
                top: "50%",
                transform: "translateY(-50%)",
                border: 0,
                background: "transparent",
                cursor: "pointer",
                padding: 4,
                display: "flex",
                color: "#64748b",
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div
          style={{
            padding: "2.5rem 1.5rem",
            textAlign: "center",
            border: "1px dashed #cbd5e1",
            borderRadius: 8,
            background: "#f8fafc",
          }}
        >
          <p style={{ margin: "0 0 0.75rem", color: "#334155", fontSize: "0.92rem" }}>
            No manuals match &ldquo;{query}&rdquo; in this category.
          </p>
          <button
            type="button"
            onClick={() => {
              setDiscipline("all");
              setQuery("");
            }}
            style={{
              border: "1px solid var(--navy)",
              background: "var(--navy)",
              color: "#fff",
              borderRadius: 6,
              padding: "0.45rem 0.9rem",
              fontSize: "0.8rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Show All {ebooks.length} Volumes
          </button>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(252px, 1fr))",
            gap: "1.4rem",
          }}
        >
          {filtered.map((e) => (
            <Link key={e.slug} href={`/ebooks/${e.slug}`} className="sge-book-card">
              <div className="sge-book-mat">
                <Image
                  src={e.cover}
                  alt={`${e.title} cover`}
                  width={220}
                  height={311}
                  className="sge-book-cover"
                />
              </div>

              <div className="sge-book-meta">
                <div className="sge-book-kicker">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--navy)" }}>
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: 1,
                        backgroundColor: e.accent,
                        display: "inline-block",
                      }}
                    />
                    Vol. {String(e.number).padStart(2, "0")}
                  </span>
                  <span>
                    {e.pages} pp &middot; {e.level}
                  </span>
                </div>

                <h3 className="sge-book-title">{e.title}</h3>
                <p className="sge-book-sub">{e.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
