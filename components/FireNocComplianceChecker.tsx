"use client";

import { useState } from "react";
import {
  Flame,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Building,
  ArrowRight,
  FileCheck2,
  Send,
  Download,
} from "lucide-react";
import { company } from "@/lib/content";

type HeightClass = "low" | "medium" | "high" | "super";
type OccupancyClass = "business" | "mercantile" | "institutional" | "residential" | "industrial";
type BasementClass = "none" | "small" | "multilevel";

export default function FireNocComplianceChecker() {
  const [height, setHeight] = useState<HeightClass>("medium");
  const [occupancy, setOccupancy] = useState<OccupancyClass>("business");
  const [basement, setBasement] = useState<BasementClass>("multilevel");
  const [areaCategory, setAreaCategory] = useState<"small" | "medium" | "large">("medium");

  // NBC 2016 Part 4 Calculations
  const isHighRise = height === "medium" || height === "high" || height === "super";
  const isSuperHigh = height === "high" || height === "super";

  const requiresWetRiser = isHighRise || areaCategory === "large";
  const requiresSprinklers =
    basement === "multilevel" ||
    isHighRise ||
    occupancy === "mercantile" ||
    occupancy === "institutional";
  const requiresYardHydrant = areaCategory === "large" || isHighRise;
  const requiresDieselStandby = isHighRise || areaCategory !== "small";
  const requiresTwoStaircases = isHighRise || occupancy === "mercantile";
  const requiresStaircasePressurization = isSuperHigh;
  const requiresFireCommandCenter = height === "super" || (isHighRise && areaCategory === "large");

  const minTerraceTank = isHighRise ? "20,000 to 25,000 Litres" : "10,000 Litres";
  const minUndergroundSump =
    occupancy === "institutional" || occupancy === "mercantile"
      ? "2,00,000 Litres (200 KL)"
      : isHighRise
      ? "1,50,000 Litres (150 KL)"
      : "1,00,000 Litres (100 KL)";

  const pumpCapacity = isSuperHigh
    ? "2850 LPM @ 7.0 kg/cm²"
    : isHighRise
    ? "2280 LPM @ 7.0 kg/cm²"
    : "900 LPM @ 4.0 kg/cm²";

  const complianceItems = [
    {
      label: "Internal Fire Hydrant & Hose Reel Riser",
      status: requiresWetRiser ? "Mandatory (Wet Riser)" : "Down-comer System",
      standard: "NBC 2016 Cl. 5.1 / IS:3844",
      active: true,
    },
    {
      label: "Automatic Fire Sprinkler System",
      status: requiresSprinklers
        ? basement === "multilevel" && !isHighRise
          ? "Mandatory in Basements"
          : "Mandatory Across All Floors"
        : "Recommended for Basements",
      standard: "IS:15105 / NBC Part 4",
      active: requiresSprinklers,
    },
    {
      label: "External Yard Hydrant Ring Main Network",
      status: requiresYardHydrant ? "Mandatory (Ring 150mm MS)" : "Optional / Site Specific",
      standard: "IS:13039",
      active: requiresYardHydrant,
    },
    {
      label: "Diesel Engine Driven Standby Fire Pump",
      status: requiresDieselStandby
        ? "Mandatory (100% Secondary Backup)"
        : "Single Electrical Pump Permitted",
      standard: "NBC Cl. 5.2.2 / IS:12469",
      active: requiresDieselStandby,
    },
    {
      label: "Addressable Automatic Fire Alarm & PA Integration",
      status: isHighRise ? "Mandatory Addressable FAS" : "Manual Call Points & Hooters",
      standard: "IS:2189 / IS:15908",
      active: true,
    },
    {
      label: "Fire Escape Staircase Enclosure & Pressurization",
      status: requiresStaircasePressurization
        ? "Mandatory Pressurization (50 Pa)"
        : requiresTwoStaircases
        ? "Two Fire Doors (2-Hr Rated)"
        : "Standard Exit Route",
      standard: "NBC Cl. 4.4.2",
      active: requiresTwoStaircases,
    },
    {
      label: "Dedicated Fire Command Center & IBMS Desk",
      status: requiresFireCommandCenter ? "Mandatory on Ground Floor" : "Integrated Security Desk",
      standard: "NBC Part 4 / DFS Rule 33",
      active: requiresFireCommandCenter,
    },
  ];

  const primaryPhone = company.phones[0] || "9871936847";
  const shareText = `*Fire NOC & Statutory Compliance Diagnostic Result*
• Facility: ${occupancy.toUpperCase()} (${height.toUpperCase()} height, ${basement.toUpperCase()} basement)
• Pumping Capacity: ${pumpCapacity}
• Static Water Sump: ${minUndergroundSump}
• Automatic Sprinklers: ${requiresSprinklers ? "MANDATORY" : "Recommended"}
• Wet Riser Network: ${requiresWetRiser ? "MANDATORY" : "Down-comer"}
• Standby Diesel Pump: ${requiresDieselStandby ? "MANDATORY" : "Optional"}

We need S.S. Engineers technical assistance for Delhi Fire Service / Haryana Fire Service approval.`;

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
      {/* Header Banner */}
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
              backgroundColor: "rgba(200,24,29,0.15)",
              padding: "0.25rem 0.65rem",
              borderRadius: "4px",
              marginBottom: "0.4rem",
            }}
          >
            <ShieldCheck size={13} /> Statutory Life-Safety Diagnostic
          </span>
          <h3
            style={{
              fontSize: "clamp(1.2rem, 2vw, 1.55rem)",
              fontWeight: 800,
              margin: 0,
              fontFamily: "var(--font-heading)",
            }}
          >
            NBC 2016 &amp; Delhi Fire Service NOC Readiness Checker
          </h3>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Identify statutory life-safety equipment required for obtaining your Fire Safety Certificate (FSC / Fire NOC).
          </p>
        </div>

        <div
          style={{
            backgroundColor: "rgba(255,255,255,0.08)",
            padding: "0.5rem 0.9rem",
            borderRadius: "8px",
            fontSize: "0.78rem",
            fontWeight: 600,
            border: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          DFS • HFS • UPFS Aligned
        </div>
      </div>

      {/* Inputs & Evaluation */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "2rem",
          padding: "2rem",
        }}
      >
        {/* Left Inputs */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.35rem" }}>
          {/* Building Height */}
          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.82rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "var(--navy)",
                marginBottom: "0.5rem",
              }}
            >
              1. Building Height Category
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
              {[
                { key: "low", label: "Under 15m (Low-Rise)", desc: "Up to G+3 Floors" },
                { key: "medium", label: "15m – 24m (Mid-Rise)", desc: "Standard Commercial" },
                { key: "high", label: "24m – 30m (High-Rise)", desc: "Refuge Floor required" },
                { key: "super", label: "Above 30m+ (Super)", desc: "Helipad / Pressurization" },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setHeight(item.key as HeightClass)}
                  style={{
                    padding: "0.7rem 0.8rem",
                    borderRadius: "8px",
                    textAlign: "left",
                    cursor: "pointer",
                    border: height === item.key ? "2px solid var(--navy)" : "1px solid var(--line)",
                    backgroundColor: height === item.key ? "var(--surface-alt)" : "#ffffff",
                    transition: "all 0.15s ease",
                  }}
                >
                  <strong style={{ display: "block", fontSize: "0.82rem", color: "var(--navy)" }}>
                    {item.label}
                  </strong>
                  <span style={{ fontSize: "0.7rem", color: "var(--muted)" }}>{item.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Occupancy */}
          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.82rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "var(--navy)",
                marginBottom: "0.5rem",
              }}
            >
              2. Occupancy Classification (NBC Part 4)
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
              {[
                { key: "business", label: "Business & IT Office", code: "Group E" },
                { key: "mercantile", label: "Mercantile / Mall", code: "Group F" },
                { key: "institutional", label: "Hospital / Healthcare", code: "Group C" },
                { key: "residential", label: "Residential Tower", code: "Group A" },
                { key: "industrial", label: "Industrial & Storage", code: "Group G/J" },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setOccupancy(item.key as OccupancyClass)}
                  style={{
                    padding: "0.65rem 0.8rem",
                    borderRadius: "8px",
                    textAlign: "left",
                    cursor: "pointer",
                    border:
                      occupancy === item.key ? "2px solid var(--navy)" : "1px solid var(--line)",
                    backgroundColor: occupancy === item.key ? "var(--surface-alt)" : "#ffffff",
                    transition: "all 0.15s ease",
                  }}
                >
                  <strong style={{ display: "block", fontSize: "0.82rem", color: "var(--navy)" }}>
                    {item.label}
                  </strong>
                  <span style={{ fontSize: "0.7rem", color: "var(--muted)" }}>{item.code}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Basement Configuration */}
          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.82rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "var(--navy)",
                marginBottom: "0.5rem",
              }}
            >
              3. Basement Area &amp; Parking Levels
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem" }}>
              {[
                { key: "none", label: "No Basement" },
                { key: "small", label: "Single (<200 m²)" },
                { key: "multilevel", label: "Multi / >200 m²" },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setBasement(item.key as BasementClass)}
                  style={{
                    padding: "0.6rem 0.7rem",
                    borderRadius: "8px",
                    textAlign: "center",
                    cursor: "pointer",
                    border:
                      basement === item.key ? "2px solid var(--navy)" : "1px solid var(--line)",
                    backgroundColor: basement === item.key ? "var(--surface-alt)" : "#ffffff",
                    fontWeight: 600,
                    fontSize: "0.78rem",
                    color: basement === item.key ? "var(--navy)" : "var(--muted)",
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Output: Statutory Matrix */}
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
            <span
              style={{
                display: "block",
                fontSize: "0.74rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: "var(--muted)",
              }}
            >
              Statutory Life-Safety Checklist
            </span>
            <h4
              style={{
                fontSize: "1.25rem",
                fontWeight: 800,
                color: "var(--navy)",
                margin: "0.2rem 0 1rem",
              }}
            >
              Mandatory NBC 2016 Requirements
            </h4>

            {/* Critical Metrics Strip */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.65rem",
                marginBottom: "1.25rem",
              }}
            >
              <div
                style={{
                  backgroundColor: "#ffffff",
                  padding: "0.75rem",
                  borderRadius: "8px",
                  border: "1px solid var(--line)",
                }}
              >
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", display: "block" }}>
                  Underground Static Sump
                </span>
                <strong style={{ fontSize: "0.88rem", color: "var(--navy)" }}>
                  {minUndergroundSump}
                </strong>
              </div>
              <div
                style={{
                  backgroundColor: "#ffffff",
                  padding: "0.75rem",
                  borderRadius: "8px",
                  border: "1px solid var(--line)",
                }}
              >
                <span style={{ fontSize: "0.7rem", color: "var(--muted)", display: "block" }}>
                  Minimum Pump Flow
                </span>
                <strong style={{ fontSize: "0.88rem", color: "var(--navy)" }}>
                  {pumpCapacity}
                </strong>
              </div>
            </div>

            {/* Requirements Matrix */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
              {complianceItems.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: "#ffffff",
                    borderRadius: "8px",
                    padding: "0.65rem 0.85rem",
                    border: "1px solid var(--line)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.75rem",
                  }}
                >
                  <div>
                    <strong
                      style={{
                        display: "block",
                        fontSize: "0.8rem",
                        color: "var(--navy)",
                      }}
                    >
                      {item.label}
                    </strong>
                    <span style={{ fontSize: "0.7rem", color: "var(--muted)" }}>
                      {item.standard}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      padding: "0.25rem 0.55rem",
                      borderRadius: "4px",
                      whiteSpace: "nowrap",
                      backgroundColor: item.status.includes("Mandatory")
                        ? "rgba(200,24,29,0.1)"
                        : "var(--surface-alt)",
                      color: item.status.includes("Mandatory") ? "var(--brand)" : "var(--navy)",
                      border: item.status.includes("Mandatory")
                        ? "1px solid rgba(200,24,29,0.3)"
                        : "1px solid var(--line)",
                    }}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Action CTAs */}
          <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.6rem",
                padding: "0.85rem 1.25rem",
                borderRadius: "10px",
                backgroundColor: "#25D366",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "0.9rem",
                textDecoration: "none",
                boxShadow: "0 4px 12px rgba(37,211,102,0.3)",
                transition: "all 0.15s ease",
              }}
            >
              <Send size={15} /> Discuss Fire NOC Application on WhatsApp →
            </a>

            <a
              href="#contact"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.45rem",
                padding: "0.75rem 1rem",
                borderRadius: "10px",
                backgroundColor: "var(--navy)",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "0.86rem",
                textDecoration: "none",
                textAlign: "center",
              }}
            >
              Request DFS / Fire Authority Liaison
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
