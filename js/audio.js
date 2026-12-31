/* AUDIO: all sounds are synthesised, so there are no audio files to load. */
const Sound = (() => {
  let ac, bus, loop, step = 0; const on = { sfx: true, music: true };
  const boot = () => { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); bus = ac.createGain(); bus.gain.value = .5; bus.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); if (on.music && !loop) loop = setInterval(beat, 190); } catch (e) { } };
  const tone = (f, t = 0, d = .12, type = 'triangle', v = .3, to) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .008); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(bus); o.start(s); o.stop(s + d + .02); };
  /* soft tabla-and-pluck loop */
  const MEL = [0, , 4, , 7, , 9, 7, , 4, , 2, 4, , 0, , 0, , 4, , 7, , 12, 9, , 7, 9, 7, 4, , 2, ,], BASS = [1, 0, 0, 1, 0, 0, 1, 0];
  const beat = () => { if (document.hidden || !on.music) return; const i = step++ % 32, n = MEL[i]; if (n !== undefined) tone(392 * 2 ** (n / 12), 0, .16, 'triangle', .05); if (BASS[i % 8]) tone(150, 0, .16, 'sine', .13, 70); else if (i % 2) tone(520, 0, .035, 'sine', .035, 380); };
  const FX = {
    tap: () => tone(480, 0, .07, 'triangle', .25, 720), pop: () => tone(300, 0, .1, 'sine', .35, 900), hop: () => tone(500 + Math.random() * 260, 0, .06, 'sine', .2, 950),
    good: n => [0, 4, 7, 12].slice(0, 2 + Math.min(2, n || 0)).forEach((s, i) => tone(523 * 2 ** ((s + (n || 0)) / 12), i * .07, .16, 'square', .1)),
    bad: () => { tone(260, 0, .2, 'sawtooth', .13, 180); tone(200, .17, .32, 'sawtooth', .13, 110); }, whistle: () => { tone(1500, 0, .4, 'sine', .11, 2100); tone(1530, 0, .4, 'sine', .06, 2140); }, tick: () => tone(900, 0, .03, 'square', .05),
    win: () => [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => tone(523 * 2 ** (s / 12), i * .1, .24, 'square', .11)), meh: () => [0, -1, 0, -1, 6].forEach((s, i) => tone(330 * 2 ** (s / 12), i * .16, .2, 'triangle', .25)),
    lose: () => [0, -1, -2, -3].forEach((s, i) => tone(311 * 2 ** (s / 12), i * .3, i === 3 ? .9 : .28, 'sawtooth', .13))
  };
  return { on, boot, play: (n, x) => { if (on.sfx) { boot(); FX[n]?.(x); } }, music: v => { on.music = v; if (v) boot(); else { clearInterval(loop); loop = null; } } };
})();
