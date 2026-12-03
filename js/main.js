"use strict";

(function () {
  var audio = CGAudio.create();
  var editor = CGEditor.create({ audio: audio });
  var game = CGGame.create({
    canvas: document.getElementById("screen"),
    audio: audio,
    hooks: {
      onPlay: function (playing) { editor.setPlaying(playing); },
      onStatus: function (text) { editor.setStatus(text); },
      onCrash: function (line) { editor.crash(line); },
      onWin: function () { editor.returned("Shift+F5=Run"); },
      onEditor: function (message) { editor.returned(message); }
    }
  });

  function runProgram() {
    if (editor.modalOpen()) return;
    var parsed = CGListing.parseListing(editor.getText());
    if (parsed.errors.length) {
      editor.showError("Syntax error", "GORILLA.BAS\n\nCannot read " + parsed.errors[0] + ".");
      audio.deny();
      return;
    }
    game.run(parsed, editor.takeFresh());
  }

  editor.onRun(runProgram);

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "F5") {
      ev.preventDefault();
      if (editor.modalOpen()) return;
      if (game.isPlaying()) game.breakOut();
      else runProgram();
      return;
    }
    if (editor.dialogKey(ev.key)) {
      ev.preventDefault();
      return;
    }
    if (ev.key === "Escape") {
      if (editor.menuOpen()) {
        editor.closeMenu();
        return;
      }
      if (game.isPlaying()) {
        ev.preventDefault();
        game.breakOut();
      }
      return;
    }
    if (ev.key === "Enter" && game.isPlaying()) {
      ev.preventDefault();
      game.submit(ev);
      return;
    }
    if (ev.altKey && !ev.ctrlKey && !ev.metaKey && ev.key.length === 1) {
      editor.altMenu(ev.key.toLowerCase());
    }
    if ((ev.key === "m" || ev.key === "M") && game.isPlaying() && ev.target.tagName !== "INPUT") {
      var on = audio.toggle();
      document.getElementById("sound").textContent = on ? "Sound" : "Muted";
    }
  });

  document.getElementById("sound").addEventListener("click", function () {
    var on = audio.toggle();
    this.textContent = on ? "Sound" : "Muted";
  });

  document.getElementById("viewport").addEventListener("pointerdown", function () {
    if (!game.isPlaying()) return;
    var angle = document.getElementById("angle");
    if (!angle.readOnly) angle.focus();
  });
})();
