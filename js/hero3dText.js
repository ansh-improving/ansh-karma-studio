/**
 * Ansh Studio — Interactive Three.js Machined 3D Headline ("3D")
 * Extrudes exact Space Grotesk Bold (700) TrueType glyph contours with CNC-chamfered
 * titanium bevels, warm satin cream front faces matching the headline ink, deep
 * anodized navy metallic sidewalls lit by an automotive dark-studio light rig, and
 * shift-lens baseline projection so "3D" sits cleanly with "motion &".
 */

import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

// Exact Space Grotesk (weight 700, UPEM 1000, CapHeight 700) contour data: [x, y, onCurve]
const SPACE_GROTESK_700 = {
  upem: 1000,
  capHeight: 700,
  hheaAscent: 984,
  hheaDescent: 292,
  glyphs: {
    3: {
      advance: 608,
      outer: [
        [304, -14, true],
        [225, -14, false],
        [103, 42, false],
        [34, 147, false],
        [34, 219, true],
        [34, 237, true],
        [162, 237, true],
        [162, 223, true],
        [162, 167, false],
        [240, 100, false],
        [304, 100, true],
        [369, 100, false],
        [440, 162, false],
        [440, 209, true],
        [440, 219, true],
        [440, 251, false],
        [408, 291, false],
        [354, 310, false],
        [320, 310, true],
        [180, 310, true],
        [180, 450, true],
        [406, 570, true],
        [406, 586, true],
        [52, 586, true],
        [52, 700, true],
        [548, 700, true],
        [548, 530, true],
        [337, 418, true],
        [337, 402, true],
        [374, 402, true],
        [421, 402, false],
        [510, 364, false],
        [568, 285, false],
        [568, 222, true],
        [568, 210, true],
        [568, 142, false],
        [502, 41, false],
        [383, -14, false],
      ],
      holes: [],
    },
    D: {
      advance: 666,
      outer: [
        [46, 0, true],
        [46, 116, true],
        [138, 116, true],
        [138, 584, true],
        [46, 584, true],
        [46, 700, true],
        [334, 700, true],
        [475, 700, false],
        [622, 557, false],
        [622, 416, true],
        [622, 284, true],
        [622, 143, false],
        [475, 0, false],
        [334, 0, true],
      ],
      holes: [
        [
          [270, 120, true],
          [336, 120, true],
          [416, 120, false],
          [490, 204, false],
          [490, 280, true],
          [490, 420, true],
          [490, 497, false],
          [416, 580, false],
          [336, 580, true],
          [270, 580, true],
        ],
      ],
    },
  },
};

function appendTtfContour(path, pts, scale) {
  const n = pts.length;
  if (!n) return;
  path.moveTo(pts[0][0] * scale, pts[0][1] * scale);

  let i = 1;
  while (i < n) {
    const [x, y, on] = pts[i];
    if (on) {
      path.lineTo(x * scale, y * scale);
      i += 1;
    } else {
      const [nx, ny, nOn] = pts[(i + 1) % n];
      if (nOn) {
        path.quadraticCurveTo(x * scale, y * scale, nx * scale, ny * scale);
        i += 2;
      } else {
        const mx = (x + nx) * 0.5 * scale;
        const my = (y + ny) * 0.5 * scale;
        path.quadraticCurveTo(x * scale, y * scale, mx, my);
        i += 1;
      }
    }
  }
  path.closePath();
}

/**
 * Builds a dark automotive lookdev PMREM environment (midnight studio dome with
 * focused linear softbox strips so dark metallic navy flanks stay deep and glossy
 * with crisp edge highlights instead of washing out to chalky gray).
 */
function createDarkStudioEnvTexture(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new THREE.Scene();
  studio.background = new THREE.Color('#050A18');

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(14, 16, 12),
    new THREE.MeshBasicMaterial({ color: '#060D20', side: THREE.BackSide }),
  );
  studio.add(dome);

  const addLightCard = (w, h, pos, target, hex, intensity) => {
    const color = new THREE.Color(hex).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const card = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    card.position.set(...pos);
    card.lookAt(...target);
    studio.add(card);
  };

  // Overhead warm-cream automotive softbox strip
  addLightCard(8.5, 1.9, [-2.5, 5.8, 3.8], [0, 0, 0], '#FFF6E3', 2.4);
  // Crisp cool-steel rim strip along the left/rear silhouette
  addLightCard(2.4, 7.2, [-6.4, 1.8, -1.6], [0, 0, 0], '#BBD0FA', 3.1);
  // Subtle cool kicker for curved right arch & D-counter inner wall
  addLightCard(1.8, 5.4, [5.8, -0.3, 1.6], [0, 0, 0], '#D4DCF0', 1.6);
  // Deep navy floor card to ground downward bevels cleanly
  addLightCard(10.0, 8.0, [0, -6.2, 0.8], [0, 0, 0], '#13244B', 0.9);

  const envTarget = pmrem.fromScene(studio, 0.04);

  studio.traverse((obj) => {
    if (obj.isMesh) {
      obj.geometry?.dispose();
      obj.material?.dispose();
    }
  });
  pmrem.dispose();

  return envTarget;
}

/**
 * Partitions non-indexed ExtrudeGeometry triangles into 3 clean draw groups:
 *   0 = front cream face (z ~ 0, flat normal locked to +Z so zero triangle seams show)
 *   1 = 45-deg machined chamfer bevel
 *   2 = extruded deep-navy metal sidewalls & back face
 */
function partitionMachinedZones(creasedGeo) {
  const pos = creasedGeo.getAttribute('position');
  const norm = creasedGeo.getAttribute('normal');
  const uv = creasedGeo.getAttribute('uv');
  const triCount = pos.count / 3;

  const buckets = [
    { pos: [], norm: [], uv: [] },
    { pos: [], norm: [], uv: [] },
    { pos: [], norm: [], uv: [] },
  ];

  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const faceNormal = new THREE.Vector3();

  for (let t = 0; t < triCount; t++) {
    const i0 = t * 3;
    const i1 = i0 + 1;
    const i2 = i0 + 2;

    p0.fromBufferAttribute(pos, i0);
    p1.fromBufferAttribute(pos, i1);
    p2.fromBufferAttribute(pos, i2);

    e1.subVectors(p1, p0);
    e2.subVectors(p2, p0);
    faceNormal.crossVectors(e1, e2);
    const areaLen = faceNormal.length();
    if (areaLen < 1e-8) continue;
    faceNormal.divideScalar(areaLen);

    const minZ = Math.min(p0.z, p1.z, p2.z);
    const avgZ = (p0.z + p1.z + p2.z) / 3;

    let zone = 2;
    if (faceNormal.z > 0.96 && minZ > -0.02) {
      zone = 0;
    } else if (faceNormal.z > 0.18 && avgZ > -0.22) {
      zone = 1;
    }

    const dst = buckets[zone];
    for (let k = 0; k < 3; k++) {
      const idx = i0 + k;
      dst.pos.push(pos.getX(idx), pos.getY(idx), pos.getZ(idx));
      if (zone === 0) {
        // Enforce optically flat machined front normal with zero bevel/corner bleed
        dst.norm.push(0, 0, 1);
      } else {
        dst.norm.push(norm.getX(idx), norm.getY(idx), norm.getZ(idx));
      }
      if (uv) {
        dst.uv.push(uv.getX(idx), uv.getY(idx));
      }
    }
  }

  const outPos = [];
  const outNorm = [];
  const outUv = [];
  const finalGeo = new THREE.BufferGeometry();
  let vertexOffset = 0;

  buckets.forEach((bucket, matIndex) => {
    const count = bucket.pos.length / 3;
    if (!count) return;
    outPos.push(...bucket.pos);
    outNorm.push(...bucket.norm);
    if (uv) outUv.push(...bucket.uv);
    finalGeo.addGroup(vertexOffset, count, matIndex);
    vertexOffset += count;
  });

  finalGeo.setAttribute('position', new THREE.Float32BufferAttribute(outPos, 3));
  finalGeo.setAttribute('normal', new THREE.Float32BufferAttribute(outNorm, 3));
  if (uv) {
    finalGeo.setAttribute('uv', new THREE.Float32BufferAttribute(outUv, 2));
  }
  return finalGeo;
}

function buildMachinedGlyphMesh(glyphDef, materials) {
  // Build at 1em = 10 units so toCreasedNormals 0.01 hash cell resolves sub-bevel precision cleanly.
  const buildScale = 0.01;
  const extrudeDepth = 1.75;
  const bevelThickness = 0.18;

  const shape = new THREE.Shape();
  appendTtfContour(shape, glyphDef.outer, buildScale);
  for (const holePts of glyphDef.holes) {
    const holePath = new THREE.Path();
    appendTtfContour(holePath, holePts, buildScale);
    shape.holes.push(holePath);
  }

  const rawGeo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    steps: 1,
    curveSegments: 32,
    bevelEnabled: true,
    bevelThickness,
    bevelSize: 0.11,
    bevelOffset: -0.1,
    bevelSegments: 1,
  });

  // Front cap sits at exact z = 0; chamfers & deep-navy body extrude into -Z.
  rawGeo.translate(0, 0, -(extrudeDepth + bevelThickness));

  const creasedGeo = toCreasedNormals(rawGeo, THREE.MathUtils.degToRad(26));
  rawGeo.dispose();

  const geo = partitionMachinedZones(creasedGeo);
  creasedGeo.dispose();

  // Normalize back to 1 world unit = 1 CSS em.
  geo.scale(0.1, 0.1, 0.1);

  return new THREE.Mesh(geo, materials);
}

export function initHeroTitle3D() {
  const wrap = document.getElementById('hero-3d-word');
  const canvas = document.getElementById('hero-title-3d-canvas');
  const sizerEl = wrap?.querySelector('.hero-3d-sizer');
  if (!wrap || !canvas || !sizerEl) return;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    wrap.classList.add('is-fallback');
    return;
  }

  if (!renderer || !renderer.getContext()) {
    wrap.classList.add('is-fallback');
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const envTarget = createDarkStudioEnvTexture(renderer);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 1.05;

  const camera = new THREE.PerspectiveCamera(32, 1.3, 0.1, 30);

  const keyLight = new THREE.DirectionalLight('#FFF6E3', 1.35);
  keyLight.position.set(-2.0, 3.4, 5.2);
  scene.add(keyLight);

  const rimCool = new THREE.DirectionalLight('#A6C0FF', 1.5);
  rimCool.position.set(-4.2, 2.0, -2.0);
  scene.add(rimCool);

  const fillSlate = new THREE.DirectionalLight('#D4DCF0', 0.65);
  fillSlate.position.set(3.8, -0.6, 2.0);
  scene.add(fillSlate);

  const edgeAccent = new THREE.DirectionalLight('#FF8474', 0.35);
  edgeAccent.position.set(3.2, -3.0, -2.2);
  scene.add(edgeAccent);

  const hemiFill = new THREE.HemisphereLight('#C6D4F0', '#060D1E', 0.42);
  scene.add(hemiFill);

  // 3-zone automotive lookdev materials aligned to Ansh Studio palette
  const frontCreamMat = new THREE.MeshPhysicalMaterial({
    color: '#F5EFE2',
    metalness: 0.04,
    roughness: 0.4,
    clearcoat: 0.2,
    clearcoatRoughness: 0.26,
    envMapIntensity: 0.48,
  });

  const chamferTitaniumMat = new THREE.MeshPhysicalMaterial({
    color: '#A7BAE0',
    emissive: new THREE.Color('#2B4680'),
    emissiveIntensity: 0,
    metalness: 0.92,
    roughness: 0.2,
    clearcoat: 0.65,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.55,
  });

  const sideNavyMetalMat = new THREE.MeshPhysicalMaterial({
    color: '#101F42',
    metalness: 0.88,
    roughness: 0.28,
    clearcoat: 0.72,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.28,
  });

  const materials = [frontCreamMat, chamferTitaniumMat, sideNavyMetalMat];

  function applyThemePalette(theme) {
    const isLight = theme === 'light';
    if (isLight) {
      frontCreamMat.color.set('#0B152C');
      frontCreamMat.metalness = 0.14;
      frontCreamMat.roughness = 0.34;
      chamferTitaniumMat.color.set('#6E88BC');
      chamferTitaniumMat.emissive.set('#2B4680');
      sideNavyMetalMat.color.set('#96AACF');
      sideNavyMetalMat.metalness = 0.82;
      sideNavyMetalMat.roughness = 0.22;
    } else {
      frontCreamMat.color.set('#F5EFE2');
      frontCreamMat.metalness = 0.04;
      frontCreamMat.roughness = 0.4;
      chamferTitaniumMat.color.set('#A7BAE0');
      chamferTitaniumMat.emissive.set('#2B4680');
      sideNavyMetalMat.color.set('#101F42');
      sideNavyMetalMat.metalness = 0.88;
      sideNavyMetalMat.roughness = 0.28;
    }
  }

  applyThemePalette(
    document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark',
  );
  window.addEventListener('ansh:theme-change', (e) => {
    applyThemePalette(e.detail?.theme);
    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    }
  });

  const mesh3 = buildMachinedGlyphMesh(SPACE_GROTESK_700.glyphs[3], materials);
  const meshD = buildMachinedGlyphMesh(SPACE_GROTESK_700.glyphs.D, materials);

  const assemblyGroup = new THREE.Group();
  assemblyGroup.add(mesh3, meshD);

  const pivotGroup = new THREE.Group();
  pivotGroup.add(assemblyGroup);
  scene.add(pivotGroup);

  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');

  function syncLayoutAndCamera() {
    const canvasW = canvas.clientWidth || 120;
    const canvasH = canvas.clientHeight || 100;
    if (canvasW <= 0 || canvasH <= 0) return;

    const cs = window.getComputedStyle(wrap);
    const fontSize = parseFloat(cs.fontSize) || 56;
    const rawLetterSpacing = parseFloat(cs.letterSpacing);
    const letterSpacingPx = Number.isFinite(rawLetterSpacing) ? rawLetterSpacing : 0;
    const letterSpacingEm = letterSpacingPx / fontSize;

    let fontAscent = fontSize * (SPACE_GROTESK_700.hheaAscent / SPACE_GROTESK_700.upem);
    let fontDescent = fontSize * (SPACE_GROTESK_700.hheaDescent / SPACE_GROTESK_700.upem);
    let capHeightPx = fontSize * (SPACE_GROTESK_700.capHeight / SPACE_GROTESK_700.upem);

    if (measureCtx) {
      measureCtx.font = `${cs.fontWeight || 700} ${fontSize}px ${cs.fontFamily || 'Space Grotesk, sans-serif'}`;
      const metrics = measureCtx.measureText('3D');
      if (metrics.fontBoundingBoxAscent > 0) fontAscent = metrics.fontBoundingBoxAscent;
      if (metrics.fontBoundingBoxDescent > 0) fontDescent = metrics.fontBoundingBoxDescent;
      if (metrics.actualBoundingBoxAscent > 0) capHeightPx = metrics.actualBoundingBoxAscent;
    }

    const dOffsetEm = SPACE_GROTESK_700.glyphs[3].advance / SPACE_GROTESK_700.upem + letterSpacingEm;
    meshD.position.x = dOffsetEm;

    const verticalScale =
      capHeightPx / (fontSize * (SPACE_GROTESK_700.capHeight / SPACE_GROTESK_700.upem));
    assemblyGroup.scale.set(1, THREE.MathUtils.clamp(verticalScale, 0.85, 1.15), 1);

    const midX = (0.034 + dOffsetEm + 0.622) * 0.5;
    const midY = 0.35 * assemblyGroup.scale.y;
    const midZ = -0.105;
    assemblyGroup.position.set(-midX, -midY, -midZ);
    pivotGroup.position.set(midX, midY, midZ);

    const wrapRect = wrap.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    const scaleX = wrap.offsetWidth > 0 ? wrapRect.width / wrap.offsetWidth : 1;
    const scaleY = wrap.offsetHeight > 0 ? wrapRect.height / wrap.offsetHeight : 1;

    let baselineClientY = wrapRect.top + wrapRect.height * 0.5 + (fontAscent - fontDescent) * 0.5;
    if (sizerEl.firstChild) {
      const range = document.createRange();
      range.selectNodeContents(sizerEl);
      const textRect = range.getBoundingClientRect();
      if (textRect.height > 0 && fontAscent + fontDescent > 0) {
        baselineClientY =
          textRect.top + textRect.height * (fontAscent / (fontAscent + fontDescent));
      }
    }

    const originX = (wrapRect.left - canvasRect.left) / (scaleX || 1);
    const originY = (baselineClientY - canvasRect.top) / (scaleY || 1);

    const pxPerEm = fontSize;
    const fovRad = THREE.MathUtils.degToRad(camera.fov);
    const visibleH = canvasH / pxPerEm;
    const camZ = (visibleH * 0.5) / Math.tan(fovRad * 0.5);

    // Shift-lens camera places vanishing point slightly upper-left to expose deep-navy
    // extruded walls & titanium chamfers while keeping z = 0 cream fronts locked on baseline.
    const viewShiftPxX = pxPerEm * 0.64;
    const viewShiftPxY = pxPerEm * 0.46;

    const baseCamX = (canvasW * 0.5 - originX) / pxPerEm;
    const baseCamY = (originY - canvasH * 0.5) / pxPerEm;

    camera.position.set(
      baseCamX - viewShiftPxX / pxPerEm,
      baseCamY + viewShiftPxY / pxPerEm,
      camZ,
    );
    camera.lookAt(camera.position.x, camera.position.y, 0);
    camera.setViewOffset(canvasW, canvasH, viewShiftPxX, viewShiftPxY, canvasW, canvasH);

    renderer.setSize(canvasW, canvasH, false);
  }

  syncLayoutAndCamera();

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      syncLayoutAndCamera();
      renderer.render(scene, camera);
    });
    ro.observe(wrap);
    ro.observe(canvas);
  } else {
    window.addEventListener(
      'resize',
      () => {
        syncLayoutAndCamera();
        renderer.render(scene, camera);
      },
      { passive: true },
    );
  }

  document.fonts?.ready?.then(() => {
    syncLayoutAndCamera();
    renderer.render(scene, camera);
  });

  let isDirectHover = false;
  let isDragging = false;
  let dragMoved = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragBaseRotX = 0;
  let dragBaseRotY = 0;

  let hoverTargetRotX = 0;
  let hoverTargetRotY = 0;
  let dragTargetRotX = 0;
  let dragTargetRotY = 0;
  let rimPulse = 0;
  let spinImpulse = 0;

  const heroSection = wrap.closest('.hero-section') || document;
  if (!prefersReducedMotion) {
    heroSection.addEventListener(
      'pointermove',
      (e) => {
        if (isDragging || e.pointerType === 'touch') return;
        const rect = wrap.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const nx = THREE.MathUtils.clamp((e.clientX - cx) / 380, -1, 1);
        const ny = THREE.MathUtils.clamp((e.clientY - cy) / 280, -1, 1);
        hoverTargetRotY = nx * 0.22;
        hoverTargetRotX = ny * 0.12;
      },
      { passive: true },
    );

    heroSection.addEventListener('pointerleave', () => {
      hoverTargetRotX = 0;
      hoverTargetRotY = 0;
    });
  }

  wrap.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch') return;
    isDirectHover = true;
  });

  wrap.addEventListener('pointerleave', () => {
    isDirectHover = false;
  });

  let touchGestureDecided = false;
  let activePointerType = 'mouse';

  wrap.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    activePointerType = e.pointerType || 'mouse';
    isDragging = activePointerType !== 'touch';
    touchGestureDecided = activePointerType !== 'touch';
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragBaseRotX = pivotGroup.rotation.x;
    dragBaseRotY = pivotGroup.rotation.y;
    dragTargetRotX = dragBaseRotX;
    dragTargetRotY = dragBaseRotY;
    if (activePointerType !== 'touch') {
      wrap.setPointerCapture?.(e.pointerId);
      wrap.classList.add('is-dragging');
    }
  });

  wrap.addEventListener('pointermove', (e) => {
    if (activePointerType === 'touch') {
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (!touchGestureDecided) {
        if (Math.hypot(dx, dy) < 6) return;
        touchGestureDecided = true;
        if (Math.abs(dx) >= Math.abs(dy) * 0.9) {
          isDragging = true;
          dragMoved = true;
          wrap.classList.add('is-dragging');
        } else {
          return;
        }
      }
      if (!isDragging) return;
      dragTargetRotY = dragBaseRotY + dx * 0.015;
      dragTargetRotX = 0;
      if (prefersReducedMotion) {
        pivotGroup.rotation.set(dragTargetRotX, dragTargetRotY, 0);
        renderer.render(scene, camera);
      }
      return;
    }

    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (Math.hypot(dx, dy) > 4) dragMoved = true;

    dragTargetRotY = dragBaseRotY + dx * 0.015;
    dragTargetRotX = THREE.MathUtils.clamp(dragBaseRotX + dy * 0.011, -0.85, 0.85);
    if (prefersReducedMotion) {
      pivotGroup.rotation.set(dragTargetRotX, dragTargetRotY, 0);
      renderer.render(scene, camera);
    }
  });

  const cancelDrag = (e) => {
    isDragging = false;
    touchGestureDecided = false;
    wrap.classList.remove('is-dragging');
    try {
      wrap.releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore if pointer capture was already released.
    }
  };

  const endDrag = (e) => {
    const wasTap = !dragMoved && (!isDragging || activePointerType === 'touch' || isDragging);
    if (!isDragging && activePointerType !== 'touch') return;
    if (activePointerType === 'touch' && touchGestureDecided && !isDragging) {
      cancelDrag(e);
      return;
    }
    isDragging = false;
    touchGestureDecided = false;
    wrap.classList.remove('is-dragging');

    // Normalize Y angle to shortest arc [-PI, PI] before easing back to headline rest
    pivotGroup.rotation.y = Math.atan2(
      Math.sin(pivotGroup.rotation.y),
      Math.cos(pivotGroup.rotation.y),
    );

    if (wasTap && !dragMoved && !prefersReducedMotion) {
      rimPulse = 1;
      spinImpulse = 0.24;
    } else if (prefersReducedMotion) {
      pivotGroup.rotation.set(0, 0, 0);
      renderer.render(scene, camera);
    }

    try {
      wrap.releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore if pointer capture was already released.
    }
  };

  wrap.addEventListener('pointerup', endDrag);
  wrap.addEventListener('pointercancel', cancelDrag);

  renderer.render(scene, camera);
  wrap.classList.add('is-webgl-ready');

  if (prefersReducedMotion) {
    return;
  }

  let isVisible = true;
  const clock = new THREE.Clock();
  let rafId = null;

  function startLoop() {
    if (rafId === null && isVisible && !document.hidden) {
      clock.getDelta();
      rafId = window.requestAnimationFrame(animate);
    }
  }

  function animate() {
    rafId = null;
    if (document.hidden || !isVisible) return;
    rafId = window.requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    // Quiet studio softbox sheen sweep across chamfer & dark navy flanks (zero vertical bob)
    keyLight.position.x = -2.0 + Math.sin(t * 0.55) * 0.65;
    rimCool.position.y = 2.0 + Math.cos(t * 0.45) * 0.45;

    rimPulse *= Math.pow(0.06, dt);
    spinImpulse *= Math.pow(0.04, dt);

    const hoverGlow = isDirectHover ? 0.16 : 0;
    rimCool.intensity = 1.5 + hoverGlow * 2.5 + rimPulse * 1.1;
    chamferTitaniumMat.emissiveIntensity = hoverGlow + rimPulse * 0.42;

    const targetX = isDragging ? dragTargetRotX : hoverTargetRotX;
    const targetY = (isDragging ? dragTargetRotY : hoverTargetRotY) + spinImpulse;
    const lerp = isDragging ? 0.3 : 1 - Math.exp(-9 * dt);

    pivotGroup.rotation.x += (targetX - pivotGroup.rotation.x) * lerp;
    pivotGroup.rotation.y += (targetY - pivotGroup.rotation.y) * lerp;

    renderer.render(scene, camera);
  }

  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) {
          startLoop();
        } else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.01 },
    );
    io.observe(wrap);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else {
      startLoop();
    }
  });

  startLoop();

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    wrap.classList.remove('is-webgl-ready');
    wrap.classList.add('is-fallback');
  });
}
