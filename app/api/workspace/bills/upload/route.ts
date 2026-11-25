import { promises as fs } from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getWorkspaceSession } from "@/lib/workspace-auth";
import { BILLS_UPLOADS_DIR } from "@/lib/bills-store";

export const dynamic = "force-dynamic";

const MIME_MAP: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

function safeFileName(name: string): string {
  const ext = path.extname(name).toLowerCase();
  const base = path
    .basename(name, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
  const allowedExt = MIME_MAP[ext] ? ext : ".png";
  return `${Date.now()}-${base || "upload"}${allowedExt}`;
}

export async function GET(request: NextRequest) {
  const session = await getWorkspaceSession();
  if (!session) {
    return NextResponse.json({ error: "Sign-in is required." }, { status: 401 });
  }
  const file = request.nextUrl.searchParams.get("file");
  if (!file || file.includes("..") || file.includes("/") || file.includes("\\")) {
    return NextResponse.json({ error: "Invalid file." }, { status: 400 });
  }
  try {
    const fullPath = path.join(BILLS_UPLOADS_DIR, file);
    const data = await fs.readFile(fullPath);
    const ext = path.extname(file).toLowerCase();
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": MIME_MAP[ext] || "application/octet-stream",
        "Content-Disposition": `inline; filename="${file}"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getWorkspaceSession();
  if (!session) {
    return NextResponse.json({ error: "Sign-in is required." }, { status: 401 });
  }
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }
    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File must be under 8 MB." },
        { status: 400 }
      );
    }
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const storedName = safeFileName(file.name);

    try {
      await fs.mkdir(BILLS_UPLOADS_DIR, { recursive: true });
      await fs.writeFile(path.join(BILLS_UPLOADS_DIR, storedName), buffer);
      return NextResponse.json({
        ok: true,
        fileName: file.name,
        url: `/api/workspace/bills/upload?file=${encodeURIComponent(storedName)}`,
        persistedToDisk: true,
      });
    } catch {
      // Read-only filesystem fallback: return base64 data URI for browser persistence
      const mime = file.type || "application/octet-stream";
      const dataUrl = `data:${mime};base64,${buffer.toString("base64")}`;
      return NextResponse.json({
        ok: true,
        fileName: file.name,
        url: dataUrl,
        persistedToDisk: false,
      });
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 500 }
    );
  }
}
