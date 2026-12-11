# Nudge Folio — runnable Framer frontend snapshot

Local copy of the published [Nudge portfolio demo](https://nudge-folio.framer.website/), captured December 11, 2026. The package uses the site's generated HTML, CSS and JavaScript, not a hand-built redesign or iframe.

## Single-ZIP edition

All routes, published code, motion, and media are included. Selected images are stored as WebP to fit a single download, with the same dimensions and original page URLs. See `docs/COMPACT-MEDIA.json` for lossless and re-encoded files. The local server automatically serves the corresponding WebP. Use the previous two-part edition for original image bytes.

## React edition

The local preview now runs through a React app (`src/main.jsx`) with a lazy-loaded route snapshot for each captured page. The original Framer page markup, local assets, and Framer runtime stay in place so Framer can hydrate its existing interactions and motion after React mounts each route. To change a page's copy or markup, edit its route file under `site/` (for example `site/about/index.html`). The generated Framer layers are retained as captured markup; they are not yet rebuilt as individual JSX components.

## Run in VS Code

1. Unzip and open the **Nudge-Folio** folder in VS Code.
2. In the VS Code terminal, run `npm install`, then `npm run dev` using Node.js 20+.
3. Open **http://127.0.0.1:5173/**. Stop with Ctrl+C.

If that port is in use, Vite will choose the next available port and print its URL in the terminal. Use the dev server instead of opening HTML through `file://`; nested links and Framer's JavaScript modules need HTTP. Framer uses extensionless routes, and Vite serves those routes through the React app.

## Contents

- `site/` — generated HTML for every route listed in the live sitemap, plus the public 404 page. Includes Home, About, Case Studies, Services, Journal, Playground and Contact, plus four case studies and eight journal entries.
- `site/__cdn/` — local copy of the page dependencies, including Framer's React, motion, and smooth-scroll modules, fonts and media. Published CSS is mostly included as style blocks in each route's HTML.
- `docs/DESIGN-SYSTEM.md` — design and motion notes based on the published output.
- `docs/capture.json` — route and asset inventory with public source URLs.
- `docs/published-code-originals.zip` — byte-for-byte copies of the published code files changed for local playback, at the same relative paths. Other captured code is already unchanged in `site/`. `docs/localized-files.json` lists their original and local SHA-256 checksums.
- `docs/VERIFICATION.md` — what was tested and what remains outside the snapshot.

Asset references are routed to local files, and the Framer analytics bootstrap and editor-bar preload are disabled. Image CDN size queries use a local copy of the corresponding image, so image transfer sizes may differ. Contact form delivery, real analytics, and other server-side Framer services are not active. External links remain external.

The ZIP contains the compiled public site, not the original Framer canvas, editable CMS or private project files, or any official brand manual. Preserve third-party notices and obtain the relevant rights before reusing or publishing the template, media, or fonts.
