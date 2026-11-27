import type { Metadata } from "next";
import Fire3DSimulator from "@/components/Fire3DSimulator";

export const metadata: Metadata = {
  alternates: { canonical: "/tools/fire-3d-simulator" },
  title: "3D Fire Fighting & Fire Alarm System Simulator | SGE Tools",
  description:
    "Interactive 3D simulator for Fire Hydrant, Sprinkler, Pump House (Main/Jockey/Diesel), FACP Fire Alarm, and FM-200 systems across multiple NBC 2016 building types.",
};

export default function Fire3DSimulatorPage() {
  return (
    <main id="main-content">
      <Fire3DSimulator />
    </main>
  );
}
