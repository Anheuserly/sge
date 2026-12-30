"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, MapPin, Search, X } from "lucide-react";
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

const BUSINESSES = ecosystemData as PartnerBusiness[];

const CATEGORY_COLORS: Record<string, string> = {
  "Fire Safety": "#dc2626",
  Electrical: "#d97706",
  "Plumbing & Piping": "#0284c7",
  HVAC: "#059669",
  "ELV & Security": "#7c3aed",
  "Interiors & Consulting": "#2563eb",
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
}

export default function VendorsPartnersGallery() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [activePartner, setActivePartner] = useState<PartnerBusiness | null>(null);
  const [brokenLogos, setBrokenLogos] = useState<Record<string, boolean>>({});

  const categories = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of BUSINESSES) {
      counts[b.category] = (counts[b.category] || 0) + 1;
    }
    return ["All", ...Object.keys(counts).sort()];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = BUSINESSES.filter((b) => {
      if (selectedCategory !== "All" && b.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        (b.brands || []).some((br) => br.toLowerCase().includes(q))
      );
    });
    // Show businesses with logos first so the logo gallery is visually rich immediately
    return [...list].sort((a, b) => Number(Boolean(b.logo_url)) - Number(Boolean(a.logo_url)));
  }, [selectedCategory, query]);

  const displayed = showAll || query.trim() ? filtered : filtered.slice(0, 16);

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
            marginBottom: "2rem",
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
              Verified Network • {BUSINESSES.length} Partners
            </span>
            <h2
              style={{
                margin: 0,
                fontSize: "clamp(1.6rem, 2.8vw, 2.2rem)",
                fontWeight: 800,
                color: "var(--navy)",
              }}
            >
              Vendors &amp; Business Partners Gallery
            </h2>
            <p style={{ margin: "0.45rem 0 0", color: "#475569", fontSize: "0.95rem", maxWidth: "620px" }}>
              Click any vendor or partner logo to inspect their capabilities, brands, and live portfolio on AMC MEP 24x7 One.
            </p>
          </div>

          <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ position: "relative" }}>
              <Search
                size={15}
                style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#64748b" }}
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search vendor, brand, city..."
                style={{
                  padding: "0.55rem 0.9rem 0.55rem 2.2rem",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  fontSize: "0.86rem",
                  minWidth: "230px",
                  color: "#0f172a",
                }}
              />
            </div>
            <Link
              href="/map"
              style={{
                padding: "0.55rem 1rem",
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
        </div>

        {/* Category Filter Pills */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1.75rem" }}>
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setShowAll(false);
                }}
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

        {/* Clickable Logo Cards Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: "1rem",
          }}
        >
          {displayed.map((partner) => {
            const accent = CATEGORY_COLORS[partner.category] || "#2563eb";
            const hasValidLogo = Boolean(partner.logo_url) && !brokenLogos[partner.id];

            return (
              <button
                key={partner.id}
                type="button"
                onClick={() => setActivePartner(partner)}
                style={{
                  textAlign: "left",
                  backgroundColor: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "14px",
                  padding: "1rem",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                  boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
                  transition: "transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease",
                }}
              >
                <div
                  style={{
                    height: "76px",
                    borderRadius: "10px",
                    backgroundColor: "#f8fafc",
                    border: "1px solid #f1f5f9",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0.5rem",
                    overflow: "hidden",
                  }}
                >
                  {hasValidLogo ? (
                    <img
                      src={partner.logo_url!}
                      alt={partner.name}
                      onError={() => setBrokenLogos((prev) => ({ ...prev, [partner.id]: true }))}
                      style={{ maxHeight: "56px", maxWidth: "100%", objectFit: "contain" }}
                      loading="lazy"
                    />
                  ) : (
                    <span
                      style={{
                        width: "44px",
                        height: "44px",
                        borderRadius: "12px",
                        backgroundColor: `${accent}18`,
                        color: accent,
                        fontWeight: 800,
                        fontSize: "0.95rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {initials(partner.name)}
                    </span>
                  )}
                </div>

                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                    <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "#0f172a", lineHeight: 1.3 }}>
                      {partner.name}
                    </span>
                    {partner.verified && <CheckCircle2 size={14} style={{ color: "#16a34a", flexShrink: 0 }} />}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "0.4rem", gap: "0.5rem" }}>
                    <span
                      style={{
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        color: accent,
                        backgroundColor: `${accent}14`,
                        padding: "0.18rem 0.5rem",
                        borderRadius: "6px",
                      }}
                    >
                      {partner.category}
                    </span>
                    <span style={{ fontSize: "0.72rem", color: "#64748b" }}>{partner.cityShort || partner.city}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {!showAll && !query.trim() && filtered.length > 16 && (
          <div style={{ textAlign: "center", marginTop: "2rem" }}>
            <button
              type="button"
              onClick={() => setShowAll(true)}
              style={{
                padding: "0.68rem 1.5rem",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                color: "var(--navy)",
                fontWeight: 700,
                fontSize: "0.88rem",
                cursor: "pointer",
              }}
            >
              Show All {filtered.length} Verified Partners
            </button>
          </div>
        )}
      </div>

      {/* Clickable Partner / Vendor Detail Modal */}
      {activePartner && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActivePartner(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 60,
            backgroundColor: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "18px",
              maxWidth: "480px",
              width: "100%",
              padding: "1.5rem",
              boxShadow: "0 24px 48px rgba(15, 23, 42, 0.25)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
              <div>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", color: "var(--brand)" }}>
                  {activePartner.category} • {activePartner.business_type}
                </span>
                <h3 style={{ margin: "0.25rem 0 0", fontSize: "1.25rem", fontWeight: 800, color: "#0f172a" }}>
                  {activePartner.name}
                </h3>
                <p style={{ margin: "0.25rem 0 0", fontSize: "0.85rem", color: "#475569", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                  <MapPin size={14} /> {activePartner.city}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePartner(null)}
                aria-label="Close partner details"
                style={{ border: "none", background: "#f1f5f9", borderRadius: "8px", padding: "0.4rem", cursor: "pointer" }}
              >
                <X size={18} />
              </button>
            </div>

            {activePartner.brands && activePartner.brands.length > 0 && (
              <div style={{ marginTop: "1rem" }}>
                <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", margin: "0 0 0.4rem" }}>
                  Authorized Brands &amp; Specialties
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                  {activePartner.brands.slice(0, 8).map((brand) => (
                    <span
                      key={brand}
                      style={{
                        fontSize: "0.76rem",
                        backgroundColor: "#f1f5f9",
                        color: "#334155",
                        padding: "0.25rem 0.6rem",
                        borderRadius: "6px",
                        fontWeight: 600,
                      }}
                    >
                      {brand}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem", flexWrap: "wrap" }}>
              <a
                href={activePartner.public_url}
                target="_blank"
                rel="noreferrer"
                style={{
                  flex: 1,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.4rem",
                  backgroundColor: "var(--brand)",
                  color: "#ffffff",
                  padding: "0.68rem 1rem",
                  borderRadius: "10px",
                  fontWeight: 700,
                  fontSize: "0.86rem",
                  textDecoration: "none",
                }}
              >
                <span>Open Portfolio on amcmep.in</span>
                <ExternalLink size={14} />
              </a>
              <Link
                href="/about#contact"
                onClick={() => setActivePartner(null)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0.68rem 1rem",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  color: "#0f172a",
                  fontWeight: 600,
                  fontSize: "0.86rem",
                  textDecoration: "none",
                }}
              >
                Enquire via SGE
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
