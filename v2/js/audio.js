/* audio.js — the music is one soft piece per stop (music/, see `music` in content.js, written by tools/make-music.py); the effects are synthesised here.
   Without a piece a stop has no melody, only the sound of its sea or wind. */
(function (root) {
  'use strict';
  const SCALE = [0, 2, 3, 5, 7, 8, 10], ROOT = 62, FEN = { y: 0, o: 1, r: 2, g: 3, b: 4, w: 5, k: -1 };

  class Audio {
    constructor() { this.on = true; this.musicOn = true; this.ctx = null; this.stop = ''; this.tracks = {}; this.lastLand = -1; this.lastThrow = -1; this.cache = {}; this.playing = false; }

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
      this.mus = ctx.createGain(); this.mus.gain.value = .8; this.mus.connect(this.out);
      /* a small courtyard */
      const n = Math.floor(ctx.sampleRate * .9), ir = ctx.createBuffer(2, n, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2) * (i < 500 ? i / 500 : 1); }
      this.room = ctx.createConvolver(); this.room.buffer = ir; const wet = ctx.createGain(); wet.gain.value = .16; this.room.connect(wet); wet.connect(this.out);
      const nb = ctx.createBuffer(1, ctx.sampleRate * .5, ctx.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noise = nb;
    }
    setTracks(t) { this.tracks = t; }
    setMood(id) { if (id === this.stop) return; this.stop = id; if (this.playing) { this.stopMusic(); this.startMusic(); } }
    note(k) { const s = SCALE, o = Math.floor(k / s.length); return ROOT + o * 12 + s[((k % s.length) + s.length) % s.length]; }

    /* a steel string: warm, short, plucked away from the bridge (a long bright ring sounds like a koto) */
    string(midi) {
      if (this.cache[midi]) return this.cache[midi];
      /* loop of M + d + w samples: M whole, d by interpolation, w from the softening filter, so the pitch is exact */
      const sr = this.ctx.sampleRate, f = 440 * Math.pow(2, (midi - 69) / 12), N = sr / f, w = midi > 72 ? .3 : .5, M = Math.floor(N - w - .02), d = N - w - M, len = Math.floor(sr * 1.5);
      const b = this.ctx.createBuffer(1, len, sr), o = b.getChannelData(0), damp = Math.pow(.001, 1 / (f * (midi > 74 ? .55 : midi > 57 ? .85 : 1.3)));
      let lp = 0; for (let i = 0; i < M; i++) { lp += ((Math.random() * 2 - 1) - lp) * .62; o[i] = lp; }
      const pk = Math.floor(M * .31); for (let i = M - 1; i >= pk; i--) o[i] -= o[i - pk] * .85;   /* picked near the bridge */
      for (let i = M; i < len; i++) { const s0 = o[i - M], s1 = i > M ? o[i - M - 1] : 0, s2 = i > M + 1 ? o[i - M - 2] : 0; o[i] += damp * ((1 - w) * (s0 * (1 - d) + s1 * d) + w * (s1 * (1 - d) + s2 * d)); }
      /* same loudness for every string, soft limit on the attack */
      let e = 0; const q = Math.floor(sr * .15), fade = Math.floor(sr * .2); for (let i = 0; i < q; i++) e += o[i] * o[i];
      const k = .26 / Math.sqrt(e / q); for (let i = 0; i < len; i++) { o[i] = Math.tanh(o[i] * k); if (i > len - fade) o[i] *= (len - i) / fade; }
      return this.cache[midi] = b;
    }
    play(buffer, t, gain, bus, rate, room) {
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = buffer; if (rate) s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); g.connect(bus); if (room) g.connect(this.room); s.start(t); return s;
    }
    /* strings go by two, slightly apart, struck one after the other */
    pair(m, t, gain, bus) { const b = this.string(m); this.play(b, t, gain * .62, bus, 1.0022, true); this.play(b, t + .011, gain * .55, bus, .9978, false); }
    pluck(k, t, gain, bus) { this.pair(this.note(k), t, gain, bus || this.fx); }
    jingle(t, g, bus) { this.hiss(t, .05, 7600, 3, g, bus); this.hiss(t + .012, .07, 9800, 4, g * .6, bus); }
    clap(t, g, bus) { for (const d of [0, .009, .021]) this.hiss(t + d, .035, 1500, 1.1, g, bus); }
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

    /* the voice of each object and each piece of scenery */
    voice(kind, t, g, c) {
      const k = g || 1;
      switch (kind) {
case 'fennec': { const p = 700 * Math.pow(2, (SCALE[(FEN[c] || 0) + 1] || 0) / 12); this.tone('sine', p, p * 1.6, t, .08, .13 * k); this.tone('sine', p * 1.5, p * 1.18, t + .09, .09, .10 * k); break; }          /* each colour has its own little cry */
        case 'chems': [0, 2, 4, 7, 9].forEach((n, i) => this.pluck(n + 3, t + i * .055, .26)); break;
        case 'shaba': this.hiss(t, .4, 700, .5, .10); this.tone('sine', 520, 780, t, .2, .07); break;
        case 'tir': for (const d of [0, .17, .32]) this.tone('sine', 1500 - d * 500, 1050 - d * 500, t + d, .13, .09); break;
        case 'bouna': case 'cap': this.tone('sine', 587, 585, t, 1.1, .16); this.tone('sine', 1174 * 1.19, 1390, t, .7, .06); this.tone('sine', 1762, 1758, t, .4, .05); break;
        case 'flouka': this.tone('triangle', 230, 150, t, .09, .28); this.hiss(t + .05, .28, 900, .6, .14); break;
        case 'bhar': case 'houta': this.hiss(t, .5, 620, .5, .2); this.hiss(t + .12, .4, 2400, .6, .08); for (let i = 0; i < 4; i++) this.tone('sine', 420 + i * 130, 640 + i * 150, t + .06 + i * .05, .05, .07); break;
        case 'fnar': this.clink(t, .10); this.tone('sine', 1320, 1318, t, .5, .08); this.tone('sine', 1980, 1976, t + .06, .4, .05); break;
        case 'ma': case 'djrana': case 'chellala': case 'dalfin': case 'sardina': case 'aain': return this.voice(kind === 'chellala' || kind === 'aain' ? 'bhar' : 'houta', t, k); 
        case 'bkhar': case 'teldj': case 'erg': return this.voice('shaba', t, k);
        case 'zitoun': case 'snoubar': case 'mimouza': case 'nakhla': case 'gmeh': case 'tmar': case 'zerbia': case 'khayma': return this.voice('yasmin', t, k);
        case 'gmar': case 'nedjma': return this.voice('fnar', t, k);
        case 'hadjra': case 'masrah': case 'ghar': case 'minar': case 'aqwas': case 'aamoud': case 'qbar': case 'chenoua': case 'dar': case 'djamaa': case 'ksar': case 'qemma': case 'qobba': case 'bir': case 'bab': case 'qantra': case 'qolla': { const f = 1 + kind.length % 4 * .16 + kind.charCodeAt(0) % 5 * .05; this.tone('triangle', 196 * f, 192 * f, t, .5, .20); this.tone('sine', 392 * f, 390 * f, t + .05, .8, .12); this.tone('sine', 588 * f, 586 * f, t + .12, .7, .07); this.hiss(t, .05, 1200, .8, .08); break; }
        case 'rmel': case 'warda': this.hiss(t, .45, 3000, .5, .10); this.hiss(t + .16, .35, 4600, .6, .06); break;
        case 'fnek': return this.voice('fennec', t, k, 'y');
        case 'zermoumia': case 'arneb': case 'djerboua': this.hiss(t, .12, 3400, .7, .08); this.tone('sine', 900, 1500, t + .04, .08, .10); this.tone('sine', 1100, 1700, t + .16, .07, .08); break;
        case 'khil': case 'ghzala': [0, .11, .22, .42, .53, .64].forEach((d, i) => this.tek(t + d, i % 3 ? .12 : .2)); break;
        case 'djmel': this.tone('triangle', 150, 118, t, .42, .26); this.tone('triangle', 128, 146, t + .34, .30, .16); break;
        case 'hmar': this.tone('triangle', 520, 640, t, .18, .15); this.tone('triangle', 300, 210, t + .20, .30, .20); break;
        case 'chadi': [0, .12, .22, .30].forEach((d, i) => this.tone('sine', 620 + i * 90, 980 + i * 60, t + d, .08, .12)); break;
        case 'bellaredj': for (let i = 0; i < 9; i++) this.hiss(t + i * .06, .03, 1900 + (i % 2) * 500, 3, .16); break;
        case 'berrad': this.clink(t, .14); this.hiss(t + .08, .6, 1900, 1.2, .07); for (let i = 0; i < 5; i++) this.tone('sine', 700 + i * 70, 780 + i * 80, t + .12 + i * .09, .05, .05); break;
        case 'yasmin': [7, 9, 11].forEach((n, i) => this.pluck(n, t + i * .07, .2)); this.hiss(t, .25, 5200, .8, .04); break;
      }
    }

    sfx(name, v, w) {
      if (!this.on || !this.ctx || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime + .002;
      switch (name) {
        case 'voice': this.voice(v, t, 1, w); break;
        case 'hopthing': this.tone('triangle', 330, 720, t, .11, .10); this.voice('fennec', t, .9, v); break;
        case 'floor': this.pluck(v, t, .34); this.tek(t, .07); break;                       /* the terrace plays like an instrument */
        case 'tile': this.clink(t, .09); this.pluck(7 + (v % 8), t, .28); break;
        case 'slot': this.tone('triangle', 260, 200, t, .07, .14); break;
        case 'star': this.doum(t, .4); this.jingle(t + .05, .10); break;
        case 'gold': this.clink(t, .12); this.tone('sine', 880, 878, t, .5, .09); break;
        case 'boing': this.tone('sine', 260, 520, t, .09, .2); this.tone('sine', 520, 340, t + .09, .12, .14); break;
        case 'found': [4, 7, 9, 11, 14].forEach((k, i) => this.pluck(k, t + i * .06, .32)); this.jingle(t + .3, .14); break;
        case 'streak': for (let i = 0; i < Math.min(6, v + 1); i++) this.pluck(i * 2 + v, t + i * .05, .3); this.doum(t, .4); this.clap(t + .18, .2); this.clap(t + .27, .24); break;
        case 'tap': this.tone('sine', 520, 700, t, .06, .12); break;
        case 'hop': this.tone('triangle', 330, 720, t, .11, .16); break;
        case 'sit': this.doum(t, .22); break;
        case 'throw': if (t - this.lastThrow < .045) return; this.lastThrow = t; this.hiss(t, .05, 1700, .8, .05); break;
        case 'land': if (t - this.lastLand < .042) return; this.lastLand = t; this.clink(t, .08); this.pluck(Math.floor(this.climb = Math.min(15, (this.climb === undefined || t - this.lastRun > .5 ? 0 : this.climb + .5))), t, .42); this.lastRun = t; break;
        case 'leave': this.tek(t, .16); this.pluck(7 + (v || 1), t + .02, .24); this.pluck(9 + (v || 1), t + .09, .22); break;
        case 'bad': this.tone('triangle', 190, 150, t, .10, .22); this.tone('triangle', 160, 120, t + .11, .14, .22); break;
        case 'danger': this.doum(t, .34); this.doum(t + .16, .34); break;
        case 'win': [0, 2, 4, 7, 6, 7, 9, 11, 14].forEach((k, i) => this.pluck(k, t + i * .085, .36)); [0, .17, .255, .34, .51, .595, .68].forEach((d, i) => (i % 3 ? this.tek(t + d, .2) : this.doum(t + d, .4))); for (let i = 0; i < 9; i++) this.clap(t + .8 + i * .182 * (i % 2 ? 1 : 1), i % 3 ? .10 : .2); break;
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

    /* ── Music: the recording of the stop, in a loop ── */
    startMusic() {
      if (this.playing || !this.ctx || !this.stop) return; this.playing = true; const t = this.tracks[this.stop];
      if (t) this.tune(t);
      else { const swell = () => { if (this.ctx.state === 'running') { const n = this.ctx.currentTime, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); s.buffer = this.noise; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(260, n); f.frequency.linearRampToValueAtTime(900, n + 2.2); f.frequency.linearRampToValueAtTime(240, n + 5.5); g.gain.setValueAtTime(.0001, n); g.gain.linearRampToValueAtTime(.09, n + 2.2); g.gain.linearRampToValueAtTime(.0001, n + 5.6); s.connect(f); f.connect(g); g.connect(this.mus); s.start(n); s.stop(n + 5.7); } }; swell(); this.timer = setInterval(swell, 4300); }
    }
    decode(data) { return new Promise((ok, no) => { const p = this.ctx.decodeAudioData(data, ok, no); if (p && p.catch) p.catch(no); }); }      /* older iPhones only know the two functions */
    /* loops inside the file without a gap; from a folder on disk, where reading a file is refused, a plain player does it */
    async tune(t) {
      const stop = this.stop, live = () => this.playing && this.stop === stop && this.tracks[stop] === t && !this.src;
      try {
        if (location.protocol === 'file:') throw 0; this.bufs = this.bufs || {};
        const b = this.bufs[t.src] || (this.bufs[t.src] = await this.decode(await (await fetch(t.src)).arrayBuffer())); const old = Object.keys(this.bufs); if (old.length > 2) delete this.bufs[old.find(k => k !== t.src)]; if (!live()) return;      /* a decoded track weighs some 24 MB: two are kept */
        const s = this.src = this.ctx.createBufferSource(), g = this.ctx.createGain(), n = this.ctx.currentTime; s.buffer = b; s.loop = true; s.loopStart = .1; s.loopEnd = .1 + t.len; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(t.volume, n + 1.5); s.connect(g); g.connect(this.mus); s.start(n, .1);
      } catch (e) {
        if (!live()) return; if (!this.el || this.el.dataset.s !== t.src) { this.el = new root.Audio(t.src); this.el.dataset.s = t.src; this.el.loop = true; this.el.volume = t.volume * .8; } this.el.play().catch(() => { this.playing = false; });
      }
    }
    stopMusic() { this.playing = false; clearInterval(this.timer); if (this.el) this.el.pause(); if (this.src) { this.src.stop(); this.src = null; } }
    setOn(v) { this.on = v; }
    setMusic(v) { this.musicOn = v; if (v) this.wake(); else this.stopMusic(); }
    hush(v) { if (this.el && this.playing && !this.src) (v ? this.el.pause() : this.el.play().catch(() => {})); if (this.ctx) (v ? this.ctx.suspend() : this.ctx.resume()).catch(() => {}); }
  }
  root.ZAudio = { Audio };
})(typeof globalThis !== 'undefined' ? globalThis : window);
