# VINICIUS.DEV

[Português brasileiro](README.pt-BR.md) · [Engineering audit](docs/AUDIT.pt-BR.md) · [Security](SECURITY.md)

Vinicius Augusto’s frontend portfolio. React, Wouter and Vite serve an English-first application with Brazilian Portuguese and Japanese options. Public pages work without a database, a GPU or third-party scripts.

## Local development

Use Node 22 and npm. Run `npm ci`, then `npm run dev` on 127.0.0.1:5000. No environment file is required. Supply variables through your shell. For local use with an isolated database you can run `node --env-file=.env.local --import tsx server/index.ts` after preparing your own ignored file from [.env.example](.env.example). Never load a historical .env. Only VITE_TURNSTILE_SITE_KEY belongs in the client build. No credentials are needed for tests.

Run `npx playwright install chromium` once and `npm run ci` for lint, TypeScript, Node tests, build and browser tests. Run `npm audit` separately. Set CAPTURE=1 to refresh screenshots. CHROME_PATH optionally selects a local executable. The preview on port 4173 serves static files. Tests intercept the form on a separate Vite server on 4174. Use `npm run build` then `npm start` for Express with the built frontend. Startup never seeds or migrates.

The optional local Compose setup requires POSTGRES_PASSWORD in the shell and binds PostgreSQL to loopback. Its default port is 5433. Use a disposable password and keep environment files outside version control.

## Architecture

- Home links to /projects, /projects/:slug, /about, /contact and /lab. [Beyond the Surface](docs/secret.md) opens at /lab/beyond-the-surface and /secret remains a compatible alias. The Hiring Quest is a concept only. The shared layout owns focus, navigation and localized metadata. The language selector persists when storage is available.
- Edit [shared/catalog.ts](shared/catalog.ts) in editorial order. Keep existing positive IDs and slugs stable. Provide English, Brazilian Portuguese and Japanese strings in that order. Check public URLs and add sanitized WebP captures to client/public with intrinsic dimensions and localized alt text. Supply the category, accent color and architecture labels. A secondary capture is optional. The Zod contract checks data when imported. Run tests before release.
- GET /api/projects and /api/projects/:id expose the editorial catalog in English. IDs differ from database records. Dates are null, createdAt sorting uses editorial order and hobbies returns an empty list. The legacy projects table remains intact. GET /api/health only indicates application liveness.
- Vercel uses vercel.json, dist/public and api/[...path].ts. Deploy a protected preview first. Verify direct URLs, assets, API routing, security headers and captcha with isolated credentials. HTML is a SPA shell. Route titles and descriptions update in JavaScript. Crawlers without JS get generic metadata and missing URLs can return HTTP 200. Prerendering would require a build-time route manifest, per-locale URLs and hydration tests. There is no SSR.
- Native navigation, visible focus, skip link, reduced motion and static artwork keep interaction independent of animation. Review keyboard, zoom, Japanese text and assistive technology manually after layout changes.

## Contact operations

POST /api/contact accepts JSON up to 16 KiB. The public site key enables the form. TURNSTILE_SECRET_KEY, TURNSTILE_HOSTNAME (exact host without scheme) and DATABASE_URL are required for acceptance. The server verifies action contact. A missing configuration fails closed. Use a trusted TLS certificate in production. PG_POOL_MAX defaults to two connections per instance. HOST and PORT control standalone binding. Set TRUST_PROXY=1 only behind one verified proxy that replaces forwarded addresses. No cross-origin access is enabled. Rate limits are local to each instance (five contact attempts and 100 API requests per 15 minutes). Verify proxy behavior in preview.

201 means the messages row was saved. RESEND_API_KEY, FROM_EMAIL and CONTACT_EMAIL together enable best-effort text notifications via Resend REST. There is no delivery guarantee, queue or automatic retry. Check the inbox and database before repeating an ambiguous request. Limit staff access, define a retention period and arrange deletion including backups and email copies. No automatic purge is installed. Cloudflare handles verification. No messages or provider details are logged by application handlers.

No schema change is required for existing installations. For a fresh database, review shared/schema.ts and generate a SQL proposal with `npm run db:generate`. Compare against a disposable clone before approving SQL separately. Never apply a generated initial migration to existing tables blindly. Back up before any future schema change. Roll back by restoring a verified deployment with compatible environment variables and startup migrations disabled.

## Attribution

The package declares MIT. Retain applicable licenses for dependencies, images and third-party marks. Screenshots show the owner's linked projects. YODA uses its [documented test room](https://github.com/VinihAugs/MyDiscord/blob/HEAD/docs/screenshots/room.png). The other images come from the public Genesis catalog and owner-provided project documentation, including simulated data. See the [visual review](docs/AUDIT.pt-BR.md) for provenance and the [screenshots](docs/visual/README.md) at four viewport widths. CineScope uses TMDB and is not endorsed or certified by TMDB. Review asset rights before redistribution.
