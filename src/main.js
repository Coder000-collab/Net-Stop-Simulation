import './styles/main.css';
import { SCENES, NANOPARTICLE_CALLOUTS } from './data/scenes.js';
import { SimulationEngine } from './three/SimulationEngine.js';

const container = document.getElementById('webgl-container');
const engine = new SimulationEngine(container);

// DOM references
const stepperEl = document.getElementById('scene-stepper');
const timelineLabelsEl = document.getElementById('timeline-labels');
const scrubberEl = document.getElementById('timeline-scrubber');
const trackFillEl = document.getElementById('timeline-track-fill');

const sceneTagEl = document.getElementById('scene-tag');
const scaleTagEl = document.getElementById('scale-tag');
const sceneTitleEl = document.getElementById('scene-title');
const sceneHeadlineEl = document.getElementById('scene-headline');
const sceneBodyEl = document.getElementById('scene-body');
const mechPillsEl = document.getElementById('mechanism-pills');
const plainEnglishEl = document.getElementById('plain-english-text');
const statusChipEl = document.getElementById('status-chip');

const valNetosis = document.getElementById('val-netosis');
const barNetosis = document.getElementById('bar-netosis');
const valHistones = document.getElementById('val-histones');
const barHistones = document.getElementById('bar-histones');
const valEffero = document.getElementById('val-efferocytosis');
const barEffero = document.getElementById('bar-efferocytosis');
const valEndo = document.getElementById('val-endothelium');
const barEndo = document.getElementById('bar-endothelium');

const pctGsk = document.getElementById('pct-gsk');
const pctNah = document.getElementById('pct-nah');
const pctAc2 = document.getElementById('pct-ac2');

const chartPlayhead = document.getElementById('chart-playhead');
const dotGsk = document.getElementById('dot-gsk');
const dotNah = document.getElementById('dot-nah');
const dotAc2 = document.getElementById('dot-ac2');

const seqBannerEl = document.getElementById('seq-banner');
const seqStep1 = document.getElementById('seq-step-1');
const seqStep2 = document.getElementById('seq-step-2');
const seqStep3 = document.getElementById('seq-step-3');

const calloutLayerEl = document.getElementById('callout-layer');
const splitOverlayEl = document.getElementById('split-overlay');
const finaleOverlayEl = document.getElementById('finale-overlay');

const btnPlay = document.getElementById('btn-play');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const btnOrbit = document.getElementById('btn-orbit');
const btnOrbitLabel = document.getElementById('btn-orbit-label');
const btnLabels = document.getElementById('btn-labels');
const btnCutaway = document.getElementById('btn-cutaway');
const btnReplay = document.getElementById('btn-replay');
const speedBtns = Array.from(document.querySelectorAll('.speed-btn'));

let showCallouts = true;
let lastSceneIdx = -1;

// Build header scene stepper & bottom timeline labels
const stepPills = [];
const timelineTicks = [];

SCENES.forEach((s, idx) => {
  const pill = document.createElement('button');
  pill.className = 'step-pill';
  pill.textContent = s.code;
  pill.title = s.title;
  pill.addEventListener('click', () => {
    engine.jumpToScene(idx);
  });
  stepperEl.appendChild(pill);
  stepPills.push(pill);

  const lbl = document.createElement('span');
  lbl.textContent = `${s.code} ${s.shortLabel}`;
  lbl.addEventListener('click', () => {
    engine.jumpToScene(idx);
  });
  timelineLabelsEl.appendChild(lbl);
  timelineTicks.push(lbl);
});

// Build 3D Callout DOM pins
const calloutPins = {};
NANOPARTICLE_CALLOUTS.forEach((c) => {
  const pin = document.createElement('div');
  pin.className = 'callout-pin';
  pin.style.color = c.color;
  pin.innerHTML = `
    <span class="callout-dot"></span>
    <div class="callout-card">
      <div class="callout-title">${c.title}</div>
      <div class="callout-sub">${c.sub}</div>
    </div>
  `;
  calloutLayerEl.appendChild(pin);
  calloutPins[c.id] = pin;
});

function updateNarrativeUI(sceneIdx) {
  const s = SCENES[sceneIdx];
  sceneTagEl.textContent = `SCENE ${s.code} / 09`;
  scaleTagEl.textContent = `SCALE: ${s.scale}`;
  sceneTitleEl.textContent = s.title;
  sceneHeadlineEl.textContent = s.headline;
  sceneBodyEl.textContent = s.body;
  plainEnglishEl.textContent = s.plainEnglish;
  statusChipEl.textContent = s.status;

  mechPillsEl.innerHTML = '';
  s.pills.forEach((p) => {
    const span = document.createElement('span');
    span.className = 'mech-pill';
    span.textContent = p;
    mechPillsEl.appendChild(span);
  });

  stepPills.forEach((el, idx) => {
    el.classList.toggle('active', idx === sceneIdx);
    el.classList.toggle('visited', idx < sceneIdx);
  });

  timelineTicks.forEach((el, idx) => {
    el.classList.toggle('active', idx === sceneIdx);
  });
}

function lerpTelemetry(progress) {
  const idx = Math.min(SCENES.length - 1, Math.floor(progress));
  const nextIdx = Math.min(SCENES.length - 1, idx + 1);
  const frac = progress - idx;

  const a = SCENES[idx].telemetry;
  const b = SCENES[nextIdx].telemetry;
  const mix = (k) => Math.round(a[k] + (b[k] - a[k]) * frac);

  const net = mix('netosis');
  const hist = mix('histones');
  const eff = mix('efferocytosis');
  const endo = mix('endothelium');

  valNetosis.textContent = `${net}%`;
  barNetosis.style.width = `${net}%`;

  valHistones.textContent = `${hist}%`;
  barHistones.style.width = `${hist}%`;

  valEffero.textContent = `${eff}%`;
  barEffero.style.width = `${eff}%`;

  valEndo.textContent = `${endo}%`;
  barEndo.style.width = `${endo}%`;

  const gskVal = mix('gsk');
  const nahVal = mix('nah');
  const ac2Val = mix('ac2');

  pctGsk.textContent = `${gskVal}%`;
  pctNah.textContent = `${nahVal}%`;
  pctAc2.textContent = `${ac2Val}%`;

  // Animate Sequential Release SVG playhead & dots
  const chartX = 4 + (progress / 9) * 252;
  chartPlayhead.setAttribute('x1', chartX.toFixed(1));
  chartPlayhead.setAttribute('x2', chartX.toFixed(1));

  dotGsk.setAttribute('cx', chartX.toFixed(1));
  dotGsk.setAttribute('cy', (65 - (gskVal / 100) * 57).toFixed(1));

  dotNah.setAttribute('cx', chartX.toFixed(1));
  dotNah.setAttribute('cy', (65 - (nahVal / 100) * 55).toFixed(1));

  dotAc2.setAttribute('cx', chartX.toFixed(1));
  dotAc2.setAttribute('cy', (65 - (ac2Val / 100) * 51).toFixed(1));
}

// Playback & Interaction Controls
function syncPlayButton() {
  btnPlay.textContent = engine.isPlaying ? '❚❚ PAUSE' : '▶ PLAY';
}

btnPlay.addEventListener('click', () => {
  if (engine.progress >= 8.98 && !engine.isPlaying) {
    engine.setProgress(0);
  }
  engine.isPlaying = !engine.isPlaying;
  syncPlayButton();
});

btnPrev.addEventListener('click', () => {
  const cur = engine.getCurrentSceneIndex();
  engine.jumpToScene(Math.max(0, cur - 1));
});

btnNext.addEventListener('click', () => {
  const cur = engine.getCurrentSceneIndex();
  engine.jumpToScene(Math.min(8, cur + 1));
});

btnOrbit.addEventListener('click', () => {
  engine.recenterCamera();
});

container.addEventListener('dblclick', () => {
  engine.recenterCamera();
});

btnLabels.addEventListener('click', () => {
  showCallouts = !showCallouts;
  btnLabels.classList.toggle('active', showCallouts);
});

btnCutaway.addEventListener('click', () => {
  const next = !engine.manualCutaway;
  engine.setManualCutaway(next);
  btnCutaway.classList.toggle('active', next);
});

btnReplay.addEventListener('click', () => {
  engine.setProgress(0);
  engine.isPlaying = true;
  syncPlayButton();
});

scrubberEl.addEventListener('input', (e) => {
  const p = Number(e.target.value) / 100;
  engine.setProgress(p);
});

speedBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    speedBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    engine.speed = Number(btn.dataset.speed);
  });
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    btnPlay.click();
  } else if (e.code === 'ArrowRight') {
    btnNext.click();
  } else if (e.code === 'ArrowLeft') {
    btnPrev.click();
  } else if (e.key === 'c' || e.key === 'C') {
    btnCutaway.click();
  } else if (e.key === 'r' || e.key === 'R' || e.key === 'o' || e.key === 'O') {
    engine.recenterCamera();
  }
});

// Main Animation Loop
function animate() {
  requestAnimationFrame(animate);

  engine.update(({ progress, sceneIndex, cutaway, isPlaying, camFollowMode }) => {
    if (sceneIndex !== lastSceneIdx) {
      lastSceneIdx = sceneIndex;
      updateNarrativeUI(sceneIndex);
    }

    // Update Auto-Cam / Re-center button state
    btnOrbit.classList.toggle('active', camFollowMode);
    btnOrbit.classList.toggle('recenter', !camFollowMode);
    btnOrbitLabel.textContent = camFollowMode ? 'Auto-Cam' : 'Re-center Cam';

    // Scrubber sync
    const sliderVal = Math.round(progress * 100);
    if (document.activeElement !== scrubberEl) {
      scrubberEl.value = sliderVal;
    }
    trackFillEl.style.width = `${(progress / 9) * 100}%`;

    // Telemetry interpolation
    lerpTelemetry(progress);
    syncPlayButton();

    // Scene 02 / Manual Cutaway 3D callout projection (kept clean during Scene 06 burst)
    const inScene6 = progress >= 5.0 && progress < 6.05;
    const calloutsActive = showCallouts && cutaway > 0.65 && !inScene6 && (progress < 6.0 || progress > 8.1);
    if (calloutsActive) {
      const positions = engine.getCalloutScreenPositions();
      positions.forEach((pos) => {
        const pin = calloutPins[pos.id];
        if (!pin) return;
        pin.style.left = `${pos.x}px`;
        pin.style.top = `${pos.y}px`;
        pin.classList.toggle('visible', pos.visible);
      });
    } else {
      Object.values(calloutPins).forEach((pin) => pin.classList.remove('visible'));
    }

    // Scene 06 Sequential Release Stage Banner
    seqBannerEl.classList.toggle('hidden', !inScene6);
    if (inScene6) {
      seqStep1.classList.toggle('active', progress >= 5.05);
      seqStep2.classList.toggle('active', progress >= 5.36);
      seqStep3.classList.toggle('active', progress >= 5.65);
    }

    // Scene 08 Dual Split Overlay
    const showSplit = progress >= 7.15 && progress <= 8.05;
    splitOverlayEl.classList.toggle('hidden', !showSplit);

    // Scene 09 NET STOP Finale Overlay
    const showFinale = progress >= 8.52 || (!isPlaying && progress >= 8.45);
    finaleOverlayEl.classList.toggle('hidden', !showFinale);
  });
}

updateNarrativeUI(0);
animate();
