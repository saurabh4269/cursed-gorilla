"use strict";

var CGGame = (function () {
  var FONT = {
    A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
    C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
    D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
    E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
    H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
    I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
    K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
    L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
    M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
    N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
    O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
    R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
    W: ["10001", "10001", "10001", "10101", "10101", "01010", "01010"],
    Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
    "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
    "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
    "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
    "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
    "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
    "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
    "6": ["01110", "10000", "11110", "10001", "10001", "10001", "01110"],
    "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
    "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
    "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
    "<": ["00010", "00100", "01000", "10000", "01000", "00100", "00010"],
    ">": ["01000", "00100", "00010", "00001", "00010", "00100", "01000"],
    "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
    " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"]
  };

  var IDLE = [
    ".......KKKK.........",
    "......KBBBBK........",
    ".....KBBBBBBK.......",
    ".....KBWPWPBK.......",
    ".....KBBSSBBK.......",
    "......KBBBBK........",
    ".....KKBBBBKK.......",
    "....KBBBBBBBBK......",
    "...KBBBBBBBBBBK.....",
    "...KBBBBBBBBBBK.Y...",
    "....KBBBBBBBBK.YY...",
    ".....KBBBBBBK...Y...",
    "......KKBBKK........",
    "........KBBK........",
    ".......KBBBBK.......",
    ".......KBBBBK.......",
    "......KK....KK......",
    "......K......K......"
  ];

  var THROW = [
    ".......KKKK...YY....",
    "......KBBBBK..YY....",
    ".....KBBBBBBK.Y.....",
    ".....KBWPWPBK.......",
    ".....KBBSSBBK.......",
    "......KBBBBBK.......",
    ".....KBBBBBBBK......",
    "....KBBBBBBBBK......",
    "...KBBBBBBBBBK......",
    "...KBBBBBBBBBK......",
    "....KBBBBBBBBK......",
    ".....KBBBBBBK.......",
    "......KKBBKK........",
    "........KBBK........",
    ".......KBBBBK.......",
    ".......KBBBBK.......",
    "......KK....KK......",
    "......K......K......"
  ];

  var CHEER = [
    ".YY....KKKK....YY...",
    "..Y...KBBBBK....Y...",
    "......KBBBBBBK......",
    ".....KBWPWPBK.......",
    ".....KBBSSBBK.......",
    "....KBBBBBBBBK......",
    "...KBBBBBBBBBBK.....",
    "...KBBBBBBBBBBK.....",
    "....KBBBBBBBBK......",
    ".....KBBBBBBK.......",
    "......KKBBKK........",
    "........KBBK........",
    ".......KBBBBK.......",
    ".......KBBBBK.......",
    "......KK....KK......",
    "......K......K......",
    ".....KK......KK.....",
    ".....K........K....."
  ];

  var INK = {
    K: "#140c08",
    B: "#c46a32",
    D: "#8a3f18",
    S: "#e2a15a",
    P: "#140c08",
    W: "#f4f1e4",
    Y: "#ffe14a"
  };

  function hash(x, y, f) {
    var n = (x * 374761393 + y * 668265263 + (f | 0) * 1440662683) | 0;
    n = (n ^ (n >>> 13)) | 0;
    n = Math.imul(n, 1274126177);
    return (n ^ (n >>> 16)) >>> 0;
  }

  function drawText(ctx, text, x, y, scale, color) {
    ctx.fillStyle = color;
    var i, gy, gx, glyph, ch;
    for (i = 0; i < text.length; i++) {
      ch = text.charAt(i);
      glyph = FONT[ch] || FONT[" "];
      for (gy = 0; gy < glyph.length; gy++) {
        for (gx = 0; gx < glyph[gy].length; gx++) {
          if (glyph[gy].charAt(gx) === "1") {
            ctx.fillRect(x + (i * 6 + gx) * scale, y + gy * scale, scale, scale);
          }
        }
      }
    }
  }

  function label(ctx, text, x, y, scale, color) {
    drawText(ctx, text, x + scale, y + scale, scale, "#000000");
    drawText(ctx, text, x, y, scale, color);
  }

  function textWidth(text, scale) {
    return text.length * 6 * scale;
  }

  function blitApe(ctx, rows, dx, dy, facing) {
    var scale = 3;
    var y, x, ch, color, sx;
    for (y = 0; y < rows.length; y++) {
      for (x = 0; x < rows[y].length; x++) {
        sx = facing < 0 ? rows[y].length - 1 - x : x;
        ch = rows[y].charAt(sx);
        color = INK[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(dx + x * scale, dy + y * scale, scale, scale);
      }
    }
  }

  function create(opts) {
    var canvas = opts.canvas;
    var audio = opts.audio;
    var hooks = opts.hooks;
    var ctx = canvas.getContext("2d", { alpha: false });
    var buf = document.createElement("canvas");
    buf.width = CGCity.W;
    buf.height = CGCity.H;
    var bctx = buf.getContext("2d", { alpha: false });
    ctx.imageSmoothingEnabled = false;
    bctx.imageSmoothingEnabled = false;
    var img = bctx.createImageData(CGCity.W, CGCity.H);
    var angleEl = document.getElementById("angle");
    var velEl = document.getElementById("velocity");
    var whoEl = document.getElementById("who");
    var throwBtn = document.getElementById("throw");
    var form = document.getElementById("hud");

    var state = {
      playing: false,
      world: null,
      constants: null,
      score: [0, 0],
      throws: 0,
      horror: 0,
      crashedOnce: false,
      winner: null,
      wind: 0,
      turn: 0,
      phase: "aim",
      banana: null,
      booms: [],
      flash: "",
      shake: 0,
      tear: 0,
      aimTicks: 0,
      grace: false,
      stolen: false,
      needCity: true,
      matchLive: false,
      typing: null,
      fall: [0, 0],
      lookX: 320,
      lookY: 180,
      frame: 0,
      acc: 0,
      last: 0,
      raf: 0,
      poseUntil: 0,
      pending: null,
      bannerTicks: 0,
      sent: false,
      dirtyAll: true,
      animated: [],
      tracked: null
    };

    function situation(world, side) {
      var ape = world.gorillas[side];
      var other = world.gorillas[side ^ 1];
      return {
        origin: CGCity.hand(ape),
        target: CGCity.bodyBox(other, 4),
        facing: ape.facing,
        gravity: state.constants.gravity,
        wind: state.wind,
        width: world.w,
        height: world.h,
        solid: function (x, y) { return CGCity.solidAt(world.colors, x, y); },
        sun: world.sun
      };
    }

    function solvable(world) {
      return CGPhysics.bestHit(situation(world, 0)) && CGPhysics.bestHit(situation(world, 1));
    }

    function buildCity() {
      var mood = state.world && state.world.sun.mood;
      var seed = (Math.random() * 0x7fffffff) | 0;
      var world = null;
      var attempt;
      for (attempt = 0; attempt < 12; attempt++) {
        world = CGCity.generate((seed + attempt * 17) >>> 0);
        if (solvable(world)) break;
      }
      state.world = world;
      if (mood) world.sun.mood = mood;
      if (state.constants.wind == null) {
        state.wind = ((Math.random() * 9) | 0) - 4;
      } else {
        state.wind = state.constants.wind;
      }
      state.fall = [0, 0];
      state.needCity = false;
      state.dirtyAll = true;
      state.animated = [];
      state.tracked = null;
    }

    function fillSuggestion() {
      var shot = CGPhysics.suggest(situation(state.world, 0)) || CGPhysics.bestHit(situation(state.world, 0));
      if (!shot) shot = { angle: 64, speed: 92 };
      angleEl.value = String(shot.angle);
      velEl.value = String(shot.speed);
    }

    function beginOpponent() {
      state.turn = 1;
      state.phase = "aim";
      state.sent = false;
      var perfect = CGPhysics.bestHit(situation(state.world, 1)) || { angle: 62, speed: 96 };
      var wobble = state.horror >= 3 ? 3 : 9;
      var angle = CGPhysics.clamp(Math.round(perfect.angle + (Math.random() * 2 - 1) * wobble), 40, 84);
      var speed = CGPhysics.clamp(Math.round(perfect.speed + (Math.random() * 2 - 1) * wobble * 1.2), 40, 156);
      state.typing = { angle: String(angle), speed: String(speed), n: 0, stage: 0 };
      angleEl.value = "";
      velEl.value = "";
      angleEl.readOnly = true;
      velEl.readOnly = true;
      throwBtn.disabled = true;
      whoEl.textContent = "The other ape";
    }

    function startAim() {
      state.phase = "aim";
      state.aimTicks = 0;
      state.banana = null;
      state.sent = false;
      state.typing = null;
      if (state.turn === 0) {
        angleEl.readOnly = false;
        velEl.readOnly = false;
        throwBtn.disabled = false;
        whoEl.textContent = "You";
        hooks.onStatus("Enter=Throw    Esc=Break");
        fillSuggestion();
        requestAnimationFrame(function () {
          if (!state.playing || state.turn !== 0) return;
          angleEl.focus();
          angleEl.select();
        });
      } else {
        beginOpponent();
      }
    }

    function launch(side, angle, speed) {
      if (state.phase === "fly" || state.phase === "boom" || state.phase === "banner") return;
      var ape = state.world.gorillas[side];
      var v = CGPhysics.shotVector(angle, speed, ape.facing);
      var h = CGCity.hand(ape);
      state.banana = {
        x: h.x,
        y: h.y,
        vx: v.vx,
        vy: v.vy,
        age: 0,
        side: side,
        sunUsed: false
      };
      state.phase = "fly";
      ape.pose = "throw";
      state.poseUntil = state.frame + 18;
      state.lookX = h.x;
      state.lookY = h.y;
      audio.throw();
    }

    function submit(ev) {
      if (ev) ev.preventDefault();
      if (!state.playing || state.phase !== "aim" || state.turn !== 0 || state.sent) return;
      var angle = parseInt(angleEl.value, 10);
      var speed = parseInt(velEl.value, 10);
      if (isNaN(angle) || angle < 0 || angle > 180) {
        angleEl.classList.add("bad");
        audio.deny();
        angleEl.focus();
        return;
      }
      if (isNaN(speed) || speed < 1 || speed > 200) {
        velEl.classList.add("bad");
        audio.deny();
        velEl.focus();
        return;
      }
      angleEl.classList.remove("bad");
      velEl.classList.remove("bad");
      state.sent = true;
      state.grace = false;
      launch(0, angle, speed);
    }

    function impact(kind) {
      var b = state.banana;
      var scorer = null;
      if (kind === "hit") scorer = b.side;
      else if (kind === "self") scorer = b.side ^ 1;
      if (kind === "building" || kind === "hit" || kind === "self") {
        var aboutToCrash = !state.crashedOnce && (
          (scorer != null && state.score[0] + state.score[1] === 0) ||
          state.throws + 1 >= 5
        );
        var mode = 0;
        if (state.constants.sky === 0 || state.horror >= 3 || aboutToCrash) mode = 2;
        else if (state.horror >= 2) mode = 1;
        CGCity.carve(state.world.colors, state.world.veil, b.x, b.y, state.constants.fuse, mode);
        repaintCircle(b.x, b.y, state.constants.fuse);
        state.booms.push({ x: b.x, y: b.y, t: 0, max: 16, r: state.constants.fuse });
        state.shake = 8;
        audio.boom();
      }
      var fell0 = !CGCity.supported(state.world.colors, state.world.gorillas[0]);
      var fell1 = !CGCity.supported(state.world.colors, state.world.gorillas[1]);
      if (fell0) state.fall[0] = 1;
      if (fell1) state.fall[1] = 1;
      if (scorer == null) {
        if (fell0 && fell1) scorer = b.side;
        else if (fell0) scorer = 1;
        else if (fell1) scorer = 0;
      }
      state.banana = null;
      state.pending = { scorer: scorer, ticks: 0 };
      state.phase = "boom";
      if (scorer != null) {
        state.flash = "HIT";
        state.world.gorillas[scorer].pose = "cheer";
      }
    }

    function nextTurn() {
      if (state.needCity) buildCity();
      state.grace = state.stolen;
      state.stolen = false;
      state.turn = state.turn === 0 ? 1 : 0;
      state.world.gorillas[0].pose = "idle";
      state.world.gorillas[1].pose = "idle";
      if (!state.fall[0]) state.world.gorillas[0].y = state.world.gorillas[0].homeY;
      if (!state.fall[1]) state.world.gorillas[1].y = state.world.gorillas[1].homeY;
      startAim();
    }

    function tickAim() {
      state.aimTicks++;
      if (state.turn !== 0) {
        tickTyping();
        return;
      }
      var rude = state.constants.manners === 0;
      var wild = state.horror >= 2 && !state.grace;
      if (state.aimTicks === 96 && (rude || wild)) {
        if (rude || Math.random() < 0.7) {
          state.stolen = true;
          hooks.onStatus("It did not wait.");
          beginOpponent();
        }
      }
    }

    function tickTyping() {
      var t = state.typing;
      if (!t || state.frame % 4 !== 0) return;
      if (t.stage === 0) {
        angleEl.value = t.angle.slice(0, t.n + 1);
        t.n++;
        audio.key();
        if (t.n >= t.angle.length) {
          t.stage = 1;
          t.n = 0;
        }
      } else if (t.stage === 1) {
        velEl.value = t.speed.slice(0, t.n + 1);
        t.n++;
        audio.key();
        if (t.n >= t.speed.length) {
          t.stage = 2;
          t.n = 0;
        }
      } else if (t.n++ > 6) {
        launch(1, parseInt(t.angle, 10), parseInt(t.speed, 10));
      }
    }

    function tickFly() {
      var b = state.banana;
      if (!b) return;
      b.age++;
      b.x += b.vx;
      b.y += b.vy;
      b.vy += state.constants.gravity;
      b.vx += state.wind * CGPhysics.WIND_PULL;
      state.lookX = b.x;
      state.lookY = b.y;
      if (state.frame > state.poseUntil) state.world.gorillas[b.side].pose = "idle";

      if (b.age > 8 && !b.sunUsed) {
        var dx = b.x - state.world.sun.x;
        var dy = b.y - state.world.sun.y;
        var r = state.world.sun.r + 2;
        if (dx * dx + dy * dy <= r * r) {
          b.sunUsed = true;
          state.world.sun.mood = 1;
          state.dirtyAll = true;
          b.vy += Math.abs(b.vy) * 0.35 + 1.6;
          b.vx *= 0.7;
          audio.sun();
          return;
        }
      }

      var kind = null;
      if (b.x < -24 || b.x > CGCity.W + 24 || b.y >= CGCity.H) kind = "out";
      else if (b.age > 8 && b.y >= 0) {
        var other = b.side ^ 1;
        if (CGPhysics.inRect(b.x, b.y, CGCity.bodyBox(state.world.gorillas[other], 6))) kind = "hit";
        else if (b.age > 14 && CGPhysics.inRect(b.x, b.y, CGCity.bodyBox(state.world.gorillas[b.side], 0))) kind = "self";
        else if (CGCity.solidAt(state.world.colors, b.x, b.y)) kind = "building";
      }
      if (kind) impact(kind);
    }

    function tickBoom() {
      var willCrash = !state.crashedOnce && (
        (state.pending.scorer != null && state.score[0] + state.score[1] === 0) ||
        state.throws + 1 >= 5
      );
      state.pending.ticks++;
      if (state.pending.ticks < (willCrash ? 84 : 40)) return;
      state.flash = "";
      var scorer = state.pending.scorer;
      state.throws++;
      if (state.throws >= 2) state.horror = Math.max(state.horror, 1);
      if (state.throws >= 3) state.horror = Math.max(state.horror, 2);
      if (scorer != null) {
        state.score[scorer]++;
        state.needCity = true;
        if (state.score[scorer] >= 3) {
          state.winner = scorer;
          state.phase = "banner";
          state.bannerTicks = 0;
          audio.win();
          return;
        }
      }
      if (!state.crashedOnce && (state.score[0] + state.score[1] >= 1 || state.throws >= 5)) {
        state.crashedOnce = true;
        state.needCity = false;
        state.horror = Math.max(state.horror, 3);
        state.tear = 22;
        audio.crash();
        return;
      }
      nextTurn();
    }

    function tickBanner() {
      state.bannerTicks++;
      if (state.bannerTicks > 140) {
        state.playing = false;
        hooks.onWin(state.winner);
      }
    }

    function tick() {
      state.frame++;
      if (state.tear > 0) {
        state.tear--;
        if (state.tear === 0) {
          state.playing = false;
          hooks.onCrash("1050");
        }
        return;
      }
      if (state.phase === "aim") tickAim();
      else if (state.phase === "fly") tickFly();
      else if (state.phase === "boom") tickBoom();
      else if (state.phase === "banner") tickBanner();

      var i;
      for (i = 0; i < state.booms.length; i++) state.booms[i].t++;
      state.booms = state.booms.filter(function (b) { return b.t < b.max; });
      if (state.shake > 0) state.shake--;
      for (i = 0; i < 2; i++) {
        if (state.fall[i]) {
          state.world.gorillas[i].y += 5;
          if (state.world.gorillas[i].y > CGCity.H + 10) state.fall[i] = 0;
        }
      }
    }

    function skyOrHole(x, y, color, veil) {
      if (color !== 0) {
        var p = CGCity.PALETTE[color] || CGCity.PALETTE[6];
        return p;
      }
      if (veil === 1) {
        var n = hash(x, y, state.frame >> 1);
        if ((n & 255) > 220) return [240, 240, 240];
        if ((n & 255) < 24) return [0, 0, 0];
        if ((n & 7) === 0) return [50, 230, 60];
        return [10, 12, 10];
      }
      if (veil === 2) return eyeColor(x, y);
      var sun = state.world.sun;
      if (x > sun.x - sun.r - 1 && x < sun.x + sun.r + 1 && y > sun.y - sun.r - 1 && y < sun.y + sun.r + 1) {
        var face = sunPixel(x, y, sun);
        if (face) return face;
      }
      return [0x55, 0xff, 0xff];
    }

    function eyeColor(x, y) {
      var eyes = [
        { cx: 230, cy: 248 },
        { cx: 410, cy: 256 }
      ];
      var i;
      for (i = 0; i < eyes.length; i++) {
        var dx = x - eyes[i].cx;
        var dy = (y - eyes[i].cy) * 1.28;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < 62) {
          var ix = eyes[i].cx + (state.lookX - eyes[i].cx) * 0.1;
          var iy = eyes[i].cy + (state.lookY - eyes[i].cy) * 0.1;
          var pull = Math.hypot(ix - eyes[i].cx, iy - eyes[i].cy);
          if (pull > 16) {
            ix = eyes[i].cx + (ix - eyes[i].cx) * 16 / pull;
            iy = eyes[i].cy + (iy - eyes[i].cy) * 16 / pull;
          }
          var id = Math.hypot(x - ix, y - iy);
          if (id < 13) return [8, 16, 8];
          if (id < 30) return [36, 150, 62];
          if (Math.abs((y - eyes[i].cy) * 1.1) < 1.2 && d > 18 && d < 55) return [170, 30, 40];
          return [236, 232, 214];
        }
      }
      var n = hash(x, y, state.frame >> 2);
      if ((n & 31) === 0) return [160, 0, 40];
      if ((n & 15) === 0) return [30, 210, 50];
      return [8, 0, 18];
    }

    function sunPixel(x, y, sun) {
      var dx = x - sun.x;
      var dy = y - sun.y;
      if (dx * dx + dy * dy > sun.r * sun.r) return null;
      var angry = sun.mood > 0;
      var body = angry ? [255, 80, 70] : [255, 255, 85];
      var blink = angry && (state.frame % 48) < 8;
      if (!blink && dy > -6 && dy < -1 && (dx > -8 && dx < -4 || dx > 4 && dx < 8)) return [10, 10, 10];
      if (blink && dy > -3 && dy < -1 && (dx > -8 && dx < -3 || dx > 3 && dx < 8)) return [10, 10, 10];
      var curve = (dx * dx) / 8;
      // Screen y grows downward, so a smile is lowest in the middle.
      var smile = angry ? 3 + curve : 10 - curve;
      if (Math.abs(dy - smile) < 1.4 && dx > -7 && dx < 7) return [20, 20, 20];
      return body;
    }

    function writePixel(i) {
      var w = CGCity.W;
      var x = i % w;
      var y = (i / w) | 0;
      var rgb = skyOrHole(x, y, state.world.colors[i], state.world.veil[i]);
      var o = i * 4;
      var data = img.data;
      data[o] = rgb[0];
      data[o + 1] = rgb[1];
      data[o + 2] = rgb[2];
      data[o + 3] = 255;
    }

    function paintAll() {
      var colors = state.world.colors;
      var veil = state.world.veil;
      var i;
      state.animated = [];
      state.tracked = new Uint8Array(colors.length);
      for (i = 0; i < colors.length; i++) {
        writePixel(i);
        if (veil[i] === 1 || veil[i] === 2) {
          state.tracked[i] = 1;
          state.animated.push(i);
        }
      }
      state.dirtyAll = false;
    }

    function paintDirty() {
      if (state.dirtyAll || !state.tracked) {
        paintAll();
        return;
      }
      var list = state.animated;
      var i;
      for (i = 0; i < list.length; i++) writePixel(list[i]);
    }

    function repaintCircle(cx, cy, radius) {
      if (!state.tracked) {
        state.dirtyAll = true;
        return;
      }
      var r = Math.max(1, radius | 0);
      var y0 = Math.max(0, (cy - r) | 0);
      var y1 = Math.min(CGCity.H - 1, (cy + r) | 0);
      var x0 = Math.max(0, (cx - r) | 0);
      var x1 = Math.min(CGCity.W - 1, (cx + r) | 0);
      var rr = r * r;
      var veil = state.world.veil;
      var y, x, dx, dy, i;
      for (y = y0; y <= y1; y++) {
        dy = y - cy;
        for (x = x0; x <= x1; x++) {
          dx = x - cx;
          if (dx * dx + dy * dy > rr) continue;
          i = y * CGCity.W + x;
          writePixel(i);
          if ((veil[i] === 1 || veil[i] === 2) && !state.tracked[i]) {
            state.tracked[i] = 1;
            state.animated.push(i);
          }
        }
      }
    }

    function drawActors() {
      var world = state.world;
      var i, ape, rows;
      if (state.horror >= 1 && world.windows.length && ((state.frame / 24) | 0) % 2 === 0) {
        var win = world.windows[(state.frame / 12 | 0) % world.windows.length];
        bctx.fillStyle = "#f6f6f0";
        bctx.fillRect(win.x, win.y, 3, 5);
        bctx.fillStyle = "#111";
        bctx.fillRect(win.x + 1, win.y + 2, 1, 2);
      }
      for (i = 0; i < 2; i++) {
        ape = world.gorillas[i];
        rows = ape.pose === "throw" ? THROW : ape.pose === "cheer" ? CHEER : IDLE;
        blitApe(bctx, rows, ape.x, ape.y, ape.facing);
      }
      if (state.banana) {
        bctx.save();
        bctx.translate(state.banana.x, state.banana.y);
        bctx.rotate(Math.atan2(state.banana.vy, state.banana.vx));
        bctx.fillStyle = "#ffe14a";
        bctx.fillRect(-6, -2, 9, 4);
        bctx.fillStyle = "#6b4210";
        bctx.fillRect(3, -1, 2, 2);
        bctx.restore();
      }
      var b;
      for (b = 0; b < state.booms.length; b++) {
        var boom = state.booms[b];
        var p = boom.t / boom.max;
        bctx.fillStyle = p < 0.35 ? "#ffffff" : p < 0.7 ? "#ffff55" : "#ff5555";
        bctx.beginPath();
        bctx.arc(boom.x, boom.y, Math.max(2, boom.r * (0.35 + p)), 0, Math.PI * 2);
        bctx.fill();
      }
      label(bctx, "YOU " + state.score[0], 8, 6, 2, "#ffff55");
      var them = "THEM " + state.score[1];
      label(bctx, them, CGCity.W - 8 - textWidth(them, 2), 6, 2, "#ffff55");
      var wind = state.wind === 0 ? "CALM" : state.wind < 0 ? repeat("<", -state.wind) : repeat(">", state.wind);
      label(bctx, wind, (CGCity.W - textWidth(wind, 2)) / 2, 6, 2, "#ffff55");
      if (state.flash) {
        label(bctx, state.flash, (CGCity.W - textWidth(state.flash, 4)) / 2, 168, 4, "#ffffff");
      }
      if (state.phase === "banner" && state.winner != null) {
        var line1 = state.winner === 0 ? "LEFT APE" : "RIGHT APE";
        var line2 = "TAKES THE ROOF";
        bctx.fillStyle = "rgba(0,0,0,0.72)";
        bctx.fillRect(120, 150, 400, 78);
        label(bctx, line1, (CGCity.W - textWidth(line1, 3)) / 2, 162, 3, "#ffff55");
        label(bctx, line2, (CGCity.W - textWidth(line2, 2)) / 2, 192, 2, "#ffffff");
      }
    }

    function draw() {
      paintDirty();
      bctx.putImageData(img, 0, 0);
      drawActors();
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, CGCity.W, CGCity.H);
      if (state.tear > 0) {
        var slices = 10;
        var sh = CGCity.H / slices;
        var s;
        for (s = 0; s < slices; s++) {
          var off = (s % 2 === 0 ? 1 : -1) * state.tear * 4;
          ctx.drawImage(buf, 0, s * sh, CGCity.W, sh, off, s * sh, CGCity.W, sh);
        }
      } else {
        var ox = 0;
        if (state.shake) ox = (state.frame % 2 ? 1 : -1) * Math.min(6, state.shake);
        ctx.drawImage(buf, ox, 0);
      }
    }

    function frame(now) {
      if (!state.playing && state.tear === 0) return;
      if (!state.last) state.last = now;
      var dt = now - state.last;
      state.last = now;
      if (dt > 80) dt = 80;
      state.acc += dt;
      var steps = 0;
      while (state.acc >= 1000 / 60 && steps < 4) {
        tick();
        state.acc -= 1000 / 60;
        steps++;
      }
      draw();
      if (state.playing || state.tear > 0) state.raf = requestAnimationFrame(frame);
    }

    function run(constants, fresh) {
      state.constants = constants;
      if (fresh || state.winner != null || !state.matchLive) {
        state.score = [0, 0];
        state.throws = 0;
        state.horror = 0;
        state.crashedOnce = false;
        state.winner = null;
        state.needCity = true;
        state.world = null;
        state.dirtyAll = true;
        state.matchLive = true;
        state.grace = false;
        state.stolen = false;
      }
      if (state.needCity || !state.world) buildCity();
      state.turn = 0;
      state.playing = true;
      state.tear = 0;
      state.booms = [];
      state.banana = null;
      state.flash = "";
      state.last = 0;
      state.acc = 0;
      hooks.onPlay(true);
      startAim();
      cancelAnimationFrame(state.raf);
      state.raf = requestAnimationFrame(frame);
    }

    function stopToEditor(message) {
      state.playing = false;
      cancelAnimationFrame(state.raf);
      hooks.onPlay(false);
      hooks.onEditor(message);
    }

    form.addEventListener("submit", submit);
    angleEl.addEventListener("input", function () { angleEl.classList.remove("bad"); });
    velEl.addEventListener("input", function () { velEl.classList.remove("bad"); });

    return {
      run: run,
      submit: submit,
      isPlaying: function () { return state.playing; },
      breakOut: function () {
        if (!state.playing) return;
        stopToEditor("Shift+F5=Run");
      }
    };
  }

  function repeat(ch, n) {
    var s = "";
    var i;
    for (i = 0; i < n; i++) s += ch;
    return s;
  }

  return { create: create };
})();
