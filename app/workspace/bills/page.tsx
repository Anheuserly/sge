import type { Metadata } from "next";
import { redirect } from "next/navigation";
import BillsPortal from "@/components/BillsPortal";
import { getBillsDatabase } from "@/lib/bills-store";
import { getWorkspaceSession } from "@/lib/workspace-auth";
import "./bills-portal.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bills, Tax Invoices & Payments | SGE Workspace",
  description:
    "Private workspace portal for uploading purchase bills, generating GST tax invoices (SGE/26-27/008 format), and tracking payment status & screenshots.",
};

export default async function WorkspaceBillsPage() {
  const session = await getWorkspaceSession();
  if (!session) redirect("/login");

  const db = await getBillsDatabase();

  return (
    <main id="main-content">
      <BillsPortal initialDb={db} />
    </main>
  );
}
