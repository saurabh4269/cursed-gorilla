"use strict";

var CGEditor = (function () {
  var MENUS = {
    file: [
      { label: "New", action: "new" },
      { label: "Exit", action: "beep" }
    ],
    edit: [
      { label: "Cut", key: "Shift+Del", action: "beep" },
      { label: "Copy", key: "Ctrl+Ins", action: "beep" },
      { label: "Paste", key: "Shift+Ins", action: "beep" }
    ],
    view: [
      { label: "Subs", key: "F2", action: "beep" },
      { label: "Split", action: "beep" }
    ],
    search: [
      { label: "Find...", action: "find" },
      { label: "Repeat Last Find", key: "F3", action: "find" }
    ],
    run: [
      { label: "Start", key: "Shift+F5", action: "run" },
      { label: "Continue", key: "F5", action: "run" }
    ],
    debug: [
      { label: "Step", key: "F8", action: "beep" },
      { label: "Toggle Breakpoint", key: "F9", action: "beep" }
    ],
    options: [
      { label: "Display...", action: "beep" }
    ],
    help: [
      { label: "Keys", action: "help" }
    ]
  };

  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function paintLine(line) {
    var cut = line.indexOf("'");
    var code = cut === -1 ? line : line.slice(0, cut);
    var comment = cut === -1 ? "" : line.slice(cut);
    var html = esc(code)
      .replace(/\b(CONST|SUB|END|DECLARE|CALL|DO|LOOP|IF|THEN|UNTIL|RANDOMIZE|FREE|WAIT)\b/g, '<span class="kw">$1</span>')
      .replace(/\d+\.?\d*/g, '<span class="num">$&</span>');
    if (comment) html += '<span class="rem">' + esc(comment) + "</span>";
    var hot = /GRAVITY#\s*=\s*(?!0\.300\b)/.test(line) && /GRAVITY#/.test(line) && line.indexOf("'") !== 0
      ? /CONST\s+GRAVITY#\s*=\s*(?!0\.300)/.test(line)
      : false;
    if (/CONST\s+MANNERS\s*=\s*0\b/.test(line)) hot = true;
    if (/CONST\s+SKY\s*=\s*0\b/.test(line)) hot = true;
    if (line.indexOf("holes are not holes") !== -1) hot = true;
    if (line.indexOf("watching the whole time") !== -1) hot = true;
    return '<span class="ln' + (hot ? " hot" : "") + '">' + (html || " ") + "</span>\n";
  }

  function create(opts) {
    var audio = opts.audio;
    var ta = document.getElementById("code");
    var hi = document.getElementById("hi");
    var gutter = document.getElementById("gutter");
    var pop = document.getElementById("menu-pop");
    var modal = document.getElementById("modal");
    var modalTitle = document.getElementById("modal-title");
    var modalBody = document.getElementById("modal-body");
    var modalOk = document.getElementById("modal-ok");
    var modalCancel = document.getElementById("modal-cancel");
    var statusLeft = document.getElementById("status-left");
    var pos = document.getElementById("pos");
    var findBox = document.getElementById("find-box");
    var onRun = function () {};
    var haunted = false;
    var editorVisible = true;
    var modalOpen = false;
    var forceFresh = false;
    var lastKey = 0;
    var onOk = function () {};
    var onCancel = function () {};
    var openName = "";
    var findTerm = "";

    ta.value = CGListing.ORIGINAL;

    function paint() {
      var text = ta.value;
      var lines = text.split("\n");
      var html = "";
      var nums = "";
      var i;
      for (i = 0; i < lines.length; i++) {
        html += paintLine(lines[i]);
        nums += String(i + 1).padStart(4, " ") + "\n";
      }
      hi.innerHTML = html;
      gutter.textContent = nums;
      place();
    }

    function place() {
      var line = 1;
      var col = 1;
      var upto = ta.selectionStart || 0;
      var i;
      for (i = 0; i < upto; i++) {
        if (ta.value.charAt(i) === "\n") {
          line++;
          col = 1;
        } else col++;
      }
      pos.textContent = "Ln " + line + ", Col " + col;
    }

    function syncScroll() {
      hi.scrollTop = ta.scrollTop;
      hi.scrollLeft = ta.scrollLeft;
      gutter.scrollTop = ta.scrollTop;
    }

    function setStatus(text) {
      statusLeft.textContent = text;
    }

    function closeMenu() {
      pop.hidden = true;
      openName = "";
      var buttons = document.querySelectorAll("#menus button");
      var i;
      for (i = 0; i < buttons.length; i++) buttons[i].setAttribute("aria-expanded", "false");
    }

    function openMenu(name, button) {
      if (openName === name) {
        closeMenu();
        return;
      }
      closeMenu();
      openName = name;
      button.setAttribute("aria-expanded", "true");
      pop.innerHTML = "";
      MENUS[name].forEach(function (item) {
        var row = document.createElement("button");
        row.type = "button";
        row.className = "menu-item";
        var label = document.createElement("span");
        label.textContent = item.label;
        var key = document.createElement("span");
        key.className = "menu-key";
        key.textContent = item.key || "";
        row.appendChild(label);
        row.appendChild(key);
        row.addEventListener("click", function (ev) {
          ev.stopPropagation();
          closeMenu();
          act(item.action);
        });
        pop.appendChild(row);
      });
      var rect = button.getBoundingClientRect();
      pop.hidden = false;
      pop.style.left = Math.max(4, rect.left) + "px";
      pop.style.top = rect.bottom + "px";
    }

    function act(action) {
      if (action === "run") {
        onRun();
        return;
      }
      if (action === "beep") {
        audio.deny();
        return;
      }
      if (action === "new") {
        dialog({
          title: "New",
          body: "Discard this listing?",
          ok: "OK",
          cancel: "Cancel",
          onOk: function () {
            ta.value = CGListing.ORIGINAL;
            forceFresh = true;
            paint();
            ta.focus();
          }
        });
        return;
      }
      if (action === "help") {
        dialog({
          title: "Keys",
          body: "Angle, then velocity, then Throw.\nShift+F5 runs this listing.\nEsc breaks back to the editor.\nGRAVITY#, WIND#, MANNERS, FUSE, and SKY are live.",
          ok: "OK"
        });
        return;
      }
      if (action === "find") {
        findBox.hidden = false;
        var input = document.getElementById("find-input");
        input.value = findTerm;
        input.focus();
        input.select();
      }
    }

    function runFind() {
      findTerm = document.getElementById("find-input").value;
      findBox.hidden = true;
      if (!findTerm) {
        ta.focus();
        return;
      }
      var from = ta.selectionEnd || 0;
      var at = ta.value.toLowerCase().indexOf(findTerm.toLowerCase(), from);
      if (at === -1) at = ta.value.toLowerCase().indexOf(findTerm.toLowerCase());
      if (at === -1) {
        audio.deny();
        ta.focus();
        return;
      }
      ta.focus();
      ta.selectionStart = at;
      ta.selectionEnd = at + findTerm.length;
      place();
    }

    function dialog(spec) {
      modalOpen = true;
      modalTitle.textContent = spec.title;
      modalBody.textContent = spec.body;
      modalOk.textContent = spec.ok || "OK";
      if (spec.cancel) {
        modalCancel.hidden = false;
        modalCancel.textContent = spec.cancel;
      } else {
        modalCancel.hidden = true;
      }
      onOk = spec.onOk || function () {};
      onCancel = spec.onCancel || function () {};
      modal.hidden = false;
      modalOk.focus();
    }

    function closeDialog(which) {
      if (!modalOpen) return;
      modalOpen = false;
      modal.hidden = true;
      var fn = which === "cancel" ? onCancel : onOk;
      onOk = function () {};
      onCancel = function () {};
      fn();
      if (editorVisible) ta.focus();
    }

    function ghost() {
      if (!haunted || !editorVisible || modalOpen) return;
      if (Date.now() - lastKey < 480) return;
      var cur = ta.value;
      var next = CGListing.hauntStep(cur);
      if (next === cur) return;
      var a = ta.selectionStart;
      var b = ta.selectionEnd;
      var i = 0;
      var n = Math.min(cur.length, next.length);
      while (i < n && cur.charAt(i) === next.charAt(i)) i++;
      var delta = next.length - cur.length;
      ta.value = next;
      if (a > i) a += delta;
      if (b > i) b += delta;
      if (a < 0) a = 0;
      if (b < a) b = a;
      ta.selectionStart = a;
      ta.selectionEnd = b;
      paint();
      audio.key();
    }

    ta.addEventListener("input", function () {
      lastKey = Date.now();
      paint();
    });
    ta.addEventListener("keyup", place);
    ta.addEventListener("click", place);
    ta.addEventListener("scroll", syncScroll);
    ta.addEventListener("keydown", function (ev) {
      lastKey = Date.now();
      if (ev.key === "Tab") {
        ev.preventDefault();
      }
    });

    document.getElementById("menus").addEventListener("click", function (ev) {
      var button = ev.target.closest("button");
      if (!button || modalOpen) return;
      openMenu(button.getAttribute("data-menu"), button);
    });

    document.addEventListener("click", function (ev) {
      if (pop.hidden) return;
      if (ev.target.closest("#menu-pop") || ev.target.closest("#menus")) return;
      closeMenu();
    });

    modalOk.addEventListener("click", function () { closeDialog("ok"); });
    modalCancel.addEventListener("click", function () { closeDialog("cancel"); });
    findBox.addEventListener("submit", function (ev) {
      ev.preventDefault();
      runFind();
    });
    document.getElementById("find-go").addEventListener("click", runFind);
    document.getElementById("find-input").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") {
        ev.preventDefault();
        runFind();
      }
      if (ev.key === "Escape") {
        ev.preventDefault();
        findBox.hidden = true;
        ta.focus();
      }
    });

    setInterval(ghost, 42);
    paint();
    setStatus("Shift+F5=Run");
    statusLeft.classList.add("nudge");
    setTimeout(function () { statusLeft.classList.remove("nudge"); }, 7000);
    ta.focus();
    ta.setSelectionRange(0, 0);
    ta.scrollTop = 0;
    syncScroll();
    place();

    return {
      onRun: function (fn) { onRun = fn; },
      getText: function () { return ta.value; },
      takeFresh: function () {
        var f = forceFresh;
        forceFresh = false;
        return f;
      },
      modalOpen: function () { return modalOpen; },
      setPlaying: function (playing) {
        editorVisible = !playing;
        document.body.classList.toggle("playing", playing);
        if (playing) closeMenu();
      },
      setStatus: setStatus,
      showError: function (title, body) {
        dialog({ title: title, body: body, ok: "OK" });
      },
      crash: function (line) {
        this.setPlaying(false);
        setStatus("Shift+F5=Run");
        dialog({
          title: "Runtime error",
          body: "GORILLA.BAS\n\nIllegal function call\n\nin line " + (line || "1050"),
          ok: "OK",
          onOk: function () {
            haunted = true;
            setStatus("Shift+F5=Run");
            ta.focus();
          }
        });
      },
      returned: function (message) {
        this.setPlaying(false);
        setStatus(message || "Shift+F5=Run");
        ta.focus();
      },
      dialogKey: function (key) {
        if (!modalOpen) return false;
        if (key === "Enter") {
          closeDialog("ok");
          return true;
        }
        if (key === "Escape") {
          closeDialog(modalCancel.hidden ? "ok" : "cancel");
          return true;
        }
        return true;
      },
      menuOpen: function () { return !pop.hidden; },
      closeMenu: closeMenu,
      altMenu: function (letter) {
        var map = { f: "file", e: "edit", v: "view", s: "search", r: "run", d: "debug", o: "options", h: "help" };
        var name = map[letter];
        if (!name || modalOpen) return;
        var button = document.querySelector('#menus button[data-menu="' + name + '"]');
        if (button) openMenu(name, button);
      },
      noteTyping: function () { lastKey = Date.now(); }
    };
  }

  return { create: create };
})();
