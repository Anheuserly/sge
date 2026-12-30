"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import {
  ArrowLeft,
  CheckCircle2,
  Crosshair,
  ExternalLink,
  Layers,
  MapPin,
  RotateCcw,
  Search,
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

type MapMode = "campus" | "geo";

const ACCENT_HEX: Record<string, { color: string; hex: number }> = {
  "Fire Safety": { color: "#dc2626", hex: 0xdc2626 },
  Electrical: { color: "#d97706", hex: 0xd97706 },
  "Plumbing & Piping": { color: "#0284c7", hex: 0x0284c7 },
  HVAC: { color: "#059669", hex: 0x059669 },
  "ELV & Security": { color: "#7c3aed", hex: 0x7c3aed },
  "Interiors & Consulting": { color: "#2563eb", hex: 0x2563eb },
};

export interface StageTowerSpec {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  accent: string;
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
  { id: "S1", code: "S1", title: "Developers & Owners", subtitle: "Real Estate & Sponsors (Open)", accent: "#0284c7", x: -36, z: 24, crownType: "helipad" as const },
  { id: "S2A", code: "S2A", title: "Architects & Consultants", subtitle: "Design & MEP Engineering", accent: "#2563eb", x: -12, z: 24, crownType: "spire" as const },
  { id: "S2B", code: "S2B", title: "Turnkey Interiors", subtitle: "Commercial & Retail Fit-Out", accent: "#3b82f6", x: 12, z: 24, crownType: "solar" as const },
  { id: "S3", code: "S3", title: "Plumbing & Water", subtitle: "Pumps, Pipes & WTP/STP", accent: "#0891b2", x: 36, z: 24, crownType: "solar" as const },
  { id: "S4A", code: "S4A", title: "Electrical & Power", subtitle: "HT/LT Panels & Cabling", accent: "#d97706", x: -32, z: -2, crownType: "solar" as const },
  { id: "S4B", code: "S4B", title: "ELV, BMS & Security", subtitle: "Smart Automation & FAS", accent: "#7c3aed", x: -10, z: -2, crownType: "radar" as const },
  { id: "S5A", code: "S5A", title: "Fire Suppression", subtitle: "Hydrants, Sprinklers & Gas", accent: "#dc2626", x: 10, z: -2, crownType: "helipad" as const },
  { id: "S5B", code: "S5B", title: "Fire Detection", subtitle: "Alarms, Cabinets & Gear", accent: "#ef4444", x: 32, z: -2, crownType: "spire" as const },
  { id: "S6", code: "S6", title: "HVAC & Ventilation", subtitle: "Chillers, AHUs & Jet-Fans", accent: "#059669", x: -14, z: -28, crownType: "chiller" as const },
  { id: "S7", code: "S7", title: "AMC & Regional Hubs", subtitle: "Pan-India O&M & FMC", accent: "#0f766e", x: 14, z: -28, crownType: "radar" as const },
];

const SKYBRIDGES: [string, string, number][] = [
  ["S1", "S2A", 2],
  ["S2A", "S2B", 4],
  ["S2B", "S3", 3],
  ["S4A", "S4B", 3],
  ["S5A", "S5B", 3],
  ["S6", "S7", 2],
];

function sortBusinesses(list: EcosystemBusiness[]): EcosystemBusiness[] {
  return [...list].sort(
    (a, b) =>
      Number(b.verified) - Number(a.verified) ||
      b.listings_count - a.listings_count ||
      (b.clients_count ?? 0) - (a.clients_count ?? 0) ||
      a.name.localeCompare(b.name)
  );
}

/** 1 Business = 1 Dedicated Architectural Floor (dynamic skyline height per stage) */
function buildStageTowers(items: EcosystemBusiness[]): StageTowerSpec[] {
  const used = new Set<string>();
  const take = (pred: (b: EcosystemBusiness) => boolean) => {
    const matched = sortBusinesses(items.filter((b) => !used.has(b.id) && pred(b)));
    matched.forEach((b) => used.add(b.id));
    return matched;
  };

  const regional = take((b) => ["Mumbai", "West & South", "North & East"].includes(b.region || ""));
  const interiorsAll = take((b) => b.category === "Interiors & Consulting");
  const midInt = Math.ceil(interiorsAll.length / 2);
  const s3 = take((b) => b.category === "Plumbing & Piping");
  const s4a = take((b) => b.category === "Electrical");
  const s4b = take((b) => b.category === "ELV & Security");
  const fireAll = take((b) => b.category === "Fire Safety");
  const midFire = Math.ceil(fireAll.length / 2);
  const s6 = take((b) => b.category === "HVAC");
  const remaining = take(() => true);

  const buckets: Record<string, EcosystemBusiness[]> = {
    S1: [],
    S2A: interiorsAll.slice(0, midInt),
    S2B: interiorsAll.slice(midInt),
    S3: s3,
    S4A: s4a,
    S4B: s4b,
    S5A: fireAll.slice(0, midFire),
    S5B: fireAll.slice(midFire),
    S6: s6,
    S7: [...regional, ...remaining],
  };

  return STAGE_SLOTS.map((slot) => {
    const list = buckets[slot.id] || [];
    const isEmpty = list.length === 0;
    // Every business owns 1 full dedicated floor!
    const floors = isEmpty ? 4 : list.length;
    return {
      ...slot,
      width: 11.2,
      depth: 11.2,
      floors,
      floorHeight: 2.35,
      isEmptyReserved: isEmpty,
      businesses: list,
    };
  });
}

// Procedural PBR Canvas Textures for Photorealistic Architecture
function createConcreteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#f1f0ee";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 225 + Math.floor(Math.random() * 25);
    ctx.fillStyle = `rgb(${v},${v - 1},${v - 3})`;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.strokeStyle = "rgba(180, 178, 172, 0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 256, 256);
  ctx.beginPath();
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 256);
  ctx.moveTo(0, 128);
  ctx.lineTo(256, 128);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

function createGlassMullionTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 256, 128);
  grad.addColorStop(0, "rgba(186, 230, 253, 0.35)");
  grad.addColorStop(0.5, "rgba(224, 242, 254, 0.18)");
  grad.addColorStop(1, "rgba(147, 197, 253, 0.32)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);
  // Dark anodized aluminum mullions
  ctx.fillStyle = "rgba(30, 41, 59, 0.65)";
  for (let x = 0; x <= 256; x += 64) {
    ctx.fillRect(x, 0, 4, 128);
  }
  ctx.fillRect(0, 0, 256, 5);
  ctx.fillRect(0, 123, 256, 5);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#334155";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 42 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgb(${v},${v + 8},${v + 20})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // Center dashed road markings
  ctx.fillStyle = "rgba(241, 245, 249, 0.75)";
  ctx.fillRect(124, 16, 8, 48);
  ctx.fillRect(124, 144, 8, 48);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 10);
  return tex;
}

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
  floorNum?: number;
  x: number;
  yBase: number;
  yTop: number;
  z: number;
  height: number;
}

/** In Campus mode, each business owns 1 full floor of its stage tower */
function computeCampusPlacements(towers: StageTowerSpec[]): PlacedNode[] {
  const placed: PlacedNode[] = [];
  for (const t of towers) {
    if (t.isEmptyReserved) continue;
    t.businesses.forEach((biz, idx) => {
      const floorNum = idx + 1;
      const yBase = 0.7 + idx * t.floorHeight;
      const suiteH = t.floorHeight - 0.35;
      placed.push({
        biz,
        towerId: t.id,
        floorNum,
        x: t.x,
        yBase,
        yTop: yBase + suiteH,
        z: t.z,
        height: suiteH,
      });
    });
  }
  return placed;
}

function computeGeoPlacements(items: EcosystemBusiness[]): PlacedNode[] {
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
    const sorted = sortBusinesses(list);
    const [cx, cz] = projectLatLngToXZ(sorted[0].lat, sorted[0].lng);
    sorted.forEach((biz, idx) => {
      let x = cx;
      let z = cz;
      if (sorted.length > 1) {
        const radius = idx === 0 ? 0 : 2.5 * Math.sqrt(idx);
        const theta = idx * goldenAngle;
        x = cx + Math.cos(theta) * radius;
        z = cz + Math.sin(theta) * radius;
      }
      const height = 2.2 + Math.min(5.5, biz.listings_count * 0.22) + (biz.verified ? 1.2 : 0);
      placed.push({ biz, x, yBase: 0.32, yTop: height + 0.55, z, height });
    });
  }
  return placed;
}

function addRealisticTree(scene: THREE.Scene, x: number, z: number, scale = 1) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * scale, 0.28 * scale, 1.5 * scale, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 })
  );
  trunk.position.set(x, 0.75 * scale, z);
  trunk.castShadow = true;
  scene.add(trunk);

  const foliage = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.2 * scale, 1),
    new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.85 })
  );
  foliage.position.set(x, 2.1 * scale, z);
  foliage.castShadow = true;
  scene.add(foliage);
}

export default function AmcMepIsometricMap() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [mapMode, setMapMode] = useState<MapMode>("campus");
  const [search, setSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeTowerId, setActiveTowerId] = useState<string>("All");
  const [activeFloor, setActiveFloor] = useState<number | "all">("all");
  const [selected, setSelected] = useState<EcosystemBusiness | null>(null);
  const [hovered, setHovered] = useState<EcosystemBusiness | null>(null);
  const [userCoord, setUserCoord] = useState<{ lat: number; lng: number; label: string } | null>(null);
  const [locating, setLocating] = useState(false);
  const [simEnabled, setSimEnabled] = useState(true);
  const [walkMode, setWalkMode] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authName, setAuthName] = useState("");
  const [authRole, setAuthRole] = useState("MEP Engineer");
  const [liveUser, setLiveUser] = useState<{ id: string; name: string; role: string; authenticated: boolean } | null>(null);
  const [remoteVisitors, setRemoteVisitors] = useState<{ id: string; name: string; role: string; x: number; y?: number; z: number }[]>([]);
  const [avatarFloor, setAvatarFloor] = useState<number>(0);
  const myAvatarPosRef = useRef<{ x: number; y: number; z: number }>({ x: 0, y: 0, z: 38 });
  const walkYawRef = useRef<number>(0); // 0 = looking North (-Z) through Entry Gate into Campus
  const walkPitchRef = useRef<number>(-0.08);
  const keysPressedRef = useRef<Set<string>>(new Set());
  const walkModeRef = useRef(false);
  const remoteVisitorsRef = useRef<{ id: string; name: string; role: string; x: number; y?: number; z: number }[]>([]);
  const simEnabledRef = useRef(true);
  useEffect(() => {
    walkModeRef.current = walkMode;
    simEnabledRef.current = simEnabled;
    remoteVisitorsRef.current = remoteVisitors;
  }, [walkMode, simEnabled, remoteVisitors]);
  const [labels, setLabels] = useState<{ id: string; name: string; floorNum?: number; towerId?: string; x: number; y: number }[]>([]);
  const [towerTags, setTowerTags] = useState<{ id: string; code: string; title: string; sub: string; x: number; y: number }[]>([]);

  const focusTargetRef = useRef<((biz: EcosystemBusiness) => void) | null>(null);
  const focusTowerRef = useRef<((towerId: string) => void) | null>(null);
  const focusCoordRef = useRef<((lat: number, lng: number) => void) | null>(null);
  const resetViewRef = useRef<(() => void) | null>(null);

  const stageTowers = useMemo(() => buildStageTowers(BUSINESSES), []);
  const bizPlacementMeta = useMemo(() => {
    const map = new Map<string, { towerId: string; floorNum: number }>();
    for (const n of computeCampusPlacements(stageTowers)) {
      if (n.towerId && n.floorNum) map.set(n.biz.id, { towerId: n.towerId, floorNum: n.floorNum });
    }
    return map;
  }, [stageTowers]);

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return BUSINESSES.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        (b.cityShort || "").toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.brands.some((br) => br.toLowerCase().includes(q))
    ).slice(0, 8);
  }, [search]);

  const visibleIds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return new Set(
      BUSINESSES.filter((b) => {
        const meta = bizPlacementMeta.get(b.id);
        if (mapMode === "campus") {
          if (activeTowerId !== "All" && meta?.towerId !== activeTowerId) return false;
          if (activeFloor !== "all" && meta?.floorNum !== activeFloor) return false;
        }
        if (!q) return true;
        return (
          b.name.toLowerCase().includes(q) ||
          b.city.toLowerCase().includes(q) ||
          (b.cityShort || "").toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q)
        );
      }).map((b) => b.id)
    );
  }, [search, activeTowerId, activeFloor, mapMode, bizPlacementMeta]);

  const placedAll = useMemo(() => {
    return mapMode === "campus" ? computeCampusPlacements(stageTowers) : computeGeoPlacements(BUSINESSES);
  }, [mapMode, stageTowers]);

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        setUserCoord({ lat, lng, label: "Your GPS Location" });
        setMapMode("geo");
        setLocating(false);
        setTimeout(() => focusCoordRef.current?.(lat, lng), 80);
      },
      () => {
        setLocating(false);
        setUserCoord({ lat: 28.6139, lng: 77.209, label: "Delhi NCR Center" });
        setMapMode("geo");
        setTimeout(() => focusCoordRef.current?.(28.6139, 77.209), 80);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const aspect = width / height;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xcce7ff);
    scene.fog = new THREE.FogExp2(0xdbeafe, 0.0009);

    // PerspectiveCamera reveals real 360-degree HDRI sky dome & horizon behind the towers
    const camera = new THREE.PerspectiveCamera(38, aspect, 0.5, 1200);
    camera.position.set(82, 34, 82);
    camera.lookAt(0, 14, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;

    // Load Poly Haven CC0 1K Sky HDRI for visible sky dome + realistic glass reflections
    let hdrTex: THREE.DataTexture | null = null;
    new RGBELoader().load("/textures/3d/sky_1k.hdr", (tex) => {
      tex.mapping = THREE.EquirectangularReflectionMapping;
      hdrTex = tex;
      scene.background = tex;
      scene.environment = tex;
    });

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 14, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.02;
    controls.minPolarAngle = 0.2;
    controls.minDistance = 24;
    controls.maxDistance = 220;

    // Warm Golden-Hour Architectural Daylight
    scene.add(new THREE.HemisphereLight(0xf0f9ff, 0xd6d3d1, 0.85));
    const sun = new THREE.DirectionalLight(0xfff7ed, 2.1);
    sun.position.set(70, 110, 50);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -95;
    sun.shadow.camera.right = 95;
    sun.shadow.camera.top = 95;
    sun.shadow.camera.bottom = -95;
    scene.add(sun);

    const texLoader = new THREE.TextureLoader();
    const loadTiled = (url: string, repX: number, repY: number, isColor = false) => {
      const t = texLoader.load(url);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repX, repY);
      if (isColor) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };

    const phConcreteDiff = loadTiled("/textures/3d/concrete_diff.jpg", 18, 18, true);
    const phConcreteNor = loadTiled("/textures/3d/concrete_nor.jpg", 18, 18);
    const phConcreteRough = loadTiled("/textures/3d/concrete_rough.jpg", 18, 18);
    const phAsphaltDiff = loadTiled("/textures/3d/asphalt_diff.jpg", 2, 16, true);
    const phAsphaltRough = loadTiled("/textures/3d/asphalt_rough.jpg", 2, 16);
    const phGrassDiff = loadTiled("/textures/3d/grass_diff.jpg", 4, 2, true);
    const phFacadeDiff = loadTiled("/textures/3d/facade_diff.jpg", 2, 2, true);
    const phFacadeNor = loadTiled("/textures/3d/facade_nor.jpg", 2, 2);
    const phWoodDiff = loadTiled("/textures/3d/wood_diff.jpg", 3, 3, true);

    const concreteTex = createConcreteTexture();
    const glassMullionTex = createGlassMullionTexture();
    const asphaltTex = createAsphaltTexture();

    const terrain = new THREE.Mesh(
      new THREE.PlaneGeometry(460, 460),
      new THREE.MeshStandardMaterial({
        map: phConcreteDiff,
        normalMap: phConcreteNor,
        roughnessMap: phConcreteRough,
        color: 0xe7e5e4,
        roughness: 0.92,
      })
    );
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.y = -0.05;
    terrain.receiveShadow = true;
    scene.add(terrain);

    const limestoneMat = new THREE.MeshStandardMaterial({
      map: phFacadeDiff,
      normalMap: phFacadeNor,
      color: 0xf5f5f4,
      roughness: 0.68,
      metalness: 0.08,
    });
    const charcoalSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.28, metalness: 0.82 });
    const asphaltMat = new THREE.MeshStandardMaterial({ map: phAsphaltDiff, roughnessMap: phAsphaltRough, roughness: 0.88 });
    const glassFacadeMat = new THREE.MeshPhysicalMaterial({
      map: glassMullionTex,
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.44,
      roughness: 0.06,
      metalness: 0.2,
      envMapIntensity: 1.65,
    });

    const interactiveMeshes: THREE.Mesh[] = [];
    const nodeMap = new Map<string, { mesh: THREE.Mesh; node: PlacedNode }>();
    const elevatorCabs: { mesh: THREE.Mesh; baseZ: number; baseX: number; maxH: number; speed: number; phase: number }[] = [];

    if (mapMode === "campus") {
      // Paved Campus Boulevard Roads with Lane Markings
      const mainRoadEW = new THREE.Mesh(new THREE.BoxGeometry(110, 0.08, 6.8), asphaltMat);
      mainRoadEW.position.set(0, 0.01, 11);
      mainRoadEW.receiveShadow = true;
      scene.add(mainRoadEW);

      const mainRoadNS = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.08, 92), asphaltMat);
      mainRoadNS.position.set(0, 0.01, -2);
      mainRoadNS.receiveShadow = true;
      scene.add(mainRoadNS);

      // Central Landscaped Park & Fountain (Poly Haven Grass Texture)
      const lawn = new THREE.Mesh(
        new THREE.BoxGeometry(28, 0.14, 15),
        new THREE.MeshStandardMaterial({ map: phGrassDiff, roughness: 0.9 })
      );
      lawn.position.set(0, 0.02, -16);
      lawn.receiveShadow = true;
      scene.add(lawn);

      // Park Stone Walking Paths & Benches
      const pathMat = new THREE.MeshStandardMaterial({ map: concreteTex, color: 0xe2e8f0, roughness: 0.8 });
      const parkPathNS = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 15.2), pathMat);
      parkPathNS.position.set(0, 0.03, -16);
      scene.add(parkPathNS);
      const parkPathEW = new THREE.Mesh(new THREE.BoxGeometry(28.2, 0.16, 2.4), pathMat);
      parkPathEW.position.set(0, 0.03, -16);
      scene.add(parkPathEW);

      const benchMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
      for (const [bx, bz] of [[-6, -12.5], [6, -12.5], [-6, -19.5], [6, -19.5]]) {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.7), benchMat);
        bench.position.set(bx, 0.3, bz);
        bench.castShadow = true;
        scene.add(bench);
      }

      // Circular Water Fountain in Central Park
      const fountainRim = new THREE.Mesh(
        new THREE.CylinderGeometry(3.6, 3.8, 0.55, 24),
        limestoneMat
      );
      fountainRim.position.set(0, 0.28, -16);
      scene.add(fountainRim);
      const pool = new THREE.Mesh(
        new THREE.CylinderGeometry(3.2, 3.2, 0.58, 24),
        new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.88 })
      );
      pool.position.set(0, 0.3, -16);
      scene.add(pool);

      // Grand Central Glass Lobby Hall & Reception Atrium (at z = 4)
      const lobbyFloor = new THREE.Mesh(
        new THREE.BoxGeometry(14, 0.4, 9),
        limestoneMat
      );
      lobbyFloor.position.set(0, 0.2, 4);
      lobbyFloor.receiveShadow = true;
      scene.add(lobbyFloor);

      const lobbyGlass = new THREE.Mesh(
        new THREE.BoxGeometry(13.4, 5.2, 8.4),
        glassFacadeMat
      );
      lobbyGlass.position.set(0, 2.8, 4);
      scene.add(lobbyGlass);

      const lobbyRoof = new THREE.Mesh(
        new THREE.BoxGeometry(14.6, 0.45, 9.6),
        charcoalSteelMat
      );
      lobbyRoof.position.set(0, 5.6, 4);
      lobbyRoof.castShadow = true;
      scene.add(lobbyRoof);

      // Glowing AMC MEP Reception Desk inside Lobby Hall
      const receptionDesk = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 1.15, 1.4),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0284c7, emissiveIntensity: 0.45 })
      );
      receptionDesk.position.set(0, 0.98, 2.2);
      scene.add(receptionDesk);

      // Grand Campus Entry Gate (South Main Boulevard z = 44)
      const gateGroup = new THREE.Group();
      gateGroup.position.set(0, 0, 44);
      for (const gx of [-5.2, 5.2]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 6.2, 1.8), limestoneMat);
        pillar.position.set(gx, 3.1, 0);
        pillar.castShadow = true;
        gateGroup.add(pillar);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 2.1), charcoalSteelMat);
        cap.position.set(gx, 6.4, 0);
        gateGroup.add(cap);
      }
      const archBeam = new THREE.Mesh(
        new THREE.BoxGeometry(12.8, 1.35, 1.4),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0284c7, emissiveIntensity: 0.35 })
      );
      archBeam.position.set(0, 5.8, 0);
      archBeam.castShadow = true;
      gateGroup.add(archBeam);
      // Boom Barrier Arms + Security Guard Kiosk
      const barrierMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
      const barrierL = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 0.14), barrierMat);
      barrierL.position.set(-2.3, 1.25, 0.6);
      gateGroup.add(barrierL);
      const barrierR = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 0.14), barrierMat);
      barrierR.position.set(2.3, 1.25, 0.6);
      gateGroup.add(barrierR);
      const guardKiosk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, 2.4), limestoneMat);
      guardKiosk.position.set(8.2, 1.5, -1.2);
      guardKiosk.castShadow = true;
      gateGroup.add(guardKiosk);
      scene.add(gateGroup);

      // Warm Street Bollard Lamps along Boulevard & Park
      const lampPostMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7 });
      const lampBulbMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 1.2 });
      for (const [lx, lz] of [[-18, 7], [18, 7], [-18, 15], [18, 15], [-10, -10], [10, -10]]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 2.6, 8), lampPostMat);
        post.position.set(lx, 1.3, lz);
        scene.add(post);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), lampBulbMat);
        bulb.position.set(lx, 2.7, lz);
        scene.add(bulb);
      }

      for (const [tx, tz] of [
        [-46, 24], [-46, 10], [-46, -4], [-46, -18],
        [46, 24], [46, 10], [46, -4], [46, -18],
        [-24, 35], [0, 35], [24, 35], [-24, -38], [24, -38],
      ]) {
        addRealisticTree(scene, tx, tz, 1.2);
      }

      const towerMap = new Map<string, StageTowerSpec>();
      for (const t of stageTowers) {
        towerMap.set(t.id, t);
        const isTowerActive = activeTowerId === "All" || activeTowerId === t.id;
        const opacity = isTowerActive ? 1 : 0.2;

        // Travertine Stone Podium (Poly Haven Facade PBR)
        const podium = new THREE.Mesh(
          new THREE.BoxGeometry(t.width + 2.6, 0.7, t.depth + 2.6),
          new THREE.MeshStandardMaterial({ map: phFacadeDiff, normalMap: phFacadeNor, color: 0xd6d3d1, roughness: 0.72, transparent: !isTowerActive, opacity })
        );
        podium.position.set(t.x, 0.35, t.z);
        podium.receiveShadow = true;
        podium.castShadow = true;
        scene.add(podium);

        // Corner Steel Structural Columns
        const totalH = t.floors * t.floorHeight;
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, totalH, 0.45), charcoalSteelMat);
            col.position.set(t.x + sx * (t.width / 2 - 0.25), 0.7 + totalH / 2, t.z + sz * (t.depth / 2 - 0.25));
            col.castShadow = true;
            scene.add(col);
          }
        }

        // Floor Slabs + Textured Curtain-Wall Glass per Floor
        for (let f = 1; f <= t.floors; f++) {
          const floorY = 0.7 + (f - 1) * t.floorHeight;
          const isUpperHidden = activeFloor !== "all" && f > activeFloor;
          const slab = new THREE.Mesh(
            new THREE.BoxGeometry(t.width, 0.24, t.depth),
            new THREE.MeshStandardMaterial({
              map: phFacadeDiff,
              normalMap: phFacadeNor,
              color: activeFloor === f ? 0xe0f2fe : 0xf5f5f4,
              roughness: 0.65,
              transparent: isUpperHidden || !isTowerActive,
              opacity: isUpperHidden ? 0.1 : opacity,
            })
          );
          slab.position.set(t.x, floorY, t.z);
          slab.receiveShadow = true;
          slab.castShadow = true;
          scene.add(slab);

          const glass = new THREE.Mesh(
            new THREE.BoxGeometry(t.width - 0.35, t.floorHeight - 0.26, t.depth - 0.35),
            isUpperHidden || !isTowerActive
              ? new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.05 })
              : glassFacadeMat
          );
          glass.position.set(t.x, floorY + t.floorHeight / 2, t.z);
          scene.add(glass);

          // Stepped Architectural Staircase Flight per Floor
          if (!isUpperHidden && isTowerActive) {
            const stair = new THREE.Mesh(
              new THREE.BoxGeometry(1.4, 0.2, 2.4),
              charcoalSteelMat
            );
            stair.position.set(t.x - t.width / 2 + 1.3, floorY + t.floorHeight * 0.45, t.z + t.depth / 2 - 1.7);
            stair.rotation.x = 0.62;
            scene.add(stair);
          }
        }

        // Glass Scenic Elevator Shaft & Animated Cab on Front-Right Corner of Tower
        const elevX = t.x + t.width / 2 + 0.55;
        const elevZ = t.z + t.depth / 2 - 1.8;
        const elevShaft = new THREE.Mesh(
          new THREE.BoxGeometry(1.3, totalH, 1.3),
          glassFacadeMat
        );
        elevShaft.position.set(elevX, 0.7 + totalH / 2, elevZ);
        scene.add(elevShaft);

        const cab = new THREE.Mesh(
          new THREE.BoxGeometry(1.0, 1.6, 1.0),
          new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0x38bdf8, emissiveIntensity: 0.55, metalness: 0.4 })
        );
        cab.position.set(elevX, 1.5, elevZ);
        scene.add(cab);
        elevatorCabs.push({
          mesh: cab,
          baseX: elevX,
          baseZ: elevZ,
          maxH: Math.max(2, totalH - 1.8),
          speed: 0.015 + (t.floors % 3) * 0.004,
          phase: t.x * 0.1 + t.z * 0.05,
        });

        // Roof Slab & Realistic MEP Crown
        const roofY = 0.7 + totalH;
        const roof = new THREE.Mesh(new THREE.BoxGeometry(t.width + 0.3, 0.38, t.depth + 0.3), limestoneMat);
        roof.position.set(t.x, roofY, t.z);
        roof.castShadow = true;
        scene.add(roof);

        if (activeFloor === "all" && isTowerActive) {
          if (t.crownType === "helipad") {
            const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.18, 24), charcoalSteelMat);
            pad.position.set(t.x, roofY + 0.28, t.z);
            scene.add(pad);
          } else if (t.crownType === "spire") {
            const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.28, 5.2, 8), charcoalSteelMat);
            spire.position.set(t.x, roofY + 2.7, t.z);
            scene.add(spire);
          } else if (t.crownType === "chiller") {
            const chiller = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.5, 2.8), charcoalSteelMat);
            chiller.position.set(t.x, roofY + 0.9, t.z);
            scene.add(chiller);
          } else if (t.crownType === "solar") {
            const solar = new THREE.Mesh(
              new THREE.BoxGeometry(6.5, 0.15, 4.5),
              new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.6, roughness: 0.2 })
            );
            solar.position.set(t.x, roofY + 0.45, t.z);
            solar.rotation.x = 0.18;
            scene.add(solar);
          }
        }
      }

      // Elevated Glass Skybridges
      for (const [idA, idB, flr] of SKYBRIDGES) {
        const a = towerMap.get(idA);
        const b = towerMap.get(idB);
        if (!a || !b) continue;
        const f = Math.min(flr, a.floors, b.floors);
        const y = 0.7 + (f - 0.5) * a.floorHeight;
        const len = Math.hypot(b.x - a.x, b.z - a.z) - a.width;
        if (len <= 0.5) continue;
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(len, 1.25, 2.2), glassFacadeMat);
        bridge.position.set((a.x + b.x) / 2, y, (a.z + b.z) / 2);
        scene.add(bridge);
      }

      // 1 Full Furnished Corporate Floor Interior Owned by Each Business (Poly Haven Wood Flooring)
      for (const node of placedAll) {
        const acc = ACCENT_HEX[node.biz.category] || { hex: 0x0284c7 };
        const floorPlateMat = new THREE.MeshStandardMaterial({
          map: phWoodDiff,
          color: 0xffffff,
          emissive: 0xfef3c7,
          emissiveIntensity: node.biz.verified ? 0.22 : 0.1,
          roughness: 0.45,
          metalness: 0.1,
        });
        // Full-floor interior volume (interactive clickable mesh for that business!)
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(8.8, node.height * 0.78, 8.8), floorPlateMat);
        mesh.position.set(node.x, node.yBase + node.height * 0.46, node.z);
        mesh.castShadow = true;
        mesh.userData = { biz: node.biz, node };
        scene.add(mesh);
        interactiveMeshes.push(mesh);

        // Subtle Brand-Discipline Perimeter Fascia Strip on the Floor Slab Edge
        const fascia = new THREE.Mesh(
          new THREE.BoxGeometry(9.4, 0.16, 9.4),
          new THREE.MeshStandardMaterial({ color: acc.hex, roughness: 0.4 })
        );
        fascia.position.set(node.x, node.yBase + node.height - 0.05, node.z);
        scene.add(fascia);

        nodeMap.set(node.biz.id, { mesh, node });
      }
    } else {
      // Geo Coordinates Map
      for (const r of [14, 28, 42, 58]) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(r - 0.14, r + 0.14, 96),
          new THREE.MeshBasicMaterial({ color: 0x94a3b8, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.03;
        scene.add(ring);
      }
      const river = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.12, 80),
        new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.1, transparent: true, opacity: 0.8 })
      );
      river.position.set(5.5, 0.02, 0);
      river.rotation.y = 0.14;
      scene.add(river);

      for (const node of placedAll) {
        const acc = ACCENT_HEX[node.biz.category] || { hex: 0x0284c7 };
        const baseW = node.biz.verified ? 1.9 : 1.5;
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(baseW, node.height, baseW),
          new THREE.MeshStandardMaterial({ color: node.biz.verified ? 0xf8fafc : 0xcbd5e1, roughness: 0.28, metalness: 0.3 })
        );
        mesh.position.set(node.x, 0.32 + node.height / 2, node.z);
        mesh.castShadow = true;
        mesh.userData = { biz: node.biz, node };
        scene.add(mesh);
        interactiveMeshes.push(mesh);

        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(baseW + 0.1, 0.22, baseW + 0.1),
          new THREE.MeshStandardMaterial({ color: acc.hex })
        );
        cap.position.set(node.x, 0.32 + node.height + 0.1, node.z);
        scene.add(cap);
        nodeMap.set(node.biz.id, { mesh, node });
      }
    }

    let gpsRing: THREE.Mesh | null = null;
    if (userCoord && mapMode === "geo") {
      const [ux, uz] = projectLatLngToXZ(userCoord.lat, userCoord.lng);
      const gpsGroup = new THREE.Group();
      gpsGroup.position.set(ux, 0, uz);
      const pinMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0284c7, emissiveIntensity: 0.45 });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.2, 16), pinMat);
      cone.rotation.x = Math.PI;
      cone.position.y = 2.4;
      gpsGroup.add(cone);
      gpsRing = new THREE.Mesh(
        new THREE.RingGeometry(1.6, 2.2, 48),
        new THREE.MeshBasicMaterial({ color: 0x0284c7, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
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
    let isDraggingLook = false;
    let lastLookPos = { x: 0, y: 0 };

    const onPointerMove = (e: PointerEvent) => {
      if (walkModeRef.current && isDraggingLook) {
        const dx = e.clientX - lastLookPos.x;
        const dy = e.clientY - lastLookPos.y;
        lastLookPos = { x: e.clientX, y: e.clientY };
        walkYawRef.current -= dx * 0.0045;
        walkPitchRef.current = Math.max(-0.85, Math.min(0.85, walkPitchRef.current - dy * 0.004));
        return;
      }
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
      if (walkModeRef.current) {
        isDraggingLook = true;
        lastLookPos = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      isDraggingLook = false;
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
        if (entry) controls.target.set(entry.node.x, entry.node.yBase + 1.2, entry.node.z);
        setSelected(biz);
      }
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    focusTargetRef.current = (biz: EcosystemBusiness) => {
      const entry = nodeMap.get(biz.id);
      if (!entry) return;
      controls.target.set(entry.node.x, entry.node.yBase + 1.0, entry.node.z);
      camera.position.set(entry.node.x + 26, entry.node.yBase + 16, entry.node.z + 26);
      setSelected(biz);
    };

    focusTowerRef.current = (towerId: string) => {
      if (towerId === "All") {
        controls.target.set(0, 14, 0);
        camera.position.set(82, 34, 82);
        return;
      }
      const t = stageTowers.find((x) => x.id === towerId);
      if (!t) return;
      const midY = (t.floors * t.floorHeight) / 2;
      controls.target.set(t.x, midY, t.z);
      camera.position.set(t.x + 36, midY + 18, t.z + 36);
    };

    focusCoordRef.current = (lat: number, lng: number) => {
      const [tx, tz] = projectLatLngToXZ(lat, lng);
      controls.target.set(tx, 0.5, tz);
      camera.position.set(tx + 38, 26, tz + 38);
    };

    resetViewRef.current = () => {
      controls.target.set(0, 14, 0);
      camera.position.set(82, 34, 82);
      setSelected(null);
      setActiveTowerId("All");
      setActiveFloor("all");
      setSearch("");
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // Live Simulation Entities: Animated Shuttles, Walking NPCs & User Avatars
    const simGroup = new THREE.Group();
    scene.add(simGroup);

    const makeAvatar = (shirtHex: number) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.34, 1.05, 10),
        new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.5 })
      );
      body.position.y = 0.65;
      body.castShadow = true;
      g.add(body);
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 })
      );
      head.position.y = 1.38;
      g.add(head);
      return g;
    };

    const shuttles: { mesh: THREE.Group; axis: "x" | "z"; fixed: number; speed: number; offset: number }[] = [];
    if (mapMode === "campus") {
      for (const cfg of [
        { axis: "x" as const, fixed: 11, speed: 0.16, offset: -40, color: 0x0284c7 },
        { axis: "z" as const, fixed: 0, speed: -0.14, offset: 30, color: 0x0f172a },
      ]) {
        const sg = new THREE.Group();
        const chassis = new THREE.Mesh(
          new THREE.BoxGeometry(cfg.axis === "x" ? 3.2 : 1.7, 1.1, cfg.axis === "x" ? 1.7 : 3.2),
          new THREE.MeshStandardMaterial({ color: cfg.color, metalness: 0.4, roughness: 0.3 })
        );
        chassis.position.y = 0.65;
        chassis.castShadow = true;
        sg.add(chassis);
        simGroup.add(sg);
        shuttles.push({ mesh: sg, ...cfg });
      }
    }

    const npcs = [
      { mesh: makeAvatar(0x0284c7), cx: 0, cz: -16, rx: 8, rz: 4.5, speed: 0.012, phase: 0 },
      { mesh: makeAvatar(0xdc2626), cx: 0, cz: 4, rx: 4.5, rz: 2.2, speed: 0.015, phase: 1.4 },
      { mesh: makeAvatar(0x059669), cx: -4, cz: -15, rx: 6, rz: 3.5, speed: -0.011, phase: 2.8 },
      { mesh: makeAvatar(0xd97706), cx: 4, cz: 11, rx: 14, rz: 1.2, speed: 0.013, phase: 4.1 },
    ];
    if (mapMode === "campus") {
      npcs.forEach((n) => simGroup.add(n.mesh));
    }

    const myAvatar = makeAvatar(0x06b6d4);
    const myRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.78, 24),
      new THREE.MeshBasicMaterial({ color: 0x06b6d4, side: THREE.DoubleSide })
    );
    myRing.rotation.x = -Math.PI / 2;
    myRing.position.y = 0.06;
    myAvatar.add(myRing);
    if (liveUser && mapMode === "campus") {
      myAvatar.position.set(myAvatarPosRef.current.x, myAvatarPosRef.current.y, myAvatarPosRef.current.z);
      scene.add(myAvatar);
    }

    const remoteAvatarPool = new Map<string, THREE.Group>();

    let rafId = 0;
    let frame = 0;
    const projVec = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);

      if (walkModeRef.current && mapMode === "campus") {
        controls.enabled = false;
        const keys = keysPressedRef.current;
        const speed = 0.42;
        const yaw = walkYawRef.current;
        const fwdX = -Math.sin(yaw);
        const fwdZ = -Math.cos(yaw);
        const rightX = Math.cos(yaw);
        const rightZ = -Math.sin(yaw);

        if (keys.has("w") || keys.has("arrowup")) {
          myAvatarPosRef.current.x += fwdX * speed;
          myAvatarPosRef.current.z += fwdZ * speed;
        }
        if (keys.has("s") || keys.has("arrowdown")) {
          myAvatarPosRef.current.x -= fwdX * speed;
          myAvatarPosRef.current.z -= fwdZ * speed;
        }
        if (keys.has("a") || keys.has("arrowleft")) {
          myAvatarPosRef.current.x -= rightX * speed;
          myAvatarPosRef.current.z -= rightZ * speed;
        }
        if (keys.has("d") || keys.has("arrowright")) {
          myAvatarPosRef.current.x += rightX * speed;
          myAvatarPosRef.current.z += rightZ * speed;
        }

        const p = myAvatarPosRef.current;
        const eyeY = p.y + 2.35;
        camera.position.set(p.x, eyeY, p.z);
        const lookDist = 12;
        const pitch = walkPitchRef.current;
        camera.lookAt(
          p.x + fwdX * Math.cos(pitch) * lookDist,
          eyeY + Math.sin(pitch) * lookDist,
          p.z + fwdZ * Math.cos(pitch) * lookDist
        );
      } else {
        controls.enabled = true;
        controls.update();
      }

      if (simEnabledRef.current && mapMode === "campus") {
        simGroup.visible = true;
        shuttles.forEach((s) => {
          const span = s.axis === "x" ? 96 : 80;
          const pos = ((((frame * s.speed + s.offset) % span) + span) % span) - span / 2;
          if (s.axis === "x") s.mesh.position.set(pos, 0, s.fixed);
          else s.mesh.position.set(s.fixed, 0, pos);
        });
        npcs.forEach((n) => {
          const t = frame * n.speed + n.phase;
          n.mesh.position.set(n.cx + Math.cos(t) * n.rx, 0, n.cz + Math.sin(t) * n.rz);
          n.mesh.rotation.y = -t;
        });
        elevatorCabs.forEach((ec) => {
          const frac = (Math.sin(frame * ec.speed + ec.phase) + 1) / 2;
          ec.mesh.position.y = 1.5 + frac * ec.maxH;
        });
      } else {
        simGroup.visible = false;
      }

      if (liveUser && mapMode === "campus") {
        myAvatar.position.set(myAvatarPosRef.current.x, myAvatarPosRef.current.y, myAvatarPosRef.current.z);
      }

      // Sync other live visitors in 3D
      const activeIds = new Set<string>();
      for (const rv of remoteVisitorsRef.current) {
        if (liveUser && rv.id === liveUser.id) continue;
        activeIds.add(rv.id);
        let av = remoteAvatarPool.get(rv.id);
        if (!av) {
          av = makeAvatar(0x7c3aed);
          scene.add(av);
          remoteAvatarPool.set(rv.id, av);
        }
        av.position.set(rv.x, rv.y ?? 0, rv.z);
      }
      for (const [rid, av] of remoteAvatarPool.entries()) {
        if (!activeIds.has(rid)) {
          scene.remove(av);
          remoteAvatarPool.delete(rid);
        }
      }

      for (const [id, entry] of nodeMap.entries()) {
        const isVis = visibleIds.has(id);
        const isHov = hoveredId === id || selected?.id === id;
        const mat = entry.mesh.material as THREE.MeshStandardMaterial;
        mat.opacity = isVis ? 1 : 0.1;
        mat.transparent = !isVis;
        mat.emissiveIntensity = isHov ? 0.65 : entry.node.biz.verified ? 0.35 : 0.16;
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
        const camDist = camera.position.distanceTo(controls.target);
        for (const node of placedAll) {
          if (!visibleIds.has(node.biz.id)) continue;
          const showLabel =
            hoveredId === node.biz.id ||
            selected?.id === node.biz.id ||
            search.trim().length > 0 ||
            (mapMode === "campus" && activeTowerId !== "All" && camDist < 85) ||
            camDist < 55;
          if (!showLabel) continue;
          projVec.set(node.x, node.yBase + node.height * 0.5, node.z);
          projVec.project(camera);
          const sx = (projVec.x * 0.5 + 0.5) * w;
          const sy = (-projVec.y * 0.5 + 0.5) * h;
          if (sx >= 24 && sx <= w - 24 && sy >= 24 && sy <= h - 24) {
            nextLabels.push({
              id: node.biz.id,
              name: node.biz.name,
              floorNum: node.floorNum,
              towerId: node.towerId,
              x: sx,
              y: sy,
            });
          }
        }
        setLabels(nextLabels.slice(0, 18));

        if (mapMode === "campus") {
          const nextTags: typeof towerTags = [];
          for (const t of stageTowers) {
            projVec.set(t.x, 0.9 + t.floors * t.floorHeight + 2.8, t.z);
            projVec.project(camera);
            const sx = (projVec.x * 0.5 + 0.5) * w;
            const sy = (-projVec.y * 0.5 + 0.5) * h;
            if (sx >= 30 && sx <= w - 30 && sy >= 20 && sy <= h - 20) {
              nextTags.push({
                id: t.id,
                code: t.code,
                title: t.title,
                sub: t.isEmptyReserved ? "Developers Ready" : `${t.floors} Floors`,
                x: sx,
                y: sy,
              });
            }
          }
          setTowerTags(nextTags);
        } else {
          setTowerTags([]);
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
      concreteTex.dispose();
      glassMullionTex.dispose();
      asphaltTex.dispose();
      phConcreteDiff.dispose();
      phConcreteNor.dispose();
      phConcreteRough.dispose();
      phAsphaltDiff.dispose();
      phAsphaltRough.dispose();
      phGrassDiff.dispose();
      phFacadeDiff.dispose();
      phFacadeNor.dispose();
      phWoodDiff.dispose();
      if (hdrTex) hdrTex.dispose();
      controls.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [placedAll, visibleIds, search, activeTowerId, activeFloor, mapMode, userCoord, selected?.id, stageTowers, liveUser]);

  // Smooth Keyboard WASD / Arrow Keys (60 FPS) + E/Q Floor Elevation + Presence Heartbeat
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === "INPUT") return;
      const k = e.key.toLowerCase();
      keysPressedRef.current.add(k);
      if (k === "e" || e.key === "PageUp") {
        myAvatarPosRef.current.y = Math.min(38, myAvatarPosRef.current.y + 2.35);
        setAvatarFloor(Math.round(myAvatarPosRef.current.y / 2.35));
      } else if (k === "q" || e.key === "PageDown") {
        myAvatarPosRef.current.y = Math.max(0, myAvatarPosRef.current.y - 2.35);
        setAvatarFloor(Math.round(myAvatarPosRef.current.y / 2.35));
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    if (!liveUser) {
      return () => {
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
      };
    }
    const beat = async () => {
      try {
        const res = await fetch("/api/map/presence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: liveUser.id,
            name: liveUser.name,
            role: liveUser.role,
            x: myAvatarPosRef.current.x,
            y: myAvatarPosRef.current.y,
            z: myAvatarPosRef.current.z,
            authenticated: liveUser.authenticated,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.visitors)) setRemoteVisitors(data.visitors);
        }
      } catch {
        // ignore transient network errors
      }
    };
    beat();
    const timer = setInterval(beat, 3000);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      clearInterval(timer);
    };
  }, [liveUser]);

  // Poll live presence even in observer mode
  useEffect(() => {
    if (liveUser) return;
    const poll = async () => {
      try {
        const res = await fetch("/api/map/presence");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.visitors)) setRemoteVisitors(data.visitors);
        }
      } catch {
        // ignore
      }
    };
    poll();
    const t = setInterval(poll, 5000);
    return () => clearInterval(t);
  }, [liveUser]);

  const activeInspect = hovered || selected;
  const activeInspectMeta = activeInspect ? bizPlacementMeta.get(activeInspect.id) : undefined;
  const activeDist =
    activeInspect && userCoord ? haversineKm(userCoord.lat, userCoord.lng, activeInspect.lat, activeInspect.lng) : null;
  const selectedTowerObj = stageTowers.find((t) => t.id === activeTowerId);

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh", overflow: "hidden", background: "#dbeafe" }}>
      <div ref={mountRef} style={{ width: "100%", height: "100%" }} />

      {/* Minimal Floating Tower & Floor Owner Labels */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
        {towerTags.map((hb) => (
          <div
            key={hb.id}
            style={{
              position: "absolute",
              left: `${hb.x}px`,
              top: `${hb.y}px`,
              transform: "translate(-50%, -50%)",
              background: "rgba(255, 255, 255, 0.9)",
              backdropFilter: "blur(8px)",
              color: "#0f172a",
              border: "1px solid rgba(148, 163, 184, 0.55)",
              borderRadius: "8px",
              padding: "3px 8px",
              fontSize: "10px",
              fontWeight: 700,
              whiteSpace: "nowrap",
              boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
            }}
          >
            <span style={{ color: "#0284c7", fontWeight: 800 }}>{hb.code}</span> &bull; {hb.title} ({hb.sub})
          </div>
        ))}

        {labels.map((lb) => (
          <div
            key={lb.id}
            style={{
              position: "absolute",
              left: `${lb.x}px`,
              top: `${lb.y}px`,
              transform: "translate(-50%, -50%)",
              background: "rgba(15, 23, 42, 0.9)",
              color: "#f8fafc",
              borderRadius: "6px",
              padding: "3px 8px",
              fontSize: "11px",
              fontWeight: 600,
              whiteSpace: "nowrap",
              boxShadow: "0 4px 12px rgba(15,23,42,0.22)",
            }}
          >
            {lb.floorNum ? `F${lb.floorNum}: ` : ""}
            {lb.name}
          </div>
        ))}
      </div>

      {/* Top-Left Minimal Floating Glass Bar */}
      <div
        style={{
          position: "absolute",
          top: "16px",
          left: "16px",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          flexWrap: "wrap",
          zIndex: 20,
        }}
      >
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
            padding: "0.5rem 0.85rem",
            borderRadius: "10px",
            background: "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(203, 213, 225, 0.8)",
            color: "#0f172a",
            fontSize: "0.82rem",
            fontWeight: 700,
            textDecoration: "none",
            boxShadow: "0 6px 20px rgba(15,23,42,0.08)",
          }}
        >
          <ArrowLeft size={14} /> SGE
        </Link>

        <div style={{ position: "relative" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "rgba(255, 255, 255, 0.92)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(203, 213, 225, 0.8)",
              borderRadius: "10px",
              padding: "0 0.65rem",
              boxShadow: "0 6px 20px rgba(15,23,42,0.08)",
            }}
          >
            <Search size={14} color="#64748b" />
            <input
              type="text"
              value={search}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Find floor owner, brand, city..."
              style={{
                width: "215px",
                padding: "0.5rem 0.5rem",
                border: 0,
                background: "transparent",
                color: "#0f172a",
                fontSize: "0.82rem",
                outline: "none",
              }}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                style={{ background: "transparent", border: 0, cursor: "pointer", color: "#64748b" }}
              >
                <X size={13} />
              </button>
            )}
          </div>

          {searchFocused && searchResults.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 6px)",
                left: 0,
                width: "305px",
                background: "rgba(255, 255, 255, 0.97)",
                backdropFilter: "blur(12px)",
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                padding: "0.4rem",
                boxShadow: "0 16px 32px rgba(15,23,42,0.16)",
                zIndex: 30,
              }}
            >
              {searchResults.map((b) => {
                const m = bizPlacementMeta.get(b.id);
                return (
                  <button
                    key={b.id}
                    onMouseDown={() => {
                      focusTargetRef.current?.(b);
                      setSearchFocused(false);
                    }}
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      padding: "0.45rem 0.6rem",
                      borderRadius: "8px",
                      border: 0,
                      background: "transparent",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#0f172a" }}>{b.name}</div>
                    <div style={{ fontSize: "0.7rem", color: "#64748b" }}>
                      {m ? `${m.towerId} • Floor ${m.floorNum} • ` : ""}
                      {b.cityShort || b.city}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div
          style={{
            display: "inline-flex",
            background: "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(10px)",
            padding: "3px",
            borderRadius: "10px",
            border: "1px solid rgba(203, 213, 225, 0.8)",
            boxShadow: "0 6px 20px rgba(15,23,42,0.08)",
          }}
        >
          <button
            onClick={() => setMapMode("campus")}
            style={{
              padding: "0.38rem 0.72rem",
              borderRadius: "7px",
              border: 0,
              background: mapMode === "campus" ? "#0f172a" : "transparent",
              color: mapMode === "campus" ? "#fff" : "#334155",
              fontSize: "0.78rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            3D Skyline
          </button>
          <button
            onClick={() => setMapMode("geo")}
            style={{
              padding: "0.38rem 0.72rem",
              borderRadius: "7px",
              border: 0,
              background: mapMode === "geo" ? "#0f172a" : "transparent",
              color: mapMode === "geo" ? "#fff" : "#334155",
              fontSize: "0.78rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Geo Map
          </button>
        </div>

        <button
          onClick={handleLocateMe}
          disabled={locating}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
            padding: "0.48rem 0.78rem",
            borderRadius: "10px",
            background: "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(203, 213, 225, 0.8)",
            color: "#0284c7",
            fontSize: "0.78rem",
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 6px 20px rgba(15,23,42,0.08)",
          }}
        >
          <Crosshair size={14} /> {locating ? "Locating..." : "Locate Me"}
        </button>

        <button
          onClick={() => {
            setMapMode("campus");
            setWalkMode((w) => {
              const next = !w;
              if (!next) resetViewRef.current?.();
              return next;
            });
          }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
            padding: "0.48rem 0.78rem",
            borderRadius: "10px",
            background: walkMode ? "#7c3aed" : "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(203, 213, 225, 0.8)",
            color: walkMode ? "#ffffff" : "#0f172a",
            fontSize: "0.78rem",
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 6px 20px rgba(15,23,42,0.08)",
          }}
        >
          {walkMode ? "Walkthrough: ON (WASD)" : "Walkthrough (WASD)"}
        </button>

        <button
          onClick={() => setSimEnabled((v) => !v)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
            padding: "0.48rem 0.78rem",
            borderRadius: "10px",
            background: simEnabled ? "#059669" : "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(203, 213, 225, 0.8)",
            color: simEnabled ? "#ffffff" : "#0f172a",
            fontSize: "0.78rem",
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 6px 20px rgba(15,23,42,0.08)",
          }}
        >
          {simEnabled ? "Live Sim: ON" : "Live Sim: OFF"}
        </button>

        <button
          onClick={() => setShowAuthModal(true)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
            padding: "0.48rem 0.82rem",
            borderRadius: "10px",
            background: liveUser ? "#0f172a" : "#0284c7",
            color: "#ffffff",
            border: 0,
            fontSize: "0.78rem",
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 6px 20px rgba(15,23,42,0.12)",
          }}
        >
          <Users size={14} /> {liveUser ? `${liveUser.name} (F${avatarFloor})` : "AMC MEP Login / Join"}
        </button>

        {liveUser && mapMode === "campus" && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.25rem",
              background: "rgba(255, 255, 255, 0.92)",
              backdropFilter: "blur(10px)",
              padding: "3px 6px",
              borderRadius: "10px",
              border: "1px solid rgba(203, 213, 225, 0.8)",
              boxShadow: "0 6px 20px rgba(15,23,42,0.08)",
            }}
          >
            <button
              onClick={() => {
                myAvatarPosRef.current.y = Math.max(0, myAvatarPosRef.current.y - 2.35);
                setAvatarFloor(Math.round(myAvatarPosRef.current.y / 2.35));
              }}
              title="Elevator Down (Q)"
              style={{ border: 0, background: "#f1f5f9", borderRadius: "6px", padding: "0.25rem 0.45rem", fontSize: "0.74rem", fontWeight: 700, cursor: "pointer", color: "#0f172a" }}
            >
              ↓ Down
            </button>
            <button
              onClick={() => {
                myAvatarPosRef.current.y = Math.min(38, myAvatarPosRef.current.y + 2.35);
                setAvatarFloor(Math.round(myAvatarPosRef.current.y / 2.35));
              }}
              title="Elevator Up (E)"
              style={{ border: 0, background: "#0284c7", borderRadius: "6px", padding: "0.25rem 0.45rem", fontSize: "0.74rem", fontWeight: 700, cursor: "pointer", color: "#fff" }}
            >
              ↑ Up
            </button>
          </div>
        )}

        <button
          onClick={() => resetViewRef.current?.()}
          title="Reset View"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0.48rem",
            borderRadius: "10px",
            background: "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(203, 213, 225, 0.8)",
            color: "#0f172a",
            cursor: "pointer",
            boxShadow: "0 6px 20px rgba(15,23,42,0.08)",
          }}
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {/* Compact Floating Bottom Tower & Dynamic Floor Slicer Dock */}
      {mapMode === "campus" && (
        <div
          style={{
            position: "absolute",
            bottom: "16px",
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            alignItems: "center",
            gap: "0.35rem",
            background: "rgba(255, 255, 255, 0.92)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(203, 213, 225, 0.85)",
            borderRadius: "14px",
            padding: "0.4rem 0.65rem",
            boxShadow: "0 12px 32px rgba(15,23,42,0.12)",
            maxWidth: "94vw",
            overflowX: "auto",
            zIndex: 20,
          }}
        >
          <button
            onClick={() => {
              setActiveTowerId("All");
              setActiveFloor("all");
              focusTowerRef.current?.("All");
            }}
            style={{
              padding: "0.32rem 0.65rem",
              borderRadius: "8px",
              border: 0,
              background: activeTowerId === "All" ? "#0f172a" : "transparent",
              color: activeTowerId === "All" ? "#fff" : "#334155",
              fontSize: "0.75rem",
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            All Towers
          </button>
          {stageTowers.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setActiveTowerId(t.id);
                setActiveFloor("all");
                focusTowerRef.current?.(t.id);
              }}
              style={{
                padding: "0.32rem 0.55rem",
                borderRadius: "8px",
                border: 0,
                background: activeTowerId === t.id ? "#0f172a" : "transparent",
                color: activeTowerId === t.id ? "#fff" : "#334155",
                fontSize: "0.74rem",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {t.code}
            </button>
          ))}
          {selectedTowerObj && !selectedTowerObj.isEmptyReserved && (
            <>
              <div style={{ width: "1px", height: "18px", background: "#cbd5e1", margin: "0 0.2rem", flexShrink: 0 }} />
              <button
                onClick={() => setActiveFloor("all")}
                style={{
                  padding: "0.28rem 0.55rem",
                  borderRadius: "7px",
                  border: 0,
                  background: activeFloor === "all" ? "#0284c7" : "transparent",
                  color: activeFloor === "all" ? "#fff" : "#475569",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                All Floors
              </button>
              {Array.from({ length: selectedTowerObj.floors }, (_, i) => i + 1).map((f) => (
                <button
                  key={f}
                  onClick={() => {
                    setActiveFloor(f);
                    const owner = selectedTowerObj.businesses[f - 1];
                    if (owner) setSelected(owner);
                  }}
                  style={{
                    padding: "0.28rem 0.45rem",
                    borderRadius: "7px",
                    border: 0,
                    background: activeFloor === f ? "#0284c7" : "transparent",
                    color: activeFloor === f ? "#fff" : "#475569",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  F{f}
                </button>
              ))}
            </>
          )}
        </div>
      )}

      {/* Clean Floating Floor Owner Inspector Card */}
      {activeInspect && (
        <div
          style={{
            position: "absolute",
            left: "16px",
            bottom: "74px",
            background: "rgba(255, 255, 255, 0.96)",
            backdropFilter: "blur(12px)",
            border: "1px solid #cbd5e1",
            borderRadius: "14px",
            padding: "0.95rem 1.1rem",
            maxWidth: "365px",
            boxShadow: "0 16px 36px rgba(15,23,42,0.16)",
            zIndex: 25,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.73rem", color: "#0284c7", fontWeight: 700 }}>
              <Layers size={13} /> {activeInspect.category}
              {activeInspectMeta && (
                <span style={{ background: "#e0f2fe", color: "#0369a1", padding: "1px 6px", borderRadius: "4px" }}>
                  {activeInspectMeta.towerId} &bull; Floor {activeInspectMeta.floorNum} Owner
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
                <X size={14} />
              </button>
            )}
          </div>
          <div style={{ fontSize: "1rem", fontWeight: 800, marginTop: "0.22rem", color: "#0f172a" }}>
            {activeInspect.name}
          </div>
          <div style={{ fontSize: "0.78rem", color: "#475569", marginTop: "0.18rem" }}>
            <MapPin size={11} style={{ display: "inline", marginRight: "3px" }} />
            {activeInspect.city}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginTop: "0.5rem", fontSize: "0.72rem", color: "#334155", fontWeight: 600 }}>
            <span style={{ background: "#f1f5f9", padding: "2px 6px", borderRadius: "5px" }}>
              {activeInspect.listings_count} catalog items
            </span>
            {(activeInspect.clients_count ?? 0) > 0 && (
              <span style={{ background: "#f1f5f9", padding: "2px 6px", borderRadius: "5px", display: "inline-flex", alignItems: "center", gap: "3px" }}>
                <Users size={11} /> {activeInspect.clients_count} clients
              </span>
            )}
            {activeDist !== null && (
              <span style={{ background: "#e0f2fe", color: "#0369a1", padding: "2px 6px", borderRadius: "5px" }}>
                {activeDist.toFixed(1)} km away
              </span>
            )}
          </div>
          <a
            href={activeInspect.public_url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
              marginTop: "0.65rem",
              padding: "0.42rem 0.8rem",
              borderRadius: "8px",
              background: "#0f172a",
              color: "#ffffff",
              fontSize: "0.78rem",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            Open Portfolio on amcmep.in <ExternalLink size={13} />
          </a>
        </div>
      )}

      {/* AMC MEP Authentication & Live Simulation Join Modal */}
      {showAuthModal && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(15, 23, 42, 0.45)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 50,
            padding: "1rem",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              padding: "1.35rem 1.5rem",
              width: "100%",
              maxWidth: "400px",
              boxShadow: "0 24px 48px rgba(15,23,42,0.22)",
              border: "1px solid #cbd5e1",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a" }}>
                Join Live 3D Campus Simulation
              </div>
              <button
                onClick={() => setShowAuthModal(false)}
                style={{ background: "transparent", border: 0, cursor: "pointer", color: "#64748b" }}
              >
                <X size={16} />
              </button>
            </div>
            <p style={{ fontSize: "0.8rem", color: "#475569", margin: "0.35rem 0 0.9rem", lineHeight: 1.45 }}>
              Spawn your 3D avatar in the Grand Lobby Hall &amp; Central Park, walk using <strong>WASD / Arrow Keys</strong>, and see other live AMC MEP visitors.
            </p>

            <div style={{ display: "grid", gap: "0.65rem" }}>
              <input
                type="text"
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                placeholder="Your Name / Company (e.g. Shubham • SGE)"
                style={{
                  padding: "0.55rem 0.75rem",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "0.84rem",
                  color: "#0f172a",
                }}
              />
              <select
                value={authRole}
                onChange={(e) => setAuthRole(e.target.value)}
                style={{
                  padding: "0.55rem 0.75rem",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "0.84rem",
                  color: "#0f172a",
                  background: "#f8fafc",
                }}
              >
                <option value="MEP Engineer">MEP Engineer</option>
                <option value="Fire Safety Consultant">Fire Safety Consultant</option>
                <option value="Architect / Designer">Architect / Designer</option>
                <option value="Real Estate Developer">Real Estate Developer</option>
                <option value="AMC MEP Member">AMC MEP Member</option>
              </select>

              <button
                onClick={() => {
                  const id = liveUser?.id || `vis_${Math.random().toString(36).slice(2, 10)}`;
                  setLiveUser({
                    id,
                    name: authName.trim() || "MEP Visitor",
                    role: authRole,
                    authenticated: true,
                  });
                  setMapMode("campus");
                  setWalkMode(true);
                  setShowAuthModal(false);
                }}
                style={{
                  padding: "0.6rem 1rem",
                  borderRadius: "9px",
                  border: 0,
                  background: "#0284c7",
                  color: "#ffffff",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Enter Live 3D Campus (WASD Walk)
              </button>

              <a
                href="https://amcmep.in/login"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.35rem",
                  padding: "0.52rem 1rem",
                  borderRadius: "9px",
                  border: "1px solid #cbd5e1",
                  background: "#f8fafc",
                  color: "#0f172a",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                Sign in with AMC MEP 24x7 One <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
