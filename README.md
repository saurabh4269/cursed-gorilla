# Cursed Gorilla

A gorilla artillery match that starts in the blue editor and does not stay there.

## How Kiro built this

```mermaid
flowchart LR
  subgraph STEER["Steering .kiro/steering"]
    S1["product.md<br/>always"]
    S2["tech.md<br/>always"]
    S3["structure.md<br/>always"]
    S4["listing.md<br/>fileMatch listing.js, editor.js, game.js"]
  end
  subgraph SPEC["Spec .kiro/specs/cursed-gorilla"]
    R["requirements.md<br/>EARS"] --> D["design.md"] --> T["tasks.md<br/>6 tasks checked"]
  end
  subgraph CODE["Code"]
    C1["js/listing.js<br/>js/physics.js<br/>js/city.js"]
    C2["js/editor.js<br/>js/game.js<br/>js/main.js<br/>js/audio.js"]
    C3["test/physics.test.js"]
  end
  subgraph HOOKS["Hooks .kiro/hooks"]
    H1["test-physics.json<br/>PostFileSave listing, physics, city<br/>node --test"]
    H2["listing-guard.json<br/>PostFileSave listing.js<br/>agent keeps listing original"]
    H3["no-secrets.json<br/>Stop<br/>no-secrets.sh"]
  end
  S1 --> SPEC
  S2 --> SPEC
  S3 --> SPEC
  T --> C1
  T --> C2
  S4 --> C1
  S4 --> C2
  C1 --> H1 --> C3
  C1 --> H2
  H3 -->|"fails if a key-shaped string is in the tree"| CODE
```

- Spec: [`.kiro/specs/cursed-gorilla/`](.kiro/specs/cursed-gorilla/) with [requirements](.kiro/specs/cursed-gorilla/requirements.md), [design](.kiro/specs/cursed-gorilla/design.md), and [tasks](.kiro/specs/cursed-gorilla/tasks.md).
- Steering: [`.kiro/steering/`](.kiro/steering/), where [`listing.md`](.kiro/steering/listing.md) loads only for the listing, editor, and match files.
- Hooks: [`.kiro/hooks/`](.kiro/hooks/): physics tests on save, an agent guard on `listing.js`, and a secret scan on Stop.
- How it was used: [KIRO.md](KIRO.md).

## Architecture

```mermaid
flowchart TD
  subgraph PAGE["index.html, vanilla JS, no build step"]
    MAIN["js/main.js<br/>binds keys, Shift+F5 runs the listing"]
    EDITOR["js/editor.js<br/>CGEditor: blue editor, menus, ghost rewrite"]
    LISTING["js/listing.js<br/>CGListing: GORILLA.BAS text,<br/>parseListing, hauntStep"]
    GAME["js/game.js<br/>CGGame: match on Canvas2D"]
    PHYS["js/physics.js<br/>CGPhysics: aim and fly bananas"]
    CITY["js/city.js<br/>CGCity: skyline and holes"]
    AUDIO["js/audio.js<br/>CGAudio: square-wave beeps"]
    MAIN --> EDITOR
    MAIN -->|"parseListing of editor text"| LISTING
    MAIN -->|"run with parsed constants"| GAME
    EDITOR --> LISTING
    GAME --> PHYS
    GAME --> CITY
    GAME -->|"onCrash, onWin, onStatus"| EDITOR
    GAME --> AUDIO
    EDITOR --> AUDIO
  end
  CSS["css/app.css"] --> PAGE
  FONT["vendor/vt323<br/>VT323 font, OFL"] --> PAGE
  AUDIO --> WA["Web Audio API"]
  GAME --> CANVAS["screen canvas"]
  TEST["test/physics.test.js<br/>node --test"] -.-> LISTING
  TEST -.-> PHYS
  TEST -.-> CITY
```

Open the page. The status bar says `Shift+F5=Run`. Angle, velocity, and Throw are on the match. First ape to three takes the roof. The listing is the program: `GRAVITY#`, `WIND#`, `MANNERS`, `FUSE`, and `SKY` are read every time you run.

## Play

```bash
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080).

`Esc` breaks back to the editor. Run, Start is the same as Shift+F5. File, New discards the listing and the score.

## License

The game is MIT. See [LICENSE](LICENSE).

The editor face is [VT323](vendor/vt323/OFL.txt) by The VT323 Project Authors, SIL Open Font License 1.1. It is not modified.

This is an original match and an original listing. It does not include Microsoft's GORILLA.BAS. Perfect DOS VGA 437 was not embedded: the font repository has the files and no license.

How the `.kiro` spec, steering, and hooks were used is in [KIRO.md](KIRO.md).
