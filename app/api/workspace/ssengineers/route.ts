import { NextRequest, NextResponse } from "next/server";
import { getWorkspaceSession } from "@/lib/workspace-auth";
import {
  getSseWorkspaceDb,
  saveSseWorkOrder,
  type SseProjectWorkOrder,
} from "@/lib/ssengineers-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getWorkspaceSession();
  if (!session) {
    return NextResponse.json({ error: "Sign-in is required." }, { status: 401 });
  }
  const db = await getSseWorkspaceDb();
  return NextResponse.json(db);
}

export async function POST(request: NextRequest) {
  const session = await getWorkspaceSession();
  if (!session) {
    return NextResponse.json({ error: "Sign-in is required." }, { status: 401 });
  }
  try {
    const wo = (await request.json()) as SseProjectWorkOrder;
    if (!wo || !wo.id) {
      return NextResponse.json({ error: "Invalid Work Order." }, { status: 400 });
    }
    const result = await saveSseWorkOrder(wo);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save." },
      { status: 500 }
    );
  }
}
