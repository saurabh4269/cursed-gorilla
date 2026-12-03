# Cursed Gorilla

A gorilla artillery match that starts in the blue editor and does not stay there.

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
