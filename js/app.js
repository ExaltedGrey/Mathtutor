import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ERAS, EVENTS, REFERENCE_GROUPS } from './data.js';
import { createPedestal, createExhibitModel } from './models.js';

/* ==========================================================================
   State
   ========================================================================== */
const eraMap = Object.fromEntries(ERAS.map((e) => [e.id, e]));
const state = {
  currentIndex: 0,
  isOverview: false,
  isTouring: false,
  tourTimer: null,
  sheetExpanded: false,
  hasInteracted: false,
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
};

/* ==========================================================================
   DOM References
   ========================================================================== */
const dom = {
  canvasContainer: document.getElementById('canvas-container'),
  webglFallback: document.getElementById('webgl-fallback'),
  hoverTooltip: document.getElementById('hover-tooltip'),
  gestureHint: document.getElementById('gesture-hint'),
  loader: document.getElementById('loader'),

  btnViewMode: document.getElementById('btn-view-mode'),
  btnTour: document.getElementById('btn-tour'),
  iconTourPlay: document.getElementById('icon-tour-play'),
  iconTourPause: document.getElementById('icon-tour-pause'),
  labelTour: document.getElementById('label-tour'),
  btnOpenIndex: document.getElementById('btn-open-index'),
  btnOpenRefs: document.getElementById('btn-open-refs'),

  detailPanel: document.getElementById('detail-panel'),
  sheetHandleBtn: document.getElementById('sheet-handle-btn'),
  sheetToggleText: document.getElementById('sheet-toggle-text'),
  detailEraDot: document.getElementById('detail-era-dot'),
  detailEraName: document.getElementById('detail-era-name'),
  detailStepCounter: document.getElementById('detail-step-counter'),
  detailDate: document.getElementById('detail-date'),
  detailTitle: document.getElementById('detail-title'),
  detailSubtitle: document.getElementById('detail-subtitle'),
  detailSummary: document.getElementById('detail-summary'),
  detailHighlights: document.getElementById('detail-highlights'),
  detailScriptures: document.getElementById('detail-scriptures'),
  detailArticles: document.getElementById('detail-articles'),

  eraStrip: document.getElementById('era-strip'),
  btnPrev: document.getElementById('btn-prev'),
  btnNext: document.getElementById('btn-next'),
  scrubberTrack: document.getElementById('scrubber-track'),
  scrubberFill: document.getElementById('scrubber-fill'),
  scrubberTicks: document.getElementById('scrubber-ticks'),
  scrubberActiveLabel: document.getElementById('scrubber-active-label'),

  modalIndex: document.getElementById('modal-index'),
  indexList: document.getElementById('index-list'),
  modalRefs: document.getElementById('modal-refs'),
  refsList: document.getElementById('refs-list'),
};

/* ==========================================================================
   Helper: Canvas-Rendered 3D Date Plaque Sprite & Soft Particle Texture
   ========================================================================== */
function createSoftDiscTexture() {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 245, 224, 1)');
  grad.addColorStop(0.35, 'rgba(255, 232, 188, 0.45)');
  grad.addColorStop(1, 'rgba(255, 232, 188, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createDatePlaqueSprite(shortDate, accentHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');

  // Pill background
  ctx.fillStyle = 'rgba(14, 16, 21, 0.84)';
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  roundRect(ctx, 20, 20, 472, 88, 44);
  ctx.fill();
  ctx.stroke();

  // Crisp monospace label
  ctx.fillStyle = '#f4efe6';
  ctx.font = '600 38px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(shortDate, 256, 66);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: true,
    opacity: 0.9,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.35, 0.59, 1);
  return sprite;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/* ==========================================================================
   Three.js 3D Timeline Engine
   ========================================================================== */
let renderer, scene, camera, controls;
let keyLight, rimLight, hemiLight, activeSpotLight;
let starfield;
const exhibits = [];
const clickableTargets = [];
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();

// Camera glide animation state
const camTween = {
  active: false,
  startTime: 0,
  duration: 1.05,
  fromPos: new THREE.Vector3(),
  toPos: new THREE.Vector3(),
  fromTarget: new THREE.Vector3(),
  toTarget: new THREE.Vector3(),
};

const targetFogColor = new THREE.Color('#12100c');
const targetAccentColor = new THREE.Color('#d8a24a');

function computeMilestonePosition(index) {
  // Sweeping S-curved 3D chronological ribbon extending along -Z
  const spacing = 8.4;
  const z = -index * spacing;
  const x = Math.sin(index * 0.52) * 5.2;
  const y = Math.cos(index * 0.36) * 1.15;
  return new THREE.Vector3(x, y, z);
}

function initThree() {
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    console.error('WebGL initialization failed:', err);
    dom.webglFallback.hidden = false;
    dom.loader.classList.add('done');
    return false;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  dom.canvasContainer.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  scene.background = new THREE.Color('#0c0e12');
  scene.fog = new THREE.FogExp2('#0c0e12', 0.0145);

  camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 360);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.85;
  controls.minDistance = 3.1;
  controls.maxDistance = 120;
  controls.maxPolarAngle = Math.PI * 0.62;
  controls.minPolarAngle = Math.PI * 0.14;

  // Cancel camera glide immediately when user interacts directly with the 3D view
  controls.addEventListener('start', () => {
    camTween.active = false;
    markInteracted();
  });

  // Museum Gallery Lighting Rig
  hemiLight = new THREE.HemisphereLight(0xfff3dc, 0x1b202b, 0.82);
  scene.add(hemiLight);

  keyLight = new THREE.DirectionalLight(0xffe8c4, 1.55);
  keyLight.position.set(12, 18, 14);
  scene.add(keyLight);

  rimLight = new THREE.DirectionalLight(0x7ca7c4, 0.72);
  rimLight.position.set(-14, 8, -12);
  scene.add(rimLight);

  activeSpotLight = new THREE.PointLight(0xd8a24a, 6.5, 18, 1.6);
  scene.add(activeSpotLight);

  // Build 3D Starfield & Golden Dust Motes
  buildStarfield();

  // Build Sweeping 3D "Stream of Time" Ribbon & All 20 Procedural Exhibits
  const curvePoints = EVENTS.map((ev) => computeMilestonePosition(ev.index));
  const streamCurve = new THREE.CatmullRomCurve3(curvePoints);

  // Main central timeline stream filament
  const ribbonGeo = new THREE.TubeGeometry(streamCurve, 260, 0.075, 10, false);
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0xc99c53,
    emissive: 0x7c5823,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.8,
  });
  const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
  ribbon.position.y = -1.48;
  scene.add(ribbon);

  // Subtle translucent golden stream aura under the ribbon
  const auraGeo = new THREE.TubeGeometry(streamCurve, 220, 0.28, 10, false);
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0xd8a24a,
    transparent: true,
    opacity: 0.09,
    depthWrite: false,
  });
  const aura = new THREE.Mesh(auraGeo, auraMat);
  aura.position.y = -1.48;
  scene.add(aura);

  // Create every 3D Milestone Exhibit
  EVENTS.forEach((ev, idx) => {
    const era = eraMap[ev.era];
    const pos = curvePoints[idx];
    const exhibitGroup = new THREE.Group();
    exhibitGroup.position.copy(pos);

    const { group: pedestalGroup, ringMat } = createPedestal(era.color);
    exhibitGroup.add(pedestalGroup);

    const model = createExhibitModel(ev.modelType, era.color);
    exhibitGroup.add(model.meshGroup);

    // Date plaque hovering neatly beneath front edge of pedestal
    const plaque = createDatePlaqueSprite(ev.shortDate, era.color);
    plaque.position.set(0, -1.98, 0.5);
    exhibitGroup.add(plaque);

    // Invisible click hitbox sphere so tapping/clicking any exhibit is effortless on mobile
    const hitbox = new THREE.Mesh(
      new THREE.SphereGeometry(2.05, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitbox.userData.eventIndex = idx;
    exhibitGroup.add(hitbox);
    clickableTargets.push(hitbox);

    scene.add(exhibitGroup);
    exhibits.push({
      index: idx,
      event: ev,
      era,
      position: pos,
      group: exhibitGroup,
      model,
      ringMat,
      plaque,
    });
  });

  // Setup pointer picking for 3D exhibit click/tap & hover tooltip
  setupPointerPicking();

  window.addEventListener('resize', onWindowResize);
  return true;
}

function buildStarfield() {
  const count = 900;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const warmWhite = new THREE.Color('#fff1d6');
  const softGold = new THREE.Color('#e0b36a');
  const coolStar = new THREE.Color('#9ec4d9');

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 145;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 85;
    positions[i * 3 + 2] = 24 - Math.random() * 215;

    const pick = i % 7 === 0 ? softGold : i % 5 === 0 ? coolStar : warmWhite;
    colors[i * 3] = pick.r;
    colors[i * 3 + 1] = pick.g;
    colors[i * 3 + 2] = pick.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.55,
    map: createSoftDiscTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  starfield = new THREE.Points(geo, mat);
  scene.add(starfield);
}

/* ==========================================================================
   Camera Framing & Smooth Glide Transitions
   ========================================================================== */
function getFramedCameraGoal(index, overview) {
  const isMobile = window.innerWidth <= 860;

  if (overview) {
    // Wide panoramic birds-eye view revealing the full 3D Stream of Time
    const midPos = exhibits[Math.floor(EVENTS.length / 2)].position;
    return {
      pos: new THREE.Vector3(isMobile ? 42 : 34, isMobile ? 36 : 26, midPos.z + (isMobile ? 54 : 44)),
      target: new THREE.Vector3(0, -1, midPos.z - 4),
    };
  }

  const ex = exhibits[index];
  const base = ex.position;

  // Offset target subtly so the 3D sculpture centers in the unobstructed viewport zone
  const targetOffsetX = isMobile ? 0 : 1.15;
  const targetOffsetY = isMobile ? -0.78 : -0.25;

  const dist = isMobile ? 8.15 : 6.15;
  const camOffset = new THREE.Vector3(
    (index % 2 === 0 ? 1.55 : -1.55) + (isMobile ? 0 : 0.85),
    isMobile ? 1.75 : 1.55,
    dist
  );

  return {
    pos: base.clone().add(camOffset),
    target: base.clone().add(new THREE.Vector3(targetOffsetX, targetOffsetY, 0)),
  };
}

function glideCameraTo(index, overview, instant = false) {
  if (!camera || !controls) return;
  const { pos, target } = getFramedCameraGoal(index, overview);

  controls.minDistance = overview ? 18 : 3.0;
  controls.maxDistance = overview ? 140 : 14.5;

  if (instant || state.reducedMotion) {
    camTween.active = false;
    camera.position.copy(pos);
    controls.target.copy(target);
    controls.update();
    return;
  }

  camTween.fromPos.copy(camera.position);
  camTween.toPos.copy(pos);
  camTween.fromTarget.copy(controls.target);
  camTween.toTarget.copy(target);
  camTween.startTime = performance.now() / 1000;
  camTween.duration = overview ? 1.15 : 0.92;
  camTween.active = true;
}

/* ==========================================================================
   Pointer Picking (Click / Tap 3D Exhibits & Hover Tooltips)
   ========================================================================== */
function setupPointerPicking() {
  let downX = 0;
  let downY = 0;

  renderer.domElement.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (dist > 8) return; // Was an orbit drag, not a tap/click

    const hitIdx = raycastExhibit(e.clientX, e.clientY);
    if (hitIdx !== null) {
      stopTour();
      if (state.isOverview) {
        setViewMode(false, false);
      }
      selectEvent(hitIdx);
    }
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const hitIdx = raycastExhibit(e.clientX, e.clientY);
    if (hitIdx !== null) {
      renderer.domElement.style.cursor = 'pointer';
      if (state.isOverview || hitIdx !== state.currentIndex) {
        const ev = EVENTS[hitIdx];
        dom.hoverTooltip.innerHTML = `<span class="tip-date">${ev.shortDate}</span>${ev.title}`;
        dom.hoverTooltip.style.left = `${e.clientX}px`;
        dom.hoverTooltip.style.top = `${e.clientY}px`;
        dom.hoverTooltip.classList.add('visible');
      } else {
        dom.hoverTooltip.classList.remove('visible');
      }
    } else {
      renderer.domElement.style.cursor = '';
      dom.hoverTooltip.classList.remove('visible');
    }
  });
}

function raycastExhibit(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(clickableTargets, false);
  if (hits.length > 0) {
    return hits[0].object.userData.eventIndex;
  }
  return null;
}

function onWindowResize() {
  if (!renderer || !camera) return;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
}

/* ==========================================================================
   Main Render Loop
   ========================================================================== */
let prevTime = performance.now() / 1000;

function animate() {
  requestAnimationFrame(animate);
  const now = performance.now() / 1000;
  const dt = Math.min(now - prevTime, 0.05);
  prevTime = now;

  // Smooth camera glide
  if (camTween.active) {
    const elapsed = (now - camTween.startTime) / camTween.duration;
    const t = Math.min(elapsed, 1);
    const ease = 1 - Math.pow(1 - t, 3); // cubic ease-out
    camera.position.lerpVectors(camTween.fromPos, camTween.toPos, ease);
    controls.target.lerpVectors(camTween.fromTarget, camTween.toTarget, ease);
    if (t >= 1) camTween.active = false;
  } else if (state.isTouring && !state.isOverview && !state.reducedMotion) {
    // Gentle orbital drift around the active sculpture during Auto-Tour
    const exPos = exhibits[state.currentIndex].position;
    const rel = camera.position.clone().sub(exPos);
    const angle = dt * 0.16;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const nx = rel.x * cos - rel.z * sin;
    const nz = rel.x * sin + rel.z * cos;
    camera.position.set(exPos.x + nx, camera.position.y, exPos.z + nz);
  }

  controls.update();

  // Smooth atmospheric transition to active era palette
  scene.fog.color.lerp(targetFogColor, dt * 2.4);
  scene.background.lerp(targetFogColor, dt * 2.4);
  activeSpotLight.color.lerp(targetAccentColor, dt * 3.0);

  // Move spotlight cleanly to active exhibit
  const activeEx = exhibits[state.currentIndex];
  if (activeEx) {
    activeSpotLight.position.lerp(
      new THREE.Vector3(activeEx.position.x, activeEx.position.y + 3.2, activeEx.position.z + 2.4),
      dt * 4.5
    );
  }

  // Animate exhibits (idle sculptural motion + subtle active highlight scale)
  exhibits.forEach((ex, i) => {
    const isActive = i === state.currentIndex;
    if (!state.reducedMotion) {
      ex.model.animate(now + i * 0.6, dt, isActive);
    }
    const desiredScale = isActive && !state.isOverview ? 1.07 : state.isOverview ? 1.02 : 0.92;
    const cur = ex.model.meshGroup.scale.x;
    const next = cur + (desiredScale - cur) * Math.min(dt * 5, 1);
    ex.model.meshGroup.scale.setScalar(next);
    ex.ringMat.emissiveIntensity = isActive ? 1.25 : 0.4;
    ex.plaque.material.opacity = state.isOverview ? 0.92 : isActive ? 0.95 : 0.42;
  });

  // Gentle cosmic drift
  if (starfield && !state.reducedMotion) {
    starfield.rotation.z = Math.sin(now * 0.03) * 0.035;
  }

  renderer.render(scene, camera);
}

/* ==========================================================================
   UI Rendering & Interaction Wiring
   ========================================================================== */
function buildStaticUI() {
  // 1. Era Quick-Jump Strip
  dom.eraStrip.innerHTML = '';
  ERAS.forEach((era) => {
    const firstIdx = EVENTS.findIndex((ev) => ev.era === era.id);
    const btn = document.createElement('button');
    btn.className = 'era-btn';
    btn.type = 'button';
    btn.role = 'tab';
    btn.dataset.era = era.id;
    btn.innerHTML = `<span class="era-btn-dot" style="background:${era.color}"></span><span>${era.name}</span>`;
    btn.addEventListener('click', () => {
      stopTour();
      if (state.isOverview) setViewMode(false, false);
      selectEvent(firstIdx);
    });
    dom.eraStrip.appendChild(btn);
  });

  // 2. Scrubber Ticks
  dom.scrubberTicks.innerHTML = '';
  EVENTS.forEach((ev, idx) => {
    const tick = document.createElement('button');
    tick.type = 'button';
    tick.className = 'scrubber-tick';
    tick.title = `${ev.shortDate} — ${ev.title}`;
    tick.setAttribute('aria-label', `Jump to ${ev.title} (${ev.date})`);
    tick.addEventListener('click', (e) => {
      e.stopPropagation();
      stopTour();
      if (state.isOverview) setViewMode(false, false);
      selectEvent(idx);
    });
    dom.scrubberTicks.appendChild(tick);
  });

  // 3. Milestones Index Modal (Grouped by Era)
  dom.indexList.innerHTML = '';
  ERAS.forEach((era) => {
    const section = document.createElement('section');
    const eraEvents = EVENTS.filter((ev) => ev.era === era.id);
    section.innerHTML = `
      <div class="group-heading">
        <span class="era-dot" style="background:${era.color}"></span>
        <span>${era.name} · ${era.span}</span>
      </div>
      <div class="index-grid"></div>
    `;
    const grid = section.querySelector('.index-grid');
    eraEvents.forEach((ev) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'index-item';
      item.dataset.idx = String(ev.index);
      item.innerHTML = `
        <span class="index-item-date">${String(ev.index + 1).padStart(2, '0')} · ${ev.date}</span>
        <span class="index-item-title">${ev.title}</span>
      `;
      item.addEventListener('click', () => {
        closeModals();
        stopTour();
        if (state.isOverview) setViewMode(false, false);
        selectEvent(ev.index);
      });
      grid.appendChild(item);
    });
    dom.indexList.appendChild(section);
  });

  // 4. Full Reference Library Modal (Watchtower Online Library links)
  dom.refsList.innerHTML = '';
  REFERENCE_GROUPS.forEach((grp) => {
    const section = document.createElement('section');
    section.innerHTML = `
      <div class="group-heading"><span>${grp.category}</span></div>
      <div class="ref-group-list"></div>
    `;
    const list = section.querySelector('.ref-group-list');
    grp.items.forEach((item) => {
      const a = document.createElement('a');
      a.className = 'ref-link-row';
      a.href = item.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.innerHTML = `
        <div>
          <div class="ref-link-title">${item.title}</div>
          <div class="ref-link-meta">${item.meta}</div>
        </div>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>
        </svg>
      `;
      list.appendChild(a);
    });
    dom.refsList.appendChild(section);
  });
}

function selectEvent(index, instantCamera = false) {
  const clamped = Math.max(0, Math.min(EVENTS.length - 1, index));
  state.currentIndex = clamped;

  const ev = EVENTS[clamped];
  const era = eraMap[ev.era];

  // Update CSS dynamic era accent
  document.documentElement.style.setProperty('--accent-active', era.color);
  targetFogColor.set(era.fogColor);
  targetAccentColor.set(era.color);

  // Update Editorial Panel
  dom.detailEraDot.style.background = era.color;
  dom.detailEraName.textContent = era.name;
  dom.detailStepCounter.textContent = `${String(clamped + 1).padStart(2, '0')} / ${EVENTS.length}`;
  dom.detailDate.textContent = ev.date;
  dom.detailTitle.textContent = ev.title;
  dom.detailSubtitle.textContent = ev.subtitle;
  dom.detailSummary.textContent = ev.summary;

  dom.detailHighlights.innerHTML = ev.highlights.map((h) => `<li>${h}</li>`).join('');
  dom.detailScriptures.innerHTML = ev.scriptures
    .map((s) => `<span class="scripture-tag">${s}</span>`)
    .join('');

  dom.detailArticles.innerHTML = ev.articles
    .map(
      (a) => `
      <a class="article-card" href="${a.url}" target="_blank" rel="noopener noreferrer">
        <span>${a.title}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>
        </svg>
      </a>
    `
    )
    .join('');

  // Reset detail panel scroll top cleanly
  const bodyEl = document.getElementById('detail-body');
  if (bodyEl) bodyEl.scrollTop = 0;

  // Update Era Strip active pill
  dom.eraStrip.querySelectorAll('.era-btn').forEach((btn) => {
    const active = btn.dataset.era === ev.era;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
    if (active) {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  });

  // Update Scrubber
  const pct = (clamped / (EVENTS.length - 1)) * 100;
  dom.scrubberFill.style.width = `${pct}%`;
  dom.scrubberActiveLabel.textContent = ev.shortDate;
  dom.scrubberTrack.setAttribute('aria-valuenow', String(clamped + 1));

  dom.scrubberTicks.querySelectorAll('.scrubber-tick').forEach((tick, i) => {
    tick.classList.toggle('active', i === clamped);
    tick.classList.toggle('passed', i < clamped);
  });

  // Update Index Modal current marker
  dom.indexList.querySelectorAll('.index-item').forEach((item) => {
    item.classList.toggle('current', Number(item.dataset.idx) === clamped);
  });

  // Prev / Next disabled states
  dom.btnPrev.disabled = clamped === 0;
  dom.btnNext.disabled = clamped === EVENTS.length - 1;

  // Update URL hash cleanly without pushing history clutter
  if (window.location.hash !== `#${ev.id}`) {
    history.replaceState(null, '', `#${ev.id}`);
  }

  // Glide 3D Camera
  if (!state.isOverview) {
    glideCameraTo(clamped, false, instantCamera);
  }
}

function setViewMode(overview, animateCam = true) {
  state.isOverview = overview;
  dom.btnViewMode.setAttribute('aria-pressed', String(overview));
  dom.btnViewMode.querySelector('.btn-label').textContent = overview ? 'Exhibit' : 'Overview';

  if (overview) {
    setSheetExpanded(false);
  }
  if (animateCam) {
    glideCameraTo(state.currentIndex, overview, false);
  }
}

function toggleTour() {
  if (state.isTouring) {
    stopTour();
  } else {
    state.isTouring = true;
    if (state.isOverview) setViewMode(false, true);
    updateTourUI();
    state.tourTimer = window.setInterval(() => {
      const next = (state.currentIndex + 1) % EVENTS.length;
      selectEvent(next);
    }, 6800);
  }
}

function stopTour() {
  if (!state.isTouring) return;
  state.isTouring = false;
  if (state.tourTimer) {
    clearInterval(state.tourTimer);
    state.tourTimer = null;
  }
  updateTourUI();
}

function updateTourUI() {
  dom.btnTour.setAttribute('aria-pressed', String(state.isTouring));
  dom.iconTourPlay.hidden = state.isTouring;
  dom.iconTourPause.hidden = !state.isTouring;
  dom.labelTour.textContent = state.isTouring ? 'Pause' : 'Tour';
}

function setSheetExpanded(expanded) {
  state.sheetExpanded = expanded;
  dom.detailPanel.classList.toggle('expanded', expanded);
  dom.sheetHandleBtn.setAttribute('aria-expanded', String(expanded));
  dom.sheetToggleText.textContent = expanded ? 'Hide Details' : 'Details & Reference Links';
}

function openModal(modalEl) {
  closeModals();
  modalEl.hidden = false;
}

function closeModals() {
  dom.modalIndex.hidden = true;
  dom.modalRefs.hidden = true;
}

function markInteracted() {
  if (state.hasInteracted) return;
  state.hasInteracted = true;
  dom.gestureHint.classList.add('hidden');
}

/* ==========================================================================
   Event Listeners (Touch, Scrubber, Sheet Swipe, Keyboard)
   ========================================================================== */
function bindEvents() {
  dom.btnViewMode.addEventListener('click', () => {
    stopTour();
    setViewMode(!state.isOverview, true);
  });

  dom.btnTour.addEventListener('click', toggleTour);
  dom.btnOpenIndex.addEventListener('click', () => openModal(dom.modalIndex));
  dom.btnOpenRefs.addEventListener('click', () => openModal(dom.modalRefs));

  dom.btnPrev.addEventListener('click', () => {
    stopTour();
    if (state.isOverview) setViewMode(false, false);
    selectEvent(state.currentIndex - 1);
  });

  dom.btnNext.addEventListener('click', () => {
    stopTour();
    if (state.isOverview) setViewMode(false, false);
    selectEvent(state.currentIndex + 1);
  });

  // Mobile Bottom Sheet Toggle & Vertical Swipe Gesture
  dom.sheetHandleBtn.addEventListener('click', () => {
    setSheetExpanded(!state.sheetExpanded);
  });

  let touchStartY = null;
  dom.detailPanel.addEventListener(
    'touchstart',
    (e) => {
      if (window.innerWidth > 860) return;
      if (e.target.closest('.detail-body')) return;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  dom.detailPanel.addEventListener(
    'touchend',
    (e) => {
      if (touchStartY === null) return;
      const dy = e.changedTouches[0].clientY - touchStartY;
      touchStartY = null;
      if (dy < -28) setSheetExpanded(true);
      else if (dy > 28) setSheetExpanded(false);
    },
    { passive: true }
  );

  // Scrubber Continuous Pointer Dragging (Desktop & Touch)
  let scrubbing = false;
  const scrubFromClientX = (clientX) => {
    const rect = dom.scrubberTrack.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const idx = Math.round(ratio * (EVENTS.length - 1));
    if (idx !== state.currentIndex) {
      if (state.isOverview) setViewMode(false, false);
      selectEvent(idx);
    }
  };

  dom.scrubberTrack.addEventListener('pointerdown', (e) => {
    scrubbing = true;
    stopTour();
    dom.scrubberTrack.setPointerCapture(e.pointerId);
    scrubFromClientX(e.clientX);
  });

  dom.scrubberTrack.addEventListener('pointermove', (e) => {
    if (!scrubbing) return;
    scrubFromClientX(e.clientX);
  });

  dom.scrubberTrack.addEventListener('pointerup', () => {
    scrubbing = false;
  });

  // Modal close handlers
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeModals);
  });

  [dom.modalIndex, dom.modalRefs].forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModals();
    });
  });

  // Keyboard Accessibility
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModals();
      return;
    }
    const modalOpen = !dom.modalIndex.hidden || !dom.modalRefs.hidden;
    if (modalOpen) return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stopTour();
      if (state.isOverview) setViewMode(false, false);
      selectEvent(state.currentIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stopTour();
      if (state.isOverview) setViewMode(false, false);
      selectEvent(state.currentIndex - 1);
    } else if (e.key.toLowerCase() === 'o') {
      stopTour();
      setViewMode(!state.isOverview, true);
    } else if (e.key === ' ') {
      if (document.activeElement?.tagName !== 'BUTTON' && document.activeElement?.tagName !== 'A') {
        e.preventDefault();
        toggleTour();
      }
    }
  });

  // Fade out hint gently after 7 seconds
  window.setTimeout(() => {
    markInteracted();
  }, 7000);
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
function boot() {
  buildStaticUI();
  bindEvents();

  const webglReady = initThree();

  // Check URL hash for direct milestone deep link
  const hashId = window.location.hash.replace('#', '');
  const initialIdx = EVENTS.findIndex((ev) => ev.id === hashId);
  selectEvent(initialIdx >= 0 ? initialIdx : 0, true);

  if (webglReady) {
    animate();
    requestAnimationFrame(() => {
      dom.loader.classList.add('done');
    });
  }
}

boot();
