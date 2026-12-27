/* world.js — the living scenery behind the mosaic. Everything in it can be touched: it moves, sounds and tells its name.
   Sizes: u = height of the band of sky above the mosaic. x in % of the width, y in u above the shore (sea things: in % of the sea). */
(function (root) {
  'use strict';
  const { c, e, r, p, l, g, rep, star, palm, cloud, door } = root.ZArt.kit;
  const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;

  const basilica = () =>
    p('M0 120Q10 84 46 78Q100 66 150 80Q186 90 200 120Z', '#5B7F5E') + p('M0 120Q30 96 74 98Q130 92 200 120Z', '#48704F') +
    r(48, 50, 104, 34, 1, '#FFE6C4') + r(120, 50, 32, 34, 1, '#E9B79A') +
    /* two towers */
    [[52, 0], [124, 1]].map(([x, d]) => r(x, 18, 24, 66, 1, d ? '#F3C9A6' : '#FFEBD0') + r(x + 17, 18, 7, 66, 1, '#E0A88C') + p(`M${x + 2} 18a10 13 0 0 1 20 0Z`, '#D9574A') + r(x + 11, 0, 2, 7, 1, '#F2B63D') + door(x + 7, 44, 9, 16, '#8A4B5E') + door(x + 7, 72, 9, 14, '#8A4B5E') + r(x - 2, 48, 28, 3, 1, '#FFF6E6')).join('') +
    /* the dome */
    r(82, 34, 36, 18, 1, '#FFE1BE') + rep(4, i => door(85 + i * 8.5, 49, 5, 11, '#A8607040')) + p('M80 34a20 22 0 0 1 40 0Z', '#E2685A') + p('M100 12a20 22 0 0 1 20 22h-10Q110 20 100 12Z', '#B9473F') + r(99, 4, 2.4, 9, 1, '#F2B63D') +
    r(76, 56, 48, 28, 1, '#FFF0DA') + p('M74 57L100 44L126 57Z', '#FFF8EC') + star(100, 52, 3.4, '#D9574A') + rep(3, i => door(80 + i * 14.5, 84, 11, 20, i === 1 ? '#7A3F55' : '#A5637A')) +
    [[20, 104, .5], [34, 98, .55], [168, 100, .55], [182, 108, .5]].map(([x, y, k]) => p(`M${x} ${y}q-7 -20 0 -40q7 20 0 40Z`, '#2F5B45')).join('');

  const lighthouse = () =>
    p('M0 120Q6 92 30 84Q44 58 66 62Q100 66 120 96V120Z', '#A9573F') + p('M66 62Q100 66 120 96V120H84Q90 88 66 62Z', '#86402F') + p('M0 120Q20 104 50 108Q90 100 120 120Z', '#6E8A5A') +
    p('M52 64L56 22H70L74 64Z', '#FFF3E0') + p('M64 22H70L74 64H66Z', '#E6BFA2') + p('M54.500 44L55.700 33H70.900L71.800 44Z', '#D9493A') + r(52, 18, 22, 5, 1, '#7A3F55') + `<g class="lamp">${c(63, 13, 13, '#FFE9A3', .55) + c(63, 13, 6, '#FFF6D0')}</g>` + p('M56 8L63 1L70 8Z', '#D9493A') + r(82, 74, 16, 12, 1, '#FFF3E0') + r(80, 72, 20, 3, 1, '#D9574A');

  const boat = (hull, sail) => p('M36 6Q18 30 12 50H36Z', sail) + p('M40 2Q64 28 68 50H40Z', '#FFF6E6') + p('M40 2Q64 28 68 50H56Q56 26 40 2Z', '#F5D3B4') + r(36.500, 0, 3, 56, 1, '#7A4A2B') + p('M4 54H78L68 70H16Z', hull) + p('M4 54H78L76 58H6.500Z', '#FFF6E6') + c(18, 62, 2.6, '#FFF6E6') + c(18.500, 62, 1.200, '#1B2559') + p('M0 71q10 -5 20 0t20 0t20 0t24 0v4H0Z', '#FFE3B0', .55);
  const gull = () => `<g class="wl">${p('M20 14Q10 0 0 6Q12 8 18 18Z', '#FFF9F0')}</g><g class="wr">${p('M20 14Q30 0 40 6Q28 8 22 18Z', '#FFE9DC')}</g>` + e(20, 15, 6, 3.4, '#FFFFFF') + p('M26 14l5 1.500l-5 1.500Z', '#F2A03D');
  const lantern = () => l('M20 0V26', '#7A3F2B', 2) + `<g class="lamp">${c(20, 46, 24, '#FFD67A', .35)}</g>` + p('M20 24L30 34H10Z', '#D99A2B') + p('M10 34H30L33 46L30 58H10L7 46Z', '#F2B63D') + p('M12.500 36.500H18.500V55.500H12.500L10.300 46Z', '#E2685A') + p('M21.500 36.500H27.500L29.700 46L27.500 55.500H21.500Z', '#17808C') + star(20, 46, 5, '#FFF6D0') + p('M10 58H30L25 65H15Z', '#B97A1F') + c(20, 68, 2.4, '#F2B63D');
  const bloom = (x, y, s, f) => g(`translate(${x} ${y}) scale(${s})`, rep(5, i => e(0, -5, 3, 5, f, 0).replace('/>', ` transform="rotate(${i * 72})"/>`)), c(0, 0, 2.200, '#F2B63D'));
  const jasmine = () => l('M0 4Q40 10 70 4T130 10', '#3E6B45', 3) + [[14, 10, 30], [34, 14, 52], [56, 10, 34], [78, 8, 44], [104, 12, 24]].map(([x, y, h]) => l(`M${x} ${y - 4}q5 ${h / 2} -1 ${h}`, '#4F8A55', 2) + rep(3, i => e(x + (i % 2 ? 5 : -5), y + (i + .4) * h / 3, 6, 3.2, i % 2 ? '#5FA164' : '#3E7A49', i % 2 ? 28 : -28)) + bloom(x, y + h, .95, '#FFFFFF') + bloom(x + (h % 3 - 1) * 7, y + h * .45, .75, '#FFE8EF')).join('');
  const fish = () => p('M8 16Q22 0 42 12L54 4Q50 16 54 28L42 20Q22 32 8 16Z', '#FF8B5E') + p('M8 16Q22 32 42 20L40 16Z', '#FFD9A0') + c(17, 14, 2.600, '#fff') + c(16.600, 14, 1.400, '#1B2559') + l('M27 9q4 7 0 14', '#D9574A', 2);

  /* one thing of the scenery: [id of the word, css, drawing, extra class] */
  const FAR = (a, b) => `<div class="rays"></div><div class="far">${'<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">' + p('M0 60V34L34 22L70 30L112 6L150 24L186 14L232 36L280 30L330 44L400 38V60Z', a, .55) + p('M0 60V46Q50 34 96 44T200 42T300 50T400 46V60Z', b, .6) + '</svg>'}</div><div class="high">${rep(3, i => `<i style="left:${[6, 52, 30][i]}%;top:${[40, 26, 66][i]}%;width:${[34, 40, 22][i]}%"></i>`)}</div>`;
  const SCENES = {
    annaba: () => ({
      back: FAR('#B7638F', '#8C5A86'),
      toys: [
        ['chems', 'left:54%;bottom:calc(var(--sea) + var(--u)*.10);width:calc(var(--u)*.74)', svg(100, 100, c(50, 50, 48, '#FFE7A8', .45) + c(50, 50, 38, '#FFF1C4') + c(50, 50, 31, '#FFFBEA')), 'sun'],
        ['shaba', 'left:38%;bottom:calc(var(--sea) + var(--u)*.50);width:calc(var(--u)*.56)', svg(60, 36, g('translate(30 24)', e(0, 0, 26, 9, '#FFD9CF') + c(-9, -5, 10, '#FFE6DC') + c(7, -8, 13, '#FFF3EC'))), 'drift'],
        ['shaba', 'left:78%;bottom:calc(var(--sea) + var(--u)*.62);width:calc(var(--u)*.42)', svg(60, 36, g('translate(30 24)', e(0, 0, 26, 9, '#FFC9BE') + c(-9, -5, 10, '#FFD9CF') + c(7, -8, 13, '#FFE9E0'))), 'drift slow'],
        ['tir', 'left:44%;bottom:calc(var(--sea) + var(--u)*.26);width:calc(var(--u)*.24)', svg(40, 24, gull()), 'gull'],
        ['tir', 'left:73%;bottom:calc(var(--sea) + var(--u)*.40);width:calc(var(--u)*.18)', svg(40, 24, gull()), 'gull g2'],
        ['bouna', 'left:7%;bottom:calc(var(--sea) - var(--u)*.05);width:calc(var(--u)*1.6)', svg(200, 120, basilica()), 'solid'],
        ['cap', 'left:auto;right:8%;bottom:calc(var(--sea) - var(--u)*.05);width:calc(var(--u)*.92)', svg(120, 120, lighthouse()), 'solid'],
        ['flouka', 'left:1%;bottom:calc(var(--sea)*.56);width:max(46px,calc(var(--u)*.52))', svg(84, 76, boat('#17808C', '#D9493A')), 'bob'],
        ['flouka', 'left:auto;right:1.5%;bottom:calc(var(--sea)*.30);width:max(52px,calc(var(--u)*.60))', svg(84, 76, boat('#D9493A', '#F2B63D')), 'bob b2'],
        ['yasmin', 'left:-5%;top:0;width:calc(var(--u)*.86)', svg(132, 72, jasmine()), 'hang'],
        ['fnar', 'left:auto;right:.5%;top:0;width:calc(var(--u)*.36)', svg(40, 72, lantern()), 'swing']
      ]
    })
  };
  /* the ground band: water with its glints, a field of wheat, or sand */
  const FIELD = () => svg(400, 60, rep(3, j => rep(41, i => g(`translate(${i * 10 + (j % 2) * 5} ${20 + j * 19}) scale(.42)`, l('M0 34V-6', '#C98F2A', 3) + rep(4, k => e(-4, -6 - k * 7, 3.600, 6, '#FFD66B', -26) + e(4, -6 - k * 7, 3.600, 6, '#E5A93A', 26))))));
  const SAND = () => `<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">${p('M0 60V22Q70 2 150 20T300 14T400 24V60Z', '#FFFFFF', .22) + p('M0 60V40Q90 22 200 40T400 36V60Z', '#7A3F1E', .10) + rep(4, j => l(`M${-10 + j * 30} ${26 + j * 9}q24 -6 48 0t48 0t48 0`, '#FFFFFF', 1.200, .4) + l(`M${210 - j * 26} ${30 + j * 8}q24 -6 48 0t48 0t48 0`, '#7A3F1E', 1, .22))}</svg>`;
  const land = kind => kind === 'water' ? sea() : `<div class="sea ${kind}">${kind === 'field' ? FIELD() : SAND()}</div><div class="wall"></div>`;
  const sea = () => `<div class="sea">${rep(7, i => `<i style="top:${6 + i * 13.500}%;left:${(i * 37) % 60 - 10}%;width:${26 + (i * 17) % 40}%;animation-delay:${-i * .7}s"></i>`)}<b></b></div><div class="wall"></div>`;
  /* a sparkle on everything that still has something to tell; it goes once found (see .found in style.css) */
  const spark = (w, css) => `<i class="glint" data-w="${w}" style="${css}"><svg viewBox="-12 -12 24 24"><path d="M0 -11Q1.600 -1.600 11 0Q1.600 1.600 0 11Q-1.600 1.600 -11 0Q-1.600 -1.600 0 -11Z" fill="#FFFFFF"/></svg></i>`;
  const scene = id => {
    const s = SCENES[id](), [far1, far2] = s.far || [], low = s.low || ['bhar', 'houta'], all = s.toys || s.behind.concat(s.front), cut = s.toys ? 5 : s.behind.length;
    return '<div class="view">' + (s.back || FAR(far1, far2)) + all.slice(0, cut).map(toy).join('') + land(s.ground || 'water') + all.slice(cut).map((q, i) => toy(q, i + cut)).join('') + spark(low[0], 'left:14%;bottom:calc(var(--sea) * .30);--k:3') + spark(low[1], 'left:auto;right:17%;bottom:calc(var(--sea) * .16);--k:8') + '</div>';
  };
  const toy = ([w, css, art, cls], i) => `<div class="toy ${cls || ''}" data-w="${w}" style="${css}"><div class="in">${art}</div>${spark(w, `--k:${i * 7 % 11}`)}</div>`;

  /* postcard and map drawing, same box as the other landmarks (160 × 120) */
  root.ZArt.LAND.annaba = () => c(118, 34, 22, '#FFF3CC') + r(0, 88, 160, 34, 0, '#178592') + rep(5, i => r(8 + i * 31, 94 + (i % 2) * 7, 20, 2.200, 1, '#FFE0A8', 0, .7)) + g('translate(-6 -8) scale(.82)', basilica()) + g('translate(108 74) scale(.56)', boat('#D9493A', '#F2B63D')) + g('translate(134 18) scale(.4)', gull());
  root.ZArt.STAMP.annaba = p('M6 44V20q3 -7 6 0v8h4q2 -14 9 -16q7 2 9 16h4v-8q3 -7 6 0v24h-15v-8a4 4 0 0 0 -8 0v8Z', 'currentColor') + l('M25 12v-7', 'currentColor', 2.400);
  Object.assign(root.ZArt.CARD, {
    jujube: () => p('M0 150V112Q120 88 240 112V150Z', '#5E9466') + l('M30 28Q110 10 214 40', '#7A4A2B', 6) + [[60, 24, -30], [100, 20, 20], [140, 22, -16], [178, 28, 24], [206, 38, 50]].map(([x, y, t]) => e(x, y - 8, 17, 8, '#3F8A52', t) + e(x + 10, y + 8, 15, 7, '#5BA866', t + 60)).join('') +
      [[72, 62, 15, '#C2472E'], [104, 74, 18, '#D9683A'], [142, 66, 16, '#B53B2A'], [174, 80, 18, '#E08A3C'], [120, 112, 17, '#C2472E'], [156, 118, 14, '#D9683A']].map(([x, y, R, f], i) => (i < 4 ? l(`M${x} ${y - R}V${26 + i * 2}`, '#5B7F3A', 2) : '') + e(x, y, R * .86, R, f) + e(x - R * .3, y - R * .35, R * .2, R * .34, '#FFE0C2', 20, .8)).join(''),
    hippone: () => c(186, 40, 26, '#FFF3CC') + p('M0 150V104Q120 84 240 104V150Z', '#6E9A63') + g('translate(16 26) scale(.72)', basilica()) + [[168, 40], [190, 56], [212, 30]].map(([x, h]) => r(x, 128 - h, 11, h, 1, '#F5E2BD') + r(x + 7, 128 - h, 4, h, 1, '#D2A98C') + r(x - 3, 124 - h, 17, 6, 1, '#FFF3D8')).join('') + r(160, 126, 72, 7, 1, '#E3C79C') + g('translate(92 104)', p('M0 8Q18 -2 36 8V34Q18 24 0 34Z', '#FFFBF0') + p('M0 8Q-18 -2 -36 8V34Q-18 24 0 34Z', '#FFF0D8') + p('M-39 10V38Q-18 28 0 38Q18 28 39 38V10L36 8V34Q18 24 0 34Q-18 24 -36 34V8Z', '#B9473F') + rep(3, i => l(`M8 ${12 + i * 6}q10 -5 21 0M-8 ${12 + i * 6}q-10 -5 -21 0`, '#B98C74', 1.600))),
    cours: () => rep(9, i => r(i * 48 - 96, 30, 47, 92, 1, i % 2 ? '#FFE9CC' : '#FFDDB8') + r(i * 48 - 90, 40, 10, 16, 1, '#8A4B5E') + r(i * 48 - 66, 40, 10, 16, 1, '#8A4B5E') + door(i * 48 - 88, 122, 31, 50, '#7A3F55')) + r(-120, 60, 480, 5, 0, '#FFF8EC') + p('M-120 150V120H360V150Z', '#12737F') + rep(19, i => star(-105 + i * 25, 136, 7, i % 2 ? '#F2B63D' : '#FFF5DC')) + [[34, 1], [206, 1.1]].map(([x, k]) => r(x - 5, 74, 10, 50, 3, '#7A4A2B') + e(x, 48, 38 * k, 26, '#3F7D4C') + e(x - 14, 38, 20 * k, 15, '#5FA164') + e(x + 16, 46, 18 * k, 13, '#4F9058')).join('') + rep(7, i => l(`M${72 + i * 16} 24v8`, '#7A3F2B', 1.400) + c(72 + i * 16, 36, 4.600, '#FFE08A')) + r(96, 112, 48, 5, 2, '#D9493A') + r(118, 116, 4, 22, 1, '#7A3F2B') + p('M106 92H132V104Q130 112 119 112Q108 112 106 104Z', '#FFFFFF') + e(119, 92, 13, 4, '#5E2A1E') + l('M132 96q9 1 6 8q-3 4 -8 2', '#FFFFFF', 3) + l('M114 84q-4 -6 0 -11t0 -11M123 84q-4 -6 0 -11t0 -11', '#FFFFFF', 2.400, .8),
    edough: () => c(196, 36, 24, '#FFF3CC') + p('M-120 150V96L-60 70L0 98L46 52L78 78L126 22L176 76L204 58L240 92L300 74L360 100V150Z', '#8C6A8E') + p('M-120 150V112Q-60 96 0 118Q50 74 100 96T240 104Q300 96 360 114V150Z', '#4F8A5B') + r(-120, 128, 480, 22, 0, '#178592') + rep(6, i => r(8 + i * 42, 134 + (i % 2) * 7, 26, 2.200, 1, '#FFE0A8', 0, .7)) + [[40, 126, .7], [214, 124, .75], [178, 122, .6]].map(([x, y, k]) => g(`translate(${x} ${y}) scale(${k})`, r(-5, -34, 10, 34, 2, '#7A4A2B') + e(0, -46, 26, 20, '#2F6B45') + e(-8, -52, 14, 11, '#4F9058'))).join('') + g('translate(106 128)', p('M-11 0Q-7 -26 -12 -56H12Q8 -26 13 0Z', '#C4603A') + p('M-13 -52Q-8 -60 -22 -80L-12 -84Q0 -70 12 -88L20 -82Q10 -64 13 -52Z', '#8A6A52') + e(-20, -88, 30, 20, '#2F6B45') + e(20, -92, 32, 22, '#3A7A4E') + e(0, -104, 28, 17, '#5FA164')) + g('translate(146 126)', p('M-14 0Q-20 -20 -12 -38H10Q4 -20 12 0Z', '#C99A66') + p('M-14 0Q-20 -20 -12 -38H-6Q-13 -20 -7 0Z', '#8A6A52') + rep(4, i => c(-2 + (i % 2) * 7, -8 - i * 7, 1.500, '#A87848'))),
    malouf: () => rep(7, i => r(12 + i * 34, 0, 16, 150, 0, i % 2 ? '#FFFFFF' : '#F2B63D', 0, .16)) + p('M0 150V122H240V150Z', '#12737F') + rep(9, i => star(14 + i * 27, 136, 8, i % 2 ? '#F2B63D' : '#FFF5DC')) + root.ZArt.kit.lute(98, 86, 28, .95, '#8A3F2B', '#5E2A1E') + g('translate(182 84)', p('M-20 -28H20Q24 -4 12 6V28Q14 34 20 36H-20Q-14 34 -12 28V6Q-24 -4 -20 -28Z', '#17808C') + e(0, -28, 21, 7, '#FFF5DC') + l('M-18 -18Q0 -10 18 -18', '#F2B63D', 3) + star(0, -2, 6, '#F2B63D')) + root.ZArt.kit.note(150, 40, 1, '#D9493A', 8) + root.ZArt.kit.note(206, 32, .8, '#12737F', -10)
  });
  /* what lives in the ground band of a stop: [its name, who jumps out of it], and the picture of the jumper */
  const low = id => SCENES[id]().low || ['bhar', 'houta'], jump = id => svg(56, 32, (SCENES[id]().jump || fish)());
  root.ZWorld = { scene, low, jump, basilica, SCENES, parts: { svg, boat, gull, lantern, fish } };
})(typeof globalThis !== 'undefined' ? globalThis : window);
