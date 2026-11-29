# BIS / Indian Standards — Design Formulas, Spacing & Testing Logs

## 1. IS 15105 — Automatic Sprinkler Hydraulic & Spacing Rules

### A. K-Factor Discharge Formula
$$Q = K \cdot \sqrt{P}$$
- $Q$ = Flow rate in **LPM**
- $K$ = Sprinkler K-factor (**K-80** metric for standard 15 mm orifice; **K-115** for high-bay/storage)
- $P$ = Operating pressure at sprinkler head in **bar** (1 bar $\approx$ 1.02 kg/cm²)
- *Example:* At `0.5 bar` minimum pressure, a `K-80` head discharges $80 \times \sqrt{0.5} = 56.6\text{ LPM}$.

### B. Hazard Classes & Coverage Limits
| Hazard Class | Typical Occupancies | Design Density | Max Area / Head | Max Spacing |
| :--- | :--- | :--- | :--- | :--- |
| **Light Hazard (LH)** | Offices, Hospitals, Schools, Hotels | `2.25 mm/min` | **21 m²** | `4.6 m` |
| **Ordinary Hazard (OH-1 to OH-3)** | Malls, Retail, Car Parks, Workshops | `5.0 mm/min` | **12 m²** | `4.0 m` |
| **High Hazard (HH)** | Warehouses, High-Piled Storage, Paint | `7.5 – 12.5 mm/min` | **9 m²** | `3.7 m` |

---

## 2. IS 3844 & IS 13039 — Hydrant Hydraulics & Hydrostatic Testing
- **Hazen-Williams Friction Loss Formula:**
  $$\Delta P = 6.05 \times 10^5 \times \frac{Q^{1.85}}{C^{1.85} \cdot d^{4.87}} \text{ bar/m}$$
  - $C = 120$ (MS Black/GI pipe), $Q$ in LPM, $d$ = internal diameter in mm.
- **Pipe Velocity Limit:** Maximum water velocity **$\le 5.0\text{ m/s}$** (`2.5–3.5 m/s` recommended for suction headers).
- **Orifice Plate Pressure Reduction:** Mandatory on floors where static + pump head exceeds **7.0 kg/cm²** (typically Ground & Basement in buildings > 60 m).
- **Hydrostatic Pressure Test (Commissioning):**
  - Test all hydrant & sprinkler piping at **10.5 kg/cm²** (or `1.5×` max working pressure, whichever is higher) for **2 hours** with zero drop/leakage.

---

## 3. IS 2189 — Fire Detection, Spacing & Battery Calculation

### A. Detector Spacing & Placement
- **Optical Smoke Detector:** Max coverage **50–80 m²**, max spacing **7.5 m – 9.1 m** (flat ceiling), max distance from wall **4.5 m**, corridor (< 2 m wide) spacing up to **15 m**.
- **Heat Detector (Fixed 57°C / ROR):** Max coverage **30–50 m²**, max spacing **5.3 m – 7.0 m** (kitchens, DG rooms, boiler rooms).
- **Beam Smoke Detector:** High-bay warehouses & atriums (> 9 m ceiling height), range **10–100 m** per transmitter/receiver pair.

### B. FACP Battery Sizing Formula
$$C_{\text{Ah}} = 1.25 \times \left[ (I_{\text{standby}} \times 24\text{ h}) + (I_{\text{alarm}} \times 0.5\text{ h}) \right]$$
- `1.25` = 25% aging/derating factor; 24 hours standby + 30 minutes full alarm load.

---

## 4. IS 15301 — Fire Pump Installation & Weekly Maintenance Log
- **Positive Suction Mandatory:** Pump centerline should be below minimum UGT water level whenever possible; if negative suction is unavoidable, provide **priming tank + heavy-duty bronze foot valve** (max lift ≤ 4.5 m).
- **Weekly Test Protocol:**
  - Run **Diesel Engine Pump** for minimum **30 minutes** under load/churn.
  - Check **battery specific gravity / voltage** (24V), **fuel day-tank level** (≥ 80%), **lubricating oil**, and **coolant**.
  - Test **Jockey Pump** cut-in/cut-out via inspector test drain valve.
