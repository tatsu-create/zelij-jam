/* main.js — the thread of the game: what has been done, what comes next, and the heartbeat. */
(function () {
  'use strict';
  const C = window.ZContent, A = window.ZArt, L = window.ZLevels, $ = s => document.querySelector(s);
  const KEY = 'zelijjam2', LAST = L.LEVELS.length, PER = L.PER, STOPS = C.STOPS.length;
  const HELPS = [{ id: 'seat', icon: 'seat', price: 30, at: 2 }, { id: 'shuffle', icon: 'shuffle', price: 20, at: 3 }, { id: 'master', icon: 'master', price: 40, at: 4 }];
  const fresh = () => ({ v: 2, lv: 0, dates: 50, free: { seat: 1, shuffle: 1, master: 1 }, stamps: 0, seen: {}, known: {}, found: {}, tries: {}, daily: '', lang: null, sound: true, music: true, tips: true });
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const one = a => a[Math.floor(Math.random() * a.length)];

  class App {
    constructor(kept) {
      this.s = Object.assign(fresh(), { v: 1 }, load(), kept && kept.s); if (this.s.v < 2) { this.s.v = 2; this.s.lv = Math.min(this.s.lv, PER); this.s.stamps = Math.min(this.s.stamps, 1); }      /* first test version: past Annaba there were only endless mosaics */
      this.s.stamps = Math.max(this.s.stamps, Math.min(STOPS, Math.floor(this.s.lv / PER)));
      this.run = 0; this.screen = ''; this.paused = false; this.medals = {}; this.patterns = {};
      this.audio = new window.ZAudio.Audio(); this.tracks(); this.audio.on = this.s.sound; this.audio.musicOn = this.s.music;
      this.ui = new window.ZUI(this);
      const guess = (navigator.languages && navigator.languages[0] || navigator.language || 'en').slice(0, 2).toLowerCase();
      this.setLang(this.s.lang || (C.LANGS.includes(guess) ? guess : 'en'), true);
      this.calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.s)); } catch (e) { /* private mode: the game simply forgets */ } }
    setLang(l, quiet) { this.ui.lang = l; document.documentElement.lang = l; if (!quiet) { this.s.lang = l; this.save(); if (this.screen === 'map') this.ui.map(); } }
    tracks() { this.audio.setTracks(Object.fromEntries(C.STOPS.map(q => [q.id, q.music]))); }
    set(k, v) { this.s[k] = v; this.save(); if (k === 'sound') this.audio.setOn(v); else if (k === 'music') this.audio.setMusic(v); else if (!v) this.ui.tip(); }
    sound(n, v, w) { this.audio.sfx(n, v, w); }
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
      /* every button and every screen answers too */
      addEventListener('pointerdown', e => { if (e.target.id === 'gl' || !this.scene || !$('#boot').classList.contains('gone')) return; const b = $('#app').getBoundingClientRect(), on = e.target.closest('button:not([disabled])'), q = !on && e.target.closest('.art, .postcard, .mascot, .page, .helpart'); this.ui.burst(e.clientX - b.left, e.clientY - b.top, on ? ['#FFD66B', '#FFFFFF', '#FF9E7A'] : ['#FFFFFF', '#FFE3A0'], on ? 9 : 6); if (q) { this.ui.shake(q, 'jolt'); this.sound('boing'); } else if (!on) this.sound('floor', Math.round((e.clientX - b.left) / b.width * 9)); }, true);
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
        ready: () => this.onReady(), progress: (a, b) => ui.progress(a, b), sound: (n, v, w) => this.sound(n, v, w),
        word: (c, x, y, read) => { const k = this.s.seen[c] = (this.s.seen[c] || 0) + 1; if (!this.novice()) { ui.word(c, x, y, read || k <= 6 || k % 5 === 0); this.speak(C.COLOR_WORDS[c].id); } if (read) this.sound('glaze'); this.buzz(8); this.taps++; this.idle = 0; if (this.pointing) { this.pointing = false; ui.hand(); } if (this.advised) { this.advised = false; ui.tip(); ui.hand(); } if (ui.talk && ui.talk.classList.contains('act')) ui.endLesson('next'); if (this.tipOnTap) { this.tipOnTap = false; ui.tip(); } },
        /* the colour has no place yet: said twice, in the first levels */
        waits: a => { const k = this.s.known; if (this.mode !== 'level' || this.i > 5 || this.touring || (k.waits || 0) > 1) return; k.waits = (k.waits || 0) + 1; this.save(); setTimeout(() => { if (this.screen === 'play' && !ui.sheet && this.play.state === 'play') ui.tip(ui.say(C.GUIDE.waits), 3600); }, 500); },
        praise: k => { ui.cheer(one(k > 3 ? ['waer', 'hayel'] : k > 2 ? ['chbab', 'hayel'] : ['mlih', 'zid']), this.play.panelY + this.play.S * .2); },
        sky: (x, y) => this.sky(x, y), touch: () => { this.idle = Math.min(this.idle, 2); },
        streak: k => { ui.cheer(one(k > 4 ? ['waer', 'hayel'] : ['zid', 'chbab', 'hayel']), this.play.panelY, false, undefined, `${k} ${ui.t('streak')}`); this.sound('streak', Math.min(k, 8)); this.buzz([15, 30, 15]); },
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
      this.place(); if (this.play.o && this.stop && this.screen === 'play') { this.finds(); this.ui.unhide(); } if (this.screen === 'map') { clearTimeout(this.mapT); if (this.mapW !== w) { this.mapW = w; this.mapT = setTimeout(() => this.screen === 'map' && !this.ui.sheet && this.ui.map(), 120); } }
      if (this.screen === 'play' && this.paused && this.play.o) { this.play.draw(); this.scene.render(0); }
    }
    place() {
      const w = $('#app').clientWidth, h = $('#app').clientHeight;
      this.play.layout(w, h, this.inTop + 60, this.inBot + ($('#helps').hidden || (w >= h && h < 560) ? 26 : 82));
      if (this.play.o) { const p = this.play, st = $('#app').style; st.setProperty('--hor', Math.round(p.horizon) + 'px'); st.setProperty('--sea', Math.round(p.horizon - p.shore) + 'px'); st.setProperty('--u', Math.round(p.air) + 'px'); st.setProperty('--hudh', Math.round(this.inTop + 58) + 'px'); }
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
      document.documentElement.style.setProperty('--main', look.main); const sky = $('#sky'); if (this.drawn !== o.city.id) { this.drawn = o.city.id; sky.className = o.city.id; sky.style.cssText = this.paint(look); sky.innerHTML = window.ZWorld.scene(o.city.id); }
      this.ui.leaveMap(); this.ui.close(); this.ui.endLesson(); this.touring = false; this.advised = false; this.saidLast = false; this.pointing = false; this.advices = 0; this.ui.fx.innerHTML = ''; this.ui.alert(false); this.ui.tip(); this.ui.hand();
      const helps = HELPS.filter(h => index >= h.at).map(h => ({ ...h, free: this.s.free[h.id] })); this.helps = helps;
      this.ui.hud(title, sub, helps, index >= 6);
      this.audio.setMood(o.city.id); this.screen = 'play'; this.warned = false; this.taps = 0; this.idle = 0; this.tipOnTap = false; this.now = o;
      this.play.start(o); this.play.coach = this.mode === 'level' && index < 3; this.place(); this.finds(); this.ui.unhide();
    }
    /* the colours of the sky and of the ground band, for style.css */
    paint(look) {
      const v = look.view, [x, b, k] = v ? v.sun : []; if (!v) return `--wa:${look.main}`;
      return v.sky.map((c, i) => `--v${i}:${c}`).concat(v.ground.map((c, i) => `--g${i}:${c}`), `--ray:${v.ray}`, `--sx:calc(${x}% + var(--u) * ${k / 2})`, `--sy:${(b + k / 2).toFixed(3)}`, `--wa:${look.main}`, `--wb:${look.seat[0]}`).join(';');
    }
    finds() { this.ui.finds(this.s.found[this.stop.id] || [], Object.keys(this.stop.secrets).length); const n = this.novice(); if (n) $('#finds').hidden = true; $('#sky').classList.toggle('calm', n); }
    cityText(k) { return this.ui.t(k).replace('{city}', this.ui.say(this.stop.name)); }
    /* the counter was touched: everything still hidden sparkles and moves */
    seek() { const n = Object.keys(this.stop.secrets).length - (this.s.found[this.stop.id] || []).length; this.sound('found'); if (!n) return this.ui.tip(this.cityText('allFound'), 2600); this.ui.seek(4200); this.ui.tip(this.ui.say(C.GUIDE.left).replace('{n}', n), 3800); }
    /* prepares level i; `hold` keeps it still behind a sheet */
    level(i, hold) {
      this.run++; this.mode = 'level'; this.i = i;
      const k = Math.floor(i / PER) % STOPS, city = C.STOPS[k], def = L.LEVELS[i], pattern = this.pattern(i);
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
        const e = L.endless(seed, mode === 'endless' && i % 3 === 2), open = Math.min(STOPS, Math.floor(this.s.lv / PER) + 1);
        this.mode = mode; this.i = i; this.seed = seed;
        this.begin({ def: e.def, pattern: e.pattern, puzzle: e.puzzle, city: C.STOPS[seed % open] }, mode === 'daily' ? this.ui.t('daily') : this.ui.t('endless'), mode === 'daily' ? '' : `${i + 1}`, Math.max(this.s.lv, 6));
        this.go(); $('#boot').classList.add('gone');
      }, 60);
    }
    startDaily() { const d = new Date(); this.extra('daily', d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate(), this.s.lv); }
    again() { if (this.mode === 'level' && this.i < LAST) this.startLevel(this.i); else { this.begin(this.now, $('#lv').firstChild.innerHTML, $('#lv').lastChild.innerHTML, Math.max(this.s.lv, 6)); this.go(); } }

    /* first steps, shown with a hand */
    onReady() {
      if (this.mode === 'level' && !this.s.known['say' + this.i]) return this.tour();
      if (this.replaying) { this.replaying = false; return this.tour(true); }
      const tip = this.newThing(); if (tip) { this.tipOnTap = true; this.ui.tip(tip); }
    }
    /* clay jars and sleepers are explained the first time they appear */
    newThing() {
      const fs = this.play.actors, seen = this.mode === 'level' ? 9 : 1; for (const [k, tip, has] of [['words', 'wordsTip', fs.some(a => a.clay && a.row < seen)], ['sleep', 'sleepTip', fs.some(a => a.f.wake && a.row < seen)]]) if (has && !this.s.known[k]) { this.s.known[k] = 1; this.save(); return this.ui.t(tip); }
      return '';
    }
    /* two lines on the first mosaic; later only a line of the story that never stops the game; `again` = the full explanation */
    async tour(again) {
      const G = C.GUIDE, i = this.i, run = this.run, k = this.s.known, ui = this.ui, walk = G.walk[this.stop.id][i % PER], live = () => run === this.run && this.screen === 'play', still = () => this.play.events.length || this.play.s.flights.length;
      if (!again) { k['say' + i] = 1; this.save(); }
      if (!again && i > 0) { this.tipOnTap = true;
        const fresh = this.newThing(); if (fresh) { ui.tip(fresh); for (let n = 0; n < 600 && live() && !this.taps; n++) await new Promise(r => setTimeout(r, 200)); await new Promise(r => setTimeout(r, 1500)); if (live() && !ui.tipEl && !ui.sheet && this.play.state === 'play') ui.tip(ui.say(walk), 5000); return; }
        /* second mosaic: Nour shows once that the scenery can be touched, with the hand on something in sight */
        const at = i === 1 && !(this.s.found[this.stop.id] || []).length && this.inSight(); if (!at) { ui.tip(ui.say(walk), 6000); return; }
        this.pointing = true; ui.seek(7000); ui.tip(ui.say(G.sky), 7000); ui.hand(...at);
        setTimeout(() => { if (!live()) return; if (this.pointing) { this.pointing = false; ui.hand(); } if (!ui.tipEl && !ui.sheet && this.play.state === 'play') ui.tip(ui.say(walk), 5000); }, 7200); return; }
      this.touring = true; const list = again ? G.lesson.concat(G.lesson2) : G.start;
      for (let n = 0; n < list.length && live(); n++) {
        const q = list[n], c = q.step === undefined ? this.goodColumn() : this.coachColumn(q.step); if (q.step !== undefined && c < 0) continue; if (q.act) { const a = c >= 0 && this.play.byId[this.play.g.cols[c][0].id]; if (a) ui.hand(a.px + a.size * .20, a.py - a.size * .30); }
        const go = await ui.lesson(this.tilesIn(q.t, c), this.zone(q.at, c), { act: q.act, n: n + 1, of: again ? list.length : 0 }); ui.hand(); if (!live()) return; if (go === 'skip') break;
        if (q.act) { await new Promise(r => setTimeout(r, 350)); for (let z = 0; z < 60 && live() && still(); z++) await new Promise(r => setTimeout(r, 100)); }
      }
      if (live()) { this.touring = false; this.idle = 0; if (!again && this.play.state === 'play') ui.tip(ui.say(G.after), 5200); }
    }
    /* a point on a thing of the scenery that neither the mosaic nor the counters hide */
    inSight() {
      const a = $('#app').getBoundingClientRect(), p = this.play, r = p.S * .56, bar = this.inTop + 62;
      for (const n of document.querySelectorAll('#sky .toy.bob, #sky .toy.solid, #sky .toy.sun')) { const b = n.getBoundingClientRect(); for (const k of [.5, .25]) { const x = b.left - a.left + b.width * .5, y = b.top - a.top + b.height * k; if (x > 8 && x < a.width - 8 && y > bar && !(Math.abs(x - p.mx) < r && Math.abs(y - p.panelY) < r)) return [x, y]; } }
      return null;
    }
    /* where the light goes: [x, y, w, h] */
    zone(at, col) {
      const p = this.play, heads = p.actors.filter(a => a.state === 'queue' && a.row === 0), round = (as, up, dn, m) => { const x0 = Math.min(...as.map(a => a.px - a.size * m)), x1 = Math.max(...as.map(a => a.px + a.size * m)), y0 = Math.min(...as.map(a => a.py - a.size * up)), y1 = Math.max(...as.map(a => a.py + a.size * dn)); return [x0, y0, x1 - x0, y1 - y0]; };
      if (at === 'front' && heads.length) return round(heads, 1.75, .3, .62);
      if (at === 'good') { const c = col === undefined ? this.goodColumn() : col, a = c >= 0 && p.byId[p.g.cols[c][0].id]; if (a) return round([a], 1.8, .3, .66); }
      if (at === 'queue') { const q = p.actors.filter(a => a.state === 'queue' && a.row < 3); if (q.length) { const b = round(q, 1.75, .3, .62); b[3] = Math.min(b[3], $('#app').clientHeight - b[1] - 8); return b; } }
      if (at === 'seats') { const xs = p.seats.map((q, k) => p.seatSpot(k).x); return [Math.min(...xs) - p.fs * .62, p.seatY - p.fs * .5, Math.max(...xs) - Math.min(...xs) + p.fs * 1.24, p.fs * 1.05]; }
      if (at === 'bar' || at === 'purse') { const b = $('#app').getBoundingClientRect(), r = (at === 'bar' ? $('#lv').parentNode : $('#hud .purse')).getBoundingClientRect(); return [r.left - b.left - 4, r.top - b.top - 4, r.width + 8, r.height + 8]; }
      if (at === 'sky') return [6, this.inTop + 64, $('#app').clientWidth - 12, Math.max(60, p.air)];
      return [p.mx - p.S / 2 - 6, p.panelY - p.S / 2 - 6, p.S + 12, p.S + 12];
    }
    /* advice only when it is useful: one star left, or a long hesitation */
    advise(dt) {
      const p = this.play, g = p.g, H = C.GUIDE.help, ui = this.ui; if (!this.s.tips || p.state !== 'play' || ui.sheet || ui.talk) return;
      this.idle += dt; if (p.events.length || p.s.flights.length) return;
      const free = g.max - g.seats.length; if (free >= 2) this.saidLast = false;
      if (free === 1 && !this.saidLast && this.idle > .6 && this.advices < 6) { this.saidLast = true; this.advised = true; this.advices++; const c = this.goodColumn(), f = c >= 0 && g.cols[c][0], fits = f && (g.open[f.c] || []).length; ui.tip(ui.say(fits || !this.helps.length ? H.last : H.buy)); return; }
      if (this.idle > 9 && !this.advised && this.advices < 6) {
        const c = this.goodColumn(), f = c >= 0 && g.cols[c][0]; if (!f) return; const a = p.byId[f.id]; this.advised = true; this.advices++; ui.hand(a.px + a.size * .20, a.py - a.size * .30);
        ui.tip((g.open[f.c] || []).length && !a.clay ? ui.say(H.idle).replace('{c}', ui.say(C.COLOR_WORDS[f.c])) : ui.say(H.wait));
      }
    }
    tutor(dt) {
      const p = this.play; if (this.touring) return; if (this.mode !== 'level' || this.i > 0 || p.state !== 'play') { if (!this.advised && !this.pointing) this.ui.hand(); if (!this.pointing) this.advise(dt); return; }
      this.idle += dt; const busy = p.events.length || p.s.flights.length;
      if (busy || (this.taps >= 1 && this.idle < 5)) { this.ui.hand(); return; }
      const c = this.goodColumn(), a = c >= 0 && p.byId[p.g.cols[c][0].id]; if (a) this.ui.hand(a.px + a.size * .20, a.py - a.size * .30); else this.ui.hand();
    }
    /* the three taps of the first mosaic: lay (0), wait on a star (1), open places for the one who waits (2). Returns a column or -1 */
    coachColumn(step) {
      const g = this.play.g, fits = f => (g.open[f.c] || []).length, cols = g.cols.map((c, i) => i).filter(i => g.canTap(i));
      if (step === 1) return cols.filter(i => !fits(g.cols[i][0]) && !g.seats.length).sort((a, b) => g.cols[b][0].n - g.cols[a][0].n)[0] ?? -1;
      if (step === 2) return cols.find(i => { if (!g.seats.length || !fits(g.cols[i][0])) return false; const t = g.clone(), log = [], who = g.seats.map(f => f.id); t.tap(i, log); return log.some(q => who.includes(q[0].id)); }) ?? -1;
      return this.goodColumn();
    }
    /* {n} = how many tiles this one carries */
    tilesIn(t, c) { const f = c >= 0 && this.play.g.cols[c][0]; return f ? Object.fromEntries(Object.entries(t).map(([l, x]) => [l, x.replace('{n}', f.n)])) : t; }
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
    /* the scenery: each thing says its name in darija, and pays the first time */
    sky(x, y) {
      const w = this.ui.touchSky(x, y); this.idle = Math.min(this.idle, 2); if (w === 'air') { this.sound('floor', 5 + Math.round(x / 60)); return; }
      this.sound('voice', w); this.buzz(8); const st = this.stop, word = st.secrets[w], got = this.s.found[st.id] || (this.s.found[st.id] = []), all = Object.keys(st.secrets).length; if (!word) return;
      if (got.includes(w)) return this.ui.named(word, x, y - 14);
      got.push(w); this.finds(); if (this.pointing) { this.pointing = false; this.ui.hand(); this.ui.tip(); } this.ui.named(word, x, y - 14, [got.length, all]); this.earn(2); this.ui.gain(2, Math.max(50, Math.min($('#app').clientWidth - 50, x)), Math.max(this.inTop + 190, y + 60)); this.sound('found');
      if (got.length === all) { this.earn(20); this.ui.tip(this.cityText('allFound') + ' +20', 3600); this.scene.confetti(st.look.petals, 90); }
    }
    async showColours() { this.sound('tap'); this.paused = true; const cs = [...new Set(this.now.pattern.pieces.map(q => q.color))]; await this.ui.colours(cs); this.ui.close(); this.go(); }
    async pause() {
      if (this.ui.talk || this.screen !== 'play' || this.ui.sheet || !['play', 'intro'].includes(this.play.state)) return;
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
        if (i % PER < PER - 1) return this.startLevel(i + 1);
        const k = Math.floor(i / PER), score = await this.ui.control([4, 0, 3, 1].map(j => C.STOPS[k].cards[j].w), this.ui.t('control')); if (!live()) return;
        s.stamps = k + 1; this.earn(score * 10); await this.ui.stamped(k, k, score * 10); if (!live()) return; await this.ui.souvenir(k); if (!live()) return;
        if (k === STOPS - 1) { await this.ui.finale(); return this.openMap(); }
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
      const free = s.tries[i] >= 2, go = await this.ui.fail(30, free, s.dates >= 30 && this.play.g.max < 8, s.tries[i]); if (run !== this.run) return; this.ui.close();
      if (go === 'more') { if (!free) { s.dates -= 30; this.save(); this.ui.purse(true); } else s.tries[i] = 0; this.sound('power'); this.play.revive(); } else this.again();
    }

    /* ── Map ── */
    openMap() { this.run++; this.screen = 'map'; this.paused = false; this.mapW = $('#app').clientWidth; document.documentElement.style.setProperty('--main', '#D1452F'); this.audio.setMood(C.STOPS[Math.floor(Math.min(this.s.lv, LAST - 1) / PER)].id); this.ui.map(); }
    async openSettings() {
      const go = await this.ui.settings(); if (go === 'learn') { this.ui.close(); this.replaying = true; this.s.known.say0 = 1; return this.startLevel(0); }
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
