/**
 * Ansh Studio — Coming Soon & WhatsApp Pre-Order Form Entrypoint
 * Hydrates branding, countdown timer, direct WhatsApp link,
 * and low-friction pre-order lead capture handoff to WhatsApp.
 */

import { STUDIO_CONFIG } from './config.js';
import {
  buildWhatsAppUrl,
  hydrateBrandAndSocials,
  hydrateLegalMetadata,
  initServiceChips,
} from './ui.js';
import {
  hidePageLoader,
  setLoaderProgress,
  waitForDomReady,
  waitForPageReady,
} from './loader.js';

function hydrateComingSoonCopy() {
  const cfg = STUDIO_CONFIG.comingSoon;
  if (!cfg) return;

  const eyebrowEl = document.getElementById('cs-eyebrow');
  const headlineEl = document.getElementById('cs-headline');
  const descEl = document.getElementById('cs-desc');

  if (eyebrowEl) eyebrowEl.textContent = cfg.eyebrow;
  if (headlineEl) headlineEl.textContent = cfg.headline;
  if (descEl) descEl.textContent = cfg.description;

  const directHref = buildWhatsAppUrl(
    cfg.directWhatsAppMessage || `Hi ${STUDIO_CONFIG.brand.name}, I'd like to pre-order a slot.`,
  );
  document.querySelectorAll('[data-wa-preorder="direct"]').forEach((link) => {
    link.setAttribute('href', directHref);
  });

  const chipsContainer = document.getElementById('cs-service-chips');
  if (chipsContainer && Array.isArray(cfg.serviceOptions) && cfg.serviceOptions.length) {
    chipsContainer.replaceChildren();
    cfg.serviceOptions.forEach((label, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const active = index === 0;
      btn.className = `service-chip t-label-md${active ? ' is-active' : ''}`;
      btn.setAttribute('aria-pressed', String(active));
      btn.dataset.serviceChip = label;
      btn.textContent = label;
      chipsContainer.appendChild(btn);
    });
  }
}

function initCountdown() {
  const cfg = STUDIO_CONFIG.comingSoon;
  const daysEl = document.getElementById('cs-days');
  const hoursEl = document.getElementById('cs-hours');
  const minsEl = document.getElementById('cs-mins');
  const secsEl = document.getElementById('cs-secs');
  const targetLabel = document.getElementById('cs-launch-date-label');
  const statusEl = document.getElementById('cs-countdown-status');

  if (!cfg?.launchDate || !daysEl || !hoursEl || !minsEl || !secsEl) return;

  const targetMs = Date.parse(cfg.launchDate);
  if (Number.isNaN(targetMs)) return;

  if (targetLabel) {
    const formatted = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(targetMs));
    targetLabel.textContent = `Launch: ${formatted}`;
  }

  let timerId = null;

  function pad(value) {
    return String(Math.max(0, value)).padStart(2, '0');
  }

  function tick() {
    const diff = targetMs - Date.now();

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      secsEl.textContent = '00';
      if (statusEl) statusEl.textContent = 'LAUNCH WINDOW OPEN · PRE-ORDER LIVE';
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    daysEl.textContent = pad(Math.floor(totalSeconds / 86400));
    hoursEl.textContent = pad(Math.floor((totalSeconds % 86400) / 3600));
    minsEl.textContent = pad(Math.floor((totalSeconds % 3600) / 60));
    secsEl.textContent = pad(totalSeconds % 60);
  }

  tick();
  timerId = setInterval(tick, 1000);
}

function initPreorderForm() {
  const form = document.getElementById('cs-preorder-form');
  const formError = document.getElementById('cs-form-error');
  const formSuccess = document.getElementById('cs-form-success');
  const successSummary = document.getElementById('cs-success-summary');
  const previewEl = document.getElementById('cs-success-preview');
  const waHandoffLink = document.getElementById('cs-handoff-wa-link');
  const copyBtn = document.getElementById('cs-copy-btn');
  const resetBtn = document.getElementById('cs-reset-btn');

  const nameInput = document.getElementById('cs-name');
  const contactInput = document.getElementById('cs-contact');
  const noteInput = document.getElementById('cs-note');
  const consentCheckbox = document.getElementById('cs-consent');
  const consentField = document.getElementById('cs-consent-field');

  if (!form || !formError || !formSuccess) return;

  let lastMessage = '';

  function clearConsentError() {
    consentField?.classList.remove('is-invalid');
    consentCheckbox?.removeAttribute('aria-invalid');
  }

  function syncValidation() {
    if (consentCheckbox?.checked) clearConsentError();
    if (!formError.classList.contains('hidden')) {
      const hasName = Boolean(nameInput?.value.trim());
      const hasConsent = consentCheckbox ? consentCheckbox.checked : true;
      if (hasName && hasConsent) {
        formError.classList.add('hidden');
      }
    }
  }

  nameInput?.addEventListener('input', syncValidation);
  consentCheckbox?.addEventListener('change', syncValidation);

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = nameInput?.value.trim() || '';
    const contact = contactInput?.value.trim() || '';
    const note = noteInput?.value.trim() || '';
    const consentAccepted = consentCheckbox ? consentCheckbox.checked : true;

    clearConsentError();

    if (!name || !consentAccepted) {
      if (!name && !consentAccepted) {
        formError.textContent =
          'Please enter your name and accept our policies before sending on WhatsApp.';
      } else if (!name) {
        formError.textContent = 'Please enter your name before continuing to WhatsApp.';
      } else {
        formError.textContent =
          'Please accept the Privacy Policy, Terms & Conditions, and Refund Policy.';
      }
      formError.classList.remove('hidden');

      if (!name) {
        nameInput?.focus();
      } else {
        consentField?.classList.add('is-invalid');
        consentCheckbox?.setAttribute('aria-invalid', 'true');
        consentCheckbox?.focus();
      }
      return;
    }

    formError.classList.add('hidden');

    const selectedServices = Array.from(
      document.querySelectorAll('.service-chip[aria-pressed="true"]'),
    ).map((el) => el.dataset.serviceChip);

    const recipient = STUDIO_CONFIG.comingSoon?.recipientName || STUDIO_CONFIG.brand.name;
    const lines = [
      `Hi ${recipient}, I'd like to pre-order a slot!`,
      '',
      `Name: ${name}`,
      `Interest: ${selectedServices.length ? selectedServices.join(', ') : 'General Pre-Order'}`,
    ];
    if (contact) lines.push(`Brand / Contact: ${contact}`);
    if (note) lines.push(`Note: ${note}`);
    lines.push('', 'Policy Consent: Accepted Privacy Policy, Terms & Conditions, and Refund Policy');

    const message = lines.join('\n');
    const waUrl = buildWhatsAppUrl(message);
    lastMessage = message;

    if (successSummary) {
      successSummary.textContent = `Thanks, ${name}. Your pre-order message is ready—continue the discussion directly on WhatsApp.`;
    }
    if (previewEl) previewEl.textContent = message;
    if (waHandoffLink) waHandoffLink.href = waUrl;

    form.classList.add('hidden');
    formSuccess.classList.remove('hidden');

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  });

  copyBtn?.addEventListener('click', async () => {
    if (!lastMessage) return;
    try {
      await navigator.clipboard.writeText(lastMessage);
      const prev = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyBtn.textContent = prev;
      }, 1800);
    } catch {
      copyBtn.textContent = 'Select Text Above';
    }
  });

  resetBtn?.addEventListener('click', () => {
    formSuccess.classList.add('hidden');
    form.classList.remove('hidden');
  });
}

function initEntranceAnimations(gsapInstance) {
  if (!gsapInstance || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  if (document.querySelector('.gsap-hero')) {
    gsapInstance.from('.gsap-hero', {
      y: 18,
      opacity: 0,
      duration: 0.55,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });
  }

  if (document.querySelector('.gsap-cs-panel')) {
    gsapInstance.from('.gsap-cs-panel', {
      y: 22,
      opacity: 0,
      duration: 0.6,
      delay: 0.12,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });
  }
}

async function bootstrapComingSoon() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gsapPromise = prefersReducedMotion
    ? Promise.resolve(null)
    : import('gsap')
        .then((mod) => mod.default)
        .catch(() => null);

  await waitForDomReady();
  setLoaderProgress(45, 'INITIALIZING LAUNCH PAGE...');

  hydrateBrandAndSocials();
  hydrateLegalMetadata();
  hydrateComingSoonCopy();
  initCountdown();
  initServiceChips();
  initPreorderForm();

  setLoaderProgress(72, 'LOADING FONTS & COUNTDOWN...');

  const boundedGsapPromise = Promise.race([
    gsapPromise,
    new Promise((resolve) => window.setTimeout(() => resolve(null), 1800)),
  ]);

  const [, gsapInstance] = await Promise.all([
    waitForPageReady({ minDurationMs: 260, maxWaitMs: 3200 }),
    boundedGsapPromise,
  ]);

  hidePageLoader({
    onReveal: () => {
      initEntranceAnimations(gsapInstance);
    },
  });
}

bootstrapComingSoon();
