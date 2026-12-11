# Nudge Folio: observed design and motion system

This describes the public build. It does not imply an official brand guide or access to the original Framer workspace.

## Typography and layout

- **Inter Display** is used for prominent headings and expressive project titles. **Inter / Inter Variable** handles utility and body type.
- **DM Mono** is used for technical labels and metadata; **Just Me Again Down Here** adds handwritten notes. The generated site also includes style definitions for Flux Variable, Geist Mono and Fragment Mono; not every declared style is used on every route.
- Framer generates dedicated **Desktop (≥1200 px)**, **Tablet (810–1199 px)** and **Mobile (≤809 px)** variants. A single heading or component may appear more than once in the HTML; the breakpoint controls visibility. Check each variant before editing or deleting duplicated-looking markup.
- The visual details include photo cutouts and polaroid frames, secondary handwriting, small project/index/date labels, thin dividers and large display headlines. Case study accents and photography supply visual contrast against the neutral shell.
- The generated color library declares white `#FFFFFF`, charcoal `#111212` and `#1C1C1C`, and neutral stops `#F1F1F1`, `#EDEDED`, `#C6C6C7`, `#AAABAB`, `#767777`, `#454747`. Additional color tokens are emitted for project and component variants. See `TOKENS.json` for the raw token names and values; token presence alone does not indicate use in a visible section.

- **Visible signature accent:** bright cyan `#36C5F0` appears in the active navigation and opening label, beside the black-on-white drafting grid.

## Motion and interaction map

| Feature | What to inspect | Where to find it |
| --- | --- | --- |
| Initial appearance | Text and component entrance states; split display lettering | The `data-framer-appear-animation` script and `data-framer-appear-id` markup in the page HTML |
| Scroll | Lenis smooth scrolling, GSAP sequences, sticky and in-view variants, section movement | `Lenis.*.mjs`, `motion.*.mjs` and the page/component chunks |
| Navigation | Menu open/close, current-page states and route changes | `data-framer-name="Menu"`, `"Logo + Menu"`, `"Navigation"` and shared runtime chunks |
| Hover and custom cursors | Hover/pointer variations and some cursor tags; touch layouts take a different path | `HoverForce.*.mjs`, named cursor variants in Home, About and Services |
| About | Sticky in-page navigation across Bio, Story and Work | `site/about/index.html`, including `#mainbio`, `#my-story`, `#work` |
| Work and Journal | Listing links, case study navigation and related article links | `site/case-study/`, `site/blog/` and generated route modules |
| Services | Sticky process cards and the shared footer/CTA | `data-framer-name="Sticky Card"` and "List Services" markup |
| Form | Published field and button UI; live delivery intentionally unavailable | `site/contact/index.html`, `data-framer-form` |

## Editing safely

Use the element's `data-framer-name` to locate a component. Its computed CSS may come from the route HTML, a shared chunk, or runtime styles. For design experiments, add a separate stylesheet and inspect the runtime after hydration; text or classes edited only in server-generated HTML can be replaced by the hydrated React component. Keep original markup and module filenames unless you update their references.
