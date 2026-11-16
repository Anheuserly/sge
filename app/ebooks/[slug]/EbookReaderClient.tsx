"use client";

import { useState } from "react";
import { BookOpen, Download, ExternalLink, FileText } from "lucide-react";

type Props = {
  title: string;
  pdf: string;
  sample: string;
  pages: number;
  accent: string;
};

export default function EbookReaderClient({ title, pdf, sample, pages, accent }: Props) {
  const [mode, setMode] = useState<"full" | "sample">("full");
  const activeSrc = mode === "full" ? pdf : sample;

  return (
    <div
      style={{
        border: "1px solid var(--line)",
        borderRadius: 10,
        overflow: "hidden",
        backgroundColor: "#0f172a",
      }}
    >
      <style>{`
        .sge-reader-mobile-tip {
          display: none;
        }
        @media (max-width: 768px) {
          .sge-reader-mobile-tip {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 0.75rem;
            flex-wrap: wrap;
            padding: 0.65rem 1rem;
            background: #1e293b;
            border-bottom: 1px solid rgba(255,255,255,0.1);
            font-size: 0.76rem;
            color: #cbd5e1;
          }
          .sge-reader-frame {
            height: 480px !important;
          }
        }
      `}</style>

      {/* Toolbar */}
      <div
        style={{
          padding: "0.85rem 1.15rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.75rem",
          borderBottom: "1px solid rgba(255,255,255,0.12)",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <BookOpen size={17} color="#94a3b8" />
          <div>
            <strong style={{ fontSize: "0.9rem", display: "block", lineHeight: 1.2 }}>Document Reader</strong>
            <span style={{ fontSize: "0.73rem", color: "#94a3b8" }}>
              {mode === "full" ? `Complete Manual (${pages} A4 pages)` : "Free Sample Extract (Cover + TOC + Opening)"}
            </span>
          </div>
        </div>

        {/* Mode Switch + Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
          <div
            role="tablist"
            aria-label="Select PDF edition to preview"
            style={{
              display: "inline-flex",
              background: "rgba(255,255,255,0.08)",
              padding: 3,
              borderRadius: 6,
            }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "full"}
              onClick={() => setMode("full")}
              style={{
                border: 0,
                borderRadius: 4,
                padding: "0.35rem 0.7rem",
                fontSize: "0.75rem",
                fontWeight: 700,
                cursor: "pointer",
                backgroundColor: mode === "full" ? "#ffffff" : "transparent",
                color: mode === "full" ? "#0B132B" : "#cbd5e1",
              }}
            >
              Full Manual
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "sample"}
              onClick={() => setMode("sample")}
              style={{
                border: 0,
                borderRadius: 4,
                padding: "0.35rem 0.7rem",
                fontSize: "0.75rem",
                fontWeight: 700,
                cursor: "pointer",
                backgroundColor: mode === "sample" ? "#ffffff" : "transparent",
                color: mode === "sample" ? "#0B132B" : "#cbd5e1",
              }}
            >
              Sample Extract
            </button>
          </div>

          <a
            href={activeSrc}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "0.42rem 0.78rem",
              borderRadius: 6,
              border: "1px solid rgba(255,255,255,0.24)",
              color: "#e2e8f0",
              fontSize: "0.76rem",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            <ExternalLink size={13} /> Open Tab
          </a>
          <a
            href={activeSrc}
            download
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "0.42rem 0.82rem",
              borderRadius: 6,
              backgroundColor: accent,
              color: "#ffffff",
              fontSize: "0.76rem",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            <Download size={13} /> Download
          </a>
        </div>
      </div>

      {/* Mobile Native Viewer Helper */}
      <div className="sge-reader-mobile-tip">
        <span>On mobile, open directly for smoother pinch-to-zoom reading.</span>
        <a
          href={activeSrc}
          target="_blank"
          rel="noreferrer"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            color: "#ffffff",
            fontWeight: 700,
            textDecoration: "underline",
          }}
        >
          <FileText size={13} /> Open Native PDF
        </a>
      </div>

      <iframe
        key={activeSrc}
        src={`${activeSrc}#toolbar=1&navpanes=0&view=FitH`}
        title={`${title} PDF Viewer`}
        className="sge-reader-frame"
        style={{ width: "100%", height: "740px", border: 0, display: "block", backgroundColor: "#1e293b" }}
      />
    </div>
  );
}
