"use client";

import { useState } from "react";
import {
  BookOpen,
  Search,
  Filter,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Flame,
  Zap,
  Droplets,
  Wind,
} from "lucide-react";

interface StandardItem {
  code: string;
  category: "Fire" | "Electrical" | "Plumbing" | "HVAC" | "Safety";
  title: string;
  scope: string;
  testingFrequency: string;
  mandatoryClauses: string;
}

const standardsDatabase: StandardItem[] = [
  // Fire Fighting
  {
    code: "NBC 2016 Part 4",
    category: "Fire",
    title: "Life Safety & Fire Protection in Buildings",
    scope: "Mandatory code governing fire resistance of structures, exit requirements, compartmentalization, wet riser provisions, and automatic sprinkler rules across India.",
    testingFrequency: "Annual FSC Renewal / Six-Monthly Drill",
    mandatoryClauses: "Cl. 3.4 (Exits & Staircases), Cl. 5.1 (Hydrant & Downcomer), Table 7 (Pumping & Sump Storage)",
  },
  {
    code: "IS:3844",
    category: "Fire",
    title: "Code of Practice for Installation of Internal Fire Hydrants & Hose Reels",
    scope: "Covers wet riser and dry riser installation, landing valve spacing (max 30m apart), hose reel drums, and orifice plates.",
    testingFrequency: "Monthly Functional Test / Half-Yearly Hydro-test",
    mandatoryClauses: "Cl. 4.2 (Min 3.5 kg/cm² residual running pressure at remotest outlet), Cl. 6 (Hose box equipment)",
  },
  {
    code: "IS:15105",
    category: "Fire",
    title: "Design and Installation of Fixed Automatic Sprinkler Fire Extinguishing Systems",
    scope: "Hydraulic density calculations, hazard classifications, K-factor nozzle discharge, pipe sizing schedules, and installation valves.",
    testingFrequency: "Quarterly Alarm Valve Trip Test / Annual Flow Test",
    mandatoryClauses: "Cl. 6.3 (Density: 2.5 to 10 L/min/m²), Cl. 9 (Installation control valves & water motor gongs)",
  },
  {
    code: "IS:2189",
    category: "Fire",
    title: "Selection, Installation & Maintenance of Automatic Fire Detection & Alarm Systems",
    scope: "Addressable and conventional fire alarm control panels (FACP), smoke/heat detector spacing, manual call points (MCP), and sounder decibels.",
    testingFrequency: "Quarterly Sensitivity Test / Annual Commissioning Audit",
    mandatoryClauses: "Cl. 6.4 (Max 50 m² per optical smoke detector), Cl. 7 (Sound level: 65 dB or 5 dB above ambient)",
  },
  {
    code: "IS:13039",
    category: "Fire",
    title: "External Hydrant Systems — Provision & Maintenance",
    scope: "Yard hydrant ring main network, 150mm MS piping, double-headed standposts, and isolation sluice valves for industrial plants and campuses.",
    testingFrequency: "Half-Yearly Full Flush & Flow Calibration",
    mandatoryClauses: "Cl. 5 (Spacing: 45m in high hazard, 60m in normal hazard), Cl. 7 (Pumping supply)",
  },
  {
    code: "IS:15683",
    category: "Fire",
    title: "Portable Fire Extinguishers — Performance and Construction",
    scope: "Rating, testing, and construction of ABC dry powder, clean agent, CO2, and AFFF mechanical foam portable extinguishers.",
    testingFrequency: "Monthly Physical Check / Hydrostatic Test every 3 to 5 years",
    mandatoryClauses: "Cl. 4 (Fire ratings 1A to 20A, 21B to 144B), Cl. 9 (Operating temperature -30°C to +55°C)",
  },
  {
    code: "NFPA 2001",
    category: "Fire",
    title: "Standard on Clean Agent Fire Extinguishing Systems",
    scope: "Total flooding design for FM-200 (HFC-227ea), Novec 1230 (FK-5-1-12), and Inergen in data centers, telecom exchanges, and UPS rooms.",
    testingFrequency: "Semi-Annual Cylinder Pressure & Weight Check",
    mandatoryClauses: "10-Second discharge window, Pressure relief damper (PRD) venting, 10-Minute hold time",
  },

  // Electrical & Substations
  {
    code: "IS:2026 / IS:1180",
    category: "Electrical",
    title: "Power & Distribution Transformers Specification",
    scope: "Step-down oil-cooled and dry-type cast resin distribution transformers (11kV to 433V), no-load and full-load losses, and temperature rise.",
    testingFrequency: "Six-Monthly BDV Oil Breakdown Test (Min 50 kV)",
    mandatoryClauses: "IS:1180 Level 2 / Level 3 star energy efficiency losses, Standard %Z (4.5% to 6.25%)",
  },
  {
    code: "IS:3043",
    category: "Electrical",
    title: "Code of Practice for Earthing (Grounding)",
    scope: "Design, installation, calculation of earth electrode resistance, fault current dissipation, and maintenance of earthing systems.",
    testingFrequency: "Annual Earth Resistance Test (Dry Season Pre-Monsoon)",
    mandatoryClauses: "Substation neutral & body ≤ 1.0 Ω, Clean server earth ≤ 0.5 Ω, Minimum 6m electrode separation",
  },
  {
    code: "IS:7098 Part 1",
    category: "Electrical",
    title: "Crosslinked Polyethylene (XLPE) Insulated PVC Sheathed Cables (1.1 kV)",
    scope: "Specifications for armoured and unarmoured Aluminium/Copper power cables for electricity distribution up to and including 1100V.",
    testingFrequency: "Pre-commissioning Megger 1000V Insulation Resistance",
    mandatoryClauses: "Current ratings in air/ground, short-circuit current withstand rating (143 A/mm² for 1s Cu)",
  },
  {
    code: "IS:8623 / IEC 61439",
    category: "Electrical",
    title: "Low-Voltage Switchgear and Controlgear Assemblies (PCC / MCC / APFC)",
    scope: "Design, temperature rise testing, internal separation (Form 3b / Form 4b), and busbar short-circuit fault withstand capacity.",
    testingFrequency: "Annual Thermal Imaging (Thermography) & Contact Resistance",
    mandatoryClauses: "Busbar temperature rise limit: 40°C above ambient, IP54 / IP55 ingress protection rating",
  },
  {
    code: "CEA Regulations 2010",
    category: "Electrical",
    title: "Central Electricity Authority (Measures Relating to Safety & Electric Supply)",
    scope: "Statutory Indian safety clearances for HT substations, transformer oil soak pits, fire barrier walls, and electrical inspector approvals.",
    testingFrequency: "Annual Electrical Inspectorate Statutory Audit",
    mandatoryClauses: "Reg. 44 (Separation distance for transformers > 10 MVA), Reg. 48 (Earth leakage protection)",
  },

  // Plumbing & Public Health
  {
    code: "NBC 2016 Part 9",
    category: "Plumbing",
    title: "Plumbing Services (Water Supply, Drainage & Sanitation)",
    scope: "Water supply per capita allowances (LPCD), hydro-pneumatic booster pumping, gravity drainage networks, and dual-piping requirements.",
    testingFrequency: "Daily Residual Chlorine / Monthly Water Quality Testing",
    mandatoryClauses: "Table 1 (45 LPCD commercial / 135 LPCD residential), Dual-plumbing for recycled STP water",
  },
  {
    code: "IS:1239 (Part 1 & 2)",
    category: "Plumbing",
    title: "Steel Tubes, Tubulars & Other Wrought Steel Fittings",
    scope: "Medium and Heavy class MS & GI piping specifications used for fire hydrant networks, chilled water, and pressurized water supply.",
    testingFrequency: "Hydrostatic Factory Test at 50 Bar (5.0 MPa)",
    mandatoryClauses: "Part 1 (Dimensions & nominal weights), Part 2 (Mild steel socket fittings)",
  },
  {
    code: "IS:1742",
    category: "Plumbing",
    title: "Code of Practice for Building Drainage",
    scope: "Sizing of soil, waste, and storm water drainage pipes, manholes, intercepting traps, and self-cleansing velocity.",
    testingFrequency: "Smoke Test / Water Head Test at 3m before backfilling",
    mandatoryClauses: "Minimum self-cleansing velocity: 0.75 m/s, Recommended gradient: 1 in 40 to 1 in 100",
  },

  // HVAC & Mechanical
  {
    code: "NBC Part 4 Cl. 3.4.6",
    category: "HVAC",
    title: "Basement Ventilation & Mechanical Smoke Management",
    scope: "Mandatory mechanical ventilation for enclosed basements exceeding 200 m² to prevent carbon monoxide accumulation and clear fire smoke.",
    testingFrequency: "Monthly Automatic Fire Trip & Damper Actuation",
    mandatoryClauses: "6 ACH for normal CO exhaust, 12 ACH emergency fire clearance, 250°C for 2 Hours Class H fans",
  },
  {
    code: "IS:655",
    category: "HVAC",
    title: "Specification for Metal Air Ducts for Air Conditioning",
    scope: "Sheet metal thickness for galvanized steel (GI) ducts based on static pressure classes (low, medium, high pressure).",
    testingFrequency: "Duct Air Leakage Testing (SMACNA / IS)",
    mandatoryClauses: "Gauge standards: 24G, 22G, 20G, 18G depending on duct larger side dimension",
  },
];

export default function StandardsCodesDirectory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = ["All", "Fire", "Electrical", "Plumbing", "HVAC"];

  const filtered = standardsDatabase.filter((item) => {
    const matchesCat = selectedCategory === "All" || item.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      q === "" ||
      item.code.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.scope.toLowerCase().includes(q) ||
      item.mandatoryClauses.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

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
            <BookOpen size={13} /> Bureau of Indian Standards (BIS) • NBC 2016
          </span>
          <h2
            style={{
              fontSize: "clamp(1.25rem, 2.2vw, 1.65rem)",
              fontWeight: 800,
              margin: 0,
              fontFamily: "var(--font-heading)",
            }}
          >
            Interactive Indian Standards (IS), NBC &amp; NFPA Engineering Matrix
          </h2>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Searchable technical directory covering mandatory clauses, testing intervals, and authority guidelines.
          </p>
        </div>

        <div style={{ backgroundColor: "rgba(255,255,255,0.08)", padding: "0.5rem 0.9rem", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.15)", fontSize: "0.82rem", fontWeight: 700, color: "#cbd5e1" }}>
          {standardsDatabase.length} Certified Standards Indexed
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div style={{ padding: "1.5rem 2rem", borderBottom: "1px solid var(--line)", backgroundColor: "var(--surface-alt)", display: "flex", flexDirection: "column", gap: "1rem" }}>
        <div style={{ position: "relative" }}>
          <Search size={16} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} />
          <input
            type="text"
            placeholder="Search standard by code (e.g. IS:3844, NBC Table 7, IS:3043, NFPA 2001) or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "0.75rem 1rem 0.75rem 2.6rem",
              borderRadius: "10px",
              border: "1px solid var(--line)",
              fontSize: "0.9rem",
              backgroundColor: "#ffffff",
              color: "var(--navy)",
            }}
          />
        </div>

        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", textTransform: "uppercase" }}>
            Filter by Discipline:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: "0.35rem 0.8rem",
                borderRadius: "6px",
                fontSize: "0.78rem",
                fontWeight: 600,
                cursor: "pointer",
                border: selectedCategory === cat ? "1px solid var(--navy)" : "1px solid var(--line)",
                backgroundColor: selectedCategory === cat ? "var(--navy)" : "#ffffff",
                color: selectedCategory === cat ? "#ffffff" : "var(--muted)",
                transition: "all 0.15s ease",
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Standards Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1.25rem", padding: "2rem" }}>
        {filtered.map((item) => (
          <div
            key={item.code}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              border: "1px solid var(--line)",
              padding: "1.35rem",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxShadow: "0 2px 8px rgba(11,19,43,0.03)",
              transition: "transform 0.15s ease, box-shadow 0.15s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "var(--shadow)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <span
                  style={{
                    fontSize: "0.74rem",
                    fontWeight: 800,
                    color: "var(--navy)",
                    backgroundColor: "var(--surface-alt)",
                    padding: "0.22rem 0.6rem",
                    borderRadius: "4px",
                    border: "1px solid var(--line)",
                    fontFamily: "monospace",
                  }}
                >
                  {item.code}
                </span>

                <span
                  style={{
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: item.category === "Fire" ? "var(--brand)" : "var(--navy)",
                  }}
                >
                  {item.category} Discipline
                </span>
              </div>

              <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--navy)", margin: "0 0 0.5rem", lineHeight: 1.35 }}>
                {item.title}
              </h3>

              <p style={{ fontSize: "0.82rem", color: "var(--muted)", margin: "0 0 1rem", lineHeight: 1.5 }}>
                {item.scope}
              </p>
            </div>

            <div style={{ borderTop: "1px solid var(--line)", paddingTop: "0.85rem", display: "flex", flexDirection: "column", gap: "0.45rem", fontSize: "0.76rem" }}>
              <div>
                <strong style={{ color: "var(--navy)" }}>Mandatory Clauses: </strong>
                <span style={{ color: "var(--muted)" }}>{item.mandatoryClauses}</span>
              </div>
              <div>
                <strong style={{ color: "var(--brand)" }}>Testing Interval: </strong>
                <span style={{ color: "var(--navy)", fontWeight: 600 }}>{item.testingFrequency}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
