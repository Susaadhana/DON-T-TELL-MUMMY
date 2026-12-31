// node tools/balance.js : plays thousands of games to check each level is fair
const fs = require('fs'), vm = require('vm'), path = require('path'), d = path.join(__dirname, '..', 'js');
const { Engine, LEVELS } = vm.runInNewContext(fs.readFileSync(d + '/content.js', 'utf8') + fs.readFileSync(d + '/engine.js', 'utf8') + ';({Engine,LEVELS})', {});
const bots = { random: (g) => g.offers[Math.floor(Math.random() * 3)], greedy: g => [...g.offers].sort((a, b) => v(g, b) - v(g, a))[0] };
const v = (g, o) => { const p = Engine.preview(g, o); return p.sign > 0 ? -8 : (p.lo + p.hi) / 2 + (p.again ? -3 : 0); };
LEVELS.forEach((L, level) => { const row = {}; for (const b in bots) { let w = 0, s = 0, t = 0, sc = 0; const N = 4000; for (let i = 0; i < N; i++) { const g = Engine.create({ level, seed: i * 7919 }); while (g.turn < L.stops) { Engine.pick(g, bots[b](g)); Engine.wander(g); } const o = Engine.outcome(g.belief); w += o.key == 'win'; s += o.stars == 3; t += o.key == 'trouble'; sc += g.score; } row[b] = `win ${(w / N * 100).toFixed(0)}% 3star ${(s / N * 100).toFixed(0)}% trouble ${(t / N * 100).toFixed(0)}% score ${(sc / N).toFixed(0)}`; } console.log(L.name, row); });
const g = Engine.create({ level: 2, seed: 5 }); while (g.turn < 7) { Engine.pick(g, g.offers[0]); console.log(g.belief, Engine.sentence(g).map(x => x[0]).join('')); }
