"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import ecosystemData from "@/lib/amcmep-ecosystem.json";

interface PartnerBusiness {
  id: string;
  slug: string;
  name: string;
  city: string;
  cityShort?: string;
  business_type: string;
  category: string;
  brands: string[];
  verified: boolean;
  listings_count: number;
  clients_count?: number;
  logo_url: string | null;
  public_url: string;
}

const EXCLUDED_PARTNERS = [
  "arc 11",
  "arc11",
  "shree ganesh",
  "s.s. engineers",
  "ss engineers",
];

function isExcludedPartner(name: string): boolean {
  const lower = name.toLowerCase();
  return EXCLUDED_PARTNERS.some((term) => lower.includes(term));
}

const BUSINESSES = (ecosystemData as PartnerBusiness[]).filter(
  (b) => Boolean(b.logo_url) && !isExcludedPartner(b.name)
);

export default function VendorsPartnersGallery() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [brokenLogos, setBrokenLogos] = useState<Record<string, boolean>>({});

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const b of BUSINESSES) {
      if (b.category) set.add(b.category);
    }
    return ["All", ...Array.from(set).sort()];
  }, []);

  const displayed = useMemo(() => {
    return BUSINESSES.filter((b) => {
      if (brokenLogos[b.id]) return false;
      if (selectedCategory !== "All" && b.category !== selectedCategory) return false;
      return true;
    });
  }, [selectedCategory, brokenLogos]);

  return (
    <section
      id="vendors-gallery"
      style={{
        backgroundColor: "#f8fafc",
        padding: "4.5rem 0",
        borderTop: "1px solid #e2e8f0",
        borderBottom: "1px solid #e2e8f0",
      }}
    >
      <div className="container">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "1.25rem",
            marginBottom: "1.75rem",
          }}
        >
          <div>
            <span
              style={{
                display: "inline-block",
                fontSize: "0.75rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.14em",
                color: "var(--brand)",
                marginBottom: "0.4rem",
              }}
            >
              Registered Ecosystem Partners
            </span>
            <h2
              style={{
                margin: 0,
                fontSize: "clamp(1.6rem, 2.8vw, 2.2rem)",
                fontWeight: 800,
                color: "var(--navy)",
              }}
            >
              Vendors &amp; Business Partners
            </h2>
            <p style={{ margin: "0.45rem 0 0", color: "#475569", fontSize: "0.95rem", maxWidth: "560px" }}>
              Click any partner logo to open their live portfolio on AMC MEP 24x7 One.
            </p>
          </div>

          <Link
            href="/map"
            style={{
              padding: "0.58rem 1.1rem",
              borderRadius: "10px",
              backgroundColor: "var(--navy)",
              color: "#ffffff",
              fontSize: "0.84rem",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            Open 3D Campus Map ↗
          </Link>
        </div>

        {/* Category Filter Pills */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1.75rem" }}>
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: "0.42rem 0.9rem",
                  borderRadius: "999px",
                  border: active ? "1px solid var(--navy)" : "1px solid #cbd5e1",
                  backgroundColor: active ? "var(--navy)" : "#ffffff",
                  color: active ? "#ffffff" : "#334155",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Logo-Only Direct-Link Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))",
            gap: "1rem",
          }}
        >
          {displayed.map((partner) => (
            <a
              key={partner.id}
              href={partner.public_url}
              target="_blank"
              rel="noreferrer"
              title={`${partner.name} — Open Portfolio`}
              aria-label={`Open ${partner.name} portfolio`}
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                height: "110px",
                padding: "1rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
                textDecoration: "none",
                transition: "transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease",
              }}
            >
              <img
                src={partner.logo_url!}
                alt={partner.name}
                onError={() => setBrokenLogos((prev) => ({ ...prev, [partner.id]: true }))}
                style={{ maxHeight: "72px", maxWidth: "100%", objectFit: "contain" }}
                loading="lazy"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
