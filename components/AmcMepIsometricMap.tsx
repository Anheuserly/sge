"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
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
  { id: "S1", code: "S1", title: "Developers & Owners", subtitle: "Real Estate & Sponsors (Open)", accent: "#0284c7", x: -34, z: 22, crownType: "helipad" as const },
  { id: "S2A", code: "S2A", title: "Architects & Consultants", subtitle: "Design & MEP Engineering", accent: "#2563eb", x: -12, z: 22, crownType: "spire" as const },
  { id: "S2B", code: "S2B", title: "Turnkey Interiors", subtitle: "Commercial & Retail Fit-Out", accent: "#3b82f6", x: 12, z: 22, crownType: "solar" as const },
  { id: "S3", code: "S3", title: "Plumbing & Water", subtitle: "Pumps, Pipes & WTP/STP", accent: "#0891b2", x: 34, z: 22, crownType: "solar" as const },
  { id: "S4A", code: "S4A", title: "Electrical & Power", subtitle: "HT/LT Panels & Cabling", accent: "#d97706", x: -30, z: -4, crownType: "solar" as const },
  { id: "S4B", code: "S4B", title: "ELV, BMS & Security", subtitle: "Smart Automation & FAS", accent: "#7c3aed", x: -10, z: -4, crownType: "radar" as const },
  { id: "S5A", code: "S5A", title: "Fire Suppression", subtitle: "Hydrants, Sprinklers & Gas", accent: "#dc2626", x: 10, z: -4, crownType: "helipad" as const },
  { id: "S5B", code: "S5B", title: "Fire Detection", subtitle: "Alarms, Cabinets & Gear", accent: "#ef4444", x: 30, z: -4, crownType: "spire" as const },
  { id: "S6", code: "S6", title: "HVAC & Ventilation", subtitle: "Chillers, AHUs & Jet-Fans", accent: "#059669", x: -14, z: -28, crownType: "chiller" as const },
  { id: "S7", code: "S7", title: "AMC & Regional Hubs", subtitle: "Pan-India O&M & FMC", accent: "#0f766e", x: 14, z: -28, crownType: "radar" as const },
];

const SKYBRIDGES: [string, string, number][] = [
  ["S1", "S2A", 2],
  ["S2A", "S2B", 3],
  ["S2B", "S3", 2],
  ["S4A", "S4B", 2],
  ["S5A", "S5B", 2],
  ["S6", "S7", 1],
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
    const floors = isEmpty ? 4 : Math.min(6, Math.max(2, Math.ceil(list.length / 4)));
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
      const ox = cols === 1 ? 0 : (col - (cols - 1) / 2) * (5.4 / Math.max(1, cols - 1));
      const oz = rows === 1 ? 0 : (row - (rows - 1) / 2) * (5.4 / Math.max(1, rows - 1));
      const yBase = 0.7 + floorIdx * t.floorHeight;
      const suiteH = 1.65;
      placed.push({ biz, towerId: t.id, floorNum: floorIdx + 1, x: t.x + ox, yBase, yTop: yBase + suiteH, z: t.z + oz, height: suiteH });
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
    new THREE.CylinderGeometry(0.18 * scale, 0.26 * scale, 1.4 * scale, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 })
  );
  trunk.position.set(x, 0.7 * scale, z);
  trunk.castShadow = true;
  scene.add(trunk);

  const foliage = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.15 * scale, 1),
    new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.85 })
  );
  foliage.position.set(x, 2.0 * scale, z);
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
  const [labels, setLabels] = useState<{ id: string; name: string; category: string; x: number; y: number }[]>([]);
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
    const frustum = mapMode === "campus" ? 58 : 68;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbeafe);
    scene.fog = new THREE.FogExp2(0xdbeafe, 0.0014);

    const camera = new THREE.OrthographicCamera(
      (-frustum * aspect) / 2,
      (frustum * aspect) / 2,
      frustum / 2,
      -frustum / 2,
      0.1,
      500
    );
    camera.position.set(64, 52, 64);
    camera.lookAt(0, 4, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.2;
    controls.minPolarAngle = 0.3;
    controls.minZoom = 0.6;
    controls.maxZoom = 5.0;

    // Warm Golden-Hour Architectural Daylight
    scene.add(new THREE.HemisphereLight(0xf0f9ff, 0xd6d3d1, 0.95));
    const sun = new THREE.DirectionalLight(0xfff7ed, 2.2);
    sun.position.set(60, 95, 45);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -85;
    sun.shadow.camera.right = 85;
    sun.shadow.camera.top = 85;
    sun.shadow.camera.bottom = -85;
    scene.add(sun);

    // Architectural Masterplan Terrain
    const terrain = new THREE.Mesh(
      new THREE.PlaneGeometry(360, 360),
      new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.95 })
    );
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.y = -0.05;
    terrain.receiveShadow = true;
    scene.add(terrain);

    // Architectural Materials (Realistic Stone, Brushed Steel, Low-E Glass, Warm Interior)
    const limestoneMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.72, metalness: 0.05 });
    const charcoalSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.75 });
    const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 });
    const glassCurvedMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.24,
      roughness: 0.08,
      metalness: 0.2,
    });
    const warmPodMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xfef3c7,
      emissiveIntensity: 0.22,
      roughness: 0.35,
      metalness: 0.2,
    });

    const interactiveMeshes: THREE.Mesh[] = [];
    const nodeMap = new Map<string, { mesh: THREE.Mesh; node: PlacedNode }>();

    if (mapMode === "campus") {
      // Paved Campus Boulevard Roads
      const mainRoadEW = new THREE.Mesh(new THREE.BoxGeometry(105, 0.08, 6.5), asphaltMat);
      mainRoadEW.position.set(0, 0.01, 9);
      mainRoadEW.receiveShadow = true;
      scene.add(mainRoadEW);

      const mainRoadNS = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.08, 86), asphaltMat);
      mainRoadNS.position.set(0, 0.01, -4);
      mainRoadNS.receiveShadow = true;
      scene.add(mainRoadNS);

      // Central Landscaped Reflecting Pool & Lawn
      const lawn = new THREE.Mesh(
        new THREE.BoxGeometry(28, 0.12, 12),
        new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.9 })
      );
      lawn.position.set(0, 0.02, -16);
      lawn.receiveShadow = true;
      scene.add(lawn);

      const pool = new THREE.Mesh(
        new THREE.BoxGeometry(12, 0.16, 5),
        new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.82 })
      );
      pool.position.set(0, 0.04, -16);
      scene.add(pool);

      // Perimeter Architectural Landscaping Trees
      for (const [tx, tz] of [
        [-44, 22], [-44, 8], [-44, -6], [-44, -20],
        [44, 22], [44, 8], [44, -6], [44, -20],
        [-22, 33], [0, 33], [22, 33], [-24, -38], [24, -38],
      ]) {
        addRealisticTree(scene, tx, tz, 1.15);
      }

      const towerMap = new Map<string, StageTowerSpec>();
      for (const t of stageTowers) {
        towerMap.set(t.id, t);
        const isTowerActive = activeTowerId === "All" || activeTowerId === t.id;
        const opacity = isTowerActive ? 1 : 0.2;

        // Travertine Stone Podium
        const podium = new THREE.Mesh(
          new THREE.BoxGeometry(t.width + 2.6, 0.65, t.depth + 2.6),
          new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.75, transparent: !isTowerActive, opacity })
        );
        podium.position.set(t.x, 0.32, t.z);
        podium.receiveShadow = true;
        podium.castShadow = true;
        scene.add(podium);

        // Corner Steel Structural Columns
        const totalH = t.floors * t.floorHeight;
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            const col = new THREE.Mesh(
              new THREE.BoxGeometry(0.45, totalH, 0.45),
              charcoalSteelMat
            );
            col.position.set(t.x + sx * (t.width / 2 - 0.25), 0.65 + totalH / 2, t.z + sz * (t.depth / 2 - 0.25));
            col.castShadow = true;
            scene.add(col);
          }
        }

        // Floor Slabs + Architectural Glass Curtain Walls
        for (let f = 1; f <= t.floors; f++) {
          const floorY = 0.65 + (f - 1) * t.floorHeight;
          const isUpperHidden = activeFloor !== "all" && f > activeFloor;
          const slab = new THREE.Mesh(
            new THREE.BoxGeometry(t.width, 0.26, t.depth),
            new THREE.MeshStandardMaterial({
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
            new THREE.BoxGeometry(t.width - 0.4, t.floorHeight - 0.3, t.depth - 0.4),
            isUpperHidden || !isTowerActive
              ? new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.05 })
              : glassCurvedMat
          );
          glass.position.set(t.x, floorY + t.floorHeight / 2, t.z);
          scene.add(glass);
        }

        // Roof Slab & Realistic MEP Crown
        const roofY = 0.65 + totalH;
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
            const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.28, 4.5, 8), charcoalSteelMat);
            spire.position.set(t.x, roofY + 2.4, t.z);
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

      // Elevated Architectural Glass Skybridges
      for (const [idA, idB, flr] of SKYBRIDGES) {
        const a = towerMap.get(idA);
        const b = towerMap.get(idB);
        if (!a || !b) continue;
        const y = 0.65 + (flr - 0.5) * a.floorHeight;
        const len = Math.hypot(b.x - a.x, b.z - a.z) - a.width;
        if (len <= 0.5) continue;
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(len, 1.25, 2.2), glassCurvedMat);
        bridge.position.set((a.x + b.x) / 2, y, (a.z + b.z) / 2);
        scene.add(bridge);
      }

      // Warm Illuminated Interior Office Suites
      for (const node of placedAll) {
        const acc = ACCENT_HEX[node.biz.category] || { hex: 0x0284c7 };
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(2.15, node.height, 2.15), warmPodMat.clone());
        mesh.position.set(node.x, node.yBase + node.height / 2, node.z);
        mesh.castShadow = true;
        mesh.userData = { biz: node.biz, node };
        scene.add(mesh);
        interactiveMeshes.push(mesh);

        // Subtle thin top trim band for discipline recognition
        const trim = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 0.16, 2.2),
          new THREE.MeshStandardMaterial({ color: acc.hex, roughness: 0.35 })
        );
        trim.position.set(node.x, node.yBase + node.height + 0.05, node.z);
        scene.add(trim);
        nodeMap.set(node.biz.id, { mesh, node });
      }
    } else {
      // Geo Coordinates Architectural Map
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
          new THREE.MeshStandardMaterial({
            color: node.biz.verified ? 0xf8fafc : 0xcbd5e1,
            roughness: 0.28,
            metalness: 0.3,
          })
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
      camera.position.set(entry.node.x + 32, entry.node.yBase + 30, entry.node.z + 32);
      camera.zoom = 2.4;
      camera.updateProjectionMatrix();
      setSelected(biz);
    };

    focusTowerRef.current = (towerId: string) => {
      if (towerId === "All") {
        controls.target.set(0, 4, 0);
        camera.position.set(64, 52, 64);
        camera.zoom = 1;
        camera.updateProjectionMatrix();
        return;
      }
      const t = stageTowers.find((x) => x.id === towerId);
      if (!t) return;
      controls.target.set(t.x, (t.floors * t.floorHeight) / 2, t.z);
      camera.position.set(t.x + 32, 32, t.z + 32);
      camera.zoom = 1.9;
      camera.updateProjectionMatrix();
    };

    focusCoordRef.current = (lat: number, lng: number) => {
      const [tx, tz] = projectLatLngToXZ(lat, lng);
      controls.target.set(tx, 0.5, tz);
      camera.position.set(tx + 40, 40, tz + 40);
      camera.zoom = 1.9;
      camera.updateProjectionMatrix();
    };

    resetViewRef.current = () => {
      controls.target.set(0, 4, 0);
      camera.position.set(64, 52, 64);
      camera.zoom = 1;
      camera.updateProjectionMatrix();
      setSelected(null);
      setActiveTowerId("All");
      setActiveFloor("all");
      setSearch("");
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
        mat.opacity = isVis ? 1 : 0.12;
        mat.transparent = !isVis;
        entry.mesh.scale.y = isHov ? 1.18 : 1.0;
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
            hoveredId === node.biz.id ||
            selected?.id === node.biz.id ||
            search.trim().length > 0 ||
            camera.zoom >= 2.2 ||
            (mapMode === "campus" && activeTowerId !== "All" && activeFloor !== "all");
          if (!showLabel) continue;
          projVec.set(node.x, node.yTop + 0.4, node.z);
          projVec.project(camera);
          const sx = (projVec.x * 0.5 + 0.5) * w;
          const sy = (-projVec.y * 0.5 + 0.5) * h;
          if (sx >= 24 && sx <= w - 24 && sy >= 24 && sy <= h - 24) {
            nextLabels.push({ id: node.biz.id, name: node.biz.name, category: node.biz.category, x: sx, y: sy });
          }
        }
        setLabels(nextLabels.slice(0, 20));

        if (mapMode === "campus") {
          const nextTags: typeof towerTags = [];
          for (const t of stageTowers) {
            projVec.set(t.x, 0.9 + t.floors * t.floorHeight + 2.6, t.z);
            projVec.project(camera);
            const sx = (projVec.x * 0.5 + 0.5) * w;
            const sy = (-projVec.y * 0.5 + 0.5) * h;
            if (sx >= 30 && sx <= w - 30 && sy >= 20 && sy <= h - 20) {
              nextTags.push({
                id: t.id,
                code: t.code,
                title: t.title,
                sub: t.isEmptyReserved ? "Developers Ready" : `${t.businesses.length} Partners`,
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
      controls.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [placedAll, visibleIds, search, activeTowerId, activeFloor, mapMode, userCoord, selected?.id, stageTowers]);

  const activeInspect = hovered || selected;
  const activeInspectMeta = activeInspect ? bizPlacementMeta.get(activeInspect.id) : undefined;
  const activeDist =
    activeInspect && userCoord ? haversineKm(userCoord.lat, userCoord.lng, activeInspect.lat, activeInspect.lng) : null;
  const selectedTowerObj = stageTowers.find((t) => t.id === activeTowerId);

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh", overflow: "hidden", background: "#dbeafe" }}>
      {/* Full-Screen 3D Architectural Canvas */}
      <div ref={mountRef} style={{ width: "100%", height: "100%" }} />

      {/* Minimal Floating Labels */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
        {towerTags.map((hb) => (
          <div
            key={hb.id}
            style={{
              position: "absolute",
              left: `${hb.x}px`,
              top: `${hb.y}px`,
              transform: "translate(-50%, -50%)",
              background: "rgba(255, 255, 255, 0.88)",
              backdropFilter: "blur(8px)",
              color: "#0f172a",
              border: "1px solid rgba(148, 163, 184, 0.55)",
              borderRadius: "8px",
              padding: "3px 8px",
              fontSize: "10px",
              fontWeight: 700,
              textAlign: "center",
              whiteSpace: "nowrap",
              boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
            }}
          >
            <span style={{ color: "#0284c7", fontWeight: 800 }}>{hb.code}</span> &bull; {hb.title}
          </div>
        ))}

        {labels.map((lb) => (
          <div
            key={lb.id}
            style={{
              position: "absolute",
              left: `${lb.x}px`,
              top: `${lb.y}px`,
              transform: "translate(-50%, -100%)",
              background: "rgba(15, 23, 42, 0.88)",
              color: "#f8fafc",
              borderRadius: "6px",
              padding: "3px 8px",
              fontSize: "11px",
              fontWeight: 600,
              whiteSpace: "nowrap",
              boxShadow: "0 4px 12px rgba(15,23,42,0.22)",
            }}
          >
            {lb.name}
          </div>
        ))}
      </div>

      {/* Top-Left Minimal Floating Glass Control Bar */}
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

        {/* Compact Search with Floating Dropdown */}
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
              placeholder="Find partner, brand, city..."
              style={{
                width: "210px",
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
                width: "300px",
                background: "rgba(255, 255, 255, 0.97)",
                backdropFilter: "blur(12px)",
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                padding: "0.4rem",
                boxShadow: "0 16px 32px rgba(15,23,42,0.16)",
                zIndex: 30,
              }}
            >
              {searchResults.map((b) => (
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
                    {b.category} &bull; {b.cityShort || b.city}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Minimal Mode & GPS Controls */}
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
            3D Campus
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

      {/* Compact Floating Bottom Stage & Floor Dock */}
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
            background: "rgba(255, 255, 255, 0.9)",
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
          <div style={{ width: "1px", height: "18px", background: "#cbd5e1", margin: "0 0.2rem" }} />
          <button
            onClick={() => setActiveFloor("all")}
            style={{
              padding: "0.28rem 0.5rem",
              borderRadius: "7px",
              border: 0,
              background: activeFloor === "all" ? "#0284c7" : "transparent",
              color: activeFloor === "all" ? "#fff" : "#475569",
              fontSize: "0.72rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            All F
          </button>
          {Array.from({ length: selectedTowerObj ? selectedTowerObj.floors : 6 }, (_, i) => i + 1).map((f) => (
            <button
              key={f}
              onClick={() => setActiveFloor(f)}
              style={{
                padding: "0.28rem 0.45rem",
                borderRadius: "7px",
                border: 0,
                background: activeFloor === f ? "#0284c7" : "transparent",
                color: activeFloor === f ? "#fff" : "#475569",
                fontSize: "0.72rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              F{f}
            </button>
          ))}
        </div>
      )}

      {/* Clean Floating Partner Inspector Card (Only on Hover/Click) */}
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
            maxWidth: "360px",
            boxShadow: "0 16px 36px rgba(15,23,42,0.16)",
            zIndex: 25,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.73rem", color: "#0284c7", fontWeight: 700 }}>
              <Layers size={13} /> {activeInspect.category}
              {activeInspectMeta && (
                <span style={{ background: "#e0f2fe", color: "#0369a1", padding: "1px 6px", borderRadius: "4px" }}>
                  {activeInspectMeta.towerId} &bull; F{activeInspectMeta.floorNum}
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
    </div>
  );
}
