# Nudge — make good work hard to scroll past.

A bold, motion-led portfolio for a product designer. Thoughtful case studies, useful ideas, and playful experiments come together to make the work feel as considered as it looks.

## Run locally

Use Node.js 20 or newer:

```sh
npm install
npm run dev
```

Open the local URL shown in the terminal (usually `http://127.0.0.1:5173/`).

## Edit

- Page templates and copy: `site/`
- React page renderer and shared components: `src/main.jsx`
- Styles and motion: `src/styles.css` and each page's authored styles in `site/`
- Images and fonts: `site/__cdn/`

Page elements are rendered as React elements. Framer scripts are not loaded or run, so markup, copy, styles, and interactions can be changed in the project source.
