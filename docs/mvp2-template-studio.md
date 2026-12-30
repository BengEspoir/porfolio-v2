# MVP 2: Curated templates and Access One

Status: corrected product direction, based on the owner's clarification on December 31, 2026. The unapproved starter-template UI from PR #35 is reverted. This document is a requirements baseline, not an implemented feature.

## Design direction

Use the existing Beng Espoir portfolio interface, original Figma design system, light theme, established typography, spacing, components and icons. Refer to the owner's actual design references. Do not introduce a separate AI-styled visual identity, slash-separated UI labels, slanted decorative strokes or invented catalogue templates. Keep the experience quick and flexible, with no unnecessary multi-step workflow. Preserve established pages and the owner dashboard.

## Two complementary visitor journeys

### Curated template catalogue

The owner creates finished template designs separately in Figma. The catalogue shows the owner's actual approved templates, not generated substitutes. The owner uploads the corresponding preview artwork (desktop and mobile as available), title, category and design metadata, with draft/publish control. The actual .fig source is not automatically public or required as a visitor upload.

Visitors browse available designs and view their details, default palette, typography and responsive previews. Provide a quick customization demo for each approved template. A flat image alone cannot support genuine editing of individual colors, typography or text: preserve the uploaded image as the faithful reference, and associate it with an owner-approved structured preview mapping or faithful responsive component implementation for the parts that can be customized. Do not silently replace the original design or claim an image has been converted into editable Figma layers.

### Access One (working label supplied by the owner)

A secondary option for visitors who have browsed the catalogue and found no suitable layout. The visitor may briefly provide a profession or business activity, short background/description, optional years of experience and optional brand preferences. Avoid requiring an account or a long questionnaire just to see a concept.

Generate a rapid interactive website or portfolio concept based on a vetted template/layout foundation, the visitor's essential details and approved design rules. The output should demonstrate how their website could look, with appropriate content structure, typography and palette, and support a responsive preview. It is a concept, not a finished website, an actual Figma design, a guaranteed deliverable or an automatically published template. Do not fabricate client evidence, achievements, professional credentials or testimonials.

Offer an explicit next step to discuss the design through the existing consultation workflow. The visitor decides whether to proceed. Store customization details only when necessary and with consent at submission; use the established inbox, email and push system.

## Implementation sequence

1. Restore the original UI and confirm the catalogue experience against the owner's existing components and references.
2. Implement minimal owner-managed catalogue records and upload support for the owner's approved desktop/mobile preview assets; preserve private drafts and publish only approved previews.
3. Add faithful template-specific customization where structured preview fields exist, without modifying the original Figma source.
4. Implement the optional Access One rapid concept preview, using bounded structured output, approved layouts and clearly labeled sample content. Retain a usable catalogue without AI.
5. Connect the concept or template selection to the existing consultation handoff; preserve all current authentication and notification behavior.
6. Verify mobile and desktop UI, accessibility, security, and production readiness. Domain migration and indexing remain separate.

## Safety and constraints

No arbitrary generated executable HTML, JavaScript or CSS; validate all structured output and limit sizes. Do not send private dashboard records or contact details to the model by default. Use only authorized public design reference metadata and owner-approved template foundations. Keep the provider server-side, rate-limited and subject to suitable production terms; no paid service or domain changes without approval. Preserve the existing environment isolation, owner verification, Gmail integration and notifications. No automated purchasing, payment, bookings or deployment of visitor sites.

## Acceptance

- The host portfolio interface retains the existing brand and visual direction.
- Published catalogue cards reflect genuine owner-provided design previews.
- Customization is clearly bounded to the supported editable preview elements and does not alter original source files.
- Access One is an optional alternative after browsing, with a short input and an interactive concept, clearly distinguished from the real design.
- The consultation path stays available, and no public deployment or AI provider is activated before separate verification.
