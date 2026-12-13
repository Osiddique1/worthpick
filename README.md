# WorthPick website

Static site (HTML, CSS, plain JavaScript). No build step, no tracking. One library: Three.js (self-hosted) for the 3D intro.

## Open it
Double-click `index.html`: the 3D intro and the 3D model in the hero both work. To see the intro again, open it in a new tab or add `?intro` to the address. Optional local server:
`python serve.py` then open http://localhost:8000 (it sends the right file types; plain `python -m http.server` can break the 3D intro on Windows)

## Files
- `index.html`: home page (English)
- `assets/css/site.css`: all styles, following DESIGN.md
- `assets/js/theme.js`: light/dark mode before the page paints, lite mode on slow devices
- `assets/js/picks.js`: the catalog. SAMPLE DATA: replace with real checked picks before launch
- `assets/js/worthpick-3d.js`: the built 3D file the page loads (made from `src/entry3d.js`, `assets/js/intro3d.js` and `assets/js/hero3d.js`; rebuild command in `src/entry3d.js`)
- `assets/js/intro3d.js` + `assets/css/intro.css`: the 3D welcome screen (Three.js, self-hosted in `assets/js/vendor/`). Shows once per visit; add `?intro` to the address to see it again
- `assets/css/motion.css` + `assets/js/motion.js`: strips, parallax, reveal, tilt, waves
- `assets/js/site.js`: menu, language list, categories, filters, sort, saved picks, search, pop-up
- `assets/fonts/`: Nunito Sans 400 and 600 (Latin and Cyrillic), self-hosted
- `assets/logo/`: wordmarks and icons
- `favicon.ico`, `manifest.webmanifest`, `robots.txt`, `sitemap.xml`

## Before launch
- Replace every sample pick, set real affiliate links (`rel="sponsored"` is already on the buttons)
- Remove the grey "Preview" bar at the top of index.html
- Build the legal pages, the 6 other languages and the donation link
- The site address is www.theworthpick.com (set in tools/finalize.py)

## Design source (Figma)
Images of every Figma frame are in `design-figma/`. Double-click "Open WorthPick in Figma" to open the editable file.
https://www.figma.com/design/ftlG9uH6W4Kxs2mVpf5Kk9
Page "WorthPick": design system (Light and Dark color variables, logo components, type scale),
components (Button/Primary, Button/Secondary, Category tile, Pick card), "01 Intro — 3D welcome (desktop)" and "02 Home (desktop)".

## Checks
Animations follow Emil Kowalski's standards (emilkowalski/skills): strong ease-out for entrances, no scale(0), press feedback 0.97, drawer curve.
Playwright test loop: 23 checks pass (3D intro, enter, skip, once per visit, search in FR/RU/ZH, filters, sort, show more, saved picks,
dark mode, language menu, pop-up and Esc, phone menu, no sideways scroll, reduced motion, tap targets, no script errors).
