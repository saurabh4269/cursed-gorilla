---
inclusion: always
---

# Technology

Vanilla HTML, CSS, and JavaScript. No build step and no runtime dependencies. `python3 -m http.server` is enough to play.

The match rules live in `js/physics.js`, `js/city.js`, and `js/listing.js`, and `node --test test/physics.test.js` covers them without a browser. The editor and the canvas are DOM and Canvas2D.

The only third-party file is VT323, under the SIL Open Font License, in `vendor/vt323/`. Do not embed a font whose repository has no license. Do not copy code from other Gorillas recreations, QBJS, or TuiCss.

Do not deploy this app. Do not put API keys in the repo.
