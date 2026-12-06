/**
 * Ansh Studio — GSAP Entrance & ScrollTrigger Choreography
 * Animates only transform and opacity while honoring prefers-reduced-motion.
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initAnimations() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  // Above-the-fold Hero stagger
  gsap.from('.gsap-hero', {
    y: 20,
    opacity: 0,
    duration: 0.65,
    stagger: 0.08,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
  });

  gsap.from('.gsap-viewport', {
    y: 24,
    opacity: 0,
    duration: 0.75,
    delay: 0.15,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
  });

  // Pipeline strip entrance
  gsap.from('.gsap-pipeline', {
    opacity: 0,
    duration: 0.5,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.gsap-pipeline',
      start: 'top 92%',
      once: true,
    },
    clearProps: 'opacity',
  });

  // Selected Work cards stagger
  gsap.from('.gsap-work-card', {
    y: 28,
    opacity: 0,
    duration: 0.6,
    stagger: 0.1,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#work-grid',
      start: 'top 86%',
      once: true,
    },
    clearProps: 'transform,opacity',
  });

  // Gig Tier cards stagger
  gsap.from('.gsap-gig-card', {
    y: 26,
    opacity: 0,
    duration: 0.6,
    stagger: 0.1,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#gig-cards-grid',
      start: 'top 86%',
      once: true,
    },
    clearProps: 'transform,opacity',
  });

  // Project Brief columns
  gsap.from('.gsap-brief-col', {
    y: 24,
    opacity: 0,
    duration: 0.65,
    stagger: 0.12,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#request',
      start: 'top 84%',
      once: true,
    },
    clearProps: 'transform,opacity',
  });

  ScrollTrigger.refresh();
}
