"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  CreditCard,
  Download,
  ExternalLink,
  FilePlus2,
  FileText,
  Image as ImageIcon,
  Plus,
  Printer,
  Receipt,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  amountToIndianWords,
  BillsDatabase,
  computeTaxInvoiceTotals,
  DEFAULT_SELLER,
  EMPTY_PAYMENT,
  formatINR,
  getNextTaxInvoiceNo,
  PaymentMode,
  PaymentRecord,
  PaymentStatus,
  PurchaseBill,
  TaxInvoice,
} from "@/lib/bills-types";

const LOCAL_KEY = "sge_bills_portal_v1";

type PortalTab = "purchase" | "invoices" | "payments";

function createBlankPurchaseBill(): PurchaseBill {
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: `pb-${Date.now()}`,
    vendorName: "",
    vendorGstin: "",
    billNo: "",
    billDate: today,
    dueDate: "",
    projectSite: "",
    category: "Material",
    taxableAmount: 0,
    gstPercent: 18,
    gstAmount: 0,
    totalAmount: 0,
    billFileUrl: "",
    billFileName: "",
    notes: "",
    payment: { ...EMPTY_PAYMENT },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export default function BillsPortal({
  initialDb,
}: {
  initialDb: BillsDatabase;
}) {
  const [db, setDb] = useState<BillsDatabase>(initialDb);
  const [activeTab, setActiveTab] = useState<PortalTab>("purchase");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | PaymentStatus>("all");
  const [toast, setToast] = useState("");

  // Purchase Bill Form state
  const [showBillModal, setShowBillModal] = useState(false);
  const [editingBill, setEditingBill] = useState<PurchaseBill>(createBlankPurchaseBill());
  const [uploadingFile, setUploadingFile] = useState(false);

  // Payment Modal state (works for both purchase bills & tax invoices)
  const [paymentTarget, setPaymentTarget] = useState<{
    kind: "purchase" | "invoice";
    id: string;
    title: string;
    totalAmount: number;
    payment: PaymentRecord;
  } | null>(null);

  // Lightbox for viewing uploaded bill or payment screenshot
  const [previewMedia, setPreviewMedia] = useState<{
    title: string;
    url: string;
  } | null>(null);

  // Tax Invoice state
  const [selectedInvId, setSelectedInvId] = useState<string>(
    initialDb.taxInvoices[0]?.id || ""
  );
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const invSheetRef = useRef<HTMLDivElement | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const syncLocal = (next: BillsDatabase) => {
    setDb(next);
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
    } catch {
      // ignore quota
    }
  };

  const savePurchaseBill = async (bill: PurchaseBill) => {
    const taxable = Number(bill.taxableAmount) || 0;
    const gstPct = Number(bill.gstPercent) || 0;
    const gstAmt = Math.round(taxable * (gstPct / 100) * 100) / 100;
    const total = Math.round((taxable + gstAmt) * 100) / 100;
    const finalBill: PurchaseBill = {
      ...bill,
      taxableAmount: taxable,
      gstPercent: gstPct,
      gstAmount: gstAmt,
      totalAmount: total,
      updatedAt: new Date().toISOString(),
    };

    const exists = db.purchaseBills.some((b) => b.id === finalBill.id);
    const nextBills = exists
      ? db.purchaseBills.map((b) => (b.id === finalBill.id ? finalBill : b))
      : [finalBill, ...db.purchaseBills];
    syncLocal({ ...db, purchaseBills: nextBills });

    try {
      const res = await fetch("/api/workspace/bills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "purchase", item: finalBill }),
      });
      if (res.ok) notify(`Saved Purchase Bill ${finalBill.billNo || finalBill.vendorName}`);
    } catch {
      notify("Saved in browser storage.");
    }
  };

  const saveTaxInvoice = async (inv: TaxInvoice) => {
    const updated: TaxInvoice = { ...inv, updatedAt: new Date().toISOString() };
    const exists = db.taxInvoices.some((i) => i.id === updated.id);
    const nextInvoices = exists
      ? db.taxInvoices.map((i) => (i.id === updated.id ? updated : i))
      : [updated, ...db.taxInvoices];
    syncLocal({ ...db, taxInvoices: nextInvoices });

    try {
      const res = await fetch("/api/workspace/bills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "invoice", item: updated }),
      });
      if (res.ok) notify(`Saved Tax Invoice ${updated.invoiceNo}`);
    } catch {
      notify("Saved invoice in browser storage.");
    }
  };

  const deleteRecord = async (kind: "purchase" | "invoice", id: string) => {
    if (!window.confirm("Delete this record?")) return;
    if (kind === "purchase") {
      syncLocal({
        ...db,
        purchaseBills: db.purchaseBills.filter((b) => b.id !== id),
      });
    } else {
      const remaining = db.taxInvoices.filter((i) => i.id !== id);
      syncLocal({ ...db, taxInvoices: remaining });
      if (selectedInvId === id) setSelectedInvId(remaining[0]?.id || "");
    }
    try {
      await fetch(`/api/workspace/bills?kind=${kind}&id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    } catch {
      // ignore
    }
    notify("Deleted record.");
  };

  const uploadFileToServer = async (
    file: File
  ): Promise<{ url: string; fileName: string } | null> => {
    setUploadingFile(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/workspace/bills/upload", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        ok?: boolean;
        url?: string;
        fileName?: string;
        error?: string;
      };
      if (res.ok && json.url) {
        return { url: json.url, fileName: json.fileName || file.name };
      }
      notify(json.error || "Upload failed");
      return null;
    } catch {
      notify("Upload failed");
      return null;
    } finally {
      setUploadingFile(false);
    }
  };

  const selectedInvoice = useMemo(() => {
    return (
      db.taxInvoices.find((i) => i.id === selectedInvId) ||
      db.taxInvoices[0] ||
      null
    );
  }, [db.taxInvoices, selectedInvId]);

  const invTotals = useMemo(() => {
    return selectedInvoice ? computeTaxInvoiceTotals(selectedInvoice) : null;
  }, [selectedInvoice]);

  const handleCreateNewTaxInvoice = () => {
    const nextNo = getNextTaxInvoiceNo(db.taxInvoices);
    const today = new Date().toISOString().slice(0, 10);
    const fresh: TaxInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNo: nextNo,
      invoiceDate: today,
      poRefNo: "",
      poRefDate: "",
      placeOfSupply: "Delhi (07)",
      seller: { ...DEFAULT_SELLER },
      buyer: {
        name: "",
        gstin: "",
        stateCode: "07",
        address: "",
      },
      shipTo: {
        name: "",
        address: "",
      },
      items: [
        {
          id: `inv-item-${Date.now()}`,
          description: "Supply & Installation of MEP / Fire Protection Material",
          hsnSac: "85371000",
          qty: 1,
          unit: "LOT",
          rate: 0,
          gstPercent: 18,
        },
      ],
      notes:
        "1. Subject to Delhi Jurisdiction.\n2. Interest @ 18% p.a. will be charged if payment is not made within due date.",
      payment: { ...EMPTY_PAYMENT },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setSelectedInvId(fresh.id);
    setActiveTab("invoices");
    void saveTaxInvoice(fresh);
  };

  const handleDownloadInvoicePdf = async () => {
    if (!invSheetRef.current || !selectedInvoice) return;
    setDownloadingPdf(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const canvas = await html2canvas(invSheetRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, 210, 297);
      const fname = selectedInvoice.invoiceNo.replace(/[^a-zA-Z0-9-_]+/g, "-");
      pdf.save(`${fname}.pdf`);
      notify(`Downloaded ${fname}.pdf`);
    } catch {
      notify("PDF export failed — use Print A4.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  // KPI calculations
  const kpis = useMemo(() => {
    const purchaseTotal = db.purchaseBills.reduce((s, b) => s + (b.totalAmount || 0), 0);
    const purchasePaid = db.purchaseBills.reduce(
      (s, b) => s + (b.payment?.status === "paid" ? b.totalAmount : b.payment?.paidAmount || 0),
      0
    );
    const purchaseGst = db.purchaseBills.reduce((s, b) => s + (b.gstAmount || 0), 0);

    let invoiceTotal = 0;
    let invoicePaid = 0;
    let invoiceGst = 0;
    for (const inv of db.taxInvoices) {
      const t = computeTaxInvoiceTotals(inv);
      invoiceTotal += t.grandTotal;
      invoiceGst += t.totalGst;
      invoicePaid +=
        inv.payment?.status === "paid" ? t.grandTotal : inv.payment?.paidAmount || 0;
    }

    const screenshotsCount =
      db.purchaseBills.filter((b) => Boolean(b.payment?.screenshotUrl)).length +
      db.taxInvoices.filter((i) => Boolean(i.payment?.screenshotUrl)).length;

    return {
      purchaseTotal,
      purchasePending: Math.max(0, purchaseTotal - purchasePaid),
      purchaseGst,
      invoiceTotal,
      invoicePending: Math.max(0, invoiceTotal - invoicePaid),
      invoiceGst,
      screenshotsCount,
    };
  }, [db]);

  const filteredPurchaseBills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.purchaseBills.filter((b) => {
      if (statusFilter !== "all" && b.payment.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.vendorName.toLowerCase().includes(q) ||
        b.billNo.toLowerCase().includes(q) ||
        b.projectSite.toLowerCase().includes(q) ||
        b.vendorGstin.toLowerCase().includes(q)
      );
    });
  }, [db.purchaseBills, search, statusFilter]);

  const paymentLedgerRows = useMemo(() => {
    const rows: Array<{
      kind: "purchase" | "invoice";
      id: string;
      refNo: string;
      party: string;
      date: string;
      totalAmount: number;
      payment: PaymentRecord;
    }> = [];

    for (const b of db.purchaseBills) {
      rows.push({
        kind: "purchase",
        id: b.id,
        refNo: b.billNo || "—",
        party: b.vendorName || "Vendor",
        date: b.billDate,
        totalAmount: b.totalAmount,
        payment: b.payment,
      });
    }
    for (const inv of db.taxInvoices) {
      const t = computeTaxInvoiceTotals(inv);
      rows.push({
        kind: "invoice",
        id: inv.id,
        refNo: inv.invoiceNo,
        party: inv.buyer.name || "Client",
        date: inv.invoiceDate,
        totalAmount: t.grandTotal,
        payment: inv.payment,
      });
    }

    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "all" && r.payment.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.refNo.toLowerCase().includes(q) ||
        r.party.toLowerCase().includes(q) ||
        (r.payment.utrRef || "").toLowerCase().includes(q)
      );
    });
  }, [db, search, statusFilter]);

  const savePaymentUpdate = async () => {
    if (!paymentTarget) return;
    if (paymentTarget.kind === "purchase") {
      const found = db.purchaseBills.find((b) => b.id === paymentTarget.id);
      if (found) {
        await savePurchaseBill({ ...found, payment: paymentTarget.payment });
      }
    } else {
      const found = db.taxInvoices.find((i) => i.id === paymentTarget.id);
      if (found) {
        await saveTaxInvoice({ ...found, payment: paymentTarget.payment });
      }
    }
    setPaymentTarget(null);
  };

  return (
    <div className="bills-portal">
      <div className="bp-container">
        {/* Top Bar */}
        <header className="bp-topbar no-print">
          <div>
            <p className="bp-eyebrow">Shree Ganesh Enterprises • Private Accounts Portal</p>
            <h1>Purchase Bills, Tax Invoices &amp; Payment Tracker</h1>
          </div>
          <div className="bp-nav-links">
            <Link href="/workspace" className="bp-btn">
              Workspace Home
            </Link>
            <Link href="/purchase-order" className="bp-btn">
              PO Studio
            </Link>
            <button
              type="button"
              className="bp-btn bp-btn-dark"
              onClick={handleCreateNewTaxInvoice}
            >
              <FilePlus2 size={15} /> Make Tax Invoice ({getNextTaxInvoiceNo(db.taxInvoices)})
            </button>
            <button
              type="button"
              className="bp-btn bp-btn-primary"
              onClick={() => {
                setEditingBill(createBlankPurchaseBill());
                setShowBillModal(true);
              }}
            >
              <Plus size={15} /> Upload Purchase Bill
            </button>
          </div>
        </header>

        {toast && (
          <div
            className="no-print"
            style={{
              background: "#0f172a",
              color: "#fff",
              padding: "9px 14px",
              borderRadius: 9,
              fontSize: 13,
              marginBottom: 14,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Check size={15} /> {toast}
          </div>
        )}

        {/* KPI Cards */}
        <section className="bp-kpi-grid no-print">
          <div className="bp-kpi-card">
            <div className="bp-kpi-label">Purchase Bills ({db.purchaseBills.length})</div>
            <div className="bp-kpi-value">₹ {formatINR(kpis.purchaseTotal)}</div>
            <div className="bp-kpi-sub">
              Payable Pending: <strong>₹ {formatINR(kpis.purchasePending)}</strong>
            </div>
          </div>
          <div className="bp-kpi-card">
            <div className="bp-kpi-label">Tax Invoices ({db.taxInvoices.length})</div>
            <div className="bp-kpi-value">₹ {formatINR(kpis.invoiceTotal)}</div>
            <div className="bp-kpi-sub">
              Receivable Pending: <strong>₹ {formatINR(kpis.invoicePending)}</strong>
            </div>
          </div>
          <div className="bp-kpi-card">
            <div className="bp-kpi-label">GST Input vs Output</div>
            <div className="bp-kpi-value">
              ₹ {formatINR(kpis.invoiceGst - kpis.purchaseGst)}
            </div>
            <div className="bp-kpi-sub">
              Out: ₹ {formatINR(kpis.invoiceGst)} • In: ₹ {formatINR(kpis.purchaseGst)}
            </div>
          </div>
          <div className="bp-kpi-card">
            <div className="bp-kpi-label">Payment Proofs</div>
            <div className="bp-kpi-value">{kpis.screenshotsCount}</div>
            <div className="bp-kpi-sub">Uploaded UTRs &amp; payment screenshots</div>
          </div>
        </section>

        {/* Tabs & Filters */}
        <div className="bp-tabs-bar no-print">
          <div className="bp-tabs">
            <button
              type="button"
              className={`bp-tab ${activeTab === "purchase" ? "active" : ""}`}
              onClick={() => setActiveTab("purchase")}
            >
              <Receipt size={15} /> Purchase Bills
            </button>
            <button
              type="button"
              className={`bp-tab ${activeTab === "invoices" ? "active" : ""}`}
              onClick={() => setActiveTab("invoices")}
            >
              <FileText size={15} /> Tax Invoices (SGE/26-27/...)
            </button>
            <button
              type="button"
              className={`bp-tab ${activeTab === "payments" ? "active" : ""}`}
              onClick={() => setActiveTab("payments")}
            >
              <CreditCard size={15} /> Payments &amp; Screenshots
            </button>
          </div>

          {activeTab !== "invoices" && (
            <div className="bp-filters">
              <input
                className="bp-input"
                placeholder="Search vendor, bill no., site, UTR..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ minWidth: 240 }}
              />
              <select
                className="bp-select"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "all" | PaymentStatus)
                }
              >
                <option value="all">All Status</option>
                <option value="unpaid">Unpaid</option>
                <option value="partial">Partial</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          )}
        </div>

        {/* TAB 1: PURCHASE BILLS */}
        {activeTab === "purchase" && (
          <section className="bp-card">
            <div className="bp-table-wrap">
              <table className="bp-table">
                <thead>
                  <tr>
                    <th>Bill No. &amp; Date</th>
                    <th>Vendor &amp; GSTIN</th>
                    <th>Project / Category</th>
                    <th>Amount (Incl. GST)</th>
                    <th>Bill Upload</th>
                    <th>Payment Status &amp; Proof</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPurchaseBills.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: 28, color: "#64748b" }}>
                        No purchase bills found. Click &quot;Upload Purchase Bill&quot; to add one.
                      </td>
                    </tr>
                  ) : (
                    filteredPurchaseBills.map((bill) => (
                      <tr key={bill.id}>
                        <td>
                          <strong>{bill.billNo || "—"}</strong>
                          <div style={{ fontSize: 11.5, color: "#64748b" }}>
                            {bill.billDate}
                          </div>
                        </td>
                        <td>
                          <strong>{bill.vendorName || "—"}</strong>
                          <div style={{ fontSize: 11.5, color: "#64748b" }}>
                            {bill.vendorGstin || "No GSTIN"}
                          </div>
                        </td>
                        <td>
                          <div>{bill.projectSite || "—"}</div>
                          <div style={{ fontSize: 11.5, color: "#64748b" }}>
                            {bill.category}
                          </div>
                        </td>
                        <td>
                          <strong>₹ {formatINR(bill.totalAmount)}</strong>
                          <div style={{ fontSize: 11.5, color: "#64748b" }}>
                            Base: ₹ {formatINR(bill.taxableAmount)} + {bill.gstPercent}% GST
                          </div>
                        </td>
                        <td>
                          {bill.billFileUrl ? (
                            <button
                              type="button"
                              className="bp-btn"
                              style={{ height: 30, padding: "0 9px", fontSize: 11.5 }}
                              onClick={() =>
                                setPreviewMedia({
                                  title: `Bill: ${bill.billNo} (${bill.vendorName})`,
                                  url: bill.billFileUrl,
                                })
                              }
                            >
                              <ExternalLink size={13} /> View Bill
                            </button>
                          ) : (
                            <span style={{ fontSize: 11.5, color: "#94a3b8" }}>No file</span>
                          )}
                        </td>
                        <td>
                          <span className={`bp-badge ${bill.payment.status}`}>
                            {bill.payment.status}
                          </span>
                          {bill.payment.utrRef && (
                            <div style={{ fontSize: 11.5, color: "#475569", marginTop: 3 }}>
                              UTR: {bill.payment.utrRef}
                            </div>
                          )}
                          {bill.payment.screenshotUrl && (
                            <button
                              type="button"
                              className="bp-btn"
                              style={{
                                height: 24,
                                padding: "0 7px",
                                fontSize: 11,
                                marginTop: 4,
                              }}
                              onClick={() =>
                                setPreviewMedia({
                                  title: `Payment Proof: ${bill.billNo}`,
                                  url: bill.payment.screenshotUrl,
                                })
                              }
                            >
                              <ImageIcon size={12} /> Screenshot
                            </button>
                          )}
                        </td>
                        <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                          <button
                            type="button"
                            className="bp-btn"
                            style={{ height: 30, padding: "0 9px", fontSize: 11.5, marginRight: 6 }}
                            onClick={() =>
                              setPaymentTarget({
                                kind: "purchase",
                                id: bill.id,
                                title: `${bill.vendorName} (${bill.billNo})`,
                                totalAmount: bill.totalAmount,
                                payment: { ...bill.payment },
                              })
                            }
                          >
                            <CreditCard size={13} /> Payment
                          </button>
                          <button
                            type="button"
                            className="bp-btn"
                            style={{ height: 30, padding: "0 9px", fontSize: 11.5, marginRight: 6 }}
                            onClick={() => {
                              setEditingBill(bill);
                              setShowBillModal(true);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="bp-btn bp-btn-danger"
                            style={{ height: 30, padding: "0 8px" }}
                            onClick={() => void deleteRecord("purchase", bill.id)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 2: TAX INVOICES */}
        {activeTab === "invoices" && (
          <>
            <div className="bp-card no-print" style={{ padding: "12px 16px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                  <select
                    className="bp-select"
                    value={selectedInvoice?.id || ""}
                    onChange={(e) => setSelectedInvId(e.target.value)}
                    style={{ minWidth: 260 }}
                  >
                    {db.taxInvoices.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        {inv.invoiceNo} — {inv.buyer.name || "Draft Client"}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="bp-btn"
                    onClick={handleCreateNewTaxInvoice}
                  >
                    <Plus size={14} /> New ({getNextTaxInvoiceNo(db.taxInvoices)})
                  </button>
                  {selectedInvoice && (
                    <button
                      type="button"
                      className="bp-btn"
                      onClick={() =>
                        setPaymentTarget({
                          kind: "invoice",
                          id: selectedInvoice.id,
                          title: `${selectedInvoice.invoiceNo} (${selectedInvoice.buyer.name})`,
                          totalAmount: invTotals?.grandTotal || 0,
                          payment: { ...selectedInvoice.payment },
                        })
                      }
                    >
                      <CreditCard size={14} /> Payment ({selectedInvoice.payment.status.toUpperCase()})
                    </button>
                  )}
                </div>

                {selectedInvoice && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    <button
                      type="button"
                      className="bp-btn"
                      onClick={() => void saveTaxInvoice(selectedInvoice)}
                    >
                      <Save size={14} /> Save Live
                    </button>
                    <button
                      type="button"
                      className="bp-btn bp-btn-dark"
                      onClick={() => window.print()}
                    >
                      <Printer size={14} /> Print A4
                    </button>
                    <button
                      type="button"
                      className="bp-btn bp-btn-primary"
                      onClick={() => void handleDownloadInvoicePdf()}
                      disabled={downloadingPdf}
                    >
                      <Download size={14} /> {downloadingPdf ? "Exporting..." : "Download PDF"}
                    </button>
                    {db.taxInvoices.length > 1 && (
                      <button
                        type="button"
                        className="bp-btn bp-btn-danger"
                        onClick={() => void deleteRecord("invoice", selectedInvoice.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {selectedInvoice && invTotals && (
              <div className="inv-workspace">
                {/* Editor */}
                <aside className="inv-editor no-print">
                  <div className="bp-field" style={{ marginBottom: 10 }}>
                    <label>Tax Invoice No. (Format: SGE/26-27/008)</label>
                    <input
                      className="bp-input"
                      value={selectedInvoice.invoiceNo}
                      onChange={(e) =>
                        void saveTaxInvoice({
                          ...selectedInvoice,
                          invoiceNo: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
                    <div className="bp-field">
                      <label>Invoice Date</label>
                      <input
                        type="date"
                        className="bp-input"
                        value={selectedInvoice.invoiceDate}
                        onChange={(e) =>
                          void saveTaxInvoice({
                            ...selectedInvoice,
                            invoiceDate: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="bp-field">
                      <label>Place of Supply</label>
                      <input
                        className="bp-input"
                        value={selectedInvoice.placeOfSupply}
                        onChange={(e) =>
                          void saveTaxInvoice({
                            ...selectedInvoice,
                            placeOfSupply: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
                    <div className="bp-field">
                      <label>PO Ref No.</label>
                      <input
                        className="bp-input"
                        value={selectedInvoice.poRefNo}
                        onChange={(e) =>
                          void saveTaxInvoice({
                            ...selectedInvoice,
                            poRefNo: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="bp-field">
                      <label>PO Date</label>
                      <input
                        type="date"
                        className="bp-input"
                        value={selectedInvoice.poRefDate}
                        onChange={(e) =>
                          void saveTaxInvoice({
                            ...selectedInvoice,
                            poRefDate: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <hr style={{ border: "none", borderTop: "1px solid #e2e8f0", margin: "12px 0" }} />
                  <p className="bp-eyebrow">Buyer (Bill To)</p>
                  <div className="bp-field" style={{ marginBottom: 8 }}>
                    <label>Client / Company Name</label>
                    <input
                      className="bp-input"
                      value={selectedInvoice.buyer.name}
                      onChange={(e) =>
                        void saveTaxInvoice({
                          ...selectedInvoice,
                          buyer: { ...selectedInvoice.buyer, name: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1.4fr 0.7fr", gap: 8, marginBottom: 8 }}>
                    <div className="bp-field">
                      <label>Buyer GSTIN</label>
                      <input
                        className="bp-input"
                        value={selectedInvoice.buyer.gstin}
                        onChange={(e) =>
                          void saveTaxInvoice({
                            ...selectedInvoice,
                            buyer: { ...selectedInvoice.buyer, gstin: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="bp-field">
                      <label>State Code</label>
                      <input
                        className="bp-input"
                        placeholder="07 / 09"
                        value={selectedInvoice.buyer.stateCode}
                        onChange={(e) =>
                          void saveTaxInvoice({
                            ...selectedInvoice,
                            buyer: { ...selectedInvoice.buyer, stateCode: e.target.value },
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="bp-field" style={{ marginBottom: 12 }}>
                    <label>Buyer Address</label>
                    <textarea
                      rows={2}
                      className="bp-textarea"
                      value={selectedInvoice.buyer.address}
                      onChange={(e) =>
                        void saveTaxInvoice({
                          ...selectedInvoice,
                          buyer: { ...selectedInvoice.buyer, address: e.target.value },
                        })
                      }
                    />
                  </div>

                  <hr style={{ border: "none", borderTop: "1px solid #e2e8f0", margin: "12px 0" }} />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <p className="bp-eyebrow" style={{ margin: 0 }}>Invoice Line Items</p>
                    <button
                      type="button"
                      className="bp-btn"
                      style={{ height: 26, padding: "0 8px", fontSize: 11 }}
                      onClick={() =>
                        void saveTaxInvoice({
                          ...selectedInvoice,
                          items: [
                            ...selectedInvoice.items,
                            {
                              id: `inv-item-${Date.now()}`,
                              description: "Additional Item",
                              hsnSac: "85371000",
                              qty: 1,
                              unit: "NO.",
                              rate: 0,
                              gstPercent: 18,
                            },
                          ],
                        })
                      }
                    >
                      <Plus size={12} /> Add Line
                    </button>
                  </div>

                  {selectedInvoice.items.map((item, idx) => (
                    <div
                      key={item.id}
                      style={{
                        background: "#f8fafc",
                        border: "1px solid #e2e8f0",
                        borderRadius: 8,
                        padding: 8,
                        marginBottom: 8,
                      }}
                    >
                      <div className="bp-field" style={{ marginBottom: 6 }}>
                        <label>Item {idx + 1} Description</label>
                        <textarea
                          rows={2}
                          className="bp-textarea"
                          value={item.description}
                          onChange={(e) => {
                            const next = [...selectedInvoice.items];
                            next[idx] = { ...item, description: e.target.value };
                            void saveTaxInvoice({ ...selectedInvoice, items: next });
                          }}
                        />
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 0.7fr 0.7fr 1fr 0.7fr", gap: 6 }}>
                        <input
                          className="bp-input"
                          placeholder="HSN"
                          value={item.hsnSac}
                          onChange={(e) => {
                            const next = [...selectedInvoice.items];
                            next[idx] = { ...item, hsnSac: e.target.value };
                            void saveTaxInvoice({ ...selectedInvoice, items: next });
                          }}
                        />
                        <input
                          type="number"
                          className="bp-input"
                          placeholder="Qty"
                          value={item.qty}
                          onChange={(e) => {
                            const next = [...selectedInvoice.items];
                            next[idx] = { ...item, qty: Number(e.target.value) };
                            void saveTaxInvoice({ ...selectedInvoice, items: next });
                          }}
                        />
                        <input
                          className="bp-input"
                          placeholder="Unit"
                          value={item.unit}
                          onChange={(e) => {
                            const next = [...selectedInvoice.items];
                            next[idx] = { ...item, unit: e.target.value };
                            void saveTaxInvoice({ ...selectedInvoice, items: next });
                          }}
                        />
                        <input
                          type="number"
                          className="bp-input"
                          placeholder="Rate"
                          value={item.rate}
                          onChange={(e) => {
                            const next = [...selectedInvoice.items];
                            next[idx] = { ...item, rate: Number(e.target.value) };
                            void saveTaxInvoice({ ...selectedInvoice, items: next });
                          }}
                        />
                        <input
                          type="number"
                          className="bp-input"
                          placeholder="GST%"
                          value={item.gstPercent}
                          onChange={(e) => {
                            const next = [...selectedInvoice.items];
                            next[idx] = { ...item, gstPercent: Number(e.target.value) };
                            void saveTaxInvoice({ ...selectedInvoice, items: next });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </aside>

                {/* Live A4 Tax Invoice Sheet */}
                <div className="inv-a4-stage">
                  <div className="inv-a4-page" ref={invSheetRef}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #9f2d20", paddingBottom: 10, marginBottom: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/purchase-order/shreeganeshlogo.jpeg"
                          alt="SGE Logo"
                          style={{ width: 62, height: 62, objectFit: "contain", borderRadius: 8, border: "1px solid #dbe2ea", padding: 3 }}
                        />
                        <div>
                          <div style={{ fontSize: 10, fontWeight: 700, color: "#9f2d20", letterSpacing: "0.1em" }}>
                            FIRE PROTECTION • MEP • TECHNICAL CONSULTANCY
                          </div>
                          <h2 style={{ margin: "2px 0", fontSize: 20, fontWeight: 800 }}>
                            {selectedInvoice.seller.name}
                          </h2>
                          <div style={{ fontSize: 9.5, color: "#475569" }}>
                            GSTIN: <strong>{selectedInvoice.seller.gstin}</strong> • State Code: <strong>{selectedInvoice.seller.stateCode}</strong>
                          </div>
                          <div style={{ fontSize: 9, color: "#64748b" }}>
                            {selectedInvoice.seller.address}
                          </div>
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 20, fontWeight: 800, color: "#0f172a" }}>TAX INVOICE</div>
                        <div style={{ fontSize: 12, fontWeight: 800, color: "#9f2d20", marginTop: 2 }}>
                          {selectedInvoice.invoiceNo}
                        </div>
                        <div style={{ fontSize: 9.5, color: "#475569", marginTop: 2 }}>
                          Date: <strong>{selectedInvoice.invoiceDate}</strong>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 10, marginBottom: 12 }}>
                      <div style={{ border: "1px solid #dbe2ea", borderRadius: 8, padding: "8px 10px" }}>
                        <div style={{ fontSize: 9, fontWeight: 800, color: "#9f2d20", letterSpacing: "0.1em", marginBottom: 4 }}>
                          BILL TO (BUYER)
                        </div>
                        <strong style={{ fontSize: 12 }}>{selectedInvoice.buyer.name || "—"}</strong>
                        <div style={{ fontSize: 9.8, color: "#334155", marginTop: 2 }}>
                          GSTIN: <strong>{selectedInvoice.buyer.gstin || "Unregistered"}</strong> (State: {selectedInvoice.buyer.stateCode || "—"})
                        </div>
                        <div style={{ fontSize: 9.5, color: "#64748b", marginTop: 2 }}>
                          {selectedInvoice.buyer.address || "—"}
                        </div>
                      </div>

                      <div style={{ border: "1px solid #dbe2ea", borderRadius: 8, padding: "8px 10px", background: "#f8fafc", fontSize: 9.8 }}>
                        <div style={{ fontSize: 9, fontWeight: 800, color: "#9f2d20", letterSpacing: "0.1em", marginBottom: 4 }}>
                          INVOICE METADATA
                        </div>
                        <div>PO Ref: <strong>{selectedInvoice.poRefNo || "—"}</strong></div>
                        <div>PO Date: <strong>{selectedInvoice.poRefDate || "—"}</strong></div>
                        <div>Place of Supply: <strong>{selectedInvoice.placeOfSupply || "—"}</strong></div>
                        <div>Tax Type: <strong>{invTotals.isIntraState ? "CGST + SGST (Intra-State)" : "IGST (Inter-State)"}</strong></div>
                      </div>
                    </div>

                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10, marginBottom: 12 }}>
                      <thead>
                        <tr style={{ background: "#1e293b", color: "#fff" }}>
                          <th style={{ padding: "7px 6px", textAlign: "center" }}>S.N.</th>
                          <th style={{ padding: "7px 6px", textAlign: "left" }}>Description of Goods / Services</th>
                          <th style={{ padding: "7px 6px", textAlign: "center" }}>HSN/SAC</th>
                          <th style={{ padding: "7px 6px", textAlign: "center" }}>Qty</th>
                          <th style={{ padding: "7px 6px", textAlign: "center" }}>Unit</th>
                          <th style={{ padding: "7px 6px", textAlign: "right" }}>Rate (₹)</th>
                          <th style={{ padding: "7px 6px", textAlign: "center" }}>GST%</th>
                          <th style={{ padding: "7px 6px", textAlign: "right" }}>Taxable (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedInvoice.items.map((item, i) => {
                          const amt = (Number(item.qty) || 0) * (Number(item.rate) || 0);
                          return (
                            <tr key={item.id} style={{ borderBottom: "1px solid #dbe2ea" }}>
                              <td style={{ padding: "8px 6px", textAlign: "center" }}>{i + 1}</td>
                              <td style={{ padding: "8px 6px" }}>{item.description}</td>
                              <td style={{ padding: "8px 6px", textAlign: "center" }}>{item.hsnSac}</td>
                              <td style={{ padding: "8px 6px", textAlign: "center" }}>{item.qty}</td>
                              <td style={{ padding: "8px 6px", textAlign: "center" }}>{item.unit}</td>
                              <td style={{ padding: "8px 6px", textAlign: "right" }}>{formatINR(item.rate)}</td>
                              <td style={{ padding: "8px 6px", textAlign: "center" }}>{item.gstPercent}%</td>
                              <td style={{ padding: "8px 6px", textAlign: "right", fontWeight: 700 }}>{formatINR(amt)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    <div style={{ display: "grid", gridTemplateColumns: "1.35fr 0.9fr", gap: 10, marginBottom: 12 }}>
                      <div style={{ border: "1px solid #dbe2ea", borderRadius: 8, padding: "8px 10px", fontSize: 9.5 }}>
                        <div style={{ fontSize: 9, fontWeight: 800, color: "#9f2d20", marginBottom: 4 }}>
                          BANK DETAILS &amp; TERMS
                        </div>
                        <div>Bank: <strong>{selectedInvoice.seller.bankName}</strong></div>
                        {selectedInvoice.seller.accountNo && (
                          <div>A/C: <strong>{selectedInvoice.seller.accountNo}</strong> • IFSC: <strong>{selectedInvoice.seller.ifsc}</strong></div>
                        )}
                        <div style={{ marginTop: 6, whiteSpace: "pre-line", color: "#475569" }}>
                          {selectedInvoice.notes}
                        </div>
                      </div>

                      <div style={{ border: "1px solid #dbe2ea", borderRadius: 8, overflow: "hidden", fontSize: 10 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 10px", borderBottom: "1px solid #dbe2ea" }}>
                          <span>Taxable Value</span>
                          <strong>₹ {formatINR(invTotals.taxableTotal)}</strong>
                        </div>
                        {invTotals.isIntraState ? (
                          <>
                            <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 10px", borderBottom: "1px solid #dbe2ea" }}>
                              <span>CGST</span>
                              <strong>₹ {formatINR(invTotals.cgst)}</strong>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 10px", borderBottom: "1px solid #dbe2ea" }}>
                              <span>SGST</span>
                              <strong>₹ {formatINR(invTotals.sgst)}</strong>
                            </div>
                          </>
                        ) : (
                          <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 10px", borderBottom: "1px solid #dbe2ea" }}>
                            <span>IGST</span>
                            <strong>₹ {formatINR(invTotals.igst)}</strong>
                          </div>
                        )}
                        <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 10px", background: "#9f2d20", color: "#fff", fontWeight: 800, fontSize: 11.5 }}>
                          <span>GRAND TOTAL</span>
                          <strong>₹ {formatINR(invTotals.grandTotal)}</strong>
                        </div>
                      </div>
                    </div>

                    <div style={{ border: "1px solid rgba(201,151,56,0.5)", background: "#fdf9f3", borderRadius: 8, padding: "7px 10px", fontSize: 9.8, marginBottom: 14, display: "flex", justifyContent: "space-between" }}>
                      <span>Amount in Words</span>
                      <strong style={{ textTransform: "uppercase" }}>
                        {amountToIndianWords(invTotals.grandTotal)}
                      </strong>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", paddingTop: 10 }}>
                      <div style={{ fontSize: 9, color: "#64748b" }}>
                        Receiver&apos;s Signature &amp; Stamp
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 9.5, fontWeight: 700, marginBottom: 4 }}>
                          For {selectedInvoice.seller.name}
                        </div>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/purchase-order/authorized-signature.png"
                          alt="Authorised Signatory"
                          style={{ height: 42, objectFit: "contain" }}
                        />
                        <div style={{ borderTop: "1px solid #64748b", paddingTop: 3, fontSize: 9, fontWeight: 800 }}>
                          AUTHORISED SIGNATORY
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* TAB 3: PAYMENTS & SCREENSHOTS */}
        {activeTab === "payments" && (
          <section className="bp-card">
            <div className="bp-table-wrap">
              <table className="bp-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Bill / Invoice No.</th>
                    <th>Party</th>
                    <th>Total (₹)</th>
                    <th>Paid (₹)</th>
                    <th>Status &amp; Mode</th>
                    <th>UTR / Date</th>
                    <th>Payment Screenshot</th>
                    <th style={{ textAlign: "right" }}>Update</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentLedgerRows.map((row) => (
                    <tr key={`${row.kind}-${row.id}`}>
                      <td>
                        <strong style={{ fontSize: 11, textTransform: "uppercase", color: row.kind === "invoice" ? "#1d4ed8" : "#9f2d20" }}>
                          {row.kind === "invoice" ? "Tax Invoice" : "Purchase Bill"}
                        </strong>
                      </td>
                      <td><strong>{row.refNo}</strong></td>
                      <td>{row.party}</td>
                      <td>₹ {formatINR(row.totalAmount)}</td>
                      <td>
                        ₹ {formatINR(row.payment.status === "paid" ? row.totalAmount : row.payment.paidAmount)}
                      </td>
                      <td>
                        <span className={`bp-badge ${row.payment.status}`}>
                          {row.payment.status}
                        </span>
                        <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                          {row.payment.paymentMode}
                        </div>
                      </td>
                      <td>
                        <div>{row.payment.utrRef || "—"}</div>
                        <div style={{ fontSize: 11, color: "#64748b" }}>
                          {row.payment.paymentDate || "—"}
                        </div>
                      </td>
                      <td>
                        {row.payment.screenshotUrl ? (
                          <button
                            type="button"
                            className="bp-btn"
                            style={{ height: 28, padding: "0 8px", fontSize: 11 }}
                            onClick={() =>
                              setPreviewMedia({
                                title: `Payment Proof — ${row.refNo}`,
                                url: row.payment.screenshotUrl,
                              })
                            }
                          >
                            <ImageIcon size={13} /> View Proof
                          </button>
                        ) : (
                          <span style={{ fontSize: 11.5, color: "#94a3b8" }}>Pending upload</span>
                        )}
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <button
                          type="button"
                          className="bp-btn"
                          style={{ height: 28, padding: "0 10px", fontSize: 11.5 }}
                          onClick={() =>
                            setPaymentTarget({
                              kind: row.kind,
                              id: row.id,
                              title: `${row.party} (${row.refNo})`,
                              totalAmount: row.totalAmount,
                              payment: { ...row.payment },
                            })
                          }
                        >
                          Update / Upload
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {/* MODAL: ADD / EDIT PURCHASE BILL */}
      {showBillModal && (
        <div className="bp-modal-backdrop no-print">
          <div className="bp-modal">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h2 style={{ margin: 0, fontSize: 17 }}>Upload / Edit Purchase Bill</h2>
              <button type="button" className="bp-btn" onClick={() => setShowBillModal(false)}>
                <X size={15} />
              </button>
            </div>

            <div className="bp-form-grid" style={{ marginBottom: 12 }}>
              <div className="bp-field">
                <label>Vendor Name *</label>
                <input
                  className="bp-input"
                  value={editingBill.vendorName}
                  onChange={(e) => setEditingBill({ ...editingBill, vendorName: e.target.value })}
                />
              </div>
              <div className="bp-field">
                <label>Vendor GSTIN</label>
                <input
                  className="bp-input"
                  value={editingBill.vendorGstin}
                  onChange={(e) => setEditingBill({ ...editingBill, vendorGstin: e.target.value })}
                />
              </div>
              <div className="bp-field">
                <label>Bill / Invoice No. *</label>
                <input
                  className="bp-input"
                  value={editingBill.billNo}
                  onChange={(e) => setEditingBill({ ...editingBill, billNo: e.target.value })}
                />
              </div>
              <div className="bp-field">
                <label>Bill Date</label>
                <input
                  type="date"
                  className="bp-input"
                  value={editingBill.billDate}
                  onChange={(e) => setEditingBill({ ...editingBill, billDate: e.target.value })}
                />
              </div>
              <div className="bp-field">
                <label>Project / Site</label>
                <input
                  className="bp-input"
                  value={editingBill.projectSite}
                  onChange={(e) => setEditingBill({ ...editingBill, projectSite: e.target.value })}
                />
              </div>
              <div className="bp-field">
                <label>Category</label>
                <select
                  className="bp-select"
                  value={editingBill.category}
                  onChange={(e) => setEditingBill({ ...editingBill, category: e.target.value })}
                >
                  <option>Control Panel</option>
                  <option>Material</option>
                  <option>Pipes &amp; Fittings</option>
                  <option>Pumps</option>
                  <option>Electrical</option>
                  <option>Subcontract / Labour</option>
                  <option>Freight</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="bp-field">
                <label>Taxable Amount (₹)</label>
                <input
                  type="number"
                  className="bp-input"
                  value={editingBill.taxableAmount}
                  onChange={(e) =>
                    setEditingBill({ ...editingBill, taxableAmount: Number(e.target.value) })
                  }
                />
              </div>
              <div className="bp-field">
                <label>GST %</label>
                <select
                  className="bp-select"
                  value={editingBill.gstPercent}
                  onChange={(e) =>
                    setEditingBill({ ...editingBill, gstPercent: Number(e.target.value) })
                  }
                >
                  <option value={0}>0%</option>
                  <option value={5}>5%</option>
                  <option value={12}>12%</option>
                  <option value={18}>18%</option>
                  <option value={28}>28%</option>
                </select>
              </div>
              <div className="bp-field">
                <label>Total (Auto)</label>
                <input
                  className="bp-input"
                  readOnly
                  value={`₹ ${formatINR(
                    (Number(editingBill.taxableAmount) || 0) *
                      (1 + (Number(editingBill.gstPercent) || 0) / 100)
                  )}`}
                />
              </div>
            </div>

            <div className="bp-field" style={{ marginBottom: 12 }}>
              <label>Upload Bill PDF / Photo</label>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <label className="bp-btn" style={{ cursor: "pointer" }}>
                  <Upload size={14} /> {uploadingFile ? "Uploading..." : "Choose Bill File"}
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    hidden
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const uploaded = await uploadFileToServer(file);
                      if (uploaded) {
                        setEditingBill({
                          ...editingBill,
                          billFileUrl: uploaded.url,
                          billFileName: uploaded.fileName,
                        });
                      }
                    }}
                  />
                </label>
                <span style={{ fontSize: 12, color: "#64748b" }}>
                  {editingBill.billFileName || "No file chosen (max 8 MB)"}
                </span>
              </div>
            </div>

            <div className="bp-field" style={{ marginBottom: 16 }}>
              <label>Notes</label>
              <textarea
                rows={2}
                className="bp-textarea"
                value={editingBill.notes}
                onChange={(e) => setEditingBill({ ...editingBill, notes: e.target.value })}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="bp-btn" onClick={() => setShowBillModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="bp-btn bp-btn-primary"
                onClick={async () => {
                  await savePurchaseBill(editingBill);
                  setShowBillModal(false);
                }}
              >
                <Save size={14} /> Save Purchase Bill
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: UPDATE PAYMENT STATUS & UPLOAD SCREENSHOT */}
      {paymentTarget && (
        <div className="bp-modal-backdrop no-print">
          <div className="bp-modal">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 17 }}>Update Payment &amp; Screenshot</h2>
                <div style={{ fontSize: 12.5, color: "#64748b" }}>
                  {paymentTarget.title} • Total: ₹ {formatINR(paymentTarget.totalAmount)}
                </div>
              </div>
              <button type="button" className="bp-btn" onClick={() => setPaymentTarget(null)}>
                <X size={15} />
              </button>
            </div>

            <div className="bp-form-grid" style={{ marginBottom: 12 }}>
              <div className="bp-field">
                <label>Payment Status</label>
                <select
                  className="bp-select"
                  value={paymentTarget.payment.status}
                  onChange={(e) => {
                    const status = e.target.value as PaymentStatus;
                    setPaymentTarget({
                      ...paymentTarget,
                      payment: {
                        ...paymentTarget.payment,
                        status,
                        paidAmount:
                          status === "paid"
                            ? paymentTarget.totalAmount
                            : status === "unpaid"
                            ? 0
                            : paymentTarget.payment.paidAmount,
                      },
                    });
                  }}
                >
                  <option value="unpaid">Unpaid</option>
                  <option value="partial">Partial</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
              <div className="bp-field">
                <label>Paid Amount (₹)</label>
                <input
                  type="number"
                  className="bp-input"
                  value={paymentTarget.payment.paidAmount}
                  onChange={(e) =>
                    setPaymentTarget({
                      ...paymentTarget,
                      payment: {
                        ...paymentTarget.payment,
                        paidAmount: Number(e.target.value),
                      },
                    })
                  }
                />
              </div>
              <div className="bp-field">
                <label>Payment Date</label>
                <input
                  type="date"
                  className="bp-input"
                  value={paymentTarget.payment.paymentDate}
                  onChange={(e) =>
                    setPaymentTarget({
                      ...paymentTarget,
                      payment: {
                        ...paymentTarget.payment,
                        paymentDate: e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div className="bp-field">
                <label>Payment Mode</label>
                <select
                  className="bp-select"
                  value={paymentTarget.payment.paymentMode}
                  onChange={(e) =>
                    setPaymentTarget({
                      ...paymentTarget,
                      payment: {
                        ...paymentTarget.payment,
                        paymentMode: e.target.value as PaymentMode,
                      },
                    })
                  }
                >
                  <option>NEFT/RTGS</option>
                  <option>UPI</option>
                  <option>IMPS</option>
                  <option>Cheque</option>
                  <option>Cash</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="bp-field" style={{ gridColumn: "span 2" }}>
                <label>UTR / Transaction Ref No.</label>
                <input
                  className="bp-input"
                  placeholder="e.g. UTR33291048291"
                  value={paymentTarget.payment.utrRef}
                  onChange={(e) =>
                    setPaymentTarget({
                      ...paymentTarget,
                      payment: {
                        ...paymentTarget.payment,
                        utrRef: e.target.value,
                      },
                    })
                  }
                />
              </div>
            </div>

            <div className="bp-field" style={{ marginBottom: 12 }}>
              <label>Upload Payment Screenshot (UPI / Bank Receipt / PDF)</label>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <label className="bp-btn" style={{ cursor: "pointer" }}>
                  <Upload size={14} /> {uploadingFile ? "Uploading..." : "Upload Screenshot"}
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    hidden
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const uploaded = await uploadFileToServer(file);
                      if (uploaded) {
                        setPaymentTarget({
                          ...paymentTarget,
                          payment: {
                            ...paymentTarget.payment,
                            screenshotUrl: uploaded.url,
                            screenshotName: uploaded.fileName,
                          },
                        });
                      }
                    }}
                  />
                </label>
                <span style={{ fontSize: 12, color: "#64748b" }}>
                  {paymentTarget.payment.screenshotName || "No screenshot uploaded"}
                </span>
              </div>
              {paymentTarget.payment.screenshotUrl &&
                !paymentTarget.payment.screenshotUrl.endsWith(".pdf") && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={paymentTarget.payment.screenshotUrl}
                    alt="Payment screenshot preview"
                    style={{
                      marginTop: 8,
                      maxHeight: 180,
                      objectFit: "contain",
                      borderRadius: 8,
                      border: "1px solid #cbd5e1",
                    }}
                  />
                )}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="bp-btn" onClick={() => setPaymentTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="bp-btn bp-btn-primary"
                onClick={() => void savePaymentUpdate()}
              >
                <Save size={14} /> Save Payment Status
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: MEDIA LIGHTBOX */}
      {previewMedia && (
        <div
          className="bp-modal-backdrop no-print"
          onClick={() => setPreviewMedia(null)}
        >
          <div className="bp-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <strong style={{ fontSize: 15 }}>{previewMedia.title}</strong>
              <button type="button" className="bp-btn" onClick={() => setPreviewMedia(null)}>
                <X size={15} />
              </button>
            </div>
            {previewMedia.url.includes("application/pdf") ||
            previewMedia.url.toLowerCase().endsWith(".pdf") ? (
              <iframe
                src={previewMedia.url}
                title={previewMedia.title}
                style={{ width: "100%", height: "70vh", border: "1px solid #cbd5e1", borderRadius: 8 }}
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={previewMedia.url}
                alt={previewMedia.title}
                style={{ width: "100%", maxHeight: "72vh", objectFit: "contain", borderRadius: 8 }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
