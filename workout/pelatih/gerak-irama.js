// gerak-irama.js — gerakan pelatih yang mengikuti ketukan lagu (judul kardio). Hanya dimuat halaman yang memakainya.
// Pose dihitung langsung dari nomor ketukan (PL.poseIrama), tanpa pegas dan tanpa sisa keadaan: gambar yang tersendat tidak membuat pelatih
// tertinggal, dan telapak yang menapak tidak mungkin meluncur. Alurnya: PL.susunIrama(daftar bagian) membuat jadwal telapak untuk kedua
// pelatih, lalu roh-hidup.js meminta pose tiap bingkai untuk gerakan bertanda `irama`.
// Arah x kaki dan badan = arah layar (positif ke kanan), kecuali ditulis "luar". Kaki 0 = kaki kiri pelatih = sisi kanan layar.
(function () {
  const PL = window.PL, { sin, cos, max, min, abs, sqrt, PI, floor, exp } = Math, { halus, jepit, campur } = PL;
  const TAU = 2 * PI, lembut = t => t * t * (3 - 2 * t), lp = (a, b, t) => a.map((v, i) => campur(v, b[i], t));

  // ---------- Letak tangan: v relatif bahu (ke luar badan, atas, depan), siku = arah siku, jempol = arah ibu jari ----------
  const T = (v, siku, jempol) => ({ v, f: 0, siku, jempol });
  const TG = {
    bawah: T([0.10, -0.560, 0.07], [0.35, 0, -1], [0, 0.1, 1]), depan: T([-0.035, -0.150, 0.275], [0.35, -0.7, -0.6], [0, 1, 0.1]), belakang: T([0.095, -0.345, -0.055], [0.3, 0.05, -1], [0, 0.6, 1]),
    dada: T([-0.045, -0.115, 0.235], [0.9, -0.55, -0.1], [0, 1, 0.1]), buka: T([0.500, -0.045, 0.150], [0.15, -0.6, -0.9], [0, 0.6, 0.8]), rendahBuka: T([0.370, -0.330, 0.150], [0.3, -0.3, -1], [0, 0.6, 0.8]),
    tekuk: T([0.045, -0.095, 0.265], [0.15, -1, -0.2], [1, 0.3, 0]), lurus: T([0.060, -0.480, 0.190], [0.4, -0.1, -1], [0.9, 0.2, 0.3]), atas: T([0.050, 0.565, 0.120], [1, -0.15, 0.3], [-0.9, 0, 0.3]), atasDepan: T([0.000, 0.300, 0.440], [0.9, -0.6, 0.1], [-0.2, 1, 0]),
    lurusDepan: T([-0.010, -0.040, 0.520], [0.7, -0.8, 0], [0, 1, 0]), tarik: T([0.110, -0.330, 0.140], [0.6, -0.2, -0.9], [0, 0.8, 0.5]), lutut: T([0.020, -0.430, 0.330], [0.6, -0.1, -0.8], [0.5, 0.3, 0.8]), tepuk: T([-0.145, -0.090, 0.330], [0.9, -0.7, -0.1], [0, 1, 0.15]), siapTepuk: T([0.110, -0.150, 0.290], [0.8, -0.7, -0.4], [0, 1, 0.2]), pinggang: T([0.02, -0.400, 0.055], [1, -0.1, -0.5], [0.3, 0.4, -1]),
  };
  const campurT = (a, b, t) => ({ v: lp(a.v, b.v, t), f: campur(a.f, b.f, t), siku: lp(a.siku, b.siku, t), jempol: lp(a.jempol, b.jempol, t) });
  // letak kunci pada ketukan tertentu, disambung lengkung halus yang berulang (tidak berhenti di tiap kunci)
  function ayun(per, ...kunci) {
    const n = kunci.length, hm = (p0, p1, p2, p3, d0, d1, d2, t) => { const m1 = ((p2 - p0) / (d0 + d1)) * d1, m2 = ((p3 - p1) / (d1 + d2)) * d1, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p1 + (t3 - 2 * t2 + t) * m1 * 0.85 + (-2 * t3 + 3 * t2) * p2 + (t3 - t2) * m2 * 0.85; };
    return b => {
      b = ((b % per) + per) % per; let i = n - 1; for (let k = 0; k < n; k++) if (kunci[k][0] <= b) i = k; if (b < kunci[0][0]) { i = n - 1; b += per; }
      const at = k => { const p = floor(k / n), q = kunci[((k % n) + n) % n]; return [q[0] + p * per, q[1]]; }, K = [at(i - 1), at(i), at(i + 1), at(i + 2)]; const s = (b - K[1][0]) / (K[2][0] - K[1][0] || 1), d = [0, 1, 2].map(k => K[k + 1][0] - K[k][0]);
      const r = (x, c) => hm(...K.map(k => k[1][x][c]), ...d, s); return { v: [0, 1, 2].map(c => r('v', c)), f: 0, siku: [0, 1, 2].map(c => r('siku', c)), jempol: [0, 1, 2].map(c => r('jempol', c)) };
    };
  }
  const kembar = f => (b => [f(b), f(b)]), gantian = (f, geser) => (b => [f(b), f(b + geser)]);   // kedua tangan sama, atau bergantian selisih `geser` ketukan
  const AYUN = (a, b) => gantian(ayun(2, [0, campurT(TG.belakang, TG.depan, a)], [1, campurT(TG.belakang, TG.depan, b)]), 1);

  // ---------- Gerakan ----------
  // kaki: daftar pendaratan { k: kaki, t: ketukan mendarat (0 < t <= per), d: lama melayang, x, z: tempat mendarat, y: tinggi ayunan, mz: dorongan
  //   ke depan di puncak ayunan, mj: jinjit di puncak, pk: letak puncak (0..1), j, gy: jinjit dan tinggi saat menapak, berat: 1 penuh – 0 hanya menyentuh }
  // L = letak biasa kaki. Kedua kaki melayang bersamaan = lompatan; tingginya dihitung dari lamanya melayang (gravitasi).
  const L = 0.115, ki = (t, o) => ({ k: 0, t, d: 0.6, x: L, z: 0, y: 0.06, mz: 0, mj: 0.35, pk: 0.5, j: 0, gy: 0, berat: 1, ...o }), ka = (t, o) => ({ ...ki(t, o), k: 1, x: o && o.x != null ? o.x : -L });
  const dua = (t, o) => [ki(t, o), ka(t, o && o.x != null ? { ...o, x: -o.x } : o)];
  const jalan = (y, mz, d) => [ki(1, { y, mz, d }), ka(2, { y, mz, d })];
  const samping = (D, y) => [ki(1, { x: D + L + 0.02, y, d: 0.72 }), ka(2, { x: D - L + 0.02, y: y * 0.8, d: 0.72, j: 0.38, berat: 0.2 }), ka(3, { x: -D - L - 0.02, y, d: 0.72 }), ki(4, { x: -D + L - 0.02, y: y * 0.8, d: 0.72, j: 0.38, berat: 0.2 })];
  const tumitDepan = z => [ki(1, { z, x: L + 0.02, y: 0.06, d: 0.66, mj: -0.1, j: -0.42, gy: 0.055, berat: 0.12 }), ki(2, { y: 0.05, d: 0.62, mj: 0 }), ka(3, { z, x: -L - 0.02, y: 0.06, d: 0.66, mj: -0.1, j: -0.42, gy: 0.055, berat: 0.12 }), ka(4, { y: 0.05, d: 0.62, mj: 0 })];
  const langkahV = (x, z, y) => [ki(1, { x, z, y, d: 0.7 }), ka(2, { x: -x, z, y, d: 0.7 }), ki(3, { y, d: 0.7 }), ka(4, { y, d: 0.7 })];
  // satu kaki bertumpu di ketukan ganjil, kaki lain terangkat dengan puncak di ketukan genap. loncat = kaki tumpu memantul kecil
  const angkatGantian = (o, loncat) => [ki(1, { ...o, x: 0.14 }), ka(3, { ...o, x: -0.14 }), ...(loncat ? [ki(2, { x: 0.14, d: loncat, y: 0.02, mj: 0.3 }), ka(4, { x: -0.14, d: loncat, y: 0.02, mj: 0.3 })] : [])];
  const angguk = b => 0.022 * cos(TAU * b);

  const GI = PL.GERAK_IRAMA = {
    jalan: { nama: 'Jalan di Tempat', fokus: 'Angkat kaki bergantian, tangan ikut mengayun.', per: 2,
      ringan: { kaki: jalan(0.10, 0.05, 0.66), tangan: AYUN(0.15, 0.85), pantul: 0.016 }, penuh: { kaki: jalan(0.21, 0.12, 0.74), tangan: AYUN(-0.05, 1.05), pantul: 0.022 } },
    jalanKecil: { nama: 'Jalan Pelan', fokus: 'Langkah kecil saja. Bahu dan tangan dilemaskan.', per: 2, ringan: { kaki: jalan(0.065, 0.03, 0.62), tangan: AYUN(0.35, 0.68), pantul: 0.012 } },
    tepuk: { nama: 'Jalan, Tepuk Tangan', fokus: 'Jalan santai sambil tepuk tangan mengikuti lagu.', per: 2, ringan: { kaki: jalan(0.08, 0.04, 0.64), tangan: kembar(ayun(2, [0, TG.siapTepuk], [1, TG.tepuk])), pantul: 0.014 } },   // telapak bertemu di ketukan 2 dan 4, bersama bunyi tepuk di lagu
    jalanBahu: { nama: 'Putar Bahu', fokus: 'Ujung jari di bahu, siku membuat lingkaran. Kaki tetap jalan pelan.', per: 4, ringan: { kaki: [...jalan(0.065, 0.03, 0.62), ...jalan(0.065, 0.03, 0.62).map(e => ({ ...e, t: e.t + 2 }))], tangan: b => PL.GERAKAN.putarBahu.pose(0, { siklus: b / 4 }).tangan.map(t => ({ ...t })), pantul: 0.012, badan: b => ({ bahu: 0.14 * sin(TAU * b / 4 - PI / 2) }) } },
    samping: { nama: 'Langkah Samping', fokus: 'Melangkah ke samping, lalu rapatkan kaki satunya.', per: 4,
      ringan: { kaki: samping(0.155, 0.06), tangan: kembar(ayun(2, [0, TG.dada], [1, TG.rendahBuka])), pantul: 0.022, ikut: 0.75 }, penuh: { kaki: samping(0.19, 0.08), tangan: kembar(ayun(2, [0, TG.dada], [1, TG.buka])), pantul: 0.032, turun: 0.01, ikut: 0.75 } },
    sampingDada: { nama: 'Samping, Buka Dada', fokus: 'Melangkah ke samping sambil membuka tangan, lalu peluk ke depan.', per: 4, ringan: { kaki: samping(0.145, 0.05), tangan: kembar(ayun(4, [0, T([-0.17, -0.10, 0.34], [1, -0.45, 0.2], [0, 1, 0.1])], [2, TG.buka])), pantul: 0.016, ikut: 0.75, badan: b => ({ dada: 0.05 * cos(TAU * b / 4) - 0.02 }) } },
    tumitDepan: { nama: 'Tumit ke Depan', fokus: 'Sentuhkan tumit ke depan bergantian. Badan tetap tegak.', per: 4,
      ringan: { kaki: tumitDepan(0.27), tangan: kembar(ayun(2, [0, TG.lurus], [1, campurT(TG.lurus, TG.tekuk, 0.75)])), pantul: 0.016, ikut: 0.6 }, penuh: { kaki: tumitDepan(0.33), tangan: kembar(ayun(2, [0, TG.lurus], [1, TG.tekuk])), pantul: 0.026, turun: 0.012, ikut: 0.6 } },
    langkahV: { nama: 'Langkah V', fokus: 'Dua langkah ke depan melebar, dua langkah kembali merapat.', per: 4,
      ringan: { kaki: langkahV(0.25, 0.20, 0.08), tangan: gantian(ayun(4, [0, TG.tarik], [1, TG.buka], [2, TG.buka], [3, TG.tarik]), 0), pantul: 0.020, ikut: 0.5 },
      penuh: { kaki: langkahV(0.30, 0.26, 0.11), tangan: b => { const a = ayun(4, [0, TG.tarik], [1, TG.atas], [2, TG.atas], [3, TG.tarik]); return [a(b), a(b - 0.5)]; }, pantul: 0.028, ikut: 0.5 } },
    tumitBelakang: { nama: 'Tumit ke Belakang', fokus: 'Tumit ditarik ke arah bokong, bergantian.', per: 4,
      ringan: { kaki: angkatGantian({ d: 1.66, pk: 0.42, y: 0.30, mz: -0.22, mj: 1.15 }), tangan: kembar(ayun(2, [0, TG.tarik], [1, TG.lurusDepan])), pantul: 0.018, ikut: 0.8, badan: () => ({ condong: 0.05 }) },
      penuh: { kaki: angkatGantian({ d: 1.66, pk: 0.42, y: 0.43, mz: -0.27, mj: 1.5 }, 0.34), tangan: kembar(ayun(2, [0, TG.tarik], [1, TG.lurusDepan])), pantul: 0.018, ikut: 0.8, badan: () => ({ condong: 0.06 }) } },
    lutut: { nama: 'Lutut Naik', fokus: 'Lutut naik, kedua tangan turun menyambutnya.', per: 4,
      ringan: { kaki: angkatGantian({ d: 1.66, pk: 0.42, y: 0.27, mz: 0.19, mj: 0.35 }), tangan: kembar(ayun(2, [0, TG.lutut], [1, TG.lurusDepan])), pantul: 0.018, ikut: 0.8 },
      penuh: { kaki: angkatGantian({ d: 1.66, pk: 0.42, y: 0.42, mz: 0.29, mj: 0.45 }, 0.34), tangan: kembar(ayun(2, [0, TG.lutut], [1, TG.atas])), pantul: 0.018, ikut: 0.8, badan: b => ({ dada: 0.05 * cos(PI * b) }) } },
    lari: { nama: 'Lari Kecil', fokus: 'Lari ringan di tempat, mendarat pelan. Tanpa lompat: jalan cepat.', per: 2,
      ringan: { kaki: jalan(0.17, 0.09, 0.74), tangan: AYUN(0.0, 1.0), pantul: 0.022, badan: () => ({ condong: 0.03 }) }, penuh: { kaki: [ki(1, { d: 1.34, y: 0.20, mz: -0.07, mj: 0.75, pk: 0.45 }), ka(2, { d: 1.34, y: 0.20, mz: -0.07, mj: 0.75, pk: 0.45 })], tangan: AYUN(-0.05, 1.05), pantul: 0.02, badan: () => ({ condong: 0.05 }) } },
    jack: { nama: 'Buka-Tutup', fokus: 'Kaki membuka, tangan naik lewat depan. Tanpa lompat: satu kaki bergantian.', per: 4,
      ringan: { kaki: [ki(1, { x: 0.36, y: 0.06, d: 0.7, j: 0.25, berat: 0.35 }), ki(2, { y: 0.06, d: 0.7 }), ka(3, { x: -0.36, y: 0.06, d: 0.7, j: 0.25, berat: 0.35 }), ka(4, { y: 0.06, d: 0.7 })], tangan: kembar(ayun(2, [0, TG.bawah], [0.5, campurT(TG.bawah, TG.lurusDepan, 0.55)], [1, TG.lurusDepan], [1.5, campurT(TG.bawah, TG.lurusDepan, 0.55)])), pantul: 0.022, turun: 0.01, ikut: 0.5 },
      penuh: { kaki: [1, 3].flatMap(t => [...dua(t, { x: 0.31, y: 0.03, d: 0.40, mj: 0.5 }), ...dua(t + 1, { y: 0.03, d: 0.40, mj: 0.5 })]), tangan: kembar(ayun(2, [0, TG.bawah], [0.5, TG.lurusDepan], [1, TG.atas], [1.5, TG.lurusDepan])), pantul: 0.02, turun: 0.012 } },
    raih: { nama: 'Tekuk, Lalu Raih', fokus: 'Tekuk lutut sedikit, lalu berdiri dan raih ke atas. Tumit di lantai saat menekuk.', per: 4,
      ringan: { awal: [ki(1, { x: 0.21, y: 0.05 }), ka(2, { x: -0.21, y: 0.05 })], kaki: [], tangan: kembar(ayun(4, [0, TG.atasDepan], [2, TG.lutut])), pantul: 0, badan: b => { const u = 0.5 - 0.5 * cos(TAU * b / 4); return { py: -0.13 * u, pz: -0.075 * u, condong: 0.24 * u, kepala: -0.05 * (1 - u) }; } },
      penuh: { awal: [ki(1, { x: 0.23, y: 0.06 }), ka(2, { x: -0.23, y: 0.06 })], kaki: [], tangan: kembar(ayun(4, [0, TG.atas], [2, TG.lutut])), pantul: 0, jinjit: b => 0.42 * Math.pow(0.5 + 0.5 * cos(TAU * b / 4), 3), badan: b => { const u = 0.5 - 0.5 * cos(TAU * b / 4); return { py: -0.20 * u + 0.03 * Math.pow(1 - u, 3), pz: -0.11 * u, condong: 0.34 * u, kepala: -0.08 * (1 - u) }; } } },
    tekuk: { nama: 'Tekuk Lutut Ringan', fokus: 'Turun sedikit saja, seperti mau duduk. Tumit tetap di lantai.', per: 4,
      ringan: { awal: [ki(1, { x: 0.19, y: 0.04 }), ka(2, { x: -0.19, y: 0.04 })], kaki: [], tangan: kembar(ayun(4, [0, TG.bawah], [2, campurT(TG.lurusDepan, TG.bawah, 0.25)])), pantul: 0, badan: b => { const u = 0.5 - 0.5 * cos(TAU * b / 4); return { py: -0.12 * u, pz: -0.07 * u, condong: 0.22 * u }; } } },
  };
  // terdaftar sebagai gerakan biasa supaya panggung mengenalnya; w = nomor ketukan (dipakai pemain tiruan di uji/orang-tiruan.js)
  const DUMI = [['irama', 0, 1, '', '']];
  for (const id in GI) { const g = GI[id]; if (!g.penuh) g.penuh = g.ringan; PL.GERAKAN[id] = { nama: g.nama, otot: 'Kardio', sorot: [], irama: true, tanpaBeban: true, serong: 0.13, fokus: g.fokus, tahap: DUMI, pose: (u, info = {}) => contoh(id, (info.ulangan || 0) + (info.siklus || 0), info.versi || 'ringan') }; }

  // ---------- Jadwal ----------
  const GRAVITASI = 9.81;
  // bagian: [{ id, lama (ketukan), versi: [pelatih 0, pelatih 1] }] berurutan dari ketukan `mulai`. bpm menentukan tinggi lompatan.
  PL.susunIrama = function (bagian, bpm, mulai = 0) {
    const J = { bpm, bagian: [], kaki: [[], []].map(() => [[], []]), terbang: [[], []], akhir: mulai };
    for (const q of bagian) { const B = { ...q, mulai: J.akhir, akhir: J.akhir + q.lama }; J.bagian.push(B); J.akhir = B.akhir;
      for (let p = 0; p < 2; p++) {
        const g = GI[q.id], v = g[q.versi ? q.versi[p] : 'ringan'], tambah = (e, t, d) => J.kaki[p][e.k].push({ ...e, t, d, y: e.y * (d < e.d * 0.9 ? 0.3 : 1), mz: e.mz * (d < e.d * 0.9 ? 0.2 : 1), mj: e.mj * (d < e.d * 0.9 ? 0.4 : 1) });
        (v.awal || []).forEach(e => tambah(e, B.mulai + e.t, e.d));
        const daftar = v.kaki.slice().sort((a, b) => a.t - b.t); for (let c = B.mulai; c < B.akhir; c += g.per) daftar.forEach(e => { const t = c + e.t; if (t <= B.akhir + 1e-6) { const lama = J.kaki[p][e.k][J.kaki[p][e.k].length - 1], dari = max(B.mulai, lama ? lama.t + 0.02 : -1e9); tambah(e, t, min(e.d, (t - dari) * (t - e.d < dari ? 0.85 : 1))); } });
      } }
    // lompatan = selang ketika kedua kaki melayang
    for (let p = 0; p < 2; p++) { const [a, b] = J.kaki[p]; let k = 0; for (const e of a) { while (k < b.length && b[k].t < e.t - e.d) k++; for (let n = k; n < b.length && b[n].t - b[n].d < e.t; n++) { const t0 = max(e.t - e.d, b[n].t - b[n].d), t1 = min(e.t, b[n].t); if (t1 - t0 > 0.06) J.terbang[p].push({ t0, t1, h: min(0.07, GRAVITASI * ((t1 - t0) * 60 / bpm) ** 2 / 8) }); } } J.terbang[p].sort((x, y) => x.t0 - y.t0); }
    return J;
  };
  const DIAM = { t: -1e9, d: 0.1, z: 0, j: 0, gy: 0, berat: 1, y: 0, mz: 0, mj: 0, pk: 0.5 };
  const cari = (A, b) => { let a = 0, z = A.length; while (a < z) { const m = (a + z) >> 1; if (A[m].t <= b) a = m + 1; else z = m; } return a; };   // pendaratan pertama sesudah b
  // satu telapak pada ketukan b
  function telapak(A, k, b) {
    const n = cari(A, b), dari = n ? A[n - 1] : { ...DIAM, x: k ? -L : L }, ke = A[n]; if (!ke || b < ke.t - ke.d) return { x: dari.x, z: dari.z, y: dari.gy, j: dari.j, w: dari.berat, napak: true };
    const s = jepit((b - ke.t + ke.d) / ke.d, 0, 1), e = s * s * s * (s * (s * 6 - 15) + 10), bk = s < ke.pk ? sin(PI / 2 * s / ke.pk) ** 2 : cos(PI / 2 * (s - ke.pk) / (1 - ke.pk)) ** 2;
    return { x: campur(dari.x, ke.x, e), z: campur(dari.z, ke.z, e) + ke.mz * bk, y: campur(dari.gy, ke.gy, e) + ke.y * bk, j: campur(dari.j, ke.j, e) + ke.mj * bk, w: 0, napak: false, s };
  }
  // tumpuan badan: rata-rata berat kedua kaki di sekitar b, jadi berat pindah dengan halus dan sedikit mendahului langkahnya
  function tumpu(A, b) {
    let x = 0, z = 0, sisi = 0, n = 0; const P = 0.32;   // berat naik dan lepas dalam P ketukan, tidak sekaligus
    for (let i = -4; i <= 4; i++) {
      const g = exp(-i * i / 7), q = b + 0.10 + i * 0.13, f = [0, 1].map(k => { const a = A[k], m = cari(a, q), dari = m ? a[m - 1] : { ...DIAM, x: k ? -L : L }, ke = a[m]; let w = dari.berat * lembut(jepit((q - dari.t) / P, 0, 1)), e = 0; if (ke) { const t0 = ke.t - ke.d; w *= 1 - lembut(jepit((q - t0 + P) / P, 0, 1)); e = lembut(jepit((q - t0) / ke.d, 0, 1)); } return { x: ke ? campur(dari.x, ke.x, e) : dari.x, z: ke ? campur(dari.z, ke.z, e) : dari.z, w: w + 0.12 }; }), W = f[0].w + f[1].w;
      x += g * (f[0].x * f[0].w + f[1].x * f[1].w) / W; z += g * (f[0].z * f[0].w + f[1].z * f[1].w) / W; sisi += g * (f[0].w - f[1].w) / W; n += g; }
    return { x: x / n, z: z / n, sisi: sisi / n };
  }
  // naik-turun panggul: saat melayang mengikuti gravitasi, saat menapak lutut menekuk dengan laju yang menyambung
  function naikTurun(Te, b) {
    let n = Te.findIndex(f => f.t1 > b); if (n < 0) n = Te.length; const f = Te[n], lalu = Te[n - 1]; if (f && b >= f.t0) { const s = (b - f.t0) / (f.t1 - f.t0); return { y: 4 * f.h * s * (1 - s), udara: 4 * f.h * s * (1 - s) }; }
    // lekuk berawal dengan laju mendarat dan berakhir dengan laju menolak, jadi menyambung dengan lengkung lompatan
    const V = q => 4 * q.h / (q.t1 - q.t0), jeda = (f ? f.t0 : 1e9) - (lalu ? lalu.t1 : -1e9), W = jeda < 1.7 ? jeda : 0.85; let y = 0;
    if (lalu && b - lalu.t1 < W) { const s = (b - lalu.t1) / W; y -= V(lalu) * W * s * (1 - s) ** 2; } if (f && f.t0 - b < W) { const s = (f.t0 - b) / W; y -= V(f) * W * s * (1 - s) ** 2; } return { y, udara: 0 };
  }
  const NOL = { px: 0, py: 0, pz: 0, condong: 0, putar: 0, miring: 0, pinggang: 0, dada: 0, kepala: 0, bahu: 0 };
  function bagianDi(J, b) { const B = J.bagian; if (!B.length) return null; let k = B.findIndex(q => b < q.akhir); if (k < 0) k = B.length - 1; return k; }
  // gaya tiap pelatih: Sekar lebih halus, Damar lebih lebar. Beda gaya, bukan beda ketukan
  const GAYA = [{ lengan: 0.95, angguk: 0.8, telat: 0 }, { lengan: 1.04, angguk: 1.3, telat: 0.020 }];
  function rakit(J, p, b, waktu, gaya) {
    const k = bagianDi(J, b), B = J.bagian[k], sebelum = J.bagian[k - 1], sesudah = J.bagian[k + 1], ver = q => GI[q.id][q.versi ? q.versi[p] : 'ringan'];
    // lengan dan sikap badan berpindah dalam satu ketukan di sekitar pergantian; kaki berpindah sendiri lewat langkah berikutnya
    const lama = sebelum && b < B.mulai + 0.65 ? [sebelum, B, halus(-0.35, 0.65, b - B.mulai)] : sesudah && b > B.akhir - 0.35 ? [B, sesudah, halus(-0.35, 0.65, b - B.akhir)] : [B, B, 1];
    const isi = q => { const v = ver(q), c = b - q.mulai; return { tangan: v.tangan(c), badan: { ...NOL, ...(v.badan ? v.badan(c) : {}) }, pantul: v.pantul || 0, turun: v.turun || 0, ikut: v.ikut == null ? 0.55 : v.ikut, jinjit: v.jinjit ? v.jinjit(c) * halus(2, 3.4, c) * (1 - halus(-0.9, 0, b - q.akhir)) : 0 }; };
    const X = isi(lama[1]), Y = lama[2] < 1 ? PL.campurPose(isi(lama[0]), X, lama[2]) : X, t = tumpu(J.kaki[p], b), f = [0, 1].map(i => telapak(J.kaki[p][i], i, b)), nt = naikTurun(J.terbang[p], b), R = PL.riak || (() => 0), bd = Y.badan;
    const terbang = J.terbang[p].reduce((m, q) => max(m, halus(-1.6, -0.6, b - q.t0) * (1 - halus(0.6, 1.6, b - q.t1))), 0), pantul = Y.pantul * (1 - 0.7 * terbang);
    const geserX = (fx, tx) => campur((fx[0].x + fx[1].x) / 2 * 0.35 + tx.x * 0.65, tx.x, Y.ikut) * 0.92;
    const px = geserX(f, t), pz = bd.pz + t.z * 0.85, tegak = 0.962 - Y.turun - pantul * (0.5 + 0.5 * cos(TAU * (b - 0.11)));
    const jin = f.map(q => q.j + (q.napak ? Y.jinjit : 0));
    // lutut tidak pernah terkunci lurus: panggul turun secukupnya supaya telapak terjangkau. Dihitung juga sedikit sebelum dan sesudah b,
    // lalu digabung dengan maksimum halus; syarat di ketukan lain dikurangi parabola, jadi percepatan panggul terbatas (tidak tersentak).
    const TAJAM = 110; let jml = 1; for (let i = -6; i <= 6; i++) { const q = b + i * 0.055, fq = i ? [0, 1].map(n => telapak(J.kaki[p][n], n, q)) : f, tq = i ? tumpu(J.kaki[p], q) : t, x = i ? geserX(fq, tq) : px, z = bd.pz + tq.z * 0.85, bobot = exp(-TAJAM * 1.5 * (i * 0.055) ** 2);
      fq.forEach((k, n) => { const s = n ? -1 : 1, dx = k.x + 0.01 * s - x - 0.095 * s, dz = k.z - 0.012 - z, bts = sqrt(max(0.2, 0.838 * 0.838 - dx * dx - dz * dz)) + 0.125 + k.y + 0.115 * sin(k.j + (k.napak ? Y.jinjit : 0)); jml += bobot * exp(min(60, TAJAM * (tegak + bd.py + 0.004 - bts))); }); }
    const py = tegak + bd.py + nt.y - Math.log(jml) / TAJAM;
    const g2 = gaya, sway = 1 - 0.35 * Y.ikut;
    const pose = { px: px + 0.004 * R(waktu * 0.9, p * 3), py, pz, condong: bd.condong, putar: bd.putar + 0.045 * t.sisi * sway + 0.015 * R(waktu * 0.5, p + 4), miring: bd.miring - 0.050 * t.sisi * sway, pinggang: bd.pinggang, dada: bd.dada - 0.02, kepala: bd.kepala + g2.angguk * angguk(b - 0.08) - 0.5 * bd.condong, bahu: bd.bahu + 0.012 * cos(TAU * b),
      kaki: f.map((q, i) => ({ x: q.x * (i ? -1 : 1), y: q.y + nt.udara, z: q.z, putar: 0.16, jinjit: jin[i], lutut: 0.15 })),
      tangan: Y.tangan.map(h => ({ v: h.v.map((v, c) => c === 1 ? campur(-0.30, v, g2.lengan) : v * g2.lengan), f: h.f, siku: h.siku.slice(), jempol: h.jempol.slice() })) };
    return pose;
  }
  // pose pelatih p pada ketukan b menurut PL.jadwal
  PL.poseIrama = (p, b, waktu = 0) => { const J = PL.jadwal; return rakit(J, p, b - GAYA[p].telat * J.bpm / 60, waktu, GAYA[p]); };
  PL.bagianIrama = b => PL.jadwal ? PL.jadwal.bagian[bagianDi(PL.jadwal, b)] : null;
  // satu gerakan berdiri sendiri (pemain tiruan)
  const simpan = {}, contoh = (id, b, versi) => { const k = id + versi, J = simpan[k] || (simpan[k] = PL.susunIrama([{ id, lama: 4096, versi: [versi, versi] }], 124)); return rakit(J, 0, max(0, b % 4096), 0, { lengan: 1, angguk: 1, telat: 0 }); };
})();
