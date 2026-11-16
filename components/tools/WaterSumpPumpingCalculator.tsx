"use client";

import { useState } from "react";
import {
  Droplets,
  Building,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Send,
  Waves,
} from "lucide-react";
import { company } from "@/lib/content";

type FacilityCategory = "office" | "residential" | "hospital" | "school" | "factory" | "hotel";

interface WaterStandard {
  label: string;
  totalLpcd: number;
  domesticLpcd: number;
  flushingLpcd: number;
  description: string;
}

const waterStandards: Record<FacilityCategory, WaterStandard> = {
  office: {
    label: "Corporate Office / IT Park",
    totalLpcd: 45,
    domesticLpcd: 25,
    flushingLpcd: 20,
    description: "Standard commercial office with canteen and executive rest bays.",
  },
  residential: {
    label: "Residential Apartment / Township",
    totalLpcd: 135,
    domesticLpcd: 90,
    flushingLpcd: 45,
    description: "NBC 2016 Part 9 baseline for urban multi-storey residential towers.",
  },
  hospital: {
    label: "Hospital / Healthcare (per bed)",
    totalLpcd: 450,
    domesticLpcd: 300,
    flushingLpcd: 150,
    description: "In-patient hospital with clinical sterilisation, ICU, and commercial laundry.",
  },
  school: {
    label: "School / College Campus",
    totalLpcd: 45,
    domesticLpcd: 25,
    flushingLpcd: 20,
    description: "Day educational campus with laboratory and student sanitary blocks.",
  },
  factory: {
    label: "Industrial Plant / Manufacturing Shed",
    totalLpcd: 45,
    domesticLpcd: 30,
    flushingLpcd: 15,
    description: "Manufacturing workforce domestic and washroom water demand.",
  },
  hotel: {
    label: "Hotel / Hospitality (per guest)",
    totalLpcd: 180,
    domesticLpcd: 120,
    flushingLpcd: 60,
    description: "Guest rooms with continuous laundry and restaurant kitchen services.",
  },
};

export default function WaterSumpPumpingCalculator() {
  const [facility, setFacility] = useState<FacilityCategory>("office");
  const [occupancyCount, setOccupancyCount] = useState<number>(600);
  const [buildingHeightM, setBuildingHeightM] = useState<number>(30); // ~G+8 floors
  const [fireWaterSeparate, setFireWaterSeparate] = useState<boolean>(true);

  const std = waterStandards[facility];

  // Daily Demand Math
  const totalDailyLpd = occupancyCount * std.totalLpcd;
  const domesticDailyLpd = occupancyCount * std.domesticLpcd;
  const flushingDailyLpd = occupancyCount * std.flushingLpcd;

  const totalDailyKl = totalDailyLpd / 1000;
  const domesticDailyKl = domesticDailyLpd / 1000;
  const flushingDailyKl = flushingDailyLpd / 1000;

  // Sump Tank Sizing (NBC Norms)
  // Raw/Domestic Underground Sump: 1.0 day storage
  const domesticUgtKl = Math.ceil(domesticDailyKl * 1.0);
  // Flushing Underground Sump (Treated STP water): 1.0 day storage
  const flushingUgtKl = Math.ceil(flushingDailyKl * 1.0);
  // Overhead Tank (OHT): 8 hours storage (~0.33 day)
  const domesticOhtKl = Math.ceil(domesticDailyKl * 0.35);
  const flushingOhtKl = Math.ceil(flushingDailyKl * 0.35);

  // Mandatory Static Fire Sump (NBC Table 7: typically 100 KL or 150 KL for >15m)
  const fireSumpKl = buildingHeightM >= 24 ? 150 : buildingHeightM >= 15 ? 100 : 50;

  // Hydro-Pneumatic Booster Pump Sizing
  // Peak flow factor = 2.5x of average hourly rate
  const avgHourlyM3 = totalDailyKl / 10; // active 10 operational hours
  const peakFlowM3h = avgHourlyM3 * 2.5;
  const peakFlowLpm = (peakFlowM3h * 1000) / 60;

  // Total Dynamic Head (TDH) = Static height + friction losses (10m) + terminal pressure (1.5 Bar = 15m)
  const tdhMeters = buildingHeightM + 10 + 15;
  const tdhBar = tdhMeters / 10.197;

  // Booster Pump kW rating: P = (Q * H * 9.81) / (3600 * eta)
  const pumpKW = (peakFlowM3h * tdhMeters * 9.81) / (3600 * 0.65);
  const pumpHP = pumpKW * 1.341;

  // Pressure vessel diaphragm tank capacity
  const pressureVesselLitres = peakFlowLpm > 300 ? 500 : peakFlowLpm > 150 ? 300 : 200;

  const primaryPhone = company.phones[0] || "9871936847";
  const shareText = `*PHE Water Demand, Sump & Booster Pump Sizing (NBC Part 9) Summary*
• *Facility:* ${std.label} (${occupancyCount} Occupants / Beds)
• *Daily Consumption:* ${totalDailyKl.toFixed(1)} KL/day (Domestic: ${domesticDailyKl.toFixed(1)} KL + Flushing: ${flushingDailyKl.toFixed(1)} KL)
• *Underground Sump Capacities:*
  - Domestic Potable Sump: ${domesticUgtKl} KL (1-Day Storage)
  - Flushing Treated Sump: ${flushingUgtKl} KL
  - Mandatory Static Fire Sump: ${fireSumpKl} KL (NBC 2016 Part 4)
• *Overhead Tank (OHT):* Domestic ${domesticOhtKl} KL + Flushing ${flushingOhtKl} KL
• *Hydro-Pneumatic Booster Pump:* ${peakFlowLpm.toFixed(0)} LPM @ ${tdhMeters}m TDH (${tdhBar.toFixed(1)} Bar)
• *Pump Configuration:* 2 Working + 1 Standby (${Math.ceil(pumpKW)} kW / ${Math.ceil(pumpHP)} HP VFD) + ${pressureVesselLitres}L Pressure Vessel

Please quote for PHE plumbing piping, sump waterproofing, pump supply and installation.`;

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
            <Droplets size={13} /> NBC 2016 Vol. 2 Part 9 • CPWD Manual
          </span>
          <h2
            style={{
              fontSize: "clamp(1.25rem, 2.2vw, 1.65rem)",
              fontWeight: 800,
              margin: 0,
              fontFamily: "var(--font-heading)",
            }}
          >
            Water Sump, Domestic Demand &amp; Booster Pump Sizing Engine
          </h2>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Computes statutory per capita water demands, underground/overhead tank storage split, and hydro-pneumatic booster pumping head.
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
            color: "#67e8f9",
          }}
        >
          Daily Demand: {totalDailyKl.toFixed(1)} KL/day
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
          {/* Facility Type */}
          <div>
            <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--navy)", textTransform: "uppercase", marginBottom: "0.4rem" }}>
              1. Facility Category (NBC LPCD Norms)
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
              {(Object.keys(waterStandards) as FacilityCategory[]).map((key) => {
                const item = waterStandards[key];
                const active = facility === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFacility(key)}
                    style={{
                      padding: "0.65rem 0.75rem",
                      borderRadius: "8px",
                      textAlign: "left",
                      cursor: "pointer",
                      border: active ? "2px solid var(--navy)" : "1px solid var(--line)",
                      backgroundColor: active ? "var(--surface-alt)" : "#ffffff",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <strong style={{ display: "block", fontSize: "0.8rem", color: "var(--navy)" }}>
                      {item.label.split("/")[0]}
                    </strong>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)" }}>
                      {item.totalLpcd} LPCD ({item.domesticLpcd}D + {item.flushingLpcd}F)
                    </span>
                  </button>
                );
              })}
            </div>
            <p style={{ margin: "0.4rem 0 0", fontSize: "0.75rem", color: "var(--muted)" }}>
              {std.description}
            </p>
          </div>

          {/* Occupancy Count */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                2. Design Population / Occupancy Count
              </label>
              <strong style={{ fontSize: "0.95rem", color: "var(--brand)" }}>
                {occupancyCount.toLocaleString()} Persons
              </strong>
            </div>
            <input
              type="range"
              min={50}
              max={3000}
              step={50}
              value={occupancyCount}
              onChange={(e) => setOccupancyCount(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--brand)" }}
            />
          </div>

          {/* Building Height */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)" }}>
                3. Building Height (m)
              </label>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)" }}>
                {buildingHeightM} Meters (~{Math.round(buildingHeightM / 3.3)} Floors)
              </strong>
            </div>
            <input
              type="range"
              min={10}
              max={90}
              step={5}
              value={buildingHeightM}
              onChange={(e) => setBuildingHeightM(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--navy)" }}
            />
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
              Tank &amp; Booster Pump Sizing
            </span>

            {/* Sump Sizing Big Display */}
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
                Total Underground Water Sump Complex
              </span>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", margin: "0.2rem 0" }}>
                <strong style={{ fontSize: "2rem", fontWeight: 800, color: "var(--brand)", fontFamily: "var(--font-heading)" }}>
                  {domesticUgtKl + flushingUgtKl + fireSumpKl} KL Storage
                </strong>
              </div>
              <span style={{ fontSize: "0.82rem", color: "var(--navy)", fontWeight: 600 }}>
                {domesticUgtKl} KL Domestic + {flushingUgtKl} KL Flushing + {fireSumpKl} KL Dedicated Fire Static Sump
              </span>
            </div>

            {/* Matrix */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Overhead Tank (OHT) Size
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  {domesticOhtKl + flushingOhtKl} KL OHT
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  {domesticOhtKl} KL Dom + {flushingOhtKl} KL Flush
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Hydro-Pneumatic Flow
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--brand)" }}>
                  {peakFlowLpm.toFixed(0)} LPM ({peakFlowM3h.toFixed(1)} m³/h)
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  Peak instantaneous discharge
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Total Dynamic Head (TDH)
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  {tdhMeters} m ({tdhBar.toFixed(1)} Bar)
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  With 1.5 Bar at topmost tap
                </span>
              </div>

              <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", fontWeight: 600, display: "block" }}>
                  Booster Pump Set &amp; Tank
                </span>
                <strong style={{ fontSize: "1.05rem", color: "var(--navy)" }}>
                  2W + 1S ({Math.ceil(pumpKW)} kW)
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)" }}>
                  With {pressureVesselLitres}L Pressure Vessel
                </span>
              </div>
            </div>

            <div style={{ backgroundColor: "#ffffff", padding: "0.85rem", borderRadius: "10px", border: "1px solid var(--line)", fontSize: "0.74rem", color: "var(--muted)" }}>
              <strong>NBC 2016 Part 9 Water Balance:</strong>
              <div style={{ fontFamily: "monospace", color: "var(--navy)", marginTop: "0.2rem" }}>
                Total Daily = {occupancyCount} × {std.totalLpcd} = {totalDailyLpd.toLocaleString()} L/day ({totalDailyKl.toFixed(1)} KLD)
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
              <Send size={15} /> Send Water Sump Scope to WhatsApp →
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
              <FileText size={14} /> Print PHE Water Engineering Sheet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
