# MVP 2 — Template Studio and Work with Espoir

Status: proposed implementation baseline, not a deployed feature. Build on main (2f6fe31). Google Search Console, indexing and the existing live-domain cutover are deferred; retain the existing production release gates and do not change public aliases or credentials as part of this milestone.

## Product outcome

A prospect can find an appropriate website layout, customize its colors and content, view an interactive responsive preview, and explicitly submit a consultation or customization request. An assistant (working name: Work with Espoir) answers questions about published portfolio evidence, recommends relevant templates, and guides the existing project-brief/consultation journey.

## Scope and sequencing

1. Template foundation: typed versioned template schema, registry of original responsive layouts, category/filter/search, public template details and preview route. Starter categories proposed: professional portfolios, consultants/coaches, small businesses/service providers, and product/agency landing pages. Start with a few representative original layouts; do not publish borrowed assets without rights.
2. Manual customization studio: template selection, primary/accent/background and text roles, accessible contrast checks, typography presets, name, audience, short business/about description, editable hero/service/about/contact copy, desktop/mobile viewport switching, reset, live preview. Render actual React/CSS blocks from validated template data; never inject visitor-generated HTML, JavaScript or CSS. Preview is a concept, not a deployed client website. Use existing assets or explicitly labeled placeholders.
3. Owner management: draft/revise/archive/publish templates, categories, permitted blocks, theme presets, preview assets and versioning. RLS/private draft storage; owner authorization through the existing verified owner boundary. Preview and production isolation follows the current portfolio architecture. Public reads only published sanitized data. Keep schema changes additive and test permissions before enabling.
4. AI foundation: server-only provider adapter (disabled/manual fallback, NVIDIA development provider, separately approved production provider). Retrieve only public published projects, case studies, services, process, approved FAQs, insights and published template specifications. Small corpus begins with deterministic document search + selected context and source links; evaluate hybrid/vector retrieval only if necessary. No private reading-room content, owner inbox, CV private data, secrets, or raw internal notes. Owner-approved knowledge entries, source/version metadata and refresh on publication. AI must distinguish unknowns and avoid unsupported claims about qualifications, rates, availability or results.
5. AI personalization: generate bounded structured data (copy, suggested allowed palette, template ID and supported section choices), validate against schema and rendering limits, show editable preview. User-selected colors win unless user approves suggested changes. No autonomous code generation, publishing or purchases. Manual studio must remain functional when the provider is disabled or rate limited.
6. Guided consultation: Ask about expertise -> clarify goals and constraints -> suggest relevant published project/template or service -> assemble editable brief -> explicit visitor review and submission using the existing durable request workflow. Do not claim booking, quote or project acceptance; use existing confirmed scheduling integration if configured. Offer the non-AI flow at every point.
7. Handoff and acceptance: save a bounded customization snapshot only with visitor consent at submission; associate it with the actual request on the server. Reuse inbox, Gmail delivery and generic push alerts; add template-request notification category/deep link when schema and validation support it. No automatic order fulfillment or payment in MVP 2.

## Proposed data contracts

- Template: stable ID/slug, version, title, category/tags, supported sections, layout ID, default theme, content slots, device preview assets, draft/publication lifecycle.
- PreviewConfig: template ID/version, validated color roles and preset typography, bounded copy strings, allowed section variants; no executable content.
- KnowledgeEntry: source ID, public URL, revision, title, excerpt, approved visibility; generated retrieval index contains published public content only.
- CustomizationRequest: validated preview snapshot + user-reviewed brief and contact details, durable idempotent submission, server-scoped owner notification. Prefer reuse of existing submission kind during initial integration; a new kind requires database constraint, validation, delivery and notification changes.

## Cost and safety

NVIDIA hosted NIM developer access is free for prototyping, research/development/testing; production use serving real end users requires appropriate commercial entitlement or a production provider. See https://docs.api.nvidia.com/nim/docs/product and https://docs.api.nvidia.com/nim/docs/api-quickstart. Do not treat free development keys as a production entitlement. Evaluate a production-capable model service against current model licenses, privacy and pricing before public launch. Cloudflare Workers AI documents a capped free daily allowance, with model restrictions: https://developers.cloudflare.com/workers-ai/platform/pricing/. Vercel Hobby is restricted to personal/non-commercial use; before commercial launch confirm compatible hosting or upgrade/migrate: https://vercel.com/legal/terms. No paid plan changes without approval.

Keep AI keys server-only and isolated by environment. Use input/output size limits, per-session and global quota, timeouts, abuse protection, minimal data disclosure to providers, structured output validation and sanitized React rendering. Do not send contact information to a model unless necessary, disclosed and consented; do not persist anonymous chat by default. Treat retrieved content and user prompts as untrusted, and restrict model actions to public read/search and validated preview/brief proposals. Test prompt injection, private data denial, invalid configuration, rate limits, mobile behavior, contrast, keyboard accessibility and notification idempotency.

## MVP acceptance

- Browse and preview at least three distinct original responsive templates; switch colors and content with immediate visual feedback.
- Manual preview remains usable with AI off or unavailable; optional AI generates only valid template configuration and cites approved portfolio sources when answering questions.
- Explicit visitor submission creates exactly one durable request with its chosen template and customization snapshot; owner can inspect it, receive configured email/push notifications, and follow the dashboard link.
- Owner can draft and publish a new template without exposing drafts or mixing environments.
- No changes to existing live domain, private access or production authentication until separately verified and approved.
