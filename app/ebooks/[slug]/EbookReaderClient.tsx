"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Printer,
} from "lucide-react";
import { EBOOK_LANGUAGES } from "@/lib/ebook-languages";

type ChapterData = {
  id: string;
  title: string;
  html: string;
};

type BookHtmlPayload = {
  slug: string;
  title: string;
  subtitle: string;
  docCode: string;
  accent: string;
  chapters: ChapterData[];
};

type Props = {
  slug: string;
  title: string;
  subtitle: string;
  docCode?: string;
  pdf: string;
  sample: string;
  pages: number;
  accent: string;
};

async function translateSegments(targetLang: string, segments: string[]): Promise<string[]> {
  if (targetLang === "en" || segments.length === 0) return segments;
  const out = [...segments];
  const CHUNK = 90;
  for (let i = 0; i < segments.length; i += CHUNK) {
    const slice = segments.slice(i, i + CHUNK);
    const res = await fetch("/api/ebooks/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetLang, segments: slice }),
    });
    if (!res.ok) {
      throw new Error("Translation request failed");
    }
    const data = (await res.json()) as { translations?: string[] };
    if (Array.isArray(data.translations)) {
      data.translations.forEach((val, offset) => {
        out[i + offset] = val;
      });
    }
  }
  return out;
}

async function translateHtmlDom(html: string, targetLang: string): Promise<string> {
  if (targetLang === "en") return html;
  const container = document.createElement("div");
  container.innerHTML = html;

  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      const tag = parent.tagName;
      if (tag === "SCRIPT" || tag === "STYLE") return NodeFilter.FILTER_REJECT;
      const txt = node.nodeValue || "";
      if (!txt.trim()) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const nodes: Text[] = [];
  let cur: Node | null;
  while ((cur = walker.nextNode())) {
    nodes.push(cur as Text);
  }

  if (nodes.length === 0) return html;
  const originals = nodes.map((n) => n.nodeValue || "");
  const translated = await translateSegments(targetLang, originals);
  nodes.forEach((node, idx) => {
    node.nodeValue = translated[idx] ?? originals[idx];
  });
  return container.innerHTML;
}

export default function EbookReaderClient({ slug, title, docCode, pdf, sample, pages, accent }: Props) {
  const [mode, setMode] = useState<"pdf" | "reader" | "sample">("pdf");
  const [bookData, setBookData] = useState<BookHtmlPayload | null>(null);
  const [loadingBook, setLoadingBook] = useState(false);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [lang, setLang] = useState("en");
  const [translatingKey, setTranslatingKey] = useState<string | null>(null);
  const [exportProgress, setExportProgress] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [translatedCache, setTranslatedCache] = useState<Record<string, { title: string; html: string }>>({});
  const chapterCacheRef = useRef<Record<string, { title: string; html: string }>>({});

  const activeCh = bookData?.chapters[chapterIdx] ?? null;
  const activeKey = `${lang}::${chapterIdx}`;
  const translating = translatingKey === activeKey;
  const renderedChapter = !activeCh
    ? null
    : lang === "en"
    ? { title: activeCh.title, html: activeCh.html }
    : translatedCache[activeKey] ?? null;

  const selectedLangObj = useMemo(
    () => EBOOK_LANGUAGES.find((l) => l.code === lang) || EBOOK_LANGUAGES[0],
    [lang]
  );
  const indianLangs = useMemo(() => EBOOK_LANGUAGES.filter((l) => l.group === "Indian Languages"), []);
  const worldLangs = useMemo(() => EBOOK_LANGUAGES.filter((l) => l.group === "World Languages"), []);

  const ensureBookLoaded = useCallback(async (): Promise<BookHtmlPayload | null> => {
    if (bookData) return bookData;
    setLoadingBook(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/ebooks/html/${slug}.json`);
      if (!res.ok) throw new Error("Failed to load manual text");
      const json = (await res.json()) as BookHtmlPayload;
      setBookData(json);
      return json;
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Could not load interactive manual");
      return null;
    } finally {
      setLoadingBook(false);
    }
  }, [bookData, slug]);

  // Listen to hash `#ebook-translate` to jump directly into translator mode
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === "#ebook-translate") {
        setMode("reader");
      }
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Load book JSON asynchronously when entering reader mode
  useEffect(() => {
    if (mode !== "reader" || bookData) return;
    let cancelled = false;
    fetch(`/ebooks/html/${slug}.json`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load manual text");
        return res.json() as Promise<BookHtmlPayload>;
      })
      .then((json) => {
        if (!cancelled) setBookData(json);
      })
      .catch((e) => {
        if (!cancelled) setErrorMsg(e instanceof Error ? e.message : "Could not load interactive manual");
      });
    return () => {
      cancelled = true;
    };
  }, [mode, bookData, slug]);

  // Translate active chapter asynchronously when needed
  useEffect(() => {
    if (mode !== "reader" || !activeCh || lang === "en") return;
    const cacheKey = `${lang}::${chapterIdx}`;
    if (chapterCacheRef.current[cacheKey]) return;

    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        setTranslatingKey(cacheKey);
        setErrorMsg(null);
      }
    });

    (async () => {
      try {
        const [[tTitle], tHtml] = await Promise.all([
          translateSegments(lang, [activeCh.title]),
          translateHtmlDom(activeCh.html, lang),
        ]);
        if (cancelled) return;
        const entry = { title: tTitle || activeCh.title, html: tHtml };
        chapterCacheRef.current[cacheKey] = entry;
        setTranslatedCache((prev) => ({ ...prev, [cacheKey]: entry }));
      } catch (e) {
        if (!cancelled) {
          setErrorMsg(e instanceof Error ? e.message : "Translation failed. Please try again.");
        }
      } finally {
        if (!cancelled) setTranslatingKey((cur) => (cur === cacheKey ? null : cur));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [mode, activeCh, chapterIdx, lang]);

  const translateEntireBook = async (): Promise<{
    bookTitle: string;
    bookSubtitle: string;
    chapters: { title: string; html: string }[];
  } | null> => {
    const data = await ensureBookLoaded();
    if (!data) return null;

    if (lang === "en") {
      return {
        bookTitle: data.title,
        bookSubtitle: data.subtitle,
        chapters: data.chapters.map((c) => ({ title: c.title, html: c.html })),
      };
    }

    setErrorMsg(null);
    setExportProgress(`Translating title (${selectedLangObj.label})...`);
    const [tBookTitle, tBookSubtitle] = await translateSegments(lang, [data.title, data.subtitle]);

    const translatedChapters: { title: string; html: string }[] = [];
    for (let i = 0; i < data.chapters.length; i++) {
      const ch = data.chapters[i];
      const cacheKey = `${lang}::${i}`;
      const hit = chapterCacheRef.current[cacheKey];
      if (hit) {
        translatedChapters.push(hit);
      } else {
        setExportProgress(`Translating chapter ${i + 1} of ${data.chapters.length} (${selectedLangObj.label})...`);
        const [[tTitle], tHtml] = await Promise.all([
          translateSegments(lang, [ch.title]),
          translateHtmlDom(ch.html, lang),
        ]);
        const entry = { title: tTitle || ch.title, html: tHtml };
        chapterCacheRef.current[cacheKey] = entry;
        translatedChapters.push(entry);
      }
    }
    setExportProgress(null);
    return {
      bookTitle: tBookTitle || data.title,
      bookSubtitle: tBookSubtitle || data.subtitle,
      chapters: translatedChapters,
    };
  };

  const buildPrintableHtml = (
    payload: { bookTitle: string; bookSubtitle: string; chapters: { title: string; html: string }[] },
    autoPrint: boolean
  ) => {
    const dir = selectedLangObj.rtl ? "rtl" : "ltr";
    const chaptersMarkup = payload.chapters
      .map(
        (c) =>
          `<section class="ch"><h2>${c.title}</h2>${c.html}</section>`
      )
      .join("");

    return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<title>${payload.bookTitle} (${selectedLangObj.label}) - SGE</title>
<style>
  @page { size: A4; margin: 18mm 15mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #0f172a; line-height: 1.55; font-size: 10pt; margin: 0; padding: 0; }
  .wrap { max-width: 780px; margin: 0 auto; padding: 20px; }
  .cover-head { border-left: 6px solid ${accent}; padding: 14px 18px; background: #0B132B; color: #fff; border-radius: 4px; margin-bottom: 22px; }
  .cover-head .kicker { font-size: 8pt; letter-spacing: 0.1em; text-transform: uppercase; color: #94a3b8; }
  .cover-head h1 { margin: 6px 0 4px; font-size: 20pt; line-height: 1.15; }
  .cover-head p { margin: 0; font-size: 10pt; color: #cbd5e1; }
  .ch { margin-bottom: 26px; }
  h2 { font-size: 14pt; color: #0B132B; border-left: 4px solid ${accent}; background: #f8fafc; padding: 6px 10px; border-bottom: 1px solid #cbd5e1; page-break-after: avoid; }
  h3 { font-size: 11.5pt; color: #0B132B; margin: 14px 0 6px; page-break-after: avoid; }
  table { width: 100%; border-collapse: collapse; margin: 10px 0 14px; font-size: 8.8pt; page-break-inside: avoid; }
  th { background: #0B132B; color: #fff; text-align: start; padding: 6px 8px; }
  td { padding: 5px 8px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
  tr:nth-child(even) td { background: #f8fafc; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px 12px; border-radius: 4px; font-size: 8.5pt; white-space: pre-wrap; page-break-inside: avoid; }
  blockquote.callout { margin: 10px 0; padding: 8px 12px; border-left: 4px solid ${accent}; background: #f8fafc; page-break-inside: avoid; }
  .print-foot { margin-top: 28px; border-top: 1px solid #cbd5e1; padding-top: 10px; font-size: 8pt; color: #64748b; text-align: center; }
  @media print { .wrap { padding: 0; max-width: none; } .no-print { display: none; } }
</style>
</head>
<body>
<div class="wrap">
  <div class="cover-head">
    <div class="kicker">Shree Ganesh Enterprises (SGE) &middot; ${docCode || "SGE Manual"} &middot; Language: ${selectedLangObj.label} (${selectedLangObj.native})</div>
    <h1>${payload.bookTitle}</h1>
    <p>${payload.bookSubtitle}</p>
  </div>
  ${chaptersMarkup}
  <div class="print-foot">Shree Ganesh Enterprises (SGE) &middot; sge.org.in/ebooks/${slug} &middot; Translated Edition (${selectedLangObj.label})</div>
</div>
${autoPrint ? "<script>window.onload=function(){setTimeout(function(){window.print();},350);};</script>" : ""}
</body>
</html>`;
  };

  const handleDownloadTranslatedPdf = async () => {
    try {
      const payload = await translateEntireBook();
      if (!payload) return;
      const htmlDoc = buildPrintableHtml(payload, true);
      const win = window.open("", "_blank");
      if (win) {
        win.document.open();
        win.document.write(htmlDoc);
        win.document.close();
      } else {
        // Popup blocked fallback: download standalone HTML file
        handleDownloadFile(htmlDoc, `${slug}-${lang}.html`);
      }
    } catch (e) {
      setExportProgress(null);
      setErrorMsg(e instanceof Error ? e.message : "Could not export translated PDF");
    }
  };

  const handleDownloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadTranslatedHtml = async () => {
    try {
      const payload = await translateEntireBook();
      if (!payload) return;
      handleDownloadFile(buildPrintableHtml(payload, false), `${slug}-${lang}.html`);
    } catch (e) {
      setExportProgress(null);
      setErrorMsg(e instanceof Error ? e.message : "Could not export translated file");
    }
  };

  const activePdfUrl = mode === "sample" ? sample : pdf;

  return (
    <div
      id="ebook-reader"
      style={{
        border: "1px solid var(--line)",
        borderRadius: 10,
        overflow: "hidden",
        backgroundColor: "#0f172a",
      }}
    >
      <style>{`
        .sge-reader-mobile-tip { display: none; }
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
          .sge-reader-frame { height: 500px !important; }
        }
        .sge-web-reader-body {
          background: #ffffff;
          color: #0f172a;
          padding: 2rem 2.2rem;
          min-height: 560px;
          line-height: 1.65;
          font-size: 0.95rem;
        }
        @media (max-width: 640px) {
          .sge-web-reader-body { padding: 1.25rem 1rem; }
        }
        .sge-web-reader-body h3 { margin: 1.4rem 0 0.5rem; font-size: 1.12rem; color: var(--navy); }
        .sge-web-reader-body h4 { margin: 1.1rem 0 0.4rem; font-size: 0.98rem; color: var(--navy); }
        .sge-web-reader-body p { margin: 0 0 0.85rem; }
        .sge-web-reader-body ul, .sge-web-reader-body ol { margin: 0 0 0.95rem; padding-inline-start: 1.35rem; }
        .sge-web-reader-body li { margin-bottom: 0.35rem; }
        .sge-web-reader-body .tablewrap { overflow-x: auto; margin: 1rem 0 1.25rem; border: 1px solid #e2e8f0; border-radius: 6px; }
        .sge-web-reader-body table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
        .sge-web-reader-body th { background: #0B132B; color: #ffffff; text-align: start; padding: 0.55rem 0.75rem; font-weight: 700; }
        .sge-web-reader-body td { padding: 0.5rem 0.75rem; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
        .sge-web-reader-body tr:nth-child(even) td { background: #f8fafc; }
        .sge-web-reader-body pre { background: #0f172a; color: #e2e8f0; padding: 0.9rem 1.05rem; border-radius: 6px; overflow-x: auto; font-size: 0.82rem; margin: 0.9rem 0 1.1rem; }
        .sge-web-reader-body code { font-family: Menlo, Consolas, monospace; font-size: 0.86em; background: #f1f5f9; padding: 0.1rem 0.35rem; border-radius: 4px; }
        .sge-web-reader-body pre code { background: none; padding: 0; }
        .sge-web-reader-body blockquote.callout { margin: 1rem 0; padding: 0.8rem 1rem; border-inline-start: 4px solid var(--navy); background: #f8fafc; border-radius: 4px; }
        .sge-web-reader-body blockquote.callout.warning { border-inline-start-color: #b91c1c; background: #fef2f2; }
        .sge-web-reader-body blockquote.callout.tip { border-inline-start-color: #15803d; background: #f0fdf4; }
        .sge-web-reader-body blockquote.callout.formula { border-inline-start-color: #1d4ed8; background: #eff6ff; }
        .sge-web-reader-body blockquote.callout.hinglish { border-inline-start-color: #7c3aed; background: #f5f3ff; }
      `}</style>

      {/* Top Toolbar */}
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
            <strong style={{ fontSize: "0.9rem", display: "block", lineHeight: 1.2 }}>
              Document Reader &amp; Multi-Language Translator
            </strong>
            <span style={{ fontSize: "0.73rem", color: "#94a3b8" }}>
              {mode === "reader"
                ? `Interactive Edition (${selectedLangObj.label}) — Translate & Save PDF in 30+ Languages`
                : mode === "sample"
                ? "Free Sample Extract (Cover + TOC + Opening)"
                : `Complete PDF Manual (${pages} A4 pages)`}
            </span>
          </div>
        </div>

        {/* Mode Switch + Direct PDF Links */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
          <div
            role="tablist"
            aria-label="Select reader mode"
            style={{
              display: "inline-flex",
              background: "rgba(255,255,255,0.08)",
              padding: 3,
              borderRadius: 6,
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "pdf"}
              onClick={() => setMode("pdf")}
              style={{
                border: 0,
                borderRadius: 4,
                padding: "0.35rem 0.68rem",
                fontSize: "0.74rem",
                fontWeight: 700,
                cursor: "pointer",
                backgroundColor: mode === "pdf" ? "#ffffff" : "transparent",
                color: mode === "pdf" ? "#0B132B" : "#cbd5e1",
              }}
            >
              PDF Viewer
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "reader"}
              onClick={() => setMode("reader")}
              style={{
                border: 0,
                borderRadius: 4,
                padding: "0.35rem 0.68rem",
                fontSize: "0.74rem",
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                backgroundColor: mode === "reader" ? "#ffffff" : "transparent",
                color: mode === "reader" ? "#0B132B" : "#cbd5e1",
              }}
            >
              <Globe size={13} /> Translate &amp; Read
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "sample"}
              onClick={() => setMode("sample")}
              style={{
                border: 0,
                borderRadius: 4,
                padding: "0.35rem 0.68rem",
                fontSize: "0.74rem",
                fontWeight: 700,
                cursor: "pointer",
                backgroundColor: mode === "sample" ? "#ffffff" : "transparent",
                color: mode === "sample" ? "#0B132B" : "#cbd5e1",
              }}
            >
              Sample
            </button>
          </div>

          {mode !== "reader" && (
            <>
              <a
                href={activePdfUrl}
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
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                <ExternalLink size={13} /> Open Tab
              </a>
              <a
                href={activePdfUrl}
                download
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "0.42rem 0.82rem",
                  borderRadius: 6,
                  backgroundColor: accent,
                  color: "#ffffff",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                <Download size={13} /> Download PDF
              </a>
            </>
          )}
        </div>
      </div>

      {/* Mode 1 & 3: PDF Viewer / Sample Viewer */}
      {mode !== "reader" ? (
        <>
          <div className="sge-reader-mobile-tip">
            <span>On mobile, open directly for smoother pinch-to-zoom reading.</span>
            <a
              href={activePdfUrl}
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
            key={activePdfUrl}
            src={`${activePdfUrl}#toolbar=1&navpanes=0&view=FitH`}
            title={`${title} PDF Viewer`}
            className="sge-reader-frame"
            style={{ width: "100%", height: "740px", border: 0, display: "block", backgroundColor: "#1e293b" }}
          />
        </>
      ) : (
        /* Mode 2: Interactive Web Reader + 30+ Language Translator + Print/Download */
        <div>
          {/* Translation & Chapter Controls Bar */}
          <div
            style={{
              background: "#1e293b",
              padding: "0.8rem 1.15rem",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
              display: "flex",
              flexWrap: "wrap",
              gap: "0.65rem",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center" }}>
              {/* Language Selector */}
              <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.78rem", color: "#e2e8f0" }}>
                <Globe size={14} color="#38bdf8" />
                <span>Language:</span>
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  aria-label="Select translation language"
                  style={{
                    background: "#0f172a",
                    color: "#ffffff",
                    border: "1px solid rgba(255,255,255,0.25)",
                    borderRadius: 5,
                    padding: "0.35rem 0.6rem",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                  }}
                >
                  <optgroup label="Indian Languages">
                    {indianLangs.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label} — {l.native}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="World Languages">
                    {worldLangs.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label} — {l.native}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>

              {/* Chapter Jump */}
              {bookData && (
                <select
                  value={chapterIdx}
                  onChange={(e) => setChapterIdx(Number(e.target.value))}
                  aria-label="Jump to chapter"
                  style={{
                    background: "#0f172a",
                    color: "#ffffff",
                    border: "1px solid rgba(255,255,255,0.25)",
                    borderRadius: 5,
                    padding: "0.35rem 0.6rem",
                    fontSize: "0.78rem",
                    maxWidth: 290,
                  }}
                >
                  {bookData.chapters.map((c, idx) => (
                    <option key={c.id} value={idx}>
                      {String(idx + 1).padStart(2, "0")}. {c.title}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Translated Download Actions */}
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
              <button
                type="button"
                disabled={Boolean(exportProgress)}
                onClick={handleDownloadTranslatedPdf}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "0.42rem 0.85rem",
                  borderRadius: 6,
                  border: 0,
                  backgroundColor: accent,
                  color: "#ffffff",
                  fontSize: "0.76rem",
                  fontWeight: 700,
                  cursor: exportProgress ? "wait" : "pointer",
                }}
              >
                {exportProgress ? <Loader2 size={13} className="animate-spin" /> : <Printer size={13} />}
                {lang === "en" ? "Print / Save PDF" : `Download ${selectedLangObj.label} PDF`}
              </button>

              <button
                type="button"
                disabled={Boolean(exportProgress)}
                onClick={handleDownloadTranslatedHtml}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "0.42rem 0.75rem",
                  borderRadius: 6,
                  border: "1px solid rgba(255,255,255,0.25)",
                  backgroundColor: "transparent",
                  color: "#e2e8f0",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  cursor: exportProgress ? "wait" : "pointer",
                }}
              >
                <Download size={13} /> Save Offline HTML
              </button>
            </div>
          </div>

          {/* Export / Translation Status Banner */}
          {(exportProgress || errorMsg) && (
            <div
              style={{
                padding: "0.6rem 1.15rem",
                background: errorMsg ? "#7f1d1d" : "#0c4a6e",
                color: "#ffffff",
                fontSize: "0.78rem",
                fontWeight: 600,
              }}
            >
              {errorMsg || exportProgress}
            </div>
          )}

          {/* Chapter Body */}
          <div className="sge-web-reader-body" dir={selectedLangObj.rtl ? "rtl" : "ltr"}>
            {loadingBook || !bookData ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#475569", padding: "2rem 0" }}>
                <Loader2 size={18} /> Loading manual content...
              </div>
            ) : translating ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#475569", padding: "2rem 0" }}>
                <Loader2 size={18} /> Translating chapter into {selectedLangObj.label} ({selectedLangObj.native})...
              </div>
            ) : renderedChapter ? (
              <>
                <div
                  style={{
                    borderBottom: `2px solid ${accent}`,
                    paddingBottom: "0.65rem",
                    marginBottom: "1.25rem",
                  }}
                >
                  <span style={{ fontSize: "0.72rem", fontWeight: 800, color: accent, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    {selectedLangObj.label} &middot; Chapter {chapterIdx + 1} of {bookData?.chapters.length || 1}
                  </span>
                  <h2 style={{ margin: "0.25rem 0 0", fontSize: "1.45rem", color: "var(--navy)" }}>
                    {renderedChapter.title}
                  </h2>
                </div>

                <div dangerouslySetInnerHTML={{ __html: renderedChapter.html }} />

                {/* Bottom Prev / Next Chapter Bar */}
                {bookData && (
                  <div
                    style={{
                      marginTop: "2rem",
                      paddingTop: "1rem",
                      borderTop: "1px solid #e2e8f0",
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "1rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      type="button"
                      disabled={chapterIdx === 0}
                      onClick={() => setChapterIdx((i) => Math.max(0, i - 1))}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "0.48rem 0.85rem",
                        borderRadius: 6,
                        border: "1px solid #cbd5e1",
                        background: "#ffffff",
                        color: chapterIdx === 0 ? "#94a3b8" : "var(--navy)",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        cursor: chapterIdx === 0 ? "not-allowed" : "pointer",
                      }}
                    >
                      <ChevronLeft size={15} /> Previous Chapter
                    </button>

                    <button
                      type="button"
                      disabled={chapterIdx >= bookData.chapters.length - 1}
                      onClick={() => setChapterIdx((i) => Math.min(bookData.chapters.length - 1, i + 1))}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "0.48rem 0.85rem",
                        borderRadius: 6,
                        border: 0,
                        background: chapterIdx >= bookData.chapters.length - 1 ? "#cbd5e1" : "var(--navy)",
                        color: "#ffffff",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        cursor: chapterIdx >= bookData.chapters.length - 1 ? "not-allowed" : "pointer",
                      }}
                    >
                      Next Chapter <ChevronRight size={15} />
                    </button>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
