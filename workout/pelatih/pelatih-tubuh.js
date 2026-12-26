// pelatih-tubuh.js — ukuran kerangka pelatih (titik sendi pose istirahat) dan fungsi angka kecil yang dipakai bersama.
// Satuan meter, lengan turun menyerong ("pose A"), menghadap +Z, kiri tokoh = +X.
(function () {
  const PL = window.PL = window.PL || {};
  const { sin, cos } = Math;
  const jepit = (x, a, b) => x < a ? a : x > b ? b : x;
  const halus = (a, b, x) => { const t = jepit((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const campur = (a, b, t) => a + (b - a) * t;
  PL.halus = halus; PL.jepit = jepit; PL.campur = campur;
  // urutan tulang: 0 panggul 1 pinggang 2 dada 3 leher 4 kepala; kiri 5 selangka 6-7 lengan atas 8 lengan bawah 9 tangan
  // 10 paha 11 betis 12 kaki 13 ujung kaki; kanan +9
  PL.JUMLAH_TULANG = 23;

  // ---------- Titik sendi (pose istirahat) ----------
  PL.kerangka = function (perempuan) {
    const sudut = 0.70, d = [sin(sudut), -cos(sudut), 0];
    const lebarBahu = perempuan ? 0.158 : 0.188;
    const S = [lebarBahu, 1.445, -0.012];
    const ua = 0.285, fa = 0.25, hg = 0.085;
    const maju = (p, n) => [p[0] + d[0] * n, p[1] + d[1] * n, p[2]];
    const E = maju(S, ua), W = maju(E, fa), G = maju(W, hg);
    return { perempuan, d, S, E, W, G, ua, fa: fa + hg, H: [0.095, 0.94, 0], K: [0.10, 0.51, 0.008], A: [0.105, 0.09, -0.012],
      B: [0.112, 0.02, 0.115] };
  };
})();
