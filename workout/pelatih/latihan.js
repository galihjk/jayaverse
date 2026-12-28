// latihan.js — membaca gerakan dumbbell dari pose kamera dan menghitung ulangannya, per pemain.
// Setiap gerakan diringkas menjadi satu angka u: 0 = posisi awal, 1 = gerakan penuh. Satu ulangan = u naik sampai cukup penuh
// lalu kembali. Bahan: landmark halus dari js/gerak.js (p.lm). Semua ukuran relatif terhadap badan pemain saat berdiri tegak.
(function () {
  const PL = window.PL, { min, max, abs } = Math, jepit = (x, a, b) => max(a, min(b, x));
  // Angka gerakan penuh diukur dari pose pelatih (uji/orang-tiruan.js), BELUM disetel dengan orang sungguhan.
  // penuhRdl lebih rendah: dari kamera laptop bacaannya paling lemah (uji ulang pemilik: 0,67–1,05 untuk gerakan yang benar)
  const A = PL.AMBANG_LATIHAN = { penuhRdl: 0.60, mulai: 0.25, kembali: 0.32, penuh: 0.70, separuh: 0.42, jongkok: 0.42, lunge: 0.48, thrusterJongkok: 0.62 };

  // ukuran mentah satu pemain; satuan "badan" = jarak bahu ke pinggul saat berdiri
  function ukur(lm) {
    const t = (a, b) => (lm[a].y + lm[b].y) / 2, lihat = (a, b) => min(lm[a].v, lm[b].v);
    // tangan: rata-rata kedua sisi; kalau satu sisi tertutup, pakai sisi yang terlihat
    const sisi = (a, b) => { const x = lm[a].v > 0.4, y = lm[b].v > 0.4; return x && y ? t(a, b) : x ? lm[a].y : y ? lm[b].y : null; };
    return { bahu: t(11, 12), pinggul: t(23, 24), lutut: t(25, 26), kaki: t(27, 28), hidung: lm[0].v > 0.5 ? lm[0].y : null, tangan: sisi(15, 16), siku: sisi(13, 14), adaKaki: lihat(27, 28) > 0.5, adaBadan: lihat(11, 12) > 0.5 && lihat(23, 24) > 0.5 };
  }
  // tegak = paha dan betis sama-sama lurus ke bawah, tidak bergantung jarak ke kamera
  const tegak = m => m.adaKaki && m.adaBadan && m.pinggul > m.bahu && (m.lutut - m.pinggul) > 0.72 * (m.kaki - m.lutut);

  // b = besaran relatif: turun (pinggul mendekati lantai), badan (panjang badan di gambar; memendek saat membungkuk),
  // tangan & siku (di atas bahu = positif). Hasil: u, atau teks bila posisinya belum bisa dibaca.
  const TANPA_KAKI = 'Kaki belum terlihat', TANPA_TANGAN = 'Tangan belum terlihat';
  // Condong dari depan sulit dilihat: badan yang miring 30° hanya memendek ±7–11% di gambar, 40° ±15–20%, 53° ±30–36%. Karena itu
  // dipakai yang paling jelas dari dua tanda: badan memendek, atau kepala mendekati pinggul. 1 = kira-kira 50–55°.
  const condong = b => max((1 - b.badan) / 0.31, b.kepala == null ? 0 : b.kepala / 0.39);
  const angkat = b => jepit((b.tangan - 0.10) / 0.88, 0, 1.2);
  PL.BACA = {
    squat: b => b.turun == null ? TANPA_KAKI : b.turun / A.jongkok,
    lunge: b => b.turun == null ? TANPA_KAKI : b.turun / A.lunge,
    press: b => b.tangan == null ? TANPA_TANGAN : angkat(b),
    curl: b => b.tangan == null || b.siku == null ? TANPA_TANGAN : b.siku > -0.18 ? 'Siku tetap di samping badan' : (b.tangan + 1.0) / 0.85,
    raise: b => b.tangan == null || b.siku == null ? TANPA_TANGAN : min((b.siku + 0.55) / 0.48, (b.tangan + 1.0) / 0.9),
    // Condong tidak menjadi syarat: dari depan MediaPipe bisa keliru total (badan membungkuk terbaca lebih panjang), dari samping
    // jelas (temuan pemilik 26-12-2026). Jadi yang dihitung tarikan siku dan tangan; condong hanya memunculkan saran.
    row: (b, s, w) => {
      if (b.siku == null || b.tangan == null) return TANPA_TANGAN; if (b.tangan > -0.22) return 'Tarik siku ke belakang, bukan ke atas';
      if (condong(b) > 0.17) s.tCondong = w; s.saran = w - (s.tCondong == null ? (s.tCondong = w) : s.tCondong) > 4 ? 'Condongkan badan, berdiri menyerong' : '';
      return min((b.siku + 0.58) / 0.34, (b.tangan + 1.08) / 0.38); },
    rdl: b => b.turun != null && b.turun > 0.30 ? 'Lutut jangan terlalu menekuk' : condong(b),
    // dua bagian: squat mengisi separuh pertama, dorongan ke atas mengisi sisanya
    thruster: (b, s, w) => {
      if (b.turun == null) return TANPA_KAKI; if (b.tangan == null) return TANPA_TANGAN;
      const j = jepit(b.turun / A.jongkok, 0, 1), d = angkat(b);
      if (s.jongkok == null && j > A.thrusterJongkok) { s.jongkok = w; s.dorong = false; }
      if (s.jongkok != null) { if (d > A.separuh) s.dorong = true;   // dorongan setengah pun menutup ulangan, supaya dua ulangan dangkal tidak tergabung
        if ((s.dorong && d < A.kembali) || (!s.dorong && j < 0.3 && w - s.jongkok > 4)) s.jongkok = null; }
      return s.jongkok != null ? 0.5 + 0.5 * d : 0.5 * j;
    },
  };

  // Satu pemain. acuan = ukuran badan saat berdiri; terus disesuaikan pelan setiap kali pemain berdiri tegak dan tenang,
  // supaya maju atau mundur sedikit tidak merusak hitungan.
  PL.Pembaca = function () {
    const s = { acuan: null, tTegak: 0, id: null, u: 0, n: 0, separuh: 0, puncak: 0, bergerak: false, mulai: 0, pesan: '', bisa: false, puncakSemua: [], lama: [], tHitung: -9, jejak: {}, longgar: 1 };   // longgar < 1: gerakan yang lebih dangkal sudah dianggap penuh (tingkat Santai)
    let sisa = {};
    s.pilih = id => { Object.assign(s, { id, u: 0, n: 0, separuh: 0, puncak: 0, bergerak: false, pesan: '', bisa: false, puncakSemua: [], lama: [], tHitung: -9, jejak: {} }); sisa = {}; };
    s.lupakan = () => { s.acuan = null; s.tTegak = 0; };
    // p = pemain dari js/gerak.js; w = waktu (dtk). Hasil: 'penuh' | 'separuh' | null pada saat satu ulangan selesai
    s.maju = (p, w, dt) => {
      if (!p.lm || !p.terlihat) { s.bisa = false; s.pesan = 'Belum terlihat'; return null; }
      const m = ukur(p.lm), diam = p.tenang < 0.6;
      if (!m.adaBadan) { s.bisa = false; s.pesan = 'Belum terlihat'; return null; }
      if (tegak(m) && diam) {
        const T = m.pinggul - m.bahu, k = m.kaki - m.pinggul, h = m.hidung == null ? null : m.pinggul - m.hidung; s.tTegak += dt;
        if (!s.acuan) { if (s.tTegak > 1.2) s.acuan = { T, k, h }; }
        // hanya panjang kaki yang dipakai untuk menyesuaikan jarak ke kamera: badan ikut memendek saat pemain condong diam
        else { const r = k / s.acuan.k; if (r > 0.92 && r < 1.09) { const f = 1 + (r - 1) * min(1, dt * 0.9), c = s.acuan; c.T *= f; c.k *= f; if (c.h != null) c.h *= f; } else if (!s.id && s.tTegak > 1.5) s.acuan = { T, k, h }; }   // di luar set (squat pelan pun terbaca tegak), jauh berbeda padahal berdiri tegak diam: orangnya berganti (bertukar tempat) atau pindah jarak, jadi ukur ulang
      } else s.tTegak = 0;
      if (!s.acuan) { s.bisa = false; s.pesan = m.adaKaki ? 'Berdiri tegak sebentar' : 'Mundur sampai kaki terlihat'; return null; }
      if (!s.id || !PL.BACA[s.id]) { s.bisa = true; s.pesan = ''; return null; }
      const { T, k } = s.acuan, rel = y => y == null ? null : (m.bahu - y) / T;
      s.b = { turun: m.adaKaki ? 1 - (m.kaki - m.pinggul) / k : null, badan: (m.pinggul - m.bahu) / T, kepala: m.hidung == null || s.acuan.h == null ? null : (s.acuan.h - m.pinggul + m.hidung) / T, tangan: rel(m.tangan), siku: rel(m.siku) };
      for (const n in s.b) if (s.b[n] != null) (s.jejak[n] = s.jejak[n] || []).push(s.b[n]);   // untuk laporan
      const h = PL.BACA[s.id](s.b, sisa, w);
      if (typeof h === 'string') { s.bisa = false; s.pesan = h; s.bergerak = false; s.puncak = 0; s.u += (0 - s.u) * min(1, dt * 6); return null; }
      s.bisa = true; s.pesan = sisa.saran || ''; s.u += (jepit(h, 0, 1.15) - s.u) * min(1, dt * 14);
      if (!s.bergerak) { if (s.u > A.mulai + 0.08) { s.bergerak = true; s.puncak = s.u; s.mulai = w; } return null; }
      s.puncak = max(s.puncak, s.u);
      if (s.u > A.kembali - 0.07) return null;
      s.bergerak = false; const pk = s.puncak; s.puncak = 0;
      if (w - s.mulai < 0.7 || pk < A.separuh) return null;   // terlalu singkat atau terlalu kecil: goyangan biasa
      s.puncakSemua.push(+pk.toFixed(2)); s.lama.push(+(w - s.mulai).toFixed(1)); s.tHitung = w;
      if (pk >= (s.id === 'rdl' ? A.penuhRdl : A.penuh) * s.longgar) { s.n++; return 'penuh'; }
      s.separuh++; return 'separuh';
    };
    return s;
  };
})();
