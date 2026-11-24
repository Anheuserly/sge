import { NextRequest, NextResponse } from "next/server";
import {
  deletePurchaseOrder,
  getPurchaseOrder,
} from "@/lib/purchase-order-store";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const doc = await getPurchaseOrder(id);
  if (!doc) {
    return NextResponse.json({ error: "PO not found." }, { status: 404 });
  }
  return NextResponse.json({ doc });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const result = await deletePurchaseOrder(id);
  return NextResponse.json(result);
}
