/* audio.js — every sound is synthesised here, nothing to download.
   Tiles landing play the next note of the local scale, so a good chain sounds like a little melody.
   Plucked strings (Karplus–Strong), goblet drum (doum, tek), ceramic clinks. */
(function (root) {
  'use strict';
  const MODES = {
    hijaz: [0, 1, 4, 5, 7, 8, 10], minor: [0, 2, 3, 5, 7, 8, 11], major: [0, 2, 4, 5, 7, 9, 10], desert: [0, 3, 5, 7, 10], gourara: [0, 2, 5, 7, 9]
  };
  /* one mood per stop: root note (MIDI), scale, tempo, rhythm over 12 half-beats (D doum, t tek, k soft tek) */
  const MOODS = {
    algiers: [62, 'hijaz', 104, 'D..t.kD.k.t.'], oran: [60, 'minor', 112, 'D.kt.kD.Dt.k'], tlemcen: [62, 'major', 92, 'D..t..k.D.t.'], kabylia: [64, 'minor', 116, 'D.tD.tk.tD.t'], bejaia: [59, 'major', 100, 'D..t.k.kD.t.'],
    constantine: [57, 'hijaz', 96, 'D..k.tD..t.k'], timgad: [62, 'minor', 98, 'D.k.t.D.k.t.'], ghardaia: [60, 'hijaz', 106, 'D.kt..D.kt.k'], timimoun: [57, 'gourara', 90, 'D..D..t.kt.k'], djanet: [55, 'desert', 86, 'D....tD...t.']
  };

  class Audio {
    constructor() { this.on = true; this.musicOn = true; this.ctx = null; this.mood = MOODS.algiers; this.step = 0; this.lastLand = -1; this.lastThrow = -1; this.cache = {}; this.playing = false; }

    /* browsers only allow sound after a touch */
    wake() {
      if (!this.ctx) {
        const C = root.AudioContext || root.webkitAudioContext; if (!C) return;
        try { this.ctx = new C(); } catch (e) { return; }
        this.build(this.ctx);
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});      /* iPhones also say "interrupted" after a call */
      if (this.musicOn) this.startMusic();
    }
    build(ctx) {
      this.ctx = ctx; this.cache = {};
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .18;
      this.out = ctx.createGain(); this.out.gain.value = .85; this.out.connect(comp); comp.connect(ctx.destination);
      this.fx = ctx.createGain(); this.fx.gain.value = 1; this.fx.connect(this.out);
      this.mus = ctx.createGain(); this.mus.gain.value = .5; this.mus.connect(this.out);
      /* a small courtyard */
      const n = Math.floor(ctx.sampleRate * .9), ir = ctx.createBuffer(2, n, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2) * (i < 500 ? i / 500 : 1); }
      this.room = ctx.createConvolver(); this.room.buffer = ir; const wet = ctx.createGain(); wet.gain.value = .16; this.room.connect(wet); wet.connect(this.out);
      const nb = ctx.createBuffer(1, ctx.sampleRate * .5, ctx.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noise = nb;
    }
    setMood(id) { this.mood = MOODS[id] || MOODS.algiers; this.step = 0; }
    note(k) { const s = MODES[this.mood[1]], o = Math.floor(k / s.length); return this.mood[0] + o * 12 + s[((k % s.length) + s.length) % s.length]; }

    string(midi) {
      if (this.cache[midi]) return this.cache[midi];
      /* loop of M + d + w samples: M whole, d by interpolation, w from the softening filter, so the pitch is exact */
      const sr = this.ctx.sampleRate, f = 440 * Math.pow(2, (midi - 69) / 12), N = sr / f, w = midi > 72 ? .3 : .5, M = Math.floor(N - w - .02), d = N - w - M, len = Math.floor(sr * 1.5);
      const b = this.ctx.createBuffer(1, len, sr), o = b.getChannelData(0), damp = Math.pow(.001, 1 / (f * (midi > 74 ? 1.2 : 1.7)));
      let lp = 0; for (let i = 0; i < M; i++) { lp += ((Math.random() * 2 - 1) - lp) * .55; o[i] = lp; }
      const pk = Math.floor(M * .18); for (let i = M - 1; i >= pk; i--) o[i] -= o[i - pk] * .85;   /* picked near the bridge */
      for (let i = M; i < len; i++) { const s0 = o[i - M], s1 = i > M ? o[i - M - 1] : 0, s2 = i > M + 1 ? o[i - M - 2] : 0; o[i] += damp * ((1 - w) * (s0 * (1 - d) + s1 * d) + w * (s1 * (1 - d) + s2 * d)); }
      /* same loudness for every string, soft limit on the attack */
      let e = 0; const q = Math.floor(sr * .15), fade = Math.floor(sr * .2); for (let i = 0; i < q; i++) e += o[i] * o[i];
      const k = .26 / Math.sqrt(e / q); for (let i = 0; i < len; i++) { o[i] = Math.tanh(o[i] * k); if (i > len - fade) o[i] *= (len - i) / fade; }
      return this.cache[midi] = b;
    }
    play(buffer, t, gain, bus, rate, room) {
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = buffer; if (rate) s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); g.connect(bus); if (room) g.connect(this.room); s.start(t); return s;
    }
    pluck(k, t, gain, bus) { this.play(this.string(this.note(k)), t, gain, bus || this.fx, 1, true); }
    tone(type, f0, f1, t, dur, gain, bus) {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(bus || this.fx); o.start(t); o.stop(t + dur + .03);
    }
    hiss(t, dur, freq, q, gain, bus) {
      const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
      g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(bus || this.fx); s.start(t, Math.random() * .3, dur + .05);
    }
    doum(t, g, bus) { this.tone('sine', 150, 72, t, .28, g, bus); this.hiss(t, .03, 900, 1, g * .35, bus); }
    tek(t, g, bus) { this.tone('triangle', 620, 420, t, .05, g * .6, bus); this.hiss(t, .055, 3400, 1.2, g, bus); }
    clink(t, g) { const f = 2300 + Math.random() * 900; this.tone('sine', f, f * .985, t, .09, g); this.tone('sine', f * 1.52, f * 1.5, t, .05, g * .5); this.hiss(t, .018, 5200, .8, g * .8); }

    sfx(name, v) {
      if (!this.on || !this.ctx || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime + .002;
      switch (name) {
        case 'tap': this.tone('sine', 520, 700, t, .06, .12); break;
        case 'hop': this.tone('triangle', 330, 720, t, .11, .16); break;
        case 'sit': this.doum(t, .22); break;
        case 'throw': if (t - this.lastThrow < .045) return; this.lastThrow = t; this.hiss(t, .05, 1700, .8, .05); break;
        case 'land': if (t - this.lastLand < .042) return; this.lastLand = t; this.clink(t, .08); this.pluck(Math.floor(this.climb = Math.min(15, (this.climb === undefined || t - this.lastRun > .5 ? 0 : this.climb + .5))), t, .42); this.lastRun = t; break;
        case 'leave': this.tek(t, .16); this.pluck(7 + (v || 1), t + .02, .24); this.pluck(9 + (v || 1), t + .09, .22); break;
        case 'bad': this.tone('triangle', 190, 150, t, .10, .22); this.tone('triangle', 160, 120, t + .11, .14, .22); break;
        case 'danger': this.doum(t, .34); this.doum(t + .16, .34); break;
        case 'win': [0, 2, 4, 7, 6, 7, 9, 11, 14].forEach((k, i) => this.pluck(k, t + i * .085, .36)); [0, .17, .255, .34, .51, .595, .68].forEach((d, i) => (i % 3 ? this.tek(t + d, .2) : this.doum(t + d, .4))); break;
        case 'lose': [4, 3, 1, 0].forEach((k, i) => this.pluck(k, t + i * .17, .34)); this.doum(t + .7, .3); break;
        case 'right': [4, 7, 11].forEach((k, i) => this.pluck(k, t + i * .07, .34)); this.clink(t + .2, .06); break;
        case 'wrong': this.pluck(3, t, .3); this.pluck(1, t + .13, .3); break;
        case 'date': for (let i = 0; i < 3; i++) this.clink(t + i * .07, .07); break;
        case 'stamp': this.doum(t, .8); this.hiss(t, .09, 420, .7, .5); break;
        case 'card': this.hiss(t, .16, 2400, .5, .09); this.pluck(7, t + .05, .2); break;
        case 'glaze': this.pluck(9, t, .2); this.pluck(12, t + .06, .2); break;
        case 'power': [0, 4, 7, 9, 11, 14].forEach((k, i) => this.pluck(k, t + i * .05, .28)); break;
      }
    }

    /* ── Music: a drum pattern, a bass string, a few notes that change every bar ── */
    startMusic() { if (this.playing || !this.ctx) return; this.playing = true; this.next = this.ctx.currentTime + .1; this.timer = setInterval(() => this.feed(), 90); }
    stopMusic() { this.playing = false; clearInterval(this.timer); }
    feed() {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (this.next < this.ctx.currentTime) this.next = this.ctx.currentTime + .05;
      while (this.next < this.ctx.currentTime + .28) { this.beat(this.next, this.step++); this.next += 60 / this.mood[2] / 2; }
    }
    beat(t, s) {
      const i = s % 12, bar = Math.floor(s / 12), c = this.mood[3][i], b = this.mus;
      if (c === 'D') this.doum(t, .55, b); else if (c === 't') this.tek(t, .20, b); else if (c === 'k') this.tek(t, .09, b);
      if (i === 0 || i === 6) this.play(this.string(this.note([0, 0, 3, 4][bar % 4]) - 12), t, i ? .34 : .46, b, 1, true);
      if (bar % 8 >= 2) {
        const R = x => { const q = Math.sin((bar % 16) * 57.3 + i * 12.9 + x * 7.1) * 43758.5; return q - Math.floor(q); };
        if ([0, 3, 4, 6, 9, 10].includes(i) && R(1) < .62) { const goal = [4, 7, 5, 3, 8, 6, 4, 2][bar % 8]; this.pluck(Math.max(0, goal + Math.round((R(2) - .5) * 4)), t, .22 + R(3) * .1, b); }
      }
    }
    setOn(v) { this.on = v; }
    setMusic(v) { this.musicOn = v; if (v) this.wake(); else this.stopMusic(); }
    hush(v) { if (this.ctx) (v ? this.ctx.suspend() : this.ctx.resume()).catch(() => {}); }
  }
  root.ZAudio = { Audio, MOODS, MODES };
})(typeof globalThis !== 'undefined' ? globalThis : window);
