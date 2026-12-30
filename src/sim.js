// Headless test: N potjes met alleen bots per modus; telt fouten (exceptions) en vastlopers.
const HX = require('./engine2.js');
const N = +process.argv[2] || 20;
const modes = [
  { name: 'classic', o: { fase1: 0, fase: 1 } },
  { name: 'fase1', o: { fase1: 1, fase: 1 } },
  { name: 'alle', o: { fase1: 1, fase: 5 } },
  { name: 'jumpin', o: { fase1: 1, fase: 3, jumpIn: true } },
  { name: 'heatacino', o: { fase1: 1, fase: 1, heatacino: { variant: 1, stake: 50, comm: 0 } } },
  { name: 'pack80', o: { fase1: 1, fase: 1, pack80: true } }
];
let errs = 0, stuck = 0, games = 0; const errMsg = {};
let q = [];
HX.hooks.later = (f) => { q.push(f); };
HX.hooks.render = () => {};
for (const m of modes) for (let g = 0; g < N; g++) {
  q = []; games++;
  try {
    HX.newGame(Object.assign({ names: ['A', 'B', 'C', 'D', 'E', 'F'].slice(0, 4 + (g % 3)), allBots: true, speed: 1 }, m.o));
    let steps = 0;
    while (q.length && HX.state().winner == null && steps < 60000) { const f = q.shift(); try { f(); } catch (e) { errs++; const k = m.name + ': ' + String(e && e.message).slice(0, 90); errMsg[k] = (errMsg[k] || 0) + 1; } steps++; }
    if (HX.state().winner == null) stuck++;
  } catch (e) { errs++; const k = m.name + ' start: ' + String(e && e.message).slice(0, 90); errMsg[k] = (errMsg[k] || 0) + 1; }
}
console.log(JSON.stringify({ games, errs, stuck, sacBad: globalThis.__sacBad || 0 }));
if (errs) console.log(errMsg);
