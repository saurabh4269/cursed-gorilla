---
inclusion: always
---

# Structure

- `index.html` is the editor shell and the match screen.
- `css/app.css` is the blue editor, the menus, and the throw bar.
- `js/listing.js` is the original BASIC text plus `parseListing` and `hauntStep`.
- `js/physics.js` aims and flies bananas. `js/city.js` builds the skyline.
- `js/game.js` runs a match. `js/editor.js` runs the editor and the ghost.
- `js/audio.js` is the square-wave beeps. `js/main.js` binds keys.
- `test/physics.test.js` is the solver, the parser, and the haunt.
- `.kiro/specs/cursed-gorilla/` is the requirements-first spec.
- `.kiro/hooks/` is checked in. Do not gitignore `.kiro`.
