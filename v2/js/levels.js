/* levels.js — the rules of the game, the levels of the journey, and the puzzle generator.
   Rules: tap the fennec at the head of a column, it takes one of the 5 seats and throws its tiles.
   A tile can only go next to a tile already laid. A fennec leaves when its hands are empty.
   All seats taken and nobody can lay a tile: the level is lost.
   The generator first plays a winning game, then hides it in the columns, so every level can be solved.
   Runs in the browser and in Node. */
(function (root) {
  'use strict';
  const Z = root.ZPatterns;
  const { nested, khatem, rosette, amazigh, fibonacci, plate, citrus, scales, shield, picture, lozenges, rng } = Z;

  /* Tile colours: b blue, g green, y yellow, r red, w white, k black, o orange */

  const pic = (name, frame) => ({ make: () => picture(name), frame, colors: '' });

  /* ── The journey of v2, PER mosaics per stop ───────────────────────────────
     cols: columns of objects; size: tiles an object carries [min, max]; wait: how often the hidden
     winning game parks an object on a seat; words: share of clay jars (colour written in darija);
     sleep: number of sleepers; win: share of games a casual player should win at the first try. */
  const PER = 5;
  const LEVELS = [
    /* Annaba: the evening star, the arcades, the harbour, the waves, the great rosette of the malouf */
    { make: () => nested(8, [1, .78, .60, .42, .28], 'square'), frame: 'square', colors: 'ybyrw', cols: 3, size: [4, 9], wait: 0, win: 1, seed: 1 },
    { make: () => khatem(2, true), frame: 'square', colors: 'rwbgyw', cols: 3, size: [6, 10], wait: .12, win: .98, seed: 1 },
    { ...pic('harbour', 'circle'), cols: 3, size: [4, 10], wait: .15, win: .95, seed: 1 },
    { make: () => scales(6, (j, i) => ['b', 'w', 'g', 'b', 'w', 'r'][j % 6]), frame: 'square', colors: '', cols: 4, size: [5, 11], wait: .2, win: .90, seed: 1 },
    { make: () => rosette(12, { a1: .52, k: 4, split: 1, saw: 2 }), frame: 'circle', colors: 'rywbgkw', cols: 4, size: [6, 12], wait: .25, win: .84, seed: 1 },
    /* Guelma: the steaming spring, the stone guests, the olive branch, the waterfall, the dome of the hammam */
    { make: () => nested(12, [.98, .84, .69, .54, .4, .27], 'circle'), frame: 'circle', colors: 'gwygwyg', cols: 3, size: [4, 9], wait: 0.1, win: 0.96, seed: 1 },
    { make: () => lozenges(6, 8, (a, b) => (a === 0 ? 0 : ((a + b) / 2) % 4)), frame: 'square', colors: 'wgyb', cols: 3, size: [5, 10], wait: 0.12, win: 0.95, seed: 1 },
    { ...pic('olive', 'circle'), cols: 3, size: [4, 10], wait: 0.15, win: 0.93, seed: 1 },
    { make: () => scales(6, (j, i) => ['g', 'w', 'b', 'w', 'g', 'y'][j % 6]), frame: 'square', colors: '', cols: 4, size: [5, 11], wait: 0.2, win: 0.88, seed: 1 },
    { make: () => rosette(8, { a1: .46, k: 3, split: 1, saw: 2 }), frame: 'circle', colors: 'ygwbgyw', cols: 4, size: [5, 10], wait: 0.25, win: 0.82, seed: 1 },
    /* Jijel: the cave, the forest, the red lighthouse, the waves, the mountain rosette */
    { make: () => khatem(2, true), frame: 'square', colors: 'bwgbyw', cols: 3, size: [6, 10], wait: 0.1, win: 0.95, seed: 1 },
    { make: () => amazigh(8, d => d), frame: 'square', colors: 'gywgbyg', cols: 4, size: [6, 12], wait: 0.18, win: 0.92, seed: 1 },
    { ...pic('lighthouse', 'circle'), cols: 4, size: [4, 10], wait: 0.2, win: 0.9, seed: 1 },
    { make: () => scales(7, (j, i) => ['b', 'w', 'b', 'g', 'w', 'r'][j % 6]), frame: 'square', colors: '', cols: 4, size: [6, 13], wait: 0.25, win: 0.85, seed: 1 },
    { make: () => rosette(12, { a1: .52, k: 5, split: 1, ring: 24 }), frame: 'circle', colors: 'ybwgbw', cols: 4, size: [6, 12], wait: 0.28, win: 0.8, seed: 1 },
    /* Setif: the spring, the stones, the arch of Djemila, the Roman floor, the couscous dish; clay jars arrive */
    { make: () => nested(8, [1, .82, .66, .5, .35], 'square'), frame: 'square', colors: 'yrwyr', cols: 3, size: [5, 10], wait: 0.12, win: 0.95, seed: 1 },
    { make: () => citrus(10), frame: 'circle', colors: 'ywywr', cols: 3, size: [4, 9], wait: 0.15, words: 0.15, win: 0.93, seed: 1 },
    { ...pic('arch', 'square'), cols: 4, size: [5, 11], wait: 0.2, words: 0.15, win: 0.89, seed: 1 },
    { make: () => shield(12, 5, .2, 1), frame: 'circle', colors: 'rywrywrywry', cols: 4, size: [6, 13], wait: 0.25, words: 0.2, win: 0.84, seed: 1 },
    { make: () => plate(76, 'ogorgoogrogo', 'y'), frame: 'circle', colors: '', cols: 4, size: [5, 11], wait: 0.28, words: 0.2, win: 0.79, seed: 1 },
    /* Tipaza: the sun on the ruins, the royal tomb, the columns, the Amazigh wall, the rosette of the king; sleepers arrive */
    { make: () => nested(16, [.98, .87, .75, .62, .48, .35, .24], 'circle'), frame: 'circle', colors: 'ywbwyrbw', cols: 4, size: [5, 12], wait: 0.15, words: 0.1, win: 0.94, seed: 1 },
    { make: () => scales(6, (j, i) => ['y', 'w', 'r', 'w', 'y', 'b'][j % 6]), frame: 'square', colors: '', cols: 4, size: [5, 11], wait: 0.2, sleep: 1, win: 0.91, seed: 1 },
    { ...pic('columns', 'square'), cols: 4, size: [5, 12], wait: 0.22, words: 0.15, sleep: 1, win: 0.88, seed: 1 },
    { make: () => amazigh(8, (d, a, b, e) => (a === b || (Math.abs(a - b) === 1 && e)) ? 0 : d % 2 ? 1 : 2), frame: 'square', colors: 'rwb', cols: 4, size: [6, 12], wait: 0.28, words: 0.15, sleep: 1, win: 0.83, seed: 1 },
    { make: () => rosette(16, { a1: .58, k: 6, split: 1, saw: 2 }), frame: 'circle', colors: 'ybwrbyw', cols: 4, size: [7, 14], wait: 0.3, words: 0.2, sleep: 1, win: 0.78, seed: 1 },
    /* Mostaganem: the curtain, the verses, the theatre mask, the river, the fantasia */
    { make: () => lozenges(8, 8, (a, b) => ((a + b) / 2) % 4), frame: 'square', colors: 'rywk', cols: 4, size: [6, 13], wait: 0.18, words: 0.15, win: 0.94, seed: 1 },
    { make: () => khatem(3), frame: 'square', colors: 'ywbrw', cols: 4, size: [6, 13], wait: 0.22, words: 0.2, win: 0.9, seed: 1 },
    { ...pic('mask', 'circle'), cols: 4, size: [5, 11], wait: 0.25, words: 0.2, sleep: 1, win: 0.87, seed: 1 },
    { make: () => fibonacci((b, i) => (i < 4 ? 'r' : 'ywygybwyygwyb'[i % 13])), frame: 'circle', colors: '', cols: 4, size: [6, 13], wait: 0.28, words: 0.2, sleep: 1, win: 0.82, seed: 1 },
    { make: () => rosette(12, { a1: .52, k: 4, split: 1, saw: 2 }), frame: 'circle', colors: 'yrwybgw', cols: 4, size: [6, 12], wait: 0.3, words: 0.2, sleep: 1, win: 0.77, seed: 1 },
    /* Bechar: the dune, the engraved giraffe, the earth walls, the diwan, the road to Kenadsa */
    { make: () => scales(7, (j, i) => ['o', 'w', 'o', 'k', 'w', 'b'][j % 6]), frame: 'square', colors: '', cols: 4, size: [6, 13], wait: 0.2, words: 0.15, win: 0.93, seed: 1 },
    { ...pic('giraffe', 'circle'), cols: 4, size: [6, 14], wait: 0.25, words: 0.2, sleep: 1, win: 0.89, seed: 1 },
    { make: () => amazigh(8, (d, a, b) => (Math.max(a, b) % 2 ? 0 : 1) + (d % 3 === 0 ? 2 : 0)), frame: 'square', colors: 'owkb', cols: 4, size: [6, 12], wait: 0.28, words: 0.25, sleep: 1, win: 0.86, seed: 1 },
    { make: () => nested(16, [.98, .88, .76, .63, .49, .35, .24], 'circle'), frame: 'circle', colors: 'kowkobow', cols: 4, size: [5, 12], wait: 0.3, words: 0.25, sleep: 1, win: 0.81, seed: 1 },
    { make: () => rosette(16, { a1: .58, k: 6, split: 1, saw: 2 }), frame: 'circle', colors: 'okwobkw', cols: 4, size: [7, 14], wait: 0.32, words: 0.25, sleep: 2, win: 0.76, seed: 1 },
    /* Tamanrasset: the peaks, the single string, the blue veil, the queen, the teapot */
    { make: () => lozenges(6, 10, (a, b) => (a === 0 ? 0 : ((a + b) / 2) % 4)), frame: 'square', colors: 'wbok', cols: 4, size: [6, 13], wait: 0.22, words: 0.2, sleep: 1, win: 0.92, seed: 1 },
    { make: () => nested(12, [.98, .84, .69, .54, .4, .27], 'circle'), frame: 'circle', colors: 'bwrbwyb', cols: 4, size: [4, 9], wait: 0.25, words: 0.25, sleep: 1, win: 0.88, seed: 1 },
    { make: () => amazigh(8, d => d), frame: 'square', colors: 'bwkbrwb', cols: 4, size: [6, 13], wait: 0.28, words: 0.2, sleep: 2, win: 0.85, seed: 1 },
    { make: () => shield(14, 5, .2, 3), frame: 'circle', colors: 'wbrwbywbrwb', cols: 4, size: [7, 14], wait: 0.3, words: 0.25, sleep: 2, win: 0.8, seed: 1 },
    { ...pic('teapot', 'circle'), cols: 4, size: [5, 13], wait: 0.32, words: 0.25, sleep: 2, win: 0.75, seed: 1 },
    /* El Oued: the domes, the sunken garden, the sand rose, the market carpet, the fennec */
    { make: () => nested(12, [.98, .86, .73, .60, .47, .34], 'square'), frame: 'square', colors: 'wbwowbw', cols: 4, size: [4, 9], wait: .22, words: .2, sleep: 1, win: .91, seed: 1 },
    { make: () => scales(7, (j, i) => ['y', 'g', 'y', 'w', 'b', 'w'][j % 6]), frame: 'square', colors: '', cols: 4, size: [6, 14], wait: 0.28, words: 0.25, sleep: 1, win: 0.87, seed: 1 },
    { make: () => fibonacci((b, i) => (i < 4 ? 'w' : 'orowroowrorwo'[i % 13])), frame: 'circle', colors: '', cols: 4, size: [6, 13], wait: 0.3, words: 0.25, sleep: 2, win: 0.84, seed: 1 },
    { make: () => khatem(3), frame: 'square', colors: 'rwbyw', cols: 4, size: [6, 13], wait: 0.32, words: 0.3, sleep: 2, win: 0.79, seed: 1 },
    { ...pic('fennec', 'circle'), cols: 4, size: [6, 14], wait: 0.33, words: 0.25, sleep: 2, win: 0.74, seed: 1 },
    /* Biskra: the golden date, the phonograph, the gorge, the poem, and the great palm of the last page */
    { make: () => rosette(8, { a1: .46, k: 3, split: 1, saw: 2 }), frame: 'circle', colors: 'oywogyw', cols: 4, size: [5, 11], wait: 0.25, words: 0.25, sleep: 1, win: 0.9, seed: 1 },
    { make: () => nested(16, [.98, .87, .75, .62, .48, .35, .24], 'circle'), frame: 'circle', colors: 'kyrkwyrw', cols: 4, size: [5, 12], wait: 0.3, words: 0.25, sleep: 2, win: 0.86, seed: 1 },
    { make: () => shield(16, 5, .24, 1), frame: 'circle', colors: 'rywkrywkryw', cols: 4, size: [8, 16], wait: 0.32, words: 0.25, sleep: 2, win: 0.82, seed: 1 },
    { make: () => rosette(12, { a1: .52, k: 5, split: 1, ring: 24 }), frame: 'circle', colors: 'rwybrw', cols: 4, size: [6, 12], wait: 0.33, words: 0.3, sleep: 2, win: 0.78, seed: 1 },
    { ...pic('palm', 'circle'), cols: 4, size: [6, 14], wait: 0.35, words: 0.3, sleep: 2, win: 0.72, seed: 1 }
  ];
  /* mosaics of the first journey: the daily one and the endless journey draw from them */
  const POOL = [
    /* Algiers */
    { make: () => nested(8, [1, .765, .586, .448, .343], 'square'), frame: 'square', colors: 'ywbwb', cols: 3, size: [4, 8], wait: 0, win: 1, seed: 1 },
    { make: () => khatem(2, true), frame: 'square', colors: 'ybbgwy', cols: 3, size: [6, 10], wait: .15, win: .97, seed: 1 },
    { make: () => rosette(8, { a1: .46, k: 3, split: 1, saw: 2 }), frame: 'circle', colors: 'yybwgby', cols: 4, size: [5, 10], wait: .2, win: .92, seed: 1 },
    /* Oran */
    { make: () => citrus(10), frame: 'circle', colors: 'woowo', cols: 3, size: [4, 9], wait: .1, win: .97, seed: 1 },
    { make: () => nested(16, [.98, .88, .76, .63, .49, .35, .24], 'circle'), frame: 'circle', colors: 'yrwobwrb', cols: 4, size: [5, 11], wait: .25, win: .85, seed: 1 },
    { make: () => rosette(12, { a1: .52, k: 4, split: 1, saw: 2 }), frame: 'circle', colors: 'yrwbrbw', cols: 4, size: [5, 11], wait: .3, win: .75, seed: 1 },
    /* Tlemcen */
    { make: () => rosette(12, { a1: .52, k: 5, split: 1, ring: 24 }), frame: 'circle', colors: 'ygwbgy', cols: 4, size: [5, 11], wait: .2, words: .25, win: .92, seed: 1 },
    { make: () => nested(12, [.98, .84, .69, .54, .4, .27], 'circle'), frame: 'circle', colors: 'yrwyrwy', cols: 4, size: [4, 8], wait: .3, words: .3, win: .8, seed: 1 },
    { make: () => rosette(16, { a1: .58, k: 6, split: 1, saw: 2 }), frame: 'circle', colors: 'ygbwgkw', cols: 4, size: [6, 13], wait: .35, words: .3, win: .62, seed: 1 },
    /* Kabylia */
    { make: () => amazigh(8, d => d), frame: 'square', colors: 'yrkwrykw', cols: 4, size: [6, 13], wait: .2, sleep: 1, win: .88, seed: 1 },
    { make: () => plate(76, 'ogorgoogrogo', 'y'), frame: 'circle', colors: '', cols: 4, size: [4, 10], wait: .3, sleep: 1, words: .2, win: .75, seed: 1 },
    { make: () => amazigh(8, (d, a, b, e) => (a === b || (Math.abs(a - b) === 1 && e)) ? 0 : d % 2 ? 1 : 2), frame: 'square', colors: 'yrk', cols: 4, size: [5, 12], wait: .35, sleep: 2, win: .58, seed: 1 },
    /* Béjaïa */
    { ...pic('candle', 'circle'), cols: 4, size: [5, 13], wait: .25, words: .25, sleep: 1, win: .85, seed: 1 },
    { make: () => fibonacci((b, i) => (i < 4 ? 'y' : 'bwybgwybwgbyw'[i % 13])), frame: 'circle', colors: '', cols: 4, size: [6, 13], wait: .35, words: .25, sleep: 2, win: .93, seed: 1 },
    { make: () => scales(7, (j, i) => ['b', 'w', 'b', 'g', 'b', 'y'][j % 6]), frame: 'square', colors: '', cols: 4, size: [6, 15], wait: .35, words: .3, sleep: 2, win: .55, seed: 1 },
    /* Constantine */
    { ...pic('bridge', 'square'), cols: 4, size: [6, 15], wait: .3, words: .25, sleep: 1, win: .82, seed: 1 },
    { make: () => nested(16, [.98, .87, .75, .62, .48, .35, .24], 'circle'), frame: 'circle', colors: 'yryrkyry', cols: 4, size: [5, 12], wait: .35, words: .25, sleep: 1, win: .68, seed: 1 },
    { make: () => rosette(5, { a1: .4, k: 2, split: 1, saw: 4, heart: .5, half: 1 }), frame: 'circle', colors: 'yywgbyg', cols: 4, size: [3, 7], wait: .4, words: .3, sleep: 1, win: .55, seed: 1 },
    /* Timgad */
    { make: () => shield(12, 5, .2, 1), frame: 'circle', colors: 'rkwrwkwrwkw', cols: 4, size: [5, 12], wait: .3, words: .2, sleep: 2, win: .8, seed: 1 },
    { make: () => shield(14, 5, .2, 3), frame: 'circle', colors: 'ykwrykwrykw', cols: 4, size: [6, 13], wait: .35, words: .25, sleep: 2, win: .65, seed: 1 },
    { make: () => shield(16, 5, .24, 1), frame: 'circle', colors: 'yrwkrywkwrk', cols: 5, size: [7, 15], wait: .4, words: .3, sleep: 2, win: .52, seed: 1 },
    /* Ghardaïa */
    { make: () => lozenges(8, 8, (a, b) => ((a + b) / 2) % 4), frame: 'square', colors: 'yrwk', cols: 4, size: [6, 14], wait: .3, words: .3, sleep: 2, win: .8, seed: 1 },
    { make: () => nested(16, [.98, .88, .76, .63, .49, .35, .24], 'circle'), frame: 'circle', colors: 'yowykowk', cols: 4, size: [5, 12], wait: .4, words: .3, sleep: 2, win: .62, seed: 1 },
    { ...pic('algeria', 'square'), cols: 4, size: [6, 15], wait: .4, words: .3, sleep: 2, win: .5, seed: 1 },
    /* Timimoun */
    { make: () => lozenges(6, 10, (a, b) => (a === 0 ? 0 : ((a + b) / 2) % 4)), frame: 'square', colors: 'bowr', cols: 4, size: [6, 14], wait: .35, words: .35, sleep: 2, win: .78, seed: 1 },
    { make: () => khatem(3), frame: 'square', colors: 'ybkrw', cols: 5, size: [5, 13], wait: .4, words: .35, sleep: 3, win: .6, seed: 1 },
    { make: () => amazigh(8, (d, a, b) => (Math.max(a, b) % 2 ? 0 : 1) + (d % 3 === 0 ? 2 : 0)), frame: 'square', colors: 'rwky', cols: 4, size: [5, 12], wait: .4, words: .4, sleep: 2, win: .48, seed: 1 },
    /* Djanet */
    { ...pic('giraffe', 'circle'), cols: 4, size: [6, 15], wait: .4, words: .35, sleep: 2, win: .75, seed: 1 },
    { make: () => rosette(16, { a1: .58, k: 6, split: 1, saw: 2 }), frame: 'circle', colors: 'ykowkrw', cols: 5, size: [6, 13], wait: .45, words: .4, sleep: 3, win: .55, seed: 1 },
    { ...pic('fennec', 'circle'), cols: 5, size: [6, 14], wait: .45, words: .4, sleep: 3, win: .45, seed: 1 }
  ];

  /* Chosen by tools/tune-levels.cjs, one per level above: [seed, columns, smallest load, biggest load] */
  const TUNED = [[1, 3, 4, 9], [32, 3, 6, 10], [75, 3, 3, 7], [9, 3, 4, 9], [50, 4, 5, 10], [8, 3, 4, 9], [53, 3, 5, 10], [13, 3, 3, 9], [32, 4, 4, 9], [50, 3, 4, 9], [40, 3, 5, 9], [48, 4, 5, 10], [53, 3, 3, 9], [56, 4, 4, 9], [59, 3, 5, 10], [8, 3, 5, 10], [13, 3, 4, 9], [30, 4, 4, 9], [8, 4, 4, 9], [39, 4, 6, 14], [32, 3, 4, 10], [7, 4, 4, 9], [12, 3, 4, 10], [43, 4, 4, 8], [37, 3, 7, 14], [34, 3, 6, 13], [12, 4, 7, 16], [43, 4, 5, 11], [1, 4, 6, 13], [52, 3, 5, 10], [56, 4, 4, 9], [37, 3, 6, 14], [20, 3, 6, 12], [27, 4, 4, 10], [43, 3, 6, 12], [3, 4, 4, 9], [22, 4, 3, 6], [60, 4, 5, 11], [36, 3, 7, 14], [43, 3, 4, 11], [25, 4, 3, 8], [54, 4, 6, 14], [1, 4, 6, 13], [19, 3, 5, 11], [5, 4, 6, 14], [30, 4, 4, 9], [45, 3, 5, 12], [52, 4, 8, 16], [9, 3, 5, 10], [43, 3, 6, 14]];
  LEVELS.forEach((l, i) => { const t = TUNED[i]; l.want = { cols: l.cols, size: l.size }; if (t) { l.seed = t[0]; l.cols = t[1]; l.size = [t[2], t[3]]; } });

  /* ── The rules ───────────────────────────────────────────────────────── */

  class Game {
    /* pattern: from ZPatterns.build; columns: arrays of {c, n, word, wake}, head first */
    constructor(pattern, columns, seats) {
      this.P = pattern; this.max = seats || 5;
      this.cols = columns.map(c => c.map(f => ({ ...f })));
      this.seats = [];              /* fennecs waiting with tiles left, oldest first */
      this.done = new Uint8Array(pattern.pieces.length);
      this.flag = new Uint8Array(pattern.pieces.length);
      this.open = {}; this.left = {};
      this.laid = 0; this.total = 0;
      pattern.pieces.forEach(q => { if (!q.seed) { this.total++; this.left[q.color] = (this.left[q.color] || 0) + 1; } });
      pattern.pieces.forEach((q, i) => { if (q.seed) this.mark(i); });
    }
    clone() {
      const g = Object.create(Game.prototype);
      g.P = this.P; g.max = this.max; g.laid = this.laid; g.total = this.total;
      g.cols = this.cols.map(c => c.slice()); g.seats = this.seats.map(f => ({ ...f }));
      g.done = this.done.slice(); g.flag = this.flag.slice(); g.left = { ...this.left };
      g.open = {}; for (const c in this.open) g.open[c] = this.open[c].slice();
      return g;
    }
    mark(i) {
      this.done[i] = 1; this.flag[i] = 1;
      for (const j of this.P.adj[i]) if (!this.flag[j]) {
        this.flag[j] = 1;
        const c = this.P.pieces[j].color;
        (this.open[c] || (this.open[c] = [])).push(j);
      }
    }
    /* lay one tile of colour c on the open slot with the lowest rank; returns the piece id or -1 */
    lay(c) {
      const o = this.open[c];
      if (!o || !o.length) return -1;
      let b = 0;
      for (let i = 1; i < o.length; i++) if (this.P.pieces[o[i]].rank < this.P.pieces[o[b]].rank) b = i;
      const id = o[b]; o[b] = o[o.length - 1]; o.pop();
      this.mark(id); this.laid++; this.left[c]--;
      return id;
    }
    /* everybody seated throws until nobody can; log receives [fennec, piece] in order */
    settle(log) {
      let moved = true;
      while (moved) {
        moved = false;
        for (const f of this.seats) while (f.n > 0) {
          const id = this.lay(f.c);
          if (id < 0) break;
          f.n--; moved = true; if (log) log.push([f, id]);
        }
      }
      this.seats = this.seats.filter(f => f.n > 0);
    }
    awake(f) { return !f.wake || this.laid >= f.wake; }
    canTap(i) { const f = this.cols[i] && this.cols[i][0]; return !!f && this.seats.length < this.max && this.awake(f); }
    /* a level never stays blocked by sleepers alone */
    rouse() {
      if (this.seats.length < this.max && this.cols.some(c => c.length) && !this.cols.some((c, i) => this.canTap(i)))
        this.cols.forEach(c => { if (c[0]) c[0].wake = 0; });
    }
    tap(i, log) {
      const f = { ...this.cols[i].shift() };   /* a copy: clones share the queues */
      this.seats.push(f); this.settle(log); this.rouse();
      return f;
    }
    /* ── Help the player can call ── */
    /* the maâlem: the most loaded waiting fennec lays all its tiles, even far from the others */
    master(log) {
      const f = this.seats.slice().sort((a, b) => b.n - a.n)[0];
      if (!f) return null;
      while (f.n > 0) {
        let id = this.lay(f.c);
        if (id < 0) {
          this.P.pieces.forEach((q, i) => { if (q.color === f.c && !this.done[i] && (id < 0 || q.rank < this.P.pieces[id].rank)) id = i; });
          if (id < 0) break;
          this.mark(id); this.laid++; this.left[f.c]--;
        }
        f.n--; log.push([f, id]);
      }
      this.settle(log); this.rouse();
      return f;
    }
    /* shuffle: deals the queue again, in an order that wins */
    shuffle(rnd) {
      const rest = [].concat(...this.cols), nc = this.cols.length;
      if (rest.length < 2) return false;
      let best = null, score = -1;
      for (let t = 0; t < 150; t++) {
        const g = this.clone(), pool = rest.slice(), order = [];
        g.cols = [];
        while (pool.length && g.seats.length < g.max) {
          const now = pool.filter(f => (g.open[f.c] || []).length), full = now.filter(f => g.open[f.c].length >= f.n);
          const src = full.length && rnd() < .7 ? full : now.length ? now : pool, f = src[Math.floor(rnd() * src.length)];
          pool.splice(pool.indexOf(f), 1); order.push(f); g.seats.push({ ...f }); g.settle();
        }
        if (g.laid > score) { score = g.laid; best = order.concat(pool); }
        if (g.won) break;
      }
      this.cols = Array.from({ length: nc }, () => []);
      best.forEach((f, i) => { f.wake = 0; this.cols[i % nc].push(f); });
      return true;
    }
    get won() { return this.laid === this.total; }
    get lost() { return !this.won && this.seats.length >= this.max; }
  }

  /* ── Generator ───────────────────────────────────────────────────────── */

  function generate(pattern, def, seed) {
    const rnd = rng(seed * 7919 + 13), pick = a => a[Math.floor(rnd() * a.length)];
    for (let attempt = 0; attempt < 60; attempt++) {
      const g = new Game(pattern, [], 5), rest = { ...g.left }, order = [];
      let ok = true, guard = 0;
      while (Object.values(rest).some(v => v > 0) && guard++ < 400) {
        const have = Object.keys(rest).filter(c => rest[c] > 0);
        const now = have.filter(c => (g.open[c] || []).length), later = have.filter(c => !now.includes(c));
        let c;
        if (order.length && later.length && g.seats.length < 2 + (def.wait > .3 ? 1 : 0) && rnd() < def.wait) c = pick(later);   /* the first move always lays tiles */
        else c = now.length ? pick(now) : pick(have);
        const [lo, hi] = def.size;
        let n = lo + Math.floor(rnd() * (hi - lo + 1));
        if (rest[c] - n < lo) n = rest[c] <= hi * 1.5 ? rest[c] : Math.ceil(rest[c] / 2);
        const f = { c, n, id: order.length, before: g.laid };
        rest[c] -= n; order.push(f);
        g.seats.push({ ...f }); g.settle();
        if (g.seats.length >= 5) { ok = false; break; }
      }
      if (!ok || !g.won) continue;
      const cols = Array.from({ length: def.cols }, () => []);
      for (const f of order) {
        const lens = cols.map(c => c.length), m = Math.min(...lens);
        pick(cols.filter(c => c.length <= m + (order.length > def.cols * 3 ? 1 : 0))).push(f);
      }
      const flat = order.slice();
      /* unglazed fennecs: the colour is a word to read */
      const nw = Math.round((def.words || 0) * flat.length);
      for (let i = 0; i < nw; i++) { const f = pick(flat); if (f.c !== 'o') f.word = true; }
      /* sleepers: they wake up once enough tiles are laid, always in time for the winning game */
      let ns = def.sleep || 0;
      for (let t = 0; t < 80 && ns > 0; t++) {
        const f = pick(flat);
        if (f.before > g.total * .15 && !f.wake && cols.some(c => c.indexOf(f) > 0)) { f.wake = Math.floor(f.before * (.7 + rnd() * .3)); ns--; }
      }
      const clean = f => { const o = { c: f.c, n: f.n, id: f.id }; if (f.word) o.word = true; if (f.wake) o.wake = f.wake; return o; };
      return { cols: cols.map(c => c.map(clean)), order: order.map(f => f.id) };
    }
    return null;
  }

  /* ── Simulated players, to measure how hard a level is ───────────────── */

  function play(pattern, cols, rnd, skill, seats) {
    const g = new Game(pattern, cols, seats);
    let taps = 0;
    while (!g.won && !g.lost && taps++ < 300) {
      const can = g.cols.map((_, i) => i).filter(i => g.canTap(i));
      if (!can.length) return { won: false, taps };
      let choice;
      if (skill === 'plan') {
        /* thinks one move ahead */
        let best = -1e9;
        for (const i of can) {
          const h = g.clone(); h.tap(i);
          const v = (h.won ? 1000 : h.lost ? -1000 : 0) - h.seats.length * 4 + (h.laid - g.laid) * .08 + rnd() * .5;
          if (v > best) { best = v; choice = i; }
        }
      } else if (rnd() < skill) {
        /* looks for a fennec whose colour is needed now, prefers one that will leave its seat */
        let best = -1e9;
        for (const i of can) {
          const f = g.cols[i][0], o = (g.open[f.c] || []).length;
          const known = !f.word || rnd() < .6;
          const v = (known ? (o >= f.n ? 3 : o > 0 ? 1.6 : 0) : 1) + rnd() * .8;
          if (v > best) { best = v; choice = i; }
        }
      } else choice = can[Math.floor(rnd() * can.length)];
      g.tap(choice);
    }
    return { won: g.won, taps };
  }
  function winRate(pattern, cols, runs, skill, seed) {
    const rnd = rng(seed || 99); let w = 0;
    for (let i = 0; i < runs; i++) if (play(pattern, cols, rnd, skill).won) w++;
    return w / runs;
  }

  /* Endless mosaics (the daily one, and everything after the last level): seeded, tuned on the fly. */
  function endless(seed, hard) {
    const rnd = rng(seed), base = POOL[2 + Math.floor(rnd() * (POOL.length - 2))];
    const def = { ...base, wait: .3 + rnd() * .15, words: .3, sleep: 2, win: hard ? .5 : .72 };
    if (def.colors) {
      /* swap colours around, keeping each class distinct */
      const pool = 'bgyrwko'.split(''), used = [...new Set(def.colors)], map = {};
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      let from = pool.filter(c => !(c === 'o' && (pool.indexOf('r') < used.length || pool.indexOf('y') < used.length)));
      used.forEach((c, i) => { map[c] = from[i % from.length]; });
      def.colors = [...def.colors].map(c => map[c]).join('');
    }
    const P = Z.build(def);
    let best = null, gap = 9;
    for (let s = 1; s <= 10 && gap > .06; s++) {
      const L = generate(P, def, seed % 9973 + s * 31);
      if (!L) continue;
      const d = Math.abs(winRate(P, L.cols, 60, .75, s) - def.win);
      if (d < gap) { gap = d; best = L; }
    }
    return { def, pattern: P, puzzle: best };
  }

  root.ZLevels = { PER, LEVELS, Game, generate, play, winRate, endless };
})(typeof globalThis !== 'undefined' ? globalThis : window);
