/**
 * Ansh Studio — Coming Soon & WhatsApp Pre-Order Form Entrypoint
 * Hydrates branding, countdown timer, direct WhatsApp link,
 * and low-friction pre-order lead capture handoff to WhatsApp.
 */

import { STUDIO_CONFIG } from './config.js';
import { getActiveLang, initLanguageToggle, t } from './i18n.js';
import { initThemeCord } from './themeCord.js';
import {
  attachClipboardCopy,
  bindFieldValidation,
  buildWhatsAppUrl,
  hydrateBrandAndSocials,
  hydrateLegalMetadata,
  hydrateYouTubeChannel,
  initServiceChips,
  validateNameField,
  validateOptionalContactField,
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

  const renderCopy = () => {
    const isHinglish = getActiveLang() === 'hinglish';
    const eyebrowEl = document.getElementById('cs-eyebrow');
    const headlineEl = document.getElementById('cs-headline');
    const descEl = document.getElementById('cs-desc');

    if (eyebrowEl) eyebrowEl.textContent = isHinglish ? t('cs.eyebrow') : cfg.eyebrow;
    if (headlineEl) headlineEl.textContent = isHinglish ? t('cs.headline') : cfg.headline;
    if (descEl) descEl.textContent = isHinglish ? t('cs.desc') : cfg.description;

    const directHref = buildWhatsAppUrl(
      cfg.directWhatsAppMessage || `Hi ${STUDIO_CONFIG.brand.name}, I'd like to book an early project spot!`,
    );
    document.querySelectorAll('[data-wa-preorder="direct"]').forEach((link) => {
      link.setAttribute('href', directHref);
    });
  };

  renderCopy();
  window.addEventListener('ansh:lang-change', renderCopy);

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
  const statusEl = document.getElementById('cs-countdown-status-label') || document.getElementById('cs-countdown-status');

  if (!cfg?.launchDate || !daysEl || !hoursEl || !minsEl || !secsEl) return;

  const targetMs = Date.parse(cfg.launchDate);
  if (Number.isNaN(targetMs)) return;

  const renderTargetLabel = () => {
    if (!targetLabel) return;
    const formatted = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(targetMs));
    targetLabel.textContent = t('cs.launchPrefix', { date: formatted });
  };

  renderTargetLabel();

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
      if (statusEl) statusEl.textContent = t('cs.countdownOpen');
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
  window.addEventListener('ansh:lang-change', () => {
    renderTargetLabel();
    tick();
  });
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
  const nameHintEl = document.getElementById('cs-name-hint');
  const contactInput = document.getElementById('cs-contact');
  const contactHintEl = document.getElementById('cs-contact-hint');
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
      const nameResult = validateNameField(nameInput?.value);
      const contactResult = validateOptionalContactField(contactInput?.value);
      const hasConsent = consentCheckbox ? consentCheckbox.checked : true;
      if (nameResult.valid && contactResult.valid && hasConsent) {
        formError.classList.add('hidden');
      } else if (!nameResult.valid) {
        formError.textContent = nameResult.message;
      } else if (!contactResult.valid) {
        formError.textContent = contactResult.message;
      } else {
        formError.textContent = t('form.consentError');
      }
    }
  }

  const nameValidator = bindFieldValidation({
    input: nameInput,
    hint: nameHintEl,
    validate: validateNameField,
    neutralMessage: () => t('val.nameNeutral'),
    warnImmediately: (r) => r.hasBadChars,
    onStatusChange: syncValidation,
  });

  const contactValidator = bindFieldValidation({
    input: contactInput,
    hint: contactHintEl,
    validate: validateOptionalContactField,
    neutralMessage: () => t('val.contactOptional'),
    warnImmediately: (r) => Boolean(r.hasEarlyError),
    onStatusChange: syncValidation,
  });

  consentCheckbox?.addEventListener('change', syncValidation);

  function buildPreorderPayload() {
    const nameResult = validateNameField(nameInput?.value);
    const contactResult = validateOptionalContactField(contactInput?.value);
    const consentAccepted = consentCheckbox ? consentCheckbox.checked : true;
    if (!nameResult.valid || !contactResult.valid || !consentAccepted) return null;

    const name = nameResult.value || (nameInput?.value || '').replace(/\s+/g, ' ').trim();
    const contact = contactResult.value || '';
    const note = (noteInput?.value || '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

    const selectedServices = Array.from(
      document.querySelectorAll('.service-chip[aria-pressed="true"]'),
    ).map((el) => el.dataset.serviceChip);

    const recipient = STUDIO_CONFIG.comingSoon?.recipientName || STUDIO_CONFIG.brand.name;
    const lines = [
      t('cs.waGreeting', { recipient }),
      '',
      `${t('form.waName')}: ${name}`,
      `${t('cs.waService')}: ${selectedServices.length ? selectedServices.join(', ') : t('cs.waServiceFallback')}`,
    ];
    if (contact) lines.push(`${t('cs.waContact')}: ${contact}`);
    if (note) lines.push(`${t('cs.waNote')}: ${note}`);
    lines.push('', t('form.waPolicies'));

    const message = lines.join('\n');
    return { name, message, waUrl: buildWhatsAppUrl(message) };
  }

  function updatePreorderPreview(payload) {
    lastMessage = payload.message;
    if (successSummary) {
      successSummary.textContent = t('cs.successSummary', { name: payload.name });
    }
    if (previewEl) previewEl.textContent = payload.message;
    if (waHandoffLink) waHandoffLink.href = payload.waUrl;
  }

  window.addEventListener('ansh:lang-change', () => {
    syncValidation();
    if (!formSuccess.classList.contains('hidden')) {
      const updated = buildPreorderPayload();
      if (updated) updatePreorderPreview(updated);
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameResult = nameValidator.render(true);
    const contactResult = contactValidator.render(true);
    const consentAccepted = consentCheckbox ? consentCheckbox.checked : true;

    clearConsentError();

    if (!nameResult.valid || !contactResult.valid || !consentAccepted) {
      if (!nameResult.valid) {
        formError.textContent = nameResult.message;
        nameInput?.focus();
      } else if (!contactResult.valid) {
        formError.textContent = contactResult.message;
        contactInput?.focus();
      } else {
        formError.textContent = t('form.consentError');
        consentField?.classList.add('is-invalid');
        consentCheckbox?.setAttribute('aria-invalid', 'true');
        consentCheckbox?.focus();
      }
      formError.classList.remove('hidden');
      return;
    }

    formError.classList.add('hidden');
    const payload = buildPreorderPayload();
    if (!payload) return;

    updatePreorderPreview(payload);
    form.classList.add('hidden');
    formSuccess.classList.remove('hidden');

    window.open(payload.waUrl, '_blank', 'noopener,noreferrer');
  });

  attachClipboardCopy(
    copyBtn,
    () => lastMessage,
    () => t('form.copiedBtn'),
    () => t('form.copyBtn'),
  );

  resetBtn?.addEventListener('click', () => {
    formSuccess.classList.add('hidden');
    form.classList.remove('hidden');
  });
}

function initEntranceAnimations(gsapInstance) {
  if (!gsapInstance || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  if (document.querySelector('.gsap-hero')) {
    gsapInstance.from('.gsap-hero', {
      y: 16,
      opacity: 0,
      duration: 0.42,
      stagger: 0.06,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });
  }

  if (document.querySelector('.gsap-cs-panel')) {
    gsapInstance.from('.gsap-cs-panel', {
      y: 18,
      opacity: 0,
      duration: 0.48,
      delay: 0.08,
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
  initLanguageToggle();
  setLoaderProgress(45, t('loader.openingLaunch'));

  hydrateBrandAndSocials();
  hydrateYouTubeChannel();
  hydrateLegalMetadata();
  hydrateComingSoonCopy();
  initCountdown();
  initServiceChips();
  initPreorderForm();
  initThemeCord();

  setLoaderProgress(72, t('loader.loadingFonts'));

  const boundedGsapPromise = Promise.race([
    gsapPromise,
    new Promise((resolve) => window.setTimeout(() => resolve(null), 1800)),
  ]);

  const [, gsapInstance] = await Promise.all([
    waitForPageReady({ minDurationMs: 140, maxWaitMs: 2800 }),
    boundedGsapPromise,
  ]);

  hidePageLoader({
    onReveal: () => {
      initEntranceAnimations(gsapInstance);
    },
  });
}

bootstrapComingSoon();
