// pelatih-gerak.js — kerangka, IK, dan pustaka gerakan dumbbell.
// Satu gerakan = tempo (daftar tahap) + pose(u, info): u = 0 posisi awal, 1 posisi puncak. Pose berupa angka saja,
// jadi perpindahan antargerakan cukup dicampur angkanya. Panjang tulang selalu tetap karena siku/lutut dicari dengan IK.
(function () {
  const PL = window.PL, { sin, cos, sqrt, hypot, max, min, PI, acos } = Math, { halus, jepit, campur } = PL;

  // ---------- Vektor & quaternion ----------
  const tb = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], kr = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const kl = (a, s) => [a[0] * s, a[1] * s, a[2] * s], tk = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const sl = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nm = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const qk = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const qb = q => [-q[0], -q[1], -q[2], q[3]];
  const qp = (q, v) => { const t = kl(sl(q, v), 2); return tb(tb(v, kl(t, q[3])), sl(q, t)); };
  const qs = (s, a) => { const h = a / 2, k = sin(h); return [s[0] * k, s[1] * k, s[2] * k, cos(h)]; };
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], Q1 = [0, 0, 0, 1];
  const qBusur = (a, b) => { const c = sl(a, b), w = 1 + tk(a, b); if (w < 1e-5) return [0, 0, 1, 0]; const l = hypot(...c, w); return [c[0] / l, c[1] / l, c[2] / l, w / l]; };
  const qCampur = (a, b, t) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
    const r = a.map((v, i) => v * (1 - t) + b[i] * s * t), l = hypot(...r); return r.map(v => v / l); };
  function qBasis(x, y, z) {
    const t = x[0] + y[1] + z[2]; let s;
    if (t > 0) { s = 0.5 / sqrt(t + 1); return [(y[2] - z[1]) * s, (z[0] - x[2]) * s, (x[1] - y[0]) * s, 0.25 / s]; }
    if (x[0] > y[1] && x[0] > z[2]) { s = 2 * sqrt(1 + x[0] - y[1] - z[2]); return [0.25 * s, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; }
    if (y[1] > z[2]) { s = 2 * sqrt(1 + y[1] - x[0] - z[2]); return [(y[0] + x[1]) / s, 0.25 * s, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; }
    s = 2 * sqrt(1 + z[2] - x[0] - y[1]); return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, 0.25 * s, (x[1] - y[0]) / s];
  }
  // kerangka ruas: y = arah tulang, z = sisi depan
  const qRuas = (arah, depan) => { const x = nm(sl(arah, depan)); return qBasis(x, arah, sl(x, arah)); };
  // IK dua ruas: sendi tengah menonjol ke arah `tonjol`
  function ik(a, t, l1, l2, tonjol) {
    let v = kr(t, a), D = hypot(...v); const n = kl(v, 1 / (D || 1)); D = jepit(D, Math.abs(l1 - l2) + 0.01, (l1 + l2) * 0.9995);
    const p = nm(kr(tonjol, kl(n, tk(tonjol, n)))), c = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), s = sqrt(max(0, 1 - c * c));
    return { tengah: tb(a, tb(kl(n, l1 * c), kl(p, l1 * s))), ujung: tb(a, kl(n, D)), sumbu: p, n };
  }

  // ---------- Pose → tulang ----------
  // pose: { px,py,pz, condong, putar, miring, pinggang, dada, kepala, bahu, kaki:[k,k], tangan:[t,t] } (indeks 0 = kiri)
  // kaki  { x, z, y, putar, jinjit, lutut }   tangan { v:[3], f, siku:[3], jempol:[3] }; v = genggaman relatif bahu,
  // x dihitung ke arah luar badan; f = 1 berarti v/siku/jempol ikut kemiringan dada.
  PL.selesaikan = function (K, p) {
    const T = new Array(PL.JUMLAH_TULANG), pasang = (i, q0, o0, q, o) => { T[i] = { q: qk(q, qb(q0)), o0, o }; };
    const P0 = [0, 0.98, 0], S10 = [0, 1.08, 0], C0 = [0, 1.22, 0], N0 = [0, 1.50, -0.015], H0 = [0, 1.585, 0];
    const qP = qk(qk(qs(Y, p.putar), qs(X, p.condong)), qs(Z, p.miring)), oP = [p.px, p.py, p.pz];
    const qS = qk(qP, qs(X, p.pinggang)), oS = tb(oP, qp(qP, kr(S10, P0)));
    const qC = qk(qS, qs(X, p.dada)), oC = tb(oS, qp(qS, kr(C0, S10)));
    const qTegak = qk(qs(Y, p.putar * 0.3), qs(X, p.kepala));
    const qN = qCampur(qC, qTegak, 0.4), oN = tb(oC, qp(qC, kr(N0, C0)));
    const qH = qCampur(qC, qTegak, 0.8), oH = tb(oN, qp(qN, kr(H0, N0)));
    pasang(0, Q1, P0, qP, oP); pasang(1, Q1, S10, qS, oS); pasang(2, Q1, C0, qC, oC); pasang(3, Q1, N0, qN, oN); pasang(4, Q1, H0, qH, oH);
    const genggam = [], sendi = [];
    [1, -1].forEach((s, i) => {
      const o = i * 9, m = v => [v[0] * s, v[1], v[2]];
      // --- lengan
      const t = p.tangan[i], ke = v => { const w = m(v), d = qp(qC, w); return [campur(w[0], d[0], t.f), campur(w[1], d[1], t.f), campur(w[2], d[2], t.f)]; };
      const L0 = m([0.03, 1.46, 0]), S0 = m(K.S), v = ke(t.v);
      // tulang selangka ikut naik saat lengan di atas kepala
      const naik = tk(nm(v), qp(qC, Y)), angkat = 0.40 * halus(-0.25, 1, naik) * halus(0.2, 0.5, hypot(...v)) + p.bahu;
      const qL = qk(qC, qs(Z, angkat * s)), oL = tb(oC, qp(qC, kr(L0, C0)));
      pasang(5 + o, Q1, L0, qL, oL);
      const bahu = tb(oL, qp(qL, kr(S0, L0))), sasaran = tb(tb(oC, qp(qC, kr(S0, C0))), v);
      const l = ik(bahu, sasaran, K.ua, K.fa, ke(t.siku));
      const d1 = nm(kr(l.tengah, bahu)), d2 = nm(kr(l.ujung, l.tengah)), sumbu = nm(sl(l.n, kl(l.sumbu, -1)));
      const d0 = m(K.d), q0 = qRuas(d0, Z), qU = qBasis(sumbu, d1, sl(sumbu, d1)), qF = qBasis(sumbu, d2, sl(sumbu, d2));
      const ayun = qk(qk(qL, qBusur(d0, qp(qb(qL), d1))), q0);
      pasang(6 + o, q0, S0, qCampur(ayun, qU, 0.35), bahu);
      pasang(7 + o, q0, S0, qU, bahu);
      pasang(8 + o, q0, m(K.E), qF, l.tengah);
      pasang(9 + o, q0, m(K.G), qRuas(d2, ke(t.jempol)), l.ujung);
      genggam.push(l.ujung);
      // --- tungkai
      const k = p.kaki[i], qK = qs(Y, k.putar * s), qJ = qk(qK, qs(X, k.jinjit));
      const A0 = m(K.A), B0 = m(K.B), bola = [k.x * s, B0[1] + k.y, k.z + K.B[2]];
      const kaki = tb(bola, qp(qJ, kr(A0, B0))), pinggul = tb(oP, qp(qP, kr(m(K.H), P0)));
      const p1 = hypot(...kr(K.K, K.H)), p2 = hypot(...kr(K.A, K.K));
      const g = ik(pinggul, kaki, p1, p2, qp(qs(Y, k.lutut * s), Z));
      const e1 = nm(kr(g.tengah, pinggul)), e2 = nm(kr(g.ujung, g.tengah)), sb = nm(sl(g.n, g.sumbu));
      pasang(10 + o, qRuas(nm(kr(m(K.K), m(K.H))), Z), m(K.H), qBasis(sb, e1, sl(sb, e1)), pinggul);
      pasang(11 + o, qRuas(nm(kr(A0, m(K.K))), Z), m(K.K), qBasis(sb, e2, sl(sb, e2)), g.tengah);
      pasang(12 + o, Q1, A0, qJ, g.ujung);
      pasang(13 + o, Q1, B0, qK, tb(g.ujung, qp(qJ, kr(B0, A0))));
      sendi.push({ bahu, siku: l.tengah, pinggul, lutut: g.tengah, kaki: g.ujung, sasaran, kakiSasaran: kaki });
    });
    // tulang → dual quaternion (q lalu bagian dual)
    const dq = new Float32Array(PL.JUMLAH_TULANG * 8);
    T.forEach((b, i) => { const t = kr(b.o, qp(b.q, b.o0)), d = qk([t[0], t[1], t[2], 0], b.q); dq.set(b.q, i * 8); dq.set(d.map(v => v / 2), i * 8 + 4); });
    return { dq, genggam, sendi, dada: { q: qC, o: oC } };
  };

  // ---------- Pustaka gerakan ----------
  const dua = f => [f(1, 0), f(-1, 1)];
  const lp = (a, b, t) => a.map((v, i) => campur(v, b[i], t));
  function dasar(ubah) {
    return Object.assign({ px: 0, py: 0.974, pz: 0, condong: 0, putar: 0, miring: 0, pinggang: 0, dada: 0, kepala: 0, bahu: 0,
      kaki: dua(() => ({ x: 0.145, y: 0, z: 0, putar: 0.18, jinjit: 0, lutut: 0.16 })),
      tangan: dua(() => ({ v: [0.085, -0.605, 0.03], f: 0, siku: [0.25, 0, -1], jempol: [0, 0, 1] })) }, ubah);
  }
  const kakiLebar = (x, putar) => dua(() => ({ x, y: 0, z: 0, putar, jinjit: 0, lutut: putar * 0.95 }));
  const jongkok = u => ({ py: 0.972 - 0.425 * u, pz: -0.185 * u, condong: 0.56 * u, pinggang: -0.06 * u, dada: -0.12 * u, kepala: 0.04 * u, kaki: kakiLebar(0.185, 0.34) });
  // engsel pinggul: kaki hampir lurus, pinggul mundur, punggung rata
  const engsel = (a, tekuk) => ({ py: 0.974 - 0.03 * sin(a) - tekuk, pz: -0.235 * sin(a), condong: a, pinggang: 0.03 * a, dada: -0.05 * a, kepala: 0.42 * a });
  // lengan dari dua arah (lengan atas, lengan bawah) relatif bahu
  const lengan = (a, b) => { const p = nm(a), q = nm(b); return [p[0] * 0.285 + q[0] * 0.335, p[1] * 0.285 + q[1] * 0.335, p[2] * 0.285 + q[2] * 0.335]; };
  const RAK = { v: [0.035, 0.075, 0.165], f: 1, siku: [0.35, -1, 0.25], jempol: [-0.25, 0.1, -1] };
  const ATAS = { v: [-0.035, 0.668, 0.015], f: 0, siku: [1, -0.1, 0.25], jempol: [-1, 0, -0.12] };

  // Mengambil / menaruh dumbbell di lantai: jongkok rendah, punggung lurus, dumbbell di samping kaki. Tangan dihitung mundur dari letak
  // dumbbell (PL.LETAK, relatif pelatih), supaya genggaman tepat di batangnya walau posenya disetel ulang.
  PL.LETAK = [0.330, 0.050, 0.070];
  const poseAmbil = u => {
    const q = { py: 0.974 - 0.600 * u, pz: -0.250 * u, condong: 0.86 * u, pinggang: -0.04 * u, dada: -0.06 * u, kepala: 0.10 * u }, putar = (v, a) => [v[1] * cos(a) - v[2] * sin(a), v[1] * sin(a) + v[2] * cos(a)];
    const a1 = q.condong, a2 = a1 + q.pinggang, a3 = a2 + q.dada, r = [putar([0, 0.10, 0], a1), putar([0, 0.14, 0], a2), putar([0, 0.225, -0.012], a3)], by = q.py + r[0][0] + r[1][0] + r[2][0], bz = q.pz + r[0][1] + r[1][1] + r[2][1];
    const h = halus(0.1, 1, u), L = PL.LETAK, v = [campur(0.085, L[0] - 0.173, h), campur(-0.605, L[1] - by, h), campur(0.03, L[2] - bz, h)];
    return dasar(Object.assign(q, { kaki: kakiLebar(campur(0.150, 0.190, u), campur(0.20, 0.42, u)), tangan: dua(() => ({ v, f: 0, siku: [0.8, 0, -0.8], jempol: [-0.1, 0, 1] })) }));
  };
  const tahapAmbil = [['turun', 1, 1.5, 'Tekuk lutut, punggung lurus', 'tarik napas'], ['pegang', 1, 0.55, '', ''], ['naik', 0, 1.25, 'Berdiri pakai tenaga kaki', 'buang napas']], fokusAmbil = 'Tekuk lutut, punggung lurus. Tenaganya dari kaki.';

  // tahap: [nama, ke u, detik, petunjuk, napas]
  PL.GERAKAN = {
    ambil: { nama: 'Ambil Dumbbell', otot: 'Paha · bokong', sorot: ['paha'], alat: 'ambil', fokus: fokusAmbil, tahap: tahapAmbil, pose: poseAmbil },
    taruh: { nama: 'Taruh Dumbbell', otot: 'Paha · bokong', sorot: ['paha'], alat: 'taruh', fokus: fokusAmbil, tahap: tahapAmbil, pose: poseAmbil },
    squat: { nama: 'Front Squat', otot: 'Paha depan · bokong · inti', sorot: ['paha'], fokus: 'Dada tegak, lutut searah ujung kaki, tumit menempel lantai.',
      tahap: [['turun', 1, 1.9, 'Turun pelan', 'tarik napas'], ['tahan', 1, 0.45, 'Tahan posisi', ''], ['naik', 0, 1.15, 'Dorong lantai', 'buang napas'], ['siap', 0, 0.5, 'Berdiri tegak', '']],
      pose: u => dasar(Object.assign(jongkok(u), { tangan: dua(() => RAK) })) },
    press: { nama: 'Shoulder Press', otot: 'Bahu · lengan belakang', sorot: ['bahu', 'trisep'], fokus: 'Perut kencang, jangan melengkungkan pinggang.',
      tahap: [['naik', 1, 1.2, 'Dorong ke atas', 'buang napas'], ['tahan', 1, 0.45, 'Tahan posisi', ''], ['turun', 0, 1.8, 'Turunkan pelan', 'tarik napas'], ['siap', 0, 0.35, 'Setinggi telinga', '']],
      pose: u => dasar({ dada: -0.05, kepala: -0.03 * u, tangan: dua(() => ({ v: [campur(0.165, -0.035, u) + 0.05 * sin(PI * u), campur(0.115, 0.668, u), campur(0.075, 0.015, u)], f: 0,
        siku: lp([0.75, -1, 0.35], ATAS.siku, u), jempol: [-1, 0, -0.12] })) }) },
    curl: { nama: 'Biceps Curl', otot: 'Lengan depan', sorot: ['bisep'], fokus: 'Siku diam di samping badan. Hanya lengan bawah yang bergerak.',
      tahap: [['naik', 1, 1.2, 'Tekuk siku', 'buang napas'], ['tahan', 1, 0.4, 'Remas', ''], ['turun', 0, 1.9, 'Turunkan pelan', 'tarik napas'], ['siap', 0, 0.35, 'Lengan lurus', '']],
      pose: u => { const a = campur(0.14, 2.32, u); return dasar({ dada: -0.02 * u, tangan: dua(() => ({ v: lengan([0.13, -1, campur(-0.03, 0.10, u)], [0.17, -cos(a), sin(a)]), f: 0,
        siku: [0.1, -0.25 * u, -1], jempol: [1, 0.05, 0.12] })) }); } },
    row: { nama: 'Bent-over Row', otot: 'Punggung · lengan depan', sorot: ['punggung'], serong: 0.95, fokus: 'Berdiri menyerong ke layar. Punggung rata seperti papan. Tarik siku ke arah pinggul.',
      tahap: [['tarik', 1, 1.1, 'Tarik siku ke belakang', 'buang napas'], ['tahan', 1, 0.5, 'Rapatkan belikat', ''], ['turun', 0, 1.7, 'Luruskan pelan', 'tarik napas'], ['siap', 0, 0.3, 'Lengan menggantung', '']],
      pose: u => dasar(Object.assign(engsel(0.92, 0.045), { bahu: -0.05 * u, kaki: kakiLebar(0.15, 0.16), tangan: dua(() => ({
        v: lengan([campur(0.02, 0.26, u), campur(-1, -0.20, u), campur(0.03, -0.95, u)], [campur(0.02, -0.03, u), -1, campur(0.0, 0.10, u)]), f: 0, siku: [0.35, 0.35, -1], jempol: [0, 0, 1] })) })) },
    rdl: { nama: 'Romanian Deadlift', otot: 'Paha belakang · pinggang bawah', sorot: ['hamstring', 'pinggang'], serong: 0.95, fokus: 'Berdiri menyerong ke layar. Dorong pinggul ke belakang. Dumbbell meluncur dekat kaki.',
      tahap: [['turun', 1, 2.0, 'Pinggul ke belakang', 'tarik napas'], ['tahan', 1, 0.35, 'Rasakan tarikan', ''], ['naik', 0, 1.3, 'Pinggul ke depan', 'buang napas'], ['siap', 0, 0.5, 'Berdiri tegak', '']],
      pose: u => dasar(Object.assign(engsel(1.16 * u, 0.060 * u), { kaki: kakiLebar(0.13, 0.12), tangan: dua(() => ({
        v: [campur(-0.015, -0.005, u), campur(-0.592, -0.612, u), campur(0.155, -0.055, u)], f: 0, siku: [0.6, 0.1, -1], jempol: [-1, 0, 0.08] })) })) },
    raise: { nama: 'Lateral Raise', otot: 'Bahu samping', sorot: ['bahu'], fokus: 'Angkat sampai setinggi bahu saja, siku sedikit menekuk.',
      tahap: [['naik', 1, 1.3, 'Bentangkan', 'buang napas'], ['tahan', 1, 0.4, 'Setinggi bahu', ''], ['turun', 0, 1.9, 'Turunkan pelan', 'tarik napas'], ['siap', 0, 0.3, 'Rileks', '']],
      pose: u => { const a = campur(0.17, 1.52, u); return dasar({ condong: 0.05, tangan: dua(() => ({ v: [sin(a) * 0.605, -cos(a) * 0.605, campur(0.04, 0.13, u)], f: 0,
        siku: lp([0.25, 0, -1], [0, -0.35, -1], u), jempol: [0, 0.10 * u, 1] })) }); } },
    lunge: { nama: 'Reverse Lunge', otot: 'Paha · bokong · keseimbangan', sorot: ['paha'], bergantian: true, fokus: 'Langkah ke belakang, badan tetap tegak, lutut belakang mendekati lantai.',
      tahap: [['turun', 1, 1.7, 'Langkah ke belakang', 'tarik napas'], ['tahan', 1, 0.3, 'Tahan posisi', ''], ['naik', 0, 1.35, 'Dorong tumit depan', 'buang napas'], ['siap', 0, 0.45, 'Ganti kaki', '']],
      pose: (u, info) => { const j = halus(0, 0.62, u), b = halus(0.18, 1, u), t = info.ganjil ? 1 : 0, s = t ? -1 : 1;
        return dasar({ py: 0.965 - 0.375 * b, pz: -0.30 * j, px: -0.035 * s * sin(PI * min(1, u * 1.2)), condong: 0.10 * b, kepala: 0.02,
          kaki: dua((_, i) => i === t ? { x: 0.115, y: 0.075 * sin(PI * j), z: -0.76 * j, putar: 0.12 * (1 - j), jinjit: 0.92 * halus(0.05, 0.8, u), lutut: 0.03 } : { x: 0.125, y: 0, z: 0, putar: 0.08, jinjit: 0, lutut: 0.05 }),
          tangan: dua(() => ({ v: [0.12, -0.600, 0.02], f: 0, siku: [0.25, 0, -1], jempol: [0, 0, 1] })) }); } },
    thruster: { nama: 'Thruster', otot: 'Seluruh badan', sorot: ['paha', 'bahu'], fokus: 'Satu gerakan mengalir: tenaga kaki mendorong dumbbell ke atas.',
      tahap: [['turun', 1, 1.6, 'Turun squat', 'tarik napas'], ['naik', 0, 0.85, 'Ledakkan ke atas', 'buang napas'], ['dorong', -1, 0.75, 'Dorong ke atas', 'buang napas'], ['tahan', -1, 0.3, 'Kunci', ''], ['siap', 0, 0.9, 'Kembali ke bahu', 'tarik napas']],
      pose: u => { const j = max(0, u), d = max(0, -u); return dasar(Object.assign(jongkok(j), { kepala: 0.04 * j - 0.04 * d, tangan: dua(() => ({
        v: tb(lp(RAK.v, ATAS.v, d), [0.07 * sin(PI * d), 0, 0.02 * sin(PI * d)]), f: 1 - d, siku: lp(RAK.siku, ATAS.siku, d), jempol: nm(lp(RAK.jempol, ATAS.jempol, d)) })) })); } },
  };
  // ---------- Pemanasan dan pendinginan (tanpa beban, tidak dihitung kamera) ----------
  const PINGGANG = { v: [0.055, -0.415, 0.075], f: 1, siku: [1, -0.15, -0.55], jempol: [-0.6, 0, -0.8] }, tanpaBeban = true;
  Object.assign(PL.GERAKAN, {
    putarBahu: { nama: 'Putar Bahu', otot: 'Pemanasan', sorot: ['bahu'], tanpaBeban, fokus: 'Ujung jari di bahu, siku membuat lingkaran besar.',
      tahap: [['putar', 1, 1.5, 'Siku ke depan dan naik', 'tarik napas'], ['putar', 0, 1.5, 'Siku ke belakang dan turun', 'buang napas']],
      // a: bawah → depan → atas → belakang. Kalau titik tangan diam, siku hanya bisa bolak-balik di satu busur (itu bug versi lama),
      // jadi tangan bergeser sedikit di puncak bahu (jarak 9 cm, sudut tetap 117° dari siku) supaya siku benar-benar berputar. Kedua lengan sengaja tidak persis serempak.
      pose: (u, info) => { const s = (info.siklus || 0) * 2 * PI - PI / 2, a = s + 0.18 * cos(s); return dasar({ bahu: 0.18 * sin(a), dada: 0.05 * cos(a), kepala: -0.03 * sin(a), putar: 0.05 * sin(s - 0.6), tangan: dua((_, i) => { const b = a - (i ? 0.16 : 0);
        const e = nm([0.75 - 0.30 * cos(b), 0.10 + 0.65 * sin(b), 0.15 + 0.60 * cos(b)]), n = nm([-0.5, 0.8, 0.5]), h = tb(kl(nm(kr(n, kl(e, tk(n, e)))), 0.080), kl(e, -0.041));
        return { v: [h[0], h[1] + 0.026 * sin(a), h[2]], f: 1, siku: e, jempol: [-0.3, 0.2, -1] }; }) }); } },
    bukaDada: { nama: 'Buka Dada', otot: 'Pemanasan', sorot: ['punggung'], tanpaBeban, fokus: 'Buka lengan lebar, lalu peluk ke depan.',
      tahap: [['buka', 1, 1.4, 'Buka lebar', 'tarik napas'], ['tutup', 0, 1.4, 'Peluk ke depan', 'buang napas']],
      pose: u => dasar({ dada: campur(0.06, -0.13, u), kepala: -0.03 * u, tangan: dua((_, i) => ({ v: [campur(-0.20, 0.54, u), campur(-0.10, -0.03, u) - 0.05 * i * (1 - u), campur(0.40, -0.06, u)], f: 1, siku: [1, -0.45, campur(0.3, -0.4, u)], jempol: [0, 1, 0.1] })) }) },
    squatRingan: { nama: 'Squat Ringan', otot: 'Pemanasan', sorot: ['paha'], tanpaBeban, fokus: 'Turun setengah saja. Rasakan lutut dan pergelangan kaki menghangat.',
      tahap: [['turun', 1, 1.6, 'Turun setengah', 'tarik napas'], ['naik', 0, 1.3, 'Berdiri', 'buang napas'], ['siap', 0, 0.3, 'Berdiri tegak', '']],
      pose: u => dasar(Object.assign(jongkok(0.62 * u), { tangan: dua(() => ({ v: [campur(0.05, -0.05, u), campur(-0.60, -0.08, u), campur(0.05, 0.56, u)], f: 0, siku: [0.6, -0.6, -0.4], jempol: [-0.2, 1, 0.1] })) })) },
    engsel: { nama: 'Engsel Pinggul', otot: 'Pemanasan', sorot: ['hamstring'], tanpaBeban, serong: 0.95, fokus: 'Berdiri menyerong. Dorong pinggul ke belakang, punggung tetap rata.',
      tahap: [['turun', 1, 1.8, 'Pinggul ke belakang', 'tarik napas'], ['naik', 0, 1.4, 'Pinggul ke depan', 'buang napas'], ['siap', 0, 0.3, 'Berdiri tegak', '']],
      pose: u => dasar(Object.assign(engsel(0.92 * u, 0.05 * u), { kaki: kakiLebar(0.14, 0.12), tangan: dua(() => PINGGANG) })) },
    regangSamping: { nama: 'Regang Samping', otot: 'Pendinginan', sorot: ['pinggang'], tanpaBeban, bergantian: true, fokus: 'Satu tangan ke atas, condong ke samping. Jangan dipaksa.',
      tahap: [['condong', 1, 2.0, 'Condong ke samping', 'buang napas'], ['tahan', 1, 1.6, 'Tahan posisi', 'tarik napas'], ['tahan', 1, 1.6, 'Tahan posisi', 'buang napas'], ['kembali', 0, 1.6, 'Kembali ke tengah', 'tarik napas']],
      pose: (u, info) => { const t = info.ganjil ? 1 : 0, s = t ? 1 : -1; return dasar({ px: -0.05 * s * u, miring: 0.36 * s * -1 * u, kepala: 0.02, kaki: kakiLebar(0.20, 0.2),
        tangan: dua((_, i) => i === t ? { v: [campur(0.085, -0.13, u) + 0.42 * sin(PI * u), campur(-0.60, 0.585, u), 0.04], f: 1, siku: [1, 0.2, -0.2], jempol: [-0.6, 0, 0.8] } : Object.assign({}, PINGGANG)) }); } },
    regangBahu: { nama: 'Regang Bahu', otot: 'Pendinginan', sorot: ['bahu'], tanpaBeban, bergantian: true, fokus: 'Tarik satu lengan ke seberang dada. Bahu tetap turun.',
      tahap: [['tarik', 1, 1.8, 'Lengan ke seberang dada', 'buang napas'], ['tahan', 1, 1.7, 'Tahan posisi', 'tarik napas'], ['tahan', 1, 1.7, 'Tahan posisi', 'buang napas'], ['lepas', 0, 1.4, 'Lepaskan', 'tarik napas']],
      pose: (u, info) => { const t = info.ganjil ? 1 : 0; return dasar({ putar: (t ? 0.10 : -0.10) * u, bahu: -0.03 * u, tangan: dua((_, i) => i === t ? { v: [campur(0.085, -0.44, u), campur(-0.60, -0.07, u), campur(0.03, 0.33, u)], f: 1, siku: [0.6, -0.5, 0.6], jempol: [0, 1, 0] } : { v: [campur(0.085, -0.19, u), campur(-0.60, -0.17, u), campur(0.03, 0.34, u)], f: 1, siku: [0.8, -1, 0.1], jempol: [-0.3, 1, 0] }) }); } },
    regangKaki: { nama: 'Regang Paha Belakang', otot: 'Pendinginan', sorot: ['hamstring'], tanpaBeban, serong: 0.95, fokus: 'Condong pelan, tangan meluncur ke paha. Lutut boleh sedikit menekuk.',
      tahap: [['turun', 1, 2.4, 'Condong pelan', 'buang napas'], ['tahan', 1, 1.8, 'Tahan posisi', 'tarik napas'], ['tahan', 1, 1.8, 'Tahan posisi', 'buang napas'], ['naik', 0, 2.2, 'Naik perlahan', 'tarik napas']],
      pose: u => dasar(Object.assign(engsel(1.08 * u, 0.055 * u), { kaki: kakiLebar(0.13, 0.12), tangan: dua(() => ({ v: [campur(0.08, -0.02, u), -0.575, campur(0.05, 0.03, u)], f: 0, siku: [0.6, 0.1, -1], jempol: [-1, 0, 0.1] })) })) },
    napasDalam: { nama: 'Napas Dalam', otot: 'Pendinginan', sorot: [], tanpaBeban, fokus: 'Tarik napas dari hidung, buang perlahan dari mulut.',
      tahap: [['naik', 1, 3.6, 'Tarik napas', 'tarik napas'], ['tahan', 1, 0.6, 'Tahan sebentar', ''], ['turun', 0, 4.6, 'Buang perlahan', 'buang napas']],
      pose: u => { const a = campur(0.17, 2.86, u); return dasar({ dada: -0.05 * u, kepala: -0.05 * u, tangan: dua(() => ({ v: [sin(a) * 0.60, -cos(a) * 0.60, 0.05 + 0.08 * sin(a)], f: 0, siku: lp([0.25, 0, -1], [1, -0.2, -0.2], u), jempol: [0, 0.4 * sin(a), 1] })) }); } },
  });
  PL.TITIK_OTOT = K => { const g = (a, b, t, z) => [campur(a[0], b[0], t), campur(a[1], b[1], t), z]; return {
    paha: [[0.105, 0.745, 0.085], 0.130], hamstring: [[0.105, 0.73, -0.085], 0.125], bahu: [[K.S[0] + 0.025, K.S[1] + 0.01, 0], 0.085],
    bisep: [g(K.S, K.E, 0.58, 0.05), 0.082], trisep: [g(K.S, K.E, 0.5, -0.05), 0.080], punggung: [[0.095, 1.29, -0.12], 0.125], pinggang: [[0.05, 1.07, -0.11], 0.095] }; };

  // campur dua pose (angka, larik, objek)
  PL.campurPose = function c(a, b, t) {
    if (typeof a === 'number') return a + (b - a) * t;
    if (Array.isArray(a)) return a.map((v, i) => c(v, b[i], t));
    const r = {}; for (const k in a) r[k] = c(a[k], b[k], t); return r;
  };
  // ayunan mulus: mulai dan berhenti lembut (min-jerk)
  const lembut = t => t * t * t * (t * (t * 6 - 15) + 10);
  // waktu → keadaan ulangan
  PL.fase = function (g, w) {
    const T = g.tahap, total = T.reduce((a, b) => a + b[2], 0), ke = Math.floor(w / total); let s = w - ke * total, u0 = T[T.length - 1][1];
    for (const f of T) {
      if (s < f[2]) return { u: campur(u0, f[1], lembut(s / f[2])), siklus: (w - ke * total) / total, tahap: f, maju: s / f[2], sisa: f[2] - s, ulangan: ke, ganjil: ke % 2 === 1, total };
      s -= f[2]; u0 = f[1];
    }
    return { u: u0, tahap: T[0], maju: 0, sisa: 0, ulangan: ke, ganjil: ke % 2 === 1, total };
  };
  // Napas pada waktu w: tahap berurutan yang searah digabung (juga melewati batas ulangan, mis. thruster), supaya di layar selalu bergantian
  // tarik → buang. maju/sisa dihitung untuk satu tarikan utuh. PL.napasUjung: arah napas terakhir dalam satu ulangan.
  PL.napasFase = function (g, w) {
    const T = g.tahap, n = T.length, f = PL.fase(g, w); let k = T.indexOf(f.tahap), lewat = f.maju * f.tahap[2], sisa = f.sisa; const arah = f.tahap[4]; if (!arah) return { arah: '', maju: f.maju, sisa };
    for (let i = 1; i < n && T[(k - i + n) % n][4] === arah; i++) if (f.ulangan || k - i >= 0) lewat += T[(k - i + n) % n][2]; for (let i = 1; i < n && T[(k + i) % n][4] === arah; i++) sisa += T[(k + i) % n][2];
    return { arah, maju: lewat / (lewat + sisa), sisa };
  };
  PL.napasUjung = g => (g.tahap.filter(x => x[4]).pop() || [])[4] || '';
  PL.vek = { tb, kr, kl, tk, sl, nm, qp };
})();
