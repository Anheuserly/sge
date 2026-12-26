"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  Building2,
  CheckCircle2,
  Compass,
  Crosshair,
  ExternalLink,
  Layers,
  MapPin,
  Navigation,
  RotateCcw,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import ecosystemData from "@/lib/amcmep-ecosystem.json";

export interface EcosystemBusiness {
  id: string;
  slug: string;
  name: string;
  city: string;
  cityShort?: string;
  region?: string;
  lat: number;
  lng: number;
  business_type: string;
  category: string;
  brands: string[];
  verified: boolean;
  listings_count: number;
  clients_count?: number;
  logo_url: string | null;
  public_url: string;
}

const BUSINESSES = ecosystemData as EcosystemBusiness[];

type MapMode = "campus" | "geo" | "districts";

const DISTRICTS: Record<
  string,
  { color: string; hex: number; center: [number, number]; label: string }
> = {
  "Fire Safety": { color: "#DC2626", hex: 0xdc2626, center: [-22, -16], label: "Fire & Life Safety" },
  Electrical: { color: "#D97706", hex: 0xd97706, center: [0, -16], label: "Electrical & Power" },
  "Plumbing & Piping": { color: "#0891B2", hex: 0x0891b2, center: [22, -16], label: "Plumbing & Piping" },
  HVAC: { color: "#059669", hex: 0x059669, center: [-22, 14], label: "HVAC & Ventilation" },
  "ELV & Security": { color: "#7C3AED", hex: 0x7c3aed, center: [0, 14], label: "ELV, IT & Security" },
  "Interiors & Consulting": {
    color: "#2563EB",
    hex: 0x2563eb,
    center: [22, 14],
    label: "Interiors & Consulting",
  },
};

export interface StageTowerSpec {
  id: string;
  stageNum: number;
  code: string;
  title: string;
  subtitle: string;
  color: string;
  hex: number;
  x: number;
  z: number;
  width: number;
  depth: number;
  floors: number;
  floorHeight: number;
  crownType: "helipad" | "spire" | "chiller" | "solar" | "radar";
  isEmptyReserved?: boolean;
  businesses: EcosystemBusiness[];
}

const STAGE_SLOTS = [
  { id: "S1", stageNum: 1, code: "S1", title: "Developers & Owners", subtitle: "Stage 1 • Real Estate & Sponsors (Ready)", color: "#0EA5E9", hex: 0x0ea5e9, x: -34, z: 22, crownType: "helipad" as const },
  { id: "S2A", stageNum: 2, code: "S2A", title: "Architects & Consultants", subtitle: "Stage 2A • Design & MEP Engineering", color: "#2563EB", hex: 0x2563eb, x: -12, z: 22, crownType: "spire" as const },
  { id: "S2B", stageNum: 2, code: "S2B", title: "Turnkey Interiors & Fit-Out", subtitle: "Stage 2B • Commercial & Retail Fit-Out", color: "#3B82F6", hex: 0x3b82f6, x: 12, z: 22, crownType: "solar" as const },
  { id: "S3", stageNum: 3, code: "S3", title: "Plumbing, Piping & Water", subtitle: "Stage 3 • Pumps, Pipes & WTP/STP", color: "#0891B2", hex: 0x0891b2, x: 34, z: 22, crownType: "solar" as const },
  { id: "S4A", stageNum: 4, code: "S4A", title: "Electrical & Power Systems", subtitle: "Stage 4A • HT/LT Panels & Cabling", color: "#D97706", hex: 0xd97706, x: -30, z: -4, crownType: "solar" as const },
  { id: "S4B", stageNum: 4, code: "S4B", title: "ELV, BMS & Security", subtitle: "Stage 4B • Smart Automation & FAS", color: "#7C3AED", hex: 0x7c3aed, x: -10, z: -4, crownType: "radar" as const },
  { id: "S5A", stageNum: 5, code: "S5A", title: "Fire Suppression & Pumps", subtitle: "Stage 5A • Hydrants, Sprinklers & Gas", color: "#DC2626", hex: 0xdc2626, x: 10, z: -4, crownType: "helipad" as const },
  { id: "S5B", stageNum: 5, code: "S5B", title: "Fire Detection & Safety", subtitle: "Stage 5B • Alarms, Cabinets & Gear", color: "#EF4444", hex: 0xef4444, x: 30, z: -4, crownType: "spire" as const },
  { id: "S6", stageNum: 6, code: "S6", title: "HVAC & Ventilation", subtitle: "Stage 6 • Chillers, AHUs & Jet-Fans", color: "#059669", hex: 0x059669, x: -14, z: -28, crownType: "chiller" as const },
  { id: "S7", stageNum: 7, code: "S7", title: "AMC & Regional Hubs", subtitle: "Stage 7 • Pan-India O&M & FMC", color: "#0F766E", hex: 0x0f766e, x: 14, z: -28, crownType: "radar" as const },
];

const SKYBRIDGES: [string, string, number][] = [
  ["S1", "S2A", 2],
  ["S2A", "S2B", 3],
  ["S2B", "S3", 2],
  ["S4A", "S4B", 2],
  ["S5A", "S5B", 2],
  ["S6", "S7", 1],
];

function sortBusinessesForFloors(list: EcosystemBusiness[]): EcosystemBusiness[] {
  return [...list].sort(
    (a, b) =>
      Number(b.verified) - Number(a.verified) ||
      b.listings_count - a.listings_count ||
      (b.clients_count ?? 0) - (a.clients_count ?? 0) ||
      a.name.localeCompare(b.name)
  );
}

/** Smartly distributes partners across 10 architectural stage towers with real-world floor caps */
function buildStageTowers(items: EcosystemBusiness[]): StageTowerSpec[] {
  const used = new Set<string>();
  const take = (pred: (b: EcosystemBusiness) => boolean) => {
    const matched = sortBusinessesForFloors(items.filter((b) => !used.has(b.id) && pred(b)));
    matched.forEach((b) => used.add(b.id));
    return matched;
  };

  // Stage 7: Non-NCR Regional Hubs first so Pan-India hubs anchor the Regional Tower
  const regional = take((b) =>
    ["Mumbai", "West & South", "North & East"].includes(b.region || "")
  );
  const interiorsAll = take((b) => b.category === "Interiors & Consulting");
  const midInt = Math.ceil(interiorsAll.length / 2);
  const s2a = interiorsAll.slice(0, midInt);
  const s2b = interiorsAll.slice(midInt);

  const s3 = take((b) => b.category === "Plumbing & Piping");
  const s4a = take((b) => b.category === "Electrical");
  const s4b = take((b) => b.category === "ELV & Security");

  const fireAll = take((b) => b.category === "Fire Safety");
  const midFire = Math.ceil(fireAll.length / 2);
  const s5a = fireAll.slice(0, midFire);
  const s5b = fireAll.slice(midFire);

  const s6 = take((b) => b.category === "HVAC");
  // Any remaining go to S7
  const remaining = take(() => true);
  const s7 = [...regional, ...remaining];

  const buckets: Record<string, EcosystemBusiness[]> = {
    S1: [], // Reserved for Real Estate Developers & Project Owners
    S2A: s2a,
    S2B: s2b,
    S3: s3,
    S4A: s4a,
    S4B: s4b,
    S5A: s5a,
    S5B: s5b,
    S6: s6,
    S7: s7,
  };

  return STAGE_SLOTS.map((slot) => {
    const list = buckets[slot.id] || [];
    const isEmpty = list.length === 0;
    const suitesPerFloor = 4;
    const floors = isEmpty ? 4 : Math.min(6, Math.max(2, Math.ceil(list.length / suitesPerFloor)));
    return {
      ...slot,
      width: 11.5,
      depth: 11.5,
      floors,
      floorHeight: 3.1,
      isEmptyReserved: isEmpty,
      businesses: list,
    };
  });
}

const QUICK_COORDS: { label: string; lat: number; lng: number }[] = [
  { label: "Central Delhi", lat: 28.6139, lng: 77.209 },
  { label: "Okhla Ind.", lat: 28.5355, lng: 77.2732 },
  { label: "Noida Sec 63", lat: 28.6279, lng: 77.3812 },
  { label: "Gurugram", lat: 28.4595, lng: 77.0266 },
  { label: "Faridabad", lat: 28.4089, lng: 77.3178 },
  { label: "Mumbai", lat: 19.076, lng: 72.8777 },
  { label: "Bengaluru", lat: 12.9716, lng: 77.5946 },
];

const GEO_HUB_LABELS: { name: string; lat: number; lng: number; major?: boolean }[] = [
  { name: "NEW DELHI HUB", lat: 28.6139, lng: 77.209, major: true },
  { name: "NOIDA / GZB", lat: 28.6279, lng: 77.3812 },
  { name: "GURUGRAM", lat: 28.4595, lng: 77.0266 },
  { name: "FARIDABAD", lat: 28.4089, lng: 77.3178 },
  { name: "OKHLA IND.", lat: 28.5355, lng: 77.2732 },
  { name: "ROHINI / MUNDKA", lat: 28.7041, lng: 77.0825 },
  { name: "MUMBAI HUB", lat: 19.076, lng: 72.8777, major: true },
  { name: "BENGALURU / SOUTH", lat: 12.9716, lng: 77.5946, major: true },
  { name: "AHMEDABAD", lat: 23.0225, lng: 72.5714 },
  { name: "HIMACHAL / NORTH", lat: 31.1048, lng: 77.1734 },
  { name: "LUCKNOW / EAST", lat: 26.8467, lng: 80.9462 },
];

const ORIGIN_LAT = 28.6139;
const ORIGIN_LNG = 77.209;

export function projectLatLngToXZ(lat: number, lng: number): [number, number] {
  const dLat = lat - ORIGIN_LAT;
  const dLng = lng - ORIGIN_LNG;
  const distDeg = Math.hypot(dLat, dLng);
  if (distDeg < 0.0001) return [0, 0];
  if (distDeg <= 0.65) return [dLng * 56, -dLat * 56];
  const ncrEdge = 0.65 * 56;
  const extra = Math.log1p((distDeg - 0.65) * 1.15) * 8.5;
  const r = ncrEdge + extra;
  return [(dLng / distDeg) * r, (-dLat / distDeg) * r];
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

interface PlacedNode {
  biz: EcosystemBusiness;
  towerId?: string;
  floorNum?: number; // 1-indexed
  x: number;
  yBase: number;
  yTop: number;
  z: number;
  height: number;
}

function computeCampusPlacements(towers: StageTowerSpec[]): PlacedNode[] {
  const placed: PlacedNode[] = [];
  for (const t of towers) {
    if (t.isEmptyReserved) continue;
    const perFloor = Math.ceil(t.businesses.length / t.floors);
    t.businesses.forEach((biz, idx) => {
      const floorIdx = Math.min(t.floors - 1, Math.floor(idx / perFloor));
      const slotOnFloor = idx % perFloor;
      const cols = Math.min(2, perFloor);
      const rows = Math.ceil(perFloor / cols);
      const col = slotOnFloor % cols;
      const row = Math.floor(slotOnFloor / cols);
      const spanX = 5.4;
      const spanZ = 5.4;
      const ox = cols === 1 ? 0 : (col - (cols - 1) / 2) * (spanX / Math.max(1, cols - 1));
      const oz = rows === 1 ? 0 : (row - (rows - 1) / 2) * (spanZ / Math.max(1, rows - 1));
      const yBase = 0.7 + floorIdx * t.floorHeight;
      const suiteH = 1.65;
      placed.push({
        biz,
        towerId: t.id,
        floorNum: floorIdx + 1,
        x: t.x + ox,
        yBase,
        yTop: yBase + suiteH,
        z: t.z + oz,
        height: suiteH,
      });
    });
  }
  return placed;
}

function computeGeoOrDistrictLayout(items: EcosystemBusiness[], mode: "geo" | "districts"): PlacedNode[] {
  if (mode === "districts") {
    const byCat: Record<string, EcosystemBusiness[]> = {};
    for (const b of items) (byCat[b.category] ||= []).push(b);
    const placed: PlacedNode[] = [];
    for (const [cat, list] of Object.entries(byCat)) {
      const d = DISTRICTS[cat] || DISTRICTS["Interiors & Consulting"];
      const sorted = sortBusinessesForFloors(list);
      const cols = Math.max(2, Math.ceil(Math.sqrt(sorted.length * 1.25)));
      const spacing = 3.2;
      const rows = Math.ceil(sorted.length / cols);
      sorted.forEach((biz, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = d.center[0] + (col - (cols - 1) / 2) * spacing;
        const z = d.center[1] + (row - (rows - 1) / 2) * spacing;
        const height = 1.8 + Math.min(4.8, biz.listings_count * 0.2) + (biz.verified ? 1.0 : 0);
        placed.push({ biz, x, yBase: 0.32, yTop: height + 0.55, z, height });
      });
    }
    return placed;
  }

  const groups = new Map<string, EcosystemBusiness[]>();
  for (const b of items) {
    const key = `${b.lat.toFixed(3)},${b.lng.toFixed(3)}`;
    const arr = groups.get(key) || [];
    arr.push(b);
    groups.set(key, arr);
  }
  const placed: PlacedNode[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (const list of groups.values()) {
    const sorted = sortBusinessesForFloors(list);
    const [cx, cz] = projectLatLngToXZ(sorted[0].lat, sorted[0].lng);
    sorted.forEach((biz, idx) => {
      let x = cx;
      let z = cz;
      if (sorted.length > 1) {
        const radius = idx === 0 ? 0 : 2.35 * Math.sqrt(idx);
        const theta = idx * goldenAngle;
        x = cx + Math.cos(theta) * radius;
        z = cz + Math.sin(theta) * radius;
      }
      const height = 1.8 + Math.min(4.8, biz.listings_count * 0.2) + (biz.verified ? 1.0 : 0);
      placed.push({ biz, x, yBase: 0.32, yTop: height + 0.55, z, height });
    });
  }
  return placed;
}

export default function AmcMepIsometricMap() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [mapMode, setMapMode] = useState<MapMode>("campus");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [activeTowerId, setActiveTowerId] = useState<string>("All");
  const [activeFloor, setActiveFloor] = useState<number | "all">("all");
  const [selected, setSelected] = useState<EcosystemBusiness | null>(null);
  const [hovered, setHovered] = useState<EcosystemBusiness | null>(null);
  const [userCoord, setUserCoord] = useState<{ lat: number; lng: number; label: string } | null>(null);
  const [coordInput, setCoordInput] = useState("28.6139, 77.2090");
  const [radiusKm, setRadiusKm] = useState<number>(0);
  const [locating, setLocating] = useState(false);
  const [labels, setLabels] = useState<{ id: string; name: string; category: string; x: number; y: number }[]>([]);
  const [hubLabels, setHubLabels] = useState<{ name: string; x: number; y: number; sub?: string; color?: string; empty?: boolean }[]>([]);

  const focusTargetRef = useRef<((biz: EcosystemBusiness) => void) | null>(null);
  const focusTowerRef = useRef<((towerId: string) => void) | null>(null);
  const focusCoordRef = useRef<((lat: number, lng: number) => void) | null>(null);
  const resetViewRef = useRef<(() => void) | null>(null);

  const stageTowers = useMemo(() => buildStageTowers(BUSINESSES), []);
  const bizPlacementMeta = useMemo(() => {
    const map = new Map<string, { towerId: string; floorNum: number }>();
    const campusNodes = computeCampusPlacements(stageTowers);
    for (const n of campusNodes) {
      if (n.towerId && n.floorNum) map.set(n.biz.id, { towerId: n.towerId, floorNum: n.floorNum });
    }
    return map;
  }, [stageTowers]);

  const enrichedList = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = BUSINESSES.map((b) => ({
      biz: b,
      meta: bizPlacementMeta.get(b.id),
      distKm: userCoord ? haversineKm(userCoord.lat, userCoord.lng, b.lat, b.lng) : null,
    })).filter(({ biz, meta, distKm }) => {
      if (activeCategory !== "All" && biz.category !== activeCategory) return false;
      if (mapMode === "campus") {
        if (activeTowerId !== "All" && meta?.towerId !== activeTowerId) return false;
        if (activeFloor !== "all" && meta?.floorNum !== activeFloor) return false;
      }
      if (userCoord && radiusKm > 0 && distKm !== null && distKm > radiusKm) return false;
      if (!q) return true;
      return (
        biz.name.toLowerCase().includes(q) ||
        biz.city.toLowerCase().includes(q) ||
        (biz.cityShort || "").toLowerCase().includes(q) ||
        (biz.region || "").toLowerCase().includes(q) ||
        biz.category.toLowerCase().includes(q) ||
        biz.brands.some((br) => br.toLowerCase().includes(q))
      );
    });

    if (userCoord && mapMode === "geo") {
      list.sort((a, b) => (a.distKm ?? 99999) - (b.distKm ?? 99999));
    }
    return list;
  }, [search, activeCategory, activeTowerId, activeFloor, mapMode, userCoord, radiusKm, bizPlacementMeta]);

  const placedAll = useMemo(() => {
    if (mapMode === "campus") return computeCampusPlacements(stageTowers);
    return computeGeoOrDistrictLayout(BUSINESSES, mapMode);
  }, [mapMode, stageTowers]);

  const visibleIds = useMemo(() => new Set(enrichedList.map((e) => e.biz.id)), [enrichedList]);

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        setUserCoord({ lat, lng, label: "Your GPS Location" });
        setCoordInput(`${lat}, ${lng}`);
        setMapMode("geo");
        setLocating(false);
        setTimeout(() => focusCoordRef.current?.(lat, lng), 80);
      },
      () => {
        setLocating(false);
        setUserCoord({ lat: 28.6139, lng: 77.209, label: "Delhi NCR Center" });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleApplyCoord = (latVal?: number, lngVal?: number, labelVal?: string) => {
    if (typeof latVal === "number" && typeof lngVal === "number") {
      setUserCoord({ lat: latVal, lng: lngVal, label: labelVal || `${latVal}, ${lngVal}` });
      setCoordInput(`${latVal}, ${lngVal}`);
      setMapMode("geo");
      setTimeout(() => focusCoordRef.current?.(latVal, lngVal), 80);
      return;
    }
    const parts = coordInput.split(",").map((p) => parseFloat(p.trim()));
    if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
      setUserCoord({ lat: parts[0], lng: parts[1], label: "Target Coordinate" });
      setMapMode("geo");
      setTimeout(() => focusCoordRef.current?.(parts[0], parts[1]), 80);
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 680;
    const aspect = width / height;
    const frustum = mapMode === "campus" ? 64 : mapMode === "geo" ? 72 : 42;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbeafe);
    scene.fog = new THREE.FogExp2(0xdbeafe, 0.0016);

    const camera = new THREE.OrthographicCamera(
      (-frustum * aspect) / 2,
      (frustum * aspect) / 2,
      frustum / 2,
      -frustum / 2,
      0.1,
      500
    );
    camera.position.set(66, 56, 66);
    camera.lookAt(0, 4, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2.25;
    controls.minPolarAngle = 0.35;
    controls.minZoom = 0.55;
    controls.maxZoom = 5.0;

    // Bright Architectural Studio Lighting
    scene.add(new THREE.HemisphereLight(0xf0f9ff, 0xcbd5e1, 0.98));
    const dirLight = new THREE.DirectionalLight(0xfffbeb, 2.05);
    dirLight.position.set(55, 90, 48);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(2048, 2048);
    dirLight.shadow.camera.left = -80;
    dirLight.shadow.camera.right = 80;
    dirLight.shadow.camera.top = 80;
    dirLight.shadow.camera.bottom = -80;
    scene.add(dirLight);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(340, 340),
      new THREE.MeshStandardMaterial({ color: 0xeef2f6, roughness: 0.92, metalness: 0.05 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = true;
    scene.add(ground);

    const grid = new THREE.GridHelper(240, 80, 0xcbd5e1, 0xe2e8f0);
    scene.add(grid);

    const interactiveMeshes: THREE.Mesh[] = [];
    const nodeMap = new Map<string, { mesh: THREE.Mesh; beacon: THREE.Mesh; node: PlacedNode }>();
    const plinthMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });

    if (mapMode === "campus") {
      // Master-Planned Architectural Campus Ground Podium & Boulevards
      const campusSlab = new THREE.Mesh(
        new THREE.BoxGeometry(92, 0.25, 76),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 })
      );
      campusSlab.position.set(0, 0.08, -2);
      campusSlab.receiveShadow = true;
      scene.add(campusSlab);

      const plazaMat = new THREE.MeshStandardMaterial({ color: 0xdcfce7, roughness: 0.85 });
      const centralPark = new THREE.Mesh(new THREE.BoxGeometry(52, 0.3, 10), plazaMat);
      centralPark.position.set(0, 0.14, 9);
      scene.add(centralPark);

      // Build each of the 10 Architectural Stage Towers with Floor Slabs, Glass Curtain Walls & MEP Crowns
      const towerMap = new Map<string, StageTowerSpec>();
      for (const t of stageTowers) {
        towerMap.set(t.id, t);
        const isTowerActive = activeTowerId === "All" || activeTowerId === t.id;
        const towerOpacity = isTowerActive ? 1 : 0.22;

        // Tower Podium Base
        const podium = new THREE.Mesh(
          new THREE.BoxGeometry(t.width + 2.4, 0.65, t.depth + 2.4),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5, transparent: !isTowerActive, opacity: towerOpacity })
        );
        podium.position.set(t.x, 0.35, t.z);
        podium.receiveShadow = true;
        scene.add(podium);

        // Central Elevator / MEP Core Shaft
        const totalH = t.floors * t.floorHeight;
        const core = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, totalH, 2.2),
          new THREE.MeshStandardMaterial({
            color: t.isEmptyReserved ? 0xbae6fd : 0x94a3b8,
            roughness: 0.4,
            transparent: true,
            opacity: isTowerActive ? 0.55 : 0.15,
          })
        );
        core.position.set(t.x, 0.68 + totalH / 2, t.z);
        scene.add(core);

        // Individual Floor Slabs + Architectural Glass Curtain Walls
        for (let f = 1; f <= t.floors; f++) {
          const floorY = 0.68 + (f - 1) * t.floorHeight;
          const isUpperHidden = activeFloor !== "all" && f > activeFloor;
          const slabMat = new THREE.MeshStandardMaterial({
            color: activeFloor === f ? t.hex : 0xf8fafc,
            roughness: 0.45,
            transparent: isUpperHidden || !isTowerActive,
            opacity: isUpperHidden ? 0.12 : towerOpacity,
          });
          const slab = new THREE.Mesh(new THREE.BoxGeometry(t.width, 0.22, t.depth), slabMat);
          slab.position.set(t.x, floorY, t.z);
          slab.receiveShadow = true;
          scene.add(slab);

          // Glass Curtain Wall Envelope
          const glassGeo = new THREE.BoxGeometry(t.width - 0.3, t.floorHeight - 0.28, t.depth - 0.3);
          const glassMat = new THREE.MeshPhysicalMaterial({
            color: t.isEmptyReserved ? 0x7dd3fc : t.hex,
            transparent: true,
            opacity: isUpperHidden ? 0.04 : !isTowerActive ? 0.06 : t.isEmptyReserved ? 0.24 : 0.14,
            roughness: 0.15,
            metalness: 0.1,
          });
          const glass = new THREE.Mesh(glassGeo, glassMat);
          glass.position.set(t.x, floorY + t.floorHeight / 2, t.z);
          scene.add(glass);

          // Crisp Architectural Floor Edge Frame
          const edgeLine = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(t.width, 0.22, t.depth)),
            new THREE.LineBasicMaterial({
              color: t.hex,
              transparent: true,
              opacity: isUpperHidden ? 0.15 : isTowerActive ? 0.65 : 0.18,
            })
          );
          edgeLine.position.copy(slab.position);
          scene.add(edgeLine);
        }

        // Roof Slab & Architectural MEP Crown (Helipad / Spire / Chiller / Solar / Radar)
        const roofY = 0.68 + totalH;
        const roof = new THREE.Mesh(
          new THREE.BoxGeometry(t.width + 0.4, 0.35, t.depth + 0.4),
          new THREE.MeshStandardMaterial({
            color: 0xe2e8f0,
            roughness: 0.5,
            transparent: activeFloor !== "all" || !isTowerActive,
            opacity: activeFloor !== "all" ? 0.12 : towerOpacity,
          })
        );
        roof.position.set(t.x, roofY, t.z);
        scene.add(roof);

        if (activeFloor === "all" && isTowerActive) {
          if (t.crownType === "helipad") {
            const pad = new THREE.Mesh(
              new THREE.CylinderGeometry(3.2, 3.2, 0.2, 24),
              new THREE.MeshStandardMaterial({ color: 0x334155 })
            );
            pad.position.set(t.x, roofY + 0.28, t.z);
            scene.add(pad);
          } else if (t.crownType === "spire") {
            const spire = new THREE.Mesh(
              new THREE.ConeGeometry(0.45, 5.2, 8),
              new THREE.MeshStandardMaterial({ color: t.hex, metalness: 0.6, roughness: 0.2 })
            );
            spire.position.set(t.x, roofY + 2.7, t.z);
            scene.add(spire);
          } else if (t.crownType === "chiller") {
            const chiller = new THREE.Mesh(
              new THREE.BoxGeometry(4.5, 1.8, 3.0),
              new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.4 })
            );
            chiller.position.set(t.x, roofY + 1.1, t.z);
            scene.add(chiller);
          } else if (t.crownType === "radar") {
            const mast = new THREE.Mesh(
              new THREE.CylinderGeometry(0.25, 0.4, 3.5, 8),
              new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7 })
            );
            mast.position.set(t.x, roofY + 1.8, t.z);
            scene.add(mast);
          } else {
            const solar = new THREE.Mesh(
              new THREE.BoxGeometry(6.5, 0.2, 4.5),
              new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.5, roughness: 0.2 })
            );
            solar.position.set(t.x, roofY + 0.45, t.z);
            solar.rotation.x = 0.2;
            scene.add(solar);
          }
        }
      }

      // Elevated Glass Skybridges between Stage Towers
      for (const [idA, idB, flr] of SKYBRIDGES) {
        const a = towerMap.get(idA);
        const b = towerMap.get(idB);
        if (!a || !b) continue;
        const y = 0.68 + (flr - 0.5) * a.floorHeight;
        const len = Math.hypot(b.x - a.x, b.z - a.z) - a.width;
        if (len <= 0.5) continue;
        const bridge = new THREE.Mesh(
          new THREE.BoxGeometry(len, 1.3, 2.2),
          new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, roughness: 0.1 })
        );
        bridge.position.set((a.x + b.x) / 2, y, (a.z + b.z) / 2);
        scene.add(bridge);
      }

      // Partner Suite Pods Inside Each Floor
      for (const node of placedAll) {
        const d = DISTRICTS[node.biz.category] || DISTRICTS["Interiors & Consulting"];
        const podMat = new THREE.MeshStandardMaterial({
          color: node.biz.verified ? d.hex : 0x64748b,
          roughness: 0.25,
          metalness: 0.35,
          emissive: d.hex,
          emissiveIntensity: node.biz.verified ? 0.2 : 0.05,
        });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(2.1, node.height, 2.1), podMat);
        mesh.position.set(node.x, node.yBase + node.height / 2, node.z);
        mesh.castShadow = true;
        mesh.userData = { biz: node.biz, node };
        scene.add(mesh);
        interactiveMeshes.push(mesh);

        const beacon = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.32, 0.24, 6),
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: node.biz.verified ? 0xfacc15 : d.hex,
            emissiveIntensity: node.biz.verified ? 0.85 : 0.3,
          })
        );
        beacon.position.set(node.x, node.yBase + node.height + 0.16, node.z);
        scene.add(beacon);
        nodeMap.set(node.biz.id, { mesh, beacon, node });
      }
    } else {
      // Geo Coordinates or MEP Districts Mode
      if (mapMode === "geo") {
        for (const r of [14, 28, 42, 58]) {
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(r - 0.16, r + 0.16, 96),
            new THREE.MeshBasicMaterial({
              color: r === 42 ? 0x3b82f6 : 0x94a3b8,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: r === 42 ? 0.35 : 0.28,
            })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.y = 0.03;
          scene.add(ring);
        }
        const river = new THREE.Mesh(
          new THREE.BoxGeometry(2.6, 0.12, 72),
          new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.25, metalness: 0.1 })
        );
        river.position.set(5.5, 0.02, 0);
        river.rotation.y = 0.14;
        scene.add(river);
        const roadMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.8 });
        const nsRoad = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 130), roadMat);
        nsRoad.position.y = 0.02;
        scene.add(nsRoad);
        const ewRoad = new THREE.Mesh(new THREE.BoxGeometry(130, 0.08, 1.4), roadMat);
        ewRoad.position.y = 0.02;
        scene.add(ewRoad);
      } else {
        for (const [, d] of Object.entries(DISTRICTS)) {
          const padGeo = new THREE.BoxGeometry(20, 0.35, 23.5);
          const pad = new THREE.Mesh(padGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
          pad.position.set(d.center[0], 0.15, d.center[1]);
          pad.receiveShadow = true;
          scene.add(pad);
          const line = new THREE.LineSegments(
            new THREE.EdgesGeometry(padGeo),
            new THREE.LineBasicMaterial({ color: d.hex, transparent: true, opacity: 0.85 })
          );
          line.position.copy(pad.position);
          scene.add(line);
        }
      }

      for (const node of placedAll) {
        const d = DISTRICTS[node.biz.category] || DISTRICTS["Interiors & Consulting"];
        const baseW = node.biz.verified ? 1.8 : 1.45;
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(baseW + 0.45, 0.32, baseW + 0.45), plinthMat);
        plinth.position.set(node.x, 0.16, node.z);
        scene.add(plinth);
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(baseW, node.height, baseW),
          new THREE.MeshStandardMaterial({
            color: node.biz.verified ? d.hex : 0x64748b,
            roughness: 0.28,
            metalness: 0.35,
            emissive: d.hex,
            emissiveIntensity: node.biz.verified ? 0.12 : 0.03,
          })
        );
        mesh.position.set(node.x, 0.32 + node.height / 2, node.z);
        mesh.castShadow = true;
        mesh.userData = { biz: node.biz, node };
        scene.add(mesh);
        interactiveMeshes.push(mesh);

        const beacon = new THREE.Mesh(
          new THREE.CylinderGeometry(0.26, 0.4, 0.32, 6),
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: node.biz.verified ? 0xfacc15 : d.hex,
            emissiveIntensity: node.biz.verified ? 0.75 : 0.25,
          })
        );
        beacon.position.set(node.x, 0.32 + node.height + 0.2, node.z);
        scene.add(beacon);
        nodeMap.set(node.biz.id, { mesh, beacon, node });
      }
    }

    let gpsRing: THREE.Mesh | null = null;
    if (userCoord && mapMode === "geo") {
      const [ux, uz] = projectLatLngToXZ(userCoord.lat, userCoord.lng);
      const gpsGroup = new THREE.Group();
      gpsGroup.position.set(ux, 0, uz);
      const pinMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.6 });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.2, 16), pinMat);
      cone.rotation.x = Math.PI;
      cone.position.y = 2.4;
      gpsGroup.add(cone);
      const head = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 16), pinMat);
      head.position.y = 4.1;
      gpsGroup.add(head);
      gpsRing = new THREE.Mesh(
        new THREE.RingGeometry(1.6, 2.2, 48),
        new THREE.MeshBasicMaterial({ color: 0x06b6d4, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
      );
      gpsRing.rotation.x = -Math.PI / 2;
      gpsRing.position.y = 0.08;
      gpsGroup.add(gpsRing);
      scene.add(gpsGroup);
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredId: string | null = null;
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        const biz = hits[0].object.userData.biz as EcosystemBusiness;
        if (hoveredId !== biz.id) {
          hoveredId = biz.id;
          setHovered(biz);
          renderer.domElement.style.cursor = "pointer";
        }
      } else if (hoveredId !== null) {
        hoveredId = null;
        setHovered(null);
        renderer.domElement.style.cursor = "grab";
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        const biz = hits[0].object.userData.biz as EcosystemBusiness;
        const entry = nodeMap.get(biz.id);
        if (entry) controls.target.set(entry.node.x, entry.node.yBase + 1.5, entry.node.z);
        setSelected(biz);
      }
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    focusTargetRef.current = (biz: EcosystemBusiness) => {
      const entry = nodeMap.get(biz.id);
      if (!entry) return;
      controls.target.set(entry.node.x, entry.node.yBase + 1.2, entry.node.z);
      camera.position.set(entry.node.x + 34, entry.node.yBase + 32, entry.node.z + 34);
      camera.zoom = 2.4;
      camera.updateProjectionMatrix();
      setSelected(biz);
    };

    focusTowerRef.current = (towerId: string) => {
      if (towerId === "All") {
        controls.target.set(0, 4, 0);
        camera.position.set(66, 56, 66);
        camera.zoom = 1;
        camera.updateProjectionMatrix();
        return;
      }
      const t = stageTowers.find((x) => x.id === towerId);
      if (!t) return;
      controls.target.set(t.x, (t.floors * t.floorHeight) / 2, t.z);
      camera.position.set(t.x + 34, 34, t.z + 34);
      camera.zoom = 1.9;
      camera.updateProjectionMatrix();
    };

    focusCoordRef.current = (lat: number, lng: number) => {
      const [tx, tz] = projectLatLngToXZ(lat, lng);
      controls.target.set(tx, 0.5, tz);
      camera.position.set(tx + 42, 42, tz + 42);
      camera.zoom = 1.9;
      camera.updateProjectionMatrix();
    };

    resetViewRef.current = () => {
      controls.target.set(0, 4, 0);
      camera.position.set(66, 56, 66);
      camera.zoom = 1;
      camera.updateProjectionMatrix();
      setSelected(null);
      setActiveTowerId("All");
      setActiveFloor("all");
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      const asp = w / h;
      camera.left = (-frustum * asp) / 2;
      camera.right = (frustum * asp) / 2;
      camera.top = frustum / 2;
      camera.bottom = -frustum / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    let frame = 0;
    const projVec = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();

      for (const [id, entry] of nodeMap.entries()) {
        const isVis = visibleIds.has(id);
        const isHov = hoveredId === id;
        const mat = entry.mesh.material as THREE.MeshStandardMaterial;
        mat.opacity = isVis ? 1 : 0.1;
        mat.transparent = !isVis;
        entry.mesh.scale.y = isHov ? 1.18 : 1.0;
        entry.beacon.rotation.y += 0.02;
      }

      if (gpsRing) {
        const s = 1 + 0.45 * ((Math.sin(frame * 0.06) + 1) / 2);
        gpsRing.scale.set(s, s, 1);
      }

      renderer.render(scene, camera);

      frame++;
      if (frame % 3 === 0 && container) {
        const w = container.clientWidth;
        const h = container.clientHeight;
        const nextLabels: typeof labels = [];
        for (const node of placedAll) {
          if (!visibleIds.has(node.biz.id)) continue;
          const showLabel =
            camera.zoom >= 1.75 ||
            search.trim().length > 0 ||
            activeCategory !== "All" ||
            (mapMode === "campus" && (activeTowerId !== "All" || activeFloor !== "all")) ||
            hoveredId === node.biz.id ||
            selected?.id === node.biz.id ||
            (mapMode !== "campus" && node.biz.listings_count >= 14);
          if (!showLabel) continue;
          projVec.set(node.x, node.yTop + 0.4, node.z);
          projVec.project(camera);
          const sx = (projVec.x * 0.5 + 0.5) * w;
          const sy = (-projVec.y * 0.5 + 0.5) * h;
          if (sx >= 24 && sx <= w - 24 && sy >= 24 && sy <= h - 24) {
            nextLabels.push({ id: node.biz.id, name: node.biz.name, category: node.biz.category, x: sx, y: sy });
          }
        }
        setLabels(nextLabels.slice(0, 28));

        if (mapMode === "campus") {
          const nextTowers: typeof hubLabels = [];
          for (const t of stageTowers) {
            projVec.set(t.x, 0.9 + t.floors * t.floorHeight + 2.8, t.z);
            projVec.project(camera);
            const sx = (projVec.x * 0.5 + 0.5) * w;
            const sy = (-projVec.y * 0.5 + 0.5) * h;
            if (sx >= 30 && sx <= w - 30 && sy >= 20 && sy <= h - 20) {
              nextTowers.push({
                name: `${t.code}: ${t.title}`,
                sub: t.isEmptyReserved ? "Open for Developers" : `${t.businesses.length} Partners • ${t.floors}F`,
                color: t.color,
                empty: t.isEmptyReserved,
                x: sx,
                y: sy,
              });
            }
          }
          setHubLabels(nextTowers);
        } else if (mapMode === "geo") {
          const nextHubs: typeof hubLabels = [];
          for (const hub of GEO_HUB_LABELS) {
            const [hx, hz] = projectLatLngToXZ(hub.lat, hub.lng);
            projVec.set(hx, 0.4, hz);
            projVec.project(camera);
            const sx = (projVec.x * 0.5 + 0.5) * w;
            const sy = (-projVec.y * 0.5 + 0.5) * h;
            if (sx >= 30 && sx <= w - 30 && sy >= 20 && sy <= h - 20) {
              nextHubs.push({ name: hub.name, x: sx, y: sy });
            }
          }
          setHubLabels(nextHubs);
        } else {
          setHubLabels([]);
        }
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [placedAll, visibleIds, search, activeCategory, activeTowerId, activeFloor, mapMode, userCoord, selected?.id, stageTowers]);

  const activeInspect = hovered || selected;
  const activeInspectMeta = activeInspect ? bizPlacementMeta.get(activeInspect.id) : undefined;
  const activeDist =
    activeInspect && userCoord
      ? haversineKm(userCoord.lat, userCoord.lng, activeInspect.lat, activeInspect.lng)
      : null;

  const selectedTowerObj = stageTowers.find((t) => t.id === activeTowerId);

  return (
    <div style={{ background: "#f1f5f9", color: "#0f172a", minHeight: "calc(100vh - 68px)" }}>
      {/* Top Header, Search & Mode Switcher */}
      <div
        style={{
          borderBottom: "1px solid #cbd5e1",
          background: "#ffffff",
          padding: "0.85rem 1.5rem",
          boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
        }}
      >
        <div
          className="container"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.8rem",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: "0.74rem",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#0284c7",
              }}
            >
              <Sparkles size={14} /> AMC MEP 24 x 7 One &bull; 3D Architectural Tower Campus &amp; Geo Map
            </div>
            <h1 style={{ margin: "0.15rem 0 0", fontSize: "1.32rem", fontWeight: 800, color: "#0f172a" }}>
              {BUSINESSES.length} Verified Partners across {stageTowers.length} Stage Towers
            </h1>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
            <div style={{ position: "relative", minWidth: "230px" }}>
              <Search
                size={15}
                style={{ position: "absolute", left: "11px", top: "50%", transform: "translateY(-50%)", color: "#64748b" }}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search business, brand, city..."
                aria-label="Search AMC MEP businesses"
                style={{
                  width: "100%",
                  padding: "0.48rem 2rem 0.48rem 2.15rem",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  background: "#f8fafc",
                  color: "#0f172a",
                  fontSize: "0.85rem",
                }}
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  style={{
                    position: "absolute",
                    right: "8px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "transparent",
                    border: 0,
                    color: "#64748b",
                    cursor: "pointer",
                  }}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div
              style={{
                display: "inline-flex",
                background: "#f1f5f9",
                padding: "3px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
              }}
            >
              {(
                [
                  ["campus", "Stage Towers"],
                  ["geo", "Geo Coordinates"],
                  ["districts", "MEP Districts"],
                ] as [MapMode, string][]
              ).map(([m, label]) => (
                <button
                  key={m}
                  onClick={() => setMapMode(m)}
                  style={{
                    padding: "0.35rem 0.7rem",
                    borderRadius: "6px",
                    border: 0,
                    background: mapMode === m ? "#0284c7" : "transparent",
                    color: mapMode === m ? "#fff" : "#334155",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              onClick={() => resetViewRef.current?.()}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                padding: "0.48rem 0.8rem",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                color: "#0f172a",
                fontSize: "0.8rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>

        {/* Context Bar: Stage Towers & Floor Slicer OR Geo Coordinate Locator */}
        {mapMode === "campus" ? (
          <div
            className="container"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "0.4rem",
              marginTop: "0.65rem",
              paddingTop: "0.6rem",
              borderTop: "1px solid #f1f5f9",
            }}
          >
            <button
              onClick={() => {
                setActiveTowerId("All");
                setActiveFloor("all");
                focusTowerRef.current?.("All");
              }}
              style={{
                padding: "0.3rem 0.65rem",
                borderRadius: "7px",
                border: activeTowerId === "All" ? "1px solid #0284c7" : "1px solid #cbd5e1",
                background: activeTowerId === "All" ? "#e0f2fe" : "#ffffff",
                color: activeTowerId === "All" ? "#0369a1" : "#334155",
                fontSize: "0.76rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              All {stageTowers.length} Towers
            </button>

            {stageTowers.map((t) => {
              const active = activeTowerId === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setActiveTowerId(t.id);
                    setActiveFloor("all");
                    focusTowerRef.current?.(t.id);
                  }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                    padding: "0.3rem 0.6rem",
                    borderRadius: "7px",
                    border: active ? `1.5px solid ${t.color}` : "1px solid #e2e8f0",
                    background: active ? "#f8fafc" : "#ffffff",
                    color: "#0f172a",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <span style={{ width: "8px", height: "8px", borderRadius: "2px", background: t.color }} />
                  <span>{t.code}</span>
                  <span style={{ color: "#64748b", fontWeight: 600 }}>
                    {t.isEmptyReserved ? "(Open)" : `(${t.businesses.length})`}
                  </span>
                </button>
              );
            })}

            {/* Floor Slicer */}
            <div style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: "0.28rem" }}>
              <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "#475569" }}>Floor:</span>
              <button
                onClick={() => setActiveFloor("all")}
                style={{
                  padding: "0.24rem 0.5rem",
                  borderRadius: "6px",
                  border: activeFloor === "all" ? "1px solid #0284c7" : "1px solid #cbd5e1",
                  background: activeFloor === "all" ? "#0284c7" : "#fff",
                  color: activeFloor === "all" ? "#fff" : "#334155",
                  fontSize: "0.73rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                All
              </button>
              {Array.from({ length: selectedTowerObj ? selectedTowerObj.floors : 6 }, (_, i) => i + 1).map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFloor(f)}
                  style={{
                    padding: "0.24rem 0.48rem",
                    borderRadius: "6px",
                    border: activeFloor === f ? "1px solid #0284c7" : "1px solid #cbd5e1",
                    background: activeFloor === f ? "#0284c7" : "#fff",
                    color: activeFloor === f ? "#fff" : "#334155",
                    fontSize: "0.73rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  F{f}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            className="container"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "0.5rem",
              marginTop: "0.65rem",
              paddingTop: "0.6rem",
              borderTop: "1px solid #f1f5f9",
            }}
          >
            <button
              onClick={handleLocateMe}
              disabled={locating}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                padding: "0.36rem 0.72rem",
                borderRadius: "8px",
                border: "1px solid #0284c7",
                background: "#e0f2fe",
                color: "#0369a1",
                fontSize: "0.78rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <Crosshair size={14} /> {locating ? "Locating..." : "Locate Me (GPS)"}
            </button>

            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
              <input
                type="text"
                value={coordInput}
                onChange={(e) => setCoordInput(e.target.value)}
                placeholder="Lat, Lng"
                aria-label="Target Latitude and Longitude"
                style={{
                  width: "145px",
                  padding: "0.34rem 0.52rem",
                  borderRadius: "7px",
                  border: "1px solid #cbd5e1",
                  background: "#f8fafc",
                  color: "#0f172a",
                  fontSize: "0.76rem",
                  fontFamily: "monospace",
                }}
              />
              <button
                onClick={() => handleApplyCoord()}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.25rem",
                  padding: "0.34rem 0.62rem",
                  borderRadius: "7px",
                  border: "1px solid #cbd5e1",
                  background: "#0f172a",
                  color: "#fff",
                  fontSize: "0.76rem",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <Navigation size={12} /> Go
              </button>
            </div>

            {userCoord && (
              <select
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                aria-label="Radius filter"
                style={{
                  padding: "0.34rem 0.48rem",
                  borderRadius: "7px",
                  border: "1px solid #0284c7",
                  background: "#ffffff",
                  color: "#0369a1",
                  fontSize: "0.76rem",
                  fontWeight: 600,
                }}
              >
                <option value={0}>Any Distance</option>
                <option value={10}>Within 10 km</option>
                <option value={25}>Within 25 km</option>
                <option value={50}>Within 50 km</option>
                <option value={250}>Within 250 km</option>
              </select>
            )}

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", alignItems: "center" }}>
              <span style={{ fontSize: "0.73rem", color: "#64748b", fontWeight: 600 }}>Hubs:</span>
              {QUICK_COORDS.map((q) => (
                <button
                  key={q.label}
                  onClick={() => handleApplyCoord(q.lat, q.lng, q.label)}
                  style={{
                    padding: "0.24rem 0.52rem",
                    borderRadius: "999px",
                    border: "1px solid #e2e8f0",
                    background: "#f8fafc",
                    color: "#334155",
                    fontSize: "0.73rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Split: 3D Architectural Viewport + Partner Directory */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) 360px",
          height: "calc(100vh - 205px)",
          minHeight: "560px",
        }}
      >
        {/* 3D Isometric Viewport */}
        <div style={{ position: "relative", overflow: "hidden", background: "#dbeafe" }}>
          <div ref={mountRef} style={{ width: "100%", height: "100%" }} />

          {/* Floating Tower / Hub Labels & Partner Nameplates */}
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
            {hubLabels.map((hb) => (
              <div
                key={hb.name}
                style={{
                  position: "absolute",
                  left: `${hb.x}px`,
                  top: `${hb.y}px`,
                  transform: "translate(-50%, -50%)",
                  background: hb.empty ? "rgba(224, 242, 254, 0.94)" : "rgba(255, 255, 255, 0.92)",
                  color: "#0f172a",
                  border: `1.5px solid ${hb.color || "#0284c7"}`,
                  borderRadius: "8px",
                  padding: "3px 8px",
                  fontSize: "10px",
                  fontWeight: 800,
                  textAlign: "center",
                  whiteSpace: "nowrap",
                  boxShadow: "0 4px 12px rgba(15,23,42,0.12)",
                }}
              >
                <div>{hb.name}</div>
                {hb.sub && <div style={{ fontSize: "9px", fontWeight: 600, color: "#475569" }}>{hb.sub}</div>}
              </div>
            ))}

            {labels.map((lb) => {
              const d = DISTRICTS[lb.category] || DISTRICTS["Interiors & Consulting"];
              return (
                <div
                  key={lb.id}
                  style={{
                    position: "absolute",
                    left: `${lb.x}px`,
                    top: `${lb.y}px`,
                    transform: "translate(-50%, -100%)",
                    background: "rgba(255, 255, 255, 0.95)",
                    border: `1.5px solid ${d.color}`,
                    borderRadius: "6px",
                    padding: "2px 7px",
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "#0f172a",
                    whiteSpace: "nowrap",
                    boxShadow: "0 4px 12px rgba(15,23,42,0.14)",
                  }}
                >
                  {lb.name}
                </div>
              );
            })}
          </div>

          {/* Mode Badge */}
          <div
            style={{
              position: "absolute",
              top: "14px",
              right: "14px",
              background: "rgba(255, 255, 255, 0.92)",
              border: "1px solid #cbd5e1",
              borderRadius: "10px",
              padding: "0.42rem 0.7rem",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              fontSize: "0.75rem",
              fontWeight: 700,
              color: "#0f172a",
              boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
            }}
          >
            {mapMode === "campus" ? <Building2 size={15} color="#0284c7" /> : <Compass size={15} color="#0284c7" />}
            <span>
              {mapMode === "campus"
                ? `${stageTowers.length}-Tower Stage Campus`
                : mapMode === "geo"
                ? "India / Delhi NCR Geo Grid"
                : "6 MEP Discipline Pads"}
            </span>
          </div>

          {/* Stage 1 Developer Onboarding Callout when S1 selected */}
          {mapMode === "campus" && activeTowerId === "S1" && !activeInspect && (
            <div
              style={{
                position: "absolute",
                left: "16px",
                bottom: "16px",
                background: "rgba(255, 255, 255, 0.97)",
                border: "1.5px solid #0ea5e9",
                borderRadius: "14px",
                padding: "1rem 1.15rem",
                maxWidth: "390px",
                boxShadow: "0 16px 36px rgba(15,23,42,0.16)",
              }}
            >
              <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "#0284c7", textTransform: "uppercase" }}>
                Stage 1 &bull; Developer &amp; Owner Tower (Reserved)
              </div>
              <div style={{ fontSize: "1rem", fontWeight: 800, marginTop: "0.2rem", color: "#0f172a" }}>
                Open for Real Estate Developers &amp; Project Owners
              </div>
              <div style={{ fontSize: "0.8rem", color: "#475569", marginTop: "0.25rem", lineHeight: 1.45 }}>
                Currently 0 developer accounts are published in the live directory. As soon as Real Estate Developers,
                REITs, or Industrial Park Owners onboard to AMC MEP 24x7 One, their suites populate Floors 1–4 here.
              </div>
            </div>
          )}

          {/* Rich Partner Inspector Card */}
          {activeInspect && (
            <div
              style={{
                position: "absolute",
                left: "16px",
                bottom: "16px",
                background: "rgba(255, 255, 255, 0.97)",
                border: "1px solid #cbd5e1",
                borderRadius: "14px",
                padding: "1rem 1.15rem",
                maxWidth: "400px",
                boxShadow: "0 16px 36px rgba(15,23,42,0.18)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.6rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.75rem", color: "#0284c7", fontWeight: 700 }}>
                  <Layers size={13} /> {activeInspect.category}
                  {activeInspectMeta && (
                    <span style={{ background: "#e0f2fe", color: "#0369a1", padding: "1px 6px", borderRadius: "4px" }}>
                      {activeInspectMeta.towerId} &bull; Floor {activeInspectMeta.floorNum}
                    </span>
                  )}
                  {activeInspect.verified && (
                    <span style={{ color: "#059669", display: "inline-flex", alignItems: "center", gap: "0.2rem" }}>
                      <CheckCircle2 size={13} /> Verified
                    </span>
                  )}
                </div>
                {selected && (
                  <button
                    onClick={() => setSelected(null)}
                    aria-label="Close inspector"
                    style={{ background: "transparent", border: 0, cursor: "pointer", color: "#64748b" }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div style={{ fontSize: "1.05rem", fontWeight: 800, marginTop: "0.25rem", color: "#0f172a" }}>
                {activeInspect.name}
              </div>
              <div style={{ fontSize: "0.8rem", color: "#475569", marginTop: "0.2rem", lineHeight: 1.4 }}>
                {activeInspect.city}
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.55rem", fontSize: "0.75rem", color: "#334155", fontWeight: 600 }}>
                <span style={{ background: "#f1f5f9", padding: "2px 7px", borderRadius: "6px", fontFamily: "monospace" }}>
                  {activeInspect.lat.toFixed(4)}, {activeInspect.lng.toFixed(4)}
                </span>
                <span style={{ background: "#f1f5f9", padding: "2px 7px", borderRadius: "6px" }}>
                  {activeInspect.listings_count} catalog items
                </span>
                {(activeInspect.clients_count ?? 0) > 0 && (
                  <span style={{ background: "#f1f5f9", padding: "2px 7px", borderRadius: "6px", display: "inline-flex", alignItems: "center", gap: "3px" }}>
                    <Users size={11} /> {activeInspect.clients_count} clients
                  </span>
                )}
                {activeDist !== null && (
                  <span style={{ background: "#e0f2fe", color: "#0369a1", padding: "2px 7px", borderRadius: "6px" }}>
                    {activeDist.toFixed(1)} km away
                  </span>
                )}
              </div>

              {activeInspect.brands.filter((br) => br && br !== "-").length > 0 && (
                <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "0.45rem" }}>
                  <strong>Brands:</strong> {activeInspect.brands.filter((br) => br && br !== "-").join(", ")}
                </div>
              )}

              <a
                href={activeInspect.public_url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  marginTop: "0.7rem",
                  padding: "0.45rem 0.85rem",
                  borderRadius: "8px",
                  background: "#0284c7",
                  color: "#ffffff",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                Open Portfolio on amcmep.in <ExternalLink size={13} />
              </a>
            </div>
          )}
        </div>

        {/* Right Partner Directory */}
        <aside
          style={{
            borderLeft: "1px solid #cbd5e1",
            background: "#ffffff",
            overflowY: "auto",
            padding: "0.85rem",
          }}
        >
          <div style={{ fontSize: "0.78rem", color: "#475569", fontWeight: 700, marginBottom: "0.65rem" }}>
            Showing {enrichedList.length} of {BUSINESSES.length} partners
            {mapMode === "campus" && activeTowerId !== "All" ? ` • Tower ${activeTowerId}` : ""}
            {mapMode === "campus" && activeFloor !== "all" ? ` • Floor ${activeFloor}` : ""}
            {userCoord && mapMode === "geo" ? ` • nearest to ${userCoord.label}` : ""}
          </div>
          <div style={{ display: "grid", gap: "0.55rem" }}>
            {enrichedList.map(({ biz: b, meta, distKm }) => {
              const d = DISTRICTS[b.category] || DISTRICTS["Interiors & Consulting"];
              const isSel = selected?.id === b.id;
              return (
                <div
                  key={b.id}
                  onClick={() => focusTargetRef.current?.(b)}
                  style={{
                    padding: "0.7rem 0.8rem",
                    borderRadius: "10px",
                    border: isSel ? "1.5px solid #0284c7" : "1px solid #e2e8f0",
                    background: isSel ? "#f0f9ff" : "#f8fafc",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                    <span style={{ fontSize: "0.86rem", fontWeight: 700, color: "#0f172a" }}>{b.name}</span>
                    <a
                      href={b.public_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      title={`Open ${b.name} on amcmep.in`}
                      style={{ color: "#0284c7", flexShrink: 0 }}
                    >
                      <ExternalLink size={14} />
                    </a>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.4rem", marginTop: "0.3rem", fontSize: "0.73rem", color: "#475569" }}>
                    <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: d.color }} />
                    {meta && (
                      <span style={{ background: "#e2e8f0", color: "#0f172a", padding: "0 5px", borderRadius: "4px", fontWeight: 700 }}>
                        {meta.towerId}•F{meta.floorNum}
                      </span>
                    )}
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.2rem" }}>
                      <MapPin size={11} /> {b.cityShort || b.city}
                    </span>
                    {distKm !== null && mapMode === "geo" && (
                      <span style={{ marginLeft: "auto", color: "#0369a1", fontWeight: 700 }}>
                        {distKm.toFixed(1)} km
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
