#!/usr/bin/env node
/**
 * SGE e-book builder.
 *   node scripts/ebooks/build.mjs            -> build every e-book in docs/ebooks/catalog.yaml
 *   node scripts/ebooks/build.mjs <slug>...  -> build only the given slugs
 *
 * Input : content/ebooks/<slug>.md  (YAML front-matter + Markdown, each "## " = new chapter)
 * Output: docs/ebooks/pdf/<slug>.pdf              full e-book (not served publicly)
 *         public/ebooks/samples/<slug>-sample.pdf  cover + legal + contents + first pages
 *         public/ebooks/covers/<slug>.png          cover image for the website
 *         lib/ebooks-manifest.json                 data for the /ebooks catalog page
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

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const catalog = yaml.load(readFileSync(resolve(ROOT, "docs/ebooks/catalog.yaml"), "utf8"));
const only = process.argv.slice(2);

for (const d of ["docs/ebooks/pdf", "public/ebooks/pdf", "public/ebooks/samples", "public/ebooks/covers"]) {
  mkdirSync(resolve(ROOT, d), { recursive: true });
}

const logoPath = resolve(ROOT, "public/shreeganeshlogo.jpeg");
const logoData = existsSync(logoPath)
  ? `data:image/jpeg;base64,${readFileSync(logoPath).toString("base64")}`
  : "";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const unesc = (s) => String(s).replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function splitFrontMatter(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  return { meta: yaml.load(m[1]) || {}, body: m[2] };
}

function decorate(html) {
  const kinds = {
    note: "note", tip: "tip", "field tip": "tip", warning: "warning", caution: "warning", danger: "warning",
    formula: "formula", example: "example", "worked example": "example", hinglish: "hinglish", "हिंदी में": "hinglish",
    checklist: "tip", "key point": "note", "remember": "note",
  };
  html = html.replace(/<blockquote>\s*<p><strong>([^<:]+):?<\/strong>/g, (all, label) => {
    const k = kinds[label.trim().toLowerCase().replace(/:$/, "")] || "note";
    return `<blockquote class="callout ${k}"><p><strong class="label">${label.replace(/:$/, "")}</strong>`;
  });
  html = html.replace(/<input[^>]*type="checkbox"[^>]*>/g, '<span class="box">&#9744;</span>');
  html = html.replace(/<table>/g, '<div class="tablewrap"><table>').replace(/<\/table>/g, "</table></div>");
  return html;
}

function pattern(n, accent) {
  // unique blueprint motif per title: pipe network lines + dimension ticks
  const lines = [];
  const seed = n * 37;
  for (let i = 0; i < 14; i++) {
    const x = ((seed + i * 53) % 700) + 40;
    const y = ((seed * 3 + i * 91) % 900) + 120;
    const w = 60 + ((seed + i * 17) % 200);
    lines.push(`<path d="M${x} ${y} h${w} v${40 + (i % 5) * 20}" fill="none" stroke="${accent}" stroke-opacity="0.16" stroke-width="2"/>`);
    lines.push(`<circle cx="${x}" cy="${y}" r="5" fill="${accent}" fill-opacity="0.3"/>`);
  }
  return `<svg class="motif" viewBox="0 0 794 1123" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs><pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity="0.06"/></pattern></defs>
    <rect width="794" height="1123" fill="url(#g)"/>${lines.join("")}</svg>`;
}

const CSS = (accent) => `
@page { size: A4; margin: 22mm 18mm 22mm 18mm;
  @bottom-left { content: string(booktitle); font: 8pt Arial, sans-serif; color: #64748b; }
  @bottom-right { content: counter(page); font: 8pt Arial, sans-serif; color: #64748b; }
  @top-right { content: "SGE  |  AMC MEP 24x7"; font: 7.5pt Arial, sans-serif; color: #94a3b8; } }
@page cover { margin: 0; @bottom-left { content: none } @bottom-right { content: none } @top-right { content: none } }
@page legal { @bottom-left { content: none } @top-right { content: none } }
:root { --accent: ${accent}; --navy: #0B132B; --crimson: #C8181D; }
* { box-sizing: border-box; }
html { font-family: Arial, Helvetica, sans-serif; color: #1e293b; font-size: 10.5pt; line-height: 1.55; }
body { margin: 0; }
.booktitle-holder { string-set: booktitle attr(data-title); height: 0; overflow: hidden; }
.cover { page: cover; width: 210mm; height: 297mm; position: relative; background: var(--navy); color: #fff; overflow: hidden; page-break-after: always; }
.cover .motif { position: absolute; inset: 0; width: 100%; height: 100%; }
.cover .bar { position: absolute; left: 0; top: 0; bottom: 0; width: 14mm; background: var(--accent); }
.cover .inner { position: absolute; left: 30mm; right: 20mm; top: 28mm; bottom: 24mm; display: flex; flex-direction: column; }
.cover .brandrow { display: flex; align-items: center; gap: 4mm; }
.cover .logo { width: 16mm; height: 16mm; object-fit: contain; background: #fff; border-radius: 3mm; padding: 1mm; }
.cover .brandrow b { font-size: 11pt; letter-spacing: .12em; text-transform: uppercase; }
.cover .brandrow span { display: block; font-size: 8pt; opacity: .7; letter-spacing: .08em; }
.cover .num { margin-top: 38mm; font-size: 11pt; letter-spacing: .3em; color: var(--accent); filter: brightness(1.6); font-weight: 700; }
.cover h1 { font-size: 40pt; line-height: 1.04; margin: 6mm 0 6mm; font-weight: 800; letter-spacing: -.01em; }
.cover .rule { width: 28mm; height: 2mm; background: var(--accent); filter: brightness(1.4); margin-bottom: 6mm; }
.cover .sub { font-size: 14pt; line-height: 1.35; color: #cbd5e1; max-width: 125mm; }
.cover .spacer { flex: 1; }
.cover .meta { display: flex; gap: 4mm; flex-wrap: wrap; margin-bottom: 8mm; }
.cover .chip { border: 1px solid rgba(255,255,255,.35); border-radius: 20mm; padding: 1.5mm 4mm; font-size: 8.5pt; letter-spacing: .06em; text-transform: uppercase; }
.cover .foot { font-size: 8.5pt; color: #94a3b8; border-top: 1px solid rgba(255,255,255,.2); padding-top: 4mm; line-height: 1.5; }
.legal { page: legal; page-break-after: always; font-size: 9pt; color: #475569; }
.legal h2 { color: var(--navy); font-size: 14pt; margin-top: 0; }
.toc { page-break-after: always; }
.toc h2 { color: var(--navy); font-size: 20pt; border-bottom: 3px solid var(--accent); padding-bottom: 3mm; margin-top: 0; }
.toc ol { list-style: none; padding: 0; margin: 6mm 0 0; counter-reset: c; }
.toc ol li { counter-increment: c; display: flex; gap: 4mm; padding: 3mm 0; border-bottom: 1px dashed #cbd5e1; font-size: 11pt; }
.toc ol li::before { content: counter(c, decimal-leading-zero); color: var(--accent); font-weight: 800; min-width: 9mm; }
.toc .learn { margin-top: 8mm; background: #f8fafc; border-left: 4px solid var(--accent); padding: 4mm 5mm; }
.toc .learn h3 { margin: 0 0 2mm; font-size: 11pt; color: var(--navy); }
.toc .learn ul { margin: 0; padding-left: 5mm; }
main h2 { page-break-before: always; font-size: 21pt; line-height: 1.15; color: var(--navy); border-bottom: 3px solid var(--accent); padding-bottom: 3mm; margin: 0 0 6mm; }
main h2:first-of-type { page-break-before: auto; }
main h3 { font-size: 13.5pt; color: var(--navy); margin: 7mm 0 2mm; page-break-after: avoid; }
main h4 { font-size: 11pt; color: var(--accent); margin: 5mm 0 1mm; page-break-after: avoid; }
p { margin: 0 0 3mm; orphans: 3; widows: 3; }
ul, ol { margin: 0 0 3mm; padding-left: 6mm; } li { margin-bottom: 1mm; }
strong { color: #0f172a; }
code { font-family: Menlo, Consolas, monospace; font-size: 9pt; background: #f1f5f9; padding: .3mm 1.2mm; border-radius: 1mm; }
pre { background: #0f172a; color: #e2e8f0; padding: 4mm; border-radius: 2mm; font-size: 8.5pt; overflow: hidden; white-space: pre-wrap; page-break-inside: avoid; }
pre code { background: none; color: inherit; padding: 0; }
.tablewrap { margin: 3mm 0 5mm; page-break-inside: avoid; }
table { width: 100%; border-collapse: collapse; font-size: 9pt; }
th { background: var(--navy); color: #fff; text-align: left; padding: 2mm 2.5mm; font-weight: 700; }
td { padding: 1.8mm 2.5mm; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
tr:nth-child(even) td { background: #f8fafc; }
.callout { margin: 4mm 0; padding: 3.5mm 4.5mm; border-left: 4px solid var(--accent); background: #f8fafc; border-radius: 0 2mm 2mm 0; page-break-inside: avoid; }
.callout p:last-child { margin-bottom: 0; }
.callout .label { display: block; text-transform: uppercase; letter-spacing: .09em; font-size: 8pt; margin-bottom: 1mm; color: var(--accent); }
.callout.warning { border-color: #b91c1c; background: #fef2f2; } .callout.warning .label { color: #b91c1c; }
.callout.tip { border-color: #15803d; background: #f0fdf4; } .callout.tip .label { color: #15803d; }
.callout.formula { border-color: #1d4ed8; background: #eff6ff; font-family: Menlo, Consolas, monospace; font-size: 9.5pt; } .callout.formula .label { color: #1d4ed8; font-family: Arial; }
.callout.example { border-color: #a16207; background: #fffbeb; } .callout.example .label { color: #a16207; }
.callout.hinglish { border-color: #7c3aed; background: #f5f3ff; } .callout.hinglish .label { color: #7c3aed; }
.box { font-size: 11pt; margin-right: 1.5mm; }
li:has(> .box) { list-style: none; margin-left: -5mm; }
hr { border: 0; border-top: 1px solid #cbd5e1; margin: 5mm 0; }
.back { page: cover; page-break-before: always; width: 210mm; height: 297mm; background: var(--navy); color: #fff; position: relative; overflow: hidden; }
.back .bar { position: absolute; left: 0; top: 0; bottom: 0; width: 14mm; background: var(--accent); }
.back .inner { position: absolute; left: 30mm; right: 24mm; top: 40mm; }
.back h2 { font-size: 24pt; margin: 0 0 6mm; border: 0; page-break-before: auto; color: #fff; }
.back p { color: #cbd5e1; font-size: 11pt; }
.back .cta { margin-top: 10mm; border: 1px solid rgba(255,255,255,.3); padding: 6mm; border-radius: 3mm; }
.back .cta b { color: #fff; font-size: 12pt; }
`;

function coverHtml(book) {
  return `<section class="cover">${pattern(book.number, book.accent)}<div class="bar"></div>
  <div class="inner">
    <div class="brandrow">${logoData ? `<img class="logo" src="${logoData}" alt="SGE">` : ""}<div><b>Shree Ganesh Enterprises</b><span>SGE &nbsp;|&nbsp; AMC MEP 24x7 &nbsp;|&nbsp; sge.org.in</span></div></div>
    <div class="num">E-BOOK ${String(book.number).padStart(2, "0")}</div>
    <h1>${esc(book.title)}</h1><div class="rule"></div>
    <div class="sub">${esc(book.subtitle)}</div>
    <div class="spacer"></div>
    <div class="meta"><span class="chip">${esc(book.level)}</span><span class="chip">${esc(catalog.edition)}</span><span class="chip">Checklists &amp; Worked Examples</span></div>
    <div class="foot">${esc(catalog.publisher)}<br>New Delhi, India &nbsp;|&nbsp; Fire Safety &middot; Electrical &middot; Plumbing &middot; HVAC &middot; IBMS &middot; AMC</div>
  </div></section>`;
}

function buildHtml(book, meta, bodyHtml, chapters, forCoverOnly = false) {
  const learn = (meta.what_you_learn || []).map((x) => `<li>${esc(x)}</li>`).join("");
  const toc = chapters.map((c) => `<li>${esc(c)}</li>`).join("");
  const head = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(book.title)}</title><style>${CSS(book.accent)}</style></head><body>`;
  if (forCoverOnly) return `${head}${coverHtml(book)}</body></html>`;
  return `${head}<div class="booktitle-holder" data-title="${esc(book.title)}"></div>
  ${coverHtml(book)}
  <section class="legal"><h2>About this e-book</h2>
  <p><strong>${esc(book.title)}</strong> — ${esc(book.subtitle)}.</p>
  <p>${esc(meta.summary || "")}</p>
  <p><strong>Who it is for:</strong> ${esc(meta.audience || "Site engineers, facility managers, contractors and students.")}</p>
  <h2 style="margin-top:8mm">Important notice</h2>
  <p>This publication is an educational and field-reference guide prepared by Shree Ganesh Enterprises. It is <strong>not</strong> a substitute for a stamped design, statutory approval, or the text of the National Building Code of India, Bureau of Indian Standards publications, the Indian Electricity Rules, or the rules of your State Fire Service. Standards are referred to by document name; always verify the <strong>current edition</strong> and any local amendments before design, procurement, testing or certification.</p>
  <p>Worked examples are illustrative. Numbers must be re-checked for your project conditions by a competent, licensed professional. Electrical testing and live-work procedures can be fatal if performed without qualified personnel, permits and safety controls.</p>
  <p>Hindi (Hinglish) terms are included to help site teams; the English technical term governs.</p>
  <h2 style="margin-top:8mm">Copyright</h2>
  <p>&copy; 2026 Shree Ganesh Enterprises. All rights reserved. No part of this e-book may be copied, redistributed, resold or shared publicly without written permission. Licensed to the purchaser for personal and internal company use.</p>
  <p>Contact: ${esc(catalog.publisher)} &nbsp;|&nbsp; sge.org.in &nbsp;|&nbsp; support@amcmep.in</p></section>
  <section class="toc"><h2>Contents</h2><ol>${toc}</ol>${learn ? `<div class="learn"><h3>What you will learn</h3><ul>${learn}</ul></div>` : ""}</section>
  <main>${bodyHtml}</main>
  <section class="back"><div class="bar"></div><div class="inner"><h2>Need this implemented on your site?</h2>
  <p>Shree Ganesh Enterprises designs, installs, tests and maintains fire fighting, fire alarm, electrical, plumbing, HVAC and IBMS systems — and supports them through AMC MEP 24x7.</p>
  <div class="cta"><b>sge.org.in</b><br>Phone / WhatsApp: ${esc(book.phone || "9871936847")} &nbsp;|&nbsp; support@amcmep.in<br><br>Use the free calculators at <b>sge.org.in/tools</b> to check weights, hydraulics, cable drop and pump sizing alongside this guide.</div></div></section>
  </body></html>`;
}

function chrome(args) {
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars", ...args], { stdio: "pipe", timeout: 180000 });
}

async function buildOne(book) {
  const src = resolve(ROOT, `content/ebooks/${book.slug}.md`);
  if (!existsSync(src)) { console.warn(`! missing content for ${book.slug}`); return null; }
  const { meta, body } = splitFrontMatter(readFileSync(src, "utf8"));
  const chapters = [];
  const bodyHtml = decorate(marked.parse(body, { gfm: true, breaks: false })).replace(/<h2>([\s\S]*?)<\/h2>/g, (all, t) => {
    const clean = unesc(t.replace(/<[^>]+>/g, ""));
    chapters.push(clean);
    return `<h2 id="${slugify(clean)}">${t}</h2>`;
  });
  const tmp = resolve(tmpdir(), `sge-ebook-${book.slug}`);
  rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
  const fullHtml = resolve(tmp, "book.html");
  const coverOnly = resolve(tmp, "cover.html");
  writeFileSync(fullHtml, buildHtml(book, meta, bodyHtml, chapters));
  writeFileSync(coverOnly, buildHtml(book, meta, "", [], true));

  const pdfOut = resolve(ROOT, `docs/ebooks/pdf/${book.slug}.pdf`);
  const publicPdfOut = resolve(ROOT, `public/ebooks/pdf/${book.slug}.pdf`);
  chrome([`--print-to-pdf=${pdfOut}`, "--no-pdf-header-footer", `file://${fullHtml}`]);
  copyFileSync(pdfOut, publicPdfOut);
  chrome([`--screenshot=${resolve(ROOT, `public/ebooks/covers/${book.slug}.png`)}`, "--window-size=794,1123", "--force-device-scale-factor=1.5", `file://${coverOnly}`]);

  const full = await PDFDocument.load(readFileSync(pdfOut));
  const total = full.getPageCount();
  const sample = await PDFDocument.create();
  const take = Math.min(total, 9);
  const pages = await sample.copyPages(full, Array.from({ length: take }, (_, i) => i));
  pages.forEach((p) => sample.addPage(p));
  writeFileSync(resolve(ROOT, `public/ebooks/samples/${book.slug}-sample.pdf`), await sample.save());
  console.log(`✓ ${book.slug}  ${total} pages  ${chapters.length} chapters`);
  return {
    slug: book.slug, number: book.number, title: book.title, subtitle: book.subtitle, level: book.level,
    accent: book.accent, pages: total, chapters, summary: meta.summary || "", audience: meta.audience || "",
    whatYouLearn: meta.what_you_learn || [],
    cover: `/ebooks/covers/${book.slug}.png`, sample: `/ebooks/samples/${book.slug}-sample.pdf`,
    pdf: `/ebooks/pdf/${book.slug}.pdf`, promptYaml: `docs/ebooks/${book.slug}.yaml`,
  };
}

const manifestPath = resolve(ROOT, "lib/ebooks-manifest.json");
let existing = [];
try { existing = JSON.parse(readFileSync(manifestPath, "utf8")); } catch {}
const results = [];
for (const book of catalog.ebooks) {
  if (only.length && !only.includes(book.slug)) {
    const prev = existing.find((e) => e.slug === book.slug); if (prev) results.push(prev); continue;
  }
  try { const r = await buildOne(book); if (r) results.push(r); } catch (e) { console.error(`✗ ${book.slug}: ${e.message}`); }
}
results.sort((a, b) => a.number - b.number);
writeFileSync(manifestPath, JSON.stringify(results, null, 2) + "\n");
console.log(`manifest: ${results.length} e-books`);
