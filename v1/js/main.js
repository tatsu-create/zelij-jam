/* main.js — the thread of the game: what has been done, what comes next, and the heartbeat. */
(function () {
  'use strict';
  const C = window.ZContent, A = window.ZArt, L = window.ZLevels, $ = s => document.querySelector(s);
  const KEY = 'zelijjam1', LAST = 30;
  const HELPS = [{ id: 'seat', icon: 'seat', price: 30, at: 3 }, { id: 'shuffle', icon: 'shuffle', price: 20, at: 9 }, { id: 'master', icon: 'master', price: 40, at: 18 }];
  const fresh = () => ({ v: 1, lv: 0, dates: 50, free: { seat: 1, shuffle: 1, master: 1 }, stamps: 0, seen: {}, known: {}, tries: {}, daily: '', lang: null, sound: true, music: true });
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const one = a => a[Math.floor(Math.random() * a.length)];

  class App {
    constructor(kept) {
      this.s = Object.assign(fresh(), load(), kept && kept.s); this.s.stamps = Math.max(this.s.stamps, Math.min(10, Math.floor(this.s.lv / 3)));
      this.run = 0; this.screen = ''; this.paused = false; this.medals = {}; this.patterns = {};
      this.audio = new window.ZAudio.Audio(); this.audio.on = this.s.sound; this.audio.musicOn = this.s.music;
      this.ui = new window.ZUI(this);
      const guess = (navigator.languages && navigator.languages[0] || navigator.language || 'en').slice(0, 2).toLowerCase();
      this.setLang(this.s.lang || (C.LANGS.includes(guess) ? guess : 'en'), true);
      this.calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.s)); } catch (e) { /* private mode: the game simply forgets */ } }
    setLang(l, quiet) { this.ui.lang = l; document.documentElement.lang = l; if (!quiet) { this.s.lang = l; this.save(); if (this.screen === 'map') this.ui.map(); } }
    set(k, v) { this.s[k] = v; this.save(); if (k === 'sound') this.audio.setOn(v); else this.audio.setMusic(v); }
    sound(n, v) { this.audio.sfx(n, v); }
    /* real voices, once recorded: see VOICES in content.js */
    speak(id) { if (!this.s.sound || !C.VOICES.includes(id)) return; const a = new window.Audio(`voice/${id}.mp3`); a.play().catch(() => {}); }
    buzz(ms) { try { if (navigator.vibrate && this.s.sound) navigator.vibrate(ms); } catch (e) { /* not on this phone */ } }
    earn(k) { this.s.dates += k; this.save(); this.ui.purse(true); }
    today() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }

    /* ── Start ── */
    async start(step) {
      const f = document.fonts; if (f && f.load) await Promise.race([Promise.all([f.load('800 60px "Baloo Bhaijaan 2"', 'A9'), f.load('700 30px "Baloo Bhaijaan 2"', 'ز')]).catch(() => 0), new Promise(r => setTimeout(r, 2500))]);
      step();
      try { this.scene = new window.ZScene.Scene($('#gl')); } catch (e) { $('#boot p').textContent = this.ui.t('noGL'); return false; }
      const words = {}; for (const c in C.COLOR_WORDS) words[c] = C.COLOR_WORDS[c].lat; this.scene.drawAtlas(words);
      this.play = new window.ZPlay(this.scene, this.hooks()); if (this.calm) this.play.calm = true;
      step();
      const wake = () => this.audio.wake(); for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, wake, true);      /* iPhones unlock sound when the finger lifts */
      $('#gl').addEventListener('pointerdown', e => { if (this.screen !== 'play' || this.paused) return; const b = $('#gl').getBoundingClientRect(); this.play.pointer(e.clientX - b.left, e.clientY - b.top); });
      addEventListener('keydown', e => { if (this.screen !== 'play' || this.paused || e.ctrlKey || e.metaKey) return; if (e.key >= '1' && e.key <= '5') this.play.tapCol(+e.key - 1); else if (e.key === 'Escape') this.pause(); });
      $('#bPause').onclick = () => { this.sound('tap'); this.pause(); };
      document.addEventListener('visibilitychange', () => this.audio.hush(document.hidden));
      new ResizeObserver(() => this.resize()).observe($('#app'));
      this.resize(); this.last = performance.now(); requestAnimationFrame(t => this.frame(t));
      this.open(); return true;
    }
    /* the language is asked once, also to those who have played so far without choosing one */
    async open() {
      const first = this.s.lv === 0; if (first) this.level(0, true); else this.openMap();
      if (!this.s.lang) { const was = this.ui.lang, l = await this.ui.tongue(); this.setLang(l); this.ui.close(); if (first && l !== was) this.level(0, true); }
      if (first) { await this.ui.arrival(0); this.ui.close(); this.go(); }
    }
    hooks() {
      const ui = this.ui;
      return {
        ready: () => this.onReady(), progress: (a, b) => ui.progress(a, b), sound: (n, v) => this.sound(n, v),
        word: (c, x, y, read) => { const k = this.s.seen[c] = (this.s.seen[c] || 0) + 1; if (!this.novice()) { ui.word(c, x, y, read || k <= 6 || k % 5 === 0); this.speak(C.COLOR_WORDS[c].id); } if (read) this.sound('glaze'); this.buzz(8); this.taps++; this.idle = 0; if (this.tipOnTap) { this.tipOnTap = false; ui.tip(); } },
        /* the colour has no place yet: said twice, in the first levels */
        waits: a => { const k = this.s.known; if (this.mode !== 'level' || this.i > 5 || this.touring || (k.waits || 0) > 1) return; k.waits = (k.waits || 0) + 1; this.save(); setTimeout(() => { if (this.screen === 'play' && !ui.sheet && this.play.state === 'play') ui.tip(ui.t('waits'), 3600); }, 500); },
        praise: k => { ui.cheer(one(k > 3 ? ['waer', 'hayel'] : k > 2 ? ['chbab', 'hayel'] : ['mlih', 'zid']), this.play.panelY + this.play.S * .2); },
        danger: on => { ui.alert(on); if (on) { this.sound('danger'); this.buzz([30, 60, 30]); if (!this.warned) { this.warned = true; ui.cheer('rodbalek', this.play.panelY + this.play.S * .25); } } },
        bad: k => { this.buzz(20); ui.tip(ui.t(k === 'sleep' ? 'sleepTip' : 'rowTip'), 2200); },
        won: () => { ui.alert(false); ui.tip(); ui.hand(); ui.cheer('essaha', this.play.seatY + this.play.fs * 2.4, true, this.play.cx); this.buzz([20, 40, 20, 40, 60]); }, win: () => this.onWin(), lose: () => this.onLose()
      };
    }

    /* ── Screen ── */
    resize() {
      const w = $('#app').clientWidth, h = $('#app').clientHeight; if (!w || !h) return;
      this.dpr = Math.min(this.dprMax || 2, window.devicePixelRatio || 1); this.scene.resize(w, h, this.dpr);
      const cs = getComputedStyle(document.documentElement), px = v => { const m = document.createElement('i'); m.style.cssText = `position:absolute;height:${v}`; document.body.append(m); const r = m.offsetHeight; m.remove(); return r; };
      this.inTop = px(cs.getPropertyValue('--top')); this.inBot = px(cs.getPropertyValue('--bot'));
      this.place(); if (this.screen === 'map') { clearTimeout(this.mapT); if (this.mapW !== w) { this.mapW = w; this.mapT = setTimeout(() => this.screen === 'map' && !this.ui.sheet && this.ui.map(), 120); } }
      if (this.screen === 'play' && this.paused && this.play.o) { this.play.draw(); this.scene.render(0); }
    }
    place() {
      const w = $('#app').clientWidth, h = $('#app').clientHeight;
      this.play.layout(w, h, this.inTop + 60, this.inBot + ($('#helps').hidden || (w >= h && h < 560) ? 26 : 82));
      if (this.play.o) $('#app').style.setProperty('--hor', Math.round(this.play.horizon + this.play.S * .06) + 'px');
    }
    frame(now) {
      requestAnimationFrame(t => this.frame(t));
      const dt = Math.min(.05, (now - this.last) / 1000); this.last = now;
      if (this.screen !== 'play' || this.paused || document.hidden) return;
      this.play.update(dt); this.scene.render(dt); this.tutor(dt); this.adapt(dt);
    }
    /* slower phones get a slightly softer picture rather than a slower game */
    adapt(dt) {
      this.slow = (this.slow || 0) * .98 + dt * .02; this.count = (this.count || 0) + 1;
      if (this.count > 150 && this.slow > .024 && this.dpr > 1) { this.dprMax = Math.max(1, this.dpr - .35); this.count = 0; this.slow = 0; this.resize(); }
    }

    /* ── Playing a level ── */
    pattern(i) { return this.patterns[i] || (this.patterns[i] = window.ZPatterns.build(L.LEVELS[i])); }
    begin(o, title, sub, index) {
      this.stop = o.city; const look = o.city.look;
      document.documentElement.style.setProperty('--main', look.main); const sky = $('#sky'); sky.style.background = `linear-gradient(${look.sky[0]}, ${look.sky[1]} 46%)`; sky.innerHTML = A.skyline(o.city.id);
      this.touring = false; this.ui.leaveMap(); this.ui.close(); this.ui.fx.innerHTML = ''; this.ui.alert(false); this.ui.tip(); this.ui.hand();
      const helps = HELPS.filter(h => index >= h.at).map(h => ({ ...h, free: this.s.free[h.id] })); this.helps = helps;
      this.ui.hud(title, sub, helps, index >= 6);
      this.audio.setMood(o.city.id); this.screen = 'play'; this.warned = false; this.taps = 0; this.idle = 0; this.tipOnTap = false; this.now = o;
      this.play.start(o); this.play.coach = this.mode === 'level' && index < 3; this.place();
    }
    /* prepares level i; `hold` keeps it still behind a sheet */
    level(i, hold) {
      this.run++; this.mode = 'level'; this.i = i;
      const k = Math.floor(i / 3) % 10, city = C.STOPS[k], def = L.LEVELS[i], pattern = this.pattern(i);
      this.begin({ def, pattern, puzzle: L.generate(pattern, def, def.seed), city }, this.ui.say(city.name), `<em>${this.ui.t('level')} </em>${i + 1}`, i);
      this.paused = !!hold; if (hold) { this.play.update(0); this.scene.render(0); }
    }
    go() { this.paused = false; this.last = performance.now(); }
    async startLevel(i) {
      if (i >= LAST) return this.extra('endless', 7000 + i * 37, i);
      const h = HELPS.find(q => q.at === i && !this.s.known[q.id]);
      this.level(i, !!h);
      if (h) { this.s.known[h.id] = 1; this.save(); await this.ui.newHelp(h); this.ui.close(); this.go(); }
    }
    /* the mosaic of the day, and the endless journey after the last stop */
    extra(mode, seed, i) {
      const run = ++this.run; this.ui.leaveMap(); this.ui.close(); $('#boot').classList.remove('gone'); $('#boot p').textContent = this.ui.t('loading');
      setTimeout(() => {
        if (run !== this.run) return;
        const e = L.endless(seed, mode === 'endless' && i % 3 === 2), open = Math.min(10, Math.floor(this.s.lv / 3) + 1);
        this.mode = mode; this.i = i; this.seed = seed;
        this.begin({ def: e.def, pattern: e.pattern, puzzle: e.puzzle, city: C.STOPS[seed % open] }, mode === 'daily' ? this.ui.t('daily') : this.ui.t('endless'), mode === 'daily' ? '' : `${i + 1}`, Math.max(this.s.lv, 6));
        this.go(); $('#boot').classList.add('gone');
      }, 60);
    }
    startDaily() { const d = new Date(); this.extra('daily', d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate(), this.s.lv); }
    again() { if (this.mode === 'level' && this.i < LAST) this.startLevel(this.i); else { this.begin(this.now, $('#lv').firstChild.innerHTML, $('#lv').lastChild.innerHTML, Math.max(this.s.lv, 6)); this.go(); } }

    /* first steps, shown with a hand */
    onReady() {
      const t = k => this.ui.t(k);
      if (this.mode !== 'level') return;
      if (this.i === 0) { this.step = 0; this.told = -1; this.touring = true; }
      else if (this.i === 6) { this.ui.tip(t('wordsTip')); this.tipOnTap = true; }
      else if (this.i === 9) { this.ui.tip(t('sleepTip')); this.tipOnTap = true; }
    }
    tutor(dt) {
      const p = this.play; if (this.mode !== 'level' || this.i > 1 || p.state !== 'play') { this.ui.hand(); return; }
      this.idle += dt; const busy = p.events.length || p.s.flights.length;
      /* the first mosaic: three taps, one short line each */
      if (this.i === 0 && this.touring) {
        if (this.taps !== this.told && this.told >= 0) { this.told = -1; this.step++; this.ui.tip(); }
        if (busy) { this.ui.hand(); return; }
        if (this.told < 0) {
          while (this.step < 3 && this.coachColumn(this.step) < 0) this.step++;
          if (this.step > 2) { this.touring = false; this.idle = 0; this.ui.tip(this.ui.t('nice'), 5200); return; }
          this.told = this.taps; this.ui.tip(this.ui.t(['tapFennec', 'waitFirst', 'throws'][this.step]).replace('{n}', p.g.cols[this.coachColumn(this.step)][0].n));
        }
        const a = p.byId[(p.g.cols[this.coachColumn(this.step)] || [{}])[0].id]; if (a) this.ui.hand(a.px + a.size * .20, a.py - a.size * .30); else this.ui.hand();
        return;
      }
      if (this.i === 1 && !this.s.known.seats && !busy && p.g.seats.length) { this.s.known.seats = 1; this.save(); this.ui.tip(this.ui.t('seats'), 6500); }
      if (busy || (this.taps >= 2 && this.idle < 5) || (this.i === 1 && this.idle < 7)) { this.ui.hand(); return; }
      const c = this.goodColumn(), a = c >= 0 && p.byId[p.g.cols[c][0].id]; if (a) this.ui.hand(a.px + a.size * .20, a.py - a.size * .30); else this.ui.hand();
    }
    /* the three taps of the first mosaic: lay (0), wait on a star (1), open places for the one who waits (2). Returns a column or -1 */
    coachColumn(step) {
      const g = this.play.g, fits = f => (g.open[f.c] || []).length, cols = g.cols.map((c, i) => i).filter(i => g.canTap(i));
      if (step === 1) return cols.filter(i => !fits(g.cols[i][0]) && !g.seats.length).sort((a, b) => g.cols[b][0].n - g.cols[a][0].n)[0] ?? -1;
      if (step === 2) return cols.find(i => { if (!g.seats.length || !fits(g.cols[i][0])) return false; const t = g.clone(), log = [], who = g.seats.map(f => f.id); t.tap(i, log); return log.some(q => who.includes(q[0].id)); }) ?? -1;
      return this.goodColumn();
    }
    /* the very first mosaic of a new player: only the game itself, no words and no extras */
    novice() { return this.mode === 'level' && this.i === 0 && this.s.lv === 0; }
    /* the next move of the hidden winning game when it is still possible */
    goodColumn() {
      const g = this.play.g; for (const id of this.now.puzzle.order) { const c = g.cols.findIndex(q => q[0] && q[0].id === id); if (c >= 0) return g.canTap(c) ? c : this.play.advice(); if (g.cols.some(q => q.some(f => f.id === id))) break; }
      return this.play.advice();
    }
    useHelp(id, b) {
      const h = HELPS.find(q => q.id === id), s = this.s, free = s.free[id] > 0; if (this.play.state !== 'play') return;
      if (!free && s.dates < h.price) { this.ui.shake(b); this.sound('bad'); this.ui.tip(this.ui.t('noDates'), 1800); return; }
      const ok = id === 'seat' ? this.play.addSeat() : id === 'shuffle' ? this.play.shuffle() : this.play.master();
      if (ok === false) { this.ui.shake(b); this.sound('bad'); if (id === 'master') this.ui.tip(this.ui.t('nobody'), 1800); return; }
      if (free) s.free[id]--; else s.dates -= h.price; this.save(); this.sound('power'); this.buzz(25); this.ui.purse(!free);
      b.querySelector('.tag').innerHTML = s.free[id] > 0 ? '×' + s.free[id] : h.price + A.DATE; this.ui.shake(b, 'bump');
    }
    async showColours() { this.sound('tap'); this.paused = true; const cs = [...new Set(this.now.pattern.pieces.map(q => q.color))]; await this.ui.colours(cs); this.ui.close(); this.go(); }
    async pause() {
      if (this.screen !== 'play' || this.ui.sheet || !['play', 'intro'].includes(this.play.state)) return;
      this.paused = true; const go = await this.ui.pause(this.s.lv > 0); this.ui.close();
      if (go === 'resume') this.go(); else if (go === 'restart') this.again(); else this.openMap();
    }

    /* ── Endings ── */
    async onWin() {
      const run = this.run, s = this.s, i = this.i, live = () => run === this.run; this.ui.tip(); s.tries[i] = 0;
      if (this.mode === 'level' && i < LAST) {
        const first = i >= s.lv, card = C.CARDS[i], good = await this.ui.guess(card); if (!live()) return;
        const gain = first ? 10 + (good ? 10 : 0) : 5; if (first) s.lv = i + 1; this.earn(gain);
        await this.ui.story(card, good, gain); if (!live()) return;
        if (!first) return this.openMap();
        if (i % 3 < 2) return this.startLevel(i + 1);
        const k = Math.floor(i / 3), score = await this.ui.control([2, 0, 1].map(j => C.STOPS[k].cards[j].w), this.ui.t('control')); if (!live()) return;
        s.stamps = k + 1; this.earn(score * 10); await this.ui.stamped(k, k, score * 10); if (!live()) return;
        if (k === 9) { await this.ui.finale(); return this.openMap(); }
        this.level(i + 1, true); await this.ui.arrival(k + 1); this.ui.close();
        const h = HELPS.find(q => q.at === i + 1 && !s.known[q.id]); if (h) { s.known[h.id] = 1; this.save(); await this.ui.newHelp(h); this.ui.close(); }
        return this.go();
      }
      /* no new discovery here: a word met before comes back */
      const pool = C.CARDS.slice(0, s.lv).map(c => c.w), score = await this.ui.control([one(pool)], this.ui.t('reviewQ')); if (!live()) return;
      if (this.mode === 'daily') { s.daily = this.today(); this.earn(20 + score * 10); this.openMap(); } else { s.lv = i + 1; this.earn(10 + score * 10); this.startLevel(i + 1); }
    }
    async onLose() {
      const run = this.run, s = this.s, i = this.i; s.tries[i] = (s.tries[i] || 0) + 1; this.save(); this.sound('lose'); this.buzz([60, 60, 60]); this.ui.alert(false);
      const free = s.tries[i] >= 2, go = await this.ui.fail(30, free, s.dates >= 30 && this.play.g.max < 8); if (run !== this.run) return; this.ui.close();
      if (go === 'more') { if (!free) { s.dates -= 30; this.save(); this.ui.purse(true); } else s.tries[i] = 0; this.sound('power'); this.play.revive(); } else this.again();
    }

    /* ── Map ── */
    openMap() { this.run++; this.screen = 'map'; this.paused = false; this.mapW = $('#app').clientWidth; document.documentElement.style.setProperty('--main', '#2563EB'); this.audio.setMood(C.STOPS[Math.floor(Math.min(this.s.lv, 29) / 3)].id); this.ui.map(); }
    async openSettings() {
      const go = await this.ui.settings();
      if (go === 'reset') { if (await this.ui.confirm(this.ui.t('resetSure'), this.ui.t('yesErase')) === 'yes') { const { lang, sound, music } = this.s; this.s = Object.assign(fresh(), { lang, sound, music }); this.save(); } }
      this.ui.close(); if (go === 'reset') this.openMap();
    }
    async seeCard(i) { this.sound('card'); const go = await this.ui.replay(C.CARDS[i], i); this.ui.close(); if (go === 'play') this.startLevel(i); }
    /* the finished mosaic as a small picture */
    medal(i) {
      if (this.medals[i]) return this.medals[i];
      const svg = A.mosaic(this.pattern(i), window.ZScene.COLORS).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" ');
      return this.medals[i] = 'data:image/svg+xml,' + encodeURIComponent(svg);
    }
  }

  /* called by the page once every file is there */
  window.ZStart = (step, kept) => { const app = window.zelij = new App(kept); return app.start(step).then(ok => { if (ok) $('#boot').classList.add('gone'); return app; }); };
})();
