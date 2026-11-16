import { EBOOK_LANGUAGES, type EbookLanguage } from "./ebook-languages";

export type ChapterData = {
  id: string;
  title: string;
  html: string;
};

export type BookHtmlPayload = {
  slug: string;
  title: string;
  subtitle: string;
  docCode: string;
  accent: string;
  chapters: ChapterData[];
};

export async function fetchBookHtml(slug: string): Promise<BookHtmlPayload> {
  const res = await fetch(`/ebooks/html/${slug}.json`);
  if (!res.ok) throw new Error("Failed to load manual text");
  return (await res.json()) as BookHtmlPayload;
}

async function translateBrowserDirect(slice: string[], targetLang: string): Promise<string[]> {
  const DELIM = "\n@@@SGE_SEP@@@\n";
  const isHinglish = targetLang === "hinglish";
  const tl = isHinglish ? "hi" : targetLang;
  const dtParams = isHinglish ? "dt=t&dt=rm" : "dt=t";
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
    tl
  )}&${dtParams}`;

  const runDirect = async (text: string): Promise<string> => {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: new URLSearchParams({ q: text }).toString(),
    });
    if (!res.ok) throw new Error(`Direct translate HTTP ${res.status}`);
    const data = (await res.json()) as unknown;
    if (!Array.isArray(data) || !Array.isArray(data[0])) return text;

    if (isHinglish) {
      let roman = "";
      for (const part of data[0]) {
        if (Array.isArray(part) && part[0] === null && typeof part[2] === "string") {
          roman += part[2];
        }
      }
      if (roman.trim()) return roman.trim();
    }

    let out = "";
    for (const part of data[0]) {
      if (Array.isArray(part) && typeof part[0] === "string") {
        out += part[0];
      }
    }
    return out || text;
  };

  if (slice.length > 1) {
    try {
      const joined = slice.map((s) => s.trim()).join(DELIM);
      const translated = await runDirect(joined);
      const parts = translated.split(/\s*@@@SGE_SEP@@@\s*/);
      if (parts.length === slice.length) {
        return parts.map((p, idx) => (p.trim() ? p : slice[idx]));
      }
    } catch {
      // Fall through to per-segment fallback
    }
  }

  return Promise.all(
    slice.map(async (s) => {
      const trimmed = s.trim();
      if (!trimmed || /^[\d\s.,:%+\-/*=<>()[\]|–—•✓×÷]+$/.test(trimmed)) return s;
      try {
        return await runDirect(trimmed);
      } catch {
        return s;
      }
    })
  );
}

export async function translateSegments(targetLang: string, segments: string[]): Promise<string[]> {
  if (targetLang === "en" || segments.length === 0) return segments;
  const out = [...segments];
  const CHUNK = 25;
  for (let i = 0; i < segments.length; i += CHUNK) {
    const slice = segments.slice(i, i + CHUNK);
    let translatedSlice: string[] | null = null;

    try {
      const res = await fetch("/api/ebooks/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetLang, segments: slice }),
      });
      if (res.ok) {
        const data = (await res.json()) as { translations?: string[] };
        if (Array.isArray(data.translations)) {
          translatedSlice = data.translations;
        }
      }
    } catch {
      // Fall through to browser-direct fallback
    }

    if (!translatedSlice) {
      translatedSlice = await translateBrowserDirect(slice, targetLang);
    }

    translatedSlice.forEach((val, offset) => {
      out[i + offset] = val;
    });
  }
  return out;
}

export async function translateHtmlDom(html: string, targetLang: string): Promise<string> {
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
      // Preserve ASCII box-drawing diagrams intact
      if (/[┌┐└┘├┤┬┴┼─│═║╔╗╚╝]{2,}/.test(txt)) return NodeFilter.FILTER_REJECT;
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

export async function translateFullBook(
  data: BookHtmlPayload,
  targetLang: string,
  langObj: EbookLanguage,
  cache: Record<string, { title: string; html: string }>,
  onProgress?: (msg: string) => void
): Promise<{
  bookTitle: string;
  bookSubtitle: string;
  chapters: { title: string; html: string }[];
}> {
  if (targetLang === "en") {
    return {
      bookTitle: data.title,
      bookSubtitle: data.subtitle,
      chapters: data.chapters.map((c) => ({ title: c.title, html: c.html })),
    };
  }

  onProgress?.(`Translating title into ${langObj.label}...`);
  const [tBookTitle, tBookSubtitle] = await translateSegments(targetLang, [data.title, data.subtitle]);

  const chapters: { title: string; html: string }[] = [];
  for (let i = 0; i < data.chapters.length; i++) {
    const ch = data.chapters[i];
    const cacheKey = `${targetLang}::${i}`;
    const hit = cache[cacheKey];
    if (hit) {
      chapters.push(hit);
    } else {
      onProgress?.(`Translating chapter ${i + 1} of ${data.chapters.length} (${langObj.label})...`);
      const [[tTitle], tHtml] = await Promise.all([
        translateSegments(targetLang, [ch.title]),
        translateHtmlDom(ch.html, targetLang),
      ]);
      const entry = { title: tTitle || ch.title, html: tHtml };
      cache[cacheKey] = entry;
      chapters.push(entry);
    }
  }

  return {
    bookTitle: tBookTitle || data.title,
    bookSubtitle: tBookSubtitle || data.subtitle,
    chapters,
  };
}

const PDF_BODY_STYLE = `
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
  color: #0f172a;
  line-height: 1.55;
  font-size: 13px;
  background: #ffffff;
`;

function injectScopedPdfStyles(root: HTMLElement, accent: string, rtl: boolean) {
  const style = document.createElement("style");
  style.textContent = `
    .sge-pdf-chunk { ${PDF_BODY_STYLE} width: 720px; padding: 6px 10px; direction: ${rtl ? "rtl" : "ltr"}; }
    .sge-pdf-chunk h2 { font-size: 19px; color: #0B132B; border-left: 5px solid ${accent}; background: #f8fafc; padding: 8px 12px; border-bottom: 1px solid #cbd5e1; margin: 0 0 12px; }
    .sge-pdf-chunk h3 { font-size: 15px; color: #0B132B; margin: 16px 0 6px; }
    .sge-pdf-chunk h4 { font-size: 13.5px; color: ${accent}; margin: 12px 0 4px; }
    .sge-pdf-chunk p { margin: 0 0 9px; }
    .sge-pdf-chunk ul, .sge-pdf-chunk ol { margin: 0 0 10px; padding-inline-start: 22px; }
    .sge-pdf-chunk li { margin-bottom: 4px; }
    .sge-pdf-chunk table { width: 100%; border-collapse: collapse; margin: 10px 0 14px; font-size: 11.5px; }
    .sge-pdf-chunk th { background: #0B132B; color: #ffffff; text-align: start; padding: 6px 8px; }
    .sge-pdf-chunk td { padding: 5px 8px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
    .sge-pdf-chunk tr:nth-child(even) td { background: #f8fafc; }
    .sge-pdf-chunk pre { background: #0f172a; color: #e2e8f0; padding: 10px 12px; border-radius: 5px; font-size: 11px; white-space: pre-wrap; margin: 10px 0; }
    .sge-pdf-chunk code { font-family: Menlo, Consolas, monospace; font-size: 11.5px; background: #f1f5f9; padding: 1px 4px; border-radius: 3px; }
    .sge-pdf-chunk pre code { background: none; padding: 0; }
    .sge-pdf-chunk blockquote.callout { margin: 10px 0; padding: 9px 12px; border-left: 4px solid ${accent}; background: #f8fafc; border-radius: 4px; }
    .sge-pdf-chunk blockquote.callout.warning { border-left-color: #b91c1c; background: #fef2f2; }
    .sge-pdf-chunk blockquote.callout.tip { border-left-color: #15803d; background: #f0fdf4; }
    .sge-pdf-chunk blockquote.callout.formula { border-left-color: #1d4ed8; background: #eff6ff; }
    .sge-pdf-chunk blockquote.callout.hinglish { border-left-color: #7c3aed; background: #f5f3ff; }
  `;
  root.appendChild(style);
}

export async function downloadTranslatedPdf(opts: {
  slug: string;
  docCode?: string;
  accent: string;
  langObj: EbookLanguage;
  bookTitle: string;
  bookSubtitle: string;
  chapters: { title: string; html: string }[];
  onProgress?: (msg: string) => void;
}) {
  const { slug, docCode, accent, langObj, bookTitle, bookSubtitle, chapters, onProgress } = opts;

  onProgress?.("Initializing PDF engine...");
  const [{ jsPDF }, html2canvasMod] = await Promise.all([import("jspdf"), import("html2canvas")]);
  const html2canvas = html2canvasMod.default;

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  const pageW = 210;
  const pageH = 297;
  const marginX = 14;
  const topY = 16;
  const bottomY = 14;
  const usableW = pageW - marginX * 2; // 182mm
  const usableH = pageH - topY - bottomY; // 267mm

  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:-12000px;top:0;width:740px;background:#ffffff;z-index:-1;";
  injectScopedPdfStyles(host, accent, Boolean(langObj.rtl));
  document.body.appendChild(host);

  let isFirstPage = true;
  let pageNum = 1;

  const stampHeaderFooter = () => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(120, 130, 145);
    doc.text(`Shree Ganesh Enterprises (SGE)  |  ${docCode || "SGE Manual"}  |  ${langObj.label}`, marginX, 10);
    doc.text(`sge.org.in/ebooks/${slug}`, marginX, pageH - 7);
    doc.text(`Page ${pageNum}`, pageW - marginX, pageH - 7, { align: "right" });
  };

  const renderElementToPdfPages = async (el: HTMLElement) => {
    const canvas = await html2canvas(el, {
      scale: 1.65,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
    });
    if (canvas.width === 0 || canvas.height === 0) return;

    const pxPerPage = Math.floor((canvas.width * usableH) / usableW);
    let offsetY = 0;

    while (offsetY < canvas.height) {
      const sliceH = Math.min(pxPerPage, canvas.height - offsetY);
      if (sliceH < 12 && offsetY > 0) break;

      const sliceCanvas = document.createElement("canvas");
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = sliceH;
      const ctx = sliceCanvas.getContext("2d");
      if (!ctx) break;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      ctx.drawImage(canvas, 0, offsetY, canvas.width, sliceH, 0, 0, canvas.width, sliceH);

      if (!isFirstPage) {
        doc.addPage();
        pageNum += 1;
      }
      isFirstPage = false;

      const drawH = (sliceH * usableW) / canvas.width;
      const imgData = sliceCanvas.toDataURL("image/jpeg", 0.9);
      doc.addImage(imgData, "JPEG", marginX, topY, usableW, drawH);
      stampHeaderFooter();

      offsetY += sliceH;
    }
  };

  try {
    // 1. Render Cover + Translated Table of Contents sheet
    onProgress?.(`Building ${langObj.label} cover & contents...`);
    const coverChunk = document.createElement("div");
    coverChunk.className = "sge-pdf-chunk";
    const tocList = chapters
      .map(
        (c, idx) =>
          `<div style="display:flex;gap:10px;padding:6px 0;border-bottom:1px dashed #cbd5e1;font-size:12.5px;">
            <strong style="color:${accent};min-width:24px;">${String(idx + 1).padStart(2, "0")}</strong>
            <span>${c.title}</span>
          </div>`
      )
      .join("");

    coverChunk.innerHTML = `
      <div style="background:#0B132B;color:#ffffff;padding:24px 26px;border-left:8px solid ${accent};border-radius:6px;margin-bottom:20px;">
        <div style="font-size:10px;letter-spacing:1.4px;text-transform:uppercase;color:#94a3b8;margin-bottom:8px;">
          SHREE GANESH ENTERPRISES (SGE) &middot; ${docCode || "SGE MANUAL"} &middot; ${langObj.label.toUpperCase()} (${langObj.native})
        </div>
        <h1 style="margin:0 0 8px;font-size:26px;line-height:1.18;color:#ffffff;">${bookTitle}</h1>
        <p style="margin:0;font-size:13.5px;color:#cbd5e1;line-height:1.45;">${bookSubtitle}</p>
      </div>
      <div style="border:1px solid #cbd5e1;border-radius:6px;padding:16px 20px;background:#f8fafc;">
        <h3 style="margin:0 0 10px;font-size:15px;color:#0B132B;border-bottom:2px solid ${accent};padding-bottom:6px;">
          Contents (${chapters.length} Chapters)
        </h3>
        ${tocList}
      </div>
    `;
    host.appendChild(coverChunk);
    await renderElementToPdfPages(coverChunk);
    host.removeChild(coverChunk);

    // 2. Render each translated chapter cleanly
    for (let i = 0; i < chapters.length; i++) {
      onProgress?.(`Generating PDF page for chapter ${i + 1} of ${chapters.length}...`);
      const chChunk = document.createElement("div");
      chChunk.className = "sge-pdf-chunk";
      chChunk.innerHTML = `<h2>${chapters[i].title}</h2>${chapters[i].html}`;
      host.appendChild(chChunk);
      await renderElementToPdfPages(chChunk);
      host.removeChild(chChunk);
    }

    onProgress?.("Saving PDF file...");
    doc.save(`${slug}-${langObj.code}.pdf`);
  } finally {
    host.remove();
  }
}

export function getLangObj(code: string): EbookLanguage {
  return EBOOK_LANGUAGES.find((l) => l.code === code) || EBOOK_LANGUAGES[0];
}
