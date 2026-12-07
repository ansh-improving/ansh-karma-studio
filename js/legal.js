/**
 * Ansh Studio — Legal Pages Entrypoint
 * Hydrates shared header/footer branding, social links, legal metadata, and mobile navigation.
 */

import { initLanguageToggle, t } from './i18n.js';
import {
  hydrateBrandAndSocials,
  hydrateLegalMetadata,
  initHeaderNav,
  initMobileNav,
  initTopAnchorLinks,
} from './ui.js';
import { initThemeCord } from './themeCord.js';
import {
  hidePageLoader,
  setLoaderProgress,
  waitForDomReady,
  waitForPageReady,
} from './loader.js';

async function bootstrapLegalPage() {
  await waitForDomReady();
  initLanguageToggle();
  setLoaderProgress(55, t('loader.hydratingPolicy'));
  hydrateBrandAndSocials();
  hydrateLegalMetadata();
  initHeaderNav();
  initTopAnchorLinks();
  initMobileNav();
  initThemeCord();

  setLoaderProgress(78, t('loader.loadingFonts'));
  await waitForPageReady({ minDurationMs: 100, maxWaitMs: 2200 });
  hidePageLoader();
}

bootstrapLegalPage();
