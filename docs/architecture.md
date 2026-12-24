# Technical architecture — Portfolio v2

Status: proposed implementation architecture, prepared for owner review. This is a documentation-only foundation. No application dependencies, pages, hosting, or backend services are initialized by this change.

## 1. Architecture decisions

| Layer | Decision | Rationale |
| --- | --- | --- |
| Application | Next.js App Router + React + TypeScript | Static-first public pages, meaningful HTML, metadata, and interactive client boundaries. |
| Styling | CSS Modules, global CSS custom properties, native Grid/Flexbox | Preserve the original Figma system rather than imposing a generic component library or spacing scale. |
| Motion | Motion for React (motion/react) plus CSS | Shared layout, scroll-driven transforms, and layered choreography; use CSS for simple microinteractions and loops. |
| Icons | @hugeicons/react and @hugeicons/core-free-icons | Match the original icon names and stroke geometry. Use an approved licensed custom SVG only when needed. |
| Content | Typed local data and route-specific content modules | Build-time public content; no CMS or database required for the first release. |
| Testing | TypeScript, ESLint, unit tests where needed, Playwright + axe | Component contracts, interaction coverage, browser screenshots, accessibility regression checks. |
| Package manager | npm with a committed package-lock.json; supported Node LTS (22+ proposed) | Reproducible installs and a straightforward Windows development workflow. |
| Deployment | Vercel or equivalent Next.js-compatible host; decision pending | Branch previews and owner approval before production. Verify plan terms for intended usage and costs. |

Select current compatible stable versions, verify package licenses and peer dependencies, and commit the actual lockfile when dependencies can be installed and tested. Do not use unverified version guesses. A separate animation engine, CMS, database, or live AI service is not required unless a real feature justifies it.

## 2. Rendering and routes

Public editorial pages should be statically rendered where possible. Keep layouts, metadata, editorial content and project data in Server Components. Use Client Components only for interactive islands such as motion groups, mobile menu, tabs, carousels, gallery, FAQ, dialogs and questionnaires. Avoid turning the whole site into a client-only application. Keep content available without animation or JavaScript where feasible.

Proposed route structure (slugs follow the reviewed information architecture; final public content approval is still required):

- / — Home
- /work — Work directory
- /work/[slug] — seven individual case-study groups
- /about — About
- /process — Process
- /expertise/product-design and /expertise/software-engineering
- /insights and /insights/[slug] — three article groups
- /contact — Contact
- /project-brief — conditional questionnaire

This is a 19-page initial route proposal, not a route per Figma artboard. Use query parameters for shareable Work filters and fragments for section anchors where appropriate. Keep hover, menus, FAQ tabs, image enlargement, gallery selections, contact dialogs and walkthrough steps as reusable component states; verify back/forward, reload, focus and deep-link behavior. Generate static params for approved content entries; unknown slugs return not found. Add route-specific metadata, canonical URLs, sitemap and share artwork when actual URLs/content are approved.

Do not create publicly accessible routes for confidential material. Preview-only contact and private-brief flows are not live submission or access-control features.

## 3. Proposed repository structure

```text
src/
  app/                  # layouts, routes, metadata, not-found
  components/
    foundations/        # typography, container, stack, surface, icon
    navigation/         # desktop nav, original custom menu, mobile panel
    actions/            # buttons, arrow, segmented glass hero CTA
    cards/              # project, service, insight, testimonial
    sections/           # hero, reasons deck, timeline, etc.
    overlays/           # dialog, gallery, Ask Espoir
    motion/             # shared reveal, count-up, scroll and loop helpers
  content/              # typed public copy and project/insight data
  lib/                  # pure helpers and state/validation utilities
  styles/               # tokens, reset, globals, motion tokens
public/
  images/               # individually approved publication assets
  icons/                # approved custom vectors, if required
  fonts/                # cleared webfonts only, if needed
tests/
  e2e/
  visual/
  unit/
docs/
  architecture.md
design-reference/       # local only, ignored by Git
```

Co-locate component CSS Modules and tests when useful. Use named variants and typed props, not an individual implementation for every Figma instance. Introduce page sections only after their reusable components have passed visual review. Do not commit the raw handoff archive or copy all generated screenshots into public/.

## 4. Visual and responsive system

Map verified Figma variables and styles to semantic CSS custom properties, retaining differences between similar tokens. Use actual component geometry and page constraints; never flatten an entire website screen to an image. Preserve original Space Grotesk and Inter roles and any other source-required typefaces, only loading verified licensed webfont files. Do not silently substitute a missing font. Use native CSS and independently layered artwork to approximate Figma-specific glass/refraction effects and compare against references.

Reference widths: 1440, 834, 390, 320 CSS px. These are test widths, not automatic breakpoint thresholds. Start from mobile-first intrinsic layout and use measured constraints to determine breakpoints. Validate intermediate widths, larger desktop, short/landscape screens and browser zoom. Keep the approved homepage design as the reusable visual baseline when a secondary component variant is unspecified; explicit secondary-page and responsive designs take priority.

## 5. Motion architecture

The refined Figma composition is the visual source of truth. The creative motion specification governs how the page comes alive; the original isolated prototypes are exploratory, not production acceptance.

| Primitive / feature | Technical approach |
| --- | --- |
| Text reveal | Accessible real text, clipped/softly masked grouped lines with short stagger; visible settled fallback; preserve wrapping and reading order. |
| Layered reveal | Independent transforms and opacity/masks for circle, portrait, decorative assets, mockups and glass panel. |
| Early-scroll hero roles | Scroll-linked values, exact first/settled references, viewport-aware early reveal. |
| Count-up | In-view one-shot numeric animation; static accessible final number, stable layout and suffix. |
| Sliding CTA highlight | Single moving blue surface with shared layout or measured CSS transform; semantic links, focus, hover, exit and touch rules. |
| Card choreography | Independent artwork, overlay, text and arrow motion; card dealing/peeling uses native scroll and bounded sticky geometry. |
| Timeline | Scroll-linked connecting line and sequential marker/content reveals. |
| Ribbon/testimonials | Separate loop/rail controllers; pause, manual access, offscreen/document-hidden suspension. |
| Availability/ornaments | Subtle intermittent swings, pulse and drift on isolated decorative layers. |
| Ask Espoir | Original floating trigger and layered character gaze/blink/head motion if source artwork permits; faithful static fallback. |
| Menu/dialog/route transitions | Original custom menu states, short reversible transitions, accessible focus restoration and no navigation delay. |

Use shared duration/easing tokens plus component-specific tuning; do not make every element use the same effect. Prefer compositor-friendly transforms and opacity. Measure blur/masks and avoid unnecessary large continuously animated layers. Coordinate animations rather than attach redundant scroll listeners to each element. Reduced motion disables nonessential loops, pinning and parallax; content stays visible and controls usable. Provide a pause mechanism for persistent automatic motion. No scroll hijacking, hover-only actions, or focus traps outside actual modal interactions.

## 6. Asset and icon policy

- Full Figma export, component export and desktop PNGs are local design references; preserve their source identifiers and keep them out of public Git history.
- Build a local asset inventory linking source nodes to selected web assets; check ownership, client permission, visibility and font/icon licensing before copying to public/.
- Use optimized responsive image derivatives where appropriate (WebP/AVIF for photos and approved artwork, SVG for suitable vectors). Keep source originals locally for visual comparison. Do not reduce evidence screenshots until legibility is verified.
- Match original Hugeicons free Stroke Rounded glyphs with named imports; verify each glyph, dimensions and stroke. Retain license notices. Do not redistribute Pro-only icons or unlicensed fonts from the Figma export.
- Prioritize only the above-fold assets necessary for the hero; lazy-load below-fold media and heavy galleries. Give images dimensions to avoid layout shift.
- Avatar animation requires actual separate layers or approved faithful reconstruction, not a generic replacement.

## 7. Functionality, privacy and backend boundary

First implement public content and honest front-end interactions. Ask Espoir initially presents the designed curated question/answer experience, not a claimed live AI. Contact and project brief drafts can validate inputs locally, but must not report delivery until a real service confirms it. Do not retain sensitive information in URL parameters, analytics, or public source. Establish server-side validation, spam prevention, rate limits, retention/privacy policy and genuine delivery before accepting live submissions. Confidential briefings require real server-side authorization and private storage; hiding a route, noindex, or an obscured client-side component does not protect data. Backend provider, authentication, domain and deployment plan remain separate decisions.

## 8. Quality gates and review

When dependencies are available, initialize the app on a review branch. Commit the lockfile, document exact setup, and verify lint, typecheck, build and automated tests. Establish a local-only component review gallery showing each variant and all four reference widths with motion controls. Keep it out of production routes.

Visual tests compare stable browser screenshots against the corresponding local Figma reference. Review settled and intermediate motion states, independently of regression snapshots. Add accessible semantics, keyboard/focus, touch, reduced-motion, no-JS content, fast and reverse scroll, route navigation, modal dismissal, overflow, and conditional-state checks. Use automated accessibility scans plus manual review. Check mobile rendering and performance under realistic network/CPU conditions; proposed targets (not measured results) are LCP <= 2.5s, INP <= 200ms and CLS <= 0.1 at the 75th percentile when sufficient field data exists. Lab results are diagnostic rather than field measurements.

Use focused branches and pull requests; protect main as the reviewed baseline. No deployment until owner approval, content/asset clearance and production QA. Document deviations from the design instead of silently changing it.

## 9. Implementation order

1. Toolchain, tokens, fonts, layout primitives, icon map and test harness.
2. Core components and custom navigation; compare each against the source.
3. Hero and its complete motion sequence; verify all four widths and reduced motion.
4. Remaining homepage sections and motion; verify composition and transitions.
5. Work directory, case-study templates, About, Process, Expertise, Insights and Contact.
6. Real functionality only after backend/content decisions; final visual, accessibility, responsive and performance review.
7. Owner-approved merge and deployment.

## 10. Official implementation references

- Next.js installation: https://nextjs.org/docs/app/getting-started/installation
- Server and Client Components: https://nextjs.org/docs/app/getting-started/server-and-client-components
- Font optimization: https://nextjs.org/docs/app/getting-started/fonts
- Motion scroll: https://motion.dev/docs/react-use-scroll
- Motion reduced motion: https://motion.dev/docs/react-use-reduced-motion
- Hugeicons React: https://hugeicons.com/docs/integrations/react/overview
- Playwright visual comparisons: https://playwright.dev/docs/test-snapshots
- Playwright accessibility: https://playwright.dev/docs/accessibility-testing
- Vercel Git previews: https://vercel.com/docs/git

This document is a public-safe architecture summary. Detailed Figma source maps, raw images, private content decisions and internal review registers remain outside the public repository.
