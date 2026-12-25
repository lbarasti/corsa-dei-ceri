/* What Gubbio and the festa look like in a given year. Data only.
   Dated facts come from Italian Wikipedia (Festa dei Ceri, Gubbio), keytoumbria.com, italia.it and basilica guides.
   Lines marked "guess" are ours, to be corrected. */
(function (root) {
  const lerpT = (T, y) => { if (y <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (y <= T[i][0]) { const [a, p] = T[i - 1], [b, q] = T[i]; return p + (q - p) * (y - a) / (b - a); } return T[T.length - 1][1]; };
  const FIRST = 1160, LAST = 2026;
  // years without a race through Gubbio
  const OFF = { 1916: 'the First World War', 1917: 'the war. Soldiers from Gubbio ran with makeshift Ceri at the front, near Col di Lana', 1918: 'the First World War', 1941: 'the Second World War', 1942: 'the Second World War', 1943: 'the Second World War', 1944: 'the Second World War', 1945: 'the Second World War', 2020: 'the Covid pandemic', 2021: 'the Covid pandemic' };
  // guess: how packed the streets are, 1 = today
  const CROWD = [[1160, 0.05], [1300, 0.13], [1345, 0.15], [1350, 0.07], [1500, 0.12], [1700, 0.15], [1860, 0.22], [1900, 0.3], [1930, 0.42], [1960, 0.6], [1985, 0.82], [2010, 1], [2026, 1]];
  // guess: share of the houses standing inside the walls
  const TOWN = [[1160, 0.3], [1250, 0.55], [1330, 0.9], [1348, 0.92], [1400, 0.86], [1600, 0.93], [1850, 0.97], [1950, 1], [2026, 1]];
  const EVENTS = [
    [1194, 'Ubaldo’s body is carried up to the little church on Monte Ingino'], [1229, 'The new cathedral is finished'], [1256, 'San Francesco is in use, down by the market'], [1270, 'The town walls take in the lower quarters'],
    [1326, 'A hospital opens on the market square'], [1332, 'Work starts on the Palazzo dei Consoli'], [1338, 'The statutes speak of “great candles” carried by the guilds'], [1349, 'The Palazzo dei Consoli and Palazzo Pretorio stand face to face'], [1389, 'The Palazzo dei Consoli gets its bell tower'],
    [1400, 'The candles give way to wooden Ceri (some time before 1458)'], [1476, 'The Dukes of Urbino build their palace by the cathedral'], [1483, 'Four great arches now hold up Piazza Grande'], [1520, 'A merchants’ loggia closes the open side of the piazza'], [1527, 'The basilica on the mountain is finished'],
    [1603, 'The wool guild builds its drying loggia over the hospital'], [1839, 'The merchants’ loggia is pulled down: the piazza opens to the valley'], [1841, 'Palazzo Ranghiasci is finished along Piazza Grande'], [1893, 'The last of today’s three Ceri is built'], [1919, 'The basilica is enlarged to five naves'],
    [1929, 'First race in the yellow, blue and black shirts, designed in 1928'], [1960, 'The cable car opens, 800 years after Ubaldo’s death'], [1973, 'The Ceri become the symbol of Umbria'], [2012, 'The Ceri run with their original colours cleaned']];
  const kind = y => y < 1338 ? 'candle' : y < 1400 ? 'great candle' : y < 1893 ? 'early' : 'modern';
  root.Years = {
    FIRST, LAST, OFF, EVENTS, kind, held: y => !(y in OFF), crowd: y => lerpT(CROWD, y), town: y => lerpT(TOWN, y),
    dress: y => y < 1500 ? 0 : y < 1929 ? 1 : 2, // tunics; shirts and breeches; today's uniform
    ceroName: y => ({ candle: 'wax candles', 'great candle': 'great wax candles', early: 'wooden Ceri', modern: 'today’s Ceri' })[kind(y)],
    street: (name, y) => ({ 'Corso Garibaldi': y < 1861 ? 'The Corso' : name, 'Via XX Settembre': y < 1871 ? 'Via degli Uffizi' : name, 'Piazza Quaranta Martiri': y < 1945 ? 'Piazza del Mercato' : name })[name] || name,
    between: (a, b) => EVENTS.filter(e => e[0] > a && e[0] <= b)
  };
})(typeof window === 'undefined' ? globalThis : window);
