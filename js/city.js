"use strict";

var CGCity = (function () {
  var W = 640;
  var H = 400;

  // 0 is empty sky. Other indices are painted pixels.
  var PALETTE = [
    [0x55, 0xff, 0xff],
    [0xaa, 0x00, 0x00],
    [0xaa, 0x00, 0xaa],
    [0xaa, 0x55, 0x00],
    [0x00, 0x00, 0xaa],
    [0x55, 0x55, 0x55],
    [0xaa, 0xaa, 0xaa],
    [0x00, 0xaa, 0x00],
    [0xff, 0xff, 0xff],
    [0x55, 0x55, 0xff],
    [0xff, 0xff, 0x55],
    [0x00, 0x00, 0x55],
    [0x11, 0x11, 0x11]
  ];

  var BUILDING_COLORS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function paintRect(colors, x0, y0, w, h, color) {
    var x1 = Math.max(0, x0);
    var y1 = Math.max(0, y0);
    var x2 = Math.min(W, x0 + w);
    var y2 = Math.min(H, y0 + h);
    var y, x;
    for (y = y1; y < y2; y++) {
      var row = y * W;
      for (x = x1; x < x2; x++) colors[row + x] = color;
    }
  }

  function generate(seed) {
    var rng = mulberry32(seed || 1);
    var colors = new Uint8Array(W * H);
    var buildings = [];
    var windows = [];
    var x = 0;
    var guard = 0;
    while (x < W && guard < 40) {
      guard++;
      var bw = 64 + Math.floor(rng() * 22);
      if (x + bw > W) bw = W - x;
      if (bw < 28) break;
      var bh = 96 + Math.floor(rng() * 150);
      buildings.push({
        x: x,
        w: bw,
        h: bh,
        color: BUILDING_COLORS[Math.floor(rng() * BUILDING_COLORS.length)]
      });
      x += bw;
    }

    if (buildings.length < 3) {
      buildings = [
        { x: 0, w: 200, h: 180, color: 3 },
        { x: 200, w: 240, h: 140, color: 1 },
        { x: 440, w: 200, h: 170, color: 4 }
      ];
    }

    var left = buildings[0];
    var right = buildings[buildings.length - 1];
    left.h = 168 + Math.floor(rng() * 28);
    right.h = 160 + Math.floor(rng() * 36);
    left.color = 3;
    right.color = 4;

    var i;
    for (i = 1; i < buildings.length - 1; i++) {
      var cap = Math.max(left.h, right.h) + 36 + Math.floor(rng() * 70);
      if (rng() < 0.18) buildings[i].h = 70 + Math.floor(rng() * 40);
      else buildings[i].h = Math.min(buildings[i].h, cap);
    }

    for (i = 0; i < buildings.length; i++) {
      var b = buildings[i];
      var roof = H - b.h;
      b.y = roof;
      paintRect(colors, b.x, roof, b.w, b.h, b.color);
      paintRect(colors, b.x, roof, 2, b.h, 12);
      paintRect(colors, b.x, roof, b.w, 2, 12);
      var wx, wy;
      for (wy = roof + 8; wy < H - 8; wy += 12) {
        for (wx = b.x + 7; wx < b.x + b.w - 6; wx += 9) {
          var lit = rng() > 0.42;
          paintRect(colors, wx, wy, 3, 5, lit ? 10 : 11);
          if (lit) windows.push({ x: wx, y: wy });
        }
      }
      if (rng() < 0.22 && b.w > 40) {
        var ax = b.x + (b.w >> 1);
        paintRect(colors, ax, roof - 16, 1, 16, 12);
        paintRect(colors, ax - 4, roof - 16, 9, 1, 12);
      }
    }

    var spriteW = 60;
    var spriteH = 54;
    var gorillas = [
      placeApe(left, spriteW, spriteH, 1),
      placeApe(right, spriteW, spriteH, -1)
    ];

    var sun = {
      x: 220 + Math.floor(rng() * 200),
      y: 58 + Math.floor(rng() * 24),
      r: 18,
      mood: 0
    };
    if (Math.abs(sun.x - (gorillas[0].x + 20)) < 70) sun.x = 320;
    if (Math.abs(sun.x - (gorillas[1].x + 20)) < 70) sun.x = 300;

    return {
      w: W,
      h: H,
      colors: colors,
      veil: new Uint8Array(W * H),
      buildings: buildings,
      windows: windows,
      gorillas: gorillas,
      sun: sun,
      seed: seed >>> 0
    };
  }

  function placeApe(building, spriteW, spriteH, facing) {
    var x = building.x + Math.floor((building.w - spriteW) / 2);
    if (x < 2) x = 2;
    if (x + spriteW > W - 2) x = W - spriteW - 2;
    var y = building.y - spriteH;
    return {
      x: x,
      y: y,
      w: spriteW,
      h: spriteH,
      facing: facing,
      pose: "idle",
      homeX: x,
      homeY: y
    };
  }

  function solidAt(colors, x, y) {
    x = x | 0;
    y = y | 0;
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    return colors[y * W + x] !== 0;
  }

  function carve(colors, veil, cx, cy, radius, mode) {
    var r = Math.max(1, radius | 0);
    var y0 = Math.max(0, (cy - r) | 0);
    var y1 = Math.min(H - 1, (cy + r) | 0);
    var x0 = Math.max(0, (cx - r) | 0);
    var x1 = Math.min(W - 1, (cx + r) | 0);
    var rr = r * r;
    var y, x, n = 0;
    for (y = y0; y <= y1; y++) {
      var dy = y - cy;
      for (x = x0; x <= x1; x++) {
        var dx = x - cx;
        if (dx * dx + dy * dy > rr) continue;
        var i = y * W + x;
        if (colors[i] !== 0) {
          colors[i] = 0;
          veil[i] = mode;
          n++;
        }
      }
    }
    return n;
  }

  function supported(colors, ape) {
    var y = (ape.y + ape.h) | 0;
    if (y < 0) return false;
    if (y >= H) return false;
    var x0 = (ape.x + 8) | 0;
    var x1 = (ape.x + ape.w - 8) | 0;
    var x;
    for (x = x0; x <= x1; x++) {
      if (solidAt(colors, x, y) || solidAt(colors, x, y + 1)) return true;
    }
    return false;
  }

function hand(ape) {
  if (ape.facing > 0) return { x: ape.x + ape.w - 12, y: ape.y + 30 };
  return { x: ape.x + 12, y: ape.y + 30 };
}

  function bodyBox(ape, pad) {
    var p = pad || 0;
    return { x: ape.x - p, y: ape.y - p, w: ape.w + p * 2, h: ape.h + p * 2 };
  }

  var api = {
    W: W,
    H: H,
    PALETTE: PALETTE,
    generate: generate,
    solidAt: solidAt,
    carve: carve,
    supported: supported,
    hand: hand,
    bodyBox: bodyBox,
    mulberry32: mulberry32
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  return api;
})();
