(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof root !== "undefined") root.CGSprites = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const SCALE = 2;
  const INK = {
    K: "#000000",
    B: "#aa5500",
    D: "#6e3700",
    W: "#ffffee",
    P: "#140c08",
    Y: "#ffff55",
  };

  function pad(rows) {
    const w = Math.max(...rows.map((r) => r.length));
    return rows.map((r) => r.padEnd(w, ".").slice(0, w));
  }

  const idle = pad([
    ".....KKKK...........",
    "...KKBBBBKK.........",
    "..KBBBBBBBBK........",
    "..KBBWBBWBBK........",
    "..KBBPBBPBBK........",
    "..KBBBBBBBBK........",
    "..KBDDDBDDDK........",
    "...KKBBBBKK.........",
    "..KBBBBBBBBK........",
    ".KBBBBBBBBBBK..YY...",
    ".KBBBBBBBBBBK.YY....",
    "..KBBBBBBBBBKYY.....",
    "...KBBBBBBBBK.......",
    "....KKBBBBKK........",
    "......KBBK..........",
    ".....KBBBKK.........",
    ".....KBB.KK.........",
    ".....KK..KK.........",
  ]);

  const toss = pad([
    ".....KKKK....YY.....",
    "...KKBBBBKK.YY......",
    "..KBBBBBBBBK........",
    "..KBBWBBWBBK........",
    "..KBBPBBPBBK...K....",
    "..KBBBBBBBBK..K.....",
    "..KBDDDBDDDKK.......",
    "...KKBBBBKK.........",
    "..KBBBBBBBBK........",
    ".KBBBBBBBBBBK.......",
    ".KBBBBBBBBBBK.......",
    "..KBBBBBBBBBK.......",
    "...KBBBBBBBBK.......",
    "....KKBBBBKK........",
    "......KBBK..........",
    ".....KBBBKK.........",
    ".....KBB.KK.........",
    ".....KK..KK.........",
  ]);

  const win = pad([
    "YY...KKKK....YY.....",
    ".YYKKBBBBKK.YY......",
    "..KBBBBBBBBK........",
    ".KKBBWBBWBBKK.......",
    "K.KBBPBBPBBK.K......",
    "..KBBBBBBBBK........",
    "..KBDDDBDDDK........",
    "...KKBBBBKK.........",
    "..KBBBBBBBBK........",
    ".KBBBBBBBBBBK.......",
    ".KBBBBBBBBBBK.......",
    "..KBBBBBBBBBK.......",
    "...KBBBBBBBBK.......",
    "....KKBBBBKK........",
    "......KBBK..........",
    ".....KBBBKK.........",
    ".....KBB.KK.........",
    ".....KK..KK.........",
  ]);

  const frames = { idle, toss, win };
  const width = idle[0].length * SCALE;
  const height = idle.length * SCALE;

  function mirror(rows) {
    return rows.map((r) => r.split("").reverse().join(""));
  }

  function draw(ctx, name, x, y, facing, rot) {
    const rows = facing >= 0 ? frames[name] : mirror(frames[name]);
    ctx.save();
    if (rot) {
      ctx.translate(x + width / 2, y + height / 2);
      ctx.rotate(rot);
      ctx.translate(-width / 2, -height / 2);
    } else {
      ctx.translate(x, y);
    }
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const color = INK[row[i]];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(i * SCALE, j * SCALE, SCALE, SCALE);
      }
    }
    ctx.restore();
  }

  return { SCALE, frames, width, height, draw };
});
