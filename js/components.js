/* COMPONENTS: small functions that return HTML, shared by every screen. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const nameOf = id => id === 'mummy' ? 'Mummy' : CAST[id]?.name || EXTRAS[id]?.[0];
const UI = {
  btn: (act, label, cls = '', ic = '') => `<button class="btn ${cls}" data-act="${act}">${ic ? Art.icon(ic) : ''}<span>${label}</span></button>`,
  round: (act, label, ic, attr = '') => `<button class="round" data-act="${act}" aria-label="${label}" title="${label}" ${attr}>${Art.icon(ic)}</button>`,
  soundBtn: () => UI.round('sound', Store.sfx ? 'Mute sound' : 'Turn sound on', Store.sfx ? 'sound' : 'mute'),
  face: (id, mood, c) => `<span class="face" style="--c:${c || CAST[id]?.color || '#B9A8F0'}">${Art.portrait(id, mood)}</span>`,
  stars: (n, slam) => `<div class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => `<span ${slam && i < n ? `class="slam" style="animation-delay:${.5 + i * .25}s"` : ''}>${Art.starSvg(i < n)}</span>`).join('')}</div>`,
  bubble: (t, style = '') => `<div class="bub" style="${style}">${t}</div>`,
  rumour: (parts, fresh) => parts.map(([t, by]) => by ? `<mark style="--c:${CAST[by].color}" class="${by === fresh ? 'new' : ''}">${t}</mark>` : t).join(''),
  meter: b => `<div class="meter"><div class="top"><span>How believable is it?</span><output id="belief">${b}%</output></div><div class="track" role="meter" aria-label="Believability" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${b}"><div class="safe"></div><div class="fill" style="width:${b}%"></div><div class="ghost"></div><div class="goal"></div></div><small>Safe under 20%</small></div>`,
  twist: (o, p, i) => { const c = CAST[o.id], up = p.sign > 0, n = p.lo === p.hi ? p.lo : p.lo + '–' + p.hi;
    return `<button class="twist ${up ? 'up' : ''}" data-act="pick" data-n="${i}" style="--c:${c.color};--i:${i}"><span class="key" aria-hidden="true">${i + 1}</span><span class="pic">${Art.portrait(o.id)}</span><span class="txt"><span class="cat">${c.cat}</span><b>${o.c}</b><span class="by">${c.name}</span><span class="tag ${p.kind}">${p.tag}</span></span><span class="hit">${Art.icon(up ? 'up' : 'down')}<strong class="${p.lo === p.hi ? '' : 'rng'}">${up ? '+' : p.lo === p.hi ? '−' : ''}${n}%</strong> believable</span></button>`; },
  /* the building. grid = 20 ids, top floor first */
  building: (grid, o = {}) => {
    const rooms = ['#8E7CC3', '#5FB9D6', '#F2B84B', '#7CC7A1', '#E88BA8'], cur = ['#FFD447', '#35C9B5', '#FFF5DE', '#E8453C', '#55418C'];
    const win = (id, i) => `<button class="win ${o.peek && (i * 7) % 5 < 2 ? 'peek' : ''}" data-act="who" data-id="${id}" data-i="${i}" style="--room:${rooms[(i * 3 + (i >> 2)) % 5]};--cur:${cur[(i * 2 + (i >> 2)) % 5]};--d:${(i * 2.3) % 7}" aria-label="${nameOf(id)}"><span class="who">${Art.portrait(id)}</span></button>`;
    return `<div class="bld"><div class="roof">${Art.tank()}<div class="pent"><button class="win" data-act="who" data-id="mummy" data-i="m" style="--room:#8FDCD0;--cur:#E8453C" aria-label="Mummy"><span class="who">${Art.mummy(o.mum || 'side')}</span></button><span class="plate">501 Mummy</span></div>${Art.dish()}</div>
      <div class="floors"><svg class="trail" aria-hidden="true"></svg>${[0, 1, 2, 3, 4].map(f => `<div class="floor">${grid.slice(f * 4, f * 4 + 4).map((id, k) => win(id, f * 4 + k)).join('')}</div>`).join('')}</div>${o.extra || ''}</div>`;
  }
};
/* saved progress, one browser only */
const Store = (() => {
  const KEY = 'dtm-save-1', defaults = { best: 0, stars: [0, 0, 0, 0, 0], open: 1, daily: {}, met: [], sfx: true, music: true, relaxed: false, intros: true };
  const d = { ...defaults };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) Object.assign(d, saved);
  } catch (e) { /* Ignore damaged or blocked local saves and start fresh. */ }
  d.best = Number.isFinite(+d.best) ? Math.max(0, +d.best) : 0;
  d.stars = Array.from({ length: 5 }, (_, i) => Math.max(0, Math.min(3, Number(d.stars?.[i]) || 0)));
  d.open = Math.max(1, Math.min(5, Number(d.open) || 1));
  d.daily = d.daily && typeof d.daily === 'object' && !Array.isArray(d.daily) ? d.daily : {};
  d.met = Array.isArray(d.met) ? [...new Set(d.met.filter(id => CAST[id]))] : [];
  for (const k of ['sfx', 'music', 'relaxed', 'intros']) d[k] = typeof d[k] === 'boolean' ? d[k] : defaults[k];
  d.save = () => { try { localStorage.setItem(KEY, JSON.stringify({ best: d.best, stars: d.stars, open: d.open, daily: d.daily, met: d.met, sfx: d.sfx, music: d.music, relaxed: d.relaxed, intros: d.intros })); } catch (e) { /* Storage can be unavailable in private browsing. */ } };
  return d;
})();
Sound.on.sfx = Store.sfx; Sound.on.music = Store.music;

/* modal window: traps focus, closes on Escape, gives focus back */
const Modal = (() => {
  let back, onClose;
  const open = (html, close) => { if (!$('#modal').innerHTML) back = document.activeElement; onClose = close; $('#modal').innerHTML = html; $('#screen').inert = true; const f = $('#modal .btn.primary') || $('#modal button'); f?.focus({ preventScroll: true }); $('#modal').scrollTop = 0; };
  const close = run => { if (!$('#modal').innerHTML) return; $('#modal').innerHTML = ''; $('#screen').inert = false; if (back?.isConnected) back.focus({ preventScroll: true }); const f = onClose; onClose = null; if (run !== false) f?.(); };
  return { open, close, get up() { return !!$('#modal').innerHTML; } };
})();
let toastT; const toast = (id, text, ms = 2600) => { $('#toast').innerHTML = `<div>${UI.face(id, 'tell')}<span>${text}</span></div>`; clearTimeout(toastT); toastT = setTimeout(() => $('#toast').innerHTML = '', ms); };
