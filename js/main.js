/**
 * Ansh Studio — Main Entrypoint
 */

import { initHeroViewport } from './viewport3d.js';
import { initUI } from './ui.js';
import { initAnimations } from './animations.js';

document.addEventListener('DOMContentLoaded', () => {
  initUI();
  initHeroViewport();
  initAnimations();
});
