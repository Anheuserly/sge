import { NextRequest, NextResponse } from "next/server";
import {
  listPurchaseOrders,
  savePurchaseOrder,
} from "@/lib/purchase-order-store";
import { PurchaseOrderDoc } from "@/lib/purchase-order-types";

export const dynamic = "force-dynamic";

export async function GET() {
  const orders = await listPurchaseOrders();
  return NextResponse.json({ orders });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as PurchaseOrderDoc;
    if (!body || !body.slug || !Array.isArray(body.items)) {
      return NextResponse.json(
        { error: "Invalid Purchase Order payload." },
        { status: 400 }
      );
    }
    const result = await savePurchaseOrder(body);
    return NextResponse.json({
      ok: true,
      doc: result.doc,
      persistedToDisk: result.persistedToDisk,
      sharePath: `/purchase-order?id=${encodeURIComponent(result.doc.slug)}`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save PO." },
      { status: 500 }
    );
  }
}
