"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Edit3,
  Eye,
  FilePlus2,
  Link2,
  Plus,
  Printer,
  Save,
  Share2,
  Trash2,
} from "lucide-react";
import {
  amountToIndianWords,
  calculatePOTotals,
  DEFAULT_POS,
  formatINR,
  PurchaseOrderDoc,
  REGENCY_DEFAULT_PO,
  sanitizeSlug,
} from "@/lib/purchase-order-types";

const LOCAL_STORAGE_KEY = "sge_purchase_orders_v1";

function encodePortableDoc(doc: PurchaseOrderDoc): string {
  const json = JSON.stringify(doc);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodePortableDoc(hashStr: string): PurchaseOrderDoc | null {
  try {
    const clean = hashStr.replace(/^#po=/, "");
    if (!clean) return null;
    const b64 = clean.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as PurchaseOrderDoc;
    return parsed && parsed.slug && Array.isArray(parsed.items) ? parsed : null;
  } catch {
    return null;
  }
}

export default function PurchaseOrderStudio({
  initialOrders,
  initialSelectedSlug,
}: {
  initialOrders: PurchaseOrderDoc[];
  initialSelectedSlug?: string;
}) {
  const [orders, setOrders] = useState<PurchaseOrderDoc[]>(
    initialOrders.length > 0 ? initialOrders : DEFAULT_POS
  );
  const [doc, setDoc] = useState<PurchaseOrderDoc>(() => {
    if (initialSelectedSlug) {
      const found = initialOrders.find((o) => o.slug === initialSelectedSlug);
      if (found) return found;
    }
    return initialOrders[0] || REGENCY_DEFAULT_PO;
  });
  const [editMode, setEditMode] = useState<boolean>(true);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "dirty">("saved");
  const [toast, setToast] = useState<string>("");
  const [downloadingPdf, setDownloadingPdf] = useState<boolean>(false);
  const poSheetRef = useRef<HTMLDivElement | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender = useRef(true);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  // Load portable hash or localStorage drafts on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash;
    const timer = setTimeout(() => {
      if (hash.startsWith("#po=")) {
        const portable = decodePortableDoc(hash);
        if (portable) {
          isFirstRender.current = true;
          setDoc(portable);
          setOrders((prev) => {
            const exists = prev.some((p) => p.slug === portable.slug);
            return exists
              ? prev.map((p) => (p.slug === portable.slug ? portable : p))
              : [portable, ...prev];
          });
          showToast(`Loaded shared PO: ${portable.slug}`);
          return;
        }
      }
      try {
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (raw) {
          const localList = JSON.parse(raw) as PurchaseOrderDoc[];
          if (Array.isArray(localList) && localList.length > 0) {
            setOrders((prev) => {
              const bySlug = new Map<string, PurchaseOrderDoc>();
              for (const p of prev) bySlug.set(p.slug, p);
              for (const l of localList) {
                const existing = bySlug.get(l.slug);
                if (!existing || (l.updatedAt || "") > (existing.updatedAt || "")) {
                  bySlug.set(l.slug, l);
                }
              }
              return Array.from(bySlug.values());
            });
          }
        }
      } catch {
        // ignore localStorage errors
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const persistDoc = async (targetDoc: PurchaseOrderDoc, silent = false) => {
    setSaveState("saving");
    const normalized: PurchaseOrderDoc = {
      ...targetDoc,
      slug: sanitizeSlug(targetDoc.slug),
      updatedAt: new Date().toISOString(),
    };

    // Always update local state & localStorage immediately
    setOrders((prev) => {
      const next = prev.some((p) => p.slug === normalized.slug)
        ? prev.map((p) => (p.slug === normalized.slug ? normalized : p))
        : [normalized, ...prev];
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota
      }
      return next;
    });

    // Update URL query ?id=... cleanly
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("id", normalized.slug);
      window.history.replaceState({}, "", url.pathname + url.search);
    }

    try {
      const res = await fetch("/api/purchase-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(normalized),
      });
      if (res.ok) {
        setSaveState("saved");
        if (!silent) showToast(`Saved live: ${normalized.slug}`);
      } else {
        setSaveState("saved");
        if (!silent) showToast(`Saved in browser: ${normalized.slug}`);
      }
    } catch {
      setSaveState("saved");
      if (!silent) showToast(`Saved in browser: ${normalized.slug}`);
    }
  };

  // Debounced auto-save when editing
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setSaveState("dirty");
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      void persistDoc(doc, true);
    }, 900);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc]);

  const totals = useMemo(() => calculatePOTotals(doc), [doc]);
  const amountWords = useMemo(() => {
    const base = amountToIndianWords(totals.grandTotal);
    return doc.amountWordsSuffix ? `${base} ${doc.amountWordsSuffix}` : base;
  }, [totals.grandTotal, doc.amountWordsSuffix]);

  const handleSelectOrder = (slug: string) => {
    const found = orders.find((o) => o.slug === slug);
    if (found) {
      isFirstRender.current = true;
      setDoc(found);
      setSaveState("saved");
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("id", found.slug);
        window.history.replaceState({}, "", url.pathname + url.search);
      }
    }
  };

  const handleNewPO = () => {
    const suggested = `sge-po-${new Date().toISOString().slice(0, 10)}-${orders.length + 1}`;
    const rawName = window.prompt("Enter new PO file name (e.g. shivam-client-po-002):", suggested);
    if (!rawName) return;
    const slug = sanitizeSlug(rawName);
    const fresh: PurchaseOrderDoc = {
      ...REGENCY_DEFAULT_PO,
      slug,
      updatedAt: new Date().toISOString(),
      meta: {
        ...REGENCY_DEFAULT_PO.meta,
        poNo: `SGE/PO/26-27/${String(orders.length + 1).padStart(3, "0")}`,
        poDate: new Date().toLocaleDateString("en-GB").replace(/\//g, "."),
      },
    };
    isFirstRender.current = true;
    setDoc(fresh);
    void persistDoc(fresh);
  };

  const handleSaveAs = () => {
    const rawName = window.prompt("Save copy as new PO file name:", `${doc.slug}-copy`);
    if (!rawName) return;
    const slug = sanitizeSlug(rawName);
    const copy: PurchaseOrderDoc = {
      ...doc,
      slug,
      updatedAt: new Date().toISOString(),
    };
    isFirstRender.current = true;
    setDoc(copy);
    void persistDoc(copy);
  };

  const handleDeletePO = async () => {
    if (orders.length <= 1) {
      showToast("Keep at least 1 PO file.");
      return;
    }
    if (!window.confirm(`Delete PO "${doc.slug}"?`)) return;
    try {
      await fetch(`/api/purchase-orders/${encodeURIComponent(doc.slug)}`, {
        method: "DELETE",
      });
    } catch {
      // ignore
    }
    const remaining = orders.filter((o) => o.slug !== doc.slug);
    setOrders(remaining);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(remaining));
    } catch {
      // ignore
    }
    isFirstRender.current = true;
    setDoc(remaining[0]);
    showToast(`Deleted ${doc.slug}`);
  };

  const handleCopyShareLink = async (portable: boolean) => {
    await persistDoc(doc, true);
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://sge.org.in";
    const base = `${origin}/purchase-order?id=${encodeURIComponent(doc.slug)}`;
    const url = portable ? `${base}#po=${encodePortableDoc(doc)}` : base;
    try {
      await navigator.clipboard.writeText(url);
      showToast(portable ? "Copied portable share link!" : "Copied live share link!");
    } catch {
      window.prompt("Copy this shareable link:", url);
    }
  };

  const handlePrintA4 = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (!poSheetRef.current) return;
    setDownloadingPdf(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const canvas = await html2canvas(poSheetRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      pdf.addImage(imgData, "PNG", 0, 0, 210, 297);
      pdf.save(`${sanitizeSlug(doc.slug)}.pdf`);
      showToast(`Downloaded ${sanitizeSlug(doc.slug)}.pdf`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "PDF export failed — use Print A4.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="po-studio-shell">
      {/* Studio Toolbar */}
      <div className="po-toolbar no-print">
        <div className="po-toolbar-group">
          <select
            aria-label="Select Purchase Order File"
            className="po-select"
            value={doc.slug}
            onChange={(e) => handleSelectOrder(e.target.value)}
          >
            {orders.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.slug} ({o.meta.poNo})
              </option>
            ))}
          </select>

          <button type="button" className="po-btn" onClick={handleNewPO}>
            <FilePlus2 size={15} /> New PO
          </button>
          <button type="button" className="po-btn" onClick={handleSaveAs}>
            <Copy size={15} /> Save As
          </button>
          <button type="button" className="po-btn po-btn-danger" onClick={handleDeletePO}>
            <Trash2 size={15} />
          </button>
        </div>

        <div className="po-toolbar-group">
          <span className={`po-status-pill ${saveState === "saving" ? "saving" : ""}`}>
            {saveState === "saving"
              ? "Saving live..."
              : saveState === "dirty"
              ? "Editing..."
              : "Saved Live"}
          </span>

          <button
            type="button"
            className="po-btn"
            onClick={() => void persistDoc(doc)}
          >
            <Save size={15} /> Save Live
          </button>

          <button
            type="button"
            className="po-btn"
            onClick={() => setEditMode((v) => !v)}
          >
            {editMode ? <Eye size={15} /> : <Edit3 size={15} />}
            {editMode ? "Preview Only" : "Edit PO"}
          </button>

          <button
            type="button"
            className="po-btn"
            onClick={() => void handleCopyShareLink(false)}
            title="Copy short link (?id=filename)"
          >
            <Link2 size={15} /> Share Link
          </button>

          <button
            type="button"
            className="po-btn"
            onClick={() => void handleCopyShareLink(true)}
            title="Copy self-contained portable link with full PO data"
          >
            <Share2 size={15} /> Portable Link
          </button>

          <button
            type="button"
            className="po-btn po-btn-dark"
            onClick={handlePrintA4}
          >
            <Printer size={15} /> Print A4
          </button>

          <button
            type="button"
            className="po-btn po-btn-primary"
            onClick={() => void handleDownloadPdf()}
            disabled={downloadingPdf}
          >
            <Download size={15} /> {downloadingPdf ? "Exporting..." : "Download PDF"}
          </button>
        </div>
      </div>

      {toast && (
        <div
          className="no-print"
          style={{
            maxWidth: 1460,
            margin: "0 auto 12px",
            background: "#0f172a",
            color: "#fff",
            padding: "8px 14px",
            borderRadius: 8,
            fontSize: 13,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Check size={15} /> {toast}
        </div>
      )}

      <div className={`po-workspace ${editMode ? "" : "preview-only"}`}>
        {/* Live Editor Panel */}
        {editMode && (
          <aside className="po-editor-pane no-print">
            <div className="po-editor-section">
              <div className="po-editor-title">File & Order Details</div>
              <div className="po-field">
                <label>File Name (Slug for URL & PDF)</label>
                <input
                  value={doc.slug}
                  onChange={(e) =>
                    setDoc({ ...doc, slug: sanitizeSlug(e.target.value) })
                  }
                />
              </div>
              <div className="po-field-grid">
                <div className="po-field">
                  <label>PO No.</label>
                  <input
                    value={doc.meta.poNo}
                    onChange={(e) =>
                      setDoc({ ...doc, meta: { ...doc.meta, poNo: e.target.value } })
                    }
                  />
                </div>
                <div className="po-field">
                  <label>PO Date</label>
                  <input
                    value={doc.meta.poDate}
                    onChange={(e) =>
                      setDoc({ ...doc, meta: { ...doc.meta, poDate: e.target.value } })
                    }
                  />
                </div>
              </div>
              <div className="po-field-grid">
                <div className="po-field">
                  <label>Reference</label>
                  <input
                    value={doc.meta.reference}
                    onChange={(e) =>
                      setDoc({ ...doc, meta: { ...doc.meta, reference: e.target.value } })
                    }
                  />
                </div>
                <div className="po-field">
                  <label>Order Badge</label>
                  <input
                    value={doc.meta.orderBadge}
                    onChange={(e) =>
                      setDoc({ ...doc, meta: { ...doc.meta, orderBadge: e.target.value } })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="po-editor-section">
              <div className="po-editor-title">Purchased By (Buyer Details)</div>
              <div className="po-field">
                <label>Company Name</label>
                <input
                  value={doc.buyer.name}
                  onChange={(e) =>
                    setDoc({ ...doc, buyer: { ...doc.buyer, name: e.target.value } })
                  }
                />
              </div>
              <div className="po-field">
                <label>Tagline</label>
                <input
                  value={doc.buyer.tagline}
                  onChange={(e) =>
                    setDoc({ ...doc, buyer: { ...doc.buyer, tagline: e.target.value } })
                  }
                />
              </div>
              <div className="po-field-grid">
                <div className="po-field">
                  <label>Buyer GSTIN</label>
                  <input
                    value={doc.buyer.gstin}
                    onChange={(e) =>
                      setDoc({ ...doc, buyer: { ...doc.buyer, gstin: e.target.value } })
                    }
                  />
                </div>
                <div className="po-field">
                  <label>Phone</label>
                  <input
                    value={doc.buyer.phone}
                    onChange={(e) =>
                      setDoc({ ...doc, buyer: { ...doc.buyer, phone: e.target.value } })
                    }
                  />
                </div>
              </div>
              <div className="po-field">
                <label>Email</label>
                <input
                  value={doc.buyer.email}
                  onChange={(e) =>
                    setDoc({ ...doc, buyer: { ...doc.buyer, email: e.target.value } })
                  }
                />
              </div>
              <div className="po-field">
                <label>Purchased By Address</label>
                <textarea
                  rows={2}
                  value={doc.buyer.address}
                  onChange={(e) =>
                    setDoc({ ...doc, buyer: { ...doc.buyer, address: e.target.value } })
                  }
                />
              </div>
            </div>

            <div className="po-editor-section">
              <div className="po-editor-title">Vendor Details</div>
              <div className="po-field">
                <label>Vendor Name</label>
                <input
                  value={doc.vendor.name}
                  onChange={(e) =>
                    setDoc({ ...doc, vendor: { ...doc.vendor, name: e.target.value } })
                  }
                />
              </div>
              <div className="po-field">
                <label>Address</label>
                <textarea
                  rows={2}
                  value={doc.vendor.address}
                  onChange={(e) =>
                    setDoc({ ...doc, vendor: { ...doc.vendor, address: e.target.value } })
                  }
                />
              </div>
              <div className="po-field-grid">
                <div className="po-field">
                  <label>Vendor GSTIN</label>
                  <input
                    value={doc.vendor.gstin}
                    onChange={(e) =>
                      setDoc({ ...doc, vendor: { ...doc.vendor, gstin: e.target.value } })
                    }
                  />
                </div>
                <div className="po-field">
                  <label>Phone</label>
                  <input
                    value={doc.vendor.phone}
                    onChange={(e) =>
                      setDoc({ ...doc, vendor: { ...doc.vendor, phone: e.target.value } })
                    }
                  />
                </div>
              </div>
              <div className="po-field">
                <label>Email</label>
                <input
                  value={doc.vendor.email}
                  onChange={(e) =>
                    setDoc({ ...doc, vendor: { ...doc.vendor, email: e.target.value } })
                  }
                />
              </div>
            </div>

            <div className="po-editor-section">
              <div className="po-editor-title">Supply / Delivery Address</div>
              <div className="po-field">
                <label>Site / Company Name</label>
                <input
                  value={doc.delivery.title}
                  onChange={(e) =>
                    setDoc({
                      ...doc,
                      delivery: { ...doc.delivery, title: e.target.value },
                    })
                  }
                />
              </div>
              <div className="po-field">
                <label>Delivery GSTIN (Optional)</label>
                <input
                  value={doc.delivery.gstin}
                  onChange={(e) =>
                    setDoc({
                      ...doc,
                      delivery: { ...doc.delivery, gstin: e.target.value },
                    })
                  }
                />
              </div>
              <div className="po-field">
                <label>Delivery Address</label>
                <textarea
                  rows={2}
                  value={doc.delivery.address}
                  onChange={(e) =>
                    setDoc({
                      ...doc,
                      delivery: { ...doc.delivery, address: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="po-editor-section">
              <div className="po-editor-title">
                <span>Ordered Items</span>
                <button
                  type="button"
                  className="po-btn"
                  style={{ height: 26, padding: "0 8px", fontSize: 11 }}
                  onClick={() =>
                    setDoc({
                      ...doc,
                      items: [
                        ...doc.items,
                        {
                          id: `item-${Date.now()}`,
                          title: "New Item",
                          description: "Specifications as per approved BOQ/offer.",
                          qty: 1,
                          unit: "NO.",
                          rate: 0,
                        },
                      ],
                    })
                  }
                >
                  <Plus size={13} /> Add Item
                </button>
              </div>
              <div className="po-field">
                <label>Ordered Material Heading</label>
                <input
                  value={doc.meta.orderHeading}
                  onChange={(e) =>
                    setDoc({
                      ...doc,
                      meta: { ...doc.meta, orderHeading: e.target.value },
                    })
                  }
                />
              </div>
              {doc.items.map((item, idx) => (
                <div key={item.id} className="po-item-box">
                  <div className="po-field">
                    <label>Item {idx + 1} Title</label>
                    <input
                      value={item.title}
                      onChange={(e) => {
                        const next = [...doc.items];
                        next[idx] = { ...item, title: e.target.value };
                        setDoc({ ...doc, items: next });
                      }}
                    />
                  </div>
                  <div className="po-field">
                    <label>Description</label>
                    <textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) => {
                        const next = [...doc.items];
                        next[idx] = { ...item, description: e.target.value };
                        setDoc({ ...doc, items: next });
                      }}
                    />
                  </div>
                  <div className="po-field-grid" style={{ gridTemplateColumns: "1fr 1fr 1.4fr auto" }}>
                    <div className="po-field">
                      <label>Qty</label>
                      <input
                        type="number"
                        value={item.qty}
                        onChange={(e) => {
                          const next = [...doc.items];
                          next[idx] = { ...item, qty: Number(e.target.value) };
                          setDoc({ ...doc, items: next });
                        }}
                      />
                    </div>
                    <div className="po-field">
                      <label>Unit</label>
                      <input
                        value={item.unit}
                        onChange={(e) => {
                          const next = [...doc.items];
                          next[idx] = { ...item, unit: e.target.value };
                          setDoc({ ...doc, items: next });
                        }}
                      />
                    </div>
                    <div className="po-field">
                      <label>Rate (₹)</label>
                      <input
                        type="number"
                        value={item.rate}
                        onChange={(e) => {
                          const next = [...doc.items];
                          next[idx] = { ...item, rate: Number(e.target.value) };
                          setDoc({ ...doc, items: next });
                        }}
                      />
                    </div>
                    <div className="po-field" style={{ justifyContent: "flex-end" }}>
                      <button
                        type="button"
                        className="po-btn po-btn-danger"
                        style={{ height: 30, padding: "0 8px" }}
                        onClick={() => {
                          if (doc.items.length <= 1) return;
                          setDoc({
                            ...doc,
                            items: doc.items.filter((_, i) => i !== idx),
                          });
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <div className="po-field-grid">
                <div className="po-field">
                  <label>GST %</label>
                  <input
                    type="number"
                    value={doc.gstRatePercent}
                    onChange={(e) =>
                      setDoc({ ...doc, gstRatePercent: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="po-field">
                  <label>Words Suffix (e.g. Freight Extra)</label>
                  <input
                    value={doc.amountWordsSuffix}
                    onChange={(e) =>
                      setDoc({ ...doc, amountWordsSuffix: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="po-editor-section">
              <div className="po-editor-title">Panel BOM & Technical Requirements (1 per line)</div>
              <div className="po-field">
                <textarea
                  rows={6}
                  value={doc.specs.join("\n")}
                  onChange={(e) =>
                    setDoc({
                      ...doc,
                      specs: e.target.value.split("\n"),
                    })
                  }
                />
              </div>
            </div>

            <div className="po-editor-section">
              <div className="po-editor-title">
                <span>Commercial Terms</span>
                <button
                  type="button"
                  className="po-btn"
                  style={{ height: 26, padding: "0 8px", fontSize: 11 }}
                  onClick={() =>
                    setDoc({
                      ...doc,
                      terms: [...doc.terms, { label: "Term", value: "Value" }],
                    })
                  }
                >
                  <Plus size={13} /> Add Term
                </button>
              </div>
              {doc.terms.map((term, idx) => (
                <div
                  key={idx}
                  className="po-field-grid"
                  style={{ gridTemplateColumns: "1fr 1fr auto", marginBottom: 6 }}
                >
                  <div className="po-field" style={{ marginBottom: 0 }}>
                    <input
                      aria-label={`Term ${idx + 1} label`}
                      value={term.label}
                      onChange={(e) => {
                        const next = [...doc.terms];
                        next[idx] = { ...term, label: e.target.value };
                        setDoc({ ...doc, terms: next });
                      }}
                    />
                  </div>
                  <div className="po-field" style={{ marginBottom: 0 }}>
                    <input
                      aria-label={`Term ${idx + 1} value`}
                      value={term.value}
                      onChange={(e) => {
                        const next = [...doc.terms];
                        next[idx] = { ...term, value: e.target.value };
                        setDoc({ ...doc, terms: next });
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className="po-btn po-btn-danger"
                    style={{ height: 30, padding: "0 8px" }}
                    onClick={() =>
                      setDoc({
                        ...doc,
                        terms: doc.terms.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              <div className="po-field" style={{ marginTop: 8 }}>
                <label>Terms Footnote</label>
                <input
                  value={doc.cashNote}
                  onChange={(e) => setDoc({ ...doc, cashNote: e.target.value })}
                />
              </div>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#334155",
                  marginTop: 6,
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={doc.freightExtra}
                  onChange={(e) =>
                    setDoc({ ...doc, freightExtra: e.target.checked })
                  }
                />
                Show Total as &quot;TOTAL (EXCL. FREIGHT)&quot;
              </label>
            </div>

            <div className="po-editor-section">
              <div className="po-editor-title">PO Notes (1 per line)</div>
              <div className="po-field">
                <textarea
                  rows={4}
                  value={doc.notes.join("\n")}
                  onChange={(e) =>
                    setDoc({
                      ...doc,
                      notes: e.target.value.split("\n"),
                    })
                  }
                />
              </div>
            </div>
          </aside>
        )}

        {/* Live A4 Sheet */}
        <div className="po-preview-stage">
          <div className="po-page" ref={poSheetRef}>
            <header className="brand-header">
              <div className="brand-wrap">
                <div className="logo-shell">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/purchase-order/shreeganeshlogo.jpeg"
                    alt="Shree Ganesh Enterprises Logo"
                    className="brand-logo"
                  />
                </div>
                <div className="brand-copy">
                  <div className="eyebrow">{doc.buyer.tagline}</div>
                  <h1>{doc.buyer.name}</h1>
                  <div className="brand-meta">
                    <span>
                      GSTIN/UIN: <strong>{doc.buyer.gstin}</strong>
                    </span>
                    <span>
                      E-mail: <strong>{doc.buyer.email}</strong>
                    </span>
                    <span>
                      Phone: <strong>{doc.buyer.phone}</strong>
                    </span>
                  </div>
                </div>
              </div>
              <div className="po-title-block">
                <span className="po-kicker">OFFICIAL</span>
                <div className="po-title">
                  PURCHASE
                  <br />
                  ORDER
                </div>
                <div className="po-status">SUPPLY ORDER</div>
              </div>
            </header>

            <div className="accent-rule">
              <span />
            </div>

            <section className="parties-grid">
              <div className="panel vendor-panel">
                <h2>{doc.vendor.name}</h2>
                <div className="vendor-detail">
                  <span className="field-label">Status</span>
                  <strong>{doc.vendor.status}</strong>
                </div>
                <div className="vendor-detail">
                  <span className="field-label">Manufacturer</span>
                  <strong>{doc.vendor.manufacturer}</strong>
                </div>
                <div className="vendor-detail">
                  <span className="field-label">Address</span>
                  <strong>{doc.vendor.address}</strong>
                </div>
                <div className="vendor-detail">
                  <span className="field-label">GSTIN</span>
                  <strong>{doc.vendor.gstin}</strong>
                </div>
                <div className="vendor-detail">
                  <span className="field-label">State / Code</span>
                  <strong>{doc.vendor.stateCode}</strong>
                </div>
                <div className="vendor-detail">
                  <span className="field-label">Phone</span>
                  <strong>{doc.vendor.phone}</strong>
                </div>
                <div className="vendor-detail">
                  <span className="field-label">E-mail</span>
                  <strong>{doc.vendor.email}</strong>
                </div>
                <div className="vendor-detail">
                  <span className="field-label">Website</span>
                  <strong>{doc.vendor.website}</strong>
                </div>
              </div>

              <div className="panel po-meta-panel">
                <div className="section-label">ORDER DETAILS</div>
                <div className="meta-row">
                  <span>PO No.</span>
                  <strong>{doc.meta.poNo}</strong>
                </div>
                <div className="meta-row">
                  <span>PO Date</span>
                  <strong>{doc.meta.poDate}</strong>
                </div>
                <div className="meta-row">
                  <span>Reference</span>
                  <strong>{doc.meta.reference}</strong>
                </div>
                <div className="meta-row">
                  <span>Currency</span>
                  <strong>{doc.meta.currency}</strong>
                </div>
              </div>
            </section>

            <section className="ship-grid">
              <div className="ship-card">
                <div className="section-label">PURCHASED BY</div>
                <strong>{doc.buyer.name}</strong>
                <span>{doc.buyer.address}</span>
              </div>
              <div className="ship-card highlight">
                <div className="section-label">SUPPLY / DELIVERY ADDRESS</div>
                <strong>{doc.delivery.title}</strong>
                <span>
                  {doc.delivery.gstin ? (
                    <>
                      GSTIN: {doc.delivery.gstin}
                      <br />
                    </>
                  ) : null}
                  {doc.delivery.address}
                </span>
              </div>
            </section>

            <section className="order-section">
              <div className="section-heading-row">
                <div>
                  <div className="section-label">ORDERED MATERIAL</div>
                  <h3>{doc.meta.orderHeading}</h3>
                  <div className="vendor-cert-line">{doc.meta.orderSubheading}</div>
                </div>
                <div className="order-badge">{doc.meta.orderBadge}</div>
              </div>

              <table className="order-table">
                <thead>
                  <tr>
                    <th className="sn">S.N.</th>
                    <th>Description</th>
                    <th className="qty">Qty.</th>
                    <th className="unit">Unit</th>
                    <th className="rate">Rate</th>
                    <th className="amount">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {doc.items.map((item, index) => {
                    const amt = (Number(item.qty) || 0) * (Number(item.rate) || 0);
                    return (
                      <tr key={item.id}>
                        <td className="center">{index + 1}</td>
                        <td>
                          <strong>{item.title}</strong>
                          <p>{item.description}</p>
                        </td>
                        <td className="center">{item.qty}</td>
                        <td className="center">{item.unit}</td>
                        <td className="money">₹ {formatINR(item.rate)}</td>
                        <td className="money">₹ {formatINR(amt)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>

            <section className="spec-layout">
              <div className="spec-card">
                <div className="section-label">PANEL BOM &amp; TECHNICAL REQUIREMENTS</div>
                <ul>
                  {doc.specs
                    .filter((s) => s.trim().length > 0)
                    .map((spec, i) => (
                      <li key={i}>{spec}</li>
                    ))}
                </ul>
              </div>

              <div className="terms-card">
                <div className="section-label">COMMERCIAL TERMS</div>
                {doc.terms.map((t, i) => (
                  <div className="term" key={i}>
                    <span>{t.label}</span>
                    <strong>{t.value}</strong>
                  </div>
                ))}
                {doc.cashNote && <div className="cash-note">{doc.cashNote}</div>}
              </div>
            </section>

            <section className="totals-layout">
              <div className="note-card">
                <div className="section-label">PURCHASE ORDER NOTES</div>
                <ol>
                  {doc.notes
                    .filter((n) => n.trim().length > 0)
                    .map((note, i) => (
                      <li key={i}>{note}</li>
                    ))}
                </ol>
              </div>

              <div className="totals-card">
                <div className="total-row">
                  <span>Basic PO Value</span>
                  <strong>₹ {formatINR(totals.basic)}</strong>
                </div>
                <div className="total-row">
                  <span>GST @ {doc.gstRatePercent}%</span>
                  <strong>₹ {formatINR(totals.gst)}</strong>
                </div>
                <div className="grand-total">
                  <span>
                    {doc.freightExtra ? "TOTAL (EXCL. FREIGHT)" : "TOTAL PO VALUE"}
                  </span>
                  <strong>₹ {formatINR(totals.grandTotal)}</strong>
                </div>
              </div>
            </section>

            <div className="amount-words">
              <span>Amount in Words</span>
              <strong>{amountWords}</strong>
            </div>

            <section className="approval-grid">
              <div className="acceptance-card">
                <div className="section-label">VENDOR ACKNOWLEDGEMENT</div>
                <p>
                  We acknowledge receipt and acceptance of this Purchase Order and agree to
                  supply as per the stated terms and specifications.
                </p>
                <div className="sign-row">
                  <div>
                    <span>Vendor Signature</span>
                    <i />
                  </div>
                  <div>
                    <span>Date</span>
                    <i />
                  </div>
                </div>
              </div>

              <div className="signature-card">
                <div className="for-company">For {doc.buyer.name}</div>
                <div className="signature-image-wrap">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/purchase-order/authorized-signature.png"
                    alt="Authorised signature and stamp"
                    className="authorized-signature"
                  />
                </div>
                <div className="signature-line">AUTHORISED SIGNATORY</div>
              </div>
            </section>

            <footer className="company-footer">
              <div className="footer-brand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/purchase-order/shreeganeshlogo.jpeg"
                  alt="Shree Ganesh Enterprises Logo"
                  className="footer-logo"
                />
                <div>
                  <strong>{doc.buyer.name}</strong>
                  <span>{doc.buyer.address}</span>
                </div>
              </div>
              <div>Purchase Order • Computer Generated</div>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
