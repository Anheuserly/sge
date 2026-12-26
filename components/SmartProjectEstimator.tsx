"use client";

import { useState, useId } from "react";
import {
  Calculator,
  Building2,
  Flame,
  Zap,
  Wrench,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Share2,
  ArrowRight,
  Clock,
  Droplets,
  DollarSign,
  Send,
} from "lucide-react";
import { company } from "@/lib/content";

type FacilityType =
  | "commercial"
  | "datacenter"
  | "residential"
  | "industrial"
  | "hospital"
  | "retail";

interface FacilityConfig {
  label: string;
  ratePerSqFtMin: number;
  ratePerSqFtMax: number;
  powerWPerSqFt: number;
  pumpCapacityLPM: number;
  waterSumpKL: number;
  description: string;
}

const facilityConfigs: Record<FacilityType, FacilityConfig> = {
  commercial: {
    label: "Corporate Office / IT Park",
    ratePerSqFtMin: 120,
    ratePerSqFtMax: 180,
    powerWPerSqFt: 6,
    pumpCapacityLPM: 2280,
    waterSumpKL: 100,
    description: "Multi-tenant office or IT/ITES hub with high occupant density.",
  },
  datacenter: {
    label: "Data Center / Mission Critical",
    ratePerSqFtMin: 450,
    ratePerSqFtMax: 850,
    powerWPerSqFt: 150,
    pumpCapacityLPM: 2850,
    waterSumpKL: 200,
    description: "Tier-3/4 critical infrastructure requiring dual-redundancy and gas flooding.",
  },
  residential: {
    label: "High-Rise Residential (>15m)",
    ratePerSqFtMin: 95,
    ratePerSqFtMax: 145,
    powerWPerSqFt: 4,
    pumpCapacityLPM: 2280,
    waterSumpKL: 150,
    description: "Multi-storey residential towers requiring wet riser and refuge floor safety.",
  },
  industrial: {
    label: "Industrial Plant / Warehouse",
    ratePerSqFtMin: 110,
    ratePerSqFtMax: 175,
    powerWPerSqFt: 12,
    pumpCapacityLPM: 2850,
    waterSumpKL: 250,
    description: "Large-span production shed or logistics park with yard hydrant network.",
  },
  hospital: {
    label: "Hospital / Healthcare Facility",
    ratePerSqFtMin: 210,
    ratePerSqFtMax: 320,
    powerWPerSqFt: 10,
    pumpCapacityLPM: 2850,
    waterSumpKL: 200,
    description: "Strict life-safety standards, emergency power sync, and clean agent systems.",
  },
  retail: {
    label: "Commercial Mall / Multiplex",
    ratePerSqFtMin: 140,
    ratePerSqFtMax: 220,
    powerWPerSqFt: 8,
    pumpCapacityLPM: 2850,
    waterSumpKL: 200,
    description: "High public assembly occupancy requiring extensive automatic sprinkler grids.",
  },
};

export default function SmartProjectEstimator() {
  const [facility, setFacility] = useState<FacilityType>("commercial");
  const [areaSqFt, setAreaSqFt] = useState<number>(35000);
  const [floors, setFloors] = useState<number>(4);
  const [hasBasement, setHasBasement] = useState<boolean>(true);

  // Scope switches
  const [includeHydrant, setIncludeHydrant] = useState<boolean>(true);
  const [includeSprinkler, setIncludeSprinkler] = useState<boolean>(true);
  const [includeElectrical, setIncludeElectrical] = useState<boolean>(true);
  const [includePHE, setIncludePHE] = useState<boolean>(true);
  const [includeAlarm, setIncludeAlarm] = useState<boolean>(true);
  const [includeAMC, setIncludeAMC] = useState<boolean>(false);

  const areaInputId = useId();
  const cfg = facilityConfigs[facility];

  // Engineering Calculations
  const electricalLoadKVA = Math.round((areaSqFt * cfg.powerWPerSqFt) / (1000 * 0.85));
  const transformerSize =
    electricalLoadKVA <= 250
      ? "250 kVA"
      : electricalLoadKVA <= 500
      ? "500 kVA"
      : electricalLoadKVA <= 1000
      ? "1,000 kVA"
      : `${Math.ceil(electricalLoadKVA / 500) * 500} kVA (Substation)`;

  // Scope Multiplier
  let scopeMultiplier = 0.3; // base engineering & prelims
  if (includeHydrant) scopeMultiplier += 0.22;
  if (includeSprinkler) scopeMultiplier += 0.25;
  if (includeElectrical) scopeMultiplier += 0.35;
  if (includePHE) scopeMultiplier += 0.18;
  if (includeAlarm) scopeMultiplier += 0.12;
  if (includeAMC) scopeMultiplier += 0.08;

  const rawMin = (areaSqFt * cfg.ratePerSqFtMin * scopeMultiplier) / 100000;
  const rawMax = (areaSqFt * cfg.ratePerSqFtMax * scopeMultiplier) / 100000;

  const costMinLacs = (Math.round(rawMin * 10) / 10).toFixed(1);
  const costMaxLacs = (Math.round(rawMax * 10) / 10).toFixed(1);

  // Execution Duration
  const estimatedWeeks =
    areaSqFt < 20000 ? "6 – 8 Weeks" : areaSqFt < 75000 ? "10 – 14 Weeks" : "16 – 24 Weeks";

  // WhatsApp Message Composer
  const selectedScopeList = [
    includeHydrant ? "Fire Hydrant System" : null,
    includeSprinkler ? "Automatic Sprinklers" : null,
    includeAlarm ? "Fire Alarm & Detection" : null,
    includeElectrical ? "Substation & LT Distribution" : null,
    includePHE ? "PHE & Drainage" : null,
    includeAMC ? "24x7 AMC Support" : null,
  ]
    .filter(Boolean)
    .join(", ");

  const waSummary = `*Inquiry: Turnkey MEP & Fire Project Budget Estimate*
• *Facility Type:* ${cfg.label}
• *Built-up Area:* ${areaSqFt.toLocaleString()} sq. ft. (${floors} Floors${hasBasement ? " + Basement" : ""})
• *Selected Scope:* ${selectedScopeList}
• *Est. Substation Load:* ~${electricalLoadKVA} kVA (${transformerSize})
• *Est. Pumping Standard:* ${cfg.pumpCapacityLPM} LPM @ 7 kg/cm² (${cfg.waterSumpKL} KL Sump)
• *Budget Window:* ₹${costMinLacs} – ₹${costMaxLacs} Lacs
• *Estimated Schedule:* ${estimatedWeeks}

Please review and advise on conducting a technical site survey.`;

  const primaryPhone = company.phones[0] || "9871936847";
  const waUrl = `https://wa.me/91${primaryPhone}?text=${encodeURIComponent(waSummary)}`;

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
            <Calculator size={13} /> Smart Engineering Sizing Engine
          </span>
          <h3
            style={{
              fontSize: "clamp(1.2rem, 2vw, 1.55rem)",
              fontWeight: 800,
              margin: 0,
              fontFamily: "var(--font-heading)",
            }}
          >
            MEP &amp; Fire Protection Project Budget Estimator
          </h3>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Instant preliminary equipment sizing, statutory compliance parameters, and turnkey budget window.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.6rem",
            backgroundColor: "rgba(255,255,255,0.08)",
            padding: "0.6rem 1rem",
            borderRadius: "10px",
            border: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <div
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              backgroundColor: "#22c55e",
              boxShadow: "0 0 8px #22c55e",
            }}
          />
          <span style={{ fontSize: "0.78rem", fontWeight: 600 }}>
            NBC 2016 &amp; DFS Calibrated
          </span>
        </div>
      </div>

      {/* 2-Column Calculator Body */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: "2rem",
          padding: "2rem",
        }}
      >
        {/* Left: Input Parameters */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* 1. Facility Type */}
          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.82rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "var(--navy)",
                marginBottom: "0.6rem",
              }}
            >
              1. Select Facility Category
            </label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: "0.5rem",
              }}
            >
              {(Object.keys(facilityConfigs) as FacilityType[]).map((key) => {
                const item = facilityConfigs[key];
                const active = facility === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFacility(key)}
                    style={{
                      padding: "0.75rem 0.85rem",
                      borderRadius: "10px",
                      textAlign: "left",
                      cursor: "pointer",
                      border: active ? "2px solid var(--navy)" : "1px solid var(--line)",
                      backgroundColor: active ? "var(--surface-alt)" : "#ffffff",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <strong
                      style={{
                        display: "block",
                        fontSize: "0.82rem",
                        color: active ? "var(--navy)" : "#334155",
                      }}
                    >
                      {item.label.split("/")[0]}
                    </strong>
                    <span style={{ fontSize: "0.7rem", color: "var(--muted)" }}>
                      ₹{item.ratePerSqFtMin}–₹{item.ratePerSqFtMax}/sq.ft
                    </span>
                  </button>
                );
              })}
            </div>
            <p style={{ margin: "0.45rem 0 0", fontSize: "0.75rem", color: "var(--muted)" }}>
              {cfg.description}
            </p>
          </div>

          {/* 2. Built-Up Area & Floor Configuration */}
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.5rem",
              }}
            >
              <label
                htmlFor={areaInputId}
                style={{
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  color: "var(--navy)",
                }}
              >
                2. Built-Up Area (Sq. Ft.)
              </label>
              <span
                style={{
                  fontSize: "1.1rem",
                  fontWeight: 800,
                  color: "var(--brand)",
                  fontFamily: "var(--font-heading)",
                }}
              >
                {areaSqFt.toLocaleString()} sq. ft.
              </span>
            </div>

            <input
              id={areaInputId}
              type="range"
              min={5000}
              max={250000}
              step={5000}
              value={areaSqFt}
              onChange={(e) => setAreaSqFt(Number(e.target.value))}
              style={{
                width: "100%",
                accentColor: "var(--brand)",
                cursor: "pointer",
                marginBottom: "0.85rem",
              }}
            />

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1rem",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    color: "var(--muted)",
                    marginBottom: "0.3rem",
                  }}
                >
                  Number of Floors (G +)
                </label>
                <select
                  value={floors}
                  onChange={(e) => setFloors(Number(e.target.value))}
                  style={{
                    width: "100%",
                    padding: "0.6rem 0.8rem",
                    borderRadius: "8px",
                    border: "1px solid var(--line)",
                    fontSize: "0.88rem",
                    backgroundColor: "#ffffff",
                    color: "var(--navy)",
                  }}
                >
                  {[1, 2, 3, 4, 6, 8, 12, 16, 20, 25, 30].map((f) => (
                    <option key={f} value={f}>
                      {f} {f === 1 ? "Storey" : "Storeys"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    color: "var(--muted)",
                    marginBottom: "0.3rem",
                  }}
                >
                  Basement Parking / Utilities
                </label>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => setHasBasement(true)}
                    style={{
                      flex: 1,
                      padding: "0.6rem",
                      borderRadius: "8px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      cursor: "pointer",
                      border: hasBasement ? "2px solid var(--navy)" : "1px solid var(--line)",
                      backgroundColor: hasBasement ? "var(--surface-alt)" : "#ffffff",
                      color: hasBasement ? "var(--navy)" : "var(--muted)",
                    }}
                  >
                    Yes (Sprinklers req.)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHasBasement(false)}
                    style={{
                      flex: 1,
                      padding: "0.6rem",
                      borderRadius: "8px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      cursor: "pointer",
                      border: !hasBasement ? "2px solid var(--navy)" : "1px solid var(--line)",
                      backgroundColor: !hasBasement ? "var(--surface-alt)" : "#ffffff",
                      color: !hasBasement ? "var(--navy)" : "var(--muted)",
                    }}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Scope Packages Required */}
          <div>
            <label
              style={{
                display: "block",
                fontSize: "0.82rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "var(--navy)",
                marginBottom: "0.6rem",
              }}
            >
              3. Engineering Disciplines Included
            </label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "0.55rem",
              }}
            >
              {[
                {
                  label: "Fire Hydrant & Hose Reels",
                  checked: includeHydrant,
                  toggle: () => setIncludeHydrant(!includeHydrant),
                  icon: Flame,
                },
                {
                  label: "Automatic Fire Sprinklers",
                  checked: includeSprinkler,
                  toggle: () => setIncludeSprinkler(!includeSprinkler),
                  icon: Droplets,
                },
                {
                  label: "Addressable Fire Alarm & PA",
                  checked: includeAlarm,
                  toggle: () => setIncludeAlarm(!includeAlarm),
                  icon: ShieldCheck,
                },
                {
                  label: "HT Substation & LT Panels",
                  checked: includeElectrical,
                  toggle: () => setIncludeElectrical(!includeElectrical),
                  icon: Zap,
                },
                {
                  label: "PHE, Drainage & Water Supply",
                  checked: includePHE,
                  toggle: () => setIncludePHE(!includePHE),
                  icon: Wrench,
                },
                {
                  label: "24x7 AMC Annual Coverage",
                  checked: includeAMC,
                  toggle: () => setIncludeAMC(!includeAMC),
                  icon: Clock,
                },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    onClick={item.toggle}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.6rem",
                      padding: "0.6rem 0.8rem",
                      borderRadius: "8px",
                      border: item.checked ? "1px solid var(--navy)" : "1px solid var(--line)",
                      backgroundColor: item.checked ? "var(--surface-alt)" : "#ffffff",
                      cursor: "pointer",
                      fontSize: "0.82rem",
                      fontWeight: item.checked ? 600 : 500,
                      color: item.checked ? "var(--navy)" : "var(--muted)",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={item.toggle}
                      style={{ accentColor: "var(--brand)", cursor: "pointer" }}
                    />
                    <Icon size={14} style={{ color: item.checked ? "var(--brand)" : "var(--muted)" }} />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Real-Time Engineering Sizing & Budget Output */}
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
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: "1.25rem",
                paddingBottom: "1rem",
                borderBottom: "1px solid var(--line)",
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
                  Turnkey Budget Estimate
                </span>
                <strong
                  style={{
                    fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)",
                    fontWeight: 800,
                    color: "var(--brand)",
                    fontFamily: "var(--font-heading)",
                  }}
                >
                  ₹{costMinLacs} – ₹{costMaxLacs} Lacs
                </strong>
              </div>
              <span
                style={{
                  fontSize: "0.78rem",
                  color: "var(--muted)",
                  backgroundColor: "#ffffff",
                  padding: "0.3rem 0.7rem",
                  borderRadius: "20px",
                  border: "1px solid var(--line)",
                  fontWeight: 600,
                }}
              >
                Turnkey Supply &amp; Install
              </span>
            </div>

            {/* Engineering Sizing Breakdown Matrix */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.85rem",
                marginBottom: "1.5rem",
              }}
            >
              <div
                style={{
                  backgroundColor: "#ffffff",
                  padding: "0.85rem 1rem",
                  borderRadius: "10px",
                  border: "1px solid var(--line)",
                }}
              >
                <span style={{ display: "block", fontSize: "0.72rem", color: "var(--muted)", fontWeight: 600 }}>
                  Fire Pump Sizing (NBC Norms)
                </span>
                <strong style={{ fontSize: "0.95rem", color: "var(--navy)" }}>
                  {cfg.pumpCapacityLPM} LPM @ 7 kg/cm²
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "#64748b" }}>
                  Main Electrical + Diesel Standby
                </span>
              </div>

              <div
                style={{
                  backgroundColor: "#ffffff",
                  padding: "0.85rem 1rem",
                  borderRadius: "10px",
                  border: "1px solid var(--line)",
                }}
              >
                <span style={{ display: "block", fontSize: "0.72rem", color: "var(--muted)", fontWeight: 600 }}>
                  Water Storage Required
                </span>
                <strong style={{ fontSize: "0.95rem", color: "var(--navy)" }}>
                  {cfg.waterSumpKL} KL Static Sump
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "#64748b" }}>
                  + 20 KL Terrace Tank
                </span>
              </div>

              <div
                style={{
                  backgroundColor: "#ffffff",
                  padding: "0.85rem 1rem",
                  borderRadius: "10px",
                  border: "1px solid var(--line)",
                }}
              >
                <span style={{ display: "block", fontSize: "0.72rem", color: "var(--muted)", fontWeight: 600 }}>
                  Connected Substation Load
                </span>
                <strong style={{ fontSize: "0.95rem", color: "var(--navy)" }}>
                  ~{electricalLoadKVA} kVA Load
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "#64748b" }}>
                  {transformerSize}
                </span>
              </div>

              <div
                style={{
                  backgroundColor: "#ffffff",
                  padding: "0.85rem 1rem",
                  borderRadius: "10px",
                  border: "1px solid var(--line)",
                }}
              >
                <span style={{ display: "block", fontSize: "0.72rem", color: "var(--muted)", fontWeight: 600 }}>
                  Est. Delivery Schedule
                </span>
                <strong style={{ fontSize: "0.95rem", color: "var(--navy)" }}>
                  {estimatedWeeks}
                </strong>
                <span style={{ display: "block", fontSize: "0.7rem", color: "#64748b" }}>
                  Survey to Commissioning
                </span>
              </div>
            </div>

            {/* Statutory Compliance Checklist Preview */}
            <div
              style={{
                backgroundColor: "#ffffff",
                padding: "1rem",
                borderRadius: "10px",
                border: "1px solid var(--line)",
                marginBottom: "1.5rem",
              }}
            >
              <strong
                style={{
                  display: "block",
                  fontSize: "0.78rem",
                  color: "var(--navy)",
                  marginBottom: "0.5rem",
                }}
              >
                Statutory Approvals &amp; Standard Compliances Included:
              </strong>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                {[
                  "NBC 2016 Part 4",
                  "Delhi Fire Service Act (DFS)",
                  "CEA Substation Regulations",
                  "CPWD Plumbing Norms",
                  "ESIC / EPFO Statutory Compliance",
                ].map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      backgroundColor: "var(--surface-alt)",
                      color: "var(--navy)",
                      padding: "0.22rem 0.55rem",
                      borderRadius: "4px",
                      border: "1px solid var(--line)",
                    }}
                  >
                    ✓ {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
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
                fontSize: "0.92rem",
                textDecoration: "none",
                boxShadow: "0 4px 12px rgba(37,211,102,0.3)",
                transition: "all 0.15s ease",
              }}
            >
              <Send size={16} /> Send Scope Directly via WhatsApp →
            </a>

            <div style={{ display: "flex", gap: "0.65rem" }}>
              <a
                href="#contact"
                style={{
                  flex: 1,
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
                Book Site Survey
              </a>

              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    window.print();
                  }
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.45rem",
                  padding: "0.75rem 1rem",
                  borderRadius: "10px",
                  backgroundColor: "#ffffff",
                  color: "var(--navy)",
                  border: "1px solid var(--line)",
                  fontWeight: 600,
                  fontSize: "0.86rem",
                  cursor: "pointer",
                }}
              >
                <FileText size={15} /> Print Estimate
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
