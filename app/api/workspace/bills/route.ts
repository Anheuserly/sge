import { NextRequest, NextResponse } from "next/server";
import { getWorkspaceSession } from "@/lib/workspace-auth";
import {
  deletePurchaseBill,
  deleteTaxInvoice,
  getBillsDatabase,
  upsertPurchaseBill,
  upsertTaxInvoice,
} from "@/lib/bills-store";
import { PurchaseBill, TaxInvoice } from "@/lib/bills-types";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getWorkspaceSession();
  if (!session) {
    return NextResponse.json({ error: "Sign-in is required." }, { status: 401 });
  }
  const db = await getBillsDatabase();
  return NextResponse.json(db);
}

export async function POST(request: NextRequest) {
  const session = await getWorkspaceSession();
  if (!session) {
    return NextResponse.json({ error: "Sign-in is required." }, { status: 401 });
  }
  try {
    const body = (await request.json()) as
      | { kind: "purchase"; item: PurchaseBill }
      | { kind: "invoice"; item: TaxInvoice };

    if (body.kind === "purchase" && body.item?.id) {
      const result = await upsertPurchaseBill(body.item);
      return NextResponse.json({ ok: true, ...result });
    }
    if (body.kind === "invoice" && body.item?.id) {
      const result = await upsertTaxInvoice(body.item);
      return NextResponse.json({ ok: true, ...result });
    }
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getWorkspaceSession();
  if (!session) {
    return NextResponse.json({ error: "Sign-in is required." }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind");
  const id = searchParams.get("id");
  if (!id || (kind !== "purchase" && kind !== "invoice")) {
    return NextResponse.json({ error: "Missing kind or id." }, { status: 400 });
  }
  const result =
    kind === "purchase" ? await deletePurchaseBill(id) : await deleteTaxInvoice(id);
  return NextResponse.json({ ok: true, ...result });
}
