import type { Metadata } from "next";
import PurchaseOrderStudio from "@/components/PurchaseOrderStudio";
import { listPurchaseOrders } from "@/lib/purchase-order-store";
import "./po-studio.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Purchase Order Studio | Shree Ganesh Enterprises",
  description:
    "Live Purchase Order editor, multi-file manager, A4 print & PDF generator, and shareable PO links for Shree Ganesh Enterprises.",
};

export default async function PurchaseOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const params = await searchParams;
  const orders = await listPurchaseOrders();

  return (
    <main id="main-content">
      <PurchaseOrderStudio
        initialOrders={orders}
        initialSelectedSlug={params?.id}
      />
    </main>
  );
}
