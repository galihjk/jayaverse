// baca-gerak.js — seberapa banyak satu pemain bergerak, dari titik badan kamera. Sengaja TIDAK menghitung langkah dan tidak menilai ketukan:
// deteksi bisa hanya 3 kali per detik sedangkan satu ketukan ±0,5 detik (pengukurannya di RANCANGAN.md bagian 6).
// Ukurannya = simpangan titik-titik badan selama 4 detik terakhir dibagi panjang badan pemain, lalu dibandingkan dengan pemanasan orang itu.
(function () {
  const PL = window.PL, { sqrt, max, min, hypot } = Math, LAMA = 4;
  // simpangan wajar tiap gerakan (orang buatan, versi ringan; hampir sama pada 3–12 deteksi per detik)
  const WAJAR = { jalan: 0.095, jalanKecil: 0.085, tepuk: 0.09, jalanBahu: 0.09, samping: 0.30, sampingDada: 0.30, tumitDepan: 0.114, langkahV: 0.21, tumitBelakang: 0.19, lutut: 0.19, lari: 0.115, jack: 0.17, raih: 0.17, tekuk: 0.066 };
  const TITIK = [[27, 1], [28, 1], [25, 0.7], [26, 0.7], [15, 0.35], [16, 0.35]];
  PL.BacaGerak = function () {
    let isi = [], tAmbil = -1, riwayat = [];
    const s = { besar: 0, acuan: 1, wajar: 0.09, tingkat: 0, bergerak: false, bisa: false, dtk: 0, tHilang: 0, belajar: false };
    s.lupa = () => { isi = []; s.besar = s.tingkat = 0; s.bergerak = false; };
    s.baru = () => { s.lupa(); riwayat = []; Object.assign(s, { acuan: 1, dtk: 0, tHilang: 0 }); };
    // pemanasan selesai: besar gerakan pemain ini dibanding wajarnya menjadi ukuran "sedang"-nya sendiri, dengan batas supaya diam tidak pernah dianggap bergerak
    s.tetapkan = () => { if (riwayat.length > 20) { const a = riwayat.slice().sort((x, y) => x - y); s.acuan = min(1.6, max(0.6, a[a.length >> 1])); } };
    let lama = null, tGanti = 0; s.gerakan = (id, w) => { const b = WAJAR[id] || 0.09; if (id !== lama) { tGanti = lama ? w : -9; s.dulu = s.wajar; lama = id; } s.wajar = w - tGanti < LAMA && w >= tGanti ? min(b, s.dulu || b) : b; };   // jendela 4 detik masih memuat gerakan sebelumnya: pakai patokan yang lebih ringan
    s.maju = (p, w, dt) => {
      s.bisa = !!(p.lm && p.terlihat); if (!s.bisa) { s.tHilang += dt; if (s.tHilang > 1) s.lupa(); return s; } s.tHilang = 0;
      if (w - tAmbil >= 0.07 || w < tAmbil) {
        const l = p.lm, v = TITIK.map(([i]) => l[i].v > 0.35 ? [l[i].x, l[i].y] : null), t = (a, b) => [(l[a].x + l[b].x) / 2, (l[a].y + l[b].y) / 2], ph = t(23, 24), bh = t(11, 12); v.push(ph, bh);
        const akhir = isi[isi.length - 1], sama = akhir && akhir.v.every((q, i) => (!q && !v[i]) || (q && v[i] && q[0] === v[i][0] && q[1] === v[i][1])); if (!sama) { isi.push({ w, v, T: hypot(ph[0] - bh[0], ph[1] - bh[1]) }); tAmbil = w; } while (isi.length && (isi[0].w < w - LAMA || isi[0].w > w)) isi.shift();
      }
      if (isi.length < 5 || w - isi[0].w < 1.5) { s.besar *= 0.98; } else {
        const T = isi.map(x => x.T).sort((a, b) => a - b)[isi.length >> 1] || 1; let jum = 0, bbt = 0;
        for (let i = 0; i < 8; i++) { const a = isi.map(x => x.v[i]).filter(Boolean); if (a.length < isi.length * 0.5 || a.length < 4) continue; const mx = a.reduce((q, x) => q + x[0], 0) / a.length, my = a.reduce((q, x) => q + x[1], 0) / a.length, b = i < 6 ? TITIK[i][1] : 1; jum += b * a.reduce((q, x) => q + (x[0] - mx) ** 2 + (x[1] - my) ** 2, 0) / a.length; bbt += b; }
        s.besar = bbt ? sqrt(jum / bbt) / T : 0;
      }
      s.tingkat = s.besar / (s.wajar * s.acuan); s.bergerak = s.besar > (s.bergerak ? 0.030 : 0.040); if (s.bergerak) s.dtk += dt; if (s.belajar && s.bergerak) riwayat.push(s.besar / s.wajar); return s;
    };
    return s;
  };
})();
