/**
 * Ansh Studio — Centralized Configuration & Content Catalog
 * Update email, whatsappNumber, and social URLs in one place before deploying.
 */

export const STUDIO_CONFIG = {
  brand: {
    name: 'Ansh Studio',
    tagline: '3D Animation, Car Visuals & Video Editing',
  },

  // Replace these placeholders with your live contact details before publishing
  contact: {
    email: 'ansh.studio@gmail.com',
    whatsappNumber: '917838618799', // Digits only with country code (no +, spaces, or dashes)
    emailSubjectPrefix: '[New Project]',
  },

  comingSoon: {
    launchDate: '2026-12-01T10:00:00+05:30', // ISO 8601 target launch timestamp
    eyebrow: 'LAUNCHING SOON · EARLY BOOKING OPEN',
    headline: '3D motion & video edits. Launching soon.',
    description:
      'Book an early spot in seconds. Share a few quick details below and we will handle the rest on WhatsApp.',
    serviceOptions: ['3D Animation', 'Car 3D Video', 'Video Editing', '3D + Video'],
    recipientName: 'Ansh Kumar',
    directWhatsAppMessage:
      'Hi Ansh Kumar, I want to book an early project spot!',
  },

  legal: {
    lastUpdated: 'December 6, 2026',
    copyrightYear: '2026',
  },

  // Replace '#' or placeholder handles with your actual profile URLs
  socials: [
    { label: 'Instagram', url: 'https://www.instagram.com/', handle: '' },
    {
      label: 'YouTube',
      url: 'https://www.youtube.com/@Brutal_Town_Stories',
      handle: '@Brutal_Town_Stories',
    },
    { label: 'Facebook', url: 'https://www.facebook.com/', handle: 'Facebook' },
    { label: 'ArtStation', url: 'https://www.artstation.com/', handle: 'ArtStation' },
  ],

  youtubeChannel: {
    name: 'Brutal Town Stories',
    handle: '@Brutal_Town_Stories',
    url: 'https://www.youtube.com/@Brutal_Town_Stories',
    kicker: 'MY YOUTUBE CHANNEL · 3D STORIES & SHORTS',
    description:
      'Short 3D mystery stories set in an eerie town—made with tense pacing, moody lighting, and surprise twists.',
    tags: ['3D Stories', 'Mystery Shorts', 'Sound & Pacing'],
    ctaLabel: 'Watch @Brutal_Town_Stories',
    previewLine: 'IN THIS TOWN, EVERY SHADOW HAS A STORY...',
  },

  projects: {
    mclaren: {
      id: 'mclaren',
      meta: 'CAR 3D · STUDIO LIGHTING',
      title: 'McLaren P1 GTR Studio Car',
      desc: 'Dark studio backdrop, realistic wet-floor reflections, and smooth rolling camera shots.',
      specs: 'Realistic Studio Lighting · High Detail · Crisp Gulf Paint & Decals',
      renderImg: './assets/images/mclaren-render.png',
      wireframeImg: './assets/images/mclaren-wireframe.png',
      renderAlt: 'McLaren P1 GTR 3D studio render on a glossy dark floor',
      wireAlt: 'McLaren P1 GTR 3D wireframe mesh',
      serviceChips: ['3D Animation', 'Car 3D Video'],
      recommendedTrack: '3d',
      recommendedTier: 1,
      isPortraitThumb: true,
    },
    headphones: {
      id: 'headphones',
      meta: 'PRODUCT LAUNCH · 3D + VIDEO EDIT',
      title: 'Carbon Headphones Launch',
      desc: 'Floating close-up reveal timed to an upbeat track for social ads and website headers.',
      specs: '3D Product Showcase + Video Edit · Matte Carbon Finish · Warm & Cool Rim Lights',
      renderImg: './assets/images/headphones-render.png',
      wireframeImg: './assets/images/headphones-wireframe.png',
      renderAlt: 'Carbon headphones 3D product render',
      wireAlt: 'Carbon headphones 3D wireframe view',
      serviceChips: ['3D Animation', 'Video Editing', '3D + Video Bundle'],
      recommendedTrack: 'bundle',
      recommendedTier: 1,
      isPortraitThumb: false,
    },
    chrono: {
      id: 'chrono',
      meta: 'INSIDE VIEW · 3D + VIDEO EDIT',
      title: 'Mechanical Watch Breakdown',
      desc: 'Animated step-by-step look inside watch gears paired with wireframe views and rich colors.',
      specs: 'Detailed Gear Animation · Brushed Metal Finish · Clean Color Grading',
      renderImg: './assets/images/chrono-render.png',
      wireframeImg: './assets/images/chrono-wireframe.png',
      renderAlt: 'Mechanical watch parts 3D render',
      wireAlt: 'Mechanical watch 3D wireframe view',
      serviceChips: ['3D Animation', 'Video Editing'],
      recommendedTrack: 'bundle',
      recommendedTier: 1,
      isPortraitThumb: false,
    },
  },

  gigCatalog: {
    bundle: {
      label: '3D + Video',
      tiers: [
        {
          meta: 'BASIC',
          days: 4,
          rushDays: 2,
          title: 'Basic Plan',
          desc: 'Custom 3D model or product shots with a clean short edited HD video.',
          quoteKicker: 'FLEXIBLE · OPEN TO OFFERS',
          price: '₹4,000',
          features: [
            'Custom 3D model or clean product render shots',
            'Short 15–30s edited HD (1080p) video',
            'Clean trims, music sync & 2 rounds of changes',
          ],
        },
        {
          meta: 'ADVANCED',
          days: 12,
          rushDays: 6,
          badge: 'Popular',
          title: 'Advanced Plan',
          desc: 'Full 3D scene rendered plus a longer edited video with color grading and graphics.',
          quoteKicker: 'FLEXIBLE · OPEN TO OFFERS',
          price: '₹8,000',
          features: [
            'Full 3D scene & environment rendered in HD',
            'Longer 60–90s video with clean cuts & transitions',
            'Cinema color grading, motion graphics & subtitles',
            'Sound design, all working files & 4 rounds of changes',
          ],
        },
      ],
    },
    '3d': {
      label: '3D Only',
      tiers: [
        {
          meta: 'BASIC 3D',
          days: 3,
          rushDays: 2,
          title: 'Basic Plan',
          desc: 'Custom 3D product or object model with studio-lit HD rendered pics.',
          quoteKicker: 'FLEXIBLE · OPEN TO OFFERS',
          price: '₹1,000',
          features: [
            'Custom 3D product or object model',
            '4–6 rendered HD pics with studio lighting',
            'Wireframe view pass & 2 rounds of changes',
          ],
        },
        {
          meta: 'ADVANCED 3D',
          days: 10,
          rushDays: 5,
          badge: 'Popular',
          title: 'Advanced Plan',
          desc: 'Whole 3D scene and environment rendered with animation, lighting, and working files.',
          quoteKicker: 'FLEXIBLE · OPEN TO OFFERS',
          price: '₹5,000',
          features: [
            'Whole 3D scene & environment rendered',
            '30–45s animated multi-angle HD video',
            'Full lighting, custom textures & 3D project files',
            'Wireframe view pass & 4 rounds of changes',
          ],
        },
      ],
    },
    edit: {
      label: 'Video Edit Only',
      tiers: [
        {
          meta: 'BASIC EDIT',
          days: 2,
          rushDays: 1,
          title: 'Basic Plan',
          desc: 'Simple, crisp short HD video edit with clean trims, pacing, and music.',
          quoteKicker: 'FLEXIBLE · OPEN TO OFFERS',
          price: '₹1,000',
          features: [
            'Short HD video edit up to 60s',
            'Simple trims, pacing & background music sync',
            'Balanced voice/audio levels & 2 rounds of changes',
          ],
        },
        {
          meta: 'ADVANCED EDIT',
          days: 5,
          rushDays: 3,
          badge: 'Popular',
          title: 'Advanced Plan',
          desc: 'Longer full video with cinema color grading, motion graphics, and styled subtitles.',
          quoteKicker: 'FLEXIBLE · OPEN TO OFFERS',
          price: '₹3,000',
          features: [
            'Longer full video (2–5 min) + short social clips',
            'Clean cuts, smooth transitions & cinema color grading',
            'Motion graphics, styled subtitles & audio mix',
            'HD exports & 4 rounds of changes',
          ],
        },
      ],
    },
  },
};
