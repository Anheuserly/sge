import { promises as fs } from "node:fs";
import path from "node:path";

export interface SseBoqItem {
  sno: string;
  description: string;
  make: string;
  qty: number;
  uom: string;
  rate: number;
  executedQty: number;
}

export interface SseProjectWorkOrder {
  id: string;
  projectName: string;
  clientName: string;
  clientGstin: string;
  workOrderNo: string;
  orderDate: string;
  deliveryDate: string;
  location: string;
  netValue: number;
  igstAmount: number;
  totalValue: number;
  status: "OPEN" | "IN PROGRESS" | "RA BILLING" | "COMPLETED";
  paymentTerms: string;
  sitePhotosFolder: string;
  notes: string;
  boqItems: SseBoqItem[];
  updatedAt: string;
}

export interface SseWorkspaceDb {
  company: {
    name: string;
    gstin: string;
    pan: string;
    stateLocation: string;
    address: string;
    phone: string;
    email: string;
    supplierCode: string;
  };
  workOrders: SseProjectWorkOrder[];
}

export const IKEA_SAKET_WO: SseProjectWorkOrder = {
  id: "wo-3400001192-ikea-saket",
  projectName: "IKEA Store at DLF Avenue Mall, Saket",
  clientName: "Nambi Buildwell Limited (DLF Avenue)",
  clientGstin: "07AACCN5466A1ZP",
  workOrderNo: "3400001192",
  orderDate: "2026-02-12",
  deliveryDate: "2026-07-16",
  location: "DLF Avenue - MCS, A-4, District Centre, Saket, New Delhi - 110017",
  netValue: 883580,
  igstAmount: 159044.4,
  totalValue: 1042624.4,
  status: "OPEN",
  paymentTerms: "70% against delivery (15d) • 20% against installation (15d) • 10% completion (15d)",
  sitePhotosFolder: "/public/projects/ikea-store-saket/site-photos",
  notes: "Project Works PO | Accounting Unit: 2009AVEM | SAC: 995414 | IGST 18%.",
  updatedAt: "2026-11-26T10:49:00+05:30",
  boqItems: [
    { sno: "1.10", description: "CI Spun Iron SWV Pipe 100 mm dia (IS:3989-1970) w/ Dripseal & MS supports", make: "Neco / Pam", qty: 120, uom: "M", rate: 2250, executedQty: 0 },
    { sno: "1.20", description: "CI Spun Iron SWV Pipe 150 mm dia (IS:3989-1970) w/ Dripseal & MS supports", make: "Neco / Pam", qty: 60, uom: "M", rate: 2895, executedQty: 0 },
    { sno: "1.30", description: "G.I. Medium Class Waste Pipe 32 mm dia w/ specials & painting", make: "Jindal (Hissar) / Tata / Prakash Surya", qty: 30, uom: "M", rate: 890, executedQty: 0 },
    { sno: "1.40", description: "G.I. Medium Class Waste Pipe 40 mm dia w/ specials & painting", make: "Jindal (Hissar) / Tata / Prakash Surya", qty: 30, uom: "M", rate: 995, executedQty: 0 },
    { sno: "1.50", description: "G.I. Medium Class Waste Pipe 50 mm dia w/ specials & painting", make: "Jindal (Hissar) / Tata / Prakash Surya", qty: 8, uom: "M", rate: 1290, executedQty: 0 },
    { sno: "1.60", description: "Cast Iron 'P' Floor Trap (100 mm inlet & 100 mm outlet)", make: "Neco / Pam", qty: 18, uom: "NOS", rate: 2550, executedQty: 0 },
    { sno: "1.70", description: "100 mm GI Floor Trap Extension Piece w/ 32/40/50 mm side inlets", make: "Standard", qty: 18, uom: "NOS", rate: 3950, executedQty: 0 },
    { sno: "1.80", description: "Floor Drain Points (100x50 mm elbow w/ extension piece)", make: "Standard", qty: 8, uom: "NOS", rate: 1750, executedQty: 0 },
    { sno: "1.90", description: "Nickel Bronze Alloy Floor Cleanout (110 mm dia pipe)", make: "Standard", qty: 2, uom: "NOS", rate: 3850, executedQty: 0 },
    { sno: "1.100", description: "Nickel Bronze Alloy Ceiling Cleanout / CO (150 mm dia pipe)", make: "Neco / Pam", qty: 8, uom: "NOS", rate: 4850, executedQty: 0 },
    { sno: "1.110", description: "Nickel Bronze Alloy Ceiling Cleanout / CO (100 mm dia pipe)", make: "Neco / Pam", qty: 12, uom: "NOS", rate: 4350, executedQty: 0 },
    { sno: "1.120", description: "CI Cowl of 100 mm dia", make: "Standard", qty: 2, uom: "NOS", rate: 2450, executedQty: 0 },
    { sno: "1.130", description: "CPVC Pipe IS:15778 SDR-11 — 1/2\" N.D. w/ fittings & MS supports", make: "Astral / Ashirwad / Supreme", qty: 40, uom: "RMT", rate: 399, executedQty: 0 },
    { sno: "1.140", description: "CPVC Pipe IS:15778 SDR-11 — 3/4\" N.D. w/ fittings & MS supports", make: "Astral / Ashirwad / Supreme", qty: 35, uom: "RMT", rate: 450, executedQty: 0 },
    { sno: "1.150", description: "CPVC Pipe IS:15778 SDR-11 — 1\" N.D. w/ fittings & MS supports", make: "Astral / Ashirwad / Supreme", qty: 15, uom: "RMT", rate: 515, executedQty: 0 },
    { sno: "1.160", description: "CPVC Pipe IS:15778 SDR-11 — 1-1/4\" N.D. w/ fittings & MS supports", make: "Astral / Ashirwad / Supreme", qty: 25, uom: "RMT", rate: 560, executedQty: 0 },
    { sno: "1.170", description: "CPVC Pipe IS:15778 SDR-11 — 1-1/2\" N.D. w/ fittings & MS supports", make: "Astral / Ashirwad / Supreme", qty: 5, uom: "RMT", rate: 590, executedQty: 0 },
    { sno: "1.180", description: "CPVC Pipe IS:15778 SDR-11 — 2\" N.D. w/ fittings & MS supports", make: "Astral / Ashirwad / Supreme", qty: 20, uom: "RMT", rate: 998, executedQty: 0 },
    { sno: "1.190", description: "CPVC Pipe Schedule 80 — 2-1/2\" N.D. w/ fittings & MS supports", make: "Astral / Ashirwad / Supreme", qty: 3, uom: "RMT", rate: 1270, executedQty: 0 },
    { sno: "1.200", description: "Nickel-Plated Brass Fullway Ball Valve (20 bar) — 15 mm dia", make: "Sant / Zoloto / Cim", qty: 10, uom: "NOS", rate: 1650, executedQty: 0 },
    { sno: "1.210", description: "Nickel-Plated Brass Fullway Ball Valve (20 bar) — 32 mm dia", make: "Sant / Zoloto / Cim", qty: 3, uom: "NOS", rate: 1950, executedQty: 0 },
    { sno: "1.220", description: "Nickel-Plated Brass Fullway Ball Valve (20 bar) — 40 mm dia", make: "Sant / Zoloto / Cim", qty: 2, uom: "NOS", rate: 2650, executedQty: 0 },
    { sno: "1.230", description: "Nickel-Plated Brass Fullway Ball Valve (20 bar) — 50 mm dia", make: "Sant / Zoloto / Cim", qty: 2, uom: "NOS", rate: 4990, executedQty: 0 },
    { sno: "1.240", description: "Making wall chase for pipes & making good after completion", make: "Civil / Finishing", qty: 165, uom: "RMT", rate: 125, executedQty: 0 },
  ],
};

export const INITIAL_SSE_DB: SseWorkspaceDb = {
  company: {
    name: "S S ENGINEERS & CONSULTANTS",
    gstin: "06BKMPS9694F1ZB",
    pan: "BKMPS9694F",
    stateLocation: "Haryana (06)",
    address: "Plot No. 16, Gali No. 1, Near Sheetlamata Mandi, Gurgaon, Haryana - 122001",
    phone: "09871936847",
    email: "ANIL@SSENGINEERS.IN",
    supplierCode: "1011001905",
  },
  workOrders: [IKEA_SAKET_WO],
};

const SSE_FILE = path.join(process.cwd(), "content", "ssengineers", "sse-workspace.json");

export async function getSseWorkspaceDb(): Promise<SseWorkspaceDb> {
  try {
    await fs.mkdir(path.dirname(SSE_FILE), { recursive: true });
    try {
      const raw = await fs.readFile(SSE_FILE, "utf8");
      const parsed = JSON.parse(raw) as SseWorkspaceDb;
      if (parsed && Array.isArray(parsed.workOrders)) return parsed;
    } catch {
      await fs.writeFile(SSE_FILE, JSON.stringify(INITIAL_SSE_DB, null, 2), "utf8");
    }
  } catch {
    // Read-only fallback
  }
  return INITIAL_SSE_DB;
}

export async function saveSseWorkOrder(
  wo: SseProjectWorkOrder
): Promise<{ db: SseWorkspaceDb; persisted: boolean }> {
  const db = await getSseWorkspaceDb();
  const updated: SseProjectWorkOrder = {
    ...wo,
    updatedAt: new Date().toISOString(),
  };
  const idx = db.workOrders.findIndex((w) => w.id === updated.id);
  if (idx >= 0) {
    db.workOrders[idx] = updated;
  } else {
    db.workOrders.unshift(updated);
  }
  try {
    await fs.mkdir(path.dirname(SSE_FILE), { recursive: true });
    await fs.writeFile(SSE_FILE, JSON.stringify(db, null, 2), "utf8");
    return { db, persisted: true };
  } catch {
    return { db, persisted: false };
  }
}
