#!/usr/bin/env node
/**
 * SGE e-book builder.
 *   node scripts/ebooks/build.mjs            -> build every e-book in docs/ebooks/catalog.yaml
 *   node scripts/ebooks/build.mjs <slug>...  -> build only the given slugs
 *
 * Input : content/ebooks/<slug>.md  (YAML front-matter + Markdown, each "## " = new chapter)
 * Output: docs/ebooks/pdf/<slug>.pdf              full e-book
 *         public/ebooks/pdf/<slug>.pdf            full e-book for download & inline reader
 *         public/ebooks/samples/<slug>-sample.pdf cover + legal + contents + opening chapters
 *         public/ebooks/covers/<slug>.png         high-DPI cover image for the website
 *         lib/ebooks-manifest.json                catalog & metadata JSON
 * Needs : Google Chrome (headless print-to-pdf), `marked`, `pdf-lib`, `js-yaml`.
 */
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import * as yaml from "js-yaml";
import { marked } from "marked";
import { PDFDocument } from "pdf-lib";
import { BOOK_THEMES, renderTopicSvg } from "./cover-themes.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const catalog = yaml.load(readFileSync(resolve(ROOT, "docs/ebooks/catalog.yaml"), "utf8"));
const only = process.argv.slice(2);

for (const d of ["docs/ebooks/pdf", "public/ebooks/pdf", "public/ebooks/samples", "public/ebooks/covers", "public/ebooks/html"]) {
  mkdirSync(resolve(ROOT, d), { recursive: true });
}

const logoPath = resolve(ROOT, "public/shreeganeshlogo.jpeg");
const logoData = existsSync(logoPath)
  ? `data:image/jpeg;base64,${readFileSync(logoPath).toString("base64")}`
  : "";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const unesc = (s) =>
  String(s)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
const escCss = (s) => String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function splitFrontMatter(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  return { meta: yaml.load(m[1]) || {}, body: m[2] };
}

function decorate(html) {
  const kinds = {
    note: "note",
    tip: "tip",
    "field tip": "tip",
    warning: "warning",
    caution: "warning",
    danger: "warning",
    formula: "formula",
    example: "example",
    "worked example": "example",
    hinglish: "hinglish",
    "हिंदी में": "hinglish",
    checklist: "tip",
    "key point": "note",
    remember: "note",
  };
  html = html.replace(/<blockquote>\s*<p><strong>([^<:]+):?<\/strong>/g, (all, label) => {
    const k = kinds[label.trim().toLowerCase().replace(/:$/, "")] || "note";
    return `<blockquote class="callout ${k}"><p><strong class="label">${label.replace(/:$/, "")}</strong>`;
  });
  html = html.replace(/<input[^>]*type="checkbox"[^>]*>/g, '<span class="box">&#9744;</span>');
  html = html.replace(/<table>/g, '<div class="tablewrap"><table>').replace(/<\/table>/g, "</table></div>");
  return html;
}

const buildCss = (book, theme) => {
  const footBorder = theme.isLight ? "rgba(15,23,42,0.14)" : "rgba(255,255,255,0.16)";
  const topBorder = theme.isLight ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.14)";
  const hlBg = theme.isLight ? "#FFFFFF" : "rgba(255,255,255,0.05)";
  const hlBorder = theme.isLight ? "#CBD5E1" : "rgba(255,255,255,0.16)";
  const subtleInk = theme.isLight ? "#475569" : "#94A3B8";
  return `
@page {
  size: A4;
  margin: 19mm 16mm 19mm 16mm;
  @top-left {
    content: "${escCss(book.title)}";
    font: 7.5pt Arial, sans-serif;
    color: #94a3b8;
  }
  @top-right {
    content: "SGE  |  AMC MEP 24x7";
    font: 7.5pt Arial, sans-serif;
    color: #94a3b8;
  }
  @bottom-left {
    content: "Shree Ganesh Enterprises (SGE)  \\2022  sge.org.in";
    font: 7.5pt Arial, sans-serif;
    color: #64748b;
  }
  @bottom-right {
    content: "Page " counter(page);
    font: 7.5pt Arial, sans-serif;
    font-weight: 700;
    color: #475569;
  }
}
@page cover {
  margin: 0;
  @top-left { content: none; }
  @top-right { content: none; }
  @bottom-left { content: none; }
  @bottom-right { content: none; }
}
@page legal {
  @top-left { content: none; }
  @top-right { content: none; }
  @bottom-left { content: "Shree Ganesh Enterprises (SGE)  \\2022  ${escCss(book.docCode)}"; font: 7.5pt Arial, sans-serif; color: #64748b; }
}
:root { --accent: ${theme.accent}; --navy: #0B132B; --crimson: #C8181D; }
* { box-sizing: border-box; }
html { font-family: Arial, Helvetica, sans-serif; color: #1e293b; font-size: 10pt; line-height: 1.5; }
body { margin: 0; padding: 0; }

/* COVER PAGE (Page 1 - very first DOM element so zero blank page precedes it) */
.cover {
  page: cover;
  width: 210mm;
  height: 297mm;
  position: relative;
  background: linear-gradient(160deg, ${theme.bg} 0%, ${theme.bg2} 100%);
  color: ${theme.ink};
  overflow: hidden;
  page-break-after: always;
}
.cover .bar { position: absolute; left: 0; top: 0; bottom: 0; width: 10mm; background: var(--accent); }
.cover .hairline { position: absolute; left: 10mm; top: 0; bottom: 0; width: 0.45mm; background: ${topBorder}; }
.cover .inner {
  position: absolute;
  left: 21mm;
  right: 17mm;
  top: 17mm;
  bottom: 16mm;
  display: flex;
  flex-direction: column;
}
.cover .topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4mm;
  padding-bottom: 4.5mm;
  border-bottom: 1px solid ${topBorder};
}
.cover .brandrow { display: flex; align-items: center; gap: 3.5mm; }
.cover .logo {
  width: 13mm;
  height: 13mm;
  object-fit: contain;
  background: #fff;
  border: 1px solid ${hlBorder};
  border-radius: 2mm;
  padding: 0.8mm;
}
.cover .brandrow b { display: block; font-size: 10pt; letter-spacing: 0.1em; text-transform: uppercase; color: ${theme.ink}; }
.cover .brandrow span { display: block; font-size: 7.4pt; color: ${subtleInk}; letter-spacing: 0.06em; margin-top: 0.5mm; }
.cover .docbadge {
  font-size: 7.3pt;
  font-weight: 700;
  letter-spacing: 0.09em;
  color: ${theme.ink};
  border: 1px solid ${hlBorder};
  background: ${hlBg};
  padding: 1.6mm 3.2mm;
  border-radius: 1.5mm;
  white-space: nowrap;
}
.cover .tagrow {
  margin-top: 9mm;
  display: flex;
  align-items: center;
  gap: 3mm;
}
.cover .numtag {
  display: inline-block;
  background: var(--accent);
  color: #fff;
  font-size: 8.5pt;
  font-weight: 800;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  padding: 1.5mm 3.5mm;
  border-radius: 1.2mm;
}
.cover .lvltag {
  font-size: 8pt;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${subtleInk};
}
.cover h1 {
  font-size: 28pt;
  line-height: 1.09;
  margin: 4.5mm 0 3.5mm;
  font-weight: 800;
  letter-spacing: -0.015em;
  color: ${theme.ink};
  max-width: 168mm;
}
.cover .rule {
  width: 24mm;
  height: 1.8mm;
  background: var(--accent);
  margin-bottom: 3.8mm;
  border-radius: 1mm;
}
.cover .sub {
  font-size: 11.8pt;
  line-height: 1.38;
  color: ${theme.muted};
  max-width: 156mm;
  font-weight: 400;
}
.cover .artframe {
  margin-top: 7mm;
  border: 1px solid ${hlBorder};
  border-top: 2.5px solid var(--accent);
  border-radius: 2.5mm;
  overflow: hidden;
  background: ${theme.isLight ? "#FFFFFF" : "#060B19"};
  box-shadow: 0 8mm 20mm rgba(0, 0, 0, ${theme.isLight ? "0.1" : "0.38"});
}
.cover .artbox {
  width: 100%;
  height: 92mm;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cover .artbox img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.cover .artbox svg {
  width: 100%;
  height: 100%;
  display: block;
}
.cover .artcap {
  padding: 2mm 3.5mm;
  font-size: 6.8pt;
  font-weight: 700;
  letter-spacing: 0.09em;
  color: ${subtleInk};
  background: ${theme.isLight ? "#F8FAFC" : "rgba(255,255,255,0.04)"};
  border-top: 1px solid ${hlBorder};
}
.cover .spacer { flex: 1; }
.cover .highlights {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 3mm;
  margin-bottom: 5.5mm;
}
.cover .hl {
  background: ${hlBg};
  border: 1px solid ${hlBorder};
  border-top: 2px solid var(--accent);
  border-radius: 1.8mm;
  padding: 2.8mm 3.4mm;
}
.cover .hl span {
  display: block;
  font-size: 6.5pt;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: ${subtleInk};
  margin-bottom: 0.8mm;
}
.cover .hl b {
  display: block;
  font-size: 8.8pt;
  color: ${theme.ink};
  line-height: 1.25;
}
.cover .foot {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  font-size: 7.6pt;
  color: ${subtleInk};
  border-top: 1px solid ${footBorder};
  padding-top: 3mm;
  line-height: 1.42;
}
.cover .foot strong { color: ${theme.ink}; }

/* FRONT MATTER */
.legal { page: legal; page-break-after: always; font-size: 8.8pt; color: #475569; line-height: 1.55; }
.legal .card {
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-left: 4px solid var(--accent);
  border-radius: 2mm;
  padding: 4.5mm 5mm;
  margin-bottom: 6mm;
}
.legal h2 { color: var(--navy); font-size: 13pt; margin: 0 0 2.5mm; }
.legal h3 { color: var(--navy); font-size: 11pt; margin: 5mm 0 2mm; border-bottom: 1px solid #e2e8f0; padding-bottom: 1.5mm; }
.toc { page-break-after: always; }
.toc h2 { color: var(--navy); font-size: 18pt; border-bottom: 2.5px solid var(--accent); padding-bottom: 2.5mm; margin: 0 0 4mm; }
.toc ol { list-style: none; padding: 0; margin: 0; counter-reset: c; }
.toc ol li {
  counter-increment: c;
  display: flex;
  align-items: baseline;
  gap: 3.5mm;
  padding: 2mm 0;
  border-bottom: 1px dashed #cbd5e1;
  font-size: 9.8pt;
}
.toc ol li::before { content: counter(c, decimal-leading-zero); color: var(--accent); font-weight: 800; min-width: 7mm; font-size: 9.5pt; }
.toc .learn {
  margin-top: 5mm;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-left: 4px solid var(--accent);
  border-radius: 1.5mm;
  padding: 3.5mm 4.5mm;
  break-inside: avoid;
  page-break-inside: avoid;
}
.toc .learn h3 { margin: 0 0 2mm; font-size: 10.5pt; color: var(--navy); }
.toc .learn ul { margin: 0; padding-left: 4.5mm; font-size: 9pt; line-height: 1.42; }
.toc .learn li { margin-bottom: 1mm; }

/* MAIN CONTENT — continuous flow with distinct chapter banner headers */
main h2 {
  margin: 10mm 0 4.5mm;
  padding: 3mm 4.5mm;
  background: linear-gradient(90deg, rgba(11,19,43,0.06) 0%, rgba(11,19,43,0.01) 100%);
  border-left: 4.5px solid var(--accent);
  border-bottom: 1px solid #cbd5e1;
  font-size: 16pt;
  line-height: 1.22;
  color: var(--navy);
  font-weight: 800;
  break-after: avoid;
  page-break-after: avoid;
}
main h2:first-of-type { margin-top: 0; }
main h3 { font-size: 12pt; color: var(--navy); margin: 5.5mm 0 1.8mm; page-break-after: avoid; break-after: avoid; font-weight: 700; }
main h4 { font-size: 10.5pt; color: var(--accent); margin: 4mm 0 1.2mm; page-break-after: avoid; break-after: avoid; }
p { margin: 0 0 2.8mm; orphans: 3; widows: 3; }
ul, ol { margin: 0 0 2.8mm; padding-left: 5.5mm; }
li { margin-bottom: 1mm; }
strong { color: #0f172a; }
code { font-family: Menlo, Consolas, monospace; font-size: 8.6pt; background: #f1f5f9; padding: 0.2mm 1.1mm; border-radius: 0.8mm; color: #0f172a; }
pre {
  background: #0f172a;
  color: #e2e8f0;
  padding: 3.5mm 4mm;
  border-radius: 1.5mm;
  font-size: 8.2pt;
  line-height: 1.4;
  overflow: hidden;
  white-space: pre-wrap;
  page-break-inside: avoid;
  break-inside: avoid;
  margin: 3mm 0 4mm;
}
pre code { background: none; color: inherit; padding: 0; font-size: inherit; }
.tablewrap { margin: 2.5mm 0 4.5mm; page-break-inside: avoid; break-inside: avoid; }
table { width: 100%; border-collapse: collapse; font-size: 8.6pt; }
th { background: var(--navy); color: #fff; text-align: left; padding: 1.8mm 2.3mm; font-weight: 700; font-size: 8.4pt; }
td { padding: 1.6mm 2.3mm; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
tr:nth-child(even) td { background: #f8fafc; }
.callout {
  margin: 3.2mm 0;
  padding: 3mm 4mm;
  border-left: 3.5px solid var(--accent);
  background: #f8fafc;
  border-radius: 0 1.5mm 1.5mm 0;
  page-break-inside: avoid;
  break-inside: avoid;
  font-size: 9.4pt;
}
.callout p:last-child { margin-bottom: 0; }
.callout .label { display: block; text-transform: uppercase; letter-spacing: 0.08em; font-size: 7.5pt; margin-bottom: 0.8mm; color: var(--accent); }
.callout.warning { border-color: #b91c1c; background: #fef2f2; } .callout.warning .label { color: #b91c1c; }
.callout.tip { border-color: #15803d; background: #f0fdf4; } .callout.tip .label { color: #15803d; }
.callout.formula { border-color: #1d4ed8; background: #eff6ff; font-family: Menlo, Consolas, monospace; font-size: 9pt; } .callout.formula .label { color: #1d4ed8; font-family: Arial; }
.callout.example { border-color: #a16207; background: #fffbeb; } .callout.example .label { color: #a16207; }
.callout.hinglish { border-color: #7c3aed; background: #f5f3ff; } .callout.hinglish .label { color: #7c3aed; }
.box { font-size: 10.5pt; margin-right: 1.5mm; color: var(--accent); }
li:has(> .box) { list-style: none; margin-left: -4.5mm; }
hr { border: 0; border-top: 1px solid #cbd5e1; margin: 4mm 0; }

/* BACK COVER */
.back {
  page: cover;
  page-break-before: always;
  width: 210mm;
  height: 297mm;
  background: linear-gradient(160deg, ${theme.bg} 0%, ${theme.bg2} 100%);
  color: ${theme.ink};
  position: relative;
  overflow: hidden;
}
.back .bar { position: absolute; right: 0; top: 0; bottom: 0; width: 10mm; background: var(--accent); }
.back .inner { position: absolute; left: 19mm; right: 22mm; top: 18mm; bottom: 16mm; display: flex; flex-direction: column; }
.back .btop { display: flex; justify-content: space-between; align-items: center; padding-bottom: 4mm; border-bottom: 1px solid ${topBorder}; font-size: 7.6pt; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: ${subtleInk}; }
.back h2 { font-size: 20pt; margin: 7mm 0 3mm; border: 0; background: none; padding: 0; color: ${theme.ink}; line-height: 1.15; }
.back .bsum { color: ${theme.muted}; font-size: 9.8pt; line-height: 1.5; max-width: 160mm; margin: 0 0 5mm; }
.back .seriesbox { border: 1px solid ${hlBorder}; background: ${hlBg}; border-radius: 2mm; padding: 4.5mm 5mm; margin-bottom: 6mm; }
.back .seriesbox h3 { margin: 0 0 3mm; font-size: 8.5pt; text-transform: uppercase; letter-spacing: 0.1em; color: var(--accent); }
.back .sgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.8mm 5mm; font-size: 8pt; color: ${theme.muted}; }
.back .sitem { display: flex; gap: 2mm; align-items: baseline; padding: 0.8mm 0; border-bottom: 1px dashed ${topBorder}; }
.back .sitem.cur { color: ${theme.ink}; font-weight: 700; }
.back .sitem b { color: var(--accent); min-width: 5.5mm; font-size: 7.6pt; }
.back .cta {
  margin-top: auto;
  border: 1px solid ${hlBorder};
  border-top: 3px solid var(--accent);
  background: ${hlBg};
  padding: 5mm 5.5mm;
  border-radius: 2mm;
}
.back .cta b { color: ${theme.ink}; font-size: 11pt; }
.back .cta p { color: ${theme.muted}; font-size: 9pt; line-height: 1.48; margin: 2mm 0 0; }
.back .foot { margin-top: 5mm; border-top: 1px solid ${footBorder}; padding-top: 3.5mm; display: flex; justify-content: space-between; align-items: center; font-size: 8pt; color: ${subtleInk}; }
`;
};

function coverVisualHtml(book, theme) {
  if (theme.artFile) {
    const abs = resolve(ROOT, theme.artFile);
    if (existsSync(abs)) {
      const b64 = readFileSync(abs).toString("base64");
      return `<img src="data:image/jpeg;base64,${b64}" alt="${esc(book.title)} cover illustration">`;
    }
  }
  return renderTopicSvg(book.slug, theme);
}

function coverHtml(book, theme, chaptersCount) {
  const numStr = String(book.number).padStart(2, "0");
  return `<section class="cover"><div class="bar"></div><div class="hairline"></div>
  <div class="inner">
    <div class="topbar">
      <div class="brandrow">
        ${logoData ? `<img class="logo" src="${logoData}" alt="SGE">` : ""}
        <div>
          <b>Shree Ganesh Enterprises</b>
          <span>NEW DELHI  &middot;  AMC MEP 24x7  &middot;  sge.org.in</span>
        </div>
      </div>
      <div class="docbadge">DOC: ${esc(book.docCode)}</div>
    </div>

    <div class="tagrow">
      <span class="numtag">E-BOOK ${numStr}</span>
      <span class="lvltag">${esc(book.level)} EDITION</span>
    </div>

    <h1>${esc(book.title)}</h1>
    <div class="rule"></div>
    <div class="sub">${esc(book.subtitle)}</div>

    <div class="artframe">
      <div class="artbox">${coverVisualHtml(book, theme)}</div>
      <div class="artcap">${esc(theme.figCaption)}</div>
    </div>

    <div class="spacer"></div>

    <div class="highlights">
      <div class="hl"><span>SYLLABUS</span><b>${chaptersCount || 10} Structured Chapters</b></div>
      <div class="hl"><span>${book.number >= 13 ? "FRAMEWORKS" : "CALCULATIONS"}</span><b>${book.number >= 13 ? "Stories, Formulas &amp; Tables" : "Worked SI Examples &amp; Tables"}</b></div>
      <div class="hl"><span>${book.number >= 13 ? "ACTION READY" : "SITE READY"}</span><b>${book.number >= 13 ? "Checklists &amp; Hinglish Glossary" : "Forms &amp; Hinglish Glossary"}</b></div>
    </div>

    <div class="foot">
      <div><strong>${esc(book.number >= 13 ? "Anil Saini — Business Coach (SGE)" : catalog.publisher)}</strong><br>${book.number >= 13 ? "Mindset &middot; NLP &middot; Goal Setting &middot; Health &middot; Digital Growth &middot; @anilsainibusinesscoach" : "Fire Fighting &middot; Fire Alarm &middot; Electrical &middot; Plumbing &middot; HVAC &middot; IBMS &middot; AMC"}</div>
      <div style="text-align:right"><strong>${esc(catalog.edition)}</strong><br>sge.org.in/ebooks/${esc(book.slug)}</div>
    </div>
  </div></section>`;
}

function buildHtml(book, theme, meta, bodyHtml, chapters, forCoverOnly = false) {
  const learn = (meta.what_you_learn || []).map((x) => `<li>${esc(x)}</li>`).join("");
  const toc = chapters.map((c) => `<li>${esc(c)}</li>`).join("");
  const head = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(book.title)}</title><style>${buildCss(book, theme)}</style></head><body>`;
  if (forCoverOnly) return `${head}${coverHtml(book, theme, chapters.length)}</body></html>`;
  const seriesItems = catalog.ebooks
    .map((item) => {
      const n = String(item.number).padStart(2, "0");
      const cls = item.slug === book.slug ? "sitem cur" : "sitem";
      return `<div class="${cls}"><b>${n}</b><span>${esc(item.title)}</span></div>`;
    })
    .join("");
  return `${head}${coverHtml(book, theme, chapters.length)}
  <section class="legal">
    <div class="card">
      <h2>${esc(book.title)}</h2>
      <p style="margin-bottom:2mm"><strong>${esc(book.subtitle)}</strong></p>
      <p style="margin-bottom:2mm">${esc(meta.summary || "")}</p>
      <p style="margin:0"><strong>Intended Audience:</strong> ${esc(meta.audience || "Site engineers, facility managers, contractors and students.")}</p>
    </div>

    <h3>Engineering Notice &amp; Standards Policy</h3>
    <p>This publication is an educational and field-reference guide prepared by <strong>Shree Ganesh Enterprises (SGE)</strong>. It is <strong>not</strong> a substitute for a stamped project design, statutory approval, or the governing text of the National Building Code of India (NBC), Bureau of Indian Standards (BIS) codes, Indian Electricity Rules / CEA Regulations, or your State/Municipal Fire Service Bye-Laws. Standards are cited at document level; always verify the <strong>current applicable edition</strong>, manufacturer datasheets, and local amendments before design, procurement, testing, or certification.</p>
    <p>Worked numerical examples across this book are illustrative engineering demonstrations. All design inputs, pipe friction factors, battery deratings, and protective clearances must be re-checked for project conditions by a competent licensed professional. High-voltage electrical testing, pump-room servicing, and gaseous fire suppression operations can be fatal if undertaken without qualified personnel, written Permits-to-Work, and Lockout-Tagout (LOTO) controls.</p>
    <p>Roman-script Hindi/Hinglish site terms are included cleanly to assist execution teams; formal English engineering terminology governs contractual and code interpretations.</p>

    <h3>Copyright &amp; Licensing</h3>
    <p>&copy; 2026 Shree Ganesh Enterprises (SGE). All rights reserved. No part of this manual may be reproduced, redistributed, or resold publicly without written authorization. Licensed strictly for purchaser and internal engineering team reference.</p>
    <p><strong>Publisher:</strong> ${esc(catalog.publisher)} &nbsp;|&nbsp; <strong>Web:</strong> sge.org.in &nbsp;|&nbsp; <strong>Support:</strong> support@amcmep.in</p>
  </section>

  <section class="toc">
    <h2>Contents</h2>
    <ol>${toc}</ol>
    ${learn ? `<div class="learn"><h3>What You Will Learn</h3><ul>${learn}</ul></div>` : ""}
  </section>

  <main>${bodyHtml}</main>

  <section class="back">
    <div class="bar"></div>
    <div class="inner">
      <div class="btop">
        <span>SGE Technical Manual Series &middot; Volume ${String(book.number).padStart(2, "0")} of ${catalog.ebooks.length}</span>
        <span>${esc(book.docCode)}</span>
      </div>
      <h2>${esc(book.title)}</h2>
      <p class="bsum">${esc(meta.summary || book.subtitle)}</p>

      <div class="seriesbox">
        <h3>Complete 12-Volume SGE Engineering Library</h3>
        <div class="sgrid">${seriesItems}</div>
      </div>

      <div class="cta">
        <b>Need This Executed or Audited on Your Site?</b>
        <p>Shree Ganesh Enterprises (SGE) designs, supplies, installs, tests, commissions, and maintains Fire Fighting, Addressable Fire Alarm, HT/LT Electrical, Plumbing, HVAC, and IBMS systems &mdash; backed 24&times;7 by AMC MEP 24x7.</p>
        <p><b>Desk:</b> +91 98719 36847 &nbsp;|&nbsp; +91 85273 78555 &nbsp;|&nbsp; <b>Web:</b> sge.org.in/tools &nbsp;|&nbsp; <b>Email:</b> support@amcmep.in</p>
      </div>
      <div class="foot">
        <span>Shree Ganesh Enterprises (SGE) &middot; New Delhi, India</span>
        <span>sge.org.in/ebooks/${esc(book.slug)}</span>
      </div>
    </div>
  </section>
  </body></html>`;
}

function chrome(args) {
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars", ...args], {
    stdio: "pipe",
    timeout: 180000,
  });
}

async function buildOne(rawBook) {
  const theme = BOOK_THEMES[rawBook.slug] || {
    bg: "#0B132B",
    bg2: "#101D3B",
    ink: "#FFFFFF",
    muted: "#CBD5E1",
    accent: rawBook.accent,
    isLight: false,
    figCaption: "FIG — SGE TECHNICAL MANUAL",
  };
  const book = {
    ...rawBook,
    accent: theme.accent,
    docCode: `SGE-EB-2026-${String(rawBook.number).padStart(2, "0")}`,
  };
  const src = resolve(ROOT, `content/ebooks/${book.slug}.md`);
  if (!existsSync(src)) {
    console.warn(`! missing content for ${book.slug}`);
    return null;
  }
  const { meta, body } = splitFrontMatter(readFileSync(src, "utf8"));
  const chapters = [];
  const bodyHtml = decorate(marked.parse(body, { gfm: true, breaks: false })).replace(/<h2>([\s\S]*?)<\/h2>/g, (all, t) => {
    const clean = unesc(t.replace(/<[^>]+>/g, ""));
    chapters.push(clean);
    return `<h2 id="${slugify(clean)}">${t}</h2>`;
  });

  // Split bodyHtml into structured chapter blocks for the web/translated reader
  const parts = bodyHtml.split(/(?=<h2 id=")/);
  const structuredChapters = parts
    .filter((p) => p.trim())
    .map((p, idx) => {
      const m = p.match(/^<h2 id="([^"]*)">([\s\S]*?)<\/h2>([\s\S]*)$/);
      return m
        ? { id: m[1], title: unesc(m[2].replace(/<[^>]+>/g, "")), html: m[3].trim() }
        : { id: `intro-${idx}`, title: "Overview", html: p.trim() };
    });
  writeFileSync(
    resolve(ROOT, `public/ebooks/html/${book.slug}.json`),
    JSON.stringify({
      slug: book.slug,
      number: book.number,
      level: book.level,
      title: book.title,
      subtitle: book.subtitle,
      docCode: book.docCode,
      accent: book.accent,
      coverBg: theme.bg,
      coverBg2: theme.bg2,
      coverInk: theme.ink,
      coverMuted: theme.muted,
      isLightCover: Boolean(theme.isLight),
      figCaption: theme.figCaption,
      artHtml: coverVisualHtml(book, theme),
      summary: meta.summary || "",
      audience: meta.audience || "",
      whatYouLearn: meta.what_you_learn || [],
      seriesTitles: catalog.ebooks.map((item) => ({
        number: item.number,
        slug: item.slug,
        title: item.title,
      })),
      chapters: structuredChapters,
    })
  );
  if (process.env.HTML_ONLY === "1") {
    console.log(`✓ html ${book.slug}  ${structuredChapters.length} chapters`);
    return null;
  }

  const tmp = resolve(tmpdir(), `sge-ebook-${book.slug}`);
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const fullHtml = resolve(tmp, "book.html");
  const coverOnly = resolve(tmp, "cover.html");
  writeFileSync(fullHtml, buildHtml(book, theme, meta, bodyHtml, chapters, false));
  writeFileSync(coverOnly, buildHtml(book, theme, meta, "", chapters, true));

  const pdfOut = resolve(ROOT, `docs/ebooks/pdf/${book.slug}.pdf`);
  const publicPdfOut = resolve(ROOT, `public/ebooks/pdf/${book.slug}.pdf`);
  chrome([`--print-to-pdf=${pdfOut}`, "--no-pdf-header-footer", `file://${fullHtml}`]);
  copyFileSync(pdfOut, publicPdfOut);
  chrome([
    `--screenshot=${resolve(ROOT, `public/ebooks/covers/${book.slug}.png`)}`,
    "--window-size=794,1123",
    "--force-device-scale-factor=2",
    `file://${coverOnly}`,
  ]);

  const full = await PDFDocument.load(readFileSync(pdfOut));
  const total = full.getPageCount();
  const sample = await PDFDocument.create();
  const take = Math.min(total, 6);
  const pages = await sample.copyPages(full, Array.from({ length: take }, (_, i) => i));
  pages.forEach((p) => sample.addPage(p));
  writeFileSync(resolve(ROOT, `public/ebooks/samples/${book.slug}-sample.pdf`), await sample.save());

  console.log(`✓ ${book.slug}  ${total} pages  ${chapters.length} chapters`);
  return {
    slug: book.slug,
    number: book.number,
    docCode: book.docCode,
    title: book.title,
    subtitle: book.subtitle,
    level: book.level,
    accent: book.accent,
    coverBg: theme.bg,
    coverInk: theme.ink,
    isLightCover: theme.isLight,
    pages: total,
    chapters,
    summary: meta.summary || "",
    audience: meta.audience || "",
    whatYouLearn: meta.what_you_learn || [],
    sourceVideos: book.source_videos || [],
    cover: `/ebooks/covers/${book.slug}.png`,
    sample: `/ebooks/samples/${book.slug}-sample.pdf`,
    pdf: `/ebooks/pdf/${book.slug}.pdf`,
    promptYaml: `docs/ebooks/${book.slug}.yaml`,
  };
}

const manifestPath = resolve(ROOT, "lib/ebooks-manifest.json");
let existing = [];
try {
  existing = JSON.parse(readFileSync(manifestPath, "utf8"));
} catch {}
const results = [];
for (const book of catalog.ebooks) {
  if (only.length && !only.includes(book.slug)) {
    const prev = existing.find((e) => e.slug === book.slug);
    if (prev) results.push(prev);
    continue;
  }
  try {
    const r = await buildOne(book);
    if (r) results.push(r);
  } catch (e) {
    console.error(`✗ ${book.slug}: ${e.message}`);
  }
}
if (process.env.HTML_ONLY !== "1") {
  results.sort((a, b) => a.number - b.number);
  writeFileSync(manifestPath, JSON.stringify(results, null, 2) + "\n");
  console.log(`manifest: ${results.length} e-books`);
}
