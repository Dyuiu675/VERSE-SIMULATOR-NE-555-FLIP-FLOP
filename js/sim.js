/* ===== sim.js : SIMULATOR RAKIT FLIP-FLOP 555 — pemain merangkai sendiri dari nol (letakkan komponen, tarik jalur, simulasikan) ===== */
(() => {
const G = 10, W = 600, H = 400, snap = v => Math.round(v / G) * G;
const IDX = { 1: 0, 2: 1, 3: 2, 4: 3, 8: 4, 7: 5, 6: 6, 5: 7 };
const DEF = {
  ic: { t: [[-50, -36], [-50, -12], [-50, 12], [-50, 36], [50, -36], [50, -12], [50, 12], [50, 36]] },
  res: { t: [[-30, 0], [30, 0]] }, pot: { t: [[-30, 0], [30, 0]] }, cap: { t: [[-20, 0], [20, 0]] },
  ledg: { t: [[-24, 0], [24, 0]] }, ledr: { t: [[-24, 0], [24, 0]] }, bz: { t: [[-24, 0], [24, 0]] },
  vcc: { t: [[0, 18]] }, gnd: { t: [[0, -18]] }
};
const PAL = [['ic', 0, 'IC NE555'], ['res', 330, 'R 330Ω'], ['res', 1000, 'R 1KΩ'], ['res', 10000, 'R 10KΩ'], ['res', 100000, 'R 100KΩ'], ['pot', 50, 'POT 50K'], ['cap', 47e-6, 'C 47µF'], ['cap', 10e-6, 'C 10µF'], ['cap', 100e-6, 'C 100µF'], ['ledg', 0, 'LED hijau'], ['ledr', 0, 'LED merah'], ['bz', 0, 'Buzzer'], ['vcc', 0, '+9 V'], ['gnd', 0, 'GND']];
const RV = [330, 1000, 10000, 100000], CV = [10e-6, 47e-6, 100e-6];
const fR = r => r >= 1000 ? (r / 1000) + 'K' : r + '', fC = c => (c * 1e6) + 'µF';
const rot = (x, y, r) => { for (let i = 0; i < r; i++) [x, y] = [-y, x]; return [x, y] };
const SIDE = { ic: ['1 GND', '2 TRIG', '3 OUT', '4 RST', '8 VCC', '7 DIS', '6 THR', '5 CTL'] };

SC.simulasi = () => {
  const S = scaffold('simulasi'); $('#scene').classList.add('wide'); let parts = [], wires = [], sel = null, pend = null, uid = 1, run = true, raf, osc, gn, cyc = 0, tAcc = 0, solved = false, A = null;
  const s = { vc: .2, out: 1 }, hist = [], seenHi = new Set(), seenLo = new Set(), said = new Set();
  S.panel.innerHTML = `<div class="sim2"><div class="pal"></div>
  <div class="cv"><svg id="sv" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet"><defs><pattern id="gp" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#2a4260"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#gp)"/><g id="lay"></g><path id="tmp" pointer-events="none" fill="none" stroke="#E5A84B" stroke-width="2.5" stroke-dasharray="5 4"/>
    <text id="hint" text-anchor="middle" font-size="14" font-weight="700" fill="#CBD5E0"><tspan x="${W / 2}" y="${H / 2 - 22}">1. Klik komponen di panel kiri</tspan><tspan x="${W / 2}" y="${H / 2}">2. Klik sebuah pin untuk memulai jalur, klik area kosong untuk membelok</tspan><tspan x="${W / 2}" y="${H / 2 + 22}">3. Klik pin tujuan untuk menyambung (klik kanan / Esc = batal)</tspan></text></svg>
  <div class="cklist" id="chk" hidden></div><div class="ref" id="ref" hidden>${circuitSVG()}<small>Skema acuan: rangkai sendiri seperti ini (R1 1K, R2 10K, C 47µF, R3 &amp; R4 330Ω)</small></div><div class="win" id="win" hidden>✔ Rangkaianmu berosilasi! Output berkedip.</div></div>
  <div class="scope"><div class="sh"><b>OSILOSKOP</b><span id="rd"></span></div><svg id="scp" viewBox="0 0 560 190" preserveAspectRatio="none"><rect width="560" height="190" fill="#03130f"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 70} 0V190" stroke="#1d5a45" stroke-opacity="${i === 4 ? .9 : .45}"/>`).join('')}${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${i * 23.75}H560" stroke="#1d5a45" stroke-opacity="${i === 4 ? .9 : .45}"/>`).join('')}<path d="M0 84H560M0 176H560" stroke="#2a8a6a" stroke-opacity=".5" stroke-dasharray="2 5"/><polyline id="gout" fill="none" stroke="#19C6E8" stroke-width="2.2" stroke-linejoin="round"/><polyline id="gvc" fill="none" stroke="#E5A84B" stroke-width="2.2" stroke-linejoin="round"/><text x="6" y="14" font-size="10" fill="#19C6E8" font-family="monospace">CH1 OUT pin3 · 0–9 V · 1s/div</text><text x="6" y="100" font-size="10" fill="#E5A84B" font-family="monospace">CH2 Vc (pin 2/6) · 6 V &amp; 3 V</text></svg></div><div class="tb"><button class="btn sm" id="brot">↻ Putar</button><button class="btn sm" id="bdel">🗑 Hapus</button><button class="btn sm" id="bval">Nilai</button><input type="range" id="bpot" min="0" max="100" value="0" hidden aria-label="Potensiometer"><button class="btn sm" id="brun">⏸ Jeda</button><button class="btn sm" id="bclr">Kosongkan</button><button class="btn sm" id="bchk">Cek</button><button class="btn sm" id="bref">Skema</button><span class="stt" id="stt"></span></div></div>${Story.on ? '<div class="sbar" id="csb"></div>' : ''}`;
  const q = x => $(x, S.panel), svg = q('#sv'), lay = q('#lay'), say = (k, t, e = 'talk') => { if (said.has(k)) return; said.add(k); S.d.line(t, e) };
  const met = () => solved && cyc >= 4;
  const sbar = () => { const b = $('#csb', S.panel); if (!b) return; b.innerHTML = met() ? `<button class="btn big contstory" id="sgo">${NEXT_LABEL.simulasi}</button>` : `<span>Syarat lanjut cerita: rakit rangkaian 555 sampai LED bergantian menyala · ${Math.min(cyc, 4)}/4 kedipan</span>`; const g = $('#sgo', b); if (g) g.onclick = () => { Snd.sfx('select'); Story.advance() } }; 
  const T = (p, i) => { const [x, y] = rot(...DEF[p.t].t[i], p.rot); return [p.x + x, p.y + y] };
  const key = (p, i) => p.id + '.' + i, kpos = k => { const [id, i] = k.split('.'); const p = parts.find(x => x.id === id); return p ? T(p, +i) : null };
  const Rval = p => p.t === 'pot' ? Math.max(1, p.v / 100 * 50000) : p.v;

  /* ---------- analisis jaring (net) & aturan rangkaian ---------- */
  function analyze() {
    const par = {}, f = k => par[k] === k ? k : (par[k] = f(par[k]));
    parts.forEach(p => DEF[p.t].t.forEach((_, i) => par[key(p, i)] = key(p, i)));
    wires.forEach(w => { if (par[w.a] && par[w.b]) par[f(w.a)] = f(w.b) });
    const net = (p, i) => f(key(p, i)), vccN = new Set(parts.filter(p => p.t === 'vcc').map(p => net(p, 0))), gndN = new Set(parts.filter(p => p.t === 'gnd').map(p => net(p, 0)));
    const ic = parts.find(p => p.t === 'ic'), pin = n => ic ? net(ic, IDX[n]) : null, isV = n => n && vccN.has(n), isG = n => n && gndN.has(n);
    const short = [...vccN].some(n => gndN.has(n));
    const br = (na, nb, kinds) => parts.filter(p => kinds.includes(p.t) && ((net(p, 0) === na && net(p, 1) === nb) || (net(p, 0) === nb && net(p, 1) === na)) && na !== nb);
    const par_R = l => l.length ? 1 / l.reduce((a, p) => a + 1 / Rval(p), 0) : 0;
    const vN = ic && vccN.size ? [...vccN][0] : null, gN = gndN.size ? [...gndN][0] : null;
    const r1 = ic && vN ? br(vN, pin(7), ['res', 'pot']) : [], r2 = ic ? br(pin(7), pin(6), ['res', 'pot']) : [], cs = ic && gN ? br(pin(6), gN, ['cap']) : [];
    const R1 = par_R(r1), R2 = par_R(r2), C = cs.reduce((a, p) => a + p.v, 0);
    const ck = [
      ['IC NE555 sudah dipasang', !!ic], ['Baterai 9 V dan GND sudah dipasang', vccN.size > 0 && gndN.size > 0 && !short],
      ['Pin 8 (VCC) ke +9 V', !!ic && isV(pin(8))], ['Pin 1 (GND) ke GND', !!ic && isG(pin(1))], ['Pin 4 (RST) ke +9 V', !!ic && isV(pin(4))],
      ['Pin 2 (TRIG) tersambung ke pin 6 (THR)', !!ic && pin(2) === pin(6)], ['R1 antara +9 V dan pin 7 (DIS)', R1 > 0], ['R2 antara pin 7 dan pin 6', R2 > 0], ['Kapasitor antara pin 6 dan GND', C > 0]
    ];
    const ok = ck.every(c => c[1]), net3 = ic ? pin(3) : null;
    const base = n => isV(n) ? 9 : isG(n) ? 0 : (n === net3 && ok) ? (s.out ? 9 : 0) : null;
    const vt = n => { const b = base(n); if (b !== null) return { v: b, r: 0 }; for (const p of parts) if (p.t === 'res' || p.t === 'pot') for (const [i, j] of [[0, 1], [1, 0]]) if (net(p, i) === n) { const o = base(net(p, j)); if (o !== null) return { v: o, r: 1 } } return null };
    const warn = [], st = {};
    parts.forEach(p => {
      if (p.t === 'ledg' || p.t === 'ledr') { const a = vt(net(p, 0)), k = vt(net(p, 1)); st[p.id] = 'off'; if (a && k) { const d = a.v - k.v; if (d >= 4) { if (!a.r && !k.r) { st[p.id] = 'burn'; warn.push('LED tanpa resistor! Pasang R 330Ω seri dengan LED.') } else st[p.id] = 'on' } else if (d <= -4) warn.push('Ada LED yang terbalik (anoda/katoda tertukar): sisi segitiga = anoda (+).') } }
      if (p.t === 'bz') { const a = vt(net(p, 0)), k = vt(net(p, 1)); st[p.id] = a && k && a.v - k.v >= 4 ? 'on' : 'off' }
    });
    if (short) warn.push('Korslet! +9 V tersambung langsung ke GND.');
    return { ck, ok, R1, R2, C, st, warn, net, vccN, gndN, net3, hi: n => n === net3 ? 1 : 0, f, isV, isG };
  }

  /* ---------- gambar ---------- */
  const tx = (x, y, t, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="9" font-weight="700" fill="#DCE7F2" ${o}>${t}</text>`;
  function body(p) {
    const ln = (a, b, c, d) => `<path d="M${a} ${b}L${c} ${d}" stroke="#7F91A8" stroke-width="2.5" stroke-linecap="round"/>`, lab = (y, t) => `<g transform="translate(0 ${y}) rotate(${-p.rot * 90})">${tx(0, 0, t)}</g>`;
    switch (p.t) {
      case 'ic': return `<rect x="-40" y="-52" width="80" height="104" rx="6" fill="#17273D" stroke="#19C6E8" stroke-width="2.5"/><path d="M-8 -52a8 8 0 0 0 16 0" fill="#080D16" stroke="#19C6E8" stroke-width="1.5"/>${DEF.ic.t.map(([x, y], i) => ln(x, y, x < 0 ? -40 : 40, y) + `<text x="${x < 0 ? -36 : 36}" y="${y + 3}" text-anchor="${x < 0 ? 'start' : 'end'}" font-size="8" font-weight="700" fill="#AEECFF">${SIDE.ic[i]}</text>`).join('')}<text y="4" text-anchor="middle" font-size="18" font-weight="800" fill="#E5A84B" transform="rotate(${-p.rot * 90})">555</text>`;
      case 'res': case 'pot': return ln(-30, 0, -20, 0) + ln(20, 0, 30, 0) + `<rect x="-20" y="-7" width="40" height="14" rx="2" fill="#452B00" stroke="#E5A84B" stroke-width="2"/>${p.t === 'pot' ? '<path d="M-10 14L10 -14" stroke="#19C6E8" stroke-width="2.5"/>' : ''}${lab(-14 - (p.t === 'pot' ? 6 : 0), p.t === 'pot' ? `POT ${Math.round(p.v / 100 * 50)}K/50K` : fR(p.v) + 'Ω')}`;
      case 'cap': return ln(-20, 0, -4, 0) + ln(4, 0, 20, 0) + `<path d="M-4 -12V12M4 -12V12" stroke="#DCE7F2" stroke-width="3"/>${lab(-18, 'C ' + fC(p.v))}<text x="-14" y="-6" font-size="9" fill="#E5A84B">+</text>`;
      case 'ledg': case 'ledr': { const c = p.t === 'ledg' ? ['#27d964', '#1f3a2a'] : ['#ff2b4a', '#4a2a35']; return ln(-24, 0, -8, 0) + ln(8, 0, 24, 0) + `<circle data-g="${p.id}" r="19" fill="${c[0]}" opacity="0"/><path data-led="${p.id}" data-on="${c[0]}" data-off="${c[1]}" d="M-8 -11L-8 11L8 0Z" fill="${c[1]}" stroke="#DCE7F2" stroke-width="2" stroke-linejoin="round"/><path d="M8 -11V11" stroke="#DCE7F2" stroke-width="2.5"/>${lab(-20, p.t === 'ledg' ? 'LED hijau' : 'LED merah')}<text x="-18" y="-4" font-size="8" fill="#E5A84B">A</text><text x="16" y="-4" font-size="8" fill="#7F91A8">K</text>`; }
      case 'bz': return ln(-24, 0, -14, 0) + ln(14, 0, 24, 0) + `<circle r="14" fill="#1E324D" stroke="#E5A84B" stroke-width="2.5"/><text y="3" text-anchor="middle" font-size="8" font-weight="800" fill="#DCE7F2" transform="rotate(${-p.rot * 90})">BZ</text><text x="-20" y="-4" font-size="9" fill="#E5A84B">+</text><g data-bz="${p.id}" opacity="0"><path d="M18 -7q5 7 0 14M24 -11q8 11 0 22" fill="none" stroke="#E5A84B" stroke-width="2.5" stroke-linecap="round"/></g>`;
      case 'vcc': return ln(0, 18, 0, 2) + `<path d="M-12 2H12" stroke="#E5A84B" stroke-width="3"/><text y="-4" text-anchor="middle" font-size="11" font-weight="800" fill="#E5A84B" transform="rotate(${-p.rot * 90} 0 -4)">+9V</text>`;
      case 'gnd': return ln(0, -18, 0, -4) + `<path d="M-12 -4H12M-8 1H8M-4 6H4" stroke="#7F91A8" stroke-width="2.5"/>`;
    }
  }
  const wpath = w => { const a = kpos(w.a), b = kpos(w.b); return a && b ? route([a, ...(w.pts || []), b]) : '' };
  function render() {
    const used = new Set(wires.flatMap(w => [w.a, w.b]));
    lay.innerHTML = wires.map(w => `<path class="wr" data-w="${w.id}" d="${wpath(w)}" fill="none" stroke="#7F91A8" stroke-width="${sel && sel.t === 'w' && sel.id === w.id ? 5 : 3}" stroke-linejoin="round"/><path data-w="${w.id}" d="${wpath(w)}" fill="none" stroke="transparent" stroke-width="14" style="cursor:pointer"/>`).join('')
      + parts.map(p => `<g class="pp${sel && sel.t === 'p' && sel.id === p.id ? ' sel' : ''}" data-p="${p.id}" transform="translate(${p.x} ${p.y}) rotate(${p.rot * 90})" style="cursor:grab"><rect ${p.t === 'ic' ? 'x="-44" y="-54" width="88" height="108"' : p.t === 'vcc' || p.t === 'gnd' ? 'x="-16" y="-20" width="32" height="40"' : 'x="-28" y="-18" width="56" height="36"'} fill="transparent" ${sel && sel.t === 'p' && sel.id === p.id ? 'stroke="#19C6E8" stroke-dasharray="4 3"' : ''}/>${body(p)}</g>`).join('')
      + parts.flatMap(p => DEF[p.t].t.map((_, i) => { const [x, y] = T(p, i), k = key(p, i); return `<circle data-k="${k}" cx="${x}" cy="${y}" r="9" fill="transparent" style="cursor:crosshair"/><circle cx="${x}" cy="${y}" r="${wip && wip.from === k ? 5.5 : 3.5}" fill="${wip && wip.from === k ? '#E5A84B' : used.has(k) ? '#19C6E8' : '#4D6077'}" pointer-events="none"/>` })).join('');
    q('#hint').style.display = parts.length ? 'none' : '';
    const sp = sel && sel.t === 'p' && parts.find(p => p.id === sel.id); q('#bpot').hidden = !(sp && sp.t === 'pot'); if (sp && sp.t === 'pot') q('#bpot').value = sp.v;
    A = analyze(); info(); paintChk(); sbar();
  }
  const info = () => { const T0 = A.ok ? A.R1 && .693 * (A.R1 + A.R2) * A.C + .693 * A.R2 * A.C : 0; q('#stt').innerHTML = A.ok ? `R1 <b>${fR(Math.round(A.R1))}Ω</b> · R2 <b>${fR(Math.round(A.R2))}Ω</b> · C <b>${fC(A.C)}</b> · T <b>${f2(T0)} s</b> · f <b>${f2(1 / T0)} Hz</b>` : `${A.ck.filter(c => c[1]).length}/${A.ck.length} syarat terpenuhi`; const th = .693 * (A.R1 + A.R2) * A.C, tl = .693 * A.R2 * A.C; q('#rd').innerHTML = A.ok ? `T ${f2(T0)} s · f ${f2(1 / T0)} Hz · duty ${f2(th / (th + tl) * 100, 0)}%` : 'belum ada sinyal'; };
  const paintChk = () => { q('#chk').innerHTML = '<b>Cek rangkaian</b>' + A.ck.map(c => `<div class="${c[1] ? 'ok' : 'no'}">${c[1] ? '✔' : '○'} ${c[0]}</div>`).join('') + A.warn.map(w => `<div class="wn">⚠ ${w}</div>`).join('') };

  /* ---------- aksi ---------- */
  const rid = () => 'p' + uid++, free = () => { for (let k = 0; k < 40; k++) { const x = snap(190 + (k % 6) * 70), y = snap(70 + Math.floor(k / 6) * 60 + (k % 2) * 20); if (!parts.some(p => Math.abs(p.x - x) < 56 && Math.abs(p.y - y) < 50)) return [x, y] } return [200, 100] };
  const add = i => { const [t, v] = PAL[i], [x, y] = t === 'ic' ? [300, 160] : free(); parts.push({ id: rid(), t, v: t === 'pot' ? 50 : v, x: snap(x), y: snap(y), rot: 0 }); sel = { t: 'p', id: parts[parts.length - 1].id }; Snd.sfx('openOS'); render();
    if (t === 'ic') say('ic', 'Itu IC NE555. Pin 1 sampai 4 ada di sisi kiri, pin 8 sampai 5 di sisi kanan. Tarik jalur dari titik di ujung pin.', 'explain') };
  const addWire = (a, b, pts = []) => { if (a === b || wires.some(w => (w.a === a && w.b === b) || (w.a === b && w.b === a))) { Snd.sfx('cancelMenu'); return } wires.push({ id: 'w' + uid++, a, b, pts }); Snd.sfx('confirmMenu'); render(); say('wire', 'Jalur tersambung. Kalau salah, klik jalurnya lalu tekan Hapus.', 'happy') };
  const del = () => { if (!sel) return; if (sel.t === 'p') { parts = parts.filter(p => p.id !== sel.id); wires = wires.filter(w => !w.a.startsWith(sel.id + '.') && !w.b.startsWith(sel.id + '.')) } else wires = wires.filter(w => w.id !== sel.id); sel = null; Snd.sfx('cancelMenu'); render() };
  const pt = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y] };
  q('.pal').innerHTML = PAL.map((p, i) => `<button class="pb" data-i="${i}" title="${p[2]}"><svg viewBox="${p[0] === 'ic' ? '-56 -58 112 116' : p[0] === 'vcc' ? '-24 -20 48 42' : p[0] === 'gnd' ? '-24 -22 48 38' : '-44 -30 88 58'}">${body({ id: 'pal' + i, t: p[0], v: p[0] === 'pot' ? 100 : p[1], x: 0, y: 0, rot: 0 })}</svg><span>${p[2]}</span></button>`).join('');
  q('.pal').onclick = e => { const b = e.target.closest('.pb'); if (b) add(+b.dataset.i) };
  q('#brot').onclick = () => { const p = sel && sel.t === 'p' && parts.find(x => x.id === sel.id); if (p) { p.rot = (p.rot + 1) % 4; Snd.sfx('flip_page'); render() } };
  q('#bdel').onclick = del;
  q('#bval').onclick = () => { const p = sel && sel.t === 'p' && parts.find(x => x.id === sel.id); if (!p || (p.t !== 'res' && p.t !== 'cap')) { Snd.sfx('cancelMenu'); return } const L = p.t === 'res' ? RV : CV; p.v = L[(L.indexOf(p.v) + 1) % L.length]; Snd.sfx('select'); render() };
  q('#bpot').oninput = e => { const p = parts.find(x => x.id === sel.id); if (p) { p.v = +e.target.value; render() } };
  q('#brun').onclick = () => { run = !run; q('#brun').textContent = run ? '⏸ Jeda' : '▶ Jalan'; Snd.sfx('select') };
  q('#bclr').onclick = () => { parts = []; wires = []; sel = pend = null; wip = null; prev(); seenHi.clear(); seenLo.clear(); solved = false; q('#win').hidden = true; Snd.sfx('cancelMenu'); render() };
  q('#bchk').onclick = () => { const c = q('#chk'); c.hidden = !c.hidden; Snd.sfx('select') };
  q('#bref').onclick = () => { const c = q('#ref'); c.hidden = !c.hidden; Snd.sfx('select') };
  let drag = null, wip = null, cur = [0, 0];
  const route = P => P.reduce((d, p, i) => i ? d + (P[i - 1][0] === p[0] || P[i - 1][1] === p[1] ? `L${p}` : `H${p[0]}V${p[1]}`) : `M${p}`, '');
  const prev = () => { const t = q('#tmp'); if (!wip) { t.setAttribute('d', ''); return } t.setAttribute('d', route([kpos(wip.from), ...wip.pts, cur])) };
  const mv = e => { if (!drag) return; if (Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) > 4) drag.moved = true; if (drag.moved) { const [x, y] = pt(e), p = parts.find(z => z.id === drag.id); p.x = Math.max(20, Math.min(W - 20, snap(x - drag.dx))); p.y = Math.max(20, Math.min(H - 20, snap(y - drag.dy))); render() } };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); drag = null };
  svg.addEventListener('pointermove', e => { if (wip) { cur = pt(e).map(snap); prev() } });
  svg.addEventListener('contextmenu', e => { e.preventDefault(); if (wip) { wip = null; Snd.sfx('cancelMenu'); render(); prev() } });
  svg.addEventListener('pointerdown', e => {
    if (e.button === 2) return;
    const k = e.target.closest('[data-k]'), pp = e.target.closest('[data-p]'), w = e.target.closest('[data-w]'), P = pt(e).map(snap);
    if (k) { e.preventDefault(); const kk = k.dataset.k;
      if (!wip) { wip = { from: kk, pts: [] }; cur = kpos(kk); Snd.sfx('select'); render(); prev() }
      else if (wip.from === kk) { wip = null; Snd.sfx('cancelMenu'); render(); prev() }
      else { const a = wip.from, pts = wip.pts; wip = null; prev(); addWire(a, kk, pts) } return }
    if (wip) { const l = wip.pts.length ? wip.pts[wip.pts.length - 1] : kpos(wip.from); if (P[0] !== l[0] || P[1] !== l[1]) { wip.pts.push(P); cur = P; Snd.sfx('scrollMenu'); prev() } return }
    if (pp) { const p = parts.find(z => z.id === pp.dataset.p), [x, y] = pt(e); sel = { t: 'p', id: p.id }; drag = { id: p.id, dx: x - p.x, dy: y - p.y, cx: e.clientX, cy: e.clientY }; Snd.sfx('select'); render(); e.preventDefault(); addEventListener('pointermove', mv); addEventListener('pointerup', up) }
    else if (w) { sel = { t: 'w', id: w.dataset.w }; Snd.sfx('select'); render() }
    else { sel = null; render() } });
  const kd = e => {
    if (wip && ['Escape', 'Backspace', 'Delete'].includes(e.key)) { e.stopPropagation(); e.preventDefault(); if (e.key === 'Escape' || !wip.pts.length) { wip = null; Snd.sfx('cancelMenu'); render() } else wip.pts.pop(); prev(); return }
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); del() } else if (e.key === 'r' || e.key === 'R') q('#brot').click() };
  addEventListener('keydown', kd, true);

  /* ---------- simulasi waktu nyata ---------- */
  const buzz = on => { const c = Snd.ac; if (!c || c.state !== 'running') return; if (!osc) { osc = c.createOscillator(); gn = c.createGain(); osc.type = 'square'; osc.frequency.value = 1800; gn.gain.value = 0; osc.connect(gn); gn.connect(c.destination); osc.start() } gn.gain.setTargetAtTime(on && !Snd.muted ? .035 * clamp01(Snd.sv) : 0, c.currentTime, .01) };
  const stepC = (dt) => { const tau = (s.out ? A.R1 + A.R2 : A.R2) * A.C, n = Math.max(1, Math.min(200, Math.ceil(dt / (tau / 20)))); for (let i = 0; i < n; i++) { const d = dt / n; s.vc += ((s.out ? 9 : 0) - s.vc) * (1 - Math.exp(-d / tau)); if (s.out && s.vc >= 6) s.out = 0; else if (!s.out && s.vc <= 3) s.out = 1; } };
  let last = performance.now(), lastWn = '';
  const frame = n => { raf = requestAnimationFrame(frame); const dt = Math.min((n - last) / 1000, .05); last = n; if (!A) return;
    if (run && A.ok) { const po = s.out; stepC(dt); tAcc += dt; if (s.out && !po) { cyc++; sbar() } hist.push([tAcc, s.vc, s.out]); while (hist.length && tAcc - hist[0][0] > 8) hist.shift() } else if (!A.ok) { s.out = 0; s.vc = .2 }
    const st = analyze();
    let bz = false; svg.querySelectorAll('[data-led]').forEach(el => { const v = st.st[el.dataset.led] || 'off', on = v === 'on'; el.setAttribute('fill', on ? el.dataset.on : v === 'burn' ? '#888' : el.dataset.off); svg.querySelector(`[data-g="${el.dataset.led}"]`).setAttribute('opacity', on ? .55 : 0);
      if (on && run) (s.out ? seenHi : seenLo).add(el.dataset.led) });
    svg.querySelectorAll('[data-bz]').forEach(el => { const on = st.st[el.dataset.bz] === 'on' && run; el.setAttribute('opacity', on ? 1 : 0); if (on) bz = true }); buzz(bz);
    svg.querySelectorAll('.wr').forEach(el => { const w = wires.find(x => x.id === el.dataset.w); if (!w) return; const r = st.f(w.a); el.setAttribute('stroke', st.vccN.has(r) ? '#E5A84B' : st.gndN.has(r) ? '#4D6077' : (r === st.net3 && st.ok) ? (s.out ? '#19C6E8' : '#2f6f85') : '#9fb4ca') });
    const X = h => ((h[0] - (tAcc - 8)) / 8 * 560).toFixed(1); q('#gvc').setAttribute('points', hist.map(h => `${X(h)},${(176 - h[1] / 9 * 74).toFixed(1)}`).join(' ')); q('#gout').setAttribute('points', hist.map(h => `${X(h)},${h[2] ? 24 : 84}`).join(' '));
    const wn = st.warn.join('|'); if (wn !== lastWn) { lastWn = wn; A.warn = st.warn; paintChk(); if (st.warn.length) say('w' + wn.slice(0, 12), st.warn[0], 'explain') }
    if (!solved && A.ok && cyc >= 3 && (seenHi.size || seenLo.size)) { solved = true; q('#win').hidden = false; Snd.sfx('confirmMenu'); say('win', 'Hebat! Rangkaianmu berosilasi. output berkedip karena kapasitor mengisi sampai 2/3 VCC lalu mengosong sampai 1/3 VCC.', 'happy'); sbar() } };
  const base = scene.cleanup; scene.cleanup = () => { $('#scene').classList.remove('wide'); cancelAnimationFrame(raf); removeEventListener('keydown', kd, true); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); if (osc) { try { osc.stop() } catch { } } base() };
  A = analyze(); render(); raf = requestAnimationFrame(frame);
  S.d.say([...entryExtra('gwen'), ['Selamat datang di ruang simulasi. Kali ini kamu yang merakit rangkaian flip-flop 555 dari nol.', 'talk'], ['Ambil komponen di kiri, lalu tarik jalur dari terminal ke terminal. Tombol Cek menunjukkan bagian yang belum benar, dan Skema menampilkan gambar acuan.', 'explain'], ...SL.enter('sim')]);
};
})();

/* obrolan ringan & petunjuk tambahan untuk kedua pemandu */
['arteis', 'arteis2', 'arteis3'].forEach(k => D[k] && D[k].chat && D[k].chat.push(['Santai saja, nggak ada yang buru-buru. Pelan-pelan juga asal paham.', 'talk'], ['Tips: kapasitor itu seperti ember, diisi pelan-pelan lalu dikosongkan pelan-pelan.', 'wink'], ['Jangan lupa minum, ya. Otak juga butuh dingin kayak IC.', 'happy']));
D.gwen && D.gwen.chat && D.gwen.chat.push(['Kalau jalurnya berantakan, klik jalur itu lalu tekan Hapus. Tidak ada yang marah kok.', 'happy'], ['Tips: klik area kosong waktu menarik jalur untuk membuat tikungan.', 'explain'], ['Lihat osiloskopnya! Kotak naik-turun itu irama flip-flop kita.', 'happy'], ['Kalau LED menyala terus, cek lagi: pin 2 dan pin 6 sudah tersambung?', 'talk']);
