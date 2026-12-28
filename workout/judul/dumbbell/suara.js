// suara.js — ucapan pelatih, bunyi pendek, dan musik judul "Mengangkat Langit".
// Urutan sumber ucapan: MP3 (kalau NASKAH.suara true) → suara sementara dari browser (bahasa Indonesia) → teks saja.
(function () {
  const PL = window.PL, N = window.NASKAH, baris = Object.fromEntries(N.baris.map(b => [b.id, b])), GILIRAN = { S: 0, D: 1, A: 2 };   // 2 = suara dari luar: kedua pelatih menyimak
  const S = PL.Suara = { sekarang: null, nyala: true, bicara: null, teksBeda: null };
  let ac = null, keluar = null; PL.giliran = -1;

  const suaraId = () => (window.speechSynthesis ? speechSynthesis.getVoices().filter(v => /^id\b/i.test(v.lang)) : []);
  // Damar: suara laki-laki Edge (Ardi) direndahkan sedikit, hanya untuk baris yang belum direkam. ?nada=0.7 untuk mencoba nada lain (0,5 rendah – 1 asli)
  const NADA = +(new URLSearchParams(location.search).get('nada') || 0.78), cariPria = v => v.find(x => /ardi|male|laki/i.test(x.name) && !/female/i.test(x.name));
  S.adaPria = () => !!cariPria(suaraId()); S.namaSuara = t => N.suara ? 'MP3' : t === 'D' && !S.adaPria() ? 'tanpa suara laki-laki' : (cariPria(suaraId()) || {}).name || '-';
  S.adaSementara = () => N.suara || suaraId().length > 0;
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { if (S.saatSiap) S.saatSiap(); };
  S.siapkan = () => { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); keluar = ac.createGain(); keluar.gain.value = 0.7; keluar.connect(ac.destination); } ac.resume(); } catch (e) { /* tanpa bunyi pun latihan tetap jalan */ } };

  const lamaBaca = t => Math.max(1.6, t.split(/\s+/).length * 0.42 + 0.6);
  // perkiraan lama ucapan; dikoreksi dari ucapan yang sudah selesai, supaya obrolan istirahat pas dengan waktunya
  let laju = 1; const lamaMp3 = {}; S.lama = id => lamaMp3[id] || (baris[id] ? lamaBaca(baris[id].teks) * laju : 0);   // MP3 yang sudah termuat: lama sebenarnya
  function tutup(u, wajar) { if (u.beres) return; u.beres = true; if (wajar && u.p) laju += (Math.max(0.6, Math.min(1.8, (performance.now() - u.t0) / 1000 / lamaBaca(u.teks))) - laju) * 0.25; if (u.audio) { u.audio.pause(); u.audio = null; } if (S.sekarang === u) { S.sekarang = null; PL.giliran = -1; } u.selesai(); }
  S.diam = () => { if (window.speechSynthesis) speechSynthesis.cancel(); if (S.sekarang) tutup(S.sekarang); };
  // mengucapkan satu baris; Promise selesai saat ucapannya habis
  S.ucap = id => {
    const b = baris[id]; if (!b) { console.warn('baris naskah tidak ada:', id); return Promise.resolve(); } S.diam();
    return new Promise(res => {
      const u = { id, ke: b.ke || 'P', tokoh: b.tokoh, teks: b.teks, sisa: lamaBaca(b.teks), selesai: res, beres: false }; S.sekarang = u; PL.giliran = GILIRAN[b.tokoh];
      if (!S.nyala) return;
      if (N.suara || b.rekaman) { const a = u.audio = new Audio((b.rekaman || 'suara/') + id + '.mp3');   // rekaman: baris yang memakai MP3 bersama (Kak Anti), walau suara pelatih masih suara browser
        u.sisa += 6; a.onloadedmetadata = () => { if (isFinite(a.duration)) lamaMp3[id] = a.duration; }; a.onended = () => tutup(u); a.onerror = () => { u.audio = null; u.sisa = lamaBaca(b.teks); }; a.play().catch(() => { u.audio = null; u.sisa = lamaBaca(b.teks); }); return; }
      const v = suaraId(); if (!v.length) return;
      const pria = cariPria(v), wanita = v.find(x => /gadis|female|damayanti/i.test(x.name)) || v.find(x => x !== pria) || v[0], p = new SpeechSynthesisUtterance((b.ucap || b.teks).replace(/\[[^\]]*\]\s*/g, ''));
      p.lang = 'id-ID'; p.voice = b.tokoh === 'D' ? pria || wanita : wanita; p.pitch = b.tokoh === 'D' ? (pria ? NADA : 0.45) : b.tokoh === 'A' ? 1.2 : 1; p.rate = b.tokoh === 'D' ? 0.96 : 1; u.t0 = performance.now(); u.sisa = lamaBaca(b.teks) * 1.4 + 2; p.onend = () => tutup(u, true); p.onerror = () => { u.sisa = Math.min(u.sisa, lamaBaca(b.teks)); }; u.p = p; speechSynthesis.speak(p);
    });
  };
  // ketawa penutup obrolan: klip pendek dipakai berulang, tanpa subtitle (S.sekarang tidak diisi). reaksi = [gestur Sekar, gestur Damar].
  // Tidak setiap obrolan, dan klip yang sama tidak pernah dua kali berturut-turut.
  let klipLama = '', tawaKini = null;
  S.tawa = reaksi => {
    const T = N.tawa; if (!T || !T.ada || !S.nyala || Math.random() > 0.6) return ''; const siapa = [['S', reaksi[0]], ['D', reaksi[1]]].filter(x => /^(tawa|kekeh)$/.test(x[1])); if (!siapa.length) return '';
    const [tokoh, jenis] = siapa[Math.floor(Math.random() * siapa.length)], punya = T.klip.filter(k => k.tokoh === tokoh && k.id !== klipLama), cocok = punya.filter(k => k.jenis === jenis), dari = cocok.length ? cocok : punya, k = dari[Math.floor(Math.random() * dari.length)];
    klipLama = k.id; tawaKini = new Audio('suara/' + k.id + '.mp3'); tawaKini.volume = 0.75; tawaKini.play().catch(() => {}); return k.id;
  };
  // celetukan: hanya kalau tidak ada yang sedang bicara
  S.sela = id => { if (S.sekarang) return false; S.ucap(id); return true; };
  S.maju = dt => { const u = S.sekarang; if (u && (u.sisa -= dt) <= 0) tutup(u); majuMusik(dt); };
  S.jeda = b => { if (tawaKini && !tawaKini.ended) b ? tawaKini.pause() : tawaKini.play().catch(() => {}); if (window.speechSynthesis && S.sekarang && S.sekarang.p && b) S.diam(); if (S.sekarang && S.sekarang.audio) b ? S.sekarang.audio.pause() : S.sekarang.audio.play().catch(() => {}); musik.forEach(m => { if (m.a) b ? m.a.pause() : m.mau && m.a.play().catch(() => {}); }); };

  // musik: musik/<nama>.mp3 berulang, silang-pudar, mengecil saat ada yang bicara.
  // Lagu latihan ada beberapa ("latihan", "latihan-2", ...): pulau ke-i dibuka dengan lagu ke-i, lalu bergantian terus sampai diganti
  const musik = [], LATIHAN = (N.musik || []).filter(n => /^latihan(-\d+)?$/.test(n)); S.lagu = () => musik.filter(m => m.mau).map(m => ({ nama: m.nama, t: m.a.currentTime, lama: m.a.duration, a: m.a, volume: m.a.volume }))[0];
  S.musik = (nama, ke) => { if (nama === 'latihan' && LATIHAN.length > 1) { if (ke === undefined && musik.some(m => m.mau && LATIHAN.includes(m.nama))) return; nama = LATIHAN[(ke || 0) % LATIHAN.length]; } mainkan(nama); };
  function mainkan(nama) { if (nama && !(N.musik || []).includes(nama)) nama = (N.musik || []).includes('tenang') ? 'tenang' : null;   // lagu yang belum ada diganti yang tenang
    musik.forEach(m => { if (m.nama === nama && !m.mau && m.v < 0.02) m.a.currentTime = 0; m.mau = m.nama === nama; }); if (!nama || musik.some(m => m.nama === nama)) return; const a = new Audio((N.laguBersama || {})[nama] || 'musik/' + nama + '.mp3'); a.loop = !(LATIHAN.length > 1 && LATIHAN.includes(nama)); a.volume = 0; a.play().catch(() => {}); musik.push({ nama, a, v: 0, mau: true }); }
  function majuMusik(dt) { const kini = musik.find(m => m.mau && !m.a.loop); if (kini && kini.a.duration - kini.a.currentTime < 2.5) mainkan(LATIHAN[(LATIHAN.indexOf(kini.nama) + 1) % LATIHAN.length]);   // hampir habis: lagu latihan berikutnya masuk
    musik.forEach(m => { m.v += ((m.mau && S.nyala ? (S.sekarang ? 0.16 : 0.42) : 0) - m.v) * Math.min(1, dt * 1.5); const t = m.a.currentTime, d = m.a.duration || 1e9; m.a.volume = Math.max(0, Math.min(1, m.v * Math.min(1, 0.05 + t / 1.5, (d - t) / 2.5)));   // sambungan ulang dipudarkan
      if (m.mau && m.a.paused) m.a.play().catch(() => {}); else if (!m.mau && m.v < 0.01) m.a.pause(); }); }

  function nada(f, lama, kuat, tunda = 0, tipe = 'sine') { if (!ac || !S.nyala) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + tunda; o.type = tipe; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kuat, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + lama); o.connect(g).connect(keluar); o.start(t); o.stop(t + lama + 0.05); }
  const TANGGA = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
  // nada ulangan naik terus sepanjang set, supaya kemajuan terdengar tanpa melihat layar
  S.bunyi = { penuh: (n, i) => { const f = TANGGA[Math.min(TANGGA.length - 1, n - 1)] * (i ? 0.75 : 1); nada(f, 0.7, 0.16); nada(f * 2, 0.4, 0.04, 0.03); }, separuh: () => nada(262, 0.3, 0.08, 0, 'triangle'), hitung: () => nada(660, 0.14, 0.12, 0, 'triangle'), mulai: () => nada(990, 0.4, 0.15, 0, 'triangle'), pulau: () => [523, 659, 784, 1047, 1319].forEach((f, i) => nada(f, 1.6, 0.09, i * 0.12)) };
})();
