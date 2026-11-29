import type { Metadata } from "next";
import Fire3DSimulator from "@/components/Fire3DSimulator";

export const metadata: Metadata = {
  alternates: { canonical: "/tools/firestudio" },
  title: "SGE FireStudio — 3D Fire Fighting & MEP Engineering Simulator | SGE Tools",
  description:
    "Interactive WebGL 3D studio for Fire Hydrant, Sprinkler, Pump House, FACP Fire Alarm, and FM-200 systems with custom building builder, pipe routing, hydraulics, and BOQ export.",
};

export default function FireStudioPage() {
  return (
    <main id="main-content">
      <Fire3DSimulator />
    </main>
  );
}
