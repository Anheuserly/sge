# NFPA Fire Protection Standards Reference Guide

This folder stores **NFPA (National Fire Protection Association)** engineering benchmarks integrated into **SGE FireStudio** (`/tools/firestudio`).

---

## 1. NFPA 13 — Installation of Sprinkler Systems
- **Light Hazard (Offices, Schools, Hospitals):** Max protection area **18.6–21 m²** per head; max spacing **4.6 m**.
- **Ordinary Hazard (Retail, Malls, Parking):** Max protection area **12 m²** per head; max spacing **4.6 m**.
- **Deflector Clearance:** **25–300 mm** below structural slab; **≥ 450 mm** clear space below deflectors above storage racks.
- **Bulb Temperature Ratings:**
  - **68°C (155°F) — Red:** Standard ambient rooms
  - **79°C (175°F) — Yellow:** Kitchens, mechanical rooms
  - **93°C (200°F) — Green:** High-ambient boiler / plant areas

---

## 2. NFPA 14 — Standpipe & Hose Systems
- **Class I:** 63 mm (2.5 in) hose connections for Fire Department use.
- **Class II:** 38 mm (1.5 in) hose stations for occupant first-aid use.
- **Class III:** Combined 63 mm + 38 mm stations.
- **Residual Pressure:** **≥ 6.9 bar (100 psi)** at remotest 63 mm outlet (or **3.5–4.5 bar** per Indian NBC/IS 3844).

---

## 3. NFPA 20 — Stationary Pumps for Fire Protection
- **Rated Performance Curve:**
  - **100% Rated Flow** at **100% Rated Head**
  - **150% Rated Flow** at **≥ 65% Rated Head**
  - **Churn (0% Flow) Pressure:** **≤ 140% of Rated Head**
- **Suction Piping:** Eccentric reducer (flat side on top) to prevent air pockets; compound pressure gauge on suction; glycerin-filled gauge on discharge.
- **Diesel Driver:** Dedicated day fuel tank sized for ≥ 8 hours full-load operation + dual battery banks + auto-crank controller.

---

## 4. NFPA 72 — National Fire Alarm & Signaling Code
- **Power Supply:** Primary AC + **24-hour secondary battery standby** followed by **5 minutes** (or 15 minutes for voice evacuation) full alarm load.
- **Class A / Class B Loops:** Class A return loop continues operating even on a single open-circuit fault; Short-Circuit Isolators placed every 20–25 devices or per floor zone.

---

## 5. NFPA 2001 — Clean Agent Fire Extinguishing Systems (FM-200 / Novec 1230)
- **Applications:** Server Rooms, Data Centers, UPS Rooms, HT/LT Switchgear Panels.
- **Discharge Time:** 100% agent mass discharged within **≤ 10 seconds**.
- **Design Concentration:** **7.0–8.7%** (FM-200 / HFC-227ea) or **4.5–5.9%** (Novec 1230 / FK-5-1-12).
- **Mandatory Room Safeguards:**
  - Cross-zoned smoke detection (2 independent detectors before release)
  - Manual Release & Abort Switches near exit door
  - **Pressure Relief Damper (PRD)** sized to prevent wall over-pressurization
  - **10-minute Hold Time** verified by Door Fan Integrity Test
