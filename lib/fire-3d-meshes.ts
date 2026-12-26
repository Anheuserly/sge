import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import type { CharacterActor3D, PipeSegment3D, PipeSystemType, SimNode3D } from "./fire-3d-data";

const GLB_MODEL_PATHS: Partial<Record<string, { url: string; scale?: number }>> = {
  "ugt-tank": { url: "/models/ugt-tank.glb", scale: 1 },
  "oht-tank": { url: "/models/oht-tank.glb", scale: 1 },
  "pump-electric": { url: "/models/pump-electric.glb", scale: 1 },
  "pump-booster": { url: "/models/pump-electric.glb", scale: 0.8 },
  "pump-jockey": { url: "/models/pump-jockey.glb", scale: 1 },
  "pump-diesel": { url: "/models/pump-diesel.glb", scale: 1 },
  "pump-panel": { url: "/models/pump-panel.glb", scale: 1 },
  "landing-valve": { url: "/models/landing-valve.glb", scale: 1 },
  "yard-hydrant": { url: "/models/yard-hydrant.glb", scale: 1 },
  "fb-inlet": { url: "/models/fb-inlet.glb", scale: 1 },
  "alarm-valve": { url: "/models/alarm-valve.glb", scale: 1 },
  "sprinkler-pendent": { url: "/models/sprinkler-pendent.glb", scale: 1 },
  "sprinkler-upright": { url: "/models/sprinkler-upright.glb", scale: 1 },
  "flow-switch": { url: "/models/flow-switch.glb", scale: 1 },
  facp: { url: "/models/facp.glb", scale: 1 },
  "annunciation-panel": { url: "/models/annunciation-panel.glb", scale: 1 },
  "smoke-detector": { url: "/models/smoke-detector.glb", scale: 1 },
  "heat-detector": { url: "/models/heat-detector.glb", scale: 1 },
  "beam-detector": { url: "/models/beam-detector.glb", scale: 1 },
  mcp: { url: "/models/mcp.glb", scale: 1 },
  "hooter-strobe": { url: "/models/hooter-strobe.glb", scale: 1 },
  "fm200-bank": { url: "/models/fm200-bank.glb", scale: 1 },
  "extinguisher-stand": { url: "/models/extinguisher-stand.glb", scale: 1 },
  "fire-door": { url: "/models/fire-door.glb", scale: 1 },
  "hose-door": { url: "/models/hose-door.glb", scale: 1 },
  "pressurization-fan": { url: "/models/pressurization-fan.glb", scale: 1 },
  "jet-fan": { url: "/models/jet-fan.glb", scale: 1 },
  "fire-damper": { url: "/models/fire-damper.glb", scale: 1 },
  "pa-speaker": { url: "/models/pa-speaker.glb", scale: 1 },
  "orifice-plate": { url: "/models/orifice-plate.glb", scale: 1 },
  "transformer-hvws": { url: "/models/transformer-hvws.glb", scale: 1 },
  "curtain-nozzle": { url: "/models/curtain-nozzle.glb", scale: 1 },
  "deluge-valve": { url: "/models/deluge-valve.glb", scale: 1 },
  "foam-tank": { url: "/models/foam-tank.glb", scale: 1 },
  "foam-monitor": { url: "/models/foam-monitor.glb", scale: 1 },
  "kitchen-hood-suppression": { url: "/models/kitchen-hood-suppression.glb", scale: 1 },
  "exit-sign": { url: "/models/exit-sign.glb", scale: 1 },
  "y-strainer": { url: "/models/y-strainer.glb", scale: 1 },
};

const glbTemplateCache = new Map<string, THREE.Group>();
let glbPreloadPromise: Promise<void> | null = null;

function createDracoGltfLoader(): GLTFLoader {
  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
  loader.setDRACOLoader(draco);
  return loader;
}

/**
 * Loads and normalizes a user-imported custom .glb/.gltf model (supports Draco compression),
 * scaling it cleanly to fit FireStudio's scene units and resting its base at y=0.
 */
export function registerCustomGlbModel(key: string, objectUrl: string): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  const loader = createDracoGltfLoader();
  return new Promise<boolean>((resolve) => {
    loader.load(
      objectUrl,
      (gltf) => {
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const targetSize = 7.5;
        const scale = targetSize / maxDim;
        root.scale.multiplyScalar(scale);

        // Recompute bounds after scaling so base sits on y=0 and X/Z are centered
        const scaledBox = new THREE.Box3().setFromObject(root);
        const center = new THREE.Vector3();
        scaledBox.getCenter(center);
        root.position.x -= center.x;
        root.position.z -= center.z;
        root.position.y -= scaledBox.min.y;

        const wrapper = new THREE.Group();
        wrapper.add(root);
        wrapper.traverse((child) => {
          child.userData.__sharedGlbAsset = true;
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        glbTemplateCache.set(key, wrapper);
        resolve(true);
      },
      undefined,
      () => resolve(false)
    );
  });
}

export function getCachedGlbTemplate(kind: string): { group: THREE.Group; scale: number } | undefined {
  const spec = GLB_MODEL_PATHS[kind];
  if (!spec) return undefined;
  const tpl = glbTemplateCache.get(spec.url);
  if (!tpl) return undefined;
  return { group: tpl, scale: spec.scale ?? 1 };
}

/**
 * Preloads Blender-exported PBR .glb models into an in-memory cache once.
 * Safe no-op during SSR or if a model fails to load (falls back to procedural meshes).
 */
export function preloadFireModels(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (glbPreloadPromise) return glbPreloadPromise;

  const loader = createDracoGltfLoader();
  const uniqueUrls = Array.from(
    new Set(Object.values(GLB_MODEL_PATHS).map((e) => e?.url).filter(Boolean) as string[])
  );

  glbPreloadPromise = Promise.all(
    uniqueUrls.map(
      (url) =>
        new Promise<void>((resolve) => {
          loader.load(
            url,
            (gltf) => {
              gltf.scene.traverse((child) => {
                child.userData.__sharedGlbAsset = true;
                if ((child as THREE.Mesh).isMesh) {
                  child.castShadow = true;
                  child.receiveShadow = true;
                }
              });
              glbTemplateCache.set(url, gltf.scene);
              resolve();
            },
            undefined,
            () => resolve() // graceful fallback to procedural meshes
          );
        })
    )
  ).then(() => undefined);

  return glbPreloadPromise;
}

export interface MaterialBank {
  hydrantPipe: THREE.MeshStandardMaterial;
  sprinklerPipe: THREE.MeshStandardMaterial;
  suctionPipe: THREE.MeshStandardMaterial;
  fm200Pipe: THREE.MeshStandardMaterial;
  alarmConduit: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  stainless: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  tankWater: THREE.MeshStandardMaterial;
  dieselGreen: THREE.MeshStandardMaterial;
  motorBlue: THREE.MeshStandardMaterial;
  cabinetRed: THREE.MeshStandardMaterial;
  whitePlastic: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  ledGreen: THREE.MeshStandardMaterial;
  ledRed: THREE.MeshStandardMaterial;
  ledAmber: THREE.MeshStandardMaterial;
}

export function createMaterialBank(): MaterialBank {
  return {
    hydrantPipe: new THREE.MeshStandardMaterial({
      color: 0xc81e1e,
      metalness: 0.55,
      roughness: 0.32,
    }),
    sprinklerPipe: new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      metalness: 0.52,
      roughness: 0.34,
    }),
    suctionPipe: new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      metalness: 0.5,
      roughness: 0.35,
    }),
    fm200Pipe: new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      metalness: 0.65,
      roughness: 0.28,
    }),
    alarmConduit: new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.35,
      roughness: 0.45,
    }),
    darkSteel: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.72,
      roughness: 0.35,
    }),
    stainless: new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.85,
      roughness: 0.22,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.86,
      roughness: 0.24,
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.05,
      roughness: 0.86,
    }),
    tankWater: new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      metalness: 0.1,
      roughness: 0.2,
      transparent: true,
      opacity: 0.72,
    }),
    dieselGreen: new THREE.MeshStandardMaterial({
      color: 0x15803d,
      metalness: 0.55,
      roughness: 0.35,
    }),
    motorBlue: new THREE.MeshStandardMaterial({
      color: 0x1e40af,
      metalness: 0.58,
      roughness: 0.32,
    }),
    cabinetRed: new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      metalness: 0.45,
      roughness: 0.36,
    }),
    whitePlastic: new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.08,
      roughness: 0.45,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      metalness: 0.05,
      roughness: 0.1,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    }),
    ledGreen: new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.3,
    }),
    ledRed: new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.5,
    }),
    ledAmber: new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.3,
    }),
  };
}

export function getPipeMaterial(system: PipeSystemType, mats: MaterialBank) {
  switch (system) {
    case "hydrant":
      return mats.hydrantPipe;
    case "sprinkler":
      return mats.sprinklerPipe;
    case "suction":
      return mats.suctionPipe;
    case "fm200":
      return mats.fm200Pipe;
    case "alarm-loop":
      return mats.alarmConduit;
  }
}

export function createPipeAssembly(
  pipe: PipeSegment3D,
  mats: MaterialBank
): THREE.Group {
  const group = new THREE.Group();
  group.userData = { pipeId: pipe.id };

  const start = new THREE.Vector3(...pipe.from);
  const end = new THREE.Vector3(...pipe.to);
  const delta = new THREE.Vector3().subVectors(end, start);
  const length = delta.length();
  if (length < 0.05) return group;

  const radius = Math.max(0.32, Math.min(2.1, pipe.diaMm / 95));
  const mat = getPipeMaterial(pipe.system, mats);

  // Main cylinder
  const cylGeo = new THREE.CylinderGeometry(radius, radius, length, 12);
  const cyl = new THREE.Mesh(cylGeo, mat);
  cyl.castShadow = pipe.diaMm >= 80 && pipe.system !== "alarm-loop";
  cyl.receiveShadow = false;

  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  cyl.position.copy(mid);
  cyl.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    delta.clone().normalize()
  );
  group.add(cyl);

  // End elbow / flange couplings
  const flangeGeo = new THREE.CylinderGeometry(
    radius * 1.48,
    radius * 1.48,
    0.75,
    10
  );
  const jointGeo = new THREE.SphereGeometry(radius * 1.18, 8, 8);

  for (const pt of [start, end]) {
    const joint = new THREE.Mesh(jointGeo, mat);
    joint.position.copy(pt);
    group.add(joint);

    const flange = new THREE.Mesh(flangeGeo, mats.darkSteel);
    flange.position.copy(pt);
    flange.quaternion.copy(cyl.quaternion);
    group.add(flange);
  }

  // Intermediate grooved couplings / pipe hangers on longer runs
  if (length > 28 && pipe.system !== "alarm-loop") {
    const steps = Math.floor(length / 28);
    for (let i = 1; i <= steps; i++) {
      const t = i / (steps + 1);
      const pos = new THREE.Vector3().lerpVectors(start, end, t);
      const collar = new THREE.Mesh(flangeGeo, mats.darkSteel);
      collar.position.copy(pos);
      collar.quaternion.copy(cyl.quaternion);
      group.add(collar);
    }
  }

  return group;
}

export function createEquipmentAssembly(
  node: SimNode3D,
  mats: MaterialBank,
  options: { isSelected?: boolean; isAlarmActive?: boolean; isOpen?: boolean } = {}
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(node.x, node.y, node.z);
  if (node.rotationY) group.rotation.y = node.rotationY;
  group.userData = { nodeId: node.id };

  const kind = node.kind || inferKindFromNode(node);

  const customGlb = node.customModelKey ? glbTemplateCache.get(node.customModelKey) : undefined;
  const glbSpec = GLB_MODEL_PATHS[kind];
  const cachedGlb = customGlb || (glbSpec ? glbTemplateCache.get(glbSpec.url) : undefined);
  if (cachedGlb) {
    const model = cachedGlb.clone(true);
    if (!customGlb && glbSpec?.scale && glbSpec.scale !== 1) {
      model.scale.setScalar(glbSpec.scale);
    }
    group.add(model);
  } else {
    switch (kind) {
    case "ugt-tank":
    case "oht-tank": {
      const w = kind === "ugt-tank" ? 26 : 18;
      const h = kind === "ugt-tank" ? 16 : 13;
      const d = kind === "ugt-tank" ? 18 : 14;

      const shell = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        kind === "ugt-tank" ? mats.concrete : mats.stainless
      );
      shell.position.y = h / 2;
      shell.castShadow = true;
      shell.receiveShadow = true;
      group.add(shell);

      // Sight-glass water level column
      const waterCol = new THREE.Mesh(
        new THREE.CylinderGeometry(0.6, 0.6, h * 0.78, 10),
        mats.tankWater
      );
      waterCol.position.set(w / 2 + 0.7, h * 0.48, 0);
      group.add(waterCol);

      // Top inspection hatch
      const hatch = new THREE.Mesh(
        new THREE.CylinderGeometry(2.2, 2.2, 1.2, 14),
        mats.darkSteel
      );
      hatch.position.set(-w * 0.2, h + 0.6, 0);
      group.add(hatch);
      break;
    }

    case "pump-electric":
    case "pump-booster": {
      const s = kind === "pump-booster" ? 0.8 : 1;
      // Concrete inertia plinth
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(14 * s, 2 * s, 8 * s),
        mats.concrete
      );
      plinth.position.y = 1 * s;
      plinth.receiveShadow = true;
      group.add(plinth);

      // Electric motor body
      const motor = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6 * s, 2.6 * s, 6.5 * s, 16),
        mats.motorBlue
      );
      motor.rotation.z = Math.PI / 2;
      motor.position.set(-2.4 * s, 4.8 * s, 0);
      motor.castShadow = true;
      group.add(motor);

      // Coupling guard
      const guard = new THREE.Mesh(
        new THREE.CylinderGeometry(1.5 * s, 1.5 * s, 2 * s, 12),
        mats.brass
      );
      guard.rotation.z = Math.PI / 2;
      guard.position.set(1.6 * s, 4.8 * s, 0);
      group.add(guard);

      // Centrifugal volute casing (red)
      const volute = new THREE.Mesh(
        new THREE.CylinderGeometry(3.1 * s, 3.1 * s, 2.6 * s, 18),
        mats.hydrantPipe
      );
      volute.rotation.x = Math.PI / 2;
      volute.position.set(4.2 * s, 4.8 * s, 0);
      volute.castShadow = true;
      group.add(volute);

      // Discharge flange vertical stub
      const stub = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1 * s, 1.1 * s, 3.5 * s, 12),
        mats.hydrantPipe
      );
      stub.position.set(4.2 * s, 7.6 * s, 0);
      group.add(stub);
      break;
    }

    case "pump-jockey": {
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(6, 1.6, 6),
        mats.concrete
      );
      base.position.y = 0.8;
      group.add(base);

      // Vertical multistage stainless stack
      const stack = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6, 1.8, 6.5, 16),
        mats.stainless
      );
      stack.position.y = 4.8;
      stack.castShadow = true;
      group.add(stack);

      // Top motor
      const motor = new THREE.Mesh(
        new THREE.CylinderGeometry(2.0, 2.0, 4.2, 16),
        mats.motorBlue
      );
      motor.position.y = 10.2;
      motor.castShadow = true;
      group.add(motor);
      break;
    }

    case "pump-diesel": {
      const skid = new THREE.Mesh(
        new THREE.BoxGeometry(16, 1.8, 9),
        mats.darkSteel
      );
      skid.position.y = 0.9;
      group.add(skid);

      // Engine block (industrial green)
      const engine = new THREE.Mesh(
        new THREE.BoxGeometry(8, 5.2, 5.2),
        mats.dieselGreen
      );
      engine.position.set(-2.5, 4.4, 0);
      engine.castShadow = true;
      group.add(engine);

      // Radiator grille
      const rad = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 5.6, 5.6),
        mats.darkSteel
      );
      rad.position.set(-7.1, 4.6, 0);
      group.add(rad);

      // Vertical exhaust muffler
      const exhaust = new THREE.Mesh(
        new THREE.CylinderGeometry(0.6, 0.6, 7.5, 12),
        mats.stainless
      );
      exhaust.position.set(-1.5, 9.5, -1.8);
      group.add(exhaust);

      // Pump volute
      const volute = new THREE.Mesh(
        new THREE.CylinderGeometry(3.0, 3.0, 2.6, 16),
        mats.hydrantPipe
      );
      volute.rotation.x = Math.PI / 2;
      volute.position.set(4.5, 4.4, 0);
      group.add(volute);
      break;
    }

    case "pump-panel": {
      const cab = new THREE.Mesh(
        new THREE.BoxGeometry(9, 12, 4.5),
        mats.cabinetRed
      );
      cab.position.set(-3, 6, 0);
      cab.castShadow = true;
      group.add(cab);

      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.5, 8, 8),
        options.isAlarmActive ? mats.ledRed : mats.ledGreen
      );
      led.position.set(-3, 10, 2.4);
      group.add(led);

      // Air Cushion Vessel
      const vessel = new THREE.Mesh(
        new THREE.CylinderGeometry(2.2, 2.2, 9.5, 16),
        mats.hydrantPipe
      );
      vessel.position.set(5, 4.8, 0);
      vessel.castShadow = true;
      group.add(vessel);
      break;
    }

    case "landing-valve": {
      // Complete Riser Hydrant Station: FHC Hose Box + 2x RRL Hoses + Branch Pipe + Hose Reel Drum + Landing Valve
      const fhc = new THREE.Mesh(
        new THREE.BoxGeometry(8.2, 10.5, 3.6),
        mats.cabinetRed
      );
      fhc.position.set(0, 6.2, 0);
      fhc.castShadow = true;
      group.add(fhc);

      // Glass front door frame
      const doorGlass = new THREE.Mesh(
        new THREE.BoxGeometry(7.0, 9.0, 0.3),
        mats.glass
      );
      doorGlass.position.set(0, 6.2, 1.85);
      group.add(doorGlass);

      // 2x Coiled RRL Canvas Hoses inside box
      for (const hx of [-1.8, 1.6]) {
        const rrl = new THREE.Mesh(
          new THREE.TorusGeometry(1.2, 0.45, 10, 18),
          mats.whitePlastic
        );
        rrl.position.set(hx, 4.2, 1.1);
        group.add(rrl);
      }

      // Brass Branch Pipe Nozzle inside box
      const branch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.45, 3.6, 10),
        mats.brass
      );
      branch.rotation.z = Math.PI / 6;
      branch.position.set(2.2, 8.2, 1.2);
      group.add(branch);

      // First-Aid Hose Reel Drum (30m)
      const reel = new THREE.Mesh(
        new THREE.CylinderGeometry(2.1, 2.1, 1.8, 16),
        mats.hydrantPipe
      );
      reel.rotation.x = Math.PI / 2;
      reel.position.set(-1.4, 8.2, 1.2);
      group.add(reel);

      // Gunmetal Landing Valve & Handwheel on Riser Side
      const valve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.8, 0.8, 2.6, 10),
        mats.brass
      );
      valve.position.set(-5.2, 6.0, 0);
      group.add(valve);

      const wheel = new THREE.Mesh(
        new THREE.TorusGeometry(1.2, 0.22, 8, 16),
        mats.darkSteel
      );
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(-5.2, 7.4, 0);
      group.add(wheel);
      break;
    }

    case "yard-hydrant":
    case "fb-inlet": {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.4, 7.5, 14),
        mats.hydrantPipe
      );
      col.position.y = 3.75;
      col.castShadow = true;
      group.add(col);

      const outlet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.65, 3.8, 12),
        mats.brass
      );
      outlet.rotation.z = Math.PI / 2;
      outlet.position.set(0, 6.0, 0);
      group.add(outlet);

      if (kind === "fb-inlet") {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(5.2, 5.2, 2.5),
          mats.cabinetRed
        );
        box.position.set(0, 4.5, 0);
        group.add(box);
      }
      break;
    }

    case "butterfly-valve": {
      const isOpen = options.isOpen !== false;
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(1.9, 1.9, 2.8, 14),
        isOpen ? mats.hydrantPipe : mats.darkSteel
      );
      body.position.y = 2;
      group.add(body);

      // Open/Closed Lever / Handwheel
      const lever = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.45, 0.65),
        isOpen ? mats.ledGreen : mats.ledRed
      );
      lever.position.y = 3.7;
      lever.rotation.y = isOpen ? 0 : Math.PI / 2;
      group.add(lever);

      const wheel = new THREE.Mesh(
        new THREE.TorusGeometry(1.35, 0.22, 8, 16),
        mats.darkSteel
      );
      wheel.position.set(2.0, 2.2, 0);
      wheel.rotation.y = Math.PI / 2;
      group.add(wheel);
      break;
    }

    case "alarm-valve": {
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(2.3, 2.3, 4.2, 14),
        mats.hydrantPipe
      );
      body.position.y = 4.2;
      group.add(body);

      const retardChamber = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.1, 3.0, 12),
        mats.cabinetRed
      );
      retardChamber.position.set(2.6, 4.5, 0);
      group.add(retardChamber);

      const gong = new THREE.Mesh(
        new THREE.SphereGeometry(1.5, 12, 12),
        options.isAlarmActive ? mats.ledAmber : mats.brass
      );
      gong.position.set(-2.6, 5.8, 0);
      group.add(gong);
      break;
    }

    case "sprinkler-pendent":
    case "sprinkler-upright": {
      const dir = kind === "sprinkler-upright" ? 1 : -1;
      // Escutcheon ceiling plate
      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(1.5, 1.5, 0.4, 14),
        mats.stainless
      );
      group.add(plate);

      // Brass body + deflector
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.65, 2.2, 10),
        mats.brass
      );
      body.position.y = dir * 1.2;
      group.add(body);

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 8, 8),
        mats.ledRed
      );
      bulb.position.y = dir * 2.1;
      group.add(bulb);

      const deflector = new THREE.Mesh(
        new THREE.CylinderGeometry(1.2, 1.2, 0.25, 12),
        mats.brass
      );
      deflector.position.y = dir * 2.7;
      group.add(deflector);
      break;
    }

    case "flow-switch": {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 2.4, 2.4),
        mats.cabinetRed
      );
      box.position.y = 1.4;
      group.add(box);

      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 8, 8),
        options.isAlarmActive ? mats.ledRed : mats.ledGreen
      );
      led.position.set(0, 2.7, 0);
      group.add(led);
      break;
    }

    case "facp":
    case "annunciation-panel": {
      const isAnnunc = kind === "annunciation-panel";
      const cab = new THREE.Mesh(
        new THREE.BoxGeometry(isAnnunc ? 5.6 : 6.5, isAnnunc ? 6.8 : 8.5, 2.4),
        isAnnunc ? mats.darkSteel : mats.cabinetRed
      );
      cab.position.y = 10;
      cab.castShadow = true;
      group.add(cab);

      const lcd = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 1.8, 0.3),
        options.isAlarmActive ? mats.ledRed : mats.ledGreen
      );
      lcd.position.set(0, 11.2, 1.25);
      group.add(lcd);

      if (isAnnunc) {
        for (let z = 0; z < 4; z++) {
          const zLed = new THREE.Mesh(
            new THREE.SphereGeometry(0.28, 6, 6),
            options.isAlarmActive && z === 1 ? mats.ledRed : mats.ledGreen
          );
          zLed.position.set(-1.3 + z * 0.85, 9.1, 1.25);
          group.add(zLed);
        }
      }
      break;
    }

    case "smoke-detector":
    case "heat-detector":
    case "beam-detector": {
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(1.8, 2.0, 0.7, 16),
        mats.whitePlastic
      );
      base.position.y = -0.35;
      group.add(base);

      const chamber = new THREE.Mesh(
        new THREE.CylinderGeometry(1.3, 1.5, 0.8, 16),
        mats.whitePlastic
      );
      chamber.position.y = -1.0;
      group.add(chamber);

      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 8, 8),
        options.isAlarmActive ? mats.ledRed : mats.ledGreen
      );
      led.position.set(0.9, -1.35, 0);
      group.add(led);
      break;
    }

    case "mcp":
    case "hooter-strobe": {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 2.8, 1.2),
        mats.cabinetRed
      );
      group.add(box);
      if (kind === "hooter-strobe") {
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.85, 10, 10),
          options.isAlarmActive ? mats.ledRed : mats.ledAmber
        );
        dome.position.z = 0.7;
        group.add(dome);
      } else {
        const glass = new THREE.Mesh(
          new THREE.BoxGeometry(1.3, 1.3, 0.2),
          mats.whitePlastic
        );
        glass.position.z = 0.65;
        group.add(glass);
      }
      break;
    }

    case "fm200-bank": {
      const rack = new THREE.Mesh(
        new THREE.BoxGeometry(14, 1.0, 5.5),
        mats.darkSteel
      );
      rack.position.y = 0.5;
      group.add(rack);

      for (let i = -1.5; i <= 1.5; i += 1) {
        const cyl = new THREE.Mesh(
          new THREE.CylinderGeometry(1.3, 1.3, 12, 16),
          mats.hydrantPipe
        );
        cyl.position.set(i * 3.2, 7.0, 0);
        cyl.castShadow = true;
        group.add(cyl);

        const valve = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.45, 1.5, 10),
          mats.brass
        );
        valve.position.set(i * 3.2, 13.7, 0);
        group.add(valve);
      }

      // Common manifold bar
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.5, 12, 12),
        mats.fm200Pipe
      );
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 15, 0);
      group.add(bar);
      break;
    }

    case "novec1230-bank":
    case "co2-bank": {
      const isCo2 = kind === "co2-bank";
      const cylMat = new THREE.MeshStandardMaterial({
        color: isCo2 ? 0x1e293b : 0x0284c7,
        roughness: 0.28,
        metalness: 0.65,
      });
      const rack = new THREE.Mesh(new THREE.BoxGeometry(14, 1.0, 5.5), mats.darkSteel);
      rack.position.y = 0.5;
      group.add(rack);
      for (let i = -1.5; i <= 1.5; i += 1) {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 12.2, 18), cylMat);
        cyl.position.set(i * 3.2, 7.1, 0);
        cyl.castShadow = true;
        group.add(cyl);
        const shoulder = new THREE.Mesh(
          new THREE.CylinderGeometry(0.75, 1.25, 1.2, 18),
          isCo2 ? mats.hydrantPipe : mats.brass
        );
        shoulder.position.set(i * 3.2, 13.7, 0);
        group.add(shoulder);
        const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.4, 10), mats.brass);
        valve.position.set(i * 3.2, 14.8, 0);
        group.add(valve);
      }
      const manifold = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 12.4, 12), mats.fm200Pipe);
      manifold.rotation.z = Math.PI / 2;
      manifold.position.set(0, 15.8, 0);
      group.add(manifold);
      break;
    }

    case "gas-nozzle": {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.4, 12), mats.brass);
      stem.position.y = -0.7;
      group.add(stem);
      const diffuser = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.55, 0.7, 16), mats.brass);
      diffuser.position.y = -1.6;
      group.add(diffuser);
      break;
    }

    case "gas-release-panel":
    case "vesda-detector": {
      const isVesda = kind === "vesda-detector";
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(isVesda ? 2.6 : 3.4, isVesda ? 3.2 : 4.2, 1.2),
        isVesda ? mats.darkSteel : mats.hydrantPipe
      );
      box.castShadow = true;
      group.add(box);
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 1.1, 0.12),
        new THREE.MeshStandardMaterial({
          color: isVesda ? 0x0ea5e9 : 0xf59e0b,
          emissive: isVesda ? 0x0284c7 : 0xd97706,
          emissiveIntensity: 0.75,
        })
      );
      screen.position.set(0, 0.6, 0.62);
      group.add(screen);
      break;
    }

    case "extinguisher-stand": {
      const tray = new THREE.Mesh(
        new THREE.BoxGeometry(6.5, 0.6, 3.2),
        mats.darkSteel
      );
      tray.position.y = 0.3;
      group.add(tray);

      for (const offset of [-1.6, 1.6]) {
        const cyl = new THREE.Mesh(
          new THREE.CylinderGeometry(1.0, 1.0, 5.8, 14),
          mats.hydrantPipe
        );
        cyl.position.set(offset, 3.5, 0);
        cyl.castShadow = true;
        group.add(cyl);

        const neck = new THREE.Mesh(
          new THREE.CylinderGeometry(0.35, 0.35, 1.0, 10),
          mats.brass
        );
        neck.position.set(offset, 6.8, 0);
        group.add(neck);
      }
      break;
    }

    case "fire-door": {
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(8.5, 16, 1.4),
        mats.darkSteel
      );
      frame.position.y = 8;
      group.add(frame);

      const leaf = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 15, 0.8),
        mats.cabinetRed
      );
      leaf.position.y = 7.8;
      group.add(leaf);

      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.25, 5.5, 8),
        mats.stainless
      );
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 7.5, 0.65);
      group.add(bar);
      break;
    }

    case "hose-door": {
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(10.5, 14.5, 1.4),
        mats.darkSteel
      );
      frame.position.y = 7.25;
      group.add(frame);

      for (const side of [-2.35, 2.35]) {
        const leaf = new THREE.Mesh(
          new THREE.BoxGeometry(4.4, 13.5, 0.8),
          mats.cabinetRed
        );
        leaf.position.set(side, 7.0, 0);
        group.add(leaf);

        const vision = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 4.2, 0.95),
          mats.glass
        );
        vision.position.set(side, 9.2, 0);
        group.add(vision);

        const handle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.18, 1.6, 8),
          mats.stainless
        );
        handle.position.set(side > 0 ? 0.5 : -0.5, 6.8, 0.6);
        group.add(handle);
      }
      break;
    }

    case "pressurization-fan": {
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(4.2, 4.2, 5.5, 18),
        mats.darkSteel
      );
      drum.rotation.z = Math.PI / 2;
      drum.position.y = 4.8;
      drum.castShadow = true;
      group.add(drum);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(1.5, 1.5, 6.0, 12),
        mats.motorBlue
      );
      hub.rotation.z = Math.PI / 2;
      hub.position.y = 4.8;
      group.add(hub);
      break;
    }

    case "fire-curtain": {
      const headbox = new THREE.Mesh(
        new THREE.BoxGeometry(24, 2.2, 2.2),
        mats.stainless
      );
      group.add(headbox);

      // Curtain drops down automatically during Fire Drill
      if (options.isAlarmActive) {
        const dropMat = new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          metalness: 0.35,
          roughness: 0.65,
          transparent: true,
          opacity: 0.88,
        });
        const curtain = new THREE.Mesh(
          new THREE.BoxGeometry(23, 26, 0.35),
          dropMat
        );
        curtain.position.y = -13;
        group.add(curtain);

        const bottomBar = new THREE.Mesh(
          new THREE.BoxGeometry(23.2, 1.0, 0.9),
          mats.darkSteel
        );
        bottomBar.position.y = -26;
        group.add(bottomBar);
      }
      break;
    }

    case "water-curtain": {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.6, 0.6, 18, 12),
        mats.hydrantPipe
      );
      bar.rotation.z = Math.PI / 2;
      group.add(bar);

      if (options.isAlarmActive) {
        const sheet = new THREE.Mesh(
          new THREE.PlaneGeometry(18, 25),
          mats.tankWater
        );
        sheet.position.y = -12.5;
        sheet.material.side = THREE.DoubleSide;
        group.add(sheet);
      }
      break;
    }

    case "jet-fan": {
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(2.1, 2.1, 7.5, 16),
        mats.darkSteel
      );
      body.rotation.z = Math.PI / 2;
      group.add(body);

      const cone = new THREE.Mesh(
        new THREE.CylinderGeometry(2.4, 2.1, 1.8, 16),
        mats.ledAmber
      );
      cone.rotation.z = Math.PI / 2;
      cone.position.x = 4.4;
      group.add(cone);
      break;
    }

    case "fire-damper": {
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(6, 4.5, 2.2),
        mats.stainless
      );
      group.add(frame);

      const actuator = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 2.0, 1.6),
        options.isAlarmActive ? mats.ledRed : mats.cabinetRed
      );
      actuator.position.set(3.6, 0, 0);
      group.add(actuator);
      break;
    }

    case "pa-speaker": {
      const spk = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 3.2, 1.4),
        mats.whitePlastic
      );
      group.add(spk);

      const grille = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 0.9, 0.3, 12),
        mats.darkSteel
      );
      grille.rotation.x = Math.PI / 2;
      grille.position.z = 0.7;
      group.add(grille);
      break;
    }

    case "orifice-plate": {
      const flange = new THREE.Mesh(
        new THREE.CylinderGeometry(2.4, 2.4, 1.0, 16),
        mats.stainless
      );
      flange.position.y = 2.5;
      group.add(flange);

      const tag = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 2.4, 1.2),
        mats.brass
      );
      tag.position.set(2.5, 2.5, 0);
      group.add(tag);
      break;
    }

    case "transformer-hvws": {
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(18, 1.8, 14),
        mats.concrete
      );
      plinth.position.y = 0.9;
      group.add(plinth);

      const tank = new THREE.Mesh(
        new THREE.BoxGeometry(11, 9, 8),
        mats.darkSteel
      );
      tank.position.y = 6.3;
      tank.castShadow = true;
      group.add(tank);

      // Red HVWS spray ring around transformer
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(8.2, 0.45, 8, 20),
        mats.hydrantPipe
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 11.2;
      group.add(ring);
      break;
    }
  }
  }

  // Highlight ring when selected
  if (options.isSelected) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(4.5, 5.6, 24),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.4;
    group.add(ring);
  }

  return group;
}

function inferKindFromNode(node: SimNode3D) {
  if (node.id.includes("ugt")) return "ugt-tank";
  if (node.id.includes("oht")) return "oht-tank";
  if (node.id.includes("jockey")) return "pump-jockey";
  if (node.id.includes("diesel")) return "pump-diesel";
  if (node.id.includes("booster")) return "pump-booster";
  if (node.id.includes("main")) return "pump-electric";
  if (node.id.includes("facp")) return "facp";
  if (node.id.includes("gas")) return "fm200-bank";
  if (node.id.includes("yard")) return "yard-hydrant";
  if (node.id.includes("lv")) return "landing-valve";
  if (node.id.includes("mcp")) return "mcp";
  if (node.id.includes("sd")) return "smoke-detector";
  if (node.category === "sprinkler") return "sprinkler-pendent";
  if (node.category === "extinguisher") return "extinguisher-stand";
  return "landing-valve";
}

export function createCharacterAssembly(
  actor: CharacterActor3D,
  floorY: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(actor.x, floorY, actor.z);
  group.userData = { characterId: actor.id, role: actor.role };

  const shirtColor =
    actor.role === "guard"
      ? 0x1e3a8a
      : actor.role === "maintenance"
        ? 0xf97316
        : actor.role === "engineer"
          ? 0xfacc15
          : actor.role === "medical-staff"
            ? 0xf8fafc
            : actor.role === "factory-worker"
              ? 0xeab308
              : actor.role === "shopper"
                ? 0xec4899
                : 0x3b82f6;

  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const torsoMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.6 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.6 });

  // Legs
  for (const lx of [-0.85, 0.85]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.45, 4.2, 8), pantsMat);
    leg.position.set(lx, 2.1, 0);
    leg.castShadow = true;
    group.add(leg);
  }

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(2.8, 4.2, 1.5), torsoMat);
  torso.position.y = 6.3;
  torso.castShadow = true;
  group.add(torso);

  // Arms
  for (const ax of [-1.85, 1.85]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.35, 3.6, 8), torsoMat);
    arm.position.set(ax, 6.2, 0);
    group.add(arm);
  }

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 12), skinMat);
  head.position.y = 9.5;
  head.castShadow = true;
  group.add(head);

  // Hard hat / Security cap for Guard, Engineer, Maintenance, Factory Worker
  if (
    actor.role === "guard" ||
    actor.role === "engineer" ||
    actor.role === "maintenance" ||
    actor.role === "factory-worker"
  ) {
    const hatColor =
      actor.role === "guard"
        ? 0x0f172a
        : actor.role === "engineer"
          ? 0xffffff
          : 0xf59e0b;
    const hat = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.25, 0.75, 12),
      new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.4 })
    );
    hat.position.y = 10.4;
    group.add(hat);
  }

  return group;
}
