# BMS — I/O Point Schedule & Fire Cause-and-Effect Test Matrix

## 1. BMS Point Schedule for Fire & Life Safety Monitoring
| System | Point Description | Point Type | Protocol / Signal |
| :--- | :--- | :--- | :--- |
| **Fire Pump House** | Main Electric Pump Run / Trip / Auto Mode | DI (3 pts) | Potential-Free Contact |
| **Fire Pump House** | Diesel Pump Run / Fault / Battery Low / Fuel Low | DI (4 pts) | Potential-Free Contact |
| **Fire Pump House** | Jockey Pump Run / Trip | DI (2 pts) | Potential-Free Contact |
| **Fire Pump House** | Header Discharge Pressure (0–16 kg/cm²) | AI | 4–20 mA Transmitter |
| **Tanks (UGT / OHT)** | Fire Water Level (Low < 80% / Empty < 20%) | AI / DI | Ultrasonic / Float Switch |
| **Riser & Sprinklers** | Floor Butterfly Valve Tamper (Open / Closed) | DI (per floor) | Tamper Microswitch |
| **Riser & Sprinklers** | Zone Flow Switch Activated | DI (per floor) | Vane Flow Switch -> FACP |
| **FACP Gateway** | Addressable Fire / Fault / Pre-Alarm Points | Software | BACnet IP / Modbus TCP |
| **HVAC / AHUs** | AHU Supply Fan Emergency Stop | DO (Hardwired) | FACP Relay -> AHU Starter |
| **Dampers** | Motorized Fire / Smoke Damper Open-Close & Status | DO + DI | 24V Actuator + End-Switch |
| **Pressurization** | Staircase & Lift Lobby Pressurization Fan Start + DP | DO + AI (50 Pa) | FACP Relay + DP Sensor |
| **Lifts / Elevators** | Elevator Fireman Recall & Ground Status | DO + DI | Hardwired Potential-Free |

---

## 2. Cause-and-Effect Witness Test Matrix (Fire NOC Commissioning)
| Initiating Event | Hooters & PA | AHU / FCU | Fire Dampers | Smoke Exhaust | Stair Press. Fan | Lifts | Mag-Lock Doors |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Smoke Detector (Floor N)** | Floor N + Adjacent | **ALL Floor N OFF** | **Floor N CLOSE** | **Floor N ON (12 ACH)** | **ON (+50 Pa)** | **Recall to Ground** | **All Release** |
| **Sprinkler Flow Switch (Floor N)** | **Building Evac** | **ALL OFF** | **CLOSE** | **ON** | **ON (+50 Pa)** | **Recall to Ground** | **All Release** |
| **Manual Call Point (MCP)** | **Building Evac** | **ALL OFF** | **CLOSE** | **ON** | **ON (+50 Pa)** | **Recall to Ground** | **All Release** |
| **FM-200 Cross-Zone (Server Rm)** | Pre-Discharge Horn | **Server PAC OFF** | **Server Damper CLOSE** | **OFF during 10m hold** | **Standby** | **Normal** | **Warn + Release** |
