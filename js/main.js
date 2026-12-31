/* MAIN: one click handler, keyboard, and hash links (#menu #modes #how #cast #play #result-win ...). */
{
  $('#skyline').innerHTML = Art.skyline();
  const go = h => { if (location.hash !== '#' + h) history.replaceState(null, '', '#' + h); };
  const A = {
    menu() { Game.stop(); go('menu'); Screens.menu(); }, modes() { Game.stop(); go('modes'); Screens.modes(); }, how() { go('how'); Screens.how(); }, cast() { go('cast'); Screens.cast(); },
    options() { Screens.options(); }, 'options-over'() { Screens.options(true); }, 'how-over'() { Screens.how(true); }, close() { Modal.close(); }, pause() { Screens.pause(); },
    level(b) { go('play'); Game.start({ level: +b.dataset.n }); }, daily() { go('play'); Game.start({ daily: true }); }, restart() { go('play'); Game.restart(); }, next() { go('play'); Game.next(); },
    pick(b) { Game.pick(+b.dataset.n); }, spread() { Game.confirmPick(); },
    who(b) { const id = b.dataset.id; if (Game.live && Game.pickById(id)) return; if (CAST[id]) return Screens.reveal(id); b.classList.remove('jolt'); void b.offsetWidth; b.classList.add('jolt'); setTimeout(() => b.classList.remove('jolt'), 600); if (Game.live) Game.say(id, id === 'mummy' ? 'Why is everyone whispering?' : EXTRAS[id][1]); },
    async share() {
      const g = Game.state;
      if (!g) return;
      const heard = Engine.sentence(g).map(part => part[0]).join('');
      const result = Engine.outcome(g.belief);
      const text = `DON'T TELL MUMMY! 🏢\nMummy heard: ${heard}\nVerdict: ${result.key.toUpperCase()}\nAbsurdity score: ${g.score.toLocaleString('en-IN')}\nCan you make the rumour even more ridiculous?`;
      try {
        if (navigator.share) await navigator.share({ title: "Don't Tell Mummy!", text });
        else { await navigator.clipboard.writeText(text); toast('gossip', 'Your Mummy report is copied. Send it to your friends!'); }
      } catch (err) {
        if (err.name !== 'AbortError') toast('fact', 'Sharing is unavailable in this browser.');
      }
    },
    sound() { Store.sfx = !Store.sfx; Store.music = Store.sfx; Store.save(); Sound.on.sfx = Store.sfx; Sound.music(Store.music); $$('[data-act=sound]').forEach(b => b.outerHTML = UI.soundBtn()); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; Sound.boot(); if (b.dataset.act !== 'pick') Sound.play('tap'); A[b.dataset.act]?.(b); });
  document.addEventListener('change', e => { const k = e.target.dataset?.set; if (!k) return; Store[k] = e.target.checked; Store.save(); if (k === 'sfx') Sound.on.sfx = Store.sfx; if (k === 'music') Sound.music(Store.music); if (k === 'intros' && Store.intros) { Store.met = []; Store.save(); } $$('[data-act=sound]').forEach(b => b.outerHTML = UI.soundBtn()); Sound.play('tap'); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (Modal.up) Modal.close(); else if (Game.live) Screens.pause(); }
    if (e.key === 'Tab' && Modal.up) { const f = $$('#modal button,#modal input'), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
    if (Game.live && !Modal.up && '123'.includes(e.key)) Game.pick(+e.key - 1);
  });
  const route = () => { const h = location.hash.slice(1); Game.stop(); ({ modes: Screens.modes, how: () => Screens.how(), cast: Screens.cast, play: () => Game.start({ level: 0 }), 'result-win': () => Game.sample('win'), 'result-suspicious': () => Game.sample('suspicious'), 'result-trouble': () => Game.sample('trouble') }[h] || Screens.menu)(); };
  addEventListener('hashchange', route); route();
}
