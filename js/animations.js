/**
 * Ansh Studio — GSAP Entrance & ScrollTrigger Choreography
 * Animates only transform and opacity while honoring prefers-reduced-motion.
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export function initAnimations() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  // Above-the-fold Hero stagger
  gsap.from('.gsap-hero', {
    y: 16,
    opacity: 0,
    duration: 0.45,
    stagger: 0.06,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
  });

  gsap.from('.gsap-viewport', {
    y: 20,
    opacity: 0,
    duration: 0.52,
    delay: 0.08,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
  });

  // YouTube Channel Spotlight entrance
  if (document.querySelector('.gsap-yt-spotlight')) {
    gsap.from('.gsap-yt-spotlight', {
      y: 20,
      opacity: 0,
      duration: 0.48,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.gsap-yt-spotlight',
        start: 'top 90%',
        once: true,
      },
      clearProps: 'transform,opacity',
    });
  }

  const mm = gsap.matchMedia();

  // Desktop (>= 1024px): keep staggered grid choreography unchanged
  mm.add('(min-width: 1024px)', () => {
    gsap.from('.gsap-work-card', {
      y: 22,
      opacity: 0,
      duration: 0.45,
      stagger: 0.07,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#work-grid',
        start: 'top 86%',
        once: true,
      },
      clearProps: 'transform,opacity',
    });

    gsap.from('.gsap-gig-card', {
      y: 20,
      opacity: 0,
      duration: 0.45,
      stagger: 0.07,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#gig-cards-grid',
        start: 'top 86%',
        once: true,
      },
      clearProps: 'transform,opacity',
    });

    gsap.from('.gsap-brief-col', {
      y: 20,
      opacity: 0,
      duration: 0.48,
      stagger: 0.08,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#request',
        start: 'top 84%',
        once: true,
      },
      clearProps: 'transform,opacity',
    });
  });

  // Mobile & Tablet (< 1024px): animate each stacked card/column individually
  mm.add('(max-width: 1023px)', () => {
    gsap.utils.toArray('.gsap-work-card, .gsap-gig-card, .gsap-brief-col').forEach((el) => {
      gsap.from(el, {
        y: 18,
        opacity: 0,
        duration: 0.42,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          once: true,
        },
        clearProps: 'transform,opacity',
      });
    });
  });

  ScrollTrigger.refresh();
}
