// orang-tiruan.js — pemain tiruan: pose pelatih (PL.GERAKAN) diproyeksikan menjadi 33 landmark MediaPipe, jadi penghitung
// ulangan bisa diuji dengan gerakan yang jumlahnya diketahui. Dipakai uji-latihan.cjs (Node) dan uji-kamera.html?tiruan=1|2.
// Ini membuktikan logika hitungan, BUKAN ketelitian MediaPipe terhadap orang sungguhan.
(function () {
  const PL = window.PL, { sin, cos, tan, PI } = Math;
  // o: { x: meter ke kanan gambar kamera, hadap: radian, jarak: meter, tinggi kamera, dalam: 0..1 seberapa penuh gerakannya, derau }
  PL.orangTiruan = function (K, id, w, o = {}) {
    const g = PL.GERAKAN[id], f = PL.fase(g, w), pose = structuredClone(g.pose(f.u * (o.dalam == null ? 1 : o.dalam), f));
    if (o.condong != null && pose.condong > 0.3 * o.condong && (id === 'row' || id === 'rdl')) { pose.condong = o.condong * (id === 'rdl' ? f.u : 1); pose.pz = -0.235 * sin(pose.condong); pose.kepala = 0.42 * pose.condong; }   // pemain yang kurang membungkuk
    const r = PL.selesaikan(K, pose);
    const c = cos(o.hadap || 0), s = sin(o.hadap || 0), F = 0.5 / tan((o.lapang || 48) * PI / 360), aspek = o.aspek || 4 / 3, tk = o.tinggi || 0.95, dr = o.derau || 0;
    const acak = () => (Math.random() + Math.random() + Math.random() - 1.5) * dr;
    const P = p => { const x = c * p[0] + s * p[2] + (o.x || 0), z = -s * p[0] + c * p[2], j = (o.jarak || 3) - z; return { x: 0.5 + (x / j * F) / aspek + acak(), y: 0.5 - (p[1] - tk) / j * F + acak(), z: 0, visibility: 0.95 }; };
    const T = (b, x, y, z) => P(PL.titikTulang(r.dq, b, [x, y, z])), lm = Array.from({ length: 33 }, () => T(4, 0, 1.68, 0.08));
    r.sendi.forEach((j, k) => {
      const m = k ? -1 : 1, t = r.genggam[k], pg = t.map((v, i) => v + (j.siku[i] - v) * 0.25);   // pergelangan sedikit di atas genggaman
      lm[11 + k] = P(j.bahu); lm[13 + k] = P(j.siku); lm[15 + k] = P(pg); [17, 19, 21].forEach(i => { lm[i + k] = P(t); });
      lm[23 + k] = P(j.pinggul); lm[25 + k] = P(j.lutut); lm[27 + k] = P(j.kaki);
      lm[29 + k] = T(12 + k * 9, K.A[0] * m, 0.03, -0.05); lm[31 + k] = T(13 + k * 9, K.B[0] * m, 0.02, 0.18);
    });
    return lm;
  };
})();
