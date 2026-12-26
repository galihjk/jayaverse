// pelatih-tubuh.js — memahat tubuh pelatih dari rumus (SDF) lalu mengubahnya menjadi mesh berkulit tulang.
// Satuan meter, pose istirahat: lengan turun menyerong ("pose A"), menghadap +Z, kiri tokoh = +X.
// Tiap pakaian = satu bentuk SDF sendiri, supaya tepinya tegas dan bahannya bisa berbeda.
(function () {
  const PL = window.PL = window.PL || {};
  const { sqrt, abs, min, max, sin, cos, exp, hypot, atan2 } = Math;
  const jepit = (x, a, b) => x < a ? a : x > b ? b : x;
  const halus = (a, b, x) => { const t = jepit((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const campur = (a, b, t) => a + (b - a) * t;
  PL.halus = halus; PL.jepit = jepit; PL.campur = campur;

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

  // ---------- Bentuk dasar ----------
  const gabung = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
  const iris = (a, b, k) => -gabung(-a, -b, k);
  function elips(x, y, z, cx, cy, cz, rx, ry, rz) {
    x -= cx; y -= cy; z -= cz;
    const k0 = hypot(x / rx, y / ry, z / rz), k1 = hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
    return k1 < 1e-6 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1;
  }
  function ruas(x, y, z, a, b, r1, r2) {
    const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
    const t = jepit((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1);
    return hypot(px - bx * t, py - by * t, pz - bz * t) - (r1 + (r2 - r1) * t);
  }

  // ---------- Kepala ----------
  function kepala(x, y, z) {
    const ax = abs(x);
    let d = elips(x, y, z, 0, 1.70, -0.010, 0.076, 0.090, 0.097);
    d = gabung(d, elips(x, y, z, 0, 1.648, 0.024, 0.059, 0.080, 0.067), 0.035);
    d = gabung(d, elips(x, y, z, 0, 1.590, 0.060, 0.026, 0.020, 0.024), 0.035);
    d = gabung(d, elips(ax, y, z, 0.046, 1.618, 0.012, 0.018, 0.030, 0.036), 0.04);
    return d;
  }
  const tempurung = (x, y, z) => gabung(elips(x, y, z, 0, 1.70, -0.010, 0.076, 0.090, 0.097),
    elips(x, y, z, 0, 1.648, 0.020, 0.060, 0.080, 0.068), 0.035);

  // ---------- Daftar bagian (SDF, kotak batas, resolusi, bahan, zona tulang yang boleh) ----------
  // bahan: 0 kulit 1 atasan 2 celana 3 sepatu 4 rambut 5 kerudung 6 visor 7 gagang 8 kepala dumbbell
  function bagian(K) {
    const { S, E, W, G, d: dir, H, K: L, A } = K, P = K.perempuan;
    const sepanjang = (ax, y) => (ax - S[0]) * dir[0] + (y - S[1]) * dir[1];
    const daftar = [];

    // --- tangan mengepal di gagang + lengan bawah
    const tangan = (x, y, z) => {
      const ax = abs(x);
      // koordinat lokal: q = sepanjang lengan dari pergelangan, m = ke arah telapak (ke dalam), z = sisi ibu jari
      const q = (ax - W[0]) * dir[0] + (y - W[1]) * dir[1];
      const m = (ax - W[0]) * dir[1] - (y - W[1]) * dir[0];
      const zz = z - W[2];
      let d = ruas(ax, y, z, [E[0], E[1], E[2]], W, 0.043, 0.0265);
      d = gabung(d, elips(q + 0.17, m, zz, 0, 0.004, 0.004, 0.085, 0.043, 0.041), 0.03);
      let t = elips(q, m, zz, 0.052, -0.016, 0.0, 0.050, 0.017, 0.040);
      for (let j = 0; j < 4; j++) {
        const zj = 0.031 - j * 0.0205, r = j === 3 ? 0.0095 : 0.0108, u = j === 0 || j === 3 ? -0.004 : 0;
        let f = ruas(q, m, zz, [0.050, -0.022, zj], [0.098 + u, -0.020, zj], r, r + 0.001);
        f = gabung(f, ruas(q, m, zz, [0.098 + u, -0.020, zj], [0.111 + u, 0.012, zj], r + 0.001, r), 0.006);
        f = gabung(f, ruas(q, m, zz, [0.111 + u, 0.012, zj], [0.084, 0.026, zj], r, r - 0.001), 0.006);
        t = gabung(t, f, 0.007);
      }
      let ib = ruas(q, m, zz, [0.030, -0.004, 0.034], [0.066, 0.016, 0.047], 0.015, 0.012);
      ib = gabung(ib, ruas(q, m, zz, [0.066, 0.016, 0.047], [0.094, 0.036, 0.026], 0.012, 0.0095), 0.008);
      d = gabung(gabung(d, t, 0.03), ib, 0.012);
      if (P) return iris(d, 0.40 - sepanjang(ax, y), 0.006);
      const mx = (S[0] + E[0]) / 2, my = (S[1] + E[1]) / 2;
      let l = ruas(ax, y, z, S, E, 0.050, 0.042);
      l = gabung(l, ruas(ax, y, z, [mx - 0.03, my + 0.035, 0.018], [mx + 0.045, my - 0.054, 0.012], 0.037, 0.031), 0.03);
      l = gabung(l, ruas(ax, y, z, [mx - 0.05, my + 0.06, -0.030], [mx + 0.01, my - 0.012, -0.028], 0.035, 0.029), 0.03);
      return iris(gabung(d, l, 0.022), 0.135 - sepanjang(ax, y), 0.006);
    };
    daftar.push({ nama: 'tangan', bahan: 0, sdf: tangan, h: 0.0052, cermin: true,
      kotak: [[(P ? E : S)[0] - 0.02, G[1] - 0.09, -0.08], [G[0] + 0.09, (P ? E : S)[1] + 0.03, 0.08]], zona: ['fa', 'hand', 'ua'] });

    // --- kepala dan leher
    daftar.push({ nama: 'kepala', bahan: 0, h: 0.0062, zona: ['head', 'neck', 'chest'],
      kotak: [[-0.11, 1.44, -0.13], [0.11, 1.81, 0.13]],
      sdf: (x, y, z) => {
        let d = kepala(x, y, z);
        if (!P) d = gabung(d, elips(abs(x), y, z, 0.079, 1.668, -0.008, 0.010, 0.030, 0.018), 0.008);
        return gabung(d, ruas(x, y, z, [0, 1.46, -0.022], [0, 1.62, -0.010], 0.058, 0.050), 0.03);
      } });

    // --- visor: pita lengkung di depan mata, menyempit ke pelipis
    const luarKepala = P ? 0.019 : 0.010;
    daftar.push({ nama: 'visor', bahan: 6, h: 0.0036, zona: ['head'], kotak: [[-0.115, 1.63, -0.06], [0.115, 1.74, 0.145]],
      sdf: (x, y, z) => {
        const k = tempurung(x, y, z), depan = halus(-0.03, 0.085, z);
        const tebal = max(k - luarKepala - 0.013, -(k - luarKepala + 0.004));
        const tinggi = campur(0.009, 0.0265, depan) ;
        return iris(iris(tebal, abs(y - 1.688 + 0.05 * (0.08 - z) * 0.4) - tinggi, 0.010), -z - 0.035, 0.012);
      } });

    if (!P) {
      // --- rambut pendek berjambul
      daftar.push({ nama: 'rambut', bahan: 4, h: 0.0052, zona: ['head'], kotak: [[-0.11, 1.60, -0.135], [0.11, 1.86, 0.14]],
        sdf: (x, y, z) => {
          const garis = 1.728 - 0.52 * halus(0.05, -0.10, z) * 0.17 - 0.16 * max(0, abs(x) - 0.045) ;
          let d = tempurung(x, y, z) - campur(0.006, 0.016, halus(1.70, 1.77, y));
          d = iris(d, garis - y, 0.010);
          const helai = 0.0026 * sin(x * 210 + z * 60 + sin(z * 40) * 1.4);
          const jambul = elips(x + 0.006, y - 0.35 * max(0, z - 0.02), z, 0, 1.782, 0.030, 0.062, 0.030, 0.074);
          return gabung(d, jambul, 0.025) + helai * halus(1.73, 1.79, y);
        } });
      // --- kaus
      daftar.push({ nama: 'kaus', bahan: 1, h: 0.0095, zona: ['pelvis', 'spine', 'chest', 'clav', 'ua', 'thigh'], rok: 0.55,
        kotak: [[-0.46, 0.80, -0.20], [0.46, 1.58, 0.20]],
        sdf: (x, y, z) => {
          const ax = abs(x);
          let d = elips(x, y, z, 0, 1.310, -0.006, 0.186, 0.215, 0.122);
          d = gabung(d, elips(x, y, z, 0, 1.10, 0.0, 0.166, 0.24, 0.116), 0.08);
          d = gabung(d, elips(x, y, z, 0, 0.89, -0.004, 0.196, 0.22, 0.146), 0.08);
          d = gabung(d, elips(ax, y, z, 0.082, 1.375, 0.052, 0.098, 0.066, 0.056), 0.07);
          d = gabung(d, elips(ax, y, z, 0.125, 1.28, -0.045, 0.062, 0.13, 0.062), 0.05);
          d = gabung(d, ruas(ax, y, z, [0.03, 1.50, -0.03], [S[0] - 0.01, S[1] + 0.012, -0.015], 0.045, 0.050), 0.05);
          d = gabung(d, iris(ruas(ax, y, z, S, E, 0.072, 0.064), sepanjang(ax, y) - 0.205, 0.012), 0.035);
          d = gabung(d, elips(ax, y, z, S[0] + 0.018, S[1] - 0.008, S[2], 0.066, 0.068, 0.068), 0.03);
          d += (0.0016 * sin(y * 58 + x * 31 + z * 24 + 2 * sin(x * 14)) + 0.0010 * sin(y * 91 - x * 47 + z * 30)) * halus(1.24, 1.02, y);
          d = iris(d, 0.852 - y, 0.012);
          return iris(d, -ruas(x, y, z, [0, 1.51, 0.012], [0, 1.66, 0.03], 0.071, 0.080), 0.014);
        } });
    } else {
      // --- tunik longgar sampai atas lutut
      const lebar = y => y > 1.30 ? campur(0.156, 0.140, halus(1.30, 1.46, y)) : y > 1.10 ? campur(0.152, 0.156, halus(1.10, 1.30, y))
        : campur(0.236, 0.152, halus(0.72, 1.10, y));
      const tebal = y => y > 1.10 ? campur(0.122, 0.118, halus(1.10, 1.36, y)) : campur(0.192, 0.122, halus(0.72, 1.10, y));
      daftar.push({ nama: 'tunik', bahan: 1, h: 0.0098, zona: ['pelvis', 'spine', 'chest', 'clav', 'ua', 'fa', 'thigh'], rok: 1,
        kotak: [[-0.60, 0.58, -0.25], [0.60, 1.56, 0.25]],
        sdf: (x, y, z) => {
          const ax = abs(x), sd = atan2(x, z), lip = halus(1.06, 0.66, y);
          const g = 1 + lip * (0.034 * sin(sd * 11 + 0.6) + 0.018 * sin(sd * 17 + 2.0));
          const rx = lebar(y) * g, rz = tebal(y) * g;
          let d = (hypot(x / rx, (z + 0.004) / rz) - 1) * min(rx, rz) * 0.92;
          d = iris(d, y - 1.455, 0.09);
          d = gabung(d, ruas(ax, y, z, [0.02, 1.48, -0.02], [S[0], S[1] + 0.004, -0.012], 0.050, 0.052), 0.05);
          const t = sepanjang(ax, y);
          const lg = gabung(ruas(ax, y, z, S, E, 0.063, 0.057), ruas(ax, y, z, E, W, 0.057, 0.042), 0.02);
          d = gabung(d, iris(lg, t - 0.522, 0.008), 0.04);
          d += 0.0017 * sin(t * 84 + z * 55 + 1.5 * sin(z * 40)) * halus(0.10, 0.26, t) * halus(0.50, 0.38, t);
          d += (0.0015 * sin(y * 52 + x * 34 + z * 24 + 2 * sin(x * 13)) + 0.0009 * sin(y * 87 - x * 45)) * halus(1.24, 1.06, y) * halus(0.90, 1.04, y);
          return iris(d, 0.635 - y, 0.010);
        } });
      // --- kerudung: membungkus kepala, melilit leher, jatuh menutup dada dan bahu
      daftar.push({ nama: 'kerudung', bahan: 5, h: 0.0072, zona: ['head', 'neck', 'chest'],
        kotak: [[-0.24, 1.16, -0.19], [0.24, 1.84, 0.19]],
        sdf: (x, y, z) => {
          const ax = abs(x), sd = atan2(x, z);
          let d = tempurung(x, y, z) - campur(0.018, 0.011, halus(0.02, 0.08, z));
          d = gabung(d, elips(x, y, z, 0, 1.715, -0.040, 0.084, 0.090, 0.092), 0.03);
          let l = ruas(x, y, z, [0, 1.50, 0.0], [0, 1.60, 0.0], 0.088, 0.074);
          l += 0.0060 * sin(y * 105 + x * 30 + sin(sd * 2) * 1.6);
          d = gabung(d, l, 0.035);
          // jatuhan di dada: sedikit lebih besar dari tunik, tepi bawah melengkung
          const rx = campur(0.218, 0.092, halus(1.31, 1.55, y)), rz = campur(0.158, 0.094, halus(1.30, 1.53, y));
          let j = (hypot(x / rx, (z - 0.004) / rz) - 1) * min(rx, rz) * 0.85;
          j = gabung(j, ruas(ax, y, z, [0.03, 1.49, -0.012], [S[0] + 0.004, S[1] + 0.002, -0.012], 0.070, 0.074), 0.06);
          j += (0.0050 * sin(sd * 8 + y * 22) + 0.0024 * sin(sd * 15 - y * 30)) * halus(1.53, 1.36, y);
          const tepi = campur(1.265, 1.215, halus(-0.05, 0.05, z)) + 3.1 * ax * ax + 0.010 * sin(x * 24 + 1);
          j = iris(iris(j, y - 1.54, 0.05), tepi - y, 0.010);
          d = gabung(d, j, 0.045);
          // bukaan wajah
          return iris(d, -iris(elips(x, y, z, 0, 1.662, 0.105, 0.0605, 0.080, 0.092), y - 1.698, 0.02), 0.009);
        } });
    }

    // --- celana
    daftar.push({ nama: 'celana', bahan: 2, h: 0.0096, zona: ['pelvis', 'thigh', 'shin'],
      kotak: [[-0.25, 0.07, -0.17], [0.25, 1.08, 0.17]],
      sdf: (x, y, z) => {
        const ax = abs(x);
        let d = elips(x, y, z, 0, 0.965, -0.006, P ? 0.150 : 0.158, 0.105, 0.112);
        d = gabung(d, elips(ax, y, z, 0.074, 0.915, -0.030, 0.082, 0.090, 0.086), 0.05);
        const r = P ? [0.090, 0.072, 0.074, 0.056] : [0.090, 0.072, 0.070, 0.046];
        let k = ruas(ax, y, z, H, L, r[0], r[1]);
        if (!P) k = gabung(k, elips(ax, y, z, 0.106, 0.74, 0.020, 0.074, 0.17, 0.070), 0.04);
        k = gabung(k, ruas(ax, y, z, L, [A[0], 0.12, A[2]], r[2], r[3]), 0.02);
        k = gabung(k, elips(ax, y, z, 0.104, 0.36, -0.028, 0.055, 0.11, 0.052), 0.04);
        k += 0.0030 * sin(y * 88 + z * 26 + ax * 40) * (halus(0.62, 0.52, y) * halus(0.40, 0.47, y) + halus(0.24, 0.16, y));
        if (!P) k = max(k, -(abs(y - 0.158) - 0.0025) - 0.0035);
        d = gabung(d, k, 0.03);
        return iris(iris(d, 0.105 - y, 0.008), y - 1.05, 0.01);
      } });

    // --- sepatu
    daftar.push({ nama: 'sepatu', bahan: 3, h: 0.0062, cermin: true, zona: ['foot', 'toe', 'shin'],
      kotak: [[0.04, -0.01, -0.09], [0.18, 0.15, 0.22]],
      sdf: (x, y, z) => {
        let d = ruas(x, y, z, [0.105, 0.046, -0.042], [0.112, 0.040, 0.105], 0.040, 0.045);
        d = gabung(d, ruas(x, y, z, [0.112, 0.036, 0.105], [0.110, 0.030, 0.165], 0.044, 0.034), 0.02);
        d = gabung(d, ruas(x, y, z, [0.105, 0.06, -0.026], [0.105, 0.118, -0.018], 0.041, 0.040), 0.03);
        const alas = max(d - 0.005, y - 0.024);
        return iris(min(d, alas), -y, 0.006);
      } });

    // --- dumbbell segi enam, gagang searah Z di titik genggam
    daftar.push({ nama: 'dumbbell', bahan: 8, h: 0.0042, cermin: true, zona: ['hand'], kaku: true,
      kotak: [[G[0] - 0.065, G[1] - 0.065, G[2] - 0.12], [G[0] + 0.065, G[1] + 0.065, G[2] + 0.12]],
      sdf: (x, y, z) => {
        const px = abs(x - G[0]), py = abs(y - G[1]), pz = abs(z - G[2]);
        const enam = max(px * 0.8660 + py * 0.5, py) - 0.046;
        const kep = iris(iris(enam, abs(pz - 0.082) - 0.028, 0.010), px + py * 0.4 - 0.062, 0.006);
        return min(kep, max(hypot(px, py) - 0.0135, pz - 0.07));
      } });
    return daftar;
  }

  // ---------- Zona tulang ----------
  // urutan tulang: 0 pelvis 1 spine 2 chest 3 neck 4 head; kiri 5 clav 6 ua1 7 ua2 8 fa 9 hand 10 thigh 11 shin 12 foot 13 toe; kanan +9
  PL.JUMLAH_TULANG = 23;
  function zona(K) {
    const z = [
      { n: 'pelvis', b: 0, a: [0, 0.93, 0], c: [0, 1.02, 0], r: 0.15 }, { n: 'spine', b: 1, a: [0, 1.09, 0], c: [0, 1.16, 0], r: 0.15 },
      { n: 'chest', b: 2, a: [0, 1.24, 0], c: [0, 1.39, 0], r: 0.186 }, { n: 'neck', b: 3, a: [0, 1.52, -0.01], c: [0, 1.56, -0.01], r: 0.06 },
      { n: 'head', b: 4, a: [0, 1.64, 0], c: [0, 1.72, 0], r: 0.085 }];
    for (const s of [1, -1]) {
      const o = s > 0 ? 0 : 9, m = p => [p[0] * s, p[1], p[2]];
      z.push({ n: 'clav', b: 5 + o, a: m([0.06, 1.465, 0]), c: m([K.S[0] - 0.05, 1.46, 0]), r: 0.05 },
        { n: 'ua', b: 6 + o, a: m(K.S), c: m(K.E), r: 0.055, belah: 7 + o }, { n: 'fa', b: 8 + o, a: m(K.E), c: m(K.W), r: 0.045, belah: 9 + o, puntir: true },
        { n: 'hand', b: 9 + o, a: m(K.W), c: m(K.G), r: 0.045 }, { n: 'thigh', b: 10 + o, a: m(K.H), c: m(K.K), r: 0.075, s },
        { n: 'shin', b: 11 + o, a: m(K.K), c: m(K.A), r: 0.055 }, { n: 'foot', b: 12 + o, a: m([K.A[0], 0.07, -0.03]), c: m([K.B[0], 0.04, 0.09]), r: 0.045 },
        { n: 'toe', b: 13 + o, a: m([K.B[0], 0.03, 0.135]), c: m([K.B[0], 0.03, 0.17]), r: 0.04 });
    }
    return z;
  }
  function bobot(K, Z, bg, x, y, z, keluar) {
    const w = new Float64Array(PL.JUMLAH_TULANG), izin = bg.zona;
    const ds = []; let dm = 1e9;
    for (const q of Z) {
      if (!izin.includes(q.n)) continue;
      const bx = q.c[0] - q.a[0], by = q.c[1] - q.a[1], bz = q.c[2] - q.a[2], px = x - q.a[0], py = y - q.a[1], pz = z - q.a[2];
      const t = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), tt = jepit(t, 0, 1);
      const d = hypot(px - bx * tt, py - by * tt, pz - bz * tt) - q.r;
      ds.push([q, d, t]); dm = min(dm, d);
    }
    let cincin = 0, jum = 0;
    for (const [q, d, t] of ds) {
      const v = exp(-(d - dm) / 0.020); if (v < 0.004) continue;
      jum += v;
      // garis kontur: sepanjang lengan untuk lengan, tinggi untuk badan
      const lengan = q.n === 'ua' || q.n === 'fa' || q.n === 'hand';
      const sx = x < 0 ? -1 : 1;
      cincin += v * (lengan ? K.S[1] - ((x * sx - K.S[0]) * K.d[0] + (y - K.S[1]) * K.d[1]) : y);
      if (q.belah != null) {
        const s = q.puntir ? halus(0.12, 0.98, t) : halus(0.0, 0.85, t);
        w[q.b] += v * (1 - s); w[q.belah] += v * s;
      } else w[q.b] += v;
    }
    for (let i = 0; i < w.length; i++) w[i] /= jum;
    cincin /= jum;
    // ujung baju: berpindah dari panggul ke kedua paha, dicampur menurut sisi
    if (bg.rok) {
      const t = halus(1.02, 0.80, y) * bg.rok * (z < 0 ? campur(1, 0.72, halus(0, -0.10, z)) : 1);
      if (t > 0) {
        const k = halus(-0.10, 0.10, x), lama = halus(1.06, 0.98, y);
        const paha = w[10] + w[19]; w[0] += paha * lama; w[10] *= 1 - lama; w[19] *= 1 - lama;
        for (let i = 0; i < w.length; i++) if (i < 5) w[i] *= 1 - t;
        w[10] += t * k; w[19] += t * (1 - k);
        let j = 0; for (const v of w) j += v; for (let i = 0; i < w.length; i++) w[i] /= j;
      }
    }
    const urut = Array.from(w.keys()).sort((a, b) => w[b] - w[a]).slice(0, 4);
    const j = urut.reduce((a, i) => a + w[i], 0);
    urut.forEach((i, n) => { keluar.idx.push(i); keluar.bobot.push(w[i] / j); });
    return cincin;
  }

  // ---------- SDF → mesh (surface nets) ----------
  function jala(f, kotak, h) {
    const [a, b] = kotak, B = 4;
    const n = [0, 1, 2].map(i => Math.ceil((b[i] - a[i]) / h / B) * B + 1), [nx, ny, nz] = n;
    const V = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
    const hidup = new Uint8Array(((nx - 1) / B) * ((ny - 1) / B) * ((nz - 1) / B)), bx = (nx - 1) / B, by = (ny - 1) / B, bz = (nz - 1) / B;
    V.fill(NaN);
    for (let k = 0; k < bz; k++) for (let j = 0; j < by; j++) for (let i = 0; i < bx; i++) {
      const d = f(a[0] + (i + .5) * B * h, a[1] + (j + .5) * B * h, a[2] + (k + .5) * B * h);
      if (abs(d) > B * h * 1.25 + 0.012) continue;
      hidup[i + bx * (j + by * k)] = 1;
      for (let z = 0; z <= B; z++) for (let y = 0; y <= B; y++) for (let x = 0; x <= B; x++) {
        const q = id(i * B + x, j * B + y, k * B + z);
        if (V[q] !== V[q]) V[q] = f(a[0] + (i * B + x) * h, a[1] + (j * B + y) * h, a[2] + (k * B + z) * h);
      }
    }
    const pos = [], idx = [], peta = new Int32Array(nx * ny * nz).fill(-1);
    const sudut = [[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
    const rusuk = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
    const g = new Float64Array(8);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      if (!hidup[(i / B | 0) + bx * ((j / B | 0) + by * (k / B | 0))]) continue;
      let m = 0;
      for (let s = 0; s < 8; s++) { g[s] = V[id(i + sudut[s][0], j + sudut[s][1], k + sudut[s][2])]; if (g[s] < 0) m |= 1 << s; }
      if (m === 0 || m === 255) continue;
      let x = 0, y = 0, z = 0, c = 0;
      for (const [p, q] of rusuk) {
        if ((g[p] < 0) === (g[q] < 0)) continue;
        const t = g[p] / (g[p] - g[q]), P = sudut[p], Q = sudut[q];
        x += P[0] + (Q[0] - P[0]) * t; y += P[1] + (Q[1] - P[1]) * t; z += P[2] + (Q[2] - P[2]) * t; c++;
      }
      peta[id(i, j, k)] = pos.length / 3;
      pos.push(a[0] + (i + x / c) * h, a[1] + (j + y / c) * h, a[2] + (k + z / c) * h);
    }
    const kotakSel = (p, q, r, s, balik) => { if (p < 0 || q < 0 || r < 0 || s < 0) return; balik ? idx.push(p, r, q, p, s, r) : idx.push(p, q, r, p, r, s); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const v = V[id(i, j, k)]; if (v !== v) continue;
      const cx = V[id(i + 1, j, k)], cy = V[id(i, j + 1, k)], cz = V[id(i, j, k + 1)];
      if (cx === cx && (v < 0) !== (cx < 0)) kotakSel(peta[id(i, j - 1, k - 1)], peta[id(i, j, k - 1)], peta[id(i, j, k)], peta[id(i, j - 1, k)], v >= 0);
      if (cy === cy && (v < 0) !== (cy < 0)) kotakSel(peta[id(i - 1, j, k - 1)], peta[id(i - 1, j, k)], peta[id(i, j, k)], peta[id(i, j, k - 1)], v >= 0);
      if (cz === cz && (v < 0) !== (cz < 0)) kotakSel(peta[id(i - 1, j - 1, k)], peta[id(i, j - 1, k)], peta[id(i, j, k)], peta[id(i - 1, j, k)], v >= 0);
    }
    return { pos, idx };
  }

  // Hasil: { data: Float32Array (pos3, normal3, cincin, bahan, ao, tulang4, bobot4), idx: Uint32Array, K }
  PL.LANGKAH = 17;
  PL.pahat = function (perempuan) {
    const K = PL.kerangka(perempuan), Z = zona(K), daftar = bagian(K);
    const semua = (x, y, z, kecuali) => {
      let d = 1e9;
      for (const b of daftar) {
        if (b.kaku !== kecuali.kaku) continue;
        const X = b.cermin ? abs(x) : x, k = b.kotak;
        // jarak ke kotak batas dulu; bentuk yang jauh tidak perlu dihitung
        const o = max(k[0][0] - X, X - k[1][0], k[0][1] - y, y - k[1][1], k[0][2] - z, z - k[1][2]);
        if (o > 0.07) continue;
        d = min(d, b.sdf(X, y, z));
      }
      return d;
    };
    const data = [], idx = []; let dasar = 0;
    for (const b of daftar) {
      const m = jala(b.sdf, b.kotak, b.h), n = m.pos.length / 3, e = 0.0025;
      for (const s of b.cermin ? [1, -1] : [1]) {
        for (let i = 0; i < n; i++) {
          const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2], f = b.sdf;
          let gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e);
          const g = hypot(gx, gy, gz) || 1; gx /= g; gy /= g; gz /= g;
          let ao = 0, bt = 1;
          for (const t of [0.010, 0.025, 0.055]) { ao += bt * max(0, t - semua(x + gx * t, y + gy * t, z + gz * t, b)) / t; bt *= 0.7; }
          const k = { idx: [], bobot: [] }, c = bobot(K, Z, b, x * s, y, z, k);
          let bahan = b.bahan;
          if (b.nama === 'dumbbell' && hypot(x - K.G[0], y - K.G[1]) < 0.018 && abs(z - K.G[2]) < 0.056) bahan = 7;
          data.push(x * s, y, z, gx * s, gy, gz, c, bahan, jepit(1 - ao * 0.55, 0, 1), ...k.idx, ...k.bobot);
        }
        for (const v of m.idx) idx.push(v + dasar);
        dasar += n;
      }
    }
    return { data: new Float32Array(data), idx: new Uint32Array(idx), K };
  };
})();
