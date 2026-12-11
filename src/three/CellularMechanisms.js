import * as THREE from 'three';
import { createFresnelMaterial } from './NanoparticleBuilder.js';

/**
 * Builds the zoomed intracellular & dual-molecular stages in clean, isolated chambers:
 *  - Scene 07 (at x=44, y=0, z=0): Neutrophil + Chromatin + Histones + PAD4 + GSK484 inhibition
 *  - Scene 08 (at x=72, y=0, z=0):
 *      Left  (local x=-3.1): NAH (-) electrostatically neutralising extracellular Histones (+)
 *      Right (local x=+3.1): PLGA-PEG depot releasing Ac2-26 -> FPR2/ALX -> Macrophage Efferocytosis
 */
export function createCellularMechanisms() {
  const root = new THREE.Group();
  root.name = 'CELLULAR_MECHANISMS';

  // =========================================================================
  // STAGE 1: SCENE 07 — NEUTROPHIL & GSK484 PAD4 INHIBITION (x=44, y=0)
  // =========================================================================
  const neutroGroup = new THREE.Group();
  neutroGroup.position.set(44, 0, 0);
  root.add(neutroGroup);

  // Subtle sci-fi cellular holo-stage ring underneath (no overlapping floor!)
  const stageRing = new THREE.Mesh(
    new THREE.RingGeometry(2.8, 3.05, 64),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  stageRing.rotation.x = -Math.PI / 2;
  stageRing.position.y = -3.25;
  neutroGroup.add(stageRing);

  // Translucent Neutrophil Outer Membrane (Crisp Fresnel Hologram)
  const neutroMembraneMat = createFresnelMaterial(0x38bdf8, 0.36, 2.5);
  const neutroMembrane = new THREE.Mesh(new THREE.SphereGeometry(2.95, 44, 34), neutroMembraneMat);
  neutroGroup.add(neutroMembrane);

  // Multi-lobed Nucleus Core (3 lobes, subtle translucent glow)
  const lobeMat = new THREE.MeshStandardMaterial({
    color: 0x4f46e5,
    emissive: 0x312e81,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.20,
    roughness: 0.45,
    depthWrite: false,
  });
  const lobeOffsets = [
    new THREE.Vector3(-0.82, 0.32, -0.2),
    new THREE.Vector3(0.78, 0.35, 0.15),
    new THREE.Vector3(0.0, -0.72, 0.1),
  ];
  lobeOffsets.forEach((off) => {
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.95, 22, 18), lobeMat);
    lobe.position.copy(off);
    neutroGroup.add(lobe);
  });

  // Chromatin Strands + Histone Spools (decondense when uninhibited, stay coiled when GSK484 inhibits PAD4!)
  const chromatinMat = new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    emissive: 0x2563eb,
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });
  const histoneMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.7,
    roughness: 0.3,
  });
  const pad4Mat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 1.15,
    roughness: 0.25,
  });
  const gskInhibMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x9333ea,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  const chromatinNodes = [];
  const pad4Enzymes = [];
  const gskCapsules = [];

  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const baseRadius = 0.95 + (i % 3) * 0.25;
    const basePos = new THREE.Vector3(
      Math.cos(angle) * baseRadius,
      Math.sin(angle * 2) * 0.55,
      Math.sin(angle) * baseRadius
    );

    // Histone spool
    const histone = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 12), histoneMat);
    histone.position.copy(basePos);
    neutroGroup.add(histone);

    // Chromatin loop around histone
    const dnaLoop = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 20), chromatinMat);
    dnaLoop.position.copy(basePos);
    neutroGroup.add(dnaLoop);

    chromatinNodes.push({ histone, dnaLoop, basePos, angle, i });

    // PAD4 enzyme (every 2nd node)
    if (i % 2 === 0) {
      const pad4 = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.075, 10, 18, Math.PI * 1.45), pad4Mat.clone());
      pad4.position.copy(basePos).multiplyScalar(1.22);
      neutroGroup.add(pad4);

      const gsk = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.16, 6, 10), gskInhibMat);
      neutroGroup.add(gsk);

      pad4Enzymes.push({ mesh: pad4, basePos: basePos.clone(), angle, i });
      gskCapsules.push({ mesh: gsk, targetIdx: pad4Enzymes.length - 1, angle });
    }
  }

  // Attempting NET extrusion strands (curved organic filaments that retract when GSK484 inhibits PAD4!)
  const netStrands = [];
  const netStrandMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    emissive: 0xe11d48,
    emissiveIntensity: 1.05,
    transparent: true,
    opacity: 0.85,
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const pts = [];
    for (let s = 0; s <= 10; s++) {
      const t = s / 10;
      const r = 0.85 + t * 2.55;
      pts.push(new THREE.Vector3(
        Math.cos(a + Math.sin(t * 4) * 0.22) * r,
        Math.sin(t * Math.PI * 1.5 + i) * 0.55 + t * 0.65,
        Math.sin(a + Math.cos(t * 4) * 0.22) * r
      ));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const strand = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.038, 6, false), netStrandMat);
    neutroGroup.add(strand);
    netStrands.push(strand);
  }

  // =========================================================================
  // STAGE 2: SCENE 08 — DUAL MOLECULAR DEMONSTRATION (x=72, y=0)
  // =========================================================================
  const dualGroup = new THREE.Group();
  dualGroup.position.set(72, 0, 0);
  root.add(dualGroup);

  const stageRingLeft = new THREE.Mesh(
    new THREE.RingGeometry(2.1, 2.28, 48),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
  );
  stageRingLeft.rotation.x = -Math.PI / 2;
  stageRingLeft.position.set(-3.1, -2.6, 0);
  dualGroup.add(stageRingLeft);

  const stageRingRight = new THREE.Mesh(
    new THREE.RingGeometry(2.1, 2.28, 48),
    new THREE.MeshBasicMaterial({ color: 0xf43f8e, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
  );
  stageRingRight.rotation.x = -Math.PI / 2;
  stageRingRight.position.set(3.1, -2.6, 0);
  dualGroup.add(stageRingRight);

  // --- LEFT STAGE: NAH (-) Binding Extracellular Histones (+) ---
  const nahStage = new THREE.Group();
  nahStage.position.set(-3.1, 0, 0);
  dualGroup.add(nahStage);

  // Extracellular DNA backbone
  const extDnaPts = [];
  for (let s = 0; s <= 20; s++) {
    const t = s / 20;
    extDnaPts.push(new THREE.Vector3(
      (t - 0.5) * 4.4,
      Math.sin(t * Math.PI * 2.5) * 0.7,
      Math.cos(t * Math.PI * 2) * 0.5
    ));
  }
  const extDnaGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(extDnaPts), 36, 0.055, 8, false);
  const extDnaMesh = new THREE.Mesh(extDnaGeo, new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xbe123c,
    emissiveIntensity: 0.75,
  }));
  nahStage.add(extDnaMesh);

  // Positively charged Histones (+) & Negatively charged NAH (-) pairs
  const histonePairs = [];
  const posHistoneGeo = new THREE.OctahedronGeometry(0.26, 1);
  const negNahGeo = new THREE.SphereGeometry(0.18, 14, 12);
  const auraRingGeo = new THREE.RingGeometry(0.30, 0.39, 24);

  for (let i = 0; i < 8; i++) {
    const t = (i + 0.5) / 8;
    const anchor = new THREE.Vector3(
      (t - 0.5) * 3.8,
      Math.sin(t * Math.PI * 2.5) * 0.7 + (i % 2 === 0 ? 0.35 : -0.35),
      Math.cos(t * Math.PI * 2) * 0.45
    );

    const histMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.2,
      roughness: 0.25,
    });
    const hist = new THREE.Mesh(posHistoneGeo, histMat);
    hist.position.copy(anchor);
    nahStage.add(hist);

    // Two NAH spheres wrap each positive histone
    const nahMatL = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 1.4,
    });
    const nahA = new THREE.Mesh(negNahGeo, nahMatL);
    const nahB = new THREE.Mesh(negNahGeo, nahMatL);
    nahStage.add(nahA);
    nahStage.add(nahB);

    const neutralHalo = new THREE.Mesh(
      auraRingGeo,
      new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0, side: THREE.DoubleSide })
    );
    neutralHalo.position.copy(anchor);
    nahStage.add(neutralHalo);

    histonePairs.push({ hist, histMat, nahA, nahB, neutralHalo, anchor, phase: i * 0.7 });
  }

  // --- RIGHT STAGE: Ac2-26 Sustained Release -> FPR2/ALX -> Macrophage Efferocytosis ---
  const resolveStage = new THREE.Group();
  resolveStage.position.set(3.1, 0, 0);
  dualGroup.add(resolveStage);

  // Degrading PLGA-PEG depot releasing Ac2-26
  const depotPos = new THREE.Vector3(-1.5, 1.5, 0);
  const miniDepot = new THREE.Group();
  miniDepot.position.copy(depotPos);
  resolveStage.add(miniDepot);

  const miniCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0xf43f8e, emissive: 0xdb2777, emissiveIntensity: 1.0 })
  );
  const miniCage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.52, 1),
    new THREE.MeshStandardMaterial({ color: 0xfbcfe8, emissive: 0xf472b6, wireframe: true, transparent: true, opacity: 0.85 })
  );
  miniDepot.add(miniCore);
  miniDepot.add(miniCage);

  // Macrophage (Pro-resolving guardian cell)
  const macroPos = new THREE.Vector3(0.9, -0.5, 0);
  const macroGroup = new THREE.Group();
  macroGroup.position.copy(macroPos);
  resolveStage.add(macroGroup);

  const macroBodyMat = createFresnelMaterial(0x10b981, 0.55, 1.9);
  const macroBody = new THREE.Mesh(new THREE.SphereGeometry(1.55, 32, 24), macroBodyMat);
  macroGroup.add(macroBody);

  const macroCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0x059669, emissive: 0x047857, emissiveIntensity: 0.7, transparent: true, opacity: 0.55 })
  );
  macroGroup.add(macroCore);

  // FPR2/ALX GPCR Receptors on Macrophage surface facing the depot
  const fprReceptors = [];
  const fprMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 1.1,
  });
  for (let i = 0; i < 4; i++) {
    const rAngle = 2.2 + i * 0.35;
    const rec = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.32, 8), fprMat);
    const localPos = new THREE.Vector3(Math.cos(rAngle) * 1.56, Math.sin(rAngle) * 1.56, 0.25);
    rec.position.copy(localPos);
    rec.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), localPos.clone().normalize());
    macroGroup.add(rec);
    fprReceptors.push(rec);
  }

  // Ac2-26 peptides travelling from PLGA-PEG depot to FPR2/ALX receptors
  const ac2Peptides = [];
  const ac2PepMat = new THREE.MeshStandardMaterial({
    color: 0xfda4af,
    emissive: 0xf43f8e,
    emissiveIntensity: 1.5,
  });
  for (let i = 0; i < 10; i++) {
    const pep = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), ac2PepMat);
    resolveStage.add(pep);
    ac2Peptides.push({ mesh: pep, phase: i / 10, targetIdx: i % fprReceptors.length });
  }

  // Apoptotic Neutrophil being cleared by Macrophage (Efferocytosis!)
  const apopNeutro = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 20, 16),
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      emissive: 0x475569,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.85,
    })
  );
  resolveStage.add(apopNeutro);

  // Signalling pulse ring around Macrophage
  const signalRingMat = new THREE.MeshBasicMaterial({
    color: 0xf43f8e,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const signalRing = new THREE.Mesh(new THREE.RingGeometry(1.65, 1.82, 36), signalRingMat);
  macroGroup.add(signalRing);

  // =========================================================================
  // UPDATE FUNCTION
  // =========================================================================
  function update(time, {
    neutroActive = 0,
    gskInhibition = 0, // 0 = NETs exploding, 1 = PAD4 inhibited, chromatin stays condensed
    dualActive = 0,
    nahNeutralize = 0, // 0 -> 1 electrostatic binding
    ac2Resolve = 0,    // 0 -> 1 FPR2/ALX activation + efferocytosis
  } = {}) {
    // --- Scene 07 Update ---
    neutroGroup.visible = neutroActive > 0.02;
    if (neutroGroup.visible) {
      neutroMembraneMat.uniforms.uPulse.value = 0.25 + (1 - gskInhibition) * 0.45;
      // Decondensation factor is HIGH when inhibition is low, LOW when GSK484 inhibits PAD4
      const decondense = 1 - gskInhibition;

      chromatinNodes.forEach((n) => {
        const expand = 1.0 + decondense * 0.85;
        const jitter = decondense * 0.14 * Math.sin(time * 4 + n.i);
        n.histone.position.copy(n.basePos).multiplyScalar(expand + jitter);
        n.dnaLoop.position.copy(n.histone.position);
        n.dnaLoop.scale.setScalar(1.0 + decondense * 0.55);
        n.dnaLoop.rotation.set(time * 0.7 + n.i, time * 0.5, 0);
      });

      pad4Enzymes.forEach((p, idx) => {
        const cNode = chromatinNodes[idx * 2];
        p.mesh.position.copy(cNode.histone.position).add(new THREE.Vector3(0, 0.26, 0.18));
        p.mesh.rotation.y = time * (1.8 - gskInhibition * 1.4);
        // PAD4 turns from angry red to inhibited violet-slate
        p.mesh.material.color.setHex(0xf43f5e).lerp(new THREE.Color(0x64748b), gskInhibition);
        p.mesh.material.emissive.setHex(0xe11d48).lerp(new THREE.Color(0x475569), gskInhibition);
      });

      gskCapsules.forEach((g) => {
        const target = pad4Enzymes[g.targetIdx].mesh.position;
        const start = new THREE.Vector3(-4.2, 0.8, 0.4);
        const dockT = THREE.MathUtils.clamp(gskInhibition * 1.35 - g.targetIdx * 0.05, 0, 1);
        g.mesh.position.lerpVectors(start, target, THREE.MathUtils.smoothstep(dockT, 0, 1));
        g.mesh.rotation.set(time * 2, g.angle, 0);
        g.mesh.visible = dockT > 0.02;
      });

      // NET strands shrink back as GSK484 suppresses PAD4-dependent NETosis
      const netScale = THREE.MathUtils.lerp(1.05, 0.05, gskInhibition);
      netStrands.forEach((s) => {
        s.scale.setScalar(netScale);
        s.visible = netScale > 0.08;
      });
    }

    // --- Scene 08 Update ---
    dualGroup.visible = dualActive > 0.02;
    if (dualGroup.visible) {
      // Left: NAH electrostatic binding
      histonePairs.forEach((hp) => {
        const bindT = THREE.MathUtils.clamp(nahNeutralize * 1.3 - hp.phase * 0.06, 0, 1);
        const smoothBind = THREE.MathUtils.smoothstep(bindT, 0, 1);

        // NAH spheres swoop in from outer edge to clamp onto positive histones
        const startA = hp.anchor.clone().add(new THREE.Vector3(-1.4, 1.5, 0.6));
        const endA = hp.anchor.clone().add(new THREE.Vector3(-0.22, 0.12, 0.1));
        const startB = hp.anchor.clone().add(new THREE.Vector3(1.2, -1.6, 0.5));
        const endB = hp.anchor.clone().add(new THREE.Vector3(0.22, -0.12, -0.1));

        hp.nahA.position.lerpVectors(startA, endA, smoothBind);
        hp.nahB.position.lerpVectors(startB, endB, smoothBind);

        // Histones calm down from toxic orange-red to neutral cool indigo-teal
        hp.histMat.color.setHex(0xf97316).lerp(new THREE.Color(0x38bdf8), smoothBind);
        hp.histMat.emissive.setHex(0xea580c).lerp(new THREE.Color(0x0284c7), smoothBind);
        hp.hist.rotation.y = time * (1.8 - smoothBind * 1.2);

        hp.neutralHalo.material.opacity = smoothBind * (0.45 + 0.25 * Math.sin(time * 4 + hp.phase));
        hp.neutralHalo.lookAt(72, 0, 12);
      });

      // Right: Ac2-26 -> FPR2/ALX -> Macrophage Efferocytosis
      miniCage.rotation.y = time * 0.4;
      miniCore.scale.setScalar(THREE.MathUtils.lerp(1.0, 0.72, ac2Resolve));

      ac2Peptides.forEach((p) => {
        const t = (time * 0.55 + p.phase) % 1;
        const recWorld = fprReceptors[p.targetIdx].position.clone().add(macroPos);
        p.mesh.position.lerpVectors(depotPos, recWorld, t);
        p.mesh.position.y += Math.sin(t * Math.PI) * 0.45;
        p.mesh.visible = ac2Resolve > 0.08;
      });

      // Macrophage pulses and engulfs apoptotic neutrophil (Efferocytosis)
      const engulfT = THREE.MathUtils.smoothstep(ac2Resolve, 0.2, 0.95);
      const apopStart = new THREE.Vector3(2.85, -1.25, 0.2);
      apopNeutro.position.lerpVectors(apopStart, macroPos, engulfT);
      apopNeutro.scale.setScalar(THREE.MathUtils.lerp(1.0, 0.18, engulfT));
      apopNeutro.material.opacity = THREE.MathUtils.lerp(0.88, 0.05, engulfT);
      macroBody.scale.setScalar(1.0 + Math.sin(time * 3) * 0.04 + engulfT * 0.12);

      // Pro-resolving signalling ring around macrophage
      const ringProgress = (time * 0.9) % 1;
      signalRing.scale.setScalar(1 + ringProgress * 0.65);
      signalRingMat.opacity = ac2Resolve * (1 - ringProgress) * 0.7;
    }
  }

  return { root, update };
}
