# AI usage log

> Replace or annotate these entries so they accurately describe the prompts and AI interactions you actually used. Do not claim an interaction happened if it did not. Include screenshots or commit references if your instructor requests evidence.

## Key prompts / interactions

1. **Planning:** “Turn this visitor photo slideshow brief into a same-day MVP. Identify the core screens, data model, privacy risks, and acceptance criteria.”
   - Outcome: separated visitor upload, shared slideshow and photo management; chose a browser UUID rather than face recognition.

2. **Architecture:** “Recommend a simple stack for a shared photo wall that works across visitor phones and a TV, with a local demo fallback.”
   - Outcome: React/Vite, Supabase Postgres/Storage/Realtime, IndexedDB fallback.

3. **Validation:** “Write pure validation functions for JPG/PNG/WebP, 8 MB maximum, 8 files maximum, visitor name and mandatory consent.”
   - Outcome: validation rules extracted into `src/lib/validation.js` and covered by Vitest.

4. **Mistake caught — browser storage assumption:** “Persist uploaded demo photos using browser storage.”
   - Potential AI mistake: using `localStorage` for image data URLs is fragile because browser storage quotas are small and synchronous.
   - How it was corrected: use IndexedDB for the local demo fallback; use object storage for cloud mode. Verify by refreshing and reloading a demo photo.

5. **Mistake caught — visitor identity:** “Identify returning visitors by their name.”
   - Potential AI mistake: names are not unique and can change; two people can share a name.
   - How it was corrected: use a random UUID stored in local storage as the primary visitor key, and keep the name only as a display label. Document the limitation when a visitor changes browser/device.

6. **Concurrency review:** “Review the upload design for simultaneous visitors and filename collisions.”
   - Outcome: each image gets a UUID and unique storage path; metadata is inserted per file. Partial failures are disclosed as a limitation and a production cleanup/retry improvement.

7. **Privacy review:** “List privacy issues for photos displayed on a public TV and propose practical safeguards.”
   - Outcome: mandatory consent, public-display warning, permission reminder, delete capability, and production recommendations for authenticated moderation and retention controls.

8. **Testing review:** “Create automated tests for file and form validation, plus a manual test plan for cross-device sync and simultaneous uploads.”
   - Outcome: Vitest tests and a manual checklist in `TESTS.md`.

## What I verified / still need to verify
- Run `npm test` and record the actual result.
- Run `npm run build` and record the actual result.
- Manually test on a browser and record the results in `TESTS.md`.
- Configure Supabase and verify two-device sync before claiming cloud mode works.
- Update this log with the real AI tools/prompts used during your work and note any additional errors you personally catch.
