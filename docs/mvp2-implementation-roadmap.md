# MVP 2 — Template Studio, Ask Espoir and Ask Explorer
Status: implementation roadmap; no public activation authorized by this document.

## Scope and existing foundation
Preserve the current light portfolio, BE design system (Electric Blue #1769FF, Primary Action #105DEA, Paper #F7F8F5, Ink #171717), Hugeicons, existing owner dashboard, authentication, notifications, consultation and email. The host UI is independent of each template's theme. Keep existing public portfolio and production gates intact. Integrate the current development branch rather than discarding previous AI provider and dashboard work.

## 1. Source recovery and approval
Inventory original library assets: Professionals_Preview.html (68 concepts), Companies_Preview.html (72 concepts), component-atlas.html (369 roots, 368 preview images), Beng_Espoir_Template_Journey.pdf and Beng_Espoir_Template_Plan_03.pdf (36 proposed concepts, 15 planned Figma files). Locate corresponding HTML/CSS/JS, Figma exports, image archives and coaching designs. Counts describe source previews/plans, not verified deployable templates; do not sum overlapping collections. Extract reusable patterns, identify licensing and ownership, and distinguish static previews from functioning code. Preserve original references and get owner approval before publishing. External sites may inform patterns, not supply unlicensed copied assets or code.

## 2. Layout engine and registry
Create typed versioned template specifications, a registry of vetted React section components and per-template theme tokens. Hero variants: split image/text, reversed split, full-bleed with text overlay, centered editorial, bento, product-led, plus further owner-approved variants. Provide distinct navigation, about, portfolio, case-study, services, testimonials, programme, pricing, product, booking, FAQ, contact and footer variants. Each layout has required content, compatible sections, accessible fallback and tested mobile behavior. Do not force one hero or section sequence on every profession. Support 320, 390, 834 and 1440 widths; proper keyboard, reduced motion, focus and contrast. Multi-page menus must navigate to actual preview pages; one-page layouts use real anchors. Simulate bookings, checkout and product actions without transactions.

## 3. Owner template management
Add Templates in existing owner workspace. Suggested records: template identity, category/profession tags, layout version, editable field schema, approved source reference, desktop/mobile previews, theme, page/section configuration, draft revision and immutable publication snapshot. Support create, edit, archive, preview, publish and unpublish with explicit confirmation. Source files and drafts stay private. Reuse verified owner authorization and separate preview/live data and media policies; no anonymous writes or private reads. Do not publish an image as an editable template unless a faithful interactive mapping exists.

## 4. Public catalogue
Proposed routes /templates, /templates/category/[slug], /templates/[slug], /templates/[slug]/preview and nested preview page navigation. Categories: professionals, creatives, consultants, coaches, companies, e-commerce, service businesses, freelancers and specialists. Filter by industry, objective and style. Show faithful artwork, page count, scope, device views, related designs and customize action. Only approved records appear. Begin with a small curated owner-approved launch set (proposed 2–3 designs per core category), then expand based on engagement. No invented prices; separate design-only/design+build and quote-needed scope.

## 5. Customization
Use the template's declared editable schema: name, profession/business, short bio, optional location/experience, palette, approved font choices, optional imagery and monogram, CTA text and section options where supported. Keep changes local to preview, with reset and responsive controls. No account required; collect contact information only on explicit consultation submission. Never modify original design. Provide preview of actual navigation, interactive component states and page changes. Label samples and simulated transactions honestly.

## 6. Ask Espoir — public knowledge assistant
Use an approved public-only knowledge index from portfolio content, project evidence, services, FAQs and consultation paths. Give source links, acknowledge unknowns and never expose private records or invent project outcomes. No write tools or arbitrary web requests. Reuse existing provider foundation after validating current API/model availability and terms. Provide manual browsing fallback.

## 7. Ask Explorer — concept generator (previous working label Access One)
After catalogue browsing, offer a short guided chat or form. Collect profession/business, brief background, optional experience, goals, colors and logo preferences. Generate validated structured JSON containing approved layout IDs, compatible page/section variants, theme and bounded text. Render with the same registry. Allow regeneration, layout switches and color editing. Label Concept Preview: not a finished site or source Figma file. No arbitrary HTML, JS, CSS, remote fetches or generated execution. Do not fabricate credentials, achievements or testimonials. Reject invalid configs, use deterministic fallback, reserve durable per-session/global quota for each provider attempt, protect secrets server-side, cap time/tokens and avoid paid services unless approved. No image-generation dependency for MVP. Confirm final feature label with owner.

## 8. Consultation handoff
Use existing request workflow; carry template ID and version or concept configuration, scope, selected palette and visitor notes. Collect contact preference and consent only on submit. Preserve idempotency, durable request storage, owner inbox, email and push. Booking stays optional and only show a confirmed appointment after provider confirmation. No automatic deployment or purchase.

## 9. QA and release
Verify owner and anonymous paths, draft visibility, cross-environment isolation, storage access, publish/unpublish, responsive behavior, real navigation, keyboard, reduced motion, valid/invalid AI output, quotas, fallback, consultation retry and actual notifications. Review security advisors, lint/typecheck/build and browser tests. No production merge until staged production QA and explicit owner approval. Shared Supabase credentials imply logical rather than infrastructure isolation. Reconcile development and main branches before releasing.

## First implementation slice
Recover actual source archives; inventory and select approved exemplars across professional, coach and company categories; map three contrasting hero layouts and supporting sections; build a typed static registry and responsive interactive preview with actual navigation; review visually before DB or AI wiring. The owner retains creative control.
