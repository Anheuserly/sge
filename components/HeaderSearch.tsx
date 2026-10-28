"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function HeaderSearch() {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <form
      role="search"
      onSubmit={handleSearch}
      style={{
        display: "flex",
        alignItems: "center",
        backgroundColor: "#f8fafc",
        padding: "0.55rem 1.25rem",
        borderRadius: "30px",
        border: "1px solid #e2e8f0",
        width: "100%",
        maxWidth: "460px",
        transition: "all 0.2s",
        boxShadow: "inset 0 2px 4px rgba(0,0,0,0.02)",
      }}
    >
      <button
        type="submit"
        aria-label="Submit search"
        style={{
          background: "none",
          border: "none",
          padding: 0,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          style={{ marginRight: "0.75rem", color: "#64748b" }}
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
      </button>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search SGE catalog, services, or documents..."
        aria-label="Search SGE catalog, services, or documents"
        style={{
          border: "none",
          background: "transparent",
          outline: "none",
          fontSize: "0.92rem",
          width: "100%",
          color: "#1e293b",
        }}
      />
    </form>
  );
}
