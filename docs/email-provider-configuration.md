# Temporary Gmail delivery / future Resend migration

The owner OTP and durable public submissions share the outbound email adapter in src/server/email-delivery.ts. Preview defaults to Resend; production can select Gmail SMTP explicitly.

## Configure production in Vercel
- PORTFOLIO_EMAIL_PROVIDER=gmail
- PORTFOLIO_GMAIL_USER: authenticated Gmail address
- PORTFOLIO_GMAIL_APP_PASSWORD: Google app password, stored as a Sensitive variable in Production only. Never paste it in a repository, chat, log or screenshot.
- Keep PORTFOLIO_INBOX, production activation flags, existing database variables and Resend settings.
- Stage a fresh production build without changing the public domain. Confirm sign-in and actual OTP delivery, submission persistence and notification delivery before promotion.

Google app passwords require 2-Step Verification. They grant account access and should be revoked when no longer required; prefer a dedicated sending account or a narrowly scoped API in the long term. SMTP requires TLS on port 465 and sends synchronously; no OTP, content or credentials are logged. The recipient is selected server-side. Visitor email is only the reply-to address.

The database submission lease remains in use. SMTP does not offer Resend's idempotency guarantees, so ambiguous retries may still produce duplicate notifications. Do not treat a message accepted by SMTP as proof it arrived in an inbox.

## Migrate after a custom domain is purchased
Verify the domain with Resend, set PORTFOLIO_RESEND_FROM to a valid address on it, and set PORTFOLIO_EMAIL_PROVIDER=resend in Production. Ensure RESEND_API_KEY has sending access. Stage and retest both email workflows, then revoke the temporary Google app password and remove the Gmail environment variables after successful migration. No changes to OTP verification or database policies are required.
