# Gather — Visitor Photo Slideshow

A responsive visitor photo wall. Visitors enter their name, select photos, consent to public display, and submit. New photos join the slideshow; returning visitors are recognized by a browser-persisted visitor ID and their earlier photos remain in the wall.

## Features
- Visitor name and multi-photo upload form.
- Consent checkbox required before submission.
- JPG, PNG and WebP validation; 8 MB per file; maximum 8 files per submission.
- Automatic rotating slideshow (7 seconds per image by default).
- Returning-visitor recognition using a UUID in local storage.
- Photo manager with deletion controls.
- Supabase cloud mode, with IndexedDB local-demo mode when Supabase credentials are absent.
- Supabase Realtime subscription plus 12-second polling fallback.

## Tech stack
React 18, Vite, plain CSS, Supabase (Postgres + Storage + Realtime), IndexedDB fallback, Vitest.

## Run locally
1. Install Node.js 20 or newer.
2. Clone this repository.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. For a quick demo, leave the Supabase values blank; the app uses IndexedDB in this browser. Run `npm run dev`.
6. Open the local URL printed by Vite. Run `npm test` and `npm run build` before submitting.

## Enable cloud mode (recommended for a shared TV and visitor devices)
1. Create a Supabase project.
2. Run the SQL in `supabase/schema.sql` in the Supabase SQL editor.
3. Create a **public** Storage bucket named `visitor-photos` (the public display requirement means approved photos are publicly retrievable; obtain consent first).
4. Add the project URL and anon/public key to `.env` using `.env.example` as a guide.
5. Enable Realtime for the `public.photos` table in Supabase.
6. Restart Vite. Use the deployed app's `/` page for visitors and choose **Photo wall** on the TV.

Never put a Supabase service-role key in frontend code. The included starter policies are intentionally simple for a classroom demo; see the security note below.

## Deploy
Push the repository to GitHub, import it into Vercel, set the three environment variables (Supabase URL, anon key, slide duration), and deploy. Add the deployed URL here after deployment: `Deployment: TODO`.

## Important security note
This is an assignment/demo starter, not a hardened public production service. The sample SQL policies permit anonymous inserts, reads of approved photo records, and deletes to demonstrate moderation. In a real public deployment, protect moderation behind authenticated admin accounts, validate file contents server-side, rate-limit uploads, use private storage with short-lived signed URLs if the display architecture supports it, and add an abuse-reporting/retention workflow. The demo's public bucket makes consent and prompt removal especially important.

## Testing
- Automated: `npm test` covers upload validation (supported format, size, empty file, visitor name, photo count presence, consent).
- Build check: `npm run build`.
- Manual end-to-end test plan and results: see `TESTS.md`.

## Demo script
1. Open the upload page and enter a visitor name.
2. Try submitting without consent and confirm it is blocked.
3. Upload a JPG/PNG/WebP no larger than 8 MB and submit with consent.
4. Open Photo wall; confirm the photo appears and advances after 7 seconds.
5. Upload another photo with the same browser; confirm the returning visitor message and old photo remains.
6. Open Manage photos and remove a test image.
7. For a multi-device demo, configure Supabase and open the app on a second device/TV browser.
