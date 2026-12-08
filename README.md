# Shahd Saleh — Signature / Reliability update 3.1

Based on `shahd-portfolio-main (2).zip`, the latest source supplied by the owner. The public website is `https://shahdsaleh.vercel.app/`. Existing Supabase schema and environment variable names are preserved. No destructive migration is required. Do not rerun old content updates unless you intend to overwrite those specific fields.

## Publish on the existing GitHub main branch
1. Keep a copy of the current main commit/last successful Vercel deployment.
2. Extract this archive. Upload its contents to the existing repository root, replacing corresponding files. Do not create a nested project folder. Retain any repository-only files that are not in this archive unless known obsolete.
3. Vercel: Next.js framework, root `./`, output directory override off; existing four environment variables unchanged. Deploy via main and verify Ready.
4. If Vercel build fails, retain/promote the previous working deployment and inspect its build log. Do not disable TypeScript or RLS.

## Authentication and extra administrators
Authentication supports email/password, regardless of email provider. It is not Google OAuth. Existing authorized owners remain unchanged. An additional user needs a confirmed Auth account AND an entry in public.owners. In Supabase Authentication > Users create/confirm the intended additional email. ONLY if you wish to grant that person full owner-level access, edit the placeholder in `supabase/authorize-extra-admin.sql` and run it. This grants full portfolio editing and access to inquiries and visits. Do not authorize all registered users. Existing owner needs no SQL. Use Supabase's supported password-reset/admin user management rather than changing auth tables manually. No passwords or secret keys should be sent to chat or committed.

## Development and validation
Run `npm install`, `npm run typecheck`, `npm test`, `npm run build`, `npm audit`. The test suite uses a lightweight JSX fixture renderer and mocked route handlers, not Next.js integration tests. The optional browser fixture test uses Python Playwright and Chromium (`python tests/browser-fixtures.py /tmp/shahd-fixtures`). It renders fixture HTML without page JavaScript. For production acceptance, test actual Android Chrome/WebView, Safari, authenticated Supabase session creation and persistence, additional owner authorization, save/upload, inquiry, and SEO routes. See TESTING.md for actual test scope and remaining work.

## Content and administration
Public content is server-rendered; language, filtering and contact form use ordinary links/forms. Images open in a separate tab. A small optional client component records visits; it does not control visibility. The visual CMS uses the existing portfolio JSONB field and owner authorization, with local drafts, editable lists, uploads up to 4 MB and publish. Data already stored in Supabase takes priority. No claims of sales or unique reach are made from post views. Existing images/PDF are retained. No invented testimonials or personal photo.

## V4 — Cairo Editorial
Based on the previously delivered Signature 3.1 ZIP, not a fresh clone of production. Preserve a copy of current main before overlaying. Upload the full archive contents to the existing repository root; no new database migration is required if the 3.1 schema is already applied. Existing owner grants, environment names and URLs are unchanged. If the production database differs from 3.1, compare README and schema first; never reset data. The public experience is server-rendered; the optional editorial.js enhancement adds motion, counters and a native-dialog image viewer. If it fails, all text, links and native forms remain available. The owner CMS is carried forward with login input improvements. Check Vercel Ready, the actual public page on affected Android phones, and login with a newly started session. Do not expose passwords or secret keys.

## Typography
The public portfolio and admin use Alexandria via Google Fonts CSS, with system fallbacks if font delivery fails. No new environment variables or SQL migrations are required.
