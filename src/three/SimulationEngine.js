import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { createNanoparticle } from './NanoparticleBuilder.js';
import { createBloodstreamEnv } from './BloodstreamEnv.js';
import { createArterialInjuryEnv } from './ArterialInjuryEnv.js';
import { createCellularMechanisms } from './CellularMechanisms.js';
import { NANOPARTICLE_CALLOUTS } from '../data/scenes.js';

function smoothRange(val, edge0, edge1) {
  return THREE.MathUtils.smoothstep(val, edge0, edge1);
}

/**
 * Continuous 9-scene WebGL simulation engine.
 * Progress runs continuously from 0.0 (start of Scene 01) to 9.0 (end of Scene 09).
 */
export class SimulationEngine {
  constructor(container) {
    this.container = container;
    this.progress = 0.0; // [0..9]
    this.isPlaying = true;
    this.speed = 1.0;
    this.sceneDurationSeconds = 9.0; // ~9s per scene at 1x -> ~81s full tour
    this.camFollowMode = true;
    this.manualCutaway = false;
    this.elapsedTime = 0;

    this._initRenderer();
    this._initLighting();
    this._initWorld();
    this._initCameraTrack();
    this._prevCamTarget = this._camTarget.clone();
    this._targetDelta = new THREE.Vector3();

    this.clock = new THREE.Clock();
    this._onResize = this._onResize.bind(this);
    window.addEventListener('resize', this._onResize);
  }

  _initRenderer() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x030712);
    this.scene.fog = new THREE.FogExp2(0x030712, 0.014);

    this.camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 180);
    this.camera.position.set(2.8, 1.4, -12);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.container.appendChild(this.renderer.domElement);

    // Post-processing with sci-fi UnrealBloom
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.55, 0.45, 0.62);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enabled = true;
    this.controls.enableRotate = true;
    this.controls.enableZoom = true;
    this.controls.enablePan = true;
    this.controls.zoomSpeed = 1.15;
    this.controls.minDistance = 1.5;
    this.controls.maxDistance = 48;

    // Any mouse/touch drag or wheel zoom immediately hands control to the user
    this.controls.addEventListener('start', () => {
      this.camFollowMode = false;
    });
  }

  _initLighting() {
    const hemi = new THREE.HemisphereLight(0xbae6fd, 0x3b0712, 0.95);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.75);
    keyLight.position.set(8, 14, 10);
    this.scene.add(keyLight);

    const rimCyan = new THREE.PointLight(0x38bdf8, 4.5, 38);
    rimCyan.position.set(-6, 5, 6);
    this.scene.add(rimCyan);
    this.rimCyan = rimCyan;

    const rimMagenta = new THREE.PointLight(0xf43f8e, 3.2, 36);
    rimMagenta.position.set(7, -4, 5);
    this.scene.add(rimMagenta);
    this.rimMagenta = rimMagenta;

    // Ambient microscopic bokeh dust particles across all chambers
    const dustCount = 360;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = Math.random() * 110 - 20;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 26;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 45;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0x7dd3fc,
      size: 0.09,
      transparent: true,
      opacity: 0.42,
    });
    this.scene.add(new THREE.Points(dustGeo, dustMat));
  }

  _initWorld() {
    this.bloodstream = createBloodstreamEnv();
    this.scene.add(this.bloodstream.group);

    this.arterialInjury = createArterialInjuryEnv();
    this.scene.add(this.arterialInjury.group);

    this.nanoparticle = createNanoparticle();
    this.scene.add(this.nanoparticle.root);

    this.cellular = createCellularMechanisms();
    this.scene.add(this.cellular.root);
  }

  _initCameraTrack() {
    // Keyframes indexed by progress p in [0 .. 9]
    this.keyframes = [
      { p: 0.0, pos: new THREE.Vector3(3.2, 1.5, -10.5), look: new THREE.Vector3(0, 0, -4) },
      { p: 0.85, pos: new THREE.Vector3(2.2, 0.9, 6.8), look: new THREE.Vector3(0, 0, 0) },
      { p: 1.35, pos: new THREE.Vector3(0.0, 0.25, 6.2), look: new THREE.Vector3(0, 0, 0) },
      { p: 2.0, pos: new THREE.Vector3(0.0, 0.25, 6.2), look: new THREE.Vector3(0, 0, 0) },
      { p: 2.6, pos: new THREE.Vector3(-2.6, 1.0, 7.6), look: new THREE.Vector3(0, 0, 0) },
      { p: 3.5, pos: new THREE.Vector3(-3.8, -0.5, 9.6), look: new THREE.Vector3(0, -3.5, 0) },
      { p: 4.5, pos: new THREE.Vector3(2.5, -1.9, 5.6), look: new THREE.Vector3(0, -3.1, 0) },
      { p: 5.25, pos: new THREE.Vector3(0.45, -1.45, 4.8), look: new THREE.Vector3(0, -2.72, 0) },
      { p: 5.85, pos: new THREE.Vector3(0.45, -1.45, 4.8), look: new THREE.Vector3(0, -2.72, 0) },
      { p: 6.18, pos: new THREE.Vector3(44.0, 0.35, 8.6), look: new THREE.Vector3(44.0, 0.0, 0) },
      { p: 7.0, pos: new THREE.Vector3(44.0, 0.35, 8.6), look: new THREE.Vector3(44.0, 0.0, 0) },
      { p: 7.25, pos: new THREE.Vector3(72.0, 0.35, 10.6), look: new THREE.Vector3(72.0, 0.0, 0) },
      { p: 8.0, pos: new THREE.Vector3(72.0, 0.35, 10.6), look: new THREE.Vector3(72.0, 0.0, 0) },
      { p: 8.45, pos: new THREE.Vector3(0.0, -0.7, 11.2), look: new THREE.Vector3(0, -3.4, 0) },
      { p: 9.0, pos: new THREE.Vector3(0.0, -0.5, 11.8), look: new THREE.Vector3(0, -3.4, 0) },
    ];
    this._camTarget = new THREE.Vector3();
    this._desiredCamPos = new THREE.Vector3();
    this._sampleCameraTrack(0);
    this.controls.target.copy(this._camTarget);
  }

  _sampleCameraTrack(p) {
    const kfs = this.keyframes;
    if (p <= kfs[0].p) {
      this._desiredCamPos.copy(kfs[0].pos);
      this._camTarget.copy(kfs[0].look);
      return;
    }
    if (p >= kfs[kfs.length - 1].p) {
      const last = kfs[kfs.length - 1];
      this._desiredCamPos.copy(last.pos);
      this._camTarget.copy(last.look);
      return;
    }
    for (let i = 0; i < kfs.length - 1; i++) {
      const a = kfs[i];
      const b = kfs[i + 1];
      if (p >= a.p && p <= b.p) {
        const rawT = (p - a.p) / Math.max(0.0001, b.p - a.p);
        const t = THREE.MathUtils.smoothstep(rawT, 0, 1);
        this._desiredCamPos.lerpVectors(a.pos, b.pos, t);
        this._camTarget.lerpVectors(a.look, b.look, t);
        return;
      }
    }
  }

  setProgress(p) {
    this.progress = THREE.MathUtils.clamp(p, 0, 9);
  }

  jumpToScene(sceneIndexZeroBased) {
    this.progress = THREE.MathUtils.clamp(sceneIndexZeroBased + 0.05, 0, 8.95);
    this.camFollowMode = true;
    this._sampleCameraTrack(this.progress);
    // If jumping across distant spatial chambers, snap close so camera doesn't cross empty void
    if (this.controls.target.distanceTo(this._camTarget) > 16) {
      this.camera.position.copy(this._desiredCamPos);
      this.controls.target.copy(this._camTarget);
      this._prevCamTarget.copy(this._camTarget);
    }
  }

  recenterCamera() {
    this.camFollowMode = true;
  }

  setManualCutaway(enabled) {
    this.manualCutaway = enabled;
  }

  getCurrentSceneIndex() {
    return Math.min(8, Math.floor(this.progress));
  }

  getCalloutScreenPositions() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const npPos = this.nanoparticle.root.position;
    const npScale = this.nanoparticle.root.scale.x;

    return NANOPARTICLE_CALLOUTS.map((c) => {
      const worldPt = new THREE.Vector3(
        npPos.x + c.anchor[0] * npScale,
        npPos.y + c.anchor[1] * npScale,
        npPos.z + c.anchor[2] * npScale
      );
      const projected = worldPt.clone().project(this.camera);
      const x = (projected.x * 0.5 + 0.5) * w + c.offset[0];
      const y = (-projected.y * 0.5 + 0.5) * h + c.offset[1];
      return {
        ...c,
        x,
        y,
        visible: projected.z < 1,
      };
    });
  }

  update(onFrameCallback) {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsedTime += dt;

    if (this.isPlaying) {
      this.progress += (dt / this.sceneDurationSeconds) * this.speed;
      if (this.progress >= 9.0) {
        this.progress = 9.0;
        this.isPlaying = false;
      }
    }

    const p = this.progress;
    const time = this.elapsedTime;

    // --- 1. Nanoparticle Position & State ---
    // Enters from z=-14 in Scene 01 -> holds at (0,0,0) in Scenes 02-03 -> descends to arterial wall (0,-2.75,0) in Scenes 04-05+
    const entryT = smoothRange(p, 0.0, 0.75);
    const descendT = smoothRange(p, 3.3, 4.55);
    const npZ = THREE.MathUtils.lerp(-14, 0, entryT);
    const npY = THREE.MathUtils.lerp(0, -2.72, descendT);
    const npFloat = (1 - smoothRange(p, 4.2, 4.6)) * Math.sin(time * 2.1) * 0.14;
    this.nanoparticle.root.position.set(0, npY + npFloat, npZ);
    this.nanoparticle.root.scale.setScalar(0.88);

    // Cutaway state (opens in Scene 02 reveal AND Scene 06 sequential release, or manual toggle)
    const scene2Cutaway = smoothRange(p, 1.05, 1.35) * (1 - smoothRange(p, 1.92, 2.22));
    const scene6Cutaway = smoothRange(p, 5.02, 5.20) * (1 - smoothRange(p, 5.88, 6.02));
    const cutaway = this.manualCutaway ? 1.0 : Math.max(scene2Cutaway, scene6Cutaway);

    // Spin slows/freezes nicely during cutaway reveal, docks upright in Scene 05+
    const spinSpeed = cutaway > 0.2 ? 0.10 : (p > 4.2 ? 0.04 : 0.45);
    if (cutaway > 0.35) {
      // Gently face cutaway opening toward camera
      this.nanoparticle.body.rotation.y = THREE.MathUtils.lerp(this.nanoparticle.body.rotation.y, 0.12 * Math.sin(time * 0.8), 0.08);
    }

    const stealthPulse = smoothRange(p, 2.05, 2.35) * (1 - smoothRange(p, 2.95, 3.3));
    const dockingGlow = smoothRange(p, 4.2, 4.7);
    const permeability = smoothRange(p, 5.25, 5.55) * (1 - smoothRange(p, 5.95, 6.2));
    // Staggered Sequential Release: 1st GSK484 (bilayer) -> 2nd NAH (aqueous) -> Delayed Ac2-26 (PLGA)
    const gskRelease = smoothRange(p, 5.08, 5.58);
    const nahRelease = smoothRange(p, 5.36, 5.88);
    const ac2Release = smoothRange(p, 7.12, 8.30);

    this.nanoparticle.update(time, {
      cutaway,
      stealthPulse,
      permeability,
      gskRelease,
      nahRelease,
      ac2Release,
      dockingGlow,
      spinSpeed,
    });

    // --- 2. Bloodstream Environment ---
    // Slows down to near-freeze in Scene 02, resumes in Scene 03, fades away cleanly BEFORE Scene 07
    const freezeFactor = 1 - smoothRange(p, 1.0, 1.3) * (1 - smoothRange(p, 1.95, 2.25)) * 0.94;
    const flowSpeed = (p > 4.2 ? 0.45 : 1.05) * freezeFactor;
    const bloodstreamOpacity = 1 - smoothRange(p, 5.86, 6.02) * (1 - smoothRange(p, 8.05, 8.38));
    const swarmVisibility = 1 - smoothRange(p, 1.0, 1.4);

    // --- 3. Arterial Injury Wall ---
    const wallVisible = smoothRange(p, 2.9, 3.4) * (1 - smoothRange(p, 5.86, 6.02) * (1 - smoothRange(p, 8.02, 8.32)));
    const targetBeacon = smoothRange(p, 3.3, 3.8) * (1 - smoothRange(p, 4.75, 5.1));
    const netSeverity = 1 - smoothRange(p, 7.8, 8.75) * 0.88;
    const recoveryLevel = smoothRange(p, 8.05, 8.85);

    this.bloodstream.update(dt, time, {
      flowSpeed,
      opacity: bloodstreamOpacity,
      pegRepulsion: stealthPulse > 0.25,
      heroWorldPos: this.nanoparticle.root.position,
      swarmVisibility,
      minY: wallVisible > 0.1 ? -3.1 : -16,
    });

    this.arterialInjury.update(time, {
      visibility: wallVisible,
      targetBeacon,
      dockPulse: dockingGlow * (1 - smoothRange(p, 5.0, 5.5)),
      netSeverity,
      recoveryLevel,
    });

    // --- 4. Cellular & Dual Molecular Stages (Scenes 07 & 08) ---
    const neutroActive = smoothRange(p, 5.95, 6.08) * (1 - smoothRange(p, 6.95, 7.20));
    const gskInhibition = smoothRange(p, 6.10, 6.82);
    const dualActive = smoothRange(p, 6.98, 7.22) * (1 - smoothRange(p, 7.95, 8.20));
    const nahNeutralize = smoothRange(p, 7.15, 7.75);
    const ac2Resolve = smoothRange(p, 7.22, 7.88);

    this.cellular.update(time, {
      neutroActive,
      gskInhibition,
      dualActive,
      nahNeutralize,
      ac2Resolve,
    });

    // --- 5. Camera Choreography + Always-On Orbit/Zoom ---
    this._prevCamTarget.copy(this._camTarget);
    this._sampleCameraTrack(p);
    this._targetDelta.subVectors(this._camTarget, this._prevCamTarget);

    // Keep lights tracking active camera zone
    this.rimCyan.position.set(this._camTarget.x - 5, this._camTarget.y + 5, 6);
    this.rimMagenta.position.set(this._camTarget.x + 6, this._camTarget.y - 3, 5);

    if (this.camFollowMode) {
      this.camera.position.lerp(this._desiredCamPos, 0.08);
      this.controls.target.lerp(this._camTarget, 0.10);
    } else {
      // Preserve user's custom orbit angle & zoom while carrying them across spatial zones
      this.camera.position.add(this._targetDelta);
      this.controls.target.add(this._targetDelta);
    }
    this.controls.update();

    this.composer.render();

    if (onFrameCallback) {
      onFrameCallback({
        progress: p,
        sceneIndex: this.getCurrentSceneIndex(),
        cutaway,
        isPlaying: this.isPlaying,
        camFollowMode: this.camFollowMode,
      });
    }
  }

  _onResize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
