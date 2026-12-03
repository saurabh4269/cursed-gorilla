# Design

## Shape

One page. The editor is the program. The canvas is what running it does. There is no account, no server, and no second app.

```mermaid
sequenceDiagram
  participant Player
  participant Editor
  participant Listing
  participant Match
  Player->>Editor: Shift+F5
  Editor->>Listing: parseListing
  Listing-->>Match: gravity, wind, manners, fuse, sky
  Match-->>Player: angle, velocity, Throw
  Player->>Match: Throw
  Match-->>Player: banana, hole, point
  Match->>Editor: runtime error
  Editor->>Listing: hauntStep, one character at a time
  Player->>Editor: edit, Shift+F5
  Editor->>Match: continue the score
```

## Match

The city is 640 by 400. Buildings are solid pixels. A banana steps at 60Hz under `GRAVITY#`, with wind added each step. Angle 0 is flat toward the other ape and 90 is straight up.

The solver searches angle and speed. The player's filled-in shot is a near miss in front of the other ape. The other ape searches for a hit and then wobbles. Both searches use the same `fly` function the banana uses on screen, so the suggestion and the throw agree.

`FUSE` is the hole radius. `SKY = 0` stores an eye in the hole. Before that, later throws store static. The throw that causes the break stores an eye, and that skyline stays up when the match resumes.

`MANNERS = 0` means the other ape does not wait. `WIND# = FREE` rolls a wind for the city. A number locks it.

First ape to 3 takes the roof. A fresh run after a win, or File, New, starts the score over. Esc breaks to the editor without forgetting the score.

## Editor

The listing is a textarea over a highlighted copy of the same text. The ghost calls `hauntStep` about 24 times a second, and pauses while the player is typing, so a change followed by Shift+F5 can stick.

Holes, the sun, and the apes are drawn in the page. Sound is a few square waves from the Web Audio API. VT323 is the editor face. The canvas uses its own 5-by-7 glyphs for the score and the wind.

## What is deliberately absent

No BASIC interpreter. No copied Gorillas engine. No font without a license in its repository. No deploy step.
