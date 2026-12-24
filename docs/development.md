# Development foundation

Status: initial source committed for the first dependency installation and build. This is not the homepage and is not approved for production. No Supabase project, storage bucket, authentication flow, or backend is configured in this milestone.

## Run locally

Use Node.js 22 and npm.

```sh
npm install
npm run dev
```

The first install must generate a real package-lock.json. Review dependency resolution and security advisories; commit the lockfile and subsequently use npm ci. The authoring environment could not resolve registry.npmjs.org, so package installation, type checking, lint, production build and browser tests have not yet been run. Do not treat the listed tests as passing.

```sh
npm run check
npx playwright install chromium
npm run test:e2e
```

## Preview deployment

Connect the existing GitHub repository to Vercel, select Next.js, repository root, Node.js 22, default install/build commands. Keep main as the reviewed production branch; deploy chore/architecture-foundation as a preview once the integration is authorized. The initial page is explicitly a development check and has noindex metadata. Do not publish it as the job-ready portfolio. A Vercel build confirms dependency resolution and compilation but not visual fidelity; the separate test suite and owner review are still required.

## Design source of truth

The Figma visual references and Motion System V2 govern production UI. Only source-verified base colors, spacing, representative named typography and candidate soft shadow/blur values have been mapped in this milestone. The full semantic token collections, component-specific typography, Figma glass approximation, actual Hugeicons glyph mapping, custom menu, hero, and project assets are subsequent reviewed work. No generic UI preview should be copied into production.

Inter and Space Grotesk use self-hosted open-font npm packages rather than a build-time Google Fonts request. Other families are pending source usage and licensing review. Hugeicons renderer and free icon pack are declared; original glyph names and SVG geometry must be checked per component. No font or artwork files from the private Figma package are published.

## CMS compatibility

The typed content contracts separate render components from their data source. The initial site will read approved local content; a later owner-only dashboard can use Supabase Auth, Postgres, Storage and server-side/Edge Functions without changing card APIs. No fake login, submission, private content, or AI behavior will be presented as working. Later data migrations require owner authorization, RLS and storage policy verification.

## Next checkpoint

Verify installation and preview build. Then implement and compare actual foundation components (wordmark, custom menu, original icons, buttons, glass CTA and typography) at 1440, 834, 390 and 320 px before assembling the hero.
