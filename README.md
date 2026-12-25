# Corsa dei Ceri

A three.js prototype of the Corsa dei Ceri in Gubbio, at true scale (1 unit = 1 metre), for any year from 1160 to 2026.

## Run it

Open `index.html` in a browser, or run `npm start` for a local server. There is no build step. three.js 0.160.0 and the fonts load from a CDN, so you need to be online.

## Files

Plain scripts, loaded in this order. Each one adds a global.

| File | Global | What it does |
|---|---|---|
| `years.js` | `Years` | Data by year: events, crowd size, type of Cero, clothes, cancelled races, street names |
| `sim.js` | `Ceri` | Route, people and race. No DOM or three.js, so it runs in Node |
| `ink.js` | `InkKit` | Ink-and-pencil renderer and the mesh `Builder` |
| `town.js` | `Town` | Hill, houses, monuments, walls, trees; rebuilt when the year changes |
| `world.js` | `World` | Crowd, the four generations of Cero, the mute |
| `main.js` | `game` | Loop, camera, panels and the plan editor |

`world.js` reads the race and never changes it. Keep it that way: the race then stays testable without a browser.

## Coordinates

`x` runs south-east along the town, `z` runs downhill, `y` is altitude minus 470 m. The Palazzo dei Consoli is at 0, 0. In `WAY` (`sim.js`) each point is `[x, metres uphill, altitude, half-width of the street, mark]`, so `z = -uphill`.

## Where to change things

- **Route:** `WAY` and `STREETS` in `sim.js`. The hill bends to fit the altitudes you give.
- **Default bearer changes:** `defaultChanges` in `sim.js`. The plan editor saves a person's own list in localStorage, in metres from the start.
- **The twenty positions:** `ROLES` in `sim.js`. Several places in `world.js` and `main.js` rely on the order (0-1 centre front, 2-9 under the stanghe, 10-17 bracceri, 18-19 centre back).
- **Difficulty:** noise, spring and fall threshold in `Race.step` (`sim.js`). Run `npm test` afterwards to see falls per race.
- **History:** `EVENTS`, `CROWD`, `TOWN` and `OFF` in `years.js`; each monument has its own method in `town.js`.

## Next step: who is in and who is out

`new Race(route, year, { muta })` accepts a function `(year, team, piece) => [20 people]`. The default, `makeMuta`, invents them from a seed. Replace it with a lasting roster in which people age, retire and are replaced. Each person is `{ name, strength, wind, balance, stamina }`.

A year always replays the same way unless the player intervenes, because all chance comes from a seed and the simulation uses fixed steps.

## Tests

- `npm test`: races only, no dependencies.
- `npm run test:page`: plays whole races through the real page. First run `npm install` and `npx playwright install chromium`.

In the browser console, `game.goTo(s)` (`s` is distance along `WAY`; the start line is `game.route.mark.start`), `game.begin(year)` and `game.G` help with debugging. `game.G.look = [x, y, z, yaw, pitch, distance]` fixes the camera; set it to `null` to release it.

## What is known and what is guessed

Event dates, the lengths and slopes of the tratti, the roles in the muta and the cancelled years come from Italian Wikipedia, ceri.it, keytoumbria.com and italia.it. The route is traced from the Comune di Gubbio map by fitting a camera to its landmarks: expect errors up to about 20 m in town, more on the stradoni. Crowd sizes, the number of houses in each century, 1400 as the date for wooden Ceri (documents say before 1458) and the details of the buildings are guesses.

## Credits

The palette and drawing style follow [Little City](https://github.com/yaoderek/littlecity.io) by Derek Yao (MIT, see `LICENSE-little-city.txt`). The renderer is a separate implementation. three.js is MIT.
