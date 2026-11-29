# BMS (Building Management System) & Fire Cause-and-Effect Guide

This folder documents **BMS–FACP Integration**, **BACnet/Modbus Monitoring**, and the **Hardwired Cause-and-Effect Emergency Matrix** used in **SGE FireStudio** (`/tools/firestudio`).

---

## 1. Integration Architecture (Fail-Safe Design)
- **Supervisory Monitoring (Software):** Addressable FACP connects to the BMS workstation via **BACnet IP / BACnet MSTP** or **Modbus TCP/RTU** gateway to display live device addresses, zone alarms, pump statuses, tank levels, and tamper alerts.
- **Life-Safety Overrides (Hardwired):** Critical emergency actions **MUST NOT rely on BMS software alone**. They must use **hardwired potential-free relay interlocks** from the FACP Control Modules directly to the equipment starter panels.

---

## 2. Standard Cause-and-Effect Matrix (Fire Alarm Triggered)
| Subsystem | Normal State | Fire Emergency State | Interlock Signal |
| :--- | :--- | :--- | :--- |
| **AHUs & FCUs (HVAC)** | Running | **Immediate Trip OFF** | Hardwired Relay -> AHU Starter |
| **Motorized Fire Dampers** | Open | **Closed** (isolate fire zone) | 24V/230V Actuator + End-Switch |
| **Smoke Exhaust Fans & Dampers** | Standby / Closed | **Dampers Open + Fan ON** (12 ACH) | FACP Output -> Exhaust MCC |
| **Staircase Pressurization Fan** | Standby | **ON (+50 Pa positive pressure)** | FACP Output + Fireman Override |
| **Passenger Lifts / Elevators** | Normal Service | **Recalled to Ground (Doors Open)** | Hardwired Fire Recall Input |
| **Access Control / Hold-Open Doors** | Locked / Held Open | **Fail-Safe Released** | 24V Mag-Lock Power Drop |
| **PA / Voice Evacuation** | BGM / Idle | **Pre-recorded Zone Evacuation** | FACP Trigger -> PA Matrix |

---

## 3. Pump Room & Valve Supervisory Points Monitored on BMS / Annunciation Panel
1. **Main Electric Pump:** Run / Trip / Auto-Manual Selector Status
2. **Diesel Standby Pump:** Run / Battery Low / Fuel Low / Auto-Start Fault
3. **Jockey Pump:** Cut-in / Cut-out Cycle Counter (detects pipeline leaks)
4. **UGT & OHT Water Levels:** Low-Level Warning (< 80%) & Critical Empty Alarm
5. **Floor Butterfly Valves:** Tamper Switch (**OPEN** vs **CLOSED** supervisory alert)
6. **Zone Flow Switches:** Exact floor/zone sprinkler activation signal
