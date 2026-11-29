# Architecture — Occupant Load, Exit Width, Refuge Area & Fire Tower Specs

## 1. Occupant Load Factors (NBC 2016 Part 4, Table 3)
| Occupancy Group | Gross Floor Area per Person |
| :--- | :--- |
| **Residential (Group A)** | `12.5 m² / person` |
| **Educational (Group B)** | `4.0 m² / person` |
| **Institutional / Hospitals (Group C)** | `15.0 m² / person` (In-patient) |
| **Assembly (Group D)** | `0.6 m² / person` (concentrated) / `1.5 m²` (less concentrated) |
| **Business / Offices (Group E)** | `10.0 m² / person` |
| **Mercantile / Malls (Group F)** | `3.0 m² / person` (Street/Lower) / `6.0 m²` (Upper) |
| **Industrial (Group G)** | `10.0 m² / person` |
| **Storage / Warehouse (Group H)** | `30.0 m² / person` |

---

## 2. Worked Egress & Refuge Area Sizing Example (Commercial Office, 1,500 m²/floor)
1. **Occupant Load per Floor:** $\frac{1500\text{ m}^2}{10\text{ m}^2/\text{person}} = 150\text{ persons/floor}$.
2. **Required Staircase Width (5 mm/person):** $150 \times 5\text{ mm} = 750\text{ mm}$ by capacity, **but NBC mandates minimum `1,500 mm` (1.5 m)** clear width per staircase for Business (Group E), and minimum **2 independent staircases**!
3. **Required Refuge Area (Buildings > 24 m):**
   - Must serve **2 consecutive floors** ($150 \times 2 = 300\text{ persons}$).
   - Area = $300 \times 0.3\text{ m}^2 = 90\text{ m}^2$ (must be $\ge 15\text{ m}^2$ minimum, open to external air on at least 1 side, plus wheelchair bays).

---

## 3. Fire Tower vs. Protected Staircase
- **Protected Staircase:** Enclosed in 120-min fire-rated RCC/masonry walls with 120-min fire doors opening into a ventilated/pressurized lobby.
- **Fire Tower (Mandatory in High-Risk / Very High-Rise > 60 m):** An enclosed staircase **completely separated from the building** by a 2-hour fire-rated lobby open to the atmosphere on one side (cross-ventilated) and served directly by a **Fireman's Lift** and **Wet Riser Shaft**.
