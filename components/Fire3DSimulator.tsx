"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { jsPDF } from "jspdf";
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bell,
  BookOpen,
  Box,
  Building2,
  Camera,
  CheckCircle2,
  ClipboardList,
  Compass,
  Download,
  Droplets,
  Eye,
  Flame,
  Gauge,
  Hammer,
  Hand,
  HelpCircle,
  Maximize2,
  Minimize2,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  Search,
  Trash2,
  Undo2,
  Users,
  Volume2,
  VolumeX,
  XCircle,
  ZapOff,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  BUILDING_PRESETS,
  EQUIPMENT_CATALOG,
  autoPopulateFloorSafetyDevices,
  buildCharactersForPreset,
  computeFloorHydraulics,
  computeProjectBOQ,
  resolveActivePump,
  runNbcComplianceAudit,
  type BuildingPreset,
  type BuildingTypeId,
  type BuildingZone3D,
  type EquipmentCatalogItem,
  type PipeSegment3D,
  type PipeSystemType,
  type SimNode3D,
  type SimulationMode,
} from "@/lib/fire-3d-data";
import {
  createCharacterAssembly,
  createEquipmentAssembly,
  createMaterialBank,
  createPipeAssembly,
  preloadFireModels,
  registerCustomGlbModel,
  type MaterialBank,
} from "@/lib/fire-3d-meshes";
import {
  createBasementParkingLayout,
  createSiteEnvironment,
  createStaircaseAndLiftCore,
} from "@/lib/fire-3d-environment";
import {
  BUILDING_CODES_KB,
  getBmsCauseAndEffect,
  type CodeDomain,
} from "@/lib/building-codes-kb";
import { disposeObject } from "@/lib/fire-3d-dispose";
import { fireAudio } from "@/lib/fire-3d-audio";

type RightTab = "simulate" | "build" | "hydraulics" | "audit-boq" | "codes-bms";
type BuildAction = "select" | "place-equipment" | "route-pipe";
type RenderMode = "realistic" | "night" | "blueprint";

const PIPE_DIAMETERS = [25, 32, 50, 65, 80, 100, 150, 200];

export default function Fire3DSimulator() {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const matsRef = useRef<MaterialBank | null>(null);
  const sharedMatSetRef = useRef<Set<THREE.Material>>(new Set());
  const dynamicGroupRef = useRef<THREE.Group | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [sceneVersion, setSceneVersion] = useState<number>(0);
  const [showStudioDrawer, setShowStudioDrawer] = useState<boolean>(true);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const perfElRef = useRef<HTMLSpanElement | null>(null);
  const minimapDotRef = useRef<HTMLDivElement | null>(null);

  const flowInstRef = useRef<{
    inst: THREE.InstancedMesh;
    items: { from: THREE.Vector3; to: THREE.Vector3; offset: number }[];
  } | null>(null);
  const fireInstRef = useRef<{
    inst: THREE.InstancedMesh;
    items: { basePos: THREE.Vector3; speed: number; phase: number }[];
  } | null>(null);
  const sprayInstRef = useRef<{
    inst: THREE.InstancedMesh;
    items: { origin: THREE.Vector3; phase: number }[];
  } | null>(null);
  const charMeshesRef = useRef<
    { group: THREE.Group; home: THREE.Vector3; evac?: THREE.Vector3; phase: number }[]
  >([]);
  const isEvacuatingRef = useRef<boolean>(false);

  // Active Project State
  const [presetId, setPresetId] = useState<BuildingTypeId>("commercial-highrise");
  const initialPreset = BUILDING_PRESETS[0];

  const [floors, setFloors] = useState<number>(initialPreset.floors);
  const [floorHeight, setFloorHeight] = useState<number>(initialPreset.floorHeight);
  const [width, setWidth] = useState<number>(initialPreset.width);
  const [depth, setDepth] = useState<number>(initialPreset.depth);
  const [nodes, setNodes] = useState<SimNode3D[]>(initialPreset.nodes);
  const [pipes, setPipes] = useState<PipeSegment3D[]>(initialPreset.pipes);
  const [zones, setZones] = useState<BuildingZone3D[]>(initialPreset.zones);

  // Simulation, Failover & Floor Valves
  const [simMode, setSimMode] = useState<SimulationMode>("standby");
  const [fireFloor, setFireFloor] = useState<number>(1);
  const [mainsPower, setMainsPower] = useState<boolean>(true);
  const [mainPumpHealthy, setMainPumpHealthy] = useState<boolean>(true);
  const [jockeyHealthy, setJockeyHealthy] = useState<boolean>(true);
  const [dieselHealthy, setDieselHealthy] = useState<boolean>(true);
  const [terraceHealthy, setTerraceHealthy] = useState<boolean>(true);
  const [hydrantValves, setHydrantValves] = useState<Record<number, boolean>>({});
  const [sprinklerValves, setSprinklerValves] = useState<Record<number, boolean>>({});

  // View & Audio State
  const [isolateFloor, setIsolateFloor] = useState<number | "all">("all");
  const [renderMode, setRenderMode] = useState<RenderMode>("realistic");
  const [xrayWalls, setXrayWalls] = useState<boolean>(true);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const [showPipeFlow, setShowPipeFlow] = useState<boolean>(true);
  const [showCharacters, setShowCharacters] = useState<boolean>(true);
  const [showCoverage, setShowCoverage] = useState<boolean>(false);
  const [customGlbItems, setCustomGlbItems] = useState<{ key: string; label: string }[]>([]);
  const [activeCustomGlbKey, setActiveCustomGlbKey] = useState<string | null>(null);
  const customGlbInputRef = useRef<HTMLInputElement | null>(null);
  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [walkMode, setWalkMode] = useState<boolean>(false);
  const [handPanMode, setHandPanMode] = useState<boolean>(false);
  const [isPointerLocked, setIsPointerLocked] = useState<boolean>(false);
  const walkModeRef = useRef<boolean>(false);
  const walkKeysRef = useRef<Set<string>>(new Set());
  const walkEulerRef = useRef<{ yaw: number; pitch: number }>({ yaw: 0, pitch: -0.05 });
  const compassElRef = useRef<HTMLSpanElement | null>(null);
  const camDirVecRef = useRef<THREE.Vector3>(new THREE.Vector3());

  // Builder State
  const [rightTab, setRightTab] = useState<RightTab>("simulate");
  const [kbQuery, setKbQuery] = useState<string>("");
  const [kbDomain, setKbDomain] = useState<CodeDomain | "All">("All");
  const [buildAction, setBuildAction] = useState<BuildAction>("select");
  const [activeBuildFloor, setActiveBuildFloor] = useState<number>(0);
  const [selectedCatalogItem, setSelectedCatalogItem] = useState<EquipmentCatalogItem>(
    EQUIPMENT_CATALOG[7]
  );
  const [pipeSystem, setPipeSystem] = useState<PipeSystemType>("hydrant");
  const [pipeDia, setPipeDia] = useState<number>(100);
  const [pipeStartPt, setPipeStartPt] = useState<[number, number, number] | null>(null);
  const [undoStack, setUndoStack] = useState<
    { nodes: SimNode3D[]; pipes: PipeSegment3D[]; zones: BuildingZone3D[] }[]
  >([]);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const stateRef = useRef({
    buildAction,
    activeBuildFloor,
    floorHeight,
    floors,
    selectedCatalogItem,
    activeCustomGlbKey,
    customGlbItems,
    pipeSystem,
    pipeDia,
    pipeStartPt,
    nodes,
    pipes,
    zones,
  });

  useEffect(() => {
    stateRef.current = {
      buildAction,
      activeBuildFloor,
      floorHeight,
      floors,
      selectedCatalogItem,
      activeCustomGlbKey,
      customGlbItems,
      pipeSystem,
      pipeDia,
      pipeStartPt,
      nodes,
      pipes,
      zones,
    };
  }, [
    buildAction,
    activeBuildFloor,
    floorHeight,
    floors,
    selectedCatalogItem,
    activeCustomGlbKey,
    customGlbItems,
    pipeSystem,
    pipeDia,
    pipeStartPt,
    nodes,
    pipes,
    zones,
  ]);

  const failover = useMemo(
    () =>
      resolveActivePump({
        mode: simMode,
        mainsPower,
        mainPumpHealthy,
        jockeyHealthy,
        dieselHealthy,
        terraceHealthy,
      }),
    [dieselHealthy, jockeyHealthy, mainPumpHealthy, mainsPower, simMode, terraceHealthy]
  );

  const isFireDrill = simMode === "fire-electric" || simMode === "fire-diesel";
  const fireFloorSprinklerOpen = sprinklerValves[fireFloor] !== false;
  const activeSprinklerFlow = isFireDrill && fireFloorSprinklerOpen && failover.activePump !== "none";

  // Sync Web Audio Engine
  useEffect(() => {
    fireAudio.setMuted(soundMuted);
    if (soundMuted) return;
    fireAudio.startActiveLoop({
      alarmSiren: isFireDrill,
      sprinklerFlow: activeSprinklerFlow,
      pumpType: failover.activePump,
    });
  }, [activeSprinklerFlow, failover.activePump, isFireDrill, soundMuted]);

  useEffect(() => {
    return () => {
      fireAudio.stopLoops();
    };
  }, []);

  useEffect(() => {
    isEvacuatingRef.current = isFireDrill;
  }, [isFireDrill]);

  // Sync Hand Pan Mode with OrbitControls (Left-drag moves left/right/fwd/back instead of rotating)
  useEffect(() => {
    const ctrls = controlsRef.current;
    if (!ctrls) return;
    ctrls.mouseButtons.LEFT = handPanMode ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
    ctrls.touches.ONE = handPanMode ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
  }, [handPanMode]);

  // First-Person Walkthrough (Pointer Lock + WASD)
  useEffect(() => {
    walkModeRef.current = walkMode;
    if (controlsRef.current) {
      controlsRef.current.enabled = !walkMode;
    }
    if (!walkMode) {
      walkKeysRef.current.clear();
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
    }
  }, [walkMode]);

  useEffect(() => {
    const onPointerLockChange = () => {
      setIsPointerLocked(Boolean(document.pointerLockElement));
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!walkModeRef.current || !document.pointerLockElement) return;
      const sensitivity = 0.0022;
      walkEulerRef.current.yaw -= e.movementX * sensitivity;
      walkEulerRef.current.pitch = Math.max(
        -Math.PI / 2.2,
        Math.min(Math.PI / 2.2, walkEulerRef.current.pitch - e.movementY * sensitivity)
      );
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (!walkModeRef.current) return;
      if (e.code === "Space" || e.code.startsWith("Arrow")) {
        e.preventDefault();
      }
      walkKeysRef.current.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      walkKeysRef.current.delete(e.code);
    };

    document.addEventListener("pointerlockchange", onPointerLockChange);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  const toggleWalkMode = () => {
    const cam = cameraRef.current;
    const ctrls = controlsRef.current;
    if (!walkMode && cam) {
      const startFloorY = isolateFloor === -1 ? -floorHeight : 0;
      cam.position.set(0, startFloorY + 12, depth / 2 + 28);
      walkEulerRef.current = { yaw: 0, pitch: -0.04 };
      setWalkMode(true);
    } else {
      if (cam && ctrls) {
        const dir = new THREE.Vector3(0, 0, -45).applyEuler(cam.rotation);
        ctrls.target.copy(cam.position).add(dir);
        ctrls.update();
      }
      setWalkMode(false);
    }
  };

  const jumpWalkToFloor = (targetFloor: number) => {
    const cam = cameraRef.current;
    if (!cam) return;
    const y =
      targetFloor === -1
        ? -floorHeight
        : targetFloor === 99
          ? floors * floorHeight
          : targetFloor * floorHeight;
    cam.position.y = y + 12;
    setActiveBuildFloor(targetFloor);
  };

  const pushUndo = useCallback(() => {
    setUndoStack((prev) => [
      ...prev.slice(-19),
      { nodes: stateRef.current.nodes, pipes: stateRef.current.pipes, zones: stateRef.current.zones },
    ]);
  }, []);

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setNodes(last.nodes);
    setPipes(last.pipes);
    setZones(last.zones);
  };

  const loadPreset = (preset: BuildingPreset) => {
    setPresetId(preset.id);
    setFloors(preset.floors);
    setFloorHeight(preset.floorHeight);
    setWidth(preset.width);
    setDepth(preset.depth);
    setNodes(preset.nodes);
    setPipes(preset.pipes);
    setZones(preset.zones);
    setHydrantValves({});
    setSprinklerValves({});
    setSimMode("standby");
    setSelectedNodeId(null);
    setPipeStartPt(null);
    setUndoStack([]);
    setFireFloor(Math.min(1, preset.floors - 1));
  };

  const resetEmptyCustomSite = () => {
    setPresetId("custom-site");
    setFloors(3);
    setFloorHeight(34);
    setWidth(150);
    setDepth(96);
    setNodes([]);
    setPipes([]);
    setZones([
      {
        id: "zone-pump-custom",
        label: "Pump House Zone",
        floor: -1,
        x: 0,
        z: 28,
        width: 110,
        depth: 30,
        color: "#1e293b",
        kind: "pump-room",
      },
    ]);
    setHydrantValves({});
    setSprinklerValves({});
    setSimMode("standby");
    setRightTab("build");
    setBuildAction("place-equipment");
    setSelectedNodeId(null);
    setPipeStartPt(null);
  };

  // Initialize Three.js WebGL Scene (Hardened + Context Loss + Clean Disposal)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const initW = Math.max(320, container.clientWidth);
    const initH = Math.max(240, container.clientHeight);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xcbd5e1);
    scene.fog = new THREE.FogExp2(0xcbd5e1, 0.00075);
    sceneRef.current = scene;

    // Tightened camera near/far ratio reduces Z-fighting on staircases & slabs
    const camera = new THREE.PerspectiveCamera(46, initW / initH, 2, 1200);
    camera.position.set(270, 210, 310);
    cameraRef.current = camera;

    // 2-Tier WebGLRenderer creation: try high-performance first, then safe default fallback
    let renderer: THREE.WebGLRenderer | null = null;
    let lastErr = "";
    const testCanvas = document.createElement("canvas");
    const hasWebGL = Boolean(
      typeof window !== "undefined" &&
        window.WebGLRenderingContext &&
        (testCanvas.getContext("webgl2") ||
          testCanvas.getContext("webgl") ||
          testCanvas.getContext("experimental-webgl"))
    );

    if (hasWebGL) {
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isMobile,
          powerPreference: "high-performance",
          preserveDrawingBuffer: true,
        });
      } catch (e1) {
        lastErr = e1 instanceof Error ? e1.message : String(e1);
        try {
          renderer = new THREE.WebGLRenderer({
            antialias: false,
            powerPreference: "default",
            preserveDrawingBuffer: true,
            failIfMajorPerformanceCaveat: false,
          });
        } catch (e2) {
          lastErr = e2 instanceof Error ? e2.message : String(e2);
          renderer = null;
        }
      }
    } else {
      lastErr = "WebGLRenderingContext is unavailable or disabled on this browser/GPU.";
    }

    if (!renderer) {
      console.error("FireStudio WebGL init failed:", {
        error: lastErr,
        ua: typeof navigator !== "undefined" ? navigator.userAgent : "ssr",
        size: `${initW}x${initH}`,
      });
      queueMicrotask(() => setWebglError(lastErr));
      return;
    }

    const maxPixelRatio = isMobile ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    renderer.setSize(initW, initH);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      setSceneVersion((v) => v + 1);
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored, false);

    // Studio PMREM PBR reflections (guarded for older/restricted WebGL drivers)
    let envTexture: THREE.Texture | null = null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new RoomEnvironment();
      envTexture = pmrem.fromScene(envScene, 0.04).texture;
      scene.environment = envTexture;
      disposeObject(envScene);
      pmrem.dispose();
    } catch {
      // Fallback gracefully without PMREM environment map
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxDistance = 850;
    controls.minDistance = 30;
    controls.target.set(0, 35, 0);
    controlsRef.current = controls;

    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 1.15);
    scene.add(hemi);
    hemiLightRef.current = hemi;

    // Single primary shadow-casting light with optimized shadow map & bias
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.8);
    sun.position.set(180, 280, 190);
    sun.castShadow = true;
    const shadowSize = isMobile ? 512 : 1024;
    sun.shadow.mapSize.width = shadowSize;
    sun.shadow.mapSize.height = shadowSize;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.035;
    sun.shadow.camera.near = 20;
    sun.shadow.camera.far = 700;
    const d = 240;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    scene.add(sun);
    sunLightRef.current = sun;

    const rim = new THREE.DirectionalLight(0x38bdf8, 0.45);
    rim.position.set(-180, 120, -160);
    scene.add(rim);

    const grid = new THREE.GridHelper(560, 44, 0x334155, 0x1e293b);
    grid.position.y = -0.2;
    scene.add(grid);

    const mats = createMaterialBank();
    matsRef.current = mats;
    sharedMatSetRef.current = new Set(Object.values(mats));

    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);
    dynamicGroupRef.current = dynamicGroup;

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);
    const resizeObs =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(handleResize) : null;
    resizeObs?.observe(container);

    let animId = 0;
    let fpsFrames = 0;
    let fpsLastTime = performance.now();
    const clock = new THREE.Clock();
    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();
    const animDummy = new THREE.Object3D();
    const lerpPt = new THREE.Vector3();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.08, clock.getDelta());
      const t = clock.elapsedTime;

      if (flowInstRef.current && flowInstRef.current.items.length > 0) {
        const { inst, items } = flowInstRef.current;
        for (let i = 0; i < items.length; i++) {
          const dot = items[i];
          const progress = (t * 0.48 + dot.offset) % 1;
          lerpPt.lerpVectors(dot.from, dot.to, progress);
          animDummy.position.copy(lerpPt);
          animDummy.scale.setScalar(1);
          animDummy.updateMatrix();
          inst.setMatrixAt(i, animDummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
      }

      if (fireInstRef.current && fireInstRef.current.items.length > 0) {
        const { inst, items } = fireInstRef.current;
        for (let i = 0; i < items.length; i++) {
          const p = items[i];
          const cycle = (t * p.speed + p.phase) % 1;
          animDummy.position.set(
            p.basePos.x + Math.sin(t * 4 + p.phase * 6) * 2.5,
            p.basePos.y + cycle * 22,
            p.basePos.z
          );
          animDummy.scale.setScalar(Math.max(0.25, 1.3 - cycle * 0.9));
          animDummy.updateMatrix();
          inst.setMatrixAt(i, animDummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
      }

      if (sprayInstRef.current && sprayInstRef.current.items.length > 0) {
        const { inst, items } = sprayInstRef.current;
        for (let i = 0; i < items.length; i++) {
          const sp = items[i];
          const cycle = (t * 1.45 + sp.phase) % 1;
          const spread = cycle * 12;
          animDummy.position.set(
            sp.origin.x + Math.cos(sp.phase * 18) * spread,
            sp.origin.y - cycle * 24,
            sp.origin.z + Math.sin(sp.phase * 18) * spread
          );
          animDummy.scale.setScalar(1);
          animDummy.updateMatrix();
          inst.setMatrixAt(i, animDummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
      }

      // Animate People (idle bobbing or evacuating toward staircase)
      const evacActive = isEvacuatingRef.current;
      for (const ch of charMeshesRef.current) {
        if (evacActive && ch.evac) {
          const factor = 0.5 + 0.5 * Math.sin(t * 0.65 + ch.phase);
          ch.group.position.lerpVectors(ch.home, ch.evac, factor);
          ch.group.position.y = ch.home.y + Math.abs(Math.sin(t * 7 + ch.phase)) * 0.55;
        } else {
          ch.group.position.copy(ch.home);
          ch.group.position.y = ch.home.y + Math.sin(t * 2 + ch.phase) * 0.25;
        }
      }

      if (walkModeRef.current) {
        camera.rotation.order = "YXZ";
        camera.rotation.y = walkEulerRef.current.yaw;
        camera.rotation.x = walkEulerRef.current.pitch;
        camera.rotation.z = 0;

        const keys = walkKeysRef.current;
        const speed = 70 * dt;
        forward.set(-Math.sin(walkEulerRef.current.yaw), 0, -Math.cos(walkEulerRef.current.yaw)).normalize();
        right.set(Math.cos(walkEulerRef.current.yaw), 0, -Math.sin(walkEulerRef.current.yaw)).normalize();

        if (keys.has("KeyW") || keys.has("ArrowUp")) camera.position.addScaledVector(forward, speed);
        if (keys.has("KeyS") || keys.has("ArrowDown")) camera.position.addScaledVector(forward, -speed);
        if (keys.has("KeyD") || keys.has("ArrowRight")) camera.position.addScaledVector(right, speed);
        if (keys.has("KeyA") || keys.has("ArrowLeft")) camera.position.addScaledVector(right, -speed);
        if (keys.has("KeyE") || keys.has("Space")) camera.position.y += speed * 0.7;
        if (keys.has("KeyQ") || keys.has("ShiftLeft") || keys.has("ShiftRight")) camera.position.y -= speed * 0.7;
      } else {
        controls.update();
      }

      // Update live 60fps Direction Compass HUD without React re-renders
      if (compassElRef.current) {
        camera.getWorldDirection(camDirVecRef.current);
        const dx = camDirVecRef.current.x;
        const dz = camDirVecRef.current.z;
        // -Z is North (0°), +X is East (90°), +Z is South (180°), -X is West (270°)
        const deg = Math.round(((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360);
        const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
        const cardinal = dirs[Math.round(deg / 45) % 8];
        const elev =
          camera.position.y < -4
            ? "Basement"
            : camera.position.y >= stateRef.current.floors * stateRef.current.floorHeight - 2
              ? "Terrace"
              : `Floor ${Math.max(0, Math.floor(camera.position.y / stateRef.current.floorHeight))}`;
        compassElRef.current.textContent = `${cardinal} ${deg}° • ${elev}`;
      }

      if (minimapDotRef.current) {
        const nx = Math.max(4, Math.min(96, 50 + (camera.position.x / 280) * 44));
        const nz = Math.max(4, Math.min(76, 40 + (camera.position.z / 220) * 34));
        minimapDotRef.current.style.left = `${nx}px`;
        minimapDotRef.current.style.top = `${nz}px`;
      }

      if (renderer) {
        renderer.render(scene, camera);
        fpsFrames += 1;
        const nowMs = performance.now();
        if (nowMs - fpsLastTime >= 1000) {
          if (perfElRef.current) {
            const fps = Math.round((fpsFrames * 1000) / (nowMs - fpsLastTime));
            perfElRef.current.textContent = `${fps} FPS • ${renderer.info.render.calls} draws`;
          }
          fpsFrames = 0;
          fpsLastTime = nowMs;
        }
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      resizeObs?.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      disposeObject(dynamicGroup, sharedMatSetRef.current);
      disposeObject(grid);
      for (const m of Object.values(mats)) {
        m.dispose();
      }
      if (envTexture) envTexture.dispose();
      controls.dispose();
      try {
        renderer.forceContextLoss();
      } catch {
        // ignore
      }
      renderer.dispose();
      fireAudio.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Sync 3 Render Modes (Realistic Daylight / Night Drill / Blueprint)
  useEffect(() => {
    const scene = sceneRef.current;
    const hemi = hemiLightRef.current;
    const sun = sunLightRef.current;
    const renderer = rendererRef.current;
    if (!scene || !hemi || !sun || !renderer) return;

    if (renderMode === "realistic") {
      scene.background = new THREE.Color(0xcbd5e1);
      scene.fog = new THREE.FogExp2(0xcbd5e1, 0.00075);
      hemi.intensity = 1.15;
      sun.intensity = 1.8;
      renderer.toneMappingExposure = 1.12;
    } else if (renderMode === "night") {
      scene.background = new THREE.Color(0x060b19);
      scene.fog = new THREE.FogExp2(0x060b19, 0.0014);
      hemi.intensity = 0.55;
      sun.intensity = 0.85;
      renderer.toneMappingExposure = 1.2;
    } else {
      scene.background = new THREE.Color(0x0a192f);
      scene.fog = new THREE.FogExp2(0x0a192f, 0.0011);
      hemi.intensity = 0.95;
      sun.intensity = 1.2;
      renderer.toneMappingExposure = 1.15;
    }
  }, [renderMode]);

  // Rebuild 3D Building, Pipes, Equipment, Characters & Effects (with full GPU disposal)
  const [modelsReady, setModelsReady] = useState(false);

  useEffect(() => {
    let active = true;
    preloadFireModels().then(() => {
      if (active) setModelsReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const group = dynamicGroupRef.current;
    const mats = matsRef.current;
    if (!group || !mats) return;

    disposeObject(group, sharedMatSetRef.current);
    flowInstRef.current = null;
    fireInstRef.current = null;
    sprayInstRef.current = null;
    charMeshesRef.current = [];

    const isPumpRunning = failover.activePump !== "none";
    const baseY = -floorHeight;

    // 0. Large Land Plot, Gates A/B/C/D, Guard Cabin, Parking, Trees & Fire Tender
    if (isolateFloor === "all") {
      group.add(createSiteEnvironment(width, depth, mats, isFireDrill));
    }

    // 0b. Emergency Exit Staircase + Lift Shaft & Recall + Refuge Area + Terrace LMR
    group.add(
      createStaircaseAndLiftCore(
        floors,
        floorHeight,
        -width / 2 + 18,
        -depth / 2 + 16,
        mats,
        isFireDrill
      )
    );

    // 1. Basement Slab + Multi-Zone Basement Parking & Ramp
    if (isolateFloor === "all" || isolateFloor === -1) {
      const baseSlab = new THREE.Mesh(
        new THREE.BoxGeometry(width + 12, 2.2, depth + 12),
        mats.concrete
      );
      baseSlab.position.set(0, baseY - 1.1, 0);
      baseSlab.receiveShadow = true;
      group.add(baseSlab);
      group.add(createBasementParkingLayout(baseY, floorHeight, width, depth, mats));
    }

    // 2. Ground + Upper Floors + Columns + Curtain Walls (InstancedMesh -> 4 draw calls total!)
    const visibleFloors: number[] = [];
    for (let f = 0; f <= floors; f++) {
      const isTerrace = f === floors;
      if (isolateFloor !== "all" && !isTerrace && isolateFloor !== f) continue;
      if (isolateFloor !== "all" && isTerrace && isolateFloor !== 99) continue;
      visibleFloors.push(f);
    }

    if (visibleFloors.length > 0) {
      const dummy = new THREE.Object3D();
      const slabGeo = new THREE.BoxGeometry(width, 1.8, depth);
      const slabInst = new THREE.InstancedMesh(slabGeo, mats.concrete, visibleFloors.length);
      slabInst.receiveShadow = true;
      slabInst.castShadow = true;
      visibleFloors.forEach((f, idx) => {
        dummy.position.set(0, f * floorHeight - 0.9, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        slabInst.setMatrixAt(idx, dummy.matrix);
      });
      slabInst.instanceMatrix.needsUpdate = true;
      group.add(slabInst);

      const nonTerrace = visibleFloors.filter((f) => f < floors);
      if (nonTerrace.length > 0) {
        const colGeo = new THREE.BoxGeometry(3.2, floorHeight, 3.2);
        const colInst = new THREE.InstancedMesh(colGeo, mats.darkSteel, nonTerrace.length * 4);
        colInst.castShadow = true;

        const wallMat = xrayWalls
          ? mats.glass
          : new THREE.MeshStandardMaterial({
              color: 0x334155,
              roughness: 0.7,
              transparent: true,
              opacity: 0.65,
            });
        const fbGeo = new THREE.BoxGeometry(width, floorHeight - 2, 0.8);
        const sideGeo = new THREE.BoxGeometry(0.8, floorHeight - 2, depth);
        const fbInst = new THREE.InstancedMesh(fbGeo, wallMat, nonTerrace.length * 2);
        const sideInst = new THREE.InstancedMesh(sideGeo, wallMat, nonTerrace.length * 2);

        let cIdx = 0;
        let wIdx = 0;
        for (const f of nonTerrace) {
          const midY = f * floorHeight + floorHeight / 2;
          for (const cx of [-width / 2 + 2, width / 2 - 2]) {
            for (const cz of [-depth / 2 + 2, depth / 2 - 2]) {
              dummy.position.set(cx, midY, cz);
              dummy.updateMatrix();
              colInst.setMatrixAt(cIdx++, dummy.matrix);
            }
          }
          for (const zSign of [-1, 1]) {
            dummy.position.set(0, midY, (zSign * depth) / 2);
            dummy.updateMatrix();
            fbInst.setMatrixAt(wIdx, dummy.matrix);
            dummy.position.set((zSign * width) / 2, midY, 0);
            dummy.updateMatrix();
            sideInst.setMatrixAt(wIdx, dummy.matrix);
            wIdx += 1;
          }
        }
        colInst.instanceMatrix.needsUpdate = true;
        fbInst.instanceMatrix.needsUpdate = true;
        sideInst.instanceMatrix.needsUpdate = true;
        group.add(colInst, fbInst, sideInst);
      }
    }

    // 3. Architectural Zones
    for (const z of zones) {
      if (isolateFloor !== "all" && z.floor !== isolateFloor) continue;
      const zy = z.floor === -1 ? baseY : z.floor * floorHeight;
      const zoneMat = new THREE.MeshStandardMaterial({
        color: z.color,
        transparent: true,
        opacity: 0.24,
        roughness: 0.6,
      });
      const zBox = new THREE.Mesh(
        new THREE.BoxGeometry(z.width, floorHeight * 0.75, z.depth),
        zoneMat
      );
      zBox.position.set(z.x, zy + floorHeight * 0.375, z.z);
      group.add(zBox);
    }

    // 4. Pipes + Instanced Animated Water Flow (1 draw call for all flow beads!)
    const flowItems: { from: THREE.Vector3; to: THREE.Vector3; offset: number }[] = [];
    for (const p of pipes) {
      const pipeGroup = createPipeAssembly(p, mats);
      group.add(pipeGroup);

      if (isPumpRunning && showPipeFlow && p.system !== "alarm-loop") {
        const fromV = new THREE.Vector3(...p.from);
        const toV = new THREE.Vector3(...p.to);
        for (let k = 0; k < 3; k++) {
          flowItems.push({ from: fromV, to: toV, offset: k / 3 });
        }
      }
    }
    if (flowItems.length > 0) {
      const flowGeo = new THREE.SphereGeometry(1.15, 8, 8);
      const flowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const flowInst = new THREE.InstancedMesh(flowGeo, flowMat, flowItems.length);
      group.add(flowInst);
      flowInstRef.current = { inst: flowInst, items: flowItems };
    }

    // 5. Equipment Assemblies + Instanced Sprinkler Spray Droplets (1 draw call!)
    const sprayItems: { origin: THREE.Vector3; phase: number }[] = [];
    for (const n of nodes) {
      if (isolateFloor !== "all" && n.floor !== isolateFloor) continue;

      let valveOpen = true;
      if (n.id.startsWith("bv-hyd-f")) {
        valveOpen = hydrantValves[n.floor] !== false;
      } else if (n.id.startsWith("bv-spr-f")) {
        valveOpen = sprinklerValves[n.floor] !== false;
      }

      const nodeAlarmActive =
        n.kind === "flow-switch"
          ? activeSprinklerFlow && n.floor === fireFloor
          : n.kind === "alarm-valve"
            ? activeSprinklerFlow
            : isFireDrill;

      const eq = createEquipmentAssembly(n, mats, {
        isSelected: n.id === selectedNodeId,
        isAlarmActive: nodeAlarmActive,
        isOpen: valveOpen,
      });
      group.add(eq);

      if (activeSprinklerFlow && n.category === "sprinkler" && n.floor === fireFloor) {
        for (let d = 0; d < 8; d++) {
          sprayItems.push({ origin: new THREE.Vector3(n.x, n.y - 2, n.z), phase: d / 8 });
        }
      }
    }
    if (sprayItems.length > 0) {
      const dropGeo = new THREE.SphereGeometry(0.55, 6, 6);
      const dropMat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.78,
      });
      const sprayInst = new THREE.InstancedMesh(dropGeo, dropMat, sprayItems.length);
      group.add(sprayInst);
      sprayInstRef.current = { inst: sprayInst, items: sprayItems };
    }

    // 6. Character People (Guard, Maintenance, Engineers, Floor Staff)
    if (showCharacters) {
      const actors = buildCharactersForPreset(presetId, floors, width, depth);
      actors.forEach((actor, idx) => {
        if (isolateFloor !== "all" && actor.floor !== isolateFloor) return;
        const fy = actor.floor === -1 ? baseY : actor.floor * floorHeight;
        const charGroup = createCharacterAssembly(actor, fy);
        group.add(charGroup);
        charMeshesRef.current.push({
          group: charGroup,
          home: new THREE.Vector3(actor.x, fy, actor.z),
          evac: actor.evacuateTo
            ? new THREE.Vector3(actor.evacuateTo[0], fy, actor.evacuateTo[1])
            : undefined,
          phase: idx * 0.9,
        });
      });
    }

    // 7. Instanced Fire & Smoke Plume on Selected Fire Floor (1 draw call!)
    if (isFireDrill) {
      const fy = fireFloor * floorHeight;
      const fireLight = new THREE.PointLight(0xf97316, 4.5, 110);
      fireLight.position.set(12, fy + 10, 8);
      group.add(fireLight);

      const flameGeo = new THREE.SphereGeometry(2.6, 8, 8);
      const flameMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.8 });
      const fireInst = new THREE.InstancedMesh(flameGeo, flameMat, 16);
      const fireItems: { basePos: THREE.Vector3; speed: number; phase: number }[] = [];
      const col = new THREE.Color();
      for (let i = 0; i < 16; i++) {
        const isSmoke = i > 10;
        col.setHex(isSmoke ? 0x334155 : i % 2 === 0 ? 0xf97316 : 0xfacc15);
        fireInst.setColorAt(i, col);
        fireItems.push({
          basePos: new THREE.Vector3(
            12 + ((i % 4) - 1.5) * 2.4,
            fy + 2,
            8 + (Math.floor(i / 4) - 1.5) * 2.4
          ),
          speed: 0.65 + (i % 5) * 0.12,
          phase: i / 16,
        });
      }
      if (fireInst.instanceColor) fireInst.instanceColor.needsUpdate = true;
      group.add(fireInst);
      fireInstRef.current = { inst: fireInst, items: fireItems };

      // Dynamic Smoke Layer responding to Pressurization / Jet Fans / Fire Dampers
      const hasSmokeControl = nodes.some(
        (n) =>
          (n.kind === "pressurization-fan" || n.kind === "jet-fan" || n.kind === "fire-damper") &&
          (n.floor === fireFloor || n.floor === 99 || n.floor === -1)
      );
      const smokeGeo = new THREE.PlaneGeometry(width * 0.92, depth * 0.92);
      smokeGeo.rotateX(Math.PI / 2);
      const smokeMat = new THREE.MeshBasicMaterial({
        color: hasSmokeControl ? 0x475569 : 0x1e293b,
        transparent: true,
        opacity: hasSmokeControl ? 0.22 : 0.48,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const smokeLayer = new THREE.Mesh(smokeGeo, smokeMat);
      smokeLayer.position.set(0, fy + floorHeight - (hasSmokeControl ? 2.5 : 7.5), 0);
      group.add(smokeLayer);
    }

    // 8. Instanced Sprinkler Coverage & Hydrant Hose-Reach Rings
    if (showCoverage) {
      const spNodes = nodes.filter(
        (n) =>
          (isolateFloor === "all" || n.floor === isolateFloor) &&
          (n.kind === "sprinkler-pendent" || n.kind === "sprinkler-upright" || n.kind === "curtain-nozzle")
      );
      if (spNodes.length > 0) {
        const spGeo = new THREE.CircleGeometry(8.5, 24);
        spGeo.rotateX(-Math.PI / 2);
        const spMat = new THREE.MeshBasicMaterial({
          color: 0x22c55e,
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const spInst = new THREE.InstancedMesh(spGeo, spMat, spNodes.length);
        const dm = new THREE.Object3D();
        spNodes.forEach((n, i) => {
          const fy = n.floor === -1 ? baseY : n.floor * floorHeight;
          dm.position.set(n.x, fy + 0.55, n.z);
          dm.rotation.set(0, 0, 0);
          dm.scale.setScalar(1);
          dm.updateMatrix();
          spInst.setMatrixAt(i, dm.matrix);
        });
        spInst.instanceMatrix.needsUpdate = true;
        group.add(spInst);
      }

      const hyNodes = nodes.filter(
        (n) =>
          (isolateFloor === "all" || n.floor === isolateFloor) &&
          (n.kind === "landing-valve" || n.kind === "yard-hydrant" || n.kind === "hose-door" || n.kind === "foam-monitor")
      );
      if (hyNodes.length > 0) {
        const hyGeo = new THREE.RingGeometry(24, 25.6, 32);
        hyGeo.rotateX(-Math.PI / 2);
        const hyMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.35,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const hyInst = new THREE.InstancedMesh(hyGeo, hyMat, hyNodes.length);
        const dm = new THREE.Object3D();
        hyNodes.forEach((n, i) => {
          const fy = n.floor === -1 ? baseY : n.floor * floorHeight;
          dm.position.set(n.x, fy + 0.65, n.z);
          dm.rotation.set(0, 0, 0);
          dm.scale.setScalar(1);
          dm.updateMatrix();
          hyInst.setMatrixAt(i, dm.matrix);
        });
        hyInst.instanceMatrix.needsUpdate = true;
        group.add(hyInst);
      }
    }

    if (pipeStartPt) {
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(2.4, 14, 14),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee })
      );
      marker.position.set(...pipeStartPt);
      group.add(marker);
    }
  }, [
    activeSprinklerFlow,
    depth,
    failover.activePump,
    fireFloor,
    floorHeight,
    floors,
    hydrantValves,
    isFireDrill,
    isolateFloor,
    modelsReady,
    nodes,
    pipeStartPt,
    pipes,
    presetId,
    sceneVersion,
    selectedNodeId,
    showCharacters,
    showCoverage,
    showPipeFlow,
    sprinklerValves,
    width,
    xrayWalls,
    zones,
  ]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const renderer = rendererRef.current;
    const camera = cameraRef.current;
    const group = dynamicGroupRef.current;
    if (!renderer || !camera || !group) return;

    const st = stateRef.current;
    const isLocked = Boolean(document.pointerLockElement);

    if (walkModeRef.current && !isLocked && st.buildAction === "select") {
      renderer.domElement.requestPointerLock?.();
      return;
    }

    const rect = renderer.domElement.getBoundingClientRect();
    const mouse =
      walkModeRef.current && isLocked
        ? new THREE.Vector2(0, 0)
        : new THREE.Vector2(
            ((e.clientX - rect.left) / rect.width) * 2 - 1,
            -((e.clientY - rect.top) / rect.height) * 2 + 1
          );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);

    if (st.buildAction === "select") {
      const hits = raycaster.intersectObjects(group.children, true);
      for (const hit of hits) {
        let obj: THREE.Object3D | null = hit.object;
        while (obj) {
          if (obj.userData?.nodeId) {
            const id: string = obj.userData.nodeId;
            setSelectedNodeId(id);
            const clickedNode = st.nodes.find((n) => n.id === id);
            if (clickedNode?.kind === "butterfly-valve") {
              if (id.startsWith("bv-hyd-f")) {
                setHydrantValves((prev) => {
                  const nextOpen = prev[clickedNode.floor] === false;
                  fireAudio.playValveClick(nextOpen);
                  return { ...prev, [clickedNode.floor]: nextOpen };
                });
              } else if (id.startsWith("bv-spr-f")) {
                setSprinklerValves((prev) => {
                  const nextOpen = prev[clickedNode.floor] === false;
                  fireAudio.playValveClick(nextOpen);
                  return { ...prev, [clickedNode.floor]: nextOpen };
                });
              }
            }
            return;
          }
          obj = obj.parent;
        }
      }
      setSelectedNodeId(null);
      return;
    }

    const basePlaneY =
      st.activeBuildFloor === -1
        ? -st.floorHeight
        : st.activeBuildFloor === 99
          ? st.floors * st.floorHeight
          : st.activeBuildFloor * st.floorHeight;

    const mountOffset =
      st.buildAction === "place-equipment" &&
      st.selectedCatalogItem.mountType === "ceiling"
        ? st.floorHeight - 3
        : st.buildAction === "place-equipment" &&
            st.selectedCatalogItem.mountType === "wall"
          ? 10
          : st.buildAction === "route-pipe"
            ? 10
            : 0;

    const targetY = basePlaneY + mountOffset;
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -targetY);
    const pt = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(plane, pt)) return;

    const snapX = Math.round(pt.x / 2) * 2;
    const snapZ = Math.round(pt.z / 2) * 2;

    if (st.buildAction === "place-equipment") {
      pushUndo();
      const customMeta = st.activeCustomGlbKey
        ? st.customGlbItems.find((c) => c.key === st.activeCustomGlbKey)
        : undefined;
      const item = st.selectedCatalogItem;
      const newNode: SimNode3D = customMeta
        ? {
            id: `custom-glb-${Date.now()}`,
            label: customMeta.label,
            category: "suppression",
            kind: "custom-glb",
            customModelKey: customMeta.key,
            floor: st.activeBuildFloor,
            x: snapX,
            y: targetY,
            z: snapZ,
            spec: "User-Imported Custom 3D .GLB Model",
            codeRef: "Custom BIM / GLB Asset",
          }
        : {
            id: `custom-${item.kind}-${Date.now()}`,
            label: item.label,
            category: item.category,
            kind: item.kind,
            floor: st.activeBuildFloor,
            x: snapX,
            y: targetY,
            z: snapZ,
            spec: item.defaultSpec,
            codeRef: item.codeRef,
          };
      setNodes((prev) => [...prev, newNode]);
      setSelectedNodeId(newNode.id);
    } else if (st.buildAction === "route-pipe") {
      const clickedPt: [number, number, number] = [snapX, targetY, snapZ];
      if (!st.pipeStartPt) {
        setPipeStartPt(clickedPt);
      } else {
        pushUndo();
        const newPipe: PipeSegment3D = {
          id: `pipe-custom-${Date.now()}`,
          label: `${st.pipeDia}mm ${st.pipeSystem.toUpperCase()} Custom Run`,
          system: st.pipeSystem,
          from: st.pipeStartPt,
          to: clickedPt,
          diaMm: st.pipeDia,
        };
        setPipes((prev) => [...prev, newPipe]);
        setPipeStartPt(null);
      }
    }
  };

  const setCameraPreset = (preset: "iso" | "pumproom" | "terrace" | "front") => {
    const cam = cameraRef.current;
    const ctrls = controlsRef.current;
    if (!cam || !ctrls) return;
    if (preset === "iso") {
      cam.position.set(270, 210, 310);
      ctrls.target.set(0, 35, 0);
    } else if (preset === "pumproom") {
      cam.position.set(0, -floorHeight + 36, depth * 0.95);
      ctrls.target.set(0, -floorHeight + 8, depth * 0.25);
    } else if (preset === "terrace") {
      cam.position.set(120, floors * floorHeight + 65, 130);
      ctrls.target.set(0, floors * floorHeight, 0);
    } else {
      cam.position.set(0, 60, 260);
      ctrls.target.set(0, 45, 0);
    }
    ctrls.update();
  };

  const panCameraStep = (dx: number, dz: number) => {
    const cam = cameraRef.current;
    const ctrls = controlsRef.current;
    if (!cam || !ctrls) return;
    const forward = new THREE.Vector3();
    cam.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    const move = new THREE.Vector3()
      .addScaledVector(right, dx)
      .addScaledVector(forward, dz);
    cam.position.add(move);
    if (!walkModeRef.current) {
      ctrls.target.add(move);
      ctrls.update();
    }
  };

  const zoomCameraStep = (factor: number) => {
    const cam = cameraRef.current;
    const ctrls = controlsRef.current;
    if (!cam || !ctrls) return;
    const dir = new THREE.Vector3().subVectors(ctrls.target, cam.position);
    cam.position.addScaledVector(dir, factor);
    ctrls.update();
  };

  const handleSnapshotPng = () => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const url = renderer.domElement.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `sge-firestudio-${presetId}.png`;
    a.click();
  };

  const handleAutoPlaceSafety = (isOrdinaryHazard: boolean) => {
    pushUndo();
    const generated = autoPopulateFloorSafetyDevices(
      floors,
      floorHeight,
      width,
      depth,
      isOrdinaryHazard
    );
    setNodes((prev) => [...prev, ...generated]);
  };

  const handleSaveProjectJson = () => {
    const payload = {
      presetId,
      floors,
      floorHeight,
      width,
      depth,
      nodes,
      pipes,
      zones,
    };
    try {
      localStorage.setItem("sge-firestudio-saved", JSON.stringify(payload));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sge-firestudio-site-${presetId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadProjectJson = () => {
    const raw = localStorage.getItem("sge-firestudio-saved");
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
      if (typeof data.floors === "number") setFloors(data.floors);
      if (typeof data.floorHeight === "number") setFloorHeight(data.floorHeight);
      if (typeof data.width === "number") setWidth(data.width);
      if (typeof data.depth === "number") setDepth(data.depth);
      if (Array.isArray(data.nodes)) setNodes(data.nodes);
      if (Array.isArray(data.pipes)) setPipes(data.pipes);
      if (Array.isArray(data.zones)) setZones(data.zones);
      setPresetId("custom-site");
      setSimMode("standby");
    } catch {
      // ignore invalid saved json
    }
  };

  const handleExportGlb = () => {
    const group = dynamicGroupRef.current;
    if (!group) return;
    const exporter = new GLTFExporter();
    exporter.parse(
      group,
      (result) => {
        const blob =
          result instanceof ArrayBuffer
            ? new Blob([result], { type: "model/gltf-binary" })
            : new Blob([JSON.stringify(result)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `sge-firestudio-${presetId}.${result instanceof ArrayBuffer ? "glb" : "gltf"}`;
        a.click();
        URL.revokeObjectURL(url);
      },
      () => {},
      { binary: true }
    );
  };

  const handleExportBoqCsv = () => {
    const boq = computeProjectBOQ(nodes, pipes);
    const lines = [
      "Item Description,Specification / Standard,Quantity,Unit",
      ...boq.map(
        (r) => `"${r.item.replace(/"/g, '""')}","${r.spec.replace(/"/g, '""')}",${r.qty},${r.unit}`
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sge-fire-boq-${presetId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteSelected = () => {
    if (!selectedNodeId) return;
    pushUndo();
    setNodes((prev) => prev.filter((n) => n.id !== selectedNodeId));
    setSelectedNodeId(null);
  };

  const addCustomRoom = (kind: BuildingZone3D["kind"], label: string, color: string) => {
    pushUndo();
    setZones((prev) => [
      ...prev,
      {
        id: `zone-${Date.now()}`,
        label,
        floor: activeBuildFloor,
        x: 0,
        z: 0,
        width: 36,
        depth: 28,
        color,
        kind,
      },
    ]);
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // ignore
    }
  };

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || null,
    [nodes, selectedNodeId]
  );

  // Automated MEP Clash & Clearance Checks
  const clashChecks = useMemo(() => {
    const protectedZones = zones.filter(
      (z) => z.kind === "staircase" || z.kind === "electrical-room"
    );
    let shaftPenetrations = 0;
    for (const p of pipes) {
      if (p.system === "alarm-loop") continue;
      const mx = (p.from[0] + p.to[0]) / 2;
      const mz = (p.from[2] + p.to[2]) / 2;
      const hitsZone = protectedZones.some(
        (z) =>
          Math.abs(mx - z.x) < z.width / 2 && Math.abs(mz - z.z) < z.depth / 2
      );
      if (hitsZone) shaftPenetrations++;
    }
    const hasDamperOrDoor = nodes.some(
      (n) => n.kind === "fire-damper" || n.kind === "fire-door"
    );
    const hasElectric = nodes.some((n) => n.kind === "pump-electric");
    const hasDiesel = nodes.some((n) => n.kind === "pump-diesel");
    const hasJockey = nodes.some((n) => n.kind === "pump-jockey");
    const spCount = nodes.filter(
      (n) =>
        n.kind === "sprinkler-pendent" ||
        n.kind === "sprinkler-upright" ||
        n.kind === "curtain-nozzle"
    ).length;

    return [
      {
        id: "clash-shaft",
        title: "Shaft & Electrical Room Pipe Clearance",
        passed: shaftPenetrations === 0 || hasDamperOrDoor,
        detail:
          shaftPenetrations === 0
            ? "0 unsealed MEP pipe penetrations across protected cores."
            : hasDamperOrDoor
              ? `${shaftPenetrations} pipe crossing(s) protected by Fire Damper / Fire Door.`
              : `${shaftPenetrations} pipe(s) cross Staircase/Electrical zones without Fire Damper.`,
      },
      {
        id: "clash-pumps",
        title: "Pump Room Redundancy Triad (NBC Cl. 5.1)",
        passed: hasElectric && hasDiesel && hasJockey,
        detail:
          hasElectric && hasDiesel && hasJockey
            ? "Main Electric + Standby Diesel + Jockey pump triad verified."
            : "Missing Main Electric, Diesel Standby, or Jockey pump.",
      },
      {
        id: "clash-sprinkler",
        title: "Sprinkler & Curtain Head Coverage",
        passed: spCount >= 4,
        detail: `${spCount} sprinkler / curtain nozzle(s) active across floor plates.`,
      },
    ];
  }, [nodes, pipes, zones]);

  const hydraulics = useMemo(
    () =>
      computeFloorHydraulics(
        floors,
        simMode,
        failover.basePressureKg,
        hydrantValves,
        sprinklerValves
      ),
    [failover.basePressureKg, floors, hydrantValves, simMode, sprinklerValves]
  );

  const nocAudit = useMemo(
    () => runNbcComplianceAudit(nodes, pipes, floors),
    [floors, nodes, pipes]
  );

  const boqRows = useMemo(() => computeProjectBOQ(nodes, pipes), [nodes, pipes]);
  const passedCount = nocAudit.filter((c) => c.passed).length;

  const handleExportNocPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("SGE FireStudio — NBC 2016 Fire NOC & BOQ Report", 14, 18);
    doc.setFontSize(10);
    doc.text(
      `Site: ${presetId} | Floors: ${floors} | Audit Score: ${passedCount}/${nocAudit.length} Passed`,
      14,
      25
    );

    const renderer = rendererRef.current;
    if (renderer) {
      const imgData = renderer.domElement.toDataURL("image/png");
      doc.addImage(imgData, "PNG", 14, 30, 180, 92);
    }

    let y = 130;
    doc.setFontSize(11);
    doc.text("NBC 2016 Compliance Checks:", 14, y);
    y += 6;
    doc.setFontSize(9);
    for (const c of nocAudit) {
      doc.text(`[${c.passed ? "PASS" : "FAIL"}] ${c.title} — ${c.detail}`, 14, y);
      y += 5;
    }

    y += 4;
    doc.setFontSize(11);
    doc.text("Floor Hydraulic Summary:", 14, y);
    y += 6;
    doc.setFontSize(9);
    for (const h of hydraulics) {
      doc.text(
        `${h.label}: ${h.residualPressureKg} kg/cm² | Vel: ${h.velocityMs} m/s | Status: ${h.status}`,
        14,
        y
      );
      y += 5;
    }

    doc.addPage();
    doc.setFontSize(12);
    doc.text(`Bill of Quantities (${boqRows.length} Items)`, 14, 18);
    let by = 26;
    doc.setFontSize(9);
    for (const r of boqRows) {
      if (by > 280) {
        doc.addPage();
        by = 18;
      }
      doc.text(`${r.item} — ${r.qty} ${r.unit} (${r.spec})`, 14, by);
      by += 5.5;
    }

    doc.save(`sge-fire-noc-report-${presetId}.pdf`);
  };

  const closedValveCount =
    Object.values(hydrantValves).filter((v) => v === false).length +
    Object.values(sprinklerValves).filter((v) => v === false).length;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: showStudioDrawer ? "minmax(0, 1fr) 375px" : "minmax(0, 1fr) 0px",
        width: "100vw",
        height: "100dvh",
        overflow: "hidden",
        backgroundColor: "#0b1120",
        color: "#f8fafc",
      }}
    >
      {/* Left: Fullscreen WebGL 3D Viewport */}
      <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
        <div
          ref={mountRef}
          onClick={handleCanvasClick}
          role="region"
          aria-label="SGE FireStudio 3D Interactive Fire Fighting and MEP Simulator"
          style={{
            width: "100%",
            height: "100%",
            cursor:
              buildAction !== "select"
                ? "crosshair"
                : handPanMode
                  ? "grab"
                  : "default",
          }}
        />

        {(webglError || contextLost) && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              backgroundColor: "rgba(11, 17, 32, 0.92)",
              color: "#f8fafc",
              zIndex: 50,
              padding: 24,
              textAlign: "center",
            }}
          >
            <strong style={{ fontSize: "1.05rem", color: "#f87171" }}>
              {contextLost ? "WebGL Graphics Context Paused" : "3D WebGL Unavailable"}
            </strong>
            <span style={{ fontSize: "0.85rem", color: "#cbd5e1", maxWidth: 420 }}>
              {contextLost
                ? "Your GPU paused the 3D view. Reload the page to restore hardware acceleration."
                : webglError}
            </span>
          </div>
        )}

        {/* Top HUD + FACP Banner stacked cleanly in one flex-column */}
        <div
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            right: 12,
            display: "flex",
            flexDirection: "column",
            alignItems: "stretch",
            gap: 8,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              pointerEvents: "none",
            }}
          >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 6,
              padding: "6px 10px",
              borderRadius: 10,
              backgroundColor: "rgba(15, 23, 42, 0.88)",
              border: "1px solid rgba(148, 163, 184, 0.22)",
              backdropFilter: "blur(10px)",
              pointerEvents: "auto",
            }}
          >
            <Link
              href="/tools"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "5px 9px",
                borderRadius: 6,
                backgroundColor: "rgba(255,255,255,0.08)",
                color: "#e2e8f0",
                fontSize: "0.75rem",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              <ArrowLeft size={14} /> Tools
            </Link>

            <select
              value={presetId}
              onChange={(e) => {
                const found = BUILDING_PRESETS.find((p) => p.id === e.target.value);
                if (found) loadPreset(found);
              }}
              style={{
                padding: "5px 8px",
                borderRadius: 6,
                backgroundColor: "#1e293b",
                color: "#f8fafc",
                border: "1px solid rgba(148,163,184,0.3)",
                fontSize: "0.78rem",
                fontWeight: 700,
              }}
            >
              {BUILDING_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
              {presetId === "custom-site" && (
                <option value="custom-site">Custom Built Site</option>
              )}
            </select>

            <button
              type="button"
              onClick={resetEmptyCustomSite}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                padding: "5px 9px",
                borderRadius: 6,
                border: "1px solid rgba(56,189,248,0.4)",
                backgroundColor: "rgba(14,165,233,0.16)",
                color: "#bae6fd",
                fontSize: "0.75rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <Plus size={13} /> Blank Site
            </button>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 5,
              padding: "6px 8px",
              borderRadius: 10,
              backgroundColor: "rgba(15, 23, 42, 0.88)",
              border: "1px solid rgba(148, 163, 184, 0.22)",
              backdropFilter: "blur(10px)",
              pointerEvents: "auto",
            }}
          >
            {/* 3 Render Modes */}
            {(
              [
                { id: "realistic", label: "Realistic" },
                { id: "night", label: "Night" },
                { id: "blueprint", label: "Blueprint" },
              ] as const
            ).map((rm) => (
              <button
                key={rm.id}
                type="button"
                onClick={() => {
                  setRenderMode(rm.id);
                  if (rm.id === "blueprint") setXrayWalls(true);
                }}
                style={{
                  padding: "4px 8px",
                  borderRadius: 6,
                  border: renderMode === rm.id ? "1px solid #38bdf8" : "none",
                  backgroundColor: renderMode === rm.id ? "#0369a1" : "rgba(255,255,255,0.08)",
                  color: "#ffffff",
                  fontSize: "0.71rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {rm.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                if (walkMode) setWalkMode(false);
                setHandPanMode((p) => !p);
              }}
              title="Hand Pan Mode (Drag left/right/forward/back instead of rotating)"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                padding: "4px 8px",
                borderRadius: 6,
                border: handPanMode && !walkMode ? "1px solid #fbbf24" : "none",
                backgroundColor:
                  handPanMode && !walkMode ? "#b45309" : "rgba(255,255,255,0.1)",
                color: "#ffffff",
                fontSize: "0.71rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              <Hand size={13} /> {handPanMode ? "Hand ON" : "Hand"}
            </button>

            <button
              type="button"
              onClick={toggleWalkMode}
              title="Toggle First-Person Walkthrough (Mouse Look + WASD)"
              style={{
                padding: "4px 9px",
                borderRadius: 6,
                border: walkMode ? "1px solid #38bdf8" : "none",
                backgroundColor: walkMode ? "#0284c7" : "rgba(255,255,255,0.12)",
                color: "#ffffff",
                fontSize: "0.72rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              {walkMode ? "Exit Walk" : "Walk (WASD)"}
            </button>

            {(
              [
                { id: "iso", label: "3D Iso" },
                { id: "pumproom", label: "Pump Room" },
                { id: "terrace", label: "Terrace" },
                { id: "front", label: "Elevation" },
              ] as const
            ).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  if (walkMode) setWalkMode(false);
                  setCameraPreset(v.id);
                }}
                style={{
                  padding: "4px 8px",
                  borderRadius: 6,
                  border: "none",
                  backgroundColor: "rgba(255,255,255,0.08)",
                  color: "#e2e8f0",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {v.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setSoundMuted((m) => !m)}
              title={soundMuted ? "Unmute Sound Effects" : "Mute Sound Effects"}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                padding: "4px 8px",
                borderRadius: 6,
                border: "none",
                backgroundColor: soundMuted ? "rgba(239,68,68,0.22)" : "rgba(34,197,94,0.2)",
                color: soundMuted ? "#fca5a5" : "#86efac",
                fontSize: "0.72rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {soundMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
              {soundMuted ? "Muted" : "SFX"}
            </button>

            <button
              type="button"
              onClick={handleExportGlb}
              title="Download 3D Model File (.glb)"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                padding: "4px 8px",
                borderRadius: 6,
                border: "none",
                backgroundColor: "#0f766e",
                color: "#fff",
                fontSize: "0.72rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <Box size={13} /> .GLB
            </button>

            <button
              type="button"
              onClick={handleSnapshotPng}
              title="Download 3D Snapshot PNG"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                padding: "4px 8px",
                borderRadius: 6,
                border: "none",
                backgroundColor: "#2563eb",
                color: "#fff",
                fontSize: "0.72rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <Camera size={13} /> PNG
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              title="Toggle Fullscreen"
              style={{
                display: "inline-flex",
                padding: 5,
                borderRadius: 6,
                border: "none",
                backgroundColor: "rgba(255,255,255,0.08)",
                color: "#e2e8f0",
                cursor: "pointer",
              }}
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>

            <button
              type="button"
              onClick={() => setShowHelpModal((v) => !v)}
              title="Keyboard Shortcuts & Controls (?)"
              aria-label="Keyboard Shortcuts and Controls"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                padding: "4px 7px",
                borderRadius: 6,
                border: showHelpModal ? "1px solid #38bdf8" : "1px solid rgba(148,163,184,0.22)",
                backgroundColor: showHelpModal ? "rgba(56,189,248,0.2)" : "rgba(255,255,255,0.08)",
                color: "#e2e8f0",
                fontSize: "0.72rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <HelpCircle size={14} />
            </button>

            <button
              type="button"
              onClick={() => setShowStudioDrawer((v) => !v)}
              title={showStudioDrawer ? "Hide Studio Panel" : "Open Studio Panel"}
              aria-label={showStudioDrawer ? "Hide Studio Panel" : "Open Studio Panel"}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                padding: "4px 8px",
                borderRadius: 6,
                border: "1px solid rgba(148,163,184,0.25)",
                backgroundColor: showStudioDrawer ? "rgba(255,255,255,0.08)" : "rgba(56,189,248,0.22)",
                color: showStudioDrawer ? "#e2e8f0" : "#38bdf8",
                fontSize: "0.72rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {showStudioDrawer ? <PanelRightClose size={14} /> : <PanelRightOpen size={14} />}
              <span>{showStudioDrawer ? "Hide" : "Studio"}</span>
            </button>
          </div>
          </div>

          {/* Status Row: FACP Banner (Left) + Live Direction Compass (Right) */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 8,
              pointerEvents: "none",
            }}
          >
            {/* Live Addressable FACP & Annunciation Status Banner */}
            <div
              style={{
                padding: "7px 12px",
                borderRadius: 9,
                backgroundColor: isFireDrill
                  ? "rgba(153, 27, 27, 0.92)"
                  : closedValveCount > 0
                    ? "rgba(146, 64, 14, 0.9)"
                    : "rgba(15, 23, 42, 0.84)",
                border: `1px solid ${
                  isFireDrill
                    ? "#f87171"
                    : closedValveCount > 0
                      ? "#fbbf24"
                      : "rgba(148,163,184,0.22)"
                }`,
                fontSize: "0.74rem",
                color: "#f8fafc",
                maxWidth: "100%",
                pointerEvents: "none",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 800 }}>
                <Bell size={13} color={isFireDrill ? "#fde047" : "#38bdf8"} />
                {isFireDrill
                  ? `FACP & ANNUNCIATION: ZONE-${String(fireFloor + 1).padStart(2, "0")} (${
                      fireFloor === 0 ? "Ground" : `Floor ${fireFloor}`
                    }) ${
                      !fireFloorSprinklerOpen
                        ? "• SPRINKLER VALVE CLOSED!"
                        : failover.activePump === "none"
                          ? "• NO PUMP PRESSURE (GRAVITY OHT ONLY)"
                          : "• FLOW SWITCH + ALARM VALVE ACTIVE"
                    }`
                  : closedValveCount > 0
                    ? `SUPERVISORY TAMPER: ${closedValveCount} Floor Butterfly Valve(s) CLOSED`
                    : `FACP NORMAL • ${failover.label}`}
              </div>
              <div style={{ fontSize: "0.69rem", color: "#e2e8f0", marginTop: 2 }}>
                {failover.reason}
              </div>
            </div>

            {/* Live Direction Compass, Elevation & Performance HUD */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 11px",
                borderRadius: 9,
                backgroundColor: "rgba(15, 23, 42, 0.86)",
                border: "1px solid rgba(56, 189, 248, 0.35)",
                backdropFilter: "blur(8px)",
                fontSize: "0.74rem",
                fontWeight: 800,
                color: "#38bdf8",
                whiteSpace: "nowrap",
                pointerEvents: "none",
              }}
            >
              <Compass size={14} />
              <span ref={compassElRef}>NW 315° • Ground</span>
              <span style={{ color: "#475569" }}>|</span>
              <span ref={perfElRef} style={{ color: "#94a3b8", fontSize: "0.69rem" }}>
                -- FPS
              </span>
            </div>
          </div>

          {/* Walk Mode Floor Teleporter Bar */}
          {walkMode && (
            <div
              style={{
                alignSelf: "flex-start",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 4,
                padding: "5px 8px",
                borderRadius: 8,
                backgroundColor: "rgba(15, 23, 42, 0.88)",
                border: "1px solid rgba(56, 189, 248, 0.4)",
                pointerEvents: "auto",
              }}
            >
              <span style={{ fontSize: "0.7rem", fontWeight: 800, color: "#38bdf8", marginRight: 4 }}>
                Go to Floor:
              </span>
              {[
                { val: -1, label: "Basement" },
                ...Array.from({ length: floors }, (_, i) => ({
                  val: i,
                  label: i === 0 ? "Ground" : `F${i}`,
                })),
                { val: 99, label: "Terrace" },
              ].map((fl) => (
                <button
                  key={fl.val}
                  type="button"
                  onClick={() => jumpWalkToFloor(fl.val)}
                  style={{
                    padding: "3px 7px",
                    borderRadius: 5,
                    border: activeBuildFloor === fl.val ? "1px solid #38bdf8" : "none",
                    backgroundColor: activeBuildFloor === fl.val ? "#0284c7" : "rgba(255,255,255,0.1)",
                    color: "#ffffff",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {fl.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Center Crosshair in Walk Mode */}
        {walkMode && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: 18,
              height: 18,
              pointerEvents: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#38bdf8",
              fontSize: "1.1rem",
              fontWeight: 900,
              textShadow: "0 0 4px rgba(0,0,0,0.8)",
            }}
          >
            +
          </div>
        )}

        {/* Bottom HUD */}
        <div
          style={{
            position: "absolute",
            bottom: 12,
            left: 56,
            right: 12,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 10,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              padding: "8px 12px",
              borderRadius: 9,
              backgroundColor: "rgba(15, 23, 42, 0.86)",
              border: "1px solid rgba(148, 163, 184, 0.22)",
              fontSize: "0.75rem",
              color: "#cbd5e1",
              pointerEvents: "auto",
            }}
          >
            {walkMode ? (
              <span>
                <strong style={{ color: "#38bdf8" }}>
                  {isPointerLocked ? "Walkthrough Active:" : "Click 3D view to look around •"}
                </strong>{" "}
                <strong>W A S D</strong> Move &bull; <strong>E / Space</strong> Up &bull;{" "}
                <strong>Q / Shift</strong> Down &bull; <strong>Esc</strong> Unlock Mouse
              </span>
            ) : buildAction === "place-equipment" ? (
              <span>
                <strong style={{ color: "#38bdf8" }}>Place Mode:</strong> Click Floor{" "}
                {activeBuildFloor === -1 ? "Basement" : activeBuildFloor === 99 ? "Terrace" : activeBuildFloor} to place{" "}
                <strong>{selectedCatalogItem.shortLabel}</strong>
              </span>
            ) : buildAction === "route-pipe" ? (
              <span>
                <strong style={{ color: "#22d3ee" }}>Pipe Routing:</strong>{" "}
                {pipeStartPt ? "Click End Point" : "Click Start Point on active floor"}
              </span>
            ) : (
              <span>
                <strong>Drag</strong> Orbit &bull; <strong>Scroll</strong> Zoom &bull; <strong>Click Valve</strong> to Open/Close &bull; <strong>Click Equipment</strong> to Inspect
              </span>
            )}
          </div>

          {selectedNode && (
            <div
              style={{
                maxWidth: 360,
                padding: "10px 12px",
                borderRadius: 10,
                backgroundColor: "rgba(15, 23, 42, 0.94)",
                border: "1px solid rgba(56, 189, 248, 0.45)",
                pointerEvents: "auto",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <strong style={{ fontSize: "0.84rem", color: "#38bdf8" }}>{selectedNode.label}</strong>
                <button
                  type="button"
                  onClick={handleDeleteSelected}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 3,
                    padding: "3px 7px",
                    borderRadius: 5,
                    border: "none",
                    backgroundColor: "rgba(239,68,68,0.2)",
                    color: "#fca5a5",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <Trash2 size={12} /> Remove
                </button>
              </div>
              <p style={{ margin: "4px 0 3px", fontSize: "0.75rem", color: "#e2e8f0" }}>
                {selectedNode.spec}
              </p>
              <div style={{ fontSize: "0.7rem", color: "#94a3b8", fontWeight: 700 }}>
                {selectedNode.codeRef} &bull; Floor:{" "}
                {selectedNode.floor === -1 ? "Basement" : selectedNode.floor === 99 ? "Terrace" : selectedNode.floor}
              </div>
            </div>
          )}
        </div>

        {/* Live 2D Top-Down Minimap */}
        <div
          aria-label="Live 2D Top-Down Minimap"
          style={{
            position: "absolute",
            bottom: 56,
            right: 14,
            width: 100,
            height: 80,
            borderRadius: 8,
            backgroundColor: "rgba(15, 23, 42, 0.85)",
            border: "1px solid rgba(148, 163, 184, 0.3)",
            pointerEvents: "none",
            overflow: "hidden",
            zIndex: 15,
          }}
        >
          {/* Building footprint outline */}
          <div
            style={{
              position: "absolute",
              left: 16,
              top: 14,
              right: 16,
              bottom: 14,
              border: "1px dashed rgba(148, 163, 184, 0.45)",
              borderRadius: 3,
            }}
          />
          <span style={{ position: "absolute", top: 2, left: "50%", transform: "translateX(-50%)", fontSize: "0.55rem", fontWeight: 800, color: "#94a3b8" }}>N</span>
          <span style={{ position: "absolute", bottom: 2, left: "50%", transform: "translateX(-50%)", fontSize: "0.55rem", fontWeight: 800, color: "#64748b" }}>S</span>
          <span style={{ position: "absolute", left: 4, top: "50%", transform: "translateY(-50%)", fontSize: "0.55rem", fontWeight: 800, color: "#64748b" }}>W</span>
          <span style={{ position: "absolute", right: 4, top: "50%", transform: "translateY(-50%)", fontSize: "0.55rem", fontWeight: 800, color: "#64748b" }}>E</span>
          {/* Live camera dot */}
          <div
            ref={minimapDotRef}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: "#38bdf8",
              border: "1.5px solid #fff",
              transform: "translate(-50%, -50%)",
              boxShadow: "0 0 6px #38bdf8",
            }}
          />
        </div>

        {/* Keyboard Shortcuts & Controls Help Modal */}
        {showHelpModal && (
          <div
            onClick={() => setShowHelpModal(false)}
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 40,
              backgroundColor: "rgba(2, 6, 23, 0.72)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 16,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                maxWidth: 440,
                backgroundColor: "#0f172a",
                border: "1px solid rgba(56, 189, 248, 0.4)",
                borderRadius: 12,
                padding: "18px 20px",
                color: "#f8fafc",
                boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <strong style={{ fontSize: "0.95rem", color: "#38bdf8" }}>FireStudio Controls & Shortcuts</strong>
                <button
                  type="button"
                  onClick={() => setShowHelpModal(false)}
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    border: "none",
                    color: "#cbd5e1",
                    borderRadius: 6,
                    padding: "4px 8px",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Close
                </button>
              </div>
              <div style={{ display: "grid", gap: 8, fontSize: "0.78rem", color: "#cbd5e1" }}>
                <div><strong style={{ color: "#f8fafc" }}>Orbit Mode:</strong> Drag to Orbit &bull; Scroll to Zoom &bull; Right-Drag / Hand Tool to Pan</div>
                <div><strong style={{ color: "#f8fafc" }}>Walk Mode:</strong> Click 3D View to Lock Mouse &bull; <kbd>W A S D</kbd> Move &bull; <kbd>E</kbd>/<kbd>Space</kbd> Up &bull; <kbd>Q</kbd>/<kbd>Shift</kbd> Down &bull; <kbd>Esc</kbd> Unlock</div>
                <div><strong style={{ color: "#f8fafc" }}>Inspect & Operate:</strong> Click any Valve to Open/Close &bull; Click Equipment to Inspect Spec &amp; NBC Code</div>
                <div><strong style={{ color: "#f8fafc" }}>Build Studio:</strong> Select Floor &rarr; Place Equipment or Route Pipes directly onto 3D slabs</div>
                <div><strong style={{ color: "#f8fafc" }}>Presets &amp; Export:</strong> Use top-left Camera Presets, Cutaway X-Ray, and <code>.GLB</code> / <code>PNG</code> export</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Control Studio Drawer */}
      <aside
        style={{
          display: showStudioDrawer ? "flex" : "none",
          flexDirection: "column",
          height: "100%",
          backgroundColor: "#0f172a",
          borderLeft: "1px solid rgba(148, 163, 184, 0.2)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            borderBottom: "1px solid rgba(148, 163, 184, 0.2)",
            backgroundColor: "#020617",
          }}
        >
          {(
            [
              { id: "simulate", label: "Simulate", icon: Flame },
              { id: "build", label: "Build", icon: Hammer },
              { id: "hydraulics", label: "Valves/Bar", icon: Gauge },
              { id: "audit-boq", label: "NOC/BOQ", icon: ClipboardList },
              { id: "codes-bms", label: "Codes/BMS", icon: BookOpen },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = rightTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setRightTab(tab.id);
                  if (tab.id !== "build") setBuildAction("select");
                }}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 4,
                  padding: "10px 4px",
                  border: "none",
                  borderBottom: active ? "2px solid #38bdf8" : "2px solid transparent",
                  backgroundColor: active ? "rgba(56, 189, 248, 0.1)" : "transparent",
                  color: active ? "#38bdf8" : "#94a3b8",
                  fontSize: "0.71rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "14px", display: "flex", flexDirection: "column", gap: 14 }}>
          {rightTab === "simulate" && (
            <>
              <div>
                <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", marginBottom: 7 }}>
                  Drill & Pump Trigger Mode
                </div>
                <div style={{ display: "grid", gap: 6 }}>
                  {(
                    [
                      { id: "standby", label: "Standby Pressurized (6.2 kg/cm²)", color: "#22c55e" },
                      { id: "jockey-test", label: "Jockey Pump Cut-In (6.6 kg/cm²)", color: "#3b82f6" },
                      { id: "fire-electric", label: "Fire Drill: Auto Pump Sequence", color: "#ef4444" },
                      { id: "fire-diesel", label: "Fire Drill: Force Diesel Pump", color: "#f97316" },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSimMode(m.id);
                        if ((m.id === "fire-electric" || m.id === "fire-diesel") && sprinklerValves[fireFloor] !== false) {
                          fireAudio.playSprinklerPop();
                        }
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "8px 10px",
                        borderRadius: 8,
                        border: simMode === m.id ? `2px solid ${m.color}` : "1px solid rgba(148,163,184,0.2)",
                        backgroundColor: simMode === m.id ? "rgba(255,255,255,0.06)" : "transparent",
                        color: "#f8fafc",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        textAlign: "left",
                        cursor: "pointer",
                      }}
                    >
                      <span style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: m.color, flexShrink: 0 }} />
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Power & Pump Failover Simulator */}
              <div style={{ padding: 10, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.04)", border: "1px solid rgba(148,163,184,0.2)", display: "grid", gap: 8, userSelect: "none" }}>
                <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#fbbf24", textTransform: "uppercase" }}>
                  Power &amp; Pump Failover Test
                </div>
                <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.77rem", fontWeight: 600, color: "#e2e8f0", cursor: "pointer" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <ZapOff size={13} color={mainsPower ? "#4ade80" : "#f87171"} /> Mains Electricity
                  </span>
                  <input type="checkbox" checked={mainsPower} onChange={(e) => setMainsPower(e.target.checked)} style={{ width: 16, height: 16, accentColor: "#38bdf8", flexShrink: 0, cursor: "pointer" }} />
                </label>
                <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.77rem", fontWeight: 600, color: "#e2e8f0", cursor: "pointer" }}>
                  <span>Main Electric Pump Healthy</span>
                  <input type="checkbox" checked={mainPumpHealthy} onChange={(e) => setMainPumpHealthy(e.target.checked)} style={{ width: 16, height: 16, accentColor: "#38bdf8", flexShrink: 0, cursor: "pointer" }} />
                </label>
                <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.77rem", fontWeight: 600, color: "#e2e8f0", cursor: "pointer" }}>
                  <span>Jockey Pump Healthy</span>
                  <input type="checkbox" checked={jockeyHealthy} onChange={(e) => setJockeyHealthy(e.target.checked)} style={{ width: 16, height: 16, accentColor: "#38bdf8", flexShrink: 0, cursor: "pointer" }} />
                </label>
                <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.77rem", fontWeight: 600, color: "#e2e8f0", cursor: "pointer" }}>
                  <span>Diesel Standby Pump Healthy</span>
                  <input type="checkbox" checked={dieselHealthy} onChange={(e) => setDieselHealthy(e.target.checked)} style={{ width: 16, height: 16, accentColor: "#38bdf8", flexShrink: 0, cursor: "pointer" }} />
                </label>
                <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.77rem", fontWeight: 600, color: "#e2e8f0", cursor: "pointer" }}>
                  <span>Terrace Booster Pump Healthy</span>
                  <input type="checkbox" checked={terraceHealthy} onChange={(e) => setTerraceHealthy(e.target.checked)} style={{ width: 16, height: 16, accentColor: "#38bdf8", flexShrink: 0, cursor: "pointer" }} />
                </label>
              </div>

              <div>
                <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", marginBottom: 6 }}>
                  Fire Hazard Floor (Zone)
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {Array.from({ length: floors }, (_, i) => i).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFireFloor(f)}
                      style={{
                        padding: "5px 10px",
                        borderRadius: 6,
                        border: fireFloor === f ? "2px solid #f97316" : "1px solid rgba(148,163,184,0.25)",
                        backgroundColor: fireFloor === f ? "rgba(249,115,22,0.18)" : "transparent",
                        color: "#f8fafc",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {f === 0 ? "Ground" : `F${f}`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", marginBottom: 6 }}>
                  Isolate Floor / Cutaway
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                  <button
                    type="button"
                    onClick={() => setIsolateFloor("all")}
                    style={{
                      padding: "5px 9px",
                      borderRadius: 6,
                      border: isolateFloor === "all" ? "2px solid #38bdf8" : "1px solid rgba(148,163,184,0.25)",
                      backgroundColor: "transparent",
                      color: "#f8fafc",
                      fontSize: "0.73rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsolateFloor(-1)}
                    style={{
                      padding: "5px 9px",
                      borderRadius: 6,
                      border: isolateFloor === -1 ? "2px solid #38bdf8" : "1px solid rgba(148,163,184,0.25)",
                      backgroundColor: "transparent",
                      color: "#f8fafc",
                      fontSize: "0.73rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Pump Room
                  </button>
                  {Array.from({ length: floors }, (_, i) => i).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setIsolateFloor(f)}
                      style={{
                        padding: "5px 9px",
                        borderRadius: 6,
                        border: isolateFloor === f ? "2px solid #38bdf8" : "1px solid rgba(148,163,184,0.25)",
                        backgroundColor: "transparent",
                        color: "#f8fafc",
                        fontSize: "0.73rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {f === 0 ? "G" : `F${f}`}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "grid", gap: 8, paddingBottom: 12, userSelect: "none" }}>
                {/* Interactive Direction & Pan Control Pad */}
                <div style={{ padding: 10, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.04)", border: "1px solid rgba(148,163,184,0.2)" }}>
                  <div style={{ fontSize: "0.71rem", fontWeight: 800, color: "#38bdf8", textTransform: "uppercase", marginBottom: 7 }}>
                    Direction &amp; Pan Controls
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 5 }}>
                    <button type="button" onClick={() => zoomCameraStep(0.18)} title="Zoom In" style={{ padding: "6px", borderRadius: 6, border: "1px solid rgba(148,163,184,0.25)", backgroundColor: "rgba(255,255,255,0.06)", color: "#e2e8f0", cursor: "pointer", display: "flex", justifyContent: "center" }}><ZoomIn size={14} /></button>
                    <button type="button" onClick={() => panCameraStep(0, 26)} title="Move Forward" style={{ padding: "6px", borderRadius: 6, border: "1px solid rgba(56,189,248,0.4)", backgroundColor: "rgba(56,189,248,0.14)", color: "#bae6fd", cursor: "pointer", display: "flex", justifyContent: "center" }}><ArrowUp size={15} /></button>
                    <button type="button" onClick={() => zoomCameraStep(-0.22)} title="Zoom Out" style={{ padding: "6px", borderRadius: 6, border: "1px solid rgba(148,163,184,0.25)", backgroundColor: "rgba(255,255,255,0.06)", color: "#e2e8f0", cursor: "pointer", display: "flex", justifyContent: "center" }}><ZoomOut size={14} /></button>
                    <button type="button" onClick={() => panCameraStep(-26, 0)} title="Move Left" style={{ padding: "6px", borderRadius: 6, border: "1px solid rgba(56,189,248,0.4)", backgroundColor: "rgba(56,189,248,0.14)", color: "#bae6fd", cursor: "pointer", display: "flex", justifyContent: "center" }}><ArrowLeft size={15} /></button>
                    <button type="button" onClick={() => setHandPanMode((p) => !p)} title="Toggle Hand Pan" style={{ padding: "6px", borderRadius: 6, border: handPanMode ? "1px solid #fbbf24" : "1px solid rgba(148,163,184,0.25)", backgroundColor: handPanMode ? "#b45309" : "rgba(255,255,255,0.06)", color: "#fff", cursor: "pointer", display: "flex", justifyContent: "center" }}><Hand size={14} /></button>
                    <button type="button" onClick={() => panCameraStep(26, 0)} title="Move Right" style={{ padding: "6px", borderRadius: 6, border: "1px solid rgba(56,189,248,0.4)", backgroundColor: "rgba(56,189,248,0.14)", color: "#bae6fd", cursor: "pointer", display: "flex", justifyContent: "center" }}><ArrowRight size={15} /></button>
                    <div />
                    <button type="button" onClick={() => panCameraStep(0, -26)} title="Move Back" style={{ padding: "6px", borderRadius: 6, border: "1px solid rgba(56,189,248,0.4)", backgroundColor: "rgba(56,189,248,0.14)", color: "#bae6fd", cursor: "pointer", display: "flex", justifyContent: "center" }}><ArrowDown size={15} /></button>
                    <div />
                  </div>
                </div>

                <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.79rem", fontWeight: 600, color: "#e2e8f0", cursor: "pointer" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Eye size={14} color="#38bdf8" /> X-Ray Glass Walls
                  </span>
                  <input type="checkbox" checked={xrayWalls} onChange={(e) => setXrayWalls(e.target.checked)} style={{ width: 16, height: 16, accentColor: "#38bdf8", flexShrink: 0, cursor: "pointer" }} />
                </label>
                <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.79rem", fontWeight: 600, color: "#e2e8f0", cursor: "pointer" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Activity size={14} color="#38bdf8" /> Animated Pipe Water Flow
                  </span>
                  <input type="checkbox" checked={showPipeFlow} onChange={(e) => setShowPipeFlow(e.target.checked)} style={{ width: 16, height: 16, accentColor: "#38bdf8", flexShrink: 0, cursor: "pointer" }} />
                </label>
                <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.79rem", fontWeight: 600, color: "#e2e8f0", cursor: "pointer" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Users size={14} color="#38bdf8" /> Staff, Guard &amp; Engineers
                  </span>
                  <input type="checkbox" checked={showCharacters} onChange={(e) => setShowCharacters(e.target.checked)} style={{ width: 16, height: 16, accentColor: "#38bdf8", flexShrink: 0, cursor: "pointer" }} />
                </label>
                <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.79rem", fontWeight: 600, color: "#e2e8f0", cursor: "pointer" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Droplets size={14} color="#22c55e" /> Sprinkler &amp; Hydrant Coverage Rings
                  </span>
                  <input type="checkbox" checked={showCoverage} onChange={(e) => setShowCoverage(e.target.checked)} style={{ width: 16, height: 16, accentColor: "#22c55e", flexShrink: 0, cursor: "pointer" }} />
                </label>
              </div>
            </>
          )}

          {rightTab === "build" && (
            <>
              <div style={{ display: "flex", gap: 6 }}>
                {(
                  [
                    { id: "select", label: "Inspect" },
                    { id: "place-equipment", label: "+ Equipment" },
                    { id: "route-pipe", label: "+ Route Pipe" },
                  ] as const
                ).map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => {
                      setBuildAction(act.id);
                      setPipeStartPt(null);
                    }}
                    style={{
                      flex: 1,
                      padding: "7px 6px",
                      borderRadius: 7,
                      border: buildAction === act.id ? "2px solid #38bdf8" : "1px solid rgba(148,163,184,0.25)",
                      backgroundColor: buildAction === act.id ? "rgba(56,189,248,0.18)" : "transparent",
                      color: "#f8fafc",
                      fontSize: "0.74rem",
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    {act.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={undoStack.length === 0}
                  style={{
                    padding: "7px 9px",
                    borderRadius: 7,
                    border: "1px solid rgba(148,163,184,0.25)",
                    backgroundColor: "transparent",
                    color: undoStack.length === 0 ? "#475569" : "#f8fafc",
                    cursor: undoStack.length === 0 ? "not-allowed" : "pointer",
                  }}
                >
                  <Undo2 size={15} />
                </button>
              </div>

              <div>
                <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", marginBottom: 6 }}>
                  Target Build Floor
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                  {[
                    { val: -1, label: "Basement" },
                    ...Array.from({ length: floors }, (_, i) => ({
                      val: i,
                      label: i === 0 ? "Ground" : `F${i}`,
                    })),
                    { val: 99, label: "Terrace" },
                  ].map((fl) => (
                    <button
                      key={fl.val}
                      type="button"
                      onClick={() => setActiveBuildFloor(fl.val)}
                      style={{
                        padding: "5px 9px",
                        borderRadius: 6,
                        border: activeBuildFloor === fl.val ? "2px solid #22c55e" : "1px solid rgba(148,163,184,0.25)",
                        backgroundColor: activeBuildFloor === fl.val ? "rgba(34,197,94,0.18)" : "transparent",
                        color: "#f8fafc",
                        fontSize: "0.73rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {fl.label}
                    </button>
                  ))}
                </div>
              </div>

              {buildAction === "place-equipment" && (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#94a3b8", textTransform: "uppercase" }}>
                      Equipment Catalog ({EQUIPMENT_CATALOG.length} Types)
                    </span>
                    <input
                      ref={customGlbInputRef}
                      type="file"
                      accept=".glb,.gltf"
                      style={{ display: "none" }}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = URL.createObjectURL(file);
                        const key = `custom-glb-${Date.now()}`;
                        const ok = await registerCustomGlbModel(key, url);
                        URL.revokeObjectURL(url);
                        if (ok) {
                          const label = file.name.replace(/\.(glb|gltf)$/i, "");
                          setCustomGlbItems((prev) => [...prev, { key, label }]);
                          setActiveCustomGlbKey(key);
                        }
                        e.target.value = "";
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => customGlbInputRef.current?.click()}
                      style={{
                        padding: "3px 8px",
                        borderRadius: 6,
                        border: "1px solid rgba(56,189,248,0.45)",
                        backgroundColor: "rgba(56,189,248,0.14)",
                        color: "#38bdf8",
                        fontSize: "0.68rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      + Import .GLB
                    </button>
                  </div>
                  {customGlbItems.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 8 }}>
                      {customGlbItems.map((cg) => (
                        <button
                          key={cg.key}
                          type="button"
                          onClick={() => setActiveCustomGlbKey(cg.key)}
                          style={{
                            padding: "4px 8px",
                            borderRadius: 6,
                            border: activeCustomGlbKey === cg.key ? "2px solid #22c55e" : "1px solid rgba(148,163,184,0.25)",
                            backgroundColor: activeCustomGlbKey === cg.key ? "rgba(34,197,94,0.18)" : "rgba(255,255,255,0.04)",
                            color: "#f8fafc",
                            fontSize: "0.7rem",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          {cg.label}
                        </button>
                      ))}
                    </div>
                  )}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, maxHeight: 240, overflowY: "auto" }}>
                    {EQUIPMENT_CATALOG.map((item) => {
                      const active = !activeCustomGlbKey && selectedCatalogItem.kind === item.kind;
                      return (
                        <button
                          key={item.kind}
                          type="button"
                          onClick={() => {
                            setActiveCustomGlbKey(null);
                            setSelectedCatalogItem(item);
                          }}
                          style={{
                            padding: "7px 8px",
                            borderRadius: 7,
                            border: active ? "2px solid #38bdf8" : "1px solid rgba(148,163,184,0.2)",
                            backgroundColor: active ? "rgba(56,189,248,0.16)" : "rgba(255,255,255,0.03)",
                            color: "#f8fafc",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            textAlign: "left",
                            cursor: "pointer",
                          }}
                        >
                          {item.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {buildAction === "route-pipe" && (
                <div style={{ display: "grid", gap: 10, padding: 10, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.04)", border: "1px solid rgba(148,163,184,0.2)" }}>
                  <select
                    value={pipeSystem}
                    onChange={(e) => setPipeSystem(e.target.value as PipeSystemType)}
                    style={{ width: "100%", padding: "6px 8px", borderRadius: 6, backgroundColor: "#1e293b", color: "#fff", border: "1px solid rgba(148,163,184,0.3)", fontSize: "0.78rem" }}
                  >
                    <option value="hydrant">Hydrant Wet Riser / Ring (Red MS)</option>
                    <option value="sprinkler">Sprinkler Network (Rose/Red)</option>
                    <option value="suction">Pump Suction Header (Blue MS)</option>
                    <option value="fm200">FM-200 Clean Agent (Teal Sch-80)</option>
                    <option value="alarm-loop">Fire Alarm FRLS Conduit (Amber)</option>
                  </select>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                    {PIPE_DIAMETERS.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setPipeDia(d)}
                        style={{
                          padding: "4px 8px",
                          borderRadius: 5,
                          border: pipeDia === d ? "2px solid #22d3ee" : "1px solid rgba(148,163,184,0.25)",
                          backgroundColor: "transparent",
                          color: "#fff",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        {d}mm
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ borderTop: "1px solid rgba(148,163,184,0.2)", paddingTop: 12, display: "grid", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.74rem", fontWeight: 800, color: "#94a3b8", textTransform: "uppercase" }}>
                  <Building2 size={14} /> Building Dimensions
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <label style={{ fontSize: "0.74rem", color: "#cbd5e1" }}>
                    Floors: <strong>{floors}</strong>
                    <input type="range" min={1} max={8} value={floors} onChange={(e) => setFloors(Number(e.target.value))} style={{ width: "100%" }} />
                  </label>
                  <label style={{ fontSize: "0.74rem", color: "#cbd5e1" }}>
                    Width: <strong>{width}</strong>
                    <input type="range" min={90} max={240} step={10} value={width} onChange={(e) => setWidth(Number(e.target.value))} style={{ width: "100%" }} />
                  </label>
                  <label style={{ fontSize: "0.74rem", color: "#cbd5e1" }}>
                    Depth: <strong>{depth}</strong>
                    <input type="range" min={60} max={160} step={10} value={depth} onChange={(e) => setDepth(Number(e.target.value))} style={{ width: "100%" }} />
                  </label>
                  <label style={{ fontSize: "0.74rem", color: "#cbd5e1" }}>
                    Floor Ht: <strong>{floorHeight}</strong>
                    <input type="range" min={26} max={52} step={2} value={floorHeight} onChange={(e) => setFloorHeight(Number(e.target.value))} style={{ width: "100%" }} />
                  </label>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => addCustomRoom("server-room", "Server Room", "#0f766e")}
                    style={{
                      padding: "5px 8px",
                      borderRadius: 6,
                      border: "1px solid rgba(148,163,184,0.28)",
                      backgroundColor: "rgba(15,118,110,0.22)",
                      color: "#99f6e4",
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    + Server Room
                  </button>
                  <button
                    type="button"
                    onClick={() => addCustomRoom("electrical-room", "Guard / Maint. Room", "#334155")}
                    style={{
                      padding: "5px 8px",
                      borderRadius: 6,
                      border: "1px solid rgba(148,163,184,0.28)",
                      backgroundColor: "rgba(51,65,85,0.4)",
                      color: "#e2e8f0",
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    + Guard / Maint. Room
                  </button>
                </div>

                {/* Auto-Populate IS 15105 & IS 2189 + Save/Load */}
                <div style={{ display: "grid", gap: 6, paddingTop: 6 }}>
                  <div style={{ fontSize: "0.71rem", fontWeight: 800, color: "#38bdf8", textTransform: "uppercase" }}>
                    Smart Auto-Layout (IS 15105 / IS 2189)
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      onClick={() => handleAutoPlaceSafety(false)}
                      style={{
                        flex: 1,
                        padding: "6px 7px",
                        borderRadius: 6,
                        border: "1px solid rgba(56,189,248,0.4)",
                        backgroundColor: "rgba(56,189,248,0.14)",
                        color: "#bae6fd",
                        fontSize: "0.71rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Auto Light (21m²)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAutoPlaceSafety(true)}
                      style={{
                        flex: 1,
                        padding: "6px 7px",
                        borderRadius: 6,
                        border: "1px solid rgba(249,115,22,0.4)",
                        backgroundColor: "rgba(249,115,22,0.14)",
                        color: "#fed7aa",
                        fontSize: "0.71rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Auto Ord. (12m²)
                    </button>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      onClick={handleSaveProjectJson}
                      style={{
                        flex: 1,
                        padding: "6px 7px",
                        borderRadius: 6,
                        border: "1px solid rgba(148,163,184,0.28)",
                        backgroundColor: "rgba(255,255,255,0.06)",
                        color: "#e2e8f0",
                        fontSize: "0.71rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Save Site (.JSON)
                    </button>
                    <button
                      type="button"
                      onClick={handleLoadProjectJson}
                      style={{
                        flex: 1,
                        padding: "6px 7px",
                        borderRadius: 6,
                        border: "1px solid rgba(148,163,184,0.28)",
                        backgroundColor: "rgba(255,255,255,0.06)",
                        color: "#e2e8f0",
                        fontSize: "0.71rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Load Last Saved
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {rightTab === "hydraulics" && (
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", marginBottom: 8 }}>
                Floor Butterfly Valves, Pressure &amp; Velocity (≤ 5 m/s)
              </div>
              <div style={{ display: "grid", gap: 8 }}>
                {hydraulics.map((h) => (
                  <div
                    key={h.floor}
                    style={{
                      padding: "9px 10px",
                      borderRadius: 8,
                      backgroundColor: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(148,163,184,0.18)",
                      display: "grid",
                      gap: 6,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <strong style={{ fontSize: "0.8rem" }}>{h.label}</strong>
                        <div style={{ fontSize: "0.68rem", color: "#94a3b8" }}>
                          Vel: {h.velocityMs} m/s {h.overPressure ? "• Install PRV / Orifice" : ""}
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: "0.8rem",
                          fontWeight: 800,
                          color:
                            h.status === "ISOLATED" || h.status === "HIGH (>7.0)"
                              ? "#fbbf24"
                              : h.status === "LOW"
                                ? "#f87171"
                                : "#38bdf8",
                        }}
                      >
                        {h.residualPressureKg} kg/cm² ({h.status})
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => {
                          const next = !h.hydrantOpen;
                          fireAudio.playValveClick(next);
                          setHydrantValves((prev) => ({ ...prev, [h.floor]: next }));
                        }}
                        style={{
                          flex: 1,
                          padding: "5px 7px",
                          borderRadius: 6,
                          border: `1px solid ${h.hydrantOpen ? "#22c55e" : "#ef4444"}`,
                          backgroundColor: h.hydrantOpen ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.18)",
                          color: h.hydrantOpen ? "#86efac" : "#fca5a5",
                          fontSize: "0.71rem",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Hydrant BV: {h.hydrantOpen ? "OPEN" : "CLOSED"}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const next = !h.sprinklerOpen;
                          fireAudio.playValveClick(next);
                          setSprinklerValves((prev) => ({ ...prev, [h.floor]: next }));
                        }}
                        style={{
                          flex: 1,
                          padding: "5px 7px",
                          borderRadius: 6,
                          border: `1px solid ${h.sprinklerOpen ? "#22c55e" : "#ef4444"}`,
                          backgroundColor: h.sprinklerOpen ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.18)",
                          color: h.sprinklerOpen ? "#86efac" : "#fca5a5",
                          fontSize: "0.71rem",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Sprinkler BV: {h.sprinklerOpen ? "OPEN" : "CLOSED"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {rightTab === "audit-boq" && (
            <>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: "0.74rem", fontWeight: 800, color: "#94a3b8", textTransform: "uppercase" }}>
                    MEP Clash &amp; Clearance Check
                  </span>
                  <span style={{ fontSize: "0.75rem", fontWeight: 800, color: clashChecks.every((c) => c.passed) ? "#4ade80" : "#fbbf24" }}>
                    {clashChecks.filter((c) => c.passed).length} / {clashChecks.length} Clear
                  </span>
                </div>
                <div style={{ display: "grid", gap: 6, marginBottom: 14 }}>
                  {clashChecks.map((cc) => (
                    <div
                      key={cc.id}
                      style={{
                        display: "flex",
                        gap: 8,
                        alignItems: "flex-start",
                        padding: "7px 9px",
                        borderRadius: 7,
                        backgroundColor: cc.passed ? "rgba(34,197,94,0.06)" : "rgba(251,191,36,0.08)",
                        border: cc.passed ? "1px solid rgba(34,197,94,0.22)" : "1px solid rgba(251,191,36,0.3)",
                      }}
                    >
                      {cc.passed ? (
                        <CheckCircle2 size={15} color="#4ade80" style={{ flexShrink: 0, marginTop: 2 }} />
                      ) : (
                        <XCircle size={15} color="#fbbf24" style={{ flexShrink: 0, marginTop: 2 }} />
                      )}
                      <div>
                        <div style={{ fontSize: "0.75rem", fontWeight: 700 }}>{cc.title}</div>
                        <div style={{ fontSize: "0.68rem", color: "#94a3b8" }}>{cc.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ borderTop: "1px solid rgba(148,163,184,0.2)", paddingTop: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: "0.74rem", fontWeight: 800, color: "#94a3b8", textTransform: "uppercase" }}>
                    NBC 2016 Fire NOC Audit
                  </span>
                  <span style={{ fontSize: "0.78rem", fontWeight: 800, color: passedCount === nocAudit.length ? "#4ade80" : "#fbbf24" }}>
                    {passedCount} / {nocAudit.length} Passed
                  </span>
                </div>
                <div style={{ display: "grid", gap: 6 }}>
                  {nocAudit.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        display: "flex",
                        gap: 8,
                        alignItems: "flex-start",
                        padding: "7px 9px",
                        borderRadius: 7,
                        backgroundColor: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(148,163,184,0.16)",
                      }}
                    >
                      {c.passed ? (
                        <CheckCircle2 size={15} color="#4ade80" style={{ flexShrink: 0, marginTop: 2 }} />
                      ) : (
                        <XCircle size={15} color="#f87171" style={{ flexShrink: 0, marginTop: 2 }} />
                      )}
                      <div>
                        <div style={{ fontSize: "0.76rem", fontWeight: 700 }}>{c.title}</div>
                        <div style={{ fontSize: "0.69rem", color: "#94a3b8" }}>{c.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ borderTop: "1px solid rgba(148,163,184,0.2)", paddingTop: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: "0.74rem", fontWeight: 800, color: "#94a3b8", textTransform: "uppercase" }}>
                    Live BOQ Takeoff ({boqRows.length} Items)
                  </span>
                  <div style={{ display: "flex", gap: 5 }}>
                    <button
                      type="button"
                      onClick={handleExportNocPdf}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        padding: "4px 8px",
                        borderRadius: 6,
                        border: "none",
                        backgroundColor: "#9f2d20",
                        color: "#fff",
                        fontSize: "0.71rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      <Download size={12} /> NOC PDF
                    </button>
                    <button
                      type="button"
                      onClick={handleExportBoqCsv}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        padding: "4px 8px",
                        borderRadius: 6,
                        border: "none",
                        backgroundColor: "#2563eb",
                        color: "#fff",
                        fontSize: "0.71rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      <Download size={12} /> CSV
                    </button>
                  </div>
                </div>
                <div style={{ display: "grid", gap: 5, maxHeight: 220, overflowY: "auto" }}>
                  {boqRows.map((r, i) => (
                    <div
                      key={`${r.item}-${i}`}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 8,
                        padding: "6px 8px",
                        borderRadius: 6,
                        backgroundColor: "rgba(255,255,255,0.03)",
                        fontSize: "0.74rem",
                      }}
                    >
                      <span style={{ color: "#e2e8f0" }}>{r.item}</span>
                      <strong style={{ color: "#38bdf8", whiteSpace: "nowrap" }}>
                        {r.qty} {r.unit}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {rightTab === "codes-bms" && (
            <>
              {/* Live BMS Cause-and-Effect Matrix */}
              <div>
                <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", marginBottom: 7 }}>
                  Live BMS &amp; FACP Cause-and-Effect
                </div>
                <div style={{ display: "grid", gap: 6 }}>
                  {getBmsCauseAndEffect(isFireDrill, activeSprinklerFlow).map((row) => (
                    <div
                      key={row.subsystem}
                      style={{
                        padding: "7px 9px",
                        borderRadius: 7,
                        backgroundColor: row.isTriggered ? "rgba(239,68,68,0.14)" : "rgba(255,255,255,0.03)",
                        border: `1px solid ${row.isTriggered ? "rgba(248,113,113,0.45)" : "rgba(148,163,184,0.16)"}`,
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                        <strong style={{ fontSize: "0.75rem", color: "#f8fafc" }}>{row.subsystem}</strong>
                        <span style={{ fontSize: "0.66rem", fontWeight: 800, color: row.isTriggered ? "#fca5a5" : "#4ade80" }}>
                          {row.isTriggered ? "ACTIVE OVERRIDE" : "NORMAL"}
                        </span>
                      </div>
                      <div style={{ fontSize: "0.7rem", color: row.isTriggered ? "#fde047" : "#cbd5e1", marginTop: 2 }}>
                        {row.isTriggered ? row.fireState : row.normalState}
                      </div>
                      <div style={{ fontSize: "0.65rem", color: "#94a3b8", marginTop: 1 }}>
                        {row.protocol}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Searchable NBC 2016 / NFPA / BIS / Architecture / Civil Knowledge Base */}
              <div style={{ borderTop: "1px solid rgba(148,163,184,0.2)", paddingTop: 12 }}>
                <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", marginBottom: 6 }}>
                  Engineering Codes &amp; Rules ({BUILDING_CODES_KB.length} Topics)
                </div>

                <div style={{ position: "relative", marginBottom: 8 }}>
                  <Search size={13} color="#94a3b8" style={{ position: "absolute", left: 9, top: 9 }} />
                  <input
                    type="text"
                    value={kbQuery}
                    onChange={(e) => setKbQuery(e.target.value)}
                    placeholder="Search NBC, NFPA, travel distance, refuge..."
                    style={{
                      width: "100%",
                      padding: "6px 8px 6px 28px",
                      borderRadius: 6,
                      backgroundColor: "#1e293b",
                      color: "#f8fafc",
                      border: "1px solid rgba(148,163,184,0.28)",
                      fontSize: "0.75rem",
                    }}
                  />
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 8 }}>
                  {(["All", "NBC 2016", "BIS / IS", "NFPA", "BMS", "Electrical", "Architecture", "Civil"] as const).map((dom) => (
                    <button
                      key={dom}
                      type="button"
                      onClick={() => setKbDomain(dom)}
                      style={{
                        padding: "3px 7px",
                        borderRadius: 5,
                        border: kbDomain === dom ? "1px solid #38bdf8" : "1px solid rgba(148,163,184,0.22)",
                        backgroundColor: kbDomain === dom ? "rgba(56,189,248,0.18)" : "transparent",
                        color: kbDomain === dom ? "#38bdf8" : "#cbd5e1",
                        fontSize: "0.68rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {dom}
                    </button>
                  ))}
                </div>

                <div style={{ display: "grid", gap: 8 }}>
                  {BUILDING_CODES_KB.filter((entry) => {
                    if (kbDomain !== "All" && entry.domain !== kbDomain) return false;
                    const q = kbQuery.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      entry.title.toLowerCase().includes(q) ||
                      entry.codeRef.toLowerCase().includes(q) ||
                      entry.summary.toLowerCase().includes(q) ||
                      entry.tags.some((t) => t.toLowerCase().includes(q)) ||
                      entry.keyMetrics.some((m) => m.toLowerCase().includes(q))
                    );
                  }).map((entry) => (
                    <div
                      key={entry.id}
                      style={{
                        padding: "9px 10px",
                        borderRadius: 8,
                        backgroundColor: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(148,163,184,0.18)",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                        <span style={{ fontSize: "0.66rem", fontWeight: 800, color: "#38bdf8" }}>
                          {entry.domain} &bull; {entry.codeRef}
                        </span>
                      </div>
                      <div style={{ fontSize: "0.78rem", fontWeight: 800, color: "#f8fafc", marginTop: 2 }}>
                        {entry.title}
                      </div>
                      <p style={{ margin: "3px 0 5px", fontSize: "0.71rem", color: "#cbd5e1", lineHeight: 1.4 }}>
                        {entry.summary}
                      </p>
                      <ul style={{ margin: 0, paddingLeft: 14, fontSize: "0.69rem", color: "#94a3b8", lineHeight: 1.45 }}>
                        {entry.keyMetrics.map((m) => (
                          <li key={m}>{m}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
