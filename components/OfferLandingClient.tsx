"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  PhoneCall,
  Send,
  ShieldCheck,
  Wrench,
} from "lucide-react";

const OFFER_PACKAGES = [
  {
    id: "Free Fire Safety & NOC Audit",
    badge: "FREE AUDIT",
    title: "Fire Safety & NOC Readiness Audit",
    desc: "On-site inspection of hydrant lines, pump room, sprinklers, fire alarm & NBC 2016 Part-IV compliance gap report.",
    points: [
      "Zero site-visit fee in Delhi NCR",
      "Pump & panel health check",
      "Fire NOC / renewal checklist",
    ],
    icon: ShieldCheck,
  },
  {
    id: "Turnkey Fire Fighting SITC",
    badge: "TURNKEY SITC",
    title: "Fire Hydrant, Sprinkler & Alarm",
    desc: "Complete Supply, Installation, Testing & Commissioning with CPRI-tested panels, UL/FM or IS-approved valves & pumps.",
    points: [
      "Main, Jockey & DG Pump sets",
      "Addressable FAS & Gas Suppression",
      "Hydro-testing & commissioning",
    ],
    icon: Flame,
  },
  {
    id: "Complete MEP & PHE / STP / WTP",
    badge: "BOQ EXECUTION",
    title: "Industrial MEP, PHE, RO & STP",
    desc: "End-to-end execution for factories, hospitals, warehouses & commercial towers with transparent itemized BOQ costing.",
    points: [
      "Low-noise PHE & pumping systems",
      "RO, WTP, Softener, STP & ETP",
      "As-built drawings & handover",
    ],
    icon: Building2,
  },
  {
    id: "24x7 Fire & MEP AMC",
    badge: "PRIORITY AMC",
    title: "Annual Maintenance Contract (AMC)",
    desc: "Preventive monthly maintenance, emergency breakdown response, and compliance logbooks for uninterrupted operations.",
    points: [
      "Monthly pump & DG trial runs",
      "Control panel & sensor servicing",
      "Priority NCR technician dispatch",
    ],
    icon: Wrench,
  },
];

const BRAND_CATEGORIES = [
  {
    category: "Fire Pumps, Valves & Hydrants",
    brands: [
      "Kirloskar",
      "Grundfos",
      "Wilo",
      "KSB",
      "HD Fire",
      "Newage",
      "Tyco",
      "L&T Valves",
      "Zoloto",
      "Audco",
    ],
  },
  {
    category: "Fire Alarm & Gas Suppression",
    brands: [
      "Honeywell / Notifier",
      "Siemens",
      "Ravel",
      "Agni",
      "Kidde",
      "Viking",
      "System Sensor",
      "Apollo",
    ],
  },
  {
    category: "Switchgear, Panels & Cables",
    brands: [
      "Schneider Electric",
      "L&T Switchgear",
      "ABB",
      "Havells",
      "Polycab",
      "KEI",
      "Finolex",
      "Multispan",
      "Salzer",
    ],
  },
  {
    category: "PHE, Sanitaryware & Piping",
    brands: [
      "Kohler",
      "Jaquar",
      "Hindware",
      "Euronics",
      "Schell",
      "Jayna",
      "A.O. Smith",
      "Astral Pipes",
      "Supreme",
      "Jindal Hissar",
    ],
  },
  {
    category: "Water Treatment (RO / WTP / STP / ETP)",
    brands: [
      "Ion Exchange (ZeroB)",
      "Pentair",
      "Dow Filmtec",
      "Sintex",
      "Aster",
      "UKL",
    ],
  },
];

export default function OfferLandingClient() {
  const [selectedOffer, setSelectedOffer] = useState(OFFER_PACKAGES[0].id);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/service-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          company: company.trim(),
          location: location.trim() || company.trim(),
          service: selectedOffer,
          source: "sge.org.in/offer",
          message: `${company ? `Company: ${company}\n` : ""}Offer: ${selectedOffer}\n${message}`,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(data.message || "Could not submit request right now.");
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed. Please call or WhatsApp us directly.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = `https://wa.me/919871936847?text=${encodeURIComponent(
    `Hello Shree Ganesh Enterprises, I am interested in "${selectedOffer}". Name: ${name || "-"}, Company: ${company || "-"}, Site: ${location || "-"}.`
  )}`;

  return (
    <main id="main-content" style={{ background: "#f8fafc", color: "#0f172a" }}>
      {/* Hero Banner */}
      <section
        style={{
          background: "linear-gradient(135deg, #142234 0%, #1e293b 60%, #6b1d14 100%)",
          color: "#ffffff",
          padding: "3.5rem 1.25rem",
        }}
      >
        <div style={{ maxWidth: 1140, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem", alignItems: "center" }}>
          <div>
            <span
              style={{
                display: "inline-block",
                background: "rgba(201, 151, 56, 0.2)",
                border: "1px solid rgba(201, 151, 56, 0.6)",
                color: "#fde68a",
                padding: "0.35rem 0.85rem",
                borderRadius: 999,
                fontSize: "0.75rem",
                fontWeight: 800,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                marginBottom: "0.9rem",
              }}
            >
              Special Project Offer • Delhi NCR &amp; Pan-India
            </span>
            <h1
              style={{
                fontSize: "clamp(1.85rem, 3.4vw, 2.65rem)",
                fontWeight: 800,
                lineHeight: 1.15,
                margin: "0 0 0.9rem",
                color: "#ffffff",
              }}
            >
              Free Site Fire &amp; MEP Audit + Itemized BOQ Costing
            </h1>
            <p
              style={{
                fontSize: "1rem",
                lineHeight: 1.6,
                color: "#cbd5e1",
                margin: "0 0 1.5rem",
                maxWidth: 560,
              }}
            >
              Partner with <strong>Shree Ganesh Enterprises</strong> for turnkey Fire Protection,
              PHE, HVAC, STP/WTP, and 24×7 AMC. Get an engineering-backed BOQ review and site
              compliance roadmap within 24 hours.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
              <a
                href="#claim-offer"
                style={{
                  padding: "0.8rem 1.35rem",
                  borderRadius: 10,
                  background: "#9f2d20",
                  color: "#ffffff",
                  fontWeight: 700,
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <ClipboardCheck size={18} /> Claim Free Offer
              </a>
              <a
                href="tel:+919871936847"
                style={{
                  padding: "0.8rem 1.25rem",
                  borderRadius: 10,
                  background: "rgba(255,255,255,0.12)",
                  border: "1px solid rgba(255,255,255,0.28)",
                  color: "#ffffff",
                  fontWeight: 700,
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <PhoneCall size={17} /> +91 98719 36847
              </a>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "1.25rem",
                marginTop: "1.5rem",
                fontSize: "0.85rem",
                color: "#e2e8f0",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Award size={16} color="#fbbf24" /> 24+ Years Experience
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <ShieldCheck size={16} color="#fbbf24" /> NBC 2016 &amp; IS Compliant
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <CheckCircle2 size={16} color="#fbbf24" /> 24-Hr BOQ Turnaround
              </span>
            </div>
          </div>

          {/* Quick Lead Card in Hero */}
          <div
            id="claim-offer"
            style={{
              background: "#ffffff",
              color: "#0f172a",
              borderRadius: 16,
              padding: "1.5rem",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.28)",
            }}
          >
            {submitted ? (
              <div style={{ textAlign: "center", padding: "1.5rem 0.5rem" }}>
                <CheckCircle2 size={44} color="#059669" style={{ margin: "0 auto 0.75rem" }} />
                <h2 style={{ margin: "0 0 0.4rem", fontSize: "1.3rem", fontWeight: 800 }}>
                  Offer Request Received!
                </h2>
                <p style={{ margin: "0 0 1.25rem", fontSize: "0.9rem", color: "#475569" }}>
                  Our engineering team will contact you shortly for <strong>{selectedOffer}</strong>.
                </p>
                <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: "0.65rem 1.1rem",
                      borderRadius: 8,
                      background: "#16a34a",
                      color: "#fff",
                      fontWeight: 700,
                      textDecoration: "none",
                      fontSize: "0.88rem",
                    }}
                  >
                    Message on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    style={{
                      padding: "0.65rem 1.1rem",
                      borderRadius: 8,
                      border: "1px solid #cbd5e1",
                      background: "#fff",
                      fontWeight: 600,
                      cursor: "pointer",
                      fontSize: "0.88rem",
                    }}
                  >
                    Submit Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#9f2d20", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  Request Site Visit / Quote
                </div>
                <h2 style={{ margin: "0.2rem 0 1rem", fontSize: "1.25rem", fontWeight: 800 }}>
                  Get Your Custom Offer
                </h2>

                {error && (
                  <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "0.6rem 0.75rem", borderRadius: 8, fontSize: "0.82rem", marginBottom: "0.75rem" }}>
                    {error}
                  </div>
                )}

                <div style={{ display: "grid", gap: "0.65rem" }}>
                  <select
                    value={selectedOffer}
                    onChange={(e) => setSelectedOffer(e.target.value)}
                    style={fieldStyle}
                    aria-label="Select Offer Package"
                  >
                    {OFFER_PACKAGES.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.title}
                      </option>
                    ))}
                  </select>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
                    <input
                      required
                      placeholder="Your Name *"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      style={fieldStyle}
                    />
                    <input
                      required
                      placeholder="Phone / WhatsApp *"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      style={fieldStyle}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
                    <input
                      placeholder="Company / Project Name"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      style={fieldStyle}
                    />
                    <input
                      placeholder="Site City (e.g. Noida, Sonipat)"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      style={fieldStyle}
                    />
                  </div>

                  <input
                    type="email"
                    placeholder="Work Email (optional)"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={fieldStyle}
                  />

                  <textarea
                    rows={2}
                    placeholder="Project scope, area (sq.ft), or BOQ requirement..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    style={{ ...fieldStyle, height: "auto", padding: "0.55rem 0.75rem" }}
                  />

                  <button
                    type="submit"
                    disabled={submitting}
                    style={{
                      height: 44,
                      borderRadius: 10,
                      border: "none",
                      background: "#9f2d20",
                      color: "#ffffff",
                      fontWeight: 800,
                      fontSize: "0.95rem",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                    }}
                  >
                    <Send size={16} /> {submitting ? "Sending..." : "Claim Offer & Request Callback"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Offer Packages Grid */}
      <section style={{ maxWidth: 1140, margin: "0 auto", padding: "3rem 1.25rem" }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h2 style={{ fontSize: "1.65rem", fontWeight: 800, margin: "0 0 0.4rem", color: "#142234" }}>
            Select an Engineering Offer
          </h2>
          <p style={{ margin: 0, color: "#64748b", fontSize: "0.95rem" }}>
            Click any package below to pre-select it in the quote form above.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.1rem" }}>
          {OFFER_PACKAGES.map((pkg) => {
            const Icon = pkg.icon;
            const active = selectedOffer === pkg.id;
            return (
              <div
                key={pkg.id}
                onClick={() => {
                  setSelectedOffer(pkg.id);
                  document.getElementById("claim-offer")?.scrollIntoView({ behavior: "smooth" });
                }}
                style={{
                  background: "#ffffff",
                  borderRadius: 14,
                  padding: "1.35rem",
                  border: active ? "2px solid #9f2d20" : "1px solid #dbe2ea",
                  boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.6rem",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: active ? "#9f2d20" : "#142234",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon size={19} />
                  </div>
                  <span
                    style={{
                      fontSize: "0.68rem",
                      fontWeight: 800,
                      padding: "0.2rem 0.6rem",
                      borderRadius: 999,
                      background: "#fef2f2",
                      color: "#9f2d20",
                      border: "1px solid #fecaca",
                    }}
                  >
                    {pkg.badge}
                  </span>
                </div>
                <h3 style={{ margin: "0.25rem 0 0", fontSize: "1.05rem", fontWeight: 800 }}>
                  {pkg.title}
                </h3>
                <p style={{ margin: 0, fontSize: "0.86rem", color: "#64748b", lineHeight: 1.5 }}>
                  {pkg.desc}
                </p>
                <ul style={{ margin: "0.3rem 0 0", paddingLeft: "1.1rem", fontSize: "0.83rem", color: "#334155", lineHeight: 1.6 }}>
                  {pkg.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Brands & OEM Partners We Supply */}
        <div
          style={{
            marginTop: "3rem",
            background: "#ffffff",
            border: "1px solid #dbe2ea",
            borderRadius: 16,
            padding: "2rem 1.5rem",
            boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
            <span
              style={{
                fontSize: "0.72rem",
                fontWeight: 800,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "#9f2d20",
              }}
            >
              Approved OEM Makes &amp; Supply Network
            </span>
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: 800,
                margin: "0.25rem 0 0.4rem",
                color: "#142234",
              }}
            >
              Brands We Supply, Install &amp; Commission
            </h2>
            <p style={{ margin: 0, color: "#64748b", fontSize: "0.9rem" }}>
              100% genuine OEM-sourced equipment with Manufacturer Test Certificates (MTC) &amp; warranty.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "1rem",
            }}
          >
            {BRAND_CATEGORIES.map((group) => (
              <div
                key={group.category}
                style={{
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: 12,
                  padding: "1rem",
                }}
              >
                <div
                  style={{
                    fontSize: "0.78rem",
                    fontWeight: 800,
                    color: "#142234",
                    marginBottom: "0.65rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                  }}
                >
                  {group.category}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                  {group.brands.map((brand) => (
                    <span
                      key={brand}
                      style={{
                        fontSize: "0.78rem",
                        fontWeight: 600,
                        padding: "0.25rem 0.6rem",
                        borderRadius: 999,
                        background: "#ffffff",
                        border: "1px solid #cbd5e1",
                        color: "#334155",
                      }}
                    >
                      {brand}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: "2rem" }}>
          <Link href="/tools" style={{ color: "#9f2d20", fontWeight: 700, textDecoration: "none", fontSize: "0.92rem" }}>
            Explore SGE Free MEP Engineering Calculators →
          </Link>
        </div>
      </section>
    </main>
  );
}

const fieldStyle: React.CSSProperties = {
  width: "100%",
  height: 40,
  border: "1px solid #cbd5e1",
  borderRadius: 8,
  padding: "0 0.75rem",
  fontSize: "0.88rem",
  background: "#ffffff",
  color: "#0f172a",
  boxSizing: "border-box",
};
