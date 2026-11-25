import { promises as fs } from "node:fs";
import path from "node:path";
import type { WorkspaceSession } from "@/lib/workspace-auth";
import {
  ALL_MODULE_PERMISSIONS,
  OWNER_EMAILS,
  ROLE_LABELS,
  ROLE_PERMISSIONS,
  type SgeModulePermission,
  type SgeRole,
  type TeamMemberAccess,
} from "@/lib/workspace-rbac-types";

export {
  ALL_MODULE_PERMISSIONS,
  OWNER_EMAILS,
  ROLE_LABELS,
  ROLE_PERMISSIONS,
  type SgeModulePermission,
  type SgeRole,
  type TeamMemberAccess,
};

const ROLES_FILE = path.join(process.cwd(), "content", "workspace-roles.json");

const DEFAULT_TEAM: TeamMemberAccess[] = [
  {
    email: "notshubham.sge@gmail.com",
    name: "Shubham Kumar",
    role: "owner",
    permissions: ROLE_PERMISSIONS.owner,
    active: true,
    updatedAt: "2026-11-25T18:05:00+05:30",
  },
];

export async function getTeamMembers(): Promise<TeamMemberAccess[]> {
  try {
    await fs.mkdir(path.dirname(ROLES_FILE), { recursive: true });
    try {
      const raw = await fs.readFile(ROLES_FILE, "utf8");
      const parsed = JSON.parse(raw) as TeamMemberAccess[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      await fs.writeFile(ROLES_FILE, JSON.stringify(DEFAULT_TEAM, null, 2), "utf8");
    }
  } catch {
    // Read-only fallback
  }
  return DEFAULT_TEAM;
}

export async function upsertTeamMember(
  member: Omit<TeamMemberAccess, "updatedAt">
): Promise<{ members: TeamMemberAccess[]; persisted: boolean }> {
  const members = await getTeamMembers();
  const normalizedEmail = member.email.trim().toLowerCase();
  const entry: TeamMemberAccess = {
    ...member,
    email: normalizedEmail,
    permissions:
      member.permissions.length > 0
        ? member.permissions
        : ROLE_PERMISSIONS[member.role] || ROLE_PERMISSIONS.viewer,
    updatedAt: new Date().toISOString(),
  };
  const idx = members.findIndex((m) => m.email.toLowerCase() === normalizedEmail);
  if (idx >= 0) {
    members[idx] = entry;
  } else {
    members.push(entry);
  }
  try {
    await fs.mkdir(path.dirname(ROLES_FILE), { recursive: true });
    await fs.writeFile(ROLES_FILE, JSON.stringify(members, null, 2), "utf8");
    return { members, persisted: true };
  } catch {
    return { members, persisted: false };
  }
}

export async function removeTeamMember(
  email: string
): Promise<{ members: TeamMemberAccess[]; persisted: boolean }> {
  const normalized = email.trim().toLowerCase();
  if (OWNER_EMAILS.has(normalized)) {
    return { members: await getTeamMembers(), persisted: false };
  }
  const members = (await getTeamMembers()).filter(
    (m) => m.email.toLowerCase() !== normalized
  );
  try {
    await fs.mkdir(path.dirname(ROLES_FILE), { recursive: true });
    await fs.writeFile(ROLES_FILE, JSON.stringify(members, null, 2), "utf8");
    return { members, persisted: true };
  } catch {
    return { members, persisted: false };
  }
}

export async function resolveUserAccess(
  session: WorkspaceSession,
  remoteRole?: string
): Promise<{
  role: SgeRole;
  permissions: SgeModulePermission[];
  isOwner: boolean;
}> {
  const email = (session.email || "").trim().toLowerCase();
  if (OWNER_EMAILS.has(email)) {
    return { role: "owner", permissions: ROLE_PERMISSIONS.owner, isOwner: true };
  }

  const team = await getTeamMembers();
  const matched = team.find((m) => m.email.toLowerCase() === email && m.active);
  if (matched) {
    return {
      role: matched.role,
      permissions: matched.permissions,
      isOwner: matched.role === "owner",
    };
  }

  const r = (remoteRole || "").toLowerCase();
  if (r === "owner" || r === "admin") {
    return { role: "owner", permissions: ROLE_PERMISSIONS.owner, isOwner: true };
  }
  if (r === "partner" || r === "manager") {
    return { role: "partner", permissions: ROLE_PERMISSIONS.partner, isOwner: false };
  }
  if (r === "accountant") {
    return {
      role: "accountant",
      permissions: ROLE_PERMISSIONS.accountant,
      isOwner: false,
    };
  }
  return { role: "viewer", permissions: ROLE_PERMISSIONS.viewer, isOwner: false };
}
