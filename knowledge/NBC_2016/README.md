# NBC 2016 (Part 4 — Fire & Life Safety) Reference Guide

This folder stores verified **National Building Code of India (NBC 2016, Part 4)** fire safety, water storage, pump house, and Fire NOC rules used by **SGE FireStudio** (`/tools/firestudio`).

---

## 1. Occupancy Classifications (Clause 3.1)
- **Group A:** Residential (A-1 Lodging, A-2 One/Two Family, A-3 Dormitories, A-4 Apartments, A-5 Hotels)
- **Group B:** Educational
- **Group C:** Institutional (C-1 Hospitals/Sanatoria, C-2 Custodial, C-3 Penal)
- **Group D:** Assembly (D-1..D-7 Auditoriums, Malls/Multiplexes)
- **Group E:** Business / Commercial Offices & IT Parks
- **Group F:** Mercantile / Retail Shops & Shopping Malls
- **Group G / H:** Industrial & Storage Warehouses
- **Group J:** Hazardous

---

## 2. Fire Tender Access & Site Rules (Clause 4.6)
| Parameter | Requirement |
| :--- | :--- |
| **Clear Road Width** | ≥ **6.0 m** (buildings up to 30 m height) / ≥ **7.5 m** (> 30 m height) |
| **Turning Radius** | ≥ **9.0 m** at corners and dead-ends > 45 m |
| **Road & UGT Top Slab Load** | ≥ **45 Tonnes** vehicular axle load |
| **Overhead Vertical Clearance** | ≥ **4.5 m** (free of overhead cables, porticoes, branches) |
| **Entrance Gate Width** | ≥ **6.0 m** clear opening (Gates A, B, C, D) |
| **Perimeter Access (> 45 m ht)** | Minimum 2 sides accessible by fire tender |

---

## 3. Fire Water Storage (NBC Table 7)
- **Underground Static Fire Tank (UGT):**
  - **Capacity:** **50,000 L to 2,50,000+ L** depending on occupancy group & building height.
  - **Compartmentalization:** Minimum **2 equal interconnected compartments** so one half can be cleaned without losing fire reserve.
  - **Max Draw-Out Depth:** ≤ **7.0 m** from suction level.
  - **Fire Brigade Collecting Head:** 2-Way / **4-Way 63 mm** instantaneous male inlets at street level connected via **≥ 150 mm GI** pipe to refill UGT.
- **Terrace Overhead Tank (OHT):**
  - **Capacity:** **5,000 L to 25,000 L** (separate suction connection so domestic draw-off never depletes fire water).

---

## 4. Three-Pump Configuration & Pressure Zoning (IS 12469 / NBC)
1. **Main Electric Fire Pump:** **1,400 / 2,280 / 2,850 LPM** @ 70–88 m Head (Star-Delta / Soft-Starter).
2. **Standby Diesel Engine Pump:** Equal capacity to Main Electric Pump, dual 12V/24V battery auto-start on mains power failure.
3. **Jockey Pump:** **180 LPM** vertical multistage pressure-maintenance pump.
4. **Terrace Fire Booster Pump:** **450–900 LPM** @ 3.5 kg/cm² (backup / downcomer pressurization).
5. **High-Rise Pressure Limit (> 60 m):** Lower-floor landing valves must be capped at **≤ 7.0 kg/cm²** using **orifice plates / PRVs**.

---

## 5. Companion BIS / IS Standards
- **IS 15105:** Fixed Automatic Sprinkler Systems (`21 m²`/head Light Hazard, `12 m²`/head Ordinary Hazard)
- **IS 3844:** Internal Fire Hydrants & Hose Reels (`≥ 3.5 kg/cm²` residual pressure, `≤ 5.0 m/s` velocity)
- **IS 2189:** Automatic Fire Detection & Alarm Systems (`50–80 m²` smoke detector coverage, `7.5–9.1 m` spacing, `≤ 4.5 m` from walls)
- **IS 2190:** Selection & Maintenance of Portable Fire Extinguishers
- **IS 13095:** Butterfly Valves for Fire Protection Service

---

## Official Public Reference Portals
- **CPWD Specifications (Wet Riser, Sprinkler, Fire Alarm):** `https://cpwd.gov.in` (Publications / Electrical Works Part-V & Part-VI)
- **Maharashtra Fire Service Inspection Checklists:** `https://mahafireservice.gov.in`
- **Bureau of Indian Standards (BIS):** `https://www.standardsbis.in`
