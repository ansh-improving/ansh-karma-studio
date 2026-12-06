# Ansh Studio — 3D Animation, Automotive CGI & Video Editing Website

A static, zero-build portfolio and client project-brief website for **Ansh Studio**, showcasing Blender 3D animation, automotive lookdev, and commercial video editing services. Built with semantic HTML5, modular CSS design tokens, vanilla ES modules, Three.js WebGL, and GSAP.

---

## Key Features

- **Interactive Three.js WebGL Hero Viewport (`js/viewport3d.js`)**
  - Loads a Draco-compressed McLaren P1 GTR model (`assets/models/mclaren_p1_gtr.glb`) via `GLTFLoader` and `DRACOLoader`.
  - Uses procedural studio image-based lighting (`RoomEnvironment` + `PMREMGenerator`), a three-point automotive light rig, polar grid helpers, and a procedural radial contact shadow.
  - Supports orbit/zoom via `OrbitControls` (with auto-rotation that pauses during interaction and respects `prefers-reduced-motion: reduce`).
  - **Pass Toggle:** Switch between **Final Render** (PBR) and **Wireframe Mesh** (clay base + coral wireframe overlay).
  - **Camera Presets:** Smooth GSAP camera transitions between `Hero 3/4`, `Front Low`, `Side Aero`, and `Rear Wing`.
  - **Performance & Fallback:** Caps pixel ratio at `1.5`, pauses rendering off-screen with `IntersectionObserver`, resizes via `ResizeObserver`, and falls back to static PNG passes (`mclaren-render.png` / `mclaren-wireframe.png`) if WebGL is unavailable, context is lost, or the `.glb` fails to load.

- **Selected Work & Wireframe Inspection Modal (`js/ui.js`)**
  - Displays portfolio items configured in `STUDIO_CONFIG.projects`.
  - Clicking any card opens an accessible modal (`#work-modal`) with a **Final Render / Wireframe Pass** toggle, technical specs, and a **Brief Similar Project** action that pre-populates the gig selector and project brief form.

- **Gig Package Configurator (`#gig`)**
  - Interactive track switcher (**3D + Video**, **3D Only**, **Video Edit**), 3 production tiers per track, and a **Rush Turnaround** toggle that dynamically updates turnaround estimates, live scope summary, and form selections.

- **Project Brief Form with WhatsApp & Email Handoff (`#request`)**
  - Validates required fields (full name, valid email, project requirements, and policy consent checkbox) with accessible inline errors.
  - Generates a formatted plain-text project brief preview and routes directly to **WhatsApp** (`wa.me`) or the user's **Email** client (`mailto:`), with one-click **Copy Summary** support.

- **Scroll Choreography (`js/animations.js`)**
  - Uses GSAP and `ScrollTrigger` to animate entrance transitions (`transform` and `opacity` only), automatically disabled when `prefers-reduced-motion: reduce` is active.

- **Legal & Policy Pages**
  - Includes dedicated [Privacy Policy](privacy-policy.html), [Terms & Conditions](terms-and-conditions.html), and [Refund Policy](refund-policy.html) pages that share the main site's styling and dynamically hydrate brand, contact email, copyright year, and last-updated metadata from `js/config.js`.

---

## Tech Stack

- **Markup & Styling:** HTML5, CSS Custom Properties (`css/tokens.css`, `css/base.css`, `css/components.css`)
- **JavaScript:** Vanilla ES Modules (`<script type="module">`) with browser `<script type="importmap">`
- **3D & Motion (via jsDelivr CDN):**
  - [`three@0.174.0`](https://cdn.jsdelivr.net/npm/three@0.174.0/build/three.module.js) (`OrbitControls`, `GLTFLoader`, `DRACOLoader`, `RoomEnvironment`)
  - [`gsap@3.12.7`](https://cdn.jsdelivr.net/npm/gsap@3.12.7/index.js) (`ScrollTrigger`)
- **Typography & Icons (via Google Fonts):** `Space Grotesk`, `Ubuntu`, `Space Mono`, and `Material Symbols Outlined`

---

## Project Structure

```text
.
├── index.html                    # Main landing page, hero 3D viewport, work grid, gig packages & brief form
├── privacy-policy.html           # Studio privacy policy page
├── terms-and-conditions.html     # Production terms & conditions page
├── refund-policy.html            # Cancellation & refund policy page
├── css/
│   ├── tokens.css                # Design tokens (navy/cream/coral palette, fonts, spacing, radii, motion)
│   ├── base.css                  # Base resets, typography helpers, and accessibility utilities
│   └── components.css            # Layout, cards, WebGL viewport, modals, forms, footer, and legal styles
├── js/
│   ├── config.js                 # Centralized brand, contact, social, portfolio, and gig catalog config
│   ├── main.js                   # Main page entrypoint (UI, 3D viewport, GSAP animations)
│   ├── viewport3d.js             # Three.js WebGL scene, GLB loader, camera presets, wireframe & PNG fallback
│   ├── ui.js                     # Mobile nav, gig configurator, work modal, form validation & handoff
│   ├── animations.js             # GSAP entrance & ScrollTrigger animations
│   └── legal.js                  # Entrypoint for legal pages (branding, metadata, mobile drawer)
└── assets/
    ├── models/
    │   └── mclaren_p1_gtr.glb    # Draco-compressed 3D model for the interactive hero viewport
    └── images/
        ├── mclaren-render.png    # Fallback render & portfolio thumbnail
        ├── mclaren-wireframe.png # Wireframe pass
        ├── headphones-render.png
        ├── headphones-wireframe.png
        ├── chrono-render.png
        └── chrono-wireframe.png
```

---

## Running Locally

Because the site uses native ES modules (`type="module"`) and fetches `./assets/models/mclaren_p1_gtr.glb`, **you must serve it over HTTP** rather than opening `index.html` via `file://` (which browsers block due to CORS restrictions).

No package installation or build step is required. Start any static HTTP server from the repository root:

```bash
# Using Python 3
python3 -m http.server 8000
```

Or with Node.js:

```bash
npx serve .
```

Then open `http://localhost:8000` (or the port printed by your server) in a modern browser.

> **Note:** An active internet connection is required for the CDN-hosted Three.js modules, Draco GLTF decoder, GSAP, and Google Fonts.

---

## Configuration & Customization

Most content and contact details are centralized in `js/config.js` inside `STUDIO_CONFIG`. Before deploying to production, update the placeholder contact and social values:

1. **Brand & Contact (`STUDIO_CONFIG.brand`, `STUDIO_CONFIG.contact`)**
   - `email`: Currently set to `'studio@ansh.design'` — update to your studio email.
   - `whatsappNumber`: Currently set to `'919876543210'` — replace with your WhatsApp number using digits only including country code (no `+`, spaces, or dashes).
   - `emailSubjectPrefix`: Prefix used in generated `mailto:` subjects (`'[Project Brief]'`).
2. **Legal Metadata (`STUDIO_CONFIG.legal`)**
   - `lastUpdated` and `copyrightYear` automatically hydrate across `index.html` and the three legal pages.
3. **Social Links (`STUDIO_CONFIG.socials`)**
   - Replace placeholder Instagram, YouTube, Behance, and ArtStation URLs with your live profiles.
4. **Portfolio & Packages (`STUDIO_CONFIG.projects`, `STUDIO_CONFIG.gigCatalog`)**
   - Update project titles, descriptions, specs, render/wireframe image paths, service tracks, and turnaround days.
5. **Visual Theme (`css/tokens.css`)**
   - Customize surface colors, primary/secondary accents, font families, spacing scale, and animation timings.

---

## Deployment

This project is completely static with no build step. Upload or connect the repository root directly to any static hosting platform such as **GitHub Pages**, **Cloudflare Pages**, **Netlify**, or **Vercel**.
