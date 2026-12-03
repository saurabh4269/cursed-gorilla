"use strict";

// Original listing. This is not Microsoft's GORILLA.BAS.
var CGListing = (function () {
  var ORIGINAL = [
    "1000 ' GORILLA.BAS",
    "1010 ' Two apes. One skyline. Throw by angle and speed.",
    "1020 '",
    "1030 CONST GRAVITY# = 0.300",
    "1040 CONST WIND# = FREE",
    "1050 CONST MANNERS = 1",
    "1060 CONST FUSE = 22",
    "1070 CONST SKY = 1",
    "1080 '",
    "1090 DECLARE SUB Skyline ()",
    "1100 DECLARE SUB Hurl (side, angle, speed)",
    "1110 '",
    "1120 SUB Main",
    "1130   RANDOMIZE TIMER",
    "1140   CALL Skyline",
    "1150   DO",
    "1160     CALL Hurl(1, angle, speed)",
    "1170     IF MANNERS = 1 THEN WAIT",
    "1180     CALL Hurl(2, angle, speed)",
    "1190   LOOP UNTIL won",
    "1200 END SUB",
    "1210 '",
    "1220 SUB Hurl (side, angle, speed)",
    "1230   ' The banana believes GRAVITY# the moment it leaves the hand.",
    "1240   ' FUSE is the width of the hole it keeps.",
    "1250 END SUB",
    "1260 '",
    "1270 SUB Skyline",
    "1280   ' While SKY = 1 the windows are only windows.",
    "1290   ' The sun is only a sun.",
    "1300 END SUB",
    "1310 '",
    "1320 END",
    ""
  ].join("\n");

  var CONST_OPS = [
    { re: /CONST\s+GRAVITY#\s*=\s*[0-9]*\.?[0-9]+/i, to: "CONST GRAVITY# = 0.480" },
    { re: /CONST\s+MANNERS\s*=\s*-?\d+/i, to: "CONST MANNERS = 0" },
    { re: /CONST\s+SKY\s*=\s*-?\d+/i, to: "CONST SKY = 0" }
  ];

  var SUN_FROM = "The sun is only a sun.";
  var SUN_TO = "The sun has been watching the whole time.";
  var HOLE_LINE = "1284 ' The holes are not holes.";

  function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  }

  function parseListing(src) {
    var errors = [];
    var gravity = null;
    var fuse = null;
    var manners = 1;
    var sky = 1;
    var wind = null;

    var g = /CONST\s+GRAVITY#\s*=\s*([0-9]*\.?[0-9]+)/i.exec(src);
    var f = /CONST\s+FUSE\s*=\s*([0-9]*\.?[0-9]+)/i.exec(src);
    var m = /CONST\s+MANNERS\s*=\s*(-?\d+)/i.exec(src);
    var s = /CONST\s+SKY\s*=\s*(-?\d+)/i.exec(src);
    var w = /CONST\s+WIND#\s*=\s*([A-Za-z0-9.+-]+)/i.exec(src);

    if (!g) errors.push("GRAVITY#");
    else gravity = clamp(parseFloat(g[1]), 0.05, 1.2);

    if (!f) errors.push("FUSE");
    else fuse = clamp(parseFloat(f[1]), 8, 64);

    if (!m) errors.push("MANNERS");
    else manners = parseInt(m[1], 10) === 0 ? 0 : 1;

    if (!s) errors.push("SKY");
    else sky = parseInt(s[1], 10) === 0 ? 0 : 1;

    if (!w) errors.push("WIND#");
    else if (w[1].toUpperCase() !== "FREE") {
      var wv = parseFloat(w[1]);
      if (isNaN(wv)) errors.push("WIND#");
      else wind = clamp(wv, -12, 12);
    }

    return {
      gravity: gravity,
      fuse: fuse,
      manners: manners,
      sky: sky,
      wind: wind,
      errors: errors
    };
  }

  // Flip one character so a same-length number stays a number.
  function morphSpan(from, to) {
    if (from === to) return from;
    var n = Math.min(from.length, to.length);
    var i;
    for (i = 0; i < n; i++) {
      if (from.charAt(i) !== to.charAt(i)) {
        return from.slice(0, i) + to.charAt(i) + from.slice(i + 1);
      }
    }
    if (to.length > from.length) return from + to.charAt(from.length);
    return from.slice(0, -1);
  }

  // Delete back to the shared prefix, then type the rest.
  function retype(from, to) {
    if (from === to) return from;
    var i = 0;
    var n = Math.min(from.length, to.length);
    while (i < n && from.charAt(i) === to.charAt(i)) i++;
    if (from.length > i) return from.slice(0, -1);
    return from + to.charAt(from.length);
  }

  function replaceMatch(text, match, next) {
    return text.slice(0, match.index) + next + text.slice(match.index + match[0].length);
  }

  function hauntStep(text) {
    var i;
    for (i = 0; i < CONST_OPS.length; i++) {
      var op = CONST_OPS[i];
      var found = op.re.exec(text);
      if (!found) {
        var inserted = insertMissingConst(text, op.to);
        if (inserted !== text) return inserted;
        continue;
      }
      if (found[0] !== op.to) return replaceMatch(text, found, morphSpan(found[0], op.to));
    }

    var sun = new RegExp(SUN_FROM.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).exec(text);
    if (sun) return replaceMatch(text, sun, retype(sun[0], SUN_TO));

    if (text.indexOf(SUN_TO) === -1 && text.indexOf("The sun") !== -1) {
      var partial = /The sun[^\n]*/.exec(text);
      if (partial && partial[0] !== SUN_TO) {
        return replaceMatch(text, partial, retype(partial[0], SUN_TO));
      }
    }

    if (text.indexOf("The holes are not holes") === -1) {
      return insertHoleLine(text);
    }
    return text;
  }

  function insertMissingConst(text, line) {
    var at = text.indexOf("\n1090 ");
    if (at === -1) at = text.indexOf("\nDECLARE ");
    if (at === -1) return text + "\n" + line.charAt(0);
    var chunk = "\n" + line;
    var have = 0;
    while (have < chunk.length && text.charAt(at + have) === chunk.charAt(have)) have++;
    if (have >= chunk.length) return text;
    return text.slice(0, at) + chunk.slice(0, have + 1) + text.slice(at + have);
  }

  function insertHoleLine(text) {
    var anchor = /windows are only windows\.\n/.exec(text);
    if (!anchor) {
      if (text.charAt(text.length - 1) !== "\n") return text + "\n";
      var extra = HOLE_LINE;
      var tail = text.slice(text.lastIndexOf("\n") + 1);
      if (extra.indexOf(tail) === 0 && tail.length < extra.length) {
        return text + extra.charAt(tail.length);
      }
      return text + extra.charAt(0);
    }
    var at = anchor.index + anchor[0].length;
    var rest = text.slice(at);
    var nl = rest.indexOf("\n");
    var current = nl === -1 ? rest : rest.slice(0, nl);
    if (current.indexOf("1290") === 0 || current.indexOf("' The sun") === 0 || current.indexOf("END SUB") !== -1) {
      return text.slice(0, at) + "\n" + text.slice(at);
    }
    var next = retype(current, HOLE_LINE);
    return text.slice(0, at) + next + text.slice(at + current.length);
  }

  function isHaunted(text) {
    var parsed = parseListing(text);
    return parsed.manners === 0 || parsed.sky === 0 || (parsed.gravity !== null && parsed.gravity > 0.4);
  }

  var api = {
    ORIGINAL: ORIGINAL,
    parseListing: parseListing,
    morphSpan: morphSpan,
    retype: retype,
    hauntStep: hauntStep,
    isHaunted: isHaunted,
    SUN_TO: SUN_TO,
    HOLE_LINE: HOLE_LINE
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  return api;
})();
