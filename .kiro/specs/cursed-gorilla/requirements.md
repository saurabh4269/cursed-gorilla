# Requirements

## Run the listing

WHEN the editor opens
THE SYSTEM SHALL show GORILLA.BAS on the blue screen with Shift+F5=Run in the status bar

WHEN the player presses Shift+F5 or chooses Run, Start
THE SYSTEM SHALL read GRAVITY#, WIND#, MANNERS, FUSE, and SKY from the listing and start a match

WHEN a constant is missing or not a number
THE SYSTEM SHALL stay in the editor and report a syntax error

## Throw

WHEN a match is waiting on the player
THE SYSTEM SHALL show Angle, Velocity, and Throw, with a shot already filled in

WHEN the player submits an angle from 0 to 180 and a velocity from 1 to 200
THE SYSTEM SHALL throw a banana from the left ape toward the right ape

WHEN the banana hits a building
THE SYSTEM SHALL leave a hole

WHEN the banana hits an ape, or removes the floor under an ape
THE SYSTEM SHALL award a point to the other side, or to the thrower when they hit the opponent

## The other ape

WHEN it is the other ape's turn
THE SYSTEM SHALL type an angle and a velocity, then throw

WHEN MANNERS is 0, or the match has already gone strange and this aim was not just stolen
THE SYSTEM SHALL let the other ape throw during the player's aim

## The break

WHEN the first point scores, or the fifth throw ends, and the match has not broken yet
THE SYSTEM SHALL keep the damaged skyline, show the hole, tear the screen, and return to the editor with a runtime error

WHEN the player dismisses the error
THE SYSTEM SHALL rewrite the listing in place, one change at a time, while the player can still type

WHEN the player runs again before the match is over
THE SYSTEM SHALL continue the same score with the constants now in the listing

WHEN an ape reaches 3
THE SYSTEM SHALL announce who takes the roof and return to the editor

## Boundaries

THE SYSTEM SHALL NOT include Microsoft's GORILLA.BAS or any other Microsoft source
THE SYSTEM SHALL NOT deploy itself
THE SYSTEM SHALL NOT require a name, an account, or an API key
