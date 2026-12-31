/* GAME: runs one round. Phases: choose -> travel -> choose ... -> climb -> result. */
const Game = (() => {
  let g, cfg, run = 0, phase = 'idle', left = 0, total = 0, clock = null, pending = null;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  /* waits, holds while paused, and stops quietly if the player left the round */
  const beat = async (ms, id) => { await wait(ms); while (Modal.up && id === run) await wait(80); if (id !== run) throw 'left'; };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const winEl = i => $(`.play .win[data-i="${i}"]`);

  function start(c) {
    clearInterval(clock); clock = null; pending = null;
    cfg = { ...c }; run++; g = Engine.create(c.daily ? { level: 2, seed: today().seed, daily: today().star } : { level: c.level, seed: Date.now() });
    show(`<section class="play"><h1 class="sr">Don't Tell Mummy: ${c.daily ? 'Daily chaos' : g.L.name}</h1>${UI.building(g.grid, { mum: 'calm' })}
      <div class="board"><div class="hud">${UI.round('pause', 'Pause', 'pause')}<div class="stat">${c.daily ? 'Daily chaos' : g.L.name}<div class="dots" id="dots"></div></div><div class="timer" id="timer" role="timer" aria-label="Time left">${Art.cooker()}<span></span></div><div class="stat"><b id="score">0</b>absurdity</div><div class="combo" id="combo" title="Combo">×1</div></div>
      <div class="rumour" aria-live="polite"><span id="holder"></span><div><p class="said" id="said"></p><blockquote id="line"></blockquote></div></div>${UI.meter(100)}
      <h3 class="prompt">Who hears it next?<small>Pick a twist. The sillier the story, the less Mummy believes it.</small></h3><div class="twists" id="twists"></div></div></section>`, g.level);
    draw(); choose(); setTimeout(() => phase === 'choose' && say('guard', 'Pssst! Chiku ' + g.base.verb + ' ' + g.base.obj + '!'), 350);
  }

  function draw(fresh) {
    $('#holder').innerHTML = UI.face(g.holder, 'tell'); $('#said').textContent = `${nameOf(g.holder)} ${g.turn ? 'is telling everyone' : 'started it'}:`;
    $('#line').innerHTML = '“' + UI.rumour(Engine.sentence(g), fresh) + '”'; $('#score').textContent = g.score.toLocaleString('en-IN'); $('#combo').textContent = '×' + Engine.mult(g.combo);
    $('#dots').innerHTML = Array.from({ length: g.L.stops }, (_, i) => `<i class="${i < g.turn ? 'on' : ''}"></i>`).join(''); $('#dots').title = `${g.turn} of ${g.L.stops} stops before Mummy`;
    $('#belief').textContent = g.belief + '%'; $('.play .track').setAttribute('aria-valuenow', g.belief); const f = $('.play .fill'); f.style.width = g.belief + '%'; f.className = 'fill ' + (g.belief < GOAL ? 'ok' : g.belief < 50 ? 'mid' : ''); if (!g.belief) f.style.borderRight = 0;
    /* windows */
    const stops = {}; g.log.forEach((l, i) => stops[l.id] = i + 1);
    $$('.play .floors .win').forEach(w => { const id = w.dataset.id; w.classList.toggle('now', id === g.holder); w.classList.toggle('told', !!stops[id]); w.classList.toggle('factor', id === 'fact'); $$('.badge', w).forEach(b => b.remove()); w.insertAdjacentHTML('beforeend', (stops[id] ? `<span class="badge">${stops[id]}</span>` : '') + (id === 'fact' ? `<span class="badge eye">${Art.icon('check')}</span>` : '')); });
    trail(); mood();
  }
  /* Mummy leans closer as the rumour climbs */
  function mood() { const p = g.turn / g.L.stops, m = p < .3 ? 'calm' : p < .6 ? 'side' : g.belief < 35 ? 'shock' : g.belief < 60 ? 'side' : 'glare', w = winEl('m'); if (w.dataset.m !== m) { w.dataset.m = m; $('.who', w).innerHTML = Art.mummy(m); if (g.turn) w.classList.add('jolt'), setTimeout(() => w.classList.remove('jolt'), 600); } }
  function trail() {
    const s = $('.play .trail'); if (!s) return; const b = s.getBoundingClientRect(), pts = [g.grid.indexOf('guard'), ...g.log.map(l => g.grid.indexOf(l.id))].map(i => { const r = winEl(i).getBoundingClientRect(); return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top]; });
    let d = `M${pts[0]}`; pts.slice(1).forEach((p, i) => d += `L${p[0]},${pts[i][1]}L${p}`); s.innerHTML = `<path d="${d}" fill="none" stroke="#29243A" stroke-width="11" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#FFD447" stroke-width="5" stroke-linejoin="round"/>`;
  }
  function say(id, text, ms = 1900) {
    $('.play .bub')?.remove(); const w = id === 'mummy' ? winEl('m') : winEl(g.grid.indexOf(id)); if (!w) return; const B = $('.play .bld'), b = B.getBoundingClientRect(), r = w.getBoundingClientRect();
    B.insertAdjacentHTML('beforeend', UI.bubble(text)); const e = $('.play .bub'), x = Math.max(0, Math.min(b.width - e.offsetWidth, r.left - b.left + r.width / 2 - 30)); e.style.left = x + 'px'; e.style.setProperty('--tail', Math.max(10, Math.min(e.offsetWidth - 30, r.left - b.left + r.width / 2 - x - 8)) + 'px');
    e.style.top = Math.max(-6, r.top - b.top - e.offsetHeight - 2) + 'px'; setTimeout(() => e.remove(), ms);
  }

  function choose() {
    phase = 'choose'; pending = null; $('.board').classList.remove('busy');
    $('#twists').innerHTML = g.offers.map((o, i) => UI.twist(o, Engine.preview(g, o), i)).join('');
    $$('.play .win').forEach(w => w.classList.toggle('opt', g.offers.some(o => o.id === w.dataset.id)));
    $$('.twist').forEach((t, i) => { const o = g.offers[i], p = Engine.preview(g, o), on = v => () => { const gh = $('.play .ghost'); if (!gh || phase !== 'choose') return; gh.style.opacity = v && p.sign < 0 ? 1 : 0; gh.style.left = Math.max(0, g.belief - p.hi) + '%'; gh.style.width = Math.min(p.hi, g.belief) + '%'; winEl(g.grid.indexOf(o.id)).classList.toggle('lit', !!v); }; t.onpointerenter = t.onfocus = on(1); t.onpointerleave = t.onblur = on(0); });
    total = left = g.L.secs + g.bonus; paint(); clearInterval(clock); let last = performance.now(), tick = 99;
    clock = setInterval(() => { const n = performance.now(), dt = (n - last) / 1000; last = n; if (phase !== 'choose' || Modal.up || document.hidden || Store.relaxed) return paint(); left -= dt; paint(); const s = Math.ceil(left); if (s <= 5 && s !== tick && s > 0) { tick = s; Sound.play('tick'); } if (left <= 0) late(); }, 100);
  }
  function paint() { const t = $('#timer'); if (!t) return clearInterval(clock); t.classList.toggle('hot', !Store.relaxed && left <= 5 && phase === 'choose'); $('span', t).textContent = Store.relaxed ? '∞' : Math.max(0, Math.ceil(left)); $('.ck-fill', t).style.transform = `scaleY(${Store.relaxed ? 1 : Math.max(0, left / total)})`; }
  /* out of time: the story leaks through the weakest twist, and the combo is lost */
  function late() { const v = o => { const p = Engine.preview(g, o); return p.sign > 0 ? -9 : p.lo + p.hi; }; const o = [...g.offers].sort((a, b) => v(a) - v(b))[0]; Sound.play('whistle'); toast(o.id, `Too slow! ${nameOf(o.id)} heard it through the wall. Combo lost.`); spread(o, true); }

  function pick(i) {
    if (phase !== 'choose' || Modal.up) return; const o = g.offers[i]; if (!o) return; Sound.play('tap');
    if (Store.intros && !Store.met.includes(o.id)) { pending = o; Screens.reveal(o.id, o, Engine.sentence(g, o), () => pending = null); }
    else spread(o);
  }
  function confirmPick() { const o = pending; if (!o) return; Store.met.push(o.id); Store.save(); Modal.close(false); pending = null; spread(o); }

  async function spread(o, isLate) {
    const id = run, from = g.grid.indexOf(g.holder), to = g.grid.indexOf(o.id); phase = 'travel'; clearInterval(clock); paint();
    $('.board').classList.add('busy'); $$('.twist').forEach((t, i) => { t.disabled = true; t.classList.toggle('chosen', g.offers[i] === o); }); $('.play .ghost').style.opacity = 0; $$('.win.opt').forEach(w => w.classList.remove('opt', 'lit'));
    if (innerWidth <= 640) $('.play .bld').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
    try {
      await fly(from, to, id);
      const res = Engine.pick(g, o, isLate); draw(o.id);
      const w = winEl(to); w.classList.add('jolt'); $('.who', w).innerHTML = Art.portrait(o.id, o.id === 'fact' ? 'idle' : 'hear'); say(o.id, CAST[o.id].says[o.say], 2300);
      if (res.sign > 0) { Sound.play('bad'); toast('fact', res.undid ? `Correction! “${res.undid.t}” is removed. Next twist hits double.` : 'Nothing to correct yet. Next twist hits double.'); }
      else { Sound.play('good', g.combo); $('#combo').classList.add('bounce'); }
      await beat(900, id); $('.who', w).innerHTML = Art.portrait(o.id, o.id === 'fact' ? 'idle' : 'laugh'); $('#combo').classList.remove('bounce');
      if (res.hits) { say('fact', 'I heard that. Incorrect!', 1500); Sound.play('bad'); toast('fact', `He overheard, so ${res.hits}% of the truth survived.`); await beat(900, id); }
      await beat(800, id); $('.who', w).innerHTML = Art.portrait(o.id); w.classList.remove('jolt');
      const mv = Engine.wander(g); if (mv) { mv.forEach(i => { const e = winEl(i), n = g.grid[i]; e.dataset.id = n; e.setAttribute('aria-label', nameOf(n)); $('.who', e).innerHTML = Art.portrait(n); }); draw(); say('fact', 'Changing windows. Carry on.', 1600); }
      if (g.turn >= g.L.stops) return await climb(id); choose();
    } catch (e) { if (e !== 'left') throw e; }
  }

  /* hop window to window; the neighbours in between react */
  async function fly(a, b, id) {
    const path = []; let r = a >> 2, c = a % 4; const R = b >> 2, K = b % 4; while (c !== K) { c += Math.sign(K - c); path.push(r * 4 + c); } while (r !== R) { r += Math.sign(R - r); path.push(r * 4 + c); }
    await hop(a, path, id, path.length > 2 ? path[Math.floor(path.length / 2) - 1] : -1);
  }
  async function hop(a, path, id, talker) {
    const p = document.createElement('div'); p.className = 'parcel'; p.textContent = '!'; document.body.append(p); const at = i => { const r = winEl(i).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    try { let q = a; for (const i of path) { const [x0, y0] = at(q), [x, y] = at(i); p.style.transform = `translate(${x}px,${y}px)`; if (!calm) p.animate([{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${(x0 + x) / 2}px,${(y0 + y) / 2 - 34}px) scale(1.3) rotate(20deg)` }, { transform: `translate(${x}px,${y}px)` }], { duration: 230, easing: 'ease-in-out' }); Sound.play('hop'); await beat(calm ? 120 : 235, id); const w = winEl(i), n = w.dataset.id; if (i !== path[path.length - 1]) { w.classList.remove('jolt'); void w.offsetWidth; w.classList.add('jolt'); setTimeout(() => w.classList.remove('jolt'), 520); if (i === talker && EXTRAS[n]) { say(n, EXTRAS[n][1], 1500); await beat(550, id); } } q = i; } } finally { p.remove(); }
  }

  async function climb(id) {
    phase = 'climb'; $('.prompt').innerHTML = 'It has reached Mummy…'; let i = g.grid.indexOf(g.holder); const path = []; for (let r = (i >> 2) - 1; r >= 0; r--) path.push(r * 4 + i % 4); path.push('m');
    await hop(i, path, id, -1); $('.who', winEl('m')).innerHTML = Art.mummy('shock'); winEl('m').classList.add('jolt'); say('mummy', 'Chiku did WHAT?', 1700); Sound.play('whistle'); await beat(1600, id); finish();
  }
  function finish() {
    phase = 'done'; const o = Engine.outcome(g.belief), best = g.score > Store.best; if (best) Store.best = g.score;
    if (cfg.daily) { const k = today().seed; Store.daily = { ...(Store.daily || {}), [k]: Math.max(Store.daily?.[k] || 0, g.score) }; const keep = Object.entries(Store.daily).sort((a, b) => Number(b[0]) - Number(a[0])).slice(0, 30); Store.daily = Object.fromEntries(keep); } else { Store.stars[g.level] = Math.max(Store.stars[g.level], o.stars); if (o.key === 'win') Store.open = Math.max(Store.open, Math.min(5, g.level + 2)); }
    Store.save(); run++; Screens.result(g, best); g.over = true;
  }
  /* finished example rounds, used by #result-win and friends */
  function sample(key) {
    const bot = { win: 1, suspicious: 0, trouble: -1 }[key], v = o => { const p = Engine.preview(g, o); return p.sign > 0 ? -9 : p.lo + p.hi + (p.again ? -6 : 0); };
    for (let seed = 1; seed < 4000; seed++) { cfg = { level: key === 'trouble' ? 4 : 1 }; g = Engine.create({ level: cfg.level, seed }); while (g.turn < g.L.stops) { const s = [...g.offers].sort((a, b) => v(b) - v(a)); Engine.pick(g, s[bot > 0 ? 0 : bot ? 2 : 1]); } if (Engine.outcome(g.belief).key === key) break; }
    phase = 'done'; Screens.result(g, false);
  }
  addEventListener('resize', () => { if (g && $('.play')) trail(); });
  return { start, pick, confirmPick, sample, resume() { pending = null; }, stop() { run++; phase = 'idle'; pending = null; clearInterval(clock); clock = null; }, restart: () => start(cfg), next: () => start({ level: Math.min(4, cfg.level + 1) }), pickById: id => { const i = g.offers.findIndex(o => o.id === id); if (phase === 'choose' && i >= 0) { pick(i); return true; } }, say, get live() { return !!$('.play'); }, get state() { return g; } };
})();
