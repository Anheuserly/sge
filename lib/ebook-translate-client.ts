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

export async function translateSegments(targetLang: string, segments: string[]): Promise<string[]> {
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
    if (!res.ok) throw new Error("Translation request failed");
    const data = (await res.json()) as { translations?: string[] };
    if (Array.isArray(data.translations)) {
      data.translations.forEach((val, offset) => {
        out[i + offset] = val;
      });
    }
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

export function buildPrintableManualHtml(opts: {
  slug: string;
  docCode?: string;
  accent: string;
  langObj: EbookLanguage;
  bookTitle: string;
  bookSubtitle: string;
  chapters: { title: string; html: string }[];
  autoPrint: boolean;
}) {
  const { slug, docCode, accent, langObj, bookTitle, bookSubtitle, chapters, autoPrint } = opts;
  const dir = langObj.rtl ? "rtl" : "ltr";
  const chaptersMarkup = chapters
    .map((c) => `<section class="ch"><h2>${c.title}</h2>${c.html}</section>`)
    .join("");

  return `<!doctype html>
<html lang="${langObj.code}" dir="${dir}">
<head>
<meta charset="utf-8">
<title>${bookTitle} (${langObj.label}) - SGE</title>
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
  @media print { .wrap { padding: 0; max-width: none; } }
</style>
</head>
<body>
<div class="wrap">
  <div class="cover-head">
    <div class="kicker">Shree Ganesh Enterprises (SGE) &middot; ${docCode || "SGE Manual"} &middot; Language: ${langObj.label} (${langObj.native})</div>
    <h1>${bookTitle}</h1>
    <p>${bookSubtitle}</p>
  </div>
  ${chaptersMarkup}
  <div class="print-foot">Shree Ganesh Enterprises (SGE) &middot; sge.org.in/ebooks/${slug} &middot; Translated Edition (${langObj.label})</div>
</div>
${autoPrint ? "<script>window.onload=function(){setTimeout(function(){window.print();},350);};</script>" : ""}
</body>
</html>`;
}

export function downloadHtmlBlob(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function getLangObj(code: string): EbookLanguage {
  return EBOOK_LANGUAGES.find((l) => l.code === code) || EBOOK_LANGUAGES[0];
}
