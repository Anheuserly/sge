"use client";

import dynamic from "next/dynamic";

const Fire3DSimulator = dynamic(() => import("@/components/Fire3DSimulator"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: "100vw",
        height: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.75rem",
        backgroundColor: "#0b1120",
        color: "#f8fafc",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "#38bdf8" }}>
        Loading SGE FireStudio 3D Engine...
      </div>
      <div style={{ fontSize: "0.82rem", color: "#94a3b8" }}>
        Initializing WebGL PBR scene, NBC 2016 models &amp; hydraulic solver
      </div>
    </div>
  ),
});

export default function FireStudioLoader() {
  return <Fire3DSimulator />;
}
