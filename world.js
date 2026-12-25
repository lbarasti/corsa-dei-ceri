/* The people and the Ceri. Reads the race state; never changes it. */
(function () {
  const T = THREE, { Builder, material, PAL, PAT } = InkKit, { rng, clamp, smooth, SAINTS, ROLES, PIAZZA: Q } = Ceri, TEAM = SAINTS.map(s => s.color);
  const CELLS = 180, SLOTS = 20, NP = 2600, NB = 240, M4 = new T.Matrix4(), HIDE = new T.Matrix4().makeScale(0, 0, 0);
  const DRESS = [['#a8764a', '#7d8a5c', '#94594a', '#c9a66b', '#6e7690', '#b59b7c', '#8c6b52', '#d8c7a2'], ['#fdfaf3', '#f1e6d2', '#8a6f58', '#5f6470', '#a2614e', '#d9c49a', '#6d7a60', '#fdfaf3'], ['#f2b705', '#f2b705', '#2b5fb8', '#2b5fb8', '#3b3639', '#3b3639', '#fdfaf3', '#e9ddc8', '#d8432f', '#8fb1cf']];

  class World {
    constructor(scene, route) { this.thin = 1; this.scene = scene; this.R = route; this.town = new Town(scene, route); this.buildCrowd(); this.buildCeri(); this.buildRunners(); this.buildCages(); this.doors = [-1, 1].map(s => { const k = new Builder(); k.set('#a97a50', PAT.wood).box(-s * 0.92, 0, 0, 1.84, 4.6, 0.2).set(PAL.metal).box(-s * 0.92, 1, 0.04, 1.7, 0.16, 0.26).box(-s * 0.92, 3.3, 0.04, 1.7, 0.16, 0.26); const m = new T.Mesh(k.geo(), material()); m.position.set(160 + s * 1.84, 351.02, -611.2); scene.add(m); m.s = s; return m; }); }
    static inst(scene, geo, n, layer) { const m = new T.InstancedMesh(geo, material(true), n), ink = new Float32Array(n), t = new Float32Array(n * 3).fill(1); for (let i = 0; i < n; i++) ink[i] = (i * 37) % 1900; geo.setAttribute('iInk', new T.InstancedBufferAttribute(ink, 1)); geo.setAttribute('iTint', new T.InstancedBufferAttribute(t, 3)); m.frustumCulled = false; if (layer) m.layers.set(layer); m.tint = (i, c) => { const q = Builder.color(c); t[i * 3] = q.r; t[i * 3 + 1] = q.g; t[i * 3 + 2] = q.b; }; scene.add(m); return m; }
    static swap(m, geo) { for (const k of ['iInk', 'iTint']) geo.setAttribute(k, m.geometry.attributes[k]); m.geometry = geo; }
    static put(m, i, x, y, z, ry, rx, s) { const e = M4.elements, c = Math.cos(ry), n = Math.sin(ry), a = Math.cos(rx), b = Math.sin(rx); e[0] = c * s; e[1] = 0; e[2] = -n * s; e[4] = n * b * s; e[5] = a * s; e[6] = c * b * s; e[8] = n * a * s; e[9] = -b * s; e[10] = c * a * s; e[12] = x; e[13] = y; e[14] = z; m.setMatrixAt(i, M4); }
    setYear(year, ink) { this.year = year; this.town.build(year); this.held = Years.held(year); this.dens = this.held ? Years.crowd(year) : 0; ink.crowd.value = this.dens; const d = Years.dress(year); this.kind = Years.kind(year); this.wax = /candle/.test(this.kind); if (d !== this.dress) { this.dress = d; World.swap(this.cm, this.geoCrowd[d]); World.swap(this.pm, this.geoSq[d]); World.swap(this.rb, this.geoBody[d]); World.swap(this.rl, this.geoLeg[d]); this.dressRunners(d); this.dressPiazza(); } this.cellOf.fill(-1); this.fillPiazza(); this.ceros.forEach(g => { g.visible = this.held; g.children.forEach(c => c.visible = c.name === this.kind); }); this.snap(); }

    /* ---------- crowd ---------- */
    figure(b, d, low) { // simple standing figure; tint=1 parts take the person's colour
      const n = low ? 6 : 8; if (d === 0) { b.set('#7a6652').lathe([[0.15, 0], [0.17, 0.4]], n); b.set('#ffffff', 0, 1).lathe([[0.34, 0.32], [0.27, 0.85], [0.29, 1.1], [0.12, 1.32]], n); }
      else if (d === 1) { b.set('#6b5a4a').lathe([[0.19, 0], [0.25, 0.74]], n); b.set('#ffffff', 0, 1).lathe([[0.28, 0.66], [0.31, 0.95], [0.26, 1.2], [0.1, 1.32]], n); }
      else { b.set(PAL.white).lathe([[0.19, 0], [0.26, 0.72]], n); b.set('#ffffff', 0, 1).lathe([[0.28, 0.66], [0.32, 0.95], [0.26, 1.2], [0.1, 1.32]], n); b.set('#c4302b').lathe([[0.27, 1.14], [0.28, 1.22], [0.12, 1.34]], n); }
      this.head(b, d, low);
    }
    head(b, d, low) { b.set(PAL.skin).ball(0, 1.53, 0, 0.225, 0.24, low ? 6 : 9); if (!low) { const k = b.k; b.set(PAL.ink); b.k = k; for (const x of [-0.08, 0.08]) b.box(x, 1.47, 0.21, 0.04, 0.07, 0.04); }
      if (d === 0) b.set('#8a5f43', 0, 2).lathe([[0.26, 1.42], [0.265, 1.62], [0.17, 1.79], [0.001, 1.86]], low ? 6 : 9, true, 0, 0, -0.08); else if (d === 1) b.set('#4d4038', 0, 2).lathe([[0.34, 1.62], [0.2, 1.65], [0.18, 1.82], [0.001, 1.85]], low ? 6 : 9, true, 0, 0, -0.02); else b.set('#6b4531', 0, 2).lathe([[0.25, 1.5], [0.262, 1.62], [0.16, 1.79], [0.001, 1.82]], low ? 6 : 9, true, 0, 0, -0.07); }
    buildCrowd() {
      const mk = low => [0, 1, 2].map(d => { const b = new Builder(); this.figure(b, d, low); return b.geo(); }); this.geoCrowd = mk(true); this.geoSq = mk(true); const clone = this.geoSq[2];
      this.cm = World.inst(this.scene, this.geoCrowd[2], CELLS * SLOTS, 1); this.pm = World.inst(this.scene, clone, NP, 1); this.cellOf = new Int32Array(CELLS).fill(-1); this.ppl = new Array(CELLS * SLOTS).fill(null);
    }
    fillCell(c, s) { // the people standing along one metre of road
      const R = this.R, i0 = c * SLOTS, m = R.mark; this.cellOf[c] = s; for (let j = 0; j < SLOTS; j++) this.ppl[i0 + j] = null; if (s < 1 || s >= m.gradinata + 2 || !this.dens) return; if (s > m.imbocco + 14 && s < m.uscita - 2) return;
      const p = R.pts[s], town = s < m.porta, r = rng(s * 7717 + 3); if (p.w < 2.25) return; const W = p.w + (town ? 0.55 : 1.5), D = this.dens, n = Math.min(SLOTS, W * 2 * (town ? 2.35 : 1.75) * D) * this.thin, pal = DRESS[this.dress];
      for (let j = 0; j < SLOTS; j++) { const a = r(), b = r(), e = r(), f = r(), g = r(); if (j + a > n) continue; const side = b < 0.5 ? 1 : -1, mid = e < D * D * 0.62; this.ppl[i0 + j] = { s: s + f, o: side * (mid ? a * 2.2 : W - Math.pow(g, 1.4) * Math.max(0.5, (W - 2.2) * (0.5 + D * 0.5))), W, f: 0.8 + g * 0.24, p: a * 6.28, x: null }; this.cm.tint(i0 + j, pal[(e * 977 | 0) % pal.length]); }
    }
    fillPiazza() {
      const r = rng(77), L = this.sq = []; const n = NP * this.dens * this.thin; for (let k = 0; k < 9000 && L.length < n; k++) { const x = k % 9 === 0 ? 146 + r() * 28 : Q.x0 + 2.4 + r() * 61.4, z = k % 9 === 0 ? -580 - r() * 30 : -18.5 + r() * 41; if (k % 9 && Math.hypot(x - 14, z) < 8) continue; const q = this.town.near(x, z); if (q && q.d < (k % 9 ? 2.5 : 7.7)) continue; if (k % 9 === 0 && Math.abs(x - 160) < 8) continue; if (Math.hypot(x - Q.x, z) < 1.9) continue; L.push({ x, z, y: k % 9 ? Q.y + 0.05 : this.town.height(x, z), ry: Math.atan2(Q.x - x, -z), f: 0.8 + r() * 0.24, p: r() * 6.28, sq: k % 9 }); }
      this.dressPiazza(); for (let i = 0; i < NP; i++) { const q = L[i]; if (q) World.put(this.pm, i, q.x, q.y, q.z, q.ry, 0, q.f); } this.pm.count = L.length; this.pm.instanceMatrix.needsUpdate = true;
    }
    dressPiazza() { const pal = DRESS[this.dress], r = rng(5); for (let i = 0; i < NP; i++) this.pm.tint(i, pal[r() * pal.length | 0]); this.pm.geometry.attributes.iTint.needsUpdate = true; }
    updateCrowd(race, focus, time, dt) {
      const s0 = Math.floor(focus) - 75, R = this.R, S = race.teams; let fresh = false; for (let k = 0; k < CELLS; k++) { const s = s0 + k, c = ((s % CELLS) + CELLS) % CELLS; if (this.cellOf[c] !== s) { this.fillCell(c, s); fresh = true; } } if (fresh) this.cm.geometry.attributes.iTint.needsUpdate = true;
      const e = Math.min(1, dt * 5);
      for (let i = 0; i < this.ppl.length; i++) {
        const q = this.ppl[i]; if (!q) { this.cm.setMatrixAt(i, HIDE); continue; } let clr = 0, near = 1e9, nd = 0; for (const t of S) { const d = q.s - t.s, c = d >= 0 ? 1 - smooth(13, 25, d) : 1 - smooth(4.6, 8, -d); if (c > clr) clr = c; if (Math.abs(d) < near) { near = Math.abs(d); nd = d; } }
        const side = q.o < 0 ? -1 : 1, a = Math.abs(q.o), keep = 2.2, W = q.W + 0.25 * clr, want = a + (Math.max(a, keep + a / q.W * Math.max(0.15, W - keep)) - a) * clr, o = q.x === null ? side * want : q.x + (side * want - q.x) * e; q.x = o;
        const p = R.at(q.s), wild = clamp(1.25 - near / 42, 0, 1), y = p.y + Math.abs(Math.sin(time * 5.2 + q.p)) * 0.3 * wild; let ry = Math.atan2(-p.tx, -p.tz); if (nd < -1) ry += Math.PI; if (near < 9) ry = Math.atan2(-side * p.tz, side * p.tx) + nd * 0.02;
        World.put(this.cm, i, p.x + p.tz * o, y + (q.s > R.mark.porta && a > 3 ? -0.18 : 0), p.z - p.tx * o, ry + Math.sin(q.p * 9) * 0.35, 0, q.f);
      }
      this.cm.instanceMatrix.needsUpdate = true; const p = R.at(focus), nearSq = Math.hypot(p.x - Q.x, p.z) < 260, nearB = Math.hypot(p.x - 160, p.z + 600) < 190; this.pm.visible = nearSq || nearB;
      const inP = S.some(t => t.s > R.mark.imbocco - 20 && t.s < R.mark.uscita + 6); if (this.pm.visible && (inP || nearB)) { this.sq.forEach((q, i) => { if (q.sq ? !inP : !nearB) return; World.put(this.pm, i, q.x, q.y + Math.abs(Math.sin(time * 5.2 + q.p)) * 0.3, q.z, q.ry, 0, q.f); }); this.pm.instanceMatrix.needsUpdate = true; }
    }

    /* ---------- the Ceri, one mesh per age ---------- */
    buildCeri() {
      const litter = (b, L, w) => { b.set('#8d5f3c', PAT.wood); for (const x of [-w, w]) b.box(x, -0.08, 0, 0.13, 0.15, L); for (const z of [-0.55, 0.55]) b.set('#7c5233').box(0, -0.06, z, w * 2 + 0.24, 0.13, 0.14); };
      const saint = (b, i, y, s = 1) => {
        const m = b.m.clone(); b.at(0, y, 0, 0, s); y = 0;
        if (i === 0) { b.set('#fdfaf3').lathe([[0.24, 0], [0.2, 0.42], [0.17, 0.68], [0.06, 0.78]], 10, true).set('#c4302b').box(0, 0.06, 0.17, 0.1, 0.56, 0.06); b.set('#f2b705').lathe([[0.34, 0.08], [0.27, 0.4], [0.2, 0.7], [0.07, 0.8]], 10, true, 0, 0, -0.06).face([-0.26, 0.66, -0.1], [0.26, 0.66, -0.1], [0.42, 0.16, -0.62], [-0.3, 0.1, -0.6]).face([0.26, 0.66, -0.12], [-0.26, 0.66, -0.12], [-0.3, 0.1, -0.62], [0.42, 0.16, -0.64]); b.set(PAL.skin).ball(0, 0.9, 0, 0.115, 0.13, 9).ball(0.25, 0.72, 0.16, 0.05, 0.05, 6); b.set('#fdfaf3').lathe([[0.115, 0.97], [0.15, 1.08], [0.001, 1.34]], 8); b.set(PAL.gold).box(0, 1, 0.115, 0.04, 0.26, 0.04).box(-0.27, 0.05, 0.12, 0.04, 1.2, 0.04).lathe([[0.02, 1.2], [0.09, 1.26], [0.02, 1.34]], 7, true, -0.27, 0, 0.12); }
        if (i === 1) { const w = '#f7f3ea'; b.set(w).ball(0, 0.42, -0.02, 0.17, 0.17, 9); b.k -= 0; b.box(0, 0.3, 0, 0.26, 0.24, 0.62).box(0, 0.5, 0.33, 0.14, 0.34, 0.16).box(0, 0.74, 0.44, 0.13, 0.14, 0.3); b.set('#d9cdb8').box(0, 0.6, 0.25, 0.05, 0.26, 0.1).box(0, 0.22, -0.36, 0.08, 0.34, 0.1); b.set(w); for (const x of [-0.08, 0.08]) { b.box(x, 0, -0.24, 0.07, 0.32, 0.08); b.box(x, x > 0 ? 0 : 0.14, 0.26, 0.07, x > 0 ? 0.32 : 0.2, 0.08); } b.set('#2b5fb8').lathe([[0.15, 0.5], [0.16, 0.72], [0.06, 0.86]], 9, true, 0, 0, -0.04).face([-0.14, 0.82, -0.12], [0.14, 0.82, -0.12], [0.2, 0.42, -0.62], [-0.16, 0.4, -0.6]); b.set(PAL.skin).ball(0, 0.96, -0.04, 0.095, 0.11, 8).set('#b9bcc4').lathe([[0.11, 0.98], [0.1, 1.06], [0.001, 1.12]], 8, true, 0, 0, -0.04).set('#c4302b').box(0, 1.08, -0.1, 0.04, 0.16, 0.2).set(PAL.wood).box(0.2, 0.34, 0.1, 0.035, 1, 0.035); }
        if (i === 2) { b.set('#2c2628').lathe([[0.31, 0], [0.24, 0.42], [0.18, 0.72], [0.06, 0.82]], 10, true); b.set('#6d5140').lathe([[0.15, 0.04], [0.13, 0.6]], 6, true, 0, 0, 0.13); b.set(PAL.skin).ball(0, 0.92, 0, 0.11, 0.125, 9).set('#f7f3ea').ball(0, 0.8, 0.09, 0.1, 0.17, 8).set('#2c2628').lathe([[0.135, 0.94], [0.12, 1.05], [0.001, 1.1]], 9, true, 0, 0, -0.03).set(PAL.wood).box(-0.26, 0.02, 0.12, 0.04, 1.1, 0.04).box(-0.26, 1.02, 0.12, 0.2, 0.04, 0.04).set('#ee7f33').lathe([[0.07, 0.56], [0.09, 0.64], [0.001, 0.86]], 7, true, 0.25, 0, 0.14); } b.m.copy(m);
      };
      this.ceros = SAINTS.map((S, i) => {
        const g = new T.Group(); g.matrixAutoUpdate = true; const add = (name, fn) => { const b = new Builder(); fn(b); const m = new T.Mesh(b.geo(), material()); m.name = name; m.frustumCulled = false; g.add(m); };
        const flame = (b, y, s) => b.set('#3a2f2a').box(0, y, 0, 0.03, 0.12 * s, 0.03).set('#f6a733').lathe([[0.03, y + 0.1 * s], [0.09 * s, y + 0.22 * s], [0.001, y + 0.52 * s]], 7), wax = ['#f2dc9c', '#efe3c4', '#e6cf95'][i], tint = ['#e0a800', '#3f6fb5', '#4a4245'][i];
        add('candle', b => { litter(b, 3.6, 0.5); b.set('#b98656').lathe([[0.3, 0], [0.24, 0.16], [0.001, 0.16]], 9); b.set(wax).lathe([[0.15, 0.1], [0.14, 1.5], [0.05, 1.56]], 10); b.set(tint).lathe([[0.165, 0.5], [0.165, 0.66]], 10); flame(b, 1.55, 1); });
        add('great candle', b => { litter(b, 4.4, 0.5); b.set('#b98656').lathe([[0.5, 0], [0.42, 0.24], [0.001, 0.24]], 9); b.set(wax).lathe([[0.3, 0.2], [0.27, 2.9], [0.1, 3]], 12); for (const y of [0.6, 1.4, 2.2]) b.set(tint).lathe([[0.31, y], [0.31, y + 0.2]], 12).set(PAL.gold).lathe([[0.315, y + 0.2], [0.315, y + 0.26]], 12); b.set('#6fab62').lathe([[0.3, 2.62], [0.36, 2.7], [0.29, 2.78]], 12); flame(b, 3, 1.6); });
        const prism = (b, y, h, r, col, style) => { const n = 0.17; b.set('#5d3a29').lathe([[n, 0], [r * 0.92, h * 0.16], [r, h * 0.19]], 8, false, 0, y, 0); b.set(col, PAT.cero, style).lathe([[r, h * 0.19], [r, h * 0.81]], 8, false, 0, y, 0); b.set('#5d3a29').lathe([[r, h * 0.81], [r * 0.92, h * 0.84], [n, h]], 8, false, 0, y, 0); b.set(PAL.gold).lathe([[r + 0.02, h * 0.18], [r + 0.02, h * 0.2]], 8, false, 0, y, 0).lathe([[r + 0.02, h * 0.8], [r + 0.02, h * 0.82]], 8, false, 0, y, 0); };
        add('early', b => { litter(b, 4.7, 0.5); const c = ['#b5472f', '#4d7a56', '#a7792f'][i]; prism(b, 0.05, 1.62, 0.42, c, 0); prism(b, 1.66, 1.62, 0.4, c, 0); saint(b, i, 3.28, 0.8); });
        add('modern', b => { litter(b, 5.1, 0.5); b.set('#6e4530').box(0, 0.02, 0, 0.8, 0.12, 0.8); prism(b, 0.1, 1.9, 0.44, '#5a3427', i === 2 ? 1 : 2); prism(b, 1.98, 1.9, 0.44, '#5a3427', i === 2 ? 1 : 2); b.set('#5d3a29').lathe([[0.17, 3.84], [0.36, 3.92], [0.36, 4], [0.001, 4]], 8, false); for (let k = 0; k < 2; k++) b.set(k ? PAL.white : TEAM[i]).face([k ? 0.18 : -0.18, 3.9, 0.3], [k ? 0.26 : -0.1, 3.9, 0.3], [k ? 0.34 : -0.22, 3.3, 0.5], [k ? 0.22 : -0.34, 3.3, 0.5]); saint(b, i, 4, 0.92); });
        this.scene.add(g); return g;
      });
    }

    /* ---------- the mute: for each Cero, the twenty carrying, the twenty waiting ahead, the twenty just relieved ---------- */
    buildRunners() {
      this.geoBody = [0, 1, 2].map(d => { const b = new Builder(); if (d === 0) b.set('#ffffff', 0, 1).lathe([[0.36, 0.5], [0.29, 0.85], [0.31, 1.1], [0.12, 1.32]], 9).set('#6b4a35').lathe([[0.3, 0.8], [0.31, 0.9]], 9); else b.set('#ffffff', 0, 1).lathe([[0.27, 0.68], [0.33, 0.95], [0.27, 1.22], [0.12, 1.32]], 9).set('#c4302b').lathe([[0.32, 0.7], [0.345, 0.84], [0.32, 0.88]], 9); b.set(d ? '#c4302b' : '#8f5a42').lathe([[0.27, 1.16], [0.28, 1.24], [0.1, 1.34]], 9); this.head(b, d, false); return b.geo(); });
      this.geoLeg = [0, 1, 2].map(d => { const b = new Builder(); b.set(['#a58a68', '#6b5a4a', PAL.white][d]).lathe([[0.001, -0.7], [0.12, -0.7], [0.14, 0.02], [0.001, 0.08]], 7); b.set('#8a6f58').box(0, -0.72, 0.05, 0.2, 0.12, 0.32); return b.geo(); });
      const ar = new Builder(); ar.set('#ffffff', 0, 1).lathe([[0.08, -0.36], [0.1, 0], [0.001, 0.08]], 6).set(PAL.skin).ball(0, -0.42, 0, 0.085, 0.085, 6); const n = 180; this.rb = World.inst(this.scene, this.geoBody[2], n); this.rl = World.inst(this.scene, this.geoLeg[2], n * 2); this.ra = World.inst(this.scene, ar.geo(), n * 2);
      const r = rng(9); this.men = Array.from({ length: n }, (_, i) => ({ t: i / 60 | 0, g: (i % 60) / 20 | 0, k: i % 20, s: 0, o: 0, up: 0, new: true, ph: r() * 6.28, f: 0.9 + r() * 0.12 }));
    }
    dressRunners(d) { const r = rng(31); this.men.forEach((m, i) => { const c = d === 2 ? ['#f2b705', '#2f66c2', '#3b3639'][m.t] : d === 1 ? ['#f6e7b4', '#d5e0f0', '#cfc6bd'][m.t] : [['#c99a3e', '#b98a4a'], ['#64809e', '#768a9c'], ['#6b5a4f', '#7d6a58']][m.t][r() * 2 | 0]; this.rb.tint(i, c); this.ra.tint(i * 2, c); this.ra.tint(i * 2 + 1, c); }); for (const M of [this.rb, this.ra]) M.geometry.attributes.iTint.needsUpdate = true; }
    lighten() { this.thin = 0.45; this.cellOf.fill(-1); this.fillPiazza(); }
    snap() { this.men.forEach(m => m.new = true); this.ppl.forEach(q => q && (q.x = null)); }
    buildCages() { const b = new Builder(); b.set('#4f7fb0'); for (const p of [-0.4, 0.4]) for (const q of [-0.4, 0.4]) b.box(p, -3.2, q, 0.05, 1.9, 0.05); b.box(0, -3.25, 0, 0.9, 0.08, 0.9).box(0, -2.4, 0.4, 0.9, 0.06, 0.05).box(0, -2.4, -0.4, 0.9, 0.06, 0.05).box(0, -1.35, 0, 0.9, 0.06, 0.9).set(PAL.metal).box(0, -1.3, 0, 0.05, 1.3, 0.05).set('#f2b705').lathe([[0.2, -3.1], [0.22, -2.2], [0.05, -2]], 6).set(PAL.skin).ball(0, -1.82, 0, 0.17, 0.17, 6); this.cages = World.inst(this.scene, b.geo(), 40, 1); }

    update(race, focus, dt, time) {
      const R = this.R, wax = this.wax, a5 = 1 - Math.exp(-dt * 5), a2 = 1 - Math.exp(-dt * 2.2), qy = new T.Quaternion(), qt = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), ax = new T.Vector3();
      const L = this.town.line; this.cages.count = L ? 40 : 0; if (L) { for (let i = 0; i < 40; i++) { const f = (i / 40 + time * 0.0016) % 1 * 2, dn = f > 1, u = (dn ? 2 - f : f) * (L.L.length - 1), k = Math.min(L.L.length - 2, u | 0), v = u - k, a = L.L[k], b = L.L[k + 1], o = dn ? -2.2 : 2.2; World.put(this.cages, i, a.x + (b.x - a.x) * v + Math.cos(L.ry) * o, a.y + (b.y - a.y) * v, a.z + (b.z - a.z) * v - Math.sin(L.ry) * o, L.ry, 0, 1.15); } this.cages.instanceMatrix.needsUpdate = true; }
      this.doors.forEach(d => { d.visible = this.year >= 1527; d.rotation.y = d.s * race.door * 1.75; });
      if (!this.held) { for (const M of [this.rb, this.rl, this.ra]) M.count = 0; this.cm.count = 0; this.pm.count = 0; return; } this.rb.count = 180; this.rl.count = this.ra.count = 360; this.cm.count = CELLS * SLOTS;
      const pose = race.teams.map((t, i) => {
        const p = R.at(t.s), g = this.ceros[i], bob = Math.abs(Math.sin(t.s * 1.7)) * 0.05 * clamp(t.v / 3, 0, 1); let f = 0; if (t.fall > 0) f = smooth(0, 0.75, 6 - t.fall) * (1 - smooth(0, 1.8, 1.9 - t.fall));
        const l0 = Math.hypot(t.lx, t.lz), ang = f ? l0 + (t.max - l0) * f : l0, dx = t.fall > 0 ? t.dx : l0 ? t.lx / l0 : 0, dz = t.fall > 0 ? t.dz : l0 ? t.lz / l0 : 1; g.position.set(p.x, p.y + 1.24 + bob - f * 0.82, p.z); qy.setFromAxisAngle(Y, Math.atan2(p.tx, p.tz)); g.quaternion.copy(qy);
        if (t.low > 0.001) { qt.setFromAxisAngle(ax.set(1, 0, 0), t.low * 1.5 - Math.atan(p.grade) * t.low); g.quaternion.multiply(qt); } qt.setFromAxisAngle(ax.set(dz, 0, -dx), ang * (1 - t.low)); g.quaternion.multiply(qt); return { f, squeeze: 1 - smooth(1.9, 2.5, p.w) };
      });
      this.men.forEach((m, i) => {
        const t = race.teams[m.t], P = pose[m.t], role = ROLES[m.k], brac = m.k > 9 && m.k < 18, cur = t.piece, n = cur + ((m.g - cur) % 3 + 4) % 3 - 1, st = n === cur ? 0 : n > cur ? 1 : -1, sg = role[1] ? Math.sign(role[1]) : m.k % 2 ? 1 : -1; let ts, to, up = 0;
        const here = race.changes[cur], last = race.changes[cur - 1]; if (wax && brac) { m.off = true; } else m.off = st === 1 && here === undefined || st === -1 && last === undefined;
        if (m.off) { m.new = true; // no place on the road yet: start clean when there is one
          for (const [M, a] of [[this.rb, 1], [this.rl, 2], [this.ra, 2]]) for (let q = 0; q < a; q++) M.setMatrixAt(i * a + q, HIDE); return; }
        if (st === 0) { ts = t.s + role[2]; to = role[1]; up = t.fall > 0 ? 0 : 1; if (brac && P.squeeze > 0.01) { ts += (t.s - 3.6 - (m.k - 10) * 0.62 - ts) * P.squeeze; to += (sg * 0.4 - to) * P.squeeze; } if (t.fall > 0) { const w = t.fall > 2 ? 1 : 0; ts += Math.sign(role[2] || 1) * 0.5 * w; to += (t.dx * sg > 0.5 ? sg * 1 : sg * 0.35) * w; } }
        else if (st === 1) { const run = clamp((t.s - here + 16) / 16, 0, 1); ts = here + 3 + role[2] * 1.1 + run * 1.5; to = sg * (2.05 + (m.k % 3) * 0.32); } else { const gone = clamp((t.s - last) / 14, 0, 1); ts = last + 1.5 + role[2] + gone * 2; to = sg * (2.1 + (m.k % 3) * 0.35); }
        if (m.new || Math.abs(ts - m.s) > 30) { m.s = ts; m.o = to; m.up = up; m.new = false; } const ps = m.s, k = st === 0 ? a5 : a2; if (st === 0 && t.fall <= 0) m.s += t.v * dt; m.s += clamp((ts - m.s) * k, -9 * dt, 9 * dt); m.o += (to - m.o) * k; m.up += (up - m.up) * a5;
        const p = R.at(m.s), spd = dt > 0 ? Math.abs(m.s - ps) / dt : 0; m.v = (m.v || 0) + (spd - (m.v || 0)) * Math.min(1, dt * 8); const v = clamp(m.v / 3.2, 0, 1), x = p.x + p.tz * m.o, z = p.z - p.tx * m.o, hug = brac ? m.up * (1 - P.squeeze) : 0, ry = Math.atan2(p.tx, p.tz) + (st === 1 && v < 0.2 ? Math.PI : 0) - sg * hug * 0.62;
        const ph = m.s * 1.7 + m.ph, sw = Math.sin(ph) * 0.85 * v, y = p.y + 0.02 + Math.abs(Math.cos(ph)) * 0.08 * v, c = Math.cos(ry), s = Math.sin(ry), at = (M, n, lx, ly, lz, rx) => World.put(M, n, x + (lx * c + lz * s) * m.f, y + ly * m.f, z + (-lx * s + lz * c) * m.f, ry, rx, m.f);
        const push = m.k > 17 ? 0.28 : 0.1; at(this.rb, i, 0, 0, 0, push * v); at(this.rl, i * 2, 0.13, 0.72, 0, -sw); at(this.rl, i * 2 + 1, -0.13, 0.72, 0, sw);
        let L1 = sw * 1.1, R1 = -sw * 1.1; const mix = (a, b, w) => a + (b - a) * w; if (brac) { L1 = mix(L1, -1.42, hug); R1 = mix(R1, -1.42, hug); } else if (m.k < 2) { L1 = mix(L1, 2.5, m.up * (m.k || 0.0)); R1 = mix(R1, 2.5, m.up); } else if (m.k > 17) { L1 = mix(L1, -1.75, m.up); R1 = mix(R1, -1.75, m.up); } else if (sg > 0) R1 = mix(R1, -2.75, m.up); else L1 = mix(L1, -2.75, m.up);
        at(this.ra, i * 2, 0.32, 1.14, 0.03 + push * v * 0.6, L1); at(this.ra, i * 2 + 1, -0.32, 1.14, 0.03 + push * v * 0.6, R1);
      });
      for (const M of [this.rb, this.rl, this.ra]) M.instanceMatrix.needsUpdate = true; this.pm.count = this.sq.length; this.updateCrowd(race, focus, time, dt);
    }
  }
  window.World = World;
})();
