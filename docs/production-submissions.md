# Production email submissions: release gate

## Scope and defaults
The six existing forms and the new private-project access request share the same server route. Both Preview and Production now fail closed unless the durable store is configured and available; the former email-only preview fallback has been removed. Production additionally requires a verified Resend sender and an explicit activation flag. No environment variable values have been inspected or changed. The dedicated database was provisioned and migration 20261225111730 (portfolio_submission_protection) applied. The rollback-only SQL verification passed. After correcting the Preview environment assignments and the secret-key variable name, deployment dpl_BnzZtyMKNJWgmDzjHe5WKAuZXRAo returned available:true. On 2026-12-25 at 14:10:55 UTC the owner submitted a synthetic CV request; the owner confirmed inbox delivery, and the dedicated database independently contained one Preview CV record in accepted state with one provider receipt. The live CV path passed; individual form, replay, concurrency and production verification remain release gates.

The first validated submission is stored before email is sent. A transaction-level lock and send lease prevent simultaneous duplicate delivery; the request UUID and immutable normalized document identify retries. The email provider receives a stable idempotency key. There are at most three delivery attempts and no automatic retries after 23 hours (before the provider's 24-hour idempotency expiry). Failed or uncertain requests remain visible to the owner in the database. The user receives a success screen only after the provider accepts the email and the receipt is recorded; this does not mean the message has reached the inbox.

## Initial rate policy
- 5 send attempts per client IP per fixed 10-minute window.
- 5 send attempts per normalized email address per fixed hour.
- 50 total send attempts per UTC day across the store.
- Raw IPs are not stored; IP and normalized email rate keys are HMAC-derived with a private secret. Counters older than 48 hours are cleaned on new claims. Public clients cannot read or mutate the tables or invoke the RPCs.
- Existing origin, payload size, schema validation and honeypot checks remain in place. These are layers of protection, not a guarantee against distributed spam. Monitor false positives and abuse, and add a managed challenge/WAF rule if needed.
- Follow-up data stays in the dedicated store for owner review. Agree on an inquiry retention policy and a periodic purge procedure before production activation; do not silently delete outstanding requests.

## Owner-controlled configuration (names only)
Use a dedicated portfolio project in the owner's chosen organization. Check quota/cost first, never repurpose unrelated projects. Apply the reviewed SQL to an isolated test database, verify grants/RLS and concurrency, then apply a versioned migration to the dedicated portfolio project. The Supabase CLI is unavailable in the authoring environment, so the reviewable schema is in docs/sql/ rather than a fabricated CLI migration.

Set the following only after project selection, migration and verification. The owner retains control of environment variables; never send secret values through chat or commit them.
- PORTFOLIO_SUPABASE_URL: dedicated hosted project HTTPS origin.
- PORTFOLIO_SUPABASE_SECRET_KEY: server-only sb_secret_ key (not publishable and not NEXT_PUBLIC_).
- PORTFOLIO_RATE_LIMIT_SECRET: high-entropy secret, at least 32 characters; keep stable across instances.
- PORTFOLIO_RESEND_FROM: verified sender email address on the owner's sending domain; not the Resend onboarding sender.
- PORTFOLIO_INBOX: destination inbox (existing configuration).
- RESEND_API_KEY: server-only production sending key. Existing RESEND_KEY_PREVIEW remains separate.
- PORTFOLIO_PUBLIC_SUBMISSIONS_ENABLED: leave unset/false until all release checks pass, then owner may set true.

## Verification before activation
1. Execute docs/sql/verify-portfolio-submissions.sql against an empty isolated test database; run Supabase security/performance advisors and concurrent request testing. Confirm anon/authenticated cannot access records or invoke RPCs. Test attempts beyond the retry limit, stale leases, 23h expiry and the global cap. Test cleanup and owner review of failed notifications.
2. Run npm run check and the Playwright durable-submission, contact, CV and email transport tests. Tests mock providers; they do not send email.
3. In protected Preview with the dedicated store configured, check GET /api/project-brief returns only {available:true}, then submit one clearly labeled synthetic request. Confirm the row, provider receipt and actual owner inbox; replay the same request ID, check only one row/email. Simulate failure and verify persistence/retry.
4. Verify a production build with the activation flag off remains unavailable. Confirm sender domain, retention and abuse limits; enable only after owner configures the flag, then repeat controlled smoke checks and monitor.
5. Private project reading rooms, calendar integration and the owner dashboard are separate roadmap items. Do not grant anonymous table access to implement them.

## Preview readiness diagnostics
The restored light-theme preview returned available:false after the email-only fallback was removed. For an unavailable preview, GET /api/project-brief now emits a fixed readiness reason to Vercel server logs, without returning diagnostics publicly or logging environment values, IPs, request details, upstream response bodies, or credentials. Check the logs for portfolio_submission_readiness. Production remains gated and does not emit preview diagnostics. Do not reintroduce the email-only fallback. The owner controls any environment changes.
