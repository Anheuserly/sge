"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Check,
  ClipboardList,
  FolderOpen,
  Plus,
  Save,
} from "lucide-react";
import { formatINR } from "@/lib/purchase-order-types";
import type { ProjectRecord } from "@/lib/companyProjects";
import type {
  SseProjectWorkOrder,
  SseWorkspaceDb,
} from "@/lib/ssengineers-store";

export default function SSEngineersWorkspace({
  initialDb,
  ssePortfolioProjects,
}: {
  initialDb: SseWorkspaceDb;
  ssePortfolioProjects: ProjectRecord[];
}) {
  const [db, setDb] = useState<SseWorkspaceDb>(initialDb);
  const [selectedWoId, setSelectedWoId] = useState<string>(
    initialDb.workOrders[0]?.id || ""
  );
  const [toast, setToast] = useState("");
  const [saving, setSaving] = useState(false);

  const selectedWo = useMemo(
    () => db.workOrders.find((w) => w.id === selectedWoId) || db.workOrders[0] || null,
    [db.workOrders, selectedWoId]
  );

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const saveWo = async (wo: SseProjectWorkOrder) => {
    setSaving(true);
    setDb((prev) => ({
      ...prev,
      workOrders: prev.workOrders.some((w) => w.id === wo.id)
        ? prev.workOrders.map((w) => (w.id === wo.id ? wo : w))
        : [wo, ...prev.workOrders],
    }));
    try {
      const res = await fetch("/api/workspace/ssengineers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(wo),
      });
      if (res.ok) notify(`Saved ${wo.workOrderNo} (${wo.projectName})`);
    } catch {
      notify("Saved in browser session.");
    } finally {
      setSaving(false);
    }
  };

  const handleNewWorkOrder = () => {
    const projectName = window.prompt("Enter Project Name (e.g. DLF CyberHub Fitout):");
    if (!projectName) return;
    const workOrderNo = window.prompt("Enter Work Order / PO No.:", "WO-NEW-001") || "WO-NEW-001";
    const clientName = window.prompt("Enter Client Name:", "Nambi Buildwell Limited") || "Client";
    const fresh: SseProjectWorkOrder = {
      id: `wo-${Date.now()}`,
      projectName: projectName.trim(),
      clientName: clientName.trim(),
      clientGstin: "",
      workOrderNo: workOrderNo.trim(),
      orderDate: new Date().toISOString().slice(0, 10),
      deliveryDate: "",
      location: "",
      netValue: 0,
      igstAmount: 0,
      totalValue: 0,
      status: "OPEN",
      paymentTerms: "Standard RA Billing",
      sitePhotosFolder: `/public/projects/${projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}/site-photos`,
      notes: "",
      boqItems: [],
      updatedAt: new Date().toISOString(),
    };
    setSelectedWoId(fresh.id);
    void saveWo(fresh);
  };

  const executedMetrics = useMemo(() => {
    if (!selectedWo) return { executedNet: 0, pct: 0 };
    const executedNet = selectedWo.boqItems.reduce(
      (sum, item) => sum + (Number(item.executedQty) || 0) * (Number(item.rate) || 0),
      0
    );
    const pct =
      selectedWo.netValue > 0
        ? Math.min(100, Math.round((executedNet / selectedWo.netValue) * 100))
        : 0;
    return { executedNet, pct };
  }, [selectedWo]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f1f5f9",
        color: "#0f172a",
        padding: "22px 24px 52px",
        fontFamily: "var(--font-body), Inter, -apple-system, sans-serif",
      }}
    >
      <div style={{ maxWidth: 1380, margin: "0 auto" }}>
        {/* Header */}
        <header
          style={{
            background: "#ffffff",
            border: "1px solid #dbe2ea",
            borderRadius: 16,
            padding: "18px 22px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
            marginBottom: 18,
            boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "#9f2d20",
              }}
            >
              S S Engineers &amp; Consultants • Entity Operations Workspace
            </div>
            <h1 style={{ margin: "4px 0 4px", fontSize: 22, fontWeight: 800 }}>
              {db.company.name}
            </h1>
            <div style={{ fontSize: 12.5, color: "#475569" }}>
              GSTIN: <strong>{db.company.gstin}</strong> • PAN:{" "}
              <strong>{db.company.pan}</strong> • Supplier Code:{" "}
              <strong>{db.company.supplierCode}</strong> • {db.company.address}
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <Link href="/workspace" style={btnStyle("#ffffff", "#1e293b", true)}>
              ← Workspace Home
            </Link>
            <Link href="/workspace/bills" style={btnStyle("#142234", "#ffffff", false)}>
              Bills &amp; Tax Invoices
            </Link>
            <button
              type="button"
              onClick={handleNewWorkOrder}
              style={btnStyle("#9f2d20", "#ffffff", false)}
            >
              <Plus size={15} /> Add Work Order
            </button>
          </div>
        </header>

        {toast && (
          <div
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

        {/* Active Work Orders Selector */}
        <section
          style={{
            background: "#ffffff",
            border: "1px solid #dbe2ea",
            borderRadius: 14,
            padding: "16px 18px",
            marginBottom: 18,
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              marginBottom: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <ClipboardList size={19} color="#9f2d20" />
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>
                Active SSE Work Orders &amp; BOQ Execution
              </h2>
            </div>

            <select
              value={selectedWo?.id || ""}
              onChange={(e) => setSelectedWoId(e.target.value)}
              style={{
                height: 36,
                border: "1px solid #cbd5e1",
                borderRadius: 8,
                padding: "0 10px",
                fontSize: 13,
                fontWeight: 600,
                minWidth: 300,
              }}
            >
              {db.workOrders.map((wo) => (
                <option key={wo.id} value={wo.id}>
                  WO {wo.workOrderNo} — {wo.projectName}
                </option>
              ))}
            </select>
          </div>

          {selectedWo && (
            <>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <div style={infoCardStyle}>
                  <div style={infoLabelStyle}>Client &amp; GSTIN</div>
                  <div style={infoValStyle}>{selectedWo.clientName}</div>
                  <div style={infoSubStyle}>{selectedWo.clientGstin || "—"}</div>
                </div>
                <div style={infoCardStyle}>
                  <div style={infoLabelStyle}>Order Sum (Incl. 18% IGST)</div>
                  <div style={infoValStyle}>₹ {formatINR(selectedWo.totalValue)}</div>
                  <div style={infoSubStyle}>Net: ₹ {formatINR(selectedWo.netValue)}</div>
                </div>
                <div style={infoCardStyle}>
                  <div style={infoLabelStyle}>Execution Progress</div>
                  <div style={infoValStyle}>{executedMetrics.pct}% Executed</div>
                  <div style={infoSubStyle}>
                    Done Net: ₹ {formatINR(executedMetrics.executedNet)}
                  </div>
                </div>
                <div style={infoCardStyle}>
                  <div style={infoLabelStyle}>Status &amp; Site Photos Folder</div>
                  <select
                    value={selectedWo.status}
                    onChange={(e) =>
                      void saveWo({
                        ...selectedWo,
                        status: e.target.value as SseProjectWorkOrder["status"],
                      })
                    }
                    style={{
                      height: 30,
                      borderRadius: 6,
                      border: "1px solid #cbd5e1",
                      fontSize: 12,
                      fontWeight: 700,
                      marginTop: 2,
                    }}
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="IN PROGRESS">IN PROGRESS</option>
                    <option value="RA BILLING">RA BILLING</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                  <div
                    style={{
                      ...infoSubStyle,
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                      marginTop: 4,
                    }}
                  >
                    <FolderOpen size={12} /> {selectedWo.sitePhotosFolder}
                  </div>
                </div>
              </div>

              <div
                style={{
                  background: "#fdf9f3",
                  border: "1px solid rgba(201,151,56,0.45)",
                  borderRadius: 8,
                  padding: "8px 12px",
                  fontSize: 12.5,
                  marginBottom: 14,
                  display: "flex",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                <span>
                  <strong>Payment Terms:</strong> {selectedWo.paymentTerms}
                </span>
                <span>
                  <strong>Target Delivery:</strong> {selectedWo.deliveryDate || "—"}
                </span>
              </div>

              {/* BOQ Items Table */}
              {selectedWo.boqItems.length > 0 && (
                <div style={{ overflowX: "auto" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    <strong style={{ fontSize: 13 }}>
                      Work Order Schedule of Items ({selectedWo.boqItems.length} Lines)
                    </strong>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void saveWo(selectedWo)}
                      style={btnStyle("#142234", "#ffffff", false)}
                    >
                      <Save size={14} /> {saving ? "Saving..." : "Save Execution Progress"}
                    </button>
                  </div>

                  <table
                    style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}
                  >
                    <thead>
                      <tr style={{ background: "#f8fafc", textAlign: "left" }}>
                        <th style={thStyle}>S.No</th>
                        <th style={thStyle}>Work Description</th>
                        <th style={thStyle}>Approved Make</th>
                        <th style={thStyle}>WO Qty</th>
                        <th style={thStyle}>Executed Qty</th>
                        <th style={thStyle}>UOM</th>
                        <th style={thStyle}>Rate (₹)</th>
                        <th style={thStyle}>WO Total (₹)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedWo.boqItems.map((item, idx) => (
                        <tr key={item.sno} style={{ borderBottom: "1px solid #eef2f6" }}>
                          <td style={tdStyle}>
                            <strong>{item.sno}</strong>
                          </td>
                          <td style={tdStyle}>{item.description}</td>
                          <td style={{ ...tdStyle, color: "#475569" }}>{item.make}</td>
                          <td style={tdStyle}>{item.qty}</td>
                          <td style={tdStyle}>
                            <input
                              type="number"
                              min={0}
                              max={item.qty}
                              value={item.executedQty}
                              onChange={(e) => {
                                const nextItems = [...selectedWo.boqItems];
                                nextItems[idx] = {
                                  ...item,
                                  executedQty: Number(e.target.value),
                                };
                                setDb((prev) => ({
                                  ...prev,
                                  workOrders: prev.workOrders.map((w) =>
                                    w.id === selectedWo.id
                                      ? { ...selectedWo, boqItems: nextItems }
                                      : w
                                  ),
                                }));
                              }}
                              style={{
                                width: 72,
                                height: 28,
                                border: "1px solid #cbd5e1",
                                borderRadius: 6,
                                padding: "0 6px",
                                fontSize: 12,
                              }}
                            />
                          </td>
                          <td style={tdStyle}>{item.uom}</td>
                          <td style={tdStyle}>₹ {formatINR(item.rate)}</td>
                          <td style={{ ...tdStyle, fontWeight: 700 }}>
                            ₹ {formatINR(item.qty * item.rate)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </section>

        {/* Historical & Active SSE Portfolio Projects */}
        <section
          style={{
            background: "#ffffff",
            border: "1px solid #dbe2ea",
            borderRadius: 14,
            padding: "16px 18px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <Building2 size={18} color="#9f2d20" />
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>
              S S Engineers Portfolio Projects ({ssePortfolioProjects.length})
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: 12,
            }}
          >
            {ssePortfolioProjects.map((proj) => (
              <div
                key={proj.id}
                style={{
                  border: "1px solid #e2e8f0",
                  borderRadius: 10,
                  padding: "12px 14px",
                  background: "#f8fafc",
                }}
              >
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 800,
                    color: proj.status === "In Progress" ? "#9f2d20" : "#047857",
                    textTransform: "uppercase",
                  }}
                >
                  {proj.status} • ₹{proj.costInLacs} Lacs
                </div>
                <strong style={{ display: "block", fontSize: 14, marginTop: 3 }}>
                  {proj.name}
                </strong>
                <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>
                  {proj.client}
                </div>
                <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 2 }}>
                  {proj.location}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

const btnStyle = (
  bg: string,
  color: string,
  bordered: boolean
): React.CSSProperties => ({
  height: 36,
  padding: "0 13px",
  borderRadius: 8,
  border: bordered ? "1px solid #cbd5e1" : "none",
  background: bg,
  color,
  fontSize: 12.5,
  fontWeight: 700,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  textDecoration: "none",
});

const infoCardStyle: React.CSSProperties = {
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: 10,
  padding: "10px 12px",
};

const infoLabelStyle: React.CSSProperties = {
  fontSize: 10.5,
  fontWeight: 700,
  textTransform: "uppercase",
  color: "#64748b",
};

const infoValStyle: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 800,
  color: "#142234",
  marginTop: 2,
};

const infoSubStyle: React.CSSProperties = {
  fontSize: 11.5,
  color: "#475569",
  marginTop: 2,
};

const thStyle: React.CSSProperties = {
  padding: "9px 8px",
  fontSize: 11,
  fontWeight: 800,
  textTransform: "uppercase",
  color: "#475569",
  borderBottom: "1px solid #dbe2ea",
};

const tdStyle: React.CSSProperties = {
  padding: "8px 8px",
  verticalAlign: "middle",
};
