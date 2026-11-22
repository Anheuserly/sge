export interface CableSpec {
  sizeSqMm: number;
  rAlOhmKm: number;
  rCuOhmKm: number;
  xOhmKm: number;
  ampAlAir: number;
  ampCuAir: number;
  ampAlGround: number;
  ampCuGround: number;
}

// IS:7098 Part 1 (1.1 kV XLPE Armoured/Unarmoured reference ratings @ 40 deg C ambient)
export const IS_CABLE_SPECS: CableSpec[] = [
  { sizeSqMm: 16, rAlOhmKm: 2.45, rCuOhmKm: 1.47, xOhmKm: 0.086, ampAlAir: 59, ampCuAir: 76, ampAlGround: 71, ampCuGround: 87 },
  { sizeSqMm: 25, rAlOhmKm: 1.54, rCuOhmKm: 0.927, xOhmKm: 0.083, ampAlAir: 76, ampCuAir: 99, ampAlGround: 89, ampCuGround: 110 },
  { sizeSqMm: 35, rAlOhmKm: 1.11, rCuOhmKm: 0.669, xOhmKm: 0.081, ampAlAir: 94, ampCuAir: 121, ampAlGround: 107, ampCuGround: 132 },
  { sizeSqMm: 50, rAlOhmKm: 0.822, rCuOhmKm: 0.494, xOhmKm: 0.079, ampAlAir: 117, ampCuAir: 153, ampAlGround: 129, ampCuGround: 160 },
  { sizeSqMm: 70, rAlOhmKm: 0.568, rCuOhmKm: 0.342, xOhmKm: 0.077, ampAlAir: 152, ampCuAir: 198, ampAlGround: 160, ampCuGround: 197 },
  { sizeSqMm: 95, rAlOhmKm: 0.411, rCuOhmKm: 0.247, xOhmKm: 0.076, ampAlAir: 191, ampCuAir: 247, ampAlGround: 195, ampCuGround: 239 },
  { sizeSqMm: 120, rAlOhmKm: 0.325, rCuOhmKm: 0.196, xOhmKm: 0.075, ampAlAir: 224, ampCuAir: 290, ampAlGround: 222, ampCuGround: 272 },
  { sizeSqMm: 150, rAlOhmKm: 0.265, rCuOhmKm: 0.159, xOhmKm: 0.075, ampAlAir: 258, ampCuAir: 334, ampAlGround: 249, ampCuGround: 304 },
  { sizeSqMm: 185, rAlOhmKm: 0.211, rCuOhmKm: 0.128, xOhmKm: 0.074, ampAlAir: 299, ampCuAir: 388, ampAlGround: 281, ampCuGround: 343 },
  { sizeSqMm: 240, rAlOhmKm: 0.162, rCuOhmKm: 0.098, xOhmKm: 0.073, ampAlAir: 357, ampCuAir: 462, ampAlGround: 326, ampCuGround: 397 },
  { sizeSqMm: 300, rAlOhmKm: 0.130, rCuOhmKm: 0.079, xOhmKm: 0.073, ampAlAir: 409, ampCuAir: 529, ampAlGround: 365, ampCuGround: 442 },
  { sizeSqMm: 400, rAlOhmKm: 0.102, rCuOhmKm: 0.063, xOhmKm: 0.072, ampAlAir: 468, ampCuAir: 605, ampAlGround: 405, ampCuGround: 489 },
  { sizeSqMm: 500, rAlOhmKm: 0.082, rCuOhmKm: 0.050, xOhmKm: 0.071, ampAlAir: 530, ampCuAir: 685, ampAlGround: 452, ampCuGround: 545 },
  { sizeSqMm: 630, rAlOhmKm: 0.065, rCuOhmKm: 0.040, xOhmKm: 0.070, ampAlAir: 602, ampCuAir: 778, ampAlGround: 505, ampCuGround: 608 },
];

export const STANDARD_TRANSFORMERS = [
  { kva: 250, zPercent: 4.5, acbAmps: 400 },
  { kva: 500, zPercent: 4.75, acbAmps: 800 },
  { kva: 750, zPercent: 5.0, acbAmps: 1250 },
  { kva: 1000, zPercent: 5.0, acbAmps: 1600 },
  { kva: 1250, zPercent: 5.0, acbAmps: 2000 },
  { kva: 1500, zPercent: 6.25, acbAmps: 2500 },
  { kva: 2000, zPercent: 6.25, acbAmps: 3200 },
  { kva: 2500, zPercent: 6.25, acbAmps: 4000 },
];

export type PhaseCableSolution = {
  cable: CableSpec;
  runsPerPhase: number;
  neutralRuns: number;
  totalCableCount: number;
  deratingFactor: number;
  deratedAmpPerRun: number;
  totalDeratedAmps: number;
  currentPerRun: number;
  vdVolts: number;
  vdPercent: number;
  isCompliant: boolean;
  shortCircuitKa1s: number;
  busductRecommended: boolean;
  busductAmps: number;
};

export function solveLtCableSizing(params: {
  fullLoadAmps: number;
  voltageV: number;
  lengthM: number;
  conductor: "Al" | "Cu";
  layingMethod: "air" | "ground";
  ambientTempC: number;
  powerFactor: number;
  maxAllowedVdPercent: number;
  config: "1C" | "3.5C";
  runsOverride?: number; // 0 or undefined = auto-select optimal parallel runs
}): PhaseCableSolution {
  const {
    fullLoadAmps,
    voltageV,
    lengthM,
    conductor,
    layingMethod,
    ambientTempC,
    powerFactor,
    maxAllowedVdPercent,
    config,
    runsOverride,
  } = params;

  const tempDerating = ambientTempC <= 40 ? 1.0 : ambientTempC <= 45 ? 0.9 : 0.82;
  const sinPhi = Math.sqrt(Math.max(0, 1 - powerFactor * powerFactor));

  // For 1C cables prefer up to 400 sq.mm (or 500/630 if needed); for 3.5C cap standard practical size at 400 sq.mm unless auto needs more
  const practicalSpecs = config === "3.5C" ? IS_CABLE_SPECS.filter((c) => c.sizeSqMm <= 400) : IS_CABLE_SPECS;

  const runCandidates = runsOverride && runsOverride > 0 ? [runsOverride] : [1, 2, 3, 4, 5, 6];

  for (const runs of runCandidates) {
    const groupingDerating = runs === 1 ? 0.95 : runs === 2 ? 0.88 : runs === 3 ? 0.82 : 0.77;
    const totalDerating = tempDerating * groupingDerating;
    const currentPerRun = fullLoadAmps / runs;

    for (const c of practicalSpecs) {
      // Skip oversized single-run 500/630 in auto mode when smaller multi-run (like 3x400) is easier to bend & terminate
      if (!runsOverride && runs === 1 && c.sizeSqMm > 400 && fullLoadAmps > 450) continue;
      if (!runsOverride && runs >= 2 && c.sizeSqMm > 400 && runs < 4) continue;

      const rawAmp =
        layingMethod === "air"
          ? conductor === "Al"
            ? c.ampAlAir
            : c.ampCuAir
          : conductor === "Al"
          ? c.ampAlGround
          : c.ampCuGround;

      const deratedAmp = rawAmp * totalDerating;
      if (deratedAmp >= currentPerRun) {
        const r = conductor === "Al" ? c.rAlOhmKm : c.rCuOhmKm;
        const deltaV = (Math.sqrt(3) * currentPerRun * lengthM * (r * powerFactor + c.xOhmKm * sinPhi)) / 1000;
        const vdPercent = (deltaV / voltageV) * 100;

        if (vdPercent <= maxAllowedVdPercent) {
          const neutralRuns = config === "1C" ? Math.max(1, Math.ceil(runs * 0.67)) : runs;
          const totalCableCount = config === "1C" ? runs * 3 + neutralRuns : runs;
          const kFactor = conductor === "Al" ? 0.094 : 0.143; // kA per sq.mm for 1s adiabatic XLPE
          const shortCircuitKa1s = c.sizeSqMm * runs * kFactor;

          return {
            cable: c,
            runsPerPhase: runs,
            neutralRuns,
            totalCableCount,
            deratingFactor: totalDerating,
            deratedAmpPerRun: deratedAmp,
            totalDeratedAmps: deratedAmp * runs,
            currentPerRun,
            vdVolts: deltaV,
            vdPercent,
            isCompliant: true,
            shortCircuitKa1s,
            busductRecommended: fullLoadAmps >= 800,
            busductAmps: fullLoadAmps <= 800 ? 800 : fullLoadAmps <= 1250 ? 1250 : fullLoadAmps <= 1600 ? 1600 : fullLoadAmps <= 2000 ? 2000 : fullLoadAmps <= 2500 ? 2500 : 3200,
          };
        }
      }
    }
  }

  // Fallback to largest cable with max runs tested
  const runs = runCandidates[runCandidates.length - 1];
  const c = practicalSpecs[practicalSpecs.length - 1];
  const groupingDerating = runs === 1 ? 0.95 : runs === 2 ? 0.88 : runs === 3 ? 0.82 : 0.77;
  const totalDerating = tempDerating * groupingDerating;
  const currentPerRun = fullLoadAmps / runs;
  const rawAmp =
    layingMethod === "air"
      ? conductor === "Al"
        ? c.ampAlAir
        : c.ampCuAir
      : conductor === "Al"
      ? c.ampAlGround
      : c.ampCuGround;
  const deratedAmp = rawAmp * totalDerating;
  const r = conductor === "Al" ? c.rAlOhmKm : c.rCuOhmKm;
  const deltaV = (Math.sqrt(3) * currentPerRun * lengthM * (r * powerFactor + c.xOhmKm * sinPhi)) / 1000;
  const vdPercent = (deltaV / voltageV) * 100;
  const neutralRuns = config === "1C" ? Math.max(1, Math.ceil(runs * 0.67)) : runs;
  const totalCableCount = config === "1C" ? runs * 3 + neutralRuns : runs;
  const kFactor = conductor === "Al" ? 0.094 : 0.143;

  return {
    cable: c,
    runsPerPhase: runs,
    neutralRuns,
    totalCableCount,
    deratingFactor: totalDerating,
    deratedAmpPerRun: deratedAmp,
    totalDeratedAmps: deratedAmp * runs,
    currentPerRun,
    vdVolts: deltaV,
    vdPercent,
    isCompliant: false,
    shortCircuitKa1s: c.sizeSqMm * runs * kFactor,
    busductRecommended: fullLoadAmps >= 800,
    busductAmps: fullLoadAmps <= 800 ? 800 : fullLoadAmps <= 1250 ? 1250 : fullLoadAmps <= 1600 ? 1600 : fullLoadAmps <= 2000 ? 2000 : fullLoadAmps <= 2500 ? 2500 : 3200,
  };
}
