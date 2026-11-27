import type { Metadata } from "next";
import OfferLandingClient from "@/components/OfferLandingClient";

export const metadata: Metadata = {
  alternates: { canonical: "/offer" },
  title: "Free Fire & MEP Site Audit Offer | Shree Ganesh Enterprises",
  description:
    "Claim a free Fire Protection & MEP site audit, Fire NOC readiness check, and 24-hour itemized BOQ costing from Shree Ganesh Enterprises (Delhi NCR & Pan-India).",
};

export default function OfferPage() {
  return <OfferLandingClient />;
}
