/**
 * Ansh Studio — Main Entrypoint
 */

import { STUDIO_CONFIG } from './config.js';
import { initLanguageToggle, t } from './i18n.js';
import { initUI } from './ui.js';
import {
  hidePageLoader,
  holdLoaderForRedirect,
  setLoaderProgress,
  waitForDomReady,
  waitForPageReady,
} from './loader.js';

function activateStaticViewportFallback() {
  const stage = document.getElementById('hero-viewport-stage');
  const canvas = document.getElementById('hero-webgl-canvas');
  const loaderEl = document.getElementById('viewport-loader');
  const fallbackEl = document.getElementById('viewport-fallback');
  const fallbackWireImg = document.getElementById('fallback-wire-img');
  const modeBtn = document.getElementById('viewport-mode-btn');
  const modeLabelEl = modeBtn?.querySelector('.viewport-mode-label');

  loaderEl?.classList.add('is-done');
  canvas?.classList.add('hidden');
  fallbackEl?.classList.remove('hidden');

  let isWireBase = true;
  let hovering = false;

  const sync = () => {
    const radiusPx = Math.round(Math.min(Math.max((stage?.clientHeight || 400) * 0.44, 120), 210));
    fallbackEl?.style.setProperty('--spot-r', `${radiusPx}px`);
    fallbackEl?.classList.toggle('is-wire-base', isWireBase);
    fallbackEl?.classList.toggle('has-spotlight', hovering);
    fallbackWireImg?.classList.toggle('is-visible', isWireBase);
    if (modeBtn) {
      modeBtn.classList.toggle('is-render', !isWireBase);
      modeBtn.setAttribute('aria-pressed', String(!isWireBase));
      modeBtn.setAttribute('aria-label', isWireBase ? t('hero.switchToRender') : t('hero.switchToWire'));
      if (modeLabelEl) {
        modeLabelEl.textContent = isWireBase ? t('hero.modeWire') : t('hero.modeFinal');
      }
    }
  };

  sync();
  window.addEventListener('ansh:lang-change', sync);

  stage?.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const rect = stage.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    hovering = true;
    fallbackEl?.style.setProperty('--spot-x', `${x}px`);
    fallbackEl?.style.setProperty('--spot-y', `${y}px`);
    sync();
  });

  stage?.addEventListener('pointerleave', () => {
    hovering = false;
    sync();
  });

  stage?.addEventListener('dblclick', () => {
    isWireBase = !isWireBase;
    sync();
  });

  if (modeBtn && modeBtn.dataset.bound !== '1') {
    modeBtn.dataset.bound = '1';
    modeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      isWireBase = !isWireBase;
      sync();
    });
  }
}

async function bootstrapMainSite() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const viewportModulePromise = import('./viewport3d.js').catch(() => null);
  const hero3dTitlePromise = import('./hero3dText.js').catch(() => null);
  const topoBgPromise = import('./topoBackground.js').catch(() => null);
  const animationsModulePromise = prefersReducedMotion
    ? Promise.resolve(null)
    : import('./animations.js').catch(() => null);

  await waitForDomReady();
  initLanguageToggle();
  setLoaderProgress(40, t('loader.preparingPage'));
  initUI();

  topoBgPromise.then((topoMod) => {
    topoMod?.initTopoBackground?.('.hero-section', {
      canvasSelector: '#hero-topo-canvas',
      interval: 0.07,
      speed: 1,
      interactive: true,
      seed: 26,
      labels: true,
    });
  });

  hero3dTitlePromise.then((hero3dMod) => {
    if (hero3dMod?.initHeroTitle3D) {
      hero3dMod.initHeroTitle3D();
    } else {
      document.getElementById('hero-3d-word')?.classList.add('is-fallback');
    }
  });

  viewportModulePromise.then((viewportMod) => {
    if (viewportMod?.initHeroViewport) {
      viewportMod.initHeroViewport();
    } else {
      activateStaticViewportFallback();
    }
  });

  setLoaderProgress(68, t('loader.loadingVisuals'));

  const boundedAnimationsPromise = Promise.race([
    animationsModulePromise,
    new Promise((resolve) => window.setTimeout(() => resolve(null), 1800)),
  ]);

  const [, animMod] = await Promise.all([
    waitForPageReady({ minDurationMs: 140, maxWaitMs: 3000 }),
    boundedAnimationsPromise,
  ]);

  hidePageLoader({
    onReveal: () => {
      animMod?.initAnimations?.();
      window.dispatchEvent(new CustomEvent('ansh:studio-ready'));
    },
  });
}

const launchTime = new Date(STUDIO_CONFIG.comingSoon?.launchDate || 0).getTime();

if (Number.isFinite(launchTime) && launchTime > Date.now()) {
  holdLoaderForRedirect(t('loader.openingLaunch'));
  window.location.replace('./coming-soon.html');
} else {
  bootstrapMainSite();
}
