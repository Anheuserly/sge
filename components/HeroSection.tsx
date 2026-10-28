"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

interface TelemetryPreset {
  id: string;
  name: string;
  icon: string;
  tag: string;
  readings: { label: string; value: string; status: string; color: string }[];
  alert: string;
  qrCode: string;
}

const presets: TelemetryPreset[] = [
  {
    id: "fire",
    name: "Fire Hydrant Pump House",
    icon: "🔥",
    tag: "NBC 2016 Part 4 Life Safety",
    readings: [
      { label: "Header Line Pressure", value: "7.8 Bar", status: "Optimal Standby", color: "#22c55e" },
      { label: "Main Electrical Pump", value: "Auto-Ready", status: "Cut-in at 5.5 Bar", color: "#38bdf8" },
      { label: "Diesel Standby Pump", value: "Tested OK", status: "Auto-starts 4.5 Bar", color: "#facc15" },
    ],
    alert: "Jockey pump maintaining pressure gradient. Next scheduled PPM: 3 days.",
    qrCode: "SGE-PMP-HYD-01",
  },
  {
    id: "hvac",
    name: "Centrifugal Chiller Plant",
    icon: "❄️",
    tag: "Precision HVAC Telemetry",
    readings: [
      { label: "Chilled Water Supply / Return", value: "6.5°C → 11.8°C", status: "ΔT 5.3°C (Target)", color: "#22c55e" },
      { label: "Refrigerant Suction Pressure", value: "118 PSI", status: "R410A Stable", color: "#38bdf8" },
      { label: "Compressor Inverter Load", value: "72% RLA", status: "Variable Flow", color: "#a855f7" },
    ],
    alert: "Condenser approach temperature 1.2°C. Tube scale within clean threshold.",
    qrCode: "SGE-CHL-YRK-02",
  },
  {
    id: "electrical",
    name: "11kV Substation & LT Panel",
    icon: "⚡",
    tag: "CEA Standards & APFC",
    readings: [
      { label: "3-Phase Voltage (R-Y-B)", value: "415V • 414V • 416V", status: "Harmonics < 3%", color: "#22c55e" },
      { label: "Operating Bus Current", value: "68A (Balanced)", status: "Neutral 2.1A", color: "#38bdf8" },
      { label: "Power Factor (APFC)", value: "0.98 Lag", status: "Zero Penalty", color: "#facc15" },
    ],
    alert: "Vacuum Circuit Breaker (VCB) armed. Earth pit resistance < 1.0 Ohm.",
    qrCode: "SGE-SUB-LT-04",
  },
];

export default function HeroSection() {
  const [activeTab, setActiveTab] = useState<string>("fire");
  const current = presets.find((p) => p.id === activeTab) || presets[0];

  return (
    <section
      style={{
        position: "relative",
        backgroundColor: "#070d17",
        color: "white",
        padding: "3.5rem 0 4rem",
        borderBottom: "1px solid #1e293b",
        overflow: "hidden",
      }}
    >
      {/* Background Decorative Mesh & Engineering Grid */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `
            radial-gradient(circle at 85% 15%, rgba(200, 24, 29, 0.16), transparent 45%),
            radial-gradient(circle at 15% 85%, rgba(14, 165, 233, 0.12), transparent 45%),
            linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.02) 1px, transparent 1px)
          `,
          backgroundSize: "100% 100%, 100% 100%, 48px 48px, 48px 48px",
          pointerEvents: "none",
        }}
      />

      <div className="container" style={{ position: "relative", zIndex: 1, maxWidth: "1220px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
            gap: "3rem",
            alignItems: "center",
          }}
        >
          {/* Left Column: Typography & Conversion Funnel */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {/* Live Operational Badge */}
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem", width: "fit-content", backgroundColor: "rgba(255, 255, 255, 0.06)", border: "1px solid rgba(255, 255, 255, 0.14)", padding: "6px 14px", borderRadius: "30px", backdropFilter: "blur(8px)" }}>
              <span
                style={{
                  display: "inline-block",
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: "#22c55e",
                  boxShadow: "0 0 10px #22c55e",
                }}
              />
              <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#e2e8f0", letterSpacing: "0.5px" }}>
                Govt &amp; Enterprise MEP Operations • Powered by AMC MEP 24x7
              </span>
            </div>

            {/* Main Headline */}
            <h1
              style={{
                fontSize: "clamp(2.1rem, 3.8vw, 3.3rem)",
                fontWeight: 900,
                lineHeight: 1.15,
                margin: 0,
                fontFamily: "var(--font-heading)",
                color: "#ffffff",
                letterSpacing: "-0.5px",
              }}
            >
              Turnkey MEP Contracting &amp;{" "}
              <span
                style={{
                  background: "linear-gradient(135deg, #f87171 0%, #ef4444 50%, #fca5a5 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                24x7 Facility Operations
              </span>
            </h1>

            {/* Subtitle */}
            <p
              style={{
                fontSize: "1.02rem",
                color: "#94a3b8",
                lineHeight: 1.65,
                margin: 0,
                maxWidth: "560px",
              }}
            >
              Shree Ganesh Enterprises delivers end-to-end design, installation, testing, and 24x7 breakdown AMC for <strong>Fire Protection, HVAC Chillers, Substations, and Industrial Plumbing</strong> across India.
            </p>

            {/* CTA Buttons */}
            <div style={{ display: "flex", gap: "0.85rem", alignItems: "center", flexWrap: "wrap", marginTop: "0.5rem" }}>
              <a
                href="https://amcmep.in/?utm_source=sge&utm_medium=cta&utm_campaign=hero"
                target="_blank"
                rel="noreferrer"
                style={{
                  padding: "0.85rem 1.75rem",
                  backgroundColor: "var(--brand)",
                  color: "white",
                  borderRadius: "10px",
                  fontWeight: 800,
                  textDecoration: "none",
                  fontSize: "0.95rem",
                  boxShadow: "0 4px 16px rgba(200, 24, 29, 0.4)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  transition: "transform 0.2s, box-shadow 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-1px)";
                  e.currentTarget.style.boxShadow = "0 6px 20px rgba(200, 24, 29, 0.5)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 16px rgba(200, 24, 29, 0.4)";
                }}
              >
                <span>Launch AMC MEP Platform</span>
                <span style={{ fontSize: "1rem" }}>↗</span>
              </a>

              <Link
                href="/pricing"
                style={{
                  padding: "0.85rem 1.45rem",
                  backgroundColor: "#0f172a",
                  color: "#f1f5f9",
                  border: "1px solid #334155",
                  borderRadius: "10px",
                  fontWeight: 700,
                  textDecoration: "none",
                  fontSize: "0.92rem",
                  transition: "background-color 0.2s",
                }}
              >
                Pricing &amp; Plans
              </Link>

              <Link
                href="/about-platform"
                style={{
                  padding: "0.85rem 1.35rem",
                  backgroundColor: "transparent",
                  color: "#cbd5e1",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "10px",
                  fontWeight: 600,
                  textDecoration: "none",
                  fontSize: "0.9rem",
                }}
              >
                About Platform
              </Link>
            </div>

            {/* Direct Helpline Strip */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontSize: "0.82rem", color: "#94a3b8", marginTop: "0.25rem" }}>
              <span>24/7 Breakdown Hotline:</span>
              <a href="tel:+919871936847" style={{ color: "#38bdf8", fontWeight: 700, textDecoration: "none" }}>
                +91 98719 36847
              </a>
              <span>•</span>
              <span style={{ color: "#e2e8f0" }}>Toll-Free: 1800-AMC-MEP</span>
            </div>

            {/* Micro Metrics Strip */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))",
                gap: "0.75rem",
                borderTop: "1px solid #1e293b",
                paddingTop: "1.25rem",
                marginTop: "0.5rem",
              }}
            >
              {[
                { val: "28+ Years", label: "Field Heritage", icon: "🏢" },
                { val: "1,200+", label: "Facilities Maintained", icon: "⚡" },
                { val: "15–30 Min", label: "Critical SLA", icon: "⏱️" },
                { val: "NBC 2016", label: "Fire NOC Standard", icon: "🛡️" },
              ].map((m, idx) => (
                <div key={idx} style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "0.95rem", fontWeight: 800, color: "#ffffff" }}>
                    {m.icon} {m.val}
                  </span>
                  <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 600 }}>
                    {m.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Interactive Live Engineering Command Dashboard */}
          <div>
            <div
              style={{
                backgroundColor: "rgba(15, 23, 42, 0.85)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                borderRadius: "20px",
                overflow: "hidden",
                boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.7)",
                backdropFilter: "blur(12px)",
              }}
            >
              {/* Card Top Bar with Live Indicator & Equipment Tabs */}
              <div
                style={{
                  backgroundColor: "rgba(9, 19, 31, 0.95)",
                  borderBottom: "1px solid #1e293b",
                  padding: "0.85rem 1.25rem",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.5rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#22c55e", boxShadow: "0 0 8px #22c55e" }} />
                  <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "#e2e8f0", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    Live Facility Telemetry
                  </span>
                </div>
                <span style={{ fontSize: "0.7rem", color: "#94a3b8", backgroundColor: "rgba(255,255,255,0.06)", padding: "2px 8px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.08)" }}>
                  QR Asset ID: {current.qrCode}
                </span>
              </div>

              {/* Equipment Preset Selector Tabs */}
              <div
                style={{
                  display: "flex",
                  backgroundColor: "#0b1322",
                  borderBottom: "1px solid #1e293b",
                  padding: "0.4rem 0.5rem",
                  gap: "0.35rem",
                  overflowX: "auto",
                }}
              >
                {presets.map((preset) => {
                  const isSelected = activeTab === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setActiveTab(preset.id)}
                      style={{
                        flex: 1,
                        padding: "0.45rem 0.65rem",
                        borderRadius: "8px",
                        border: isSelected ? "1px solid rgba(200, 24, 29, 0.4)" : "1px solid transparent",
                        backgroundColor: isSelected ? "rgba(200, 24, 29, 0.15)" : "transparent",
                        color: isSelected ? "#fca5a5" : "#94a3b8",
                        cursor: "pointer",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        transition: "all 0.15s ease",
                      }}
                    >
                      <span>{preset.icon}</span>
                      <span>{preset.name.split(" ")[0]}</span>
                    </button>
                  );
                })}
              </div>

              {/* Plant Room Graphic Backdrop with Overlay Cards */}
              <div
                style={{
                  position: "relative",
                  padding: "1.5rem",
                  minHeight: "340px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  backgroundImage: "linear-gradient(180deg, rgba(15, 23, 42, 0.75) 0%, rgba(9, 19, 31, 0.95) 100%), url('/hero-mep-plant.jpg')",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                {/* Equipment Heading */}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.85rem" }}>
                    <div>
                      <span style={{ fontSize: "0.72rem", color: "#38bdf8", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                        {current.tag}
                      </span>
                      <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#ffffff", margin: "0.2rem 0 0" }}>
                        {current.name}
                      </h3>
                    </div>
                    <span style={{ fontSize: "0.72rem", backgroundColor: "rgba(34, 197, 94, 0.15)", color: "#4ade80", border: "1px solid rgba(34, 197, 94, 0.3)", padding: "3px 8px", borderRadius: "20px", fontWeight: 700 }}>
                      ● Online 100% SLA
                    </span>
                  </div>

                  {/* 3 Real-Time Metric Tiles */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                    {current.readings.map((reading, rIdx) => (
                      <div
                        key={rIdx}
                        style={{
                          backgroundColor: "rgba(15, 23, 42, 0.75)",
                          border: "1px solid rgba(255, 255, 255, 0.08)",
                          borderRadius: "10px",
                          padding: "0.65rem 0.9rem",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          backdropFilter: "blur(6px)",
                        }}
                      >
                        <div>
                          <span style={{ fontSize: "0.72rem", color: "#94a3b8", display: "block" }}>{reading.label}</span>
                          <span style={{ fontSize: "0.7rem", color: reading.color, fontWeight: 700 }}>{reading.status}</span>
                        </div>
                        <strong style={{ fontSize: "1.05rem", color: "#ffffff", fontFamily: "var(--font-heading)" }}>
                          {reading.value}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Dispatch / Action Strip */}
                <div style={{ marginTop: "1rem" }}>
                  <div
                    style={{
                      backgroundColor: "rgba(14, 165, 233, 0.1)",
                      border: "1px solid rgba(14, 165, 233, 0.25)",
                      borderRadius: "10px",
                      padding: "0.7rem 0.9rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "0.75rem",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <span style={{ fontSize: "1.1rem" }}>⚡</span>
                      <div>
                        <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#38bdf8", display: "block" }}>
                          Automated Technician Dispatch
                        </span>
                        <span style={{ fontSize: "0.68rem", color: "#94a3b8" }}>
                          SGE Certified Engineer assigned • 18 min SLA arrival
                        </span>
                      </div>
                    </div>
                    <a
                      href="https://amcmep.in/?utm_source=sge&utm_medium=cta&utm_campaign=telemetry_card"
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        backgroundColor: "#0284c7",
                        color: "white",
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        padding: "0.35rem 0.65rem",
                        borderRadius: "6px",
                        textDecoration: "none",
                        whiteSpace: "nowrap",
                      }}
                    >
                      Track Job ↗
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
