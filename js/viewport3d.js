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
import { t } from './i18n.js';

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
  const modeBtn = document.getElementById('viewport-mode-btn');
  const modeLabelEl = modeBtn?.querySelector('.viewport-mode-label');
  const presetBtns = document.querySelectorAll('[data-cam-preset]');

  if (!stage || !canvas) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let webglAvailable = true;
  let renderer;
  let envTarget = null;
  let rtBase = null;
  let rtReveal = null;
  let idleTimer = null;
  let resizeObserver = null;
  let intersectionObserver = null;
  let onVisibilityChange = null;
  let isVisible = true;
  let rafId = null;
  let currentMode = 'wireframe';

  const spotState = {
    hovering: false,
    x: 0,
    y: 0,
    u: 0.5,
    v: 0.5,
    mix: 0,
    targetMix: 0,
    radiusPx: 185,
  };

  let introCancelled = false;
  let introActive = false;
  let introStarted = false;
  let introStartTime = 0;
  let carLoaded = false;
  let pageRevealed = !document.documentElement.classList.contains('is-page-loading');

  function cancelIntroSweep() {
    introCancelled = true;
    introActive = false;
  }

  function maybeStartIntroSweep() {
    if (introStarted || introCancelled || prefersReducedMotion || !carLoaded || !pageRevealed) return;
    introStarted = true;
    window.setTimeout(() => {
      if (introCancelled || spotState.hovering || currentMode !== 'wireframe') return;
      introActive = true;
      introStartTime = performance.now();
    }, 320);
  }

  window.addEventListener(
    'ansh:studio-ready',
    () => {
      pageRevealed = true;
      maybeStartIntroSweep();
    },
    { once: true },
  );

  function syncSpotlightUI() {
    const isWireBase = currentMode === 'wireframe';
    if (modeBtn) {
      modeBtn.classList.toggle('is-render', !isWireBase);
      modeBtn.setAttribute('aria-pressed', String(!isWireBase));
      modeBtn.setAttribute('aria-label', isWireBase ? t('hero.switchToRender') : t('hero.switchToWire'));
      if (modeLabelEl) {
        modeLabelEl.textContent = isWireBase ? t('hero.modeWire') : t('hero.modeFinal');
      }
    }
    if (!webglAvailable && fallbackEl && fallbackWireImg) {
      fallbackEl.classList.toggle('is-wire-base', isWireBase);
      fallbackEl.classList.toggle('has-spotlight', spotState.hovering);
      fallbackWireImg.classList.toggle('is-visible', isWireBase);
    }
  }

  window.addEventListener('ansh:lang-change', syncSpotlightUI);

  function bindSpotlightEvents(onModeToggle) {
    const updatePointer = (e) => {
      if (e.pointerType === 'touch') return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      spotState.x = THREE.MathUtils.clamp(e.clientX - rect.left, 0, rect.width);
      spotState.y = THREE.MathUtils.clamp(e.clientY - rect.top, 0, rect.height);
      spotState.u = spotState.x / rect.width;
      spotState.v = 1 - spotState.y / rect.height;
      spotState.hovering = true;
      spotState.targetMix = 1;
      if (!webglAvailable && fallbackEl) {
        fallbackEl.style.setProperty('--spot-x', `${spotState.x}px`);
        fallbackEl.style.setProperty('--spot-y', `${spotState.y}px`);
        fallbackEl.style.setProperty('--spot-r', `${spotState.radiusPx}px`);
      }
      syncSpotlightUI();
    };

    stage.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      cancelIntroSweep();
      updatePointer(e);
    });
    stage.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      cancelIntroSweep();
      updatePointer(e);
    });
    stage.addEventListener('pointerleave', () => {
      spotState.hovering = false;
      spotState.targetMix = 0;
      syncSpotlightUI();
    });

    stage.addEventListener('dblclick', () => {
      cancelIntroSweep();
      const next = currentMode === 'render' ? 'wireframe' : 'render';
      onModeToggle(next);
    });

    if (modeBtn && modeBtn.dataset.bound !== '1') {
      modeBtn.dataset.bound = '1';
      modeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        cancelIntroSweep();
        const next = currentMode === 'render' ? 'wireframe' : 'render';
        onModeToggle(next);
      });
    }
  }

  function activateFallback() {
    webglAvailable = false;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    if (onVisibilityChange) {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      onVisibilityChange = null;
    }
    rtBase?.dispose();
    rtReveal?.dispose();
    envTarget?.dispose();
    rtBase = null;
    rtReveal = null;
    envTarget = null;
    if (loaderEl) loaderEl.classList.add('is-done');
    canvas.classList.add('hidden');
    if (fallbackEl) fallbackEl.classList.remove('hidden');
    syncSpotlightUI();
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
    bindSpotlightEvents((next) => {
      currentMode = next;
      syncSpotlightUI();
    });
    return;
  }

  if (!renderer || !renderer.getContext()) {
    activateFallback();
    bindSpotlightEvents((next) => {
      currentMode = next;
      syncSpotlightUI();
    });
    return;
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
  envTarget = pmrem.fromScene(roomEnv, 0.04);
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

  // Keep touch scrolling smooth (pan-y): horizontal swipes orbit, vertical swipes scroll page
  canvas.style.touchAction = 'pan-y';
  let activeCamTween = null;
  let activeTouchId = null;
  let touchMode = 'idle';
  let touchStartX = 0;
  let touchStartY = 0;
  let touchLastX = 0;
  const touchOffsetVec = new THREE.Vector3();
  const touchSph = new THREE.Spherical();

  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType !== 'touch') {
        controls.enableZoom = true;
        return;
      }
      controls.enableZoom = false;
      e.stopImmediatePropagation();
      if (activeTouchId === null) {
        activeTouchId = e.pointerId;
        touchMode = 'pending';
        touchStartX = e.clientX;
        touchStartY = e.clientY;
        touchLastX = e.clientX;
      }
    },
    { capture: true },
  );

  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'touch') return;
      e.stopImmediatePropagation();
      if (e.pointerId !== activeTouchId) return;
      const dx = e.clientX - touchStartX;
      const dy = e.clientY - touchStartY;
      if (touchMode === 'pending') {
        if (Math.hypot(dx, dy) < 6) return;
        touchMode = Math.abs(dx) >= Math.abs(dy) * 0.9 ? 'orbit' : 'scroll';
        if (touchMode === 'orbit') {
          cancelIntroSweep();
          if (activeCamTween) {
            activeCamTween.kill();
            activeCamTween = null;
          }
          controls.autoRotate = false;
          if (idleTimer) clearTimeout(idleTimer);
        }
      }
      if (touchMode === 'orbit') {
        const deltaX = e.clientX - touchLastX;
        touchLastX = e.clientX;
        const stageW = Math.max(stage.clientWidth, 1);
        touchOffsetVec.copy(camera.position).sub(controls.target);
        touchSph.setFromVector3(touchOffsetVec);
        touchSph.theta -= (deltaX / stageW) * Math.PI * 1.45;
        touchOffsetVec.setFromSpherical(touchSph);
        camera.position.copy(controls.target).add(touchOffsetVec);
        camera.lookAt(controls.target);
      }
    },
    { capture: true },
  );

  const endTouchGesture = (e) => {
    if (e.pointerType !== 'touch') return;
    e.stopImmediatePropagation();
    if (e.pointerId !== activeTouchId) return;
    const wasOrbit = touchMode === 'orbit';
    activeTouchId = null;
    touchMode = 'idle';
    if (wasOrbit && !prefersReducedMotion) {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        controls.autoRotate = true;
      }, 3500);
    }
  };
  canvas.addEventListener('pointerup', endTouchGesture, { capture: true });
  canvas.addEventListener('pointercancel', endTouchGesture, { capture: true });

  controls.addEventListener('start', () => {
    if (activeCamTween) {
      activeCamTween.kill();
      activeCamTween = null;
    }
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

  const renderBgColor = new THREE.Color('#0B152C');
  const wireBgColor = new THREE.Color('#3B3D41');
  scene.background = wireBgColor;

  // Studio floor disc + polar grid (render) and Blender grey grid + X/Y axes (wireframe)
  const floorGeo = new THREE.CircleGeometry(10, 64);
  const floorMat = new THREE.MeshStandardMaterial({
    color: '#3F4145',
    roughness: 0.92,
    metalness: 0.0,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -0.002;
  scene.add(floorMesh);

  const gridHelper = new THREE.PolarGridHelper(4.2, 12, 6, 64, 0x263E70, 0x16264A);
  gridHelper.position.y = 0.001;
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.42;
  gridHelper.visible = false;
  scene.add(gridHelper);

  const wireGridHelper = new THREE.GridHelper(16, 20, 0x1E2023, 0x27292D);
  wireGridHelper.position.y = 0.001;
  scene.add(wireGridHelper);

  // Blender-style red X & green Y axis lines on wireframe floor
  const axisGroup = new THREE.Group();
  const xAxisGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-8, 0.003, 0),
    new THREE.Vector3(8, 0.003, 0),
  ]);
  const zAxisGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0.003, -8),
    new THREE.Vector3(0, 0.003, 8),
  ]);
  axisGroup.add(
    new THREE.Line(xAxisGeo, new THREE.LineBasicMaterial({ color: '#B23B43', transparent: true, opacity: 0.85 })),
    new THREE.Line(zAxisGeo, new THREE.LineBasicMaterial({ color: '#4E8F3B', transparent: true, opacity: 0.85 })),
  );
  scene.add(axisGroup);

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

  // Store mesh materials for instant Black Wireframe <-> Final PBR switching
  const meshEntries = [];
  const clayBodyMat = new THREE.MeshStandardMaterial({
    color: '#34363A',
    roughness: 0.9,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const wireOverlayMat = new THREE.MeshBasicMaterial({
    color: '#050608',
    wireframe: true,
    transparent: true,
    opacity: 0.92,
  });

  let wireframeBuilt = false;
  function ensureWireframeOverlays() {
    if (wireframeBuilt) return;
    for (const entry of meshEntries) {
      const wireCopy = new THREE.Mesh(entry.mesh.geometry, wireOverlayMat);
      wireCopy.name = `${entry.mesh.name}_wire`;
      wireCopy.visible = false;
      wireCopy.raycast = () => { };
      entry.mesh.add(wireCopy);
      entry.wireMesh = wireCopy;
    }
    wireframeBuilt = true;
  }

  function applyScenePass(mode) {
    const isWire = mode === 'wireframe';
    if (isWire) ensureWireframeOverlays();

    for (const entry of meshEntries) {
      entry.mesh.material = isWire ? clayBodyMat : entry.originalMaterial;
      if (entry.wireMesh) {
        entry.wireMesh.visible = isWire;
      }
    }

    scene.background = isWire ? wireBgColor : renderBgColor;
    floorMat.color.set(isWire ? '#3F4145' : '#081124');
    floorMat.roughness = isWire ? 0.92 : 0.36;
    floorMat.metalness = isWire ? 0.0 : 0.45;
    gridHelper.visible = !isWire;
    wireGridHelper.visible = isWire;
    axisGroup.visible = isWire;
    shadowPlane.visible = !isWire;
  }

  function applyViewportMode(mode) {
    currentMode = mode;
    syncSpotlightUI();
    if (!webglAvailable) return;
    applyScenePass(mode);
  }

  bindSpotlightEvents(applyViewportMode);

  // Camera Preset Buttons (GSAP smooth spherical orbital arc)
  const startTargetVec = new THREE.Vector3();
  const endTargetVec = new THREE.Vector3();
  const startOffsetVec = new THREE.Vector3();
  const endOffsetVec = new THREE.Vector3();
  const workOffsetVec = new THREE.Vector3();
  const startSph = new THREE.Spherical();
  const endSph = new THREE.Spherical();
  const workSph = new THREE.Spherical();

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
      if (activeCamTween) {
        activeCamTween.kill();
        activeCamTween = null;
      }

      endTargetVec.set(...preset.target);

      if (prefersReducedMotion) {
        controls.target.copy(endTargetVec);
        camera.position.set(...preset.pos);
        controls.update();
        return;
      }

      startTargetVec.copy(controls.target);
      startOffsetVec.copy(camera.position).sub(startTargetVec);
      endOffsetVec.set(...preset.pos).sub(endTargetVec);

      startSph.setFromVector3(startOffsetVec);
      endSph.setFromVector3(endOffsetVec);

      let deltaTheta = endSph.theta - startSph.theta;
      while (deltaTheta > Math.PI) deltaTheta -= Math.PI * 2;
      while (deltaTheta < -Math.PI) deltaTheta += Math.PI * 2;

      const tweenState = { t: 0 };
      activeCamTween = gsap.to(tweenState, {
        t: 1,
        duration: 0.65,
        ease: 'power2.inOut',
        onUpdate: () => {
          const k = tweenState.t;
          controls.target.lerpVectors(startTargetVec, endTargetVec, k);
          workSph.set(
            THREE.MathUtils.lerp(startSph.radius, endSph.radius, k),
            THREE.MathUtils.lerp(startSph.phi, endSph.phi, k),
            startSph.theta + deltaTheta * k,
          );
          workOffsetVec.setFromSpherical(workSph);
          camera.position.copy(controls.target).add(workOffsetVec);
        },
        onComplete: () => {
          activeCamTween = null;
          idleTimer = setTimeout(() => {
            controls.autoRotate = true;
          }, 3500);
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
      carLoaded = true;
      maybeStartIntroSweep();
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

  // Spotlight compositor render targets & shader (renders 2 passes only while hovering)
  const supportsHalfFloatFbo =
    renderer.extensions.has('EXT_color_buffer_half_float') ||
    renderer.extensions.has('EXT_color_buffer_float');
  const rtParams = {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    type: supportsHalfFloatFbo ? THREE.HalfFloatType : THREE.UnsignedByteType,
  };
  rtBase = new THREE.WebGLRenderTarget(1, 1, rtParams);
  rtReveal = new THREE.WebGLRenderTarget(1, 1, rtParams);

  const compScene = new THREE.Scene();
  const compCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const compUniforms = {
    tBase: { value: rtBase.texture },
    tReveal: { value: rtReveal.texture },
    uSpot: { value: new THREE.Vector2(0.5, 0.5) },
    uAspect: { value: 16 / 10 },
    uRadius: { value: 0.44 },
    uMix: { value: 0 },
  };
  const compMat = new THREE.ShaderMaterial({
    uniforms: compUniforms,
    transparent: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tBase;
      uniform sampler2D tReveal;
      uniform vec2 uSpot;
      uniform float uAspect;
      uniform float uRadius;
      uniform float uMix;
      varying vec2 vUv;

      void main() {
        vec4 baseCol = texture2D(tBase, vUv);
        vec4 revealCol = texture2D(tReveal, vUv);
        vec2 delta = (vUv - uSpot) * vec2(uAspect, 1.0);
        float d = length(delta);
        float spotMask = smoothstep(uRadius, uRadius * 0.30, d) * uMix;
        gl_FragColor = mix(baseCol, revealCol, spotMask);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  compScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), compMat));

  // Corner eraser pass: discards inside 28px rounded rect so car pixels stay 100% untouched,
  // and multiplies only the 4 outer corner triangles to alpha = 0 for Firefox WebRender rounding.
  const cornerUniforms = {
    uResolution: { value: new THREE.Vector2(800, 500) },
    uCornerRadius: { value: 28.0 },
  };
  const cornerMaskMat = new THREE.ShaderMaterial({
    uniforms: cornerUniforms,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.ZeroFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendEquationAlpha: THREE.AddEquation,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    toneMapped: false,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec2 uResolution;
      uniform float uCornerRadius;
      varying vec2 vUv;

      void main() {
        vec2 px = vUv * uResolution;
        vec2 halfSize = uResolution * 0.5;
        vec2 q = abs(px - halfSize) - (halfSize - vec2(uCornerRadius));
        float cornerDist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uCornerRadius;
        if (cornerDist <= -0.75) discard;
        float eraseAlpha = smoothstep(-0.75, 0.75, cornerDist);
        gl_FragColor = vec4(0.0, 0.0, 0.0, eraseAlpha);
      }
    `,
  });
  const cornerMaskScene = new THREE.Scene();
  cornerMaskScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), cornerMaskMat));

  // Responsive resizing via ResizeObserver
  function updateSize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (width <= 0 || height <= 0) return;
    const targetDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (renderer.getPixelRatio() !== targetDpr) {
      renderer.setPixelRatio(targetDpr);
    }
    const dpr = renderer.getPixelRatio();
    const aspect = width / height;
    const baseFov = 36;
    const targetFov =
      aspect < 1.55
        ? Math.min(48, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(baseFov / 2)) * (1.58 / aspect))))
        : baseFov;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = targetFov;
    }
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    rtBase.setSize(Math.round(width * dpr), Math.round(height * dpr));
    rtReveal.setSize(Math.round(width * dpr), Math.round(height * dpr));
    spotState.radiusPx = Math.round(Math.min(Math.max(height * 0.44, 120), 210));
    cornerUniforms.uResolution.value.set(width, height);
    compUniforms.uAspect.value = width / height;
    compUniforms.uRadius.value = spotState.radiusPx / height;
    syncSpotlightUI();
  }

  updateSize();
  resizeObserver = new ResizeObserver(updateSize);
  resizeObserver.observe(stage);

  function updateIntroSweep() {
    if (!introActive || introCancelled) return;
    const elapsed = (performance.now() - introStartTime) / 1000;
    const sweepDur = 1.25;
    const pauseDur = 0.22;
    const secondStart = sweepDur + pauseDur;
    const totalDur = secondStart + sweepDur;

    if (elapsed >= totalDur) {
      introActive = false;
      spotState.targetMix = 0;
      return;
    }

    const easeInOut = (p) => 0.5 - 0.5 * Math.cos(Math.PI * p);
    const bellMask = (p) => {
      if (p < 0.16) return easeInOut(p / 0.16);
      if (p > 0.84) return easeInOut((1 - p) / 0.16);
      return 1;
    };

    if (elapsed < sweepDur) {
      const p = elapsed / sweepDur;
      const e = easeInOut(p);
      spotState.u = 0.22 + e * 0.56;
      spotState.v = 0.46 + Math.sin(p * Math.PI) * 0.08;
      spotState.targetMix = bellMask(p);
    } else if (elapsed < secondStart) {
      spotState.targetMix = 0;
    } else {
      const p = (elapsed - secondStart) / sweepDur;
      const e = easeInOut(p);
      spotState.u = 0.78 - e * 0.56;
      spotState.v = 0.50 - Math.sin(p * Math.PI) * 0.05;
      spotState.targetMix = bellMask(p);
    }
  }

  function renderFrame() {
    rafId = null;
    if (!isVisible || document.hidden || !webglAvailable) return;
    controls.update();

    updateIntroSweep();
    spotState.mix += (spotState.targetMix - spotState.mix) * 0.22;
    if (spotState.targetMix === 0 && spotState.mix < 0.005) spotState.mix = 0;

    if (spotState.mix > 0.005 && meshEntries.length > 0) {
      const revealMode = currentMode === 'render' ? 'wireframe' : 'render';
      applyScenePass(currentMode);
      renderer.setRenderTarget(rtBase);
      renderer.clear();
      renderer.render(scene, camera);

      applyScenePass(revealMode);
      renderer.setRenderTarget(rtReveal);
      renderer.clear();
      renderer.render(scene, camera);

      applyScenePass(currentMode);
      compUniforms.uSpot.value.set(spotState.u, spotState.v);
      compUniforms.uMix.value = spotState.mix;
      renderer.setRenderTarget(null);
      renderer.render(compScene, compCam);
    } else {
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    }

    renderer.autoClear = false;
    renderer.render(cornerMaskScene, compCam);
    renderer.autoClear = true;

    rafId = requestAnimationFrame(renderFrame);
  }

  function startLoop() {
    if (rafId === null && isVisible && !document.hidden && webglAvailable) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  onVisibilityChange = () => {
    if (document.hidden) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else {
      startLoop();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  intersectionObserver = new IntersectionObserver(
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
