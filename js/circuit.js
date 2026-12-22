/* ===== circuit.js : model & gambar Flip-Flop Astabil IC 555 (R1 1K, R2 10K, R3/R4 330Ω, LED hijau/merah, buzzer & potensiometer opsional) ===== */
const C5 = { R1: 1000, R2: 10000, C: 47e-6, R3: 330, R4: 330, VCC: 9, POT: 50000 };   // C = 47 µF (pewaktu, wajib ada agar 555 berosilasi)
const f2 = (n, d = 2) => n.toFixed(d).replace('.', ',');
C5.calc = (pot = 0) => { const r2 = C5.R2 + pot, th = .693 * (C5.R1 + r2) * C5.C, tl = .693 * r2 * C5.C, T = th + tl; return { r2, th, tl, T, f: 1 / T, duty: th / T * 100 } };
// satu langkah waktu: kapasitor mengisi lewat R1+R2 (output HIGH) sampai 2/3 VCC, lalu mengosong lewat R2 (output LOW) sampai 1/3 VCC
C5.step = (s, dt, pot) => {
  const r2 = C5.R2 + pot, tau = (s.out ? C5.R1 + r2 : r2) * C5.C;
  s.vc += ((s.out ? C5.VCC : 0) - s.vc) * (1 - Math.exp(-dt / tau));
  if (s.out && s.vc >= C5.VCC * 2 / 3) s.out = 0; else if (!s.out && s.vc <= C5.VCC / 3) s.out = 1;
};
const R_ = (x, y, w, h, t, id = '', L = 0) => `<g ${id ? `id="${id}"` : ''}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#ffe9a8" stroke="#4a2040" stroke-width="2.5"/><text x="${L ? x - 4 : x + w + 5}" ${L ? 'text-anchor="end"' : ''} y="${y + h / 2 + 4}" font-size="11" font-weight="800" fill="#4a2040">${t}</text></g>`;
const W_ = (d, c = '#4a2040') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/>`;
const DOT = (x, y) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#4a2040"/>`;
const BZ_ = (x, y, id) => `<g id="${id}"><circle cx="${x}" cy="${y}" r="15" fill="#e6dcf5" stroke="#4a2040" stroke-width="2.5"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="9" font-weight="800" fill="#4a2040">BZ</text><g class="wv"><path d="M${x + 19} ${y - 7}q5 7 0 14M${x + 25} ${y - 11}q8 11 0 22" fill="none" stroke="#ff7a00" stroke-width="2.5" stroke-linecap="round"/></g></g>`;
function circuitSVG() {
  const pins = [[1, 'GND', 110, 'L'], [2, 'TRIG', 155, 'L'], [3, 'OUT', 200, 'L'], [4, 'RST', 245, 'L'], [8, 'VCC', 110, 'R'], [7, 'DIS', 155, 'R'], [6, 'THR', 200, 'R'], [5, 'CTL', 245, 'R']];
  return `<svg class="c5svg" viewBox="-10 0 480 330">
  <text x="6" y="22" font-size="11" font-weight="800" fill="#b3203f">+9 V</text><text x="6" y="322" font-size="11" font-weight="800" fill="#4a2040">GND</text>
  ${W_('M45 30H440', '#b3203f')}${W_('M45 305H440')}
  <rect x="190" y="85" width="100" height="180" rx="8" fill="#ffd1e6" stroke="#4a2040" stroke-width="3.5"/><text x="240" y="186" text-anchor="middle" font-size="20" font-weight="800" fill="#4a2040">555</text><path d="M232 85a8 8 0 0 0 16 0" fill="#fff" stroke="#4a2040" stroke-width="2"/>
  ${pins.map(([n, t, y, s]) => s === 'L' ? W_(`M190 ${y}H165`) + `<text x="196" y="${y + 4}" font-size="10" font-weight="800" fill="#4a2040">${n} ${t}</text>` : W_(`M290 ${y}H315`) + `<text x="284" y="${y + 4}" font-size="10" font-weight="800" text-anchor="end" fill="#4a2040">${t} ${n}</text>`).join('')}
  ${W_('M165 110H130V305')}${W_('M165 245H140V30', '#b3203f')}${W_('M165 155H150V285H360V200H315')}
  ${W_('M165 200H60')}${DOT(60, 200)}
  ${W_('M60 30V45')}<g id="ledR"><path d="M50 55h20l-10 18z" fill="#4a2a35" stroke="#4a2040" stroke-width="2.5" stroke-linejoin="round"/><circle id="gR" cx="60" cy="62" r="20" fill="#ff2b4a" opacity="0"/></g>${W_('M60 73V122')}${R_(52, 122, 16, 36, 'R4 330Ω', '', 1)}${W_('M60 158V200')}
  ${W_('M60 200V222')}${R_(52, 222, 16, 36, 'R3 330Ω', '', 1)}${W_('M60 258V268')}<g id="ledG"><path d="M50 268h20l-10 18z" fill="#1f3a2a" stroke="#4a2040" stroke-width="2.5" stroke-linejoin="round"/><circle id="gG" cx="60" cy="277" r="20" fill="#27d964" opacity="0"/></g>${W_('M60 286V305')}
  <text x="6" y="66" font-size="11" font-weight="800" fill="#b3203f">MERAH</text><text x="6" y="284" font-size="11" font-weight="800" fill="#1a9a48">HIJAU</text>
  <g id="bzR" opacity=".2">${W_('M110 30V85', '#b3203f')}${W_('M110 115V200')}${DOT(110, 30)}${DOT(110, 200)}${BZ_(110, 100, 'bzr')}</g>
  <g id="bzG" opacity=".2">${W_('M110 200V240')}${W_('M110 270V305')}${DOT(110, 200)}${DOT(110, 305)}${BZ_(110, 255, 'bzg')}</g>
  ${W_('M315 155H400')}${W_('M315 110H335V30', '#b3203f')}${DOT(335, 30)}${DOT(400, 30)}${W_('M400 30V48')}${R_(392, 48, 16, 36, 'R1 1K')}${W_('M400 84V155')}${DOT(400, 155)}
  ${W_('M400 155V162')}${R_(392, 162, 16, 30, 'R2 10K')}<g id="potg">${W_('M400 192V198')}${R_(392, 198, 16, 22, 'POT 50K')}<path d="M382 224l22-22" stroke="#ff7a00" stroke-width="2.5"/></g>${W_('M400 220V245')}${DOT(400, 232)}${W_('M360 232H400')}
  ${W_('M388 245H412M388 252H412', '#4a2040')}<text x="418" y="252" font-size="11" font-weight="800" fill="#4a2040">C 47µF</text>${W_('M400 252V305')}${DOT(360, 200)}
  <text x="440" y="130" font-size="9" font-weight="800" fill="#6a4a6a" text-anchor="end">pin 2 = pin 6</text></svg>`;
}
function paintC5(root, s, o) {
  const $q = q => root.querySelector(q), hi = s.out === 1, buzz = (o.bz === 'red' && !hi) || (o.bz === 'green' && hi);
  $q('#ledR path').setAttribute('fill', !hi ? '#ff2b4a' : '#4a2a35'); $q('#gR').setAttribute('opacity', !hi ? .55 : 0);
  $q('#ledG path').setAttribute('fill', hi ? '#27d964' : '#1f3a2a'); $q('#gG').setAttribute('opacity', hi ? .55 : 0);
  $q('#bzR').setAttribute('opacity', o.bz === 'red' ? 1 : .15); $q('#bzG').setAttribute('opacity', o.bz === 'green' ? 1 : .15);
  root.querySelectorAll('.wv').forEach(w => w.style.opacity = buzz ? 1 : 0);
  $q('#potg').setAttribute('opacity', o.pot ? 1 : .2);
  return buzz;
}
