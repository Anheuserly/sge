import { EBOOK_LANGUAGES, type EbookLanguage } from "./ebook-languages";

export type ChapterData = {
  id: string;
  title: string;
  html: string;
};

export type SeriesTitleItem = {
  number: number;
  slug: string;
  title: string;
};

export type BookHtmlPayload = {
  slug: string;
  number?: number;
  level?: string;
  title: string;
  subtitle: string;
  docCode: string;
  accent: string;
  coverBg?: string;
  coverBg2?: string;
  coverInk?: string;
  coverMuted?: string;
  isLightCover?: boolean;
  figCaption?: string;
  artHtml?: string;
  summary?: string;
  audience?: string;
  whatYouLearn?: string[];
  seriesTitles?: SeriesTitleItem[];
  chapters: ChapterData[];
};

export type TranslatedBookResult = {
  bookTitle: string;
  bookSubtitle: string;
  summary: string;
  audience: string;
  figCaption: string;
  whatYouLearn: string[];
  labels: {
    contents: string;
    whatYouLearn: string;
    intendedAudience: string;
    noticeHeading: string;
    noticeP1: string;
    noticeP2: string;
    copyrightHeading: string;
    copyrightP1: string;
    backHeading: string;
    backLibraryTitle: string;
    backCtaDesc: string;
    editionTag: string;
  };
  chapters: { title: string; html: string }[];
};

const DEFAULT_LABELS = {
  contents: "Contents",
  whatYouLearn: "What You Will Learn",
  intendedAudience: "Intended Audience:",
  noticeHeading: "Engineering Notice & Standards Policy",
  noticeP1:
    "This publication is an educational and field-reference guide prepared by Shree Ganesh Enterprises (SGE). It is not a substitute for a stamped project design, statutory approval, or the governing text of the National Building Code of India (NBC), Bureau of Indian Standards (BIS) codes, Indian Electricity Rules / CEA Regulations, or your State/Municipal Fire Service Bye-Laws.",
  noticeP2:
    "Worked numerical examples across this book are illustrative engineering demonstrations. All design inputs, pipe friction factors, battery deratings, and protective clearances must be re-checked for project conditions by a competent licensed professional. High-voltage testing, pump-room servicing, and gaseous fire suppression operations must follow Lockout-Tagout (LOTO) controls.",
  copyrightHeading: "Copyright & Licensing",
  copyrightP1:
    "© 2026 Shree Ganesh Enterprises (SGE). All rights reserved. Licensed strictly for purchaser and internal engineering team reference.",
  backHeading: "Need This Executed or Audited on Your Site?",
  backLibraryTitle: "Complete 12-Volume SGE Engineering Library",
  backCtaDesc:
    "Shree Ganesh Enterprises (SGE) designs, supplies, installs, tests, commissions, and maintains Fire Fighting, Addressable Fire Alarm, HT/LT Electrical, Plumbing, HVAC, and IBMS systems — backed 24x7 by AMC MEP 24x7.",
  editionTag: "1st Edition, 2026",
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
    // Ensure a trailing space after inline callout labels so adjacent text never glues together
    const nextVal = translated[idx] ?? originals[idx];
    node.nodeValue =
      node.parentElement?.classList.contains("label") && !/\s$/.test(nextVal) ? `${nextVal} ` : nextVal;
  });
  return container.innerHTML;
}

export async function translateFullBook(
  data: BookHtmlPayload,
  targetLang: string,
  langObj: EbookLanguage,
  cache: Record<string, { title: string; html: string }>,
  onProgress?: (msg: string) => void
): Promise<TranslatedBookResult> {
  if (targetLang === "en") {
    return {
      bookTitle: data.title,
      bookSubtitle: data.subtitle,
      summary: data.summary || "",
      audience: data.audience || "",
      figCaption: data.figCaption || "",
      whatYouLearn: data.whatYouLearn || [],
      labels: DEFAULT_LABELS,
      chapters: data.chapters.map((c) => ({ title: c.title, html: c.html })),
    };
  }

  onProgress?.(`Translating cover & front matter into ${langObj.label}...`);
  const learnList = data.whatYouLearn || [];
  const labelKeys = Object.keys(DEFAULT_LABELS) as (keyof typeof DEFAULT_LABELS)[];
  const frontInputs = [
    data.title,
    data.subtitle,
    data.summary || "",
    data.audience || "",
    data.figCaption || "",
    ...labelKeys.map((k) => DEFAULT_LABELS[k]),
    ...learnList,
  ];
  const frontOut = await translateSegments(targetLang, frontInputs);

  const labels = { ...DEFAULT_LABELS };
  labelKeys.forEach((k, idx) => {
    labels[k] = frontOut[5 + idx] || DEFAULT_LABELS[k];
  });
  const whatYouLearn = learnList.map((orig, idx) => frontOut[5 + labelKeys.length + idx] || orig);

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
        translateHtmlDom(ch.html, langObj.code),
      ]);
      const entry = { title: tTitle || ch.title, html: tHtml };
      cache[cacheKey] = entry;
      chapters.push(entry);
    }
  }

  return {
    bookTitle: frontOut[0] || data.title,
    bookSubtitle: frontOut[1] || data.subtitle,
    summary: frontOut[2] || data.summary || "",
    audience: frontOut[3] || data.audience || "",
    figCaption: frontOut[4] || data.figCaption || "",
    whatYouLearn,
    labels,
    chapters,
  };
}

function escHtml(s: string) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function buildCoverDom(data: BookHtmlPayload, t: TranslatedBookResult, langObj: EbookLanguage): HTMLElement {
  const accent = data.accent || "#C8181D";
  const bg = data.coverBg || "#0B132B";
  const bg2 = data.coverBg2 || "#122146";
  const ink = data.coverInk || "#FFFFFF";
  const muted = data.coverMuted || "#CBD5E1";
  const isLight = Boolean(data.isLightCover);
  const hlBg = isLight ? "#FFFFFF" : "rgba(255,255,255,0.06)";
  const hlBorder = isLight ? "#CBD5E1" : "rgba(255,255,255,0.18)";
  const subtleInk = isLight ? "#475569" : "#94A3B8";
  const numStr = String(data.number || 1).padStart(2, "0");

  const el = document.createElement("div");
  el.style.cssText = `width:794px;height:1123px;position:relative;background:linear-gradient(160deg,${bg} 0%,${bg2} 100%);color:${ink};font-family:Arial,Helvetica,sans-serif;overflow:hidden;`;
  el.innerHTML = `
    <div style="position:absolute;left:0;top:0;bottom:0;width:38px;background:${accent};"></div>
    <div style="position:absolute;left:38px;top:0;bottom:0;width:2px;background:${hlBorder};"></div>
    <div style="position:absolute;left:78px;right:62px;top:62px;bottom:58px;display:flex;flex-direction:column;">
      <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:16px;border-bottom:1px solid ${hlBorder};">
        <div style="display:flex;align-items:center;gap:12px;">
          <img src="/shreeganeshlogo.jpeg" alt="SGE" style="width:48px;height:48px;object-fit:contain;background:#fff;border:1px solid ${hlBorder};border-radius:7px;padding:3px;" />
          <div>
            <b style="display:block;font-size:13.5px;letter-spacing:1.4px;text-transform:uppercase;color:${ink};">Shree Ganesh Enterprises</b>
            <span style="display:block;font-size:10px;color:${subtleInk};letter-spacing:0.8px;margin-top:2px;">NEW DELHI &middot; AMC MEP 24x7 &middot; sge.org.in</span>
          </div>
        </div>
        <div style="font-size:10px;font-weight:700;letter-spacing:1.1px;color:${ink};border:1px solid ${hlBorder};background:${hlBg};padding:6px 12px;border-radius:5px;">
          DOC: ${escHtml(data.docCode || `SGE-EB-2026-${numStr}`)}
        </div>
      </div>

      <div style="margin-top:30px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
        <span style="background:${accent};color:#fff;font-size:11px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;padding:5px 12px;border-radius:4px;">E-BOOK ${numStr}</span>
        <span style="font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:${subtleInk};">${escHtml((data.level || "Technical").toUpperCase())} EDITION &middot; ${escHtml(langObj.label.toUpperCase())}</span>
      </div>

      <h1 style="font-size:37px;line-height:1.1;margin:16px 0 12px;font-weight:800;color:${ink};">${escHtml(t.bookTitle)}</h1>
      <div style="width:88px;height:6px;background:${accent};border-radius:3px;margin-bottom:14px;"></div>
      <div style="font-size:15.5px;line-height:1.4;color:${muted};">${escHtml(t.bookSubtitle)}</div>

      ${
        data.artHtml
          ? `<div style="margin-top:26px;border:1px solid ${hlBorder};border-top:3px solid ${accent};border-radius:8px;overflow:hidden;background:${isLight ? "#FFFFFF" : "#060B19"};box-shadow:0 16px 36px rgba(0,0,0,${isLight ? "0.08" : "0.35"});">
               <div style="width:100%;height:345px;overflow:hidden;display:flex;align-items:center;justify-content:center;">${data.artHtml}</div>
               <div style="padding:8px 14px;font-size:9.5px;font-weight:700;letter-spacing:1px;color:${subtleInk};background:${isLight ? "#F8FAFC" : "rgba(255,255,255,0.04)"};border-top:1px solid ${hlBorder};">${escHtml(t.figCaption || data.figCaption || "")}</div>
             </div>`
          : ""
      }

      <div style="flex:1;"></div>

      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:20px;">
        <div style="background:${hlBg};border:1px solid ${hlBorder};border-top:3px solid ${accent};border-radius:6px;padding:10px 12px;">
          <span style="display:block;font-size:9px;letter-spacing:1.2px;text-transform:uppercase;color:${subtleInk};margin-bottom:3px;">SYLLABUS</span>
          <b style="display:block;font-size:12px;color:${ink};">${t.chapters.length} Chapters</b>
        </div>
        <div style="background:${hlBg};border:1px solid ${hlBorder};border-top:3px solid ${accent};border-radius:6px;padding:10px 12px;">
          <span style="display:block;font-size:9px;letter-spacing:1.2px;text-transform:uppercase;color:${subtleInk};margin-bottom:3px;">LANGUAGE</span>
          <b style="display:block;font-size:12px;color:${ink};">${escHtml(langObj.label)}</b>
        </div>
        <div style="background:${hlBg};border:1px solid ${hlBorder};border-top:3px solid ${accent};border-radius:6px;padding:10px 12px;">
          <span style="display:block;font-size:9px;letter-spacing:1.2px;text-transform:uppercase;color:${subtleInk};margin-bottom:3px;">SITE READY</span>
          <b style="display:block;font-size:12px;color:${ink};">Forms &amp; Glossary</b>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:flex-end;font-size:10.5px;color:${subtleInk};border-top:1px solid ${hlBorder};padding-top:12px;line-height:1.45;">
        <div><strong style="color:${ink};">Shree Ganesh Enterprises (SGE) — AMC MEP 24x7</strong><br>Fire Fighting &middot; Fire Alarm &middot; Electrical &middot; Plumbing &middot; HVAC &middot; IBMS &middot; AMC</div>
        <div style="text-align:right;"><strong style="color:${ink};">${escHtml(t.labels.editionTag)}</strong><br>sge.org.in/ebooks/${escHtml(data.slug)}</div>
      </div>
    </div>
  `;
  const img = el.querySelector("div > div img:not([alt='SGE'])") as HTMLImageElement | null;
  if (img) {
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "cover";
  }
  const svg = el.querySelector("svg");
  if (svg) {
    svg.style.width = "100%";
    svg.style.height = "100%";
  }
  return el;
}

function buildBackDom(data: BookHtmlPayload, t: TranslatedBookResult, langObj: EbookLanguage): HTMLElement {
  const accent = data.accent || "#C8181D";
  const bg = data.coverBg || "#0B132B";
  const bg2 = data.coverBg2 || "#122146";
  const ink = data.coverInk || "#FFFFFF";
  const muted = data.coverMuted || "#CBD5E1";
  const isLight = Boolean(data.isLightCover);
  const hlBg = isLight ? "#FFFFFF" : "rgba(255,255,255,0.06)";
  const hlBorder = isLight ? "#CBD5E1" : "rgba(255,255,255,0.18)";
  const subtleInk = isLight ? "#475569" : "#94A3B8";
  const numStr = String(data.number || 1).padStart(2, "0");

  const seriesGrid = (data.seriesTitles || [])
    .map((item) => {
      const n = String(item.number).padStart(2, "0");
      const isCur = item.slug === data.slug;
      return `<div style="display:flex;gap:8px;align-items:baseline;padding:4px 0;border-bottom:1px dashed ${hlBorder};font-size:11px;${
        isCur ? `color:${ink};font-weight:700;` : `color:${muted};`
      }"><b style="color:${accent};min-width:20px;">${n}</b><span>${escHtml(item.title)}</span></div>`;
    })
    .join("");

  const el = document.createElement("div");
  el.style.cssText = `width:794px;height:1123px;position:relative;background:linear-gradient(160deg,${bg} 0%,${bg2} 100%);color:${ink};font-family:Arial,Helvetica,sans-serif;overflow:hidden;direction:${
    langObj.rtl ? "rtl" : "ltr"
  };`;
  el.innerHTML = `
    <div style="position:absolute;right:0;top:0;bottom:0;width:38px;background:${accent};"></div>
    <div style="position:absolute;left:70px;right:82px;top:66px;bottom:58px;display:flex;flex-direction:column;">
      <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:14px;border-bottom:1px solid ${hlBorder};font-size:10.5px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${subtleInk};">
        <span>SGE Technical Manual Series &middot; Volume ${numStr} (${escHtml(langObj.label)})</span>
        <span>${escHtml(data.docCode || "")}</span>
      </div>

      <h2 style="font-size:27px;margin:24px 0 12px;color:${ink};line-height:1.15;">${escHtml(t.bookTitle)}</h2>
      <p style="color:${muted};font-size:13px;line-height:1.55;margin:0 0 20px;">${escHtml(t.summary || t.bookSubtitle)}</p>

      ${
        seriesGrid
          ? `<div style="border:1px solid ${hlBorder};background:${hlBg};border-radius:7px;padding:16px 18px;margin-bottom:22px;">
               <h3 style="margin:0 0 10px;font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:${accent};">${escHtml(t.labels.backLibraryTitle)}</h3>
               <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;">${seriesGrid}</div>
             </div>`
          : ""
      }

      <div style="margin-top:auto;border:1px solid ${hlBorder};border-top:4px solid ${accent};background:${hlBg};padding:18px 20px;border-radius:7px;">
        <b style="color:${ink};font-size:14.5px;display:block;margin-bottom:6px;">${escHtml(t.labels.backHeading)}</b>
        <p style="color:${muted};font-size:12px;line-height:1.5;margin:0 0 8px;">${escHtml(t.labels.backCtaDesc)}</p>
        <p style="color:${ink};font-size:12px;margin:0;"><b>Desk:</b> +91 98719 36847 &nbsp;|&nbsp; +91 85273 78555 &nbsp;|&nbsp; <b>Web:</b> sge.org.in/tools &nbsp;|&nbsp; <b>Email:</b> support@amcmep.in</p>
      </div>

      <div style="margin-top:18px;border-top:1px solid ${hlBorder};padding-top:12px;display:flex;justify-content:space-between;font-size:11px;color:${subtleInk};">
        <span>Shree Ganesh Enterprises (SGE) &middot; New Delhi, India</span>
        <span>sge.org.in/ebooks/${escHtml(data.slug)}</span>
      </div>
    </div>
  `;
  return el;
}

function injectScopedPdfStyles(root: HTMLElement, accent: string, rtl: boolean) {
  const style = document.createElement("style");
  style.textContent = `
    .sge-pdf-page {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      color: #0f172a;
      line-height: 1.52;
      font-size: 13px;
      background: #ffffff;
      width: 688px;
      padding: 0;
      direction: ${rtl ? "rtl" : "ltr"};
    }
    .sge-pdf-page h2 { font-size: 19px; color: #0B132B; border-left: 5px solid ${accent}; background: #f8fafc; padding: 9px 13px; border-bottom: 1px solid #cbd5e1; margin: 0 0 12px; line-height: 1.24; }
    .sge-pdf-page h3 { font-size: 15px; color: #0B132B; margin: 14px 0 6px; font-weight: 700; }
    .sge-pdf-page h4 { font-size: 13.5px; color: ${accent}; margin: 10px 0 4px; font-weight: 700; }
    .sge-pdf-page p { margin: 0 0 9px; }
    .sge-pdf-page ul, .sge-pdf-page ol { margin: 0 0 10px; padding-inline-start: 22px; }
    .sge-pdf-page li { margin-bottom: 4px; }
    .sge-pdf-page li:has(> .box) { list-style: none; margin-inline-start: -18px; }
    .sge-pdf-page .box { font-size: 14px; margin-inline-end: 6px; color: ${accent}; }
    .sge-pdf-page .tablewrap { margin: 8px 0 12px; }
    .sge-pdf-page table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
    .sge-pdf-page th { background: #0B132B; color: #ffffff; text-align: start; padding: 6px 8px; font-weight: 700; }
    .sge-pdf-page td { padding: 5.5px 8px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
    .sge-pdf-page tr:nth-child(even) td { background: #f8fafc; }
    .sge-pdf-page pre { background: #0f172a; color: #e2e8f0; padding: 10px 12px; border-radius: 5px; font-size: 11px; white-space: pre-wrap; margin: 10px 0; }
    .sge-pdf-page code { font-family: Menlo, Consolas, monospace; font-size: 11.5px; background: #f1f5f9; padding: 1px 4px; border-radius: 3px; }
    .sge-pdf-page pre code { background: none; padding: 0; }
    .sge-pdf-page blockquote.callout { margin: 10px 0; padding: 9px 13px; border-left: 4px solid ${accent}; background: #f8fafc; border-radius: 0 5px 5px 0; }
    .sge-pdf-page blockquote.callout .label { display: block; text-transform: uppercase; letter-spacing: 0.9px; font-size: 10px; font-weight: 800; margin-bottom: 4px; color: ${accent}; }
    .sge-pdf-page blockquote.callout.warning { border-left-color: #b91c1c; background: #fef2f2; }
    .sge-pdf-page blockquote.callout.warning .label { color: #b91c1c; }
    .sge-pdf-page blockquote.callout.tip { border-left-color: #15803d; background: #f0fdf4; }
    .sge-pdf-page blockquote.callout.tip .label { color: #15803d; }
    .sge-pdf-page blockquote.callout.formula { border-left-color: #1d4ed8; background: #eff6ff; }
    .sge-pdf-page blockquote.callout.formula .label { color: #1d4ed8; }
    .sge-pdf-page blockquote.callout.hinglish { border-left-color: #7c3aed; background: #f5f3ff; }
    .sge-pdf-page blockquote.callout.hinglish .label { color: #7c3aed; }
  `;
  root.appendChild(style);
}

export async function downloadTranslatedPdf(opts: {
  data: BookHtmlPayload;
  translated: TranslatedBookResult;
  langObj: EbookLanguage;
  onProgress?: (msg: string) => void;
}) {
  const { data, translated, langObj, onProgress } = opts;
  const accent = data.accent || "#C8181D";
  const slug = data.slug;
  const docCode = data.docCode;

  onProgress?.("Initializing PDF engine...");
  const [{ jsPDF }, html2canvasMod] = await Promise.all([import("jspdf"), import("html2canvas")]);
  const html2canvas = html2canvasMod.default;

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  const pageW = 210;
  const pageH = 297;
  const marginX = 14;
  const topY = 17;
  const bottomY = 15;
  const usableW = pageW - marginX * 2; // 182mm
  const usableH = pageH - topY - bottomY; // 265mm
  const maxContentPx = Math.floor((688 * usableH) / usableW); // ~1001px per A4 body page

  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:-14000px;top:0;width:820px;background:#ffffff;z-index:-1;";
  injectScopedPdfStyles(host, accent, Boolean(langObj.rtl));
  document.body.appendChild(host);

  let pageNum = 1;

  const stampHeaderFooter = (isLegal = false) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(120, 130, 145);
    if (!isLegal) {
      doc.text(`${data.title}`, marginX, 10.5);
      doc.text(`SGE  |  AMC MEP 24x7  |  ${langObj.label}`, pageW - marginX, 10.5, { align: "right" });
    }
    doc.text(
      isLegal ? `Shree Ganesh Enterprises (SGE)  •  ${docCode}` : `Shree Ganesh Enterprises (SGE)  •  sge.org.in`,
      marginX,
      pageH - 7.5
    );
    doc.text(`Page ${pageNum}`, pageW - marginX, pageH - 7.5, { align: "right" });
  };

  const renderFullBleedPage = async (el: HTMLElement, addNewPageFirst: boolean) => {
    host.appendChild(el);
    const canvas = await html2canvas(el, { scale: 1.6, useCORS: true, logging: false });
    host.removeChild(el);
    if (addNewPageFirst) {
      doc.addPage();
      pageNum += 1;
    }
    doc.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, pageW, pageH);
  };

  const renderBodyPage = async (el: HTMLElement, isLegal = false) => {
    const canvas = await html2canvas(el, {
      scale: 1.6,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
    });
    if (canvas.width === 0 || canvas.height === 0) return;

    // If single huge element somehow exceeds maxContentPx, slice safely; otherwise fits in 1 page cleanly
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

      doc.addPage();
      pageNum += 1;
      const drawH = (sliceH * usableW) / canvas.width;
      doc.addImage(sliceCanvas.toDataURL("image/jpeg", 0.91), "JPEG", marginX, topY, usableW, drawH);
      stampHeaderFooter(isLegal);
      offsetY += sliceH;
    }
  };

  try {
    // PAGE 1: Full-Bleed Illustrated Front Cover
    onProgress?.(`Rendering ${langObj.label} cover...`);
    await renderFullBleedPage(buildCoverDom(data, translated, langObj), false);

    // PAGE 2: Legal Notice & Standards Policy
    onProgress?.(`Rendering legal notice...`);
    const legalPage = document.createElement("div");
    legalPage.className = "sge-pdf-page";
    legalPage.innerHTML = `
      <div style="background:#f8fafc;border:1px solid #cbd5e1;border-left:5px solid ${accent};border-radius:5px;padding:16px 18px;margin-bottom:20px;">
        <h3 style="margin:0 0 6px;font-size:17px;color:#0B132B;">${escHtml(translated.bookTitle)}</h3>
        <p style="margin:0 0 8px;font-weight:700;color:#1e293b;">${escHtml(translated.bookSubtitle)}</p>
        <p style="margin:0 0 8px;color:#475569;">${escHtml(translated.summary)}</p>
        <p style="margin:0;color:#1e293b;"><strong>${escHtml(translated.labels.intendedAudience)}</strong> ${escHtml(translated.audience)}</p>
      </div>
      <h3 style="border-bottom:1px solid #e2e8f0;padding-bottom:6px;">${escHtml(translated.labels.noticeHeading)}</h3>
      <p style="color:#475569;font-size:12px;">${escHtml(translated.labels.noticeP1)}</p>
      <p style="color:#475569;font-size:12px;">${escHtml(translated.labels.noticeP2)}</p>
      <h3 style="border-bottom:1px solid #e2e8f0;padding-bottom:6px;margin-top:18px;">${escHtml(translated.labels.copyrightHeading)}</h3>
      <p style="color:#475569;font-size:12px;">${escHtml(translated.labels.copyrightP1)}</p>
      <p style="color:#0f172a;font-size:12px;"><strong>Publisher:</strong> Shree Ganesh Enterprises (SGE) — AMC MEP 24x7 &nbsp;|&nbsp; <strong>Web:</strong> sge.org.in &nbsp;|&nbsp; <strong>Support:</strong> support@amcmep.in</p>
    `;
    host.appendChild(legalPage);
    await renderBodyPage(legalPage, true);
    host.removeChild(legalPage);

    // PAGE 3: Contents + What You Will Learn
    onProgress?.(`Rendering table of contents...`);
    const tocPage = document.createElement("div");
    tocPage.className = "sge-pdf-page";
    const tocRows = translated.chapters
      .map(
        (c, idx) =>
          `<div style="display:flex;gap:12px;padding:7px 0;border-bottom:1px dashed #cbd5e1;font-size:12.5px;">
            <strong style="color:${accent};min-width:24px;">${String(idx + 1).padStart(2, "0")}</strong>
            <span>${escHtml(c.title)}</span>
          </div>`
      )
      .join("");
    const learnRows = translated.whatYouLearn.map((x) => `<li>${escHtml(x)}</li>`).join("");
    tocPage.innerHTML = `
      <h2 style="background:none;border-left:0;border-bottom:3px solid ${accent};padding:0 0 8px;margin:0 0 12px;font-size:22px;">${escHtml(translated.labels.contents)}</h2>
      ${tocRows}
      ${
        learnRows
          ? `<div style="margin-top:18px;background:#f8fafc;border:1px solid #e2e8f0;border-left:5px solid ${accent};border-radius:5px;padding:12px 16px;">
               <h3 style="margin:0 0 8px;font-size:14px;">${escHtml(translated.labels.whatYouLearn)}</h3>
               <ul style="margin:0;font-size:12px;line-height:1.45;">${learnRows}</ul>
             </div>`
          : ""
      }
    `;
    host.appendChild(tocPage);
    await renderBodyPage(tocPage, false);
    host.removeChild(tocPage);

    // PAGES 4..N-1: Block-Aware Paginated Chapters (Zero mid-line or mid-table-header slicing)
    const measureBox = document.createElement("div");
    measureBox.className = "sge-pdf-page";
    host.appendChild(measureBox);

    const flushBucket = async (nodes: HTMLElement[]) => {
      if (nodes.length === 0) return;
      const pageEl = document.createElement("div");
      pageEl.className = "sge-pdf-page";
      nodes.forEach((n) => pageEl.appendChild(n));
      host.appendChild(pageEl);
      await renderBodyPage(pageEl, false);
      host.removeChild(pageEl);
    };

    let currentNodes: HTMLElement[] = [];

    for (let i = 0; i < translated.chapters.length; i++) {
      onProgress?.(`Laying out PDF chapter ${i + 1} of ${translated.chapters.length}...`);
      const temp = document.createElement("div");
      temp.innerHTML = `<h2>${translated.chapters[i].title}</h2>${translated.chapters[i].html}`;
      const blocks = Array.from(temp.children) as HTMLElement[];

      for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
        const block = blocks[bIdx];
        const clone = block.cloneNode(true) as HTMLElement;
        measureBox.appendChild(clone);
        const currentH = measureBox.scrollHeight;

        const isHeading = /^H[234]$/.test(block.tagName);
        const overflow = currentH > maxContentPx;
        const headingNearBottom = isHeading && currentH > maxContentPx - 110;

        if (currentNodes.length > 0 && (overflow || headingNearBottom)) {
          measureBox.removeChild(clone);
          await flushBucket(currentNodes);
          measureBox.innerHTML = "";
          currentNodes = [clone];
          measureBox.appendChild(clone);
        } else {
          currentNodes.push(clone);
        }
      }
    }

    if (currentNodes.length > 0) {
      await flushBucket(currentNodes);
    }
    host.removeChild(measureBox);

    // LAST PAGE: Full-Bleed Back Cover
    onProgress?.("Rendering back cover...");
    await renderFullBleedPage(buildBackDom(data, translated, langObj), true);

    onProgress?.("Saving PDF file...");
    doc.save(`${slug}-${langObj.code}.pdf`);
  } finally {
    host.remove();
  }
}

export function getLangObj(code: string): EbookLanguage {
  return EBOOK_LANGUAGES.find((l) => l.code === code) || EBOOK_LANGUAGES[0];
}
