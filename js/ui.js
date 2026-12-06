/**
 * Ansh Studio — Interactive UI Controller
 * Handles mobile menu, Selected Work lightbox modal, custom-quote gig selector,
 * form validation, and WhatsApp / Email brief handoff.
 */

import { STUDIO_CONFIG } from './config.js';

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
  hydrateBrandAndSocials();
  hydrateLegalMetadata();
  initMobileNav();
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
    const link = document.createElement('a');
    link.href = social.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'footer-social-link t-label-md';
    link.textContent = social.label;
    socialsContainer.appendChild(link);
  }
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

export function initMobileNav() {
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!mobileBtn || !mobileMenu) return;

  function setDrawerOpen(open) {
    mobileMenu.classList.toggle('hidden', !open);
    mobileBtn.setAttribute('aria-expanded', String(open));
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
  const rushBtn = document.getElementById('rush-toggle-btn');
  const trackBtns = document.querySelectorAll('.gig-track-btn');
  const gigCards = document.querySelectorAll('.gig-card');

  let activeTrack = 'bundle';
  let isRush = false;
  let selectedTierIdx = 1;

  function formatTurnaround(days) {
    return `${days} ${days === 1 ? 'Day' : 'Days'}`;
  }

  function renderGigTiers() {
    const trackData = STUDIO_CONFIG.gigCatalog[activeTrack];
    if (!trackData) return;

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

      const isSelected = idx === selectedTierIdx;
      const days = isRush ? tier.rushDays : tier.days;
      const daysCaps = `${days} ${days === 1 ? 'DAY' : 'DAYS'}${isRush ? ' · RUSH' : ''}`;

      card.classList.toggle('is-selected', isSelected);
      card.setAttribute('aria-pressed', String(isSelected));

      const metaEl = card.querySelector('.gig-tier-meta');
      const titleEl = card.querySelector('.gig-tier-title');
      const descEl = card.querySelector('.gig-tier-desc');
      const listEl = card.querySelector('.gig-tier-list');
      const kickerEl = card.querySelector('.gig-quote-kicker');
      const quoteEl = card.querySelector('.gig-quote-label');
      const btnEl = card.querySelector('.select-gig-btn');

      if (metaEl) metaEl.textContent = `${tier.meta} · ${daysCaps}`;
      if (titleEl) titleEl.textContent = tier.title;
      if (descEl) descEl.textContent = tier.desc;
      if (kickerEl) kickerEl.textContent = tier.quoteKicker;
      if (quoteEl) quoteEl.textContent = isRush ? `${tier.quoteLabel} · Priority` : tier.quoteLabel;

      if (listEl) {
        listEl.replaceChildren();
        for (const feat of tier.features) {
          const li = document.createElement('li');
          li.className = 'gig-feature-item t-body-md';
          const text = document.createElement('span');
          text.textContent = feat;
          li.append(createCheckIcon(), text);
          listEl.appendChild(li);
        }
      }

      if (btnEl) {
        btnEl.className = `btn select-gig-btn ${isSelected ? 'btn-primary' : 'btn-secondary'}`;
        btnEl.textContent = isSelected ? 'Selected' : 'Select Scope';
      }
    });

    const chosen = trackData.tiers[selectedTierIdx];
    if (!chosen) return;

    const chosenDays = isRush ? chosen.rushDays : chosen.days;
    const turnaroundText = formatTurnaround(chosenDays);
    const rushLabel = isRush ? ' (Rush)' : '';
    const optionValue = `${chosen.title} (${turnaroundText}${rushLabel} · Custom Quote)`;

    if (summaryEl) {
      summaryEl.textContent = `${chosen.title} — Custom Quote · ${turnaroundText}${rushLabel} · ${trackData.label}`;
    }

    if (packageSelect) {
      let dynamicOpt = packageSelect.querySelector('option[data-dynamic="true"]');
      if (!dynamicOpt) {
        dynamicOpt = document.createElement('option');
        dynamicOpt.setAttribute('data-dynamic', 'true');
        packageSelect.insertBefore(dynamicOpt, packageSelect.firstChild);
      }
      dynamicOpt.value = optionValue;
      dynamicOpt.textContent = optionValue;
      packageSelect.value = optionValue;
    }

    if (timelineSelect && isRush) {
      timelineSelect.value = 'Under 7 days (Rush)';
    }
  }

  trackBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTrack = btn.dataset.serviceTrack || 'bundle';
      renderGigTiers();
    });
  });

  rushBtn?.addEventListener('click', () => {
    isRush = !isRush;
    renderGigTiers();
  });

  gigCards.forEach((card) => {
    const selectCard = () => {
      const idx = Number.parseInt(card.dataset.tierIndex || '', 10);
      if (!Number.isNaN(idx)) {
        selectedTierIdx = idx;
        renderGigTiers();
      }
    };
    card.addEventListener('click', selectCard);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectCard();
      }
    });
  });

  renderGigTiers();

  return {
    selectPreset(track, tierIndex) {
      if (STUDIO_CONFIG.gigCatalog[track]) activeTrack = track;
      if (typeof tierIndex === 'number') selectedTierIdx = tierIndex;
      renderGigTiers();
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

  let activeProject = null;
  let lastTriggerEl = null;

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

  function openModal(projectId, triggerEl) {
    const project = STUDIO_CONFIG.projects[projectId];
    if (!project) return;

    activeProject = project;
    lastTriggerEl = triggerEl;

    if (metaEl) metaEl.textContent = project.meta;
    if (titleEl) titleEl.textContent = project.title;
    if (descEl) descEl.textContent = project.desc;
    if (specsEl) specsEl.textContent = project.specs;

    setModalPass('render');
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  }

  function closeModal() {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
    lastTriggerEl?.focus();
  }

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      openModal(card.dataset.projectId, card);
    });
  });

  passRenderBtn?.addEventListener('click', () => setModalPass('render'));
  passWireBtn?.addEventListener('click', () => setModalPass('wireframe'));
  closeBtn?.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      closeModal();
    }
  });

  briefBtn?.addEventListener('click', () => {
    if (!activeProject) return;
    setActiveServiceChips(activeProject.serviceChips);
    gigApi.selectPreset(activeProject.recommendedTrack, activeProject.recommendedTier);
    closeModal();

    const briefInput = document.getElementById('project-brief');
    if (briefInput && !briefInput.value.trim()) {
      briefInput.value = `Interested in a project similar to "${activeProject.title}" (${activeProject.meta}).`;
    }
    document.getElementById('request')?.scrollIntoView({ behavior: 'smooth' });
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
  const briefInput = document.getElementById('project-brief');
  const consentCheckbox = document.getElementById('policy-consent');
  const consentField = document.getElementById('consent-field');

  if (!form || !formError || !formSuccess) return;

  let lastFormattedBrief = '';

  function isFormStateValid() {
    const name = nameInput?.value.trim() || '';
    const email = emailInput?.value.trim() || '';
    const brief = briefInput?.value.trim() || '';
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const consentAccepted = consentCheckbox ? consentCheckbox.checked : true;
    return {
      fieldsValid: Boolean(name && emailValid && brief),
      consentAccepted,
      name,
      email,
      brief,
    };
  }

  function clearConsentInvalid() {
    consentField?.classList.remove('is-invalid');
    consentCheckbox?.removeAttribute('aria-invalid');
  }

  function syncLiveValidation() {
    if (consentCheckbox?.checked) {
      clearConsentInvalid();
    }
    if (!formError.classList.contains('hidden')) {
      const { fieldsValid, consentAccepted } = isFormStateValid();
      if (fieldsValid && consentAccepted) {
        formError.classList.add('hidden');
      }
    }
  }

  consentCheckbox?.addEventListener('change', syncLiveValidation);
  [nameInput, emailInput, briefInput].forEach((input) => {
    input?.addEventListener('input', syncLiveValidation);
  });

  function collectValidBrief() {
    const { fieldsValid, consentAccepted, name, email, brief } = isFormStateValid();
    const pkg = document.getElementById('gig-package')?.value || 'Custom Project Scope';
    const timeline = document.getElementById('project-timeline')?.value || 'Flexible';
    const refUrl = document.getElementById('reference-url')?.value.trim() || '';

    const activeServices = Array.from(
      document.querySelectorAll('.service-chip[aria-pressed="true"]'),
    ).map((el) => el.dataset.serviceChip);

    clearConsentInvalid();

    if (!fieldsValid || !consentAccepted) {
      if (!fieldsValid && !consentAccepted) {
        formError.textContent =
          'Please enter your name, a valid email address, your project requirements, and accept the Privacy Policy, Terms & Conditions, and Refund Policy before sending.';
      } else if (!fieldsValid) {
        formError.textContent =
          'Please enter your name, a valid email address, and your project requirements before sending.';
      } else {
        formError.textContent =
          'Please accept the Privacy Policy, Terms & Conditions, and Refund Policy before sending.';
      }

      formError.classList.remove('hidden');

      if (!consentAccepted) {
        consentField?.classList.add('is-invalid');
        consentCheckbox?.setAttribute('aria-invalid', 'true');
        if (fieldsValid) consentCheckbox?.focus();
      } else if (!name) {
        nameInput?.focus();
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailInput?.focus();
      } else if (!brief) {
        briefInput?.focus();
      }

      return null;
    }

    formError.classList.add('hidden');

    const lines = [
      `Hi ${STUDIO_CONFIG.brand.name}, I'd like to discuss a project:`,
      '',
      `Name: ${name}`,
      `Email: ${email}`,
      `Services: ${activeServices.length ? activeServices.join(', ') : 'General Inquiry'}`,
      `Selected Scope: ${pkg}`,
      `Target Timeline: ${timeline}`,
    ];
    if (refUrl) lines.push(`Reference Link: ${refUrl}`);
    lines.push('', 'Requirements:', brief);
    lines.push('', 'Policy Consent: Accepted Privacy Policy, Terms & Conditions, and Refund Policy');

    const briefText = lines.join('\n');
    const waUrl = buildWhatsAppUrl(briefText);
    const subject = `${STUDIO_CONFIG.contact.emailSubjectPrefix} ${pkg} — ${name}`;
    const mailUrl = `mailto:${STUDIO_CONFIG.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(briefText)}`;

    return { name, email, pkg, briefText, waUrl, mailUrl };
  }

  function showHandoffPanel(payload, mode) {
    lastFormattedBrief = payload.briefText;

    if (successSummary) {
      successSummary.textContent = `Thanks, ${payload.name}. Your brief for "${payload.pkg}" is formatted below—use either button to send it directly to Ansh.`;
    }
    if (previewEl) previewEl.textContent = payload.briefText;
    if (whatsappLink) whatsappLink.href = payload.waUrl;
    if (emailLink) emailLink.href = payload.mailUrl;

    form.classList.add('hidden');
    formSuccess.classList.remove('hidden');

    if (mode === 'whatsapp') {
      window.open(payload.waUrl, '_blank', 'noopener,noreferrer');
    } else if (mode === 'email') {
      window.location.href = payload.mailUrl;
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = collectValidBrief();
    if (payload) showHandoffPanel(payload, 'whatsapp');
  });

  emailSubmitBtn?.addEventListener('click', () => {
    const payload = collectValidBrief();
    if (payload) showHandoffPanel(payload, 'email');
  });

  copyBtn?.addEventListener('click', async () => {
    if (!lastFormattedBrief) return;
    try {
      await navigator.clipboard.writeText(lastFormattedBrief);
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
