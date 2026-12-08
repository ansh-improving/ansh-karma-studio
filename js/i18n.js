/**
 * Ansh Studio — Bilingual English / Hinglish (i18n) Controller
 * Provides lossless switching between plain English and natural conversational Hinglish
 * across static HTML, dynamic JS UI, form validation messages, and legal pages.
 */

const LANG_STORAGE_KEY = 'ansh_lang';

const DICT = {
  en: {
    'meta.indexTitle': 'Ansh Studio — 3D Animation, Car Visuals & Video Editing',
    'meta.indexDesc':
      'Realistic 3D animation, car visuals, and crisp video editing by Ansh Studio. Explore interactive 3D work and tell us about your project.',
    'meta.csTitle': 'Launching Soon — Book Early on WhatsApp | Ansh Studio',
    'meta.csDesc':
      'Ansh Studio is launching soon. Book your early spot in seconds and continue directly on WhatsApp.',
    'meta.privacyTitle': 'Privacy Policy — Ansh Studio',
    'meta.termsTitle': 'Terms & Conditions — Ansh Studio',
    'meta.refundTitle': 'Refund Policy — Ansh Studio',

    'loader.openingStudio': 'OPENING STUDIO...',
    'loader.openingLaunch': 'OPENING LAUNCH PAGE...',
    'loader.loadingPolicy': 'LOADING POLICY...',
    'loader.preparingPage': 'PREPARING PAGE...',
    'loader.loadingVisuals': 'LOADING VISUALS & FONTS...',
    'loader.hydratingPolicy': 'HYDRATING POLICY...',
    'loader.loadingFonts': 'LOADING FONTS...',
    'loader.ready': 'READY',

    'cord.pullLight': 'PULL · LIGHT',
    'cord.pullDark': 'PULL · DARK',
    'cord.title': 'Pull, hold, or click to toggle dark and light mode',
    'cord.ariaLight': 'Light mode active. Pull, hold, or click to switch to dark mode',
    'cord.ariaDark': 'Dark mode active. Pull, hold, or click to switch to light mode',
    'cord.drawerLabel': 'Theme',
    'cord.drawerDark': 'Dark Mode',
    'cord.drawerLight': 'Light Mode',
    'hero.modeWire': 'Wireframe',
    'hero.modeFinal': 'Final Look',
    'hero.switchToRender': 'Switch 3D preview to Final Look',
    'hero.switchToWire': 'Switch 3D preview to Wireframe',
    'cs.headerStudioShort': 'Studio',

    'gig.daySingle': 'Day',
    'gig.dayPlural': 'Days',
    'gig.dayCapsSingle': 'DAY',
    'gig.dayCapsPlural': 'DAYS',
    'gig.rushCaps': ' · RUSH',
    'gig.rushTag': ' (Rush)',
    'gig.quoteKicker': 'FLEXIBLE · OPEN TO OFFERS',
    'gig.quoteFrom': 'From {price}',
    'gig.prioritySuffix': ' · Rush Priority',
    'gig.chooseBtn': 'Choose Plan',
    'gig.selectedBtn': 'Selected',
    'gig.track.bundle': '3D + Video',
    'gig.track.3d': '3D Only',
    'gig.track.edit': 'Video Edit Only',
    'gig.customOpt': 'Not Sure / Custom Request',

    'val.nameEmpty': 'Please enter your name using letters only.',
    'val.nameDigits': 'Letters only — remove numbers from your name.',
    'val.nameSymbols': 'Letters only — avoid special characters or symbols.',
    'val.namePunct': 'Enter a valid name starting with letters.',
    'val.nameShort': 'Please enter at least 2 letters for your name.',
    'val.nameOk': 'Looks good — letters-only name accepted.',
    'val.nameNeutral': 'Letters only — no numbers or special symbols.',

    'val.emailEmpty': 'Please enter your email address.',
    'val.emailSpaces': 'Email addresses cannot contain spaces.',
    'val.emailMissingAt': "Include '@' in your email (e.g., alex@brand.com).",
    'val.emailMultiAt': "Use only one '@' symbol in your email.",
    'val.emailMissingLocal': "Add your name before '@' (e.g., alex@brand.com).",
    'val.emailBadLocal': "Remove leading, trailing, or double dots before '@'.",
    'val.emailBadChars': "Remove unsupported characters before '@'.",
    'val.emailMissingDomain': "Add a domain after '@' (e.g., brand.com).",
    'val.emailMissingTld': "Include a domain extension after '@' (e.g., .com or .studio).",
    'val.emailBadDomain': 'Check dots in your domain (e.g., brand.com).',
    'val.emailInvalidDomain': 'Enter a valid domain extension (e.g., @brand.com).',
    'val.emailOk': "Valid email — we'll reply to this address.",
    'val.emailNeutral': 'Use a valid email format (e.g., alex@brand.com).',

    'val.contactOptional': 'Optional — enter a brand name or valid email.',
    'val.contactSymbols': 'Avoid special brackets or script symbols.',
    'val.contactShort': 'Enter at least 2 characters for a brand name, or an email.',
    'val.contactOk': 'Valid brand / contact recorded.',

    'val.briefEmpty': 'Please describe your project deliverables, duration, or timeline.',
    'val.briefShort': 'Add a bit more detail ({len}/{min} min characters) so we can scope accurately.',
    'val.briefOk': 'Brief ready ({len}/1200 characters).',
    'val.briefNeutral': 'Share key details & goals (min {min} characters).',

    'form.consentError': 'Accept the Privacy Policy, Terms & Conditions, and Refund Policy.',
    'form.reviewError': 'Please review the highlighted fields before sending.',
    'form.timeline4': 'Flexible / No rush',
    'form.similarBrief': 'Hi, I\'d like a project similar to "{title}" ({meta}).',
    'form.waGreeting': 'Hi {brand}, I\'d like to start a project:',
    'form.waName': 'Name',
    'form.waEmail': 'Email',
    'form.waServices': 'Services',
    'form.waServiceFallback': 'Not sure yet',
    'form.waPackage': 'Chosen Package',
    'form.waTimeline': 'Deadline',
    'form.waDetails': 'Project Details',
    'form.waPolicies': 'Policies Accepted: Privacy Policy, Terms & Conditions, and Refund Policy',
    'form.successSummary':
      'Thanks, {name}. Your message for "{pkg}" is ready below—click either option to send it straight to Ansh.',
    'form.copyBtn': 'Copy Message',
    'form.copiedBtn': 'Copied!',
    'form.copyFallback': 'Select Text Above',

    'cs.eyebrow': 'LAUNCHING SOON · EARLY BOOKING OPEN',
    'cs.headline': '3D motion & video edits. Launching soon.',
    'cs.desc':
      'Book an early spot in seconds. Share a few quick details below and we will handle the rest on WhatsApp.',
    'cs.launchPrefix': 'Launch: {date}',
    'cs.countdownOpen': 'BOOKING OPEN NOW',
    'cs.waGreeting': 'Hi {recipient}, I\'d like to book an early project spot!',
    'cs.waService': 'Service',
    'cs.waServiceFallback': 'Early Booking',
    'cs.waContact': 'Brand / Email',
    'cs.waNote': 'Note',
    'cs.successSummary': 'Thanks, {name}. Your message is ready—continue chatting on WhatsApp.',

    'proj.mclaren.meta': 'CAR 3D · STUDIO LIGHTING',
    'proj.mclaren.title': 'McLaren P1 GTR Studio Car',
    'proj.mclaren.desc':
      'Dark studio backdrop, realistic wet-floor reflections, and smooth rolling camera shots.',
    'proj.mclaren.specs': 'Realistic Studio Lighting · High Detail · Crisp Gulf Paint & Decals',

    'proj.headphones.meta': 'PRODUCT LAUNCH · 3D + VIDEO EDIT',
    'proj.headphones.title': 'Carbon Headphones Launch',
    'proj.headphones.desc':
      'Floating close-up reveal timed to an upbeat track for social ads and website headers.',
    'proj.headphones.specs':
      '3D Product Showcase + Video Edit · Matte Carbon Finish · Warm & Cool Rim Lights',

    'proj.chrono.meta': 'INSIDE VIEW · 3D + VIDEO EDIT',
    'proj.chrono.title': 'Mechanical Watch Breakdown',
    'proj.chrono.desc':
      'Animated step-by-step look inside watch gears paired with wireframe views and rich colors.',
    'proj.chrono.specs': 'Detailed Gear Animation · Brushed Metal Finish · Clean Color Grading',

    'gig.bundle.0.meta': 'BASIC',
    'gig.bundle.0.title': 'Basic Plan',
    'gig.bundle.0.desc': 'Custom 3D model or product shots with a clean short edited HD video.',
    'gig.bundle.0.quoteKicker': 'FLEXIBLE · OPEN TO OFFERS',
    'gig.bundle.0.f0': 'Custom 3D model or clean product render shots',
    'gig.bundle.0.f1': 'Short 15–30s edited HD (1080p) video',
    'gig.bundle.0.f2': 'Clean trims, music sync & 2 rounds of changes',

    'gig.bundle.1.meta': 'ADVANCED',
    'gig.bundle.1.title': 'Advanced Plan',
    'gig.bundle.1.desc': 'Full 3D scene rendered plus a longer edited video with color grading and graphics.',
    'gig.bundle.1.quoteKicker': 'FLEXIBLE · OPEN TO OFFERS',
    'gig.bundle.1.f0': 'Full 3D scene & environment rendered in HD',
    'gig.bundle.1.f1': 'Longer 60–90s video with clean cuts & transitions',
    'gig.bundle.1.f2': 'Cinema color grading, motion graphics & subtitles',
    'gig.bundle.1.f3': 'Sound design, all working files & 4 rounds of changes',

    'gig.3d.0.meta': 'BASIC 3D',
    'gig.3d.0.title': 'Basic Plan',
    'gig.3d.0.desc': 'Custom 3D product or object model with studio-lit HD rendered pics.',
    'gig.3d.0.quoteKicker': 'FLEXIBLE · OPEN TO OFFERS',
    'gig.3d.0.f0': 'Custom 3D product or object model',
    'gig.3d.0.f1': '4–6 rendered HD pics with studio lighting',
    'gig.3d.0.f2': 'Wireframe view pass & 2 rounds of changes',

    'gig.3d.1.meta': 'ADVANCED 3D',
    'gig.3d.1.title': 'Advanced Plan',
    'gig.3d.1.desc': 'Whole 3D scene and environment rendered with animation, lighting, and working files.',
    'gig.3d.1.quoteKicker': 'FLEXIBLE · OPEN TO OFFERS',
    'gig.3d.1.f0': 'Whole 3D scene & environment rendered',
    'gig.3d.1.f1': '30–45s animated multi-angle HD video',
    'gig.3d.1.f2': 'Full lighting, custom textures & 3D project files',
    'gig.3d.1.f3': 'Wireframe view pass & 4 rounds of changes',

    'gig.edit.0.meta': 'BASIC EDIT',
    'gig.edit.0.title': 'Basic Plan',
    'gig.edit.0.desc': 'Simple, crisp short HD video edit with clean trims, pacing, and music.',
    'gig.edit.0.quoteKicker': 'FLEXIBLE · OPEN TO OFFERS',
    'gig.edit.0.f0': 'Short HD video edit up to 60s',
    'gig.edit.0.f1': 'Simple trims, pacing & background music sync',
    'gig.edit.0.f2': 'Balanced voice/audio levels & 2 rounds of changes',

    'gig.edit.1.meta': 'ADVANCED EDIT',
    'gig.edit.1.title': 'Advanced Plan',
    'gig.edit.1.desc': 'Longer full video with cinema color grading, motion graphics, and styled subtitles.',
    'gig.edit.1.quoteKicker': 'FLEXIBLE · OPEN TO OFFERS',
    'gig.edit.1.f0': 'Longer full video (2–5 min) + short social clips',
    'gig.edit.1.f1': 'Clean cuts, smooth transitions & cinema color grading',
    'gig.edit.1.f2': 'Motion graphics, styled subtitles & audio mix',
    'gig.edit.1.f3': 'HD exports & 4 rounds of changes',
  },

  hinglish: {
    'meta.indexTitle': 'Ansh Studio — 3D Animation, Car Visuals aur Video Editing',
    'meta.indexDesc':
      'Ansh Studio ke realistic 3D animation, car visuals aur crisp video editing. Interactive 3D work dekhein aur apna project shuru karein.',
    'meta.csTitle': 'Jaldi Launch Ho Raha Hai — WhatsApp Par Book Karein | Ansh Studio',
    'meta.csDesc':
      'Ansh Studio jaldi launch ho raha hai. Apna early spot seconds mein book karein aur seedha WhatsApp par baat karein.',
    'meta.privacyTitle': 'Privacy Policy — Ansh Studio (Hinglish)',
    'meta.termsTitle': 'Terms & Conditions — Ansh Studio (Hinglish)',
    'meta.refundTitle': 'Refund Policy — Ansh Studio (Hinglish)',

    'loader.openingStudio': 'STUDIO KHUL RAHA HAI...',
    'loader.openingLaunch': 'LAUNCH PAGE KHUL RAHA HAI...',
    'loader.loadingPolicy': 'POLICY LOAD HO RAHI HAI...',
    'loader.preparingPage': 'PAGE TAIYAR HO RAHA HAI...',
    'loader.loadingVisuals': 'VISUALS AUR FONTS LOAD HO RAHE HAIN...',
    'loader.hydratingPolicy': 'POLICY TAIYAR HO RAHI HAI...',
    'loader.loadingFonts': 'FONTS LOAD HO RAHE HAIN...',
    'loader.ready': 'READY HAI',

    'cord.pullLight': 'KHINCHO · LIGHT',
    'cord.pullDark': 'KHINCHO · DARK',
    'cord.title': 'Dark ya Light mode badalne ke liye rassi khinchein, dabayein ya click karein',
    'cord.ariaLight': 'Light mode on hai. Dark mode par jaane ke liye rassi khinchein ya click karein',
    'cord.ariaDark': 'Dark mode on hai. Light mode par jaane ke liye rassi khinchein ya click karein',
    'cord.drawerLabel': 'Theme',
    'cord.drawerDark': 'Dark Mode',
    'cord.drawerLight': 'Light Mode',

    'nav.work': 'Hamara Kaam',
    'nav.packages': 'Packages',
    'nav.details': 'Project Details',
    'nav.startProject': 'Project Shuru Karein',
    'nav.toggleMenu': 'Menu kholein ya band karein',

    'hero.headlineTail': 'motion & video edits jo sabse alag dikhe.',
    'hero.desc':
      'Ansh ke banaye realistic 3D animation, sharp car visuals aur clean video editing—har screen par launch ke liye bilkul ready.',
    'hero.ctaPrimary': 'Project Shuru Karein',
    'hero.ctaSecondary': 'Packages Dekhein',
    'hero.metric1Val': 'HD (1080p)',
    'hero.metric1': 'Sharp Ready Video',
    'hero.metric2Val': '2–12 Din',
    'hero.metric2': 'Tez Delivery',
    'hero.metric3Val': '100% Custom',
    'hero.metric3': 'Bilkul Scratch Se',
    'hero.loadingCar': '3D CAR LOAD HO RAHI HAI...',
    'hero.viewportHint': 'DRAG SE GHUMAYEIN · DOUBLE-CLICK WIREFRAME',
    'hero.modeWire': 'Wireframe',
    'hero.modeFinal': 'Final Look',
    'hero.switchToRender': '3D preview Final Look mein dekhein',
    'hero.switchToWire': '3D preview Wireframe mein dekhein',
    'hero.presetMain': 'Main',
    'hero.presetFront': 'Aage',
    'hero.presetSide': 'Side',
    'hero.presetRear': 'Peeche',

    'work.kicker': 'HAMARA KAAM',
    'work.heading': 'Haal ke 3D renders aur edits',
    'work.subcopy':
      'Har project mein realistic 3D lighting, smooth motion aur saaf video editing milti hai. Final look aur 3D wireframe compare karne ke liye kisi bhi card par click karein.',
    'work.badge': 'Wireframe Dekhein',
    'work.action': 'Final aur Wireframe Compare Karein',

    'proj.mclaren.meta': 'CAR 3D · STUDIO LIGHTING',
    'proj.mclaren.title': 'McLaren P1 GTR Studio Car',
    'proj.mclaren.desc':
      'Dark studio backdrop, asli jaise wet-floor reflections, aur smooth rolling camera shots.',
    'proj.mclaren.specs': 'Realistic Studio Lighting · High Detail · Crisp Gulf Paint aur Decals',

    'proj.headphones.meta': 'PRODUCT LAUNCH · 3D + VIDEO EDIT',
    'proj.headphones.title': 'Carbon Headphones Launch',
    'proj.headphones.desc':
      'Social ads aur website headers ke liye upbeat music par synced floating close-up reveal.',
    'proj.headphones.specs':
      '3D Product Showcase + Video Edit · Matte Carbon Finish · Warm aur Cool Rim Lights',

    'proj.chrono.meta': 'INSIDE VIEW · 3D + VIDEO EDIT',
    'proj.chrono.title': 'Mechanical Watch Breakdown',
    'proj.chrono.desc':
      'Watch ke gears ka step-by-step animated breakdown, clean wireframe views aur rich colors ke saath.',
    'proj.chrono.specs': 'Detailed Gear Animation · Brushed Metal Finish · Clean Color Grading',

    'yt.kicker': 'MERA YOUTUBE CHANNEL · 3D STORIES AUR SHORTS',
    'yt.desc':
      'Ek ajeeb town mein set short 3D mystery stories—tense pacing, moody lighting aur badhiya twists ke saath.',
    'yt.tag0': '3D Kahaniyan',
    'yt.tag1': 'Mystery Shorts',
    'yt.tag2': 'Sound & Pacing',
    'yt.cta': '@Brutal_Town_Stories Dekhein',
    'yt.subnote': 'YOUTUBE PAR NAYI KAHANIYAN',
    'yt.stagePill': 'YOUTUBE SHORTS · 3D',
    'yt.watchChannel': 'CHANNEL DEKHEIN',
    'yt.previewLine': 'IS TOWN MEIN HAR PARCHHAI KI EK KAHANI HAI...',

    'gig.kicker': 'PACKAGES',
    'gig.heading': '3D Animation & Video Editing Packages',
    'gig.subcopy':
      'Apni pasand ki service chunein, normal ya tez rush delivery select karein, aur neeche form bharne ke liye package choose karein.',
    'gig.track.bundle': '3D + Video',
    'gig.track.3d': 'Sirf 3D',
    'gig.track.edit': 'Sirf Video Edit',
    'gig.rush': 'Rush Delivery',
    'gig.badgePopular': 'Popular',
    'gig.quoteKicker': 'FLEXIBLE · OFFERS KHULE HAIN',
    'gig.quoteFrom': '{price} se',
    'gig.prioritySuffix': ' · Rush Priority',
    'gig.chooseBtn': 'Plan Chunein',
    'gig.selectedBtn': 'Chuna Hua Hai',
    'gig.summaryKicker': 'CHUNA HUA PACKAGE:',
    'gig.continueBtn': 'Form Par Jaayein',
    'gig.daySingle': 'Din',
    'gig.dayPlural': 'Din',
    'gig.dayCapsSingle': 'DIN',
    'gig.dayCapsPlural': 'DIN',
    'gig.rushCaps': ' · RUSH',
    'gig.rushTag': ' (Rush)',
    'gig.customOpt': 'Pata Nahi / Custom Request',

    'gig.bundle.0.meta': 'BASIC',
    'gig.bundle.0.title': 'Basic Plan',
    'gig.bundle.0.desc': 'Custom 3D model ya product shots ke saath clean short edited HD video.',
    'gig.bundle.0.quoteKicker': 'FLEXIBLE · OFFERS KHULE HAIN',
    'gig.bundle.0.f0': 'Custom 3D model ya clean product render shots',
    'gig.bundle.0.f1': '15–30s tak short edited HD (1080p) video',
    'gig.bundle.0.f2': 'Clean trims, music sync aur 2 bar badlav',

    'gig.bundle.1.meta': 'ADVANCED',
    'gig.bundle.1.title': 'Advanced Plan',
    'gig.bundle.1.desc': 'Poora 3D scene render aur color grading, graphics ke saath lamba edited video.',
    'gig.bundle.1.quoteKicker': 'FLEXIBLE · OFFERS KHULE HAIN',
    'gig.bundle.1.f0': 'Poora 3D scene aur environment HD mein rendered',
    'gig.bundle.1.f1': 'Clean cuts aur transitions ke saath lamba 60–90s video',
    'gig.bundle.1.f2': 'Cinema color grading, motion graphics aur subtitles',
    'gig.bundle.1.f3': 'Sound design, saari project files aur 4 bar badlav',

    'gig.3d.0.meta': 'BASIC 3D',
    'gig.3d.0.title': 'Basic Plan',
    'gig.3d.0.desc': 'Custom 3D product ya object model ke saath studio-lit HD rendered pics.',
    'gig.3d.0.quoteKicker': 'FLEXIBLE · OFFERS KHULE HAIN',
    'gig.3d.0.f0': 'Custom 3D product ya object model',
    'gig.3d.0.f1': 'Studio lighting ke saath 4–6 rendered HD pics',
    'gig.3d.0.f2': 'Wireframe view pass aur 2 bar badlav',

    'gig.3d.1.meta': 'ADVANCED 3D',
    'gig.3d.1.title': 'Advanced Plan',
    'gig.3d.1.desc': 'Poora 3D scene aur environment render — animation, lighting aur project files ke saath.',
    'gig.3d.1.quoteKicker': 'FLEXIBLE · OFFERS KHULE HAIN',
    'gig.3d.1.f0': 'Poora 3D scene aur environment rendered',
    'gig.3d.1.f1': '30–45s animated multi-angle HD video',
    'gig.3d.1.f2': 'Full lighting, custom textures aur 3D project files',
    'gig.3d.1.f3': 'Wireframe view pass aur 4 bar badlav',

    'gig.edit.0.meta': 'BASIC EDIT',
    'gig.edit.0.title': 'Basic Plan',
    'gig.edit.0.desc': 'Simple aur crisp short HD video edit — clean trims, pacing aur music ke saath.',
    'gig.edit.0.quoteKicker': 'FLEXIBLE · OFFERS KHULE HAIN',
    'gig.edit.0.f0': '60s tak short HD video edit',
    'gig.edit.0.f1': 'Simple trims, pacing aur background music sync',
    'gig.edit.0.f2': 'Balanced voice/audio levels aur 2 bar badlav',

    'gig.edit.1.meta': 'ADVANCED EDIT',
    'gig.edit.1.title': 'Advanced Plan',
    'gig.edit.1.desc': 'Cinema color grading, motion graphics aur styled subtitles ke saath lamba full video.',
    'gig.edit.1.quoteKicker': 'FLEXIBLE · OFFERS KHULE HAIN',
    'gig.edit.1.f0': 'Lamba full video (2–5 min) + chhote social clips',
    'gig.edit.1.f1': 'Clean cuts, smooth transitions aur cinema color grading',
    'gig.edit.1.f2': 'Motion graphics, styled subtitles aur audio mix',
    'gig.edit.1.f3': 'HD exports aur 4 bar badlav',

    'form.kicker': 'FREE QUOTE PAAYEIN',
    'form.heading': 'Apne project ke baare mein batayein',
    'form.subcopy':
      'Aap kya banana chahte hain, kab tak chahiye aur koi example link share karein. Ansh 24 ghante mein clear schedule aur price quote bhejenge.',
    'form.nextTitle': 'Aage kya hoga',
    'form.next1': '24 ghante mein reply, simple plan, quote aur zaroori files ki list',
    'form.next2': 'Final 4K render se pehle simple 3D wireframe preview dekhein aur approve karein',
    'form.next3': 'Wide screen, Reels aur Shorts ke liye crystal-clear 4K video milega',
    'form.step1': '01 · AAPKI DETAILS AUR SERVICE',
    'form.requiredNote': '* Zaroori hai',
    'form.nameLabel': 'Poora naam *',
    'form.namePh': 'Rahul Sharma',
    'form.emailLabel': 'Kaam ka email *',
    'form.emailPh': 'rahul@brand.com',
    'form.serviceLabel': 'Kaunsi service chahiye',
    'form.chip3d': '3D Animation',
    'form.chipEdit': 'Video Editing',
    'form.chipBundle': '3D + Video Bundle',
    'form.chipCar': 'Car 3D Video',
    'form.step2': '02 · PACKAGE AUR PROJECT DETAILS',
    'form.packageLabel': 'Chuna hua package',
    'form.timelineLabel': 'Kab tak chahiye?',
    'form.timeline1': '1–2 hafte',
    'form.timeline2': '7 din se kam (Rush)',
    'form.timeline3': '2–4 hafte',
    'form.timeline4': 'Flexible / Koi jaldi nahi',
    'form.briefLabel': 'Project ki details *',
    'form.briefPh':
      'Batayein aap kya banana chahte hain, kitni lambai chahiye, size (wide 16:9 ya vertical 9:16), aur aapke paas kaunsi files hain.',
    'form.consentPre': 'Maine padh liya hai aur mujhe manzoor hai:',
    'form.consentAnd': ' aur',
    'form.consentHint':
      'WhatsApp ya Email message banane ke liye zaroori hai. Links naye tab mein khulenge.',
    'form.privacyLink': 'Privacy Policy',
    'form.termsLink': 'Terms & Conditions',
    'form.refundLink': 'Refund Policy',
    'form.errorDefault': 'Bhejne se pehle upar diye gaye fields check karein aur policies accept karein.',
    'form.sendEmail': 'Email Se Bhejein',
    'form.sendWa': 'WhatsApp Par Bhejein',
    'form.successTitle': 'Aapka message bhejne ke liye ready hai',
    'form.successSummaryFallback': 'Aapki project details neeche taiyar hain.',
    'form.openWa': 'WhatsApp Chat Kholein',
    'form.openEmail': 'Email App Kholein',
    'form.copyBtn': 'Message Copy Karein',
    'form.copiedBtn': 'Copy Ho Gaya!',
    'form.copyFallback': 'Upar Se Text Copy Karein',
    'form.editBtn': 'Details Badlein',
    'form.consentError': 'Privacy Policy, Terms & Conditions aur Refund Policy ko accept karein.',
    'form.reviewError': 'Bhejne se pehle highlight kiye gaye fields check karein.',
    'form.similarBrief': 'Hi, mujhe "{title}" ({meta}) jaisa ek project banwana hai.',
    'form.waGreeting': 'Hi {brand}, mujhe ek naya project shuru karna hai:',
    'form.waName': 'Naam',
    'form.waEmail': 'Email',
    'form.waServices': 'Services',
    'form.waServiceFallback': 'Abhi decide nahi kiya',
    'form.waPackage': 'Chuna Hua Package',
    'form.waTimeline': 'Timeline',
    'form.waDetails': 'Project Details',
    'form.waPolicies': 'Policies Accepted: Privacy Policy, Terms & Conditions, aur Refund Policy',
    'form.successSummary':
      'Shukriya, {name}. "{pkg}" ke liye aapka message taiyar hai—Ansh ko bhejne ke liye neeche kisi bhi button par click karein.',

    'val.nameEmpty': 'Kripya apna naam sirf letters mein likhein.',
    'val.nameDigits': 'Sirf letters likhein — naam mein numbers mat daalein.',
    'val.nameSymbols': 'Sirf letters likhein — @, # jaise special symbols na daalein.',
    'val.namePunct': 'Naam ki shuruat letter se karein aur extra symbols hataein.',
    'val.nameShort': 'Kam se kam 2 letters ka naam likhein.',
    'val.nameOk': 'Badhiya — naam bilkul sahi hai.',
    'val.nameNeutral': 'Sirf letters likhein — numbers ya special symbols nahi.',

    'val.emailEmpty': 'Kripya apna email address likhein.',
    'val.emailSpaces': 'Email address mein spaces nahi ho sakte.',
    'val.emailMissingAt': "Email mein '@' lagayein (jaise rahul@brand.com).",
    'val.emailMultiAt': "Email mein sirf ek '@' symbol use karein.",
    'val.emailMissingLocal': "'@' se pehle apna naam likhein (jaise rahul@brand.com).",
    'val.emailBadLocal': "'@' se pehle extra ya double dots hataein.",
    'val.emailBadChars': "'@' se pehle galat characters hataein.",
    'val.emailMissingDomain': "'@' ke baad apna domain likhein (jaise brand.com).",
    'val.emailMissingTld': "'@' ke baad domain extension lagayein (jaise .com ya .in).",
    'val.emailBadDomain': 'Domain mein dots check karein (jaise brand.com).',
    'val.emailInvalidDomain': 'Sahi domain extension daalein (jaise @brand.com).',
    'val.emailOk': 'Sahi email — reply isi par bheja jayega.',
    'val.emailNeutral': 'Sahi email format likhein (jaise rahul@brand.com).',

    'val.contactOptional': 'Optional — brand ka naam ya sahi email likhein.',
    'val.contactSymbols': 'Brackets ya galat code symbols na daalein.',
    'val.contactShort': 'Brand naam ke liye kam se kam 2 letters likhein, ya email daalein.',
    'val.contactOk': 'Sahi brand / contact details likhi gayi hain.',

    'val.briefEmpty': 'Batayein aapko kya banana hai, kitni lambai chahiye ya deadline kya hai.',
    'val.briefShort': 'Thoda aur detail likhein ({len}/{min} min letters) taaki sahi quote de sakein.',
    'val.briefOk': 'Details ready hain ({len}/1200 letters).',
    'val.briefNeutral': 'Zaroori details aur goals likhein (kam se kam {min} letters).',

    'modal.finalLook': 'Final Look',
    'modal.wireframe': 'Wireframe',
    'modal.closeLabel': 'Preview band karein',
    'modal.requestSimilar': 'Aisa Hi Project Banwayein',

    'footer.tagline': '3D Animation, Car Visuals aur Video Editing',
    'footer.rights': 'Saare haq mehfooz.',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms & Conditions',
    'footer.refund': 'Refund Policy',
    'footer.csMain': 'Main Studio',
    'footer.csPrivacy': 'Privacy',
    'footer.csTerms': 'Terms',
    'footer.csRefund': 'Refund',

    'cs.headerBadge': 'JALDI LAUNCH',
    'cs.headerMainBtn': 'Main Studio',
    'cs.headerStudioShort': 'Studio',
    'cs.eyebrow': 'JALDI LAUNCH HO RAHA HAI · EARLY BOOKING SHURU',
    'cs.headline': '3D motion & video edits. Jaldi aa raha hai.',
    'cs.desc':
      'Seconds mein apna early slot book karein. Neeche basic details share karein aur baaki baat seedha WhatsApp par hogi.',
    'cs.countdownStatus': 'LAUNCH COUNTDOWN',
    'cs.countdownOpen': 'BOOKING ABHI OPEN HAI',
    'cs.eyebrow': 'LAUNCHING SOON · EARLY BOOKING OPEN',
    'cs.headline': '3D motion & video edits. Launching soon.',
    'cs.desc':
      'Book an early spot in seconds. Share a few quick details below and we will handle the rest on WhatsApp.',
    'cs.launchPrefix': 'Launch: {date}',
    'cs.days': 'DIN',
    'cs.hrs': 'GHANTE',
    'cs.min': 'MIN',
    'cs.sec': 'SEC',
    'cs.directPrompt': 'Seedha chat par baat karni hai?',
    'cs.directWa': 'WhatsApp par seedha message karein',
    'cs.ytKicker': 'YOUTUBE CHANNEL',
    'cs.ytWatch': 'Dekhein',
    'cs.formKicker': 'EARLY BOOKING',
    'cs.formHeading': 'WhatsApp par apna slot book karein',
    'cs.formSub': 'Aage ki saari baat aur price quote seedha WhatsApp par milega.',
    'cs.nameLabel': 'Aapka naam *',
    'cs.contactLabel': 'Company ya email (optional)',
    'cs.contactPh': 'Brand / rahul@brand.com',
    'cs.chipsLabel': 'Aapko kya banwana hai?',
    'cs.noteLabel': 'Chhota note (optional)',
    'cs.notePh': 'Optional: kya banana hai, target date ya example link...',
    'cs.consentPre': 'Mujhe manzoor hai:',
    'cs.errorDefault': 'Aage badhne se pehle apna naam likhein aur policies accept karein.',
    'cs.submitBtn': 'WhatsApp Par Slot Book Karein',
    'cs.successTitle': 'WhatsApp par bhejne ke liye ready',
    'cs.successSummaryFallback': 'Aapka booking message neeche taiyar hai.',
    'cs.editBtn': 'Badlein',
    'cs.waGreeting': 'Hi {recipient}, mujhe ek early project slot book karna hai!',
    'cs.waService': 'Service',
    'cs.waServiceFallback': 'Early Booking',
    'cs.waContact': 'Brand / Email',
    'cs.waNote': 'Note',
    'cs.successSummary': 'Shukriya, {name}. Aapka message ready hai—ab seedha WhatsApp par baat karein.',

    'legal.backHome': 'Ansh Studio Par Wapas Jaayein',
    'legal.eyebrow': 'KANUNI JAANKARI AUR STUDIO RULES',
    'legal.lastUpdatedLabel': 'Aakhiri Update:',
    'legal.contactLabel': 'Sampark:',
    'legal.onThisPage': 'IS PAGE PAR',
    'legal.tabPrivacy': 'Privacy Policy',
    'legal.tabTerms': 'Terms & Conditions',
    'legal.tabRefund': 'Refund Policy',

    'priv.heading': 'Privacy Policy',
    'priv.lead':
      'Seedhe aur saaf shabdon mein samjhein ki jab aap 3D animation, car visuals ya video editing ke liye sampark karte hain, to hum aapki details aur files kaise sambhalte hain.',
    'priv.toc1': '1. Ye Policy Kiske Liye Hai',
    'priv.toc2': '2. Jo Details Aap Dete Hain',
    'priv.toc3': '3. Form aur Website Kaise Kaam Karti Hai',
    'priv.toc4': '4. Hum Aapki Info Kaise Use Karte Hain',
    'priv.toc5': '5. Aapki Files Secret Rakhna',
    'priv.toc6': '6. Storage aur Security',
    'priv.toc7': '7. Aapke Privacy Rights',
    'priv.toc8': '8. Updates aur Contact',
    'priv.ctaTitle': 'Privacy ko lekar koi sawaal hai?',
    'priv.ctaDesc':
      'Agar aap product models ya clips bhejne se pehle NDA sign karwana chahte hain ya purani details hatwana chahte hain, to kabhi bhi email karein.',
    'priv.s1h': '1. Ye Policy Kya Cover Karti Hai',
    'priv.s1p':
      'Ansh Studio aapki privacy ki izzat karta hai aur sirf zaroori jaankari hi leta hai. Ye page batata hai ki jab aap website dekhte hain, 3D car preview chalate hain ya 3D/video project ke liye baat karte hain, to aapki info ke saath kya hota hai.',
    'priv.s2h': '2. Jo Jaankari Aap Share Karte Hain',
    'priv.s2p1': 'Jab aap website par project form bharte hain, to aap apni marzi se ye details dete hain:',
    'priv.s2l1b': 'Contact details:',
    'priv.s2l1t': 'Aapka poora naam aur email address.',
    'priv.s2l2b': 'Project details:',
    'priv.s2l2t': 'Aapne kaunsi service, package aur deadline chuni, aur aapke likhe notes.',
    'priv.s2l3b': 'Example links:',
    'priv.s2l3t': 'Koi bhi Google Drive, YouTube ya example link jo aap dein.',
    'priv.s2l4b': 'Policy consent:',
    'priv.s2l4t': 'Ye confirmation ki aapko hamari Privacy Policy, Terms & Conditions aur Refund Policy manzoor hai.',
    'priv.s2p2':
      'Project shuru hone par humein payment/invoice details aur wo product photos, 3D files ya raw clips bhi mil sakti hain jo aap email, WhatsApp ya cloud link se bhejte hain.',
    'priv.s3h': '3. Form aur Website Kaise Kaam Karti Hai',
    'priv.s3p1':
      'Hum aapka form data kisi website database mein store nahi karte aur na hi ad ya tracking cookies lagate hain. Iski jagah:',
    'priv.s3l1b': 'Seedha message formatting:',
    'priv.s3l1t':
      'Form submit karne par aapka message seedha aapke browser mein likh diya jaata hai taaki aap WhatsApp, email ya copy-paste se bhej sakein.',
    'priv.s3l2b': 'Sirf theme aur language yaad rakhna:',
    'priv.s3l2t':
      'Light/dark switch ya Hinglish toggle use karne par aapka browser device mein sirf ansh_theme aur ansh_lang save karta hai taaki aapki pasand yaad rahe—bina kisi tracking ke.',
    'priv.s3l3b': 'Website fonts aur 3D tools:',
    'priv.s3l3t':
      'Design sahi dikhane ke liye page Google Fonts aur jsDelivr CDN se files load karta hai, jahan normal web info (jaise IP address) sirf file bhejne ke liye aati hai.',
    'priv.s3l4b': 'Bahar ke links:',
    'priv.s3l4t':
      'Agar aap WhatsApp, YouTube ya social media links kholte hain, to hamari site se bahar un platforms ke rules lagte hain.',
    'priv.s4h': '4. Hum Aapki Info Kaise Use Karte Hain',
    'priv.s4p1': 'Hum aapki details sirf studio ke kaam aur aapka project poora karne ke liye use karte hain:',
    'priv.s4l1': 'Aapki request dekhkar aapko schedule, file list aur custom price quote bhejne ke liye.',
    'priv.s4l2': 'Kaam ke dauran wireframe previews, badlav aur final 4K videos share karne ke liye.',
    'priv.s4l3': 'Invoices bhejne, payments verify karne aur support ya refund requests sambhalne ke liye.',
    'priv.s4l4': 'Kanuni tax aur accounting records poore karne ke liye.',
    'priv.s4p2': 'Hum aapka contact data ya project notes kisi marketer ya data broker ko kabhi bechte ya share nahi karte.',
    'priv.s5h': '5. Unreleased Products aur Files Secret Rakhna',
    'priv.s5p':
      'Hum samajhte hain ki launch se pehle ke product models, raw footage aur plans confidential hote hain. Aapki bheji files sirf aapke project ke liye use hoti hain aur launch se pehle—ya NDA hone par kabhi bhi—public nahi ki jaati.',
    'priv.s6h': '6. Data Kitne Time Rakha Jaata Hai aur Security',
    'priv.s6p':
      'Hum messages, invoices aur work files sirf tab tak rakhte hain jab tak project poora karne, technical fix dene aur tax rules ke liye zaroori ho. Access sirf project par kaam karne wale logon tak seemit rehta hai.',
    'priv.s7h': '7. Aapke Privacy Rights',
    'priv.s7p':
      'Aap kabhi bhi pooch sakte hain ki hamare paas aapki kaunsi inquiry details hain, galat contact info theek karwa sakte hain, ya purane messages aur files delete karwa sakte hain (tax record invoices ko chhodkar).',
    'priv.s8h': '8. Updates aur Contact',
    'priv.s8pPre':
      'Agar studio workflows ya rules badlein to hum is page ko update kar sakte hain. Upar "Aakhiri Update" date newest version dikhati hai. Kisi bhi privacy request ke liye email karein:',

    'refp.heading': 'Refund Policy',
    'refp.lead':
      '3D aur video editing projects ke liye cancellation, fair partial refund aur free technical fixes ke simple aur saaf niyam.',
    'refp.toc1': '1. Custom Project Refunds Kaise Kaam Karte Hain',
    'refp.toc2': '2. Kaam Shuru Hone Se Pehle Cancel Karna',
    'refp.toc3': '3. Kaam Ke Beech Mein Cancel Karna',
    'refp.toc4': '4. Final Videos aur Free Technical Fixes',
    'refp.toc5': '5. Rush Fees aur Bache Hue Changes',
    'refp.toc6': '6. Agar Ansh Studio Cancel Kare',
    'refp.toc7': '7. Refund Request aur Time',
    'refp.ctaTitle': 'Cancellation ya payment review chahiye?',
    'refp.ctaDesc': 'Email mein apna project naam, invoice number aur kaaran likhein taaki hum jaldi reply kar sakein.',
    'refp.s1h': '1. Custom Project Refunds Kaise Kaam Karte Hain',
    'refp.s1p':
      'Website par quote maangna bilkul free hai. Jab aap quote approve karke deposit pay karte hain, to studio aapke project ke liye artist time aur render capacity reserve karta hai. Isliye refund is baat par depend karta hai ki kaam kis stage tak pahuncha hai.',
    'refp.s2h': '2. Kaam Shuru Hone Se Pehle Cancel (100% Refund)',
    'refp.s2p':
      'Agar aap scene setup ya editing shuru hone se pehle likhkar cancel karte hain, to aapko jama kiya gaya poora deposit (100%) wapas milega—bas payment gateway ya bank transfer fees kategi jo processor apne paas rakhta hai.',
    'refp.s3h': '3. Chalu Kaam Ke Beech Mein Cancel Karna',
    'refp.s3p': 'Agar cancellation notice milne tak kaam shuru ho chuka hai, to refund stage ke hisaab se hoga:',
    'refp.s3l1b': 'Early draft stage:',
    'refp.s3l1t':
      'Jitna kaam aur ghante poore ho chuke hain (jaise 3D setup, wireframe preview ya rough cut) unki fees kat kar baaki bacha deposit wapas kar diya jaata hai.',
    'refp.s3l2b': 'Final 4K rendering stage:',
    'refp.s3l2t':
      'Wireframe ya rough cut approve hone aur final high-res 4K rendering shuru hone ke baad final rendering steps ka payment refund nahi hota.',
    'refp.s4h': '4. Delivered Videos aur Free Fixes',
    'refp.s4p1':
      'Approved brief aur previews ke hisaab se final 4K videos (ya agreed source files) deliver hone ke baad payments final aur non-refundable hote hain.',
    'refp.s4p2':
      'Lekin agar file mein hamari taraf se koi technical dikkat ho—jaise kharab export, missing audio ya galat screen size—to hum use bina kisi extra fees ke theek karke dobara bhejenge.',
    'refp.s5h': '5. Rush Fees aur Bache Hue Changes',
    'refp.s5l1b': 'Rush Delivery fees:',
    'refp.s5l1t':
      'Tez kaam shuru hone ke baad rush fee wapas nahi hoti, jab tak hum apni kisi galti se rush deadline miss na karein.',
    'refp.s5l2b': 'Unused changes:',
    'refp.s5l2t': 'Agar aap pehle hi khush hain aur saare included revision rounds use nahi karte, to uska alag refund nahi banta.',
    'refp.s6h': '6. Agar Ansh Studio Ko Cancel Karna Pade',
    'refp.s6p':
      'Agar hardware failure, medical emergency ya hamare control se bahar kisi wajah se Ansh Studio ko active project cancel karna pade, to bache hue poore kaam ka full refund milega aur jo progress files aap pay kar chuke hain wo bhi maangne par de di jayengi.',
    'refp.s7h': '7. Refund Kaise Maangein aur Time',
    'refp.s7pPre': 'Cancellation ya refund request ke liye is subject line ke saath email karein:',
    'refp.s7pPost': 'Apna naam, invoice details aur kaaran zaroor likhein.',
    'refp.s7l1b': 'Reply time:',
    'refp.s7l1t': 'Har request 3 business days ke andar check karke email par confirm ki jaati hai.',
    'refp.s7l2b': 'Payout time:',
    'refp.s7l2t': 'Approved refund 5–10 business days mein original payment method par bhej diya jaata hai.',

    'terms.heading': 'Terms & Conditions',
    'terms.lead':
      'Project quotes, deposits, preview approvals, video ownership aur cancellations ke seedhe aur clear rules.',
    'terms.toc1': '1. Rules Ko Manzoor Karna',
    'terms.toc2': '2. Packages aur Custom Quotes',
    'terms.toc3': '3. Booking aur Payments',
    'terms.toc4': '4. Aapki Files aur Rights',
    'terms.toc5': '5. Previews aur Changes',
    'terms.toc6': '6. Video Ownership aur Showcase',
    'terms.toc7': '7. Delivery Time aur Delays',
    'terms.toc8': '8. Refunds aur Cancellations',
    'terms.toc9': '9. Liability Limits aur Contact',
    'terms.ctaTitle': 'Naya project shuru karna hai?',
    'terms.ctaDesc': 'Ek package chunein ya apni details bhejein taaki aapko clear schedule aur price quote mil sake.',
    'terms.ctaBtn': 'Project Details Bhejein',
    'terms.s1h': '1. In Rules Ko Manzoor Karna',
    'terms.s1p':
      'Is website ko browse karne, request bhejne ya Ansh Studio se 3D/video editing book karne par aap in Terms & Conditions ke saath hamari Privacy Policy aur Refund Policy ko accept karte hain. Agar aap kisi company ke liye book kar rahe hain, to aap confirm karte hain ki aapke paas unki permission hai.',
    'terms.s2h': '2. Packages aur Custom Quotes',
    'terms.s2p':
      'Website par dikhaye gaye packages 3D + Video, Sirf 3D aur Sirf Video Edit ke example timelines batate hain. Form bhejna sirf ek free inquiry hai, final order nahi. Details dekhne ke baad hum aapko written quote dete hain jisme exact price, video format (jaise 4K MP4), revision limits aur delivery date likhi hoti hai.',
    'terms.s3h': '3. Booking, Deposits aur Payments',
    'terms.s3l1b': 'Slot pakka karna:',
    'terms.s3l1t': 'Written quote approve hone aur starting deposit aane ke baad hi aapka slot book maana jaata hai.',
    'terms.s3l2b': 'Step-by-step payment:',
    'terms.s3l2t': 'Bade projects mein payment start, draft preview approval aur final delivery ke steps mein divide ho sakta hai.',
    'terms.s3l3b': 'Final delivery:',
    'terms.s3l3t': 'Final invoice settle hone ke baad unwatermarked 4K videos aur agreed source files bheji jaati hain.',
    'terms.s4h': '4. Aapki Files aur Use Karne Ki Permission',
    'terms.s4p':
      'Kaam ke liye zaroori clean files (jaise 3D models, logos, camera clips, voiceovers ya music) bhejne ki zimmedari aapki hai. Aap confirm karte hain ki ye files aapki hain ya aapko inhe use karne ka legal adhikar hai.',
    'terms.s5h': '5. Draft Previews, Approvals aur Changes',
    'terms.s5p': 'Kaam clear steps mein hota hai taaki koi confusion na ho:',
    'terms.s5l1b': 'Early draft approval:',
    'terms.s5l1t': '3D projects mein final HD render se pehle camera aur movement wireframe/rough preview se approve kiye jaate hain.',
    'terms.s5l2b': 'Included changes:',
    'terms.s5l2t': 'Har package mein original brief ke andar 2 se 4 rounds ke reasonable tweaks shamil hote hain.',
    'terms.s5l3b': 'Extra requests:',
    'terms.s5l3t':
      'Stage approve hone ke baad bade badlav—jaise naye scenes jodna ya poora render dobara karna—alag quote aur nayi date ke saath kiye jaate hain.',
    'terms.s6h': '6. Video Ownership aur Portfolio Rights',
    'terms.s6l1b': 'Aapke finished videos:',
    'terms.s6l1t': 'Poora payment hone ke baad aapko quote ke hisaab se final rendered videos publish aur use karne ke agreed rights milte hain.',
    'terms.s6l2b': 'Working files aur tools:',
    'terms.s6l2t': 'Original working scene ya edit timeline files sirf tab di jaati hain jab quote/package mein shamil hon.',
    'terms.s6l3b': 'Portfolio mein dikhana:',
    'terms.s6l3t': 'Jab tak NDA ya launch rok na ho, public launch ke baad hum finished clips apne portfolio mein dikha sakte hain.',
    'terms.s7h': '7. Delivery Times aur Delays',
    'terms.s7p':
      'Delivery countdown (Rush samet) deposit aane aur saari files milne ke baad shuru hota hai. Client ki taraf se files ya feedback late hone par date aage badh sakti hai. 21 din se zyada bina reply ke project rukne par bacha kaam agle open slot mein schedule hoga.',
    'terms.s8h': '8. Refunds aur Cancellations',
    'terms.s8p': 'Saare cancellations aur refunds hamari Refund Policy ke hisaab se hote hain.',
    'terms.s9h': '9. Liability Limits aur Contact',
    'terms.s9p1':
      'Kanun ki seema tak, hamare control se bahar kisi delay ya indirect nuksaan ke liye studio zimmedar nahi hai. Kisi bhi claim ki kul zimmedari sirf us project ke liye aapke diye gaye fees tak seemit hai.',
    'terms.s9p2Pre': 'In terms ko lekar koi sawaal ho to email karein:',
  },
};

export function getActiveLang() {
  return document.documentElement.getAttribute('data-lang') === 'hinglish' ? 'hinglish' : 'en';
}

export function t(key, vars = null) {
  const lang = getActiveLang();
  const table = DICT[lang] || DICT.en;
  let str = table[key] ?? DICT.en[key] ?? key;
  if (vars && typeof str === 'string') {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

function captureEnglishOriginal(el, attr, dataAttr) {
  if (!el.dataset[dataAttr]) {
    const val = attr ? el.getAttribute(attr) : el.textContent;
    if (val !== null && val !== undefined) {
      el.dataset[dataAttr] = val;
    }
  }
}

export function applyDomTranslations(root = document) {
  const lang = getActiveLang();

  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (!key) return;
    captureEnglishOriginal(el, null, 'i18nEn');
    if (lang === 'en') {
      if (el.dataset.i18nEn !== undefined) el.textContent = el.dataset.i18nEn;
    } else if (DICT.hinglish[key] !== undefined) {
      el.textContent = DICT.hinglish[key];
    }
  });

  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (!key) return;
    captureEnglishOriginal(el, 'placeholder', 'i18nPlaceholderEn');
    if (lang === 'en') {
      if (el.dataset.i18nPlaceholderEn !== undefined) {
        el.setAttribute('placeholder', el.dataset.i18nPlaceholderEn);
      }
    } else if (DICT.hinglish[key] !== undefined) {
      el.setAttribute('placeholder', DICT.hinglish[key]);
    }
  });

  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria');
    if (!key) return;
    captureEnglishOriginal(el, 'aria-label', 'i18nAriaEn');
    if (lang === 'en') {
      if (el.dataset.i18nAriaEn !== undefined) {
        el.setAttribute('aria-label', el.dataset.i18nAriaEn);
      }
    } else if (DICT.hinglish[key] !== undefined) {
      el.setAttribute('aria-label', DICT.hinglish[key]);
    }
  });

  const titleKey = document.body?.getAttribute('data-i18n-title');
  if (titleKey) {
    if (!document.body.dataset.i18nTitleEn) {
      document.body.dataset.i18nTitleEn = document.title;
    }
    document.title = lang === 'en' ? document.body.dataset.i18nTitleEn : t(titleKey);
  }
}

function syncLangToggleButtons(group, lang) {
  const isHinglish = lang === 'hinglish';
  group.querySelectorAll('.lang-opt-btn').forEach((btn) => {
    const active = (btn.dataset.langChoice === 'hinglish') === isHinglish;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

export function applyLanguage(lang, { persist = true, notify = true } = {}) {
  const next = lang === 'hinglish' ? 'hinglish' : 'en';

  if (next === 'hinglish') {
    document.documentElement.setAttribute('data-lang', 'hinglish');
    document.documentElement.setAttribute('lang', 'en-IN');
  } else {
    document.documentElement.removeAttribute('data-lang');
    document.documentElement.setAttribute('lang', 'en');
  }

  if (persist) {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      /* Ignore storage restrictions on sandboxed/private origins. */
    }
  }

  applyDomTranslations(document);

  const group = document.getElementById('lang-toggle');
  if (group) syncLangToggleButtons(group, next);

  if (notify) {
    window.dispatchEvent(new CustomEvent('ansh:lang-change', { detail: { lang: next } }));
  }

  return next;
}

function ensureLangToggleMarkup() {
  const existing = document.getElementById('lang-toggle');
  if (existing) return existing;

  const actions = document.querySelector('.site-header .header-actions');
  if (!actions) return null;

  const group = document.createElement('div');
  group.id = 'lang-toggle';
  group.className = 'lang-toggle';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Switch language between English and Hinglish');
  group.title = 'Switch website copy between English and Hinglish';

  const makeBtn = (choice, shortLabel, fullLabel, isDefault) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `lang-opt-btn${isDefault ? ' is-active' : ''}`;
    btn.dataset.langChoice = choice;
    btn.setAttribute('aria-pressed', String(isDefault));
    btn.setAttribute('aria-label', `${fullLabel} language`);

    const labelShort = document.createElement('span');
    labelShort.className = 'lang-opt-short';
    labelShort.textContent = shortLabel;

    const labelFull = document.createElement('span');
    labelFull.className = 'lang-opt-full';
    labelFull.textContent = fullLabel;

    btn.append(labelShort, labelFull);
    return btn;
  };

  group.append(
    makeBtn('en', 'EN', 'EN', true),
    makeBtn('hinglish', 'HI', 'Hinglish', false),
  );

  actions.prepend(group);
  return group;
}

export function initLanguageToggle() {
  const group = ensureLangToggleMarkup();
  const initial = getActiveLang();

  applyDomTranslations(document);
  if (group) {
    syncLangToggleButtons(group, initial);
    if (!group.dataset.bound) {
      group.dataset.bound = 'true';
      group.addEventListener('click', (e) => {
        const btn = e.target.closest('.lang-opt-btn');
        if (!btn) return;
        const targetLang = btn.dataset.langChoice || 'en';
        if (targetLang !== getActiveLang()) {
          applyLanguage(targetLang, { persist: true, notify: true });
        }
      });
    }
  }
}
