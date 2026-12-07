/**
 * Ansh Studio — Interactive UI Controller
 * Handles mobile menu, Selected Work lightbox modal, custom-quote gig selector,
 * form validation, and WhatsApp / Email brief handoff.
 */

import { STUDIO_CONFIG } from './config.js';
import { getActiveLang, initLanguageToggle, t } from './i18n.js';
import { initThemeCord } from './themeCord.js';

function loc(key, fallbackEn) {
  return getActiveLang() === 'hinglish' ? t(key) : fallbackEn;
}

export function isSafeHttpUrl(raw) {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateNameField(raw) {
  const cleaned = (raw || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return {
      valid: false,
      reason: 'empty',
      hasBadChars: false,
      message: t('val.nameEmpty'),
    };
  }
  if (/\d/.test(cleaned)) {
    return {
      valid: false,
      reason: 'digits',
      hasBadChars: true,
      message: t('val.nameDigits'),
    };
  }
  if (!/^[\p{L}\s'’.\-]+$/u.test(cleaned)) {
    return {
      valid: false,
      reason: 'symbols',
      hasBadChars: true,
      message: t('val.nameSymbols'),
    };
  }
  if (!/^\p{L}/u.test(cleaned) || /([’'.\-])\1/.test(cleaned)) {
    return {
      valid: false,
      reason: 'punctuation',
      hasBadChars: true,
      message: t('val.namePunct'),
    };
  }
  const letterCount = (cleaned.match(/\p{L}/gu) || []).length;
  if (letterCount < 2) {
    return {
      valid: false,
      reason: 'short',
      hasBadChars: false,
      message: t('val.nameShort'),
    };
  }
  return {
    valid: true,
    reason: 'ok',
    hasBadChars: false,
    value: cleaned,
    message: t('val.nameOk'),
  };
}

export function validateEmailField(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return {
      valid: false,
      reason: 'empty',
      hasEarlyError: false,
      message: t('val.emailEmpty'),
    };
  }
  if (/\s/.test(trimmed)) {
    return {
      valid: false,
      reason: 'spaces',
      hasEarlyError: true,
      message: t('val.emailSpaces'),
    };
  }

  const parts = trimmed.split('@');
  if (parts.length === 1) {
    return {
      valid: false,
      reason: 'missing-at',
      hasEarlyError: false,
      message: t('val.emailMissingAt'),
    };
  }
  if (parts.length > 2) {
    return {
      valid: false,
      reason: 'multi-at',
      hasEarlyError: true,
      message: t('val.emailMultiAt'),
    };
  }

  const [local, domain] = parts;
  if (!local) {
    return {
      valid: false,
      reason: 'missing-local',
      hasEarlyError: false,
      message: t('val.emailMissingLocal'),
    };
  }
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return {
      valid: false,
      reason: 'bad-local',
      hasEarlyError: true,
      message: t('val.emailBadLocal'),
    };
  }
  if (!/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) {
    return {
      valid: false,
      reason: 'bad-chars',
      hasEarlyError: true,
      message: t('val.emailBadChars'),
    };
  }
  if (!domain) {
    return {
      valid: false,
      reason: 'missing-domain',
      hasEarlyError: false,
      message: t('val.emailMissingDomain'),
    };
  }
  if (!domain.includes('.')) {
    return {
      valid: false,
      reason: 'missing-tld',
      hasEarlyError: false,
      message: t('val.emailMissingTld'),
    };
  }
  if (domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) {
    return {
      valid: false,
      reason: 'bad-domain',
      hasEarlyError: false,
      message: t('val.emailBadDomain'),
    };
  }

  const labels = domain.split('.');
  const tld = labels[labels.length - 1] || '';
  if (
    !/^[a-zA-Z0-9.-]+$/.test(domain) ||
    labels.some((lbl) => !lbl || lbl.startsWith('-') || lbl.endsWith('-')) ||
    !/^[a-zA-Z]{2,24}$/.test(tld)
  ) {
    return {
      valid: false,
      reason: 'invalid-domain',
      hasEarlyError: false,
      message: t('val.emailInvalidDomain'),
    };
  }

  return {
    valid: true,
    reason: 'ok',
    hasEarlyError: false,
    value: trimmed.toLowerCase(),
    message: t('val.emailOk'),
  };
}

export function validateOptionalContactField(raw) {
  const trimmed = (raw || '').trim();
  const collapsed = trimmed.replace(/\s+/g, ' ');
  if (!collapsed) {
    return {
      valid: true,
      optionalEmpty: true,
      value: '',
      message: t('val.contactOptional'),
    };
  }
  if (collapsed.includes('@')) {
    return validateEmailField(collapsed);
  }
  if (/[<>{}`]/.test(collapsed)) {
    return {
      valid: false,
      hasEarlyError: true,
      reason: 'symbols',
      message: t('val.contactSymbols'),
    };
  }
  if (collapsed.length < 2) {
    return {
      valid: false,
      hasEarlyError: false,
      reason: 'short',
      message: t('val.contactShort'),
    };
  }
  return {
    valid: true,
    value: collapsed,
    message: t('val.contactOk'),
  };
}

export function setFieldFeedback(inputEl, hintEl, state, message = '') {
  const isPositive = state === 'valid' || state === 'normalized';
  const isError = state === 'invalid';

  if (inputEl) {
    inputEl.classList.toggle('is-valid', isPositive);
    inputEl.classList.toggle('is-invalid', isError);
    if (isError) {
      inputEl.setAttribute('aria-invalid', 'true');
    } else {
      inputEl.removeAttribute('aria-invalid');
    }
  }

  if (!hintEl) return;
  hintEl.classList.toggle('is-valid', state === 'valid');
  hintEl.classList.toggle('is-normalized', state === 'normalized');
  hintEl.classList.toggle('is-invalid', isError);

  if (!message) {
    hintEl.replaceChildren();
    return;
  }

  if (isPositive || isError) {
    const icon = document.createElement('span');
    icon.className = 'material-symbols-outlined field-hint-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = isError ? 'error' : 'check_circle';

    const copy = document.createElement('span');
    copy.textContent = message;
    hintEl.replaceChildren(icon, copy);
  } else {
    hintEl.textContent = message;
  }
}

export function bindFieldValidation({
  input,
  hint,
  validate,
  neutralMessage = '',
  warnImmediately = null,
  onNormalize = null,
  onStatusChange = null,
}) {
  let touched = false;
  let submitAttempted = false;

  function resolveNeutral() {
    return typeof neutralMessage === 'function' ? neutralMessage() : neutralMessage;
  }

  function render(forceShowErrors = false) {
    if (forceShowErrors) submitAttempted = true;
    const result = validate(input?.value || '');
    const showError = touched || submitAttempted || (warnImmediately ? warnImmediately(result) : false);

    if (result.valid) {
      const state = result.optionalEmpty ? 'neutral' : result.state || 'valid';
      setFieldFeedback(input, hint, state, result.message ?? resolveNeutral());
    } else if (showError || forceShowErrors) {
      setFieldFeedback(input, hint, 'invalid', result.message);
    } else {
      setFieldFeedback(input, hint, 'neutral', resolveNeutral());
    }
    return result;
  }

  input?.addEventListener('input', () => {
    render(false);
    onStatusChange?.();
  });

  input?.addEventListener('blur', () => {
    touched = true;
    const result = render(false);
    if (onNormalize) onNormalize(result);
    onStatusChange?.();
  });

  window.addEventListener('ansh:lang-change', () => {
    render(false);
  });

  return { render };
}

export function attachClipboardCopy(
  button,
  getText,
  copiedLabel = () => t('form.copiedBtn'),
  defaultLabel = () => t('form.copyBtn'),
) {
  if (!button) return;
  let resetTimer = null;
  const resolveCopyLabel = () => (typeof copiedLabel === 'function' ? copiedLabel() : copiedLabel);
  const resolveDefaultLabel = () =>
    typeof defaultLabel === 'function' ? defaultLabel() : defaultLabel;

  button.addEventListener('click', async () => {
    const text = typeof getText === 'function' ? getText() : '';
    if (!text) return;
    clearTimeout(resetTimer);
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = resolveCopyLabel();
      button.classList.add('is-copied');
      resetTimer = setTimeout(() => {
        button.textContent = resolveDefaultLabel();
        button.classList.remove('is-copied');
        resetTimer = null;
      }, 1800);
    } catch {
      button.classList.remove('is-copied');
      button.textContent = t('form.copyFallback');
    }
  });
}

export function buildWhatsAppUrl(message) {
  const waDigits = STUDIO_CONFIG.contact.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`;
}

function createCheckIcon() {
  const icon = document.createElement('span');
  icon.className = 'material-symbols-outlined gig-feature-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = 'check_circle';
  return icon;
}

export function initUI() {
  initLanguageToggle();
  hydrateBrandAndSocials();
  hydrateYouTubeChannel();
  hydrateLegalMetadata();
  initHeaderNav();
  initTopAnchorLinks();
  initMobileNav();
  initThemeCord();
  const gigApi = initGigSelector();
  initServiceChips();
  initWorkModal(gigApi);
  initBriefForm();
}

export function hydrateBrandAndSocials() {
  const headerName = document.getElementById('brand-header-name');
  const footerName = document.getElementById('brand-footer-name');
  if (headerName) headerName.textContent = STUDIO_CONFIG.brand.name;
  if (footerName) footerName.textContent = STUDIO_CONFIG.brand.name;

  const socialsContainer = document.getElementById('footer-socials');
  if (!socialsContainer) return;

  socialsContainer.replaceChildren();
  for (const social of STUDIO_CONFIG.socials) {
    if (!isSafeHttpUrl(social.url)) continue;
    const link = document.createElement('a');
    link.href = social.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'footer-social-link t-label-md';
    link.textContent = social.label;
    if (social.handle) {
      link.title = social.handle;
      link.setAttribute('aria-label', `${social.label} (${social.handle})`);
    }
    socialsContainer.appendChild(link);
  }
}

export function hydrateYouTubeChannel() {
  const yt = STUDIO_CONFIG.youtubeChannel;
  if (!yt) return;

  const renderChannelCopy = () => {
    document.querySelectorAll('[data-yt-channel-link]').forEach((link) => {
      if (yt.url && isSafeHttpUrl(yt.url)) link.setAttribute('href', yt.url);
    });

    const kickerEl = document.getElementById('yt-channel-kicker');
    const nameEl = document.getElementById('yt-channel-name');
    const handleEl = document.getElementById('yt-channel-handle');
    const descEl = document.getElementById('yt-channel-desc');
    const tagsEl = document.getElementById('yt-channel-tags');
    const ctaLabelEl = document.getElementById('yt-channel-cta-label');
    const stageHandleEl = document.getElementById('yt-stage-handle');
    const stageCaptionEl = document.getElementById('yt-stage-caption');
    const csNameEl = document.getElementById('cs-yt-name');

    if (kickerEl && yt.kicker) kickerEl.textContent = loc('yt.kicker', yt.kicker);
    if (nameEl && yt.name) nameEl.textContent = yt.name;
    if (handleEl && yt.handle) handleEl.textContent = yt.handle;
    if (descEl && yt.description) descEl.textContent = loc('yt.desc', yt.description);
    if (ctaLabelEl && yt.ctaLabel) ctaLabelEl.textContent = loc('yt.cta', yt.ctaLabel);
    if (stageHandleEl && yt.handle) stageHandleEl.textContent = yt.handle.toUpperCase();
    if (stageCaptionEl && yt.previewLine) stageCaptionEl.textContent = loc('yt.previewLine', yt.previewLine);
    if (csNameEl && yt.name && yt.handle) csNameEl.textContent = `${yt.name} · ${yt.handle}`;

    if (tagsEl && Array.isArray(yt.tags) && yt.tags.length) {
      tagsEl.replaceChildren();
      yt.tags.forEach((tag, i) => {
        const span = document.createElement('span');
        span.className = 'yt-tag-pill t-label-sm';
        span.textContent = loc(`yt.tag${i}`, tag);
        tagsEl.appendChild(span);
      });
    }
  };

  renderChannelCopy();
  window.addEventListener('ansh:lang-change', renderChannelCopy);
}

export function hydrateLegalMetadata() {
  document.querySelectorAll('[data-brand-name]').forEach((el) => {
    el.textContent = STUDIO_CONFIG.brand.name;
  });

  document.querySelectorAll('[data-contact-email]').forEach((el) => {
    el.textContent = STUDIO_CONFIG.contact.email;
    if (el.tagName === 'A') {
      el.setAttribute('href', `mailto:${STUDIO_CONFIG.contact.email}`);
    }
  });

  document.querySelectorAll('[data-legal-updated]').forEach((el) => {
    el.textContent = STUDIO_CONFIG.legal.lastUpdated;
  });

  const yearEl = document.getElementById('footer-copyright-year');
  if (yearEl) yearEl.textContent = STUDIO_CONFIG.legal.copyrightYear;
}

export function initHeaderNav() {
  const nav = document.querySelector('.nav-desktop');
  if (!nav) return;

  const links = Array.from(nav.querySelectorAll('.nav-link'));
  if (!links.length) return;

  let hoverPill = nav.querySelector('.nav-pill-hover');
  let activePill = nav.querySelector('.nav-pill-active');

  if (!hoverPill) {
    hoverPill = document.createElement('span');
    hoverPill.className = 'nav-pill nav-pill-hover';
    hoverPill.setAttribute('aria-hidden', 'true');
    nav.prepend(hoverPill);
  }
  if (!activePill) {
    activePill = document.createElement('span');
    activePill.className = 'nav-pill nav-pill-active';
    activePill.setAttribute('aria-hidden', 'true');
    nav.prepend(activePill);
  }

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  let activeLink = null;
  let hoveredLink = null;
  let scrollLockTargetId = null;
  let scrollLockUntil = 0;
  let scrollRafId = null;

  function movePill(pill, target, { instant = false } = {}) {
    if (!pill) return;
    if (!target) {
      pill.classList.remove('is-visible');
      return;
    }

    const x = target.offsetLeft;
    const width = target.offsetWidth;
    if (width <= 0) return;

    const shouldSnap = instant || prefersReducedMotion || !pill.classList.contains('is-visible');
    if (shouldSnap) {
      pill.classList.add('is-instant');
      pill.style.width = `${width}px`;
      pill.style.transform = `translate3d(${x}px, 0, 0)`;
      void pill.offsetWidth;
      pill.classList.remove('is-instant');
      pill.classList.add('is-visible');
      return;
    }

    pill.style.width = `${width}px`;
    pill.style.transform = `translate3d(${x}px, 0, 0)`;
  }

  function setActiveLink(nextLink, { instant = false } = {}) {
    activeLink = nextLink || null;
    for (const link of links) {
      const isCurrent = link === activeLink;
      link.classList.toggle('is-active', isCurrent);
      if (isCurrent) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    }
    movePill(activePill, activeLink, { instant });
  }

  const sectionEntries = links
    .map((link) => {
      try {
        const url = new URL(link.href, window.location.href);
        if (url.pathname !== window.location.pathname || !url.hash) return null;
        const target = document.getElementById(url.hash.slice(1));
        return target ? { link, target, id: url.hash.slice(1) } : null;
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  for (const link of links) {
    link.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      hoveredLink = link;
      movePill(hoverPill, link);
    });

    link.addEventListener('focus', () => {
      if (!link.matches(':focus-visible')) return;
      hoveredLink = link;
      movePill(hoverPill, link);
    });

    link.addEventListener('click', () => {
      const entry = sectionEntries.find((item) => item.link === link);
      if (!entry) return;
      scrollLockTargetId = entry.id;
      scrollLockUntil = performance.now() + 900;
      setActiveLink(link);
    });
  }

  nav.addEventListener('pointerleave', () => {
    hoveredLink = null;
    movePill(hoverPill, null);
  });

  nav.addEventListener('focusout', (e) => {
    if (nav.contains(e.relatedTarget)) return;
    hoveredLink = null;
    movePill(hoverPill, null);
  });

  function updateActiveFromScroll({ instant = false } = {}) {
    if (!sectionEntries.length) return;

    if (scrollLockTargetId) {
      const lockedEntry = sectionEntries.find((item) => item.id === scrollLockTargetId);
      const lockedTop = lockedEntry?.target.getBoundingClientRect().top ?? 999;
      if (performance.now() < scrollLockUntil && Math.abs(lockedTop) > 120) {
        return;
      }
      scrollLockTargetId = null;
    }

    const headerEl = nav.closest('.site-header');
    const anchorY = (headerEl?.offsetHeight || 64) + 120;
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

    let matchedLink = null;
    if (atBottom) {
      matchedLink = sectionEntries[sectionEntries.length - 1].link;
    } else {
      for (const entry of sectionEntries) {
        if (entry.target.getBoundingClientRect().top <= anchorY) {
          matchedLink = entry.link;
        }
      }
    }

    if (matchedLink !== activeLink) {
      setActiveLink(matchedLink, { instant });
    }
  }

  if (sectionEntries.length) {
    const cancelScrollLock = () => {
      scrollLockTargetId = null;
    };
    window.addEventListener('wheel', cancelScrollLock, { passive: true });
    window.addEventListener('touchstart', cancelScrollLock, { passive: true });

    window.addEventListener(
      'scroll',
      () => {
        if (scrollRafId !== null) return;
        scrollRafId = window.requestAnimationFrame(() => {
          scrollRafId = null;
          updateActiveFromScroll();
        });
      },
      { passive: true },
    );

    const initialHashId = window.location.hash ? window.location.hash.slice(1) : '';
    const hashEntry = initialHashId
      ? sectionEntries.find((item) => item.id === initialHashId)
      : null;

    if (hashEntry) {
      setActiveLink(hashEntry.link, { instant: true });
    } else {
      updateActiveFromScroll({ instant: true });
    }
  }

  function syncPillPositions() {
    if (activeLink) movePill(activePill, activeLink, { instant: true });
    if (hoveredLink) movePill(hoverPill, hoveredLink, { instant: true });
  }

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(syncPillPositions);
    ro.observe(nav);
  } else {
    window.addEventListener('resize', syncPillPositions, { passive: true });
  }

  document.fonts?.ready?.then(syncPillPositions);
}

/**
 * Scroll cleanly to y = 0 for same-page #top anchors (e.g. header logo link)
 * instead of relying on element anchor offsets beneath the sticky header.
 */
export function initTopAnchorLinks() {
  const topLinks = document.querySelectorAll('a[href="#top"]');
  if (!topLinks.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  topLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }

      event.preventDefault();
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });

      if (window.location.hash) {
        try {
          window.history.replaceState(
            null,
            '',
            `${window.location.pathname}${window.location.search}`,
          );
        } catch {
          // Ignore History API restrictions on sandboxed/file origins.
        }
      }
    });
  });
}

export function initMobileNav() {
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!mobileBtn || !mobileMenu) return;

  function setDrawerOpen(open) {
    mobileMenu.classList.toggle('hidden', !open);
    mobileBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.closest('.site-header')?.classList.toggle('has-mobile-drawer-open', open);
  }

  mobileBtn.addEventListener('click', () => {
    const isHidden = mobileMenu.classList.contains('hidden');
    setDrawerOpen(isHidden);
  });

  mobileMenu.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !mobileMenu.classList.contains('hidden')) {
      setDrawerOpen(false);
      mobileBtn.focus();
    }
  });
}

function initGigSelector() {
  const packageSelect = document.getElementById('gig-package');
  const timelineSelect = document.getElementById('project-timeline');
  const summaryEl = document.getElementById('selected-tier-summary');
  const summaryBar = summaryEl?.closest('.gig-summary-bar');
  const rushBtn = document.getElementById('rush-toggle-btn');
  const trackBtns = document.querySelectorAll('.gig-track-btn');
  const gigCards = document.querySelectorAll('.gig-card');

  let activeTrack = 'bundle';
  let isRush = false;
  let selectedTierIdx = 1;

  function formatTurnaround(days) {
    const unit = days === 1 ? t('gig.daySingle') : t('gig.dayPlural');
    return `${days} ${unit}`;
  }

  function formatCanonicalTurnaround(days) {
    return `${days} ${days === 1 ? 'Day' : 'Days'}`;
  }

  function formatLocalizedStaticOptionText(canonicalValue) {
    if (canonicalValue === 'Not Sure / Custom Request') return t('gig.customOpt');
    for (const [trackKey, trackObj] of Object.entries(STUDIO_CONFIG.gigCatalog)) {
      for (let i = 0; i < trackObj.tiers.length; i += 1) {
        const tier = trackObj.tiers[i];
        const cand = `${trackObj.label} — ${tier.title} (${formatCanonicalTurnaround(tier.days)} · From ${tier.price})`;
        if (cand === canonicalValue) {
          const trackLoc = loc(`gig.track.${trackKey}`, trackObj.label);
          const title = loc(`gig.${trackKey}.${i}.title`, tier.title);
          return `${trackLoc} — ${title} (${formatTurnaround(tier.days)} · ${t('gig.quoteFrom', { price: tier.price })})`;
        }
      }
    }
    return canonicalValue;
  }

  function pulseSummaryBar() {
    if (!summaryBar) return;
    summaryBar.classList.remove('is-updated');
    void summaryBar.offsetWidth;
    summaryBar.classList.add('is-updated');
  }

  function renderGigTiers(animateSummary = false) {
    const trackData = STUDIO_CONFIG.gigCatalog[activeTrack];
    if (!trackData || !trackData.tiers.length) return;
    if (selectedTierIdx < 0 || selectedTierIdx >= trackData.tiers.length) {
      selectedTierIdx = trackData.tiers.length - 1;
    }

    trackBtns.forEach((btn) => {
      const active = btn.dataset.serviceTrack === activeTrack;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (rushBtn) {
      rushBtn.classList.toggle('is-active', isRush);
      rushBtn.setAttribute('aria-pressed', String(isRush));
    }

    gigCards.forEach((card, idx) => {
      const tier = trackData.tiers[idx];
      if (!tier) return;

      const keyBase = `gig.${activeTrack}.${idx}`;
      const isSelected = idx === selectedTierIdx;
      const days = isRush ? tier.rushDays : tier.days;
      const daysUnitCaps = days === 1 ? t('gig.dayCapsSingle') : t('gig.dayCapsPlural');
      const daysCaps = `${days} ${daysUnitCaps}${isRush ? t('gig.rushCaps') : ''}`;

      card.classList.toggle('is-selected', isSelected);

      const metaEl = card.querySelector('.gig-tier-meta');
      const titleEl = card.querySelector('.gig-tier-title');
      const descEl = card.querySelector('.gig-tier-desc');
      const listEl = card.querySelector('.gig-tier-list');
      const kickerEl = card.querySelector('.gig-quote-kicker');
      const quoteEl = card.querySelector('.gig-quote-label');
      const btnEl = card.querySelector('.select-gig-btn');

      const localizedTitle = loc(`${keyBase}.title`, tier.title);
      if (metaEl) metaEl.textContent = `${loc(`${keyBase}.meta`, tier.meta)} · ${daysCaps}`;
      if (titleEl) titleEl.textContent = localizedTitle;
      if (descEl) descEl.textContent = loc(`${keyBase}.desc`, tier.desc);
      if (kickerEl) kickerEl.textContent = loc(`${keyBase}.quoteKicker`, tier.quoteKicker);
      if (quoteEl) {
        const basePrice = t('gig.quoteFrom', { price: tier.price });
        quoteEl.textContent = isRush ? `${basePrice}${t('gig.prioritySuffix')}` : basePrice;
      }

      if (listEl) {
        listEl.replaceChildren();
        tier.features.forEach((feat, fIdx) => {
          const li = document.createElement('li');
          li.className = 'gig-feature-item t-body-md';
          const text = document.createElement('span');
          text.textContent = loc(`${keyBase}.f${fIdx}`, feat);
          li.append(createCheckIcon(), text);
          listEl.appendChild(li);
        });
      }

      if (btnEl) {
        btnEl.className = `btn select-gig-btn ${isSelected ? 'btn-primary' : 'btn-secondary'}`;
        btnEl.textContent = isSelected ? t('gig.selectedBtn') : t('gig.chooseBtn');
        btnEl.setAttribute('aria-pressed', String(isSelected));
        btnEl.setAttribute('aria-label', `${isSelected ? t('gig.selectedBtn') : t('gig.chooseBtn')}: ${localizedTitle}`);
      }
    });

    const chosen = trackData.tiers[selectedTierIdx] ?? trackData.tiers[0];
    if (!chosen) return;

    const chosenIdx = trackData.tiers.indexOf(chosen);
    const chosenKey = `gig.${activeTrack}.${chosenIdx}`;
    const chosenTitleLoc = loc(`${chosenKey}.title`, chosen.title);
    const chosenDays = isRush ? chosen.rushDays : chosen.days;
    const turnaroundLoc = formatTurnaround(chosenDays);
    const rushLabelLoc = isRush ? t('gig.rushTag') : '';
    const priceLoc = t('gig.quoteFrom', { price: chosen.price });
    const priceWithRush = isRush ? `${priceLoc}${t('gig.prioritySuffix')}` : priceLoc;
    const trackLoc = loc(`gig.track.${activeTrack}`, trackData.label);

    const canonicalOptionValue = `${trackData.label} — ${chosen.title} (${formatCanonicalTurnaround(chosenDays)}${isRush ? ' (Rush)' : ''} · From ${chosen.price}${isRush ? ' · Rush Priority' : ''})`;
    const localizedOptionLabel = `${trackLoc} — ${chosenTitleLoc} (${turnaroundLoc}${rushLabelLoc} · ${priceWithRush})`;

    if (summaryEl) {
      summaryEl.textContent = `${trackLoc} · ${chosenTitleLoc} — ${priceWithRush} · ${turnaroundLoc}${rushLabelLoc}`;
    }
    if (animateSummary) pulseSummaryBar();

    if (packageSelect) {
      Array.from(packageSelect.options).forEach((opt) => {
        if (!opt.hasAttribute('data-dynamic')) {
          opt.textContent = formatLocalizedStaticOptionText(opt.value);
        }
      });

      const staticMatch = Array.from(packageSelect.options).find(
        (opt) => !opt.hasAttribute('data-dynamic') && opt.value === canonicalOptionValue,
      );
      let dynamicOpt = packageSelect.querySelector('option[data-dynamic="true"]');
      if (staticMatch) {
        if (dynamicOpt) dynamicOpt.remove();
        packageSelect.value = canonicalOptionValue;
      } else {
        if (!dynamicOpt) {
          dynamicOpt = document.createElement('option');
          dynamicOpt.setAttribute('data-dynamic', 'true');
          packageSelect.insertBefore(dynamicOpt, packageSelect.firstChild);
        }
        dynamicOpt.value = canonicalOptionValue;
        dynamicOpt.textContent = localizedOptionLabel;
        packageSelect.value = canonicalOptionValue;
      }
    }

    if (timelineSelect && isRush) {
      timelineSelect.value = 'Under 7 days (Rush)';
    }
  }

  trackBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTrack = btn.dataset.serviceTrack || 'bundle';
      renderGigTiers(true);
    });
  });

  rushBtn?.addEventListener('click', () => {
    isRush = !isRush;
    renderGigTiers(true);
  });

  gigCards.forEach((card) => {
    card.addEventListener('click', () => {
      const idx = Number.parseInt(card.dataset.tierIndex || '', 10);
      const len = STUDIO_CONFIG.gigCatalog[activeTrack]?.tiers.length ?? 0;
      if (!Number.isNaN(idx) && idx >= 0 && idx < len) {
        selectedTierIdx = idx;
        renderGigTiers(true);
      }
    });
  });

  renderGigTiers(false);
  window.addEventListener('ansh:lang-change', () => renderGigTiers(false));

  return {
    selectPreset(track, tierIndex) {
      if (STUDIO_CONFIG.gigCatalog[track]) activeTrack = track;
      const len = STUDIO_CONFIG.gigCatalog[activeTrack]?.tiers.length ?? 0;
      if (typeof tierIndex === 'number' && tierIndex >= 0 && tierIndex < len) {
        selectedTierIdx = tierIndex;
      } else if (len > 0 && (selectedTierIdx < 0 || selectedTierIdx >= len)) {
        selectedTierIdx = len - 1;
      }
      renderGigTiers(true);
    },
  };
}

export function initServiceChips() {
  document.querySelectorAll('.service-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const next = chip.getAttribute('aria-pressed') !== 'true';
      chip.setAttribute('aria-pressed', String(next));
      chip.classList.toggle('is-active', next);
    });
  });
}

function setActiveServiceChips(targetNames) {
  const desired = new Set(targetNames);
  document.querySelectorAll('.service-chip').forEach((chip) => {
    const label = chip.dataset.serviceChip;
    const active = desired.has(label);
    chip.setAttribute('aria-pressed', String(active));
    chip.classList.toggle('is-active', active);
  });
}

function initWorkModal(gigApi) {
  const modal = document.getElementById('work-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  const passRenderBtn = document.getElementById('modal-pass-render');
  const passWireBtn = document.getElementById('modal-pass-wire');
  const metaEl = document.getElementById('modal-project-meta');
  const titleEl = document.getElementById('modal-project-title');
  const imgEl = document.getElementById('modal-project-img');
  const descEl = document.getElementById('modal-project-desc');
  const specsEl = document.getElementById('modal-project-specs');
  const briefBtn = document.getElementById('modal-brief-btn');
  const cards = document.querySelectorAll('.work-card');

  if (!modal) return;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let activeProject = null;
  let lastTriggerEl = null;
  let closeTimer = null;

  function getFocusableModalElements() {
    return Array.from(
      modal.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );
  }

  function setModalPass(pass) {
    if (!activeProject || !imgEl) return;
    const isWire = pass === 'wireframe';

    imgEl.src = isWire ? activeProject.wireframeImg : activeProject.renderImg;
    imgEl.alt = isWire ? activeProject.wireAlt : activeProject.renderAlt;

    passRenderBtn?.classList.toggle('is-active', !isWire);
    passRenderBtn?.setAttribute('aria-pressed', String(!isWire));
    passWireBtn?.classList.toggle('is-active', isWire);
    passWireBtn?.setAttribute('aria-pressed', String(isWire));
  }

  function populateModalText(project) {
    if (!project) return;
    if (metaEl) metaEl.textContent = loc(`proj.${project.id}.meta`, project.meta);
    if (titleEl) titleEl.textContent = loc(`proj.${project.id}.title`, project.title);
    if (descEl) descEl.textContent = loc(`proj.${project.id}.desc`, project.desc);
    if (specsEl) specsEl.textContent = loc(`proj.${project.id}.specs`, project.specs);
  }

  function openModal(projectId, triggerEl) {
    const project = STUDIO_CONFIG.projects[projectId];
    if (!project) return;

    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }

    activeProject = project;
    lastTriggerEl = triggerEl;

    populateModalText(project);

    setModalPass('render');
    modal.classList.remove('hidden');
    if (!prefersReducedMotion) void modal.offsetWidth;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  }

  window.addEventListener('ansh:lang-change', () => {
    if (activeProject && !modal.classList.contains('hidden')) {
      populateModalText(activeProject);
    }
  });

  function closeModal({ restoreFocus = true } = {}) {
    if (modal.classList.contains('hidden')) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';

    const finishClose = () => {
      closeTimer = null;
      if (!modal.classList.contains('is-open')) {
        modal.classList.add('hidden');
      }
      if (restoreFocus) lastTriggerEl?.focus();
    };

    if (prefersReducedMotion) {
      finishClose();
    } else {
      closeTimer = window.setTimeout(finishClose, 230);
    }
  }

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      openModal(card.dataset.projectId, card);
    });
  });

  passRenderBtn?.addEventListener('click', () => setModalPass('render'));
  passWireBtn?.addEventListener('click', () => setModalPass('wireframe'));
  closeBtn?.addEventListener('click', () => closeModal());

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (modal.classList.contains('hidden')) return;

    if (e.key === 'Escape') {
      closeModal();
      return;
    }

    if (e.key === 'Tab') {
      const focusables = getFocusableModalElements();
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  briefBtn?.addEventListener('click', () => {
    if (!activeProject) return;
    setActiveServiceChips(activeProject.serviceChips);
    gigApi.selectPreset(activeProject.recommendedTrack, activeProject.recommendedTier);
    closeModal({ restoreFocus: false });

    const briefInput = document.getElementById('project-brief');
    if (briefInput && !briefInput.value.trim()) {
      briefInput.value = t('form.similarBrief', {
        title: loc(`proj.${activeProject.id}.title`, activeProject.title),
        meta: loc(`proj.${activeProject.id}.meta`, activeProject.meta),
      });
      briefInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('request')?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  });
}

function initBriefForm() {
  const form = document.getElementById('project-requirement-form');
  const formError = document.getElementById('form-error');
  const formSuccess = document.getElementById('form-success');
  const successSummary = document.getElementById('success-summary');
  const previewEl = document.getElementById('success-brief-preview');
  const whatsappLink = document.getElementById('handoff-whatsapp-link');
  const emailLink = document.getElementById('handoff-email-link');
  const emailSubmitBtn = document.getElementById('submit-email-btn');
  const copyBtn = document.getElementById('copy-brief-btn');
  const resetBtn = document.getElementById('reset-form-btn');
  const nameInput = document.getElementById('client-name');
  const emailInput = document.getElementById('client-email');
  const refInput = document.getElementById('reference-url');
  const refHintEl = document.getElementById('reference-url-hint');
  const briefInput = document.getElementById('project-brief');
  const nameHintEl = document.getElementById('client-name-hint');
  const emailHintEl = document.getElementById('client-email-hint');
  const briefHintEl = document.getElementById('project-brief-hint');
  const consentCheckbox = document.getElementById('policy-consent');
  const consentField = document.getElementById('consent-field');

  if (!form || !formError || !formSuccess) return;

  let lastFormattedBrief = '';
  const MIN_BRIEF_LENGTH = 10;

  function cleanSingleLine(raw) {
    return (raw || '').replace(/\s+/g, ' ').trim();
  }

  function cleanMultilineText(raw) {
    return (raw || '')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function validateBriefField(raw) {
    const cleaned = cleanMultilineText(raw);
    if (!cleaned) {
      return {
        valid: false,
        reason: 'empty',
        message: t('val.briefEmpty'),
      };
    }
    if (cleaned.length < MIN_BRIEF_LENGTH) {
      return {
        valid: false,
        reason: 'short',
        message: t('val.briefShort', { len: cleaned.length, min: MIN_BRIEF_LENGTH }),
      };
    }
    return {
      valid: true,
      value: cleaned,
      message: t('val.briefOk', { len: cleaned.length }),
    };
  }

  function normalizeReferenceUrl(raw) {
    const trimmed = (raw || '').trim();
    if (!trimmed) {
      return {
        value: '',
        addedProtocol: false,
        valid: true,
        optionalEmpty: true,
        message: '',
      };
    }

    let candidate = trimmed;
    let addedProtocol = false;
    const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed);

    if (!hasScheme && !trimmed.startsWith('//') && /^[^\s]+\.[^\s]{2,}/.test(trimmed)) {
      candidate = `https://${trimmed}`;
      addedProtocol = true;
    }

    try {
      const parsed = new URL(candidate);
      const isHttp = parsed.protocol === 'http:' || parsed.protocol === 'https:';
      const hasHost = Boolean(parsed.hostname && parsed.hostname.includes('.'));
      if (isHttp && hasHost) {
        return {
          value: candidate,
          addedProtocol,
          valid: true,
          state: addedProtocol ? 'normalized' : 'valid',
          message: addedProtocol ? t('val.refAddedHttps') : t('val.refOk'),
        };
      }
    } catch {
      /* Fall through to invalid result below */
    }

    return {
      value: trimmed,
      addedProtocol: false,
      valid: false,
      message: t('val.refInvalid'),
    };
  }

  function clearConsentInvalid() {
    consentField?.classList.remove('is-invalid');
    consentCheckbox?.removeAttribute('aria-invalid');
  }

  function isFormStateValid() {
    const nameResult = validateNameField(nameInput?.value);
    const emailResult = validateEmailField(emailInput?.value);
    const briefResult = validateBriefField(briefInput?.value);
    const refResult = normalizeReferenceUrl(refInput?.value);
    const consentAccepted = consentCheckbox ? consentCheckbox.checked : true;
    return {
      fieldsValid: Boolean(nameResult.valid && emailResult.valid && briefResult.valid && refResult.valid),
      requiredValid: Boolean(nameResult.valid && emailResult.valid && briefResult.valid),
      nameResult,
      emailResult,
      briefResult,
      refResult,
      consentAccepted,
      name: nameResult.value || cleanSingleLine(nameInput?.value),
      email: emailResult.value || (emailInput?.value || '').trim().toLowerCase(),
      brief: briefResult.value || cleanMultilineText(briefInput?.value),
    };
  }

  function getFirstIssueMessage(state) {
    if (!state.nameResult.valid) return state.nameResult.message;
    if (!state.emailResult.valid) return state.emailResult.message;
    if (!state.refResult.valid) return state.refResult.message;
    if (!state.briefResult.valid) return state.briefResult.message;
    if (!state.consentAccepted) return t('form.consentError');
    return t('form.reviewError');
  }

  function syncLiveValidation() {
    if (consentCheckbox?.checked) {
      clearConsentInvalid();
    }
    if (!formError.classList.contains('hidden')) {
      const state = isFormStateValid();
      if (state.fieldsValid && state.consentAccepted) {
        formError.classList.add('hidden');
      } else {
        formError.textContent = getFirstIssueMessage(state);
      }
    }
  }

  const nameValidator = bindFieldValidation({
    input: nameInput,
    hint: nameHintEl,
    validate: validateNameField,
    neutralMessage: () => t('val.nameNeutral'),
    warnImmediately: (r) => r.hasBadChars,
    onStatusChange: syncLiveValidation,
  });

  const emailValidator = bindFieldValidation({
    input: emailInput,
    hint: emailHintEl,
    validate: validateEmailField,
    neutralMessage: () => t('val.emailNeutral'),
    warnImmediately: (r) => r.hasEarlyError,
    onStatusChange: syncLiveValidation,
  });

  const refValidator = bindFieldValidation({
    input: refInput,
    hint: refHintEl,
    validate: normalizeReferenceUrl,
    onNormalize: (result) => {
      if (refInput && result?.valid && result.value !== refInput.value) {
        refInput.value = result.value;
      }
    },
    onStatusChange: syncLiveValidation,
  });

  const briefValidator = bindFieldValidation({
    input: briefInput,
    hint: briefHintEl,
    validate: validateBriefField,
    neutralMessage: () => t('val.briefNeutral', { min: MIN_BRIEF_LENGTH }),
    onStatusChange: syncLiveValidation,
  });

  consentCheckbox?.addEventListener('change', syncLiveValidation);

  function buildPayloadFromInputs({ normalizeInputs = true } = {}) {
    const state = isFormStateValid();
    if (!state.fieldsValid || !state.consentAccepted) return null;

    if (normalizeInputs) {
      if (nameInput && state.name) nameInput.value = state.name;
      if (emailInput && state.email) emailInput.value = state.email;
      if (refInput && state.refResult.valid && state.refResult.value !== refInput.value) {
        refInput.value = state.refResult.value;
      }
    }

    const pkgSelectEl = document.getElementById('gig-package');
    const pkg =
      pkgSelectEl?.options[pkgSelectEl.selectedIndex]?.textContent ||
      pkgSelectEl?.value ||
      t('gig.customOpt');
    const timelineSelectEl = document.getElementById('project-timeline');
    const timeline =
      timelineSelectEl?.options[timelineSelectEl.selectedIndex]?.textContent ||
      timelineSelectEl?.value ||
      t('form.timeline4');
    const refUrl = state.refResult.valid ? state.refResult.value : '';

    const activeServices = Array.from(
      document.querySelectorAll('.service-chip[aria-pressed="true"]'),
    ).map((el) => el.dataset.serviceChip);

    const lines = [
      t('form.waGreeting', { brand: STUDIO_CONFIG.brand.name }),
      '',
      `${t('form.waName')}: ${state.name}`,
      `${t('form.waEmail')}: ${state.email}`,
      `${t('form.waServices')}: ${activeServices.length ? activeServices.join(', ') : t('form.waServiceFallback')}`,
      `${t('form.waPackage')}: ${pkg}`,
      `${t('form.waTimeline')}: ${timeline}`,
    ];
    if (refUrl) lines.push(`${t('form.waRef')}: ${refUrl}`);
    lines.push('', `${t('form.waDetails')}:`, state.brief);
    lines.push('', t('form.waPolicies'));

    const briefText = lines.join('\n');
    const waUrl = buildWhatsAppUrl(briefText);
    const subject = `${STUDIO_CONFIG.contact.emailSubjectPrefix} ${pkg} — ${state.name}`;
    const mailUrl = `mailto:${STUDIO_CONFIG.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(briefText)}`;

    return { name: state.name, email: state.email, pkg, briefText, waUrl, mailUrl };
  }

  function collectValidBrief() {
    nameValidator.render(true);
    emailValidator.render(true);
    refValidator.render(true);
    briefValidator.render(true);

    const state = isFormStateValid();
    clearConsentInvalid();

    if (!state.fieldsValid || !state.consentAccepted) {
      formError.textContent = getFirstIssueMessage(state);
      formError.classList.remove('hidden');

      if (!state.nameResult.valid) {
        nameInput?.focus();
      } else if (!state.emailResult.valid) {
        emailInput?.focus();
      } else if (!state.refResult.valid) {
        refInput?.focus();
      } else if (!state.briefResult.valid) {
        briefInput?.focus();
      } else if (!state.consentAccepted) {
        consentField?.classList.add('is-invalid');
        consentCheckbox?.setAttribute('aria-invalid', 'true');
        consentCheckbox?.focus();
      }

      return null;
    }

    formError.classList.add('hidden');
    return buildPayloadFromInputs({ normalizeInputs: true });
  }

  function updateHandoffPreview(payload) {
    lastFormattedBrief = payload.briefText;
    if (successSummary) {
      successSummary.textContent = t('form.successSummary', {
        name: payload.name,
        pkg: payload.pkg,
      });
    }
    if (previewEl) previewEl.textContent = payload.briefText;
    if (whatsappLink) whatsappLink.href = payload.waUrl;
    if (emailLink) emailLink.href = payload.mailUrl;
  }

  function showHandoffPanel(payload, mode) {
    updateHandoffPreview(payload);

    form.classList.add('hidden');
    formSuccess.classList.remove('hidden', 'is-entering');
    void formSuccess.offsetWidth;
    formSuccess.classList.add('is-entering');

    if (mode === 'whatsapp') {
      window.open(payload.waUrl, '_blank', 'noopener,noreferrer');
    } else if (mode === 'email') {
      window.location.href = payload.mailUrl;
    }
  }

  window.addEventListener('ansh:lang-change', () => {
    syncLiveValidation();
    if (!formSuccess.classList.contains('hidden')) {
      const updated = buildPayloadFromInputs({ normalizeInputs: false });
      if (updated) updateHandoffPreview(updated);
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = collectValidBrief();
    if (payload) showHandoffPanel(payload, 'whatsapp');
  });

  emailSubmitBtn?.addEventListener('click', () => {
    const payload = collectValidBrief();
    if (payload) showHandoffPanel(payload, 'email');
  });

  attachClipboardCopy(
    copyBtn,
    () => lastFormattedBrief,
    () => t('form.copiedBtn'),
    () => t('form.copyBtn'),
  );

  resetBtn?.addEventListener('click', () => {
    formSuccess.classList.add('hidden');
    form.classList.remove('hidden');
  });
}
