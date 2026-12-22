/* ===== app.js : navigasi, menu, dan keempat mode ===== */
const stage = $('#stage'), chars = {}, SC = {};
let warm = Promise.resolve();
const shuffleOpts = c => { const ix = shuffle(c.o.map((_, i) => i)); return { q: c.q, opts: ix.map(i => c.o[i]), a: ix.indexOf(c.a), hint: c.hint } }; // acak urutan opsi soal evaluasi
let scene = null, together = null, busy = false;
const M = {
  library: { id: 'library', label: 'LIBRARY', key: 'arteis', music: 'bgm_materi', bg: 'lab', sub: 'Komponen & sinyal output' },
  materi: { id: 'materi', label: 'MATERI', key: 'arteis', music: 'bgm_materi', bg: 'lab', sub: 'Belajar dasar bersama kelas' },
  simulasi: { id: 'simulasi', label: 'SIMULASI', key: 'gwen', music: 'bgm_simulasi', bg: 'lab', sub: 'Rangkaian 555 interaktif' },
  latihan: { id: 'latihan', label: 'LATIHAN', key: 'arteis2', music: 'bgm_latihan', bg: 'lab', sub: 'Asah kemampuanmu' },
  evaluasi: { id: 'evaluasi', label: 'EVALUASI', key: 'arteis3', music: 'bgm_evaluasi', bg: 'lab', sub: '10 soal penilaian akhir' }
};
const SM = { n_intro: 'A_Story_of_Everyday_Life', materi: 'A_Wonderful_Happening' };   // lagu khusus Mode Cerita: pembuka & diskusi materi
const MODES = [M.materi, M.simulasi, M.latihan, M.evaluasi];
const Journey = { prev: null, last: null }; // mode terakhir yang dikunjungi, agar karakter bisa bereaksi saat pemain berpindah bagian


/* ---------- pindah layar (fade + ganti musik) ---------- */
async function go(id) {
  if (busy) return; busy = true;
  await Loader.show(id);
  if (id !== 'menu' && id !== 'settings') await warm;   // aset karakter dimuat di latar belakang setelah MULAI aktif
  if (scene) { scene.cleanup(); scene = null }
  $$('.screen').forEach(s => s.classList.remove('on'));
  if (id === 'menu') { Story.on = false; buildMenu(); Snd.music('bgm') }
  else if (id === 'settings') buildSettings();   // musik menu tetap berjalan
  else { Journey.prev = Journey.last; Journey.last = id; SC[id](); if (id === 'simulasi') Snd.stop(); else Snd.music(Story.on && SM[id] || (M[id] ? M[id].music : 'Lunchbox')) }
  await Loader.hide(); busy = false;
}

/* ---------- layar hasil: kedua karakter tampil & bergantian bicara ---------- */
function duoResult(S, frac, lines) {
  const root = $('#scene'), cw = $('.cw', root), a = chars.gwen, b = chars.arteis; S.d.say = S.d.line = S.d.advance = () => { }; clearInterval(S.d.iv);
  cw.innerHTML = ''; cw.classList.add('duo'); a.mount(cw); b.mount(cw);
  const G = frac >= .8 ? [['Wah, hebat! Kamu dan Arteis pasti bangga. Rangkaian flip-flopnya sudah kamu kuasai.', 'happy'], ['Mau lanjut? Pilih menu di sebelah kiri, atau ulangi supaya skormu makin tinggi.', 'explain']] : frac >= .5 ? [['Lumayan! Sedikit lagi. Coba buka Materi atau Simulasi lalu ulangi, pasti naik.', 'happy'], ['Pilih menu di sebelah kiri untuk lanjut belajar, ya.', 'explain']] : [['Tidak apa-apa, semua teknisi hebat pernah salah rangkai. Yuk belajar lagi pelan-pelan.', 'sad'], ['Mulai dari Simulasi bersamaku: rakit sendiri, lihat sinyalnya, lalu coba lagi.', 'explain']];
  const d = new Dialogue($('.dlg', root), b, { arteis: b, gwen: a });
  d.say([...lines.map(l => { l = typeof l === 'string' ? [l] : l; return [l[0], l[1], 'arteis'] }), ...G.map(l => [l[0], l[1], 'gwen'])]);
}

/* ---------- navigasi samping (satu desain untuk menu & semua mode) ---------- */
const NAV = [['library', 'LIBRARY', '▣'], ['story', 'CERITA', '✦'], ['materi', 'MATERI', '▤'], ['simulasi', 'SIMULASI', '◈'], ['latihan', 'LATIHAN', '✎'], ['evaluasi', 'EVALUASI', '★'], ['settings', 'PENGATURAN', '⚙']];
const navHTML = on => `<nav class="snav"><div class="lg" data-go="menu" role="button" tabindex="0" title="Ke beranda">VERSE<br>SIMULATOR<small>DASAR-DASAR TEKNIK ELEKTRONIKA</small></div>${NAV.map(([id, t, i]) => `<button class="${id === on ? 'on' : ''}" data-go="${id}"><i>${i}</i>${t}</button>`).join('')}<div class="sp"></div>${on === 'menu' ? '<button class="sx exit" data-act="exit"><i>⏻</i>KELUAR</button>' : '<button class="sx back" data-act="menu"><i>◀</i>MENU UTAMA</button>'}<small class="ver">NE555 · ASTABIL</small></nav>`;
const navGo = id => { Snd.sfx('select'); if (id === 'story') Story.start(false); else { Story.on = false; go(id) } };

/* ---------- menu utama: sidebar kiri · judul & tombol · Gwen (setengah badan, tengah) bicara · kartu misi ---------- */
function buildMenu() {
  const el = $('#menu'), sp = Story.prog(), cur = sp.step > 0 ? sp.step : sp.done ? 9 : 0, nowI = [1, 3, 5, 7].find(x => x >= cur), nowK = nowI ? [1, 3, 5, 7].indexOf(nowI) : 3;
  const names = ['Materi', 'Simulasi', 'Latihan', 'Evaluasi'], desc = ['Pelajari dasar flip-flop & IC 555', 'Rakit dan uji rangkaian sendiri', 'Asah kemampuan dengan soal acak', 'Uji pemahaman akhirmu'];
  const list = names.map((n, k) => { const x = [1, 3, 5, 7][k], c = x < cur ? 'done' : x === nowI ? 'cur' : ''; return `<li class="${c}"><i>${c === 'done' ? '✓' : k + 1}</i><span>${n}</span></li>` }).join('');
  const TIPS = { menu: 'Halo, aku Gwen! Pilih menu di sebelah kiri, atau tekan tombol merah untuk mulai petualangan 555.', story: 'Cerita itu cara paling santai belajar flip-flop. Aku temani dari awal sampai selesai!', materi: 'Mulai dari dasar dulu. Arteis siap menjelaskan sembilan halaman materi.', panduan: 'Panduan singkat: Materi dulu, lalu Simulasi, Latihan, dan terakhir Evaluasi. Mudah, kan?', simulasi: 'Di sini kamu merakit sendiri rangkaian 555. Klik pin, belokkan jalurnya, lalu lihat sinyal di osiloskop. Aku yang pandu!', latihan: 'Latihan delapan soal acak bersama Arteis. Salah itu wajar, namanya juga belajar.', evaluasi: 'Siap diuji? Sepuluh soal penilaian akhir. Kamu pasti bisa!', settings: 'Atur volume musik dan tampilan di sini.' };
  const IDLE = ['Hehe, kalau bingung mulai dari mana, coba tombol PANDUAN.', 'Tahu nggak? IC 555 itu salah satu chip paling terkenal sedunia lho.', 'Jangan lupa istirahat sebentar, ya. Mata juga perlu rehat dari layar.', 'Kalau sudah rakit rangkaian sendiri, rasanya puas banget. Coba deh!', 'Aku di sini kalau kamu butuh petunjuk. Tinggal arahkan kursor ke menu.'];
  el.innerHTML = `<div class="mbg"></div>${navHTML('menu')}<div class="mhero"><div class="ep"><b>EPISODE 01</b> / BENGKEL ELEKTRONIKA</div><h1>VERSE<br>SIMULATOR</h1><h3>OPERASI: RAKIT SINYAL</h3><p class="mdesc">Rakit sendiri rangkaian flip-flop IC 555, tarik jalurnya, lalu baca sinyalnya di osiloskop.</p><div class="mbtns"><button class="hb1" data-go="story" data-t="story">${sp.step > 0 ? 'LANJUTKAN CERITA' : 'MULAI CERITA'} <span>→</span></button><button class="hb2" data-go="materi" data-t="panduan">PANDUAN</button></div></div><aside class="mmis"><small>MISI AKTIF <b>${nowK + 1} / 04</b></small><h4>${names[nowK].toUpperCase()}</h4><p>${desc[nowK]}</p><ul>${list}</ul></aside><div class="mbub"><b class="nm">${CHARS.gwen.name}</b><p id="mtx"></p></div><div class="mchar"></div>`;
  const mc = new Character('gwen', { half: true }); mc.mount($('.mchar', el));
  let iv, lastH = performance.now(), idleT; const say = t => { clearInterval(iv); lastH = performance.now(); const x = $('#mtx', el); let i = 0; mc.setExpression(autoExpr(t, 'talk')); mc.talk(true); iv = setInterval(() => { x.textContent = t.slice(0, ++i); if (i % 3 === 1 && t[i - 1] !== ' ') Snd.tick(); if (i >= t.length) { clearInterval(iv); mc.talk(false) } }, 22) };
  const btns = $$('.snav button[data-go]', el); let sel = -1;
  TIPS.library = 'Library Komponen: lihat gambar, fungsi, dan sinyal output setiap komponen. Cocok sebelum merakit!';
  $$('[data-go]', el).forEach(b => { b.onclick = () => navGo(b.dataset.go); b.onmouseenter = () => { const id = b.dataset.t || b.dataset.go; say(TIPS[id] || TIPS.menu) } });
  const set = i => { sel = i; btns.forEach((b, k) => b.classList.toggle('sel', k === i)); Snd.sfx('scrollMenu'); say(TIPS[btns[i].dataset.go] || TIPS.menu) };
  document.onkeydown = e => { if (!el.classList.contains('on')) return; if (e.key === 'ArrowDown') set((sel + 1) % btns.length); else if (e.key === 'ArrowUp') set((sel + btns.length - 1) % btns.length); else if (e.key === 'Enter' && sel >= 0) btns[sel].click() };
  mc.el.style.pointerEvents = 'auto'; $('.mchar', el).onclick = () => say(pick(IDLE));
  idleT = setInterval(() => { if (performance.now() - lastH > 14000) say(pick(IDLE)) }, 3000);
  scene = { cleanup() { clearInterval(iv); clearInterval(idleT); mc.unmount(); document.onkeydown = null } };
  el.classList.add('on'); say(TIPS.menu);
}

/* ---------- PENGATURAN: volume musik, volume efek, mode tampilan, tata letak (tersimpan di localStorage) ---------- */
function buildSettings() {
  const el = $('#settings'), cfg = Settings.data;
  el.innerHTML = `<div class="mbg"></div><div class="top"><button class="btn sm" id="sback">◀ MENU</button><b id="stitle">PENGATURAN</b></div>
  <div class="setcard">
    <div class="srow"><label>🎵 Volume Musik <b id="mvv"></b></label><input type="range" id="mv" min="0" max="100" step="1" aria-label="Volume Musik"></div>
    <div class="srow"><label>🔊 Volume Efek Suara <b id="svv"></b></label><input type="range" id="sv" min="0" max="100" step="1" aria-label="Volume Efek Suara"></div>
    <div class="srow"><label>🖥️ Mode Tampilan</label><div class="seg" id="sdisp"><button class="btn sm" data-v="window">Jendela</button><button class="btn sm" data-v="full">Desktop Fullscreen</button></div><small id="fsn"></small></div>
    <div class="srow"><label>📱 Tata Letak</label><div class="seg" id="slay"><button class="btn sm" data-v="auto">Otomatis</button><button class="btn sm" data-v="desktop">Desktop</button><button class="btn sm" data-v="mobile">Mobile / Android</button></div><small>Otomatis menyesuaikan ukuran layar. Pilih Mobile / Android untuk tampilan ponsel.</small></div>
  </div>
  <div class="setcard credcard" hidden>
    <p class="cnote">${CREDIT.note}</p>
    ${(card => `<h3 class="clab">KARAKTER PEMANDU</h3><div class="cgrid">${CREDIT.people.slice(0, 4).map(card).join('')}</div><h3 class="clab">PEMBUAT ASET</h3><div class="cgrid cmk">${CREDIT.people.slice(4).map(card).join('')}</div>`)(c => `<div class="cp" data-k="${c.img}"><img src="assets/img/credit/${c.img}.png" alt="" width="72" height="72"><span class="ct"><b>${c.name}</b><small>${c.role}</small></span></div>`)}
  </div>
  <button class="credlink" id="scred">Credit</button>`;
  const cred = $('.credcard'), main = $('.setcard:not(.credcard)'), showCred = on => { cred.hidden = !on; main.hidden = on; $('#stitle').textContent = on ? 'CREDIT' : 'PENGATURAN'; $('#scred').textContent = on ? 'Pengaturan' : 'Credit' };
  $('#scred').onclick = () => { Snd.sfx('select'); showCred(cred.hidden) };
  const mv = $('#mv'), sv = $('#sv'), paint = (r, lab) => { r.style.setProperty('--p', r.value + '%'); $(lab).textContent = r.value + '%' };
  mv.value = Math.round(cfg.music * 100); sv.value = Math.round(cfg.sfx * 100); paint(mv, '#mvv'); paint(sv, '#svv');
  mv.oninput = () => { paint(mv, '#mvv'); Snd.setMusic(mv.value / 100); Settings.set('music', Snd.mv) };   // hanya musik latar
  sv.oninput = () => { paint(sv, '#svv'); Snd.setSfx(sv.value / 100); Settings.set('sfx', Snd.sv) };       // hanya efek suara
  sv.onchange = () => Snd.sfx('select');                                                                  // contoh suara efek
  const mark = () => {
    $$('#sdisp .btn').forEach(b => { b.classList.toggle('on', b.dataset.v === (Full.on ? 'full' : 'window')); if (b.dataset.v === 'full') b.disabled = !Full.ok });
    $$('#slay .btn').forEach(b => b.classList.toggle('on', b.dataset.v === Settings.data.layout));
    $('#fsn').textContent = Full.ok ? '' : 'Browser ini tidak mendukung layar penuh (misalnya iPhone/iPad). Di Android, gunakan Chrome.';
  };
  $('#sdisp').onclick = async e => { const b = e.target.closest('.btn'); if (!b || b.disabled) return; Snd.sfx('select'); await Full.set(b.dataset.v === 'full'); Settings.set('display', Full.on ? 'full' : 'window'); mark() };
  $('#slay').onclick = e => { const b = e.target.closest('.btn'); if (!b) return; Snd.sfx('select'); Settings.set('layout', b.dataset.v); Layout.apply(); mark() };
  addEventListener('settingschange', mark);
  const back = () => { Snd.sfx('cancelMenu'); cred.hidden ? go('menu') : showCred(false) };
  $('#sback').onclick = back; document.onkeydown = e => { if (e.key === 'Escape') back() };
  scene = { cleanup() { removeEventListener('settingschange', mark); document.onkeydown = null; el.innerHTML = '' } };
  mark(); el.classList.add('on');
}

/* ---------- kerangka scene umum (latar kelas + karakter + dialog) ---------- */
function scaffold(id) {
  if (Story.on) return Story.scaffold(id);   // Mode Cerita: potret kiri + area materi besar
  const m = M[id], el = $('#scene'), ch = chars[m.key];
  el.innerHTML = `<div class="bg" data-b="${m.bg}"></div>${navHTML(id)}<div class="top"><button class="btn sm" id="back">◀ MENU</button><b>${m.label}</b></div><div id="panel" class="panel"></div><div class="cw" data-k="${m.key}"></div><div class="dlg"></div>`;
  $$('.snav [data-go]', el).forEach(b => b.onclick = () => navGo(b.dataset.go)); ch.mount($('.cw', el)); const d = new Dialogue($('.dlg', el), ch), chat = bag(D[m.key].chat);
  const GUIDE = { materi: 'Panduan: klik SELANJUTNYA untuk halaman berikutnya, atau SEBELUMNYA kalau mau mengulang.', library: 'Panduan: pilih komponen di daftar kiri, baca penjelasannya, lalu lihat gelombang sinyal outputnya di bawah.', simulasi: 'Panduan: 1) ambil komponen di kiri, 2) klik sebuah pin, klik area kosong untuk membelok, lalu klik pin tujuan, 3) lihat sinyalnya di osiloskop.', latihan: 'Panduan: tekan MULAI, pilih satu jawaban, lalu baca penjelasannya. Ada 8 soal.', evaluasi: 'Panduan: jawab 10 soal penilaian akhir. Pilih jawaban lalu lanjut, nilaimu muncul di akhir.' };
  { const gs = d.say.bind(d); let g1 = true; d.say = (l, f) => { if (g1 && GUIDE[id]) { g1 = false; l = [...l.map(x => typeof x === 'string' ? [x] : x), [GUIDE[id], 'explain']] } gs(l, f) } }
  // obrolan bebas: karakter bicara di luar topik saat pemain diam ~25 dtk, atau saat karakternya diklik
  let last = performance.now(); const act = () => { last = performance.now() }, talk = () => { const [t, e] = chat(); d.line(t, e) };
  addEventListener('pointerdown', act, true); addEventListener('keydown', act, true);
  const idle = setInterval(() => { if (performance.now() - last > 25000 && !d.typing && !d.q.length) { last = performance.now(); talk() } }, 2000);
  let pk = 0, pkT = 0; // klik karakter berulang cepat (>=3x dalam ~2,6 dtk) -> reaksi khusus karakter
  $('.cw', el).onclick = () => {
    const now = performance.now(); if (!d.q.length) { pk = now - pkT < 2600 ? pk + 1 : 1; pkT = now } // klik yang hanya mempercepat ketikan juga terhitung
    if (d.typing || d.q.length) { d.advance(); return }
    Snd.sfx('select');
    if (pk >= 3 && D[m.key].poke) { const [t, e] = pick(D[m.key].poke); d.line(t, e) } else talk();
  };
  const back = () => { Snd.sfx('cancelMenu'); go('menu') };
  $('#back').onclick = back; document.onkeydown = e => { if (e.key === 'Escape') back() };
  el.classList.add('on');
  scene = { cleanup() { clearInterval(idle); removeEventListener('pointerdown', act, true); removeEventListener('keydown', act, true); ch.unmount(); d.destroy(); el.innerHTML = ''; document.onkeydown = null } };
  return { ch, d, panel: $('#panel'), chat };
}
const IC = { out: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="1.8" fill="currentColor"/></svg>', gate: '<svg viewBox="0 0 16 16"><path d="M5 3.5l7 4.5-7 4.5z"/></svg>', tab: '<svg viewBox="0 0 16 16"><rect x="2.5" y="2.5" width="11" height="11" rx="1.5"/><path d="M2.5 8h11M8 2.5v11"/></svg>', wire: '<svg viewBox="0 0 16 16"><path d="M2 5h6v6h4"/><circle cx="13" cy="11" r="1.4" fill="currentColor"/></svg>', best: '<svg viewBox="0 0 16 16"><path d="M8 1.8l1.9 4 4.3.5-3.2 3 .9 4.3L8 11.4l-3.9 2.2.9-4.3-3.2-3 4.3-.5z" fill="#ffd54a" stroke="none"/></svg>' };
const chipRow = a => `<div class="chips">${a.map(([i, t]) => `<span class="chip">${i ? IC[i] : ''}${t}</span>`).join('')}</div>`;
const startCard = (S, title, desc, onGo) => {
  S.panel.innerHTML = `<div class="startcard sc" data-k="${S.ch.key}"><h2>${title}</h2><div class="scb">${desc}</div><button class="btn big" id="go">MULAI</button></div>`;
  $('#go').onclick = () => { Snd.sfx('select'); onGo() };
};

/* ---------- reaksi karakter saat pemain datang dari bagian lain & terhadap skor terbaik yang tersimpan ---------- */
const entryExtra = () => [];   // 2 karakter saja: tak ada komentar silang antar-pemandu
const entryExtraOld = key => {
  if (Story.on) return [];   // Mode Cerita punya alur sendiri
  const d = D[key], f = d.from && d.from[Journey.prev], b = key === 'arteis2' ? store.get('tkm_latihan_best', 0) : key === 'arteis3' ? store.get('tkm_eval_best', null) : 0;
  const ln = f ? pick(f) : null, bl = d.enterBest && b ? pick(d.enterBest) : null, bw = bl ? [bl[0].replace('{b}', b), bl[1]] : null;
  return ln && bw ? [Math.random() < .5 ? ln : bw] : ln ? [ln] : bw ? [bw] : [];
};

/* ---------- MATERI (Arteis) ---------- */
SC.materi = () => {
  const S = scaffold('materi'); let p = 0, lastFlip = 0; const seen = new Set(), ms = new Set();
  const flipLine = () => { const now = performance.now(), fast = now - lastFlip < 2500; lastFlip = now; return fast && Math.random() < .6 ? [[pick(D.arteis.flipFast), 'happy']] : [] }; // pemain membalik halaman terlalu cepat
  const show = (intro = []) => {
    const P = MATERI[p];
    S.panel.innerHTML = `<div class="board"><div class="bt">${p + 1}. ${P.t}</div><div class="bb">${P.html}</div></div>
    <div class="nav"><button class="btn" id="pv">◀ SEBELUMNYA</button><span>${p + 1} / ${MATERI.length}</span><button class="btn" id="nx">SELANJUTNYA ▶</button><div class="qs" aria-hidden="true">${MATERI.map((_, k) => `<i class="${k < p ? 'done' : k === p ? 'cur' : ''}"></i>`).join('')}</div></div>`;
    const pv = $('#pv'), nx = $('#nx'); pv.disabled = !p; nx.disabled = p === MATERI.length - 1;
    pv.onclick = () => { p--; Snd.sfx('flip_page'); show(flipLine()) }; nx.onclick = () => { p++; Snd.sfx('flip_page'); show(flipLine()) };
    if (Story.on && p === MATERI.length - 1) { nx.disabled = false; nx.textContent = NEXT_LABEL.materi; nx.classList.add('contstory'); nx.onclick = () => { Snd.sfx('select'); Story.advance() } }   // lanjut cerita hanya setelah halaman terakhir
    const ex = Math.random() < .3 ? S.chat() : [pick(D.arteis.ex[p]), pick(['happy', 'talk', 'cheer'])];
    const extra = []; // tonggak kemajuan: separuh jalan & halaman terakhir
    if (p === 5 && !ms.has('h')) { ms.add('h'); extra.push([pick(D.arteis.half), 'cheer']) }
    if (p === MATERI.length - 1 && !ms.has('e')) { ms.add('e'); extra.push([pick(D.arteis.end), 'happy']) }
    S.d.say([...intro, ...(seen.has(p) ? [[pick(D.arteis.again), 'happy'], [P.say[0], P.e]] : [[P.say[0], P.e], ex, [P.say[1], P.e]]), ...extra, ...SL.materiPage(p, !seen.has(p)), ...(p === MATERI.length - 1 ? SL.materiEnd() : [])]); seen.add(p);
  };
  show([...entryExtra('arteis'), ...pick(D.arteis.intro), ...SL.enter('materi')]);
};

/* ---------- SIMULASI (Gwen): flip-flop astabil IC 555 ---------- */
SC.simulasi = () => {
  const S = scaffold('simulasi'); let pot = 0, hasPot = false, bz = 'none', run = true, cyc = 0, changes = 0, raf, osc, gn, tAcc = 0, okSaid = false;
  const s = { vc: .2, out: 1 }, hist = [], W = 300, H = 110;
  S.panel.innerHTML = `<div class="c5"><div class="card c5s">${circuitSVG()}</div><div class="c5r"><div class="card c5c">
    <div class="c5row"><b>Buzzer dicolok ke</b><div class="seg" id="cbz"><button class="btn sm on" data-v="none">Lepas</button><button class="btn sm" data-v="red">Merah</button><button class="btn sm" data-v="green">Hijau</button></div></div>
    <div class="c5row"><b>Potensiometer</b><button class="btn sm" id="cpt">Pasang</button><input type="range" id="cpr" min="0" max="100" value="0" disabled aria-label="Potensiometer"></div>
    <div class="c5row"><button class="btn sm" id="crun">⏸ Jeda</button><span class="c5o" id="cout"></span></div></div>
    <div class="card c5c"><div class="c5v" id="cval"></div><svg class="c5g" viewBox="0 0 ${W} ${H}"><path d="M0 ${H / 3}H${W}M0 ${H * 2 / 3}H${W}" stroke="#b9a9c8" stroke-dasharray="4 4"/><text x="3" y="${H / 3 - 3}" font-size="9" fill="#6a4a6a">2/3 VCC</text><text x="3" y="${H * 2 / 3 - 3}" font-size="9" fill="#6a4a6a">1/3 VCC</text><polyline id="gout" fill="none" stroke="#ff7eb6" stroke-width="2"/><polyline id="gvc" fill="none" stroke="#e08a00" stroke-width="2.5"/></svg><p class="tip">Kuning: tegangan kapasitor · Pink: output pin 3 (atas = HIGH)</p></div></div></div>${Story.on ? '<div class="sbar" id="csb"></div>' : ''}`;
  const q = x => $(x, S.panel), pt = () => hasPot ? pot : 0;
  const info = () => { const c = C5.calc(pt()); q('#cval').innerHTML = `R2 total <b>${f2(c.r2 / 1000, 1)} KΩ</b> · t<sub>HIGH</sub> <b>${f2(c.th)} s</b> · t<sub>LOW</sub> <b>${f2(c.tl)} s</b><br>T <b>${f2(c.T)} s</b> · f <b>${f2(c.f)} Hz</b> · duty <b>${f2(c.duty, 0)}%</b>` };
  const met = () => cyc >= 4 && changes >= 3;
  const sbar = () => { const b = $('#csb', S.panel); if (!b) return; b.innerHTML = met() ? `<button class="btn big contstory" id="sgo">${NEXT_LABEL.simulasi}</button>` : `<span>Syarat lanjut cerita: amati ${Math.min(cyc, 4)}/4 kedipan · coba ${Math.min(changes, 3)}/3 pengaturan</span>`; const g = $('#sgo', b); if (g) g.onclick = () => { Snd.sfx('select'); Story.advance() } };
  const chg = (line, e = 'explain') => { changes++; if (Story.on && !okSaid && met()) { okSaid = true; S.d.say(ST.sim.ok) } else S.d.line(line, e); sbar() };
  const buzz = on => { const c = Snd.ac; if (!c || c.state !== 'running') return; if (!osc) { osc = c.createOscillator(); gn = c.createGain(); osc.type = 'square'; osc.frequency.value = 1800; gn.gain.value = 0; osc.connect(gn); gn.connect(c.destination); osc.start() } gn.gain.setTargetAtTime(on && !Snd.muted ? .035 * clamp01(Snd.sv) : 0, c.currentTime, .01) };
  q('#cbz').onclick = e => { const b = e.target.closest('.btn'); if (!b || b.dataset.v === bz) return; bz = b.dataset.v; $$('#cbz .btn', S.panel).forEach(x => x.classList.toggle('on', x === b)); Snd.sfx('select');
    chg(bz === 'red' ? 'Buzzer dicolok sejajar LED merah. Ia berbunyi bersamaan dengan LED merah, yaitu saat output LOW.' : bz === 'green' ? 'Sekarang buzzer ikut jalur LED hijau, jadi berbunyi saat output HIGH. Jalur yang sama, kerja yang sama.' : 'Buzzer dilepas. Rangkaian dasar tetap bekerja: LED hijau dan merah bergantian.', bz === 'none' ? 'talk' : 'happy') };
  q('#cpt').onclick = () => { hasPot = !hasPot; q('#cpt').textContent = hasPot ? 'Lepas' : 'Pasang'; q('#cpt').classList.toggle('on', hasPot); q('#cpr').disabled = !hasPot; Snd.sfx('select'); info();
    chg(hasPot ? 'Potensiometer 50K dipasang seri dengan R2. Putar slider untuk mempercepat atau memperlambat kedipan.' : 'Potensiometer dilepas. Kecepatan kembali ke nilai dasar R2 = 10K.', 'talk') };
  let pd = 0; q('#cpr').oninput = e => { pot = e.target.value / 100 * C5.POT; info(); clearTimeout(pd); pd = setTimeout(() => { const c = C5.calc(pot); chg(`Hambatan R2 total ${f2(c.r2 / 1000, 1)} KΩ, periode ${f2(c.T)} detik. ${pot > C5.POT / 2 ? 'Kedipannya makin lambat.' : 'Kedipannya cukup cepat.'}`, 'explain') }, 600) };
  q('#crun').onclick = () => { run = !run; q('#crun').textContent = run ? '⏸ Jeda' : '▶ Jalan'; Snd.sfx('select') };
  const paint = () => {
    const on = paintC5(S.panel, s, { bz, pot: hasPot }); buzz(on && run);
    q('#cout').innerHTML = s.out ? '<span class="y on">Output HIGH · LED hijau</span>' : '<span class="y">Output LOW · LED merah</span>';
    const t0 = tAcc - 8, X = t => (t - t0) / 8 * W;
    q('#gvc').setAttribute('points', hist.map(h => `${X(h[0]).toFixed(1)},${(H - h[1] / C5.VCC * H).toFixed(1)}`).join(' '));
    q('#gout').setAttribute('points', hist.map(h => `${X(h[0]).toFixed(1)},${h[2] ? 8 : H - 8}`).join(' '));
  };
  let last = performance.now();
  const frame = n => { raf = requestAnimationFrame(frame); const dt = Math.min((n - last) / 1000, .05); last = n; if (!run) return; const po = s.out; C5.step(s, dt, pt()); tAcc += dt;
    if (s.out && !po) { cyc++; sbar(); if (cyc === 5 && !Story.on) S.d.line('Lima kedipan lengkap sudah lewat. Pola HIGH dan LOW ini berulang terus selama rangkaian mendapat daya.', 'happy'); else if (Story.on && !okSaid && met()) { okSaid = true; S.d.say(ST.sim.ok) } }
    hist.push([tAcc, s.vc, s.out]); while (hist.length && tAcc - hist[0][0] > 8) hist.shift(); paint() };
  const base = scene.cleanup; scene.cleanup = () => { cancelAnimationFrame(raf); if (osc) { try { osc.stop() } catch { } } base() };
  info(); sbar(); raf = requestAnimationFrame(frame);
  S.d.say([...entryExtra('gwen'), ['Selamat datang di ruang simulasi. Di sini rangkaian flip-flop 555 bekerja secara langsung di depanmu.', 'talk'], [SIM_SAY, 'explain'], ['Coba colok buzzer ke LED merah, lalu pasang potensiometer dan putar untuk mengubah kecepatan.', 'happy'], ...SL.enter('sim')]);
};

/* ---------- renderer soal (dipakai Latihan & Evaluasi) ---------- */
function renderQ(panel, Q, i, n, { reveal, onAns, next, onPick }) {
  panel.innerHTML = `<div class="qhd"><div class="qh">Soal ${i + 1} / ${n}</div>${reveal ? `<div class="qs" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'done' : k === i ? 'cur' : ''}"></i>`).join('')}</div>` : ''}</div><div class="qq">${Q.q}</div><div class="qv">${Q.vis || ''}</div><div class="qo"></div><div class="qf"></div>`;
  const o = $('.qo', panel), f = $('.qf', panel); let locked = false;
  const done = ok => { locked = true; onAns(ok); f.innerHTML = `<button class="btn" id="qn">${i + 1 < n ? 'LANJUT ▶' : 'SELESAI ▶'}</button>`; $('#qn').onclick = () => { Snd.sfx('select'); next() }; f.scrollIntoView({ block: 'nearest' }) }; // tombol aksi selalu terlihat di layar kecil
  if (Q.kind === 'tt') {
    const st = Array(Q.n).fill(-1), A = Q.g === 'NOT'; o.classList.add('ttq');
    o.innerHTML = `<table class="tt"><tr><th>A</th>${A ? '' : '<th>B</th>'}<th>Y</th></tr>${st.map((_, r) => `<tr><td>${A ? r : r >> 1}</td>${A ? '' : `<td>${r & 1}</td>`}<td><button class="cell" data-i="${r}">?</button></td></tr>`).join('')}</table><button class="btn" id="chk">CEK JAWABAN</button>`;
    o.onclick = e => {
      if (locked) return; const c = e.target.closest('.cell');
      if (c) { const r = +c.dataset.i; st[r] = st[r] < 1 ? st[r] + 1 : 0; c.textContent = st[r]; c.classList.add('set'); Snd.sfx('openOS') }
      else if (e.target.id === 'chk') { Snd.sfx('select');
        if (st.includes(-1)) { e.target.textContent = 'ISI SEMUA DULU!'; return }
        $$('.cell', o).forEach((c, r) => c.classList.add(st[r] === Q.ans[r] ? 'ok' : 'bad')); e.target.remove(); done(st.every((x, r) => x === Q.ans[r]));
      }
    };
    return;
  }
  let choice = -1; // jawaban boleh diganti sampai menekan CEK JAWABAN (Latihan) / LANJUT (Evaluasi)
  const showBtn = () => {
    if (f.firstChild) return;
    if (reveal) f.innerHTML = '<button class="btn" id="ck">CEK JAWABAN</button>', $('#ck').onclick = () => {
      Snd.sfx('select'); locked = true; const ok = choice === Q.a, bs = $$('.opt', o);
      bs[choice].classList.remove('picked'); bs[choice].classList.add(ok ? 'ok' : 'bad'); if (!ok) bs[Q.a].classList.add('ok'); done(ok);
    };
    else f.innerHTML = `<button class="btn" id="qn">${i + 1 < n ? 'LANJUT ▶' : 'SELESAI ▶'}</button>`, $('#qn').onclick = () => { Snd.sfx('select'); onAns(choice === Q.a); next() };
    f.scrollIntoView({ block: 'nearest' });
  };
  Q.opts.forEach((t, k) => {
    const b = document.createElement('button'); b.className = 'opt'; b.textContent = t;
    b.onclick = () => {
      if (locked) return; Snd.sfx('openOS'); onPick && onPick(k, choice); choice = k;
      $$('.opt', o).forEach((x, j) => x.classList.toggle('picked', j === k)); showBtn();
    };
    o.appendChild(b);
  });
}

/* ---------- LATIHAN (Arteis) ---------- */
SC.latihan = () => {
  const S = scaffold('latihan'), DN = D.arteis2, N = 8, best = () => store.get('tkm_latihan_best', 0); let qs, i, sc, good, bad, wasBad;
  const begin = () => { qs = makeSet(N); i = 0; sc = 0; good = 0; bad = 0; wasBad = false; q() };
  const q = () => {
    if (i === N / 2) { const g = sc >= N / 2 - 1; S.d.say([[pick(g ? DN.halfGood : DN.halfBad), g ? 'smug' : 'hmph'], ...SL.lat('half', g)]) } // komentar kemajuan di tengah latihan
    else if (i > 0 && i < N - 1 && Math.random() < .2) { const [t, e] = S.chat(); S.d.line(t, e) }
    else S.d.line(i === 0 ? pick(DN.first) : i === N - 1 ? pick(DN.last) : pick(DN.mid), i ? 'talk' : 'smug');
    renderQ(S.panel, qs[i], i, N, { reveal: true, next: () => ++i < N ? q() : end(),
      onPick: (k, prev) => { if (prev >= 0 && k !== prev && Math.random() < .7) S.d.line(pick(DN.change), pick(['hmph', 'smug'])) }, onAns: ok => {
      sc += ok ? 1 : 0; ok ? (good++, bad = 0) : (bad++, good = 0); const wb = wasBad; wasBad = !ok;
      if (ok) S.d.say([[DN.streakGood[good] ? pick(DN.streakGood[good]) : wb && Math.random() < .6 ? pick(DN.comeback) : pick(DN.praise), pick(['happy', 'smug'])], ...SL.lat('ok')]);
      else S.d.say([[(bad >= 2 ? pick(DN.streakBad[Math.min(bad, 3)]) : qs[i].kind === 'tt' && Math.random() < .6 ? pick(DN.ttOops) : pick(DN.oops)) + ' ' + pick(DN.hintIntro) + ' ' + qs[i].hint, pick(['angry', 'hmph'])], ...SL.lat('bad')]);
    } });
  };
  const end = () => {
    const prev = best(), rec = prev > 0 && sc > prev; if (sc > prev) store.set('tkm_latihan_best', sc);
    S.panel.innerHTML = `<div class="startcard sc res lres"><h2>Hasil Latihan</h2><div class="rbody"><div class="ring" style="--p:${sc / N * 100}%"><p class="score">${sc} / ${N}</p></div><div class="rside"><div class="stars" aria-label="${sc} dari ${N} bintang">${Array.from({ length: N }, (_, k) => `<i class="${k < sc ? 'on' : ''}">★</i>`).join('')}</div><p class="bestp">${IC.best}Skor terbaik: <b>${best()}/${N}</b></p><button class="btn big" id="go">ULANGI ↻</button></div></div></div>`;
    $('#go').onclick = () => { Snd.sfx('select'); begin() };
    if (Story.on) { Story.record('lat', sc); $('.startcard', S.panel).appendChild(Story.contBtn('latihan')) }
    const tier = sc === N ? 'perfect' : sc >= 6 ? 'good' : sc >= 4 ? 'mid' : 'low', e = { perfect: 'happy', good: 'happy', mid: 'smug', low: 'angry' }[tier];
    duoResult(S, sc / N, [[pick(DN.res[tier]), e], ...(rec ? [[pick(DN.record), 'smug']] : []), ...SL.lat('end', sc)]);
  };
  startCard(S, 'LATIHAN', `${chipRow([['out', 'Tentukan LED'], ['gate', 'Kenali komponen'], ['tab', 'Hitung waktu'], ['wire', 'Baca rangkaian']])}<p class="bestp">${IC.best}Skor terbaik: <b>${best()}/${N}</b></p>`, begin);
  S.d.say([...entryExtra('arteis2'), ...pick(DN.intro), ...SL.enter('lat')]);
};

/* ---------- EVALUASI (Arteis) ---------- */
SC.evaluasi = () => {
  const S = scaffold('evaluasi'), DM = D.arteis3, N = EVAL.length, best = () => store.get('tkm_eval_best', null); let qs, i, right;
  const bestTxt = () => best() == null ? 'Belum ada' : `${best() * 10} (${best()}/${N} benar)`;
  const begin = () => { qs = shuffle(EVAL).map(c => ({ kind: 'mc', ...shuffleOpts(c) })); i = 0; right = 0; q() };
  const q = () => {
    if (i === 0) S.d.say(pick(DM.start));
    else if (i === N - 1) S.d.line(pick(DM.last), 'talk');
    else if (i === N / 2) S.d.say([[pick(DM.half), 'happy'], ...SL.eval('half')]);
    else if (Math.random() < .2) { const [t, e] = S.chat(); S.d.line(t, e) }
    else S.d.line(pick(DM.q), pick(['talk', 'wink', 'happy']));
    let swaps = 0; // berapa kali pemain mengganti jawaban pada soal ini
    renderQ(S.panel, qs[i], i, N, { reveal: false, onAns: ok => { if (ok) right++ }, next: () => ++i < N ? q() : end(),
      onPick: (k, prev) => { if (prev >= 0 && k !== prev) swaps++; if (swaps >= 3 && prev >= 0 && k !== prev) S.d.line(pick(DM.waver), 'wink'); else if (Story.on && swaps === 2 && prev >= 0 && k !== prev) S.d.say(ST.eval.swap); else if (k !== prev && Math.random() < (prev < 0 ? .4 : .85)) S.d.line(pick(prev < 0 ? DM.noted : DM.change), prev < 0 ? 'talk' : pick(['wink', 'talk'])) } });
  };
  const end = () => {
    const wrong = N - right, gr = GRADES.find(g => right >= g.min), prev = best(), rec = prev != null && right > prev; if (prev == null || right > prev) store.set('tkm_eval_best', right);
    S.panel.innerHTML = `<div class="startcard sc res"><h2>HASIL EVALUASI</h2><div class="rg"><div class="rb ok"><span>Benar</span><b>${right}</b></div><div class="rb bad"><span>Salah</span><b>${wrong}</b></div></div><p class="grade">${gr.t}</p><p class="bestp">${IC.best}Nilai terbaik: <b>${bestTxt()}</b></p><button class="btn big" id="go">ULANGI ↻</button></div>`;
    $('#go').onclick = () => { Snd.sfx('select'); begin() };
    if (Story.on) { Story.record('ev', right); $('.startcard', S.panel).appendChild(Story.contBtn('evaluasi')) }
    duoResult(S, right / N, [[pick(DM.res).replace('{r}', right).replace('{N}', N).replace('{t}', gr.t), gr.e], [pick(gr.s), gr.e], ...(rec ? [[pick(DM.record), 'happy']] : []), ...(Math.random() < .6 ? [[pick(DM.after[right >= 7 ? 'high' : right >= 5 ? 'mid' : 'low']), 'wink']] : []), ...SL.eval('end', right)]);
  };
  startCard(S, 'EVALUASI AKHIR', `${chipRow([['out', `${N} soal`], ['gate', 'Tanpa petunjuk'], ['tab', 'Jawaban bisa diganti']])}<p class="bestp">${IC.best}Nilai terbaik: <b>${bestTxt()}</b></p>`, begin);
  S.d.say([...entryExtra('arteis3'), ...pick(DM.intro), ...SL.enter('eval')]);
};

/* ---------- suara hover: scrollMenu HANYA saat pointer berpindah ke sebuah opsi ---------- */
// .sw (kotak A/B Simulasi) sengaja tidak masuk daftar: tanpa suara hover
const HOV = '.btn,.tab,.opt,.cell,.mbtn'; let hv = null, lp = null;
document.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  const t = e.target.closest ? e.target.closest(HOV) : null, old = hv, prev = lp; lp = { x: e.clientX, y: e.clientY };
  if (t === old) return; hv = t; if (!t || t.disabled) return;
  if (old && !old.isConnected && prev) { const r = t.getBoundingClientRect(); if (prev.x >= r.left && prev.x <= r.right && prev.y >= r.top && prev.y <= r.bottom) return } // elemen dirender ulang di bawah kursor, bukan hover baru
  Snd.sfx(t.matches('.opt,.cell') ? 'metronomeBar' : 'scrollMenu'); // opsi jawaban: metronomeBar
});

/* ---------- boot ---------- */
(async () => {
  Layout.init();
  document.addEventListener('pointerdown', e => spark(e, 5));
  const ico = off => `<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${off ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>'}</svg>`;
  $('#mute').innerHTML = ico(false);
  $('#mute').onclick = e => { e.currentTarget.innerHTML = ico(Snd.mute()) };
  Snd.music('bgm'); ['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, () => { if (Snd.m && Snd.cur === 'bgm' && Snd.m.paused) Snd.m.play().catch(() => { }) }, { capture: true }));   // backsound loading screen & menu (browser meminta gestur pertama)
  const btn = $('#startBtn'), msg = $('#loadmsg');
  try {
    await Snd.preload();   // SFX didecode sebelum tombol MULAI aktif
    const keys = Object.keys(CHARS);
    warm = Promise.all([...keys.map(k => Character.load(k).then(c => chars[k] = c)), loadImg('assets/img/workshop.svg')]);
    warm.catch(err => { msg.textContent = 'Gagal memuat asset.'; console.error(err) });
    msg.remove(); btn.disabled = false;
  } catch (err) { msg.textContent = 'Gagal memuat asset. Buka lewat GitHub Pages atau server lokal (python -m http.server), bukan dengan klik ganda file.'; console.error(err) }
  btn.onclick = () => { Snd.sfx('confirmMenu'); window.setBg && setBg('main'); if (Settings.data.display === 'full' && !Full.on) Full.set(true); go('menu') }; // preferensi layar penuh diterapkan saat klik pertama (syarat browser)
})();
