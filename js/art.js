/* ART: every character is drawn here as SVG from one shared rig.
   portrait(id, mood) -> <svg>. Moods: idle, hear, tell, laugh. Mummy has her own set. */
const Art = (() => {
  const INK = '#29243A';
  let uid = 0;
  const el = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
  const line = (d, w = 4, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  const dot = (x, y, r, f, x2 = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
  const oval = (x, y, a, b, f, x2 = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${x2}/>`;
  const NS = 'stroke="none"';

  /* ---------- body parts ---------- */
  const headPath = (w, h, j = .62, cy = 88) =>
    `M${100 - w},${cy - 8} C${100 - w},${cy - h * 1.28} ${100 + w},${cy - h * 1.28} ${100 + w},${cy - 8} C${100 + w},${cy + h * .55} ${100 + w * j},${cy + h} 100,${cy + h} C${100 - w * j},${cy + h} ${100 - w},${cy + h * .55} ${100 - w},${cy - 8}Z`;
  const head = (c) => {
    const id = 'h' + (++uid), p = headPath(c.w, c.h, c.j);
    const ears = c.noEars ? '' : oval(100 - c.w, 90, 8, 11, c.skin) + oval(100 + c.w, 90, 8, 11, c.skin);
    return `${ears}<clipPath id="${id}"><path d="${p}"/></clipPath>${el(p, c.skin)}
      <g clip-path="url(#${id})" stroke="none">${el(`M${100 + c.w * .42},20 C${100 + c.w * .95},70 ${100 + c.w * .8},120 80,140 L160,150 L160,20Z`, INK, 'opacity=".13"')}
      ${oval(100 - c.w * .62, 104, 10, 7, '#FF665A', 'opacity=".45"')}${oval(100 + c.w * .62, 104, 10, 7, '#FF665A', 'opacity=".45"')}</g>
      <path d="${p}" fill="none"/>`;
  };
  const torso = (f, w = 62) => el(`M${100 - w},212 C${100 - w},166 ${100 - w * .6},152 82,146 L118,146 C${100 + w * .6},152 ${100 + w},166 ${100 + w},212Z`, f);
  const neck = (s) => el('M86,118 L86,150 Q100,164 114,150 L114,118Z', s) + el('M87,128 Q100,140 113,128 L113,138 Q100,148 87,138Z', INK, NS + ' opacity=".18"');
  const hand = (x, y, r, s, k = 1) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${k},${Math.abs(k)})">${el('M-13,18 C-18,4 -17,-6 -13,-9 C-14,-22 -5,-23 -4,-12 C-4,-26 6,-26 6,-12 C8,-22 16,-19 14,-7 C20,-9 24,0 17,7 C15,14 12,19 8,21Z', s)}</g>`;
  const arm = (d, f, w = 22) => line(d, w + 8) + line(d, w, f);

  /* ---------- faces ---------- */
  const eyes = (t, gap = 17, y = 84, r = 11) => {
    const L = 100 - gap, R = 100 + gap;
    const ball = (x, dx, dy, rr = r, p = 5) => dot(x, y, rr, '#fff') + dot(x + dx, y + dy, p, INK, NS) + dot(x + dx - 1.6, y + dy - 2, 1.7, '#fff', NS);
    switch (t) {
      case 'wide': return ball(L, 0, 0, r + 3, 4) + ball(R, 0, 0, r + 3, 4);
      case 'side': return ball(L, 5, 0) + ball(R, 5, 0);
      case 'sideL': return ball(L, -5, 0) + ball(R, -5, 0);
      case 'up': return ball(L, 1, -5) + ball(R, 1, -5);
      case 'happy': return line(`M${L - 10},${y + 3} Q${L},${y - 12} ${L + 10},${y + 3}`, 5) + line(`M${R - 10},${y + 3} Q${R},${y - 12} ${R + 10},${y + 3}`, 5);
      case 'shut': return line(`M${L - 10},${y - 1} Q${L},${y + 9} ${L + 10},${y - 1}`, 5) + line(`M${R - 10},${y - 1} Q${R},${y + 9} ${R + 10},${y - 1}`, 5);
      case 'wink': return ball(L, 2, 0) + line(`M${R - 10},${y - 1} Q${R},${y + 9} ${R + 10},${y - 1}`, 5);
      case 'squint': return [L, R].map(x => el(`M${x - 12},${y} Q${x},${y - 8} ${x + 12},${y} Q${x},${y + 8} ${x - 12},${y}Z`, '#fff') + dot(x + 4, y, 4, INK, NS)).join('');
      case 'stern': return [L, R].map((x, i) => dot(x, y, r, '#fff') + dot(x, y + 2, 5, INK, NS) + el(`M${x - 13},${y - 13} L${x + 13},${y - 13} L${x + 13},${y - (i ? 7 : 1)} L${x - 13},${y - (i ? 1 : 7)}Z`, 'var(--sk)', NS) + line(`M${x - 11},${y - (i ? 1 : 7)} L${x + 11},${y - (i ? 7 : 1)}`)).join('');
      default: return ball(L, 0, 0) + ball(R, 0, 0);
    }
  };
  const brows = (t, y = 66, c = INK, w = 5.5, gap = 17) => {
    const m = { up: [0, -6, -6, 0], flat: [0, 0, 0, 0], angry: [-5, 5, 5, -5], sad: [5, -5, -5, 5], one: [3, 5, -11, -6], arch: [2, -5, -5, 2] }[t] || [0, -3, -3, 0];
    const L = 100 - gap, R = 100 + gap;
    return line(`M${L - 11},${y + m[0]} Q${L},${y + (m[0] + m[1]) / 2 - 6} ${L + 10},${y + m[1]}`, w, c) + line(`M${R - 10},${y + m[2]} Q${R},${y + (m[2] + m[3]) / 2 - 6} ${R + 11},${y + m[3]}`, w, c);
  };
  const mouth = (t, y = 114) => ({
    smile: line(`M84,${y - 2} Q100,${y + 13} 116,${y - 2}`, 4.5),
    grin: el(`M80,${y - 5} Q100,${y + 1} 120,${y - 5} Q117,${y + 16} 100,${y + 16} Q83,${y + 16} 80,${y - 5}Z`, '#fff') + line(`M82,${y + 4} Q100,${y + 9} 118,${y + 4}`, 2.5),
    laugh: el(`M77,${y - 7} Q100,${y - 2} 123,${y - 7} Q121,${y + 20} 100,${y + 20} Q79,${y + 20} 77,${y - 7}Z`, '#7A1F3D') + el(`M82,${y - 5} Q100,${y - 1} 118,${y - 5} L116,${y + 1} Q100,${y + 5} 84,${y + 1}Z`, '#fff', NS) + oval(100, y + 14, 11, 5, '#FF8A80', NS),
    gasp: oval(100, y + 4, 11, 14, '#7A1F3D') + oval(100, y + 12, 6, 4, '#FF8A80', NS),
    o: oval(100, y + 1, 7, 8, '#7A1F3D'),
    flat: line(`M87,${y} L113,${y}`, 4.5),
    smirk: line(`M85,${y + 1} Q104,${y + 8} 117,${y - 7}`, 4.5),
    frown: line(`M84,${y + 7} Q100,${y - 7} 116,${y + 7}`, 4.5),
    whisper: el(`M92,${y - 3} Q112,${y - 9} 118,${y} Q112,${y + 11} 92,${y + 5}Z`, '#7A1F3D'),
    shout: el(`M78,${y - 6} Q100,${y - 14} 122,${y - 6} Q126,${y + 18} 100,${y + 18} Q74,${y + 18} 78,${y - 6}Z`, '#7A1F3D') + el(`M83,${y - 6} Q100,${y - 11} 117,${y - 6} L115,${y} L85,${y}Z`, '#fff', NS) + el(`M86,${y + 13} L114,${y + 13} L110,${y + 17} L90,${y + 17}Z`, '#fff', NS),
    chew: el(`M88,${y - 3} Q100,${y + 9} 112,${y - 3} Q106,${y + 7} 100,${y + 7} Q93,${y + 7} 88,${y - 3}Z`, '#7A1F3D') + oval(120, y - 4, 9, 8, '#FF665A', NS + ' opacity=".35"')
  }[t] || '');
  const nose = (t, s) => ({
    round: el('M92,99 Q92,90 100,88 Q109,90 109,99 Q100,107 92,99Z', s), long: el('M96,82 Q88,103 94,106 Q104,110 108,102', s),
    hook: line('M101,82 Q111,98 105,104 Q98,107 94,102'), small: line('M95,101 Q101,106 106,100')
  }[t]);
  const lashes = (gap = 17, y = 84) => line(`M${100 - gap - 11},${y - 5} l-7,-5 M${100 - gap - 7},${y - 10} l-5,-7 M${100 + gap + 11},${y - 5} l7,-5 M${100 + gap + 7},${y - 10} l5,-7`, 3);
  const bindi = (f = '#E3263B', r = 5) => dot(100, 62, r, f, 'stroke-width="2"');
  const jhumka = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})">${dot(0, 0, 5, '#FFD447')}${el('M-10,18 Q-10,5 0,5 Q10,5 10,18Z', '#FFD447')}${[-7, 0, 7].map(d => dot(d, 22, 3, '#FF665A', 'stroke-width="2"')).join('')}</g>`;
  const star = (x, y, r, f) => { let p = ''; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, q = i % 2 ? r * .45 : r; p += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ',' + (y + q * Math.sin(a)).toFixed(1); } return el(p + 'Z', f, 'stroke-width="3"'); };

  /* mood overrides: neighbour keeps own look, face changes */
  const MOOD = {
    hear: { eyes: 'wide', mouth: 'gasp', brows: 'up' },
    tell: { eyes: 'side', mouth: 'whisper', brows: 'one' },
    laugh: { eyes: 'happy', mouth: 'laugh', brows: 'up' }
  };

  /* ---------- the cast ---------- */
  const C = {
    drama: { skin: '#D9925F', w: 40, h: 43, f: { eyes: 'up', mouth: 'gasp', brows: 'sad' }, nose: 'small',
      back: () => dot(100, 26, 25, '#2B1B2E') + [0, 1, 2, 3, 4, 5, 6].map(i => dot(77 + i * 7.7, 40 - Math.sin(i / 6 * Math.PI) * 9 + 6, 6, '#fff', 'stroke-width="2.5"')).join('') + oval(100, 78, 48, 50, '#2B1B2E'),
      body: () => torso('#E8207F', 66) + neck('#D9925F') + el('M64,157 Q96,190 150,208 L166,208 Q164,176 140,158 L118,147 Q104,166 82,148Z', '#FF5CA8') + line('M66,160 Q98,192 146,210', 7, '#FFD447') + line('M80,152 Q100,178 122,150', 5, '#FFD447'),
      hair: () => el('M59,84 Q58,42 100,42 Q142,42 141,84 Q132,58 100,52 Q68,58 59,84Z', '#2B1B2E') + line('M100,44 L100,52', 4, '#E3263B'),
      top: () => bindi('#E3263B', 6.5) + lashes() + jhumka(58, 104, 1.05) + jhumka(142, 104, 1.05) + arm('M176,212 Q186,150 158,84', '#D9925F', 17) + line('M171,146 l18,3 M171,154 l17,3 M170,162 l17,2', 5, '#FFD447') + hand(148, 60, -52, '#D9925F', 1.1) },
    travel: { skin: '#C77F4F', w: 38, h: 43, f: { eyes: 'none', mouth: 'grin', brows: 'none' }, nose: 'small',
      back: () => el('M56,70 Q44,150 62,164 L90,150 L110,150 L138,164 Q156,150 144,70Z', '#5A2B22'),
      body: () => torso('#35C9B5', 62) + neck('#C77F4F') + el('M76,146 Q100,176 124,146 L132,156 Q102,192 68,156Z', '#FF665A') + el('M112,166 L136,206 L118,212 L100,172Z', '#FF665A') + [[84, 160], [100, 168], [116, 160], [118, 190]].map(p => dot(...p, 3, '#FFD447', NS)).join(''),
      hair: () => el('M60,82 Q60,52 100,50 Q140,52 140,82 Q124,66 98,66 Q76,66 60,82Z', '#5A2B22'),
      top: () => el('M26,58 Q100,22 174,58 Q170,74 100,64 Q30,74 26,58Z', '#FFD447') + el('M62,50 Q64,8 100,8 Q136,8 138,50 Q100,38 62,50Z', '#FFD447') + el('M62,50 Q100,36 138,50 L138,40 Q100,27 62,40Z', '#FF665A') + dot(128, 38, 9, '#fff') + dot(128, 38, 3.5, '#FF665A', NS) +
        el('M60,78 Q82,72 97,79 Q97,104 78,104 Q60,103 60,78Z', '#55418C') + el('M140,78 Q118,72 103,79 Q103,104 122,104 Q140,103 140,78Z', '#55418C') + line('M96,82 Q100,78 104,82') + line('M68,84 l10,0 M112,84 l10,0', 4, '#B9A8F0') +
        el('M10,160 Q10,150 20,150 L62,150 Q72,150 72,160 L72,212 L10,212Z', '#FF8E3C') + line('M28,150 Q28,136 41,136 Q54,136 54,150', 6) + line('M10,172 L72,172', 3) + dot(26, 190, 9, '#fff', 'stroke-width="2.5"') + star(26, 190, 6, '#55418C') + `<rect x="42" y="180" width="24" height="15" rx="3" fill="#35C9B5" stroke-width="2.5" transform="rotate(-9 54 188)"/>` },
    filmy: { skin: '#E8AB78', w: 37, h: 44, f: { eyes: 'wink', mouth: 'smirk', brows: 'one' }, nose: 'small',
      back: () => el('M64,46 Q30,60 40,110 Q26,122 8,116 Q12,142 40,142 Q30,164 12,164 Q36,190 72,168 L132,160 Q152,140 142,70 Q140,30 100,30 Q76,30 64,46Z', '#4A1E3A') + line('M52,76 Q46,110 30,128 M60,120 Q56,146 38,158', 3, '#8A3B66'),
      body: () => torso('#55418C', 58) + neck('#E8AB78') + el('M80,147 Q100,186 120,147 L132,152 Q104,206 68,152Z', '#FFD447') + [[62, 180], [80, 194], [122, 192], [140, 178]].map(p => star(...p, 7, '#FFD447')).join('') + line('M82,148 Q100,166 118,148', 5, '#FF665A') + dot(100, 160, 5, '#FF665A'),
      hair: () => el('M63,88 Q58,44 104,42 Q142,46 138,92 Q136,64 112,54 Q88,72 63,88Z', '#4A1E3A'),
      top: () => lashes() + el('M126,50 Q120,40 128,34 Q138,28 146,36 Q154,46 144,54 Q134,60 126,50Z', '#FF665A') + line('M130,46 Q138,50 142,40 Q136,36 134,42', 2.5) + line('M66,62 Q82,54 98,52', 3, '#FFD447') + dot(100, 58, 5, '#FFD447') +
        jhumka(138, 102, .85) + arm('M170,212 Q190,168 172,122', '#55418C', 18) + hand(171, 100, 14, '#E8AB78', 1.05) + star(188, 60, 8, '#FFF5DE') + star(24, 40, 9, '#FFD447') + star(178, 28, 6, '#FFD447') },
    foodie: { skin: '#C07A48', w: 47, h: 44, j: .85, f: { eyes: 'side', mouth: 'chew', brows: 'arch' }, nose: 'round',
      back: () => '', body: () => torso('#FFD447', 82) + neck('#C07A48') + el('M82,146 L100,170 L118,146 L122,152 L104,182 L104,212 L96,212 L96,182 L78,152Z', '#FFF5DE') + [190, 203].map(y => dot(100, y, 2.6, INK, NS)).join('') + el('M46,176 q8,-9 13,2 q-5,9 -13,-2Z', '#FF8E3C', NS),
      hair: () => el('M52,80 Q46,58 60,50 Q58,66 60,78Z', '#3B2A2A') + el('M148,80 Q154,58 140,50 Q142,66 140,78Z', '#3B2A2A') + line('M88,38 Q98,28 108,40 M96,38 Q106,30 116,42', 3) + line('M70,58 Q76,50 86,48', 5, '#fff'),
      top: () => el('M100,104 Q84,98 70,110 Q62,116 56,108 Q60,126 80,120 Q94,118 100,112 Q106,118 120,120 Q140,126 144,108 Q138,116 130,110 Q116,98 100,104Z', '#3B2A2A') +
        arm('M22,212 Q18,186 34,166', '#FFD447', 24) + el('M8,152 L38,100 L70,146 Q40,164 8,152Z', '#E9A23B') + line('M20,146 Q36,152 58,144 M34,112 l4,8 M42,122 l5,8 M28,126 l5,6', 3, '#A8631B') + hand(40, 162, -4, '#C07A48', 1.1) +
        oval(162, 184, 36, 11, '#fff') + oval(162, 181, 26, 6, '#35C9B5', 'stroke-width="2.5"') + [[148, 172], [166, 170], [178, 176]].map(p => dot(...p, 10, '#B8651F')).join('') + hand(160, 200, 84, '#C07A48', 1) },
    gossip: { skin: '#B36B3E', w: 36, h: 45, f: { eyes: 'side', mouth: 'whisper', brows: 'up' }, nose: 'long',
      back: () => '', body: () => torso('#FF665A', 58) + neck('#B36B3E') + el('M82,146 L100,172 L118,146 L130,152 L108,184 L100,176 L92,184 L70,152Z', '#FFF5DE') + [[62, 178], [78, 198], [124, 196], [140, 176], [58, 202]].map((p, i) => i % 2 ? star(...p, 7, '#FFD447') : dot(...p, 5, '#35C9B5', 'stroke-width="3"')).join(''),
      hair: () => el('M62,84 Q56,52 72,46 Q100,36 128,44 Q146,50 138,86 Q136,66 126,60 Q96,66 74,58 Q66,66 62,84Z', '#1F1A2B'),
      top: () => `<g transform="rotate(-7 100 34)">` + el('M60,48 L54,8 L76,26 L88,2 L102,24 L118,2 L126,26 L148,8 L140,48 Q100,38 60,48Z', '#FFF5DE') + line('M64,36 L82,34 M92,32 L106,32 M116,33 L134,35 M70,26 l8,2 M120,24 l10,-2 M96,24 l8,0', 2.5, '#8D86A3') + `</g>` +
        line('M90,104 Q100,99 110,104', 4) + arm('M178,212 Q184,168 154,134', '#FF665A', 20) + hand(138, 116, -28, '#B36B3E', 1.15) + line('M152,82 q8,4 6,12 M164,74 q12,8 8,24', 4, '#55418C') +
        arm('M26,212 Q14,186 26,170', '#FF665A', 20) + `<rect x="14" y="118" width="30" height="50" rx="6" fill="#55418C" transform="rotate(-8 29 143)"/><rect x="19" y="124" width="20" height="34" rx="2" fill="#35C9B5" stroke-width="2" transform="rotate(-8 29 143)"/>` + hand(32, 166, 10, '#B36B3E', .95) },
    science: { skin: '#E0A070', w: 36, h: 46, f: { eyes: 'wide', mouth: 'grin', brows: 'one' }, nose: 'long',
      back: () => el('M62,100 Q34,110 42,86 Q18,82 34,64 Q18,44 44,42 Q40,14 68,24 Q80,0 100,18 Q122,0 132,24 Q160,14 156,42 Q182,44 166,64 Q182,82 158,86 Q166,110 138,100Z', '#F2F0FA'),
      body: () => torso('#fff', 62) + neck('#E0A070') + el('M80,147 L100,196 L120,147 L112,143 L88,143Z', '#35C9B5') + el('M80,147 L66,160 L82,182 L100,206 L118,182 L134,160 L120,147 L100,192Z', '#fff') + line('M124,188 l20,0 l0,18', 3) + line('M130,188 l0,-9 M138,188 l0,-7', 4, '#FF665A'),
      hair: () => el('M66,62 Q74,44 86,52 Q98,40 108,50 Q124,42 134,62 Q118,54 100,56 Q80,54 66,62Z', '#F2F0FA'), browC: '#CFCADF',
      top: () => dot(82, 84, 18, '#35C9B5', 'fill-opacity=".22" stroke-width="5"') + dot(120, 84, 18, '#35C9B5', 'fill-opacity=".22" stroke-width="5"') + line('M70,76 l8,-5 M108,76 l8,-5', 3, '#fff') + el('M84,106 Q92,98 100,105 Q108,98 118,106 Q108,113 100,109 Q92,113 84,106Z', '#F2F0FA', 'stroke-width="3"') +
        arm('M176,212 Q184,188 170,168', '#fff', 22) + `<g transform="rotate(12 170 130)">` + el('M160,92 L180,92 L180,150 Q180,162 170,162 Q160,162 160,150Z', '#fff') + el('M160,120 L180,116 L180,150 Q180,162 170,162 Q160,162 160,150Z', '#7BE04A', 'stroke-width="3"') + el('M156,86 L184,86 L184,94 L156,94Z', '#fff') + `</g>` + hand(168, 156, 0, '#E0A070', 1) + dot(184, 70, 8, '#7BE04A') + dot(172, 52, 5, '#7BE04A') + dot(188, 40, 6, '#7BE04A') },
    headphones: { skin: '#A8653C', w: 42, h: 43, j: .75, noEars: true, f: { eyes: 'shut', mouth: 'smile', brows: 'arch' }, nose: 'round',
      back: () => '', body: () => torso('#55418C', 70) + neck('#A8653C') + el('M80,147 L100,160 L120,147 L128,152 L104,176 L104,212 L96,212 L96,176 L72,152Z', '#FFD447') + line('M46,168 Q40,190 42,212 M154,168 Q160,190 158,212', 6, '#35C9B5'),
      hair: () => el('M57,84 Q52,40 100,40 Q148,40 143,84 Q138,64 126,58 L112,64 L98,56 L84,64 L72,58 Q62,66 57,84Z', '#2A1F2D'),
      top: () => [[82, 122], [90, 128], [100, 130], [110, 128], [118, 122]].map(p => dot(...p, 1.6, INK, NS)).join('') + line('M46,82 Q44,20 100,20 Q156,20 154,82', 20) + line('M46,82 Q44,20 100,20 Q156,20 154,82', 12, '#35C9B5') +
        `<rect x="24" y="64" width="34" height="54" rx="15" fill="#FF665A"/><rect x="142" y="64" width="34" height="54" rx="15" fill="#FF665A"/>` + line('M34,76 L34,100 M166,76 L166,100', 5, '#FFF5DE') +
        [[16, 36, '#FFD447'], [178, 30, '#FFF5DE']].map(([x, y, c]) => line(`M${x},${y} l0,-20 l14,-4 l0,20`, 4) + oval(x - 4, y + 1, 6, 5, c) + oval(x + 10, y - 3, 6, 5, c)).join('') },
    fact: { skin: '#CE8D5C', w: 38, h: 46, j: .72, f: { eyes: 'stern', mouth: 'frown', brows: 'angry' }, nose: 'hook',
      back: () => '', body: () => torso('#fff', 62) + neck('#CE8D5C') + el('M66,152 L100,188 L134,152 Q160,166 160,212 L40,212 Q40,166 66,152Z', '#6E8B3D') + el('M94,158 L106,158 L110,188 L100,198 L90,188Z', '#E3263B') + line('M48,196 l12,8 l12,-8 l12,8 l12,-8 l12,8 l12,-8 l12,8 l12,-8 l8,6', 4, '#FFD447'),
      hair: () => el('M60,86 Q54,46 78,42 Q120,30 138,52 Q146,64 140,86 Q138,66 128,60 Q100,62 76,54 Q66,66 60,86Z', '#7C7788') + line('M78,46 Q100,56 128,54', 3, '#A9A4B5'), browC: '#5B5668',
      top: () => `<rect x="64" y="72" width="32" height="26" rx="6" fill="#fff" fill-opacity=".25" stroke-width="6"/><rect x="104" y="72" width="32" height="26" rx="6" fill="#fff" fill-opacity=".25" stroke-width="6"/>` + line('M96,82 L104,82', 6) + el('M84,108 Q100,98 116,108 L118,114 Q100,106 82,114Z', '#5B5668', 'stroke-width="3"') +
        el('M20,158 L100,168 L180,158 L180,216 L20,216Z', '#FFF5DE') + line('M100,168 L100,212', 3) + `<g stroke="none"><rect x="30" y="170" width="58" height="10" rx="2" fill="${INK}" transform="rotate(5 60 175)"/><rect x="112" y="172" width="26" height="22" rx="2" fill="#35C9B5" transform="rotate(-5 125 182)"/></g>` + line('M32,190 l56,6 M32,200 l56,6 M146,176 l24,-3 M146,186 l24,-3 M114,206 l56,-6', 3, '#A79F92') + hand(20, 176, 78, '#CE8D5C', .85) + hand(180, 176, -78, '#CE8D5C', -.85) },

    /* the other twelve neighbours */
    dadi: { skin: '#D79A6B', w: 37, h: 40, f: { eyes: 'happy', mouth: 'smile', brows: 'arch' }, nose: 'round', browC: '#D8D3E3',
      back: () => dot(100, 30, 19, '#EDEAF5') + oval(100, 78, 45, 46, '#EDEAF5'), body: () => torso('#FFF5DE', 60) + neck('#D79A6B') + el('M62,158 Q100,190 158,212 L162,212 Q160,170 128,150 Q104,170 80,148Z', '#B9A8F0'),
      hair: () => el('M61,84 Q58,44 100,44 Q142,44 139,84 Q128,58 100,54 Q72,58 61,84Z', '#EDEAF5'), top: () => dot(82, 86, 14, '#fff', 'fill-opacity=".2"') + dot(118, 86, 14, '#fff', 'fill-opacity=".2"') + line('M78,122 q4,2 5,5 M122,122 q-4,2 -5,5', 2.5) + dot(148, 184, 20, '#FF665A') + line('M134,178 q14,-8 28,2 M134,188 q14,8 28,-4', 3) + line('M120,150 L160,200 M176,150 L138,202', 5, '#FFD447') },
    chintu: { skin: '#C98452', w: 40, h: 40, f: { eyes: 'open', mouth: 'grin', brows: 'up' }, nose: 'small', back: () => '', body: () => torso('#35C9B5', 48) + neck('#C98452') + line('M66,168 L134,168 M60,186 L140,186', 7, '#fff'),
      hair: () => el('M59,82 Q48,42 74,46 Q74,26 92,40 Q104,22 114,40 Q134,28 130,48 Q152,48 141,82 Q134,62 100,60 Q66,62 59,82Z', '#2B1B2E'), top: () => el('M150,212 L164,120 Q172,108 184,114 L190,212Z', '#E9B45C') + line('M170,114 L172,76', 11) + line('M170,112 L172,78', 5, '#FF665A') + el('M70,104 l12,-5 l2,6 l-12,5Z', '#FFF5DE', 'stroke-width="2.5"') },
    baby: { skin: '#E3A878', w: 46, h: 42, j: .9, f: { eyes: 'wide', mouth: 'none', brows: 'arch' }, nose: 'small', back: () => '', body: () => torso('#FFD447', 48) + el('M70,148 Q100,176 130,148 L134,160 Q100,196 66,160Z', '#fff') + dot(100, 172, 5, '#FF665A', NS),
      hair: () => line('M100,38 Q96,18 110,14 Q118,18 110,24', 5), top: () => oval(100, 116, 17, 11, '#35C9B5') + dot(100, 116, 6, '#FFD447') },
    parrot: { raw: () => line('M100,-10 L100,16', 5) + el('M36,200 L36,86 Q36,16 100,16 Q164,16 164,86 L164,200Z', '#FFF5DE', 'fill-opacity=".35"') + el('M64,186 Q50,96 98,72 Q146,80 142,150 Q138,178 122,190Z', '#4FBF3A') + el('M110,112 Q146,120 138,168 Q112,160 110,112Z', '#2F9630') + dot(94, 90, 32, '#4FBF3A') + line('M70,110 Q94,126 120,108', 6, '#E3263B') + dot(98, 82, 11, '#fff') + dot(95, 82, 5, INK, NS) + el('M74,84 Q48,86 60,114 Q70,108 80,102Z', '#E3263B') + line('M60,24 L60,200 M80,17 L80,60 M120,17 L120,66 M142,30 L142,200', 3) + line('M46,188 L154,188', 8, '#A8631B') },
    cat: { raw: () => el('M44,212 Q42,140 100,138 Q158,140 156,212Z', '#FF9F45') + el('M54,92 L50,36 L84,58 Q100,54 116,58 L150,36 L146,92 Q148,140 100,140 Q52,140 54,92Z', '#FF9F45') + el('M58,60 L57,48 L68,56Z M142,60 L143,48 L132,56Z', '#FF665A', NS) + line('M100,56 l0,14 M88,58 l2,11 M112,58 l-2,11', 5, '#C96A17') + [80, 120].map(x => el(`M${x - 13},90 Q${x},78 ${x + 13},90 Q${x},102 ${x - 13},90Z`, '#D8F06A') + oval(x + 3, 90, 3, 7, INK, NS)).join('') + line('M66,84 L94,86 M134,84 L106,86', 5) + el('M94,104 L106,104 L100,111Z', '#FF665A') + line('M100,111 Q92,122 84,116 M100,111 Q108,122 116,116') + line('M66,108 l-28,-5 M66,116 l-26,6 M134,108 l28,-5 M134,116 l26,6', 3) + line('M62,150 Q100,166 138,150', 8, '#35C9B5') + dot(100, 164, 8, '#FFD447') },
    dog: { raw: () => el('M44,212 Q42,146 100,142 Q158,146 156,212Z', '#E8C79A') + el('M60,70 Q62,34 100,34 Q138,34 140,70 Q146,136 100,140 Q54,136 60,70Z', '#E8C79A') + el('M64,50 Q34,46 32,96 Q36,116 52,106 Q62,84 64,50Z', '#8A5A34') + el('M136,50 Q166,46 168,96 Q164,116 148,106 Q138,84 136,50Z', '#8A5A34') + oval(100, 112, 28, 22, '#FFF5DE') + oval(100, 98, 11, 8, INK) + line('M100,106 L100,116 Q90,126 82,118 M100,116 Q110,126 118,118') + el('M94,122 Q94,144 102,144 Q111,142 108,121Z', '#FF665A') + el('M58,68 L98,70 Q96,92 78,92 Q60,90 58,68Z M142,68 L102,70 Q104,92 122,92 Q140,90 142,68Z', INK) + line('M68,74 l10,0 M112,74 l10,0', 4, '#8D86A3') + line('M62,156 Q100,172 138,156', 9, '#E3263B') + dot(100, 170, 8, '#FFD447') },
    gym: { skin: '#A8653C', w: 34, h: 44, j: .9, f: { eyes: 'open', mouth: 'grin', brows: 'angry' }, nose: 'long', back: () => '', body: () => el('M8,212 Q6,150 60,150 L82,144 L118,144 L140,150 Q194,150 192,212Z', '#A8653C') + neck('#A8653C') + el('M66,152 Q72,184 100,184 Q128,184 134,152 L146,156 L150,212 L50,212 L54,156Z', '#E3263B'),
      hair: () => el('M64,72 Q62,36 100,36 Q138,36 136,72 L128,62 L72,62Z', '#1F1A2B'), top: () => el('M64,58 L136,58 L136,69 L64,69Z', '#FFD447') + line('M150,96 L196,96', 9) + `<rect x="144" y="78" width="14" height="36" rx="5" fill="#8D86A3"/><rect x="186" y="78" width="14" height="36" rx="5" fill="#8D86A3"/>` + arm('M178,200 Q196,150 172,110', '#A8653C', 26) + hand(172, 102, 0, '#A8653C', 1) },
    guard: { skin: '#B87547', w: 38, h: 44, f: { eyes: 'side', mouth: 'none', brows: 'up' }, nose: 'round', back: () => '', body: () => torso('#4A78C9', 62) + neck('#B87547') + el('M82,146 L100,166 L118,146 L128,152 L102,180 L72,152Z', '#6C97E2') + star(136, 182, 9, '#FFD447') + line('M48,170 l16,-6 M152,170 l-16,-6', 6, '#FFD447'),
      hair: () => el('M62,82 L62,64 L72,60Z M138,82 L138,64 L128,60Z', '#EDEAF5'), top: () => el('M58,58 Q52,20 100,18 Q148,20 142,58 Q100,46 58,58Z', '#4A78C9') + el('M54,60 Q100,44 146,60 Q150,70 134,70 Q100,60 66,70 Q50,70 54,60Z', INK) + star(100, 36, 10, '#FFD447') + el('M100,107 Q78,100 66,114 Q82,122 100,114 Q118,122 134,114 Q122,100 100,107Z', '#EDEAF5') + oval(100, 124, 12, 8, '#FFD447') + el('M108,120 L128,117 L128,126 L110,128Z', '#FFD447') },
    yoga: { flip: true, skin: '#D9925F', w: 37, h: 43, f: { eyes: 'shut', mouth: 'smile', brows: 'arch' }, nose: 'small', back: () => el('M62,80 L62,20 Q100,-6 138,20 L138,80Z', '#2B1B2E'), body: () => torso('#7BD389', 52) + neck('#D9925F'), hair: () => el('M61,84 Q58,42 100,42 Q142,42 139,84 Q128,58 100,54 Q72,58 61,84Z', '#2B1B2E'), top: () => el('M62,58 Q100,40 138,58 L138,68 Q100,50 62,68Z', '#FF665A') + bindi('#55418C', 4) },
    mask: { skin: '#8FD36B', w: 41, h: 44, noEars: true, f: { eyes: 'none', mouth: 'flat', brows: 'none' }, nose: 'small', back: () => '', body: () => torso('#fff', 60) + neck('#D9925F') + line('M70,158 Q100,190 130,158', 6, '#B9A8F0'),
      hair: () => el('M56,82 Q34,20 100,12 Q166,20 144,82 Q140,54 100,52 Q60,54 56,82Z', '#FF8FC0') + line('M66,40 Q100,20 134,40 M60,58 Q80,36 130,26', 4, '#E8207F'), top: () => [82, 118].map(x => dot(x, 86, 15, '#D6F2A0') + dot(x, 86, 10, '#F1FFD9', 'stroke-width="2"') + [0, 1, 2, 3, 4].map(i => dot(x + 5 * Math.cos(i * 1.26), 86 + 5 * Math.sin(i * 1.26), 1.4, '#6E8B3D', NS)).join('')).join('') },
    sleepy: { skin: '#D79A6B', w: 41, h: 43, j: .8, f: { eyes: 'shut', mouth: 'o', brows: 'sad' }, nose: 'round', back: () => '', body: () => torso('#9CC9F5', 64) + neck('#D79A6B') + line('M58,170 L58,212 M78,158 L78,212 M122,158 L122,212 M142,170 L142,212', 4, '#fff'),
      hair: () => '', top: () => el('M56,66 Q60,18 108,18 Q160,22 172,78 Q158,62 142,62 Q100,48 56,66Z', '#55418C') + el('M54,62 Q100,42 146,62 L146,74 Q100,54 54,74Z', '#fff') + dot(172, 84, 10, '#fff') + line('M20,60 l16,0 l-16,18 l16,0 M8,28 l11,0 l-11,13 l11,0', 5) },
    tuition: { skin: '#B87547', w: 35, h: 46, f: { eyes: 'open', mouth: 'flat', brows: 'one' }, nose: 'long', back: () => '', body: () => torso('#FFF5DE', 58) + neck('#B87547') + el('M82,146 L100,164 L118,146 L128,154 L100,178 L72,154Z', '#fff') + `<rect x="120" y="180" width="26" height="22" fill="#FFF5DE"/>` + line('M126,182 l0,-10 M134,182 l0,-12', 5, '#E3263B'),
      hair: () => el('M64,78 Q56,42 100,40 Q144,42 136,78 L130,58 Q100,48 70,58Z', '#2B1B2E'), top: () => dot(82, 85, 15, '#fff', 'fill-opacity=".2"') + dot(118, 85, 15, '#fff', 'fill-opacity=".2"') + el('M16,150 L64,142 L72,204 L24,212Z', '#FF665A') + line('M30,162 l26,-4 M32,172 l26,-4', 4, '#fff') + hand(66, 180, 70, '#B87547', .9) },
    chiku: { skin: '#C98452', w: 43, h: 41, j: .8, f: { eyes: 'side', mouth: 'grin', brows: 'sad' }, nose: 'small', back: () => '', body: () => torso('#fff', 48) + neck('#C98452') + el('M82,146 L100,166 L118,146 L126,152 L100,180 L74,152Z', '#fff') + el('M95,166 L105,166 L110,206 L100,212 L90,206Z', '#E3263B') + line('M66,156 L62,212 M134,156 L138,212', 9, '#55418C'),
      hair: () => el('M56,84 Q48,38 100,38 Q152,38 144,84 Q136,62 116,58 Q80,66 56,84Z', '#2B1B2E') + line('M104,40 Q100,22 116,20', 5), top: () => el('M138,72 q8,12 0,16 q-8,-4 0,-16Z', '#8FD8F5', 'stroke-width="2.5"') }
  };

  const wrap = (inner, vb = '0 0 200 200', cls = '', skin = '#fff') =>
    `<svg xmlns="http://www.w3.org/2000/svg" class="ch ${cls}" viewBox="${vb}" preserveAspectRatio="xMidYMax meet" aria-hidden="true" style="--sk:${skin}"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;

  function portrait(id, mood = 'idle') {
    if (id === 'mummy') return mummy(mood);
    const c = C[id];
    if (c.raw) return wrap(c.raw());
    const m = { ...c.f, ...(MOOD[mood] || {}) };
    if (c.f.eyes === 'none') m.eyes = 'none';
    if (c.f.brows === 'none') m.brows = 'none';
    if (c.f.mouth === 'none') m.mouth = 'none';
    if (id === 'fact' && mood !== 'idle') { m.eyes = 'open'; m.mouth = mood === 'laugh' ? 'flat' : 'frown'; }
    if (id === 'mask' && mood === 'hear') m.mouth = 'gasp';
    const g = c.back() + c.body() + head(c) + (m.eyes === 'none' ? '' : eyes(m.eyes)) + (m.brows === 'none' ? '' : brows(m.brows, 66, c.browC || INK)) +
      mouth(m.mouth, ['foodie', 'science', 'guard', 'fact'].includes(id) ? 122 : 114) + nose(c.nose, c.skin) + c.hair() + c.top();
    return wrap(c.flip ? `<g transform="translate(0,196) scale(1,-1)">${g}</g>` : g, '0 0 200 200', '', c.skin);
  }

  /* ---------- Mummy ---------- */
  const MS = '#D28B57';
  function mummy(mood = 'calm') {
    const F = {
      calm: ['open', 'smile', 'arch'], side: ['side', 'flat', 'one'], squint: ['squint', 'smirk', 'one'], glare: ['stern', 'flat', 'angry'],
      angry: ['stern', 'shout', 'angry'], laugh: ['happy', 'laugh', 'up'], shock: ['wide', 'gasp', 'up']
    }[mood] || ['open', 'smile', 'arch'];
    const c = { skin: MS, w: 43, h: 45, j: .72 }, H = '#33222F';
    const back = dot(100, 24, 22, H) + line('M84,18 Q100,30 116,18', 3, '#8D7F95') + [0, 1, 2, 3, 4].map(i => dot(82 + i * 9, 40 - Math.sin(i / 4 * Math.PI) * 4, 5.5, '#FF8E3C', 'stroke-width="2.5"')).join('') + oval(100, 78, 50, 50, H);
    const body = torso('#FF665A', 72) + neck(MS) + el('M60,158 Q92,194 140,212 L172,212 Q172,172 142,157 L118,147 Q104,168 82,148Z', '#1FA893') + line('M61,161 Q94,196 134,213', 9, '#FFD447') + line('M61,161 Q94,196 134,213', 3, '#E3263B') + [[128, 176], [146, 190], [142, 168], [124, 194], [160, 206]].map(p => dot(...p, 3.2, '#FFD447', NS)).join('') +
      line('M80,150 Q100,186 120,150', 4, INK) + [0, 1, 2, 3, 4].map(i => dot(84 + i * 8, 158 + Math.sin(i / 4 * Math.PI) * 11, 3, '#FFD447', 'stroke-width="2"')).join('');
    const hair = el('M56,88 Q52,40 100,40 Q148,40 144,88 Q136,58 100,52 Q64,58 56,88Z', H) + line('M100,42 L100,53', 5, '#E3263B') + line('M114,46 Q132,54 138,72 M122,46 Q138,56 141,70', 2.5, '#A89BB0');
    const face = head(c) + eyes(F[0], 18, 85, 12) + brows(F[1 + 1], mood === 'glare' || mood === 'angry' ? 69 : 64, H, 6.5, 18) + nose('hook', MS) + mouth(F[1], 116) + dot(109, 101, 3, '#FFD447', 'stroke-width="2"') + hair + bindi('#E3263B', 7) + jhumka(56, 106, .95) + jhumka(144, 106, .95);
    let props = '';
    const bang = (x, y, r) => `<g transform="translate(${x},${y}) rotate(${r})">${line('M-13,0 l26,0', 5, '#FFD447')}${line('M-13,7 l26,0', 5, '#E3263B')}${line('M-13,14 l26,0', 5, '#FFD447')}</g>`;
    if (mood === 'laugh') props = arm('M170,214 Q206,176 176,130', '#FF665A', 26) + bang(180, 134, -14) + hand(172, 112, -18, MS, 1.35) + arm('M28,214 Q0,178 40,176', '#FF665A', 24) + hand(56, 178, 92, MS, 1.2) + [[52, 88, 20], [148, 88, -20]].map(([x, y, r]) => el(`M${x},${y} q10,13 0,19 q-10,-6 0,-19Z`, '#8FD8F5', `stroke-width="3" transform="rotate(${r} ${x} ${y})"`)).join('') + el('M34,104 q8,11 0,16 q-8,-5 0,-16Z M166,100 q8,11 0,16 q-8,-5 0,-16Z', '#8FD8F5', 'stroke-width="3"');
    if (mood === 'squint') props = arm('M172,214 Q196,186 152,152', '#FF665A', 24) + bang(158, 150, -48) + hand(136, 136, -34, MS, 1.1) + arm('M24,214 Q0,196 18,176', '#FF665A', 24) + el('M-4,132 L38,132 L34,170 Q17,178 0,170Z', '#fff') + line('M38,140 Q54,142 50,154 Q46,162 36,160', 5) + oval(17, 133, 20, 5, '#B8651F', 'stroke-width="3"') + `<g class="steam">${line('M8,120 q-8,-9 0,-18 q8,-9 0,-18 M26,120 q-8,-9 0,-18 q8,-9 0,-18', 4, '#fff')}</g>` + hand(16, 176, 0, MS, 1);
    if (mood === 'angry') props = `<g class="wave">` + arm('M168,214 Q212,170 190,104', '#FF665A', 26) + bang(192, 106, -8) + `<g transform="translate(186,40) rotate(24)">${el('M-14,46 Q-26,10 -16,-24 Q-2,-46 14,-26 Q26,6 14,46 Q0,58 -14,46Z', '#4A78C9')}${el('M-9,42 Q-19,10 -11,-20 Q-1,-36 9,-20 Q19,8 9,42 Q0,50 -9,42Z', '#9CC9F5', 'stroke-width="2.5"')}${line('M-15,2 Q-4,-14 0,-18 Q6,-12 17,2', 8)}${line('M-15,2 Q-4,-14 0,-18 Q6,-12 17,2', 3, '#E3263B')}</g>` + hand(190, 86, 6, MS, 1.25) + `</g>` + arm('M26,214 Q-10,186 34,178', '#FF665A', 24) + hand(40, 178, 100, MS, 1.1) + `<g class="steam">` + el('M40,62 q-18,-14 -30,0 q-16,0 -12,14 q14,10 24,0 q12,6 18,-14Z', '#fff') + el('M12,34 q-12,-8 -18,2 q-8,4 -2,10 q12,6 20,-12Z', '#fff') + `</g>` + line('M66,32 l12,8 l-4,-14 M58,40 l14,4', 5, '#E3263B');
    if (mood === 'glare') props = arm('M170,214 Q196,190 178,164', '#FF665A', 24) + `<g transform="rotate(14 172 110)">${line('M172,46 L172,176', 14)}${line('M172,48 L172,174', 6, '#D99A50')}<rect x="161" y="66" width="22" height="78" rx="10" fill="#E9B45C"/></g>` + hand(178, 160, 0, MS, 1.1);
    return wrap(back + body + face + props, '-30 -8 260 208', 'mum mum-' + mood, MS);
  }

  /* ---------- icons ---------- */
  const I = {
    play: '<path d="M7 4.5 19.5 12 7 19.5Z" fill="currentColor"/>', back: '<path d="M14.5 5 7.5 12l7 7"/>', pause: '<path d="M8 5v14M16 5v14"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>',
    sound: '<path d="M4 9.5v5h3.5L12 18.500V5.500L7.500 9.500Z" fill="currentColor"/><path d="M15.500 9q2 3 0 6M18.500 6.500q4 5.500 0 11"/>', mute: '<path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500Z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>',
    gear: '<circle cx="12" cy="12" r="3.200"/><path d="M12 3.500v3M12 17.500v3M3.500 12h3M17.500 12h3M6 6l2.100 2.100M15.900 15.900 18 18M18 6l-2.100 2.100M8.100 15.900 6 18"/>',
    help: '<path d="M8.500 9q0-4 3.700-4 3.600 0 3.600 3.300 0 2-2 3.200-1.800 1-1.800 3M12 19v.1"/>', redo: '<path d="M19 12a7 7 0 1 1-2.200-5.100M17.500 3v4.500H13"/>', home: '<path d="M4 11.500 12 4.500l8 7M6.500 10v9h11v-9"/>',
    down: '<path d="M12 4v15M5.500 12.500 12 19l6.500-6.500"/>', up: '<path d="M12 20V5M5.500 11.500 12 5l6.500 6.500"/>', lock: '<rect x="5.500" y="10.500" width="13" height="9.500" rx="2" fill="currentColor"/><path d="M8.500 10.500V8q0-3.500 3.500-3.500T15.500 8v2.500"/>',
    note: '<path d="M9 17.500V5.500l9-2v12"/><circle cx="6.800" cy="17.500" r="2.300" fill="currentColor"/><circle cx="15.800" cy="15.500" r="2.300" fill="currentColor"/>', people: '<circle cx="9" cy="8.500" r="3.200"/><path d="M3 19q0-5.500 6-5.500T15 19M15.500 5.500a3 3 0 0 1 0 6M17.500 14q3.500 1 3.500 5"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>'
  };
  const icon = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
  const starSvg = on => wrap(star(100, 104, 88, on ? '#FFD447' : '#7A68AE').replace('stroke-width="3"', 'stroke-width="12"') + (on ? line('M62,84 Q76,78 84,58', 10, '#FFF5DE') : ''), '0 0 200 200', 'star');

  /* pressure cooker = the timer. #ck-fill is moved by the UI */
  const cooker = () => `<svg class="cooker" viewBox="0 0 120 100" aria-hidden="true"><defs><clipPath id="ckc"><path d="M22,42 L98,42 L94,84 Q93,92 84,92 L36,92 Q27,92 26,84Z"/></clipPath></defs><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
    <g class="ck-w">${el('M54,22 L54,8 Q60,2 66,8 L66,22Z', '#FF665A')}</g>${line('M92,54 L116,50', 13)}${line('M94,54 L114,50.500', 5, '#FF665A')}${el('M22,42 L98,42 L94,84 Q93,92 84,92 L36,92 Q27,92 26,84Z', '#DAD5E8')}<g clip-path="url(#ckc)" stroke="none"><rect class="ck-fill" x="18" y="42" width="84" height="52" fill="#FFD447"/><path d="M34,48 L38,86" stroke="#fff" stroke-width="6" opacity=".7"/></g><path d="M22,42 L98,42 L94,84 Q93,92 84,92 L36,92 Q27,92 26,84Z" fill="none"/>${el('M16,42 Q18,24 60,22 Q102,24 104,42Z', '#EFECF7')}</g></svg>`;

  /* the title lockup */
  const logo = () => `<svg class="logo" viewBox="-62 0 764 392" role="img" aria-label="Don't Tell Mummy!"><g font-family="Modak, 'Baloo 2', sans-serif" text-anchor="middle" stroke-linejoin="round" paint-order="stroke">
    ${[['DON’T TELL', 320, 142, 142, '#FFF5DE', -4], ['MUMMY!', 320, 330, 208, '#FF665A', -4]].map(([t, x, y, s, f, r]) => `<g transform="rotate(${r} 320 200)"><text x="${x}" y="${y + 13}" font-size="${s}" fill="${INK}" stroke="${INK}" stroke-width="30">${t}</text><text x="${x}" y="${y}" font-size="${s}" fill="#55418C" stroke="#55418C" stroke-width="20">${t}</text><text x="${x}" y="${y}" font-size="${s}" fill="${f}" stroke="${INK}" stroke-width="7">${t}</text></g>`).join('')}</g></svg>`;

  /* ---------- scenery ---------- */
  const skyline = () => { let s = ''; const hs = [120, 180, 90, 210, 150, 240, 110, 170, 130, 220, 100, 190, 150]; hs.forEach((h, i) => { const x = i * 125 - 10, w = 112; s += `<path class="far" d="M${x},400 V${400 - h} h${w} V400Z"/>` + (i % 3 == 0 ? `<path class="far" d="M${x + 20},${400 - h} v-26 h34 v26Z"/>` : i % 3 == 1 ? `<path class="far" d="M${x + 60},${400 - h} v-46 h5 v46Z M${x + 48},${400 - h - 40} h30 v5 h-30Z"/>` : `<path class="far" d="M${x + 56},${400 - h} m-40,0 q40,-60 80,0Z"/>`); for (let r = 0; r < Math.floor(h / 42); r++) for (let c = 0; c < 3; c++) s += `<rect class="lit" x="${x + 16 + c * 30}" y="${412 - h + r * 42}" width="17" height="22" rx="3" opacity="${(i * 7 + r * 5 + c * 3) % 4 ? .35 : .9}"/>`; }); return `<svg class="skyline" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`; };
  const auto = () => wrap(el('M20,120 Q22,58 62,46 L150,46 Q172,50 176,84 L188,92 Q196,100 194,124 L190,140 L22,140Z', '#FFD447') + el('M20,112 L193,112 L190,142 L22,142Z', '#1FA893') + el('M44,104 Q46,66 70,62 L104,62 L104,104Z', '#FFF5DE') + el('M118,62 L146,62 Q160,66 164,96 L118,96Z', '#BFE9F5') + dot(188, 116, 7, '#fff') + dot(52, 146, 19, INK) + dot(52, 146, 8, '#DAD5E8') + dot(160, 146, 19, INK) + dot(160, 146, 8, '#DAD5E8') + dot(74, 86, 13, '#B36B3E') + el('M60,82 Q62,68 76,70 Q88,72 88,82Z', INK) + line('M30,126 l60,0', 5, '#FFD447'), '0 30 210 140', 'auto');
  const tank = () => wrap(el('M22,112 L22,156 L34,156 L34,112Z M146,112 L146,156 L158,156 L158,112Z', '#8D86A3') + el('M10,100 L170,100 L170,114 L10,114Z', '#FFF5DE') + el('M24,100 L24,42 Q24,30 60,28 L60,14 L120,14 L120,28 Q156,30 156,42 L156,100Z', '#3E3654') + line('M24,56 Q90,64 156,56 M24,76 Q90,84 156,76', 4, '#6B5F8C') + line('M168,156 L168,60 L156,60', 6, '#35C9B5'), '0 0 180 156', 'tank');
  const dish = () => wrap(line('M90,156 L96,96', 9) + line('M90,156 L96,96', 3, '#DAD5E8') + el('M44,56 Q58,124 134,112 Q112,34 44,56Z', '#FFF5DE') + el('M44,56 Q92,58 134,112 Q112,34 44,56Z', '#DAD5E8') + line('M88,82 L122,44', 5) + dot(124, 42, 7, '#FF665A'), '20 0 140 156', 'dish');
  const crow = () => wrap(el('M20,60 Q40,20 86,30 Q104,10 128,26 L150,34 L128,42 Q120,86 70,86 L30,96Z', INK) + dot(116, 28, 4, '#fff', NS) + line('M70,86 l0,18 M82,86 l0,18', 4), '0 0 160 110', 'crow');
  const tree = () => wrap(el('M92,220 Q100,160 84,110 L112,110 Q120,160 124,220Z', '#8A5A34') + el('M30,96 Q6,70 34,50 Q36,16 74,20 Q100,-6 128,20 Q168,14 170,52 Q198,72 170,98 Q150,124 122,108 Q100,130 78,108 Q48,122 30,96Z', '#E3493C') + [[60, 50], [96, 34], [134, 54], [80, 84], [122, 86], [48, 80], [152, 82]].map(p => dot(...p, 7, '#FFD447', NS)).join(''), '0 0 200 220', 'tree');

  return { portrait, mummy, icon, starSvg, cooker, logo, skyline, auto, tank, dish, crow, tree, INK };
})();
