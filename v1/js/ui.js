/* ui.js — everything in HTML over the 3D game: counters, words, sheets, the map and the passport.
   It shows things and reports choices; main.js decides what happens next. */
(function () {
  'use strict';
  const C = window.ZContent, A = window.ZArt, HEX = window.ZScene ? window.ZScene.COLORS : {};
  const $ = s => document.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms));
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
  const DARK = { y: 1, w: 1, o: 1, g: 1 };       /* tile colours that need dark writing */
  const sky = s => `background:linear-gradient(${s.look.sky[0]},${s.look.sky[1]})`;
  const starTile = (fill, edge, shine) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${A.starPts(50, 53, 46, .79, 8)}" fill="${edge}"/><path d="${A.starPts(50, 48, 46, .79, 8)}" fill="${fill}"/>${shine ? `<path d="${A.starPts(50, 48, 36, .79, 8)}" fill="#fff" opacity=".18"/>` : ''}</svg>`;
  const HAND = '<svg viewBox="0 0 72 72" aria-hidden="true"><path d="M22 9c4-1.600 7.600.6 8.800 4.300l5 14.600 13.600 3.800c7.200 2.100 11 7.300 10.200 14.700l-1.200 9.800c-.7 5.600-4 9.300-9.500 10.300l-8.300 1.500c-5.500 1-9.600-.6-12.800-5L15.600 46.600c-2.200-3-1.700-6.500 1-8.300 2.500-1.600 5.500-1.100 7.900 1.300l1.900 1.900L17.600 17c-1.300-3.700.4-6.600 4.400-8z" fill="#fff" stroke="#1B2559" stroke-width="4" stroke-linejoin="round"/><path d="M37 41v9M46 42.500v9" stroke="#1B2559" stroke-width="3.400" stroke-linecap="round"/></svg>';

  const NAMES = { en: 'English', fr: 'Français', es: 'Español', de: 'Deutsch', it: 'Italiano' };
  class UI {
    constructor(app) { this.app = app; this.lang = 'en'; this.fx = $('#fx'); this.over = $('#over'); this.tipEl = null; }

    /* texts, with French spacing before double punctuation */
    say(o) { const s = typeof o === 'string' ? o : o[this.lang]; return this.lang === 'fr' ? s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (\d{3})/g, '$1\u202f$2').replace(/ km²/g, '\u00a0km²') : s; }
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
    hideHud() { $('#hud').hidden = true; $('#helps').hidden = true; this.alert(false); this.tip(); this.hand(); this.fx.innerHTML = ''; }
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
    cheer(k, y, big, x) { this.fx.querySelectorAll('.cheer').forEach(o => o.remove()); const s = C.SAY[k], n = el('div', 'cheer' + (big ? ' big' : ''), `<b>${s.lat}</b><span>${this.say(s)}</span>`); n.style.cssText = `left:${x ? x + 'px' : '50%'};top:${y}px;width:96%`; if (big) n.style.animationDuration = '1.9s'; this.fly(n, big ? 2000 : 1400); }
    gain(k, x, y) { const n = el('div', 'gain', `+${k}${A.DATE}`); n.style.cssText = `left:${x}px;top:${y}px`; this.fly(n); }
    tip(text, ms) {
      if (this.tipEl) { this.tipEl.remove(); this.tipEl = null; clearTimeout(this.tipT); }
      if (!text) return;
      const n = this.tipEl = el('div', '', text); n.id = 'tip'; n.setAttribute('role', 'status'); $('#app').append(n); if (ms) this.tipT = setTimeout(() => this.tip(), ms);
    }
    hand(x, y) { let n = $('#hand'); if (x === undefined) { if (n) n.remove(); return; } if (!n) { n = el('div', '', HAND); n.id = 'hand'; this.fx.append(n); } n.style.left = x + 'px'; n.style.top = y + 'px'; }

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
      const names = NAMES, ask = this.say({ en: 'Choose your language', fr: 'Choisis ta langue', es: 'Elige tu idioma', de: 'Wähle deine Sprache', it: 'Scegli la tua lingua' });
      return this.choice(this.open('dark mid', `<h2 class="center">${C.SAY.marhba.lat}</h2><p class="center">${ask}</p><div class="tongues">${Object.keys(names).map(l => `<button class="btn ${this.lang === l ? '' : 'soft'}" data-go="${l}" lang="${l}">${names[l]}</button>`).join('')}</div>`, ask));
    }

    art(card, secret) {
      const st = C.STOPS[card.stop];
      return `<div class="art${secret ? ' secret' : ''}" style="${sky(st)}">${card.id === 'fennec' ? this.portrait('djanet') : A.card(card.id)}</div>`;
    }

    /* right or wrong among a few answers; returns true when right */
    async pick(s, list, slow) {
      const box = s.querySelector('.answers'), order = list.map((a, i) => ({ a, ok: i === 0 })).sort(() => Math.random() - .5);
      box.innerHTML = ''; box.classList.remove('done');
      const good = await new Promise(done => order.forEach(o => {
        const b = el('button', 'ans', `${o.a}${A.ICON[o.ok ? 'check' : 'cross']}`); o.b = b; b.dataset.ok = o.ok ? 1 : 0;
        b.onclick = () => { if (box.classList.contains('done')) return; box.classList.add('done'); order.forEach(q => q.b.classList.add(q.ok ? 'good' : q === o ? 'bad' : 'off')); this.app.sound(o.ok ? 'right' : 'wrong'); done(o.ok); };
        box.append(b);
      }));
      await wait(slow || 850);
      return good;
    }

    /* after a mosaic: a guess, then the story and a new word */
    async guess(card) {
      const secret = ['khatem', 'donkey', 'foggara', 'giraffe'].includes(card.id);
      const s = this.open('', `${this.art(card, secret)}<h2 class="ask">${this.say(card.q)}</h2><div class="answers"></div>`, this.t('guess'));
      this.app.sound('card');
      return this.pick(s, card.a.map(a => this.say(a)));
    }
    async story(card, good, gain, last) {
      const s = this.open('', `${this.art(card)}<p class="verdict${good ? '' : ' no'}"><span>${this.t(good ? 'right' : 'wrong')}</span><span class="pill">+${gain}${A.DATE}</span></p>
        <h2>${this.say(card.t)}</h2><p class="fact">${this.say(card.f)}</p>${this.lexeme(card.w)}
        <div class="row"><button class="btn wide" data-go="next">${this.t('next')}</button></div>`, this.say(card.t));
      this.app.sound('date'); this.app.speak(card.w.id);
      return this.choice(s);
    }

    /* passport check: three words, then the stamp */
    async control(words, title) {
      const others = C.CARDS.map(c => c.w).concat(Object.values(C.COLOR_WORDS)); let score = 0; const marks = [];
      for (let i = 0; i < words.length; i++) {
        const w = words[i], back = i % 3 === 1, dots = words.map((_, k) => `<i class="${k < i ? (marks[k] ? 'g' : 'b') : k === i ? 'now' : ''}"></i>`).join('');
        const label = x => back ? x.lat : this.say(x), pool = others.filter(o => o.id !== w.id && label(o) !== label(w) && !label(o).includes(',')).sort(() => Math.random() - .5);
        const s = this.open('', `<div class="head"><h2>${title}</h2><div class="dots" aria-hidden="true">${dots}</div></div>
          <div class="quizword">${back ? `<b>${this.say(w)}</b>` : `<b>${w.lat}</b>${this.script(w)}`}</div><div class="answers"></div>`, title);
        if (i) s.style.animation = 'none';
        const ok = await this.pick(s, [label(w), label(pool[0]), label(pool[1])], 800); marks.push(ok); if (ok) score++;
      }
      return score;
    }
    async stamped(stop, i, gain) {
      const st = C.STOPS[i], s = this.open('', `<div class="page">${A.stamp(st.id, this.say(st.name), st.look.main, 'n')}</div><h2 class="center">${this.t('stampOk')}</h2>${i < 9 ? `<p class="center">${this.t('stampText')}</p>` : ''}${gain ? `<p class="center"><span class="pill" style="background:#FFF1C9;box-shadow:none">+${gain}${A.DATE}</span></p>` : ''}<button class="btn wide" data-go="ok">${this.t('next')}</button>`, this.t('stampOk'));
      setTimeout(() => this.app.sound('stamp'), 620);
      return this.choice(s);
    }
    async arrival(i) {
      const st = C.STOPS[i], hey = C.SAY.marhba;
      const s = this.open('dark', `<div class="postcard" style="${sky(st)}"><div class="ground" style="background:${st.look.floor[1]}"></div>${A.landmark(st.id).replace('<svg', '<svg class="scene"')}
          <div class="where">${A.where(st.id, st.look.main)}</div>${this.portrait(st.id)}<p class="hey">${hey.lat}<small>${this.say(hey)}</small></p></div>
        <div class="place"><h2>${this.say(st.name)}</h2>${this.script(st.tf && !st.ar ? st : { ar: st.ar })}</div><p>${this.say(st.line)}. ${this.t('wearing')} ${this.say(st.wear)}.</p>
        <button class="btn wide" data-go="ok">${C.SAY.ayya.lat} <span style="font-weight:600;font-size:17px">${this.say(C.SAY.ayya)}</span></button>`, this.say(st.name));
      return this.choice(s);
    }

    fail(price, free, rich) {
      const m = C.SAY.maalich, st = this.app.stop;
      const s = this.open('dark mid', `${this.portrait(st.id, 'mascot')}<div class="says"><b>${m.lat}</b><span>${this.say(m)}</span></div><p class="center">${this.t('failText')}</p>
        <button class="btn yel wide" data-go="more"${free || rich ? '' : ' disabled'}>${this.t('oneMore')} <span class="price">${free ? this.t('free') : price + A.DATE}</span></button>
        <button class="btn wide" data-go="retry">${A.ICON.retry}${this.t('retry')}</button><p class="small center">${this.t('retryHint')}</p>`, m.lat);
      return this.choice(s);
    }
    toggles() {
      const s = this.app.s, row = (k, icon) => `<button class="opt" role="switch" aria-checked="${!!s[k]}" data-set="${k}">${A.ICON[icon]}<span>${this.t(k)}</span><span class="switch"></span></button>`;
      return row('sound', 'sound') + row('music', 'music');
    }
    wire(s) { s.querySelectorAll('[data-set]').forEach(b => { b.onclick = () => { const k = b.dataset.set, v = !this.app.s[k]; b.setAttribute('aria-checked', v); this.app.set(k, v); this.app.sound('tap'); }; }); return s; }
    pause(canMap) {
      const s = this.wire(this.open('dark mid', `<h2 class="center">${this.t('paused')}</h2>${this.toggles()}<button class="btn wide" data-go="resume">${A.ICON.play}${this.t('resume')}</button>
        <button class="btn soft wide" data-go="restart">${A.ICON.retry}${this.t('restart')}</button>${canMap ? `<button class="btn soft wide" data-go="map">${A.ICON.map}${this.t('home')}</button>` : ''}`, this.t('paused')));
      return this.choice(s);
    }
    settings() {
      const s = this.wire(this.open('dark mid', `<h2 class="center">${this.t('settings')}</h2>${this.toggles()}<div class="langs" role="group" aria-label="${this.t('language')}">${C.LANGS.map(l => `<button data-lang="${l}" aria-pressed="${this.lang === l}" lang="${l}">${NAMES[l]}</button>`).join('')}</div>
        <button class="btn wide" data-go="ok">${this.t('done')}</button><p class="small center">${this.t('credits')}</p><button class="btn text" data-go="reset">${this.t('reset')}</button>`, this.t('settings')));
      s.querySelectorAll('[data-lang]').forEach(b => { b.onclick = () => { this.app.setLang(b.dataset.lang); this.app.openSettings(); }; });
      return this.choice(s);
    }
    confirm(title, yes) { return this.choice(this.open('dark mid', `<h2 class="center">${title}</h2><button class="btn wide" data-go="no">${this.t('cancel')}</button><button class="btn text" data-go="yes">${yes}</button>`, title)); }
    colours(list) {
      const s = this.open('dark mid', `<h2 class="center">${this.t('colours')}</h2><div class="swatches">${list.map(c => { const w = C.COLOR_WORDS[c]; return `<div class="sw" style="--c:${HEX[c]}"><b>${w.lat}</b><span>${this.say(w)}</span><i lang="ar">${w.ar}</i></div>`; }).join('')}</div><button class="btn wide" data-go="ok">${this.t('resume')}</button>`, this.t('colours'));
      return this.choice(s);
    }
    newHelp(h) { return this.choice(this.open('dark mid', `<div class="helpart">${A.ICON[h.icon]}</div><div class="center"><p class="small">${this.t('newHelp')}</p><h2>${this.t(h.icon + 'B')}</h2></div><p class="center">${this.t(h.icon + 'D')}</p><button class="btn wide" data-go="ok">${this.t('go')}</button>`, this.t('newHelp'))); }
    finale() { const e = C.SAY.essaha; return this.choice(this.open('dark mid', `${this.portrait('djanet', 'mascot')}<div class="says"><b style="font-size:34px">${e.lat}</b><span>${this.say(e)}</span></div><h2 class="center">${this.t('finished')}</h2><p class="center">${this.t('finishedText')}</p><button class="btn wide" data-go="ok">${this.t('next')}</button>`, this.t('finished'))); }

    /* a discovery seen again, with its mosaic */
    async replay(card, n) {
      const s = this.open('dark', `<div class="head"><h2>${this.say(card.t)}</h2><button class="round" data-go="close" aria-label="${this.t('close')}">${A.ICON.close}</button></div>${this.art(card)}<p class="fact">${this.say(card.f)}</p>${this.lexeme(card.w)}<button class="btn wide" data-go="play">${A.ICON.play}${this.t('play')} <span style="font-weight:600;font-size:17px">${this.t('level')} ${n + 1}</span></button>`, this.say(card.t));
      return this.choice(s);
    }

    /* ── The map ── */
    map() {
      this.close(); this.hideHud(); const app = this.app, s = app.s, done = s.lv, box = $('#map'); box.hidden = false; box.innerHTML = '';
      const W = Math.min(box.clientWidth || 390, 480), TOP = 268, STEP = 248, H = TOP + STEP * 10 + 150;
      const pts = [], at = i => { const k = Math.floor(i / 3), j = i % 3, left = k % 2 === 1; const x = [.60, .82, .64][j]; return [W * (left ? 1 - x : x), TOP + k * STEP + [-42, 30, 108][j]]; };
      for (let i = 0; i < 30; i++) pts.push(at(i));
      let d = `M${pts[0]}`; for (let i = 0; i < 29; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], e = pts[Math.min(29, i + 2)]; d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; }
      const sc = el('div', 'scroll'), land = el('div', 'land'); land.style.height = H + 'px';
      const wave = (y, col, k) => { let q = `M-400 ${H}V${y}`; for (let x = -400; x < W + 400; x += 80) q += `q20 ${-k} 40 0t40 0`; return `<path d="${q}V${H}Z" fill="${col}"/>`; };
      const Y = k => TOP + k * STEP - 130;
      const deco = [];
      for (let k = 0; k < 10; k++) { const left = k % 2 === 1; [[.10, 150], [.92, 128], [.47, 40]].forEach(([x, y], j) => { const px = W * (left ? 1 - x : x), py = TOP + k * STEP + y; deco.push(k < 6 ? `<g transform="translate(${px} ${py}) scale(${.8 + j * .12})"><path d="M0 8V-4" stroke="#7A4A2B" stroke-width="4" stroke-linecap="round"/><ellipse cx="0" cy="-12" rx="14" ry="12" fill="#5DA552"/><ellipse cx="5" cy="-16" rx="8" ry="6" fill="#7DBE6C"/></g>` : k === 6 ? `<g transform="translate(${px} ${py})"><rect x="-4" y="-24" width="9" height="26" rx="1.500" fill="#FFF3D8"/><rect x="-7" y="-28" width="15" height="6" rx="1.500" fill="#fff"/></g>` : `<g transform="translate(${px} ${py})">${A.palm(0, 0, .62 + j * .1)}</g>`); }); }
      land.innerHTML = `<svg class="terrain" viewBox="0 0 ${W} ${H}" style="overflow:visible" aria-hidden="true"><path d="M-400 0H${W + 400}V${H}H-400Z" fill="#3FA3E0"/>${[[40, 90], [300, 60], [210, 128], [90, 168], [340, 150]].map(([x, y]) => `<path d="M${x / 390 * W} ${y}q8 -7 16 0t16 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`).join('')}
        ${wave(Y(0), '#F6E3B4', 7)}${wave(Y(0) + 14, '#A7D08A', 7)}${wave(Y(3), '#93C47B', 9)}${wave(Y(4) + 6, '#A7D08A', 9)}${wave(Y(6), '#DDCB8E', 10)}${wave(Y(7), '#F1CC85', 10)}${wave(Y(8), '#EBAA6C', 12)}${wave(Y(9), '#D98B57', 12)}${wave(H - 40, '#C97745', 14)}
        ${deco.join('')}<path d="${d}" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" opacity=".9"/><path d="${d}" fill="none" stroke="#E3D2A6" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 13"/></svg>`;
      const logo = el('h1', 'logo', 'Zelij Jam'); logo.style.top = 'calc(var(--top) + 78px)'; land.append(logo);
      C.STOPS.forEach((st, k) => {
        const left = k % 2 === 1, open = done >= k * 3, g = el('div', open ? '' : 'far'), x = W * (left ? .745 : .255), y = TOP + k * STEP - 8;
        g.innerHTML = `<div class="sticker" style="left:${x}px;top:${y}px;${sky(st)}">${A.landmark(st.id)}</div><p class="label" style="left:${x}px;top:${y + 78}px;--c:${st.look.main}">${this.say(st.name)}<i lang="${st.ar ? 'ar' : 'ber'}">${st.ar || st.tf}</i></p>`; land.append(g);
      });
      pts.forEach(([x, y], i) => {
        const st = C.STOPS[Math.floor(i / 3)], isDone = i < done, now = i === done, b = el('button', 'node' + (now ? ' now' : isDone ? '' : ' lock')); b.style.cssText = `left:${x}px;top:${y}px`;
        b.innerHTML = isDone ? `<img alt="" data-m="${i}">` : now ? starTile('#FFC021', '#C98A00', 1) + `<span>${i + 1}</span>${this.portrait(st.id, 'me')}` : starTile('#EEF2FB', '#C3CEE6') + `<span>${i + 1}</span>`;
        b.setAttribute('aria-label', `${this.t('level')} ${i + 1}, ${this.say(st.name)}`); if (!isDone && !now) b.setAttribute('aria-disabled', 'true');
        b.onclick = () => { if (isDone) app.seeCard(i); else if (now) app.startLevel(i); else { app.sound('bad'); this.shake(b); this.tip(this.t('locked'), 2200); } };
        land.append(b);
      });
      sc.append(land); box.append(sc);
      land.querySelectorAll('.label').forEach(n => { const h = n.offsetWidth / 2 + 6, x = parseFloat(n.style.left); n.style.left = Math.max(h, Math.min(W - h, x)) + 'px'; });
      const top = el('div', 'bar-top', `<button class="round" id="bSet" aria-label="${this.t('settings')}">${A.ICON.gear}</button><button id="bShare" class="round" aria-label="${this.t('share')}">${A.ICON.share}</button><span class="gap"></span><span class="pill purse"><b>${s.dates}</b>${A.DATE}</span><button class="round" id="bPass" aria-label="${this.t('passport')}">${A.ICON.pass}</button>`); box.append(top);
      const today = app.today(), had = s.daily === today, endless = done >= 30;
      const bot = el('div', 'bar-bot', `<button class="btn yel" id="bPlay"><span>${this.t('play')}<small>${endless ? this.t('endless') : `${this.t('level')} ${done + 1}`}</small></span></button>${done >= 3 ? `<button class="btn day" id="bDay"${had ? ' disabled' : ''}>${A.ICON.sun}<span>${had ? this.t('dailyDone') : this.t('daily')}</span></button>` : ''}`); box.append(bot);
      $('#bSet').onclick = () => { app.sound('tap'); app.openSettings(); }; $('#bPass').onclick = () => { app.sound('tap'); this.passport(); }; $('#bPlay').onclick = () => { app.sound('tap'); app.startLevel(done); };
      if ($('#bDay')) $('#bDay').onclick = () => { app.sound('tap'); app.startDaily(); };
      const target = pts[Math.min(done, 29)][1]; sc.scrollTop = done === 0 ? 0 : target - box.clientHeight * .46;
      /* finished mosaics, drawn little by little */
      const imgs = [...land.querySelectorAll('[data-m]')].reverse(), next = () => { const m = imgs.shift(); if (!m || !m.isConnected) return; m.src = app.medal(+m.dataset.m); setTimeout(next, 12); }; next();
    }
    leaveMap() { $('#map').hidden = true; $('#map').innerHTML = ''; }

    /* ── The passport ── */
    passport(tab) {
      this.close(); const s = this.app.s, v = el('div', 'book'); v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', this.t('passport'));
      const rank = C.UI[this.lang].rank[s.lv >= 30 ? 2 : s.lv >= 12 ? 1 : 0];
      v.innerHTML = `<header><h2>${this.t('passport')} <span style="font-weight:600;font-size:18px;color:var(--soft)">${rank}</span></h2><button class="round" aria-label="${this.t('close')}">${A.ICON.close}</button></header><div class="tabs" role="tablist">${['stamps', 'cards', 'words'].map(k => `<button role="tab" data-tab="${k}">${this.t(k)}</button>`).join('')}</div><div class="pagebody"></div>`;
      this.over.append(v); this.sheet = v; v.querySelector('.round').onclick = () => { this.app.sound('tap'); this.close(); };
      const body = v.querySelector('.pagebody'), show = k => {
        v.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === k)); body.scrollTop = 0;
        if (k === 'stamps') body.innerHTML = `<div class="stamps">${C.STOPS.map((st, i) => (i < s.stamps ? `<div>${A.stamp(st.id, this.say(st.name), st.look.main, 'p' + i)}</div>` : `<div class="empty">${this.say(st.name)}</div>`)).join('')}</div>`;
        else if (k === 'cards') {
          body.innerHTML = `<div class="finds">${C.CARDS.map((c, i) => (i < s.lv ? `<button class="find" data-c="${i}">${this.art(c)}<b>${this.say(c.t)}</b></button>` : `<button class="find empty" disabled aria-label="${this.t('level')} ${i + 1}">${i + 1}</button>`)).join('')}</div>`;
          body.querySelectorAll('[data-c]').forEach(b => { b.onclick = async () => { this.app.sound('card'); const go = await this.replay(C.CARDS[+b.dataset.c], +b.dataset.c); if (go === 'play') { this.close(); this.app.startLevel(+b.dataset.c); } else this.passport('cards'); }; });
        } else {
          const list = C.CARDS.slice(0, s.lv).map(c => c.w), cols = Object.keys(C.COLOR_WORDS).filter(c => (s.seen[c] || 0) > 0);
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
