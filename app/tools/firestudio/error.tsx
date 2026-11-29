"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function FireStudioError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("FireStudio crashed:", error);
  }, [error]);

  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1rem",
        padding: "2rem",
        backgroundColor: "#0b1120",
        color: "#f8fafc",
        textAlign: "center",
      }}
    >
      <h2 style={{ margin: 0, fontSize: "1.4rem", fontWeight: 800, color: "#f87171" }}>
        SGE FireStudio could not load
      </h2>
      <p style={{ margin: 0, maxWidth: 480, fontSize: "0.9rem", color: "#cbd5e1" }}>
        {error?.message || "A client-side WebGL or rendering error occurred."}
      </p>
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}>
        <button
          type="button"
          onClick={() => reset()}
          style={{
            padding: "0.65rem 1.2rem",
            borderRadius: 8,
            border: "none",
            backgroundColor: "#2563eb",
            color: "#ffffff",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Try Again
        </button>
        <Link
          href="/tools"
          style={{
            padding: "0.65rem 1.2rem",
            borderRadius: 8,
            border: "1px solid rgba(148,163,184,0.3)",
            color: "#e2e8f0",
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          Back to Tools
        </Link>
        <Link
          href="/about#contact"
          style={{
            padding: "0.65rem 1.2rem",
            borderRadius: 8,
            border: "1px solid rgba(248,113,113,0.4)",
            color: "#fca5a5",
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          Report Issue
        </Link>
      </div>
    </div>
  );
}
