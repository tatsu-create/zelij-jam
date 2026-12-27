/* scene.js — everything drawn in 3D: the mosaic, the tiles in flight, the fennecs, the seats, the sparks.
   It knows nothing about the rules: game.js tells it where things are and what to throw.
   Positions are given in screen pixels and projected on the ground, so the layout fits any phone. */
(function () {
  'use strict';
  const T = THREE, P = window.ZPatterns;
  T.ColorManagement.enabled = false;

  /* tuned so that every pair stays easy to tell apart with the common forms of colour blindness */
  const COLORS = { b: '#2764EB', g: '#05B791', y: '#FFC92F', r: '#D62E27', w: '#FFF8EA', k: '#393450', o: '#FB7600' };
  const CLAY = '#D9B08C';
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const RGB = {}; for (const k in COLORS) RGB[k] = rgb(COLORS[k]);
  const MAXF = 48, MAXQ = 220, MAXP = 260;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;

  /* ── Geometry helpers ─────────────────────────────────────────────────── */

  function inset(p, g) {
    const n = p.length, out = [];
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n];
      let ux = b[0] - a[0], uy = b[1] - a[1], l = Math.hypot(ux, uy); ux /= l; uy /= l;
      let vx = c[0] - b[0], vy = c[1] - b[1]; l = Math.hypot(vx, vy); vx /= l; vy /= l;
      const d = 1 + ux * vx + uy * vy, k = g / Math.max(d, .22);
      out.push([b[0] + (-uy - vy) * k, b[1] + (ux + vx) * k]);
    }
    return out;
  }
  function safeInset(p, g) {
    const A = P.area(p);
    for (let k = 0; k < 5; k++, g *= .55) { const q = inset(p, g), a = P.area(q); if (a > A * .3 && a < A) return q; }
    return p;
  }
  class Mesher {
    constructor() { this.pos = []; this.nor = []; this.idx = []; this.extra = {}; }
    v(x, y, z, nx, ny, nz, e) {
      const l = Math.hypot(nx, ny, nz) || 1;
      this.pos.push(x, y, z); this.nor.push(nx / l, ny / l, nz / l);
      for (const k in e) (this.extra[k] || (this.extra[k] = [])).push(...(Array.isArray(e[k]) ? e[k] : [e[k]]));
      return this.pos.length / 3 - 1;
    }
    build(sizes) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3));
      for (const k in this.extra) g.setAttribute(k, new T.Float32BufferAttribute(this.extra[k], sizes[k] || 1));
      g.setIndex(this.idx);
      return g;
    }
  }
  const triangles = p => T.ShapeUtils.triangulateShape(p.map(v => new T.Vector2(v[0], v[1])), []);

  /* One raised, glazed tile per piece (or one sunken plaster slot), all merged in a single mesh. */
  function mosaicGeometry(pieces, sunken) {
    const m = new Mesher(), GAP = .0075, BEV = .02, H = .062;
    pieces.forEach((q, id) => {
      const loc = q.p.map(v => [v[0] - q.c[0], v[1] - q.c[1]]), O = safeInset(loc, GAP), I = safeInset(O, sunken ? .012 : BEV), n = O.length;
      const e = { aC: q.c, aId: id };
      /* an empty place: aE = [1 on the rim, how far the middle is from the edge] */
      const inr = 2 * Math.abs(P.area(loc)) / loc.reduce((t, v, i) => { const w = loc[(i + 1) % loc.length]; return t + Math.hypot(w[0] - v[0], w[1] - v[1]); }, 0); if (sunken) e.aE = [1, inr];
      const z0 = sunken ? .001 : H - .02, z1 = sunken ? -.022 : H, up = sunken ? .55 : .42;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, a = O[i], b = O[j], c = I[j], d = I[i];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = sunken ? -1 : 1, nx = (b[1] - a[1]) / L * s, ny = -(b[0] - a[0]) / L * s;
        const A = m.v(a[0], a[1], z0, nx, ny, up, e), B = m.v(b[0], b[1], z0, nx, ny, up, e);
        const C = m.v(c[0], c[1], z1, nx * .35, ny * .35, 1, e), D = m.v(d[0], d[1], z1, nx * .35, ny * .35, 1, e);
        m.idx.push(A, B, C, A, C, D);
        if (!sunken) {
          const E = m.v(a[0], a[1], -.03, nx, ny, 0, e), F = m.v(b[0], b[1], -.03, nx, ny, 0, e), G = m.v(b[0], b[1], z0, nx, ny, .1, e), K = m.v(a[0], a[1], z0, nx, ny, .1, e);
          m.idx.push(E, F, G, E, G, K);
        }
      }
      let F = I;
      if (sunken) {
        F = safeInset(I, Math.min(.030, inr * .30));
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n, a = I[i], b = I[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
          const A = m.v(a[0], a[1], z1, nx, ny, 1, e), B = m.v(b[0], b[1], z1, nx, ny, 1, e), C = m.v(F[j][0], F[j][1], z1, nx, ny, 1, e), D = m.v(F[i][0], F[i][1], z1, nx, ny, 1, e);
          m.idx.push(A, B, C, A, C, D);
        }
        e.aE = [0, inr];
      }
      const base = F.map(v => m.v(v[0], v[1], z1, 0, 0, 1, e));
      triangles(F).forEach(t => m.idx.push(base[t[0]], base[t[1]], base[t[2]]));
    });
    return m.build({ aC: 2, aId: 1, aE: 2 });
  }

  const starShape = (R, k, n = 8, o = 0) => { const s = new T.Shape(); for (let i = 0; i < n * 2; i++) { const a = o + i * Math.PI / n, r = i % 2 ? R * k : R; i ? s.lineTo(r * Math.cos(a), r * Math.sin(a)) : s.moveTo(r, 0); } s.closePath(); return s; };
  const roundRect = (h, r) => { const s = new T.Shape(); s.moveTo(-h + r, -h); s.lineTo(h - r, -h); s.absarc(h - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(h, h - r); s.absarc(h - r, h - r, r, 0, Math.PI / 2); s.lineTo(-h + r, h); s.absarc(-h + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-h, -h + r); s.absarc(-h + r, -h + r, r, Math.PI, Math.PI * 1.5); return s; };

  /* ── Shaders ──────────────────────────────────────────────────────────── */

  const TILE_VS = `
    precision highp float;
    attribute vec2 aC; attribute float aId;
    #ifdef SLOT
    attribute vec2 aE; varying vec2 vE;
    #endif
    uniform highp sampler2D uS; uniform float uT;
    varying vec3 vN, vP, vCol; varying vec2 vQ; varying float vGlow, vRnd;
    mat3 rot(vec3 r){ vec3 c=cos(r), s=sin(r);
      return mat3(c.y*c.z, c.y*s.z, -s.y, s.x*s.y*c.z-c.x*s.z, s.x*s.y*s.z+c.x*c.z, s.x*c.y, c.x*s.y*c.z+s.x*s.z, c.x*s.y*s.z-s.x*c.z, c.x*c.y); }
    float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }
    void main(){
      int i=int(aId+.5);
      vec4 a=texelFetch(uS,ivec2(i,0),0), b=texelFetch(uS,ivec2(i,1),0), c=texelFetch(uS,ivec2(i,2),0);
      vRnd=h1(aId+1.);
      #ifdef SLOT
      vE=aE;
      #endif
      vec3 tilt=vec3((h1(aId+3.)-.5)*.13,(h1(aId+7.)-.5)*.13,0.);
      mat3 R=rot(b.xyz);
      vec3 p=R*(position*a.w)+vec3(aC,0.)+a.xyz;
      vN=R*normalize(normal+tilt); vP=p; vCol=c.rgb; vGlow=b.w; vQ=position.xy;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`;
  const TILE_FS = `
    precision highp float;
    uniform float uT, uSweep, uDim;
    varying vec3 vN, vP, vCol; varying vec2 vQ; varying float vGlow, vRnd;
    void main(){
      vec3 N=normalize(vN), V=normalize(vec3(0.,-.6,7.)-vP), L=normalize(vec3(-.55,.85,.95));
      float d=max(dot(N,L),0.);
      vec3 H=normalize(L+V);
      float s=pow(max(dot(N,H),0.),70.), broad=pow(max(dot(N,H),0.),9.);
      /* the glaze: a soft window reflected in every slightly uneven tile */
      vec3 r=reflect(-V,N); float w=sin(uT*.35)*.1;
      float win=smoothstep(.10,.24,r.x+w+.32)*smoothstep(.10,.24,.34-r.x-w)*smoothstep(.04,.2,r.y-.02);
      vec3 col=vCol*(.93+.14*vRnd);
      col*=.52+.62*d;
      col+=(vec3(1.)-vCol*.4)*(s*.55+broad*.07+win*.16);
      float x=vP.x*.8+vP.y*.6, sw=exp(-pow((x-uSweep)*5.,2.));
      col+=vec3(1.,.96,.85)*sw*.55;
      col=mix(col,vec3(1.,.98,.9),clamp(vGlow,0.,1.)*.8);
      gl_FragColor=vec4(col*uDim,1.);
    }`;
  /* an empty place is a grey hollow, never the colour of a tile: a small dot tells what will come;
     when it can be filled now, a thick rim of its colour blinks around it */
  const SLOT_FS = `
    precision highp float;
    uniform float uT; uniform vec3 uPlaster;
    varying vec3 vN, vP, vCol; varying vec2 vQ, vE; varying float vGlow, vRnd;
    void main(){
      vec3 N=normalize(vN), L=normalize(vec3(-.55,.85,.95));
      float beat=.5+.5*sin(uT*5.);
      vec3 hole=mix(uPlaster,vec3(.40,.38,.46),.62);
      float side=dot(N.xy,normalize(L.xy));                 /* the wall near the light throws its shadow inside */
      vec3 c=hole*(1.+(side<0.?side*.62:side*.30));
      float R=min(.050,vE.y*.42), dotc=1.-smoothstep(R*.82,R,length(vQ));
      c=mix(c,vCol,dotc*(1.-vE.x)*(1.-vGlow)*.92);
      vec3 rim=mix(vCol,vec3(1.),beat*.38), mid=mix(hole*.94,vCol,.16+.34*beat);
      c=mix(c,mix(mid,rim,vE.x),vGlow);
      gl_FragColor=vec4(c,1.);
    }`;
  const TOY_VS = `
    precision highp float;
    attribute vec3 aCol; attribute float aTint, aPart;
    #ifdef USE_INSTANCING
    attribute vec3 iColor; attribute vec4 iMisc;
    #else
    uniform vec3 iColor; uniform vec4 iMisc;
    #endif
    uniform float uT;
    varying vec3 vN, vCol, vW; varying float vY;
    void main(){
      vec3 p=position, n=normal;
      #ifdef FENNEC
        float ph=iMisc.x;
        if(aPart>.5&&aPart<1.5){ /* ears */
          float s=sign(p.x), k=clamp((p.y-1.35)/.95,0.,1.);
          float tw=pow(max(0.,sin(uT*1.3+ph*6.+s)),24.)*.22;
          float a=-(iMisc.y*.95+tw+sin(uT*5.+ph)*.02)*s*k;
          vec2 o=vec2(.34*s,1.42); vec2 q=p.xy-o; float c=cos(a), z=sin(a);
          p.xy=o+vec2(c*q.x-z*q.y, z*q.x+c*q.y);
        }
        if(aPart>1.5&&aPart<2.5){ float bl=max(iMisc.z, step(.965,fract(uT*.27+ph*.37))); p.y=mix(p.y,1.205,bl*.9); }
        if(aPart>2.5&&aPart<3.5) p.x+=sin(uT*6.+ph*5.)*.07*clamp((p.y-.2)/.5,0.,1.);
      #endif
      vec3 c=mix(aCol,iColor*(aCol.r<.5?.82:1.),aTint);
      vCol=c; vY=position.y;
      vec4 w=vec4(p,1.);
      #ifdef USE_INSTANCING
        w=instanceMatrix*w; n=mat3(instanceMatrix)*n;
      #endif
      w=modelMatrix*w; vW=w.xyz; vN=normalize(mat3(modelMatrix)*n);
      gl_Position=projectionMatrix*viewMatrix*w;
      vCol=mix(vCol,vCol*.80+vec3(.10,.09,.12),iMisc.w);
    }`;
  const TOY_FS = `
    precision highp float;
    uniform float uShine;
    varying vec3 vN, vCol, vW; varying float vY;
    void main(){
      vec3 N=normalize(vN), V=normalize(cameraPosition-vW), L=normalize(vec3(-.5,.95,.65));
      float d=dot(N,L)*.5+.5, up=N.y*.5+.5;
      vec3 H=normalize(L+V);
      float s=pow(max(dot(N,H),0.),38.), rim=pow(1.-max(dot(N,V),0.),3.);
      vec3 c=vCol*(.50+.62*d*d+.10*up);
      c+=vec3(1.)*s*uShine+vCol*rim*.22;
      gl_FragColor=vec4(c,1.);
    }`;
  const QUAD_VS = `
    precision highp float;
    attribute vec4 iUv, iCol; varying vec2 vUv; varying vec4 vC; varying vec2 vXy;
    void main(){ vUv=iUv.xy+uv*iUv.zw; vC=iCol; vXy=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`;

  /* ── The fennec ───────────────────────────────────────────────────────── */

  const CREAM = [1, .955, .87], DARK = [.17, .13, .2], PINK = [1, .72, .62], T1 = [1, 1, 1], T2 = [.4, .4, .4];
  function addPart(m, geo, col, tint, part, pos, scale, rotv) {
    const M = new T.Matrix4().compose(new T.Vector3(...pos), new T.Quaternion().setFromEuler(new T.Euler(...(rotv || [0, 0, 0]))), new T.Vector3(...(scale || [1, 1, 1])));
    const g = geo.index ? geo : geo.clone(), N = new T.Matrix3().getNormalMatrix(M), v = new T.Vector3(), n = new T.Vector3(), base = m.pos.length / 3;
    const p = g.attributes.position, q = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(M); n.fromBufferAttribute(q, i).applyMatrix3(N);
      m.v(v.x, v.y, v.z, n.x, n.y, n.z, { aCol: col, aTint: tint, aPart: part });
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) m.idx.push(base + g.index.getX(i)); else for (let i = 0; i < p.count; i++) m.idx.push(base + i);
  }
  const ball = (a = 16, b = 12) => new T.SphereGeometry(1, a, b);
  const leaf = (w, h, d, bevel) => { const s = new T.Shape(); s.moveTo(-w * .72, 0); s.bezierCurveTo(-w * 1.25, h * .42, -w * .55, h * .8, 0, h); s.bezierCurveTo(w * .55, h * .8, w * 1.25, h * .42, w * .72, 0); s.quadraticCurveTo(0, -h * .12, -w * .72, 0); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 7 }); };

  /* what the fennecs wear in each region */
  const HATS = {
    algiers(m) { addPart(m, new T.CylinderGeometry(.235, .27, .22, 20), [.86, .16, .2], 0, 0, [0, 1.7, .03]); addPart(m, ball(8, 6), [.2, .13, .17], 0, 0, [0, 1.82, .03], [.035, .035, .035]); },
    oran(m) { for (const s of [-1, 1]) { addPart(m, new T.CylinderGeometry(.19, .19, .05, 20), [.12, .1, .16], 0, 0, [s * .24, 1.235, .53], null, [Math.PI / 2 - .12, 0, -s * .3]); } addPart(m, new T.BoxGeometry(.16, .035, .04), [.12, .1, .16], 0, 0, [0, 1.27, .58]); },
    tlemcen(m) { addPart(m, new T.ConeGeometry(.21, .46, 20), [1, .78, .22], 0, 0, [0, 1.84, .03]); addPart(m, new T.TorusGeometry(.22, .035, 8, 20), [1, .97, .9], 0, 0, [0, 1.64, .03], null, [Math.PI / 2, 0, 0]); addPart(m, ball(8, 6), [1, .97, .9], 0, 0, [0, 2.09, .03], [.05, .05, .05]); },
    kabylia(m) { addPart(m, new T.TorusGeometry(.42, .07, 8, 24), [.9, .2, .16], 0, 0, [0, 1.5, .06], [1, 1, 1.2], [Math.PI / 2 - .16, 0, 0]); addPart(m, new T.TorusGeometry(.40, .035, 8, 24), [1, .78, .1], 0, 0, [0, 1.585, .05], [1, 1, 1.2], [Math.PI / 2 - .16, 0, 0]); addPart(m, new T.TorusGeometry(.445, .03, 8, 24), [.14, .11, .17], 0, 0, [0, 1.44, .07], [1, 1, 1.2], [Math.PI / 2 - .16, 0, 0]); },
    bejaia(m) { addPart(m, new T.CylinderGeometry(.1, .11, .26, 14), [1, .97, .9], 0, 0, [0, 1.76, .03]); addPart(m, new T.CylinderGeometry(.2, .16, .05, 16), [1, .75, .16], 0, 0, [0, 1.64, .03]); addPart(m, ball(10, 8), [1, .62, .1], 0, 3.9, [0, 1.99, .03], [.055, .11, .055]); },
    constantine(m) { for (let i = 0; i < 5; i++) { const a = -.9 + i * .45; const x = Math.sin(a) * .5, y = 1.5 + Math.cos(a) * .13; addPart(m, ball(8, 6), [1, 1, .97], 0, 0, [x, y, .3], [.1, .1, .07]); addPart(m, ball(6, 5), [1, .75, .1], 0, 0, [x, y, .365], [.04, .04, .03]); } },
    timgad(m) { for (let i = 0; i < 9; i++) { const a = -1.9 + i * .475; addPart(m, ball(8, 6), i % 2 ? [.32, .62, .25] : [.42, .72, .3], 0, 0, [Math.sin(a) * .5, 1.46 + Math.cos(a) * .06, Math.cos(a) * .40 + .05], [.13, .06, .05], [0, -a, i % 2 ? .5 : -.5]); } },
    ghardaia(m) { addPart(m, new T.CylinderGeometry(.62, .66, .045, 26), [.95, .8, .5], 0, 0, [0, 1.6, .04], null, [-.08, 0, 0]); addPart(m, new T.ConeGeometry(.3, .32, 22), [.95, .8, .5], 0, 0, [0, 1.76, .02]); addPart(m, new T.TorusGeometry(.27, .04, 8, 22), [.88, .24, .2], 0, 0, [0, 1.65, .03], null, [Math.PI / 2, 0, 0]); },
    timimoun(m) { for (let i = 0; i < 3; i++) addPart(m, new T.TorusGeometry(.40 - i * .09, .1, 8, 22), i % 2 ? [1, .86, .5] : [1, .93, .72], 0, 0, [0, 1.52 + i * .1, .03], [1, 1, 1.15], [Math.PI / 2 - .12, 0, i * .8]); },
    djanet(m) { const A = [.17, .24, .62], B = [.24, .33, .78]; for (let i = 0; i < 3; i++) addPart(m, new T.TorusGeometry(.42 - i * .09, .105, 8, 22), i % 2 ? B : A, 0, 0, [0, 1.52 + i * .1, .03], [1, 1, 1.15], [Math.PI / 2 - .12, 0, i * .8]); addPart(m, ball(18, 10), A, 0, 0, [0, .92, .2], [.5, .15, .42]); }
  };
  function fennecGeometry(city) {
    const m = new Mesher(), b = ball(), s = ball(10, 8);
    addPart(m, ball(20, 14), T1, 1, 0, [0, .50, 0], [.47, .50, .41]);
    addPart(m, ball(18, 12), CREAM, 0, 0, [0, .47, .15], [.37, .38, .30]);
    addPart(m, ball(22, 16), T1, 1, 0, [0, 1.17, .04], [.61, .49, .5]);
    for (const k of [-1, 1]) {
      addPart(m, b, CREAM, 0, 0, [k * .29, 1.03, .3], [.27, .23, .23]);
      addPart(m, b, CREAM, 0, 0, [k * .23, 1.215, .345], [.17, .175, .17]);
      addPart(m, s, DARK, 0, 2, [k * .225, 1.205, .485], [.078, .105, .05]);
      addPart(m, s, [1, 1, 1], 0, 2, [k * .225 - .026, 1.245, .53], [.027, .033, .015]);
      addPart(m, leaf(.27, .98, .05, .045), T1, 1, 1, [k * .34, 1.42, -.06], null, [-.1, 0, -k * .36]);
      addPart(m, leaf(.165, .74, .02, .02), PINK, 0, 1, [k * .345, 1.5, .03], null, [-.1, 0, -k * .36]);
      addPart(m, s, T1, 1, 0, [k * .44, .56, .14], [.12, .2, .12], [0, 0, k * .35]);
      addPart(m, s, T2, 1, 0, [k * .2, .08, .16], [.16, .09, .21]);
    }
    addPart(m, b, CREAM, 0, 0, [0, 1.03, .46], [.2, .15, .19]);
    addPart(m, s, DARK, 0, 0, [0, 1.105, .635], [.072, .055, .05]);
    addPart(m, b, T1, 1, 3, [.44, .4, -.24], [.17, .4, .17], [0, 0, -.55]);
    addPart(m, s, CREAM, 0, 3, [.63, .72, -.26], [.12, .17, .12], [0, 0, -.55]);
    if (HATS[city]) HATS[city](m);
    return m.build({ aCol: 3, aTint: 1, aPart: 1 });
  }

  /* ── The scene ────────────────────────────────────────────────────────── */

  class Scene {
    constructor(canvas) {
      this.canvas = canvas;
      const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      if (!r.capabilities.isWebGL2) throw new Error('WebGL 2 is needed');
      r.outputColorSpace = T.LinearSRGBColorSpace; r.setClearColor(0, 0);
      this.scene = new T.Scene();
      this.cam = new T.PerspectiveCamera(22, 1, 5, 200);
      this.cam.position.set(0, 30, 44); this.cam.lookAt(0, 0, 0); this.cam.updateMatrixWorld();
      this.fwd = new T.Vector3(0, 0, -1).applyQuaternion(this.cam.quaternion);
      this.t = 0; this.tiles = null; this.flights = []; this.sparks = []; this.shake = 0;
      this.panel = new T.Group(); this.scene.add(this.panel);
      this.panelPose = { x: 0, y: 0, size: 100, lean: .2, roll: 0, z: 0 };
      this.initShared();
      this.w = this.h = 1;
    }

    toy(shine, defs) {
      return new T.ShaderMaterial({ vertexShader: TOY_VS, fragmentShader: TOY_FS, defines: defs || {}, uniforms: { uT: this.uT, uShine: { value: shine }, iColor: { value: new T.Vector3(1, 1, 1) }, iMisc: { value: new T.Vector4(0, 0, 0, 0) } } });
    }

    initShared() {
      this.uT = { value: 0 };
      /* fennecs */
      this.fMat = this.toy(.18, { FENNEC: 1 });
      this.iColor = new T.InstancedBufferAttribute(new Float32Array(MAXF * 3), 3);
      this.iMisc = new T.InstancedBufferAttribute(new Float32Array(MAXF * 4), 4);
      this.setCity('algiers');
      /* the floor */
      const fm = this.floorMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uA: { value: new T.Vector3(.93, .82, .62) }, uB: { value: new T.Vector3(.88, .75, .53) }, uC: { value: new T.Vector3(.97, .88, .70) }, uZ: { value: new T.Vector2(-9, -5) } },
        vertexShader: 'varying vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
        fragmentShader: `precision highp float; varying vec3 vP; uniform vec3 uA,uB,uC; uniform vec2 uZ;
          float star(vec2 p){ p=abs(p); float a=max(p.x,p.y), b=(p.x+p.y)*.70710678; return min(a,b); }
          void main(){
            vec2 q=vP.xz/2.7; vec2 c=fract(q)-.5; float w=fwidth(q.x)*1.1+.002;
            float s=star(c)/.3536; /* the khatem: union of two squares */
            float inS=1.-smoothstep(.97-w*2.,.97+w*2.,s), line=smoothstep(.07+w*2.,.03,abs(s-1.0));
            float core=1.-smoothstep(.50-w*2.,.50+w*2.,s);
            vec3 col=mix(uA,uB,inS*.8); col=mix(col,uC,line*.8); col=mix(col,uC,core*.55);
            float far=smoothstep(uZ.x,uZ.y,vP.z);
            col*=1.-.10*smoothstep(8.,24.,vP.z);
            gl_FragColor=vec4(col,far);
          }` });
      const fl = this.floor = new T.Mesh(new T.PlaneGeometry(90, 70), fm); fl.rotation.x = -Math.PI / 2; fl.position.z = 12; fl.renderOrder = 0; fl.frustumCulled = false; this.scene.add(fl);
      /* soft shadows */
      const sm = new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: QUAD_VS, fragmentShader: 'precision highp float; varying vec2 vXy; varying vec4 vC; void main(){ float d=length(vXy); gl_FragColor=vec4(vC.rgb, vC.a*pow(max(0.,1.-d),1.4)); }' });
      this.shadow = this.quads(80, sm); this.shadow.renderOrder = 1; this.scene.add(this.shadow);
      /* seats */
      const sg = new T.ExtrudeGeometry(starShape(1, .8), { depth: .16, bevelEnabled: true, bevelThickness: .07, bevelSize: .06, bevelSegments: 3 });
      sg.rotateX(-Math.PI / 2);
      const sn = sg.attributes.position.count; const fill = (n, v) => new T.Float32BufferAttribute(new Float32Array(n).fill(v), n / sn);
      sg.setAttribute('aCol', fill(sn * 3, 1)); sg.setAttribute('aTint', fill(sn, 1)); sg.setAttribute('aPart', fill(sn, 0));
      this.seatColor = new T.InstancedBufferAttribute(new Float32Array(24 * 3), 3); sg.setAttribute('iColor', this.seatColor);
      sg.setAttribute('iMisc', new T.InstancedBufferAttribute(new Float32Array(24 * 4), 4));
      this.seatMesh = new T.InstancedMesh(sg, this.toy(.12), 24); this.seatMesh.frustumCulled = false; this.seatMesh.count = 0; this.scene.add(this.seatMesh);
      /* numbers and words */
      this.atlas = document.createElement('canvas'); this.atlas.width = 1024; this.atlas.height = 512;
      this.atlasTex = new T.CanvasTexture(this.atlas); this.atlasTex.generateMipmaps = true; this.atlasTex.minFilter = T.LinearMipmapLinearFilter; this.atlasTex.anisotropy = 4; this.atlasTex.premultiplyAlpha = true;
      const qm = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uA: { value: this.atlasTex } }, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: QUAD_VS, fragmentShader: 'precision highp float; uniform sampler2D uA; varying vec2 vUv; varying vec4 vC; void main(){ vec4 t=texture2D(uA,vUv); gl_FragColor=vec4(t.rgb*vC.rgb, t.a)*vC.a; }' });
      this.glyphs = this.quads(MAXQ, qm); this.glyphs.renderOrder = 5; this.scene.add(this.glyphs);
      const pm = qm.clone(); pm.uniforms.uA.value = this.atlasTex; pm.depthTest = false;      /* word plates stay in front of hats */
      this.plates = this.quads(80, pm); this.plates.renderOrder = 6; this.scene.add(this.plates);
      /* sparks: little khatem stars */
      const pg = new T.ShapeGeometry(starShape(1, .7));
      this.pColor = new T.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4); pg.setAttribute('iCol', this.pColor); pg.setAttribute('iUv', new T.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4));
      this.pMesh = new T.InstancedMesh(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, vertexShader: QUAD_VS, fragmentShader: 'precision highp float; varying vec4 vC; void main(){ gl_FragColor=vC; }' }), MAXP);
      this.pMesh.frustumCulled = false; this.pMesh.renderOrder = 9; this.pMesh.count = 0; this.scene.add(this.pMesh);
      this.M = new T.Matrix4(); this.V = new T.Vector3(); this.Q = new T.Quaternion(); this.S = new T.Vector3(); this.E = new T.Euler();
    }
    quads(n, mat) {
      const g = new T.PlaneGeometry(1, 1);
      g.setAttribute('iUv', new T.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('iCol', new T.InstancedBufferAttribute(new Float32Array(n * 4), 4));
      const m = new T.InstancedMesh(g, mat, n); m.frustumCulled = false; m.count = 0; return m;
    }

    setCity(city) {
      if (this.city === city) return;
      this.city = city;
      const g = fennecGeometry(city);
      g.setAttribute('iColor', this.iColor); g.setAttribute('iMisc', this.iMisc);
      if (this.fMesh) { this.fMesh.geometry.dispose(); this.fMesh.geometry = g; }
      else { this.fMesh = new T.InstancedMesh(g, this.fMat, MAXF); this.fMesh.frustumCulled = false; this.fMesh.count = 0; this.scene.add(this.fMesh); }
    }

    /* digits 0-9, then signs: 6 colour words, the sleeping bubble */
    drawAtlas(words) {
      const c = this.atlas.getContext('2d'); c.clearRect(0, 0, 1024, 512);
      c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
      c.font = '800 104px "Baloo Bhaijaan 2", "Trebuchet MS", sans-serif';
      for (let i = 0; i < 10; i++) { c.fillStyle = '#fff'; c.fillText(String(i), 50 + i * 100, 100); }
      this.adv = Array.from({ length: 10 }, (_, i) => c.measureText(String(i)).width / 100);
      this.words = {}; let k = 0;
      const plate = (x, y, w, h, fill, edge) => { c.fillStyle = edge; c.beginPath(); c.roundRect(x + 4, y + 10, w - 8, h - 12, 26); c.fill(); c.fillStyle = fill; c.beginPath(); c.roundRect(x + 4, y + 2, w - 8, h - 14, 26); c.fill(); };
      for (const id in words) {
        const x = (k % 4) * 256, y = 136 + Math.floor(k / 4) * 112;
        plate(x, y, 256, 104, '#FFF8EA', '#C9A97E');
        c.fillStyle = '#3B2A24'; let fs = 72; do { c.font = `800 ${fs}px "Baloo Bhaijaan 2", "Trebuchet MS", sans-serif`; fs -= 2; } while (c.measureText(words[id]).width > 222);
        c.fillText(words[id], x + 128, y + 68); this.words[id] = k++;
      }
      const x = (k % 4) * 256, y = 136 + Math.floor(k / 4) * 112; plate(x, y, 256, 104, '#4B4A86', '#2F2E5E');
      c.fillStyle = '#FFD66B'; c.beginPath(); c.arc(x + 58, y + 48, 26, 0, 7); c.fill(); c.fillStyle = '#4B4A86'; c.beginPath(); c.arc(x + 70, y + 40, 23, 0, 7); c.fill();
      this.words.sleep = k;
      this.atlasTex.needsUpdate = true;
    }

    /* ── Mosaic ── */
    setMosaic(pattern, look) {
      if (this.tiles) { for (const m of [...this.panel.children]) { this.panel.remove(m); m.geometry.dispose(); if (m.material.dispose) m.material.dispose(); } this.tex.dispose(); }
      this.pat = pattern; const n = pattern.pieces.length, W = this.texW = Math.max(n, 4);
      const data = this.data = new Float32Array(W * 4 * 4);
      this.tex = new T.DataTexture(data, W, 4, T.RGBAFormat, T.FloatType); this.tex.needsUpdate = true;
      const slotData = this.slotData = new Float32Array(W * 4 * 4);
      this.slotTex = new T.DataTexture(slotData, W, 4, T.RGBAFormat, T.FloatType); this.slotTex.needsUpdate = true;
      pattern.pieces.forEach((q, i) => {
        this.set(i, 2, ...RGB[q.color], 0); this.setSlot(i, 0, 0, 0, 0, 1); this.setSlot(i, 2, ...RGB[q.color], 0);
        this.set(i, 0, 0, 0, 0, q.seed ? 1 : 0);
      });
      this.uSweep = { value: -9 }; this.uDim = { value: 1 };
      const tm = new T.ShaderMaterial({ vertexShader: TILE_VS, fragmentShader: TILE_FS, uniforms: { uS: { value: this.tex }, uT: this.uT, uSweep: this.uSweep, uDim: this.uDim } });
      const sm = new T.ShaderMaterial({ defines: { SLOT: 1 }, vertexShader: TILE_VS, fragmentShader: SLOT_FS, uniforms: { uS: { value: this.slotTex }, uT: this.uT, uPlaster: { value: new T.Vector3(...rgb(look.plaster || '#EADFCB')) } } });
      this.tiles = new T.Mesh(mosaicGeometry(pattern.pieces, false), tm); this.slots = new T.Mesh(mosaicGeometry(pattern.pieces, true), sm);
      this.tiles.frustumCulled = this.slots.frustumCulled = false; this.tiles.renderOrder = 3; this.slots.renderOrder = 2;
      /* back plate and frame */
      const round = pattern.frame === 'circle', hole = new T.Path([[-1.004, -1.004], [-1.004, 1.004], [1.004, 1.004], [1.004, -1.004]].map(v => new T.Vector2(...v)));
      const back = new T.ShapeGeometry(round ? new T.Shape().absarc(0, 0, 1.05, 0, Math.PI * 2, false) : roundRect(1.05, .05), 48); back.translate(0, 0, -.026);
      let fg;
      if (round) {
        const pr = [[1.003, -.06], [1.003, .045], [1.012, .068], [1.03, .08], [1.05, .084], [1.09, .084], [1.112, .078], [1.128, .062], [1.134, .04], [1.134, -.05], [1.12, -.09], [1.003, -.09]];
        fg = new T.LatheGeometry(pr.map(v => new T.Vector2(v[0], v[1])), 96); fg.rotateX(Math.PI / 2);
      } else {
        const outer = roundRect(1.105, .17); outer.holes.push(hole);
        fg = new T.ExtrudeGeometry(outer, { depth: .1, bevelEnabled: true, bevelThickness: .045, bevelSize: .035, bevelSegments: 5, curveSegments: 24 }); fg.translate(0, 0, -.06);
      }
      const dress = (g, col) => { const c = g.attributes.position.count, a = new Float32Array(c * 3), v = rgb(col); for (let i = 0; i < c; i++) a.set(v, i * 3); g.setAttribute('aCol', new T.Float32BufferAttribute(a, 3)); g.setAttribute('aTint', new T.Float32BufferAttribute(new Float32Array(c), 1)); g.setAttribute('aPart', new T.Float32BufferAttribute(new Float32Array(c), 1)); return g; };
      const fm = new T.Mesh(dress(fg, look.frame || '#FFFFFF'), this.toy(.35)), bm = new T.Mesh(dress(back, look.grout || '#D9CBB2'), this.toy(0));
      fm.frustumCulled = bm.frustumCulled = false; bm.renderOrder = 1; fm.renderOrder = 4;
      this.panel.add(bm, this.slots, this.tiles, fm);
      this.flights.length = 0; this.pops = [];
    }
    set(i, row, x, y, z, w) { const o = (row * this.texW + i) * 4, d = this.data; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = w; this.tex.needsUpdate = true; }
    setSlot(i, row, x, y, z, w) { const o = (row * this.texW + i) * 4, d = this.slotData; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = w; this.slotTex.needsUpdate = true; }
    setOpen(i, on) { this.setSlot(i, 1, 0, 0, 0, on ? 1 : 0); }
    glow(i, g) { this.data[(this.texW + i) * 4 + 3] = g; this.tex.needsUpdate = true; }

    /* ── Placement: screen pixels → world ── */
    resize(w, h, dpr) {
      this.w = w; this.h = h; this.r.setPixelRatio(dpr); this.r.setSize(w, h, false);
      this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();
      this.k = 2 * Math.tan(this.cam.fov * Math.PI / 360) / h;
    }
    ray(px, py) { return new T.Vector3(px / this.w * 2 - 1, 1 - py / this.h * 2, .5).unproject(this.cam).sub(this.cam.position).normalize(); }
    ground(px, py) { const d = this.ray(px, py), t = -this.cam.position.y / d.y; return d.multiplyScalar(t).add(this.cam.position); }
    depth(p) { return this.V.copy(p).sub(this.cam.position).dot(this.fwd); }
    /* world units covered by one pixel at that point */
    unit(p) { return this.depth(p) * this.k; }
    placePanel() {
      const o = this.panelPose, foot = this.ground(o.x, o.y + o.size * .56), D = this.depth(foot), dir = this.ray(o.x, o.y);
      const half = o.size / 2 / 1.12 * D * this.k;
      this.panel.position.copy(this.cam.position).add(dir.multiplyScalar(D / dir.dot(this.fwd)));
      this.panel.quaternion.copy(this.cam.quaternion).multiply(this.Q.setFromEuler(this.E.set(-o.lean, o.yaw || 0, o.roll)));
      this.panel.scale.setScalar(half); this.panel.updateMatrixWorld();
      this.inv = this.inv || new T.Matrix4(); this.inv.copy(this.panel.matrixWorld).invert();
    }

    /* ── Tiles in flight ── */
    throwTile(id, from, dur, onLand) {
      const a = from.clone().applyMatrix4(this.inv), c = this.pat.pieces[id].c;
      this.flights.push({ id, x: a.x - c[0], y: a.y - c[1], z: Math.max(a.z, .1), t: 0, dur, onLand, spin: (Math.random() - .5) * 9, tumble: 4 + Math.random() * 5, h: .5 + Math.random() * .3, side: (Math.random() - .5) * .3 });
    }
    updateFlights(dt) {
      for (let i = this.flights.length - 1; i >= 0; i--) {
        const f = this.flights[i]; f.t += dt / f.dur;
        if (f.t >= 1) { this.set(f.id, 0, 0, 0, 0, 1); this.set(f.id, 1, 0, 0, 0, 1); this.pops.push({ id: f.id, t: 0 }); this.flights.splice(i, 1); f.onLand && f.onLand(); continue; }
        const t = f.t, e = t * t * (3 - 2 * t), u = 1 - e;
        this.set(f.id, 0, f.x * u + f.side * Math.sin(t * Math.PI), f.y * u + .1 * Math.sin(t * Math.PI), f.z * u + f.h * 4 * t * (1 - t), lerp(.75, 1, t) * (1 + .35 * Math.sin(t * Math.PI)));
        this.set(f.id, 1, f.tumble * u, 0, f.spin * u, 0);
      }
      for (let i = this.pops.length - 1; i >= 0; i--) {
        const p = this.pops[i]; p.t += dt / (p.dur || .32);
        const t = Math.min(1, p.t), k = p.big || 1;
        this.set(p.id, 0, 0, 0, Math.sin(t * Math.PI) * .07 * k, 1 + Math.sin(t * Math.PI * 1.5) * .1 * (1 - t) * k);
        this.glow(p.id, (1 - t) * (p.glow === undefined ? .7 : p.glow));
        if (t >= 1) this.pops.splice(i, 1);
      }
    }
    pop(id, big, glow, dur) { this.pops.push({ id, t: 0, big, glow, dur }); }

    /* ── Sparks ── */
    spark(pos, color, n, power, size, life) {
      const c = Array.isArray(color) ? color : [color];
      for (let i = 0; i < n && this.sparks.length < MAXP; i++) {
        const a = Math.random() * Math.PI * 2, v = power * (.4 + Math.random() * .8);
        this.sparks.push({ x: pos.x, y: pos.y, z: pos.z, vx: Math.cos(a) * v, vy: Math.sin(a) * v + power * .5, r: Math.random() * 6, vr: (Math.random() - .5) * 12, s: size * (.5 + Math.random()), t: 0, life: life * (.7 + Math.random() * .6), c: rgb(c[i % c.length]), g: 1 });
      }
    }
    confetti(colors, n) {
      for (let i = 0; i < n && this.sparks.length < MAXP; i++) {
        const p = this.ray(this.w * (Math.random() * 1.1 - .05), -20 - Math.random() * this.h * .35), D = 38; p.multiplyScalar(D / p.dot(this.fwd)).add(this.cam.position);
        this.sparks.push({ x: p.x, y: p.y, z: p.z, vx: (Math.random() - .5) * 2, vy: -2 - Math.random() * 3, r: Math.random() * 6, vr: (Math.random() - .5) * 9, s: .16 + Math.random() * .2, t: 0, life: 3.4 + Math.random(), c: rgb(colors[i % colors.length]), g: .28, flip: 1 });
      }
    }
    updateSparks(dt) {
      const m = this.pMesh; let k = 0;
      for (let i = this.sparks.length - 1; i >= 0; i--) { const s = this.sparks[i]; s.t += dt; if (s.t > s.life) { this.sparks.splice(i, 1); continue; } s.vy -= 14 * s.g * dt; s.vx *= 1 - dt * 1.5; if (s.flip) s.vy = Math.max(s.vy, -5); s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt; }
      for (const s of this.sparks) {
        const f = Math.min(1, (s.life - s.t) * 3), q = this.Q.copy(this.cam.quaternion).multiply(new T.Quaternion().setFromEuler(this.E.set(s.flip ? s.r * 1.3 : 0, 0, s.r)));
        this.M.compose(this.V.set(s.x, s.y, s.z), q, this.S.setScalar(s.s * f)); m.setMatrixAt(k, this.M); this.pColor.setXYZW(k, s.c[0], s.c[1], s.c[2], 1); k++;
      }
      m.count = k; m.instanceMatrix.needsUpdate = true; this.pColor.needsUpdate = true;
    }

    /* ── Fennecs, seats, labels ── */
    /* list: {px, py, size, lift, color, clay, n, word, sleep, dim, droop, closed, squash, yaw, roll, phase, alpha} */
    drawActors(list, seats) {
      const camQ = this.cam.quaternion, M = this.M, sh = this.shadow, gl = this.glyphs, toCam = this.S2 || (this.S2 = new T.Vector3());
      let nf = 0, ns = 0, to = gl; const count = new Map([[gl, 0], [this.plates, 0]]);
      const shadow = (p, w, a, z) => { const q = this.Q.setFromEuler(this.E.set(-Math.PI / 2, 0, 0)); M.compose(this.V.set(p.x, .02 + (z || 0), p.z), q, this.S.set(w, w * .8, 1)); sh.setMatrixAt(ns, M); sh.geometry.attributes.iCol.setXYZW(ns, .16, .08, .12, a); ns++; };
      const glyph = (x, y, w, h, u, v, uw, vh, c, a) => {
        const i = count.get(to); if (i >= to.instanceMatrix.count) return; count.set(to, i + 1);
        M.compose(this.V.copy(this.gp).addScaledVector(this.gx, x).addScaledVector(this.gy, y), camQ, this.S.set(w, h, 1)); to.setMatrixAt(i, M);
        to.geometry.attributes.iUv.setXYZW(i, u / 1024, 1 - (v + vh) / 512, uw / 1024, vh / 512); to.geometry.attributes.iCol.setXYZW(i, c[0], c[1], c[2], a);
      };
      this.gx = this.gx || new T.Vector3(1, 0, 0).applyQuaternion(camQ); this.gy = this.gy || new T.Vector3(0, 1, 0).applyQuaternion(camQ); this.gp = this.gp || new T.Vector3();
      const digits = (str, x, y, h, c, a) => { let W = 0; for (const d of str) W += this.adv[+d]; const s = h; x -= W * s / 2; for (const d of str) { const w = this.adv[+d] * s; glyph(x + w / 2, y, s * 1.0, s * 1.3, +d * 100, 0, 100, 130, c, a); x += w; } };
      const upTilt = .30;
      for (const f of list) {
        const g = f.world = this.ground(f.px, f.py), u = this.unit(g), s = f.size * u / 1.25;      /* size = width in px */
        f.scale = s;
        const sq = f.squash || 0, lift = (f.lift || 0) * u;
        this.Q.setFromEuler(this.E.set(-upTilt, f.yaw || 0, f.roll || 0));
        M.compose(this.V.set(g.x, lift, g.z), this.Q, this.S.set(s * (1 + sq * .5), s * (1 - sq), s * (1 + sq * .5)));
        this.fMesh.setMatrixAt(nf, M);
        const c = f.clay ? this.clay || (this.clay = rgb(CLAY)) : RGB[f.color];
        const k = f.clay ? 0 : (f.flash || 0); this.iColor.setXYZ(nf, lerp(c[0], 1, k), lerp(c[1], 1, k), lerp(c[2], 1, k));
        this.iMisc.setXYZW(nf, f.phase, f.droop || 0, f.closed ? 1 : 0, f.dim || 0); nf++;
        if (f.alpha !== 0) shadow(g, s * 1.55, .42 * clamp(1 - (f.lift || 0) / 160, .15, 1));
        /* the number on the belly */
        this.gp.set(g.x, lift, g.z).addScaledVector(this.gy, s * .43 * (1 - sq)).addScaledVector(toCam.copy(this.fwd).negate(), s * .62);
        if (f.n > 0 && f.alpha !== 0) digits(String(f.n), 0, 0, s * (f.n > 9 ? .56 : .64), [.24, .16, .15], 1);
        if ((f.word || f.sleep) && f.alpha !== 0) {
          const id = f.sleep ? this.words.sleep : this.words[f.color], x = (id % 4) * 256, y = 136 + Math.floor(id / 4) * 112;
          this.gp.addScaledVector(this.gy, s * 1.36); to = this.plates;
          glyph(0, 0, s * 1.62, s * .66, x, y, 256, 104, [1, 1, 1], 1);
          if (f.sleep) digits(String(f.sleep), s * .24, s * .03, s * .48, [1, 1, 1], 1);
          to = gl;
        }
      }
      let k = 0;
      for (const s of seats) {
        const g = this.ground(s.px, s.py), u = this.unit(g), r = s.size * u / 2;
        M.compose(this.V.set(g.x, 0, g.z), this.Q.identity(), this.S.set(r, r * .6, r)); this.seatMesh.setMatrixAt(k, M); this.seatColor.setXYZ(k, s.c[0], s.c[1], s.c[2]); k++;
        M.compose(this.V.set(g.x, r * .05, g.z), this.Q.identity(), this.S.set(r * .74, r * .6, r * .74)); this.seatMesh.setMatrixAt(k, M); this.seatColor.setXYZ(k, s.i[0], s.i[1], s.i[2]); k++;
        shadow(g, r * 3, .26);
      }
      if (this.panelShadow) { const o = this.panelPose, g = this.ground(o.x, o.y + o.size * .53), u = this.unit(g); M.compose(this.V.set(g.x, .01, g.z), this.Q.setFromEuler(this.E.set(-Math.PI / 2, 0, 0)), this.S.set(o.size * u * 1.25, o.size * u * .42, 1)); sh.setMatrixAt(ns, M); sh.geometry.attributes.iCol.setXYZW(ns, .16, .08, .12, .5); ns++; }
      this.fMesh.count = nf; this.fMesh.instanceMatrix.needsUpdate = true; this.iColor.needsUpdate = true; this.iMisc.needsUpdate = true;
      this.seatMesh.count = k; this.seatMesh.instanceMatrix.needsUpdate = true; this.seatColor.needsUpdate = true;
      sh.count = ns; sh.instanceMatrix.needsUpdate = true; sh.geometry.attributes.iCol.needsUpdate = true;
      for (const [m, k2] of count) { m.count = k2; m.instanceMatrix.needsUpdate = true; m.geometry.attributes.iUv.needsUpdate = true; m.geometry.attributes.iCol.needsUpdate = true; }
    }

    /* floor colours of the city, and the screen heights between which the floor fades into the horizon */
    setFloor(look, y0, y1) {
      const u = this.floorMat.uniforms; u.uA.value.set(...rgb(look.floor[0])); u.uB.value.set(...rgb(look.floor[1])); u.uC.value.set(...rgb(look.floor[2]));
      u.uZ.value.set(this.ground(this.w / 2, y0).z, this.ground(this.w / 2, y1).z);
    }

    slotWorld(id) { const c = this.pat.pieces[id].c; return new T.Vector3(c[0], c[1], .1).applyMatrix4(this.panel.matrixWorld); }

    render(dt) {
      this.t += dt; this.uT.value = this.t;
      this.updateFlights(dt); this.updateSparks(dt);
      if (this.shake > 0) { this.shake = Math.max(0, this.shake - dt * 3); this.cam.setViewOffset(this.w, this.h, Math.sin(this.t * 70) * this.shake * 7, Math.cos(this.t * 57) * this.shake * 5, this.w, this.h); if (!this.shake) this.cam.clearViewOffset(); }
      this.r.render(this.scene, this.cam);
    }

    /* a portrait of the fennec, for the screens outside the game */
    portrait(city, color, px, opts) {
      const o = opts || {}, c = document.createElement('canvas'); c.width = c.height = px;
      const r = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.outputColorSpace = T.LinearSRGBColorSpace; r.setSize(px, px, false); r.setClearColor(0, 0);
      const sc = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, .1, 50), g = fennecGeometry(city), out = [];
      const mat = new T.ShaderMaterial({ vertexShader: TOY_VS, fragmentShader: TOY_FS, defines: { FENNEC: 1 }, uniforms: { uT: { value: .4 }, uShine: { value: .2 }, iColor: { value: new T.Vector3(...rgb(color)) }, iMisc: { value: new T.Vector4(.2, 0, 0, 0) } } });
      const m = new T.Mesh(g, mat); m.rotation.set(0, o.yaw || -.25, 0); sc.add(m);
      cam.position.set(0, 1.7, o.dist || 7.6); cam.lookAt(0, o.aim || 1.2, 0); r.render(sc, cam);
      const url = c.toDataURL('image/png'); g.dispose(); mat.dispose(); r.dispose(); r.forceContextLoss && r.forceContextLoss();
      return url;
    }
  }

  window.ZScene = { Scene, COLORS, RGB, rgb, CLAY };
})();
