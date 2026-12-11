import * as THREE from 'three';

/**
 * Generates evenly distributed unit vectors on a sphere using a Fibonacci lattice.
 */
function fibonacciSphere(count) {
  const pts = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    pts.push(new THREE.Vector3(Math.cos(theta) * radius, y, Math.sin(theta) * radius));
  }
  return pts;
}

/**
 * Builds a wavy helical tube geometry along +Y from y=0 to y=length.
 */
function createWavyStalkGeometry(length, amplitude, turns, tubeRadius, radialSegs = 6) {
  const points = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = t * length;
    const angle = t * Math.PI * 2 * turns;
    const env = Math.sin(t * Math.PI) * 0.7 + 0.3;
    points.push(
      new THREE.Vector3(
        Math.cos(angle) * amplitude * env,
        y,
        Math.sin(angle) * amplitude * env
      )
    );
  }
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, 18, tubeRadius, radialSegs, false);
}

/**
 * Creates a Fresnel holographic rim shader material.
 */
export function createFresnelMaterial(colorHex, opacity = 0.45, power = 2.4) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
      uPower: { value: power },
      uPulse: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uPower;
      uniform float uPulse;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), viewDir)), uPower);
        float alpha = clamp(fresnel * uOpacity + uPulse * 0.12, 0.0, 0.95);
        gl_FragColor = vec4(uColor * (1.1 + uPulse * 0.4), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/**
 * Builds the 3D NET-STOP 5.0 polymer-lipid hybrid nanoparticle matching the
 * 3-compartment design:
 *  - Outer/Inner Phospholipid Bilayer (cream heads + golden tails)
 *  - PEG Brush Coating (DSPE-PEG orange wavy chains + stealth hydration halo)
 *  - Collagen-IV-Binding Peptide (KLWVLPKGGGC silver-cyan helical ligands)
 *  - GSK484 (purple capsules inside hydrophobic bilayer)
 *  - NAH (blue spheres inside aqueous compartment)
 *  - Ac2-26-loaded PLGA-PEG Depot (central magenta/pink porous core)
 */
export function createNanoparticle() {
  const root = new THREE.Group();
  root.name = 'NET_STOP_NANOPARTICLE';

  const body = new THREE.Group();
  root.add(body);

  // Separate front-cutaway group vs persistent back/ring group
  const frontShellGroup = new THREE.Group();
  const backShellGroup = new THREE.Group();
  body.add(backShellGroup);
  body.add(frontShellGroup);

  // --- Materials ---
  const headMatOuter = new THREE.MeshPhysicalMaterial({
    color: 0xfff8e7,
    emissive: 0x3b2f1e,
    emissiveIntensity: 0.25,
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.65,
  });

  const headMatInner = new THREE.MeshPhysicalMaterial({
    color: 0xfef3c7,
    emissive: 0x451a03,
    emissiveIntensity: 0.2,
    roughness: 0.28,
    metalness: 0.05,
  });

  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xb45309,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.25,
  });

  const pegMat = new THREE.MeshStandardMaterial({
    color: 0xfb923c,
    emissive: 0xf97316,
    emissiveIntensity: 0.85,
    roughness: 0.25,
    metalness: 0.1,
  });

  const peptideMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.45,
    roughness: 0.18,
    metalness: 0.78,
  });

  const peptideTipMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
  });

  const gskMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x9333ea,
    emissiveIntensity: 1.15,
    roughness: 0.2,
    metalness: 0.15,
  });

  const nahMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x2563eb,
    emissiveIntensity: 1.3,
    roughness: 0.18,
    metalness: 0.1,
  });

  const ac2CoreMat = new THREE.MeshStandardMaterial({
    color: 0xf43f8e,
    emissive: 0xdb2777,
    emissiveIntensity: 0.95,
    roughness: 0.3,
    metalness: 0.1,
  });

  const plgaMeshMat = new THREE.MeshStandardMaterial({
    color: 0xfbcfe8,
    emissive: 0xf472b6,
    emissiveIntensity: 0.65,
    wireframe: true,
    transparent: true,
    opacity: 0.88,
  });

  // Cutaway plane rule: front hemisphere (z > 0.14) fades/scales away during cutaway
  const isFront = (dir) => dir.z > 0.14;

  // --- 1. Outer & Inner Phospholipid Bilayer ---
  const outerDirs = fibonacciSphere(440);
  const innerDirs = fibonacciSphere(280);
  const headGeo = new THREE.SphereGeometry(0.088, 12, 10);
  const innerHeadGeo = new THREE.SphereGeometry(0.068, 10, 8);
  const tailGeo = new THREE.CylinderGeometry(0.016, 0.014, 0.22, 6);

  const up = new THREE.Vector3(0, 1, 0);
  const tmpQuat = new THREE.Quaternion();
  const tmpPos = new THREE.Vector3();
  const tmpScale = new THREE.Vector3(1, 1, 1);
  const tmpMat = new THREE.Matrix4();

  const outerBackDirs = outerDirs.filter((d) => !isFront(d));
  const outerFrontDirs = outerDirs.filter((d) => isFront(d));
  const innerBackDirs = innerDirs.filter((d) => !isFront(d));
  const innerFrontDirs = innerDirs.filter((d) => isFront(d));

  function buildHeadInstanced(dirs, radius, geo, mat, parent) {
    const mesh = new THREE.InstancedMesh(geo, mat, dirs.length);
    dirs.forEach((d, idx) => {
      tmpPos.copy(d).multiplyScalar(radius);
      tmpQuat.setFromUnitVectors(up, d);
      tmpMat.compose(tmpPos, tmpQuat, tmpScale);
      mesh.setMatrixAt(idx, tmpMat);
    });
    mesh.instanceMatrix.needsUpdate = true;
    parent.add(mesh);
    return mesh;
  }

  function buildTailInstanced(dirs, radius, mat, parent) {
    // 2 tails per phospholipid head
    const mesh = new THREE.InstancedMesh(tailGeo, mat, dirs.length * 2);
    const tangent = new THREE.Vector3();
    dirs.forEach((d, idx) => {
      tmpQuat.setFromUnitVectors(up, d);
      tangent.set(-d.y, d.x, d.z).cross(d).normalize();
      if (tangent.lengthSq() < 0.01) tangent.set(1, 0, 0);

      for (let side = 0; side < 2; side++) {
        const offset = (side === 0 ? -0.022 : 0.022);
        tmpPos.copy(d).multiplyScalar(radius).addScaledVector(tangent, offset);
        tmpMat.compose(tmpPos, tmpQuat, tmpScale);
        mesh.setMatrixAt(idx * 2 + side, tmpMat);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
    parent.add(mesh);
    return mesh;
  }

  buildHeadInstanced(outerBackDirs, 1.38, headGeo, headMatOuter, backShellGroup);
  buildHeadInstanced(outerFrontDirs, 1.38, headGeo, headMatOuter, frontShellGroup);
  buildHeadInstanced(innerBackDirs, 1.04, innerHeadGeo, headMatInner, backShellGroup);
  buildHeadInstanced(innerFrontDirs, 1.04, innerHeadGeo, headMatInner, frontShellGroup);

  // Outer & inner leaflet golden tails
  buildTailInstanced(outerBackDirs, 1.24, tailMat, backShellGroup);
  buildTailInstanced(outerFrontDirs, 1.24, tailMat, frontShellGroup);
  buildTailInstanced(innerBackDirs, 1.15, tailMat, backShellGroup);
  buildTailInstanced(innerFrontDirs, 1.15, tailMat, frontShellGroup);

  // Cross-section rim highlight ring (subtle glowing ring at cutaway plane z=0.14)
  const rimRingGeo = new THREE.RingGeometry(1.03, 1.39, 64);
  const rimRingMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const rimRing = new THREE.Mesh(rimRingGeo, rimRingMat);
  rimRing.position.z = 0.14;
  backShellGroup.add(rimRing);

  // --- 2. PEG Brush Coating (DSPE-PEG) ---
  const pegDirs = fibonacciSphere(92);
  const pegGeo = createWavyStalkGeometry(0.46, 0.045, 2.2, 0.019, 6);
  const pegBack = pegDirs.filter((d) => !isFront(d));
  const pegFront = pegDirs.filter((d) => isFront(d));

  function buildStalkInstanced(dirs, startRadius, geo, mat, parent) {
    const mesh = new THREE.InstancedMesh(geo, mat, dirs.length);
    dirs.forEach((d, idx) => {
      tmpPos.copy(d).multiplyScalar(startRadius);
      tmpQuat.setFromUnitVectors(up, d);
      tmpMat.compose(tmpPos, tmpQuat, tmpScale);
      mesh.setMatrixAt(idx, tmpMat);
    });
    mesh.instanceMatrix.needsUpdate = true;
    parent.add(mesh);
    return mesh;
  }

  buildStalkInstanced(pegBack, 1.41, pegGeo, pegMat, backShellGroup);
  buildStalkInstanced(pegFront, 1.41, pegGeo, pegMat, frontShellGroup);

  // Hydrophilic PEG Stealth Hydration Halo (flares in Scene 03)
  const stealthHaloMat = createFresnelMaterial(0x38bdf8, 0.38, 2.1);
  const stealthHalo = new THREE.Mesh(new THREE.SphereGeometry(1.94, 40, 32), stealthHaloMat);
  body.add(stealthHalo);

  // Membrane Permeability / Destabilization Glow Shell (flares in Scene 06)
  const membraneGlowMat = createFresnelMaterial(0xa855f7, 0.0, 2.0);
  const membraneGlow = new THREE.Mesh(new THREE.SphereGeometry(1.44, 36, 28), membraneGlowMat);
  body.add(membraneGlow);

  // --- 3. Collagen-IV-Binding Peptide (KLWVLPKGGGC) ---
  const peptideDirs = fibonacciSphere(28);
  const peptideGeo = createWavyStalkGeometry(0.76, 0.055, 3.0, 0.022, 7);
  const peptideTipGeo = new THREE.SphereGeometry(0.052, 10, 10);
  const peptideGroupBack = new THREE.Group();
  const peptideGroupFront = new THREE.Group();
  backShellGroup.add(peptideGroupBack);
  frontShellGroup.add(peptideGroupFront);

  const peptideTips = [];
  peptideDirs.forEach((d) => {
    const targetParent = isFront(d) ? peptideGroupFront : peptideGroupBack;
    const holder = new THREE.Group();
    holder.position.copy(d).multiplyScalar(1.42);
    holder.quaternion.setFromUnitVectors(up, d);

    const stalk = new THREE.Mesh(peptideGeo, peptideMat);
    const tip = new THREE.Mesh(peptideTipGeo, peptideTipMat);
    tip.position.y = 0.78;
    holder.add(stalk);
    holder.add(tip);
    targetParent.add(holder);
    peptideTips.push({ holder, tip, dir: d.clone() });
  });

  // --- 4. GSK484 in Hydrophobic Bilayer ---
  const gskGeo = new THREE.CapsuleGeometry(0.055, 0.11, 6, 10);
  const gskDirs = fibonacciSphere(26);
  const gskItems = [];
  const gskGroup = new THREE.Group();
  body.add(gskGroup);

  gskDirs.forEach((d, i) => {
    const mesh = new THREE.Mesh(gskGeo, gskMat.clone());
    const homePos = d.clone().multiplyScalar(1.20);
    mesh.position.copy(homePos);
    // Orient tangentially inside the hydrophobic bilayer
    const tangent = new THREE.Vector3(-d.z, d.y * 0.2, d.x).normalize();
    if (tangent.lengthSq() < 0.01) tangent.set(1, 0, 0);
    mesh.quaternion.setFromUnitVectors(up, tangent);
    mesh.userData = {
      homePos,
      dir: d.clone(),
      phase: i * 0.43,
      isFront: d.z > 0.22,
    };
    gskGroup.add(mesh);
    gskItems.push(mesh);
  });

  // --- 5. Aqueous Compartment & NAH ---
  const aqueousMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e40af,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.26,
    roughness: 0.1,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const aqueousShell = new THREE.Mesh(new THREE.SphereGeometry(0.98, 36, 28), aqueousMat);
  body.add(aqueousShell);

  const nahGeo = new THREE.SphereGeometry(0.068, 14, 12);
  const nahDirs = fibonacciSphere(30);
  const nahItems = [];
  const nahGroup = new THREE.Group();
  body.add(nahGroup);

  nahDirs.forEach((d, i) => {
    const mesh = new THREE.Mesh(nahGeo, nahMat.clone());
    const r = 0.66 + (i % 3) * 0.10;
    const homePos = d.clone().multiplyScalar(r);
    mesh.position.copy(homePos);
    mesh.userData = {
      homePos,
      dir: d.clone(),
      phase: i * 0.61,
    };
    nahGroup.add(mesh);
    nahItems.push(mesh);
  });

  // --- 6. Ac2-26-loaded PLGA-PEG Depot (Core) ---
  const depotGroup = new THREE.Group();
  body.add(depotGroup);

  const depotCore = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 22), ac2CoreMat);
  depotGroup.add(depotCore);

  const depotLattice = new THREE.Mesh(new THREE.IcosahedronGeometry(0.47, 2), plgaMeshMat);
  depotGroup.add(depotLattice);

  // Ac2-26 peptide beads inside & releasing from depot
  const ac2Geo = new THREE.SphereGeometry(0.042, 10, 10);
  const ac2Mat = new THREE.MeshStandardMaterial({
    color: 0xfda4af,
    emissive: 0xf43f8e,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const ac2Dirs = fibonacciSphere(20);
  const ac2Items = [];
  ac2Dirs.forEach((d, i) => {
    const mesh = new THREE.Mesh(ac2Geo, ac2Mat);
    const homePos = d.clone().multiplyScalar(0.28 + (i % 2) * 0.08);
    mesh.position.copy(homePos);
    mesh.userData = { homePos, dir: d.clone(), phase: i * 0.5 };
    depotGroup.add(mesh);
    ac2Items.push(mesh);
  });

  // --- 7. Flashy Sequential Wave Burst Streams & Docking Lock-On Rings ---
  const gskStreamGroup = new THREE.Group();
  const nahStreamGroup = new THREE.Group();
  root.add(gskStreamGroup);
  root.add(nahStreamGroup);

  const gskStreamItems = [];
  const gskStreamDirs = fibonacciSphere(36);
  const gskStreamMat = new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.9 });
  gskStreamDirs.forEach((d, i) => {
    // Bias upward/sideways into bloodstream & neutrophils (away from floor)
    const dir = d.clone();
    if (dir.y < -0.15) dir.y = Math.abs(dir.y) * 0.65;
    dir.normalize();
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.10, 4, 8), gskStreamMat);
    m.userData = { dir, phase: (i / 36) };
    gskStreamGroup.add(m);
    gskStreamItems.push(m);
  });

  const nahStreamItems = [];
  const nahStreamDirs = fibonacciSphere(44);
  const nahStreamMat = new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.92 });
  nahStreamDirs.forEach((d, i) => {
    const dir = d.clone();
    if (dir.y < -0.15) dir.y = Math.abs(dir.y) * 0.65;
    dir.normalize();
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), nahStreamMat);
    m.userData = { dir, phase: (i / 44) };
    nahStreamGroup.add(m);
    nahStreamItems.push(m);
  });

  // Docking Lock-On Pulse Rings at bottom Collagen-IV interface
  const dockRingMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const dockRing1 = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.88, 36), dockRingMat);
  dockRing1.rotation.x = -Math.PI / 2;
  dockRing1.position.y = -1.95;
  root.add(dockRing1);

  const dockRing2Mat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const dockRing2 = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.25, 36), dockRing2Mat);
  dockRing2.rotation.x = -Math.PI / 2;
  dockRing2.position.y = -2.02;
  root.add(dockRing2);

  // PLGA Depot Protection Halo (highlights held Ac2-26 during Wave 1)
  const plgaHoldMat = new THREE.MeshBasicMaterial({
    color: 0xf43f8e,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const plgaHoldRing = new THREE.Mesh(new THREE.RingGeometry(0.54, 0.62, 36), plgaHoldMat);
  body.add(plgaHoldRing);

  // --- Update Method driven by SimulationEngine ---
  function update(time, {
    cutaway = 0,
    stealthPulse = 0,
    permeability = 0,
    gskRelease = 0,
    nahRelease = 0,
    ac2Release = 0,
    dockingGlow = 0,
    spinSpeed = 0.35,
  } = {}) {
    // Rotate body smoothly
    if (spinSpeed !== 0) {
      body.rotation.y += spinSpeed * 0.016;
    }

    // Cutaway opens the front hemisphere smoothly
    const frontScale = THREE.MathUtils.lerp(1, 0.001, cutaway);
    frontShellGroup.scale.setScalar(frontScale);
    frontShellGroup.visible = cutaway < 0.96;
    rimRingMat.opacity = cutaway * 0.42;

    // Hide front-most GSK484 only slightly or keep visible inside rim so user sees them in bilayer!
    gskItems.forEach((item) => {
      const d = item.userData.dir;
      // Keep GSK484 visible around the cross-section ring during cutaway
      if (cutaway > 0.5 && d.z > 0.48) {
        item.visible = false;
      } else {
        item.visible = true;
      }

      // Release wave 1A: GSK484 flashes bright & partitions out of hydrophobic bilayer
      const rel = Math.max(0, gskRelease - (item.userData.phase % 1) * 0.22);
      const travel = rel * 2.4;
      const flutter = Math.sin(time * 3.0 + item.userData.phase) * 0.04;
      item.position.copy(item.userData.homePos)
        .addScaledVector(item.userData.dir, travel + flutter);
      item.material.emissiveIntensity = 1.15 + gskRelease * 1.4;
      const fade = THREE.MathUtils.clamp(1.15 - rel * 0.65, 0.25, 1.15);
      item.scale.setScalar(fade);
    });

    // Continuous glowing GSK484 Wave 1A outward stream
    gskStreamGroup.visible = gskRelease > 0.04;
    if (gskStreamGroup.visible) {
      gskStreamItems.forEach((m) => {
        const cycle = (time * 0.85 + m.userData.phase) % 1;
        const r = 1.22 + cycle * (2.6 + gskRelease * 2.2);
        m.position.copy(m.userData.dir).multiplyScalar(r);
        m.rotation.set(time * 2 + m.userData.phase * 6, m.userData.phase * 4, 0);
        const s = Math.sin(cycle * Math.PI) * Math.min(1, gskRelease * 1.6);
        m.scale.setScalar(Math.max(0.001, s));
      });
    }

    // NAH gentle Brownian bob + Wave 1B aqueous diffusion release
    nahItems.forEach((item) => {
      const bob = Math.sin(time * 2.2 + item.userData.phase) * 0.03;
      const rel = Math.max(0, nahRelease - (item.userData.phase % 1) * 0.20);
      const travel = rel * 2.8;
      item.position.copy(item.userData.homePos)
        .addScaledVector(item.userData.dir, bob + travel);
      item.material.emissiveIntensity = 1.3 + nahRelease * 1.3;
      item.scale.setScalar(THREE.MathUtils.clamp(1.15 - rel * 0.55, 0.25, 1.15));
    });

    // Continuous glowing NAH Wave 1B outward diffusion stream
    nahStreamGroup.visible = nahRelease > 0.04;
    if (nahStreamGroup.visible) {
      nahStreamItems.forEach((m) => {
        const cycle = (time * 0.78 + m.userData.phase) % 1;
        const r = 0.78 + cycle * (2.8 + nahRelease * 2.4);
        m.position.copy(m.userData.dir).multiplyScalar(r);
        const s = Math.sin(cycle * Math.PI) * Math.min(1, nahRelease * 1.6);
        m.scale.setScalar(Math.max(0.001, s));
      });
    }

    // Ac2-26 PLGA depot: protected during Wave 1, slow sustained release in Wave 2 (Scene 08)
    depotLattice.rotation.y = time * 0.25;
    depotLattice.rotation.x = Math.sin(time * 0.3) * 0.15;
    const depotScale = THREE.MathUtils.lerp(1.0, 0.78, ac2Release);
    depotCore.scale.setScalar(depotScale);
    plgaHoldMat.opacity = (gskRelease > 0.1 && ac2Release < 0.2)
      ? (0.45 + 0.35 * Math.sin(time * 5))
      : 0;

    ac2Items.forEach((item) => {
      const rel = Math.max(0, ac2Release - (item.userData.phase % 1) * 0.3);
      const travel = rel * 4.4;
      item.position.copy(item.userData.homePos)
        .addScaledVector(item.userData.dir, travel);
    });

    // Stealth halo & membrane destabilization shaders
    stealthHaloMat.uniforms.uOpacity.value = 0.22 + stealthPulse * 0.55;
    stealthHaloMat.uniforms.uPulse.value = stealthPulse * (0.5 + 0.5 * Math.sin(time * 4));

    membraneGlowMat.uniforms.uOpacity.value = permeability * 0.82;
    membraneGlowMat.uniforms.uPulse.value = permeability * (0.5 + 0.5 * Math.sin(time * 7));

    // Docking glow & lock-on rings in Scene 05
    const tipCol = new THREE.Color(0x7dd3fc).lerp(new THREE.Color(0x34d399), dockingGlow);
    peptideTipMat.color.copy(tipCol);
    peptideMat.emissiveIntensity = 0.45 + dockingGlow * 1.3;

    if (dockingGlow > 0.1) {
      const dCycle1 = (time * 1.1) % 1;
      const dCycle2 = (time * 1.1 + 0.5) % 1;
      dockRing1.scale.setScalar(0.8 + dCycle1 * 1.3);
      dockRingMat.opacity = dockingGlow * (1 - dCycle1) * 0.85;
      dockRing2.scale.setScalar(0.8 + dCycle2 * 1.5);
      dockRing2Mat.opacity = dockingGlow * (1 - dCycle2) * 0.7;
    } else {
      dockRingMat.opacity = 0;
      dockRing2Mat.opacity = 0;
    }
  }

  return {
    root,
    body,
    update,
  };
}
