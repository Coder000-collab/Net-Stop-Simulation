import * as THREE from 'three';

/**
 * Builds the injured arterial wall (plaque erosion site) at y ≈ -5.0:
 *  - Intact fibrous cap + glowing subendothelial lipid plaque core
 *  - Cobblestone endothelial monolayer with a central sloughed/denuded gap
 *  - Exposed basement membrane & braided Collagen IV fibers (targeting beacon)
 *  - Docking target rings (Scene 04/05)
 *  - Activated vs calmed platelets, NET DNA webs, and endothelial recovery aura (Scene 09)
 */
export function createArterialInjuryEnv() {
  const group = new THREE.Group();
  group.name = 'ARTERIAL_INJURY_ENV';
  group.position.set(0, -5.0, 0);

  // --- 1. Subendothelial Plaque Base & Intact Fibrous Cap ---
  const baseGeo = new THREE.BoxGeometry(36, 1.4, 22);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x450a1e,
    emissive: 0x2a0612,
    roughness: 0.7,
    transparent: true,
    opacity: 0.92,
  });
  const baseSlab = new THREE.Mesh(baseGeo, baseMat);
  baseSlab.position.y = -0.85;
  group.add(baseSlab);

  // Underlying lipid-rich plaque core (visible through translucent side/cap)
  const lipidGeo = new THREE.SphereGeometry(4.2, 24, 16);
  lipidGeo.scale(1.6, 0.28, 1.1);
  const lipidMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xca8a04,
    emissiveIntensity: 0.35,
    roughness: 0.45,
    transparent: true,
    opacity: 0.55,
  });
  const lipidCore = new THREE.Mesh(lipidGeo, lipidMat);
  lipidCore.position.set(0, -0.55, 0);
  group.add(lipidCore);

  // Basement membrane sheet (exposed in center denuded gap)
  const bmGeo = new THREE.PlaneGeometry(34, 20, 32, 20);
  bmGeo.rotateX(-Math.PI / 2);
  const bmMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0x0f172a,
    roughness: 0.5,
    transparent: true,
    opacity: 0.85,
  });
  const basementMembrane = new THREE.Mesh(bmGeo, bmMat);
  basementMembrane.position.y = -0.1;
  group.add(basementMembrane);

  // --- 2. Exposed Collagen IV Network (in the eroded gap x in [-4.5, 4.5]) ---
  const collagenGroup = new THREE.Group();
  group.add(collagenGroup);

  const collagenMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x14b8a6,
    emissiveIntensity: 0.75,
    roughness: 0.25,
    metalness: 0.2,
  });

  const collagenGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.55,
    roughness: 0.3,
  });

  // Braided crisscrossing Collagen IV fibrils
  for (let i = 0; i < 16; i++) {
    const pts = [];
    const zOffset = -3.8 + (i / 15) * 7.6;
    for (let s = 0; s <= 12; s++) {
      const t = s / 12;
      const x = -4.6 + t * 9.2;
      const y = 0.04 + Math.sin(t * Math.PI * 3 + i) * 0.09;
      const z = zOffset + Math.cos(t * Math.PI * 2 + i * 0.7) * 0.35;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.055, 6, false);
    const mesh = new THREE.Mesh(tubeGeo, i % 3 === 0 ? collagenGoldMat : collagenMat);
    collagenGroup.add(mesh);
  }

  // Orthogonal cross-strands for basement membrane mesh look
  for (let i = 0; i < 10; i++) {
    const pts = [];
    const xOffset = -4.0 + (i / 9) * 8.0;
    for (let s = 0; s <= 10; s++) {
      const t = s / 10;
      const z = -4.0 + t * 8.0;
      const y = 0.03 + Math.cos(t * Math.PI * 3 + i) * 0.07;
      pts.push(new THREE.Vector3(xOffset + Math.sin(t * 5 + i) * 0.25, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.045, 6, false);
    collagenGroup.add(new THREE.Mesh(tubeGeo, collagenMat));
  }

  // Target Acquisition Beacon Rings (Scene 04 & 05)
  const beaconMat1 = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const beaconRing1 = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.72, 48), beaconMat1);
  beaconRing1.rotation.x = -Math.PI / 2;
  beaconRing1.position.y = 0.16;
  group.add(beaconRing1);

  const beaconMat2 = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const beaconRing2 = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.78, 48), beaconMat2);
  beaconRing2.rotation.x = -Math.PI / 2;
  beaconRing2.position.y = 0.15;
  group.add(beaconRing2);

  // --- 3. Endothelial Cell Monolayer (Healthy Flanking + Damaged/Sloughing Edges) ---
  const endoCellGeo = new THREE.CylinderGeometry(0.88, 1.02, 0.36, 7);
  const endoHealthyMat = new THREE.MeshPhysicalMaterial({
    color: 0xfb7185,
    emissive: 0x9f1239,
    emissiveIntensity: 0.35,
    roughness: 0.35,
    clearcoat: 0.45,
  });
  const endoDamagedMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: 0x475569,
    emissiveIntensity: 0.25,
    roughness: 0.6,
    transparent: true,
    opacity: 0.75,
  });

  const sloughingCells = [];
  for (let gx = -14; gx <= 14; gx += 1.85) {
    for (let gz = -7; gz <= 7; gz += 1.7) {
      const distCenter = Math.hypot(gx * 0.75, gz);
      if (distCenter < 3.4) {
        // Missing endothelial cells -> Collagen IV exposed!
        continue;
      }
      const isEdge = distCenter < 4.9;
      const cell = new THREE.Mesh(endoCellGeo, isEdge ? endoDamagedMat.clone() : endoHealthyMat);
      const jx = gx + (Math.sin(gz * 3.1) * 0.22);
      const jz = gz + (Math.cos(gx * 2.7) * 0.22);
      cell.position.set(jx, 0.12, jz);
      cell.rotation.y = (gx + gz) * 0.4;
      group.add(cell);

      if (isEdge) {
        sloughingCells.push({
          mesh: cell,
          basePos: cell.position.clone(),
          phase: gx + gz,
        });
      }
    }
  }

  // --- 4. Injured Site NET DNA Webs & Platelets (High in Scene 04, Cleared in Scene 09) ---
  const netWebGroup = new THREE.Group();
  group.add(netWebGroup);
  const netWebMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.9,
    transparent: true,
    opacity: 0.78,
  });

  const neGranuleMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.9,
  });
  const mpoGranuleMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x059669,
    emissiveIntensity: 0.9,
  });
  const granuleGeo = new THREE.SphereGeometry(0.085, 8, 8);

  for (let i = 0; i < 10; i++) {
    const pts = [];
    const angle = (i / 10) * Math.PI * 2;
    for (let k = 0; k <= 8; k++) {
      const r = 1.6 + k * 0.55;
      pts.push(new THREE.Vector3(
        Math.cos(angle + k * 0.2) * r,
        0.25 + Math.sin(k * 0.9 + i) * 0.45,
        Math.sin(angle + k * 0.2) * r * 0.75
      ));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.032, 5, false), netWebMat);
    netWebGroup.add(tube);

    // Stud NET DNA web with NE (Neutrophil Elastase) & MPO (Myeloperoxidase) granules
    for (let g = 2; g <= 6; g += 2) {
      const gran = new THREE.Mesh(granuleGeo, (g + i) % 2 === 0 ? neGranuleMat : mpoGranuleMat);
      gran.position.copy(pts[g]);
      netWebGroup.add(gran);
    }
  }

  // Platelets hovering above the injury site
  const plateletCount = 18;
  const plateletGeo = new THREE.SphereGeometry(0.24, 12, 8);
  plateletGeo.scale(1.3, 0.4, 1.1);
  const plateletMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xeab308,
    emissiveIntensity: 0.55,
  });
  const platelets = [];
  for (let i = 0; i < plateletCount; i++) {
    const p = new THREE.Mesh(plateletGeo, plateletMat);
    const angle = (i / plateletCount) * Math.PI * 2;
    const rad = 2.0 + (i % 4) * 1.4;
    p.userData = {
      angle,
      rad,
      yBase: 1.2 + (i % 3) * 0.65,
      phase: i * 0.7,
    };
    group.add(p);
    platelets.push(p);
  }

  // --- 5. Endothelial Integrity Recovery Halo (Scene 09) ---
  const recoveryMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const recoveryPlane = new THREE.Mesh(new THREE.CircleGeometry(6.2, 48), recoveryMat);
  recoveryPlane.rotation.x = -Math.PI / 2;
  recoveryPlane.position.y = 0.22;
  group.add(recoveryPlane);

  function update(time, {
    visibility = 1.0,
    targetBeacon = 0.0,
    dockPulse = 0.0,
    netSeverity = 1.0,
    recoveryLevel = 0.0,
  } = {}) {
    group.visible = visibility > 0.02;
    if (!group.visible) return;

    // Collagen IV glow intensifies when targeted
    collagenMat.emissiveIntensity = 0.65 + targetBeacon * 0.9 + dockPulse * 0.7;

    // Beacon rings pulse in Scene 04 / 05
    if (targetBeacon > 0.02) {
      const s1 = 1 + ((time * 0.8) % 1) * 0.45;
      beaconRing1.scale.setScalar(s1);
      beaconMat1.opacity = targetBeacon * (1 - ((time * 0.8) % 1)) * 0.75;

      const s2 = 1 + (((time * 0.8 + 0.5) % 1)) * 0.55;
      beaconRing2.scale.setScalar(s2);
      beaconMat2.opacity = targetBeacon * (1 - (((time * 0.8 + 0.5) % 1))) * 0.55;
    } else {
      beaconMat1.opacity = 0;
      beaconMat2.opacity = 0;
    }

    // Sloughing edge cells tremble under inflammation, settle down when recovered
    sloughingCells.forEach((c) => {
      const lift = (1 - recoveryLevel) * (0.18 + Math.sin(time * 2 + c.phase) * 0.12);
      c.mesh.position.y = c.basePos.y + lift;
      c.mesh.rotation.z = (1 - recoveryLevel) * Math.sin(time * 1.5 + c.phase) * 0.18;
      if (recoveryLevel > 0.3) {
        c.mesh.material.color.lerp(new THREE.Color(0xfb7185), recoveryLevel * 0.08);
      }
    });

    // NET webs shrink & fade as therapeutic outcome takes hold in Scene 09
    netWebGroup.scale.setScalar(THREE.MathUtils.lerp(0.25, 1.0, netSeverity));
    netWebMat.opacity = netSeverity * 0.78;
    netWebGroup.visible = netSeverity > 0.04;

    // Platelets: agitated clustering near wall when netSeverity=1, calm dispersed flow when resolved
    platelets.forEach((p) => {
      const calmDrift = recoveryLevel * 2.2;
      const a = p.userData.angle + time * (0.25 + recoveryLevel * 0.35);
      const r = p.userData.rad + calmDrift * 0.6;
      p.position.set(
        Math.cos(a) * r,
        p.userData.yBase + calmDrift * 0.7 + Math.sin(time * 2 + p.userData.phase) * 0.18,
        Math.sin(a) * r * 0.75
      );
      p.rotation.set(time * 0.8, a, 0);
    });

    // Recovery emerald aura in Scene 09
    recoveryMat.opacity = recoveryLevel * (0.14 + 0.06 * Math.sin(time * 2.5));
  }

  return { group, update };
}
