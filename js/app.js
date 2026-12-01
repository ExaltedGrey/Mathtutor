import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ERAS, EVENTS, REFERENCE_GROUPS } from './data.js';
import { createPedestal, createExhibitModel } from './models.js';
import { LANE_META, getAliveInYear } from './people.js';
import { TimelineMapController } from './timelineMap.js';

/* ==========================================================================
   State
   ========================================================================== */
const eraMap = Object.fromEntries(ERAS.map((e) => [e.id, e]));
const state = {
  appMode: '3d', // '3d' | 'map'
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
  view3d: document.getElementById('view-3d'),
  mapView: document.getElementById('map-view'),
  tabMode3d: document.getElementById('tab-mode-3d'),
  tabModeMap: document.getElementById('tab-mode-map'),

  canvasContainer: document.getElementById('canvas-container'),
  webglFallback: document.getElementById('webgl-fallback'),
  hoverTooltip: document.getElementById('hover-tooltip'),
  gestureHint: document.getElementById('gesture-hint'),
  loader: document.getElementById('loader'),

  stagePrev: document.getElementById('stage-prev'),
  stageNext: document.getElementById('stage-next'),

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
  detailAliveSection: document.getElementById('detail-alive-section'),
  detailAliveChips: document.getElementById('detail-alive-chips'),
  btnDetailOpenMap: document.getElementById('btn-detail-open-map'),
  detailHighlights: document.getElementById('detail-highlights'),
  detailScriptures: document.getElementById('detail-scriptures'),
  detailArticles: document.getElementById('detail-articles'),

  eraStrip: document.getElementById('era-strip'),
  dockProgressFill: document.getElementById('dock-progress-fill'),
  btnPrev: document.getElementById('btn-prev'),
  btnNext: document.getElementById('btn-next'),
  milestoneStrip: document.getElementById('milestone-strip'),

  modalIndex: document.getElementById('modal-index'),
  indexSearchInput: document.getElementById('index-search-input'),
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

  ctx.fillStyle = 'rgba(14, 16, 21, 0.86)';
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  roundRect(ctx, 20, 20, 472, 88, 44);
  ctx.fill();
  ctx.stroke();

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
let mapController;
const exhibits = [];
const clickableTargets = [];
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();

const camTween = {
  active: false,
  startTime: 0,
  duration: 0.95,
  fromPos: new THREE.Vector3(),
  toPos: new THREE.Vector3(),
  fromTarget: new THREE.Vector3(),
  toTarget: new THREE.Vector3(),
};

const targetFogColor = new THREE.Color('#12100c');
const targetAccentColor = new THREE.Color('#d8a24a');

function computeMilestonePosition(index) {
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

  camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 380);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.85;
  controls.minDistance = 3.1;
  controls.maxDistance = 125;
  controls.maxPolarAngle = Math.PI * 0.62;
  controls.minPolarAngle = Math.PI * 0.14;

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

  buildStarfield();

  // Build Sweeping 3D "Stream of Time" Ribbon & All 21 Procedural Exhibits
  const curvePoints = EVENTS.map((ev) => computeMilestonePosition(ev.index));
  const streamCurve = new THREE.CatmullRomCurve3(curvePoints);

  const ribbonGeo = new THREE.TubeGeometry(streamCurve, 280, 0.075, 10, false);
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

  const auraGeo = new THREE.TubeGeometry(streamCurve, 240, 0.28, 10, false);
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0xd8a24a,
    transparent: true,
    opacity: 0.09,
    depthWrite: false,
  });
  const aura = new THREE.Mesh(auraGeo, auraMat);
  aura.position.y = -1.48;
  scene.add(aura);

  EVENTS.forEach((ev, idx) => {
    const era = eraMap[ev.era];
    const pos = curvePoints[idx];
    const exhibitGroup = new THREE.Group();
    exhibitGroup.position.copy(pos);

    const { group: pedestalGroup, ringMat } = createPedestal(era.color);
    exhibitGroup.add(pedestalGroup);

    const model = createExhibitModel(ev.modelType, era.color);
    exhibitGroup.add(model.meshGroup);

    const plaque = createDatePlaqueSprite(ev.shortDate, era.color);
    plaque.position.set(0, -1.98, 0.5);
    exhibitGroup.add(plaque);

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
    positions[i * 3 + 2] = 24 - Math.random() * 225;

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
    const midPos = exhibits[Math.floor(EVENTS.length / 2)].position;
    return {
      pos: new THREE.Vector3(isMobile ? 44 : 36, isMobile ? 38 : 28, midPos.z + (isMobile ? 58 : 48)),
      target: new THREE.Vector3(0, -1, midPos.z - 4),
    };
  }

  const ex = exhibits[index];
  const base = ex.position;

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
  controls.maxDistance = overview ? 145 : 14.5;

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
  camTween.duration = overview ? 1.15 : 0.88;
  camTween.active = true;
}

/* ==========================================================================
   Pointer Picking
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
    if (dist > 8) return;

    const hitIdx = raycastExhibit(e.clientX, e.clientY);
    if (hitIdx !== null) {
      stopTour();
      if (state.isOverview) setViewMode(false, false);
      selectEvent(hitIdx);
    }
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || state.appMode !== '3d') return;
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
  return hits.length > 0 ? hits[0].object.userData.eventIndex : null;
}

function onWindowResize() {
  if (!renderer || !camera) return;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
}

/* ==========================================================================
   Main Render Loop (Pauses automatically while browsing the 2D Overlap Map)
   ========================================================================== */
let prevTime = performance.now() / 1000;

function animate() {
  requestAnimationFrame(animate);
  const now = performance.now() / 1000;
  const dt = Math.min(now - prevTime, 0.05);
  prevTime = now;

  if (state.appMode !== '3d') return;

  if (camTween.active) {
    const elapsed = (now - camTween.startTime) / camTween.duration;
    const t = Math.min(elapsed, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    camera.position.lerpVectors(camTween.fromPos, camTween.toPos, ease);
    controls.target.lerpVectors(camTween.fromTarget, camTween.toTarget, ease);
    if (t >= 1) camTween.active = false;
  } else if (state.isTouring && !state.isOverview && !state.reducedMotion) {
    const exPos = exhibits[state.currentIndex].position;
    const rel = camera.position.clone().sub(exPos);
    const angle = dt * 0.16;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    camera.position.set(exPos.x + (rel.x * cos - rel.z * sin), camera.position.y, exPos.z + (rel.x * sin + rel.z * cos));
  }

  controls.update();

  scene.fog.color.lerp(targetFogColor, dt * 2.4);
  scene.background.lerp(targetFogColor, dt * 2.4);
  activeSpotLight.color.lerp(targetAccentColor, dt * 3.0);

  const activeEx = exhibits[state.currentIndex];
  if (activeEx) {
    activeSpotLight.position.lerp(
      new THREE.Vector3(activeEx.position.x, activeEx.position.y + 3.2, activeEx.position.z + 2.4),
      dt * 4.5
    );
  }

  exhibits.forEach((ex, i) => {
    const isActive = i === state.currentIndex;
    if (!state.reducedMotion) {
      ex.model.animate(now + i * 0.6, dt, isActive);
    }
    const desiredScale = isActive && !state.isOverview ? 1.07 : state.isOverview ? 1.02 : 0.92;
    const cur = ex.model.meshGroup.scale.x;
    ex.model.meshGroup.scale.setScalar(cur + (desiredScale - cur) * Math.min(dt * 5, 1));
    ex.ringMat.emissiveIntensity = isActive ? 1.25 : 0.4;
    ex.plaque.material.opacity = state.isOverview ? 0.92 : isActive ? 0.95 : 0.42;
  });

  if (starfield && !state.reducedMotion) {
    starfield.rotation.z = Math.sin(now * 0.03) * 0.035;
  }

  renderer.render(scene, camera);
}

/* ==========================================================================
   Primary Mode Switcher (3D Timeline <-> Kings, Judges & Lifespans Map)
   ========================================================================== */
function setAppMode(mode, mapOptions = null) {
  state.appMode = mode;
  const isMap = mode === 'map';

  document.body.classList.toggle('mode-map', isMap);
  dom.view3d.hidden = isMap;
  dom.mapView.hidden = !isMap;

  dom.tabMode3d.classList.toggle('active', !isMap);
  dom.tabMode3d.setAttribute('aria-selected', String(!isMap));
  dom.tabModeMap.classList.toggle('active', isMap);
  dom.tabModeMap.setAttribute('aria-selected', String(isMap));

  if (isMap) {
    stopTour();
    dom.hoverTooltip.classList.remove('visible');
    if (mapOptions && mapController) {
      if (mapOptions.personId) {
        mapController.focusPerson(mapOptions.personId);
      } else if (mapOptions.chapter) {
        mapController.selectChapter(mapOptions.chapter, mapOptions.year ?? null);
      }
    }
    history.replaceState(null, '', `#map-${mapController?.activeChapterId || 'divided'}`);
  } else {
    onWindowResize();
    const ev = EVENTS[state.currentIndex];
    if (ev) history.replaceState(null, '', `#${ev.id}`);
  }
}

/* ==========================================================================
   UI Rendering & Easy Navigation Controls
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

  // 2. Scrollable Milestone Filmstrip Pills
  dom.milestoneStrip.innerHTML = '';
  EVENTS.forEach((ev, idx) => {
    const era = eraMap[ev.era];
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'ms-pill';
    pill.role = 'option';
    pill.dataset.idx = String(idx);
    pill.style.setProperty('--pill-accent', era.color);
    pill.innerHTML = `
      <span class="ms-pill-date">${String(idx + 1).padStart(2, '0')} · ${ev.shortDate}</span>
      <span class="ms-pill-title">${ev.title}</span>
    `;
    pill.addEventListener('click', () => {
      stopTour();
      if (state.isOverview) setViewMode(false, false);
      selectEvent(idx);
    });
    dom.milestoneStrip.appendChild(pill);
  });

  // 3. Searchable Milestones Modal
  renderIndexModalList('');

  // 4. Full Reference Library Modal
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

function renderIndexModalList(filterText = '') {
  const q = filterText.trim().toLowerCase();
  dom.indexList.innerHTML = '';

  ERAS.forEach((era) => {
    const eraEvents = EVENTS.filter((ev) => {
      if (ev.era !== era.id) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.date.toLowerCase().includes(q) ||
        ev.subtitle.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q)
      );
    });

    if (eraEvents.length === 0) return;

    const section = document.createElement('section');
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
      item.classList.toggle('current', ev.index === state.currentIndex);
      item.dataset.idx = String(ev.index);
      item.innerHTML = `
        <span class="index-item-date">${String(ev.index + 1).padStart(2, '0')} · ${ev.date}</span>
        <span class="index-item-title">${ev.title}</span>
      `;
      item.addEventListener('click', () => {
        closeModals();
        stopTour();
        if (state.appMode !== '3d') setAppMode('3d');
        if (state.isOverview) setViewMode(false, false);
        selectEvent(ev.index);
      });
      grid.appendChild(item);
    });
    dom.indexList.appendChild(section);
  });

  if (dom.indexList.children.length === 0) {
    dom.indexList.innerHTML = `<p class="insp-empty">No milestones match “${filterText}”.</p>`;
  }
}

function selectEvent(index, instantCamera = false) {
  const clamped = Math.max(0, Math.min(EVENTS.length - 1, index));
  state.currentIndex = clamped;

  const ev = EVENTS[clamped];
  const era = eraMap[ev.era];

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

  // Populate "Alive / Serving Around This Time" preview chips when milestone has focusYear
  if (typeof ev.focusYear === 'number') {
    const aliveNow = getAliveInYear(ev.focusYear).slice(0, 7);
    if (aliveNow.length > 0) {
      dom.detailAliveSection.hidden = false;
      dom.detailAliveChips.innerHTML = aliveNow
        .map((p) => {
          const lane = LANE_META[p.lane];
          return `
            <button type="button" class="alive-mini-chip" data-open-person="${p.id}">
              <span class="era-dot" style="background:${lane.color}"></span>
              <span>${p.name}</span>
            </button>
          `;
        })
        .join('');

      dom.detailAliveChips.querySelectorAll('[data-open-person]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setAppMode('map', { personId: btn.dataset.openPerson });
        });
      });
    } else {
      dom.detailAliveSection.hidden = true;
    }
  } else {
    dom.detailAliveSection.hidden = true;
  }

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

  const bodyEl = document.getElementById('detail-body');
  if (bodyEl) bodyEl.scrollTop = 0;

  // Update Era Strip
  dom.eraStrip.querySelectorAll('.era-btn').forEach((btn) => {
    const active = btn.dataset.era === ev.era;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
    if (active) {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  });

  // Update Thin Progress Bar & Milestone Pill Filmstrip
  const pct = ((clamped + 1) / EVENTS.length) * 100;
  dom.dockProgressFill.style.width = `${pct}%`;

  dom.milestoneStrip.querySelectorAll('.ms-pill').forEach((pill, i) => {
    const active = i === clamped;
    pill.classList.toggle('active', active);
    pill.setAttribute('aria-selected', String(active));
    if (active) {
      pill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  });

  // Sync Index Modal current highlight
  dom.indexList.querySelectorAll('.index-item').forEach((item) => {
    item.classList.toggle('current', Number(item.dataset.idx) === clamped);
  });

  // Prev / Next disabled states (both Dock & Floating Stage Arrows)
  const atStart = clamped === 0;
  const atEnd = clamped === EVENTS.length - 1;
  dom.btnPrev.disabled = atStart;
  dom.btnNext.disabled = atEnd;
  dom.stagePrev.disabled = atStart;
  dom.stageNext.disabled = atEnd;

  if (state.appMode === '3d' && window.location.hash !== `#${ev.id}`) {
    history.replaceState(null, '', `#${ev.id}`);
  }

  if (!state.isOverview) {
    glideCameraTo(clamped, false, instantCamera);
  }
}

function stepMilestone(delta) {
  stopTour();
  if (state.isOverview) setViewMode(false, false);
  selectEvent(state.currentIndex + delta);
}

function setViewMode(overview, animateCam = true) {
  state.isOverview = overview;
  dom.btnViewMode.setAttribute('aria-pressed', String(overview));
  dom.btnViewMode.querySelector('.btn-label').textContent = overview ? 'Exhibit' : 'Overview';

  if (overview) setSheetExpanded(false);
  if (animateCam) glideCameraTo(state.currentIndex, overview, false);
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
  dom.sheetToggleText.textContent = expanded ? 'Hide Details' : 'Tap for Notes, People & Links';
}

function openModal(modalEl) {
  closeModals();
  modalEl.hidden = false;
  if (modalEl === dom.modalIndex) {
    dom.indexSearchInput.value = '';
    renderIndexModalList('');
  }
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
   Event Listeners
   ========================================================================== */
function bindEvents() {
  // Primary Mode Switcher
  dom.tabMode3d.addEventListener('click', () => setAppMode('3d'));
  dom.tabModeMap.addEventListener('click', () => {
    const ev = EVENTS[state.currentIndex];
    if (ev?.mapChapter) {
      setAppMode('map', { chapter: ev.mapChapter, year: ev.focusYear });
    } else {
      setAppMode('map');
    }
  });

  // Inline "Overlap Map →" button inside 3D Detail Panel
  dom.btnDetailOpenMap.addEventListener('click', () => {
    const ev = EVENTS[state.currentIndex];
    setAppMode('map', {
      chapter: ev?.mapChapter || 'divided',
      year: ev?.focusYear ?? -746,
    });
  });

  dom.btnViewMode.addEventListener('click', () => {
    stopTour();
    setViewMode(!state.isOverview, true);
  });

  dom.btnTour.addEventListener('click', toggleTour);
  dom.btnOpenIndex.addEventListener('click', () => openModal(dom.modalIndex));
  dom.btnOpenRefs.addEventListener('click', () => openModal(dom.modalRefs));

  dom.btnPrev.addEventListener('click', () => stepMilestone(-1));
  dom.btnNext.addEventListener('click', () => stepMilestone(1));
  dom.stagePrev.addEventListener('click', () => stepMilestone(-1));
  dom.stageNext.addEventListener('click', () => stepMilestone(1));

  // Search filter in Milestones Modal
  dom.indexSearchInput.addEventListener('input', (e) => {
    renderIndexModalList(e.target.value);
  });

  // Mobile Bottom Sheet Toggle (both handle and header) & Swipe
  dom.sheetHandleBtn.addEventListener('click', () => {
    setSheetExpanded(!state.sheetExpanded);
  });

  dom.detailPanel.querySelector('.detail-header')?.addEventListener('click', () => {
    if (window.innerWidth <= 860) {
      setSheetExpanded(!state.sheetExpanded);
    }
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

  // Modal Close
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
    const typing = document.activeElement?.tagName === 'INPUT';
    if (modalOpen || typing) return;

    if (state.appMode === '3d') {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepMilestone(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepMilestone(-1);
      } else if (e.key.toLowerCase() === 'o') {
        stopTour();
        setViewMode(!state.isOverview, true);
      } else if (e.key === ' ') {
        if (document.activeElement?.tagName !== 'BUTTON' && document.activeElement?.tagName !== 'A') {
          e.preventDefault();
          toggleTour();
        }
      }
    }
  });

  window.setTimeout(() => {
    markInteracted();
  }, 7500);
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
function boot() {
  buildStaticUI();
  bindEvents();

  mapController = new TimelineMapController({
    onJumpTo3D(milestoneId) {
      const idx = EVENTS.findIndex((ev) => ev.id === milestoneId);
      setAppMode('3d');
      if (idx >= 0) {
        if (state.isOverview) setViewMode(false, false);
        selectEvent(idx);
      }
    },
  });

  const webglReady = initThree();

  // Support deep links to either a 3D milestone (#judges, #divided) or Overlap Map (#map-divided)
  const rawHash = window.location.hash.replace('#', '');
  if (rawHash.startsWith('map')) {
    const ch = rawHash.split('-')[1] || 'divided';
    selectEvent(0, true);
    setAppMode('map', { chapter: ch });
  } else {
    const initialIdx = EVENTS.findIndex((ev) => ev.id === rawHash);
    selectEvent(initialIdx >= 0 ? initialIdx : 0, true);
  }

  if (webglReady) {
    animate();
  }
  dom.loader.classList.add('done');
}

boot();
