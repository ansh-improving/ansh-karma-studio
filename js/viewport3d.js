/**
 * Ansh Studio — Interactive Three.js WebGL Hero Viewport
 * Single-context renderer with low-memory studio reflections, OrbitControls,
 * Final PBR vs. Wireframe Mesh toggle, GSAP camera presets, and PNG fallback.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';

const CAMERA_PRESETS = {
  hero: { pos: [-3.35, 1.38, -3.75], target: [0, 0.50, 0] },
  front: { pos: [0.35, 0.74, -4.35], target: [0, 0.45, -0.25] },
  side: { pos: [-4.95, 1.05, 0.15], target: [0, 0.52, 0] },
  rear: { pos: [3.15, 1.48, 3.65], target: [0, 0.56, 0.2] },
};

function createContactShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
  grad.addColorStop(0, 'rgba(4, 9, 20, 0.88)');
  grad.addColorStop(0.55, 'rgba(6, 13, 28, 0.52)');
  grad.addColorStop(1, 'rgba(6, 13, 28, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function initHeroViewport() {
  const stage = document.getElementById('hero-viewport-stage');
  const canvas = document.getElementById('hero-webgl-canvas');
  const loaderEl = document.getElementById('viewport-loader');
  const loaderBar = document.getElementById('viewport-loader-bar');
  const fallbackEl = document.getElementById('viewport-fallback');
  const fallbackWireImg = document.getElementById('fallback-wire-img');
  const renderBtn = document.getElementById('mode-render-btn');
  const wireBtn = document.getElementById('mode-wireframe-btn');
  const captionEl = document.getElementById('viewport-caption');
  const presetBtns = document.querySelectorAll('[data-cam-preset]');

  if (!stage || !canvas) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let webglAvailable = true;
  let renderer;
  let currentMode = 'render';

  function activateFallback(reason) {
    webglAvailable = false;
    if (loaderEl) loaderEl.classList.add('is-done');
    canvas.classList.add('hidden');
    if (fallbackEl) fallbackEl.classList.remove('hidden');
    if (captionEl) captionEl.textContent = reason || 'CYCLES PATH TRACED · 2048 SAMPLES';
  }

  function setModeButtons(mode) {
    currentMode = mode;
    const isWire = mode === 'wireframe';

    if (renderBtn && wireBtn) {
      renderBtn.classList.toggle('is-active', !isWire);
      renderBtn.setAttribute('aria-pressed', String(!isWire));
      wireBtn.classList.toggle('is-active', isWire);
      wireBtn.setAttribute('aria-pressed', String(isWire));
    }

    if (!webglAvailable && fallbackWireImg) {
      fallbackWireImg.classList.toggle('is-visible', isWire);
      if (captionEl) {
        captionEl.textContent = isWire
          ? 'BLENDER VIEWPORT · TOPOLOGY & CAMERA RIG'
          : 'CYCLES PATH TRACED · 2048 SAMPLES';
      }
    }
  }

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    activateFallback();
    bindModeButtonsOnly();
    return;
  }

  if (!renderer || !renderer.getContext()) {
    activateFallback();
    bindModeButtonsOnly();
    return;
  }

  function bindModeButtonsOnly() {
    renderBtn?.addEventListener('click', () => setModeButtons('render'));
    wireBtn?.addEventListener('click', () => setModeButtons('wireframe'));
  }

  // Cap DPR to 1.5 to keep Intel UHD frame rates responsive
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  // Lightweight procedural studio IBL environment
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.85;
  roomEnv.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(36, 16 / 10, 0.1, 60);
  camera.position.set(...CAMERA_PRESETS.hero.pos);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(...CAMERA_PRESETS.hero.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 2.6;
  controls.maxDistance = 8.4;
  controls.minPolarAngle = 0.22;
  controls.maxPolarAngle = Math.PI / 2 - 0.035;
  controls.autoRotate = !prefersReducedMotion;
  controls.autoRotateSpeed = 0.55;

  let idleTimer = null;
  controls.addEventListener('start', () => {
    controls.autoRotate = false;
    if (idleTimer) clearTimeout(idleTimer);
  });
  controls.addEventListener('end', () => {
    if (prefersReducedMotion) return;
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      controls.autoRotate = true;
    }, 3500);
  });

  // Studio Three-Point Automotive Lighting (Cream Key + Coral & Warm Cream Rim)
  const keyLight = new THREE.DirectionalLight('#FFF6E3', 1.75);
  keyLight.position.set(-2.5, 5.5, -3.0);
  scene.add(keyLight);

  const coralRim = new THREE.DirectionalLight('#FF8474', 2.2);
  coralRim.position.set(-5.0, 2.2, 2.5);
  scene.add(coralRim);

  const creamRim = new THREE.DirectionalLight('#EFE0C2', 1.85);
  creamRim.position.set(4.8, 2.4, -2.0);
  scene.add(creamRim);

  const fillHemi = new THREE.HemisphereLight('#DCE4F5', '#0B152C', 0.48);
  scene.add(fillHemi);

  // Studio floor disc + subtle polar telemetry ring
  const floorGeo = new THREE.CircleGeometry(7.5, 64);
  const floorMat = new THREE.MeshStandardMaterial({
    color: '#081124',
    roughness: 0.36,
    metalness: 0.45,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -0.002;
  scene.add(floorMesh);

  const gridHelper = new THREE.PolarGridHelper(4.2, 12, 6, 64, 0x263E70, 0x16264A);
  gridHelper.position.y = 0.001;
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.42;
  scene.add(gridHelper);

  const wireGridHelper = new THREE.PolarGridHelper(4.2, 12, 6, 64, 0xFF8474, 0xA84B40);
  wireGridHelper.position.y = 0.001;
  wireGridHelper.material.transparent = true;
  wireGridHelper.material.opacity = 0.5;
  wireGridHelper.visible = false;
  scene.add(wireGridHelper);

  const shadowTex = createContactShadowTexture();
  const shadowGeo = new THREE.PlaneGeometry(3.2, 5.4);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.002;
  scene.add(shadowPlane);

  // Store mesh materials for instant Final Render <-> Wireframe Mesh switching
  const meshEntries = [];
  const clayBodyMat = new THREE.MeshStandardMaterial({
    color: '#0E1B36',
    roughness: 0.72,
    metalness: 0.12,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const wireOverlayMat = new THREE.MeshBasicMaterial({
    color: '#FF8474',
    wireframe: true,
    transparent: true,
    opacity: 0.42,
  });

  let wireframeBuilt = false;
  function ensureWireframeOverlays() {
    if (wireframeBuilt) return;
    for (const entry of meshEntries) {
      const wireCopy = new THREE.Mesh(entry.mesh.geometry, wireOverlayMat);
      wireCopy.name = `${entry.mesh.name}_wire`;
      wireCopy.visible = false;
      wireCopy.raycast = () => {};
      entry.mesh.add(wireCopy);
      entry.wireMesh = wireCopy;
    }
    wireframeBuilt = true;
  }

  function applyViewportMode(mode) {
    setModeButtons(mode);
    if (!webglAvailable) return;

    const isWire = mode === 'wireframe';
    if (isWire) ensureWireframeOverlays();

    for (const entry of meshEntries) {
      entry.mesh.material = isWire ? clayBodyMat : entry.originalMaterial;
      if (entry.wireMesh) {
        entry.wireMesh.visible = isWire;
      }
    }

    gridHelper.visible = !isWire;
    wireGridHelper.visible = isWire;

    if (captionEl) {
      captionEl.textContent = isWire
        ? 'BLENDER TOPOLOGY · INTERACTIVE WIREFRAME'
        : 'WEBGL PBR · REALTIME STUDIO RIG';
    }
  }

  renderBtn?.addEventListener('click', () => applyViewportMode('render'));
  wireBtn?.addEventListener('click', () => applyViewportMode('wireframe'));

  // Camera Preset Buttons (GSAP smooth camera tween)
  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.camPreset;
      const preset = CAMERA_PRESETS[key];
      if (!preset) return;

      presetBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      controls.autoRotate = false;
      if (idleTimer) clearTimeout(idleTimer);

      const dur = prefersReducedMotion ? 0 : 0.75;
      gsap.to(camera.position, {
        x: preset.pos[0],
        y: preset.pos[1],
        z: preset.pos[2],
        duration: dur,
        ease: 'power3.out',
      });
      gsap.to(controls.target, {
        x: preset.target[0],
        y: preset.target[1],
        z: preset.target[2],
        duration: dur,
        ease: 'power3.out',
        onComplete: () => {
          if (!prefersReducedMotion) {
            idleTimer = setTimeout(() => {
              controls.autoRotate = true;
            }, 3500);
          }
        },
      });
    });
  });

  // Load Draco-compressed McLaren P1 GTR GLB
  const gltfLoader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.174.0/examples/jsm/libs/draco/gltf/');
  gltfLoader.setDRACOLoader(dracoLoader);

  gltfLoader.load(
    './assets/models/mclaren_p1_gtr.glb',
    (gltf) => {
      const car = gltf.scene;

      // Center horizontally on X/Z and rest wheels cleanly on y = 0
      const box = new THREE.Box3().setFromObject(car);
      const center = box.getCenter(new THREE.Vector3());
      car.position.x -= center.x;
      car.position.z -= center.z;
      car.position.y -= box.min.y;

      car.traverse((child) => {
        if (child.isMesh) {
          meshEntries.push({
            mesh: child,
            originalMaterial: child.material,
            wireMesh: null,
          });
        }
      });

      scene.add(car);
      dracoLoader.dispose();

      if (loaderBar) loaderBar.style.width = '100%';
      if (loaderEl) loaderEl.classList.add('is-done');
      if (currentMode === 'wireframe') applyViewportMode('wireframe');
    },
    (xhr) => {
      if (loaderBar && xhr.total > 0) {
        const pct = Math.min(95, Math.round((xhr.loaded / xhr.total) * 100));
        loaderBar.style.width = `${Math.max(20, pct)}%`;
      }
    },
    () => {
      dracoLoader.dispose();
      activateFallback();
    },
  );

  // Responsive resizing via ResizeObserver
  function updateSize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (width <= 0 || height <= 0) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  updateSize();
  const resizeObserver = new ResizeObserver(updateSize);
  resizeObserver.observe(stage);

  // Pause RAF render loop when viewport is off-screen to spare CPU/GPU
  let isVisible = true;
  let rafId = null;

  function renderFrame() {
    rafId = null;
    if (!isVisible || !webglAvailable) return;
    controls.update();
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(renderFrame);
  }

  function startLoop() {
    if (rafId === null && isVisible && webglAvailable) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible) {
        startLoop();
      } else if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    { threshold: 0.05 },
  );
  intersectionObserver.observe(stage);

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    activateFallback();
  });

  startLoop();
}
