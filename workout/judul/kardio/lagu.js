// lagu.js — lagu "Membangunkan Pagi", seluruhnya dibuat kode: angklung, petikan, bas, kendang, tepuk tangan. Temponya selalu tepat, tidak ada
// file yang diunduh, dan lapisannya bertambah selama kampung bangun. Dimainkan pelatih/irama.js. Berkas ini juga jalan di Node (uji-irama.cjs).
// Satu kalimat lagu = 32 ketukan = 8 birama = satu gerakan pelatih.
(function () {
  const PL = window.PL = window.PL || {}, { sin, exp, PI, min, max, floor } = Math, TAU = 2 * PI;
  const DASAR = 261.626;   // semua nada dihitung dari C4
  function contoh(sr) {
    let s = 12345; const acak = () => { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; }, buat = (d, f) => { const n = floor(d * sr), a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = f(i / sr, i) * min(1, (n - i) / (0.01 * sr)); return a; };
    let fase = 0, lama = 0, lama2 = 0; const atas = x => { const y = x - lama; lama = x; return y; }, rendah = (x, k) => (lama2 += (x - lama2) * k), nol = () => { fase = lama = lama2 = 0; };
    const C = {};
    nol(); C.kick = buat(0.30, t => { fase += TAU * (44 + 110 * exp(-t * 38)) / sr; return sin(fase) * exp(-t * 12) * 0.95 + acak() * exp(-t * 400) * 0.25; });
    nol(); C.dung = buat(0.34, t => { fase += TAU * (98 + 30 * exp(-t * 22)) / sr; return (sin(fase) + 0.25 * sin(fase * 2.1)) * exp(-t * 11) * 0.7; });
    nol(); C.tak = buat(0.12, t => { fase += TAU * (330 + 80 * exp(-t * 60)) / sr; return sin(fase) * exp(-t * 42) * 0.5 + atas(acak()) * exp(-t * 75) * 0.3; });
    nol(); C.tepuk = buat(0.24, t => { const e = exp(-((t % 0.011)) * 240) * (t < 0.033 ? 0.8 : 0) + (t >= 0.033 ? exp(-(t - 0.033) * 26) : 0); return rendah(atas(acak()), 0.55) * e * 0.9; });
    nol(); C.desis = buat(0.07, t => atas(acak()) * exp(-t * 70) * 0.42);
    nol(); C.kocok = buat(0.11, t => atas(acak()) * sin(PI * min(1, t / 0.09)) ** 2 * 0.24);
    // angklung: dua tabung sela satu oktaf, digoyang ±12 kali per detik
    C.angklung = buat(1.0, t => { const g = 0.62 + 0.38 * sin(TAU * 12 * t - 1.2), e = min(1, t / 0.006) * exp(-t * 3.6); return (sin(TAU * DASAR * t) * 0.55 + sin(TAU * DASAR * 2.003 * t) * 0.38 + sin(TAU * DASAR * 5.1 * t) * 0.10 * exp(-t * 16)) * g * e * 0.75; });
    C.petik = buat(0.6, t => (sin(TAU * DASAR * t) * exp(-t * 7) + 0.32 * sin(TAU * DASAR * 3.99 * t) * exp(-t * 24) + 0.12 * sin(TAU * DASAR * 9.2 * t) * exp(-t * 60)) * min(1, t / 0.002) * 0.6);
    C.bas = buat(0.62, t => { let v = 0; for (let n = 1; n < 7; n++) v += sin(TAU * DASAR / 4 * n * t) / n ** 1.4 * exp(-t * (2.2 + n * 1.8)); return v * min(1, t / 0.005) * 0.62; });
    // paduan suara "uu": harmonik lembut dengan getaran pelan
    C.paduan = buat(2.6, t => { const g = 1 + 0.004 * sin(TAU * 4.6 * t), e = min(1, t / 0.35) * min(1, (2.6 - t) / 0.7); return (sin(TAU * DASAR * t * g) * 0.5 + sin(TAU * DASAR * 2 * t) * 0.16 + sin(TAU * DASAR * 1.004 * t) * 0.4 + sin(TAU * DASAR * 3 * t) * 0.05) * e * 0.33; });
    return C;
  }

  // nada tangga mayor (derajat 0 = do); akor per birama
  const MAYOR = [0, 2, 4, 5, 7, 9, 11], nada = d => MAYOR[((d % 7) + 7) % 7] + 12 * floor(d / 7);
  const AKOR = { jalan: [0, 4, 5, 3, 0, 4, 3, 4], warung: [0, 5, 3, 4, 0, 5, 1, 4], lapangan: [3, 4, 5, 5, 3, 4, 0, 0], tenang: [0, 3, 5, 4, 0, 3, 1, 4] };
  // melodi: [ketukan, derajat]; dua bagian bergantian tiap kalimat
  const M = {
    jalan: [[[0, 4], [1, 2], [1.5, 2], [2, 4], [3, 5], [4, 4], [6, 1], [7, 2], [8, 2], [9, 0], [9.5, 0], [10, 2], [11, 4], [12, 3], [14, 2], [15, 1], [16, 4], [17, 2], [17.5, 2], [18, 4], [19, 7], [20, 6], [22, 4], [23, 4], [24, 5], [25, 4], [26, 3], [27, 1], [28, 1], [29, 2], [30, 1]],
      [[0, 7], [1.5, 7], [2, 6], [3, 4], [4, 4], [5.5, 4], [6, 5], [7, 6], [8, 7], [9.5, 7], [10, 6], [11, 4], [12, 5], [14, 3], [16, 7], [17.5, 7], [18, 8], [19, 9], [20, 8], [22, 6], [24, 5], [25, 5], [26, 4], [27, 3], [28, 4], [30, 6]]],
    warung: [[[0.5, 2], [1, 4], [2, 4], [2.5, 2], [3.5, 4], [4.5, 2], [5, 5], [6, 4], [8.5, 3], [9, 5], [10, 5], [10.5, 3], [11.5, 5], [12.5, 4], [13, 6], [14, 4], [16.5, 2], [17, 4], [18, 4], [18.5, 2], [19.5, 4], [20.5, 7], [21, 7], [22, 5], [24.5, 5], [25, 3], [26, 1], [27, 3], [28, 4], [29, 4], [30, 6]],
      [[0, 7], [0.5, 4], [1.5, 7], [2.5, 4], [3, 7], [4, 7], [4.5, 5], [5.5, 7], [6.5, 9], [8, 7], [8.5, 5], [9.5, 7], [10.5, 5], [11, 3], [12, 6], [13, 4], [14, 6], [16, 7], [16.5, 4], [17.5, 7], [18.5, 4], [19, 7], [20, 9], [21, 7], [22, 5], [24, 8], [25, 7], [26, 5], [27, 3], [28, 4], [29, 5], [30, 6]]],
    lapangan: [[[0, 5], [0.5, 7], [1.5, 7], [2, 5], [3, 7], [4, 8], [4.5, 8], [5.5, 6], [6, 8], [7, 8], [8, 9], [9, 7], [10, 5], [11, 7], [12, 9], [14, 7], [16, 5], [16.5, 7], [17.5, 7], [18, 5], [19, 7], [20, 8], [21, 6], [22, 4], [23, 6], [24, 7], [26, 4], [27, 6], [28, 7]],
      [[0, 10], [1, 9], [1.5, 7], [2.5, 9], [4, 8], [5, 8], [5.5, 6], [6.5, 8], [8, 7], [9, 9], [10, 9], [10.5, 7], [12, 7], [13, 5], [14, 4], [16, 10], [17, 9], [17.5, 7], [18.5, 9], [20, 11], [21, 9], [22, 8], [24, 7], [25, 9], [26, 11], [28, 14]]],
    tenang: [[[0, 4], [3, 5], [4, 7], [8, 5], [11, 4], [12, 1], [16, 4], [19, 5], [20, 7], [23, 9], [24, 8], [28, 4]], [[0, 9], [3, 8], [4, 7], [8, 5], [12, 6], [16, 7], [20, 5], [24, 3], [27, 1], [28, 4]]],
  };
  for (const k in M) M[k] = M[k].map(a => new Map(a.map(([t, d]) => [Math.round(t * 4), d])));
  // info: { lagu, kunci (setengah nada), lapis 0..4 } — lapis: 0 paduan + petikan, 1 + kendang & bas, 2 + angklung, 3 + tepuk & kick, 4 + petikan ramai
  function langkah(n, info) {
    const L = info.lagu || 'jalan', kunci = info.kunci || 0, lp = typeof info.lapis === 'function' ? info.lapis(n / 4) : info.lapis == null ? 3 : info.lapis, kalimat = floor(n / 128), p = ((n % 128) + 128) % 128, bir = floor(p / 16), q = p % 16, akor = AKOR[L][bir], k = [], akhir = bir === 7 && q >= 8;
    const main = (nama, nd, kuat, geser) => k.push([nama, nd, kuat, geser]);
    if (q === 0 && lp < 4) for (const d of [0, 2, 4]) main('paduan', kunci + nada(akor + d) - (akor + d > 6 ? 12 : 0), L === 'tenang' ? 0.34 : 0.20);
    // petikan: menguraikan akor
    if (L === 'tenang' ? q % 4 === 0 : q % 4 === 2 || (lp >= 4 && q % 2 === 1)) main('petik', kunci + nada(akor + [0, 2, 4, 7, 4, 2, 4, 7][(q >> 1) % 8]) + (lp >= 4 ? 12 : 0), L === 'tenang' ? 0.20 : q % 2 ? 0.10 : 0.19);
    if (lp >= 1) {
      const B = L === 'tenang' ? { 0: 0 } : L === 'warung' ? { 0: 0, 3: 0, 6: 4, 8: 0, 11: 2, 14: 4 } : { 0: 0, 4: 0, 6: 2, 8: 4, 12: 4, 14: 2 }; if (q in B) main('bas', kunci + nada(akor + B[q]) - (akor + B[q] > 6 ? 12 : 0), q ? 0.42 : 0.55);
      if (L !== 'tenang') { if (q === 0 || q === 10) main('dung', 0, 0.34); if (q === 4 || q === 7 || q === 12 || q === 15) main('tak', 0, q % 4 ? 0.13 : 0.26); main('kocok', 0, q % 4 === 2 ? 0.42 : 0.16); } else if (q % 4 === 0) main('kocok', 0, 0.18);
    }
    const md = M[L][((kalimat % 2) + 2) % 2].get(p); if (md != null && lp >= (L === 'tenang' ? 0 : 2)) main('angklung', kunci + nada(md), L === 'tenang' ? 0.20 : 0.34);
    if (lp >= 3) { if (q % 4 === 0) main('kick', 0, 0.62); if (q === 4 || q === 12) main('tepuk', 0, 0.36); if (q % 4 === 2) main('desis', 0, 0.34); }
    if (lp >= 4 && md != null && p % 8 === 0) main('angklung', kunci + nada(md + 2), 0.18);
    // isian di dua ketukan terakhir kalimat: tanda gerakan akan berganti
    if (akhir && lp >= 1 && L !== 'tenang') { main('dung', [0, 0, 3, 3, 5, 5, 8, 8][q - 8], 0.20 + 0.03 * (q - 8)); if (lp >= 3 && q >= 12) main('tepuk', 0, 0.22); }
    return k;
  }
  // mencampur ke larik (uji di Node): detik lagu, tanpa gema
  function render(bpm, info, kalimat, sr) { const C = contoh(sr), spb = 60 / bpm, out = new Float32Array(floor((kalimat * 32 * spb + 1) * sr)); for (let n = 0; n < kalimat * 128; n++) for (const [nama, nd, kuat, g] of langkah(n, info)) { const a = C[nama], r = 2 ** (nd / 12), i0 = floor((n / 4 + (g || 0)) * spb * sr); for (let i = 0; i * r < a.length - 1 && i0 + i < out.length; i++) { const x = i * r, j = floor(x); out[i0 + i] += (a[j] + (a[j + 1] - a[j]) * (x - j)) * kuat; } } return out; }
  PL.Lagu = { contoh, langkah, render };
})();
