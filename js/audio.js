"use strict";

var CGAudio = (function () {
  function create() {
    var ctx = null;
    var muted = false;

    function ac() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) ctx = new AC();
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    }

    function env(freq, dur, type, gain, slide) {
      if (muted) return;
      var a = ac();
      if (!a) return;
      var o = a.createOscillator();
      var g = a.createGain();
      o.type = type || "square";
      o.frequency.setValueAtTime(freq, a.currentTime);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), a.currentTime + dur);
      g.gain.setValueAtTime(gain, a.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
      o.connect(g);
      g.connect(a.destination);
      o.start();
      o.stop(a.currentTime + dur + 0.02);
    }

    function noise(dur, gain) {
      if (muted) return;
      var a = ac();
      if (!a) return;
      var n = Math.floor(a.sampleRate * dur);
      var buf = a.createBuffer(1, n, a.sampleRate);
      var data = buf.getChannelData(0);
      var i;
      for (i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
      var src = a.createBufferSource();
      var g = a.createGain();
      var filter = a.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 900;
      src.buffer = buf;
      g.gain.setValueAtTime(gain, a.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(a.destination);
      src.start();
    }

    return {
      key: function () { env(740, 0.018, "square", 0.025); },
      throw: function () { env(220, 0.18, "square", 0.05, 0.45); },
      boom: function () { noise(0.28, 0.18); env(90, 0.2, "square", 0.06, 0.4); },
      sun: function () { env(520, 0.12, "square", 0.04, 1.4); },
      crash: function () { env(70, 0.45, "square", 0.07, 0.5); noise(0.2, 0.08); },
      win: function () {
        env(523, 0.12, "square", 0.05);
        setTimeout(function () { env(659, 0.12, "square", 0.05); }, 130);
        setTimeout(function () { env(784, 0.22, "square", 0.05); }, 260);
      },
      deny: function () { env(110, 0.12, "square", 0.04); },
      toggle: function () {
        muted = !muted;
        if (!muted) env(660, 0.06, "square", 0.04);
        return !muted;
      },
      isOn: function () { return !muted; }
    };
  }

  return { create: create };
})();
