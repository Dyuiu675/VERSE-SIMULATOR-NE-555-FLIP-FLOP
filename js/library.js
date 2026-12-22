/* ===== library.js : LIBRARY KOMPONEN — gambar, penjelasan, dan sinyal output tiap komponen (catu daya baterai 9 V) ===== */
(() => {
const L = 'assets/img/lib/';
const CAPSVG = `<svg viewBox="0 0 150 150" xmlns="http://www.w3.org/2000/svg"><rect width="150" height="150" fill="#fff"/><path d="M62 100v38M88 100v38" stroke="#8a8f98" stroke-width="5" stroke-linecap="round"/><rect x="42" y="22" width="66" height="82" rx="8" fill="#1f4e9c"/><rect x="42" y="22" width="18" height="82" rx="6" fill="#d9e2f2"/><text x="51" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="#1f4e9c">–</text><text x="84" y="52" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">47µF</text><text x="84" y="72" text-anchor="middle" font-size="11" fill="#cfe0ff">16V</text><ellipse cx="75" cy="22" rx="33" ry="6" fill="#2d63b8"/></svg>`;
const LIB = [
 { id: 'ne555', code: 'IC1', name: 'IC NE555', val: 'NE555 · kemasan DIP-8', img: 'ne555.png', sig: 'square', cap: 'Output pin 3: gelombang kotak 0 V ↔ 9 V. Dengan R1 1K, R2 10K, C 47 µF: T ≈ 0,68 s, f ≈ 1,46 Hz.',
   fn: 'Otak rangkaian. Dipakai sebagai multivibrator astabil: output pin 3 berganti HIGH dan LOW terus-menerus tanpa dipicu dari luar.', how: 'Dua komparator membandingkan tegangan kapasitor dengan 2/3 VCC (6 V) dan 1/3 VCC (3 V). Naik sampai 6 V, output jadi LOW dan pin 7 membuang muatan. Turun sampai 3 V, output kembali HIGH.', pins: '1 GND · 2 TRIG · 3 OUT · 4 RESET · 5 CTRL · 6 THR · 7 DIS · 8 VCC. Kaki 1 ada di sebelah takik/titik.', use: 'Pin 8 dan 4 ke +9 V, pin 1 ke GND, pin 2 disambung ke pin 6, pin 7 ke R1 dan R2, pin 3 ke LED dan buzzer.' },
 { id: 'r1k', code: 'R1', name: 'Resistor 1 KΩ', val: 'coklat · hitam · merah · emas', img: 'r1k.png', sig: 'tri', cap: 'Bersama R2, R1 mengatur lama kapasitor mengisi (output HIGH). Tegangan kapasitor naik 3 V → 6 V.',
   fn: 'Mengatur kecepatan pengisian kapasitor. Makin besar R1, makin lama waktu HIGH.', how: 'Arus pengisian melewati R1 dan R2 (t HIGH ≈ 0,693 × (R1+R2) × C). Gelang 1K: coklat (1), hitam (0), merah (×100), emas (toleransi 5%).', pins: 'Dua kaki, tidak berpolaritas (boleh dibalik).', use: 'Dipasang antara +9 V dan pin 7 (DIS).' },
 { id: 'r10k', code: 'R2', name: 'Resistor 10 KΩ', val: 'coklat · hitam · oranye · emas', img: 'r10k.png', sig: 'tri', cap: 'R2 menentukan lama pengisian dan pengosongan. Kapasitor naik-turun di antara 3 V dan 6 V.',
   fn: 'Dilewati arus saat kapasitor mengisi dan satu-satunya jalur saat kapasitor mengosong (output LOW).', how: 't LOW ≈ 0,693 × R2 × C. Gelang 10K: coklat (1), hitam (0), oranye (×1.000).', pins: 'Dua kaki, tidak berpolaritas.', use: 'Dipasang antara pin 7 (DIS) dan pin 6 (THR).' },
 { id: 'r330', code: 'R3, R4', name: 'Resistor 330 Ω', val: 'oranye · oranye · coklat · emas', img: 'r330.png', sig: 'led', cap: 'Arus LED ≈ (9 V − 2 V) ÷ 330 Ω ≈ 21 mA saat output aktif, dan 0 mA saat padam.',
   fn: 'Pembatas arus LED supaya LED tidak terbakar.', how: 'Tegangan baterai 9 V jauh di atas tegangan LED (±2 V). Selisihnya ditanggung resistor: I = (9 − 2) ÷ 330 ≈ 21 mA.', pins: 'Dua kaki, tidak berpolaritas.', use: 'Dipasang seri dengan setiap LED (R3 untuk hijau, R4 untuk merah).' },
 { id: 'c47', code: 'C1', name: 'Kapasitor 47 µF', val: 'elektrolit · 16 V ke atas', svg: CAPSVG, sig: 'tri', cap: 'Tegangan kapasitor (pin 2/6) naik dari 3 V ke 6 V saat mengisi, lalu turun ke 3 V saat mengosong.',
   fn: 'Penentu waktu. Tanpa kapasitor, IC 555 tidak bisa berosilasi.', how: 'Mengisi lewat R1+R2, mengosong lewat R2. Makin besar nilainya, makin lambat kedipannya.', pins: 'Berpolaritas: kaki panjang (+) ke arah R2/pin 6, kaki bergaris (–) ke GND.', use: 'Dipasang antara pin 6 (THR) dan GND.' },
 { id: 'ledg', code: 'LED', name: 'LED hijau', val: '≈ 2 V · maks 20 mA', img: 'led_hijau.png', sig: 'square', cap: 'Menyala saat output pin 3 HIGH (9 V) dan padam saat LOW.',
   fn: 'Indikator output HIGH.', how: 'LED hanya menyala bila arus mengalir dari anoda (+) ke katoda (–) lewat resistor 330 Ω.', pins: 'Anoda (+) = kaki panjang, katoda (–) = kaki pendek/sisi rata.', use: 'Pin 3 → R3 330 Ω → anoda LED → katoda ke GND.' },
 { id: 'ledr', code: 'LED', name: 'LED merah', val: '≈ 2 V · maks 20 mA', img: 'led_merah.png', sig: 'square-inv', cap: 'Menyala saat output pin 3 LOW (0 V) dan padam saat HIGH, jadi kedipannya bergantian dengan LED hijau.',
   fn: 'Indikator output LOW.', how: 'Anoda dihubungkan ke +9 V lewat resistor. Arus baru mengalir saat pin 3 turun ke 0 V.', pins: 'Anoda (+) = kaki panjang, katoda (–) = kaki pendek.', use: '+9 V → R4 330 Ω → anoda LED → katoda ke pin 3.' },
 { id: 'ledy', code: 'LED', name: 'LED kuning (opsional)', val: '≈ 2 V · maks 20 mA', img: 'led_kuning.png', sig: 'square', cap: 'Dipasang seperti LED hijau: menyala saat output HIGH.',
   fn: 'Indikator tambahan bila ingin tiga lampu.', how: 'Cara kerja sama dengan LED lain, tetap butuh resistor pembatas 330 Ω.', pins: 'Anoda (+) kaki panjang, katoda (–) kaki pendek.', use: 'Boleh dipakai sebagai pengganti LED hijau.' },
 { id: 'bz', code: 'BZ', name: 'Buzzer', val: 'aktif · 5–12 V', img: 'buzzer.png', sig: 'buzz', cap: 'Berbunyi setiap kali output HIGH; bunyi terputus-putus mengikuti kedipan LED.',
   fn: 'Pemberi bunyi (opsional).', how: 'Saat dialiri 9 V dari pin 3, elemen di dalamnya bergetar dan menghasilkan nada.', pins: 'Berpolaritas: kaki (+) ke pin 3, kaki (–) ke GND.', use: 'Dicolok paralel dengan LED hijau.' },
 { id: 'pot', code: 'VR1', name: 'Potensiometer 50 KΩ', val: '50 KΩ linear', img: 'pot.png', sig: 'pot', cap: 'Geser slider: nilai total R2 berubah sehingga kecepatan kedip ikut berubah.',
   fn: 'Mengatur kecepatan kedip (opsional).', how: 'Dipasang seri dengan R2, sehingga R2 total = 10 KΩ + hambatan potensio. Makin besar hambatan, makin lambat.', pins: 'Tiga kaki: kaki tengah adalah penyapu, dua kaki tepi adalah ujung hambatan.', use: 'Seri dengan R2 (kaki tengah dan satu kaki tepi dipakai).' },
 { id: 'bat9v', code: 'BAT', name: 'Baterai 9 V', val: '9 V DC', img: 'bat9v.png', sig: 'dc', cap: 'Tegangan konstan 9 V tanpa naik-turun (arus searah).',
   fn: 'Sumber daya seluruh rangkaian (VCC = 9 V).', how: 'Kutub positif ke jalur +9 V, kutub negatif ke GND. Tegangan 9 V masih dalam batas NE555 (4,5–16 V).', pins: 'Dua kutub: (+) dan (–) pada konektor snap.', use: 'Pin 8 dan 4 ke (+), pin 1 ke (–).' }
];
// [jenis sinyal, pengertian, alasan jenis sinyal]
const INFO = {
  ne555: ['DIGITAL', 'IC (rangkaian terpadu) pewaktu yang berisi komparator, flip-flop, dan transistor pembuang muatan dalam satu chip.', 'Output pin 3 hanya punya dua keadaan, HIGH atau LOW. Tegangan di pin 2/6 yang dibacanya bersifat analog.'],
  r1k: ['ANALOG', 'Resistor adalah komponen pasif yang menghambat arus listrik. Satuannya ohm (Ω).', 'Resistor tidak membuat sinyal. Grafik menunjukkan tegangan kapasitor yang naik-turun secara kontinu.'],
  r10k: ['ANALOG', 'Resistor bernilai 10.000 ohm, di sini bersama kapasitor membentuk rangkaian pewaktu RC.', 'Resistor tidak membuat sinyal. Tegangan RC berubah sedikit demi sedikit.'],
  r330: ['DIGITAL', 'Resistor pembatas arus, dipasang seri untuk melindungi LED.', 'Resistor hanya meneruskan pola output 555: ada arus atau tidak ada arus.'],
  c47: ['ANALOG', 'Kapasitor adalah komponen penyimpan muatan listrik. Satuannya farad (F).', 'Tegangannya mengisi dan mengosong secara mulus (kontinu).'],
  ledg: ['DIGITAL', 'LED (Light Emitting Diode) adalah dioda yang memancarkan cahaya saat dialiri arus maju.', 'LED tidak membuat sinyal. Di sini ia menampilkan keadaan digital: nyala atau padam.'],
  ledr: ['DIGITAL', 'LED adalah dioda pemancar cahaya. LED merah di sini menandai output LOW.', 'Nyala dan padamnya mengikuti dua keadaan output 555.'],
  ledy: ['DIGITAL', 'LED adalah dioda pemancar cahaya, di sini sebagai indikator tambahan.', 'Hanya menampilkan dua keadaan: nyala atau padam.'],
  bz: ['DIGITAL', 'Buzzer adalah komponen yang mengubah energi listrik menjadi bunyi.', 'Buzzer aktif dikendalikan hidup atau mati oleh output 555. Bunyi yang keluar adalah gelombang analog.'],
  pot: ['ANALOG', 'Potensiometer adalah resistor yang nilai hambatannya bisa diubah dengan diputar.', 'Hambatannya berubah secara kontinu. Output 555 tetap digital, hanya frekuensinya yang berubah.'],
  bat9v: ['DC (bukan sinyal)', 'Baterai adalah sumber tegangan searah (DC) dari reaksi kimia.', 'Tegangannya tetap dan tidak membawa informasi, hanya memberi daya.']
};
SC.library = () => {
  const S = scaffold('library'); let cur = 0, raf, pot = 0, t0 = performance.now();
  S.panel.innerHTML = `<div class="lib"><div class="ll">${LIB.map((c, i) => `<button class="li" data-i="${i}"><span class="lt">${c.img ? `<img src="${L + c.img}" alt="">` : c.svg}</span><span><b>${c.name}</b><small>${c.code}</small></span></button>`).join('')}</div><div class="ld" id="ld"></div></div>`;
  const q = x => $(x, S.panel);
  const draw = () => {
    const c = LIB[cur]; $$('.li', S.panel).forEach((b, i) => b.classList.toggle('on', i === cur));
    q('#ld').innerHTML = `<div class="lh"><div class="lp">${c.img ? `<img src="${L + c.img}" alt="${c.name}">` : c.svg}</div><div><small>${c.code}</small><h3>${c.name}</h3><em>${c.val}</em><p><b>Pengertian:</b> ${INFO[c.id][1]}</p><p><b>Fungsi:</b> ${c.fn}</p></div></div>
    <div class="lk"><div><b>Cara kerja</b><p>${c.how}</p></div><div><b>Kaki / polaritas</b><p>${c.pins}</p></div><div><b>Di rangkaian ini</b><p>${c.use}</p></div></div>
    <div class="lsig"><div class="lsh"><b>OSILOSKOP · ${INFO[c.id][0]}</b><span id="lsr"></span></div><svg id="lsv" viewBox="0 0 560 150" preserveAspectRatio="none"></svg><p class="lc"><b>Jenis sinyal: ${INFO[c.id][0]}.</b> ${INFO[c.id][2]}</p><p class="lc">${c.cap}</p>${c.sig === 'pot' ? '<label class="lpot">Putar potensiometer <input type="range" id="lpr" min="0" max="100" value="' + pot + '"></label>' : ''}</div>`;
    const r = q('#lpr'); if (r) r.oninput = e => { pot = +e.target.value };
  };
  const wave = (type, t, T) => { const p = ((t % T) / T), up = .52; switch (type) {
    case 'square': return [p < up ? 9 : 0, 9, 'V'];
    case 'square-inv': return [p < up ? 0 : 9, 9, 'V'];
    case 'led': return [p < up ? 21 : 0, 21, 'mA'];
    case 'dc': return [9, 9, 'V'];
    case 'tri': return [p < up ? 9 - 6 * Math.exp(-p / .75) * 1 : 6 * Math.exp(-(p - up) / .69), 9, 'V'];
    case 'buzz': return [p < up ? (Math.floor(t * 60) % 2 ? 9 : 3) : 0, 9, 'V'];
    case 'pot': return [p < up ? 9 : 0, 9, 'V'];
  } };
  const frame = n => { raf = requestAnimationFrame(frame); const c = LIB[cur], svg = q('#lsv'); if (!svg) return;
    const t = (n - t0) / 1000, k = C5.calc(c.sig === 'pot' ? pot / 100 * C5.POT : 0), T = k.T, win = 4 * 0.68 + (c.sig === 'pot' ? 0 : 0), N = 220, pts = [];
    const sc = c.sig === 'led' ? 21 : 9; let grid = '';
    for (let g = 0; g <= 3; g++) { const y = 128 - g / 3 * 100; grid += `<path d="M30 ${y}H560" stroke="#1d5a45" stroke-opacity="${g ? .5 : .9}"/><text x="2" y="${y + 3}" font-size="9" fill="#7fe3b8" font-family="monospace">${(g * sc / 3).toFixed(g && sc === 21 ? 0 : 0)}${g === 3 ? (sc === 21 ? 'mA' : 'V') : ''}</text>` }
    for (let i = 0; i <= 8; i++) grid += `<path d="M${30 + i * 66.25} 8V128" stroke="#1d5a45" stroke-opacity=".4"/>`;
    for (let i = 0; i < N; i++) { const tt = t - win + win * i / N, v = wave(c.sig, tt, T)[0]; pts.push(`${(30 + 530 * i / N).toFixed(1)},${(128 - v / sc * 100).toFixed(1)}`) }
    svg.innerHTML = `<rect width="560" height="150" fill="#03130f"/>${grid}<polyline points="${pts.join(' ')}" fill="none" stroke="${c.sig === 'tri' ? '#F2B35A' : c.id === 'ledr' ? '#ff6b6b' : c.id === 'ledg' ? '#4ade80' : '#3fe0e8'}" stroke-width="2.6" stroke-linejoin="round"/>`;
    q('#lsr').textContent = c.sig === 'dc' ? 'DC 9 V' : `T ${f2(T)} s · f ${f2(1 / T)} Hz`; };
  q('.ll').onclick = e => { const b = e.target.closest('.li'); if (!b) return; cur = +b.dataset.i; Snd.sfx('select'); draw(); const c = LIB[cur]; S.d.line(INFO[c.id][1], 'explain'); };
  const base = scene.cleanup; scene.cleanup = () => { cancelAnimationFrame(raf); base() };
  draw(); raf = requestAnimationFrame(frame);
  S.d.say([['Selamat datang di Library Komponen. Di sini ada gambar, fungsi, dan sinyal output semua bagian rangkaian.', 'happy'], ['Klik komponen di daftar kiri. Perhatikan gelombang di bagian bawah: itu tegangan yang keluar dari komponen tersebut.', 'explain']]);
};
})();
