import type { Metadata } from "next";
import AmcMepIsometricMap from "@/components/AmcMepIsometricMap";

export const metadata: Metadata = {
  title: "3D Isometric Partner Ecosystem Map | AMC MEP 24 x 7 One",
  description:
    "Explore 100+ verified Fire Safety, Electrical, Plumbing, HVAC, ELV, and Architectural partners in an interactive 3D isometric city map linked to amcmep.in.",
  alternates: {
    canonical: "/map",
  },
};

export default function EcosystemMapPage() {
  return (
    <main id="main-content">
      <AmcMepIsometricMap />
    </main>
  );
}
