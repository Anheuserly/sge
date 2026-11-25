import { promises as fs } from "node:fs";
import path from "node:path";
import {
  BillsDatabase,
  INITIAL_BILLS_DB,
  PurchaseBill,
  TaxInvoice,
} from "@/lib/bills-types";

const BILLS_DIR = path.join(process.cwd(), "content", "bills");
const BILLS_DB_PATH = path.join(BILLS_DIR, "bills-db.json");
export const BILLS_UPLOADS_DIR = path.join(BILLS_DIR, "uploads");

async function ensureDb(): Promise<BillsDatabase> {
  try {
    await fs.mkdir(BILLS_DIR, { recursive: true });
    await fs.mkdir(BILLS_UPLOADS_DIR, { recursive: true });
    try {
      const raw = await fs.readFile(BILLS_DB_PATH, "utf8");
      const parsed = JSON.parse(raw) as BillsDatabase;
      if (parsed && Array.isArray(parsed.purchaseBills) && Array.isArray(parsed.taxInvoices)) {
        return parsed;
      }
    } catch {
      await fs.writeFile(BILLS_DB_PATH, JSON.stringify(INITIAL_BILLS_DB, null, 2), "utf8");
    }
  } catch {
    // Read-only filesystem fallback
  }
  return INITIAL_BILLS_DB;
}

async function writeDb(db: BillsDatabase): Promise<boolean> {
  try {
    await fs.mkdir(BILLS_DIR, { recursive: true });
    await fs.writeFile(BILLS_DB_PATH, JSON.stringify(db, null, 2), "utf8");
    return true;
  } catch {
    return false;
  }
}

export async function getBillsDatabase(): Promise<BillsDatabase> {
  return ensureDb();
}

export async function upsertPurchaseBill(bill: PurchaseBill): Promise<{ db: BillsDatabase; persisted: boolean }> {
  const db = await ensureDb();
  const now = new Date().toISOString();
  const normalized: PurchaseBill = {
    ...bill,
    updatedAt: now,
    createdAt: bill.createdAt || now,
  };
  const idx = db.purchaseBills.findIndex((b) => b.id === normalized.id);
  if (idx >= 0) {
    db.purchaseBills[idx] = normalized;
  } else {
    db.purchaseBills.unshift(normalized);
  }
  const persisted = await writeDb(db);
  return { db, persisted };
}

export async function deletePurchaseBill(id: string): Promise<{ db: BillsDatabase; persisted: boolean }> {
  const db = await ensureDb();
  db.purchaseBills = db.purchaseBills.filter((b) => b.id !== id);
  const persisted = await writeDb(db);
  return { db, persisted };
}

export async function upsertTaxInvoice(invoice: TaxInvoice): Promise<{ db: BillsDatabase; persisted: boolean }> {
  const db = await ensureDb();
  const now = new Date().toISOString();
  const normalized: TaxInvoice = {
    ...invoice,
    updatedAt: now,
    createdAt: invoice.createdAt || now,
  };
  const idx = db.taxInvoices.findIndex((i) => i.id === normalized.id);
  if (idx >= 0) {
    db.taxInvoices[idx] = normalized;
  } else {
    db.taxInvoices.unshift(normalized);
  }
  const persisted = await writeDb(db);
  return { db, persisted };
}

export async function deleteTaxInvoice(id: string): Promise<{ db: BillsDatabase; persisted: boolean }> {
  const db = await ensureDb();
  db.taxInvoices = db.taxInvoices.filter((i) => i.id !== id);
  const persisted = await writeDb(db);
  return { db, persisted };
}
