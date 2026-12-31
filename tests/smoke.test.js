/* Deterministic rule-engine smoke tests. Run with: node tests/smoke.test.js */
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..', 'js');
const source = fs.readFileSync(path.join(root, 'content.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(root, 'engine.js'), 'utf8') + '\n' +
  ';({ Engine, LEVELS, STARS, EXTRAS, CAST, GOAL })';
const { Engine, LEVELS, STARS, EXTRAS, CAST, GOAL } = vm.runInNewContext(source, {});
const assert = require('node:assert/strict');

assert.equal(LEVELS.length, 5, 'five levels should exist');
assert.equal(STARS.length, 7, 'seven playable rumour neighbours should exist');
assert.equal(Object.keys(CAST).length, 8, 'eight named neighbours should exist');
assert.equal(Object.keys(EXTRAS).length, 12, 'twelve supporting residents should exist');
assert.equal(Engine.outcome(GOAL - 1).key, 'win');
assert.equal(Engine.outcome(GOAL).key, 'suspicious');
assert.equal(Engine.outcome(50).key, 'trouble');

for (let level = 0; level < LEVELS.length; level++) {
  for (let seed = 1; seed <= 1000; seed++) {
    const g = Engine.create({ level, seed });
    assert.equal(g.grid.length, 20, 'building must have 20 windows');
    assert.equal(new Set(g.grid).size, 20, 'every resident must occupy one window');
    assert.equal(g.offers.length, 3, 'each turn must offer three choices');
    assert.equal(new Set(g.offers.map(o => o.id)).size, 3, 'choices must be distinct');
    assert.equal(g.grid.includes('guard'), true, 'the rumour must start with Watchman Kaka');
    for (let turn = 0; turn < g.L.stops; turn++) {
      assert.ok(g.offers.every(o => o && CAST[o.id]), 'every offered choice must be a named neighbour');
      const chosen = g.offers[(seed + turn * 7) % g.offers.length];
      const result = Engine.pick(g, chosen, false);
      assert.ok(g.belief >= 0 && g.belief <= 100, 'believability must stay in range');
      assert.ok(g.score >= 0, 'score must never be negative');
      assert.ok(Number.isFinite(result.delta), 'every move must report a numeric delta');
      if (turn < g.L.stops - 1) assert.equal(g.offers.length, 3, 'next turn must be dealt');
      Engine.wander(g);
    }
    assert.equal(g.turn, g.L.stops, 'a round must end after the configured number of stops');
    assert.ok(['win', 'suspicious', 'trouble'].includes(Engine.outcome(g.belief).key));
  }
}

/* Same seed means the same board and initial choices, which keeps Daily Chaos fair. */
const a = Engine.create({ level: 2, seed: 20261231, daily: 'drama' });
const b = Engine.create({ level: 2, seed: 20261231, daily: 'drama' });
assert.deepEqual(a.grid, b.grid);
assert.deepEqual(a.offers.map(x => x.id), b.offers.map(x => x.id));
console.log('PASS: 5,000 seeded rounds, 35,000 neighbour picks, outcome bounds and daily determinism.');
