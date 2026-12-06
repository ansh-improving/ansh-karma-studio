/**
 * Ansh Studio — Legal Pages Entrypoint
 * Hydrates shared header/footer branding, social links, legal metadata, and mobile navigation.
 */

import { hydrateBrandAndSocials, hydrateLegalMetadata, initMobileNav } from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
  hydrateBrandAndSocials();
  hydrateLegalMetadata();
  initMobileNav();
});
