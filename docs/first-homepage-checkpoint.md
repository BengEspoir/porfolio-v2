# First homepage implementation checkpoint

The first source batch replaces the temporary foundation check with the actual homepage structure, original source-based visual assets, reusable navigation/actions/project cards, section components and initial Motion V2 choreography. Three public case-study starter routes and a Work directory are included; they do not yet reproduce every Figma case-study gallery or route.

## One required asset handoff

Upload the curated BE-Homepage-Web-Assets.zip at the repository root on this branch. The local authoring environment cannot push binary files directly to GitHub. This archive contains 38 selected original source assets only, not the raw Figma export. The predev/prebuild hook verifies the archive SHA-256 and extracts the exact allowlisted entries under public/media. Do not upload the unfiltered design export.

## Before enabling preview deployment

- Verify the bundle is committed on the same branch and the install/build resolves dependencies; generate and commit a genuine npm lockfile.
- Review Vercel build pause settings and enable preview-only builds for the development branch, not production.
- Compare browser screenshots at 1440, 834, 390 and 320 px with Figma. Check the card crop and typography against the original, and refine the glass rendering and component motion.
- Verify the testimonial copy/ratings and release permissions for client artwork. All preview pages retain noindex metadata.
- Original logo artwork, portrait and icon outlines are asset-backed. The current menu uses the exported marks and responsive dimensions. The CTA uses a single blue sliding highlight and the original right-facing arrow.
- The title reveal, circle/portrait/tray, metric count-up, ornaments, ribbon, card layers, reason deck, timeline, testimonial rail and floating Ask Espoir have initial implementations. Full per-line text choreography, mobile peeling, exact avatar eyes/head layers, welcome intro, remaining FAQ tabs and final motion tuning are pending.
- The footer currently provides the verified GitHub link; actual owner-approved contact links, CV download, consultation/message flows, insights articles, full project index, About/Process/Expertise pages and advanced case-study viewers remain pending. Do not describe this checkpoint as the finished job-ready site.
- No database, Supabase secrets, private brief access or submission endpoint is implemented. The local source still lacks an executed production build due to registry/network access; browser tests are prepared, not claimed passing.

This branch is a review implementation, not production. Keep main unchanged until the owner approves visual, content and build checks.
