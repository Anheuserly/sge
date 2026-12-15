"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { PDFDocument } from "pdf-lib";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Download,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  Files,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { company } from "@/lib/content";

type FileKind = "image" | "excel" | "pdf" | "text";

interface QueuedFile {
  id: string;
  file: File;
  kind: FileKind;
  sizeLabel: string;
}

type PageSizeOption = "a4" | "letter" | "legal";
type OrientationOption = "auto" | "portrait" | "landscape";

function detectKind(file: File): FileKind {
  const name = file.name.toLowerCase();
  if (/\.(png|jpe?g|webp|bmp|gif|svg)$/.test(name) || file.type.startsWith("image/")) {
    return "image";
  }
  if (/\.(xlsx|xls|csv|ods)$/.test(name)) {
    return "excel";
  }
  if (/\.pdf$/.test(name) || file.type === "application/pdf") {
    return "pdf";
  }
  return "text";
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function loadImageDataUrl(file: File): Promise<{ dataUrl: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.onload = () => {
      const src = String(reader.result || "");
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || 1200;
        canvas.height = img.naturalHeight || 900;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas 2D context unavailable"));
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        resolve({
          dataUrl: canvas.toDataURL("image/jpeg", 0.92),
          width: canvas.width,
          height: canvas.height,
        });
      };
      img.onerror = () => reject(new Error(`Invalid image file: ${file.name}`));
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export default function PdfConverterStudio() {
  const [mode, setMode] = useState<"files" | "quick-text">("files");
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>("a4");
  const [orientation, setOrientation] = useState<OrientationOption>("auto");
  const [includeSgeHeader, setIncludeSgeHeader] = useState<boolean>(true);
  const [outputName, setOutputName] = useState<string>("SGE-Converted-Document.pdf");
  const [quickTitle, setQuickTitle] = useState<string>("Engineering Note / Site Report");
  const [quickBody, setQuickBody] = useState<string>("");
  const [converting, setConverting] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const addFiles = (fileList: FileList | File[]) => {
    const arr = Array.from(fileList);
    if (arr.length === 0) return;
    setErrorMsg(null);
    setStatusMsg(null);
    const items: QueuedFile[] = arr.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      file,
      kind: detectKind(file),
      sizeLabel: formatBytes(file.size),
    }));
    setQueue((prev) => [...prev, ...items]);
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    setQueue((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [removed] = copy.splice(index, 1);
      copy.splice(target, 0, removed);
      return copy;
    });
  };

  const removeItem = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const stampHeader = (doc: jsPDF, subtitle: string) => {
    if (!includeSgeHeader) return 14;
    const pageW = doc.internal.pageSize.getWidth();
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageW, 18, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(company.name, 12, 8);
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "normal");
    doc.text(`${company.websites[1]}  •  ${company.email}  •  ${company.phones[0]}`, 12, 13.5);
    doc.setTextColor(203, 213, 225);
    doc.text(subtitle.slice(0, 48), pageW - 12, 11, { align: "right" });
    doc.setTextColor(15, 23, 42);
    return 24;
  };

  const handleConvertQuickText = async () => {
    if (!quickBody.trim()) {
      setErrorMsg("Please enter some text or notes to convert to PDF.");
      return;
    }
    setConverting(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const orient = orientation === "landscape" ? "l" : "p";
      const doc = new jsPDF({ orientation: orient, unit: "mm", format: pageSize });
      const startY = stampHeader(doc, quickTitle || "Document");
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text(quickTitle || "Document", 14, startY + 2);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10.5);
      const lines = doc.splitTextToSize(quickBody, pageW - 28);
      let y = startY + 11;
      for (const line of lines) {
        if (y > pageH - 16) {
          doc.addPage();
          y = stampHeader(doc, quickTitle || "Document") + 4;
        }
        doc.text(line, 14, y);
        y += 5.4;
      }

      const finalName = outputName.toLowerCase().endsWith(".pdf")
        ? outputName
        : `${outputName}.pdf`;
      doc.save(finalName);
      setStatusMsg(`Converted text note into ${finalName}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Conversion failed");
    } finally {
      setConverting(false);
    }
  };

  const handleConvertFiles = async () => {
    if (queue.length === 0) {
      setErrorMsg("Please add at least one file (Excel, JPG, PNG, CSV, TXT, or PDF).");
      return;
    }
    setConverting(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const mergedPdf = await PDFDocument.create();

      for (const item of queue) {
        if (item.kind === "pdf") {
          const bytes = await item.file.arrayBuffer();
          const srcDoc = await PDFDocument.load(bytes);
          const copied = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
          copied.forEach((p) => mergedPdf.addPage(p));
          continue;
        }

        if (item.kind === "image") {
          const img = await loadImageDataUrl(item.file);
          const orient =
            orientation === "auto"
              ? img.width > img.height
                ? "l"
                : "p"
              : orientation === "landscape"
                ? "l"
                : "p";
          const doc = new jsPDF({ orientation: orient, unit: "mm", format: pageSize });
          const startY = stampHeader(doc, item.file.name);
          const pageW = doc.internal.pageSize.getWidth();
          const pageH = doc.internal.pageSize.getHeight();
          const maxW = pageW - 20;
          const maxH = pageH - startY - 12;
          const ratio = Math.min(maxW / img.width, maxH / img.height);
          const drawW = img.width * ratio;
          const drawH = img.height * ratio;
          const x = (pageW - drawW) / 2;
          const y = startY + (maxH - drawH) / 2;
          doc.addImage(img.dataUrl, "JPEG", x, y, drawW, drawH);

          const bytes = doc.output("arraybuffer");
          const src = await PDFDocument.load(bytes);
          const copied = await mergedPdf.copyPages(src, src.getPageIndices());
          copied.forEach((p) => mergedPdf.addPage(p));
          continue;
        }

        if (item.kind === "excel") {
          const buf = await item.file.arrayBuffer();
          const wb = XLSX.read(buf, { type: "array" });
          const orient = orientation === "portrait" ? "p" : "l";
          const doc = new jsPDF({ orientation: orient, unit: "mm", format: pageSize });
          let firstSheet = true;

          for (const sheetName of wb.SheetNames) {
            const ws = wb.Sheets[sheetName];
            const rows = XLSX.utils.sheet_to_json<string[]>(ws, {
              header: 1,
              defval: "",
            });
            if (rows.length === 0) continue;
            if (!firstSheet) doc.addPage();
            firstSheet = false;

            const startY = stampHeader(doc, `${item.file.name} — ${sheetName}`);
            const headRow = rows[0].map((c) => String(c ?? ""));
            const bodyRows = rows.slice(1).map((r) => r.map((c) => String(c ?? "")));

            autoTable(doc, {
              startY,
              head: [headRow],
              body: bodyRows.length > 0 ? bodyRows : [["(No data rows)"]],
              styles: { fontSize: 8, cellPadding: 2.2, overflow: "linebreak" },
              headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: "bold" },
              alternateRowStyles: { fillColor: [248, 250, 252] },
              margin: { left: 10, right: 10, bottom: 12 },
            });
          }

          if (firstSheet) {
            stampHeader(doc, item.file.name);
            doc.setFontSize(11);
            doc.text("Empty workbook / no rows found.", 14, 34);
          }

          const bytes = doc.output("arraybuffer");
          const src = await PDFDocument.load(bytes);
          const copied = await mergedPdf.copyPages(src, src.getPageIndices());
          copied.forEach((p) => mergedPdf.addPage(p));
          continue;
        }

        // Plain Text / Markdown / JSON / Code
        const textContent = await item.file.text();
        const orient = orientation === "landscape" ? "l" : "p";
        const doc = new jsPDF({ orientation: orient, unit: "mm", format: pageSize });
        let y = stampHeader(doc, item.file.name) + 2;
        const pageW = doc.internal.pageSize.getWidth();
        const pageH = doc.internal.pageSize.getHeight();
        doc.setFont("courier", "normal");
        doc.setFontSize(9.5);
        const lines = doc.splitTextToSize(textContent || "(Empty file)", pageW - 24);
        for (const line of lines) {
          if (y > pageH - 14) {
            doc.addPage();
            y = stampHeader(doc, item.file.name) + 2;
          }
          doc.text(line, 12, y);
          y += 4.6;
        }
        const bytes = doc.output("arraybuffer");
        const src = await PDFDocument.load(bytes);
        const copied = await mergedPdf.copyPages(src, src.getPageIndices());
        copied.forEach((p) => mergedPdf.addPage(p));
      }

      const finalBytes = await mergedPdf.save();
      const blob = new Blob([new Uint8Array(finalBytes)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const finalName = outputName.toLowerCase().endsWith(".pdf")
        ? outputName
        : `${outputName}.pdf`;
      const a = document.createElement("a");
      a.href = url;
      a.download = finalName;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg(
        `Successfully converted ${queue.length} file(s) into ${finalName} (${mergedPdf.getPageCount()} pages).`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to convert files to PDF.");
    } finally {
      setConverting(false);
    }
  };

  const kindIcon = (kind: FileKind) => {
    if (kind === "image") return <FileImage size={18} color="#2563eb" />;
    if (kind === "excel") return <FileSpreadsheet size={18} color="#16a34a" />;
    if (kind === "pdf") return <Files size={18} color="#dc2626" />;
    return <FileCode2 size={18} color="#7c3aed" />;
  };

  return (
    <div style={{ maxWidth: 1120, margin: "0 auto", padding: "40px 20px 80px" }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <Link
          href="/tools"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            color: "#64748b",
            fontSize: "0.88rem",
            fontWeight: 600,
            textDecoration: "none",
            marginBottom: 10,
          }}
        >
          <ArrowLeft size={15} /> Back to Engineering Tools
        </Link>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: "clamp(1.7rem, 3vw, 2.3rem)", fontWeight: 800, color: "#0f172a" }}>
              Universal Convert-to-PDF Studio
            </h1>
            <p style={{ margin: "6px 0 0", color: "#64748b", fontSize: "0.96rem" }}>
              Convert <strong>Excel (.xlsx / .xls / .csv)</strong>, <strong>Images (JPG / PNG / WebP)</strong>,{" "}
              <strong>Text / Markdown / JSON</strong>, and <strong>merge PDFs</strong> — 100% private in your browser.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              onClick={() => setMode("files")}
              style={{
                padding: "9px 16px",
                borderRadius: 9,
                border: mode === "files" ? "2px solid #0f172a" : "1px solid #cbd5e1",
                backgroundColor: mode === "files" ? "#0f172a" : "#ffffff",
                color: mode === "files" ? "#ffffff" : "#334155",
                fontWeight: 700,
                fontSize: "0.85rem",
                cursor: "pointer",
              }}
            >
              Files &rarr; PDF
            </button>
            <button
              type="button"
              onClick={() => setMode("quick-text")}
              style={{
                padding: "9px 16px",
                borderRadius: 9,
                border: mode === "quick-text" ? "2px solid #0f172a" : "1px solid #cbd5e1",
                backgroundColor: mode === "quick-text" ? "#0f172a" : "#ffffff",
                color: mode === "quick-text" ? "#ffffff" : "#334155",
                fontWeight: 700,
                fontSize: "0.85rem",
                cursor: "pointer",
              }}
            >
              Quick Text &rarr; PDF
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.5fr) minmax(290px, 0.9fr)",
          gap: 24,
          alignItems: "start",
        }}
      >
        {/* Left: Dropzone / Queue OR Quick Text */}
        <div
          style={{
            backgroundColor: "#ffffff",
            borderRadius: 16,
            border: "1px solid #e2e8f0",
            padding: 24,
            boxShadow: "0 4px 18px rgba(15, 23, 42, 0.04)",
          }}
        >
          {mode === "files" ? (
            <>
              <input
                ref={inputRef}
                type="file"
                multiple
                accept=".xlsx,.xls,.csv,.jpg,.jpeg,.png,.webp,.bmp,.svg,.txt,.md,.json,.html,.xml,.log,.pdf"
                style={{ display: "none" }}
                onChange={(e) => {
                  if (e.target.files) addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
                }}
                onClick={() => inputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
                }}
                style={{
                  border: dragOver ? "2px dashed #c8181d" : "2px dashed #cbd5e1",
                  backgroundColor: dragOver ? "rgba(200, 24, 29, 0.05)" : "#f8fafc",
                  borderRadius: 14,
                  padding: "36px 20px",
                  textAlign: "center",
                  cursor: "pointer",
                  marginBottom: 20,
                }}
              >
                <Upload size={32} color="#c8181d" style={{ margin: "0 auto 10px" }} />
                <div style={{ fontSize: "1.02rem", fontWeight: 800, color: "#0f172a" }}>
                  Drop Excel, JPG, PNG, CSV, TXT, or PDF files here
                </div>
                <div style={{ fontSize: "0.84rem", color: "#64748b", marginTop: 4 }}>
                  Or click to browse multiple files — we convert &amp; combine them into one PDF
                </div>
              </div>

              {queue.length > 0 ? (
                <div style={{ display: "grid", gap: 10 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "0.78rem",
                      fontWeight: 800,
                      color: "#475569",
                      textTransform: "uppercase",
                    }}
                  >
                    <span>Conversion Queue ({queue.length} file{queue.length > 1 ? "s" : ""})</span>
                    <button
                      type="button"
                      onClick={() => setQueue([])}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "#dc2626",
                        fontWeight: 700,
                        fontSize: "0.78rem",
                        cursor: "pointer",
                      }}
                    >
                      Clear All
                    </button>
                  </div>

                  {queue.map((item, idx) => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        padding: "10px 14px",
                        borderRadius: 10,
                        backgroundColor: "#f8fafc",
                        border: "1px solid #e2e8f0",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                        {kindIcon(item.kind)}
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: "0.86rem",
                              color: "#0f172a",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {item.file.name}
                          </div>
                          <div style={{ fontSize: "0.74rem", color: "#64748b" }}>
                            {item.kind.toUpperCase()} &bull; {item.sizeLabel}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                        <button
                          type="button"
                          aria-label="Move up"
                          onClick={() => moveItem(idx, -1)}
                          disabled={idx === 0}
                          style={{
                            padding: 5,
                            borderRadius: 6,
                            border: "1px solid #cbd5e1",
                            backgroundColor: "#ffffff",
                            cursor: idx === 0 ? "not-allowed" : "pointer",
                            opacity: idx === 0 ? 0.4 : 1,
                          }}
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          aria-label="Move down"
                          onClick={() => moveItem(idx, 1)}
                          disabled={idx === queue.length - 1}
                          style={{
                            padding: 5,
                            borderRadius: 6,
                            border: "1px solid #cbd5e1",
                            backgroundColor: "#ffffff",
                            cursor: idx === queue.length - 1 ? "not-allowed" : "pointer",
                            opacity: idx === queue.length - 1 ? 0.4 : 1,
                          }}
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          aria-label="Remove file"
                          onClick={() => removeItem(item.id)}
                          style={{
                            padding: 5,
                            borderRadius: 6,
                            border: "1px solid #fecaca",
                            backgroundColor: "#fef2f2",
                            color: "#dc2626",
                            cursor: "pointer",
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
                  {[
                    { icon: FileSpreadsheet, title: "Excel & CSV", sub: ".xlsx, .xls, .csv tables", color: "#16a34a" },
                    { icon: FileImage, title: "Images & Scans", sub: ".jpg, .png, .webp, .svg", color: "#2563eb" },
                    { icon: FileText, title: "Text & Docs", sub: ".txt, .md, .json, .html", color: "#7c3aed" },
                    { icon: Files, title: "PDF Merge", sub: "Combine multiple PDFs", color: "#dc2626" },
                  ].map((card) => {
                    const Icon = card.icon;
                    return (
                      <div
                        key={card.title}
                        style={{
                          padding: "12px 14px",
                          borderRadius: 10,
                          backgroundColor: "#f8fafc",
                          border: "1px solid #e2e8f0",
                        }}
                      >
                        <Icon size={18} color={card.color} style={{ marginBottom: 6 }} />
                        <div style={{ fontWeight: 800, fontSize: "0.84rem", color: "#0f172a" }}>{card.title}</div>
                        <div style={{ fontSize: "0.74rem", color: "#64748b" }}>{card.sub}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div style={{ display: "grid", gap: 14 }}>
              <label style={{ display: "grid", gap: 6, fontSize: "0.82rem", fontWeight: 700, color: "#334155" }}>
                Document Title
                <input
                  type="text"
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                />
              </label>
              <label style={{ display: "grid", gap: 6, fontSize: "0.82rem", fontWeight: 700, color: "#334155" }}>
                Paste or Type Content (Notes, Minutes, Site Observations, Specifications)
                <textarea
                  rows={11}
                  placeholder="Type or paste any text here to generate a clean, branded PDF..."
                  value={quickBody}
                  onChange={(e) => setQuickBody(e.target.value)}
                  style={{
                    padding: "12px",
                    borderRadius: 8,
                    border: "1px solid #cbd5e1",
                    fontSize: "0.88rem",
                    lineHeight: 1.55,
                    resize: "vertical",
                  }}
                />
              </label>
            </div>
          )}
        </div>

        {/* Right: PDF Settings & Export */}
        <div
          style={{
            backgroundColor: "#f8fafc",
            borderRadius: 16,
            border: "1px solid #e2e8f0",
            padding: 22,
            display: "grid",
            gap: 16,
          }}
        >
          <div style={{ fontSize: "0.78rem", fontWeight: 800, color: "#475569", textTransform: "uppercase" }}>
            PDF Export Settings
          </div>

          <label style={{ display: "grid", gap: 5, fontSize: "0.8rem", fontWeight: 700, color: "#334155" }}>
            Output Filename
            <input
              type="text"
              value={outputName}
              onChange={(e) => setOutputName(e.target.value)}
              style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.85rem", backgroundColor: "#fff" }}
            />
          </label>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <label style={{ display: "grid", gap: 5, fontSize: "0.8rem", fontWeight: 700, color: "#334155" }}>
              Page Size
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as PageSizeOption)}
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.85rem", backgroundColor: "#fff" }}
              >
                <option value="a4">A4</option>
                <option value="letter">Letter</option>
                <option value="legal">Legal</option>
              </select>
            </label>

            <label style={{ display: "grid", gap: 5, fontSize: "0.8rem", fontWeight: 700, color: "#334155" }}>
              Orientation
              <select
                value={orientation}
                onChange={(e) => setOrientation(e.target.value as OrientationOption)}
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.85rem", backgroundColor: "#fff" }}
              >
                <option value="auto">Auto (Smart)</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </label>
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 12px",
              borderRadius: 10,
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              cursor: "pointer",
              fontSize: "0.82rem",
              fontWeight: 700,
              color: "#0f172a",
            }}
          >
            <input
              type="checkbox"
              checked={includeSgeHeader}
              onChange={(e) => setIncludeSgeHeader(e.target.checked)}
              style={{ width: 16, height: 16, accentColor: "#c8181d" }}
            />
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Sparkles size={14} color="#c8181d" /> Include SGE Official Letterhead
            </span>
          </label>

          <button
            type="button"
            disabled={converting}
            onClick={mode === "files" ? handleConvertFiles : handleConvertQuickText}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: "13px 18px",
              borderRadius: 10,
              border: "none",
              backgroundColor: "#c8181d",
              color: "#ffffff",
              fontWeight: 800,
              fontSize: "0.92rem",
              cursor: converting ? "wait" : "pointer",
            }}
          >
            {converting ? <Loader2 size={17} className="animate-spin" /> : <Download size={17} />}
            {converting ? "Generating PDF..." : "Convert & Download PDF"}
          </button>

          {errorMsg && (
            <div
              role="alert"
              style={{
                padding: "10px 12px",
                borderRadius: 8,
                backgroundColor: "#fef2f2",
                border: "1px solid #fecaca",
                color: "#b91c1c",
                fontSize: "0.82rem",
                fontWeight: 600,
              }}
            >
              {errorMsg}
            </div>
          )}

          {statusMsg && (
            <div
              role="status"
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 8,
                padding: "10px 12px",
                borderRadius: 8,
                backgroundColor: "#f0fdf4",
                border: "1px solid #bbf7d0",
                color: "#15803d",
                fontSize: "0.82rem",
                fontWeight: 600,
              }}
            >
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{statusMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
