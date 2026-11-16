"use client";

import { useMemo, useRef, useState } from "react";
import { Check, Download, Globe, Loader2, Search, X } from "lucide-react";
import { EBOOK_LANGUAGES } from "@/lib/ebook-languages";
import {
  buildPrintableManualHtml,
  downloadHtmlBlob,
  fetchBookHtml,
  getLangObj,
  translateFullBook,
} from "@/lib/ebook-translate-client";

type Props = {
  slug: string;
  title: string;
  docCode?: string;
  pdfUrl: string;
  pages: number;
  accent: string;
};

export default function DownloadLanguageModal({ slug, title, docCode, pdfUrl, pages, accent }: Props) {
  const [open, setOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState("en");
  const [search, setSearch] = useState("");
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cacheRef = useRef<Record<string, { title: string; html: string }>>({});

  const filteredIndian = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EBOOK_LANGUAGES.filter(
      (l) =>
        l.group === "Indian Languages" &&
        (!q || l.label.toLowerCase().includes(q) || l.native.toLowerCase().includes(q) || l.code.toLowerCase().includes(q))
    );
  }, [search]);

  const filteredWorld = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EBOOK_LANGUAGES.filter(
      (l) =>
        l.group === "World Languages" &&
        (!q || l.label.toLowerCase().includes(q) || l.native.toLowerCase().includes(q) || l.code.toLowerCase().includes(q))
    );
  }, [search]);

  const chosenObj = getLangObj(selectedLang);

  const handleConfirmDownload = async (format: "pdf" | "html") => {
    setError(null);
    if (selectedLang === "en" && format === "pdf") {
      const a = document.createElement("a");
      a.href = pdfUrl;
      a.download = `${slug}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setOpen(false);
      return;
    }

    try {
      setProgress(`Loading ${title}...`);
      const bookData = await fetchBookHtml(slug);
      const translated = await translateFullBook(bookData, selectedLang, chosenObj, cacheRef.current, setProgress);
      const htmlDoc = buildPrintableManualHtml({
        slug,
        docCode,
        accent,
        langObj: chosenObj,
        bookTitle: translated.bookTitle,
        bookSubtitle: translated.bookSubtitle,
        chapters: translated.chapters,
        autoPrint: format === "pdf",
      });

      setProgress(null);
      if (format === "html") {
        downloadHtmlBlob(htmlDoc, `${slug}-${selectedLang}.html`);
        setOpen(false);
        return;
      }

      const win = window.open("", "_blank");
      if (win) {
        win.document.open();
        win.document.write(htmlDoc);
        win.document.close();
        setOpen(false);
      } else {
        downloadHtmlBlob(htmlDoc, `${slug}-${selectedLang}.html`);
        setOpen(false);
      }
    } catch (e) {
      setProgress(null);
      setError(e instanceof Error ? e.message : "Could not prepare translated download.");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "0.75rem 1.25rem",
          borderRadius: 6,
          border: 0,
          backgroundColor: accent,
          color: "#ffffff",
          fontSize: "0.86rem",
          fontWeight: 800,
          cursor: "pointer",
        }}
      >
        <Download size={16} /> Download Full PDF ({pages}p)
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sge-dl-modal-title"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            backgroundColor: "rgba(11, 19, 43, 0.72)",
            backdropFilter: "blur(3px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
          onClick={() => !progress && setOpen(false)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 680,
              maxHeight: "90vh",
              backgroundColor: "#ffffff",
              color: "#0f172a",
              borderRadius: 10,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 24px 60px rgba(0, 0, 0, 0.35)",
              borderTop: `4px solid ${accent}`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                padding: "1.1rem 1.35rem",
                borderBottom: "1px solid #e2e8f0",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "1rem",
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: accent }}>
                  <Globe size={14} /> Confirm Download Language
                </div>
                <h2 id="sge-dl-modal-title" style={{ margin: "0.25rem 0 0", fontSize: "1.15rem", fontWeight: 800, color: "#0B132B" }}>
                  Which language do you want for &ldquo;{title}&rdquo;?
                </h2>
              </div>
              <button
                type="button"
                disabled={Boolean(progress)}
                onClick={() => setOpen(false)}
                aria-label="Close language confirmation"
                style={{
                  border: 0,
                  background: "#f1f5f9",
                  color: "#475569",
                  borderRadius: 6,
                  padding: 6,
                  cursor: progress ? "not-allowed" : "pointer",
                  display: "flex",
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Search Input */}
            <div style={{ padding: "0.85rem 1.35rem", borderBottom: "1px solid #f1f5f9", background: "#f8fafc" }}>
              <div style={{ position: "relative" }}>
                <Search
                  size={15}
                  color="#64748b"
                  style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search language: Hinglish, Hindi, Marathi, Tamil, Telugu, Arabic, Spanish..."
                  style={{
                    width: "100%",
                    height: "2.4rem",
                    padding: "0 0.85rem 0 2.15rem",
                    border: "1px solid #cbd5e1",
                    borderRadius: 6,
                    fontSize: "0.84rem",
                    backgroundColor: "#ffffff",
                    color: "#0f172a",
                  }}
                />
              </div>
            </div>

            {/* Full Language Selection List */}
            <div style={{ padding: "1rem 1.35rem", overflowY: "auto", flex: 1, display: "grid", gap: "1.15rem" }}>
              {filteredIndian.length > 0 && (
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#64748b", marginBottom: "0.55rem" }}>
                    Indian Languages &amp; Hinglish ({filteredIndian.length})
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(185px, 1fr))", gap: "0.5rem" }}>
                    {filteredIndian.map((l) => {
                      const active = selectedLang === l.code;
                      return (
                        <button
                          key={l.code}
                          type="button"
                          disabled={Boolean(progress)}
                          onClick={() => setSelectedLang(l.code)}
                          style={{
                            textAlign: "left",
                            padding: "0.55rem 0.7rem",
                            borderRadius: 6,
                            border: active ? `2px solid ${accent}` : "1px solid #e2e8f0",
                            backgroundColor: active ? "#f8fafc" : "#ffffff",
                            cursor: progress ? "not-allowed" : "pointer",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <span style={{ minWidth: 0 }}>
                            <strong style={{ display: "block", fontSize: "0.82rem", color: "#0B132B" }}>{l.label}</strong>
                            <span style={{ display: "block", fontSize: "0.73rem", color: "#475569" }}>{l.native}</span>
                          </span>
                          {active && <Check size={15} color={accent} style={{ flexShrink: 0 }} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {filteredWorld.length > 0 && (
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#64748b", marginBottom: "0.55rem" }}>
                    World Languages ({filteredWorld.length})
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(185px, 1fr))", gap: "0.5rem" }}>
                    {filteredWorld.map((l) => {
                      const active = selectedLang === l.code;
                      return (
                        <button
                          key={l.code}
                          type="button"
                          disabled={Boolean(progress)}
                          onClick={() => setSelectedLang(l.code)}
                          style={{
                            textAlign: "left",
                            padding: "0.55rem 0.7rem",
                            borderRadius: 6,
                            border: active ? `2px solid ${accent}` : "1px solid #e2e8f0",
                            backgroundColor: active ? "#f8fafc" : "#ffffff",
                            cursor: progress ? "not-allowed" : "pointer",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <span style={{ minWidth: 0 }}>
                            <strong style={{ display: "block", fontSize: "0.82rem", color: "#0B132B" }}>{l.label}</strong>
                            <span style={{ display: "block", fontSize: "0.73rem", color: "#475569" }}>{l.native}</span>
                          </span>
                          {active && <Check size={15} color={accent} style={{ flexShrink: 0 }} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {filteredIndian.length === 0 && filteredWorld.length === 0 && (
                <p style={{ margin: 0, fontSize: "0.86rem", color: "#64748b", textAlign: "center", padding: "1.5rem 0" }}>
                  No matching language found for &ldquo;{search}&rdquo;.
                </p>
              )}
            </div>

            {/* Progress / Error Strip */}
            {(progress || error) && (
              <div
                style={{
                  padding: "0.65rem 1.35rem",
                  backgroundColor: error ? "#fef2f2" : "#eff6ff",
                  borderTop: `1px solid ${error ? "#fecaca" : "#bfdbfe"}`,
                  color: error ? "#b91c1c" : "#1e40af",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                {progress && <Loader2 size={15} className="animate-spin" />}
                <span>{error || progress}</span>
              </div>
            )}

            {/* Footer Confirmation Actions */}
            <div
              style={{
                padding: "0.95rem 1.35rem",
                borderTop: "1px solid #e2e8f0",
                background: "#f8fafc",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "0.75rem",
              }}
            >
              <span style={{ fontSize: "0.78rem", color: "#475569" }}>
                Selected: <strong style={{ color: "#0B132B" }}>{chosenObj.label}</strong> ({chosenObj.native})
              </span>

              <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
                {selectedLang !== "en" && (
                  <button
                    type="button"
                    disabled={Boolean(progress)}
                    onClick={() => handleConfirmDownload("html")}
                    style={{
                      padding: "0.58rem 0.95rem",
                      borderRadius: 6,
                      border: "1px solid #cbd5e1",
                      background: "#ffffff",
                      color: "#0B132B",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      cursor: progress ? "not-allowed" : "pointer",
                    }}
                  >
                    Save Offline HTML
                  </button>
                )}

                <button
                  type="button"
                  disabled={Boolean(progress)}
                  onClick={() => handleConfirmDownload("pdf")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "0.6rem 1.1rem",
                    borderRadius: 6,
                    border: 0,
                    background: accent,
                    color: "#ffffff",
                    fontSize: "0.82rem",
                    fontWeight: 800,
                    cursor: progress ? "wait" : "pointer",
                  }}
                >
                  <Download size={15} />
                  {selectedLang === "en" ? "Download Original PDF" : `Confirm & Download (${chosenObj.label}) PDF`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
