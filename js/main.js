/**
 * Ansh Studio — Main Entrypoint
 */

import { STUDIO_CONFIG } from './config.js';
import { initUI } from './ui.js';
import {
  hidePageLoader,
  holdLoaderForRedirect,
  setLoaderProgress,
  waitForDomReady,
  waitForPageReady,
} from './loader.js';

function activateStaticViewportFallback() {
  const canvas = document.getElementById('hero-webgl-canvas');
  const loaderEl = document.getElementById('viewport-loader');
  const fallbackEl = document.getElementById('viewport-fallback');
  const fallbackWireImg = document.getElementById('fallback-wire-img');
  const renderBtn = document.getElementById('mode-render-btn');
  const wireBtn = document.getElementById('mode-wireframe-btn');
  const captionEl = document.getElementById('viewport-caption');

  loaderEl?.classList.add('is-done');
  canvas?.classList.add('hidden');
  fallbackEl?.classList.remove('hidden');
  if (captionEl) captionEl.textContent = 'CYCLES PATH TRACED · 2048 SAMPLES';

  const setFallbackMode = (mode) => {
    const isWire = mode === 'wireframe';
    renderBtn?.classList.toggle('is-active', !isWire);
    renderBtn?.setAttribute('aria-pressed', String(!isWire));
    wireBtn?.classList.toggle('is-active', isWire);
    wireBtn?.setAttribute('aria-pressed', String(isWire));
    fallbackWireImg?.classList.toggle('is-visible', isWire);
    if (captionEl) {
      captionEl.textContent = isWire
        ? 'BLENDER VIEWPORT · TOPOLOGY & CAMERA RIG'
        : 'CYCLES PATH TRACED · 2048 SAMPLES';
    }
  };

  renderBtn?.addEventListener('click', () => setFallbackMode('render'));
  wireBtn?.addEventListener('click', () => setFallbackMode('wireframe'));
}

async function bootstrapMainSite() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const viewportModulePromise = import('./viewport3d.js').catch(() => null);
  const animationsModulePromise = prefersReducedMotion
    ? Promise.resolve(null)
    : import('./animations.js').catch(() => null);

  await waitForDomReady();
  setLoaderProgress(40, 'INITIALIZING INTERFACE...');
  initUI();

  viewportModulePromise.then((viewportMod) => {
    if (viewportMod?.initHeroViewport) {
      viewportMod.initHeroViewport();
    } else {
      activateStaticViewportFallback();
    }
  });

  setLoaderProgress(68, 'LOADING ASSETS & FONTS...');

  const boundedAnimationsPromise = Promise.race([
    animationsModulePromise,
    new Promise((resolve) => window.setTimeout(() => resolve(null), 1800)),
  ]);

  const [, animMod] = await Promise.all([
    waitForPageReady({ minDurationMs: 280, maxWaitMs: 3400 }),
    boundedAnimationsPromise,
  ]);

  hidePageLoader({
    onReveal: () => {
      animMod?.initAnimations?.();
    },
  });
}

const launchTime = new Date(STUDIO_CONFIG.comingSoon?.launchDate || 0).getTime();

if (Number.isFinite(launchTime) && launchTime > Date.now()) {
  holdLoaderForRedirect('REDIRECTING TO LAUNCH PAGE...');
  window.location.replace('./coming-soon.html');
} else {
  bootstrapMainSite();
}
