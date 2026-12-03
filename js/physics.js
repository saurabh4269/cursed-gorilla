"use strict";

var CGPhysics = (function () {
  var SCALE = 0.15;
  var WIND_PULL = 0.0045;

  function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  }

  function shotVector(angleDeg, speed, facing) {
    var a = angleDeg * Math.PI / 180;
    var dir = facing < 0 ? -1 : 1;
    return {
      vx: Math.cos(a) * speed * SCALE * dir,
      vy: -Math.sin(a) * speed * SCALE
    };
  }

  function inRect(x, y, r) {
    return x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
  }

  function fly(opts) {
    var x = opts.x;
    var y = opts.y;
    var vx = opts.vx;
    var vy = opts.vy;
    var gravity = opts.gravity;
    var wind = opts.wind || 0;
    var width = opts.width;
    var height = opts.height;
    var solid = opts.solid;
    var target = opts.target || null;
    var self = opts.self || null;
    var arming = opts.arming == null ? 8 : opts.arming;
    var maxSteps = opts.maxSteps || 720;
    var sun = opts.sun || null;
    var sunUsed = false;
    var step;

    for (step = 0; step < maxSteps; step++) {
      x += vx;
      y += vy;
      vy += gravity;
      vx += wind * WIND_PULL;

      if (x < -20 || x >= width + 20 || y >= height) {
        return { result: "out", x: x, y: y, steps: step, sunUsed: sunUsed };
      }

      if (step >= arming && sun && !sunUsed && y >= 0) {
        var dx = x - sun.x;
        var dy = y - sun.y;
        if (dx * dx + dy * dy <= (sun.r + 2) * (sun.r + 2)) {
          sunUsed = true;
          vy += Math.abs(vy) * 0.35 + 1.4;
          vx *= 0.72;
          continue;
        }
      }

      if (step >= arming && y >= 0 && target && inRect(x, y, target)) {
        return { result: "hit", x: x, y: y, steps: step, sunUsed: sunUsed };
      }
      if (step >= arming && y >= 0 && self && inRect(x, y, self)) {
        return { result: "self", x: x, y: y, steps: step, sunUsed: sunUsed };
      }
      if (step >= arming && y >= 0 && solid && solid(x, y)) {
        return { result: "building", x: x, y: y, steps: step, sunUsed: sunUsed };
      }
    }
    return { result: "timeout", x: x, y: y, steps: maxSteps, sunUsed: sunUsed };
  }

  function search(opts, prefer) {
    var best = null;
    var angle;
    var speed;
    for (angle = 42; angle <= 84; angle += 2) {
      for (speed = 42; speed <= 148; speed += 3) {
        var v = shotVector(angle, speed, opts.facing);
        var shot = fly({
          x: opts.origin.x,
          y: opts.origin.y,
          vx: v.vx,
          vy: v.vy,
          gravity: opts.gravity,
          wind: opts.wind,
          width: opts.width,
          height: opts.height,
          solid: opts.solid,
          target: prefer === "hit" ? opts.target : null,
          self: null,
          sun: opts.sun,
          arming: 8
        });
        var rank = rankShot(shot, opts, prefer, angle);
        if (rank == null) continue;
        if (!best || rank < best.rank) {
          best = { rank: rank, angle: angle, speed: speed, shot: shot };
        }
      }
    }
    if (!best) return null;
    return { angle: best.angle, speed: best.speed, result: best.shot.result, x: best.shot.x, y: best.shot.y };
  }

  function rankShot(shot, opts, prefer, angle) {
    var target = opts.target;
    var facing = opts.facing < 0 ? -1 : 1;
    var goal = target.x + target.w * 0.5;
    if (prefer === "hit") {
      if (shot.result !== "hit") return null;
      return Math.abs(angle - 64);
    }
    if (shot.result === "hit" || shot.result === "self" || shot.result === "timeout") return null;
    var ix = shot.x;
    var gap = facing > 0 ? goal - ix : ix - goal;
    if (gap < 18 || gap > 150) return null;
    var buildingBonus = shot.result === "building" ? 0 : 40;
    return buildingBonus + Math.abs(gap - 62) + Math.abs(angle - 60) * 0.15;
  }

  function suggest(opts) {
    return search(opts, "short");
  }

  function bestHit(opts) {
    return search(opts, "hit");
  }

  var api = {
    SCALE: SCALE,
    WIND_PULL: WIND_PULL,
    clamp: clamp,
    shotVector: shotVector,
    inRect: inRect,
    fly: fly,
    suggest: suggest,
    bestHit: bestHit
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  return api;
})();
