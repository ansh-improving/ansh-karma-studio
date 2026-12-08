/**
 * Ansh Studio — Interactive Pull-Cord Theme Switch
 * Supports touch/click tap, press-and-hold charge trigger, and elastic drag-to-pull
 * with damped spring physics to switch cleanly between Dark Studio and Light Studio modes.
 */

import { t } from './i18n.js';

const STORAGE_KEY = 'ansh_theme';
const REST_CORD_LEN = 32;
const PULL_TRIGGER_Y = 26;
const HOLD_TRIGGER_MS = 340;
const RING_CIRCUMFERENCE = 88;

export function getActiveTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function syncButtonA11y(btn, tooltip, theme) {
  const isLight = theme === 'light';
  btn.setAttribute('aria-checked', String(isLight));
  btn.setAttribute('aria-label', isLight ? t('cord.ariaLight') : t('cord.ariaDark'));
  btn.title = t('cord.title');
  if (tooltip) {
    tooltip.textContent = isLight ? t('cord.pullDark') : t('cord.pullLight');
  }
}

function syncMobileThemeButton(theme) {
  const mobileBtn = document.getElementById('mobile-theme-btn');
  if (!mobileBtn) return;
  const isLight = theme === 'light';
  mobileBtn.setAttribute('aria-checked', String(isLight));
  const stateEl = mobileBtn.querySelector('.mobile-theme-state');
  if (stateEl) {
    stateEl.textContent = isLight ? t('cord.drawerLight') : t('cord.drawerDark');
  }
}

export function applyTheme(theme, { persist = true, notify = true } = {}) {
  const next = theme === 'light' ? 'light' : 'dark';

  if (next === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute('content', next === 'light' ? '#F4EFE4' : '#0B152C');
  }

  if (persist) {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage restrictions on private/sandboxed origins.
    }
  }

  const btn = document.getElementById('theme-cord-btn');
  const tooltip = btn?.querySelector('.theme-cord-tooltip');
  if (btn) syncButtonA11y(btn, tooltip, next);
  syncMobileThemeButton(next);

  if (notify) {
    window.dispatchEvent(new CustomEvent('ansh:theme-change', { detail: { theme: next } }));
  }

  return next;
}

function ensureCordMarkup() {
  const existing = document.getElementById('theme-cord-btn');
  if (existing) return existing;

  const headerInner = document.querySelector('.site-header .header-inner');
  if (!headerInner) return null;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const createHtml = (tag, className, attrs = {}) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    for (const [key, value] of Object.entries(attrs)) {
      node.setAttribute(key, String(value));
    }
    return node;
  };
  const createSvg = (tag, className, attrs = {}) => {
    const node = document.createElementNS(SVG_NS, tag);
    if (className) node.setAttribute('class', className);
    for (const [key, value] of Object.entries(attrs)) {
      node.setAttribute(key, String(value));
    }
    return node;
  };

  const mount = createHtml('div', 'theme-cord-mount', { id: 'theme-cord' });
  const btn = createHtml('button', 'theme-cord-btn', {
    id: 'theme-cord-btn',
    type: 'button',
    role: 'switch',
    'aria-checked': 'false',
    title: 'Pull, hold, or click to toggle dark and light mode',
  });

  const grommet = createHtml('span', 'theme-cord-grommet', { 'aria-hidden': 'true' });

  const cordSvg = createSvg('svg', 'theme-cord-svg', {
    width: 64,
    height: 140,
    viewBox: '-32 0 64 140',
    'aria-hidden': 'true',
  });
  cordSvg.appendChild(createSvg('path', 'theme-cord-wire-shadow', { d: 'M 0 1 Q 0 17 0 32' }));
  cordSvg.appendChild(createSvg('path', 'theme-cord-wire', { d: 'M 0 1 Q 0 17 0 32' }));

  const bob = createHtml('span', 'theme-cord-bob', { 'aria-hidden': 'true' });
  const holdSvg = createSvg('svg', 'theme-cord-hold-svg', { viewBox: '0 0 34 34' });
  holdSvg.appendChild(createSvg('circle', 'theme-cord-hold-track', { cx: 17, cy: 17, r: 14 }));
  holdSvg.appendChild(createSvg('circle', 'theme-cord-hold-fill', { cx: 17, cy: 17, r: 14 }));

  const spark = createHtml('span', 'theme-cord-spark');
  const collar = createHtml('span', 'theme-cord-collar');
  const core = createHtml('span', 'theme-cord-core');
  const tooltip = createHtml('span', 'theme-cord-tooltip');
  tooltip.textContent = t('cord.pullLight');

  bob.append(holdSvg, spark, collar, core, tooltip);
  btn.append(grommet, cordSvg, bob);
  mount.appendChild(btn);
  headerInner.appendChild(mount);
  return btn;
}

export function initThemeCord() {
  const btn = ensureCordMarkup();
  if (!btn || btn.dataset.cordReady === '1') return;
  btn.dataset.cordReady = '1';

  const wireShadow = btn.querySelector('.theme-cord-wire-shadow');
  const wireMain = btn.querySelector('.theme-cord-wire');
  const bob = btn.querySelector('.theme-cord-bob');
  const holdFill = btn.querySelector('.theme-cord-hold-fill');
  const tooltip = btn.querySelector('.theme-cord-tooltip');

  // Re-sync initial theme from DOM / storage cleanly
  let savedTheme = getActiveTheme();
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') savedTheme = stored;
  } catch {
    // Ignore storage failures.
  }
  applyTheme(savedTheme, { persist: false, notify: true });
  window.addEventListener('ansh:lang-change', () => {
    const active = getActiveTheme();
    syncButtonA11y(btn, tooltip, active);
    syncMobileThemeButton(active);
  });

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // Spring physics state relative to resting cord tip (x = 0, y = 0)
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let targetX = 0;
  let targetY = 0;

  let isDragging = false;
  let isHolding = false;
  let moved = false;
  let triggered = false;
  let startX = 0;
  let startY = 0;
  let holdStart = 0;
  let holdRatio = 0;
  let lastPointerUpAt = 0;

  let rafId = null;
  let lastTime = 0;

  function getRestCordLen() {
    return typeof window !== 'undefined' && window.innerWidth < 768 ? 16 : REST_CORD_LEN;
  }

  function renderCord() {
    const tipX = x;
    const tipY = getRestCordLen() + y;
    const ctrlX = tipX * 0.42 - vx * 0.012;
    const ctrlY = Math.max(4, tipY * 0.52);
    const d = `M 0 1 Q ${ctrlX.toFixed(2)} ${ctrlY.toFixed(2)} ${tipX.toFixed(2)} ${tipY.toFixed(2)}`;

    wireShadow?.setAttribute('d', d);
    wireMain?.setAttribute('d', d);

    if (bob) {
      const tiltDeg = Math.max(-22, Math.min(22, -tipX * 0.55 - vx * 0.012));
      bob.style.transform = `translate3d(${tipX.toFixed(2)}px, ${tipY.toFixed(2)}px, 0) rotate(${tiltDeg.toFixed(2)}deg)`;
    }

    if (holdFill) {
      holdFill.style.strokeDashoffset = (RING_CIRCUMFERENCE * (1 - holdRatio)).toFixed(2);
    }
  }

  function triggerPulseEffect() {
    btn.classList.remove('is-triggered');
    void btn.offsetWidth;
    btn.classList.add('is-triggered');
  }

  function flipThemeWithFeedback(kickY = 260, kickX = 0) {
    const next = getActiveTheme() === 'light' ? 'dark' : 'light';
    applyTheme(next);
    triggerPulseEffect();
    if (!prefersReducedMotion) {
      vy += kickY;
      vx += kickX;
      ensureLoop();
    }
  }

  function stepPhysics(now) {
    rafId = null;
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
    lastTime = now;

    // Advance press-and-hold charge while held still
    if (isHolding && !moved && !triggered) {
      holdRatio = Math.min(1, (now - holdStart) / HOLD_TRIGGER_MS);
      targetY = holdRatio * 14;
      if (holdRatio >= 1) {
        triggered = true;
        isHolding = false;
        btn.classList.remove('is-holding');
        btn.classList.add('is-armed');
        flipThemeWithFeedback(280, (getActiveTheme() === 'light' ? 1 : -1) * 45);
        targetY = 0;
        holdRatio = 0;
      }
    } else if (!isHolding && holdRatio > 0) {
      holdRatio = Math.max(0, holdRatio - dt * 5.5);
    }

    if (isDragging && !isHolding) {
      x += (targetX - x) * Math.min(1, dt * 28);
      y += (targetY - y) * Math.min(1, dt * 28);
      vx = (targetX - x) * 10;
      vy = (targetY - y) * 10;
    } else {
      const kY = 310;
      const dY = 14.5;
      const kX = 240;
      const dX = 10.5;

      const ay = kY * (targetY - y) - dY * vy;
      const ax = kX * (targetX - x) - dX * vx;
      vy += ay * dt;
      vx += ax * dt;
      y += vy * dt;
      x += vx * dt;
    }

    renderCord();
  window.addEventListener('resize', renderCord, { passive: true });

    const settled =
      !isDragging &&
      !isHolding &&
      holdRatio === 0 &&
      Math.abs(x - targetX) < 0.15 &&
      Math.abs(y - targetY) < 0.15 &&
      Math.abs(vx) < 0.6 &&
      Math.abs(vy) < 0.6;

    if (settled) {
      x = 0;
      y = 0;
      vx = 0;
      vy = 0;
      btn.classList.remove('is-armed');
      renderCord();
  window.addEventListener('resize', renderCord, { passive: true });
      return;
    }

    rafId = window.requestAnimationFrame(stepPhysics);
  }

  function ensureLoop() {
    if (rafId !== null || prefersReducedMotion) return;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(stepPhysics);
  }

  renderCord();
  window.addEventListener('resize', renderCord, { passive: true });

  // Gentle welcome pendulum sway once on initial reveal
  if (!prefersReducedMotion) {
    vx = -48;
    vy = 110;
    ensureLoop();
  }

  btn.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    isDragging = true;
    isHolding = !prefersReducedMotion;
    moved = false;
    triggered = false;
    startX = e.clientX;
    startY = e.clientY;
    holdStart = performance.now();
    holdRatio = 0;
    targetX = 0;
    targetY = 0;

    btn.classList.add('is-dragging');
    if (isHolding) btn.classList.add('is-holding');
    btn.classList.remove('is-armed');

    try {
      btn.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore capture errors on synthetic pointers.
    }

    ensureLoop();
  });

  btn.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (Math.hypot(dx, dy) > 8) {
      moved = true;
      if (isHolding) {
        isHolding = false;
        btn.classList.remove('is-holding');
      }
    }

    targetX = Math.max(-24, Math.min(24, dx * 0.58));

    // Elastic rubber-band curve past trigger threshold
    if (dy <= 0) {
      targetY = Math.max(-6, dy * 0.3);
    } else if (dy <= PULL_TRIGGER_Y) {
      targetY = dy;
    } else {
      targetY = PULL_TRIGGER_Y + 42 * Math.tanh((dy - PULL_TRIGGER_Y) / 48);
    }

    const armed = targetY >= PULL_TRIGGER_Y;
    btn.classList.toggle('is-armed', armed);

    if (armed && !triggered) {
      triggered = true;
      flipThemeWithFeedback(140, targetX * 2.5);
    }

    if (prefersReducedMotion) {
      x = targetX;
      y = targetY;
      renderCord();
  window.addEventListener('resize', renderCord, { passive: true });
    }
  });

  const endPointer = (e) => {
    if (!isDragging) return;
    isDragging = false;
    isHolding = false;
    lastPointerUpAt = performance.now();

    btn.classList.remove('is-dragging', 'is-holding');

    if (!triggered && !moved) {
      flipThemeWithFeedback(440, 65);
    } else if (!triggered && targetY >= PULL_TRIGGER_Y * 0.85) {
      triggered = true;
      flipThemeWithFeedback(280, targetX * 2);
    }

    targetX = 0;
    targetY = 0;
    holdRatio = 0;
    btn.classList.remove('is-armed');

    if (prefersReducedMotion) {
      x = 0;
      y = 0;
      renderCord();
  window.addEventListener('resize', renderCord, { passive: true });
    } else {
      ensureLoop();
    }

    try {
      btn.releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore if pointer capture already released.
    }
  };

  const cancelPointer = (e) => {
    if (!isDragging) return;
    isDragging = false;
    isHolding = false;
    lastPointerUpAt = performance.now();

    btn.classList.remove('is-dragging', 'is-holding', 'is-armed');
    targetX = 0;
    targetY = 0;
    holdRatio = 0;

    if (prefersReducedMotion) {
      x = 0;
      y = 0;
      renderCord();
    } else {
      ensureLoop();
    }

    try {
      btn.releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore if pointer capture already released.
    }
  };

  btn.addEventListener('pointerup', endPointer);
  btn.addEventListener('pointercancel', cancelPointer);

  // Keyboard activation (Enter / Space) & synthetic click fallback
  btn.addEventListener('click', () => {
    if (performance.now() - lastPointerUpAt < 450) return;
    flipThemeWithFeedback(440, -55);
  });

  // Sync cord state cleanly if updated via another tab
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
      applyTheme(e.newValue, { persist: false, notify: true });
    }
  });
}
