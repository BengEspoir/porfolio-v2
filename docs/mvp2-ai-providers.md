# MVP 2: AI provider foundation

Preview-only. Preserve the existing portfolio UI and approved template direction. No public assistant, catalogue substitute, or generated website is introduced by this change.

## Configuration
All three variables must target Preview in the porfolio-v2 Vercel project. Store secrets as Sensitive:
- GROQ_API_KEY
- CLOUDFLARE_API_TOKEN
- CLOUDFLARE_ACCOUNT_ID (32-character account identifier)

Do not read or copy secret values into logs or chat. Select the free plans in both providers. No paid gateway, automatic billing upgrade, or third-party model routed through Cloudflare.

## Model routing
Assistant: openai/gpt-oss-20b (Groq), @cf/openai/gpt-oss-20b (Cloudflare).
Access One concept: openai/gpt-oss-120b (Groq), @cf/openai/gpt-oss-120b (Cloudflare).
Groq is primary; the internal fallback helper makes at most one additional attempt through the Workers AI hosted model. Groq uses strict JSON schema. Cloudflare output is parsed and validated locally; do not assume schema guarantees. No model tools, web search, arbitrary provider URLs, executable output or secret-containing diagnostics.

## Acceptance
Sign in to the Preview owner workspace and open Settings > AI providers. Run each of the four fixed model tests once. A successful validated synthetic response establishes connectivity only. Missing configuration, quota failures, rejected credentials, timeouts and invalid JSON are reported without raw provider responses. Tests require genuine OTP-verified owner access, same-origin POST and a Preview deployment. There are no public generation endpoints. Review actual provider account limits and usage before further testing.

Future visitor-facing integration requires durable global/per-session quota reservation before each provider attempt, independent of provider limits; consent and approved public-only knowledge grounding; validated bounded preview data, reviewed original template mappings and a manual fallback. Production remains disabled. Keep billing and deployment changes separate.

Official references: https://console.groq.com/docs/structured-outputs ; https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/ ; https://developers.cloudflare.com/workers-ai/platform/pricing/ .
