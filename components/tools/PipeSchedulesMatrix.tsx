"use client";

import { useState } from "react";
import {
  Ruler,
  Layers,
  Search,
  CheckCircle2,
  FileText,
  Send,
  Droplets,
  Scale,
  Zap,
  Box,
  Plus,
  Trash2,
  Download,
  Share2,
  X,
  Check,
  Filter,
  Sliders,
} from "lucide-react";
import { company } from "@/lib/content";
import Pipe3DVisualizer, { ProfileShapeType } from "./Pipe3DVisualizer";

// --- MATERIAL DENSITIES (g/cm³) LIBRARY (40+ ALLOYS & POLYMERS) ---
export type MaterialCategory =
  | "All"
  | "Steels & Iron"
  | "Aluminium"
  | "Copper & Brass"
  | "Special Metals"
  | "Polymers & Non-Metals";

export interface MaterialOption {
  id: string;
  name: string;
  density: number; // in g/cm³
  category: "Steels & Iron" | "Aluminium" | "Copper & Brass" | "Special Metals" | "Polymers & Non-Metals";
}

export const materialList: MaterialOption[] = [
  // Steels & Iron
  { id: "iron", name: "Iron", density: 7.86, category: "Steels & Iron" },
  { id: "ms", name: "Mild Steel / Carbon Steel (IS:2062)", density: 7.85, category: "Steels & Iron" },
  { id: "ss", name: "Stainless Steel", density: 7.95, category: "Steels & Iron" },
  { id: "castiron", name: "Cast iron", density: 7.20, category: "Steels & Iron" },
  { id: "gi", name: "Galvanized Steel / GI", density: 7.85, category: "Steels & Iron" },

  // Aluminium Alloys
  { id: "al", name: "Aluminum", density: 2.70, category: "Aluminium" },
  { id: "al6061", name: "6061 Aluminum (AlMg1SiCu)", density: 2.70, category: "Aluminium" },
  { id: "al7005", name: "7005 Aluminum (AlZn4,5Mg1,5Mn)", density: 2.80, category: "Aluminium" },
  { id: "al7020", name: "7020 Aluminum (AlZn4,5Mg1)", density: 2.80, category: "Aluminium" },
  { id: "al7075", name: "7075 Aluminum (AlZn5,5MgCu)", density: 2.80, category: "Aluminium" },
  { id: "duralumin", name: "Duralumin", density: 2.80, category: "Aluminium" },

  // Copper & Brass
  { id: "copper", name: "Copper", density: 8.96, category: "Copper & Brass" },
  { id: "brass", name: "Brass", density: 8.73, category: "Copper & Brass" },
  { id: "bronze", name: "Bronze", density: 8.80, category: "Copper & Brass" },
  { id: "nickel", name: "Nickel", density: 8.35, category: "Copper & Brass" },
  { id: "nichrome", name: "Nichrome", density: 8.30, category: "Copper & Brass" },

  // Special & Heavy Metals
  { id: "zinc", name: "Zinc", density: 7.10, category: "Special Metals" },
  { id: "chrome", name: "Chrome", density: 7.10, category: "Special Metals" },
  { id: "tin", name: "Tin", density: 7.30, category: "Special Metals" },
  { id: "titanium", name: "Titanium", density: 4.60, category: "Special Metals" },
  { id: "plumbum", name: "Plumbum", density: 11.30, category: "Special Metals" },
  { id: "silver", name: "Silver", density: 10.50, category: "Special Metals" },
  { id: "gold", name: "Gold", density: 19.30, category: "Special Metals" },
  { id: "platinum", name: "Platinum", density: 21.45, category: "Special Metals" },
  { id: "skandium", name: "Skandium", density: 2.80, category: "Special Metals" },
  { id: "magnesium", name: "Magnesium", density: 1.74, category: "Special Metals" },

  // Polymers & Non-Metals
  { id: "teflon", name: "Teflon", density: 2.25, category: "Polymers & Non-Metals" },
  { id: "paronite", name: "Paronite", density: 1.80, category: "Polymers & Non-Metals" },
  { id: "carbon", name: "Carbon", density: 1.70, category: "Polymers & Non-Metals" },
  { id: "delrin", name: "Delrin", density: 1.42, category: "Polymers & Non-Metals" },
  { id: "pom", name: "Polyoxymethylene", density: 1.41, category: "Polymers & Non-Metals" },
  { id: "fiber", name: "Fiber", density: 1.40, category: "Polymers & Non-Metals" },
  { id: "polyacetal", name: "Polyacetal - pom", density: 1.35, category: "Polymers & Non-Metals" },
  { id: "textolite", name: "Textolite", density: 1.35, category: "Polymers & Non-Metals" },
  { id: "kestamid", name: "Kestamid", density: 1.20, category: "Polymers & Non-Metals" },
  { id: "polyamide", name: "Polyamide", density: 1.20, category: "Polymers & Non-Metals" },
  { id: "polietilen", name: "Polietilen", density: 1.20, category: "Polymers & Non-Metals" },
  { id: "poliemit", name: "Poliemit", density: 1.20, category: "Polymers & Non-Metals" },
  { id: "caprolon", name: "Caprolon (PA 6)", density: 1.15, category: "Polymers & Non-Metals" },
  { id: "alpolen", name: "Alpolen", density: 0.96, category: "Polymers & Non-Metals" },
];

// --- STANDARD IS:1239 / IS:3589 / ASME B36.10 PIPE DIRECTORY ---
export type PipeClass =
  | "is1239_heavy"
  | "is1239_medium"
  | "is1239_light"
  | "is3589_large"
  | "asme_sch40"
  | "asme_sch80";

export interface PipeDimension {
  id: string;
  category: PipeClass;
  classLabel: string;
  nbMm: number;
  nbInches: string;
  odMm: number;
  thicknessMm: number;
  idMm: number;
  emptyKgM: number;
  waterLitresM: number;
  filledKgM: number;
  hangerSpacingM: number;
  standardApp: string;
}

export const allPipeStandardData: PipeDimension[] = [
  // --- 1. IS:1239 Part 1 - Heavy Class (Class C - Red Band) ---
  { id: "c_15", category: "is1239_heavy", classLabel: "IS:1239 Heavy (Class C)", nbMm: 15, nbInches: "1/2\"", odMm: 21.3, thicknessMm: 3.25, idMm: 14.8, emptyKgM: 1.44, waterLitresM: 0.17, filledKgM: 1.61, hangerSpacingM: 2.0, standardApp: "Sprinkler Dropper / High Pressure Tap" },
  { id: "c_20", category: "is1239_heavy", classLabel: "IS:1239 Heavy (Class C)", nbMm: 20, nbInches: "3/4\"", odMm: 26.9, thicknessMm: 3.25, idMm: 20.4, emptyKgM: 1.87, waterLitresM: 0.33, filledKgM: 2.20, hangerSpacingM: 2.2, standardApp: "Hose Reel Drum Feed / Boiler Feed" },
  { id: "c_25", category: "is1239_heavy", classLabel: "IS:1239 Heavy (Class C)", nbMm: 25, nbInches: "1\"", odMm: 33.7, thicknessMm: 4.05, idMm: 25.6, emptyKgM: 2.93, waterLitresM: 0.51, filledKgM: 3.44, hangerSpacingM: 2.4, standardApp: "Sprinkler Range Pipe / Fire Line" },
  { id: "c_32", category: "is1239_heavy", classLabel: "IS:1239 Heavy (Class C)", nbMm: 32, nbInches: "1-1/4\"", odMm: 42.4, thicknessMm: 4.05, idMm: 34.3, emptyKgM: 3.79, waterLitresM: 0.92, filledKgM: 4.71, hangerSpacingM: 2.7, standardApp: "Sprinkler Branch / Standpipe" },
  { id: "c_40", category: "is1239_heavy", classLabel: "IS:1239 Heavy (Class C)", nbMm: 40, nbInches: "1-1/2\"", odMm: 48.3, thicknessMm: 4.05, idMm: 40.2, emptyKgM: 4.37, waterLitresM: 1.27, filledKgM: 5.64, hangerSpacingM: 3.0, standardApp: "Drain / Flushing Header / Steam Line" },
  { id: "c_50", category: "is1239_heavy", classLabel: "IS:1239 Heavy (Class C)", nbMm: 50, nbInches: "2\"", odMm: 60.3, thicknessMm: 4.50, idMm: 51.3, emptyKgM: 6.19, waterLitresM: 2.07, filledKgM: 8.26, hangerSpacingM: 3.5, standardApp: "Hydrant Bypass / Sub-Distribution" },
  { id: "c_65", category: "is1239_heavy", classLabel: "IS:1239 Heavy (Class C)", nbMm: 65, nbInches: "2-1/2\"", odMm: 76.1, thicknessMm: 4.50, idMm: 67.1, emptyKgM: 7.93, waterLitresM: 3.54, filledKgM: 11.47, hangerSpacingM: 3.7, standardApp: "Single Landing Valve Riser" },
  { id: "c_80", category: "is1239_heavy", classLabel: "IS:1239 Heavy (Class C)", nbMm: 80, nbInches: "3\"", odMm: 88.9, thicknessMm: 4.85, idMm: 79.2, emptyKgM: 10.10, waterLitresM: 4.93, filledKgM: 15.03, hangerSpacingM: 4.0, standardApp: "Hydrant Branch Riser / Chilled Water" },
  { id: "c_100", category: "is1239_heavy", classLabel: "IS:1239 Heavy (Class C)", nbMm: 100, nbInches: "4\"", odMm: 114.3, thicknessMm: 5.40, idMm: 103.5, emptyKgM: 14.50, waterLitresM: 8.41, filledKgM: 22.91, hangerSpacingM: 4.5, standardApp: "Fire Wet Riser (NBC) / Primary Header" },
  { id: "c_125", category: "is1239_heavy", classLabel: "IS:1239 Heavy (Class C)", nbMm: 125, nbInches: "5\"", odMm: 139.7, thicknessMm: 5.40, idMm: 128.9, emptyKgM: 17.90, waterLitresM: 13.05, filledKgM: 30.95, hangerSpacingM: 4.8, standardApp: "Hydrant Ring Main Sub-Header" },
  { id: "c_150", category: "is1239_heavy", classLabel: "IS:1239 Heavy (Class C)", nbMm: 150, nbInches: "6\"", odMm: 165.1, thicknessMm: 5.40, idMm: 154.3, emptyKgM: 21.30, waterLitresM: 18.70, filledKgM: 40.00, hangerSpacingM: 5.0, standardApp: "Yard Ring Main / Pump Discharge" },

  // --- 2. IS:1239 Part 1 - Medium Class (Class B - Blue Band) ---
  { id: "b_15", category: "is1239_medium", classLabel: "IS:1239 Medium (Class B)", nbMm: 15, nbInches: "1/2\"", odMm: 21.3, thicknessMm: 2.60, idMm: 16.1, emptyKgM: 1.21, waterLitresM: 0.20, filledKgM: 1.41, hangerSpacingM: 2.0, standardApp: "Plumbing Domestic Water Supply" },
  { id: "b_20", category: "is1239_medium", classLabel: "IS:1239 Medium (Class B)", nbMm: 20, nbInches: "3/4\"", odMm: 26.9, thicknessMm: 2.60, idMm: 21.7, emptyKgM: 1.56, waterLitresM: 0.37, filledKgM: 1.93, hangerSpacingM: 2.2, standardApp: "Potable Water Distribution" },
  { id: "b_25", category: "is1239_medium", classLabel: "IS:1239 Medium (Class B)", nbMm: 25, nbInches: "1\"", odMm: 33.7, thicknessMm: 3.25, idMm: 27.2, emptyKgM: 2.41, waterLitresM: 0.58, filledKgM: 2.99, hangerSpacingM: 2.4, standardApp: "HVAC Condenser / Chilled Branch" },
  { id: "b_32", category: "is1239_medium", classLabel: "IS:1239 Medium (Class B)", nbMm: 32, nbInches: "1-1/4\"", odMm: 42.4, thicknessMm: 3.25, idMm: 35.9, emptyKgM: 3.10, waterLitresM: 1.01, filledKgM: 4.11, hangerSpacingM: 2.7, standardApp: "Internal Water Supply Main" },
  { id: "b_40", category: "is1239_medium", classLabel: "IS:1239 Medium (Class B)", nbMm: 40, nbInches: "1-1/2\"", odMm: 48.3, thicknessMm: 3.25, idMm: 41.8, emptyKgM: 3.56, waterLitresM: 1.37, filledKgM: 4.93, hangerSpacingM: 3.0, standardApp: "Cooling Tower Closed Loop" },
  { id: "b_50", category: "is1239_medium", classLabel: "IS:1239 Medium (Class B)", nbMm: 50, nbInches: "2\"", odMm: 60.3, thicknessMm: 3.65, idMm: 53.0, emptyKgM: 5.03, waterLitresM: 2.21, filledKgM: 7.24, hangerSpacingM: 3.5, standardApp: "Chilled Water FCU Header" },
  { id: "b_65", category: "is1239_medium", classLabel: "IS:1239 Medium (Class B)", nbMm: 65, nbInches: "2-1/2\"", odMm: 76.1, thicknessMm: 3.65, idMm: 68.8, emptyKgM: 6.42, waterLitresM: 3.72, filledKgM: 10.14, hangerSpacingM: 3.7, standardApp: "HVAC Floor Sub-Header" },
  { id: "b_80", category: "is1239_medium", classLabel: "IS:1239 Medium (Class B)", nbMm: 80, nbInches: "3\"", odMm: 88.9, thicknessMm: 4.05, idMm: 80.8, emptyKgM: 8.36, waterLitresM: 5.13, filledKgM: 13.49, hangerSpacingM: 4.0, standardApp: "Potable Water Header" },
  { id: "b_100", category: "is1239_medium", classLabel: "IS:1239 Medium (Class B)", nbMm: 100, nbInches: "4\"", odMm: 114.3, thicknessMm: 4.50, idMm: 105.3, emptyKgM: 12.20, waterLitresM: 8.71, filledKgM: 20.91, hangerSpacingM: 4.5, standardApp: "AHU Chilled Water Riser" },
  { id: "b_125", category: "is1239_medium", classLabel: "IS:1239 Medium (Class B)", nbMm: 125, nbInches: "5\"", odMm: 139.7, thicknessMm: 4.85, idMm: 130.0, emptyKgM: 15.90, waterLitresM: 13.27, filledKgM: 29.17, hangerSpacingM: 4.8, standardApp: "HVAC Condenser Header" },
  { id: "b_150", category: "is1239_medium", classLabel: "IS:1239 Medium (Class B)", nbMm: 150, nbInches: "6\"", odMm: 165.1, thicknessMm: 4.85, idMm: 155.4, emptyKgM: 18.90, waterLitresM: 18.96, filledKgM: 37.86, hangerSpacingM: 5.0, standardApp: "Chiller Plant Header" },

  // --- 3. IS:1239 Part 1 - Light Class (Class A - Yellow Band) ---
  { id: "a_15", category: "is1239_light", classLabel: "IS:1239 Light (Class A)", nbMm: 15, nbInches: "1/2\"", odMm: 21.4, thicknessMm: 2.00, idMm: 17.4, emptyKgM: 0.95, waterLitresM: 0.24, filledKgM: 1.19, hangerSpacingM: 2.0, standardApp: "Electrical Conduit / Low Pressure Air" },
  { id: "a_20", category: "is1239_light", classLabel: "IS:1239 Light (Class A)", nbMm: 20, nbInches: "3/4\"", odMm: 26.9, thicknessMm: 2.30, idMm: 22.3, emptyKgM: 1.41, waterLitresM: 0.39, filledKgM: 1.80, hangerSpacingM: 2.2, standardApp: "Compressed Air / Drain Lines" },
  { id: "a_25", category: "is1239_light", classLabel: "IS:1239 Light (Class A)", nbMm: 25, nbInches: "1\"", odMm: 33.7, thicknessMm: 2.60, idMm: 28.5, emptyKgM: 2.00, waterLitresM: 0.64, filledKgM: 2.64, hangerSpacingM: 2.4, standardApp: "Low Pressure Water / Structural" },
  { id: "a_32", category: "is1239_light", classLabel: "IS:1239 Light (Class A)", nbMm: 32, nbInches: "1-1/4\"", odMm: 42.4, thicknessMm: 2.60, idMm: 37.2, emptyKgM: 2.57, waterLitresM: 1.09, filledKgM: 3.66, hangerSpacingM: 2.7, standardApp: "Vent Pipes / Scaffolding Handrail" },
  { id: "a_40", category: "is1239_light", classLabel: "IS:1239 Light (Class A)", nbMm: 40, nbInches: "1-1/2\"", odMm: 48.3, thicknessMm: 2.90, idMm: 42.5, emptyKgM: 3.27, waterLitresM: 1.42, filledKgM: 4.69, hangerSpacingM: 3.0, standardApp: "Gravity Drain / Rainwater Line" },
  { id: "a_50", category: "is1239_light", classLabel: "IS:1239 Light (Class A)", nbMm: 50, nbInches: "2\"", odMm: 60.3, thicknessMm: 2.90, idMm: 54.5, emptyKgM: 4.15, waterLitresM: 2.33, filledKgM: 6.48, hangerSpacingM: 3.5, standardApp: "Secondary Water Distribution" },
  { id: "a_65", category: "is1239_light", classLabel: "IS:1239 Light (Class A)", nbMm: 65, nbInches: "2-1/2\"", odMm: 76.1, thicknessMm: 3.25, idMm: 69.6, emptyKgM: 5.83, waterLitresM: 3.80, filledKgM: 9.63, hangerSpacingM: 3.7, standardApp: "Vent Stacks / Low Head Drain" },
  { id: "a_80", category: "is1239_light", classLabel: "IS:1239 Light (Class A)", nbMm: 80, nbInches: "3\"", odMm: 88.9, thicknessMm: 3.25, idMm: 82.4, emptyKgM: 6.86, waterLitresM: 5.33, filledKgM: 12.19, hangerSpacingM: 4.0, standardApp: "Irrigation Piping / Structural Post" },
  { id: "a_100", category: "is1239_light", classLabel: "IS:1239 Light (Class A)", nbMm: 100, nbInches: "4\"", odMm: 114.3, thicknessMm: 3.65, idMm: 107.0, emptyKgM: 10.00, waterLitresM: 8.99, filledKgM: 18.99, hangerSpacingM: 4.5, standardApp: "Rainwater Downcomers / Exhaust" },
  { id: "a_125", category: "is1239_light", classLabel: "IS:1239 Light (Class A)", nbMm: 125, nbInches: "5\"", odMm: 139.7, thicknessMm: 4.50, idMm: 130.7, emptyKgM: 15.00, waterLitresM: 13.42, filledKgM: 28.42, hangerSpacingM: 4.8, standardApp: "Large Bore Ventilation Trunk" },
  { id: "a_150", category: "is1239_light", classLabel: "IS:1239 Light (Class A)", nbMm: 150, nbInches: "6\"", odMm: 165.1, thicknessMm: 4.50, idMm: 156.1, emptyKgM: 17.80, waterLitresM: 19.14, filledKgM: 36.94, hangerSpacingM: 5.0, standardApp: "Gravity Storm Water Main" },

  // --- 4. IS:3589 Large Diameter Steel Tubes (200mm to 600mm NB) ---
  { id: "l_200", category: "is3589_large", classLabel: "IS:3589 Large Bore", nbMm: 200, nbInches: "8\"", odMm: 219.1, thicknessMm: 6.35, idMm: 206.4, emptyKgM: 33.30, waterLitresM: 33.46, filledKgM: 66.76, hangerSpacingM: 6.0, standardApp: "Fire Pump Suction Header" },
  { id: "l_250", category: "is3589_large", classLabel: "IS:3589 Large Bore", nbMm: 250, nbInches: "10\"", odMm: 273.0, thicknessMm: 6.35, idMm: 260.3, emptyKgM: 41.80, waterLitresM: 53.22, filledKgM: 95.02, hangerSpacingM: 6.5, standardApp: "Raw Water Transmission Main" },
  { id: "l_300", category: "is3589_large", classLabel: "IS:3589 Large Bore", nbMm: 300, nbInches: "12\"", odMm: 323.9, thicknessMm: 7.10, idMm: 309.7, emptyKgM: 55.40, waterLitresM: 75.33, filledKgM: 130.73, hangerSpacingM: 7.0, standardApp: "Reservoir Common Header" },
  { id: "l_350", category: "is3589_large", classLabel: "IS:3589 Large Bore", nbMm: 350, nbInches: "14\"", odMm: 355.6, thicknessMm: 8.00, idMm: 339.6, emptyKgM: 68.60, waterLitresM: 90.58, filledKgM: 159.18, hangerSpacingM: 7.5, standardApp: "City Water Trunk Main" },
  { id: "l_400", category: "is3589_large", classLabel: "IS:3589 Large Bore", nbMm: 400, nbInches: "16\"", odMm: 406.4, thicknessMm: 8.00, idMm: 390.4, emptyKgM: 78.60, waterLitresM: 119.65, filledKgM: 198.25, hangerSpacingM: 8.0, standardApp: "Industrial Effluent Line" },
  { id: "l_450", category: "is3589_large", classLabel: "IS:3589 Large Bore", nbMm: 450, nbInches: "18\"", odMm: 457.0, thicknessMm: 8.00, idMm: 441.0, emptyKgM: 88.60, waterLitresM: 152.75, filledKgM: 241.35, hangerSpacingM: 8.5, standardApp: "Cooling Water Intake" },
  { id: "l_500", category: "is3589_large", classLabel: "IS:3589 Large Bore", nbMm: 500, nbInches: "20\"", odMm: 508.0, thicknessMm: 8.00, idMm: 492.0, emptyKgM: 98.60, waterLitresM: 190.12, filledKgM: 288.72, hangerSpacingM: 9.0, standardApp: "Power Plant Circulation Header" },
  { id: "l_600", category: "is3589_large", classLabel: "IS:3589 Large Bore", nbMm: 600, nbInches: "24\"", odMm: 610.0, thicknessMm: 9.53, idMm: 590.9, emptyKgM: 141.00, waterLitresM: 274.23, filledKgM: 415.23, hangerSpacingM: 10.0, standardApp: "Cross-Country Pipeline" },

  // --- 5. ASME B36.10M Schedule 40 ---
  { id: "sch40_15", category: "asme_sch40", classLabel: "ASME B36.10M Sch 40", nbMm: 15, nbInches: "1/2\"", odMm: 21.3, thicknessMm: 2.77, idMm: 15.8, emptyKgM: 1.27, waterLitresM: 0.20, filledKgM: 1.47, hangerSpacingM: 2.0, standardApp: "ASME Process Piping" },
  { id: "sch40_25", category: "asme_sch40", classLabel: "ASME B36.10M Sch 40", nbMm: 25, nbInches: "1\"", odMm: 33.4, thicknessMm: 3.38, idMm: 26.6, emptyKgM: 2.50, waterLitresM: 0.56, filledKgM: 3.06, hangerSpacingM: 2.4, standardApp: "ASME Process Piping" },
  { id: "sch40_50", category: "asme_sch40", classLabel: "ASME B36.10M Sch 40", nbMm: 50, nbInches: "2\"", odMm: 60.3, thicknessMm: 3.91, idMm: 52.5, emptyKgM: 5.44, waterLitresM: 2.16, filledKgM: 7.60, hangerSpacingM: 3.5, standardApp: "ASME Process Piping" },
  { id: "sch40_80", category: "asme_sch40", classLabel: "ASME B36.10M Sch 40", nbMm: 80, nbInches: "3\"", odMm: 88.9, thicknessMm: 5.49, idMm: 77.9, emptyKgM: 11.29, waterLitresM: 4.77, filledKgM: 16.06, hangerSpacingM: 4.0, standardApp: "ASME Process Piping" },
  { id: "sch40_100", category: "asme_sch40", classLabel: "ASME B36.10M Sch 40", nbMm: 100, nbInches: "4\"", odMm: 114.3, thicknessMm: 6.02, idMm: 102.3, emptyKgM: 16.07, waterLitresM: 8.22, filledKgM: 24.29, hangerSpacingM: 4.5, standardApp: "ASME Process Piping" },
  { id: "sch40_150", category: "asme_sch40", classLabel: "ASME B36.10M Sch 40", nbMm: 150, nbInches: "6\"", odMm: 168.3, thicknessMm: 7.11, idMm: 154.1, emptyKgM: 28.26, waterLitresM: 18.65, filledKgM: 46.91, hangerSpacingM: 5.0, standardApp: "ASME Process Piping" },
  { id: "sch40_200", category: "asme_sch40", classLabel: "ASME B36.10M Sch 40", nbMm: 200, nbInches: "8\"", odMm: 219.1, thicknessMm: 8.18, idMm: 202.7, emptyKgM: 42.55, waterLitresM: 32.27, filledKgM: 74.82, hangerSpacingM: 6.0, standardApp: "ASME Process Piping" },

  // --- 6. ASME B36.10M Schedule 80 ---
  { id: "sch80_15", category: "asme_sch80", classLabel: "ASME B36.10M Sch 80", nbMm: 15, nbInches: "1/2\"", odMm: 21.3, thicknessMm: 3.73, idMm: 13.8, emptyKgM: 1.62, waterLitresM: 0.15, filledKgM: 1.77, hangerSpacingM: 2.0, standardApp: "High Pressure Process" },
  { id: "sch80_25", category: "asme_sch80", classLabel: "ASME B36.10M Sch 80", nbMm: 25, nbInches: "1\"", odMm: 33.4, thicknessMm: 4.55, idMm: 24.3, emptyKgM: 3.24, waterLitresM: 0.46, filledKgM: 3.70, hangerSpacingM: 2.4, standardApp: "High Pressure Process" },
  { id: "sch80_50", category: "asme_sch80", classLabel: "ASME B36.10M Sch 80", nbMm: 50, nbInches: "2\"", odMm: 60.3, thicknessMm: 5.54, idMm: 49.2, emptyKgM: 7.48, waterLitresM: 1.90, filledKgM: 9.38, hangerSpacingM: 3.5, standardApp: "High Pressure Process" },
  { id: "sch80_80", category: "asme_sch80", classLabel: "ASME B36.10M Sch 80", nbMm: 80, nbInches: "3\"", odMm: 88.9, thicknessMm: 7.62, idMm: 73.7, emptyKgM: 15.27, waterLitresM: 4.27, filledKgM: 19.54, hangerSpacingM: 4.0, standardApp: "High Pressure Process" },
  { id: "sch80_100", category: "asme_sch80", classLabel: "ASME B36.10M Sch 80", nbMm: 100, nbInches: "4\"", odMm: 114.3, thicknessMm: 8.56, idMm: 97.2, emptyKgM: 22.32, waterLitresM: 7.42, filledKgM: 29.74, hangerSpacingM: 4.5, standardApp: "High Pressure Process" },
  { id: "sch80_150", category: "asme_sch80", classLabel: "ASME B36.10M Sch 80", nbMm: 150, nbInches: "6\"", odMm: 168.3, thicknessMm: 10.97, idMm: 146.4, emptyKgM: 42.56, waterLitresM: 16.83, filledKgM: 59.39, hangerSpacingM: 5.0, standardApp: "High Pressure Process" },
  { id: "sch80_200", category: "asme_sch80", classLabel: "ASME B36.10M Sch 80", nbMm: 200, nbInches: "8\"", odMm: 219.1, thicknessMm: 12.70, idMm: 193.7, emptyKgM: 64.64, waterLitresM: 29.47, filledKgM: 94.11, hangerSpacingM: 6.0, standardApp: "High Pressure Process" },
];

// Backwards compatibility alias for companion calculations (Wrapping & Pumps)
const pipeScheduleData = allPipeStandardData.filter(
  (p) => p.category === "is1239_heavy" || p.category === "is3589_large"
);

// --- STANDARD IS:4923 HOLLOW SECTIONS (SHS & RHS) ---
export interface HollowSectionEntry {
  designation: string;
  type: "SHS" | "RHS";
  widthMm: number;
  heightMm: number;
  thicknessMm: number;
  weightKgM: number;
  areaCm2: number;
}

export const standardIS4923HollowSections: HollowSectionEntry[] = [
  // Square Hollow Sections (SHS)
  { designation: "SHS 25×25×2.0", type: "SHS", widthMm: 25, heightMm: 25, thicknessMm: 2.0, weightKgM: 1.36, areaCm2: 1.74 },
  { designation: "SHS 25×25×2.6", type: "SHS", widthMm: 25, heightMm: 25, thicknessMm: 2.6, weightKgM: 1.69, areaCm2: 2.15 },
  { designation: "SHS 32×32×2.0", type: "SHS", widthMm: 32, heightMm: 32, thicknessMm: 2.0, weightKgM: 1.80, areaCm2: 2.30 },
  { designation: "SHS 32×32×2.6", type: "SHS", widthMm: 32, heightMm: 32, thicknessMm: 2.6, weightKgM: 2.26, areaCm2: 2.88 },
  { designation: "SHS 40×40×2.6", type: "SHS", widthMm: 40, heightMm: 40, thicknessMm: 2.6, weightKgM: 2.91, areaCm2: 3.71 },
  { designation: "SHS 40×40×3.2", type: "SHS", widthMm: 40, heightMm: 40, thicknessMm: 3.2, weightKgM: 3.49, areaCm2: 4.45 },
  { designation: "SHS 50×50×2.6", type: "SHS", widthMm: 50, heightMm: 50, thicknessMm: 2.6, weightKgM: 3.73, areaCm2: 4.75 },
  { designation: "SHS 50×50×3.2", type: "SHS", widthMm: 50, heightMm: 50, thicknessMm: 3.2, weightKgM: 4.50, areaCm2: 5.73 },
  { designation: "SHS 50×50×4.0", type: "SHS", widthMm: 50, heightMm: 50, thicknessMm: 4.0, weightKgM: 5.46, areaCm2: 6.96 },
  { designation: "SHS 60×60×3.2", type: "SHS", widthMm: 60, heightMm: 60, thicknessMm: 3.2, weightKgM: 5.50, areaCm2: 7.01 },
  { designation: "SHS 60×60×4.0", type: "SHS", widthMm: 60, heightMm: 60, thicknessMm: 4.0, weightKgM: 6.72, areaCm2: 8.56 },
  { designation: "SHS 75×75×3.2", type: "SHS", widthMm: 75, heightMm: 75, thicknessMm: 3.2, weightKgM: 7.01, areaCm2: 8.93 },
  { designation: "SHS 75×75×4.0", type: "SHS", widthMm: 75, heightMm: 75, thicknessMm: 4.0, weightKgM: 8.60, areaCm2: 10.96 },
  { designation: "SHS 80×80×4.0", type: "SHS", widthMm: 80, heightMm: 80, thicknessMm: 4.0, weightKgM: 9.22, areaCm2: 11.76 },
  { designation: "SHS 80×80×5.0", type: "SHS", widthMm: 80, heightMm: 80, thicknessMm: 5.0, weightKgM: 11.26, areaCm2: 14.36 },
  { designation: "SHS 100×100×4.0", type: "SHS", widthMm: 100, heightMm: 100, thicknessMm: 4.0, weightKgM: 11.74, areaCm2: 14.96 },
  { designation: "SHS 100×100×5.0", type: "SHS", widthMm: 100, heightMm: 100, thicknessMm: 5.0, weightKgM: 14.40, areaCm2: 18.36 },
  { designation: "SHS 100×100×6.0", type: "SHS", widthMm: 100, heightMm: 100, thicknessMm: 6.0, weightKgM: 16.94, areaCm2: 21.60 },
  { designation: "SHS 120×120×5.0", type: "SHS", widthMm: 120, heightMm: 120, thicknessMm: 5.0, weightKgM: 17.50, areaCm2: 22.36 },
  { designation: "SHS 120×120×6.0", type: "SHS", widthMm: 120, heightMm: 120, thicknessMm: 6.0, weightKgM: 20.70, areaCm2: 26.40 },
  { designation: "SHS 150×150×5.0", type: "SHS", widthMm: 150, heightMm: 150, thicknessMm: 5.0, weightKgM: 22.30, areaCm2: 28.36 },
  { designation: "SHS 150×150×6.0", type: "SHS", widthMm: 150, heightMm: 150, thicknessMm: 6.0, weightKgM: 26.40, areaCm2: 33.60 },
  { designation: "SHS 150×150×8.0", type: "SHS", widthMm: 150, heightMm: 150, thicknessMm: 8.0, weightKgM: 34.20, areaCm2: 43.60 },
  { designation: "SHS 200×200×6.0", type: "SHS", widthMm: 200, heightMm: 200, thicknessMm: 6.0, weightKgM: 35.80, areaCm2: 45.60 },
  { designation: "SHS 200×200×8.0", type: "SHS", widthMm: 200, heightMm: 200, thicknessMm: 8.0, weightKgM: 46.80, areaCm2: 59.60 },

  // Rectangular Hollow Sections (RHS)
  { designation: "RHS 40×20×2.0", type: "RHS", widthMm: 40, heightMm: 20, thicknessMm: 2.0, weightKgM: 1.68, areaCm2: 2.14 },
  { designation: "RHS 50×25×2.0", type: "RHS", widthMm: 50, heightMm: 25, thicknessMm: 2.0, weightKgM: 2.15, areaCm2: 2.74 },
  { designation: "RHS 50×25×2.6", type: "RHS", widthMm: 50, heightMm: 25, thicknessMm: 2.6, weightKgM: 2.71, areaCm2: 3.45 },
  { designation: "RHS 60×40×2.6", type: "RHS", widthMm: 60, heightMm: 40, thicknessMm: 2.6, weightKgM: 3.73, areaCm2: 4.75 },
  { designation: "RHS 60×40×3.2", type: "RHS", widthMm: 60, heightMm: 40, thicknessMm: 3.2, weightKgM: 4.50, areaCm2: 5.73 },
  { designation: "RHS 80×40×2.6", type: "RHS", widthMm: 80, heightMm: 40, thicknessMm: 2.6, weightKgM: 4.55, areaCm2: 5.79 },
  { designation: "RHS 80×40×3.2", type: "RHS", widthMm: 80, heightMm: 40, thicknessMm: 3.2, weightKgM: 5.50, areaCm2: 7.01 },
  { designation: "RHS 80×40×4.0", type: "RHS", widthMm: 80, heightMm: 40, thicknessMm: 4.0, weightKgM: 6.72, areaCm2: 8.56 },
  { designation: "RHS 96×48×3.2", type: "RHS", widthMm: 96, heightMm: 48, thicknessMm: 3.2, weightKgM: 6.66, areaCm2: 8.48 },
  { designation: "RHS 96×48×4.0", type: "RHS", widthMm: 96, heightMm: 48, thicknessMm: 4.0, weightKgM: 8.16, areaCm2: 10.40 },
  { designation: "RHS 100×50×3.2", type: "RHS", widthMm: 100, heightMm: 50, thicknessMm: 3.2, weightKgM: 7.01, areaCm2: 8.93 },
  { designation: "RHS 100×50×4.0", type: "RHS", widthMm: 100, heightMm: 50, thicknessMm: 4.0, weightKgM: 8.60, areaCm2: 10.96 },
  { designation: "RHS 100×50×5.0", type: "RHS", widthMm: 100, heightMm: 50, thicknessMm: 5.0, weightKgM: 10.50, areaCm2: 13.36 },
  { designation: "RHS 120×80×4.0", type: "RHS", widthMm: 120, heightMm: 80, thicknessMm: 4.0, weightKgM: 11.74, areaCm2: 14.96 },
  { designation: "RHS 120×80×5.0", type: "RHS", widthMm: 120, heightMm: 80, thicknessMm: 5.0, weightKgM: 14.40, areaCm2: 18.36 },
  { designation: "RHS 150×100×4.0", type: "RHS", widthMm: 150, heightMm: 100, thicknessMm: 4.0, weightKgM: 14.90, areaCm2: 18.96 },
  { designation: "RHS 150×100×5.0", type: "RHS", widthMm: 150, heightMm: 100, thicknessMm: 5.0, weightKgM: 18.30, areaCm2: 23.36 },
  { designation: "RHS 150×100×6.0", type: "RHS", widthMm: 150, heightMm: 100, thicknessMm: 6.0, weightKgM: 21.70, areaCm2: 27.60 },
  { designation: "RHS 200×100×5.0", type: "RHS", widthMm: 200, heightMm: 100, thicknessMm: 5.0, weightKgM: 22.30, areaCm2: 28.36 },
  { designation: "RHS 200×100×6.0", type: "RHS", widthMm: 200, heightMm: 100, thicknessMm: 6.0, weightKgM: 26.40, areaCm2: 33.60 },
  { designation: "RHS 250×150×6.0", type: "RHS", widthMm: 250, heightMm: 150, thicknessMm: 6.0, weightKgM: 35.80, areaCm2: 45.60 },
  { designation: "RHS 250×150×8.0", type: "RHS", widthMm: 250, heightMm: 150, thicknessMm: 8.0, weightKgM: 46.80, areaCm2: 59.60 },
];

// --- STANDARD ISMB BEAMS (IS:808) ---
const standardIBeams = [
  { designation: "ISMB 100", hMm: 100, bMm: 75, twMm: 4.0, tfMm: 7.0, weightKgM: 11.5 },
  { designation: "ISMB 125", hMm: 125, bMm: 75, twMm: 4.4, tfMm: 7.6, weightKgM: 13.3 },
  { designation: "ISMB 150", hMm: 150, bMm: 80, twMm: 4.8, tfMm: 7.6, weightKgM: 15.0 },
  { designation: "ISMB 200", hMm: 200, bMm: 100, twMm: 5.7, tfMm: 10.0, weightKgM: 25.4 },
  { designation: "ISMB 250", hMm: 250, bMm: 125, twMm: 6.9, tfMm: 12.5, weightKgM: 37.3 },
  { designation: "ISMB 300", hMm: 300, bMm: 140, twMm: 7.5, tfMm: 12.4, weightKgM: 44.2 },
  { designation: "ISMB 350", hMm: 350, bMm: 140, twMm: 8.1, tfMm: 14.2, weightKgM: 52.4 },
  { designation: "ISMB 400", hMm: 400, bMm: 140, twMm: 8.9, tfMm: 16.0, weightKgM: 61.6 },
  { designation: "ISMB 500", hMm: 500, bMm: 180, twMm: 10.2, tfMm: 17.2, weightKgM: 86.9 },
  { designation: "ISMB 600", hMm: 600, bMm: 210, twMm: 12.0, tfMm: 20.8, weightKgM: 122.6 },
];

// --- STANDARD Z-PURLIN SECTIONS ---
const standardZPurlins = [
  { designation: "Z 150x50x50x15 (1.5mm)", hMm: 150, topFlangeMm: 50, botFlangeMm: 50, lipMm: 15, thicknessMm: 1.5, weightKgM: 3.30 },
  { designation: "Z 150x50x50x15 (2.0mm)", hMm: 150, topFlangeMm: 50, botFlangeMm: 50, lipMm: 15, thicknessMm: 2.0, weightKgM: 4.40 },
  { designation: "Z 175x60x50x18 (2.0mm)", hMm: 175, topFlangeMm: 60, botFlangeMm: 50, lipMm: 18, thicknessMm: 2.0, weightKgM: 4.75 },
  { designation: "Z 200x60x50x20 (2.0mm)", hMm: 200, topFlangeMm: 60, botFlangeMm: 50, lipMm: 20, thicknessMm: 2.0, weightKgM: 5.50 },
  { designation: "Z 200x60x50x20 (2.5mm)", hMm: 200, topFlangeMm: 60, botFlangeMm: 50, lipMm: 20, thicknessMm: 2.5, weightKgM: 6.85 },
  { designation: "Z 250x75x65x20 (2.5mm)", hMm: 250, topFlangeMm: 75, botFlangeMm: 65, lipMm: 20, thicknessMm: 2.5, weightKgM: 8.45 },
  { designation: "Z 300x85x75x25 (3.0mm)", hMm: 300, topFlangeMm: 85, botFlangeMm: 75, lipMm: 25, thicknessMm: 3.0, weightKgM: 11.90 },
];

// --- STANDARD ISMC CHANNELS ---
const standardISMCList = [
  { designation: "ISMC 75", webMm: 75, flangeMm: 40, twMm: 4.4, tfMm: 7.3, weightKgM: 7.14 },
  { designation: "ISMC 100", webMm: 100, flangeMm: 50, twMm: 4.7, tfMm: 7.5, weightKgM: 9.56 },
  { designation: "ISMC 125", webMm: 125, flangeMm: 65, twMm: 5.0, tfMm: 8.1, weightKgM: 13.1 },
  { designation: "ISMC 150", webMm: 150, flangeMm: 75, twMm: 5.4, tfMm: 9.0, weightKgM: 16.8 },
  { designation: "ISMC 200", webMm: 200, flangeMm: 75, twMm: 6.1, tfMm: 11.4, weightKgM: 22.3 },
  { designation: "ISMC 250", webMm: 250, flangeMm: 80, twMm: 7.1, tfMm: 14.1, weightKgM: 30.4 },
  { designation: "ISMC 300", webMm: 300, flangeMm: 90, twMm: 7.6, tfMm: 13.6, weightKgM: 35.8 },
];

// --- BOM Item Interface ---
interface BomItem {
  id: string;
  category: string;
  description: string;
  quantity: number;
  unitWeightKg: number;
  totalWeightKg: number;
}

export default function PipeSchedulesMatrix() {
  // Current Profile Selection & Category Filter
  const [selectedProfile, setSelectedProfile] = useState<ProfileShapeType>("profile");
  const [profileCategoryFilter, setProfileCategoryFilter] = useState<"all" | "tubes" | "solids" | "structural" | "plates">("all");

  // Material selection & Modal state (40+ Materials Library)
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>("ms");
  const [isCustomDensity, setIsCustomDensity] = useState<boolean>(false);
  const [customDensityValue, setCustomDensityValue] = useState<number>(7.85);
  const [showMaterialModal, setShowMaterialModal] = useState<boolean>(false);
  const [materialSearchQuery, setMaterialSearchQuery] = useState<string>("");
  const [selectedMaterialCategory, setSelectedMaterialCategory] = useState<MaterialCategory>("All");

  const activeMaterial = materialList.find((m) => m.id === selectedMaterialId) || materialList[1];
  const rho = isCustomDensity ? customDensityValue : activeMaterial.density;
  const currentMaterialLabel = isCustomDensity
    ? `Custom Density (${customDensityValue} g/cm³)`
    : `${activeMaterial.name} (${activeMaterial.density} g/cm³)`;

  // 1. PROFILE (RECTANGULAR & SQUARE HOLLOW TUBE - IS:4923)
  const [tubeMode, setTubeMode] = useState<"preset" | "custom">("preset");
  const [selectedTubeIdx, setSelectedTubeIdx] = useState<number>(36); // RHS 100x50x4.0
  const [tubeWidth, setTubeWidth] = useState<number>(100);
  const [tubeHeight, setTubeHeight] = useState<number>(50);
  const [tubeThickness, setTubeThickness] = useState<number>(4.0);
  const [tubeLengthM, setTubeLengthM] = useState<number>(6);
  const [tubeQty, setTubeQty] = useState<number>(10);

  // 2. PIPE (CIRCULAR HOLLOW TUBE - IS:1239 / IS:3589 / ASME B36.10)
  const [pipeStandardGroup, setPipeStandardGroup] = useState<PipeClass>("is1239_heavy");
  const [pipeMode, setPipeMode] = useState<"preset" | "custom_od_wt" | "custom_od_id" | "custom_id_wt">("preset");
  const [pipePresetId, setPipePresetId] = useState<string>("c_100");
  const [customPipeOd, setCustomPipeOd] = useState<number>(114.3);
  const [customPipeThick, setCustomPipeThick] = useState<number>(5.4);
  const [customPipeId, setCustomPipeId] = useState<number>(103.5);
  const [pipeLengthM, setPipeLengthM] = useState<number>(100);
  const [pipeQty, setPipeQty] = useState<number>(1);
  const [pipeSearchQuery, setPipeSearchQuery] = useState("");
  const [tableStandardFilter, setTableStandardFilter] = useState<"all" | PipeClass | "hollow">("all");

  // 3. ROUND (SOLID ROUND BAR / ROD)
  const [roundDiaMm, setRoundDiaMm] = useState<number>(25);
  const [roundLengthM, setRoundLengthM] = useState<number>(6);
  const [roundQty, setRoundQty] = useState<number>(20);

  // 4. HEXAGONAL (SOLID HEX BAR)
  const [hexAfMm, setHexAfMm] = useState<number>(32);
  const [hexLengthM, setHexLengthM] = useState<number>(6);
  const [hexQty, setHexQty] = useState<number>(15);

  // 5. SQUARE (SOLID SQUARE BAR)
  const [squareSideMm, setSquareSideMm] = useState<number>(25);
  const [squareLengthM, setSquareLengthM] = useState<number>(6);
  const [squareQty, setSquareQty] = useState<number>(20);

  // 6. MS ANGLE (L-PROFILE)
  const [angleType, setAngleType] = useState<"equal" | "unequal">("equal");
  const [angleLegA, setAngleLegA] = useState<number>(50);
  const [angleLegB, setAngleLegB] = useState<number>(50);
  const [angleThick, setAngleThick] = useState<number>(6);
  const [angleLengthM, setAngleLengthM] = useState<number>(6);
  const [angleQty, setAngleQty] = useState<number>(20);

  // 7. U PROFILE (CHANNEL / ISMC)
  const [channelMode, setChannelMode] = useState<"preset" | "custom">("preset");
  const [selectedChannelIdx, setSelectedChannelIdx] = useState<number>(1);
  const [customChanWeb, setCustomChanWeb] = useState<number>(100);
  const [customChanFlange, setCustomChanFlange] = useState<number>(50);
  const [customChanTw, setCustomChanTw] = useState<number>(4.7);
  const [customChanTf, setCustomChanTf] = useState<number>(7.5);
  const [channelLengthM, setChannelLengthM] = useState<number>(6);
  const [channelQty, setChannelQty] = useState<number>(10);

  // 8. I/H PROFILE (I-BEAM / ISMB)
  const [ibeamMode, setIbeamMode] = useState<"preset" | "custom">("preset");
  const [selectedIbeamIdx, setSelectedIbeamIdx] = useState<number>(3);
  const [customIbeamH, setCustomIbeamH] = useState<number>(200);
  const [customIbeamB, setCustomIbeamB] = useState<number>(100);
  const [customIbeamTw, setCustomIbeamTw] = useState<number>(5.7);
  const [customIbeamTf, setCustomIbeamTf] = useState<number>(10.0);
  const [ibeamLengthM, setIbeamLengthM] = useState<number>(12);
  const [ibeamQty, setIbeamQty] = useState<number>(10);

  // 9. T PROFILE (T-BEAM)
  const [tFlangeB, setTFlangeB] = useState<number>(100);
  const [tTotalH, setTTotalH] = useState<number>(100);
  const [tFlangeTf, setTFlangeTf] = useState<number>(8.0);
  const [tStemTw, setTStemTw] = useState<number>(6.0);
  const [tLengthM, setTLengthM] = useState<number>(6);
  const [tQty, setTQty] = useState<number>(10);

  // 10. Z PROFILE (Z-PURLIN)
  const [zMode, setZMode] = useState<"preset" | "custom">("preset");
  const [selectedZIdx, setSelectedZIdx] = useState<number>(3);
  const [customZH, setCustomZH] = useState<number>(200);
  const [customZTop, setCustomZTop] = useState<number>(60);
  const [customZBot, setCustomZBot] = useState<number>(50);
  const [customZLip, setCustomZLip] = useState<number>(20);
  const [customZT, setCustomZT] = useState<number>(2.0);
  const [zLengthM, setZLengthM] = useState<number>(6);
  const [zQty, setZQty] = useState<number>(30);

  // 11. SHEET METAL (PLATE & CHECKERED)
  const [sheetLengthMm, setSheetLengthMm] = useState<number>(2500);
  const [sheetWidthMm, setSheetWidthMm] = useState<number>(1250);
  const [sheetThickMm, setSheetThickMm] = useState<number>(4.0);
  const [isCheckered, setIsCheckered] = useState<boolean>(false);
  const [sheetQty, setSheetQty] = useState<number>(15);

  // --- COMPANION SUITE: 1. WRAPPING & COATING (IS:10221 / AWWA C209) ---
  const [wrapPipeNb, setWrapPipeNb] = useState<number>(150);
  const [wrapLengthM, setWrapLengthM] = useState<number>(50);
  const [wrapTapeOverlap, setWrapTapeOverlap] = useState<number>(55);
  const [wrapTapeWidthMm, setWrapTapeWidthMm] = useState<number>(150);

  // --- COMPANION SUITE: 2. PUMP HYDRAULICS (NBC 2016 / NFPA 20) ---
  const [pumpFlowLpm, setPumpFlowLpm] = useState<number>(2280);
  const [pumpHeadM, setPumpHeadM] = useState<number>(70);
  const [pumpSuctionNb, setPumpSuctionNb] = useState<number>(200);
  const [pumpDeliveryNb, setPumpDeliveryNb] = useState<number>(150);

  // --- COMPANION SUITE: 3. CONTROL PANEL SWITCHGEAR (IS:13947 / IEC 60947) ---
  const [panelMotorKw, setPanelMotorKw] = useState<number>(55);
  const [starterType, setStarterType] = useState<"stardelta" | "dol" | "softstarter">("stardelta");

  // --- BILL OF MATERIALS (BOM) ---
  const [bomList, setBomList] = useState<BomItem[]>([]);

  const addItemToBom = (category: string, description: string, quantity: number, unitWeight: number) => {
    const newItem: BomItem = {
      id: Date.now().toString(),
      category,
      description,
      quantity,
      unitWeightKg: unitWeight,
      totalWeightKg: unitWeight * quantity,
    };
    setBomList((prev) => [...prev, newItem]);
  };

  const removeBomItem = (id: string) => {
    setBomList((prev) => prev.filter((item) => item.id !== id));
  };

  const clearBom = () => {
    setBomList([]);
  };

  const exportBomToCsv = () => {
    if (bomList.length === 0) return;
    const headers = ["Item No", "Category", "Description", "Quantity", "Unit Weight (kg)", "Total Weight (kg)"];
    const rows = bomList.map((item, idx) => [
      idx + 1,
      `"${item.category}"`,
      `"${item.description.replace(/"/g, '""')}"`,
      item.quantity,
      item.unitWeightKg.toFixed(2),
      item.totalWeightKg.toFixed(2),
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SGE_Steel_BOM_Schedule_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const bomTotalTonnage = bomList.reduce((acc, cur) => acc + cur.totalWeightKg, 0) / 1000;

  // --- CURRENT CALCULATION VALUES BASED ON ACTIVE PROFILE ---
  let currentKgM = 0;
  let currentTotalKg = 0;
  let current3dDim1 = 100;
  let current3dDim2 = 50;
  let current3dDim3 = 5;
  let current3dDim4 = 7;
  let current3dDim5 = 20;

  // 1. Profile (RHS / SHS - IS:4923)
  const presetTube = standardIS4923HollowSections[selectedTubeIdx] || standardIS4923HollowSections[36];
  const activeTubeW = tubeMode === "preset" ? presetTube.widthMm : tubeWidth;
  const activeTubeH = tubeMode === "preset" ? presetTube.heightMm : tubeHeight;
  const activeTubeT = tubeMode === "preset" ? presetTube.thicknessMm : tubeThickness;
  const tubeAreaMm2 = Math.max(1, 2 * activeTubeT * (activeTubeW + activeTubeH - 2 * activeTubeT) - 0.8584 * Math.pow(activeTubeT, 2));
  const tubeKgM = (tubeAreaMm2 * rho) / 1000;
  const tubePieceKg = tubeKgM * tubeLengthM;
  const tubeTotalKg = tubePieceKg * tubeQty;
  const tubeExtPerimeterM = (2 * (activeTubeW + activeTubeH)) / 1000;
  const tubeTotalExtAreaM2 = tubeExtPerimeterM * tubeLengthM * tubeQty;
  const tubeInnerW = Math.max(0, activeTubeW - 2 * activeTubeT);
  const tubeInnerH = Math.max(0, activeTubeH - 2 * activeTubeT);
  const tubeZxxCm3 = (Math.pow(activeTubeH, 3) * activeTubeW - Math.pow(tubeInnerH, 3) * tubeInnerW) / (6 * Math.max(1, activeTubeH) * 1000);
  const tubeZyyCm3 = (Math.pow(activeTubeW, 3) * activeTubeH - Math.pow(tubeInnerW, 3) * tubeInnerH) / (6 * Math.max(1, activeTubeW) * 1000);

  // 2. Pipe (Round - IS:1239 / IS:3589 / ASME B36.10)
  const selectedPresetPipe = allPipeStandardData.find((p) => p.id === pipePresetId) || allPipeStandardData[8];
  let activePipeOd = 114.3;
  let activePipeThick = 5.4;
  let activePipeId = 103.5;

  if (pipeMode === "preset") {
    activePipeOd = selectedPresetPipe.odMm;
    activePipeThick = selectedPresetPipe.thicknessMm;
    activePipeId = selectedPresetPipe.idMm;
  } else if (pipeMode === "custom_od_wt") {
    activePipeOd = Math.max(1, customPipeOd);
    activePipeThick = Math.min(customPipeThick, activePipeOd / 2 - 0.1);
    activePipeId = Math.max(0.1, activePipeOd - 2 * activePipeThick);
  } else if (pipeMode === "custom_od_id") {
    activePipeOd = Math.max(1, customPipeOd);
    activePipeId = Math.min(Math.max(0.1, customPipeId), activePipeOd - 0.2);
    activePipeThick = (activePipeOd - activePipeId) / 2;
  } else if (pipeMode === "custom_id_wt") {
    activePipeId = Math.max(1, customPipeId);
    activePipeThick = Math.max(0.1, customPipeThick);
    activePipeOd = activePipeId + 2 * activePipeThick;
  }

  const pipeMetalAreaMm2 = Math.PI * activePipeThick * (activePipeOd - activePipeThick);
  const pipeKgM = (pipeMetalAreaMm2 * rho) / 1000;
  const pipePieceKg = pipeKgM * pipeLengthM;
  const pipeTotalKg = pipePieceKg * pipeQty;
  const pipeExtSurfAreaM2M = (Math.PI * activePipeOd) / 1000;
  const pipeIntSurfAreaM2M = (Math.PI * activePipeId) / 1000;
  const pipeWaterLitresM = Math.PI * Math.pow(activePipeId / 2000, 2) * 1000;
  const pipeFilledKgM = pipeKgM + pipeWaterLitresM * 1.0;
  const pipeTotalExtAreaM2 = pipeExtSurfAreaM2M * pipeLengthM * pipeQty;
  const pipeTotalWaterLitres = pipeWaterLitresM * pipeLengthM * pipeQty;
  const pipeTotalFilledKg = pipeFilledKgM * pipeLengthM * pipeQty;
  const recommendedPipeHangerSpacing =
    activePipeOd <= 25 ? 2.0 : activePipeOd <= 50 ? 3.0 : activePipeOd <= 100 ? 4.5 : activePipeOd <= 200 ? 6.0 : 7.5;

  // 3. Round (Solid)
  const roundArea = (Math.PI * Math.pow(roundDiaMm, 2)) / 4;
  const roundKgM = (roundArea * rho) / 1000;
  const roundTotalKg = roundKgM * roundLengthM * roundQty;

  // 4. Hexagonal (Solid)
  const hexArea = (Math.sqrt(3) / 2) * Math.pow(hexAfMm, 2);
  const hexKgM = (hexArea * rho) / 1000;
  const hexTotalKg = hexKgM * hexLengthM * hexQty;

  // 5. Square (Solid)
  const squareArea = Math.pow(squareSideMm, 2);
  const squareKgM = (squareArea * rho) / 1000;
  const squareTotalKg = squareKgM * squareLengthM * squareQty;

  // 6. MS Angle
  const angleArea = angleThick * (angleLegA + angleLegB - angleThick);
  const angleKgM = (angleArea * rho) / 1000;
  const angleTotalKg = angleKgM * angleLengthM * angleQty;

  // 7. U Profile (Channel)
  const presetChan = standardISMCList[selectedChannelIdx];
  const chanW = channelMode === "preset" ? presetChan.webMm : customChanWeb;
  const chanF = channelMode === "preset" ? presetChan.flangeMm : customChanFlange;
  const chanTw = channelMode === "preset" ? presetChan.twMm : customChanTw;
  const chanTf = channelMode === "preset" ? presetChan.tfMm : customChanTf;
  const chanArea = 2 * (chanF * chanTf) + (chanW - 2 * chanTf) * chanTw;
  const chanKgM = (chanArea * rho) / 1000;
  const chanTotalKg = chanKgM * channelLengthM * channelQty;

  // 8. I/H Profile (I-Beam)
  const presetIbeam = standardIBeams[selectedIbeamIdx];
  const ibH = ibeamMode === "preset" ? presetIbeam.hMm : customIbeamH;
  const ibB = ibeamMode === "preset" ? presetIbeam.bMm : customIbeamB;
  const ibTw = ibeamMode === "preset" ? presetIbeam.twMm : customIbeamTw;
  const ibTf = ibeamMode === "preset" ? presetIbeam.tfMm : customIbeamTf;
  const ibArea = 2 * (ibB * ibTf) + (ibH - 2 * ibTf) * ibTw;
  const ibKgM = (ibArea * rho) / 1000;
  const ibTotalKg = ibKgM * ibeamLengthM * ibeamQty;

  // 9. T Profile
  const tArea = tFlangeB * tFlangeTf + (tTotalH - tFlangeTf) * tStemTw;
  const tKgM = (tArea * rho) / 1000;
  const tTotalKg = tKgM * tLengthM * tQty;

  // 10. Z Profile (Z-Purlin)
  const presetZ = standardZPurlins[selectedZIdx];
  const zH = zMode === "preset" ? presetZ.hMm : customZH;
  const zTop = zMode === "preset" ? presetZ.topFlangeMm : customZTop;
  const zBot = zMode === "preset" ? presetZ.botFlangeMm : customZBot;
  const zLip = zMode === "preset" ? presetZ.lipMm : customZLip;
  const zT = zMode === "preset" ? presetZ.thicknessMm : customZT;
  const zGirth = zH + zTop + zBot + 2 * zLip;
  const zKgM = (zGirth * zT * rho) / 1000;
  const zTotalKg = zKgM * zLengthM * zQty;

  // 11. Sheet Metal
  const sheetAreaM2 = (sheetLengthMm * sheetWidthMm) / 1000000;
  const sheetUnitKg = sheetAreaM2 * sheetThickMm * rho + (isCheckered ? sheetAreaM2 * 2.1 : 0);
  const sheetTotalKg = sheetUnitKg * sheetQty;

  // --- COMPANION CALCULATIONS ---
  // Wrapping & Coating
  const wrapPipe = pipeScheduleData.find((p) => p.nbMm === wrapPipeNb) || pipeScheduleData[9];
  const wrapBareAreaM2 = Math.PI * (wrapPipe.odMm / 1000) * wrapLengthM;
  const wrapEffectiveOverlapFactor = 1 / (1 - Math.min(wrapTapeOverlap, 80) / 100);
  const wrapTotalTapeAreaM2 = wrapBareAreaM2 * wrapEffectiveOverlapFactor;
  const wrapRollCoverageM2 = 10 * (wrapTapeWidthMm / 1000); // 10m standard roll length
  const wrapRollsRequired = Math.ceil(wrapTotalTapeAreaM2 / (wrapRollCoverageM2 || 1.5));
  const primerLiters = wrapBareAreaM2 / 7; // ~7 m²/liter

  // Pump Hydraulics
  const pumpSuctionPipe = pipeScheduleData.find((p) => p.nbMm === pumpSuctionNb) || pipeScheduleData[10];
  const pumpDeliveryPipe = pipeScheduleData.find((p) => p.nbMm === pumpDeliveryNb) || pipeScheduleData[9];
  const qM3s = pumpFlowLpm / 60000;
  const suctionVelMs = qM3s / (Math.PI * Math.pow(pumpSuctionPipe.idMm / 2000, 2));
  const deliveryVelMs = qM3s / (Math.PI * Math.pow(pumpDeliveryPipe.idMm / 2000, 2));
  const hydraulicPowerKw = (qM3s * 1000 * 9.81 * pumpHeadM) / 1000;
  const recommendedMotorKw = Math.ceil(((hydraulicPowerKw / 0.72) * 1.15) / 5) * 5; // rounded to 5 kW steps
  const recommendedMotorHp = Math.round(recommendedMotorKw * 1.34102);

  // Control Panel Switchgear
  const motorFlaAmps = (panelMotorKw * 1000) / (Math.sqrt(3) * 415 * 0.85 * 0.90);
  const mccbRatingAmps =
    motorFlaAmps <= 32
      ? 40
      : motorFlaAmps <= 63
      ? 80
      : motorFlaAmps <= 100
      ? 125
      : motorFlaAmps <= 130
      ? 160
      : motorFlaAmps <= 180
      ? 250
      : 315;
  const recommendedCableSqMm =
    motorFlaAmps <= 40
      ? "16 sq.mm 3.5C Al / 10 sq.mm Cu"
      : motorFlaAmps <= 65
      ? "25 sq.mm 3.5C Al / 16 sq.mm Cu"
      : motorFlaAmps <= 95
      ? "50 sq.mm 3.5C Al / 35 sq.mm Cu"
      : motorFlaAmps <= 135
      ? "70 sq.mm 3.5C Al / 50 sq.mm Cu"
      : motorFlaAmps <= 180
      ? "95 sq.mm 3.5C Al / 70 sq.mm Cu"
      : "150 sq.mm 3.5C Al / 95 sq.mm Cu";

  // Assign Active Values
  if (selectedProfile === "profile") {
    currentKgM = tubeKgM;
    currentTotalKg = tubeTotalKg;
    current3dDim1 = activeTubeW;
    current3dDim2 = activeTubeH;
    current3dDim3 = activeTubeT;
  } else if (selectedProfile === "pipe") {
    currentKgM = pipeKgM;
    currentTotalKg = pipeTotalKg;
    current3dDim1 = activePipeOd;
    current3dDim2 = activePipeId;
    current3dDim3 = activePipeThick;
  } else if (selectedProfile === "round") {
    currentKgM = roundKgM;
    currentTotalKg = roundTotalKg;
    current3dDim1 = roundDiaMm;
  } else if (selectedProfile === "hexagonal") {
    currentKgM = hexKgM;
    currentTotalKg = hexTotalKg;
    current3dDim1 = hexAfMm;
  } else if (selectedProfile === "square") {
    currentKgM = squareKgM;
    currentTotalKg = squareTotalKg;
    current3dDim1 = squareSideMm;
  } else if (selectedProfile === "angle") {
    currentKgM = angleKgM;
    currentTotalKg = angleTotalKg;
    current3dDim1 = angleLegA;
    current3dDim2 = angleLegB;
    current3dDim3 = angleThick;
  } else if (selectedProfile === "channel") {
    currentKgM = chanKgM;
    currentTotalKg = chanTotalKg;
    current3dDim1 = chanW;
    current3dDim2 = chanF;
    current3dDim3 = chanTw;
    current3dDim4 = chanTf;
  } else if (selectedProfile === "ibeam") {
    currentKgM = ibKgM;
    currentTotalKg = ibTotalKg;
    current3dDim1 = ibH;
    current3dDim2 = ibB;
    current3dDim3 = ibTw;
    current3dDim4 = ibTf;
  } else if (selectedProfile === "tprofile") {
    currentKgM = tKgM;
    currentTotalKg = tTotalKg;
    current3dDim1 = tFlangeB;
    current3dDim2 = tTotalH;
    current3dDim3 = tFlangeTf;
    current3dDim4 = tStemTw;
  } else if (selectedProfile === "zsection") {
    currentKgM = zKgM;
    currentTotalKg = zTotalKg;
    current3dDim1 = zH;
    current3dDim2 = zTop;
    current3dDim3 = zT;
    current3dDim4 = zBot;
    current3dDim5 = zLip;
  } else if (selectedProfile === "sheet") {
    currentKgM = sheetUnitKg;
    currentTotalKg = sheetTotalKg;
    current3dDim1 = sheetLengthMm;
    current3dDim2 = sheetWidthMm;
    current3dDim3 = sheetThickMm;
  }

  // Filter pipes & tubes table for directory
  const filteredDirectoryPipes = allPipeStandardData.filter((p) => {
    const matchesGroup =
      tableStandardFilter === "all" || p.category === tableStandardFilter;
    const q = pipeSearchQuery.toLowerCase().trim();
    const matchesSearch =
      q === "" ||
      p.nbMm.toString().includes(q) ||
      p.nbInches.toLowerCase().includes(q) ||
      p.classLabel.toLowerCase().includes(q) ||
      p.standardApp.toLowerCase().includes(q);
    return matchesGroup && matchesSearch;
  });

  const filteredHollowSections = standardIS4923HollowSections.filter((s) => {
    const q = pipeSearchQuery.toLowerCase().trim();
    return (
      q === "" ||
      s.designation.toLowerCase().includes(q) ||
      s.type.toLowerCase().includes(q)
    );
  });

  const primaryPhone = company.phones[0] || "9871936847";
  const shareText = `*SGE Universal Metal & Structural Steel Schedule*
• *Material:* ${currentMaterialLabel}
• *Active Shape:* ${selectedProfile.toUpperCase()} (${(currentKgM || 0).toFixed(2)} ${selectedProfile === "sheet" ? "kg/sheet" : "kg/m"}) -> Total: ${((currentTotalKg || 0) / 1000).toFixed(2)} MT
${bomList.length > 0 ? `\n*Consolidated BOM Schedule (${bomList.length} Items):*\n` + bomList.map((item, idx) => `${idx + 1}. [${item.category}] ${item.description} × ${item.quantity} -> ${item.totalWeightKg.toFixed(1)} kg`).join("\n") + `\n\n*Grand Total Schedule Tonnage:* ${bomTotalTonnage.toFixed(2)} Metric Tonnes` : ""}

Please quote official supply rate and dispatch schedule.`;

  const waUrl = `https://wa.me/91${primaryPhone}?text=${encodeURIComponent(shareText)}`;

  // Filter materials for modal
  const filteredMaterials = materialList.filter((m) => {
    const matchesCategory = selectedMaterialCategory === "All" || m.category === selectedMaterialCategory;
    const matchesSearch =
      materialSearchQuery.trim() === "" ||
      m.name.toLowerCase().includes(materialSearchQuery.toLowerCase().trim()) ||
      m.density.toString().includes(materialSearchQuery.trim());
    return matchesCategory && matchesSearch;
  });

  // TECHNICAL CAD PROFILE SPECIFICATIONS (Original SGE Engineering Design)
  const profileList: {
    id: ProfileShapeType;
    label: string;
    subLabel: string;
    standardCode: string;
    group: "tubes" | "solids" | "structural" | "plates";
    technicalSvg: React.ReactNode;
  }[] = [
    {
      id: "profile",
      label: "Hollow Section",
      subLabel: "Rectangular / Square (RHS/SHS)",
      standardCode: "IS:4923",
      group: "tubes",
      technicalSvg: (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
          <rect x="4" y="6" width="24" height="20" rx="3" stroke="currentColor" strokeWidth="2.2" />
          <rect x="9" y="10" width="14" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.8" strokeDasharray="2 1" />
          <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="1.2" />
          <line x1="2" y1="16" x2="4" y2="16" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      ),
    },
    {
      id: "pipe",
      label: "Pipe / Tube",
      subLabel: "Circular Hollow (CHS)",
      standardCode: "IS:1239 / 3589",
      group: "tubes",
      technicalSvg: (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="16" cy="16" r="7" stroke="currentColor" strokeWidth="1.8" strokeDasharray="2 1" />
          <line x1="16" y1="1" x2="16" y2="4" stroke="currentColor" strokeWidth="1.2" />
          <line x1="16" y1="28" x2="16" y2="31" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      ),
    },
    {
      id: "round",
      label: "Round Bar",
      subLabel: "Solid Circular Rod",
      standardCode: "IS:2062",
      group: "solids",
      technicalSvg: (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="11" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="2.2" />
          <line x1="8" y1="8" x2="24" y2="24" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 2" />
          <circle cx="16" cy="16" r="2.5" fill="currentColor" />
        </svg>
      ),
    },
    {
      id: "hexagonal",
      label: "Hexagonal",
      subLabel: "Solid Hex Bar (A/F)",
      standardCode: "DIN 176",
      group: "solids",
      technicalSvg: (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
          <polygon points="16 4 27 10 27 22 16 28 5 22 5 10" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="2.2" />
          <line x1="5" y1="16" x2="27" y2="16" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />
        </svg>
      ),
    },
    {
      id: "square",
      label: "Square Bar",
      subLabel: "Solid Square Rod",
      standardCode: "IS:2062",
      group: "solids",
      technicalSvg: (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
          <rect x="6" y="6" width="20" height="20" rx="2" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="2.2" />
          <line x1="6" y1="26" x2="26" y2="6" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />
        </svg>
      ),
    },
    {
      id: "angle",
      label: "MS Angle",
      subLabel: "L-Profile Equal / Unequal",
      standardCode: "IS:808",
      group: "structural",
      technicalSvg: (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
          <path d="M6 5v21h20v-6H12V5H6z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="6" y1="2" x2="12" y2="2" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      ),
    },
    {
      id: "channel",
      label: "U Channel",
      subLabel: "ISMC Channel Section",
      standardCode: "IS:808",
      group: "structural",
      technicalSvg: (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
          <path d="M5 5v22h22v-6H11V11h16V5H5z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      id: "ibeam",
      label: "I/H Beam",
      subLabel: "ISMB / Joist Section",
      standardCode: "IS:808",
      group: "structural",
      technicalSvg: (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
          <path d="M6 5h20v5h-7v12h7v5H6v-5h7V10H6V5z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      id: "tprofile",
      label: "T Profile",
      subLabel: "Structural Tee Bar",
      standardCode: "IS:1173",
      group: "structural",
      technicalSvg: (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
          <path d="M5 5h22v6h-8v16h-6V11H5V5z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      id: "zsection",
      label: "Z Profile",
      subLabel: "Cold-Formed Z Purlin",
      standardCode: "IS:801",
      group: "structural",
      technicalSvg: (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
          <path d="M7 11V6h11v20h11v-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7 11h3" stroke="currentColor" strokeWidth="2" />
          <path d="M26 21h3" stroke="currentColor" strokeWidth="2" />
        </svg>
      ),
    },
    {
      id: "sheet",
      label: "Sheet Metal",
      subLabel: "Plate & Checkered Steel",
      standardCode: "IS:2062",
      group: "plates",
      technicalSvg: (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
          <rect x="4" y="10" width="24" height="12" rx="2" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.2" />
          <line x1="8" y1="13" x2="12" y2="19" stroke="currentColor" strokeWidth="1.5" />
          <line x1="14" y1="13" x2="18" y2="19" stroke="currentColor" strokeWidth="1.5" />
          <line x1="20" y1="13" x2="24" y2="19" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      ),
    },
  ];

  const displayedProfiles = profileList.filter(
    (p) => profileCategoryFilter === "all" || p.group === profileCategoryFilter
  );

  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "20px",
        border: "1px solid var(--line)",
        boxShadow: "0 12px 32px rgba(11,19,43,0.08)",
        overflow: "hidden",
      }}
    >
      {/* Top Header Banner */}
      <div
        style={{
          backgroundColor: "var(--navy)",
          color: "#ffffff",
          padding: "1.75rem 2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              fontSize: "0.74rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--brand)",
              backgroundColor: "rgba(200,24,29,0.18)",
              padding: "0.25rem 0.65rem",
              borderRadius: "4px",
              marginBottom: "0.4rem",
            }}
          >
            <Box size={13} /> SGE Universal Engineering Suite
          </span>
          <h2
            style={{
              fontSize: "clamp(1.25rem, 2.2vw, 1.7rem)",
              fontWeight: 800,
              margin: 0,
              fontFamily: "var(--font-heading)",
            }}
          >
            Structural Steel &amp; Metal Weight Calculator
          </h2>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "#cbd5e1" }}>
            Parametric calculation of unit weight (kg/m), total tonnage, surface area, and interactive 3D CAD dimensions across 40+ materials.
          </p>
        </div>

        {/* WhatsApp RFQ Quote Button */}
        <div>
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.45rem",
              backgroundColor: "#25D366",
              color: "#ffffff",
              padding: "0.6rem 1.1rem",
              borderRadius: "8px",
              fontSize: "0.84rem",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            <Send size={14} /> Send RFQ to WhatsApp →
          </a>
        </div>
      </div>

      {/* SGE TECHNICAL PROFILE SWITCHBOARD HEADER WITH CATEGORY TABS */}
      <div style={{ backgroundColor: "#0f172a", borderBottom: "1px solid rgba(255,255,255,0.12)", padding: "0.85rem 1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <span style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8" }}>
              Filter Profiles:
            </span>
            <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
              {[
                { id: "all", label: "All Profiles (11)" },
                { id: "tubes", label: "Tubes & Pipes" },
                { id: "solids", label: "Solid Bars" },
                { id: "structural", label: "Structural Steel" },
                { id: "plates", label: "Plates & Sheets" },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setProfileCategoryFilter(cat.id as any)}
                  style={{
                    padding: "0.3rem 0.65rem",
                    borderRadius: "6px",
                    border: "1px solid",
                    borderColor: profileCategoryFilter === cat.id ? "var(--brand)" : "rgba(255,255,255,0.15)",
                    backgroundColor: profileCategoryFilter === cat.id ? "var(--brand)" : "rgba(255,255,255,0.05)",
                    color: "#ffffff",
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
            Showing <strong>{displayedProfiles.length}</strong> cross-sections
          </span>
        </div>
      </div>

      {/* SGE TECHNICAL CAD PROFILE SWITCHBOARD (Bespoke modern engineering cards) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
          gap: "0.6rem",
          padding: "1rem 1.25rem",
          backgroundColor: "#f8fafc",
          borderBottom: "1px solid var(--line)",
          overflowX: "auto",
        }}
      >
        {displayedProfiles.map((item) => {
          const isSelected = selectedProfile === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedProfile(item.id)}
              style={{
                position: "relative",
                padding: "0.75rem 0.6rem",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: "0.4rem",
                borderRadius: "10px",
                border: isSelected ? "2px solid var(--brand)" : "1px solid #cbd5e1",
                backgroundColor: isSelected ? "var(--navy)" : "#ffffff",
                color: isSelected ? "#ffffff" : "#0f172a",
                boxShadow: isSelected
                  ? "0 8px 18px rgba(200,24,29,0.22)"
                  : "0 2px 5px rgba(0,0,0,0.03)",
                cursor: "pointer",
                transition: "all 0.18s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            >
              {/* Standard Code Tag */}
              <span
                style={{
                  fontSize: "0.62rem",
                  fontWeight: 700,
                  letterSpacing: "0.03em",
                  padding: "0.15rem 0.4rem",
                  borderRadius: "3px",
                  backgroundColor: isSelected ? "rgba(200,24,29,0.9)" : "#e2e8f0",
                  color: isSelected ? "#ffffff" : "#475569",
                  alignSelf: "flex-end",
                  marginBottom: "-0.2rem",
                }}
              >
                {item.standardCode}
              </span>

              {/* Technical Drawing SVG */}
              <div
                style={{
                  color: isSelected ? "#ffffff" : "var(--navy)",
                  margin: "0.15rem 0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {item.technicalSvg}
              </div>

              {/* Profile Title & Sub-Label */}
              <div>
                <strong style={{ fontSize: "0.82rem", display: "block", lineHeight: 1.2 }}>
                  {item.label}
                </strong>
                <span
                  style={{
                    fontSize: "0.66rem",
                    color: isSelected ? "#cbd5e1" : "#64748b",
                    display: "block",
                    marginTop: "0.2rem",
                    lineHeight: 1.1,
                  }}
                >
                  {item.subLabel}
                </span>
              </div>

              {/* Active Selection Pin Indicator */}
              {isSelected && (
                <span
                  style={{
                    position: "absolute",
                    top: "6px",
                    left: "6px",
                    width: "7px",
                    height: "7px",
                    borderRadius: "50%",
                    backgroundColor: "var(--brand)",
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* ACTIVE MATERIAL & DENSITY SPECIFICATION COMMAND BAR */}
      <div
        style={{
          padding: "0.9rem 1.5rem",
          backgroundColor: "#ffffff",
          borderBottom: "1px solid var(--line)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              backgroundColor: "rgba(200,24,29,0.1)",
              color: "var(--brand)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Scale size={18} />
          </div>
          <div>
            <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em", display: "block" }}>
              Active Material &amp; Density
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
              <strong style={{ fontSize: "0.95rem", color: "var(--navy)" }}>
                {currentMaterialLabel}
              </strong>
              <span
                style={{
                  fontSize: "0.74rem",
                  fontWeight: 700,
                  backgroundColor: "#f1f5f9",
                  color: "#334155",
                  padding: "0.15rem 0.5rem",
                  borderRadius: "4px",
                }}
              >
                {(rho * 1000).toLocaleString()} kg/m³
              </span>
            </div>
          </div>
        </div>

        {/* Change Material Button */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <button
            type="button"
            onClick={() => setShowMaterialModal(true)}
            style={{
              padding: "0.55rem 1rem",
              borderRadius: "8px",
              border: "1px solid var(--navy)",
              backgroundColor: "#ffffff",
              color: "var(--navy)",
              fontSize: "0.82rem",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.45rem",
              transition: "all 0.15s ease",
            }}
          >
            <Sliders size={14} /> Change Material (40+ Library)
          </button>
        </div>
      </div>

      {/* MATERIAL SPECIFICATION MODAL (Directly matching user screenshots) */}
      {showMaterialModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(11, 19, 43, 0.65)",
            backdropFilter: "blur(4px)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
          onClick={() => setShowMaterialModal(false)}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "14px",
              boxShadow: "0 20px 48px rgba(0,0,0,0.25)",
              maxWidth: "540px",
              width: "100%",
              maxHeight: "88vh",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header (Matching user screenshot style) */}
            <div
              style={{
                backgroundColor: "#2563eb",
                color: "#ffffff",
                padding: "0.85rem 1.25rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontWeight: 700,
                fontSize: "1rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", width: "calc(100% - 32px)", paddingRight: "1rem" }}>
                <span>Material</span>
                <span>Density</span>
              </div>
              <button
                type="button"
                onClick={() => setShowMaterialModal(false)}
                style={{
                  backgroundColor: "rgba(220, 38, 38, 0.9)",
                  border: 0,
                  color: "#ffffff",
                  width: "26px",
                  height: "26px",
                  borderRadius: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Search & Category Filter */}
            <div style={{ padding: "0.75rem 1.25rem", borderBottom: "1px solid #e2e8f0", backgroundColor: "#f8fafc" }}>
              <div style={{ position: "relative", marginBottom: "0.6rem" }}>
                <Search size={15} style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
                <input
                  type="text"
                  placeholder="Search material or alloy (e.g. 6061, Brass, Zinc, Delrin)..."
                  value={materialSearchQuery}
                  onChange={(e) => setMaterialSearchQuery(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem 0.5rem 2.1rem",
                    borderRadius: "6px",
                    border: "1px solid #cbd5e1",
                    fontSize: "0.85rem",
                    outline: "none",
                  }}
                />
              </div>

              {/* Category Pills */}
              <div style={{ display: "flex", gap: "0.4rem", overflowX: "auto", paddingBottom: "2px" }}>
                {(["All", "Steels & Iron", "Aluminium", "Copper & Brass", "Special Metals", "Polymers & Non-Metals"] as MaterialCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedMaterialCategory(cat)}
                    style={{
                      padding: "0.25rem 0.55rem",
                      borderRadius: "12px",
                      border: "1px solid",
                      borderColor: selectedMaterialCategory === cat ? "var(--brand)" : "#cbd5e1",
                      backgroundColor: selectedMaterialCategory === cat ? "rgba(200,24,29,0.1)" : "#ffffff",
                      color: selectedMaterialCategory === cat ? "var(--brand)" : "#475569",
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable Material List (Matching user screenshot list & yellow active highlight) */}
            <div style={{ overflowY: "auto", flex: 1 }}>
              {filteredMaterials.map((mat) => {
                const isSelected = !isCustomDensity && selectedMaterialId === mat.id;
                return (
                  <div
                    key={mat.id}
                    onClick={() => {
                      setSelectedMaterialId(mat.id);
                      setIsCustomDensity(false);
                      setShowMaterialModal(false);
                    }}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "0.7rem 1.25rem",
                      borderBottom: "1px solid #f1f5f9",
                      backgroundColor: isSelected ? "#fef3c7" : "transparent",
                      cursor: "pointer",
                      transition: "background-color 0.15s ease",
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = "#f8fafc";
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <span style={{ fontSize: "0.88rem", fontWeight: isSelected ? 700 : 500, color: "#1e293b" }}>
                        {mat.name}
                      </span>
                      {isSelected && <Check size={16} color="#d97706" strokeWidth={3} />}
                    </div>
                    <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "#334155" }}>
                      {mat.density}
                    </span>
                  </div>
                );
              })}

              {filteredMaterials.length === 0 && (
                <div style={{ padding: "2rem", textAlign: "center", color: "#94a3b8", fontSize: "0.85rem" }}>
                  No materials match "{materialSearchQuery}". You can enter a custom density below.
                </div>
              )}
            </div>

            {/* Custom Density Input Footer */}
            <div style={{ padding: "0.85rem 1.25rem", borderTop: "2px solid #e2e8f0", backgroundColor: "#f8fafc" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.82rem", fontWeight: 700, color: "#1e293b", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={isCustomDensity}
                    onChange={(e) => setIsCustomDensity(e.target.checked)}
                  />
                  Use Custom Density:
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <input
                    type="number"
                    step="0.01"
                    min="0.1"
                    max="30"
                    disabled={!isCustomDensity}
                    value={customDensityValue}
                    onChange={(e) => setCustomDensityValue(Math.max(0.1, Number(e.target.value)))}
                    style={{
                      width: "90px",
                      padding: "0.35rem 0.5rem",
                      borderRadius: "6px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.85rem",
                      fontWeight: 700,
                      backgroundColor: isCustomDensity ? "#ffffff" : "#f1f5f9",
                    }}
                  />
                  <span style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600 }}>g/cm³</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (isCustomDensity) setShowMaterialModal(false);
                    }}
                    style={{
                      padding: "0.4rem 0.8rem",
                      backgroundColor: isCustomDensity ? "var(--brand)" : "#94a3b8",
                      color: "#ffffff",
                      border: 0,
                      borderRadius: "6px",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      cursor: isCustomDensity ? "pointer" : "not-allowed",
                    }}
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PROFILE CALCULATION & 3D WORKSPACE */}
      <div style={{ padding: "2rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
          {/* Left Form Inputs */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
              <span style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "var(--brand)" }}>
                {selectedProfile.toUpperCase()} Parameter Inputs
              </span>
              <span style={{ fontSize: "0.76rem", color: "var(--muted)", fontWeight: 600 }}>
                Material Density: <strong>{rho} g/cm³</strong>
              </span>
            </div>

            {/* 1. PROFILE (RECTANGULAR & SQUARE HOLLOW TUBE - IS:4923) */}
            {selectedProfile === "profile" && (
              <div style={{ display: "grid", gap: "0.85rem", marginBottom: "1rem" }}>
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.25rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => setTubeMode("preset")}
                    style={{
                      padding: "0.35rem 0.75rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: tubeMode === "preset" ? "var(--brand)" : "#ffffff",
                      color: tubeMode === "preset" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    IS:4923 Hollow Presets
                  </button>
                  <button
                    type="button"
                    onClick={() => setTubeMode("custom")}
                    style={{
                      padding: "0.35rem 0.75rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: tubeMode === "custom" ? "var(--brand)" : "#ffffff",
                      color: tubeMode === "custom" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Custom Dimensions (W×H×t)
                  </button>
                </div>

                {tubeMode === "preset" ? (
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Select IS:4923 Standard Section (SHS Square / RHS Rectangular)
                    </label>
                    <select
                      value={selectedTubeIdx}
                      onChange={(e) => setSelectedTubeIdx(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.84rem" }}
                    >
                      {standardIS4923HollowSections.map((sec, idx) => (
                        <option key={sec.designation} value={idx}>
                          {sec.designation} mm — {sec.weightKgM} kg/m (Area: {sec.areaCm2} cm²)
                        </option>
                      ))}
                    </select>
                    <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.45rem", fontSize: "0.74rem", color: "var(--muted)", flexWrap: "wrap" }}>
                      <span>Width: <strong>{activeTubeW} mm</strong></span>
                      <span>•</span>
                      <span>Height: <strong>{activeTubeH} mm</strong></span>
                      <span>•</span>
                      <span>Wall: <strong>{activeTubeT} mm</strong></span>
                      <span>•</span>
                      <span>Nominal: <strong>{standardIS4923HollowSections[selectedTubeIdx]?.weightKgM} kg/m</strong></span>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                        Width A (mm)
                      </label>
                      <input
                        type="number"
                        value={tubeWidth}
                        onChange={(e) => setTubeWidth(Math.max(1, Number(e.target.value)))}
                        style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                        Height B (mm)
                      </label>
                      <input
                        type="number"
                        value={tubeHeight}
                        onChange={(e) => setTubeHeight(Math.max(1, Number(e.target.value)))}
                        style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                        Wall t (mm)
                      </label>
                      <input
                        type="number"
                        step={0.1}
                        value={tubeThickness}
                        onChange={(e) => setTubeThickness(Math.max(0.5, Number(e.target.value)))}
                        style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                      />
                    </div>
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Length (m)
                    </label>
                    <input
                      type="number"
                      step={0.5}
                      value={tubeLengthM}
                      onChange={(e) => setTubeLengthM(Math.max(0.1, Number(e.target.value)))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Quantity (Nos)
                    </label>
                    <input
                      type="number"
                      value={tubeQty}
                      onChange={(e) => setTubeQty(Math.max(1, Number(e.target.value)))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 2. PIPE (CIRCULAR HOLLOW TUBE - IS:1239 / IS:3589 / ASME B36.10) */}
            {selectedProfile === "pipe" && (
              <div style={{ display: "grid", gap: "0.85rem", marginBottom: "1rem" }}>
                {/* Mode Selector Tabs */}
                <div style={{ display: "flex", gap: "0.4rem", marginBottom: "0.25rem", flexWrap: "wrap" }}>
                  {[
                    { id: "preset", label: "Standard Presets" },
                    { id: "custom_od_wt", label: "Custom (OD + Wall)" },
                    { id: "custom_od_id", label: "Custom (OD + ID)" },
                    { id: "custom_id_wt", label: "Custom (ID + Wall)" },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPipeMode(m.id as any)}
                      style={{
                        padding: "0.35rem 0.65rem",
                        borderRadius: "6px",
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        border: "1px solid var(--line)",
                        backgroundColor: pipeMode === m.id ? "var(--brand)" : "#ffffff",
                        color: pipeMode === m.id ? "#ffffff" : "var(--navy)",
                        cursor: "pointer",
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {pipeMode === "preset" ? (
                  <div style={{ display: "grid", gap: "0.65rem" }}>
                    {/* Standard Class Sub-tabs */}
                    <div>
                      <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "var(--muted)", marginBottom: "0.25rem" }}>
                        Select Standard Class:
                      </label>
                      <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                        {[
                          { id: "is1239_heavy", label: "IS 1239 Heavy (Class C - Red)" },
                          { id: "is1239_medium", label: "IS 1239 Medium (Class B - Blue)" },
                          { id: "is1239_light", label: "IS 1239 Light (Class A - Yellow)" },
                          { id: "is3589_large", label: "IS 3589 (Large Bore)" },
                          { id: "asme_sch40", label: "ASME Sch 40" },
                          { id: "asme_sch80", label: "ASME Sch 80" },
                        ].map((grp) => (
                          <button
                            key={grp.id}
                            type="button"
                            onClick={() => {
                              setPipeStandardGroup(grp.id as PipeClass);
                              const firstInGrp = allPipeStandardData.find((p) => p.category === grp.id);
                              if (firstInGrp) setPipePresetId(firstInGrp.id);
                            }}
                            style={{
                              padding: "0.25rem 0.55rem",
                              borderRadius: "4px",
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              border: "1px solid",
                              borderColor: pipeStandardGroup === grp.id ? "var(--navy)" : "#cbd5e1",
                              backgroundColor: pipeStandardGroup === grp.id ? "var(--navy)" : "#f8fafc",
                              color: pipeStandardGroup === grp.id ? "#ffffff" : "#475569",
                              cursor: "pointer",
                            }}
                          >
                            {grp.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                        Select Nominal Bore (NB)
                      </label>
                      <select
                        value={pipePresetId}
                        onChange={(e) => setPipePresetId(e.target.value)}
                        style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.84rem" }}
                      >
                        {allPipeStandardData
                          .filter((p) => p.category === pipeStandardGroup)
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nbMm} mm NB ({p.nbInches}) — OD: {p.odMm} mm, Wall: {p.thicknessMm} mm, ID: {p.idMm} mm ({p.emptyKgM} kg/m)
                            </option>
                          ))}
                      </select>
                      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.45rem", fontSize: "0.74rem", color: "var(--muted)", flexWrap: "wrap" }}>
                        <span>OD: <strong>{activePipeOd} mm</strong></span>
                        <span>•</span>
                        <span>Wall t: <strong>{activePipeThick} mm</strong></span>
                        <span>•</span>
                        <span>Inside ID: <strong>{activePipeId} mm</strong></span>
                        <span>•</span>
                        <span>Class: <strong>{selectedPresetPipe.classLabel}</strong></span>
                      </div>
                    </div>
                  </div>
                ) : pipeMode === "custom_od_wt" ? (
                  <div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                          Outside Diameter (OD mm)
                        </label>
                        <input
                          type="number"
                          step={0.1}
                          value={customPipeOd}
                          onChange={(e) => {
                            const newOd = Math.max(1, Number(e.target.value));
                            setCustomPipeOd(newOd);
                            setCustomPipeId(Math.max(0.1, newOd - 2 * customPipeThick));
                          }}
                          style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                        />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                          Wall Thickness (t mm)
                        </label>
                        <input
                          type="number"
                          step={0.1}
                          value={customPipeThick}
                          onChange={(e) => {
                            const newT = Math.max(0.1, Number(e.target.value));
                            setCustomPipeThick(newT);
                            setCustomPipeId(Math.max(0.1, customPipeOd - 2 * newT));
                          }}
                          style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                        />
                      </div>
                    </div>
                    <span style={{ fontSize: "0.74rem", color: "#0284c7", fontWeight: 600, display: "block", marginTop: "0.4rem" }}>
                      ↳ Calculated Inside Bore (ID): <strong>{Math.max(0.1, customPipeOd - 2 * customPipeThick).toFixed(2)} mm</strong>
                    </span>
                  </div>
                ) : pipeMode === "custom_od_id" ? (
                  <div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                          Outside Diameter (OD mm)
                        </label>
                        <input
                          type="number"
                          step={0.1}
                          value={customPipeOd}
                          onChange={(e) => {
                            const newOd = Math.max(1, Number(e.target.value));
                            setCustomPipeOd(newOd);
                            setCustomPipeThick(Math.max(0.1, (newOd - customPipeId) / 2));
                          }}
                          style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                        />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                          Inside Diameter (ID mm)
                        </label>
                        <input
                          type="number"
                          step={0.1}
                          value={customPipeId}
                          onChange={(e) => {
                            const newId = Math.max(0.1, Number(e.target.value));
                            setCustomPipeId(newId);
                            setCustomPipeThick(Math.max(0.1, (customPipeOd - newId) / 2));
                          }}
                          style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                        />
                      </div>
                    </div>
                    <span style={{ fontSize: "0.74rem", color: "#0284c7", fontWeight: 600, display: "block", marginTop: "0.4rem" }}>
                      ↳ Calculated Wall Thickness (t): <strong>{Math.max(0.1, (customPipeOd - customPipeId) / 2).toFixed(2)} mm</strong>
                    </span>
                  </div>
                ) : (
                  <div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                          Inside Diameter (ID mm)
                        </label>
                        <input
                          type="number"
                          step={0.1}
                          value={customPipeId}
                          onChange={(e) => {
                            const newId = Math.max(0.1, Number(e.target.value));
                            setCustomPipeId(newId);
                            setCustomPipeOd(newId + 2 * customPipeThick);
                          }}
                          style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                        />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                          Wall Thickness (t mm)
                        </label>
                        <input
                          type="number"
                          step={0.1}
                          value={customPipeThick}
                          onChange={(e) => {
                            const newT = Math.max(0.1, Number(e.target.value));
                            setCustomPipeThick(newT);
                            setCustomPipeOd(customPipeId + 2 * newT);
                          }}
                          style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                        />
                      </div>
                    </div>
                    <span style={{ fontSize: "0.74rem", color: "#0284c7", fontWeight: 600, display: "block", marginTop: "0.4rem" }}>
                      ↳ Calculated Outside Diameter (OD): <strong>{(customPipeId + 2 * customPipeThick).toFixed(2)} mm</strong>
                    </span>
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Total Run Length (m)
                    </label>
                    <input
                      type="number"
                      step={1}
                      value={pipeLengthM}
                      onChange={(e) => setPipeLengthM(Math.max(0.1, Number(e.target.value)))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Pipes Quantity (Nos)
                    </label>
                    <input
                      type="number"
                      value={pipeQty}
                      onChange={(e) => setPipeQty(Math.max(1, Number(e.target.value)))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 3. ROUND (SOLID BAR) */}
            {selectedProfile === "round" && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                    Diameter Ø (mm)
                  </label>
                  <input
                    type="number"
                    value={roundDiaMm}
                    onChange={(e) => setRoundDiaMm(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                    Length (m)
                  </label>
                  <input
                    type="number"
                    value={roundLengthM}
                    onChange={(e) => setRoundLengthM(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                    Quantity
                  </label>
                  <input
                    type="number"
                    value={roundQty}
                    onChange={(e) => setRoundQty(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                  />
                </div>
              </div>
            )}

            {/* 4. HEXAGONAL BAR */}
            {selectedProfile === "hexagonal" && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                    Across Flats AF (mm)
                  </label>
                  <input
                    type="number"
                    value={hexAfMm}
                    onChange={(e) => setHexAfMm(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                    Length (m)
                  </label>
                  <input
                    type="number"
                    value={hexLengthM}
                    onChange={(e) => setHexLengthM(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                    Quantity
                  </label>
                  <input
                    type="number"
                    value={hexQty}
                    onChange={(e) => setHexQty(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                  />
                </div>
              </div>
            )}

            {/* 5. SQUARE BAR */}
            {selectedProfile === "square" && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                    Side S (mm)
                  </label>
                  <input
                    type="number"
                    value={squareSideMm}
                    onChange={(e) => setSquareSideMm(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                    Length (m)
                  </label>
                  <input
                    type="number"
                    value={squareLengthM}
                    onChange={(e) => setSquareLengthM(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                    Quantity
                  </label>
                  <input
                    type="number"
                    value={squareQty}
                    onChange={(e) => setSquareQty(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                  />
                </div>
              </div>
            )}

            {/* 6. MS ANGLE */}
            {selectedProfile === "angle" && (
              <div style={{ display: "grid", gap: "0.85rem", marginBottom: "1rem" }}>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => {
                      setAngleType("equal");
                      setAngleLegB(angleLegA);
                    }}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: angleType === "equal" ? "var(--brand)" : "#ffffff",
                      color: angleType === "equal" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Equal Angle
                  </button>
                  <button
                    type="button"
                    onClick={() => setAngleType("unequal")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: angleType === "unequal" ? "var(--brand)" : "#ffffff",
                      color: angleType === "unequal" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Unequal Angle
                  </button>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Leg A (mm)
                    </label>
                    <input
                      type="number"
                      value={angleLegA}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setAngleLegA(v);
                        if (angleType === "equal") setAngleLegB(v);
                      }}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Leg B (mm)
                    </label>
                    <input
                      type="number"
                      disabled={angleType === "equal"}
                      value={angleLegB}
                      onChange={(e) => setAngleLegB(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)", backgroundColor: angleType === "equal" ? "#f1f5f9" : "#ffffff" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Thick t (mm)
                    </label>
                    <input
                      type="number"
                      step={0.5}
                      value={angleThick}
                      onChange={(e) => setAngleThick(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Length (m)
                    </label>
                    <input
                      type="number"
                      value={angleLengthM}
                      onChange={(e) => setAngleLengthM(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Quantity
                    </label>
                    <input
                      type="number"
                      value={angleQty}
                      onChange={(e) => setAngleQty(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 7. U PROFILE (CHANNEL) */}
            {selectedProfile === "channel" && (
              <div style={{ display: "grid", gap: "0.85rem", marginBottom: "1rem" }}>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => setChannelMode("preset")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: channelMode === "preset" ? "var(--brand)" : "#ffffff",
                      color: channelMode === "preset" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Standard ISMC
                  </button>
                  <button
                    type="button"
                    onClick={() => setChannelMode("custom")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: channelMode === "custom" ? "var(--brand)" : "#ffffff",
                      color: channelMode === "custom" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Custom Channel
                  </button>
                </div>
                {channelMode === "preset" ? (
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Select ISMC Profile
                    </label>
                    <select
                      value={selectedChannelIdx}
                      onChange={(e) => setSelectedChannelIdx(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    >
                      {standardISMCList.map((c, idx) => (
                        <option key={c.designation} value={idx}>
                          {c.designation} — {c.webMm}×{c.flangeMm}mm ({c.weightKgM} kg/m)
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                        Web H (mm)
                      </label>
                      <input
                        type="number"
                        value={customChanWeb}
                        onChange={(e) => setCustomChanWeb(Number(e.target.value))}
                        style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                        Flange B (mm)
                      </label>
                      <input
                        type="number"
                        value={customChanFlange}
                        onChange={(e) => setCustomChanFlange(Number(e.target.value))}
                        style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                      />
                    </div>
                  </div>
                )}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Length (m)
                    </label>
                    <input
                      type="number"
                      value={channelLengthM}
                      onChange={(e) => setChannelLengthM(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Quantity
                    </label>
                    <input
                      type="number"
                      value={channelQty}
                      onChange={(e) => setChannelQty(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 8. I/H PROFILE (I-BEAM) */}
            {selectedProfile === "ibeam" && (
              <div style={{ display: "grid", gap: "0.85rem", marginBottom: "1rem" }}>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => setIbeamMode("preset")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: ibeamMode === "preset" ? "var(--brand)" : "#ffffff",
                      color: ibeamMode === "preset" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Standard ISMB
                  </button>
                  <button
                    type="button"
                    onClick={() => setIbeamMode("custom")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: ibeamMode === "custom" ? "var(--brand)" : "#ffffff",
                      color: ibeamMode === "custom" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Custom I-Beam
                  </button>
                </div>
                {ibeamMode === "preset" ? (
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Select ISMB Designation
                    </label>
                    <select
                      value={selectedIbeamIdx}
                      onChange={(e) => setSelectedIbeamIdx(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    >
                      {standardIBeams.map((b, idx) => (
                        <option key={b.designation} value={idx}>
                          {b.designation} — {b.hMm}×{b.bMm}mm ({b.weightKgM} kg/m)
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                        Height H (mm)
                      </label>
                      <input
                        type="number"
                        value={customIbeamH}
                        onChange={(e) => setCustomIbeamH(Number(e.target.value))}
                        style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                        Flange Width B (mm)
                      </label>
                      <input
                        type="number"
                        value={customIbeamB}
                        onChange={(e) => setCustomIbeamB(Number(e.target.value))}
                        style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                      />
                    </div>
                  </div>
                )}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Length (m)
                    </label>
                    <input
                      type="number"
                      value={ibeamLengthM}
                      onChange={(e) => setIbeamLengthM(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Quantity
                    </label>
                    <input
                      type="number"
                      value={ibeamQty}
                      onChange={(e) => setIbeamQty(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 9. T PROFILE */}
            {selectedProfile === "tprofile" && (
              <div style={{ display: "grid", gap: "0.85rem", marginBottom: "1rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Flange B (mm)
                    </label>
                    <input
                      type="number"
                      value={tFlangeB}
                      onChange={(e) => setTFlangeB(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Height H (mm)
                    </label>
                    <input
                      type="number"
                      value={tTotalH}
                      onChange={(e) => setTTotalH(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      tf (mm)
                    </label>
                    <input
                      type="number"
                      value={tFlangeTf}
                      onChange={(e) => setTFlangeTf(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      tw (mm)
                    </label>
                    <input
                      type="number"
                      value={tStemTw}
                      onChange={(e) => setTStemTw(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Length (m)
                    </label>
                    <input
                      type="number"
                      value={tLengthM}
                      onChange={(e) => setTLengthM(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Quantity
                    </label>
                    <input
                      type="number"
                      value={tQty}
                      onChange={(e) => setTQty(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 10. Z PROFILE */}
            {selectedProfile === "zsection" && (
              <div style={{ display: "grid", gap: "0.85rem", marginBottom: "1rem" }}>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => setZMode("preset")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: zMode === "preset" ? "var(--brand)" : "#ffffff",
                      color: zMode === "preset" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Standard Z-Purlins
                  </button>
                  <button
                    type="button"
                    onClick={() => setZMode("custom")}
                    style={{
                      padding: "0.3rem 0.7rem",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor: zMode === "custom" ? "var(--brand)" : "#ffffff",
                      color: zMode === "custom" ? "#ffffff" : "var(--navy)",
                      cursor: "pointer",
                    }}
                  >
                    Custom Dimensions
                  </button>
                </div>
                {zMode === "preset" ? (
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Select Z-Purlin Size
                    </label>
                    <select
                      value={selectedZIdx}
                      onChange={(e) => setSelectedZIdx(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    >
                      {standardZPurlins.map((zp, idx) => (
                        <option key={zp.designation} value={idx}>
                          {zp.designation} ({zp.weightKgM} kg/m)
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                        Web H (mm)
                      </label>
                      <input
                        type="number"
                        value={customZH}
                        onChange={(e) => setCustomZH(Number(e.target.value))}
                        style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                        Top Flange (mm)
                      </label>
                      <input
                        type="number"
                        value={customZTop}
                        onChange={(e) => setCustomZTop(Number(e.target.value))}
                        style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                        Thick t (mm)
                      </label>
                      <input
                        type="number"
                        step={0.1}
                        value={customZT}
                        onChange={(e) => setCustomZT(Number(e.target.value))}
                        style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                      />
                    </div>
                  </div>
                )}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Length (m)
                    </label>
                    <input
                      type="number"
                      value={zLengthM}
                      onChange={(e) => setZLengthM(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Quantity
                    </label>
                    <input
                      type="number"
                      value={zQty}
                      onChange={(e) => setZQty(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 11. SHEET METAL */}
            {selectedProfile === "sheet" && (
              <div style={{ display: "grid", gap: "0.85rem", marginBottom: "1rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Length (mm)
                    </label>
                    <input
                      type="number"
                      value={sheetLengthMm}
                      onChange={(e) => setSheetLengthMm(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Width (mm)
                    </label>
                    <input
                      type="number"
                      value={sheetWidthMm}
                      onChange={(e) => setSheetWidthMm(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.3rem" }}>
                      Thick (mm)
                    </label>
                    <input
                      type="number"
                      step={0.5}
                      value={sheetThickMm}
                      onChange={(e) => setSheetThickMm(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.82rem", fontWeight: 600, color: "var(--navy)" }}>
                    <input
                      type="checkbox"
                      checked={isCheckered}
                      onChange={(e) => setIsCheckered(e.target.checked)}
                      style={{ accentColor: "var(--brand)" }}
                    />
                    Checkered Floor Plate (+2.1 kg/m²)
                  </label>
                  <div style={{ width: "140px" }}>
                    <input
                      type="number"
                      placeholder="Qty"
                      value={sheetQty}
                      onChange={(e) => setSheetQty(Number(e.target.value))}
                      style={{ width: "100%", padding: "0.45rem 0.65rem", borderRadius: "6px", border: "1px solid var(--line)" }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* REAL-TIME COMPUTED RESULTS CARD */}
            <div style={{ backgroundColor: "var(--surface-alt)", padding: "1.25rem", borderRadius: "12px", border: "1px solid var(--line)" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.85rem" }}>
                <div>
                  <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>
                    {selectedProfile === "sheet" ? "Weight per Sheet" : "Unit Weight (Nominal)"}
                  </span>
                  <strong style={{ fontSize: "1.3rem", color: "var(--navy)" }}>
                    {(currentKgM || 0).toFixed(2)} {selectedProfile === "sheet" ? "kg" : "kg/m"}
                  </strong>
                </div>

                <div>
                  <span style={{ fontSize: "0.72rem", color: "var(--muted)", display: "block" }}>Total Steel Weight</span>
                  <strong style={{ fontSize: "1.35rem", color: "var(--brand)" }}>
                    {((currentTotalKg || 0) / 1000).toFixed(2)} MT ({(currentTotalKg || 0).toFixed(0)} kg)
                  </strong>
                </div>
              </div>

              {/* SPECIALIST ENGINEERING BREAKDOWN FOR PIPE */}
              {selectedProfile === "pipe" && (
                <div style={{ padding: "0.75rem", backgroundColor: "#ffffff", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "0.76rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                  <div>
                    <span style={{ color: "#64748b", display: "block" }}>Single Pipe ({pipeLengthM}m) Weight</span>
                    <strong style={{ color: "#0f172a", fontSize: "0.9rem" }}>{pipePieceKg.toFixed(2)} kg/pc</strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b", display: "block" }}>Cross-Section Geometry</span>
                    <strong style={{ color: "#0f172a", fontSize: "0.9rem" }}>OD {activePipeOd} × t {activePipeThick} mm</strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b", display: "block" }}>Inside Bore Diameter (ID)</span>
                    <strong style={{ color: "#0284c7", fontSize: "0.9rem" }}>Ø {activePipeId.toFixed(1)} mm</strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b", display: "block" }}>External Coating Area</span>
                    <strong style={{ color: "#0f172a", fontSize: "0.9rem" }}>{pipeTotalExtAreaM2.toFixed(1)} m² ({pipeExtSurfAreaM2M.toFixed(3)} m²/m)</strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b", display: "block" }}>Internal Water Volume</span>
                    <strong style={{ color: "#0284c7", fontSize: "0.9rem" }}>{pipeTotalWaterLitres.toFixed(0)} L ({pipeWaterLitresM.toFixed(2)} L/m)</strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b", display: "block" }}>Total Filled Pipe Load</span>
                    <strong style={{ color: "#b91c1c", fontSize: "0.9rem" }}>{(pipeTotalFilledKg / 1000).toFixed(2)} MT ({pipeFilledKgM.toFixed(2)} kg/m)</strong>
                  </div>
                  <div style={{ gridColumn: "span 2", borderTop: "1px dashed #e2e8f0", paddingTop: "0.4rem", display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#475569" }}>NBC 2016 Max Hanger Support Spacing:</span>
                    <strong style={{ color: "var(--brand)" }}>Every {recommendedPipeHangerSpacing} meters</strong>
                  </div>
                </div>
              )}

              {/* SPECIALIST ENGINEERING BREAKDOWN FOR TUBE (RHS / SHS) */}
              {selectedProfile === "profile" && (
                <div style={{ padding: "0.75rem", backgroundColor: "#ffffff", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "0.76rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                  <div>
                    <span style={{ color: "#64748b", display: "block" }}>Single Tube ({tubeLengthM}m) Weight</span>
                    <strong style={{ color: "#0f172a", fontSize: "0.9rem" }}>{tubePieceKg.toFixed(2)} kg/pc</strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b", display: "block" }}>Hollow Core Void</span>
                    <strong style={{ color: "#0f172a", fontSize: "0.9rem" }}>{tubeInnerW} × {tubeInnerH} mm</strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b", display: "block" }}>Metal Cross-Section Area</span>
                    <strong style={{ color: "#0284c7", fontSize: "0.9rem" }}>{(tubeAreaMm2 / 100).toFixed(2)} cm²</strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b", display: "block" }}>External Painting Area</span>
                    <strong style={{ color: "#0f172a", fontSize: "0.9rem" }}>{tubeTotalExtAreaM2.toFixed(1)} m² ({tubeExtPerimeterM.toFixed(3)} m²/m)</strong>
                  </div>
                  <div style={{ gridColumn: "span 2", borderTop: "1px dashed #e2e8f0", paddingTop: "0.4rem", display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#475569" }}>Elastic Section Modulus (IS 4923):</span>
                    <strong style={{ color: "var(--navy)" }}>Zxx: {tubeZxxCm3.toFixed(1)} cm³ • Zyy: {tubeZyyCm3.toFixed(1)} cm³</strong>
                  </div>
                </div>
              )}

              {/* 1-Click Add to BOM Button */}
              <div style={{ marginTop: "1rem" }}>
                <button
                  type="button"
                  onClick={() =>
                    addItemToBom(
                      selectedProfile === "pipe"
                        ? "PIPE"
                        : selectedProfile === "profile"
                        ? "HOLLOW TUBE"
                        : selectedProfile.toUpperCase(),
                      selectedProfile === "pipe"
                        ? `Circular Pipe ${activePipeOd}mm OD × ${activePipeThick}mm Wall (${activePipeId.toFixed(1)}mm ID), ${pipeLengthM}m run (${currentMaterialLabel})`
                        : selectedProfile === "profile"
                        ? `Hollow Section ${activeTubeW}×${activeTubeH}×${activeTubeT}mm, ${tubeLengthM}m run (${currentMaterialLabel})`
                        : `${selectedProfile.toUpperCase()} Section (${currentMaterialLabel})`,
                      selectedProfile === "pipe" ? pipeQty : selectedProfile === "profile" ? tubeQty : 1,
                      selectedProfile === "pipe" ? pipePieceKg : selectedProfile === "profile" ? tubePieceKg : currentTotalKg
                    )
                  }
                  style={{
                    width: "100%",
                    padding: "0.65rem",
                    backgroundColor: "var(--navy)",
                    color: "#ffffff",
                    borderRadius: "8px",
                    border: 0,
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.4rem",
                  }}
                >
                  <Plus size={15} /> Add to Schedule / Bill of Materials (BOM)
                </button>
              </div>
            </div>
          </div>

          {/* Right 3D Visualizer */}
          <div>
            <Pipe3DVisualizer
              viewMode={selectedProfile}
              materialName={currentMaterialLabel}
              dim1={current3dDim1}
              dim2={current3dDim2}
              dim3={current3dDim3}
              dim4={current3dDim4}
              dim5={current3dDim5}
              isCheckered={isCheckered}
            />
          </div>
        </div>
      </div>

      {/* CONSOLIDATED BILL OF MATERIALS (BOM) CART */}
      {bomList.length > 0 && (
        <div style={{ padding: "1.75rem 2rem", backgroundColor: "#0f172a", color: "#ffffff", borderTop: "2px solid var(--brand)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "0.75rem" }}>
            <div>
              <span style={{ fontSize: "0.72rem", color: "#38bdf8", textTransform: "uppercase", fontWeight: 700 }}>
                Consolidated Steel Schedule
              </span>
              <h3 style={{ margin: "0.2rem 0 0", fontSize: "1.2rem", fontWeight: 800, color: "#ffffff" }}>
                Bill of Materials (BOM) &amp; Total Tonnage Summary
              </h3>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
              <div style={{ textAlign: "right" }}>
                <span style={{ fontSize: "0.72rem", color: "#94a3b8", display: "block" }}>Grand Total Steel Weight</span>
                <strong style={{ fontSize: "1.4rem", color: "#fbbf24" }}>
                  {bomTotalTonnage.toFixed(2)} Metric Tonnes
                </strong>
              </div>

              {/* Download CSV / Excel */}
              <button
                type="button"
                onClick={exportBomToCsv}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  backgroundColor: "rgba(255,255,255,0.12)",
                  color: "#ffffff",
                  padding: "0.6rem 0.9rem",
                  borderRadius: "8px",
                  border: "1px solid rgba(255,255,255,0.2)",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
                title="Download CSV for Excel"
              >
                <Download size={14} /> Export CSV
              </button>

              {/* Clear BOM */}
              <button
                type="button"
                onClick={clearBom}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  backgroundColor: "rgba(239, 68, 68, 0.15)",
                  color: "#ef4444",
                  padding: "0.6rem 0.8rem",
                  borderRadius: "8px",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
                title="Clear all BOM items"
              >
                <Trash2 size={14} /> Clear
              </button>

              {/* Send to WhatsApp */}
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  backgroundColor: "#25D366",
                  color: "#ffffff",
                  padding: "0.6rem 1.1rem",
                  borderRadius: "8px",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                <Send size={14} /> Send BOM to WhatsApp →
              </a>
            </div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.15)", color: "#94a3b8" }}>
                  <th style={{ padding: "0.65rem 0.75rem" }}>#</th>
                  <th style={{ padding: "0.65rem 0.75rem" }}>Category</th>
                  <th style={{ padding: "0.65rem 0.75rem" }}>Description</th>
                  <th style={{ padding: "0.65rem 0.75rem" }}>Qty</th>
                  <th style={{ padding: "0.65rem 0.75rem" }}>Unit Wt (kg)</th>
                  <th style={{ padding: "0.65rem 0.75rem" }}>Total Wt (kg)</th>
                  <th style={{ padding: "0.65rem 0.75rem", textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {bomList.map((item, idx) => (
                  <tr key={item.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                    <td style={{ padding: "0.65rem 0.75rem", color: "#94a3b8" }}>{idx + 1}</td>
                    <td style={{ padding: "0.65rem 0.75rem", fontWeight: 700, color: "#38bdf8" }}>{item.category}</td>
                    <td style={{ padding: "0.65rem 0.75rem" }}>{item.description}</td>
                    <td style={{ padding: "0.65rem 0.75rem", fontWeight: 700 }}>{item.quantity}</td>
                    <td style={{ padding: "0.65rem 0.75rem" }}>{item.unitWeightKg.toFixed(1)}</td>
                    <td style={{ padding: "0.65rem 0.75rem", fontWeight: 700, color: "#fbbf24" }}>{item.totalWeightKg.toFixed(1)}</td>
                    <td style={{ padding: "0.65rem 0.75rem", textAlign: "right" }}>
                      <button
                        type="button"
                        onClick={() => removeBomItem(item.id)}
                        style={{ background: "transparent", border: 0, color: "#ef4444", cursor: "pointer", padding: "4px" }}
                        title="Remove item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* COMPANION MEP ENGINEERING MODULES: WRAPPING, PUMPS & PANELS */}
      <div style={{ padding: "2rem", borderTop: "2px solid var(--line)", backgroundColor: "#f8fafc" }}>
        <div style={{ marginBottom: "1.25rem" }}>
          <span
            style={{
              fontSize: "0.72rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--brand)",
              backgroundColor: "rgba(200,24,29,0.1)",
              padding: "0.2rem 0.55rem",
              borderRadius: "4px",
            }}
          >
            Integrated MEP Engineering Workstation
          </span>
          <h3 style={{ margin: "0.4rem 0 0.2rem", fontSize: "1.2rem", fontWeight: 800, color: "var(--navy)" }}>
            Specialist Pipeline, Pump Hydraulics &amp; Control Panel Sizing
          </h3>
          <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--muted)" }}>
            Parametric sizing for underground pipe anti-corrosion protection, fire pump flow velocities, and motor starter switchgear.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1.5rem" }}>
          {/* Card 1: Wrapping & Coating */}
          <div
            style={{
              backgroundColor: "#ffffff",
              padding: "1.25rem",
              borderRadius: "12px",
              border: "1px solid var(--line)",
              boxShadow: "0 4px 12px rgba(11,19,43,0.04)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                <span style={{ padding: "0.4rem", backgroundColor: "#fef2f2", borderRadius: "6px", color: "var(--brand)" }}>
                  <Layers size={18} />
                </span>
                <div>
                  <h4 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 800, color: "var(--navy)" }}>
                    1. Pipe Wrapping &amp; Coating
                  </h4>
                  <span style={{ fontSize: "0.72rem", color: "var(--muted)" }}>IS:10221 / AWWA C209 (4mm Anti-Corrosive Tape)</span>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.72rem", color: "var(--muted)", fontWeight: 700, marginBottom: "0.25rem" }}>
                    Pipe NB Size
                  </label>
                  <select
                    value={wrapPipeNb}
                    onChange={(e) => setWrapPipeNb(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.45rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem" }}
                  >
                    {pipeScheduleData.map((p) => (
                      <option key={p.nbMm} value={p.nbMm}>
                        {p.nbMm} mm ({p.nbInches}) - {p.odMm} mm OD
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.72rem", color: "var(--muted)", fontWeight: 700, marginBottom: "0.25rem" }}>
                    Run Length (m)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={wrapLengthM}
                    onChange={(e) => setWrapLengthM(Math.max(1, Number(e.target.value)))}
                    style={{ width: "100%", padding: "0.45rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.72rem", color: "var(--muted)", fontWeight: 700, marginBottom: "0.25rem" }}>
                    Tape Overlap (%)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={75}
                    value={wrapTapeOverlap}
                    onChange={(e) => setWrapTapeOverlap(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.45rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.72rem", color: "var(--muted)", fontWeight: 700, marginBottom: "0.25rem" }}>
                    Tape Width (mm)
                  </label>
                  <select
                    value={wrapTapeWidthMm}
                    onChange={(e) => setWrapTapeWidthMm(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.45rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem" }}
                  >
                    <option value={100}>100 mm Width</option>
                    <option value={150}>150 mm Width (Std)</option>
                    <option value={200}>200 mm Width</option>
                  </select>
                </div>
              </div>

              {/* Output metric chips */}
              <div style={{ backgroundColor: "var(--surface-alt)", padding: "0.75rem", borderRadius: "8px", fontSize: "0.8rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                <div>
                  <span style={{ color: "var(--muted)", display: "block", fontSize: "0.7rem" }}>Bare Outer Surface Area</span>
                  <strong style={{ color: "var(--navy)", fontSize: "0.95rem" }}>{wrapBareAreaM2.toFixed(1)} m²</strong>
                </div>
                <div>
                  <span style={{ color: "var(--muted)", display: "block", fontSize: "0.7rem" }}>Synthetic Primer Required</span>
                  <strong style={{ color: "var(--brand)", fontSize: "0.95rem" }}>{primerLiters.toFixed(1)} Litres</strong>
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <span style={{ color: "var(--muted)", display: "block", fontSize: "0.7rem" }}>4mm Polymeric Tape Rolls (10m rolls with {wrapTapeOverlap}% overlap)</span>
                  <strong style={{ color: "#0d53c5", fontSize: "1.05rem" }}>{wrapRollsRequired} Rolls</strong>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                addItemToBom(
                  "WRAPPING",
                  `IS:10221 4mm Tape Wrapping for ${wrapPipeNb}mm NB Pipe (${wrapLengthM}m run) - ${wrapRollsRequired} Rolls & ${primerLiters.toFixed(0)}L Primer`,
                  1,
                  wrapRollsRequired * 18 // ~18 kg per 10m roll of 4mm tape
                )
              }
              style={{
                marginTop: "1rem",
                width: "100%",
                padding: "0.55rem",
                backgroundColor: "var(--navy)",
                color: "#ffffff",
                borderRadius: "6px",
                border: 0,
                fontSize: "0.8rem",
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.4rem",
              }}
            >
              <Plus size={14} /> Add Wrapping to BOM
            </button>
          </div>

          {/* Card 2: Fire Pump Hydraulics */}
          <div
            style={{
              backgroundColor: "#ffffff",
              padding: "1.25rem",
              borderRadius: "12px",
              border: "1px solid var(--line)",
              boxShadow: "0 4px 12px rgba(11,19,43,0.04)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                <span style={{ padding: "0.4rem", backgroundColor: "#f0f9ff", borderRadius: "6px", color: "#0284c7" }}>
                  <Droplets size={18} />
                </span>
                <div>
                  <h4 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 800, color: "var(--navy)" }}>
                    2. Fire Pump Sizing &amp; Velocity
                  </h4>
                  <span style={{ fontSize: "0.72rem", color: "var(--muted)" }}>NBC 2016 Part 4 / NFPA 20 (Hydraulic Limits)</span>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.72rem", color: "var(--muted)", fontWeight: 700, marginBottom: "0.25rem" }}>
                    Rated Flow (LPM)
                  </label>
                  <select
                    value={pumpFlowLpm}
                    onChange={(e) => setPumpFlowLpm(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.45rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem" }}
                  >
                    <option value={450}>450 LPM (Jockey Pump)</option>
                    <option value={900}>900 LPM (Small Commercial)</option>
                    <option value={2280}>2280 LPM (Std Hydrant 1000 GPM)</option>
                    <option value={2850}>2850 LPM (High-Hazard 1250 GPM)</option>
                    <option value={3800}>3800 LPM (Sprinkler Main)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.72rem", color: "var(--muted)", fontWeight: 700, marginBottom: "0.25rem" }}>
                    Design Head (m)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={200}
                    value={pumpHeadM}
                    onChange={(e) => setPumpHeadM(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.45rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.72rem", color: "var(--muted)", fontWeight: 700, marginBottom: "0.25rem" }}>
                    Suction Pipe NB
                  </label>
                  <select
                    value={pumpSuctionNb}
                    onChange={(e) => setPumpSuctionNb(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.45rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem" }}
                  >
                    <option value={100}>100 mm NB</option>
                    <option value={150}>150 mm NB</option>
                    <option value={200}>200 mm NB</option>
                    <option value={250}>250 mm NB</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.72rem", color: "var(--muted)", fontWeight: 700, marginBottom: "0.25rem" }}>
                    Delivery Header NB
                  </label>
                  <select
                    value={pumpDeliveryNb}
                    onChange={(e) => setPumpDeliveryNb(Number(e.target.value))}
                    style={{ width: "100%", padding: "0.45rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem" }}
                  >
                    <option value={100}>100 mm NB</option>
                    <option value={150}>150 mm NB</option>
                    <option value={200}>200 mm NB</option>
                  </select>
                </div>
              </div>

              {/* Output metric chips */}
              <div style={{ backgroundColor: "var(--surface-alt)", padding: "0.75rem", borderRadius: "8px", fontSize: "0.8rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                <div>
                  <span style={{ color: "var(--muted)", display: "block", fontSize: "0.7rem" }}>
                    Suction Velocity (≤ 1.5 m/s)
                  </span>
                  <strong style={{ color: suctionVelMs <= 1.5 ? "#10b981" : "#ef4444", fontSize: "0.95rem" }}>
                    {suctionVelMs.toFixed(2)} m/s {suctionVelMs <= 1.5 ? "✓ OK" : "⚠ High"}
                  </strong>
                </div>
                <div>
                  <span style={{ color: "var(--muted)", display: "block", fontSize: "0.7rem" }}>
                    Delivery Velocity (≤ 2.5 m/s)
                  </span>
                  <strong style={{ color: deliveryVelMs <= 2.5 ? "#10b981" : "#ef4444", fontSize: "0.95rem" }}>
                    {deliveryVelMs.toFixed(2)} m/s {deliveryVelMs <= 2.5 ? "✓ OK" : "⚠ High"}
                  </strong>
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <span style={{ color: "var(--muted)", display: "block", fontSize: "0.7rem" }}>Recommended Electric Motor Rating</span>
                  <strong style={{ color: "var(--navy)", fontSize: "1.05rem" }}>
                    {recommendedMotorKw} kW ({recommendedMotorHp} HP) @ 2900 RPM
                  </strong>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setPanelMotorKw(recommendedMotorKw);
                addItemToBom(
                  "FIRE PUMP",
                  `Horizontal Split Casing Fire Pump ${pumpFlowLpm} LPM @ ${pumpHeadM}m Head (${recommendedMotorKw} kW / ${recommendedMotorHp} HP)`,
                  1,
                  450
                );
              }}
              style={{
                marginTop: "1rem",
                width: "100%",
                padding: "0.55rem",
                backgroundColor: "var(--navy)",
                color: "#ffffff",
                borderRadius: "6px",
                border: 0,
                fontSize: "0.8rem",
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.4rem",
              }}
            >
              <Plus size={14} /> Add Pump &amp; Sync to Panel
            </button>
          </div>

          {/* Card 3: Control Panel & Switchgear */}
          <div
            style={{
              backgroundColor: "#ffffff",
              padding: "1.25rem",
              borderRadius: "12px",
              border: "1px solid var(--line)",
              boxShadow: "0 4px 12px rgba(11,19,43,0.04)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                <span style={{ padding: "0.4rem", backgroundColor: "#fef3c7", borderRadius: "6px", color: "#d97706" }}>
                  <Zap size={18} />
                </span>
                <div>
                  <h4 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 800, color: "var(--navy)" }}>
                    3. Motor Control Center &amp; Panel
                  </h4>
                  <span style={{ fontSize: "0.72rem", color: "var(--muted)" }}>IS:13947 / IEC 60947 (Switchgear Sizing)</span>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.72rem", color: "var(--muted)", fontWeight: 700, marginBottom: "0.25rem" }}>
                    Motor Power (kW)
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={250}
                    value={panelMotorKw}
                    onChange={(e) => setPanelMotorKw(Math.max(1, Number(e.target.value)))}
                    style={{ width: "100%", padding: "0.45rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.72rem", color: "var(--muted)", fontWeight: 700, marginBottom: "0.25rem" }}>
                    Starter Type
                  </label>
                  <select
                    value={starterType}
                    onChange={(e) => setStarterType(e.target.value as any)}
                    style={{ width: "100%", padding: "0.45rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem" }}
                  >
                    <option value="stardelta">Automatic Star-Delta</option>
                    <option value="dol">Direct-On-Line (DOL)</option>
                    <option value="softstarter">Microprocessor Soft Starter</option>
                  </select>
                </div>
              </div>

              {/* Output metric chips */}
              <div style={{ backgroundColor: "var(--surface-alt)", padding: "0.75rem", borderRadius: "8px", fontSize: "0.8rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                <div>
                  <span style={{ color: "var(--muted)", display: "block", fontSize: "0.7rem" }}>Full Load Amps (FLA)</span>
                  <strong style={{ color: "var(--brand)", fontSize: "0.95rem" }}>{motorFlaAmps.toFixed(1)} A @ 415V</strong>
                </div>
                <div>
                  <span style={{ color: "var(--muted)", display: "block", fontSize: "0.7rem" }}>Incomer MCCB Rating</span>
                  <strong style={{ color: "var(--navy)", fontSize: "0.95rem" }}>{mccbRatingAmps}A (35 kA Icu)</strong>
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <span style={{ color: "var(--muted)", display: "block", fontSize: "0.7rem" }}>Recommended 3.5C Armoured Power Cable</span>
                  <strong style={{ color: "#0d53c5", fontSize: "0.92rem" }}>{recommendedCableSqMm}</strong>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                addItemToBom(
                  "ELECTRICAL PANEL",
                  `Fire Pump Starter Panel ${panelMotorKw} kW (${starterType.toUpperCase()}) with ${mccbRatingAmps}A MCCB & Dual Busbar`,
                  1,
                  85
                )
              }
              style={{
                marginTop: "1rem",
                width: "100%",
                padding: "0.55rem",
                backgroundColor: "var(--navy)",
                color: "#ffffff",
                borderRadius: "6px",
                border: 0,
                fontSize: "0.8rem",
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.4rem",
              }}
            >
              <Plus size={14} /> Add Panel to BOM
            </button>
          </div>
        </div>
      </div>

      {/* COMPREHENSIVE PIPE & HOLLOW TUBE REFERENCE DIRECTORY */}
      <div style={{ padding: "1.5rem 2rem", borderTop: "1px solid var(--line)", backgroundColor: "#ffffff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem", flexWrap: "wrap", gap: "0.75rem" }}>
          <div>
            <h4 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "var(--navy)" }}>
              Steel Pipes &amp; Hollow Sections Standard Directory
            </h4>
            <span style={{ fontSize: "0.74rem", color: "var(--muted)" }}>
              Official standards: IS:1239 (Heavy, Medium, Light), IS:3589, ASME B36.10, and IS:4923
            </span>
          </div>
          <input
            type="text"
            placeholder="Search NB, designation, OD or app..."
            value={pipeSearchQuery}
            onChange={(e) => setPipeSearchQuery(e.target.value)}
            style={{ padding: "0.45rem 0.8rem", borderRadius: "6px", border: "1px solid var(--line)", fontSize: "0.82rem", minWidth: "240px" }}
          />
        </div>

        {/* Directory Tab Filters */}
        <div style={{ display: "flex", gap: "0.4rem", marginBottom: "1rem", overflowX: "auto", paddingBottom: "4px" }}>
          {[
            { id: "all", label: "All Pipes (45+)" },
            { id: "is1239_heavy", label: "IS 1239 Heavy (Class C)" },
            { id: "is1239_medium", label: "IS 1239 Medium (Class B)" },
            { id: "is1239_light", label: "IS 1239 Light (Class A)" },
            { id: "is3589_large", label: "IS 3589 Large Diameter" },
            { id: "asme_sch40", label: "ASME Sch 40" },
            { id: "asme_sch80", label: "ASME Sch 80" },
            { id: "hollow", label: "IS 4923 Hollow Sections (SHS/RHS)" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTableStandardFilter(tab.id as any)}
              style={{
                padding: "0.35rem 0.65rem",
                borderRadius: "6px",
                fontSize: "0.74rem",
                fontWeight: 700,
                border: "1px solid",
                borderColor: tableStandardFilter === tab.id ? "var(--brand)" : "#cbd5e1",
                backgroundColor: tableStandardFilter === tab.id ? "var(--brand)" : "#f8fafc",
                color: tableStandardFilter === tab.id ? "#ffffff" : "#334155",
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.15s ease",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Table Content */}
        <div style={{ overflowX: "auto" }}>
          {tableStandardFilter === "hollow" ? (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem", textAlign: "left" }}>
              <thead>
                <tr style={{ backgroundColor: "var(--surface-alt)", borderBottom: "2px solid var(--line)", color: "var(--navy)" }}>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Designation</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Type</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Width (mm)</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Height (mm)</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Wall (mm)</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Unit Weight</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Section Area</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Surface/m</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700, textAlign: "center" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredHollowSections.map((s, idx) => (
                  <tr key={s.designation} style={{ borderBottom: "1px solid var(--line)" }}>
                    <td style={{ padding: "0.65rem 0.85rem", fontWeight: 700, color: "var(--navy)" }}>
                      {s.designation}
                    </td>
                    <td style={{ padding: "0.65rem 0.85rem" }}>
                      <span style={{ fontSize: "0.7rem", fontWeight: 700, padding: "0.15rem 0.4rem", borderRadius: "4px", backgroundColor: s.type === "SHS" ? "#dbeafe" : "#fef3c7", color: s.type === "SHS" ? "#1e40af" : "#92400e" }}>
                        {s.type}
                      </span>
                    </td>
                    <td style={{ padding: "0.65rem 0.85rem" }}>{s.widthMm} mm</td>
                    <td style={{ padding: "0.65rem 0.85rem" }}>{s.heightMm} mm</td>
                    <td style={{ padding: "0.65rem 0.85rem" }}>{s.thicknessMm} mm</td>
                    <td style={{ padding: "0.65rem 0.85rem", fontWeight: 700, color: "var(--brand)" }}>
                      {s.weightKgM.toFixed(2)} kg/m
                    </td>
                    <td style={{ padding: "0.65rem 0.85rem" }}>{s.areaCm2.toFixed(2)} cm²</td>
                    <td style={{ padding: "0.65rem 0.85rem", color: "#64748b" }}>
                      {((2 * (s.widthMm + s.heightMm)) / 1000).toFixed(3)} m²/m
                    </td>
                    <td style={{ padding: "0.65rem 0.85rem", textAlign: "center" }}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProfile("profile");
                          setSelectedTubeIdx(idx);
                          setTubeMode("preset");
                          window.scrollTo({ top: 350, behavior: "smooth" });
                        }}
                        style={{
                          padding: "0.3rem 0.6rem",
                          borderRadius: "4px",
                          border: "1px solid var(--brand)",
                          backgroundColor: "rgba(200,24,29,0.08)",
                          color: "var(--brand)",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Load in 3D ↗
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem", textAlign: "left" }}>
              <thead>
                <tr style={{ backgroundColor: "var(--surface-alt)", borderBottom: "2px solid var(--line)", color: "var(--navy)" }}>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Nominal Size</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Standard Class</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>OD (mm)</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Wall (mm)</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Inside ID</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Empty (kg/m)</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Water (L/m)</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Filled (kg/m)</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700 }}>Application</th>
                  <th style={{ padding: "0.75rem 0.85rem", fontWeight: 700, textAlign: "center" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredDirectoryPipes.map((p) => (
                  <tr key={p.id} style={{ borderBottom: "1px solid var(--line)" }}>
                    <td style={{ padding: "0.65rem 0.85rem", fontWeight: 700, color: "var(--navy)" }}>
                      {p.nbMm} mm ({p.nbInches})
                    </td>
                    <td style={{ padding: "0.65rem 0.85rem" }}>
                      <span
                        style={{
                          fontSize: "0.68rem",
                          fontWeight: 700,
                          padding: "0.15rem 0.45rem",
                          borderRadius: "4px",
                          backgroundColor:
                            p.category === "is1239_heavy"
                              ? "rgba(200,24,29,0.12)"
                              : p.category === "is1239_medium"
                              ? "rgba(13,83,197,0.12)"
                              : p.category === "is1239_light"
                              ? "rgba(234,179,8,0.15)"
                              : "#f1f5f9",
                          color:
                            p.category === "is1239_heavy"
                              ? "var(--brand)"
                              : p.category === "is1239_medium"
                              ? "#0d53c5"
                              : p.category === "is1239_light"
                              ? "#b45309"
                              : "#334155",
                        }}
                      >
                        {p.classLabel}
                      </span>
                    </td>
                    <td style={{ padding: "0.65rem 0.85rem" }}>{p.odMm} mm</td>
                    <td style={{ padding: "0.65rem 0.85rem" }}>{p.thicknessMm} mm</td>
                    <td style={{ padding: "0.65rem 0.85rem", color: "#0284c7" }}>{p.idMm} mm</td>
                    <td style={{ padding: "0.65rem 0.85rem", fontWeight: 700, color: "var(--navy)" }}>{p.emptyKgM.toFixed(2)}</td>
                    <td style={{ padding: "0.65rem 0.85rem", color: "#0284c7" }}>{p.waterLitresM.toFixed(2)}</td>
                    <td style={{ padding: "0.65rem 0.85rem", fontWeight: 700, color: "#b91c1c" }}>{p.filledKgM.toFixed(2)}</td>
                    <td style={{ padding: "0.65rem 0.85rem", color: "var(--muted)", fontSize: "0.76rem" }}>{p.standardApp}</td>
                    <td style={{ padding: "0.65rem 0.85rem", textAlign: "center" }}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProfile("pipe");
                          setPipeStandardGroup(p.category);
                          setPipePresetId(p.id);
                          setPipeMode("preset");
                          window.scrollTo({ top: 350, behavior: "smooth" });
                        }}
                        style={{
                          padding: "0.3rem 0.6rem",
                          borderRadius: "4px",
                          border: "1px solid var(--brand)",
                          backgroundColor: "rgba(200,24,29,0.08)",
                          color: "var(--brand)",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Load in 3D ↗
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
