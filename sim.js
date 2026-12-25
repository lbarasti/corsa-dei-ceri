/* Corsa dei Ceri: route, people and race. No rendering, no DOM; fixed steps from a seed, so a year always replays the same.
   1 unit = 1 metre. x runs south-east along the town, z runs downhill (south-west), y is height above 470 m. */
(function (root) {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // monotone cubic through [x, y] pairs
  function curve(P) {
    const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d[i] = (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]);
    m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
    return x => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * h * m[i + 1]; };
  }
  const PIAZZA = { x: 46, z: 0, r: 12, y: 54, x0: 14, x1: 79, z0: -21, z1: 24 }, BASILICA = { x: 160, z: -611, y: 351 };
  const slope = curve([[-900, 458], [-420, 469], [-243, 481], [-180, 487], [-110, 497], [-66, 506], [-30, 511], [0, 521], [20, 525], [60, 538], [106, 556], [185, 588], [300, 652], [450, 738], [593, 815], [650, 838], [780, 893], [930, 903], [1400, 850]]);
  function ground(x, z) { // the hill before anyone built on it
    let h = slope(-z) - 470; h -= 13 * smooth(20, 300, -x) * smooth(330, 60, Math.abs(z)); const far = smooth(300, 900, Math.abs(x - 160)) * smooth(60, 700, -z); h *= 1 - 0.35 * far;
    return h + (Math.sin(x * 0.021 + z * 0.013) * 5 + Math.sin(x * 0.05 - z * 0.034) * 2) * smooth(230, 420, -z) * (1 - smooth(60, 20, Math.hypot(x - 160, z + 611)));
  }

  /* [x, metres uphill of the Palazzo dei Consoli, altitude, half-width of the street, mark] */
/* Traced from the Comune di Gubbio route map, put into metres by fitting a camera to its landmarks. */
  const WAY = [[396, -72, 522, 3.4], [456, -92, 521.8, 3.4], [514, -112, 521.4, 3.4], [551, -119, 521, 3.4, 'start'], [570, -138, 518.6, 3.3], [572, -172, 512.4, 3.2], [560, -208, 505, 3.4], [545, -222, 502.6, 4.4, 'statua'], [521, -217, 501.4, 3.8, 'corso'], [439, -190, 499.6, 3.6], [318, -148, 497.6, 3.6], [258, -125, 496.4, 3.8], [231, -113, 495.8, 5.5, 'oderisi'], [214, -122, 495, 4.4, 'cairoli'], [206, -148, 493.4, 3], [191, -215, 490.4, 3],
    [180, -256, 489, 3.2, 'ferranti'], [143, -280, 486.4, 3.2, 'mazzatinti'], [112, -298, 484.4, 3.3], [84, -306, 483.2, 3.6], [66, -298, 482.8, 4.2], [57, -272, 482.3, 4, 'sanfrancesco'], [50, -245, 482, 4.4], [32, -233, 481.8, 5.5, 'martiri'], [9, -231, 481.7, 5.5], [-21, -232, 481.6, 6], [-57, -220, 481.6, 6.5], [-86, -199, 481.7, 6.5], [-106, -173, 481.9, 5.5, 'farmacia'], [-126, -160, 482.4, 3.8, 'cavour'], [-169, -153, 484, 3.3], [-230, -147, 487, 3.4], [-260, -132, 488.8, 3.8, 'sanlorenzo'], [-278, -98, 491, 3.4], [-302, -45, 494, 3.8], [-309, -15, 496, 4.8, 'sanmartino'], [-294, 10, 498.6, 4.4], [-250, 28, 502.6, 3.4, 'consoli'], [-200, 33, 507, 4], [-118, 28, 513.6, 3.2], [-60, 22, 519, 3.2], [-30, 18, 522, 3.2], [2, 17, 524, 3.3, 'imbocco'], [22, 14, 524, 3.6, 'piazza']];
  { const { x, r } = PIAZZA; for (let a = 150; a <= 1440; a += 30) WAY.push([x + r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180), 524, 3.6]); }
  WAY.push([64, 12, 524, 3.6, 'uscita'], [82, 17, 524.2, 3.3], [104, 16, 524.4, 3.1, 'settembre'], [170, 3, 524.8, 3.1], [245, -14, 525.1, 3.1], [365, -42, 525.8, 3.1], [448, -62, 526.4, 3.1], [470, -60, 527, 3], [483, -46, 530, 2, 'buchetti'], [496, -18, 537.4, 1.75], [513, 4, 545, 1.75, 'buchetto2'], [533, 16, 550.6, 1.9], [534, 34, 554.4, 2.3, 'appennino'], [516, 50, 557.8, 2.8], [458, 88, 567.6, 2.8], [384, 133, 580.4, 2.8], [346, 160, 586, 2.8], [332, 174, 588, 3, 'porta'], [340, 190, 590.4, 2.8, 'stradoni']);
  { const X = [449, 372, 438, 222, 352, 4, 220, 66], U = [226, 250, 276, 330, 364, 452, 508, 547]; X.forEach((x, i) => { const e = i % 2 ? -1 : 1, g = i < 3 ? 6 : 8, px = i ? X[i - 1] : 340, pu = i ? U[i - 1] + (i < 4 ? 6 : 8) : 190; for (const q of [0.33, 0.66]) WAY.push([px + (x - px) * q, pu + (U[i] - g - pu) * q, null, 2.7]); WAY.push([x, U[i] - g, null, 3], [x + e * g, U[i], null, 3.6, 'h' + (i + 1)], [x, U[i] + g, null, 3]); }); }
  WAY.push([104, 565, null, 2.8], [140, 577, 814.2, 3.4], [156, 584, 815.6, 4.4], [160, 592, 816, 5, 'gradinata'], [160, 599, 818.3, 5], [160, 606, 820.7, 5], [160, 611, 821, 2.4, 'portone'], [160, 624, 821, 2.4], [160, 648, 821, 2.4]);

  const STREETS = [['start', 'Calata dei Neri', 0], ['corso', 'Corso Garibaldi', 0], ['cairoli', 'Via Cairoli', 0], ['ferranti', 'Via Mazzatinti', 1], ['martiri', 'Piazza Quaranta Martiri', 1], ['cavour', 'Via Cavour', 1], ['sanmartino', 'San Martino', 1], ['consoli', 'Via dei Consoli', 1], ['imbocco', 'Piazza Grande', 2], ['uscita', 'Via XX Settembre', 2], ['buchetti', 'I Buchetti', 2], ['appennino', 'Via Appennino', 2], ['stradoni', 'First stradone', 3], ['h1', 'Second stradone', 3], ['h2', 'Third stradone', 3], ['h3', 'Fourth stradone', 3], ['h4', 'Fifth stradone', 3], ['h5', 'Sixth stradone', 3], ['h6', 'Seventh stradone', 3], ['h7', 'Eighth stradone', 3], ['h8', 'Ninth stradone', 3], ['gradinata', 'The basilica steps', 3]];

  function buildRoute() {
    const P = WAY.map(w => [w[0], -w[1]]), raw = [], first = [], kn = (a, b) => Math.max(1e-4, Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1])));
    for (let i = 0; i < P.length - 1; i++) {
      const p1 = P[i], p2 = P[i + 1], p0 = P[i - 1] || [2 * p1[0] - p2[0], 2 * p1[1] - p2[1]], p3 = P[i + 2] || [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]], t1 = kn(p0, p1), t2 = t1 + kn(p1, p2), t3 = t2 + kn(p2, p3), n = Math.max(8, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]))); first[i] = raw.length;
      for (let j = 0; j < n; j++) { const t = t1 + (t2 - t1) * j / n, L = (a, b, ta, tb) => [0, 1].map(k => a[k] * (tb - t) / (tb - ta) + b[k] * (t - ta) / (tb - ta)), A = L(p0, p1, 0, t1), B = L(p1, p2, t1, t2), C = L(p2, p3, t2, t3); raw.push(L(L(A, B, 0, t2), L(B, C, t1, t3), t1, t2)); }
    }
    first.push(raw.length); raw.push(P[P.length - 1]);
    const acc = [0]; for (let i = 1; i < raw.length; i++) acc[i] = acc[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
    const N = Math.floor(acc[acc.length - 1]), sOf = i => acc[first[i]], mark = {}, ys = [], ws = []; WAY.forEach((w, i) => { if (w[4]) mark[w[4]] = sOf(i); if (w[2] !== null) ys.push([sOf(i), w[2] - 470]); ws.push([sOf(i), w[3]]); });
    const Y = curve(ys), W = curve(ws), pts = []; let j = 0;
    for (let s = 0; s <= N; s++) { while (j < acc.length - 2 && acc[j + 1] < s) j++; const f = clamp((s - acc[j]) / (acc[j + 1] - acc[j] || 1), 0, 1); pts.push({ x: raw[j][0] + (raw[j + 1][0] - raw[j][0]) * f, z: raw[j][1] + (raw[j + 1][1] - raw[j][1]) * f, y: Y(s), w: W(s) }); }
    const nb = i => [pts[Math.max(0, i - 2)], pts[Math.min(N, i + 2)]];
    pts.forEach((p, i) => { const [a, b] = nb(i), d = Math.hypot(b.x - a.x, b.z - a.z) || 1; p.tx = (b.x - a.x) / d; p.tz = (b.z - a.z) / d; p.grade = (b.y - a.y) / d; });
    pts.forEach((p, i) => { const [a, b] = nb(i); p.k = (a.tx * b.tz - a.tz * b.tx) / 4; });
    const at = s => { s = clamp(s, 0, N - 1e-3); const i = Math.floor(s), f = s - i, a = pts[i], b = pts[i + 1], g = k => a[k] + (b[k] - a[k]) * f; return { x: g('x'), y: g('y'), z: g('z'), tx: g('tx'), tz: g('tz'), grade: g('grade'), k: g('k'), w: g('w') }; };
    const streets = STREETS.map(([m, name, tratto]) => ({ s: mark[m], name, tratto })), stops = [{ s: mark.ferranti, name: 'Palazzo Ferranti' }, { s: mark.imbocco, name: 'the mouth of Piazza Grande' }, { s: mark.porta - 5, name: 'Porta Sant’Ubaldo' }];
    const tratti = [mark.start, mark.ferranti, mark.imbocco, mark.porta - 5, mark.gradinata];
    return { pts, N, at, mark, streets, stops, tratti, street: s => streets.reduce((a, b) => s >= b.s ? b : a) };
  }
  /* Where the mute change. Default: about every 95 m downhill, 75 m on the flat, 45 m uphill. The person can move them. */
  function defaultChanges(R) {
    const out = []; let left = 1; for (let s = Math.ceil(R.tratti[0]); s < R.mark.gradinata - 25; s++) {
      if (R.stops.some(q => Math.abs(q.s - s) < 0.5)) { left = 1; continue; } const g = R.pts[s].grade; left -= 1 / (g < -0.02 ? 95 : g < 0.05 ? 75 : 45);
      if (left <= 0) { if (s > R.mark.imbocco && s < R.mark.uscita + 8) continue; if (R.stops.some(q => Math.abs(q.s - s) < 16)) continue; if (s > R.mark.buchetti - 5 && s < R.mark.buchetti + 2) continue; left = 1; out.push(s); } } return out;
  }

  const NAMES = 'Ubaldo Giovanni Pietro Matteo Angelo Bartolo Guido Oderisio Rainerio Bosone Ugolino Benvenuto Paolo Tommaso Luca Niccolò Andrea Filippo Jacopo Vanni Cecco Lello Nuto Berardo Offreduccio Ottaviano Teobaldo Marco Simone Gentile'.split(' ');
  const SAINTS = [{ id: 'ubaldo', name: 'Sant’Ubaldo', color: '#f2b705' }, { id: 'giorgio', name: 'San Giorgio', color: '#2b5fb8' }, { id: 'antonio', name: 'Sant’Antonio', color: '#1d1b1c' }];
  /* The muta: twenty people. side/ahead are metres from the Cero (side > 0 is its left). */
  const ROLES = [['Capodieci', 0, 2.62], ['Barelone, front', 0, 1.8]];
  for (const [n, z] of [['Punta, front', 2.2], ['Ceppo, front', 1.32], ['Ceppo, back', -1.32], ['Punta, back', -2.2]]) ROLES.push([n + ' left', 0.76, z], [n + ' right', -0.76, z]);
  for (let i = 2; i < 10; i++) ROLES.push(['Braccere to the ' + ROLES[i][0].toLowerCase(), Math.sign(ROLES[i][1]) * 1.36, ROLES[i][2] - 0.08]);
  ROLES.push(['Barelone, back', 0, -1.8], ['Capocinque', 0, -2.62]);
  /* Plain data: one muta per piece of road. Choosing who is in or out later means supplying this instead. */
  function makeMuta(year, team, piece) { const r = rng(year * 7919 + team * 104729 + piece * 613), q = () => 0.78 + 0.34 * (r() + r()) / 2, n = () => NAMES[Math.floor(r() * NAMES.length)]; return ROLES.map(() => ({ name: n() + ' di ' + n(), strength: q(), wind: q(), balance: q(), stamina: 1 })); }
  const mean = (a, f) => a.reduce((t, x) => t + f(x), 0) / a.length;

  const DT = 1 / 60, GAP = 15;
  class Race {
    constructor(route, year, o = {}) {
      this.route = route; this.year = year; this.rand = rng(year * 31337 + 11); this.t = 0; this.events = []; this.stop = 0; this.wait = 0; this.waiting = null; this.kind = o.kind || 'modern'; this.wax = /candle/.test(this.kind);
      this.changes = [...new Set([...(o.changes || defaultChanges(route)), ...route.stops.map(s => s.s)])].sort((a, b) => a - b); this.door = 1; this.doorState = 'open'; this.done = false; this.muteFn = o.muta || makeMuta;
      this.teams = SAINTS.map((saint, i) => ({ i, saint, piece: 0, muta: this.muteFn(year, i, 0), s: route.mark.start - i * GAP, v: 0, lx: 0, lz: 0, vx: 0, vz: 0, nx: 0, nz: 0, fall: 0, change: 0, pace: 1, falls: 0, pendute: 0, worst: 0, finish: null, low: 0, max: 1.45, dx: 0, dz: 1 }));
      this.say(this.wax ? 'The guilds set off with their candles' : 'Via ch’eccoli! Down the Calata dei Neri');
    }
    say(text, T) { this.events.push({ t: this.t, text, team: T ? T.i : -1 }); if (this.events.length > 40) this.events.shift(); }
    skip() { this.wait = 0; }
    step() {
      if (this.done) return; const dt = DT, R = this.route, M = R.mark, [A, B, C] = this.teams; this.t += dt; const nextStop = R.stops[this.stop];
      if (nextStop && A.s > nextStop.s - 1.2) { // sosta: the three gather, rest, and go on
        if (!this.waiting) { this.waiting = nextStop; this.wait = 9; this.rest = 0; this.say('Rest at ' + nextStop.name); }
        this.rest += dt; if (A.s - C.s < GAP * 2 + 5 || this.rest > 12) this.wait -= dt; // never hold the race long for a straggler
        if (this.wait <= 0) { this.stop++; this.waiting = null; this.say(this.stop === 2 ? 'Three turns round Piazza Grande' : this.stop === 3 ? 'Laid flat to pass under the gate, then up the mountain' : 'Off again, down the Calata dei Ferranti'); }
      }
      for (const T of this.teams) {
        const p = R.at(T.s), front = this.teams[T.i - 1], mu = T.muta; T.change = Math.max(0, T.change - dt); const moving = T.v > 0.5;
        if (this.changes[T.piece] !== undefined && T.s >= this.changes[T.piece] - 0.3 && T.fall <= 0) { T.piece++; T.muta = this.muteFn(this.year, T.i, T.piece); if (!R.stops.some(q => Math.abs(q.s - T.s) < 3)) { T.change = 1.5; const q = this.wax ? 0.15 : 0.62; T.vx += (this.rand() - 0.5) * q * T.pace; T.vz += (this.rand() - 0.5) * q * T.pace; } }
        const effort = moving ? 0.034 * T.pace ** 2 * (1 + 5 * Math.max(0, p.grade)) * (this.wax ? 0.3 : 1) : 0; for (const b of T.muta) b.stamina = clamp(b.stamina - dt * effort / b.wind, 0.03, 1);
        const gate = smooth(M.porta - 9, M.porta - 4, T.s) * (1 - smooth(M.porta + 7, M.porta + 13, T.s)); T.low = Math.max(gate, smooth(M.gradinata - 8, M.gradinata - 1, T.s));
        if (T.fall > 0) { T.fall -= dt; T.v = 0; if (T.fall <= 0) { T.fall = 0; T.lx = T.lz = T.vx = T.vz = T.nx = T.nz = 0; this.say(T.saint.name + ' is up and running again', T); } continue; }
        const st = mean(mu, b => b.stamina), power = (mean(mu.slice(2, 10), b => b.strength * (0.6 + 0.4 * b.stamina)) * 0.75 + mean([mu[0], mu[1], mu[18], mu[19]], b => b.strength * (0.6 + 0.4 * b.stamina)) * 0.25), g = p.grade;
        let v = 7 * (this.wax ? 0.42 : 1) * T.pace * power * (g > 0 ? 1 / (1 + 5.4 * g) : 1 + Math.min(0.12, -g)); v = Math.min(v, Math.sqrt((this.wax ? 1.4 : 3) * T.pace / Math.max(0.004, Math.abs(p.k))));
        if (T.change) v *= 0.93; if (T.low > 0.2) v = Math.min(v, 2.3);
        if (T === A) { if (nextStop) v = Math.min(v, Math.max(0, (nextStop.s - T.s) * 0.9)); if (T.s > M.piazza && T.s < M.uscita && A.s - C.s > 40) v *= 0.7; v = Math.min(v, Math.max(0, (R.N - 3 - T.s) * 0.8)); }
        else {
          if (front.finish === null) v = Math.min(v * (front.s - T.s > GAP + 12 ? 1.05 : 1), Math.max(0, front.v + (front.s - T.s - GAP) * 0.6));
          const shut = this.doorState === 'shut', line = (T.i === 1 && T.s > M.gradinata - 5 ? M.portone - 3 : M.gradinata - 6 - (T.i - 1) * GAP); if (shut) { v = Math.min(v, Math.max(0, (line - T.s) * 0.9)); if (T.s > line - 1.5) T.there = true; } else v = Math.min(v, Math.max(0, (R.N - 3 - T.s) * 0.9));
        }
        const v0 = T.v; T.v += clamp(v - T.v, -5 * dt, 2.4 * dt); T.s += T.v * dt;
        // Balance: a mast free to go in any direction, and the people holding it
        const hold = mean(mu, b => b.balance * (0.55 + 0.45 * b.stamina)), run = clamp(T.v / 4.2, 0, 1.5), n = (this.wax ? 0.55 : 1) * 1.52 * run * T.pace * (1.5 - 0.62 * st), f = 1 - T.low, sq = Math.sqrt(dt) * n * f;
        T.nx += -T.nx * 1.6 * dt + (this.rand() + this.rand() - 1) * sq; T.nz += -T.nz * 1.6 * dt + (this.rand() + this.rand() - 1) * sq * 0.85;
        T.vx += (-7.5 * hold * T.lx - 2.1 * hold * T.vx + T.nx + T.v * T.v * p.k * 0.3 * f) * dt; T.vz += (-7.5 * hold * T.lz - 2.1 * hold * T.vz + T.nz - (T.v - v0) / dt * 0.16 * f) * dt; T.lx += T.vx * dt; T.lz += T.vz * dt;
        const a = Math.hypot(T.lx, T.lz); T.worst = Math.max(T.worst, a);
        if (a > 0.33 && !(T.warn > this.t)) { T.warn = this.t + 7; T.pendute++; this.say(T.saint.name + ' leans badly', T); }
        if (a > 0.45) { T.fall = 6; T.falls++; T.dx = T.lx / a; T.dz = T.lz / a; T.v = 0; const wall = (p.w + 0.6) / (4.6 * Math.max(0.05, Math.abs(T.dx))); T.max = wall < 1 ? Math.max(0.5, Math.asin(wall)) : 1.45; this.say(T.saint.name + (T.max < 1.2 ? ' is down against the wall!' : Math.abs(T.dx) > 0.7 ? ' goes over sideways!' : T.dz > 0 ? ' pitches forward!' : ' falls backwards!'), T); }
      }
      if (this.doorState === 'open' && A.s > M.portone + 5.5 && !this.doorDone) { this.doorDone = true; if (B.s > M.portone - 11.98) { this.slipped = true; this.say('San Giorgio is right behind: the door cannot be shut', B); } else { this.doorState = 'shut'; this.doorT = 7; this.say('Sant’Ubaldo shuts the door behind them', A); } }
      if (this.doorState === 'shut' && B.there && C.there) { this.doorT -= dt; if (this.doorT <= 0) { this.doorState = 'open'; this.say('The door opens, and all three are home'); } }
      this.door += clamp((this.doorState === 'open' ? 1 : 0) - this.door, -dt * 0.9, dt * 0.7);
      for (const T of this.teams) if (T.finish === null && T.s > M.portone + 5) T.finish = this.t; if (C.finish !== null && C.s > M.portone + 8) this.done = true;
    }
  }
  root.Ceri = { Race, buildRoute, defaultChanges, makeMuta, ground, curve, rng, clamp, smooth, mean, SAINTS, ROLES, PIAZZA, BASILICA, DT, GAP };
})(typeof window === 'undefined' ? globalThis : window);
