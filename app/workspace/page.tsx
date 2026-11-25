import { redirect } from "next/navigation";
import WorkspaceDashboard from "@/components/WorkspaceDashboard";
import { getBillsDatabase } from "@/lib/bills-store";
import { computeTaxInvoiceTotals } from "@/lib/bills-types";
import { listPurchaseOrders } from "@/lib/purchase-order-store";
import { getWorkspaceBusinesses } from "@/lib/workspace-access";
import { getWorkspaceSession } from "@/lib/workspace-auth";
import { getTeamMembers, resolveUserAccess } from "@/lib/workspace-rbac";

export const dynamic = "force-dynamic";

export default async function WorkspacePage() {
  const session = await getWorkspaceSession();
  if (!session) redirect("/login");

  let businessName = "Shree Ganesh Enterprises";
  let remoteRole = "";
  let unavailable = false;

  try {
    const businesses = await getWorkspaceBusinesses(session);
    if (businesses.length > 0) {
      businessName = businesses[0].name;
      remoteRole = businesses[0].role;
    }
  } catch {
    unavailable = true;
  }

  const [access, team, billsDb, pos] = await Promise.all([
    resolveUserAccess(session, remoteRole),
    getTeamMembers(),
    getBillsDatabase(),
    listPurchaseOrders(),
  ]);

  const purchaseTotal = billsDb.purchaseBills.reduce(
    (s, b) => s + (b.totalAmount || 0),
    0
  );
  const purchasePaid = billsDb.purchaseBills.reduce(
    (s, b) =>
      s + (b.payment?.status === "paid" ? b.totalAmount : b.payment?.paidAmount || 0),
    0
  );

  let invoiceTotal = 0;
  let invoicePaid = 0;
  for (const inv of billsDb.taxInvoices) {
    const t = computeTaxInvoiceTotals(inv);
    invoiceTotal += t.grandTotal;
    invoicePaid +=
      inv.payment?.status === "paid" ? t.grandTotal : inv.payment?.paidAmount || 0;
  }

  return (
    <main id="main-content">
      <WorkspaceDashboard
        user={{ name: session.name, email: session.email }}
        access={access}
        stats={{
          purchaseCount: billsDb.purchaseBills.length,
          purchaseTotal,
          purchasePending: Math.max(0, purchaseTotal - purchasePaid),
          invoiceCount: billsDb.taxInvoices.length,
          invoiceTotal,
          invoicePending: Math.max(0, invoiceTotal - invoicePaid),
          poCount: pos.length,
        }}
        initialTeam={team}
        businessName={businessName}
        businessUnavailable={unavailable}
      />
    </main>
  );
}
