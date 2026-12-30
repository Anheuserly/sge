"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, MapPin, X } from "lucide-react";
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

const BUSINESSES = (ecosystemData as PartnerBusiness[]).filter((b) => Boolean(b.logo_url));

export default function VendorsPartnersGallery() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activePartner, setActivePartner] = useState<PartnerBusiness | null>(null);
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
              Click any partner logo to view their profile and portfolio on AMC MEP 24x7 One.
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

        {/* Logo-Only Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))",
            gap: "1rem",
          }}
        >
          {displayed.map((partner) => (
            <button
              key={partner.id}
              type="button"
              title={partner.name}
              aria-label={partner.name}
              onClick={() => setActivePartner(partner)}
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                height: "110px",
                padding: "1rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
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
            </button>
          ))}
        </div>
      </div>

      {/* Clickable Partner Detail Modal */}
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
