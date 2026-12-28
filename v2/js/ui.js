/* ui.js — everything in HTML over the 3D game: counters, words, sheets, the map and the passport.
   It shows things and reports choices; main.js decides what happens next. */
(function () {
  'use strict';
  const C = window.ZContent, G = C.GUIDE, A = window.ZArt, NS = C.STOPS.length, PER = window.ZLevels.PER, NL = NS * PER, HEX = window.ZScene ? window.ZScene.COLORS : {};
  const $ = s => document.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms));
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
  const DARK = { y: 1, w: 1, o: 1, g: 1 };       /* tile colours that need dark writing */
  const sky = s => `background:linear-gradient(${s.look.sky[0]},${s.look.sky[1]})`;
  const starTile = (fill, edge, shine) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${A.starPts(50, 53, 46, .79, 8)}" fill="${edge}"/><path d="${A.starPts(50, 48, 46, .79, 8)}" fill="${fill}"/>${shine ? `<path d="${A.starPts(50, 48, 36, .79, 8)}" fill="#fff" opacity=".18"/>` : ''}</svg>`;
  const HAND = '<svg viewBox="0 0 72 72" aria-hidden="true"><path d="M22 9c4-1.600 7.600.6 8.800 4.300l5 14.600 13.600 3.800c7.200 2.100 11 7.300 10.200 14.700l-1.200 9.800c-.7 5.600-4 9.300-9.500 10.300l-8.300 1.500c-5.500 1-9.600-.6-12.800-5L15.600 46.600c-2.200-3-1.700-6.500 1-8.300 2.500-1.600 5.500-1.100 7.900 1.300l1.900 1.900L17.600 17c-1.300-3.700.4-6.600 4.400-8z" fill="#fff" stroke="#1B2559" stroke-width="4" stroke-linejoin="round"/><path d="M37 41v9M46 42.500v9" stroke="#1B2559" stroke-width="3.400" stroke-linecap="round"/></svg>';

  class UI {
    constructor(app) { this.app = app; this.lang = 'en'; this.fx = $('#fx'); this.over = $('#over'); this.tipEl = null; }

    /* texts, with French spacing before double punctuation */
    say(o) { const s = typeof o === 'string' ? o : (o[this.lang] || o.en); return this.lang === 'fr' ? s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (\d{3})/g, '$1\u202f$2').replace(/ km²/g, '\u00a0km²') : s; }
    t(k) { return this.say(C.UI[this.lang][k]); }
    script(w) { return w.tf ? `<i lang="ber">${w.tf}</i>` : `<i lang="ar">${w.ar}</i>`; }
    lexeme(w) { return `<div class="lexeme"><b>${w.lat}</b>${C.VOICES.includes(w.id) ? `<button class="round" data-say="${w.id}" aria-label="${w.lat}">${A.ICON.sound}</button>` : ''}${this.script(w)}<span>${this.say(w)}</span></div>`; }
    portrait(id, cls) { return `<img src="img/fennec-${id}.webp" alt="" class="${cls || ''}" draggable="false">`; }

    /* ── Counters ── */
    hud(left, right, helps, colours) {
      $('#hud').hidden = false; $('#lv').innerHTML = `<span>${left}</span><span>${right}</span>`; this.progress(0, 1); this.purse();
      const box = $('#helps'); box.innerHTML = ''; box.hidden = !helps.length && !colours;
      for (const h of helps) {
        const b = el('button', 'help', A.ICON[h.icon] + `<span class="tag">${h.free > 0 ? '×' + h.free : h.price + A.DATE}</span>`);
        b.setAttribute('aria-label', `${this.t(h.icon + 'B')}, ${h.free > 0 ? this.t('free') : h.price + ' ' + this.t('dates')}`); b.dataset.help = h.id;
        b.onclick = () => this.app.useHelp(h.id, b); box.append(b);
      }
      if (colours) { const b = el('button', 'help lex', A.ICON.palette); b.setAttribute('aria-label', this.t('seeColours')); b.onclick = () => this.app.showColours(); box.append(b); }
    }
    /* how much of the scenery is found: a counter that shows where to look when touched */
    finds(list, all) {
      let b = $('#finds'); if (!b) { b = el('button', ''); b.id = 'finds'; $('#hud').after(b); b.onclick = () => this.app.seek(); }
      b.hidden = false; b.className = list.length >= all ? 'all' : ''; b.innerHTML = `<span><svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0 -11Q1.600 -1.600 11 0Q1.600 1.600 0 11Q-1.600 1.600 -11 0Q-1.600 -1.600 0 -11Z" fill="currentColor"/></svg>${list.length}/${all}</span>`; b.setAttribute('aria-label', `${this.say(G.finds)}, ${list.length}/${all}`);
      document.querySelectorAll('#sky [data-w]').forEach(n => n.classList.toggle('found', list.includes(n.dataset.w)));
      const p = this.app.play, top = p.side ? this.app.inTop + 8 : p.panelY + p.S / 2 + (p.seatY - p.fs * .5 - p.panelY - p.S / 2) / 2 - 20; b.style.top = Math.round(top) + 'px'; if (p.side) { b.style.left = 'auto'; b.style.right = '10px'; } else { b.style.left = ''; b.style.right = ''; }
    }
    seek(ms) { const v = $('#sky .view'); if (!v) return; v.classList.add('seek'); clearTimeout(this.seekT); this.seekT = setTimeout(() => v.classList.remove('seek'), ms); }
    hideHud() { this.endLesson(); if ($('#finds')) $('#finds').hidden = true; $('#hud').hidden = true; $('#helps').hidden = true; this.alert(false); this.tip(); this.hand(); this.fx.innerHTML = ''; }
    progress(a, b) { $('#fill').style.width = Math.round(a / b * 100) + '%'; }
    purse(bump) { document.querySelectorAll('.purse b').forEach(n => { n.textContent = this.app.s.dates; if (bump) this.shake(n.parentNode, 'bump'); }); }
    shake(n, c) { n.classList.remove('bump', 'nope'); void n.offsetWidth; n.classList.add(c || 'nope'); }
    alert(on) { this.fx.classList.toggle('alert', !!on); }

    /* ── Things that fly over the game ── */
    fly(n, ms) { this.fx.append(n); setTimeout(() => n.remove(), ms || 1300); return n; }
    word(c, x, y, gloss) {
      const w = C.COLOR_WORDS[c], n = el('div', 'word', `${w.lat}${gloss ? `<small>${this.say(w)}</small>` : ''}`);
      n.style.cssText = `background:${HEX[c]};color:${DARK[c] ? '#1B2559' : '#fff'};left:${x}px;top:${y}px`; const old = [...this.fx.querySelectorAll('.word')]; this.fly(n);
      const half = n.offsetWidth / 2 + 8, at = Math.max(half, Math.min(this.fx.clientWidth - half - (this.app.play.side ? 84 : 0), x)); n.style.left = at + 'px';
      for (const o of old) if (Math.abs(parseFloat(o.style.left) - at) < half + o.offsetWidth / 2) o.remove();      /* fast fingers: one readable word rather than a pile */
    }
    cheer(k, y, big, x, sub) { this.fx.querySelectorAll('.cheer').forEach(o => o.remove()); const s = C.SAY[k], n = el('div', 'cheer' + (big ? ' big' : ''), `<b>${s.lat}</b><span>${sub || this.say(s)}</span>`); n.style.cssText = `left:${x ? x + 'px' : '50%'};top:${y}px;width:96%`; if (big) n.style.animationDuration = '1.9s'; this.fly(n, big ? 2000 : 1400); }
    /* the thing of the scenery under a point; boxes = measured once for many points */
    boxes() { const a = $('#app').getBoundingClientRect(); return [...document.querySelectorAll('#sky .toy')].map(n => { const b = n.getBoundingClientRect(); return { n, x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height }; }); }
    under(x, y, boxes) {
      let hit = null, near = 9;
      for (const b of boxes || this.boxes()) { const m = Math.max(4, (44 - b.w) / 2); if (x > b.x - m && x < b.x + b.w + m && y > b.y - m && y < b.y + b.h + m) { const d = Math.hypot((x - b.x) / b.w - .5, (y - b.y) / b.h - .5); if (d < near) { near = d; hit = b.n; } } }
      return hit;
    }
    /* small or wide screens: a surprise that the mosaic, the counters or its neighbours hide completely moves to a free spot */
    unhide() {
      const app = this.app, p = app.play, W = $('#app').clientWidth, a = $('#app').getBoundingClientRect(), S = 12, toys = [...document.querySelectorAll('#sky .toy')], sky = $('#sky'); sky.classList.add('still');
      toys.forEach(n => { if (n.dataset.css === undefined) n.dataset.css = n.style.cssText; else n.style.cssText = n.dataset.css; });
      const walls = [...document.querySelectorAll('#hud, #finds:not([hidden]), #helps button')].map(n => { const b = n.getBoundingClientRect(); return [b.left - a.left - 4, b.top - a.top - 4, b.right - a.left + 4, b.bottom - a.top + 4]; }), half = p.S * .55, pts = [];
      for (let y = app.inTop + 62; y < p.horizon - 14; y += S) for (let x = 12; x < W - 8; x += S) if (!(Math.abs(x - p.mx) < half && Math.abs(y - p.panelY) < half) && !walls.some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3]) && !p.owns(x, y)) pts.push([x, y]);
      for (const w of Object.keys(app.stop.secrets)) {
        const mine = toys.filter(n => n.dataset.w === w); if (!mine.length) continue;
        const bs = this.boxes(), count = {}; let own = 0; for (const [x, y] of pts) { const h = this.under(x, y, bs), k = h ? h.dataset.w : ''; count[k] = (count[k] || 0) + 1; if (k === w) own++; } if (own >= 5) continue;
        /* the point farthest from everything else that shows */
        const n = mine[0], me = bs.find(b => b.n === n), k = Math.min(1, 64 / Math.max(me.w, me.h)), bw = me.w * k, bh = me.h * k, seen = bs.filter(b => b.n !== n && pts.some(([x, y]) => this.under(x, y, bs) === b.n)); let best = null, far = -1e9;
        for (const [x, y] of pts) { if (x < bw / 2 || x > W - bw / 2 || y + bh / 2 > p.horizon) continue; const hangs = /hang|swing/.test(n.className), d = (hangs ? (app.inTop + 62 - y) * 2.5 : n.classList.contains('solid') ? -Math.abs(y + bh / 2 - p.shore - 6) * 1.2 : 0) + Math.min(200, ...seen.map(b => Math.hypot(x - b.x - b.w / 2, (y - b.y - b.h / 2) * 1.3))); if (d > far) { far = d; best = [x, y]; } }
        if (best) { n.style.cssText = `left:${best[0] - bw / 2}px;right:auto;top:auto;margin:0;bottom:${p.horizon - best[1] - bh / 2}px;width:${bw}px`; }
      }
      sky.classList.remove('still');
    }
    /* the scenery behind the mosaic: finds what is under the finger, makes it move and says its name */
    touchSky(x, y) {
      const hit = this.under(x, y);
      if (!hit) { const sea = $('#sky .sea'), b = sea && sea.getBoundingClientRect(); if (b && y + $('#app').getBoundingClientRect().top > b.top) return this.splash(x, y); this.burst(x, y, ['#FFE3A0', '#FFFFFF']); return 'air'; }
      const q = hit.firstChild; q.classList.remove('go'); void q.offsetWidth; q.classList.add('go'); setTimeout(() => q.classList.remove('go'), 900);
      this.burst(x, y, hit.dataset.w === 'yasmin' ? ['#FFFFFF', '#FFE8EF', '#FFC9D6'] : hit.dataset.w === 'mimouza' ? ['#FFD23A', '#FFF3B0', '#FFE56E'] : ['#FFE3A0', '#FFFFFF', '#FF9E7A']); return hit.dataset.w;
    }
    splash(x, y) {
      const n = el('div', 'splash', '<i></i><i></i>'); n.style.cssText = `left:${x}px;top:${y}px`; $('#sky').append(n); setTimeout(() => n.remove(), 1000);
      this.wet = (this.wet || 0) + 1; const id = this.app.stop.id, [low, who] = window.ZWorld.low(id); if (this.wet % 2) return low;
      const f = el('div', 'fish' + (x > this.fx.clientWidth / 2 ? ' left' : ''), window.ZWorld.jump(id)); f.style.cssText = `left:${x}px;top:${y}px`; $('#sky').append(f); setTimeout(() => f.remove(), 1100); return who;
    }
    /* little stars thrown from a point, for everything drawn in HTML */
    burst(x, y, cols, k) {
      const n = el('div', 'burst'); n.style.cssText = `left:${x}px;top:${y}px`; const N = k || 8;
      n.innerHTML = '<u></u>' + Array.from({ length: N }, (_, i) => { const a = i / N * 6.283 + Math.random() * .5, d = 30 + Math.random() * 34; return `<svg viewBox="-10 -10 20 20" style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d - 8).toFixed(0)}px;color:${cols[i % cols.length]}"><path d="${A.starPts(0, 0, 9, .6, 8)}" fill="currentColor"/></svg>`; }).join('');
      $('#app').append(n); setTimeout(() => n.remove(), 700);
    }
    /* the name of a thing of the scenery; count = [found, total] the first time */
    named(w, x, y, count) {
      this.fx.querySelectorAll('.word.name').forEach(o => o.remove()); const n = el('div', 'word name', `${w.lat}<small>${this.say(w)}</small>${count ? `<em>${count[0]}/${count[1]}</em>` : ''}`); n.style.cssText = `left:${x}px;top:${y}px`; this.fly(n, 2700);
      const half = n.offsetWidth / 2 + 8; n.style.left = Math.max(half, Math.min(this.fx.clientWidth - half, x)) + 'px'; n.style.top = Math.max(this.app.inTop + 66 + n.offsetHeight * 1.5, y) + 'px';      /* never under the counters */
    }
    gain(k, x, y) { const n = el('div', 'gain', `+${k}${A.DATE}`); n.style.cssText = `left:${x}px;top:${y}px`; this.fly(n); }
    tip(text, ms) {
      if (this.tipEl) { this.tipEl.remove(); this.tipEl = null; clearTimeout(this.tipT); }
      if (!text) return;
      const n = this.tipEl = el('div', '', `${this.portrait(this.app.stop ? this.app.stop.id : 'annaba')}<span>${text}</span>`); n.id = 'tip'; n.setAttribute('role', 'status'); $('#app').append(n); if (ms) this.tipT = setTimeout(() => this.tip(), ms);
    }
    hand(x, y) { let n = $('#hand'); if (x === undefined) { if (n) n.remove(); return; } if (!n) { n = el('div', '', HAND); n.id = 'hand'; this.fx.append(n); } n.style.left = x + 'px'; n.style.top = y + 'px'; }

    /* ── Nour speaks: a bubble, and a light on what is being explained ──
       box = [x, y, w, h] or nothing; act = the game stays playable. Resolves with 'next', 'skip', or 'gone' */
    lesson(text, box, o) {
      this.endLesson(); this.tip(); o = o || {}; const W = $('#app').clientWidth, H = $('#app').clientHeight;
      const n = el('div', 'lesson' + (o.act ? ' act' : ''), `${box ? `<i class="spot" style="left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px"></i>` : '<i class="spot" style="left:50%;top:-40px;width:0;height:0"></i>'}
        <div class="nour" role="dialog" aria-live="polite">${this.portrait(this.app.stop.id)}<div class="bubble"><b>${G.name.lat}${o.of ? `<em>${o.n}/${o.of}</em>` : ''}</b><p>${this.pop(this.say(text))}</p>${o.act ? '' : `<small>${this.say(G.more)}</small>`}</div></div>${o.of ? `<button class="skip">${this.say(G.skip)}</button>` : ''}`);
      $('#app').append(n); this.talk = n; const b = n.querySelector('.nour'), h = b.offsetHeight, side = this.app.play.side;
      /* beside, under or over the light, never on it */
      const top = this.app.inTop + 66, low = H - h - this.app.inBot - 14; let y = low;
      if (box) { const under = box[1] + box[3] + 14, over = box[1] - h - 14; if (side && box[2] > W * .6) y = low; else if (side) y = Math.max(top, Math.min(low, box[1] + box[3] / 2 - h / 2)); else y = under <= low ? Math.min(low, under) : over >= top ? over : box[1] + box[3] / 2 > H / 2 ? top : low; if (side) { b.style.width = Math.min(340, W * .39) + 'px'; b.style.margin = '0'; b.style.right = 'auto'; b.style.left = box[0] + box[2] / 2 > W / 2 ? '12px' : W - Math.min(340, W * .39) - 12 + 'px'; } }
      /* a tap is expected: the mosaic has to stay in sight, so the bubble goes under the fennec, or in the sky on a small screen */
      if (o.act && box) { y = box[1] + box[3] + 8 <= low ? low : top; if (side) { b.style.left = 'auto'; b.style.right = '12px'; y = H - b.offsetHeight - this.app.inBot - 10; } }
      b.style.top = y + 'px'; this.app.sound('voice', 'fennec', 'y');
      return new Promise(done => { this.talkDone = done; const k = n.querySelector('.skip'); if (k) k.onclick = e => { e.stopPropagation(); this.app.sound('tap'); this.endLesson('skip'); }; const t0 = performance.now(); if (!o.act) n.onclick = () => { if (performance.now() - t0 > 180) { this.app.sound('tap'); this.endLesson('next'); } }; });
    }
    endLesson(how) { if (this.talk) { this.talk.remove(); this.talk = null; } const d = this.talkDone; this.talkDone = null; if (d) d(how || 'gone'); }

    /* ── Sheets ── */
    open(cls, html, label) {
      this.close(); this.tip();
      const v = el('div', 'veil ' + cls), s = el('div', 'sheet', html); s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); if (label) s.setAttribute('aria-label', label);
      s.querySelectorAll('[data-say]').forEach(b => { b.onclick = () => this.app.speak(b.dataset.say); });
      s.tabIndex = -1; v.append(s); this.over.append(v); this.sheet = v; const ua = navigator.userActivation; if (!ua || ua.hasBeenActive) s.focus({ preventScroll: true }); return s;
    }
    close() { if (this.sheet) { this.sheet.remove(); this.sheet = null; } }
    /* resolves with the data-go of the button pressed */
    choice(s) { return new Promise(done => { s.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => { this.app.sound('tap'); done(b.dataset.go); }; }); }); }

    /* the very first screen: one tap on a language; the one of the phone comes in colour */
    tongue() {
      const names = { en: 'English', fr: 'Français', es: 'Español', de: 'Deutsch', it: 'Italiano' }, ask = this.say({ en: 'Choose your language', fr: 'Choisis ta langue', es: 'Elige tu idioma', de: 'Wähle deine Sprache', it: 'Scegli la tua lingua' });
      return this.choice(this.open('dark mid', `<h2 class="center">${C.SAY.marhba.lat}</h2><p class="center">${ask}</p><div class="tongues">${Object.keys(names).map(l => `<button class="btn ${this.lang === l ? '' : 'soft'}" data-go="${l}" lang="${l}">${names[l]}</button>`).join('')}</div>`, ask));
    }

    art(card, secret) {
      const st = C.STOPS[card.stop];
      return `<div class="art${secret ? ' secret' : ''}" style="${sky(st)}">${A.card(card.id)}</div>`;
    }

    /* the fennec who hosts the quiz: it waits, jumps for joy, or shrugs */
    buddy() { return `<div class="buddy" aria-hidden="true">${this.portrait(this.app.stop ? this.app.stop.id : 'annaba')}<i>?</i></div>`; }
    mood(s, m) { const b = s.querySelector('.buddy'); if (!b) return; b.className = 'buddy ' + m; b.lastChild.textContent = m === 'yes' ? '!' : m === 'no' ? '…' : '?'; }
    pop(text) { return text.split(' ').map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(' '); }
    /* dates fly from a point to the purse */
    coins(from, n) {
      const box = $('#app').getBoundingClientRect(), a = from.getBoundingClientRect(), t = document.querySelector('#hud .purse').getBoundingClientRect(); if (!t.width || !from.animate) return;
      const x = a.left + a.width / 2 - box.left, y = a.top + a.height / 2 - box.top, X = t.left + t.width / 2 - box.left, Y = t.top + t.height / 2 - box.top;
      for (let i = 0; i < n; i++) { const d = el('div', 'coin', A.DATE); $('#app').append(d); const sx = x + (Math.random() - .5) * 70, sy = y - 20 - Math.random() * 50, an = d.animate([{ transform: `translate(${x}px,${y}px) scale(.2)` }, { transform: `translate(${sx}px,${sy}px) scale(1.25)`, offset: .35, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: `translate(${X}px,${Y}px) scale(.6)` }], { duration: 760, delay: i * 55, fill: 'both' }); an.onfinish = () => { d.remove(); if (i % 2 === 0) { this.app.sound('gold'); this.shake(document.querySelector('#hud .purse'), 'bump'); } }; }
    }
    /* right or wrong among a few answers; returns true when right */
    async pick(s, list, slow) {
      const box = s.querySelector('.answers'), order = list.map((a, i) => ({ a, ok: i === 0 })).sort(() => Math.random() - .5);
      box.innerHTML = ''; box.classList.remove('done');
      const good = await new Promise(done => order.forEach((o, i) => {
        const b = el('button', 'ans', `<span>${o.a}</span>${A.ICON[o.ok ? 'check' : 'cross']}`); o.b = b; b.dataset.ok = o.ok ? 1 : 0; b.style.setProperty('--i', i);
        b.onclick = () => {
          if (box.classList.contains('done')) return; box.classList.add('done'); order.forEach(q => q.b.classList.add(q.ok ? 'good' : q === o ? 'bad' : 'off')); this.app.sound(o.ok ? 'right' : 'wrong'); this.app.buzz(o.ok ? [15, 30, 25] : 30); this.mood(s, o.ok ? 'yes' : 'no');
          if (o.ok) { const r = b.getBoundingClientRect(), f = $('#app').getBoundingClientRect(); [.15, .5, .85].forEach((k, n) => setTimeout(() => this.burst(r.left - f.left + r.width * k, r.top - f.top + r.height * .4, ['#FFD66B', '#FF7C70', '#2BB3A3', '#FFFFFF'], 12), n * 90)); }
          done(o.ok);
        };
        box.append(b);
      }));
      await wait(good ? slow || 1150 : Math.max(2000, slow || 0));      /* time to read the right one */
      return good;
    }

    /* a line from Nour, the first time only */
    once(k) { const s = this.app.s; if (s.known[k]) return ''; s.known[k] = 1; this.app.save(); return `<p class="hint">${this.say(G[k])}</p>`; }
    /* after a mosaic: a picture hidden under zellige. Tiles fall one by one while you think; the answer sends them all flying */
    async guess(card) {
      const cols = ['#17808C', '#F2B63D', '#D9493A', '#FFF5DC', '#2764EB'], NX = 6, NY = 4, star = `<svg viewBox="0 0 20 20"><path d="${A.starPts(10, 10, 8.600, .765, 8)}" fill="currentColor"/></svg>`;
      const s = this.open('quiz', `<div class="stage">${this.art(card)}<div class="cover" style="--nx:${NX}">${Array.from({ length: NX * NY }, (_, i) => { const x = i % NX, y = Math.floor(i / NX), k = (x + y * 2) % 5; return `<i style="--c:${cols[k]};color:${cols[(k + 3) % 5]};--d:${((x - 2.5) ** 2 + (y - 1.5) ** 2) * 28 | 0}ms;--r:${(x % 2 ? 1 : -1) * (120 + y * 60)}deg">${star}</i>`; }).join('')}</div>${this.buddy()}</div><h2 class="ask">${this.pop(this.say(card.q))}</h2>${this.once('quiz')}<div class="answers"></div>`, this.t('guess'));
      this.app.sound('card');
      const tiles = [...s.querySelectorAll('.cover i')].sort(() => Math.random() - .5); let n = 0;
      const fall = setInterval(() => { if (!s.isConnected || n >= 10) return clearInterval(fall); tiles[n++].classList.add('fall'); }, 1500);      /* slow and silent: a little life, no countdown */
      tiles.forEach(t => { t.onclick = () => { if (t.classList.contains('fall') || n >= 13) return; n++; t.classList.add('fall'); this.app.sound('tile', n); }; });      /* impatient fingers may help */
      const answers = card.a.map(a => this.say(a)), box = s.querySelector('.answers'), watch = new MutationObserver(() => { if (box.classList.contains('done')) { watch.disconnect(); clearInterval(fall); s.querySelector('.cover').classList.add('open'); } }); watch.observe(box, { attributes: true });
      return this.pick(s, answers, 1500);
    }
    async story(card, good, gain, last) {
      const s = this.open('quiz', `<div class="stage">${this.art(card)}${this.buddy()}</div><p class="verdict${good ? '' : ' no'}"><span>${this.t(good ? 'right' : 'wrong')}</span><span class="pill">+${gain}${A.DATE}</span></p>
        <h2>${this.pop(this.say(card.t))}</h2><p class="fact">${this.say(card.f)}</p>${this.lexeme(card.w)}
        <div class="row"><button class="btn wide" data-go="next">${this.t('next')}</button></div>`, this.say(card.t));
      s.querySelector('.art').classList.add('live'); this.mood(s, good ? 'yes' : 'no'); s.querySelector('.lexeme').onclick = e => { this.shake(e.currentTarget, 'jolt'); this.app.sound('found'); };
      this.app.sound('date'); this.app.speak(card.w.id); setTimeout(() => { const p = s.querySelector('.verdict .pill'); if (p && p.isConnected) this.coins(p, Math.min(9, Math.ceil(gain / 2))); }, 350);
      return this.choice(s);
    }

    /* passport check: a word, a meaning or a picture, then the stamp */
    async control(words, title) {
      const others = C.CARDS.map(c => c.w).concat(Object.values(C.COLOR_WORDS)); let score = 0; const marks = [];
      for (let i = 0; i < words.length; i++) {
        const w = words[i], card = C.CARDS.find(c => c.w.id === w.id), pic = i % 3 === 2 && card, back = pic || i % 3 === 1, dots = words.map((_, k) => `<i class="${k < i ? (marks[k] ? 'g' : 'b') : k === i ? 'now' : ''}"></i>`).join('');
        const label = x => back ? x.lat : this.say(x), pool = others.filter(o => o.id !== w.id && label(o) !== label(w) && !label(o).includes(',')).sort(() => Math.random() - .5);
        const s = this.open('quiz', `<div class="head"><h2>${title}</h2><div class="dots" aria-hidden="true">${dots}</div></div>
          <div class="stage">${pic ? this.art(card).replace('class="art', 'class="live art') : ''}<div class="quizword">${back ? `<b>${this.say(w)}</b>` : `<b>${w.lat}</b>${this.script(w)}`}</div>${this.buddy()}</div>${words.length > 1 ? this.once('check') : ''}<div class="answers"></div>`, title);
        if (i) s.style.animation = 'none';
        const ok = await this.pick(s, [label(w), label(pool[0]), label(pool[1])], 1000); marks.push(ok); if (ok) score++;
      }
      return score;
    }
    async stamped(stop, i, gain) {
      const st = C.STOPS[i], s = this.open('', `<div class="page">${A.stamp(st.id, this.say(st.name), st.look.main, 'n')}</div><h2 class="center">${this.t('stampOk')}</h2>${gain ? `<p class="center"><span class="pill" style="background:#FFF1C9;box-shadow:none">+${gain}${A.DATE}</span></p>` : ''}<button class="btn wide" data-go="ok">${this.t('next')}</button>`, this.t('stampOk'));
      setTimeout(() => this.app.sound('stamp'), 620);
      setTimeout(() => { if (!s.isConnected) return; const g = s.querySelector('.page').getBoundingClientRect(), f = $('#app').getBoundingClientRect(); [.25, .5, .75].forEach(k => this.burst(g.left - f.left + g.width * k, g.top - f.top + g.height * .5, ['#FFD66B', '#FF7C70', '#2BB3A3'], 12)); this.app.buzz(40); const p = s.querySelector('.pill'); if (p) this.coins(p, 9); }, 760);
      return this.choice(s);
    }
    /* a page of the story, over the picture of the stop */
    page(i, title, text, btn, extra) {
      const st = C.STOPS[i];
      return this.choice(this.open('dark story', `<div class="postcard" style="${sky(st)}"><div class="ground" style="background:${st.look.floor[1]}"></div>${A.landmark(st.id).replace('<svg', '<svg class="scene"')}${extra || ''}${this.portrait(st.id)}</div><h2>${this.pop(this.say(title))}</h2><p>${this.say(text)}</p><button class="btn wide" data-go="ok">${btn}</button>`, this.say(title)));
    }
    async souvenir(i) {
      const st = C.STOPS[i], s = this.choice(this.open('dark story', `<div class="mailcard"><div class="postcard" style="${sky(st)}"><div class="ground" style="background:${st.look.floor[1]}"></div>${A.landmark(st.id).replace('<svg', '<svg class="scene"')}<p class="greet">${this.say(G.souvenir)}<b>${this.say(st.name)}</b></p><div class="mark">${A.stamp(st.id, this.say(st.name), st.look.main, 'm')}</div></div><p class="note">${this.say(G.card[st.id])}<b>${G.name.lat} ${G.name.ar}</b></p></div><p class="small center">${this.say(G.keep)}</p><button class="btn wide" data-go="ok">${this.t('next')}</button>`, this.say(G.souvenir) + ' ' + this.say(st.name)));
      this.app.sound('card'); return s;
    }
    async arrival(i) {
      if (i === 0) return this.page(0, G.intro.t, G.intro.p, `${C.SAY.ayya.lat} <span style="font-weight:600;font-size:17px">${this.say(C.SAY.ayya)}</span>`, `<div class="notebook">${A.mosaic(this.app.pattern(4), HEX)}</div>`);
      const st = C.STOPS[i], hey = C.SAY.marhba;
      const s = this.open('dark', `<div class="postcard" style="${sky(st)}"><div class="ground" style="background:${st.look.floor[1]}"></div>${A.landmark(st.id).replace('<svg', '<svg class="scene"')}
          <div class="where">${A.where(st.id, st.look.main)}</div>${this.portrait(st.id)}<p class="hey">${hey.lat}<small>${this.say(hey)}</small></p></div>
        <div class="place"><h2>${this.say(st.name)}</h2>${this.script(st.tf && !st.ar ? st : { ar: st.ar })}</div><p>${this.say(st.line)}. ${this.t('wearing')} ${this.say(st.wear)}.</p>
        <button class="btn wide" data-go="ok">${C.SAY.ayya.lat} <span style="font-weight:600;font-size:17px">${this.say(C.SAY.ayya)}</span></button>`, this.say(st.name));
      return this.choice(s);
    }

    fail(price, free, rich, tries) {
      const m = C.SAY.maalich, st = this.app.stop;
      const s = this.open('dark mid', `${this.portrait(st.id, 'mascot')}<div class="says"><b>${m.lat}</b><span>${this.say(m)}</span></div><p class="center">${this.t('failText')}</p>
        <button class="btn yel wide" data-go="more"${free || rich ? '' : ' disabled'}>${this.t('oneMore')} <span class="price">${free ? this.t('free') : price + A.DATE}</span></button>
        <button class="btn wide" data-go="retry">${A.ICON.retry}${this.t('retry')}</button><p class="small center">${G.name.lat} : ${this.say(G.lost[Math.max(0, tries - 1) % 3])}</p>`, m.lat);
      return this.choice(s);
    }
    toggles() {
      const s = this.app.s, row = (k, icon, name) => `<button class="opt" role="switch" aria-checked="${!!s[k]}" data-set="${k}">${A.ICON[icon]}<span>${name || this.t(k)}</span><span class="switch"></span></button>`;
      return row('sound', 'sound') + row('music', 'music') + row('tips', 'check', this.say(G.tips));
    }
    wire(s) { s.querySelectorAll('[data-set]').forEach(b => { b.onclick = () => { const k = b.dataset.set, v = !this.app.s[k]; b.setAttribute('aria-checked', v); this.app.set(k, v); this.app.sound('tap'); }; }); return s; }
    pause(canMap) {
      const s = this.wire(this.open('dark mid', `<h2 class="center">${this.t('paused')}</h2>${this.toggles()}<button class="btn wide" data-go="resume">${A.ICON.play}${this.t('resume')}</button>
        <button class="btn soft wide" data-go="restart">${A.ICON.retry}${this.t('restart')}</button>${canMap ? `<button class="btn soft wide" data-go="map">${A.ICON.map}${this.t('home')}</button>` : ''}`, this.t('paused')));
      return this.choice(s);
    }
    settings() {
      const s = this.wire(this.open('dark mid', `<h2 class="center">${this.t('settings')}</h2>${this.toggles()}<div class="langs" role="group" aria-label="${this.t('language')}">${C.LANGS.map(l => `<button data-lang="${l}" aria-pressed="${this.lang === l}" lang="${l}">${{ en: 'English', fr: 'Français', es: 'Español', de: 'Deutsch', it: 'Italiano' }[l]}</button>`).join('')}</div>
        <button class="btn wide" data-go="ok">${this.t('done')}</button><button class="btn soft wide" data-go="learn">${this.say(G.replay)}</button><p class="small center">${this.t('credits')}${C.STOPS.filter(q => q.music && q.music.credit).map(q => `<br>♪ ${q.music.credit}`).join('')}</p><button class="btn text" data-go="reset">${this.t('reset')}</button>`, this.t('settings')));
      s.querySelectorAll('[data-lang]').forEach(b => { b.onclick = () => { this.app.setLang(b.dataset.lang); this.app.openSettings(); }; });
      return this.choice(s);
    }
    confirm(title, yes) { return this.choice(this.open('dark mid', `<h2 class="center">${title}</h2><button class="btn wide" data-go="no">${this.t('cancel')}</button><button class="btn text" data-go="yes">${yes}</button>`, title)); }
    colours(list) {
      const s = this.open('dark mid', `<h2 class="center">${this.t('colours')}</h2><div class="swatches">${list.map(c => { const w = C.COLOR_WORDS[c]; return `<div class="sw" style="--c:${HEX[c]}"><b>${w.lat}</b><span>${this.say(w)}</span><i lang="ar">${w.ar}</i></div>`; }).join('')}</div><button class="btn wide" data-go="ok">${this.t('resume')}</button>`, this.t('colours'));
      return this.choice(s);
    }
    newHelp(h) { return this.choice(this.open('dark mid', `<div class="helpart">${A.ICON[h.icon]}</div><div class="center"><p class="small">${this.t('newHelp')}</p><h2>${this.t(h.icon + 'B')}</h2></div><p class="center">${this.t(h.icon + 'D')}</p><button class="btn wide" data-go="ok">${this.t('go')}</button>`, this.t('newHelp'))); }
    finale() { const e = C.SAY.essaha; return this.choice(this.open('dark mid', `${this.portrait('biskra', 'mascot')}<div class="says"><b style="font-size:34px">${e.lat}</b><span>${this.say(e)}</span></div><h2 class="center">${this.t('finished')}</h2><div class="allstamps">${C.STOPS.map((st, i) => A.stamp(st.id, this.say(st.name), st.look.main, 'f' + i)).join('')}</div><p class="center">${this.t('finishedText')}</p><button class="btn wide" data-go="ok">${this.t('next')}</button>`, this.t('finished'))); }

    /* a discovery seen again, with its mosaic */
    async replay(card, n) {
      const s = this.open('dark', `<div class="head"><h2>${this.say(card.t)}</h2><button class="round" data-go="close" aria-label="${this.t('close')}">${A.ICON.close}</button></div>${this.art(card)}<p class="fact">${this.say(card.f)}</p>${this.lexeme(card.w)}<button class="btn wide" data-go="play">${A.ICON.play}${this.t('play')} <span style="font-weight:600;font-size:17px">${this.t('level')} ${n + 1}</span></button>`, this.say(card.t));
      return this.choice(s);
    }

    /* ── The map ── */
    map() {
      this.close(); this.hideHud(); const app = this.app, s = app.s, done = s.lv, box = $('#map'); box.hidden = false; box.innerHTML = '';
      const W = Math.min(box.clientWidth || 390, 480), TOP = 268, STEP = 336, H = TOP + STEP * 10 + 150;
      const N = (NS + C.SOON.length) * PER, pts = [], at = i => { const k = Math.floor(i / PER), j = i % PER, left = k % 2 === 1; const x = [.59, .84, .64, .86, .62][j]; return [W * (left ? 1 - x : x), TOP + k * STEP + [-46, 18, 82, 148, 214][j]]; };
      for (let i = 0; i < N; i++) pts.push(at(i));
      let d = `M${pts[0]}`; for (let i = 0; i < N - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], e = pts[Math.min(N - 1, i + 2)]; d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; }
      const sc = el('div', 'scroll'), land = el('div', 'land'); land.style.height = H + 'px';
      const wave = (y, col, k) => { let q = `M-400 ${H}V${y}`; for (let x = -400; x < W + 400; x += 80) q += `q20 ${-k} 40 0t40 0`; return `<path d="${q}V${H}Z" fill="${col}"/>`; };
      const Y = k => TOP + k * STEP - 130;
      const deco = [];
      for (let k = 0; k < 10; k++) { const left = k % 2 === 1; [[.10, 158], [.40, 196], [.46, 40], [.20, 236]].forEach(([x, y], j) => { const px = W * (left ? 1 - x : x), py = TOP + k * STEP + y; deco.push('<g class="tree">' + (k < 6 ? `<g transform="translate(${px} ${py}) scale(${.8 + j * .12})"><path d="M0 8V-4" stroke="#7A4A2B" stroke-width="4" stroke-linecap="round"/><ellipse cx="0" cy="-12" rx="14" ry="12" fill="#5DA552"/><ellipse cx="5" cy="-16" rx="8" ry="6" fill="#7DBE6C"/></g>`  : `<g transform="translate(${px} ${py})">${A.palm(0, 0, .62 + j * .1)}</g>`) + '</g>'); }); }
      land.innerHTML = `<svg class="terrain" viewBox="0 0 ${W} ${H}" style="overflow:visible" aria-hidden="true"><path d="M-400 0H${W + 400}V${H}H-400Z" fill="#17808C"/>${[[40, 90], [300, 60], [210, 128], [90, 168], [340, 150]].map(([x, y]) => `<path d="M${x / 390 * W} ${y}q8 -7 16 0t16 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`).join('')}
        ${wave(Y(0), '#F6E3B4', 7)}${wave(Y(0) + 14, '#A7D08A', 7)}${wave(Y(3), '#93C47B', 9)}${wave(Y(4) + 6, '#A7D08A', 9)}${wave(Y(6), '#DDCB8E', 10)}${wave(Y(7), '#F1CC85', 10)}${wave(Y(8), '#EBAA6C', 12)}${wave(Y(9), '#D98B57', 12)}${wave(H - 40, '#C97745', 14)}
        ${deco.join('')}<path d="${d}" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" opacity=".9"/><path d="${d}" fill="none" stroke="#E3D2A6" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 13"/></svg>`;
      const logo = el('h1', 'logo', 'Zelij Jam'); logo.style.top = 'calc(var(--top) + 78px)'; land.append(logo);
      C.STOPS.forEach((st, k) => {
        const left = k % 2 === 1, open = done >= k * PER, g = el('div', open ? '' : 'far'), x = W * (left ? .745 : .255), y = TOP + k * STEP - 8;
        g.innerHTML = `<button class="sticker" aria-label="${this.say(st.name)}" style="left:${x}px;top:${y}px;${sky(st)}">${A.landmark(st.id)}</button><p class="label" style="left:${x}px;top:${y + 78}px;--c:${st.look.main}">${this.say(st.name)}<i lang="${st.ar ? 'ar' : 'ber'}">${st.ar || st.tf}</i></p>`; g.firstChild.onclick = () => { this.shake(g.firstChild, 'bump'); app.sound('voice', 'chems'); }; land.append(g);
      });
      C.SOON.forEach((st, j) => {
        const k = NS + j, left = k % 2 === 1, x = W * (left ? .745 : .255), y = TOP + k * STEP - 8, g = el('div', 'soon', `<button class="sticker" aria-label="${st.name}, ${this.t('soon')}" style="left:${x}px;top:${y}px">${starTile('#FFF5DC', '#E3C27A', 1)}<span>${this.t('soon')}</span></button><p class="label" style="left:${x}px;top:${y + 78}px;--c:#D1452F">${st.name}<i lang="ar">${st.ar}</i></p>`);
        g.firstChild.onclick = () => { this.shake(g.firstChild, 'bump'); app.sound('floor', k); }; land.append(g);
      });
      pts.forEach(([x, y], i) => {
        const st = C.STOPS[Math.floor(i / PER)] || C.SOON[Math.floor(i / PER) - NS], isDone = i < done && i < NL, now = i === done && i < NL, b = el('button', 'node' + (now ? ' now' : isDone ? '' : ' lock')); b.style.cssText = `left:${x}px;top:${y}px`;
        b.innerHTML = isDone ? `<img alt="" data-m="${i}">` : now ? starTile('#FFC021', '#C98A00', 1) + `<span>${i + 1}</span>${this.portrait(st.id, 'me')}` : starTile('#EEF2FB', '#C3CEE6') + `<span>${i + 1}</span>`;
        b.setAttribute('aria-label', `${this.t('level')} ${i + 1}, ${this.say(st.name)}`); if (!isDone && !now) b.setAttribute('aria-disabled', 'true');
        b.onclick = () => { if (isDone) app.seeCard(i); else if (now) app.startLevel(i); else { app.sound('bad'); this.shake(b); this.tip(this.t(i < NL ? 'locked' : 'soon'), 2200); } };
        land.append(b);
      });
      sc.append(land); box.append(sc);
      land.querySelectorAll('.label').forEach(n => { const h = n.offsetWidth / 2 + 6, x = parseFloat(n.style.left); n.style.left = Math.max(h, Math.min(W - h, x)) + 'px'; });
      const top = el('div', 'bar-top', `<button class="round" id="bSet" aria-label="${this.t('settings')}">${A.ICON.gear}</button><button id="bShare" class="round" aria-label="${this.t('share')}">${A.ICON.share}</button><span class="gap"></span><span class="pill purse"><b>${s.dates}</b>${A.DATE}</span><button class="round" id="bPass" aria-label="${this.t('passport')}">${A.ICON.pass}</button>`); box.append(top);
      const today = app.today(), had = s.daily === today, endless = done >= NL;
      const bot = el('div', 'bar-bot', `<button class="btn yel" id="bPlay"><span>${this.t('play')}<small>${endless ? this.t('endless') : `${this.t('level')} ${done + 1}`}</small></span></button>${done >= PER ? `<button class="btn day" id="bDay"${had ? ' disabled' : ''}>${A.ICON.sun}<span>${had ? this.t('dailyDone') : this.t('daily')}</span></button>` : ''}`); box.append(bot);
      $('#bSet').onclick = () => { app.sound('tap'); app.openSettings(); }; $('#bPass').onclick = () => { app.sound('tap'); this.passport(); }; $('#bPlay').onclick = () => { app.sound('tap'); app.startLevel(done); };
      if ($('#bDay')) $('#bDay').onclick = () => { app.sound('tap'); app.startDaily(); };
      const target = pts[Math.min(done, NL - 1)][1]; sc.scrollTop = done === 0 ? 0 : target - box.clientHeight * .46;
      /* finished mosaics, drawn little by little */
      const imgs = [...land.querySelectorAll('[data-m]')].reverse(), next = () => { const m = imgs.shift(); if (!m || !m.isConnected) return; m.src = app.medal(+m.dataset.m); setTimeout(next, 12); }; next();
    }
    leaveMap() { $('#map').hidden = true; $('#map').innerHTML = ''; }

    /* ── The passport ── */
    passport(tab) {
      this.close(); const s = this.app.s, v = el('div', 'book'); v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', this.t('passport'));
      const rank = C.UI[this.lang].rank[s.lv >= NL ? 2 : s.lv >= PER * 3 ? 1 : 0];
      v.innerHTML = `<header><h2>${this.t('passport')} <span style="font-weight:600;font-size:18px;color:var(--soft)">${rank}</span></h2><button class="round" aria-label="${this.t('close')}">${A.ICON.close}</button></header><div class="tabs" role="tablist">${['stamps', 'cards', 'words'].map(k => `<button role="tab" data-tab="${k}">${this.t(k)}</button>`).join('')}</div><div class="pagebody"></div>`;
      this.over.append(v); this.sheet = v; v.querySelector('.round').onclick = () => { this.app.sound('tap'); this.close(); };
      const body = v.querySelector('.pagebody'), show = k => {
        v.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === k)); body.scrollTop = 0;
        if (k === 'stamps') body.innerHTML = `<div class="stamps">${C.STOPS.map((st, i) => (i < s.stamps ? `<button class="stampb" data-s="${i}" aria-label="${this.say(G.souvenir)} ${this.say(st.name)}">${A.stamp(st.id, this.say(st.name), st.look.main, 'p' + i)}</button>` : `<div class="empty">${this.say(st.name)}</div>`)).join('')}${C.SOON.map(q => `<div class="empty">${q.name}</div>`).join('')}</div>`;
        body.querySelectorAll('[data-s]').forEach(b => { b.onclick = async () => { await this.souvenir(+b.dataset.s); this.passport('stamps'); }; });
        if (k === 'cards') {
          body.innerHTML = `<div class="finds">${C.CARDS.map((c, i) => (i < s.lv ? `<button class="find" data-c="${i}">${this.art(c)}<b>${this.say(c.t)}</b></button>` : `<button class="find empty" disabled aria-label="${this.t('level')} ${i + 1}">${i + 1}</button>`)).join('')}</div>`;
          body.querySelectorAll('[data-c]').forEach(b => { b.onclick = async () => { this.app.sound('card'); const go = await this.replay(C.CARDS[+b.dataset.c], +b.dataset.c); if (go === 'play') { this.close(); this.app.startLevel(+b.dataset.c); } else this.passport('cards'); }; });
        } else if (k === 'words') {
          const list = C.CARDS.slice(0, s.lv).map(c => c.w).concat(...C.STOPS.map(st => Object.entries(st.secrets).filter(([k]) => (s.found[st.id] || []).includes(k)).map(([, w]) => w))), cols = Object.keys(C.COLOR_WORDS).filter(c => (s.seen[c] || 0) > 0);
          const li = (w, sw) => `<div class="wl"><div><b>${w.lat}</b><span>${this.say(w)}</span></div>${this.script(w)}</div>`;
          body.innerHTML = `<div class="wordlist">${cols.length ? `<h3>${this.t('colours')}</h3><div class="swatches">${cols.map(c => { const w = C.COLOR_WORDS[c]; return `<div class="sw" style="--c:${HEX[c]};background:#fff"><b>${w.lat}</b><span>${this.say(w)}</span><i lang="ar">${w.ar}</i></div>`; }).join('')}</div>` : ''}<h3>${this.t('words')}</h3>${list.length ? list.map(w => li(w)).join('') : `<p>${this.t('emptyWords')}</p>`}</div>`;
        }
      };
      v.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => { this.app.sound('tap'); show(b.dataset.tab); }; });
      show(tab || 'stamps');
    }
  }
  window.ZUI = UI;
})();
