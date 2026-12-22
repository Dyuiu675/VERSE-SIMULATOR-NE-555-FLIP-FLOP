/* ===== shell.js : dua latar video (awal vs menu/mode), tombol kembali ke menu, dan keluar dengan konfirmasi ===== */
(() => {
  const stage = document.getElementById('stage'), v1 = document.getElementById('bgv'), v2 = document.getElementById('bgv2'), cfm = document.getElementById('cfm'), ex = document.getElementById('exitscr');
  window.setBg = k => { stage.dataset.bg = k; if (k === 'main') { v2.play().catch(() => { }); setTimeout(() => v1.pause(), 1100) } else { v1.play().catch(() => { }); setTimeout(() => v2.pause(), 1100) } };
  const ask = () => { cfm.hidden = false; Snd.sfx('openOS'); document.getElementById('cfNo').focus() };
  document.getElementById('cfNo').onclick = () => { cfm.hidden = true; Snd.sfx('cancelMenu') };
  document.getElementById('cfYes').onclick = () => { cfm.hidden = true; Snd.sfx('confirmMenu'); Snd.stop(); [v1, v2].forEach(v => v.pause()); if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => { }); ex.hidden = false; try { window.close() } catch (e) { } };
  document.getElementById('exitBack').onclick = () => location.reload();
  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; if (b.dataset.act === 'menu') { Snd.sfx('cancelMenu'); go('menu') } else if (b.dataset.act === 'exit') ask() });
  document.addEventListener('keydown', e => { if (!cfm.hidden && e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); document.getElementById('cfNo').click() } }, true);
})();

/* ===== loading screen antar panel ===== */
const Loader = (() => {
  const el = document.getElementById('loader'), v = el.querySelector('video'), bar = el.querySelector('i'), pc = el.querySelector('b'), MIN = 1900;
  const NAME = { menu: 'Menu Utama', library: 'Library', materi: 'Materi', simulasi: 'Simulasi', latihan: 'Latihan', evaluasi: 'Evaluasi', settings: 'Pengaturan' };
  const TIP = ['Pin 2 dan pin 6 disatukan agar NE555 bekerja astabil.', 'Kapasitor yang lebih besar membuat LED berkedip lebih lambat.', 'Selalu pasang resistor seri pada LED.', 'Pin 4 (RESET) dihubungkan ke VCC agar tidak mereset sendiri.'];
  let t0 = 0, raf = 0, n = 0;
  const set = p => { bar.style.width = p + '%'; pc.textContent = Math.round(p) + '%' };
  const tick = () => { set(Math.min(92, (performance.now() - t0) / MIN * 92)); raf = requestAnimationFrame(tick) };
  return {
    async show(id) { el.querySelector('h2').textContent = NAME[id] || 'Cerita'; el.querySelector('p').textContent = 'Tips: ' + TIP[n++ % TIP.length]; el.classList.add('on'); v.currentTime = 0; v.play().catch(() => { }); t0 = performance.now(); tick(); await wait(350) },
    async hide() { await wait(Math.max(0, MIN - (performance.now() - t0))); cancelAnimationFrame(raf); set(100); await wait(250); el.classList.remove('on'); setTimeout(() => { if (!el.classList.contains('on')) v.pause() }, 450) }
  };
})();
