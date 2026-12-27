// suara.js — ucapan pelatih, bunyi pendek, dan musik judul "Mengangkat Langit".
// Urutan sumber ucapan: MP3 (kalau NASKAH.suara true) → suara sementara dari browser (bahasa Indonesia) → teks saja.
(function () {
  const PL = window.PL, N = window.NASKAH, baris = Object.fromEntries(N.baris.map(b => [b.id, b])), GILIRAN = { S: 0, D: 1, A: 2 };   // 2 = suara dari luar: kedua pelatih menyimak
  const S = PL.Suara = { sekarang: null, nyala: true, bicara: null, teksBeda: null };
  let ac = null, keluar = null; PL.giliran = -1;

  const suaraId = () => (window.speechSynthesis ? speechSynthesis.getVoices().filter(v => /^id\b/i.test(v.lang)) : []);
  S.adaSementara = () => N.suara || suaraId().length > 0;
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { if (S.saatSiap) S.saatSiap(); };
  S.siapkan = () => { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); keluar = ac.createGain(); keluar.gain.value = 0.7; keluar.connect(ac.destination); } ac.resume(); } catch (e) { /* tanpa bunyi pun latihan tetap jalan */ } };

  const lamaBaca = t => Math.max(1.6, t.split(/\s+/).length * 0.42 + 0.6);
  function tutup(u) { if (u.beres) return; u.beres = true; if (u.audio) { u.audio.pause(); u.audio = null; } if (S.sekarang === u) { S.sekarang = null; PL.giliran = -1; } u.selesai(); }
  S.diam = () => { if (window.speechSynthesis) speechSynthesis.cancel(); if (S.sekarang) tutup(S.sekarang); };
  // mengucapkan satu baris; Promise selesai saat ucapannya habis
  S.ucap = id => {
    const b = baris[id]; if (!b) { console.warn('baris naskah tidak ada:', id); return Promise.resolve(); } S.diam();
    return new Promise(res => {
      const u = { id, tokoh: b.tokoh, teks: b.teks, sisa: lamaBaca(b.teks), selesai: res, beres: false }; S.sekarang = u; PL.giliran = GILIRAN[b.tokoh];
      if (!S.nyala) return;
      if (N.suara) { const a = u.audio = new Audio('suara/' + id + '.mp3'); u.sisa += 6; a.onended = () => tutup(u); a.onerror = () => { u.audio = null; u.sisa = lamaBaca(b.teks); }; a.play().catch(() => { u.audio = null; u.sisa = lamaBaca(b.teks); }); return; }
      const v = suaraId(); if (!v.length) return;
      const pria = v.find(x => /ardi|male|laki/i.test(x.name) && !/female/i.test(x.name)), wanita = v.find(x => /gadis|female|damayanti/i.test(x.name)) || v.find(x => x !== pria) || v[0], p = new SpeechSynthesisUtterance(b.teks);
      p.lang = 'id-ID'; p.voice = b.tokoh === 'D' ? pria || wanita : wanita; p.pitch = b.tokoh === 'D' && !pria ? 0.6 : b.tokoh === 'A' ? 1.2 : 1; p.rate = 1; u.sisa = lamaBaca(b.teks) * 1.4 + 2; p.onend = () => tutup(u); p.onerror = () => { u.sisa = Math.min(u.sisa, lamaBaca(b.teks)); }; u.p = p; speechSynthesis.speak(p);
    });
  };
  // celetukan: hanya kalau tidak ada yang sedang bicara
  S.sela = id => { if (S.sekarang) return false; S.ucap(id); return true; };
  S.maju = dt => { const u = S.sekarang; if (u && (u.sisa -= dt) <= 0) tutup(u); majuMusik(dt); };
  S.jeda = b => { if (window.speechSynthesis && S.sekarang && S.sekarang.p && b) S.diam(); if (S.sekarang && S.sekarang.audio) b ? S.sekarang.audio.pause() : S.sekarang.audio.play().catch(() => {}); musik.forEach(m => { if (m.a) b ? m.a.pause() : m.mau && m.a.play().catch(() => {}); }); };

  // musik: musik/<nama>.mp3 berulang, silang-pudar, mengecil saat ada yang bicara
  const musik = [];
  S.musik = nama => { if (nama && !(N.musik || []).includes(nama)) nama = (N.musik || []).includes('tenang') ? 'tenang' : null;   // lagu yang belum ada diganti yang tenang
    musik.forEach(m => { m.mau = m.nama === nama; }); if (!nama || musik.some(m => m.nama === nama)) return; const a = new Audio('musik/' + nama + '.mp3'); a.loop = true; a.volume = 0; a.play().catch(() => {}); musik.push({ nama, a, v: 0, mau: true }); };
  function majuMusik(dt) { musik.forEach(m => { m.v += ((m.mau && S.nyala ? (S.sekarang ? 0.16 : 0.42) : 0) - m.v) * Math.min(1, dt * 1.5); const t = m.a.currentTime, d = m.a.duration || 1e9; m.a.volume = Math.max(0, Math.min(1, m.v * Math.min(1, 0.05 + t / 1.5, (d - t) / 2.5)));   // sambungan ulang dipudarkan
      if (m.mau && m.a.paused) m.a.play().catch(() => {}); else if (!m.mau && m.v < 0.01) m.a.pause(); }); }

  function nada(f, lama, kuat, tunda = 0, tipe = 'sine') { if (!ac || !S.nyala) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + tunda; o.type = tipe; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kuat, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + lama); o.connect(g).connect(keluar); o.start(t); o.stop(t + lama + 0.05); }
  const TANGGA = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
  // nada ulangan naik terus sepanjang set, supaya kemajuan terdengar tanpa melihat layar
  S.bunyi = { penuh: (n, i) => { const f = TANGGA[Math.min(TANGGA.length - 1, n - 1)] * (i ? 0.75 : 1); nada(f, 0.7, 0.16); nada(f * 2, 0.4, 0.04, 0.03); }, separuh: () => nada(262, 0.3, 0.08, 0, 'triangle'), hitung: () => nada(660, 0.14, 0.12, 0, 'triangle'), mulai: () => nada(990, 0.4, 0.15, 0, 'triangle'), pulau: () => [523, 659, 784, 1047, 1319].forEach((f, i) => nada(f, 1.6, 0.09, i * 0.12)) };
})();
