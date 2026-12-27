/* art.js — all the drawings outside the 3D game: stamps, icons and the drawing kit (the scenery and landmarks of each stop are in world.js).
   Everything is drawn in SVG with a handful of helpers, so the game stays light and sharp on any screen. */
(function (root) {
  'use strict';
  const n = v => Math.round(v * 10) / 10;
  const c = (x, y, r, f, o) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"${o ? ` opacity="${o}"` : ''}/>`;
  const e = (x, y, a, b, f, t, o) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}"${t ? ` transform="rotate(${n(t)} ${n(x)} ${n(y)})"` : ''}${o ? ` opacity="${o}"` : ''}/>`;
  const r = (x, y, w, h, k, f, t, o) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(k)}" fill="${f}"${t ? ` transform="rotate(${n(t)} ${n(x + w / 2)} ${n(y + h / 2)})"` : ''}${o ? ` opacity="${o}"` : ''}/>`;
  const p = (d, f, o) => `<path d="${d}" fill="${f}"${o ? ` opacity="${o}"` : ''}/>`;
  const l = (d, s, w, o) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o ? ` opacity="${o}"` : ''}/>`;
  const g = (t, ...k) => `<g transform="${t}">${k.join('')}</g>`;
  const rep = (k, fn) => Array.from({ length: k }, (_, i) => fn(i)).join('');
  const starPts = (x, y, R, k, m, o) => rep(m * 2, i => { const a = (o || 0) + i * Math.PI / m - Math.PI / 2, q = i % 2 ? R * k : R; return `${i ? 'L' : 'M'}${n(x + q * Math.cos(a))} ${n(y + q * Math.sin(a))}`; }) + 'Z';
  const star = (x, y, R, f, m, k, o) => p(starPts(x, y, R, k || .765, m || 8, o), f);
  const text = (x, y, s, f, t, o) => `<text x="${n(x)}" y="${n(y)}" font-size="${s}" fill="${f}" text-anchor="middle" font-weight="800" font-family="'Baloo Bhaijaan 2','Trebuchet MS',sans-serif"${o || ''}>${t}</text>`;

  const NAVY = '#1B2559', BLUE = '#2563EB', SKY = '#8FC4FF', GREEN = '#0E9F6B', LEAF = '#3FA64B', DARKLEAF = '#23793A', YEL = '#FFC021', RED = '#E4432F', ORA = '#FF8316', CREAM = '#FFF6E3', SAND = '#F1D093', CLAY = '#D9683A', BROWN = '#7A4A2B', WHITE = '#FFFFFF', SHADE = '#DCE6F4', PINK = '#FFB8A8';

  /* ── Reusable things ── */
  const palm = (x, y, s, leaf, dark) => g(`translate(${n(x)} ${n(y)}) scale(${s})`,
    l('M0 0C3 -14 -1 -28 3 -42', '#9A6236', 5), l('M0 -2C3 -14 -1 -28 3 -42', '#B97B47', 2),
    ...[[-24, -40, -14, -56], [-22, -28, -12, -48], [27, -40, 18, -57], [25, -27, 17, -47], [3, -66, -4, -56]].map(([a, b, q, w], i) => p(`M3 -43Q${q} ${w} ${a} ${b}Q${q * .75 + 1} ${w + 13} 3 -43Z`, i % 2 ? (dark || DARKLEAF) : (leaf || LEAF))),
    c(0, -40, 3, '#C9722B'), c(6, -39, 3, '#C9722B'));
  const cube = (x, y, w, h, f, side, dome) => r(x, y - h, w, h, 1.5, f) + r(x + w * .72, y - h, w * .28, h, 1.5, side) + r(x - 1.5, y - h - 2, w + 3, 4, 1.5, f) + (dome ? p(`M${n(x + w * .2)} ${n(y - h - 1)}a${n(w * .3)} ${n(w * .3)} 0 0 1 ${n(w * .6)} 0Z`, dome) : '');
  const door = (x, y, w, h, f) => p(`M${n(x)} ${n(y)}v${n(-h + w / 2)}a${n(w / 2)} ${n(w / 2)} 0 0 1 ${n(w)} 0v${n(h - w / 2)}Z`, f);
  const cloud = (x, y, s, o) => g(`translate(${x} ${y}) scale(${s})`, `<g opacity="${o || .85}">` + e(0, 0, 22, 9, WHITE) + c(-7, -5, 9, WHITE) + c(6, -7, 11, WHITE) + '</g>');

  /* ── Landmarks, one per stop. Box 160 × 120, standing on y = 120 ── */
  const LAND = {};

  const landmark = id => `<svg viewBox="0 0 160 124" aria-hidden="true">${LAND[id]()}</svg>`;

  /* ── The 30 discoveries. Box 240 × 150 ── */
  const orangeSlice = (x, y, R) => c(x, y, R, ORA) + c(x, y, R * .9, '#FFE9C7') + rep(9, i => { const a = i * 40 * Math.PI / 180, b = a + 34 * Math.PI / 180, q = R * .8, m = (a + b) / 2, s = R * .12; return `<path d="M${n(x + s * Math.cos(m))} ${n(y + s * Math.sin(m))}L${n(x + q * Math.cos(a))} ${n(y + q * Math.sin(a))}A${n(q)} ${n(q)} 0 0 1 ${n(x + q * Math.cos(b))} ${n(y + q * Math.sin(b))}Z" fill="#FF9F3D" stroke="#FF9F3D" stroke-width="2" stroke-linejoin="round"/>`; });
  const flower = (x, y, s, t) => g(`translate(${x} ${y}) rotate(${t || 0}) scale(${s})`, rep(5, i => e(0, -13, 7.5, 13, i % 2 ? '#FFFDF6' : WHITE, 0).replace('/>', ` transform="rotate(${i * 72})"/>`)), rep(5, i => l(`M0 0L${n(9 * Math.sin(i * 1.257 + .6))} ${n(-9 * Math.cos(i * 1.257 + .6))}`, '#FFE08A', 2) + c(9 * Math.sin(i * 1.257 + .6), -9 * Math.cos(i * 1.257 + .6), 2.2, YEL)), c(0, 0, 4, '#F5B400'));
  const leafy = (x, y, L, t, f) => g(`translate(${x} ${y}) rotate(${t})`, p(`M0 0Q${n(L * .5)} ${n(-L * .34)} ${L} 0Q${n(L * .5)} ${n(L * .34)} 0 0Z`, f || LEAF), l(`M${n(L * .1)} 0H${n(L * .85)}`, '#FFFFFF', 1.4, .35));
  const lute = (x, y, t, s, body, dark) => g(`translate(${x} ${y}) rotate(${t}) scale(${s})`, r(-5, -92, 10, 62, 3, '#6B3E22'), p('M-7 -90L-5 -112H7L6 -90Z', '#8A5530'), rep(3, i => r(-13, -109 + i * 7, 6, 3.5, 1.5, CREAM) + r(8, -109 + i * 7, 6, 3.5, 1.5, CREAM)), p('M0 -44C30 -36 40 -8 36 12C32 36 14 44 0 44C-14 44 -32 36 -36 12C-40 -8 -30 -36 0 -44Z', dark), p('M0 -39C26 -32 35 -8 31 11C28 32 12 39 0 39C-12 39 -28 32 -31 11C-35 -8 -26 -32 0 -39Z', body), c(0, -4, 11, '#4A2A18'), star(0, -4, 8, YEL, 8), r(-13, 22, 26, 4, 2, '#4A2A18'), rep(4, i => l(`M${n(-4.5 + i * 3)} 23V-96`, '#FFF6E3', .9)));
  const note = (x, y, s, f, t) => g(`translate(${x} ${y}) rotate(${t || 0}) scale(${s})`, e(0, 0, 7, 5, f, -20), r(4.6, -30, 3, 30, 1.5, f), p('M4.6 -30Q18 -26 16 -12Q14 -20 4.6 -21Z', f));
  const candle = (x, y, w, h, f) => r(x - w / 2, y - h, w, h, w * .2, f || '#FFF3DA') + r(x + w * .12, y - h, w * .38, h, w * .2, '#F3DDB6') + e(x, y - h, w / 2, w * .14, '#FFFBEF') + l(`M${x} ${y - h}v-7`, BROWN, 2) + c(x, y - h - 16, 20, '#FFE27A', .3) + p(`M${x} ${y - h - 30}Q${x + 10} ${y - h - 14} ${x} ${y - h - 6}Q${x - 10} ${y - h - 14} ${x} ${y - h - 30}Z`, ORA) + p(`M${x} ${y - h - 20}Q${x + 5} ${y - h - 12} ${x} ${y - h - 7}Q${x - 5} ${y - h - 12} ${x} ${y - h - 20}Z`, '#FFE27A');
  const pearls = (x, y, w, d, k, f) => rep(k, i => { const t = i / (k - 1) * 2 - 1; return c(x + t * w, y + d * (1 - t * t), 3.4, f || '#FFFDF5') + c(x + t * w - 1, y + d * (1 - t * t) - 1, 1.1, WHITE); });

  const CARD = {};

  /* ── Icons, drawn on a 24 grid, coloured by the text colour ── */
  const I = (d, o) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="ic">${d}${o || ''}</svg>`;
  const S = (d, w) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w || 2.4}" stroke-linecap="round" stroke-linejoin="round"/>`, F = d => `<path d="${d}" fill="currentColor"/>`;
  const ICON = {
    pause: I(F('M7 5h3.4v14H7zM13.6 5H17v14h-3.4z')), play: I(F('M8 4.8v14.4a1 1 0 0 0 1.5.86l11.6-7.2a1 1 0 0 0 0-1.72L9.5 3.94A1 1 0 0 0 8 4.8z')), close: I(S('M6 6l12 12M18 6L6 18', 2.8)), back: I(S('M14.5 5l-7 7 7 7', 2.8)), check: I(S('M5 12.8l4.6 4.6L19 7.6', 3)), cross: I(S('M7 7l10 10M17 7L7 17', 3)),
    gear: I(p(starPts(12, 12, 10.6, .8, 8), 'currentColor') + c(12, 12, 3.6, 'var(--hole,#fff)')), map: I(S('M9 4.5L3.5 7v12.5L9 17l6 2.5 5.5-2.5V4.500L15 7 9 4.500zM9 4.500V17M15 7v12.500', 2)), home: I(S('M4 11.500L12 4.500l8 7V20h-5.500v-5h-5v5H4z', 2.3)), retry: I(S('M5 12a7.200 7.200 0 1 0 2.300-5.300M5 4.500v4h4.200', 2.6)),
    pass: I('<rect x="4.500" y="2.500" width="15" height="19" rx="2.600" fill="currentColor"/>' + p(starPts(12, 10.4, 5, .72, 8), 'var(--hole,#fff)') + '<rect x="8" y="17" width="8" height="1.800" rx=".9" fill="var(--hole,#fff)"/>'), sound: I(F('M4 9.200v5.600h3.600L13 19.500v-15L7.600 9.200z') + S('M16.200 9.200a4 4 0 0 1 0 5.600M18.600 6.600a7.600 7.600 0 0 1 0 10.800', 2)), music: I(S('M9 17.500V6l10-2v11.500', 2.4) + '<ellipse cx="6.600" cy="17.600" rx="2.800" ry="2.300" fill="currentColor"/><ellipse cx="16.600" cy="15.600" rx="2.800" ry="2.300" fill="currentColor"/>'), lock: I('<rect x="5" y="10.500" width="14" height="10" rx="2.600" fill="currentColor"/>' + S('M8 10.500V8a4 4 0 0 1 8 0v2.500', 2.4)),
    seat: I(p(starPts(12, 12, 9.8, .78, 8), 'none').replace('/>', ' stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/>') + S('M12 8.400v7.200M8.400 12h7.200', 2.6)), shuffle: I(S('M4 7.500h3.200c5 0 5.200 9 10.200 9H20M4 16.500h3.200c1.800 0 2.900-1.200 3.800-2.700M13.200 10c.9-1.400 2.200-2.500 4.200-2.500H20M17.600 4.900L20.400 7.500l-2.800 2.600M17.600 13.900l2.800 2.600-2.800 2.600', 2.2)), master: I(F('M13.700 3.200l7.100 6.200-2.900 3.300-2-1.700-1.500 1.700L7 21a1.800 1.800 0 0 1-2.700-2.400l7.300-8.400-1.700-1.500c-1.500-1.300-3.700-1.200-5.300-.3C5.900 5 10.300 2.200 13.700 3.200z')),
    share: I(S('M12 14.500V4M8 7.500L12 3.500l4 4M5 12.500v7h14v-7', 2.4)), sun: I(c(12, 12, 4.6, 'currentColor') + S('M12 2.800v2M12 19.200v2M2.800 12h2M19.200 12h2M5.500 5.500l1.400 1.400M17.100 17.100l1.400 1.400M18.500 5.500l-1.400 1.400M6.900 17.100l-1.400 1.400', 2.2)), palette: I(F('M12 3a9 9 0 0 0 0 18c1.700 0 2.300-1.200 1.800-2.300-.6-1.400.3-2.700 1.800-2.700H18a3 3 0 0 0 3-3.200C20.700 7.300 16.800 3 12 3z') + c(8, 9.4, 1.5, 'var(--hole,#fff)') + c(12.4, 7.2, 1.5, 'var(--hole,#fff)') + c(16.6, 9.8, 1.5, 'var(--hole,#fff)') + c(7.2, 13.8, 1.5, 'var(--hole,#fff)')),
    star: I(p(starPts(12, 12, 10, .765, 8), 'currentColor'))
  };
  /* a Deglet Nour date, the money of the game */
  const DATE = `<svg viewBox="0 0 24 24" class="date" aria-hidden="true">${e(12, 13, 6.4, 9, '#A94F17', 24) + e(11, 12.2, 5.2, 7.8, '#CF7327', 24) + e(9.6, 9.8, 1.6, 3.4, '#FFD08A', 24, .9) + e(16, 5.4, 3, 1.9, '#E5B84A', 24) + l('M17 4.600q1.600-1.200 2.200-3', '#8FA63A', 1.8)}</svg>`;

  /* ── Passport stamps ── */
  const STAMP = {};
  function stamp(id, name, color, uid) {
    return `<svg viewBox="0 0 120 120" class="stamp" aria-hidden="true" style="color:${color}"><defs><path id="sa${uid}" d="M60 60m-42 0a42 42 0 1 1 84 0a42 42 0 1 1 -84 0"/></defs>` +
      `<path d="${starPts(60, 60, 58, .93, 20)}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="60" r="34" fill="none" stroke="currentColor" stroke-width="2"/>` +
      `<text font-size="14.500" font-weight="800" fill="currentColor" font-family="'Baloo Bhaijaan 2','Trebuchet MS',sans-serif" letter-spacing="1"><textPath href="#sa${uid}" startOffset="25%" text-anchor="middle">${name.toUpperCase()}</textPath></text>` +
      star(18.5, 64, 3.6, 'currentColor') + star(101.5, 64, 3.6, 'currentColor') + g('translate(37 36) scale(.92)', STAMP[id]) + '</svg>';
  }

  /* the mosaic itself, drawn flat: for the album and the map */
  function mosaic(pattern, colors, o) {
    const q = pattern.pieces.map(t => `<path d="M${t.p.map(v => `${n(v[0] * 100)} ${n(-v[1] * 100)}`).join('L')}Z" fill="${colors[t.color]}"/>`).join('');
    const round = pattern.frame === 'circle';
    return `<svg viewBox="-112 -112 224 224" aria-hidden="true" class="mosaic">${round ? '<circle r="111" fill="#fff"/><circle r="101" fill="#E8DAC0"/>' : '<rect x="-111" y="-111" width="222" height="222" rx="20" fill="#fff"/><rect x="-101" y="-101" width="202" height="202" fill="#E8DAC0"/>'}<g stroke="#E8DAC0" stroke-width="1.600" stroke-linejoin="round">${q}</g></svg>`;
  }

  /* where is it: Algeria among its neighbours, with a pin */
  function where(id, color) {
    const [x, y] = root.ZGeo.at[id];
    return `<svg viewBox="-24 -14 222 206" aria-hidden="true" class="wmap"><rect x="-24" y="-14" width="222" height="206" fill="#A9DBF5"/><path d="${root.ZGeo.land}" fill="#F3E6C8" stroke="#F3E6C8" stroke-width="1.2"/><path d="${root.ZGeo.algeria}" fill="${color}" opacity=".95"/><circle cx="${x}" cy="${y}" r="15" fill="#fff" opacity=".35"/><path d="M${x} ${y}c-5 -8 -11 -12 -11 -20a11 11 0 0 1 22 0c0 8 -6 12 -11 20Z" fill="#fff"/><circle cx="${x}" cy="${y - 20}" r="4.500" fill="${color}"/></svg>`;
  }

  const card = id => `<svg viewBox="0 0 240 150" aria-hidden="true" class="cardart">${CARD[id]()}</svg>`;
  root.ZArt = { kit: { c, e, r, p, l, g, rep, star, palm, cloud, door, lute, note }, LAND, landmark, card, CARD, ICON, DATE, stamp, mosaic, STAMP, where, star, starPts, palm };
})(typeof globalThis !== 'undefined' ? globalThis : window);
