# MVP 2 — Phase 02: owner workspace overview
The owner confirmed working Preview sign-in and sign-out on December 28, 2026. This phase replaces the temporary welcome card with a responsive sidebar and eight server-rendered sections. Each section checks the existing authorized owner session on the server before rendering. Protected routes are dynamic and retain the authentication phase's no-store and noindex headers.
## Scope
- Overview metrics count actual projects, featured projects, insights and testimonials from the current build's public source. They are not business analytics, live production counts, or database-backed content.
- Projects, insights and testimonials display their existing public content and link to the live portfolio.
- Private access lists only public reading-room request entry points. No private contents, submissions, credentials, grants or statistics are read.
- Inbox, analytics, publishing and content editing remain explicitly unavailable. No fake data or inert editing buttons.
- Responsive layouts use existing brand tokens, existing Hugeicons source arrows, and native links, with keyboard focus and a skip link.
- The existing login, sign-out, session limits and database authorization remain unchanged. MFA enrollment and challenge plus authenticated non-owner and replay tests are required before enabling sensitive data, edits or production owner access.
## Verification
Anonymous routes regression test added. Build and live anonymous HTTP checks required before handing over Preview. Authenticated browser responsive review remains owner-tested or secure test-runner work; do not share account credentials. No changes to main, production domain, environment variables or the public UI.
