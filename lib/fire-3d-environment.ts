import * as THREE from "three";
import type { MaterialBank } from "./fire-3d-meshes";

function createSignTexture(text: string, bg = "#0f172a", fg = "#fde047"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
    ctx.fillStyle = fg;
    ctx.font = "bold 40px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createParkedCar(x: number, z: number, rotY: number, colorHex: number): THREE.Group {
  const car = new THREE.Group();
  car.position.set(x, 0, z);
  car.rotation.y = rotY;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 3.2, 5.2),
    new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.55, roughness: 0.3 })
  );
  body.position.y = 2.4;
  body.castShadow = true;
  car.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 2.4, 4.4),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.4, roughness: 0.2 })
  );
  cabin.position.set(-0.4, 4.9, 0);
  car.add(cabin);

  const wheelGeo = new THREE.CylinderGeometry(1.1, 1.1, 0.8, 12);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
  for (const wx of [-3.2, 3.2]) {
    for (const wz of [-2.4, 2.4]) {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 1.1, wz);
      car.add(w);
    }
  }
  return car;
}

function createGateAssembly(
  label: string,
  x: number,
  z: number,
  rotY: number,
  mats: MaterialBank
): THREE.Group {
  const gate = new THREE.Group();
  gate.position.set(x, 0, z);
  gate.rotation.y = rotY;

  // Two concrete pillars
  for (const px of [-14, 14]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(3.5, 13, 3.5), mats.concrete);
    pillar.position.set(px, 6.5, 0);
    pillar.castShadow = true;
    gate.add(pillar);
  }

  // Overhead Gate Arch Signboard
  const arch = new THREE.Mesh(new THREE.BoxGeometry(31, 3.2, 1.6), mats.darkSteel);
  arch.position.set(0, 14.2, 0);
  gate.add(arch);

  const signTex = createSignTexture(label, "#0f172a", "#fde047");
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 5.2),
    new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide })
  );
  signMesh.position.set(0, 14.2, 0.9);
  gate.add(signMesh);

  // Open steel swing gate leaves
  for (const side of [-1, 1]) {
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(10, 8.5, 0.5),
      mats.cabinetRed
    );
    leaf.position.set(side * 12.2, 4.5, 5.2);
    leaf.rotation.y = side * (Math.PI / 2.3);
    gate.add(leaf);
  }

  return gate;
}

function createFireTender(x: number, z: number, mats: MaterialBank): THREE.Group {
  const truck = new THREE.Group();
  truck.position.set(x, 0, z);

  // Chassis + Cab + Water Tank Body
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(24, 2.2, 8.5), mats.darkSteel);
  chassis.position.y = 2.2;
  truck.add(chassis);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(7.5, 7.2, 8.2), mats.hydrantPipe);
  cab.position.set(8.0, 6.2, 0);
  cab.castShadow = true;
  truck.add(cab);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.2, 7.2), mats.glass);
  windshield.position.set(11.8, 7.2, 0);
  truck.add(windshield);

  const tankBody = new THREE.Mesh(new THREE.BoxGeometry(15.5, 6.5, 8.4), mats.cabinetRed);
  tankBody.position.set(-3.8, 6.0, 0);
  tankBody.castShadow = true;
  truck.add(tankBody);

  // Roof Ladder Rack
  const ladder = new THREE.Mesh(new THREE.BoxGeometry(14, 0.8, 2.4), mats.stainless);
  ladder.position.set(-3.8, 9.8, 0);
  truck.add(ladder);

  // Flashing Beacons
  const beaconRed = new THREE.Mesh(new THREE.SphereGeometry(0.75, 8, 8), mats.ledRed);
  beaconRed.position.set(8.5, 10.3, -2.5);
  truck.add(beaconRed);
  const beaconAmber = new THREE.Mesh(new THREE.SphereGeometry(0.75, 8, 8), mats.ledAmber);
  beaconAmber.position.set(8.5, 10.3, 2.5);
  truck.add(beaconAmber);

  // 6 Heavy Wheels
  const wheelGeo = new THREE.CylinderGeometry(1.8, 1.8, 1.4, 14);
  for (const wx of [-8.5, -3.5, 8.0]) {
    for (const wz of [-4.2, 4.2]) {
      const w = new THREE.Mesh(wheelGeo, mats.darkSteel);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 1.8, wz);
      truck.add(w);
    }
  }
  return truck;
}

export function createSiteEnvironment(
  buildingW: number,
  buildingD: number,
  mats: MaterialBank,
  isFireDrill = false
): THREE.Group {
  const env = new THREE.Group();
  const plotW = Math.max(540, buildingW + 260);
  const plotD = Math.max(420, buildingD + 240);
  const halfPW = plotW / 2;
  const halfPD = plotD / 2;

  const texLoader = new THREE.TextureLoader();
  const loadTex = (url: string, rx: number, ry: number, isColor = false) => {
    const t = texLoader.load(url);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const grassDiff = loadTex("/textures/3d/grass_diff.jpg", 14, 12, true);
  const asphaltDiff = loadTex("/textures/3d/asphalt_diff.jpg", 8, 8, true);
  const asphaltRough = loadTex("/textures/3d/asphalt_rough.jpg", 8, 8);
  const facadeDiff = loadTex("/textures/3d/facade_diff.jpg", 12, 1, true);
  const facadeNor = loadTex("/textures/3d/facade_nor.jpg", 12, 1);

  // 1. Landscaped Ground Plot (Poly Haven Grass PBR)
  const lawn = new THREE.Mesh(
    new THREE.BoxGeometry(plotW, 0.8, plotD),
    new THREE.MeshStandardMaterial({ map: grassDiff, roughness: 0.94 })
  );
  lawn.position.set(0, -0.8, 0);
  lawn.receiveShadow = true;
  env.add(lawn);

  // 2. Asphalt Fire Tender Access Road & Apron around Building (Poly Haven Asphalt PBR)
  const roadW = buildingW + 95;
  const roadD = buildingD + 95;
  const driveMat = new THREE.MeshStandardMaterial({ map: asphaltDiff, roughnessMap: asphaltRough, roughness: 0.88 });
  const asphalt = new THREE.Mesh(
    new THREE.BoxGeometry(roadW, 0.4, roadD),
    driveMat
  );
  asphalt.position.set(0, -0.25, 0);
  asphalt.receiveShadow = true;
  env.add(asphalt);

  // Road Approach Driveways to Gates A, B, C, D
  const driveNS = new THREE.Mesh(new THREE.BoxGeometry(28, 0.42, plotD), driveMat);
  driveNS.position.set(0, -0.22, 0);
  env.add(driveNS);

  const driveEW = new THREE.Mesh(new THREE.BoxGeometry(plotW, 0.42, 28), driveMat);
  driveEW.position.set(0, -0.22, 0);
  env.add(driveEW);

  // 3. Compound Boundary Wall (Poly Haven Architectural Facade PBR)
  const wallMat = new THREE.MeshStandardMaterial({ map: facadeDiff, normalMap: facadeNor, color: 0x94a3b8, roughness: 0.8 });
  const copingMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.65 });
  const wallH = 8;
  const segW = (plotW - 30) / 2;
  const segD = (plotD - 30) / 2;

  // South & North Walls (split around Gate A & Gate C)
  for (const zPos of [halfPD, -halfPD]) {
    for (const xSign of [-1, 1]) {
      const cx = xSign * (15 + segW / 2);
      const w = new THREE.Mesh(new THREE.BoxGeometry(segW, wallH, 2.2), wallMat);
      w.position.set(cx, wallH / 2, zPos);
      w.castShadow = true;
      env.add(w);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(segW + 0.6, 0.7, 2.8), copingMat);
      cap.position.set(cx, wallH + 0.35, zPos);
      env.add(cap);
      // Structural wall pillars every ~45 units
      const startX = xSign * 20;
      const endX = xSign * (halfPW - 4);
      const steps = Math.max(2, Math.floor(Math.abs(endX - startX) / 45));
      for (let i = 0; i <= steps; i++) {
        const px = startX + ((endX - startX) * i) / steps;
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(3.2, wallH + 1.4, 3.2), copingMat);
        pillar.position.set(px, (wallH + 1.4) / 2, zPos);
        pillar.castShadow = true;
        env.add(pillar);
      }
    }
  }
  // East & West Walls (split around Gate B & Gate D)
  for (const xPos of [halfPW, -halfPW]) {
    for (const zSign of [-1, 1]) {
      const cz = zSign * (15 + segD / 2);
      const w = new THREE.Mesh(new THREE.BoxGeometry(2.2, wallH, segD), wallMat);
      w.position.set(xPos, wallH / 2, cz);
      w.castShadow = true;
      env.add(w);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.7, segD + 0.6), copingMat);
      cap.position.set(xPos, wallH + 0.35, cz);
      env.add(cap);
      const startZ = zSign * 20;
      const endZ = zSign * (halfPD - 4);
      const steps = Math.max(2, Math.floor(Math.abs(endZ - startZ) / 45));
      for (let i = 0; i <= steps; i++) {
        const pz = startZ + ((endZ - startZ) * i) / steps;
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(3.2, wallH + 1.4, 3.2), copingMat);
        pillar.position.set(xPos, (wallH + 1.4) / 2, pz);
        pillar.castShadow = true;
        env.add(pillar);
      }
    }
  }

  // 3b. Concrete Pipe Support Pedestals & Corner Thrust Blocks for Perimeter Ring Main
  const wallOffset = 8;
  const rxW = -halfPW + wallOffset;
  const rxE = halfPW - wallOffset;
  const rzN = -halfPD + wallOffset;
  const rzS = halfPD - wallOffset;
  const pedMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
  const saddleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.4 });

  const addPedestal = (x: number, z: number, isCorner = false) => {
    const bw = isCorner ? 4.2 : 2.2;
    const bh = isCorner ? 3.2 : 2.8;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bw), pedMat);
    ped.position.set(x, bh / 2 - 0.3, z);
    ped.castShadow = true;
    env.add(ped);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.3, 0.4, bw + 0.3), saddleMat);
    saddle.position.set(x, bh - 0.2, z);
    env.add(saddle);
  };

  // Corner thrust blocks
  for (const cx of [rxW, rxE]) {
    for (const cz of [rzN, rzS]) {
      addPedestal(cx, cz, true);
    }
  }
  // Intermediate pedestals along N/S perimeter ring main (skipping gate crossings)
  for (const rz of [rzN, rzS]) {
    for (let px = rxW + 30; px <= rxE - 30; px += 30) {
      if (Math.abs(px) > 19) addPedestal(px, rz);
    }
  }
  // Intermediate pedestals along E/W perimeter ring main (skipping gate crossings)
  for (const rx of [rxW, rxE]) {
    for (let pz = rzN + 30; pz <= rzS - 30; pz += 30) {
      if (Math.abs(pz) > 19) addPedestal(rx, pz);
    }
  }

  // 4. Entry / Exit Gates A, B, C, D
  env.add(createGateAssembly("GATE A (MAIN)", 0, halfPD, 0, mats));
  env.add(createGateAssembly("GATE B (EAST)", halfPW, 0, Math.PI / 2, mats));
  env.add(createGateAssembly("GATE C (NORTH)", 0, -halfPD, Math.PI, mats));
  env.add(createGateAssembly("GATE D (FIRE)", -halfPW, 0, -Math.PI / 2, mats));

  // Security Guard Cabin beside Gate A
  const guardCabin = new THREE.Mesh(
    new THREE.BoxGeometry(16, 11, 12),
    mats.concrete
  );
  guardCabin.position.set(22, 5.5, halfPD - 14);
  guardCabin.castShadow = true;
  env.add(guardCabin);

  const cabinRoof = new THREE.Mesh(
    new THREE.BoxGeometry(18, 1.4, 14),
    mats.cabinetRed
  );
  cabinRoof.position.set(22, 11.7, halfPD - 14);
  env.add(cabinRoof);

  // 5. Outdoor Parking Area (South-East Apron) + Parked Cars
  const parkX = halfPW - 58;
  const parkZ = halfPD - 42;
  const parkPad = new THREE.Mesh(
    new THREE.BoxGeometry(76, 0.45, 48),
    driveMat
  );
  parkPad.position.set(parkX, -0.2, parkZ);
  parkPad.receiveShadow = true;
  env.add(parkPad);

  // Parking bay lines
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  for (let i = 0; i <= 4; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 16), lineMat);
    stripe.position.set(parkX - 28 + i * 14, 0.1, parkZ - 8);
    env.add(stripe);
  }

  const carColors = [0x3b82f6, 0xe2e8f0, 0xef4444, 0x64748b, 0x10b981];
  for (let i = 0; i < 4; i++) {
    env.add(createParkedCar(parkX - 21 + i * 14, parkZ - 8, Math.PI / 2, carColors[i]));
  }

  // 6. Trees & Landscaping around the Plot (InstancedMesh: 2 draw calls instead of 48!)
  const treeCoords: [number, number, number][] = [
    [-halfPW + 18, halfPD - 18, 1.15],
    [-halfPW + 48, halfPD - 18, 0.95],
    [-halfPW + 82, halfPD - 18, 1.05],
    [-halfPW + 18, -halfPD + 18, 1.2],
    [-halfPW + 56, -halfPD + 18, 0.9],
    [halfPW - 18, -halfPD + 18, 1.1],
    [halfPW - 56, -halfPD + 18, 1.0],
    [halfPW - 18, halfPD - 18, 1.1],
    [-halfPW + 20, -45, 1.0],
    [-halfPW + 20, 45, 1.1],
    [halfPW - 20, -45, 0.95],
    [halfPW - 20, 45, 1.05],
  ];
  const trunkGeo = new THREE.CylinderGeometry(1.1, 1.5, 8, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
  const leafGeo = new THREE.DodecahedronGeometry(5.5, 1);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 });
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  const leafInst = new THREE.InstancedMesh(leafGeo, leafMat, treeCoords.length * 2);
  const tDummy = new THREE.Object3D();

  treeCoords.forEach(([tx, tz, sc], idx) => {
    tDummy.position.set(tx, 4 * sc, tz);
    tDummy.scale.set(sc, sc, sc);
    tDummy.updateMatrix();
    trunkInst.setMatrixAt(idx, tDummy.matrix);

    tDummy.position.set(tx, 10.5 * sc, tz);
    tDummy.scale.set(sc, sc, sc);
    tDummy.updateMatrix();
    leafInst.setMatrixAt(idx * 2, tDummy.matrix);

    tDummy.position.set(tx + 2.0 * sc, 12.8 * sc, tz + 1.2 * sc);
    tDummy.scale.set(sc * 0.72, sc * 0.72, sc * 0.72);
    tDummy.updateMatrix();
    leafInst.setMatrixAt(idx * 2 + 1, tDummy.matrix);
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  leafInst.instanceMatrix.needsUpdate = true;
  env.add(trunkInst, leafInst);

  // 7. 3D Fire Tender Truck parked near 4-Way Fire Brigade Inlet during Fire Drill
  if (isFireDrill) {
    env.add(createFireTender(-buildingW / 2 - 34, buildingD / 2 - 8, mats));
  }

  // 8. 3D North Compass Rose (N ↑ pointing toward -Z / Gate C)
  const compassTex = createSignTexture("N ↑ NORTH", "#0f172a", "#38bdf8");
  const compassPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 9),
    new THREE.MeshBasicMaterial({ map: compassTex, side: THREE.DoubleSide })
  );
  compassPlate.rotation.x = -Math.PI / 2;
  compassPlate.position.set(-halfPW + 45, 0.25, halfPD - 42);
  env.add(compassPlate);

  return env;
}

export function createBasementParkingLayout(
  baseY: number,
  floorHeight: number,
  buildingW: number,
  buildingD: number,
  mats: MaterialBank
): THREE.Group {
  const pkg = new THREE.Group();
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  const yellowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

  // Asphalt parking floor zone (North & Central portion of Basement 1)
  const padW = buildingW - 24;
  const padD = buildingD * 0.48;
  const padZ = -buildingD * 0.16;
  const asphalt = new THREE.Mesh(
    new THREE.BoxGeometry(padW, 0.35, padD),
    mats.darkSteel
  );
  asphalt.position.set(0, baseY + 0.18, padZ);
  asphalt.receiveShadow = true;
  pkg.add(asphalt);

  // Yellow driveway center line
  const centerLine = new THREE.Mesh(
    new THREE.BoxGeometry(padW - 16, 0.1, 0.8),
    yellowMat
  );
  centerLine.position.set(0, baseY + 0.4, padZ);
  pkg.add(centerLine);

  // Zone A & Zone B Parking Bay Stripes + Parked Cars
  const carColors = [0x3b82f6, 0xe2e8f0, 0x10b981, 0xf59e0b, 0x64748b, 0xef4444];
  const bayCount = 6;
  const spacing = Math.min(24, (padW - 36) / bayCount);
  const startX = -((bayCount - 1) * spacing) / 2;

  for (let i = 0; i <= bayCount; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 14), lineMat);
    stripe.position.set(startX - spacing / 2 + i * spacing, baseY + 0.4, padZ - 14);
    pkg.add(stripe);
  }

  for (let i = 0; i < bayCount; i++) {
    const car = createParkedCar(startX + i * spacing, padZ - 14, Math.PI / 2, carColors[i % carColors.length]);
    car.position.y = baseY + 0.35;
    pkg.add(car);
  }

  // Basement Entry Ramp (East side sloping down from Ground 0 to Basement baseY)
  const rampLen = Math.hypot(42, floorHeight);
  const ramp = new THREE.Mesh(
    new THREE.BoxGeometry(rampLen, 1.2, 16),
    mats.concrete
  );
  ramp.position.set(buildingW / 2 + 18, baseY + floorHeight / 2, padZ);
  ramp.rotation.z = Math.atan2(floorHeight, 42);
  pkg.add(ramp);

  return pkg;
}

export function createStaircaseAndLiftCore(
  floors: number,
  floorHeight: number,
  coreX: number,
  coreZ: number,
  mats: MaterialBank,
  liftRecallActive = false
): THREE.Group {
  const core = new THREE.Group();

  // 1. Dog-Legged 2-Flight Emergency Exit Staircase (InstancedMesh treads -> 1 draw call, zero Z-fighting)
  const stairX = coreX + 2;
  const stairZ = coreZ + 2;
  const exitTex = createSignTexture("EXIT", "#064e3b", "#4ade80");
  const exitSignMat = new THREE.MeshBasicMaterial({ map: exitTex, side: THREE.DoubleSide });

  const halfH = floorHeight / 2;
  const halfSteps = 6;
  const stepH = halfH / halfSteps;
  const stepD = 1.65;
  const flightW = 4.6;
  const floorSpanCount = floors + 1; // -1 .. floors-1

  // Single InstancedMesh for ALL stair treads across all floors
  const treadGeo = new THREE.BoxGeometry(flightW, stepH - 0.14, stepD - 0.1);
  const totalTreads = floorSpanCount * halfSteps * 2;
  const treadInstanced = new THREE.InstancedMesh(treadGeo, mats.concrete, totalTreads);
  treadInstanced.castShadow = true;
  treadInstanced.receiveShadow = true;
  const dummy = new THREE.Matrix4();
  let tIdx = 0;

  for (let f = -1; f < floors; f++) {
    const y0 = f * floorHeight;

    // Flight 1 (Lower half: rises along +Z on left side)
    for (let s = 0; s < halfSteps; s++) {
      dummy.makeTranslation(
        stairX - flightW / 2 - 0.4,
        y0 + (s + 0.5) * stepH,
        stairZ - 5 + s * stepD
      );
      treadInstanced.setMatrixAt(tIdx++, dummy);
    }

    // Mid-Landing Slab connecting Flight 1 & Flight 2 (non-overlapping Z)
    const midLanding = new THREE.Mesh(
      new THREE.BoxGeometry(flightW * 2 + 1.4, 1.0, 4.0),
      mats.concrete
    );
    midLanding.position.set(stairX, y0 + halfH - 0.55, stairZ - 5 + halfSteps * stepD + 2.2);
    midLanding.castShadow = true;
    midLanding.receiveShadow = true;
    core.add(midLanding);

    // Flight 2 (Upper half: rises along -Z on right side)
    for (let s = 0; s < halfSteps; s++) {
      dummy.makeTranslation(
        stairX + flightW / 2 + 0.4,
        y0 + halfH + (s + 0.5) * stepH,
        stairZ - 5 + (halfSteps - 1 - s) * stepD
      );
      treadInstanced.setMatrixAt(tIdx++, dummy);
    }

    // Properly oriented stainless handrails for Flight 1 & Flight 2
    const f1Start = new THREE.Vector3(stairX - 0.2, y0 + 3.0, stairZ - 5);
    const f1End = new THREE.Vector3(stairX - 0.2, y0 + halfH + 3.0, stairZ - 5 + halfSteps * stepD);
    const f1Delta = new THREE.Vector3().subVectors(f1End, f1Start);
    const rail1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, f1Delta.length(), 8),
      mats.stainless
    );
    rail1.position.copy(f1Start).lerp(f1End, 0.5);
    rail1.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), f1Delta.normalize());
    core.add(rail1);

    const f2Start = new THREE.Vector3(stairX + 0.2, y0 + halfH + 3.0, stairZ - 5 + halfSteps * stepD);
    const f2End = new THREE.Vector3(stairX + 0.2, y0 + floorHeight + 3.0, stairZ - 5);
    const f2Delta = new THREE.Vector3().subVectors(f2End, f2Start);
    const rail2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, f2Delta.length(), 8),
      mats.stainless
    );
    rail2.position.copy(f2Start).lerp(f2End, 0.5);
    rail2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), f2Delta.normalize());
    core.add(rail2);

    // Green glowing EXIT sign on every above-ground floor
    if (f >= 0) {
      const exitSign = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.1, 0.4), exitSignMat);
      exitSign.position.set(stairX, y0 + floorHeight - 4.5, stairZ + 9);
      core.add(exitSign);
    }
  }
  treadInstanced.instanceMatrix.needsUpdate = true;
  core.add(treadInstanced);

  // 2. Lift (Elevator) Shaft + Cabin + Terrace Lift Machine Room
  const liftX = coreX + 18;
  const liftZ = coreZ - 2;
  const totalH = (floors + 1) * floorHeight;
  const liftBaseY = -floorHeight;

  // Translucent glass & steel elevator shaft
  const shaft = new THREE.Mesh(
    new THREE.BoxGeometry(13, totalH, 13),
    mats.glass
  );
  shaft.position.set(liftX, liftBaseY + totalH / 2, liftZ);
  core.add(shaft);

  // 4 steel shaft corner rails
  for (const sx of [-6.2, 6.2]) {
    for (const sz of [-6.2, 6.2]) {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, totalH, 0.6),
        mats.darkSteel
      );
      rail.position.set(liftX + sx, liftBaseY + totalH / 2, liftZ + sz);
      core.add(rail);
    }
  }

  // Lift Cabin: Normal service at mid-floor; Recalled to Ground Floor during Fire Drill
  const cabinY = liftRecallActive
    ? 7.5
    : Math.max(0, Math.floor(floors / 2)) * floorHeight + 7.5;
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 14, 10.5),
    mats.stainless
  );
  cabin.position.set(liftX, cabinY, liftZ);
  cabin.castShadow = true;
  core.add(cabin);

  // Cantilevered Open-Air Refuge Area Balcony (NBC > 24m / 4+ floors)
  if (floors >= 4) {
    const refugeY = 2 * floorHeight;
    const refugeDeck = new THREE.Mesh(
      new THREE.BoxGeometry(26, 1.4, 12),
      mats.concrete
    );
    refugeDeck.position.set(coreX + 8, refugeY - 0.7, coreZ - 14);
    core.add(refugeDeck);

    const railMat = mats.ledGreen;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(26, 0.8, 0.6), railMat);
    rail.position.set(coreX + 8, refugeY + 4.0, coreZ - 19.6);
    core.add(rail);
  }

  // Terrace Lift Machine Room (LMR) on top
  const lmr = new THREE.Mesh(
    new THREE.BoxGeometry(15, 14, 15),
    mats.concrete
  );
  lmr.position.set(liftX, floors * floorHeight + 7, liftZ);
  lmr.castShadow = true;
  core.add(lmr);

  // Lift Doors on each floor
  for (let f = 0; f < floors; f++) {
    const fy = f * floorHeight;
    const liftDoor = new THREE.Mesh(
      new THREE.BoxGeometry(7.5, 13, 0.5),
      mats.stainless
    );
    liftDoor.position.set(liftX, fy + 6.5, liftZ + 6.6);
    core.add(liftDoor);
  }

  return core;
}
