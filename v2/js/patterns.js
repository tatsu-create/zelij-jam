/* patterns.js — the zellige geometry.
   Every pattern is a list of cut pieces (polygons) laid inside a frame of half-size 1.
   A piece is {p: [[x,y]...] counter-clockwise, k: class index, seed: true if laid from the start}.
   Colours are chosen per level: one colour letter per class.
   Runs in the browser and in Node (the level tuning tool uses the same code). */
(function (root) {
  'use strict';
  const PI = Math.PI, TAU = PI * 2;
  const pol = (r, a) => [r * Math.cos(a), r * Math.sin(a)];

  function area(p) {
    let s = 0;
    for (let i = 0, n = p.length; i < n; i++) {
      const a = p[i], b = p[(i + 1) % n];
      s += a[0] * b[1] - b[0] * a[1];
    }
    return s / 2;
  }
  function centroid(p) {
    let x = 0, y = 0, s = 0;
    for (let i = 0, n = p.length; i < n; i++) {
      const a = p[i], b = p[(i + 1) % n], c = a[0] * b[1] - b[0] * a[1];
      x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c; s += c;
    }
    return Math.abs(s) < 1e-9 ? p[0].slice() : [x / (3 * s), y / (3 * s)];
  }
  const ccw = p => (area(p) < 0 ? p.slice().reverse() : p);

  /* Drop repeated points and points lying on a straight edge. */
  function tidy(p) {
    let q = p.filter((a, i) => {
      const b = p[(i + 1) % p.length];
      return Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-4;
    });
    q = q.filter((b, i) => {
      const a = q[(i + q.length - 1) % q.length], c = q[(i + 1) % q.length];
      const cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      return Math.abs(cr) > 1e-6;
    });
    return q;
  }
  /* Sutherland–Hodgman against a convex counter-clockwise hull. */
  function clip(poly, hull) {
    let out = poly;
    for (let i = 0; i < hull.length && out.length; i++) {
      const a = hull[i], b = hull[(i + 1) % hull.length];
      const side = p => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
      const next = [];
      for (let j = 0; j < out.length; j++) {
        const p = out[j], q = out[(j + 1) % out.length], sp = side(p), sq = side(q);
        if (sp >= -1e-9) next.push(p);
        if ((sp > 1e-9 && sq < -1e-9) || (sp < -1e-9 && sq > 1e-9)) {
          const t = sp / (sp - sq);
          next.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
        }
      }
      out = next;
    }
    return out;
  }
  const SQUARE = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const ngon = (n, r, o) => Array.from({ length: n }, (_, i) => pol(r, o + i * TAU / n));
  const FRAMES = {
    square: SQUARE,
    octagon: ngon(8, 1 / Math.cos(PI / 8), PI / 8),
    circle: ngon(72, 1, 0)
  };

  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const arc = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => pol(r, a + (b - a) * i / n));

  /* ── Families ─────────────────────────────────────────────────────────── */

  /* Nested stars: rings of kites around a central star. radii go from the frame inwards.
     Classes: 0 centre, 1 … L rings from the centre outwards, L+1 the border. */
  function nested(n, radii, frame, phase) {
    const out = [], L = radii.length - 2, th = PI / n, ph = phase || 0;
    const at = j => ph + (j % 2 ? th : 0);
    const centre = [];
    for (let k = 0; k < n; k++) {
      centre.push(pol(radii[L], at(L) + k * 2 * th));
      centre.push(pol(radii[L + 1], at(L) + k * 2 * th + th));
    }
    out.push({ p: centre, k: 0, seed: true });
    for (let j = L - 1; j >= 0; j--) for (let k = 0; k < n; k++) {
      const a = at(j) + k * 2 * th;
      out.push({ p: [pol(radii[j], a), pol(radii[j + 1], a + th), pol(radii[j + 2], a), pol(radii[j + 1], a - th)], k: L - j });
    }
    for (let k = 0; k < n; k++) {
      const a = at(0) + k * 2 * th, t0 = pol(radii[0], a), c = pol(radii[1], a + th), t1 = pol(radii[0], a + 2 * th);
      if (frame === 'circle') out.push({ p: [t0].concat(arc(1, a, a + 2 * th, 6), [t1, c]), k: L + 1 });
      else {
        /* square or octagon: the border runs from star tip to star tip along the frame */
        const hull = FRAMES[frame], far = 3;
        const wedge = [t0, pol(far, a), pol(far / Math.cos(th), a + th), pol(far, a + 2 * th), t1, c];
        out.push({ p: clip(wedge, hull), k: L + 1 });
      }
    }
    return out;
  }

  /* Khatem and cross: the best known tiling of the Maghreb. m × m eight-pointed stars.
     Classes: 0 star hearts, 1 star kites (even stars), 2 star kites (odd stars), 3 cross hearts, 4 cross arms,
     5 inner kites (only when deep) */
  function khatem(m, deep) {
    const out = [], R = 1 / m, r = R * Math.cos(PI / 4) / Math.cos(PI / 8), q = r * 0.74;
    const add = (p, k, seed) => { const c = tidy(clip(ccw(p), SQUARE)); if (c.length > 2 && Math.abs(area(c)) > 1e-4) out.push({ p: c, k, seed: !!seed }); };
    const cx = i => -1 + R + 2 * R * i;
    const mid = (m - 1) / 2;
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
      const o = [cx(i), cx(j)], sh = p => [p[0] + o[0], p[1] + o[1]];
      const heart = [], q2 = q * .56, r2 = q * .72;
      for (let k = 0; k < 8; k++) {
        const a = k * PI / 4;
        if (deep) {
          heart.push(sh(pol(r2, a)), sh(pol(q2, a + PI / 8)));
          add([sh(pol(q, a)), sh(pol(r, a + PI / 8)), sh(pol(q, a + PI / 4)), sh(pol(r2, a + PI / 4)), sh(pol(q2, a + PI / 8)), sh(pol(r2, a))], 5);
        } else heart.push(sh(pol(q, a)), sh(pol(r, a + PI / 8)));
      }
      add(heart, 0, m % 2 && i === mid && j === mid);
      for (let k = 0; k < 8; k++) {
        const a = k * PI / 4;
        add([sh(pol(R, a)), sh(pol(r, a + PI / 8)), sh(pol(q, a)), sh(pol(r, a - PI / 8))], (i + j) % 2 ? 2 : 1);
      }
    }
    const d = R * Math.cos(PI / 4);
    for (let i = 0; i <= m; i++) for (let j = 0; j <= m; j++) {
      const o = [-1 + 2 * R * i, -1 + 2 * R * j], s = R - d;
      add([[o[0] - s, o[1] - s], [o[0] + s, o[1] - s], [o[0] + s, o[1] + s], [o[0] - s, o[1] + s]], 3, m % 2 === 0 && i === m / 2 && j === m / 2);
      for (let k = 0; k < 4; k++) {
        const a = k * PI / 2, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]];
        const at = (x, y) => [o[0] + u[0] * x + v[0] * y, o[1] + u[1] * x + v[1] * y];
        /* the arm runs from the heart to the point where two stars touch */
        const cc = pol(r, PI / 8), ax = R - cc[1], ay = R - cc[0];
        add([at(s, -s), at(ax, -ay), at(R, 0), at(ax, ay), at(s, s)], 4);
      }
    }
    return out;
  }

  /* The great rosette (n petals), the signature of the palaces of Tlemcen.
     Classes: 0 heart, 1 star kites, 2 petals, 3 darts, 4 border, 5 saw-tooth in, 6 saw-tooth out
     (with ring: n instead of saw, class 5 is a plain rim of n sectors) */
  function rosette(n, o) {
    o = Object.assign({ a1: .46, k: 3, frame: 'circle', saw: 0, heart: .62 }, o);
    const out = [], th = PI / n, C = o.saw ? .84 : o.ring ? .86 : 1;
    const a1 = o.a1 * C, a0 = a1 * Math.cos(PI * o.k / n) / Math.cos(PI * (o.k - 1) / n), s = a0 * o.heart;
    const w = a1 * Math.sin(th), cap = a1 * Math.cos(th) - a0, c = C, x2 = c - cap * (o.cap || 1);
    const b = Math.hypot(x2, w), de = Math.atan2(w, x2), h = b * Math.sin(th - de);
    const e = Math.min(b * Math.cos(th - de) + h * (o.dart || .95), C * .985);
    const heart = [];
    for (let k = 0; k < n; k++) { const f = k * 2 * th; heart.push(pol(a0, f), pol(s, f + th)); }
    out.push({ p: heart, k: 0, seed: true });
    for (let k = 0; k < n; k++) {
      const f = k * 2 * th;
      out.push({ p: [pol(a1, f + th), pol(a0, f + 2 * th), pol(s, f + th), pol(a0, f)], k: 1 });
      if (o.half) {
        out.push({ p: [pol(a0, f), pol(a1, f + th), pol(b, f + de), pol(c, f)], k: 2 });
        out.push({ p: [pol(a0, f), pol(c, f), pol(b, f - de), pol(a1, f - th)], k: 2 });
      } else out.push({ p: [pol(a0, f), pol(a1, f + th), pol(b, f + de), pol(c, f), pol(b, f - de), pol(a1, f - th)], k: 2 });
      out.push({ p: [pol(a1, f + th), pol(b, f + 2 * th - de), pol(e, f + th), pol(b, f + de)], k: 3 });
      const A = pol(c, f), B = pol(b, f + de), X = pol(e, f + th), D = pol(b, f + 2 * th - de), E = pol(c, f + 2 * th);
      if (o.split) {
        out.push({ p: [A, ...arc(C, f, f + th, 4).slice(1), X, B], k: 4 });
        out.push({ p: [E, D, X, ...arc(C, f + th, f + 2 * th, 4).slice(0, 4)], k: 4 });
      } else out.push({ p: [A, ...arc(C, f, f + 2 * th, 8).slice(1, 8), E, D, X, B], k: 4 });
    }
    if (o.ring) for (let k = 0; k < o.ring; k++) {
      const f = k * TAU / o.ring, g = f + TAU / o.ring, q = Math.max(1, Math.round(8 * n / o.ring));
      out.push({ p: [...arc(1, f, g, q), ...arc(C, f, g, q).reverse()], k: 5 });
    }
    if (o.saw) {
      const m = n * o.saw, t = PI / m;
      for (let k = 0; k < m; k++) {
        const f = k * 2 * t;
        out.push({ p: [pol(1, f), ...arc(C, f - t, f + t, Math.max(2, Math.round(8 / o.saw))).reverse()], k: 5 });
        out.push({ p: [pol(C, f + t), ...arc(1, f, f + 2 * t, Math.max(2, Math.round(8 / o.saw))).reverse()], k: 6 });
      }
    }
    return out;
  }

  /* Amazigh rug and wall motifs: concentric diamonds cut into triangles, on an N × N grid (N even).
     Class = distance of the diamond from the centre; teeth alternate inside a diamond when wanted. */
  function amazigh(N, classOf) {
    const out = [], u = 2 / N, h = N / 2;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x = -1 + i * u, y = -1 + j * u, X = i < h ? -1 : 1, Y = j < h ? -1 : 1;
      const cx = X > 0 ? x : x + u, cy = Y > 0 ? y : y + u;
      const near = [cx, cy], far = [cx + X * u, cy + Y * u], s1 = [cx + X * u, cy], s2 = [cx, cy + Y * u];
      const a = X > 0 ? i - h : h - 1 - i, b = Y > 0 ? j - h : h - 1 - j;
      const inn = classOf(a + b, a, b, 0), ext = classOf(a + b + 1, a, b, 1);
      out.push({ p: [near, s1, s2], k: inn, seed: a + b === 0 }, { p: [far, s2, s1], k: ext });
    }
    return out;
  }

  /* 143 tiles on a golden spiral, in bands of 1, 1, 2, 3, 5, 8, 13, 21, 34 and 55:
     the numbers of Fibonacci, who learned to count this way in Béjaïa. */
  function fibonacci(colorOf) {
    const bands = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55], of = [];
    bands.forEach((n, b) => { for (let i = 0; i < n; i++) of.push(b); });
    return spiral(143, 1).map((q, i) => ({ p: q.p, k: colorOf(of[i], i), seed: i < 4 }));
  }

  /* Cells of a golden spiral (each new point turns by the golden angle). */
  function spiral(N, arms) {
    const pts = [], G = PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) pts.push(pol(Math.sqrt((i + .5) / N) * .985, i * G));
    return pts.map((c, i) => {
      let cell = FRAMES.circle.slice();
      for (let j = 0; j < N && cell.length; j++) {
        if (j === i) continue;
        const d = pts[j], dx = d[0] - c[0], dy = d[1] - c[1], dist = Math.hypot(dx, dy);
        if (dist > .75) continue;
        const mx = (c[0] + d[0]) / 2, my = (c[1] + d[1]) / 2, tx = -dy / dist, ty = dx / dist;
        /* keep the side of c: a one-edge "hull" */
        const a = [mx - tx, my - ty], b = [mx + tx, my + ty];
        const side = p => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
        const next = [];
        for (let k = 0; k < cell.length; k++) {
          const p = cell[k], q = cell[(k + 1) % cell.length], sp = side(p), sq = side(q);
          if (sp >= 0) next.push(p);
          if ((sp > 0 && sq < 0) || (sp < 0 && sq > 0)) { const t = sp / (sp - sq); next.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
        }
        cell = next;
      }
      return { p: cell, k: i < 3 ? 0 : 1 + (i % arms), seed: i < 3 };
    });
  }

  /* A plate seen from above: grains on a golden spiral, two clean rims.
     inside: colour letters for the vegetables at the centre, then the grains. */
  function plate(N, veg, grain) {
    const R = .78, S = .89, m = 24, out = spiral(N, 1).map((q, i) => ({
      p: q.p.map(v => [v[0] * R, v[1] * R]), k: i < 3 ? 'y' : i < 3 + veg.length ? veg[i - 3] : grain, seed: q.seed
    }));
    for (let k = 0; k < m; k++) {
      const f = k * TAU / m, g = f + TAU / m;
      out.push({ p: [...arc(S, f, g, 3), ...arc(R, f, g, 3).reverse()], k: 'w' });
      out.push({ p: [...arc(1, f, g, 3), ...arc(S, f, g, 3).reverse()], k: k % 2 ? 'b' : 'w' });
    }
    return out;
  }

  /* A clementine cut in half: n segments. Classes: 0 heart, 1 flesh near the heart, 2 flesh, 3 pith, 4 peel */
  function citrus(n) {
    const out = [], th = PI / n;
    out.push({ p: Array.from({ length: n }, (_, k) => pol(.13, k * 2 * th + th)), k: 0, seed: true });
    for (let k = 0; k < n; k++) {
      const f = k * 2 * th, I = pol(.36, f), L = pol(.5, f + th), M = pol(.5, f - th), T = pol(.79, f), A = pol(.71, f + th * .72), B = pol(.71, f - th * .72);
      const nx = pol(.71, f + th * 1.28), tip = pol(.76, f + th), T2 = pol(.79, f + 2 * th);
      out.push({ p: [pol(.13, f - th), M, I, L, pol(.13, f + th)], k: 1 });
      out.push({ p: [I, L, A, T], k: 2 }, { p: [I, T, B, M], k: 2 });
      out.push({ p: [L, nx, tip, A], k: 3 });
      out.push({ p: [T, ...arc(.87, f, f + th, 4), tip, A], k: 3 }, { p: [T2, nx, tip, ...arc(.87, f + th, f + 2 * th, 4)], k: 3 });
    }
    for (let k = 0; k < 2 * n; k++) { const f = k * th; out.push({ p: [...arc(1, f, f + th, 4), ...arc(.87, f, f + th, 4).reverse()], k: 4 }); }
    return out;
  }

  /* Waves in rows of scales: the roofs and the sea of Béjaïa. Class = row, counted from the bottom. */
  function scales(nx, classOf) {
    const out = [], s = 2 / nx, h = s / 2, Q = 4, ny = Math.ceil(2 / h) + 1;
    const cut = (cx, cy, a, b, q) => Array.from({ length: q + 1 }, (_, i) => { const t = (a + (b - a) * i / q) * PI / 180; return [cx + h * Math.cos(t), cy + h * Math.sin(t)]; });
    for (let j = 0; j <= ny; j++) for (let i = -1; i <= nx; i++) {
      const x = -1 + (i + (j % 2 ? 1 : .5)) * s, y = -1 + j * h;
      const p = [...cut(x, y, 180, 360, 2 * Q), ...cut(x + h, y + h, 270, 180, Q).slice(1), ...cut(x - h, y + h, 0, -90, Q).slice(1, Q)];
      const c = tidy(clip(ccw(p), SQUARE));
      if (c.length > 2 && Math.abs(area(c)) > .0005) out.push({ p: c, k: classOf(j, i, x) });
    }
    const mid = out.map(q => { const c = centroid(q.p); return Math.hypot(c[0], c[1]); });
    out[mid.indexOf(Math.min(...mid))].seed = true;
    return out;
  }

  /* Roman shield: the triangle whirl found on mosaic floors all over Roman North Africa.
     Classes: 0 heart, then for ring j: 1+2j (points outwards) and 2+2j (points inwards). */
  function shield(n, rings, r0, twist) {
    const out = [], g = Math.pow(1 / r0, 1 / rings), t = PI / n;
    out.push({ p: ngon(n, r0, 0), k: 0, seed: true });
    for (let j = 0; j < rings; j++) {
      const a = r0 * Math.pow(g, j), b = j === rings - 1 ? 1 : a * g, o = j * t * twist, last = j === rings - 1;
      for (let k = 0; k < n; k++) {
        const f = o + k * 2 * t;
        const inn = pol(a, f), nxt = pol(a, f + 2 * t), top = pol(b, f + t * twist), prev = pol(b, f + t * twist - 2 * t);
        out.push({ p: [inn, top, nxt], k: 1 + 2 * j });
        out.push({ p: last ? [inn, ...arc(b, f + t * twist - 2 * t, f + t * twist, 4)] : [inn, prev, top], k: 2 + 2 * j });
      }
    }
    return out;
  }

  /* Figurative mosaics are drawn and cut beforehand by tools/make-pictures.cjs, see js/pictures.js */
  function picture(name) {
    return root.ZPictures[name].map(q => {
      const p = []; for (let i = 2; i < q.length; i += 2) p.push([q[i] / 1000, q[i + 1] / 1000]);
      return { p, k: q[0], seed: !!q[1] };
    });
  }

  /* Diamonds in rows, like the rugs of the M'Zab. Classes 0 … by horizontal/vertical distance from the heart. */
  function lozenges(nx, ny, classOf) {
    const out = [], ux = 2 / nx, uy = 2 / ny;
    for (let i = -1; i <= 2 * nx; i++) for (let j = -1; j <= 2 * ny; j++) {
      if ((i + j) % 2) continue;
      const x = -1 + i * ux / 2, y = -1 + j * uy / 2;
      const p = tidy(clip([[x - ux / 2, y], [x, y - uy / 2], [x + ux / 2, y], [x, y + uy / 2]], SQUARE));
      if (p.length < 3 || Math.abs(area(p)) < 1e-4) continue;
      const a = Math.abs(i - nx), b = Math.abs(j - ny);
      out.push({ p, k: classOf(a, b), seed: a + b === 0 });
    }
    return out;
  }

  /* ── Assembly ─────────────────────────────────────────────────────────── */

  /* Two pieces are neighbours when they share a real stretch of edge. */
  function neighbours(pieces) {
    const adj = pieces.map(() => []);
    const box = pieces.map(q => { let a = 9, b = 9, c = -9, d = -9; for (const [x, y] of q.p) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; });
    const touch = (P, Q) => {
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 1e-6) continue;
        const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        for (let j = 0; j < Q.length; j++) {
          const c = Q[j], d = Q[(j + 1) % Q.length];
          const h1 = (c[0] - a[0]) * -uy + (c[1] - a[1]) * ux, h2 = (d[0] - a[0]) * -uy + (d[1] - a[1]) * ux;
          if (Math.abs(h1) > 2e-3 || Math.abs(h2) > 2e-3) continue;
          const s1 = (c[0] - a[0]) * ux + (c[1] - a[1]) * uy, s2 = (d[0] - a[0]) * ux + (d[1] - a[1]) * uy;
          if (Math.min(L, Math.max(s1, s2)) - Math.max(0, Math.min(s1, s2)) > .012) return true;
        }
      }
      return false;
    };
    for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++) {
      const A = box[i], B = box[j], e = 3e-3;
      if (A[0] > B[2] + e || B[0] > A[2] + e || A[1] > B[3] + e || B[1] > A[3] + e) continue;
      if (touch(pieces[i].p, pieces[j].p)) { adj[i].push(j); adj[j].push(i); }
    }
    return adj;
  }

  /* Build a finished pattern: def = {make: () => pieces, frame, colors: "ybw…" or {class: letter}} */
  function build(def) {
    const raw = def.make().map(q => ({ p: ccw(tidy(q.p)), k: q.k, seed: q.seed })).filter(q => q.p.length > 2 && area(q.p) > 2e-4);
    const pieces = raw.map(q => {
      const c = centroid(q.p), r = Math.hypot(c[0], c[1]);
      const color = typeof q.k === 'string' ? q.k : def.colors[q.k % def.colors.length];
      return { p: q.p, k: q.k, c, r, a: Math.atan2(c[1], c[0]), color, seed: !!q.seed, area: area(q.p) };
    });
    const adj = neighbours(pieces);
    /* a tile that only touches by a corner still has to be reachable: tie it to the nearest one */
    for (let guard = 0; guard < 50; guard++) {
      const seen = new Uint8Array(pieces.length), todo = [];
      pieces.forEach((q, i) => { if (q.seed) { seen[i] = 1; todo.push(i); } });
      while (todo.length) for (const j of adj[todo.pop()]) if (!seen[j]) { seen[j] = 1; todo.push(j); }
      const lost = pieces.findIndex((_, i) => !seen[i]);
      if (lost < 0) break;
      let best = -1, bd = 9;
      pieces.forEach((q, i) => { if (!seen[i]) return; for (const a of q.p) for (const b of pieces[lost].p) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < bd) { bd = d; best = i; } } });
      adj[lost].push(best); adj[best].push(lost);
    }
    /* laying order: ring by ring, then clockwise from the top */
    const order = pieces.map((_, i) => i).sort((i, j) => {
      const A = pieces[i], B = pieces[j], ra = Math.round(A.r * 24), rb = Math.round(B.r * 24);
      if (ra !== rb) return ra - rb;
      const f = q => ((PI / 2 - q.a) % TAU + TAU) % TAU;
      return f(A) - f(B);
    });
    order.forEach((id, rank) => { pieces[id].rank = rank; });
    return { pieces, adj, frame: def.frame || 'square' };
  }

  root.ZPatterns = { build, nested, khatem, rosette, amazigh, spiral, fibonacci, plate, citrus, scales, shield, picture, lozenges, area, centroid, rng, FRAMES, pol };
})(typeof globalThis !== 'undefined' ? globalThis : window);
