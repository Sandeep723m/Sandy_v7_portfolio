# Local browser verification

- Direct-loaded all **19 sitemap routes** in Chromium at desktop (1440 × 900) and emulated iPhone size. All 38 page loads returned HTTP 200, with no uncaught JavaScript exceptions or broken loaded images in those checks. The separate static Framer 404 returns HTTP 404, including for unknown paths.
- Exercised the mobile menu and followed it to About. On desktop, exercised the homepage scroll and followed a featured case-study link, then the next-project link. Opened a journal listing item on both sizes and typed into a contact field without submitting.
- Kept Framer's published motion and transition runtime. The generated homepage reports recoverable React hydration warnings on both the live source and the local copy; the tested controls still responded. Not every animation frame, pointer gesture, or physical Safari/Android device was tested.
- Captured assets include the public Framer CMS payloads used to resolve local article and project links. The local server handles their byte-range query and maps embedded media references to local files without changing the archived payload bytes.
- Framer analytics, the editor overlay, contact submission and backend integrations are not included. All exported pages can be served without contacting the live host; links that explicitly leave the site retain their destinations.
