"use client";

import { useState } from "react";
import {
  Wind,
  Fan,
  Flame,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Send,
  Building,
} from "lucide-react";
import { company } from "@/lib/content";

export default function BasementVentilationCalculator() {
  const [areaM2, setAreaM2] = useState<number>(2500); // ~27,000 sq.ft.
  const [heightM, setHeightM] = useState<number>(3.5);
  const [carCount, setCarCount] = useState<number>(85);

  // Volume
  const volumeM3 = areaM2 * heightM;
  const areaSqFt = areaM2 * 10.764;

  // 1. Normal Ventilation: 6 ACH (Air changes per hour for Carbon Monoxide clearance)
  const normalAch = 6;
  const normalExhaustM3h = volumeM3 * normalAch;
  const normalExhaustCfm = Math.round(normalExhaustM3h * 0.5886);

  // 2. Emergency Smoke Exhaust: 12 ACH (Mandatory NBC 2016 Part 4)
  const fireAch = 12;
  const fireExhaustM3h = volumeM3 * fireAch;
  const fireExhaustCfm = Math.round(fireExhaustM3h * 0.5886);

  // 3. Fresh Air Supply: 80% of Exhaust (maintains slight negative pressure)
  const freshAirCfm = Math.round(fireExhaustCfm * 0.80);

  // 4. Impulse / Induction Jet Fan Sizing
  // ~1 Jet Fan per 280 m2 of basement floor area
  const jetFansCount = Math.max(2, Math.ceil(areaM2 / 280));

  // 5. Main Exhaust Fans: 2 Fans (50% each for dual redundancy)
  const perFanCfm = Math.round(fireExhaustCfm / 2);
  const fanMotorKw = Math.ceil((fireExhaustCfm * 300) / (1000 * 0.65 * 2118)); // ~300 Pa static pressure

  const primaryPhone = company.phones[0] || "9871936847";
  const shareText = `*Basement Mechanical Ventilation & Smoke Exhaust (NBC 2016) Summary*
• *Basement Footprint:* ${areaM2.toLocaleString()} m² (${areaSqFt.toLocaleString(undefined, { maximumFractionDigits: 0 })} sq.ft.) × ${heightM}m Height (${volumeM3.toLocaleString()} m³)
• *Parking Capacity:* ${carCount} Cars
• *Normal Ventilation (6 ACH for CO):* ${normalExhaustCfm.toLocaleString()} CFM (${(normalExhaustM3h / 3600).toFixed(1)} m³/s)
• *Emergency Smoke Exhaust (12 ACH Fire Mode):* ${fireExhaustCfm.toLocaleString()} CFM (Mandatory NBC Part 4 Cl. 3.4.6)
• *Fresh Air Supply (80%):* ${freshAirCfm.toLocaleString()} CFM (Negative pressure preserved)
• *Induction Jet Fan System:* ${jetFansCount} × 50N Thrust Jet Fans (Ductless Basement Architecture)
• *Dual Main Axial Exhaust Fans:* 2 × ${perFanCfm.toLocaleString()} CFM Fans (250°C for 2 Hours Class H Fire Rated)

Please quote for axial exhaust fans, jet fans, fire dampers, and CO sensor integration.`;

  const waUrl = `https://wa.me/91${primaryPhone}?text=${encodeURIComponent(shareText)}`;

  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "20px",
        border: "1px solid var(--line)",
        boxShadow: "0 10px 30px rgba(11,19,43,0.06)",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          backgroundColor: "var(--navy)",
          color: "#ffffff",
          padding: "1.75rem 2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              fontSize: "0.74rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--brand)",
              backgroundColor: "rgba(200,24,29,0.18)",
              padding: "0.25rem 0.65rem",
              borderRadius: "4px",
              marginBottom: "0.4rem",
            }}
          >
            <Wind size={13} /> NBC 2016 Part 4 Cl. 3.4.6 • ASHRAE 62.1
          </span>
          <h2
            style={{
              fontSize: "clamp(1.25rem, 2.2vw, 1.65rem)",
              fontWeight: 800,
              margin: 0,
              fontFamily: "var(--font-heading)",
            }}
          >
            Basement Ventilation &amp; Smoke Clearance Sizing Engine
          </h2>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Calculates 6 ACH normal CO exhaust, 12 ACH fire smoke exhaust, and impulse jet fan counts to eliminate stagnant air zones.
          </p>
        </div>

        <div
          style={{
            backgroundColor: "rgba(255,255,255,0.08)",
            padding: "0.5rem 0.9rem",
            borderRadius: "8px",
            border: "1px solid rgba(255,255,255,0.15)",
            fontSize: "0.82rem",
            fontWeight: 700,
            color: "#fb923c",
          }}
        >
          Fire Exhaust: {fireExhaustCfm.toLocaleString()} CFM
        </div>
      </div>

      {/* Inputs & Outputs */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))",
          gap: "2rem",
          padding: "2rem",
        }}
      >
        {/* Left Inputs */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.35rem" }}>
          {/* Basement Area */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                1. Basement Floor Footprint (m²)
              </label>
              <strong style={{ fontSize: "0.95rem", color: "var(--brand)" }}>
                {areaM2.toLocaleString()} m² ({areaSqFt.toLocaleString(undefined, { maximumFractionDigits: 0 })} sq.ft.)
              </strong>
            </div>
            <input
              type="range"
              min={500}
              max={15000}
              step={250}
              value={areaM2}
              onChange={(e) => setAreaM2(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--brand)" }}
            />
          </div>

          {/* Clear Height */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                2. Clear Floor-to-Soffit Height (m)
              </label>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)" }}>
                {heightM.toFixed(1)} Meters
              </strong>
            </div>
            <input
              type="range"
              min={2.8}
              max={6.0}
              step={0.1}
              value={heightM}
              onChange={(e) => setHeightM(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--navy)" }}
            />
          </div>

          {/* Parking Stalls */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                3. Estimated Car Parking Bays
              </label>
              <strong style={{ fontSize: "0.85rem", color: "var(--navy)" }}>
                {carCount} Cars
              </strong>
            </div>
            <input
              type="number"
              min={10}
              max={1000}
              value={carCount}
              onChange={(e) => setCarCount(Number(e.target.value))}
              style={{ width: "100%", padding: "0.5rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.88rem" }}
            />
          </div>

          {/* Volume Summary Pill */}
          <div style={{ backgroundColor: "var(--surface-alt)", padding: "1rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
            <span style={{ fontSize: "0.74rem", fontWeight: 700, textTransform: "uppercase", color: "var(--muted)", display: "block" }}>
              Computed Basement Volume
            </span>
            <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", margin: "0.2rem 0" }}>
              <strong style={{ fontSize: "1.45rem", color: "var(--navy)", fontWeight: 800 }}>
                {volumeM3.toLocaleString()} m³
              </strong>
              <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                ({(volumeM3 * 35.315).toLocaleString(undefined, { maximumFractionDigits: 0 })} cu.ft.)
              </span>
            </div>
            <span style={{ fontSize: "0.74rem", color: "var(--muted)" }}>
              NBC 2016 Part 4 mandates continuous mechanical exhaust for all basements exceeding 200 m².
            </span>
          </div>
        </div>

        {/* Right Output Dashboard */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "var(--surface-alt)",
            borderRadius: "16px",
            border: "1px solid var(--line)",
            padding: "1.75rem",
          }}
        >
          <div>
            <span style={{ fontSize: "0.74rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--muted)" }}>
              Ventilation Airflow &amp; Fan Sizing
            </span>

            {/* Fire Smoke CFM Big Display */}
            <div
              style={{
                backgroundColor: "#ffffff",
                padding: "1.25rem",
                borderRadius: "12px",
                border: "1px solid var(--line)",
                margin: "0.6rem 0 1.25rem",
              }}
            >
              <span style={{ fontSize: "0.74rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                Emergency Smoke Exhaust Capacity (12 ACH Fire Mode)
              </span>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", margin: "0.2rem 0" }}>
                <strong style={{ fontSize: "2.1rem", fontWeight: 800, color: "var(--brand)", fontFamily: "var(--font-heading)" }}>
                  {fireExhaustCfm.toLocaleString()} CFM
                </strong>
                <span style={{ fontSize: "0.95rem", color: "var(--muted)", fontWeight: 600 }}>
                  ({(fireExhaustM3h / 3600).toFixed(1)} m³/s)
                </span>
              </div>
              <span style={{ fontSize: "0.76rem", color: "#16a34a", fontWeight: 600 }}>
                ✓ Class H Motors Rated for 250°C for 2 Hours (NBC Mandated)
              </span>
            </div>

            {/* Matrix */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Normal Ventilation (6 ACH)
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  {normalExhaustCfm.toLocaleString()} CFM
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  Continuous CO dilution
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Fresh Air Supply (80%)
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  {freshAirCfm.toLocaleString()} CFM
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  Maintains negative pressure
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Impulse Jet Fans (Ductless)
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--brand)" }}>
                  {jetFansCount} Jet Fans (50N)
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  Eliminates sheet metal ducts
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Main Dual Axial Fans
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  2 × {perFanCfm.toLocaleString()} CFM
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  ~{fanMotorKw} kW Total Fan Power
                </span>
              </div>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)", fontSize: "0.74rem", color: "var(--muted)" }}>
              <strong>NBC 2016 Part 4 Cl. 3.4.6 Formulation:</strong>
              <div style={{ fontFamily: "monospace", color: "var(--navy)", marginTop: "0.2rem" }}>
                Fire Exhaust = ({volumeM3.toLocaleString()} m³ × 12 ACH) / 3600 = {(fireExhaustM3h / 3600).toFixed(1)} m³/s ({fireExhaustCfm.toLocaleString()} CFM)
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                padding: "0.85rem 1.25rem",
                borderRadius: "10px",
                backgroundColor: "#25D366",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "0.9rem",
                textDecoration: "none",
                boxShadow: "0 4px 12px rgba(37,211,102,0.3)",
              }}
            >
              <Send size={15} /> Send Ventilation Sizing to WhatsApp →
            </a>

            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") window.print();
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.45rem",
                padding: "0.7rem 1rem",
                borderRadius: "8px",
                backgroundColor: "#ffffff",
                color: "var(--navy)",
                border: "1px solid var(--line)",
                fontWeight: 600,
                fontSize: "0.84rem",
                cursor: "pointer",
              }}
            >
              <FileText size={14} /> Print Basement Ventilation Engineering Sheet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
