import { NextRequest, NextResponse } from "next/server";

export interface CampusVisitor {
  id: string;
  name: string;
  role: string;
  x: number;
  y: number;
  z: number;
  authenticated: boolean;
  updatedAt: number;
}

const visitors = new Map<string, CampusVisitor>();
const TTL_MS = 20_000;

function prune() {
  const now = Date.now();
  for (const [id, v] of visitors.entries()) {
    if (now - v.updatedAt > TTL_MS) visitors.delete(id);
  }
}

export async function GET() {
  prune();
  return NextResponse.json({ visitors: Array.from(visitors.values()) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body.id || "").slice(0, 64);
    const name = String(body.name || "Visitor").slice(0, 40);
    const role = String(body.role || "MEP Guest").slice(0, 32);
    const x = Number(body.x) || 0;
    const y = Math.max(0, Number(body.y) || 0);
    const z = Number(body.z) || 10;
    const authenticated = Boolean(body.authenticated);

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }
    prune();
    visitors.set(id, { id, name, role, x, y, z, authenticated, updatedAt: Date.now() });
    return NextResponse.json({ ok: true, visitors: Array.from(visitors.values()) });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
