/* Headless: runs races for many years, checks they finish and prints balance figures. No dependencies. */
require('../years.js'); require('../sim.js');
const { Race, buildRoute, defaultChanges, rng, mean } = Ceri, R = buildRoute(); let failed = 0;
const len = R.tratti.slice(1).map((s, i) => Math.round(s - R.tratti[i])), dy = R.tratti.slice(1).map((s, i) => Math.round(R.at(s).y - R.at(R.tratti[i]).y));
console.log('tratti, m:', len.join(' '), '| climb, m:', dy.join(' '), '| changes:', defaultChanges(R).length);
for (const pace of [0.85, 1, 1.15]) {
  const falls = [0, 0, 0], times = []; let pendute = 0, shut = 0; const n = 30;
  for (let y = 1950; y < 1950 + n; y++) { const r = new Race(R, y, { kind: Years.kind(y) }); r.teams.forEach(t => t.pace = pace); let k = 0; while (!r.done && k++ < 60 * 6000) r.step(); if (!r.done) { failed++; console.error('did not finish:', y, 'pace', pace); } r.teams.forEach((t, i) => { falls[i] += t.falls / n; pendute += t.pendute / n / 3; }); times.push(r.t); shut += !r.slipped; }
  console.log(`pace ${pace}: falls per race ${falls.map(f => f.toFixed(2)).join(' ')}, pendute per Cero ${pendute.toFixed(1)}, ${Math.round(mean(times, t => t) / 60)} min, door shut ${shut}/${n}`);
}
for (let i = 0; i < 60; i++) { const y = 1160 + (i * 97) % 867, r = new Race(R, y, { kind: Years.kind(y) }), q = rng(i); let n = 0; while (!r.done && n++ < 60 * 6000) { if (n % 1200 === 0) r.teams[q() * 3 | 0].pace = 0.8 + q() * 0.4; r.step(); } if (!r.done) { failed++; console.error('stalled:', y); } }
console.log(failed ? failed + ' races failed' : 'all races finished'); process.exit(failed ? 1 : 0);
