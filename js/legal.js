/**
 * Ansh Studio — Legal Pages Entrypoint
 * Hydrates shared header/footer branding, social links, legal metadata, and mobile navigation.
 */

import { hydrateBrandAndSocials, hydrateLegalMetadata, initMobileNav } from './ui.js';
import {
  hidePageLoader,
  setLoaderProgress,
  waitForDomReady,
  waitForPageReady,
} from './loader.js';

async function bootstrapLegalPage() {
  await waitForDomReady();
  setLoaderProgress(55, 'HYDRATING POLICY...');
  hydrateBrandAndSocials();
  hydrateLegalMetadata();
  initMobileNav();

  setLoaderProgress(78, 'LOADING FONTS...');
  await waitForPageReady({ minDurationMs: 180, maxWaitMs: 2500 });
  hidePageLoader();
}

bootstrapLegalPage();
