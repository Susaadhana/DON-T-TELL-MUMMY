/* ENGINE: pure game rules. No DOM in here. */
const Engine = (() => {
  const rngFrom = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const MULT = [1, 1.5, 2, 2.5, 3, 4, 5];
  const mult = c => MULT[Math.min(c, MULT.length - 1)];

  function create({ level = 0, seed = Date.now(), daily = null }) {
    const r = rngFrom(seed), L = LEVELS[level];
    /* spread the eight stars so every floor has at least one */
    const stars = shuffle([...STARS, 'fact'], r), extras = shuffle(Object.keys(EXTRAS), r), counts = shuffle([2, 2, 2, 1, 1], r), grid = [];
    counts.forEach(n => grid.push(...shuffle([...stars.splice(0, n), ...extras.splice(0, 4 - n)], r)));
    const [verb, obj] = RUMOURS[Math.floor(r() * RUMOURS.length)];
    const g = { level, L, daily, r, grid, base: { verb, obj }, slots: {}, order: [], belief: 100, score: 0, combo: 0, best: 0, turn: 0, holder: 'guard', told: [], log: [], used: new Set(), dbl: false, bonus: 0, factsLeft: L.facts, offers: [], path: [grid.indexOf('guard')] };
    deal(g); return g;
  }

  function near(g, id) { const a = g.grid.indexOf(id), b = g.grid.indexOf('fact'); return Math.abs((a >> 2) - (b >> 2)) <= 1 && Math.abs(a % 4 - b % 4) <= 1; }

  function preview(g, o) {
    if (o.id === 'fact') return { lo: 8, hi: 8, sign: 1, tag: 'Next twist hits double', kind: 'warn' };
    const again = g.told.includes(o.id) && o.id !== 'headphones';
    const combo = again ? 0 : g.combo + (o.id === 'gossip' ? 2 : 1);
    const twists = Object.keys(g.slots).length, P = g.L.pow * (g.dbl ? 2 : 1);
    const hits = near(g, o.id) && o.id !== 'travel' ? g.L.near : 0;
    const b = { drama: 9 + twists, travel: 11, filmy: 11, foodie: 11, gossip: 11, headphones: 12 }[o.id] || 0;
    const f = x => Math.max(1, Math.round((x + o.d + Math.min(combo, 6)) * P) - hits);
    const [lo, hi] = o.id === 'science' ? [f(4), f(23)] : [f(b), f(b)];
    const tag = hits ? `Fact-Check Uncle overhears: +${hits}%` : again ? 'Told already: combo resets' : o.id === 'headphones' && g.told.includes(o.id) ? 'Combo is safe' : g.dbl ? 'Backfire: double effect' : 'New listener: combo up';
    return { lo, hi, sign: -1, again, combo, hits, tag, kind: hits || again ? 'warn' : 'good' };
  }

  function deal(g) {
    const r = g.r, pool = shuffle(STARS.filter(s => s !== g.holder), r);
    let ids = pool.slice(0, 3);
    if (ids.every(i => g.told.includes(i))) { const fresh = pool.find(i => !g.told.includes(i)); if (fresh) ids[0] = fresh; }
    if (g.factsLeft && g.turn >= 2 && g.turn < g.L.stops - 1 && g.holder !== 'fact' && r() < .5) { ids[2] = 'fact'; g.factsLeft--; }
    g.offers = shuffle(ids, r).map(id => {
      let ts = TWISTS[id].filter(t => !g.used.has(t.t)); if (!ts.length) ts = TWISTS[id];
      const t = ts[Math.floor(r() * ts.length)], v = g.slots.verb?.t || g.base.verb;
      return { id, ...t, c: t.c || `“${v[0].toUpperCase() + v.slice(1)}”? I heard “${t.t}”.`, say: Math.floor(r() * 3) };
    });
  }

  function pick(g, o, late = false) {
    const p = preview(g, o), before = g.belief, res = { ...p, id: o.id, before };
    if (o.id === 'fact') {
      const last = g.order.pop(); if (last) { res.undid = g.slots[last]; delete g.slots[last]; }
      g.belief = Math.min(100, g.belief + 8); g.dbl = true; g.combo = 0; res.points = 0; res.delta = g.belief - before;
      g.log.push({ id: 'fact', t: res.undid ? 'removed “' + res.undid.t + '”' : 'looked for a mistake', points: 0, delta: res.delta });
    } else {
      /* the surprise roll leans on the shared seed, so Daily Chaos stays fair */
      const drop = p.lo + Math.round(g.r() * (p.hi - p.lo));
      g.combo = late ? 0 : p.combo; g.best = Math.max(g.best, g.combo);
      g.belief = Math.max(0, g.belief - drop);
      const slot = CAST[o.id].slot; g.slots[slot] = { t: o.t, by: o.id }; g.order = g.order.filter(s => s !== slot).concat(slot);
      res.points = Math.round((drop + p.hits) * 10 * mult(g.combo) * (o.id === 'filmy' ? 2 : 1) * (g.daily === o.id ? 2 : 1));
      g.score += res.points; g.dbl = false; g.used.add(o.t); g.told.push(o.id); res.delta = -(before - g.belief); res.drop = drop;
      g.log.push({ id: o.id, t: o.t, points: res.points, delta: res.delta });
    }
    g.bonus = o.id === 'foodie' ? 6 : 0; g.holder = o.id; g.turn++; g.path.push(g.grid.indexOf(o.id));
    if (g.turn < g.L.stops) deal(g);
    return res;
  }

  /* Fact-Check Uncle swaps windows with an ordinary neighbour */
  function wander(g) {
    if (!g.L.wander || g.turn % 2 || g.turn >= g.L.stops) return null;
    const a = g.grid.indexOf('fact'), spots = g.grid.map((id, i) => EXTRAS[id] && i !== a ? i : -1).filter(i => i >= 0), b = spots[Math.floor(g.r() * spots.length)];
    [g.grid[a], g.grid[b]] = [g.grid[b], g.grid[a]]; return [a, b];
  }

  /* the rumour as parts: [text, author|null] */
  function sentence(g, extra) {
    const s = { ...g.slots }; if (extra && extra.id !== 'fact') s[CAST[extra.id].slot] = { t: extra.t, by: extra.id };
    if (extra && extra.id === 'fact' && g.order.length) delete s[g.order[g.order.length - 1]];
    const out = [['Chiku', null]], add = (pre, x, post = '') => { if (x) { if (pre) out.push([pre, null]); out.push([x.t, x.by]); if (post) out.push([post, null]); } };
    add(', ', s.with, ','); out.push([' ', null]); out.push(s.verb ? [s.verb.t, s.verb.by] : [g.base.verb, null]); out.push([' ', null]);
    out.push(s.obj ? [s.obj.t, s.obj.by] : [g.base.obj, null]); add(' ', s.place); add(', ', s.style); add(', ', s.cause); add(', ', s.cons); out.push(['.', null]);
    return out;
  }
  const original = g => `Chiku ${g.base.verb} ${g.base.obj}.`;
  const outcome = b => b < GOAL ? { key: 'win', stars: b < 8 ? 3 : 2 } : b < 50 ? { key: 'suspicious', stars: 1 } : { key: 'trouble', stars: 0 };
  return { create, preview, pick, wander, sentence, original, outcome, mult, near, rngFrom };
})();
if (typeof module !== 'undefined') module.exports = Engine;
