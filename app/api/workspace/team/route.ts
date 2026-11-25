import { NextRequest, NextResponse } from "next/server";
import { getWorkspaceSession } from "@/lib/workspace-auth";
import {
  getTeamMembers,
  removeTeamMember,
  resolveUserAccess,
  ROLE_PERMISSIONS,
  SgeModulePermission,
  SgeRole,
  upsertTeamMember,
} from "@/lib/workspace-rbac";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getWorkspaceSession();
  if (!session) {
    return NextResponse.json({ error: "Sign-in is required." }, { status: 401 });
  }
  const access = await resolveUserAccess(session);
  const members = await getTeamMembers();
  return NextResponse.json({ access, members });
}

export async function POST(request: NextRequest) {
  const session = await getWorkspaceSession();
  if (!session) {
    return NextResponse.json({ error: "Sign-in is required." }, { status: 401 });
  }
  const access = await resolveUserAccess(session);
  if (!access.isOwner) {
    return NextResponse.json(
      { error: "Only the SGE Owner can manage team roles." },
      { status: 403 }
    );
  }
  try {
    const body = (await request.json()) as {
      email?: string;
      name?: string;
      role?: SgeRole;
      permissions?: SgeModulePermission[];
      active?: boolean;
    };
    if (!body.email || !body.email.includes("@")) {
      return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }
    const role: SgeRole =
      body.role && ROLE_PERMISSIONS[body.role] ? body.role : "viewer";
    const perms =
      Array.isArray(body.permissions) && body.permissions.length > 0
        ? body.permissions
        : ROLE_PERMISSIONS[role];
    const result = await upsertTeamMember({
      email: body.email,
      name: body.name || body.email.split("@")[0],
      role,
      permissions: perms,
      active: body.active !== false,
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save member." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getWorkspaceSession();
  if (!session) {
    return NextResponse.json({ error: "Sign-in is required." }, { status: 401 });
  }
  const access = await resolveUserAccess(session);
  if (!access.isOwner) {
    return NextResponse.json(
      { error: "Only the SGE Owner can remove members." },
      { status: 403 }
    );
  }
  const email = new URL(request.url).searchParams.get("email");
  if (!email) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }
  const result = await removeTeamMember(email);
  return NextResponse.json({ ok: true, ...result });
}
