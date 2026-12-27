/* game.js — one level being played.
   The rules answer instantly (levels.js); this file turns the answer into a show:
   who hops where, which tile leaves when, what lands, what pops. It also handles taps, help and endings. */
(function () {
  'use strict';
  const { RGB, COLORS } = ZScene;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const FLY = .40, HOP = .34, LEAVE = .42;

  class Play {
    /* hooks: ready, progress, word, praise, danger, won, win, lose, bad, sound(name, value) */
    constructor(scene, hooks) {
      this.s = scene; this.h = hooks; this.state = 'idle'; this.now = 0; this.actors = []; this.box = null; this.speed = 1;
    }

    start(o) {
      this.o = o; const P = o.pattern;
      this.g = new ZLevels.Game(P, o.puzzle.cols, o.seats || 5);
      this.s.setCity(o.city.id); this.s.setMosaic(P, o.city.look);
      this.actors = []; this.events = []; this.byId = {};
      this.g.cols.forEach((c, i) => c.forEach((f, r) => {
        const a = { id: f.id, c: f.c, n: f.n, load: f.n, f, col: i, row: r, state: 'queue', word: !!f.word, clay: !!f.word, phase: Math.random(), kick: 0, t: 0, size: 1, px: 0, py: 0, lift: 0, late: .1 + r * .07 + i * .04 };
        this.actors.push(a); this.byId[f.id] = a;
      }));
      this.seats = Array(this.g.max).fill(null);
      this.land = new Float64Array(P.pieces.length).fill(Infinity);
      P.pieces.forEach((q, i) => { if (q.seed) this.land[i] = -1; });
      this.landed = 0; this.now = 0; this.pending = -1; this.taps = 0; this.danger = false; this.hint = -1; this.warned = false;
      this.state = 'intro'; this.introT = 0; this.finishAt = 0; this.zoom = 0;
      if (this.box) this.layout(...this.box);
      for (const a of this.actors) { const q = this.spot(a.col, a.row); a.px = q.x; a.py = q.y + this.fs * 6; a.size = this.qs; }
      this.h.progress(0, this.g.total);
    }

    /* ── Where things go, for any screen ── */
    layout(w, h, top, bottom) {
      this.box = [w, h, top, bottom]; this.w = w; this.h_ = h;
      const n = this.o ? this.o.puzzle.cols.length : 4, H = h - top - bottom; let W = Math.min(w, h * .66, 560);
      this.side = w >= h && h < 560;                       /* same rule as in style.css */
      if (this.side) {                                     /* a phone held sideways: mosaic on the left, fennecs on the right */
        W = Math.min(w * .46, 440); this.S = Math.min(w * .42, (h - top - 12) * .93); this.fs = Math.min(W * .150, H * .165);
        this.mx = w * .235; this.cx = w * .655; this.panelY = top + 4 + this.S / 2; this.seatY = top + this.fs * 1.8; this.horizon = top + this.fs * .55;
      } else {
        this.S = Math.min(W * .90, H * .468); this.fs = Math.min(W * .150, H * .085);
        this.mx = this.cx = w / 2; this.panelY = top + 6 + this.S / 2; this.seatY = top + 6 + this.S + this.fs * 1.48; this.horizon = this.panelY + this.S * .37;
      }
      this.qs = Math.min(this.fs * 1.16, W / n * .74); this.colGap = Math.min(W * .94 / n, this.fs * 1.9);
      this.rowGap = this.fs * 1.12;
      this.rowY = Math.max(this.seatY + this.fs * 2.02, Math.min(this.seatY + this.fs * 2.42, h - bottom - this.fs * 2.3));   /* three rows in sight, more air when there is room */
      if (this.o) this.s.setFloor(this.o.city.look, this.horizon - this.S * .07, this.horizon + this.S * .07);
      const p = this.s.panelPose; p.x = this.mx; p.y = this.panelY; p.size = this.S; p.lean = .16;
      this.s.placePanel();
    }
    spot(col, row) { const n = this.g.cols.length; return { x: this.cx + (col - (n - 1) / 2) * this.colGap, y: this.rowY + (row ? this.fs * .24 + row * this.rowGap : 0), size: this.qs * (row ? .80 : 1) }; }
    seatSpot(i) { const n = this.seats.length, gap = Math.min(this.fs * 1.24, (this.side ? this.w * .46 : Math.min(this.w, 560) * .97) / n); return { x: this.cx + (i - (n - 1) / 2) * gap, y: this.seatY }; }

    /* ── Taps ── */
    pointer(x, y) {
      if (this.state === 'intro') { this.introT = Math.max(this.introT, 1.05); return; }
      if (this.state !== 'play') return;
      let best = null, bd = 1e9;
      for (const a of this.actors) {
        if (a.state !== 'queue') continue;
        const dx = Math.abs(x - a.px), dy = y - (a.py - a.size * .75);
        if (dx > this.colGap * .55 || dy < -a.size * 1.25 || dy > a.size * .95) continue;
        const d = dx + Math.abs(dy) * .8 + (a.row ? a.size * .28 : 0);
        if (d < bd) { bd = d; best = a; }
      }
      if (best) this.tapActor(best);
    }
    tapActor(a) {
      if (a.row > 0) { a.shakeT = .4; const head = this.actors.find(b => b.state === 'queue' && b.col === a.col && b.row === 0); if (head) head.call = .5; this.h.sound('bad'); this.h.bad('row', a); return; }
      this.tapCol(a.col);
    }
    freeSeat() { return this.seats.indexOf(null); }
    tapCol(i) {
      if (this.state !== 'play' || !this.g.cols[i] || !this.g.cols[i].length) return false;
      const a = this.byId[this.g.cols[i][0].id];
      if (!this.g.awake(this.g.cols[i][0])) { a.shakeT = .4; this.h.sound('bad'); this.h.bad('sleep', a); return false; }
      if (!this.g.canTap(i)) { a.shakeT = .4; this.h.sound('bad'); return false; }
      /* the rules allow it but the seat is still being vacated on screen: wait for it */
      if (this.freeSeat() < 0) { this.pending = i; a.call = .3; return true; }
      this.pending = -1; this.go(i, a);
      return true;
    }
    go(i, a) {
      const seat = this.freeSeat(), log = [], before = this.g.seats.length;
      this.g.tap(i, log); this.taps++; this.hint = -1;
      this.seats[seat] = a; a.seat = seat; a.state = 'hop'; a.t = 0; a.x0 = a.px; a.y0 = a.py; a.s0 = a.size; a.next = this.now + HOP; a.ready = this.now + HOP;
      for (const b of this.actors) if (b.state === 'queue' && b.col === i) { b.row--; b.late = .05 + b.row * .05; }
      this.h.sound('hop', a.c); this.h.word(a.c, a.px, a.py - a.size * 1.75, a.word);
      if (a.clay) { a.clay = false; a.word = false; a.flash = 1; this.s.spark(this.at(a, .8), [COLORS[a.c], '#FFFFFF'], 10, 4, .16, .5); }
      this.schedule(log); if (!log.length) this.h.waits(a);
      const waiting = this.g.seats.length;
      if (this.g.lost) { this.state = 'losing'; this.finishAt = this.lastLand() + .55; }
      else if (this.g.won) { this.state = 'winning'; this.finishAt = this.lastLand() + .12; }
      this.later(this.lastLand(), () => this.checkDanger());
      if (waiting > before) this.later(this.now + HOP, () => this.checkDanger());
    }
    lastLand() { let m = this.now + HOP; for (const e of this.events) if (e.land && e.land > m) m = e.land; return m; }
    later(at, fn) { this.events.push({ at, fn }); }

    /* turn [fennec, piece] pairs into throws: nobody throws before being seated,
       and a tile never lands before the neighbour it leans on */
    schedule(log, free) {
      const count = {}; let finished = 0;
      for (const [f] of log) count[f.id] = (count[f.id] || 0) + 1;
      for (const [f, id] of log) {
        const a = this.byId[f.id], gap = clamp(.62 / count[f.id], .032, .075);
        let en = Infinity; for (const j of this.o.pattern.adj[id]) en = Math.min(en, this.land[j]);
        const at = Math.max(a.next || 0, this.now, en === Infinity ? 0 : en - FLY + .03);
        a.next = at + gap; this.land[id] = at + FLY; a.left = (a.left === undefined ? a.load : a.left) - 1;
        const last = a.left === 0; if (last) finished++;
        this.events.push({ at, land: at + FLY, fn: () => this.throwOne(a, id, last) });
        if (last) { const k = finished; this.later(at + .1, () => this.leave(a, k)); }
      }
    }
    at(a, k) { const g = this.s.ground(a.px, a.py), u = this.s.unit(g); g.y += (a.lift || 0) * u + a.size * u / 1.25 * (k === undefined ? 1.5 : k); return g; }
    throwOne(a, id) {
      a.n--; a.kick = 1; const from = this.at(a, 1.35);
      this.s.throwTile(id, from, FLY, () => this.onLand(id));
      this.h.sound('throw');
    }
    onLand(id) {
      const P = this.o.pattern; this.landed++;
      this.s.setOpen(id, false);
      for (const j of P.adj[id]) if (this.land[j] > this.now + 1e-3) this.s.setOpen(j, true);
      const c = P.pieces[id].color;
      if (this.landed % 2 === 0 || P.pieces.length < 80) this.s.spark(this.s.slotWorld(id), [COLORS[c], '#FFFFFF'], 2, 2.4, .10, .35);
      this.h.sound('land', this.landed / this.g.total); this.h.progress(this.landed, this.g.total);
    }
    leave(a, k) {
      if (this.seats[a.seat] === a) this.seats[a.seat] = null;
      a.state = 'leave'; a.t = 0;
      this.h.sound('leave', k);
      if (k >= 2) { this.h.praise(k); if (k >= 3 && !this.calm) this.s.shake = .55; }
    }
    checkDanger() {
      const full = this.seats.filter(x => x && x.state !== 'leave').length, d = this.state === 'play' && this.g.seats.length >= this.g.max - 1 && full >= this.g.max - 1;
      if (d !== this.danger) { this.danger = d; this.h.danger(d); }
    }

    /* ── Help ── */
    addSeat() { if (this.g.max >= 8) return false; this.g.max++; this.seats.push(null); this.checkDanger(); return true; }
    master() {
      if (!this.g.seats.length || this.state !== 'play') return false;
      const log = [], f = this.g.master(log), a = this.byId[f.id];
      a.next = Math.max(a.next || 0, this.now + .35); a.call = .5;
      this.s.spark(this.at(a, 1.4), ['#FFC021', '#FFFFFF'], 16, 5, .2, .7);
      this.schedule(log, true);
      if (this.g.won) { this.state = 'winning'; this.finishAt = this.lastLand() + .12; }
      this.later(this.lastLand(), () => this.checkDanger());
      return true;
    }
    shuffle() {
      if (this.state !== 'play' || !this.g.shuffle(Math.random)) return false;
      this.g.cols.forEach((c, i) => c.forEach((f, r) => { const a = this.byId[f.id]; a.col = i; a.row = r; a.f = f; a.late = Math.random() * .15; a.whirl = .5; }));
      return true;
    }
    revive() { this.addSeat(); this.state = 'play'; this.danger = false; this.h.danger(false); for (const a of this.actors) a.sad = false; }
    /* the column that helps most right now (for the hand in the first level) */
    advice() {
      let b = -1, v = -1;
      this.g.cols.forEach((c, i) => { if (!c.length || !this.g.canTap(i)) return; const f = c[0], o = (this.g.open[f.c] || []).length, s = o >= f.n ? 100 + f.n : o; if (s > v) { v = s; b = i; } });
      return b;
    }

    /* ── Every frame ── */
    update(dt) {
      if (!this.o) return;
      dt *= this.speed; this.now += dt;
      if (this.state === 'intro') this.intro(dt);
      /* events in time order */
      if (this.events.length) {
        const due = this.events.filter(e => e.at <= this.now).sort((a, b) => a.at - b.at);
        if (due.length) { this.events = this.events.filter(e => e.at > this.now); for (const e of due) e.fn(); }
      }
      if (this.pending >= 0 && this.state === 'play' && this.freeSeat() >= 0) { const i = this.pending; this.pending = -1; this.tapCol(i); }
      if (this.state === 'winning' && this.now > this.finishAt && !this.events.length && !this.s.flights.length) this.winShow();
      if (this.state === 'losing' && this.now > this.finishAt && !this.s.flights.length) { this.state = 'lost'; this.h.lose(); }
      if (this.state === 'won') { this.zoom = Math.min(1, this.zoom + dt * 1.6); if (!this.calm) this.s.uSweep.value = -1.7 + ((this.now - this.wonAt + 2.4) % 3.2) * 2.6; }      /* a gleam crosses the finished glaze now and then */
      this.moveActors(dt);
      this.draw();
    }
    intro(dt) {
      /* the finished mosaic first, then its tiles fly away and leave the plaster */
      const P = this.o.pattern, t = this.introT += dt, n = P.pieces.length;
      for (let i = 0; i < n; i++) {
        const q = P.pieces[i]; if (q.seed) continue;
        const k = clamp((t - .75 - (1 - q.r / 1.5) * .45) / .42, 0, 1), e = k * k;
        this.s.set(i, 0, q.c[0] * e * .5, q.c[1] * e * .5 - e * .3, e * 1.1, k >= 1 ? 0 : (1 - e * .8)); this.s.set(i, 1, e * 3, 0, e * 2 * (i % 2 ? 1 : -1), 0);
      }
      if (t < .7) this.s.uSweep.value = -1.6 + t * 4.6;
      if (t > 1.75) {
        for (let i = 0; i < n; i++) if (!P.pieces[i].seed) this.s.set(i, 0, 0, 0, 0, 0);
        P.pieces.forEach((q, i) => { if (q.seed) { this.s.pop(i, 1.4, 1, .5); for (const j of P.adj[i]) if (!P.pieces[j].seed) this.s.setOpen(j, true); } });
        this.state = 'play'; this.s.uSweep.value = -9; this.h.ready && this.h.ready();
      }
    }
    winShow() {
      this.state = 'won'; this.wonAt = this.now;
      const P = this.o.pattern;
      P.pieces.forEach((q, i) => this.later(this.now + .1 + q.r * .5, () => this.s.pop(i, 2.6, .34, .55)));
      this.h.sound('win'); this.h.won();
      const cols = [...new Set(P.pieces.map(q => COLORS[q.color]))];
      if (!this.calm) { this.later(this.now + .35, () => this.s.confetti(cols, 130)); this.later(this.now + 1, () => this.s.confetti(cols, 60)); }
      /* the team comes back to dance in front of its work */
      const team = this.actors.slice(-this.seats.length); this.seats.fill(null);
      team.forEach((a, i) => { a.state = 'dance'; a.t = -i * .07; a.seat = i; a.n = 0; a.clay = a.word = false; a.flash = 0; a.kick = 0; });
      this.later(this.now + 1.7, () => this.h.win());
    }
    moveActors(dt) {
      const k = 1 - Math.exp(-dt * 13);
      for (const a of this.actors) {
        a.kick *= Math.exp(-dt * 16); if (a.shakeT > 0) a.shakeT -= dt; if (a.call > 0) a.call -= dt; if (a.flash > 0) a.flash = Math.max(0, a.flash - dt * 2.5); if (a.whirl > 0) a.whirl -= dt;
        if (a.state === 'queue') {
          if (a.late > 0) { a.late -= dt; continue; }
          const q = this.spot(a.col, a.row), d = Math.hypot(q.x - a.px, q.y - a.py);
          a.px += (q.x - a.px) * k; a.py += (q.y - a.py) * k; a.size += (q.size - a.size) * k;
          const eager = this.coach && !this.calm && !a.row && this.state === 'play' && !a.clay && !this.events.length && this.g.awake(a.f) && (this.g.open[a.c] || []).length;      /* first levels: those who can lay a tile now hop on the spot */
          a.lift = Math.min(d * .5, this.fs * .28) + (eager ? Math.pow(Math.abs(Math.sin(this.now * 3.4)), 1.4) * this.fs * .20 : 0) + (a.call > 0 ? Math.abs(Math.sin(a.call * 12)) * this.fs * .22 : 0);
        } else if (a.state === 'hop') {
          a.t += dt / HOP; const t = Math.min(1, a.t), q = this.seatSpot(a.seat);
          a.px = lerp(a.x0, q.x, t); a.py = lerp(a.y0, q.y, t); a.size = lerp(a.s0, this.fs, t); a.lift = this.fs * 1.5 * 4 * t * (1 - t) + this.fs * .12 * t;
          if (t >= 1) { a.state = 'seat'; a.kick = 1.6; a.since = this.now; this.h.sound('sit'); }
        } else if (a.state === 'seat') {
          const q = this.seatSpot(a.seat); a.px += (q.x - a.px) * k; a.py += (q.y - a.py) * k; a.size += (this.fs - a.size) * k; a.lift = this.fs * .12;
        } else if (a.state === 'leave') {
          a.t += dt / LEAVE; const t = Math.min(1, a.t); a.lift = this.fs * (.12 + 1.5 * Math.sin(t * Math.PI * .62)); a.yaw = t * Math.PI * 2; a.size = this.fs * (t < .55 ? 1 + t * .25 : (1.14) * (1 - (t - .55) / .45));
          if (t > .55 && !a.puff) { a.puff = true; this.s.spark(this.at(a, 1), [COLORS[a.c], '#FFFFFF', '#FFC021'], 9, 4.5, .16, .5); }
          if (t >= 1) a.state = 'gone';
        } else if (a.state === 'dance') {
          a.t += dt * 1.9; const q = this.seatSpot(a.seat); a.px = q.x; a.py = q.y; a.yaw = 0;
          const t = Math.max(0, a.t); a.size = this.fs * 1.05 * Math.min(1, t * 3); a.lift = this.fs * (.12 + Math.abs(Math.sin(t * Math.PI)) * .55); a.roll = Math.sin(t * Math.PI) * .16;
        }
      }
    }
    draw() {
      const list = [], limit = this.h_ - this.box[3] * .2;
      const danger = this.danger ? .5 + .5 * Math.sin(this.now * 9) : 0, sad = this.state === 'losing' || this.state === 'lost';
      for (const a of this.actors) {
        if (a.state === 'gone' || a.size < 1) continue;
        if (a.state === 'queue' && (a.row > 5 || a.py > limit + this.fs * 3)) continue;
        const head = a.state !== 'queue' || a.row === 0, asleep = a.state === 'queue' && !this.g.awake(a.f);
        const wait = a.state === 'seat' && this.now - a.since > 1 && a.n > 0;
        const breathe = Math.sin(this.now * (asleep ? 1.6 : 3) + a.phase * 9) * (asleep ? .03 : .014);
        list.push({
          px: a.px + (a.shakeT > 0 ? Math.sin(a.shakeT * 60) * this.fs * .09 * a.shakeT * 2.4 : 0), py: a.py, size: a.size, lift: a.lift, color: a.c, clay: a.clay, n: a.n, phase: a.phase,
          word: a.clay && head, sleep: asleep ? Math.max(1, a.f.wake - this.landed) : 0,
          dim: a.state === 'queue' ? clamp((a.row - .2) * .5, 0, .85) : 0, droop: sad && a.state === 'seat' ? 1 : wait ? .45 : asleep ? .7 : a.kick * -.25,
          closed: asleep, squash: breathe + a.kick * .11 + (a.call > 0 ? Math.sin(a.call * 24) * .05 : 0), yaw: (a.yaw || 0) + (a.whirl > 0 ? a.whirl * 12.5 : 0), roll: a.roll || 0, flash: a.flash || 0
        });
      }
      const [out, inn] = this.o.city.look.seat.map(ZScene.rgb), red = [.93, .27, .20], pink = [1, .74, .68];
      const seats = this.seats.map((x, i) => { const q = this.seatSpot(i), d = danger * (x ? .75 : 1); return { px: q.x, py: q.y, size: this.fs * 1.08, c: out.map((v, j) => lerp(v, red[j], d)), i: inn.map((v, j) => lerp(v, pink[j], d)) }; });
      const p = this.s.panelPose, z = this.zoom * this.zoom * (3 - 2 * this.zoom);
      p.size = this.S * (1 + (this.state === 'intro' ? .02 : 0) + z * .03); p.y = this.panelY; p.yaw = this.calm ? 0 : Math.sin(this.now * .5) * .025 + (this.state === 'won' ? Math.sin((this.now - this.wonAt) * 2.4) * .07 : 0);
      this.s.placePanel(); this.s.panelShadow = true;
      this.s.drawActors(list, seats);
    }
  }

  window.ZPlay = Play;
})();
