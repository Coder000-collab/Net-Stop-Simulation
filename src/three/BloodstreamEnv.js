import * as THREE from 'three';

/**
 * Creates a realistic biconcave Red Blood Cell geometry via LatheGeometry.
 */
function createRBCGeometry() {
  const pts = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI;
    const r = Math.sin(t) * 1.15;
    // Biconcave profile: thinner in center, thicker rim
    const thickness = 0.14 + 0.28 * Math.pow(Math.sin(t), 2.2);
    const y = Math.cos(t) * thickness;
    pts.push(new THREE.Vector2(r, y));
  }
  return new THREE.LatheGeometry(pts, 24);
}

/**
 * Builds the continuous arterial bloodstream environment:
 *  - Translucent glowing arterial vessel tunnel
 *  - Flowing biconcave Red Blood Cells
 *  - Plasma proteins (deflecting off PEG brush in Scene 03)
 *  - Companion injection bolus nanoparticles (Scene 01 & 03)
 *  - High-speed plasma flow streaks
 */
export function createBloodstreamEnv() {
  const group = new THREE.Group();
  group.name = 'BLOODSTREAM_ENV';

  // --- 1. Arterial Lumen Tunnel ---
  const vesselGeo = new THREE.CylinderGeometry(16, 16, 140, 36, 20, true);
  vesselGeo.rotateX(Math.PI / 2);
  const vesselMat = new THREE.MeshStandardMaterial({
    color: 0x3b0712,
    emissive: 0x4c0519,
    emissiveIntensity: 0.45,
    roughness: 0.55,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.68,
  });
  const vesselTunnel = new THREE.Mesh(vesselGeo, vesselMat);
  vesselTunnel.position.z = -10;
  group.add(vesselTunnel);

  // Subtle sci-fi endothelial wireframe rings inside tunnel
  const wireGeo = new THREE.CylinderGeometry(15.6, 15.6, 140, 24, 18, true);
  wireGeo.rotateX(Math.PI / 2);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xf43f5e,
    wireframe: true,
    transparent: true,
    opacity: 0.10,
  });
  const vesselWire = new THREE.Mesh(wireGeo, wireMat);
  vesselWire.position.z = -10;
  group.add(vesselWire);

  // --- 2. Biconcave Red Blood Cells (Instanced) ---
  const rbcCount = 72;
  const rbcGeo = createRBCGeometry();
  const rbcMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.4,
    roughness: 0.3,
    clearcoat: 0.4,
  });
  const rbcMesh = new THREE.InstancedMesh(rbcGeo, rbcMat, rbcCount);
  const rbcData = [];
  for (let i = 0; i < rbcCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = 3.8 + Math.random() * 10.2; // keep clear of hero center lane
    rbcData.push({
      x: Math.cos(angle) * rad,
      y: Math.sin(angle) * rad,
      z: (Math.random() - 0.5) * 90,
      speed: 7 + Math.random() * 6,
      rotX: Math.random() * Math.PI,
      rotY: Math.random() * Math.PI,
      spinX: (Math.random() - 0.5) * 1.4,
      spinY: (Math.random() - 0.5) * 1.4,
      scale: 0.85 + Math.random() * 0.45,
    });
  }
  group.add(rbcMesh);

  // --- 3. Plasma Proteins (Opsonins / Albumin) ---
  const protCount = 95;
  const protGeo = new THREE.DodecahedronGeometry(0.18, 0);
  const protMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xca8a04,
    emissiveIntensity: 0.55,
    roughness: 0.35,
  });
  const protMesh = new THREE.InstancedMesh(protGeo, protMat, protCount);
  const protData = [];
  for (let i = 0; i < protCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    // Some pass close to center so Scene 03 shows PEG repulsion!
    const rad = i < 28 ? 0.6 + Math.random() * 2.4 : 2.6 + Math.random() * 10.5;
    protData.push({
      baseX: Math.cos(angle) * rad,
      baseY: Math.sin(angle) * rad,
      x: Math.cos(angle) * rad,
      y: Math.sin(angle) * rad,
      z: (Math.random() - 0.5) * 70,
      speed: 8 + Math.random() * 5,
      phase: Math.random() * Math.PI * 2,
      scale: 0.6 + Math.random() * 0.7,
    });
  }
  group.add(protMesh);

  // --- 4. Companion NET-STOP Nanoparticles (Injection Bolus Swarm) ---
  const swarmCount = 24;
  const swarmGeo = new THREE.SphereGeometry(0.32, 16, 12);
  const swarmMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const swarmMesh = new THREE.InstancedMesh(swarmGeo, swarmMat, swarmCount);
  const swarmData = [];
  for (let i = 0; i < swarmCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = 2.8 + Math.random() * 8.5;
    swarmData.push({
      x: Math.cos(angle) * rad,
      y: Math.sin(angle) * rad,
      z: -12 - Math.random() * 40,
      speed: 4 + Math.random() * 4,
      scale: 0.7 + Math.random() * 0.55,
    });
  }
  group.add(swarmMesh);

  // --- 5. Sci-Fi Flow Streaks ---
  const streakCount = 70;
  const streakGeo = new THREE.CylinderGeometry(0.025, 0.025, 3.6, 5);
  streakGeo.rotateX(Math.PI / 2);
  const streakMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.28,
  });
  const streakMesh = new THREE.InstancedMesh(streakGeo, streakMat, streakCount);
  const streakData = [];
  for (let i = 0; i < streakCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = 3.2 + Math.random() * 11;
    streakData.push({
      x: Math.cos(angle) * rad,
      y: Math.sin(angle) * rad,
      z: (Math.random() - 0.5) * 80,
      speed: 18 + Math.random() * 12,
    });
  }
  group.add(streakMesh);

  // --- 6. PEG Repulsion Ring Visuals (Scene 03) ---
  const shieldRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const shieldRing = new THREE.Mesh(new THREE.RingGeometry(2.05, 2.22, 48), shieldRingMat);
  group.add(shieldRing);

  const dummy = new THREE.Object3D();

  function update(dt, time, {
    flowSpeed = 1.0,
    opacity = 1.0,
    pegRepulsion = false,
    heroWorldPos = new THREE.Vector3(0, 0, 0),
    swarmVisibility = 1.0,
    minY = -16,
  } = {}) {
    group.visible = opacity > 0.02;
    if (!group.visible) return;

    vesselMat.opacity = 0.68 * opacity;
    wireMat.opacity = 0.10 * opacity;
    streakMat.opacity = 0.26 * opacity * Math.min(1, flowSpeed + 0.15);

    // Update RBCs
    for (let i = 0; i < rbcCount; i++) {
      const d = rbcData[i];
      d.z += d.speed * flowSpeed * dt;
      if (d.z > 45) d.z = -45;
      d.rotX += d.spinX * dt * (0.2 + flowSpeed);
      d.rotY += d.spinY * dt * (0.2 + flowSpeed);

      const aboveWall = d.y >= minY ? 1 : 0;
      dummy.position.set(d.x, d.y, d.z);
      dummy.rotation.set(d.rotX, d.rotY, 0);
      dummy.scale.setScalar(d.scale * opacity * aboveWall);
      dummy.updateMatrix();
      rbcMesh.setMatrixAt(i, dummy.matrix);
    }
    rbcMesh.instanceMatrix.needsUpdate = true;

    // Update Plasma Proteins (deflect around hero NP when pegRepulsion is active)
    for (let i = 0; i < protCount; i++) {
      const d = protData[i];
      d.z += d.speed * flowSpeed * dt;
      if (d.z > 35) d.z = -35;

      let px = d.baseX + Math.sin(time * 1.4 + d.phase) * 0.25;
      let py = d.baseY + Math.cos(time * 1.2 + d.phase) * 0.25;

      if (pegRepulsion) {
        const dx = px - heroWorldPos.x;
        const dy = py - heroWorldPos.y;
        const dz = d.z - heroWorldPos.z;
        const distSq = dx * dx + dy * dy + dz * dz;
        const repelRadius = 2.75;
        if (distSq < repelRadius * repelRadius && distSq > 0.001) {
          const dist = Math.sqrt(distSq);
          const push = (repelRadius - dist) * 1.25;
          px += (dx / dist) * push;
          py += (dy / dist) * push;
        }
      }

      const aboveWall = py >= minY ? 1 : 0;
      dummy.position.set(px, py, d.z);
      dummy.rotation.set(time + d.phase, time * 0.7, 0);
      dummy.scale.setScalar(d.scale * opacity * aboveWall);
      dummy.updateMatrix();
      protMesh.setMatrixAt(i, dummy.matrix);
    }
    protMesh.instanceMatrix.needsUpdate = true;

    // Update Companion Nanoparticles
    swarmMesh.visible = swarmVisibility > 0.05;
    if (swarmMesh.visible) {
      for (let i = 0; i < swarmCount; i++) {
        const d = swarmData[i];
        d.z += d.speed * flowSpeed * dt;
        if (d.z > 30) d.z = -45;
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(0, time, 0);
        dummy.scale.setScalar(d.scale * swarmVisibility);
        dummy.updateMatrix();
        swarmMesh.setMatrixAt(i, dummy.matrix);
      }
      swarmMesh.instanceMatrix.needsUpdate = true;
    }

    // Update Flow Streaks
    for (let i = 0; i < streakCount; i++) {
      const d = streakData[i];
      d.z += d.speed * Math.max(0.05, flowSpeed) * dt;
      if (d.z > 40) d.z = -40;
      const aboveWall = d.y >= minY ? 1 : 0;
      dummy.position.set(d.x, d.y, d.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(aboveWall, aboveWall, (0.4 + flowSpeed * 1.2) * aboveWall);
      dummy.updateMatrix();
      streakMesh.setMatrixAt(i, dummy.matrix);
    }
    streakMesh.instanceMatrix.needsUpdate = true;

    // Shield ripple in Scene 03
    shieldRing.position.copy(heroWorldPos);
    shieldRing.lookAt(heroWorldPos.x, heroWorldPos.y, heroWorldPos.z + 10);
    shieldRingMat.opacity = pegRepulsion ? (0.18 + 0.14 * Math.sin(time * 5)) : 0;
  }

  return { group, update };
}
