"use strict";

var test = require("node:test");
var assert = require("node:assert/strict");
var listing = require("../js/listing.js");
var physics = require("../js/physics.js");
var city = require("../js/city.js");

function field(gravity) {
  return {
    origin: { x: 70, y: 210 },
    target: { x: 540, y: 200, w: 40, h: 40 },
    facing: 1,
    gravity: gravity,
    wind: 0,
    width: 640,
    height: 400,
    solid: function (x, y) {
      return y >= 390;
    },
    sun: null
  };
}

test("listing parses the original constants", function () {
  var parsed = listing.parseListing(listing.ORIGINAL);
  assert.deepEqual(parsed.errors, []);
  assert.equal(parsed.gravity, 0.3);
  assert.equal(parsed.fuse, 22);
  assert.equal(parsed.manners, 1);
  assert.equal(parsed.sky, 1);
  assert.equal(parsed.wind, null);
});

test("locked wind and broken constants", function () {
  var src = listing.ORIGINAL
    .replace("CONST WIND# = FREE", "CONST WIND# = -4")
    .replace("CONST MANNERS = 1", "CONST MANNERS = 0")
    .replace("CONST SKY = 1", "CONST SKY = 0");
  var parsed = listing.parseListing(src);
  assert.equal(parsed.wind, -4);
  assert.equal(parsed.manners, 0);
  assert.equal(parsed.sky, 0);
  var broken = src.replace(/CONST GRAVITY#[^\n]+/, "' no gravity");
  assert.ok(listing.parseListing(broken).errors.indexOf("GRAVITY#") !== -1);
});

test("haunt keeps gravity readable and reaches the cursed listing", function () {
  var text = listing.ORIGINAL;
  var i;
  var saw = false;
  for (i = 0; i < 800; i++) {
    var next = listing.hauntStep(text);
    if (next === text) break;
    text = next;
    var parsed = listing.parseListing(text);
    if (parsed.gravity == null) continue;
    assert.ok(parsed.errors.indexOf("GRAVITY#") === -1);
    saw = true;
  }
  assert.ok(saw);
  var done = listing.parseListing(text);
  assert.equal(done.gravity, 0.48);
  assert.equal(done.manners, 0);
  assert.equal(done.sky, 0);
  assert.ok(text.indexOf("The holes are not holes") !== -1);
  assert.ok(text.indexOf(listing.SUN_TO) !== -1);
  assert.equal(listing.hauntStep(text), text);
});

test("open-air solver can hit and can also lay up short", function () {
  var hit = physics.bestHit(field(0.3));
  assert.ok(hit, "expected a hitting angle");
  assert.equal(hit.result, "hit");
  var layup = physics.suggest(field(0.3));
  assert.ok(layup, "expected a short shot");
  assert.notEqual(layup.result, "hit");
  assert.ok(layup.x < 540);
});

test("generated skylines are solvable for both apes", function () {
  var seed;
  for (seed = 1; seed <= 8; seed++) {
    var world = city.generate(seed);
    [0, 1].forEach(function (side) {
      var ape = world.gorillas[side];
      var other = world.gorillas[side ^ 1];
      var origin = city.hand(ape);
      var shot = physics.bestHit({
        origin: origin,
        target: city.bodyBox(other, 2),
        facing: ape.facing,
        gravity: 0.3,
        wind: 0,
        width: world.w,
        height: world.h,
        solid: function (x, y) { return city.solidAt(world.colors, x, y); },
        sun: world.sun
      });
      assert.ok(shot, "seed " + seed + " side " + side + " has no shot");
      assert.equal(shot.result, "hit");
    });
  }
});

test("carve only removes building pixels and marks the veil", function () {
  var world = city.generate(3);
  var n = city.carve(world.colors, world.veil, 80, world.gorillas[0].y + 50, 16, 2);
  assert.ok(n > 10);
  var veilCount = 0;
  var i;
  for (i = 0; i < world.veil.length; i++) if (world.veil[i] === 2) veilCount++;
  assert.equal(veilCount, n);
});
