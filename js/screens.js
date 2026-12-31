/* SCREENS: menu, modes, how to play, neighbours, settings, pause, result, character reveal. */
const LVC = ['#FFD447', '#8ADDD2', '#FFB169', '#FF8F87', '#B9A8F0'];
const today = () => { const d = new Date(); return { seed: d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(), star: STARS[(d.getDate() + d.getMonth() * 3) % 7], label: d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }) }; };
const show = (html, time = 0) => { Modal.close(false); document.body.dataset.time = time; $('#screen').innerHTML = html; $('#toast').innerHTML = ''; window.scrollTo(0, 0); };

const Screens = {
  menu() {
    const grid = ['cat', 'filmy', 'yoga', 'science', 'drama', 'mask', 'fact', 'chintu', 'parrot', 'foodie', 'dadi', 'headphones', 'gym', 'sleepy', 'travel', 'dog', 'gossip', 'baby', 'tuition', 'guard'];
    const talk = [['Shh! She is right there!', 'right:1%;top:17%', 0], ['I promised not to tell. So I told forty people.', 'left:1%;top:65%;--tail:36px', 3], ['A samosa did WHAT?', 'right:3%;top:42%', 5.5], ['Fake news. I have a receipt.', 'left:-2%;top:33%;--tail:70%', 7.5]];
    show(`<section class="menu"><div class="left">${Art.logo()}<p class="tag">One little secret. Twenty neighbours. Absolutely no chance of keeping it secret.</p>
      <div class="acts">${UI.btn('modes', 'Play now', 'primary', 'play')}${UI.btn('how', 'How to play', 'teal', 'help')}${UI.btn('options', 'Settings', '', 'gear')}</div>
      <div class="foot"><div class="bestbox">Personal best <b>${Store.best.toLocaleString('en-IN')}</b></div>${UI.round('cast', 'Meet the neighbours', 'people')}${UI.soundBtn()}</div></div>
      ${UI.building(grid, { peek: true, extra: talk.map(([t, s, d]) => UI.bubble(t, s + ';--d:' + d)).join('') })}
      ${Art.tree()}<div class="street"></div>${Art.auto()}</section>`);
    $('.menu .pent').insertAdjacentHTML('beforeend', Art.crow());
  },
  modes() {
    const t = today(), s = CAST[t.star];
    show(`<header class="bar">${UI.round('menu', 'Back to main menu', 'back')}<h2>Pick your trouble</h2>${UI.soundBtn()}</header><div class="wrap modes">
      <section class="mode"><h3>Classic mode</h3><p>Five rumours, one building. Get the rumour under 20% believable to unlock the next.</p><div class="lvls">${LEVELS.map((L, i) => { const open = i < Store.open; return `<button class="lvl" data-act="level" data-n="${i}" style="--c:${LVC[i]}" ${open ? '' : 'disabled'}>${UI.face(L.face, 'idle')}<span class="n"><b>${i + 1}. ${L.name}</b><span>${open ? L.note : `Locked. Fool Mummy in ${LEVELS[i - 1].name} first.`}</span></span>${open ? `<span class="sec">${UI.stars(Store.stars[i])}${L.time}, ${L.secs}s</span>` : Art.icon('lock')}</button>`; }).join('')}</div></section>
      <section class="mode daily" style="--c:${s.color}"><h3>Daily chaos</h3><p>${t.label}. The same rumour for everyone, today only.</p><div class="duo">${Art.portrait(t.star, 'tell')}</div><p>Star of the day: <b>${s.name}</b>. Every twist from ${s.name.split(' ')[0]} earns double absurdity.</p>
      <p>${Store.daily[t.seed] ? `Your best today: ${Store.daily[t.seed].toLocaleString('en-IN')}` : 'You have not caused any chaos today.'}</p>${UI.btn('daily', 'Play today’s rumour', 'yellow', 'play')}</section></div>`);
  },
  how(overlay) {
    const duo = `<div class="art">`, P = [
      ['#FFD447', `${duo}<div class="mini" style="left:12%;width:34%">${Art.portrait('gossip')}</div><div class="mini" style="right:10%;width:34%;height:70%">${Art.portrait('chintu', 'hear')}</div>${UI.bubble('Chiku lost the tiffin!', 'left:34%;top:9%')}</div>`, 'A rumour starts in the building.'],
      ['#FF8F87', `${duo}<div class="mini" style="left:3%">${Art.portrait('foodie')}</div><div class="mini" style="left:35%">${Art.portrait('science')}</div><div class="mini" style="right:3%">${Art.portrait('drama')}</div>${UI.bubble('It was a samosa.', 'left:4%;top:4%;font-size:14px')}${UI.bubble('A haunted samosa!', 'right:3%;top:8%;font-size:14px;--tail:60%')}</div>`, 'Neighbours transform the story.'],
      ['#8ADDD2', `${duo}<div class="cc" style="--c:#0E9C8A;position:absolute;left:50%;top:14px;width:136px;margin-left:-68px;transform:rotate(-4deg)"><span class="p">${Art.portrait('travel')}</span><b>Move it to the moon</b><span>−14% believable</span></div></div>`, 'Choose ridiculous mutations. Cards show the damage.'],
      ['#B9A8F0', `${duo}<div style="position:absolute;inset:auto 7% 12%;z-index:3" class="rumour"><div style="flex:1">${UI.meter(14).replace('id="belief"', '').replace('class="fill"', 'class="fill ok"')}</div></div><div class="mini" style="left:33%;width:34%;height:62%;bottom:44%">${Art.portrait('fact')}</div></div>`, 'Reduce believability below 20%. Stay away from Fact-Check Uncle’s windows!'],
      ['#FFB169', `${duo}<div class="mini" style="left:22%;width:56%;height:97%">${Art.mummy('laugh')}</div></div>`, 'Stop Mummy from believing the rumour!']];
    const comic = `<div class="comic">${P.map(([c, a, t], i) => `<article class="pan" style="--c:${c}">${a}<p><i>${i + 1}</i><span>${t}</span></p></article>`).join('')}</div>`;
    if (overlay) return Modal.open(`<div class="sheet" role="dialog" aria-modal="true" aria-label="How to play" style="width:min(1080px,100%)"><h2>How to play</h2>${comic}<div class="howgo">${UI.btn('pause', 'Got it', 'primary')}</div></div>`);
    show(`<header class="bar">${UI.round('menu', 'Back to main menu', 'back')}<h2>How to play</h2>${UI.soundBtn()}</header><div class="wrap">${comic}<div class="howgo">${UI.btn('modes', 'Play now', 'primary', 'play')}</div></div>`);
  },
  cast() {
    show(`<header class="bar">${UI.round('menu', 'Back to main menu', 'back')}<h2>The neighbours</h2>${UI.soundBtn()}</header><div class="wrap"><div class="cast">${[...STARS, 'fact'].map(id => `<button class="cc" data-act="who" data-id="${id}" style="--c:${CAST[id].color}"><span class="p">${Art.portrait(id)}</span><b>${CAST[id].name}</b><span>Flat ${CAST[id].flat}. ${CAST[id].cat}</span></button>`).join('')}</div></div>`, 1);
  },
  options(inGame) {
    const row = (k, t, s) => `<label class="row" for="set-${k}"><span>${t}<small>${s}</small></span><input type="checkbox" id="set-${k}" data-set="${k}" ${Store[k] ? 'checked' : ''}></label>`;
    Modal.open(`<div class="sheet" role="dialog" aria-modal="true" aria-label="Settings"><h2>Settings</h2>${row('sfx', 'Sound effects', 'Pops, whistles and disappointment.')}${row('music', 'Music', 'A little tabla in the stairwell.')}${row('relaxed', 'No-rush mode', 'Turns the timer off. Mummy can wait.')}${row('intros', 'Neighbour introductions', 'Show the big reveal the first time you meet someone.')}<div class="stack" style="margin-top:14px">${UI.btn(inGame ? 'pause' : 'close', 'Done', 'teal', 'check')}</div></div>`, inGame ? Game.resume : null);
  },
  pause() {
    Modal.open(`<div class="sheet" role="dialog" aria-modal="true" aria-label="Paused" style="width:min(420px,100%);padding-top:0"><div style="width:190px;height:150px;margin:-78px auto 22px">${Art.mummy('squint')}</div><h2>Chai break</h2><div class="stack">${UI.btn('close', 'Resume', 'primary', 'play')}${UI.btn('restart', 'Restart', 'yellow', 'redo')}${UI.btn('how-over', 'How to play', 'teal', 'help')}${UI.btn('options-over', 'Settings', '', 'gear')}${UI.btn('menu', 'Main menu', '', 'home')}</div></div>`, Game.resume);
  },
  /* character reveal: inside a turn (offer) or just browsing */
  reveal(id, offer, sentence, onBack) {
    const c = CAST[id], say = c.says[offer ? offer.say : 0], first = id === 'fact' ? 'Correction preview' : 'What the rumour becomes';
    const sample = offer ? UI.rumour(sentence, id) : UI.rumour(id === 'fact' ? [['Chiku lost the new tiffin box.', null]] : Engine.sentence({ slots: {}, order: [], base: { verb: 'lost', obj: 'the new tiffin box' } }, { id, ...TWISTS[id][1] }), id);
    Modal.open(`<div class="sheet reveal" role="dialog" aria-modal="true" aria-label="${c.name}" style="--c:${c.color}"><div class="big">${UI.bubble(say)}${Art.portrait(id, offer ? 'tell' : 'idle')}</div><div class="info"><div><h2>${c.name}</h2><p class="persona">Flat ${c.flat}. ${c.persona}</p></div><div class="power"><b>${c.power}</b>${c.does}</div><div class="prev"><span>${offer ? first : 'For example'}</span>${sample}</div><div class="go">${offer ? UI.btn('spread', 'Tell them!', 'primary') + UI.btn('close', 'Pick someone else') : UI.btn('close', 'Close', 'teal')}</div></div></div>`, onBack);
  },
  result(g, isBest) {
    const o = Engine.outcome(g.belief), R = {
      win: ['laugh', 'Mummy doesn’t believe a word!', '“Hai Ram, what nonsense! Come, beta, eat something.”', 1], suspicious: ['squint', 'Mummy is suspicious…', '“Interesting. Very interesting. Chiku, sit.”', 0], trouble: ['angry', 'You are in trouble!', '“CHIKUUUU! Come here. I am not angry. COME HERE.”', 0]
    }[o.key], next = o.key === 'win' && g.daily === null && g.level < 4;
    const crew = {}; g.log.forEach(l => { (crew[l.id] ??= { p: 0, d: 0 }); crew[l.id].p += l.points; crew[l.id].d += l.delta; });
    show(`<section class="result r-${o.key}">${o.key === 'win' ? Array.from({ length: 26 }, (_, i) => `<i class="conf" style="left:${(i * 37) % 100}%;background:${['#FFD447', '#FF665A', '#55418C', '#FFF5DE'][i % 4]};animation-duration:${4 + i % 5}s;animation-delay:-${i % 9}s"></i>`).join('') : ''}
      <div class="stage"><h1>${R[1]}</h1><p class="verdict">${R[2]}</p>${Art.mummy(R[0])}</div>
      <div class="report">${UI.stars(o.stars, true)}${isBest ? '<span class="newbest">New personal best!</span>' : ''}
      <div class="nums"><div><b>${g.score.toLocaleString('en-IN')}</b>absurdity</div><div><b>${g.belief}%</b>believable</div><div><b>×${Engine.mult(g.best)}</b>best combo</div></div>
      <div><p class="was">What happened: <span>${Engine.original(g)}</span></p><p class="was">What Mummy heard:</p><p class="fin">${UI.rumour(Engine.sentence(g))}</p></div>
      <div class="crew">${Object.entries(crew).map(([id, c]) => `<div>${UI.face(id, id === 'fact' ? 'idle' : 'laugh')}<b>${id === 'fact' ? '+' + c.d + '%' : c.p.toLocaleString('en-IN')}</b>${CAST[id].name}</div>`).join('')}</div>
      <div class="go">${next ? UI.btn('next', 'Next rumour', 'primary', 'play') + UI.btn('restart', 'Play again', 'yellow', 'redo') : UI.btn('restart', 'Play again', 'primary', 'redo')}${UI.btn('share', 'Share Mummy report', 'teal', 'people')}${UI.btn('menu', 'Main menu', '', 'home')}</div></div></section>`, g.level);
    Sound.play({ win: 'win', suspicious: 'meh', trouble: 'lose' }[o.key]);
  }
};
