export type CodeDomain =
  | "NBC 2016"
  | "NFPA"
  | "BIS / IS"
  | "BMS"
  | "Architecture"
  | "Civil"
  | "Electrical";

export interface EngineeringRuleEntry {
  id: string;
  domain: CodeDomain;
  codeRef: string;
  title: string;
  summary: string;
  keyMetrics: string[];
  tags: string[];
}

export const BUILDING_CODES_KB: EngineeringRuleEntry[] = [
  // NBC 2016 PART 4
  {
    id: "nbc-tender-access",
    domain: "NBC 2016",
    codeRef: "NBC 2016 Part 4 Cl. 4.6",
    title: "Fire Tender Access Road, Turning Radius & Gate Width",
    summary:
      "Mandatory perimeter hard-standing road and gate clearances so municipal fire engines and aerial ladders can reach and stabilize around the building.",
    keyMetrics: [
      "Road Width: ≥ 6.0 m (up to 30 m height) / ≥ 7.5 m (> 30 m height)",
      "Turning Radius: ≥ 9.0 m at corners / dead-ends > 45 m",
      "Load Bearing: ≥ 45 Tonnes vehicular axle load",
      "Overhead Clearance: ≥ 4.5 m free of cables/porticoes",
      "Main Gate Clear Width: ≥ 6.0 m (Gates A–D)",
    ],
    tags: ["road", "gate", "45 tonne", "tender", "turning radius", "access"],
  },
  {
    id: "nbc-ugt-oht",
    domain: "NBC 2016",
    codeRef: "NBC 2016 Part 4 Table 7",
    title: "Underground (UGT) & Overhead (OHT) Fire Water Storage",
    summary:
      "Static fire reserve storage capacities scaled by occupancy group and building height, with two-compartment redundancy and fire brigade refill connections.",
    keyMetrics: [
      "UGT Capacity: 50,000 L to 2,50,000+ L per Table 7",
      "Compartmentalization: Minimum 2 equal interconnected compartments",
      "OHT Capacity: 5,000 L to 25,000 L (separate from domestic suction)",
      "Fire Brigade Refill: 4-Way 63 mm Collecting Head via ≥ 150 mm GI pipe",
      "Max Suction Depth: ≤ 7.0 m from draw-out level",
    ],
    tags: ["ugt", "oht", "tank", "storage", "table 7", "water", "compartment"],
  },
  {
    id: "nbc-pump-redundancy",
    domain: "NBC 2016",
    codeRef: "NBC 2016 Part 4 & IS 12469",
    title: "Three-Pump Redundancy & High-Rise Pressure Zoning",
    summary:
      "Every hydrant/sprinkler pump house requires Electric Main, Diesel Standby, and Jockey pressure-maintenance pumps, plus pressure reduction above 60 m.",
    keyMetrics: [
      "Main Electric Pump: 1,400 / 2,280 / 2,850 LPM @ 70–88 m Head",
      "Diesel Standby Pump: Equal capacity to Main Pump (24V dual battery auto-start)",
      "Jockey Pump: 180 LPM pressure maintenance (auto cut-in/cut-out)",
      "Terrace Booster Pump: 450–900 LPM @ 3.5 kg/cm² backup",
      "Max Valve Pressure: Cap ≤ 7.0 kg/cm² via Orifice Plates / PRVs",
    ],
    tags: ["pump", "diesel", "jockey", "terrace", "orifice", "7 kg/cm2", "redundancy"],
  },

  // BIS / IS CODES
  {
    id: "is-15105-sprinkler",
    domain: "BIS / IS",
    codeRef: "IS 15105:2021",
    title: "Automatic Sprinkler Spacing, Coverage & Bulb Ratings",
    summary:
      "Design density, head spacing, and thermal glass-bulb selection for Light, Ordinary, and High Hazard occupancies.",
    keyMetrics: [
      "Light Hazard (Offices/Hospitals): Max 21 m² per sprinkler",
      "Ordinary Hazard (Malls/Commercial): Max 12 m² per sprinkler",
      "Glass Bulb Ratings: 68°C Red (Standard), 79°C Yellow, 93°C Green",
      "Flow Switch: Mandatory per floor/zone tied to FACP",
      "Alarm Valve: Wet Alarm Control Valve + Retard Chamber + Gong Bell",
    ],
    tags: ["sprinkler", "is 15105", "spacing", "68c", "bulb", "flow switch", "alarm valve"],
  },
  {
    id: "is-3844-hydrant",
    domain: "BIS / IS",
    codeRef: "IS 3844 & IS 13039",
    title: "Internal Wet Riser, Hose Box & External Yard Hydrant Rules",
    summary:
      "Hydrant riser sizing, landing valve residual pressure, hose reel drums, and external ring main specifications.",
    keyMetrics: [
      "Remotest Residual Pressure: ≥ 3.5 kg/cm² (3.5 bar)",
      "Max Pipe Flow Velocity: ≤ 5.0 m/s in MS Heavy Class pipes",
      "Riser Hose Box: 63 mm Landing Valve + 2×15 m RRL Hose + Branch Pipe + 30 m Hose Reel",
      "External Ring Main: 150 mm MS loop with Yard Hydrants every 30–45 m",
      "Isolation: Floor Butterfly Valves (IS 13095) with tamper monitoring",
    ],
    tags: ["hydrant", "is 3844", "3.5 kg/cm2", "rrl", "hose box", "butterfly valve", "ring main"],
  },
  {
    id: "is-2189-fas",
    domain: "BIS / IS",
    codeRef: "IS 2189 / EN 54",
    title: "Addressable Fire Alarm (FACP) & Detector Spacing",
    summary:
      "Photoelectric smoke, heat, and beam detector spacing limits, manual call points, hooters, and guard room repeater annunciation.",
    keyMetrics: [
      "Smoke Detector Coverage: 50–80 m² per detector",
      "Max Detector Spacing: 7.5 m – 9.1 m (≤ 4.5 m from walls)",
      "Corridor Spacing (< 2 m wide): Up to 15.0 m center-to-center",
      "FRLS Cabling: 2C × 1.5 sq.mm Fire-Survival / FRLS armoured loop",
      "Annunciation Panel: Repeater at 24×7 Guard / Maintenance Room",
    ],
    tags: ["facp", "smoke detector", "is 2189", "annunciation", "hooter", "mcp", "loop"],
  },

  // NFPA STANDARDS
  {
    id: "nfpa-13-14-20",
    domain: "NFPA",
    codeRef: "NFPA 13 / NFPA 14 / NFPA 20",
    title: "NFPA Sprinkler, Standpipe & Centrifugal Fire Pump Rules",
    summary:
      "International benchmarks for hydraulic demand calculations, standpipe classes, and fire pump churn/150% overload curve verification.",
    keyMetrics: [
      "NFPA 20 Pump Curve: 150% rated flow at ≥ 65% rated head; churn ≤ 140%",
      "NFPA 14 Standpipe: Class I/III 2.5-inch (63mm) outlet at ≥ 4.5–6.9 bar",
      "NFPA 13 Obstruction: Deflector 25–300 mm below slab; 450 mm clearance above storage",
      "NFPA 72: Battery backup 24h standby + 5–15 min full alarm load",
    ],
    tags: ["nfpa", "nfpa 13", "nfpa 20", "nfpa 72", "churn", "standpipe"],
  },
  {
    id: "nfpa-2001-clean-agent",
    domain: "NFPA",
    codeRef: "NFPA 2001 / ISO 14520",
    title: "FM-200 / Novec 1230 Clean Agent Gas Suppression",
    summary:
      "Total flooding protection for Server Rooms, Data Centers, and HT/LT Electrical Panel Rooms without water damage.",
    keyMetrics: [
      "Discharge Time: 100% agent discharged within ≤ 10 seconds",
      "Design Concentration: 7.0–8.7% (FM-200) / 4.5–5.9% (Novec 1230)",
      "Room Integrity: Door Fan Integrity Test + 10-min hold time",
      "Safety Devices: Cross-zoned smoke detection + Abort Switch + PRD Pressure Relief Damper",
    ],
    tags: ["fm200", "novec", "nfpa 2001", "server room", "clean agent", "prd"],
  },

  // BMS INTEGRATION
  {
    id: "bms-cause-effect",
    domain: "BMS",
    codeRef: "NBC Part 4 & IS 2189 Interlock",
    title: "BMS & FACP Cause-and-Effect Emergency Matrix",
    summary:
      "Hardwired potential-free relay interlocks + BACnet/Modbus supervisory monitoring between FACP, HVAC, Lifts, Dampers, and Pressurization.",
    keyMetrics: [
      "HVAC / AHU Shutdown: Immediate trip of AHUs/FCUs on fire zone alarm",
      "Fire & Smoke Dampers: Motorized fire dampers CLOSE; smoke exhaust dampers OPEN",
      "Lift / Elevator Recall: All lifts ground immediately to Lobby with doors OPEN",
      "Staircase Pressurization: Axial fan ON maintaining +50 Pa differential",
      "Door Interlocks: Electromagnetic hold-open fire doors & access-control doors RELEASE",
    ],
    tags: ["bms", "ahu", "hvac", "damper", "lift recall", "pressurization", "bacnet", "modbus"],
  },

  // ARCHITECTURE & EGRESS
  {
    id: "arch-travel-distance",
    domain: "Architecture",
    codeRef: "NBC 2016 Part 4 Cl. 4.4.1 Table 22",
    title: "Maximum Travel Distance & Dead-End Corridor Limits",
    summary:
      "Maximum horizontal walking distance from any occupied point on a floor to the nearest fire-rated exit staircase or exterior safe area.",
    keyMetrics: [
      "Residential / Hospital / Assembly: 22.5 m (Non-Sprinklered) / 30.0 m (Sprinklered)",
      "Commercial / Business (Group E): 30.0 m (Non-Sprinklered) / 45.0 m (Sprinklered)",
      "Mercantile / Malls (Group F): 22.5 m (Non-Sprinklered) / 37.5 m (Sprinklered)",
      "Dead-End Corridor: Max 3.0 m (Non-Sprinklered) / 6.0 m (Sprinklered)",
    ],
    tags: ["travel distance", "architecture", "egress", "corridor", "exit", "sprinklered"],
  },
  {
    id: "arch-stair-refuge",
    domain: "Architecture",
    codeRef: "NBC 2016 Part 4 Cl. 4.4.2 & 4.8",
    title: "Staircase Width, Exit Capacity & High-Rise Refuge Area",
    summary:
      "Mandatory clear stair widths, occupant unit-width factors, and open-air refuge staging zones for buildings taller than 24 meters.",
    keyMetrics: [
      "Min Stair Width: 1.5 m (Business), 2.0 m (Hospitals/Malls), 1.0–1.5 m (Residential)",
      "Exit Width Factor: 5 mm/person (Stairs), 7.5 mm/person (Doors/Corridors)",
      "Stair Tread / Riser: Min 300 mm tread; max 150–190 mm riser",
      "Refuge Area (> 24 m ht): Every 15 m above 24 m; 0.3 m²/person for 2 floors (min 15 m²)",
    ],
    tags: ["staircase", "width", "refuge", "architecture", "24m", "tread", "hospital"],
  },
  {
    id: "arch-fire-doors",
    domain: "Architecture",
    codeRef: "NBC 2016 Cl. 4.2.2 & IS 3614",
    title: "120-Minute Fire Rated Doors, Hose Shaft Doors & Hardware",
    summary:
      "Passive smoke-and-flame barriers protecting staircases, lift lobbies, and vertical pipe/electrical shafts.",
    keyMetrics: [
      "Rating: Minimum 120 Minutes (2 Hours) Integrity & Insulation",
      "Hardware: Panic push-bar (outward opening), hydraulic door closer, intumescent smoke seals",
      "Hose Shaft Doors: Double-leaf MS doors with wired vision glass at riser shafts",
      "Rule: Never wedge open unless fitted with FACP electromagnetic release",
    ],
    tags: ["fire door", "hose door", "120 min", "panic bar", "intumescent", "is 3614"],
  },

  // CIVIL & STRUCTURAL
  {
    id: "civil-compartment-sealing",
    domain: "Civil",
    codeRef: "NBC 2016 Part 4 Cl. 4.2 & Structural",
    title: "RCC Fire Resistance, Compartmentation & Fire-Stop Shaft Sealing",
    summary:
      "Structural fire containment ensuring floor slabs, shaft walls, and service penetrations prevent vertical fire/smoke spread.",
    keyMetrics: [
      "Compartment Area: Floor compartmentation ≤ 750–3,000 m² per occupancy & sprinklers",
      "Fire-Stop Sealing: UL-listed intumescent mortar/sealant at all pipe & cable shaft penetrations",
      "Structural RCC Cover: 2 to 4-hour fire rating for columns, beams & basement slabs",
      "UGT Waterproofing: Food-grade epoxy / crystalline waterproofing + anti-vortex plate",
    ],
    tags: ["civil", "rcc", "compartment", "fire stop", "shaft", "slab", "waterproofing"],
  },

  // ELECTRICAL & FIRE-SURVIVAL CABLES
  {
    id: "elec-fs-cables-feeder",
    domain: "Electrical",
    codeRef: "NBC 2016 / IS 7098 / BS 6387 CWZ",
    title: "Independent Fire Feeder & Fire-Survival (FS / FRLS) Cables",
    summary:
      "Essential fire pumps, fireman lifts, and pressurization fans must tap upstream of the main LT breaker using Fire-Survival armoured cables.",
    keyMetrics: [
      "Upstream Tap: Fire feeder tapped BEFORE main building LT isolator",
      "Pump / Lift Feeders: Fire-Survival (FS) cable rated 950°C for 3 hrs (BS 6387 CWZ)",
      "FACP Loop Cable: 2C × 1.5 sq.mm FRLS / Fire-Survival screened twisted pair",
      "Pump MCC: IP54 Star-Delta/Soft-Starter with NO overload auto-trip (alarm only)",
      "Backup: DG AMF transfer ≤ 10–15 s; Emergency exit lighting ≥ 90 min",
    ],
    tags: ["electrical", "cable", "frls", "fire survival", "mcc", "feeder", "dg", "earthing"],
  },

  // CURTAIN SYSTEMS & SMOKE EXTRACTION
  {
    id: "curtain-smoke-systems",
    domain: "NBC 2016",
    codeRef: "NBC Part 4 / EN 1634-1 / IS 15105",
    title: "Fire & Smoke Curtains, Water Drenchers & 12 ACH Smoke Exhaust",
    summary:
      "Automatic roller fire/smoke curtains and deluge water curtains protect atriums, escalators, and open compartments where walls cannot be built.",
    keyMetrics: [
      "Roller Fire Curtain: 60 / 120 / 240-min rated, gravity failsafe drop on FACP signal",
      "Water Curtain (Drencher): ~37 LPM/linear meter via Deluge Valve",
      "Basement Smoke Exhaust: 6 ACH normal CO / 12 ACH emergency (250°C 2-hr fans)",
      "Kitchen Hoods: UL 300 Wet Chemical K-Class automatic suppression",
    ],
    tags: ["curtain", "smoke curtain", "fire curtain", "drencher", "atrium", "12 ach", "kitchen"],
  },
];

export interface BmsActionRow {
  subsystem: string;
  normalState: string;
  fireState: string;
  isTriggered: boolean;
  protocol: string;
}

export function getBmsCauseAndEffect(isFireDrill: boolean, hasSprinklerFlow: boolean): BmsActionRow[] {
  return [
    {
      subsystem: "HVAC / AHU & FCU Units",
      normalState: "RUNNING (Comfort Cooling)",
      fireState: "TRIPPED OFF (Smoke Containment)",
      isTriggered: isFireDrill,
      protocol: "Hardwired Relay + BACnet",
    },
    {
      subsystem: "Fire & Smoke Dampers",
      normalState: "OPEN (Normal Airflow)",
      fireState: "CLOSED (Zone Isolated)",
      isTriggered: isFireDrill,
      protocol: "24V Actuator + End-Switch",
    },
    {
      subsystem: "Lifts / Elevators",
      normalState: "NORMAL SERVICE",
      fireState: "RECALLED TO GROUND (Doors Open)",
      isTriggered: isFireDrill,
      protocol: "Hardwired Fire Recall Relay",
    },
    {
      subsystem: "Staircase Pressurization Fan",
      normalState: "STANDBY",
      fireState: "RUNNING (+50 Pa Positive Pressure)",
      isTriggered: isFireDrill,
      protocol: "FACP Output + FCP Override",
    },
    {
      subsystem: "Access Control & Fire Doors",
      normalState: "SECURED / HOLD-OPEN",
      fireState: "FAIL-SAFE RELEASED",
      isTriggered: isFireDrill,
      protocol: "24V Mag-Lock Drop",
    },
    {
      subsystem: "Wet Alarm Valve & Gong",
      normalState: "PRESSURIZED (Seated)",
      fireState: "OPEN + WATER MOTOR GONG",
      isTriggered: hasSprinklerFlow,
      protocol: "Hydraulic + Flow Switch",
    },
  ];
}
