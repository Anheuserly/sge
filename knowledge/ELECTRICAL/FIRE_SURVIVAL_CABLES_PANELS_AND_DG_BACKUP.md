# Electrical Fire Safety, Fire Panels, FRLS / Fire-Survival Cables & Backup Power (NBC & CEA)

## 1. Independent Essential Fire Feeder (Upstream Tap Rule)
- **Mandatory NBC 2016 / CEA Regulation:** The power feeder for **Fire Fighting Pumps, Fireman's Lift, Staircase Pressurization Fans, Smoke Exhaust Fans, and FACP** MUST be tapped **upstream (before) the building's Main LT Isolator / ACB**.
- **Why:** During a major fire, the Fire Brigade or Electrical Engineer trips the main building power to prevent electrocution—tapping upstream guarantees life-safety systems stay energized.

---

## 2. Fire-Survival (FS) vs. FRLS Cable Specifications
| Application | Cable Type | Standard | Circuit Integrity / Rating |
| :--- | :--- | :--- | :--- |
| **Fire Pump Power Feeder (MCC -> Pumps)** | **Fire-Survival (FS) Armoured Copper Cable** | BS 6387 (CWZ) / IEC 60331 | **950°C for 3 Hours** (Fire + Water + Mechanical Shock) |
| **Fireman's Lift, Pressurization & Smoke Fans** | **Fire-Survival (FS) Armoured Cable** | BS 7846 / IEC 60331 | **120–180 Minutes** circuit survival |
| **FACP Addressable Detection Loop** | **2C × 1.5 sq.mm FRLS / Fire-Survival Screened** | IS 2189 / EN 54 | Red sheath, twisted pair, armoured/GI conduit |
| **Hooter / Strobe / PA Speaker Circuits** | **2C × 1.5 / 2.5 sq.mm Fire-Survival** | IS 2189 / BS 5839 | Maintains voice/alarm even in active fire zone |
| **General Building Risers & Shafts** | **FRLS / LSZH XLPE Armoured** | IS 7098 (Part 1) | Oxygen Index ≥ 29%, low smoke & halogen acid < 0.5% |

---

## 3. Fire Pump MCC Panel & Control Logic
- **Enclosure:** IP54 floor-standing CRCA steel (`2 mm` thick), vermilion red powder coat, front glass meter window.
- **Starters:**
  - **Main Electric Pump:** Star-Delta or Soft-Starter (must NOT have thermal overload auto-trip that stops a pump during a fire—only **magnetic short-circuit protection** + overload **alarm**!).
  - **Jockey Pump:** DOL Starter controlled by header Pressure Switch (`6.5` cut-in / `7.0` cut-out).
  - **Diesel Engine Pump:** Dual 12V/24V heavy-duty lead-acid batteries + automatic trickle charger + 3-attempt auto-crank relay (`5.5 / 4.5 kg/cm²` pressure switch).
- **Selectors:** Lockable **AUTO / OFF / MANUAL** switches; **Manual Stop Only** for Main & Diesel pumps.

---

## 4. Addressable FACP & Guard Room Annunciation Panel (IS 2189)
- **Loop Architecture:** **Class A** (return loop) with **Short-Circuit Isolator (SCI)** modules on every floor/every 20–25 devices so a single short or cut never blinds the rest of the loop.
- **Repeater / Annunciation Panel:** Installed at the **24×7 Security Guard Room / BMS Control Room** displaying exact Zone, Device Address, Pre-Alarm, Fault, and Pump/Valve status.
- **UPS & DG Backup:**
  - FACP internal 24V DC sealed maintenance-free batteries (**24h standby + 30 min alarm**).
  - **DG Set Auto-Mains Failure (AMF):** Transfers essential fire load within **≤ 10–15 seconds** of grid failure.
  - **Emergency Exit & Staircase Lighting:** Dedicated **90-minute battery / inverter backup** (`≥ 10 lux` at floor level).

---

## 5. Substation, Transformer & Earthing Safety (IS 3043 / CEA)
- **Oil-Filled Transformers (> 1,000 kVA indoor):** Must sit in a **2-hour fire-rated room**, with **baffled oil soak pit** (`100%` oil volume) and **HVWS (High Velocity Water Spray) / Nitrogen Injection (NIFPS)** per **IS 15325**.
- **Earthing Grid (IS 3043):** Dedicated **chemical/plate earth pits** (`≤ 1.0 Ω` for substation & FACP clean earth; `≤ 2.0 Ω` general body earth) with double GI/Copper earth strips.
