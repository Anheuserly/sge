export type SgeRole =
  | "owner"
  | "partner"
  | "ca"
  | "accountant"
  | "project_manager"
  | "site_engineer"
  | "vendor_coordinator"
  | "viewer";

export type SgeModulePermission =
  | "purchase_bills"
  | "tax_invoices"
  | "payments"
  | "gst_reports"
  | "purchase_orders"
  | "vendors"
  | "projects"
  | "team_manage";

export interface TeamMemberAccess {
  email: string;
  name: string;
  role: SgeRole;
  permissions: SgeModulePermission[];
  active: boolean;
  updatedAt: string;
}

export const ALL_MODULE_PERMISSIONS: Array<{
  key: SgeModulePermission;
  label: string;
}> = [
  { key: "purchase_bills", label: "Purchase Bills" },
  { key: "tax_invoices", label: "Tax Invoices" },
  { key: "payments", label: "Payments & Proofs" },
  { key: "gst_reports", label: "GST / CA Audit" },
  { key: "purchase_orders", label: "Purchase Orders" },
  { key: "vendors", label: "Vendors" },
  { key: "projects", label: "Projects" },
  { key: "team_manage", label: "Manage Team" },
];

export const ROLE_LABELS: Record<SgeRole, string> = {
  owner: "Owner (Full Access)",
  partner: "Partner",
  ca: "CA / GST Auditor",
  accountant: "Accountant",
  project_manager: "Project Manager",
  site_engineer: "Site Engineer",
  vendor_coordinator: "Vendor / Procurement",
  viewer: "Viewer (Read-Only)",
};

export const ROLE_PERMISSIONS: Record<SgeRole, SgeModulePermission[]> = {
  owner: [
    "purchase_bills",
    "tax_invoices",
    "payments",
    "gst_reports",
    "purchase_orders",
    "vendors",
    "projects",
    "team_manage",
  ],
  partner: [
    "purchase_bills",
    "tax_invoices",
    "payments",
    "gst_reports",
    "purchase_orders",
    "vendors",
    "projects",
  ],
  ca: ["purchase_bills", "tax_invoices", "payments", "gst_reports"],
  accountant: [
    "purchase_bills",
    "tax_invoices",
    "payments",
    "gst_reports",
    "purchase_orders",
  ],
  project_manager: [
    "purchase_bills",
    "purchase_orders",
    "vendors",
    "projects",
    "payments",
  ],
  site_engineer: ["purchase_bills", "purchase_orders", "projects"],
  vendor_coordinator: ["purchase_orders", "vendors", "purchase_bills"],
  viewer: ["purchase_orders"],
};

export const OWNER_EMAILS = new Set<string>([
  "notshubham.sge@gmail.com",
  "anilkumarsaini0507@gmail.com",
  "anil@ssengineers.in",
  "eshreeganesh115@gmail.com",
]);
