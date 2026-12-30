# Phase 12 — production release gate

This is a preflight, not permission to promote a build. Keep the current public production alias unchanged until all gates are satisfied and the owner explicitly approves promotion.

1. Execute `docs/sql/verify-portfolio-production-preflight.sql` using a trusted database administration session. All rows must be true. This is a read-only catalog and owner-count check; it does not establish end-to-end authorization.
2. Review Supabase security advisories. Do not weaken RLS or expose private media to resolve informational notices. Address remaining warnings or record an explicit accepted exception.
3. Confirm preview and production environment configuration by names and scopes only. Preview must remain protected. Never copy preview data to production or expose service credentials in browser code. Shared project credentials mean logical, not infrastructure-level isolation.
4. Confirm the intended production domain is registered on the correct Vercel project, not merely aliased to a deployment. Do not move an active domain without an approved rollback plan.
5. Run lint, typecheck, automated tests and a production build against the release candidate. Test actual owner sign-in with email OTP, logout, denied access from an unauthenticated browser, storage access, draft creation/archiving and publication in preview. Test notifications and delivery using an authorized device. No fabricated sessions or verification bypass.
6. Stage a production deployment without assigning the live domain (Vercel CLI `vercel deploy --prod --skip-domain`, from the correct linked project and reviewed release candidate). Keep production owner enablement under the owner's control. Verify its intended environment and restricted access before allowing real write operations.
7. Explicitly approve promotion, confirm the rollback deployment, promote the reviewed candidate, and run smoke checks on the live domain. Verify public pages, owner access, forms, and logs. If checks fail, roll back to the recorded known-good deployment.

The database preflight does not prove email deliverability, browser behavior, cross-environment isolation under real traffic, or production readiness. These require separate verification.
