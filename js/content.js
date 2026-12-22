/* ===== content.js : materi & soal Flip-Flop IC 555 (mudah diedit) ===== */
const k = C5.calc(0), tb = (a) => `<table class="tt wide">${a.map((r, i) => `<tr>${r.map(c => i ? `<td>${c}</td>` : `<th>${c}</th>`).join('')}</tr>`).join('')}</table>`;
const MATERI = [
  { t: 'Apa Itu Flip-Flop?', e: 'talk', html: '<ul><li><b>Flip-flop</b> = rangkaian digital yang keluarannya berada pada <b>dua keadaan</b>: HIGH (1) atau LOW (0).</li><li>Tiga jenis multivibrator: <b>bistabil</b> (menahan data), <b>monostabil</b> (satu denyut), <b>astabil</b> (berkedip sendiri).</li><li>Di game ini kita merakit flip-flop <b>astabil</b> memakai IC 555: keluarannya terus berganti HIGH ↔ LOW.</li></ul>',
    say: ['Flip-flop itu rangkaian yang "membalik-balik" keluarannya: HIGH, LOW, HIGH, LOW...', 'Yang kita rakit hari ini berkedip sendiri, jadi lampunya gantian nyala. Seru deh!'] },
  { t: 'Mengenal IC 555', e: 'happy', html: tb([['Pin', 'Nama', 'Pin', 'Nama'], [1, 'GND', 8, 'VCC (+9 V)'], [2, 'Trigger', 7, 'Discharge'], [3, 'Output', 6, 'Threshold'], [4, 'Reset', 5, 'Control']]) + '<p>Di dalamnya ada dua komparator (batas <b>1/3 VCC</b> dan <b>2/3 VCC</b>) dan sebuah flip-flop.</p>',
    say: ['IC 555 punya 8 kaki. Yang paling penting: pin 3 adalah output, tempat LED kita dipasang.', 'Pin 2 dan pin 6 dibaca terus untuk memantau tegangan kapasitor.'] },
  { t: 'Daftar Komponen', e: 'calm', html: tb([['Kode', 'Nilai', 'Fungsi'], ['IC1', 'NE555', 'Pembangkit flip-flop'], ['R1', '1 KΩ', 'Pengisian kapasitor'], ['R2', '10 KΩ', 'Pengisian & pengosongan'], ['C1', '47 µF', 'Penentu waktu*'], ['R3, R4', '330 Ω', 'Pembatas arus LED'], ['LED', 'Hijau, Merah', 'Indikator output'], ['Baterai', '9 V', 'Sumber daya (+9 V)'], ['Opsional', 'Buzzer, Pot 50K', 'Bunyi & atur kecepatan']]) + '<p class="fm">*IC 555 butuh kapasitor agar bisa berosilasi.</p>',
    say: ['Ini daftar belanja rangkaian kita: IC 555, R1 1K, R2 10K, R3 dan R4 330 ohm, dua LED.', 'Buzzer dan potensiometer boleh dipasang, boleh tidak. Namanya juga opsional!'] },
  { t: 'Cara Kerja: HIGH dan LOW', e: 'talk', html: '<div class="flow"><div>HIGH<small>C mengisi lewat R1+R2<br>sampai 2/3 VCC</small></div><span>➜</span><div>LOW<small>C mengosong lewat R2<br>sampai 1/3 VCC</small></div><span>➜</span><div>HIGH<small>mengulang terus</small></div></div><p>Kapasitor mengisi dan mengosong bergantian, sehingga output pin 3 berganti-ganti tanpa henti.</p>',
    say: ['Rahasianya ada di kapasitor. Dia diisi pelan-pelan, lalu dikosongkan, berulang-ulang.', 'Saat tegangannya mencapai batas atas, output jadi LOW. Saat menyentuh batas bawah, output kembali HIGH.'] },
  { t: 'LED Hijau dan LED Merah', e: 'happy', html: tb([['Output pin 3', 'LED Hijau', 'LED Merah'], ['HIGH (1)', 'Menyala', 'Padam'], ['LOW (0)', 'Padam', 'Menyala']]) + '<p>LED hijau dipasang dari output ke GND lewat <b>R3</b>. LED merah dipasang dari +5 V ke output lewat <b>R4</b>. Jadi <b>merah = LOW</b>, <b>hijau = HIGH</b>.</p>',
    say: ['Aturannya mudah diingat: merah itu LOW, hijau itu HIGH.', 'Keduanya tidak pernah menyala bersamaan, jadi tampak seperti berkedip bergantian.'] },
  { t: 'Rumus Waktu dan Frekuensi', e: 'calm', html: `<ul><li>t<sub>HIGH</sub> = 0,693 × (R1 + R2) × C</li><li>t<sub>LOW</sub> = 0,693 × R2 × C</li><li>T = t<sub>HIGH</sub> + t<sub>LOW</sub> &nbsp;·&nbsp; f = 1 / T</li></ul><p>Dengan R1 = 1K, R2 = 10K, C = 47 µF: t<sub>HIGH</sub> ≈ <b>${f2(k.th, 2)} s</b>, t<sub>LOW</sub> ≈ <b>${f2(k.tl, 2)} s</b>, T ≈ <b>${f2(k.T, 2)} s</b>, f ≈ <b>${f2(k.f, 2)} Hz</b>.</p>`,
    say: ['Ada rumusnya, tapi tenang. Tinggal masukkan nilai R dan C.', 'Hasilnya sekitar satu kedipan lengkap tiap 0,68 detik. Coba buktikan di Simulasi!'] },
  { t: 'Buzzer (Opsional)', e: 'talk', html: '<ul><li>Buzzer dicolok <b>sejajar dengan LED merah</b> (pada jalur yang sama).</li><li>Karena jalurnya sama, buzzer <b>berbunyi bersamaan</b> dengan LED merah, yaitu saat output <b>LOW</b>.</li><li>Kalau dicolok di jalur LED hijau, buzzer ikut hijau (bunyi saat HIGH).</li></ul>',
    say: ['Buzzer itu "teman" LED. Dicolok di jalur mana, dia ikut nyala bareng LED di jalur itu.', 'Kalau dicolok di sisi merah, bunyinya muncul tiap lampu merah menyala. Tit... tit...'] },
  { t: 'Potensiometer (Opsional)', e: 'happy', html: `<ul><li>Potensiometer 50K dipasang <b>seri dengan R2</b>.</li><li>Diputar ke hambatan <b>kecil</b> → kedipan <b>cepat</b>.</li><li>Diputar ke hambatan <b>besar</b> → kedipan <b>lambat</b>.</li></ul><p>Contoh: pot 50K membuat T naik dari ≈ ${f2(k.T, 2)} s menjadi ≈ <b>${f2(C5.calc(50000).T, 2)} s</b>.</p>`,
    say: ['Potensiometer itu resistor yang bisa diputar. Hambatannya berubah, kecepatan kedipnya ikut berubah.', 'Putar pelan, dan lihat lampunya makin santai atau makin ngebut!'] },
  { t: 'Ringkasan', e: 'cheer', html: tb([['Bagian', 'Ingat'], ['Output HIGH', 'LED hijau menyala'], ['Output LOW', 'LED merah menyala + buzzer (jika dicolok di sisi merah)'], ['R3, R4', 'Pembatas arus LED (330 Ω)'], ['R1, R2, C', 'Penentu kecepatan kedip'], ['Potensiometer', 'Ubah kecepatan (seri dengan R2)']]),
    say: ['Ringkasannya sudah ada. Gampang kan kalau pelan-pelan?', 'Yeay, materi selesai! Lanjut SIMULASI bareng Gwen, lalu LATIHAN dan EVALUASI ya!'] }
];

const SIM_SAY = 'Ini rangkaian flip-flop 555. Perhatikan LED hijau dan merah yang bergantian menyala, dan grafik tegangan kapasitor di sebelah kanan.';

/* ---------- LATIHAN (Arteis): soal dibuat acak ---------- */
const mcq = (q, right, wrong, hint) => { const o = shuffle([right, ...wrong]); return { kind: 'mc', q, opts: o, a: o.indexOf(right), hint } };
const CONCEPT = [
  ['Pin 8 IC 555 dihubungkan ke…', 'VCC (+9 V)', ['GND', 'Output', 'Kapasitor'], 'Pin 8 adalah kaki catu daya positif.'],
  ['Pin 1 IC 555 dihubungkan ke…', 'GND (0 V)', ['VCC', 'LED merah', 'R1'], 'Pin 1 adalah kaki ground.'],
  ['Pin 2 dan pin 6 dihubungkan agar kapasitor…', 'mengisi dan mengosong bergantian', ['tidak pernah terisi', 'selalu penuh', 'terputus dari IC'], 'Kedua pin memantau tegangan kapasitor yang sama.'],
  ['Output berubah LOW saat tegangan kapasitor mencapai…', '2/3 VCC', ['1/3 VCC', '0 V', '1/2 VCC'], 'Batas atas komparator adalah 2/3 VCC.'],
  ['Output kembali HIGH saat kapasitor mengosong sampai…', '1/3 VCC', ['2/3 VCC', '0 V', 'VCC'], 'Batas bawah komparator adalah 1/3 VCC.'],
  ['Flip-flop 555 yang berkedip sendiri disebut multivibrator…', 'astabil', ['monostabil', 'bistabil', 'statis'], 'Astabil = tidak punya keadaan stabil, terus berganti.'],
  ['Fungsi R3 dan R4 (330 Ω) pada rangkaian ini adalah…', 'pembatas arus LED', ['penentu frekuensi', 'penguat sinyal', 'pengatur tegangan IC'], 'Tanpa resistor, LED bisa rusak karena arus berlebih.']
];
const QGEN = [
  () => { const h = rnd(); return mcq(`Output pin 3 sedang ${h ? 'HIGH (1)' : 'LOW (0)'}. LED apa yang menyala?`, h ? 'LED hijau' : 'LED merah', ['LED hijau dan merah bersamaan', h ? 'LED merah' : 'LED hijau', 'Tidak ada yang menyala'].filter((x, i, a) => x !== (h ? 'LED hijau' : 'LED merah')), 'Hijau = HIGH, merah = LOW.') },
  () => { const r = rnd(); return mcq(`Buzzer dicolok sejajar LED ${r ? 'merah' : 'hijau'}. Kapan buzzer berbunyi?`, r ? 'Saat output LOW' : 'Saat output HIGH', [r ? 'Saat output HIGH' : 'Saat output LOW', 'Selalu berbunyi', 'Tidak pernah berbunyi'], 'Buzzer ikut menyala bersama LED di jalur yang sama.') },
  () => { const p = pick([0, 10000, 20000, 40000]), c = C5.calc(p), right = f2(c.T) + ' detik', w = [...new Set([c.th, c.tl, c.T * 2, c.T / 2].map(v => f2(v) + ' detik'))].filter(x => x !== right).slice(0, 3);
    return mcq(`Dengan R1 = 1K, R2 = 10K${p ? ` + potensiometer ${p / 1000}K (seri dengan R2)` : ''} dan C = 47 µF, berapa periode T satu kedipan lengkap?`, right, w, `T = 0,693 × (R1 + 2·R2) × C. R2 total = ${c.r2 / 1000}K.`) },
  () => { const c = C5.calc(0), right = f2(c.th) + ' detik', w = [c.tl, c.T, c.f].map(v => f2(v) + ' detik');
    return mcq('Dengan R1 = 1K, R2 = 10K, C = 47 µF, berapa lama LED hijau menyala (t HIGH) tiap kedipan?', right, w, 't HIGH = 0,693 × (R1 + R2) × C.') },
  () => { const b = rnd(); return mcq(`Potensiometer seri R2 diputar ke arah hambatan ${b ? 'lebih besar' : 'lebih kecil'}. Kedipan LED menjadi…`, b ? 'lebih lambat' : 'lebih cepat', [b ? 'lebih cepat' : 'lebih lambat', 'tidak berubah', 'LED tidak menyala'], 'R besar → pengisian lebih lama → kedipan lebih lambat.') },
  () => { const c = pick(CONCEPT); return mcq(c[0], c[1], c[2], c[3]) }
];
const makeSet = n => shuffle([0, 1, 2, 3, 4, 5, 5, 2, 1, 0]).slice(0, n).map(i => QGEN[i]());

const PRAISE = ['B-bukan berarti aku senang kamu benar ya! ...Tapi lumayan.', 'Hmph, kebetulan aja itu! ...Oke, oke, bagus.', 'Y-yah, itu benar. Jangan sombong dulu!'];
const OOPS = ['Salah! Dasar ceroboh!', 'Bukan itu, baka! Pikir lagi!', 'Aduh, salah tuh! Jangan menyerah, ya!'];

/* ---------- EVALUASI (Arteis): 10 soal ---------- */
const EVAL = [
  { q: 'Flip-flop adalah rangkaian yang keluarannya berada pada keadaan…', o: ['HIGH atau LOW (dua keadaan)', 'Hanya HIGH', 'Hanya LOW', 'Analog kontinu'], a: 0 },
  { q: 'Pada IC 555, pin 3 berfungsi sebagai…', o: ['Output', 'Ground', 'Reset', 'Discharge'], a: 0 },
  { q: 'Pin 1 IC 555 dihubungkan ke…', o: ['GND (0 V)', 'VCC (+9 V)', 'Output', 'Kapasitor'], a: 0 },
  { q: 'R3 dan R4 (330 Ω) pada rangkaian berfungsi sebagai…', o: ['Pembatas arus LED', 'Penentu frekuensi', 'Penguat sinyal', 'Pengatur tegangan IC'], a: 0 },
  { q: 'LED merah menyala ketika output pin 3 berlogika…', o: ['LOW (0)', 'HIGH (1)', 'Tidak tentu', 'Selalu'], a: 0 },
  { q: 'LED hijau menyala ketika output pin 3 berlogika…', o: ['HIGH (1)', 'LOW (0)', 'Tidak tentu', 'Tidak pernah'], a: 0 },
  { q: 'Buzzer dicolok sejajar LED merah. Buzzer akan berbunyi saat…', o: ['Output LOW, bersamaan dengan LED merah', 'Output HIGH, bersamaan dengan LED hijau', 'Selalu berbunyi', 'Tidak pernah berbunyi'], a: 0 },
  { q: 'Potensiometer seri R2 diputar ke hambatan lebih besar. Akibatnya…', o: ['Kedipan makin lambat', 'Kedipan makin cepat', 'Kedipan berhenti dan LED mati permanen', 'Tidak ada perubahan'], a: 0 },
  { q: 'Dengan R1 = 1K, R2 = 10K, C = 47 µF, periode T sekitar…', o: ['0,68 detik', '0,36 detik', '1,46 detik', '6,8 detik'], a: 0 },
  { q: 'Selain R1 dan R2, komponen penentu kecepatan kedip adalah…', o: ['Kapasitor', 'LED hijau', 'Buzzer', 'R3'], a: 0 }
];
const GRADES = [
  { min: 9, t: 'Sangat Baik', e: 'cheer', s: ['Wow. Kamu menguasai rangkaian flip-flop 555 ini dengan sangat baik, aku bangga banget sama kamu.', 'Hampir sempurna! Kalau ada klub elektronika, aku langsung rekrut kamu jadi wakil ketua. Ehehe~'] },
  { min: 7, t: 'Baik', e: 'happy', s: ['Bagus banget! Tinggal sedikit lagi menuju sempurna.', 'Hasil yang solid. Dasarmu kuat, tinggal dipoles.'] },
  { min: 5, t: 'Cukup', e: 'talk', s: ['Lumayan kok! Coba main lagi di Simulasi, dan kamu bakal naik kelas.', 'Setengah jalan itu tetap jalan. Ayo ulangi pelan-pelan, aku temani.'] },
  { min: 0, t: 'Perlu Belajar Lagi', e: 'talk', s: ['Hei, jangan sedih. Yuk ulang dari Materi bareng Arteis.', 'Nggak apa-apa, serius. Semua orang mulai dari sini. Kita coba lagi, ya.'] }
];

/* ---------- Credit (tampil di Pengaturan > Credit) ---------- */
const CREDIT = {
  note: 'Aset dari Doki Doki Takeover (Jorge-SunSpirit &amp; kontributor). Doki Doki Literature Club © Team Salvato. Proyek edukasi non-komersial.',
  people: [
    { img: 'arteis', name: 'Arteis', role: 'Pemandu Materi, Latihan & Evaluasi' }, { img: 'gwen', name: 'Gwen', role: 'Pemandu Menu & Simulasi' },
    { img: 'Dan Salvato', name: 'Dan Salvato', role: 'Pembuat Doki Doki Literature Club' }, { img: 'Jorge Sun Spirit', name: 'Jorge-SunSpirit', role: 'Pembuat Doki Doki Takeover' }
  ]
};
