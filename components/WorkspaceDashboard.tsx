"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Calculator,
  Check,
  CreditCard,
  FileSpreadsheet,
  FileText,
  LogOut,
  Plus,
  Receipt,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { formatINR } from "@/lib/purchase-order-types";
import {
  ALL_MODULE_PERMISSIONS,
  ROLE_LABELS,
  ROLE_PERMISSIONS,
  type SgeModulePermission,
  type SgeRole,
  type TeamMemberAccess,
} from "@/lib/workspace-rbac-types";

interface WorkspaceDashboardProps {
  user: {
    name: string;
    email: string;
  };
  access: {
    role: SgeRole;
    permissions: SgeModulePermission[];
    isOwner: boolean;
  };
  stats: {
    purchaseCount: number;
    purchaseTotal: number;
    purchasePending: number;
    invoiceCount: number;
    invoiceTotal: number;
    invoicePending: number;
    poCount: number;
  };
  initialTeam: TeamMemberAccess[];
  businessName: string;
  businessUnavailable: boolean;
}

export default function WorkspaceDashboard({
  user,
  access,
  stats,
  initialTeam,
  businessName,
  businessUnavailable,
}: WorkspaceDashboardProps) {
  const [team, setTeam] = useState<TeamMemberAccess[]>(initialTeam);
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState<SgeRole>("ca");
  const [newPerms, setNewPerms] = useState<SgeModulePermission[]>(ROLE_PERMISSIONS.ca);
  const [savingTeam, setSavingTeam] = useState(false);
  const [toast, setToast] = useState("");

  const hasPerm = (perm: SgeModulePermission) =>
    access.isOwner || access.permissions.includes(perm);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.includes("@")) return;
    setSavingTeam(true);
    try {
      const res = await fetch("/api/workspace/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newEmail.trim(),
          name: newName.trim() || newEmail.split("@")[0],
          role: newRole,
          permissions: newPerms,
          active: true,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        members?: TeamMemberAccess[];
        error?: string;
      };
      if (res.ok && json.members) {
        setTeam(json.members);
        setNewEmail("");
        setNewName("");
        notify(`Updated role for ${newEmail.trim()}`);
      } else {
        notify(json.error || "Failed to update team.");
      }
    } catch {
      notify("Failed to update team.");
    } finally {
      setSavingTeam(false);
    }
  };

  const handleChangeRole = async (member: TeamMemberAccess, role: SgeRole) => {
    try {
      const res = await fetch("/api/workspace/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: member.email,
          name: member.name,
          role,
          permissions: ROLE_PERMISSIONS[role],
          active: member.active,
        }),
      });
      const json = (await res.json()) as { members?: TeamMemberAccess[] };
      if (res.ok && json.members) {
        setTeam(json.members);
        notify(`Changed ${member.email} to ${ROLE_LABELS[role]}`);
      }
    } catch {
      notify("Failed to change role.");
    }
  };

  const handleToggleMemberPerm = async (
    member: TeamMemberAccess,
    perm: SgeModulePermission
  ) => {
    const has = member.permissions.includes(perm);
    const nextPerms = has
      ? member.permissions.filter((p) => p !== perm)
      : [...member.permissions, perm];
    try {
      const res = await fetch("/api/workspace/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: member.email,
          name: member.name,
          role: member.role,
          permissions: nextPerms,
          active: member.active,
        }),
      });
      const json = (await res.json()) as { members?: TeamMemberAccess[] };
      if (res.ok && json.members) {
        setTeam(json.members);
        notify(`Updated permissions for ${member.email}`);
      }
    } catch {
      notify("Failed to update permissions.");
    }
  };

  const handleRemoveMember = async (email: string) => {
    if (!window.confirm(`Remove ${email} from SGE workspace?`)) return;
    try {
      const res = await fetch(
        `/api/workspace/team?email=${encodeURIComponent(email)}`,
        { method: "DELETE" }
      );
      const json = (await res.json()) as { members?: TeamMemberAccess[] };
      if (res.ok && json.members) {
        setTeam(json.members);
        notify(`Removed ${email}`);
      }
    } catch {
      notify("Failed to remove member.");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f1f5f9",
        color: "#0f172a",
        padding: "24px 24px 56px",
        fontFamily: "var(--font-body), Inter, -apple-system, sans-serif",
      }}
    >
      <div style={{ maxWidth: 1340, margin: "0 auto" }}>
        {/* Top Workspace Header */}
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
            gap: 16,
            marginBottom: 20,
            boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/purchase-order/shreeganeshlogo.jpeg"
              alt="SGE"
              style={{
                width: 52,
                height: 52,
                objectFit: "contain",
                borderRadius: 10,
                border: "1px solid #e2e8f0",
                padding: 4,
              }}
            />
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  flexWrap: "wrap",
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "#9f2d20",
                  }}
                >
                  {businessName} • Private Operations Portal
                </span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    padding: "3px 10px",
                    borderRadius: 999,
                    background: access.isOwner ? "#fef3c7" : "#e0f2fe",
                    color: access.isOwner ? "#92400e" : "#075985",
                    border: access.isOwner
                      ? "1px solid #f59e0b"
                      : "1px solid #7dd3fc",
                    textTransform: "uppercase",
                  }}
                >
                  {access.role.replace("_", " ")}
                  {access.isOwner ? " • FULL ACCESS" : ""}
                </span>
              </div>
              <h1 style={{ margin: "4px 0 2px", fontSize: 22, fontWeight: 800 }}>
                Welcome, {user.name}
              </h1>
              <div style={{ fontSize: 12.5, color: "#64748b" }}>{user.email}</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {businessUnavailable && (
              <span
                style={{
                  fontSize: 11.5,
                  color: "#b45309",
                  background: "#fffbeb",
                  padding: "6px 10px",
                  borderRadius: 8,
                  border: "1px solid #fde68a",
                }}
              >
                Central directory sync paused (using SGE role rules)
              </span>
            )}
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                style={{
                  height: 38,
                  padding: "0 14px",
                  borderRadius: 9,
                  border: "none",
                  background: "#9f2d20",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <LogOut size={15} /> Sign out
              </button>
            </form>
          </div>
        </header>

        {toast && (
          <div
            style={{
              background: "#0f172a",
              color: "#ffffff",
              padding: "10px 14px",
              borderRadius: 10,
              fontSize: 13,
              marginBottom: 16,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Check size={15} /> {toast}
          </div>
        )}

        {/* Live KPI Strip */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 14,
            marginBottom: 22,
          }}
        >
          <div style={kpiCardStyle}>
            <div style={kpiLabelStyle}>Purchase Bills ({stats.purchaseCount})</div>
            <div style={kpiValStyle}>₹ {formatINR(stats.purchaseTotal)}</div>
            <div style={kpiSubStyle}>Pending Payable: ₹ {formatINR(stats.purchasePending)}</div>
          </div>
          <div style={kpiCardStyle}>
            <div style={kpiLabelStyle}>Tax Invoices ({stats.invoiceCount})</div>
            <div style={kpiValStyle}>₹ {formatINR(stats.invoiceTotal)}</div>
            <div style={kpiSubStyle}>Pending Receivable: ₹ {formatINR(stats.invoicePending)}</div>
          </div>
          <div style={kpiCardStyle}>
            <div style={kpiLabelStyle}>Purchase Orders</div>
            <div style={kpiValStyle}>{stats.poCount} Active</div>
            <div style={kpiSubStyle}>Live editable A4 POs &amp; share links</div>
          </div>
          <div style={kpiCardStyle}>
            <div style={kpiLabelStyle}>Authorized Team</div>
            <div style={kpiValStyle}>{team.length} Members</div>
            <div style={kpiSubStyle}>Role-based module access</div>
          </div>
        </section>

        {/* Operations Modules Grid */}
        <h2 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 12px", color: "#142234" }}>
          Operations &amp; Accounts Modules
        </h2>
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 14,
            marginBottom: 24,
          }}
        >
          {hasPerm("purchase_bills") && (
            <Link href="/workspace/bills" style={moduleCardStyle}>
              <div style={iconBoxStyle("#9f2d20")}>
                <Receipt size={20} />
              </div>
              <h3 style={moduleTitleStyle}>Purchase Bills &amp; Uploads</h3>
              <p style={moduleDescStyle}>
                Upload vendor bills (PDF/Photo), track GST input, project/site allocation, and due dates.
              </p>
              <span style={moduleCtaStyle("#9f2d20")}>Open Purchase Bills →</span>
            </Link>
          )}

          {hasPerm("tax_invoices") && (
            <Link href="/workspace/bills" style={moduleCardStyle}>
              <div style={iconBoxStyle("#142234")}>
                <FileText size={20} />
              </div>
              <h3 style={moduleTitleStyle}>Tax Invoice Maker (SGE/26-27/008)</h3>
              <p style={moduleDescStyle}>
                Generate GST Tax Invoices with auto CGST+SGST / IGST, HSN codes, A4 Print &amp; PDF download.
              </p>
              <span style={moduleCtaStyle("#142234")}>Create Tax Invoice →</span>
            </Link>
          )}

          {hasPerm("payments") && (
            <Link href="/workspace/bills" style={moduleCardStyle}>
              <div style={iconBoxStyle("#047857")}>
                <CreditCard size={20} />
              </div>
              <h3 style={moduleTitleStyle}>Payment Status &amp; Screenshots</h3>
              <p style={moduleDescStyle}>
                Update Paid / Partial / Unpaid status, record UTRs, and attach UPI/NEFT payment screenshots.
              </p>
              <span style={moduleCtaStyle("#047857")}>Open Payment Ledger →</span>
            </Link>
          )}

          {hasPerm("purchase_orders") && (
            <Link href="/purchase-order" style={moduleCardStyle}>
              <div style={iconBoxStyle("#b45309")}>
                <FileSpreadsheet size={20} />
              </div>
              <h3 style={moduleTitleStyle}>Purchase Order Studio</h3>
              <p style={moduleDescStyle}>
                Edit POs live, manage multiple PO files, copy shareable links, and print/export A4 PDFs.
              </p>
              <span style={moduleCtaStyle("#b45309")}>Open PO Studio →</span>
            </Link>
          )}

          {hasPerm("projects") && (
            <Link href="/workspace/ssengineers" style={moduleCardStyle}>
              <div style={iconBoxStyle("#7c3aed")}>
                <Building2 size={20} />
              </div>
              <h3 style={moduleTitleStyle}>S S Engineers (SSE) Workspace</h3>
              <p style={moduleDescStyle}>
                Manage SSE Work Orders (IKEA Store Saket WO 3400001192), BOQ execution &amp; RA billing.
              </p>
              <span style={moduleCtaStyle("#7c3aed")}>Open SSE Workspace →</span>
            </Link>
          )}

          <Link href="/tools" style={moduleCardStyle}>
            <div style={iconBoxStyle("#1d4ed8")}>
              <Calculator size={20} />
            </div>
            <h3 style={moduleTitleStyle}>MEP Engineering Calculators</h3>
            <p style={moduleDescStyle}>
              Fire hydraulics, water sump pumping, pipe schedules, earthing, and transformer sizing tools.
            </p>
            <span style={moduleCtaStyle("#1d4ed8")}>Open Tools →</span>
          </Link>

          <div style={{ ...moduleCardStyle, cursor: "default", opacity: 0.92 }}>
            <div style={iconBoxStyle("#475569")}>
              <Building2 size={20} />
            </div>
            <h3 style={moduleTitleStyle}>Your Role Permissions</h3>
            <p style={moduleDescStyle}>
              Active modules:{" "}
              <strong>{access.permissions.map((p) => p.replace("_", " ")).join(", ")}</strong>
            </p>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b" }}>
              {access.isOwner ? "Owner Full Control Enabled" : "Managed by SGE Owner"}
            </span>
          </div>
        </section>

        {/* Owner-only Team & Role Management */}
        {access.isOwner && (
          <section
            style={{
              background: "#ffffff",
              border: "1px solid #dbe2ea",
              borderRadius: 16,
              padding: "20px 22px",
              boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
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
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <ShieldCheck size={22} color="#9f2d20" />
                <div>
                  <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>
                    Team &amp; Role Access Manager (Owner Only)
                  </h2>
                  <p style={{ margin: 0, fontSize: 12.5, color: "#64748b" }}>
                    Control who can access Purchase Bills, Tax Invoices, Payments, and Purchase Orders.
                  </p>
                </div>
              </div>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#475569",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Users size={15} /> {team.length} configured
              </span>
            </div>

            <form
              onSubmit={handleAddMember}
              style={{
                display: "grid",
                gridTemplateColumns: "1.4fr 1fr 1fr auto",
                gap: 10,
                marginBottom: 16,
              }}
            >
              <input
                type="email"
                required
                placeholder="Member email (e.g. accounts@sge.org.in)"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                style={inputStyle}
              />
              <input
                type="text"
                placeholder="Full Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                style={inputStyle}
              />
              <select
                value={newRole}
                onChange={(e) => {
                  const r = e.target.value as SgeRole;
                  setNewRole(r);
                  setNewPerms(ROLE_PERMISSIONS[r]);
                }}
                style={inputStyle}
              >
                {(Object.keys(ROLE_LABELS) as SgeRole[]).map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={savingTeam}
                style={{
                  height: 38,
                  padding: "0 14px",
                  borderRadius: 8,
                  border: "none",
                  background: "#142234",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Plus size={15} /> {savingTeam ? "Saving..." : "Add / Update"}
              </button>
            </form>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#f8fafc", textAlign: "left" }}>
                    <th style={thStyle}>Name</th>
                    <th style={thStyle}>Email</th>
                    <th style={thStyle}>Role</th>
                    <th style={thStyle}>Module Access</th>
                    <th style={{ ...thStyle, textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {team.map((m) => (
                    <tr key={m.email} style={{ borderBottom: "1px solid #eef2f6" }}>
                      <td style={tdStyle}>
                        <strong>{m.name}</strong>
                      </td>
                      <td style={tdStyle}>{m.email}</td>
                      <td style={tdStyle}>
                        <select
                          value={m.role}
                          disabled={m.email.toLowerCase() === user.email.toLowerCase()}
                          onChange={(e) =>
                            void handleChangeRole(m, e.target.value as SgeRole)
                          }
                          style={{ ...inputStyle, height: 30, fontSize: 12 }}
                        >
                          {(Object.keys(ROLE_LABELS) as SgeRole[]).map((r) => (
                            <option key={r} value={r}>
                              {ROLE_LABELS[r]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ ...tdStyle, fontSize: 11.5, color: "#334155" }}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {ALL_MODULE_PERMISSIONS.map((perm) => {
                            const checked = m.permissions.includes(perm.key);
                            const locked = m.email.toLowerCase() === user.email.toLowerCase();
                            return (
                              <label
                                key={perm.key}
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                  padding: "2px 7px",
                                  borderRadius: 999,
                                  border: checked
                                    ? "1px solid #9f2d20"
                                    : "1px solid #cbd5e1",
                                  background: checked ? "#fef2f2" : "#f8fafc",
                                  color: checked ? "#9f2d20" : "#64748b",
                                  cursor: locked ? "default" : "pointer",
                                  fontWeight: 600,
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={locked}
                                  onChange={() =>
                                    void handleToggleMemberPerm(m, perm.key)
                                  }
                                />
                                {perm.label}
                              </label>
                            );
                          })}
                        </div>
                      </td>
                      <td style={{ ...tdStyle, textAlign: "right" }}>
                        {m.email.toLowerCase() !== user.email.toLowerCase() ? (
                          <button
                            type="button"
                            onClick={() => void handleRemoveMember(m.email)}
                            style={{
                              height: 28,
                              padding: "0 8px",
                              borderRadius: 6,
                              border: "1px solid #fecaca",
                              background: "#fef2f2",
                              color: "#b91c1c",
                              cursor: "pointer",
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        ) : (
                          <span style={{ fontSize: 11.5, color: "#94a3b8" }}>You (Owner)</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

const kpiCardStyle: React.CSSProperties = {
  background: "#ffffff",
  border: "1px solid #dbe2ea",
  borderRadius: 12,
  padding: "14px 16px",
  boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
};

const kpiLabelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  color: "#64748b",
};

const kpiValStyle: React.CSSProperties = {
  fontSize: 21,
  fontWeight: 800,
  color: "#142234",
  margin: "4px 0 2px",
};

const kpiSubStyle: React.CSSProperties = {
  fontSize: 12,
  color: "#64748b",
};

const moduleCardStyle: React.CSSProperties = {
  background: "#ffffff",
  border: "1px solid #dbe2ea",
  borderRadius: 14,
  padding: "18px 18px",
  textDecoration: "none",
  color: "inherit",
  display: "flex",
  flexDirection: "column",
  gap: 8,
  boxShadow: "0 3px 12px rgba(15, 23, 42, 0.04)",
};

const iconBoxStyle = (bg: string): React.CSSProperties => ({
  width: 38,
  height: 38,
  borderRadius: 10,
  background: bg,
  color: "#ffffff",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
});

const moduleTitleStyle: React.CSSProperties = {
  margin: "4px 0 0",
  fontSize: 15.5,
  fontWeight: 800,
  color: "#0f172a",
};

const moduleDescStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 12.5,
  lineHeight: 1.45,
  color: "#64748b",
  flex: 1,
};

const moduleCtaStyle = (color: string): React.CSSProperties => ({
  fontSize: 12.5,
  fontWeight: 700,
  color,
  marginTop: 4,
});

const inputStyle: React.CSSProperties = {
  height: 38,
  border: "1px solid #cbd5e1",
  borderRadius: 8,
  padding: "0 10px",
  fontSize: 13,
  background: "#ffffff",
  color: "#0f172a",
};

const thStyle: React.CSSProperties = {
  padding: "10px 10px",
  fontSize: 11,
  fontWeight: 800,
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  color: "#475569",
  borderBottom: "1px solid #dbe2ea",
};

const tdStyle: React.CSSProperties = {
  padding: "10px 10px",
  verticalAlign: "middle",
};
