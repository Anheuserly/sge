import { promises as fs } from "node:fs";
import path from "node:path";
import {
  DEFAULT_POS,
  PurchaseOrderDoc,
  sanitizeSlug,
} from "@/lib/purchase-order-types";

const PO_DIR = path.join(process.cwd(), "content", "purchase-orders");

async function ensureSeeded(): Promise<void> {
  try {
    await fs.mkdir(PO_DIR, { recursive: true });
    const files = await fs.readdir(PO_DIR);
    const jsonFiles = files.filter((f) => f.endsWith(".json"));
    if (jsonFiles.length === 0) {
      for (const po of DEFAULT_POS) {
        await fs.writeFile(
          path.join(PO_DIR, `${po.slug}.json`),
          JSON.stringify(po, null, 2),
          "utf8"
        );
      }
    }
  } catch {
    // Read-only filesystem fallback handled by callers
  }
}

export async function listPurchaseOrders(): Promise<PurchaseOrderDoc[]> {
  await ensureSeeded();
  try {
    const files = await fs.readdir(PO_DIR);
    const docs: PurchaseOrderDoc[] = [];
    for (const file of files) {
      if (!file.endsWith(".json")) continue;
      try {
        const raw = await fs.readFile(path.join(PO_DIR, file), "utf8");
        const parsed = JSON.parse(raw) as PurchaseOrderDoc;
        if (parsed && parsed.slug) {
          docs.push(parsed);
        }
      } catch {
        // Ignore malformed JSON files
      }
    }
    if (docs.length > 0) {
      return docs.sort((a, b) =>
        (b.updatedAt || "").localeCompare(a.updatedAt || "")
      );
    }
  } catch {
    // Fallback to defaults
  }
  return DEFAULT_POS;
}

export async function getPurchaseOrder(
  slug: string
): Promise<PurchaseOrderDoc | null> {
  const safeSlug = sanitizeSlug(slug);
  await ensureSeeded();
  try {
    const raw = await fs.readFile(
      path.join(PO_DIR, `${safeSlug}.json`),
      "utf8"
    );
    return JSON.parse(raw) as PurchaseOrderDoc;
  } catch {
    return DEFAULT_POS.find((d) => d.slug === safeSlug) || null;
  }
}

export async function savePurchaseOrder(
  doc: PurchaseOrderDoc
): Promise<{ doc: PurchaseOrderDoc; persistedToDisk: boolean }> {
  const safeSlug = sanitizeSlug(doc.slug);
  const updated: PurchaseOrderDoc = {
    ...doc,
    slug: safeSlug,
    updatedAt: new Date().toISOString(),
  };
  try {
    await fs.mkdir(PO_DIR, { recursive: true });
    await fs.writeFile(
      path.join(PO_DIR, `${safeSlug}.json`),
      JSON.stringify(updated, null, 2),
      "utf8"
    );
    return { doc: updated, persistedToDisk: true };
  } catch {
    return { doc: updated, persistedToDisk: false };
  }
}

export async function deletePurchaseOrder(
  slug: string
): Promise<{ deleted: boolean }> {
  const safeSlug = sanitizeSlug(slug);
  try {
    await fs.unlink(path.join(PO_DIR, `${safeSlug}.json`));
    return { deleted: true };
  } catch {
    return { deleted: false };
  }
}
