# How Kiro was used

Cursed Gorilla was specified with Kiro's requirements-first layout, then built to that spec.

## Specs

`.kiro/specs/cursed-gorilla/` has the three feature-spec files:

- `requirements.md` is the match in EARS form: run the listing, throw, the other ape, the break back into the editor, and the boundaries.
- `design.md` is the page, the shared `fly` function, and the sequence from Shift+F5 to the haunted listing.
- `tasks.md` is the work that spec turned into, checked off as it landed.

The break rule is the one that decided the feel. The first point returns to the editor, and the damaged skyline is still there when the match continues.

## Steering

`.kiro/steering/product.md`, `tech.md`, and `structure.md` are foundation files with `inclusion: always`. They keep the app as one vanilla page, with no deploy and no Microsoft source.

`.kiro/steering/listing.md` is `fileMatch` for the listing, the editor, and the match, so edits there stay on the original BASIC text and the five live constants.

## Hooks

`.kiro/hooks/` is the current v1 JSON shape.

- `no-secrets.json` runs `no-secrets.sh` on Stop and fails if the tree has a string shaped like a key.
- `test-physics.json` runs `node --test test/physics.test.js` after a save of `listing.js`, `physics.js`, or `city.js`.
- `listing-guard.json` is an agent hook on `listing.js`. It says to keep the listing original and parseable, and not to replace it with Microsoft's program.

## What was not used

No cloud deploy, no MCP server, no custom agent, and no model API. Other Gorillas repositories, QBJS, and TuiCss were left unused, so none of their code is in this tree. Perfect DOS VGA 437 was checked and skipped because its repository ships the font with no license. VT323 is here under the SIL Open Font License, with `vendor/vt323/OFL.txt` beside the file.
