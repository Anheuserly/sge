import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SSEngineersWorkspace from "@/components/SSEngineersWorkspace";
import { companyProjectsData } from "@/lib/companyProjects";
import { getSseWorkspaceDb } from "@/lib/ssengineers-store";
import { getWorkspaceSession } from "@/lib/workspace-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "S S Engineers & Consultants Workspace | SGE Portal",
  description:
    "Operations, Work Order BOQ execution, RA billing, and project management workspace for S S Engineers & Consultants.",
};

export default async function SSEngineersWorkspacePage() {
  const session = await getWorkspaceSession();
  if (!session) redirect("/login");

  const db = await getSseWorkspaceDb();
  const sseProjects = companyProjectsData.filter(
    (p) => p.contractorEntity === "SSE"
  );

  return (
    <main id="main-content">
      <SSEngineersWorkspace
        initialDb={db}
        ssePortfolioProjects={sseProjects}
      />
    </main>
  );
}
