/**
 * Ansh Studio — Centralized Configuration & Content Catalog
 * Update email, whatsappNumber, and social URLs in one place before deploying.
 */

export const STUDIO_CONFIG = {
  brand: {
    name: 'Ansh Studio',
    tagline: '3D Animation, Automotive CGI & Commercial Video Editing',
  },

  // Replace these placeholders with your live contact details before publishing
  contact: {
    email: 'ansh.studio@gmail.com',
    whatsappNumber: '917838618799', // Digits only with country code (no +, spaces, or dashes)
    emailSubjectPrefix: '[Project Brief]',
  },

  comingSoon: {
    launchDate: '2026-12-11T10:00:00+05:30', // ISO 8601 target launch timestamp
    eyebrow: 'COMING SOON · PRE-ORDER OPEN',
    headline: '3D motion & commercial edits. Launching soon.',
    description:
      'Reserve an early-access slot in seconds. Share your basic details below and continue the rest directly on WhatsApp.',
    serviceOptions: ['3D Animation', 'Automotive CGI', 'Video Editing', '3D + Video'],
    recipientName: 'Ansh Kumar',
    directWhatsAppMessage:
      'Hi Ansh Kumar, I want to claim an Early-Access Pre-Order slot!',
  },

  legal: {
    lastUpdated: 'December 6, 2026',
    copyrightYear: '2026',
  },

  // Replace '#' or placeholder handles with your actual profile URLs
  socials: [
    { label: 'Instagram', url: 'https://instagram.com/', handle: '' },
    { label: 'YouTube', url: 'https://youtube.com/', handle: 'YouTube' },
    { label: 'Facebook', url: 'https://facebook.com/', handle: 'Facebook' },
    { label: 'Instagram', url: 'https://instagram.com/', handle: 'ArtStation' },
  ],

  projects: {
    mclaren: {
      id: 'mclaren',
      meta: 'AUTOMOTIVE CGI · BLENDER',
      title: 'McLaren P1 GTR Lookdev',
      desc: 'Custom studio cyclorama, wet-asphalt specular shaders, and rolling-shot camera rig.',
      specs: 'Blender Cycles · 2048 Samples · Clearcoated Gulf Livery & 2K Decals',
      renderImg: './assets/images/mclaren-render.png',
      wireframeImg: './assets/images/mclaren-wireframe.png',
      renderAlt: 'McLaren P1 GTR Gulf-livery 3D studio render',
      wireAlt: 'McLaren P1 GTR Blender topology wireframe mesh',
      serviceChips: ['3D Animation', 'Automotive CGI'],
      recommendedTrack: '3d',
      recommendedTier: 2,
      isPortraitThumb: true,
    },
    headphones: {
      id: 'headphones',
      meta: 'PRODUCT REVEAL · 3D + EDIT',
      title: 'Carbon Acoustic Launch',
      desc: 'Zero-gravity macro reveal cut to 128 BPM electronic stems for social and web hero loops.',
      specs: 'Blender + DaVinci Resolve · 1K Poly Haven PBR · Acoustic Studio Lighting',
      renderImg: './assets/images/headphones-render.png',
      wireframeImg: './assets/images/headphones-wireframe.png',
      renderAlt: 'Carbon Acoustic Launch studio headphones 3D product render',
      wireAlt: 'Carbon Acoustic Launch Blender wireframe breakdown',
      serviceChips: ['3D Animation', 'Video Editing', '3D + Video Bundle'],
      recommendedTrack: 'bundle',
      recommendedTier: 1,
      isPortraitThumb: false,
    },
    chrono: {
      id: 'chrono',
      meta: 'EXPLODED MOTION · RESOLVE',
      title: 'Chrono Calibre Breakdown',
      desc: 'Precision mechanical assembly animation paired with wireframe callouts and ACES color grade.',
      specs: 'Blender Mechanical Rig · 1K Brushed Metal PBR · ACES Color Pipeline',
      renderImg: './assets/images/chrono-render.png',
      wireframeImg: './assets/images/chrono-wireframe.png',
      renderAlt: 'Chrono Calibre exploded mechanical timepiece 3D render',
      wireAlt: 'Chrono Calibre Blender wireframe topology pass',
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
          meta: 'STARTER GIG',
          days: 3,
          rushDays: 2,
          title: 'Social Loop & Cut',
          desc: 'Ideal for short product teasers, Reels, and fast-paced channel edits.',
          quoteKicker: 'STARTING SCOPE',
          quoteLabel: 'Custom Quote',
          features: [
            'Up to 15s 3D animation or 60s video edit',
            '1080p / 4K vertical & 16:9 exports',
            'Sound sync & 2 revision rounds',
          ],
        },
        {
          meta: 'MOST BOOKED',
          days: 7,
          rushDays: 3,
          badge: 'Featured',
          title: 'Product Launch 3D Reel',
          desc: 'Complete 3D modeling, studio lighting, and commercial video edit.',
          quoteKicker: 'PRODUCTION TIER',
          quoteLabel: 'Custom Quote',
          features: [
            '30s 4K 60fps Cycles master + cutdowns',
            'Custom textures, shaders & camera rig',
            'DaVinci Resolve grade + SFX mix',
            'Wireframe pass + 3 revision rounds',
          ],
        },
        {
          meta: 'STUDIO PRODUCTION',
          days: 14,
          rushDays: 7,
          title: 'Full Automotive / CGI Film',
          desc: 'Multi-shot 3D environment, vehicle or product animation, and full post.',
          quoteKicker: 'FULL CAMPAIGN',
          quoteLabel: 'Custom Quote',
          features: [
            '60–90s multi-scene 4K master film',
            'Physics sim, lighting & compositing',
            'Blender & Resolve project source files',
          ],
        },
      ],
    },
    '3d': {
      label: '3D Only',
      tiers: [
        {
          meta: 'STARTER 3D',
          days: 3,
          rushDays: 2,
          title: '3D Turntable & Stills',
          desc: 'Clean studio lookdev with 360-degree product turntable and 4K stills.',
          quoteKicker: 'STARTING SCOPE',
          quoteLabel: 'Custom Quote',
          features: [
            '10s seamless 360-degree 4K turntable',
            '4 high-res studio lighting stills',
            'Clay & wireframe pass + 2 revisions',
          ],
        },
        {
          meta: 'MOST BOOKED',
          days: 6,
          rushDays: 3,
          badge: 'Featured',
          title: 'Hero 3D Product Sequence',
          desc: 'Photorealistic Cycles animation with custom shaders and dynamic camera moves.',
          quoteKicker: 'PRODUCTION TIER',
          quoteLabel: 'Custom Quote',
          features: [
            '20–30s 4K 60fps Cycles EXR/MP4 render',
            'Custom PBR materials & HDRI studio rig',
            'Exploded-view or hero reveal motion',
            'Wireframe pass + 3 revision rounds',
          ],
        },
        {
          meta: 'STUDIO 3D',
          days: 12,
          rushDays: 6,
          title: 'Automotive / Scene CGI',
          desc: 'Full 3D environment, vehicle or mechanical rigging, and simulation.',
          quoteKicker: 'FULL CAMPAIGN',
          quoteLabel: 'Custom Quote',
          features: [
            '45–60s multi-camera 4K CGI sequence',
            'Fluid, cloth, or rigid-body physics sim',
            'Full .blend scene & texture pack',
          ],
        },
      ],
    },
    edit: {
      label: 'Video Edit',
      tiers: [
        {
          meta: 'STARTER EDIT',
          days: 2,
          rushDays: 1,
          title: 'Short-Form Reel Edit',
          desc: 'Punchy vertical or widescreen cut for Reels, Shorts, and launch teasers.',
          quoteKicker: 'STARTING SCOPE',
          quoteLabel: 'Custom Quote',
          features: [
            'Up to 60s rhythmic cut & speed ramps',
            'Motion titles & clean audio leveling',
            '9:16 + 16:9 exports · 2 revisions',
          ],
        },
        {
          meta: 'MOST BOOKED',
          days: 5,
          rushDays: 2,
          badge: 'Featured',
          title: 'Commercial Brand Edit',
          desc: 'Story-driven edit with DaVinci Resolve color grade and custom sound design.',
          quoteKicker: 'PRODUCTION TIER',
          quoteLabel: 'Custom Quote',
          features: [
            '60–120s commercial or YouTube master',
            'ACES color grading & film emulation',
            'SFX risers, foley & stem mixing',
            '3 social cutdowns + 3 revisions',
          ],
        },
        {
          meta: 'STUDIO POST',
          days: 10,
          rushDays: 5,
          title: 'Campaign Post-Production',
          desc: 'Multi-deliverable campaign edit with 3D motion graphics and finishing.',
          quoteKicker: 'FULL CAMPAIGN',
          quoteLabel: 'Custom Quote',
          features: [
            'Up to 4-minute hero film + 5 cutdowns',
            '3D camera-tracked titles & VFX cleanup',
            'DaVinci Resolve project & ProRes 422 HQ',
          ],
        },
      ],
    },
  },
};
