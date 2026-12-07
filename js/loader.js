/**
 * Ansh Studio — Full-Screen Page Loader Controller
 * Keeps initial paint covered until DOM, fonts, and critical assets settle,
 * then reveals the page cleanly with bfcache and timeout fail-safes.
 */

import { t } from './i18n.js';

const rootEl = document.documentElement;
const loaderEl = document.getElementById('page-loader');
const barEl = document.getElementById('page-loader-bar');
const percentEl = document.getElementById('page-loader-percent');
const statusEl = document.getElementById('page-loader-status');

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const navEntry =
  typeof performance !== 'undefined' ? performance.getEntriesByType?.('navigation')?.[0] : null;
const isReloadNav = navEntry?.type === 'reload';

if (typeof window !== 'undefined') {
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
  if (isReloadNav && window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  if (!window.location.hash || isReloadNav) {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }
}

let currentProgress = 14;
let isDismissed = false;
let isRedirecting = false;
let trickleTimer = null;
let safetyTimer = null;

function renderProgress() {
  const rounded = Math.max(0, Math.min(100, Math.round(currentProgress)));
  if (barEl) barEl.style.width = `${rounded}%`;
  if (percentEl) percentEl.textContent = `${String(rounded).padStart(2, '0')}%`;
}

export function setLoaderProgress(pct, statusText) {
  if (isDismissed) return;
  if (typeof pct === 'number' && Number.isFinite(pct)) {
    currentProgress = Math.max(currentProgress, Math.min(99, pct));
    renderProgress();
  }
  if (statusText && statusEl) {
    statusEl.textContent = statusText;
  }
}

function stopTrickle() {
  if (trickleTimer !== null) {
    clearInterval(trickleTimer);
    trickleTimer = null;
  }
}

function startTrickle() {
  if (!loaderEl || trickleTimer !== null || isDismissed) return;
  renderProgress();
  trickleTimer = window.setInterval(() => {
    if (isDismissed) {
      stopTrickle();
      return;
    }
    const ceiling = isRedirecting ? 92 : 88;
    if (currentProgress < ceiling) {
      const remaining = ceiling - currentProgress;
      currentProgress += Math.max(0.8, remaining * 0.14);
      renderProgress();
    }
  }, 90);
}

function clearSafetyTimer() {
  if (safetyTimer !== null) {
    clearTimeout(safetyTimer);
    safetyTimer = null;
  }
}

function scheduleSafetyTimeout(delayMs) {
  clearSafetyTimer();
  safetyTimer = window.setTimeout(() => {
    isRedirecting = false;
    hidePageLoader();
  }, delayMs);
}

function forceCleanupImmediately() {
  stopTrickle();
  clearSafetyTimer();
  isDismissed = true;
  rootEl.classList.remove('is-page-loading');
  if (loaderEl) {
    loaderEl.classList.add('is-loaded', 'is-gone');
    loaderEl.setAttribute('aria-hidden', 'true');
  }
}

function scrollToInitialHashIfNeeded() {
  const hash = window.location.hash;
  if (!hash || hash.length < 2 || isReloadNav) {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    return;
  }
  try {
    const targetId = decodeURIComponent(hash.slice(1));
    const target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({ behavior: 'auto' });
    }
  } catch {
    // Ignore malformed hash fragments
  }
}

export function holdLoaderForRedirect(statusText = t('loader.openingLaunch')) {
  isRedirecting = true;
  setLoaderProgress(78, statusText);
  // Backup timeout in case navigation is interrupted by the user/browser
  scheduleSafetyTimeout(10000);
}

export function waitForDomReady() {
  if (document.readyState !== 'loading') {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    document.addEventListener('DOMContentLoaded', () => resolve(), { once: true });
  });
}

export function waitForPageReady({ minDurationMs = 140, maxWaitMs = 3000 } = {}) {
  const windowLoadPromise =
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise((resolve) => {
        window.addEventListener('load', () => resolve(), { once: true });
      });

  const fontsPromise =
    document.fonts?.ready && typeof document.fonts.ready.then === 'function'
      ? document.fonts.ready.catch(() => undefined)
      : Promise.resolve();

  const effectiveMinMs = prefersReducedMotion ? 0 : minDurationMs;
  const elapsedSinceNav = typeof performance !== 'undefined' ? performance.now() : 0;
  const remainingMinMs = Math.max(0, effectiveMinMs - elapsedSinceNav);

  const minHoldPromise =
    remainingMinMs > 0
      ? new Promise((resolve) => window.setTimeout(resolve, remainingMinMs))
      : Promise.resolve();

  const assetsReadyPromise = Promise.all([windowLoadPromise, fontsPromise]);
  const cappedAssetsPromise = Promise.race([
    assetsReadyPromise,
    new Promise((resolve) => window.setTimeout(resolve, maxWaitMs)),
  ]);

  return Promise.all([cappedAssetsPromise, minHoldPromise]);
}

export function hidePageLoader({ onReveal } = {}) {
  if (isDismissed || isRedirecting) return;
  isDismissed = true;
  stopTrickle();
  clearSafetyTimer();

  currentProgress = 100;
  renderProgress();
  if (statusEl) statusEl.textContent = t('loader.ready');

  const revealDelay = prefersReducedMotion || !loaderEl ? 0 : 60;

  window.setTimeout(() => {
    rootEl.classList.remove('is-page-loading');
    scrollToInitialHashIfNeeded();

    if (typeof onReveal === 'function') {
      try {
        onReveal();
      } catch (err) {
        console.error('Error during post-loader reveal:', err);
      }
    }

    if (!loaderEl) return;

    loaderEl.setAttribute('aria-hidden', 'true');
    loaderEl.classList.add('is-loaded');

    const finalizeRemoval = () => {
      loaderEl.classList.add('is-gone');
    };

    if (prefersReducedMotion) {
      finalizeRemoval();
    } else {
      let finished = false;
      const onEnd = (e) => {
        if (e.target !== loaderEl) return;
        finished = true;
        loaderEl.removeEventListener('transitionend', onEnd);
        finalizeRemoval();
      };
      loaderEl.addEventListener('transitionend', onEnd);
      window.setTimeout(() => {
        if (!finished) {
          loaderEl.removeEventListener('transitionend', onEnd);
          finalizeRemoval();
        }
      }, 360);
    }
  }, revealDelay);
}

// Clear loader cleanly when restored from back-forward cache (bfcache)
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    forceCleanupImmediately();
  }
});

if (loaderEl) {
  startTrickle();
  scheduleSafetyTimeout(5000);
} else {
  rootEl.classList.remove('is-page-loading');
}
