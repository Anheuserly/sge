# NFPA — Hydraulic Tables, Pump Curves & ITM (Inspection, Testing & Maintenance)

## 1. NFPA 13 — Sprinkler System Design & Obstruction Rules
- **Deflector-to-Ceiling Distance:**
  - Unobstructed construction: **25 mm to 300 mm** below ceiling slab.
  - Obstructed construction (beams/ducts): Below structural members or within **550 mm** max per NFPA 13 beam rules.
- **Minimum Clearance Above Storage:** **450 mm (18 inches)** clear vertical space below sprinkler deflectors.
- **Minimum Spacing Between Sprinklers:** **1.8 m (6 ft)** minimum (to prevent "cold soldering" where one sprinkler wets and delays an adjacent bulb).

---

## 2. NFPA 20 — Centrifugal Fire Pump Acceptance Curve
Every Main Electric and Diesel Fire Pump must pass a 3-point witness flow test during commissioning:
1. **Churn (0% Flow):** Pressure must not exceed **140%** of rated head.
2. **Rated Point (100% Flow):** Must deliver **≥ 100%** of rated head.
3. **Overload Point (150% Flow):** Must deliver **≥ 65%** of rated head without motor overload or diesel stall.

---

## 3. NFPA 25 — Inspection, Testing & Maintenance (ITM) Schedule
| Component | Visual Inspection | Functional Test |
| :--- | :--- | :--- |
| **Control / Butterfly Valves (Monitored)** | Monthly (sealed/tampered) | Quarterly (full travel + tamper signal) |
| **Wet Alarm Valve & Water Motor Gong** | Monthly (gauges & trim) | Quarterly (inspector test -> gong rings) |
| **Flow Switches** | Quarterly | Semi-Annual (triggers FACP within ≤ 90 sec) |
| **Electric Fire Pump** | Weekly | Monthly (10-min no-flow churn run) + Annual Flow Test |
| **Diesel Fire Pump** | Weekly | **Weekly (30-min run)** + Annual Flow Test |
| **Fire Hydrants (Yard & Riser)** | Quarterly | Annual Flow & Flush Test |
| **Portable Extinguishers** | Monthly (pin, seal, gauge) | Annual Maintenance + 3/5-yr Hydrotest |

---

## 4. NFPA 2001 — Clean Agent (FM-200 / Novec 1230) Calculation Summary
$$W = \frac{V}{S} \cdot \left( \frac{C}{100 - C} \right)$$
- $W$ = Weight of clean agent (kg)
- $V$ = Net protected room volume (m³)
- $S$ = Specific vapor volume at min room temp (m³/kg)
- $C$ = Design concentration (`7.0–8.7%` FM-200; `4.5–5.9%` Novec 1230)
- **Discharge Time:** Must achieve 95% of design concentration within **≤ 10 seconds**.
- **PRD (Pressure Relief Damper):** Mandatory to vent initial over-pressure pulse so server room drywall/false ceiling does not blow out.
