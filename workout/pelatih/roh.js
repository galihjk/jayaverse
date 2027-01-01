// roh.js — roh.html: pelatih sebagai sosok khayal Jayaverse. Merakit badan dari ruas, kain, partikel, angin, dan kamera.
// Parameter URL: ?gerak=squat &siapa=dua|dia-p|dia-l &sudut=derajat &zum &ty &polos &efek=0|0.5|1 &mulai=detik &kamera=ayun|diam
(function () {
  const PL = window.PL, $ = s => document.querySelector(s), UI = !!$('#gerakan'), q = new URLSearchParams(location.search), { sin, cos, max, min, abs, hypot, PI, random, exp } = Math;
  const { tb, kr, kl, tk, sl, nm, qp } = PL.vek, { halus, campur, jepit } = PL;
  const st = PL.keadaan = { gerak: PL.GERAKAN[q.get('gerak')] ? q.get('gerak') : 'squat', siapa: q.get('siapa') || 'dua', laju: 1, putar: +(q.get('sudut') || 0) * PI / 180, tinggi: 0.045, zum: +(q.get('zum') || 1), langit: 0.5, pulau: [], jembatan: 0,
    tajam: 1, kamera: !q.has('sudut') && !q.has('polos') && q.get('kamera') !== 'diam', efek: q.has('efek') ? +q.get('efek') : 0.4, gema: q.has('gema') ? +q.get('gema') : 0.7, jeda: false, waktu: 0, w: +(q.get('mulai') || 0), fps: 0 };
  if (q.has('polos')) document.body.classList.add('polos');
  const lin = h => [1, 3, 5].map(i => Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2)), ps = (...h) => h.map(lin);   // [atas, bawah, bayangan]
  const lp = (a, b, t) => a.map((v, i) => campur(v, b[i], t));

  const TOKOH = [
    { id: 'dia-p', p: true, skala: 0.95, x: -0.86, hadap: 0.10, aura: [0.10, 0.58, 1.10], tepi: [1.0, 0.62, 0.36],
      w: { kulit: ps('#f0b48c', '#d98c78', '#7a3a68'), baju: ps('#8a5cf0', '#5a3fd0', '#2a1a70'), celana: ps('#3c3494', '#2a2672', '#151044'), kepala: ps('#ff7d9c', '#f0507e', '#7c2468'), sepatu: ps('#f4f2ff', '#cfd8ff', '#6a62c0'), kain: ps('#ff6f92', '#ffb08a', '#8a2a70'), rok: ps('#6a48dc', '#8f5cf0', '#2c1c74'), sabuk: ps('#fff4fb', '#e6d8ff', '#7a62c4'), sarung: ps('#5a48d8', '#4434b4', '#221a68') } },
    { id: 'dia-l', p: false, skala: 1.0, x: 0.86, hadap: -0.92, aura: [1.15, 0.50, 0.06], tepi: [1.0, 0.74, 0.44],
      w: { kulit: ps('#dc9a70', '#c07858', '#5e2c58'), baju: ps('#22c4c0', '#1490a8', '#0e3a6c'), celana: ps('#26407c', '#1c2c62', '#0e143c'), kepala: ps('#2a2358', '#1c1844', '#0c0a28'), sepatu: ps('#f6f4ff', '#d4dcff', '#5c5cb4'), kain: ps('#ff9a3c', '#ffd070', '#a03a3c'), rok: ps('#1b9fae', '#1fb0b4', '#0e3a6c'), sabuk: ps('#fff8ee', '#e8dcff', '#6a62b4'), sarung: ps('#1c3a7c', '#162c64', '#0c1440') } },
  ];
  const PUTIH = lin('#f3efff'), BINGKAI = ps('#ffffff', '#dcd8ff', '#7468c4'); TOKOH[0].aksen = [0.10, 0.62, 1.0]; TOKOH[1].aksen = [1.0, 0.42, 0.05];
  const partikel = PL.Partikel(1500), riakan = []; let G, angin = [1.4, 0, -0.6], semburan = 0, dorongan = 0; const SERONG_ALAT = 0.55;   // arah badan saat mengambil dumbbell: menyerong, supaya punggung lurusnya terlihat

  function siapkan(t, i) {
    t.K = PL.kerangka(t.p); t.hidup = PL.Hidup(i); t.jejak = [[], []]; t.xk = t.x; t.zk = 0; t.hk = t.hadap; t.kaki = PL.Langkah(); t.tGeser = 10 + 5 * i; t.geser = [0, 0]; t.lamaG = null; t.sisa = 0;
    if (t.p) {
      t.rok = PL.Kain(26, 9, true, r => campur(0.72, 1.46, r) / 26, 0.47, { layang: 0.55, berat: 5.5, redam: 0.975 });
      t.ekor = [PL.Kain(5, 18, false, r => campur(0.055, 0.074, sin(r * PI)), 0.92, { layang: 2.2, berat: 1.9, redam: 0.985 }), PL.Kain(4, 14, false, () => 0.036, 0.66, { layang: 2.0, berat: 2.2, redam: 0.985 })];
    } else {
      t.rok = PL.Kain(24, 7, true, r => campur(0.80, 0.88, r) / 24, 0.170, { layang: 0.40, berat: 6.5, redam: 0.97 });
      t.ekor = [PL.Kain(4, 17, false, r => campur(0.030, 0.042, r), 0.80, { layang: 2.2, berat: 1.9, redam: 0.985 }), PL.Kain(3, 14, false, () => 0.032, 0.58, { layang: 2.1, berat: 2.0, redam: 0.985 }), PL.Kain(4, 11, false, () => 0.034, 0.44, { layang: 1.3, berat: 3.6, redam: 0.98 })];
    }
  }

  // ---------- Tempat berdiri dan langkah kaki (langkah.js) ----------
  // PL.tempat = [{ x, z }, { x, z }]: geseran dari tempat latihan (x ke arah rekan, z ke arah kamera), diisi permainan saat istirahat; null = kembali ke tempat
  const rumah = t => st.siapa === 'dua' ? t.x : 0;
  function melangkah(t, i, g, dt) {
    const H = t.hidup, x = H.x, arah = i ? -1 : 1, tp = PL.tempat && g.rehat && st.siapa === 'dua' && PL.tempat[i], sk = t.skala;
    // berdiri lama pun orang membetulkan pijakannya: bergeser kecil, jarang saja (masukan pemilik: sewajarnya)
    if (tp) { if (!PL.tenang && (t.tGeser -= dt) <= 0) { t.tGeser = 12 + random() * 10; t.geser = [(random() - 0.5) * 0.24, (random() - 0.5) * 0.18]; } } else t.geser = [0, 0];
    const tuju = { x: rumah(t) + (tp ? arah * (tp.x + t.geser[0]) : 0), z: tp ? tp.z + t.geser[1] : 0, h: t.tujuH == null ? t.hk : t.tujuH };
    const cl = cos(SERONG_ALAT), sl2 = sin(SERONG_ALAT) * arah, rintang = PL.alat === 'lantai' ? [1, -1].map(m => { const X = (cl * m * PL.LETAK[0] + sl2 * PL.LETAK[2]) * sk + rumah(t), Z = (-sl2 * m * PL.LETAK[0] + cl * PL.LETAK[2]) * sk; return { x1: X - sl2 * 0.1, z1: Z - cl * 0.1, x2: X + sl2 * 0.1, z2: Z + cl * 0.1 }; }) : [];
    const L = t.kaki, r = L.maju(dt, { x: t.xk, z: t.zk, h: t.hk, tuju, sk, pose: x.kaki, aktif: !!(g.rehat || g.alat), tepat: !!g.alat, rintang }); t.xk = r.x; t.zk = r.z;
    const p = Object.assign({}, x, { kaki: r.kaki, px: x.px + 0.028 * L.berat, miring: x.miring - 0.03 * L.berat, tangan: x.tangan.map((h, k) => Object.assign({}, h, { v: [h.v[0], h.v[1], h.v[2] + 0.05 * L.berat * (k ? -1 : 1)] })) }); if (g.rehat || g.alat) p.py = L.panggul(p); return p;
  }

  // ---------- Merakit satu sosok ----------
  function rakit(t, i, mata, dt, keluar) {
    const g = PL.GERAKAN[st.gerak], H = t.hidup, rekan = TOKOH[1 - i]; H.teman = st.siapa === 'dua' ? rekan.hidup : null; H.hadap = t.hk; H.keKamera = (Math.atan2(mata[0] - t.xk, mata[2] - t.zk) - t.hk) * (i ? -1 : 1); const f = H.maju(g, st.w, st.waktu, dt), r = PL.selesaikan(t.K, melangkah(t, i, g, dt)), dq = r.dq, K = t.K, P = t.p;
    const c = cos(t.hk), s = sin(t.hk), sk = t.skala, D = p => [(c * p[0] + s * p[2]) * sk + t.xk, p[1] * sk * 1.045, (-s * p[0] + c * p[2]) * sk + t.zk], ar = v => [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]];
    const T = (b, x, y, z) => D(PL.titikTulang(dq, b, [x, y, z])), arah = (b, v) => ar(qp([dq[b * 8], dq[b * 8 + 1], dq[b * 8 + 2], dq[b * 8 + 3]], v));
    const n = H.napas, w = t.w, pusat = T(2, 0, 1.25, 0), sorot = g.sorot, panas = k => sorot.includes(k) ? 1 : 0, api = 0.25 + 0.85 * H.tenaga;
    const B = (warna, ruas, o) => keluar.bagian.push(Object.assign({ warna, ruas, putih: PUTIH, aksen: t.aksen, saluran: i ? [0, 1, 0] : [1, 0, 0], tepi: t.tepi, aura: t.aura, pusat, panas: api, kuat: 0.42 + 0.35 * H.tenaga }, o));
    const R = (a, b, r1, r2, p1, p2, t1, t2) => ({ a, b, r1: r1 * sk, r2: r2 * sk, p1, p2, t1, t2 });
    // badan menyempit saat dilihat dari samping
    const lihat = nm(kr(mata, pusat)), dDada = arah(2, [0, 0, 1]), depan = abs(tk(nm([dDada[0], 0, dDada[2]]), nm([lihat[0], 0, lihat[2]]))), lb = (d, sm) => campur(sm, d, depan);
    const dada = 1 + 0.10 * (n - 0.3);
    const sendi = [0, 1].map(k => { const o = k * 9, m = k ? -1 : 1, S = K.S; return { o, m, bahu: D(r.sendi[k].bahu), siku: D(r.sendi[k].siku), gg: D(r.genggam[k]), pinggul: D(r.sendi[k].pinggul), lutut: D(r.sendi[k].lutut), kaki: D(r.sendi[k].kaki), ujung: T(13 + o, K.B[0] * m, 0.030, 0.185), tumit: T(12 + o, K.A[0] * m, 0.045, -0.035), sumbu: nm(kr(T(9 + o, K.G[0] * m, K.G[1], K.G[2] + 0.1), T(9 + o, K.G[0] * m, K.G[1], K.G[2] - 0.1))) }; });

    // --- badan
    const lebarBahu = P ? 0.118 : 0.142, pg = panas('pinggang') * 0.9, pk = panas('punggung');
    B(w.baju, [R(T(2, -lebarBahu * 0.72, 1.425, -0.01), T(2, lebarBahu * 0.72, 1.425, -0.01), P ? 0.056 : 0.066, P ? 0.056 : 0.066, pk * 0.5, pk * 0.5),
      R(T(2, 0, 1.345, 0), T(1, 0, 1.13, 0.0), lb(P ? 0.128 : 0.152, 0.108) * dada, lb(P ? 0.094 : 0.112, 0.088), pk, pg),
      R(T(1, 0, 1.13, 0), T(0, 0, 1.0, 0), lb(P ? 0.094 : 0.112, 0.088), lb(P ? 0.112 : 0.126, 0.104), pg, 0)], { k: 0.10, motif: 1, lokal: { o: T(2, 0, 1.33, 0.09), x: arah(2, [1, 0, 0]), y: arah(2, [0, 1, 0]), z: dDada } });
    // sabuk seragam dengan gesper bercahaya
    const ys = P ? 1.030 : 1.045, zs = P ? 0.098 : 0.106, xs = P ? 0.080 : 0.092, tS = t.w.sabuk, titikS = [[-xs, 0.02], [-0.04, zs - 0.018], [0.04, zs - 0.018], [xs, 0.02]].map(([x, z]) => T(0, x, ys, z));
    B(tS, [R(titikS[0], titikS[1], 0.026, 0.026), R(titikS[1], titikS[2], 0.026, 0.026), R(titikS[2], titikS[3], 0.026, 0.026)], { k: 0.02, maju: 0.045 }); B([t.aksen, t.aksen, t.aksen], [R(T(0, -0.012, ys, zs + 0.006), T(0, 0.012, ys, zs + 0.006), 0.015, 0.015)], { maju: 0.06, sinar: 1.25 });
    // --- tungkai
    sendi.forEach((j, k) => {
      const ph = panas('paha'), hm = panas('hamstring'), a = max(ph, hm);
      B(w.celana, [R(j.pinggul, j.lutut, P ? 0.080 : 0.092, P ? 0.058 : 0.070, a * 0.75, a * 0.9, 0.1, 1), R(j.lutut, lp(j.lutut, j.kaki, 0.35), P ? 0.057 : 0.068, P ? 0.060 : 0.070, a * 0.6, 0), R(lp(j.lutut, j.kaki, 0.35), lp(j.lutut, j.kaki, 0.94), P ? 0.060 : 0.070, P ? 0.046 : 0.040)], { k: 0.025, motif: 3, lokal: { o: j.lutut, x: arah(10 + j.o, [j.m, 0, 0]), y: arah(10 + j.o, [0, 1, 0]), z: nm(tb(arah(10 + j.o, [0, 0, 1]), kl(arah(10 + j.o, [j.m, 0, 0]), 0.8))) } });
      B(w.sepatu, [R(j.tumit, j.ujung, 0.038, 0.020), R(lp(j.kaki, j.lutut, 0.10), j.tumit, 0.034, 0.038), R(lp(j.kaki, j.lutut, 0.10), lp(j.kaki, j.lutut, 0.24), 0.038, 0.045)], { k: 0.03, maju: 0.02, motif: 4 });
    });
    // --- lengan
    sendi.forEach((j, k) => {
      const bh = panas('bahu'), bs = max(panas('bisep'), panas('trisep') * 0.8), tengah = lp(j.bahu, j.siku, 0.62), ag = nm(kr(j.gg, j.siku)), pgl = kr(j.gg, kl(ag, 0.085 * sk));
      if (P) B(w.baju, [R(j.bahu, j.siku, 0.056, 0.043, max(bh, bs * 0.6), bs, 0.15, 1), R(j.siku, pgl, 0.043, 0.036, bs * 0.5, 0)], { k: 0.02, maju: 0.03, motif: 2 });
      else {
        B(w.kulit, [R(j.bahu, j.siku, 0.052, 0.041, bh * 0.5, bs), R(tengah, lp(j.siku, j.bahu, 0.2), 0.051, 0.042, bs, bs), R(j.siku, lp(j.siku, pgl, 0.4), 0.041, 0.043, bs * 0.4, 0), R(lp(j.siku, pgl, 0.4), pgl, 0.043, 0.026)], { k: 0.02, maju: 0.03 });
        B(w.baju, [R(j.bahu, lp(j.bahu, j.siku, 0.52), 0.066, 0.058, bh, max(bh * 0.6, bs), 0.15, 1)], { maju: 0.045, motif: 2 });
      }
      // tangan: satu bentuk utuh tanpa jari
      B(BINGKAI, [R(lp(pgl, j.siku, 0.16), pgl, 0.036, 0.031)], { maju: 0.045 }); B(w.sarung, [R(pgl, j.gg, 0.027, 0.036), R(tb(j.gg, kl(j.sumbu, -0.022)), tb(j.gg, kl(j.sumbu, 0.022)), 0.034, 0.034)], { k: 0.02, maju: 0.05 });
      // dumbbell: batang terang, dua kepala segi gelap bertepi cahaya dan berinti nyala
      if (H.beban < 0.04) return; const bb = H.beban, l = halus(0, 1, H.lantai || 0), sudut = i ? -SERONG_ALAT : SERONG_ALAT, cl = cos(sudut), sl2 = sin(sudut), gx = j.m * PL.LETAK[0], gz = PL.LETAK[2];
      // tergeletak: tempatnya tetap di lantai, tidak ikut berputar bersama badan pelatih
      const tLantai = [(cl * gx + sl2 * gz) * sk + rumah(t), PL.LETAK[1] * sk * 1.045, (-sl2 * gx + cl * gz) * sk], xl = tk(j.sumbu, [sl2, 0, cl]) < 0 ? [-sl2, 0, -cl] : [sl2, 0, cl], pusatD = lp(j.gg, tLantai, l), x = nm(lp(j.sumbu, xl, l)), ti = d => tb(pusatD, kl(x, d * sk * bb)), nyala = 1.2 + 0.6 * H.tenaga, gelap = ps('#4a3aa8', '#2c2478', '#120c3c');
      B(ps('#ffffff', '#e8e4ff', '#8878c8'), [R(ti(-0.10), ti(0.10), 0.013 * bb, 0.013 * bb)], { maju: 0.02 });
      for (const m of [-1, 1]) {
        B(gelap, [R(ti(m * 0.076), ti(m * 0.106), 0.052 * bb, 0.047 * bb)], { maju: 0.03, tepi: lp(t.aura, [1, 1, 1], 0.25).map(v => v * 1.2), aura: t.aura, kuat: 0.9 });
        B([t.aura, t.aura, t.aura], [R(ti(m * 0.090), ti(m * 0.094), 0.018 * bb, 0.018 * bb)], { maju: 0.095, sinar: nyala });
      }
    });

    // --- kepala: tengok kecil ditambahkan di atas arah kepala dari kerangka
    const L = T(4, 0, 1.688, -0.008), hz = arah(4, [0, 0, 1]), hy = arah(4, [0, 1, 0]), hx0 = arah(4, [1, 0, 0]), a = H.tengok * (i ? -1 : 1), an = H.angguk, lg = H.leng;
    // tengok (putar), angguk (tunduk), lalu telengkan; poros di pangkal kepala supaya dagu ikut turun
    const z1 = nm(tb(kl(hz, cos(a)), kl(hx0, sin(a)))), x1 = nm(sl(hy, z1)), mz = nm(tb(kl(z1, cos(an)), kl(hy, -sin(an)))), y1 = nm(sl(mz, x1)), mx = nm(tb(kl(x1, cos(lg)), kl(y1, sin(lg)))), my = nm(sl(mz, mx)), poros = T(4, 0, 1.60, -0.015), L3 = (x, y, z) => tb(poros, tb(tb(kl(mx, x * sk), kl(my, (y + 0.088) * sk)), kl(mz, (z + 0.007) * sk)));
    const leher = T(3, 0, 1.50, -0.005), wajah = [R(L3(0, -0.016, 0.026), L3(0, -0.050, 0.038), 0.062, 0.045)];
    if (P) {
      B(w.kepala, [R(L3(0, 0.022, -0.012), L3(0, -0.035, 0.002), 0.100, 0.082), R(L3(0, -0.05, -0.01), T(2, 0, 1.475, 0.005), 0.072, 0.074, 0, 0, 1, 0.6), R(T(2, 0, 1.45, 0.012), T(2, 0, 1.30, 0.045), 0.112, lb(0.128, 0.098), 0, 0, 0.8, 1), R(T(2, -0.125, 1.408, 0), T(2, 0.125, 1.408, 0), 0.086, 0.086), R(T(2, -0.085, 1.33, 0.03), T(2, 0.085, 1.33, 0.03), 0.098, 0.098)], { k: 0.09, maju: 0.055, motif: 5, lokal: { o: T(2, 0, 1.33, 0.13), x: arah(2, [1, 0, 0]), y: arah(2, [0, 1, 0]), z: dDada } });
      B(w.kulit, wajah, { maju: 0.095, k: 0.02 });
    } else {
      B(w.kulit, [R(leher, L3(0, -0.055, -0.01), 0.050, 0.044, 0, 0, 0.3, 0.3)], { maju: 0.02 });
      B(w.kulit, [R(L3(0, 0.020, 0.000), L3(0, -0.052, 0.024), 0.080, 0.050)], { maju: 0.05, k: 0.03 });
      // rambut: tiga lidah yang bergoyang seperti api
      const v = k => 0.016 * sin(st.waktu * 3.1 + k * 1.7) + 0.010 * angin[0] * 0.4, jl = [];
      jl.push(R(L3(0, 0.040, -0.022), L3(0, -0.012, -0.045), 0.082, 0.060));
      [[-0.030, 0.0], [0.004, 0.4], [0.036, 0.9]].forEach(([x, k]) => jl.push(R(L3(x, 0.082, 0.050), L3(x * 1.2 + v(k), 0.150 - k * 0.018, -0.010 - k * 0.02), 0.032, 0.013), R(L3(x * 1.2 + v(k), 0.150 - k * 0.018, -0.010 - k * 0.02), L3(x * 1.4 + v(k) * 2.4, 0.158 - k * 0.02, -0.085), 0.018, 0.002)));
      B(w.kepala, jl, { k: 0.022, maju: 0.075, tepi: t.aura });
      // syal melilit leher
      B(w.kain, [R(T(2, -0.070, 1.495, 0.018), T(2, 0.0, 1.475, 0.072), 0.034, 0.040), R(T(2, 0, 1.475, 0.072), T(2, 0.070, 1.495, 0.018), 0.040, 0.034), R(T(2, 0.070, 1.495, 0.018), T(2, 0.0, 1.505, -0.060), 0.034, 0.034), R(T(2, 0, 1.505, -0.060), T(2, -0.070, 1.495, 0.018), 0.034, 0.034)], { k: 0.03, maju: 0.07 });
    }
    // visor besar seperti milik Kak Anti: bingkai putih, lensa gelap, tali, penutup telinga, dan mikrofon
    const ll = P ? 0.108 : 0.092, vd = 0.094, kepalaLok = { o: L3(0, 0.004, vd + 0.03), x: mx, y: my, z: mz }, vx = 0.060;
    B(BINGKAI, [R(L3(-ll, 0.008, -0.020), L3(-vx - 0.014, 0.006, 0.066), 0.020, 0.042), R(L3(-vx, 0.004, vd - 0.012), L3(vx, 0.004, vd - 0.012), 0.050, 0.050), R(L3(vx + 0.014, 0.006, 0.066), L3(ll, 0.008, -0.020), 0.042, 0.020)], { k: 0.03, maju: 0.115, tepi: lp(t.aura, [1, 1, 1], 0.4) });
    B(ps('#1a1650', '#120f3c', '#0a0828'), [R(L3(-vx + 0.002, 0.004, vd + 0.004), L3(vx - 0.002, 0.004, vd + 0.004), 0.038, 0.038)], { maju: 0.135, motif: 6, lokal: kepalaLok, suara: H.suara, kuat: 0.6, tepi: t.aura });
    for (const m of [-1, 1]) { B(BINGKAI, [R(L3(m * ll, 0.0, -0.022), L3(m * (ll + 0.012), 0.0, -0.022), 0.034, 0.030)], { maju: 0.06 }); B([t.aksen, t.aksen, t.aksen], [R(L3(m * (ll + 0.018), 0, -0.022), L3(m * (ll + 0.020), 0, -0.022), 0.013, 0.013)], { maju: 0.085, sinar: 1.1 + 0.8 * H.suara }); }
    B(ps('#4a4488', '#2c2766', '#15113c'), [R(L3(ll + 0.006, -0.022, -0.012), L3(ll - 0.012, -0.066, 0.050), 0.0065, 0.006), R(L3(ll - 0.012, -0.066, 0.050), L3(0.034, -0.074, 0.104), 0.006, 0.006), R(L3(0.034, -0.074, 0.104), L3(0.026, -0.073, 0.108), 0.0125, 0.0125)], { k: 0.006, maju: 0.14 });

    // --- kain
    const badan = [[T(2, 0, 1.36, 0), T(0, 0, 0.98, 0), 0.135 * sk, 0.125 * sk]], kaki = sendi.flatMap(j => [[j.pinggul, j.lutut, 0.092 * sk, 0.072 * sk], [j.lutut, j.kaki, 0.070 * sk, 0.055 * sk]]);
    const ag = kl(angin, 1), catat = (k, warna, urai, tepi) => keluar.kain.push({ putih: PUTIH, aksen: t.aksen, saluran: i ? [0, 1, 0] : [1, 0, 0], v: k.verteks(), idx: k.idx, warna, tepi: tepi || t.tepi, aura: t.aura, urai, kuat: 0.30 + 0.25 * H.tenaga });
    const angkat = sendi.map(j => jepit(1 + nm(kr(j.lutut, j.pinggul))[1], 0, 1));   // 0 = paha tegak, 1 = mendatar
    if (t.rok) { t.rok.maju(k => { const o = k / t.rok.kol * 2 * PI + PI; return P ? T(0, sin(o) * 0.116, 1.02, cos(o) * 0.104) : T(0, sin(o) * 0.132, 1.035, cos(o) * 0.112); }, kaki.concat([[T(0, 0, 1.0, 0), T(0, 0, 0.92, 0), 0.110 * sk, (P ? 0.125 : 0.128) * sk]]), ag, st.waktu, dt, (k, v) => {
      // belakang menggantung lurus ke bawah; depan mengikuti kedua paha, supaya saat jongkok kain terhampar di atas paha
      const o = k / t.rok.kol * 2 * PI + PI, x = sin(o), z = cos(o), y = P ? 1.02 : 1.035, pj = (P ? 0.47 : 0.170) * v, rx = P ? campur(0.116, 0.225, v) : campur(0.132, 0.143, v), rz = P ? campur(0.104, 0.205, v) : campur(0.112, 0.128, v);
      const a = T(0, x * (P ? 0.116 : 0.132), y, z * (P ? 0.104 : 0.112)), tegak = T(0, x * rx, y, z * rz); tegak[1] -= pj * sk;
      const kiri = halus(-0.11, 0.11, x * rx), paha = (b, n) => T(b, x * campur(rx, 0.185, n), y - pj, z * campur(rz, 0.108, n)), ikut = lp(paha(19, angkat[1]), paha(10, angkat[0]), kiri);
      const w = halus(-0.45, 0.35, z) * halus(0, 0.30, v), n = max(...angkat);
      if (P) ikut[1] -= 0.13 * sk * v * v * min(...angkat) * exp(-Math.pow(x * rx / 0.075, 2));   // melandai di antara kedua paha
      return { p: v ? lp(tegak, ikut, w * halus(0.02, 0.20, n)) : a, luar: arah(0, [x, 0, z]) }; }); catat(t.rok, w.rok, 0); }
    const pasang = (k, jang, ls, y, z, b) => k.maju(u => T(b, jang + (u - (k.kol - 1) / 2) * ls, y, z), badan, ag, st.waktu + jang * 9, dt);
    if (P) { t.ekor[0].maju(u => L3((u - 2) * 0.036, -0.045, -0.088), badan, ag, st.waktu, dt); catat(t.ekor[0], w.kain, 1); pasang(t.ekor[1], 0.055, 0.030, 1.45, -0.085, 2); catat(t.ekor[1], w.kain, 1); }
    else { pasang(t.ekor[0], 0.025, 0.026, 1.50, -0.095, 2); catat(t.ekor[0], w.kain, 1); pasang(t.ekor[1], -0.040, 0.026, 1.49, -0.090, 2); catat(t.ekor[1], w.kain, 1); pasang(t.ekor[2], 0.075, 0.026, 0.99, -0.115, 0); catat(t.ekor[2], w.kain, 1); }

    // --- jejak dan partikel
    const mulut = L3(0, -0.055, 0.095), inti = T(2, 0, 1.33, 0.06);
    if (dt > 0) {
      sendi.forEach((j, k) => { const e = t.jejak[k]; e.push(j.gg); if (e.length > 30) e.shift(); });
      const e = st.efek, kec = sendi.map((j, k) => { const u = t.jejak[k]; return u.length > 1 ? kl(kr(u[u.length - 1], u[u.length - 2]), 1 / dt) : [0, 0, 0]; }), ac = x => (random() - 0.5) * 2 * x;
      const lahir = (laju, f) => { let m = laju * e * dt; m = Math.floor(m) + (random() < m % 1 ? 1 : 0); while (m-- > 0) f(); };
      kec.forEach((v, k) => lahir(g.irama ? min(9, hypot(...v) * 4) : min(90, hypot(...v) * 65), () => partikel.tambah(tb(sendi[k].gg, [ac(.07), ac(.05), ac(.07)]), kl(v, 0.35), 0.6 + random() * 0.9, 0.007 + random() * 0.011, t.aura, 'bara')));
      // tarik napas: cahaya dari sekeliling mengalir ke dada
      if (H.arahNapas.startsWith('tarik')) lahir(46, () => { const o = random() * 6.28, y = ac(1); partikel.tambah(tb(inti, [cos(o) * 0.62, y * 0.45, sin(o) * 0.62]), [sin(o) * 0.5, 0, -cos(o) * 0.5], 1.1, 0.008 + random() * 0.007, lp(t.aura, [0.8, 0.9, 1], 0.45), 'napas', () => t.inti); });
      // buang napas: semburan lembut dari bibir
      if (H.buang && f.maju < 0.85) lahir(58, () => partikel.tambah(tb(mulut, [ac(.012), ac(.01), ac(.012)]), tb(kl(mz, 0.95 + random() * 0.5), [ac(.16), ac(.12) - 0.05, ac(.16)]), 0.9 + random() * 0.8, 0.022 + random() * 0.030, [0.20, 0.30, 0.42], 'napas'));
      // bara halus dari badan yang sedang bekerja dan dari ujung kain
      lahir(8 + 30 * H.tenaga, () => { const j = sendi[random() < 0.5 ? 0 : 1], o = panas('paha') || panas('hamstring') ? lp(j.pinggul, j.lutut, random()) : lp(j.bahu, j.siku, random()); partikel.tambah(tb(o, [ac(.07), ac(.07), ac(.07)]), [ac(.1), 0.15, ac(.1)], 1.1 + random(), 0.005 + random() * 0.009, lp([1.0, 0.45, 0.12], t.aura, random() * 0.6), 'bara'); });
      t.ekor.forEach(k => lahir(16, () => { const o = (k.kol * (k.bar - 1) + Math.floor(random() * k.kol)) * 3; partikel.tambah([k.p[o], k.p[o + 1], k.p[o + 2]], kl(angin, 0.12), 0.8 + random() * 0.9, 0.005 + random() * 0.008, lp(w.kain[1], [1, 0.8, 0.6], 0.3), 'bara'); }));
      // pergantian ke fase mendorong: gelombang di lantai dan embusan angin
      if (H.buang && !t.dorong) { riakan[i + 2 * (t.sisa++ % 3)] = { x: t.xk, z: t.zk, t: 0 }; if (!i || st.siapa !== 'dua') dorongan = g.rehat ? 0.5 : 1; } t.dorong = H.buang;
    }
    t.inti = inti;
    t.jejak.forEach(e => keluar.pita.push({ titik: e.map((p, k) => { const m = k / (e.length - 1 || 1), a = e[max(0, k - 1)], v = min(1, hypot(...kr(p, a)) * 45); return [...p, 0.030 * m * m, m * m * v * 0.8 * st.efek]; }), warna: t.aura }));
    sendi.forEach((j, k) => { keluar.kaki.push((j.kaki[0] + j.ujung[0]) / 2, (j.kaki[2] + j.ujung[2]) / 2, max(0, 0.85 - j.kaki[1] * 3), 0); });
    return f;
  }

  // ---------- Garis angin: melintas dan sesekali membuat ikal ----------
  const garisAngin = Array.from({ length: 11 }, (_, i) => ({ b: i * 2.399, y: 0.35 + (i * 0.618 % 1) * 1.9, z: -1.7 + (i * 0.382 % 1) * 2.3, w: random() * 6, l: 0.55 + random() * 0.4, ikal: i % 3 === 0 }));
  function gambarAngin(dt, keluar) {
    for (const a of garisAngin) {
      a.w += dt * a.l * (0.55 + 0.35 * hypot(...angin) / 2); const T = 6.2, h = (a.w % T) - 0.6, t = [];
      for (let k = 0; k < 44; k++) {
        const s = h - (43 - k) * 0.030, ik = a.ikal ? jepit((s - 2.4) / 0.9, 0, 1) : 0; let x = -3.6 + (s - ik * 0.8) * 1.45, y = a.y + 0.13 * sin(s * 1.7 + a.b) + 0.05 * sin(s * 4.1 + a.b * 2), z = a.z + 0.25 * sin(s * 1.1 + a.b);
        if (ik) { const th = ik * 2 * PI; x += 0.17 * sin(th); y += 0.17 * (1 - cos(th)); }
        const m = k / 43; t.push([x, y, z, 0.0075 * sin(m * PI), sin(m * PI) * 0.34 * st.efek * halus(0, 0.6, h + 0.6) * halus(5.6, 4.6, h)]);
      }
      keluar.pita.push({ titik: t, warna: [0.75, 0.85, 1.0] });
    }
  }

  // ---------- Jembatan cahaya antarpulau (0..1 = sejauh mana sudah tersambung) ----------
  function gambarJembatan(keluar, w) {
    const P = st.pulau.filter(p => p.utama !== false).slice().sort((a, b) => a.x - b.x); if (st.jembatan <= 0 || P.length < 2) return;
    const n = P.length - 1; for (let k = 0; k < n; k++) { const a = P[k], b = P[k + 1], j = jepit(st.jembatan * n - k, 0, 1); if (!j) continue;
      for (let g = 0; g < 3; g++) { const t = []; for (let i = 0; i < 40; i++) { const m = i / 39 * j, y0 = campur(a.y, b.y, m) + 0.06 * a.s; t.push([campur(a.x + a.s * 0.62, b.x - b.s * 0.62, m), y0 + sin(m * PI) * (0.20 + 0.035 * g) + 0.012 * sin(w * 2 + m * 14 + g), campur(a.z, b.z, m) + 0.05, 0.020 - 0.005 * g, 0.75 * (0.8 + 0.2 * sin(w * 3 - m * 20 + g))]); }
        keluar.pita.push({ titik: t, warna: [[1.2, 0.62, 0.18], [1.15, 0.42, 0.38], [0.5, 0.75, 1.1]][g] }); } }
  }
  // ---------- Arus tenaga: dari pemain (atau pelatih) ke bagian pulau yang sedang tumbuh ----------
  // PL.alir({ dari: [x,y,z], ke: () => [x,y,z], warna, lama, tiba }): satu gelombang terang; tiba() dipanggil saat sampai.
  // st.saluran = [{ dari, ke, warna, kuat }]: aliran tipis yang terus ada selama set.
  const arus = []; PL.alir = o => { if (arus.length < 8) arus.push(Object.assign({ t: 0, lama: 0.95, benih: random() * 6 }, o)); else if (o.tiba) o.tiba(); };
  const jalurArus = (a, b, m) => { const n = 1 - m, c = [a[0] * 0.42, a[1] + 0.10, a[2] * 0.35 - 0.2], d = [b[0] * 0.8 + a[0] * 0.10, b[1] - 0.55, b[2] + 0.9]; return [0, 1, 2].map(k => n * n * n * a[k] + 3 * n * n * m * c[k] + 3 * n * m * m * d[k] + m * m * m * b[k]); };
  function gambarArus(keluar, w, dt) {
    for (const s of st.saluran || []) { const b = s.ke(), t = []; s.k = (s.k || 0) + (s.kuat - (s.k || 0)) * min(1, dt * 3); if (s.k < 0.02) continue; for (let i = 0; i < 34; i++) { const m = i / 33, p = jalurArus(s.dari, b, m); t.push([p[0] + 0.03 * sin(m * 9 - w * 2.4), p[1] + 0.02 * sin(m * 12 - w * 3), p[2], 0.034 + 0.020 * sin(m * PI), 1.25 * s.k * sin(m * PI) * (0.35 + 0.65 * Math.pow(0.5 + 0.5 * sin(m * 16 - w * 6), 3))]); } keluar.pita.push({ titik: t, warna: s.warna }); }
    for (let n = arus.length - 1; n >= 0; n--) { const s = arus[n], b = s.ke(); s.t += dt; const h = halus(0, 1, s.t / s.lama), ekor = halus(0, 1, (s.t - 0.42) / s.lama), pudar = 1 - jepit((s.t - s.lama) / 0.42, 0, 1);
      if (s.t >= s.lama && !s.sampai) { s.sampai = true; if (s.tiba) s.tiba(); } if (ekor >= 1) { arus.splice(n, 1); continue; }
      for (let g = 0; g < 3; g++) { const t = []; for (let i = 0; i < 26; i++) { const u = i / 25, m = campur(ekor, h, u), p = jalurArus(s.dari, b, m), r = (0.03 + 0.055 * sin(m * PI)), o = m * 15 + g * 2.094 - w * 5 + s.benih; t.push([p[0] + r * cos(o), p[1] + r * sin(o), p[2], (g ? 0.030 : 0.085) * (0.25 + 0.75 * u), (g ? 1.5 : 0.95) * u * pudar]); } keluar.pita.push({ titik: t, warna: g === 1 ? lp(s.warna, [1.2, 1.1, 0.9], 0.6) : s.warna }); }
      if (dt > 0 && h < 1) for (let i = 0; i < 2; i++) { const p = jalurArus(s.dari, b, max(0, h - random() * 0.12)); partikel.tambah(p.map(v => v + (random() - 0.5) * 0.10), [0, 0.12, -0.2], 0.5 + random() * 0.6, 0.016 + random() * 0.022, lp(s.warna, [1.1, 0.8, 0.4], random() * 0.6), 'bara'); }
    }
  }
  // percikan cahaya di sekitar pulau saat satu ulangan berhasil
  PL.percik = (p, n = 26) => { for (let i = 0; i < n; i++) { const o = random() * 6.28, r = p.s * (0.3 + 0.5 * random()); partikel.tambah([p.x + cos(o) * r, p.y - 0.15 * p.s + (random() - 0.5) * 0.3 * p.s, p.z + 0.1], [cos(o) * 0.25, 0.5 + random() * 0.5, 0], 1.0 + random(), 0.012 + random() * 0.018, [1.0, 0.72, 0.34], 'bara'); } };
  PL.riakPanggung = i => { const t = TOKOH[i]; riakan[i + 2 * (t.sisa++ % 3)] = { x: t.xk, z: t.zk, t: 0 }; };
  PL.tokoh = TOKOH;

  // ---------- Putaran ----------
  let tAkhir = 0;
  function putar(now) {
    const nyata = (now - tAkhir) / 1000 || 0.016, dt0 = min(0.05, nyata); st.fps = st.fps * 0.95 + 0.05 / max(0.001, nyata); tAkhir = now; if (PL.tiapBingkai) PL.tiapBingkai(now, nyata);   // halaman uji kamera menumpang di sini
    const dt = st.jeda ? 0 : dt0 * st.laju; langkah(dt, dt0); requestAnimationFrame(putar);
  }
  // Kamera hidup: sebagian besar waktu diam, sesekali mengayun pelan ke satu sisi, ke sisi lain, lalu kembali. Digeser tangan = berhenti dulu.
  const kmr = { t: 0, tunggu: q.get('kamera') === 'ayun' ? 0.5 : 9 + random() * 6, lama: 0, besar: 0 };
  function kameraHidup(dt) {
    if (!st.kamera) { kmr.lama = 0; kmr.tunggu = 6; return { putar: 0, zum: 1, tinggi: 0 }; }
    if (!kmr.lama) { kmr.tunggu -= dt; if (kmr.tunggu > 0) return { putar: 0, zum: 1, tinggi: 0 }; kmr.t = 0; kmr.lama = 13 + random() * 5; kmr.besar = (0.30 + random() * 0.18) * (random() < 0.5 ? -1 : 1); }
    kmr.t += dt; const m = kmr.t / kmr.lama; if (m >= 1) { kmr.lama = 0; kmr.tunggu = 12 + random() * 12; return { putar: 0, zum: 1, tinggi: 0 }; }
    const s = halus(0, 0.22, m) * halus(1, 0.78, m); return { putar: kmr.besar * (st.ayun == null ? 1 : st.ayun) * s * sin(2 * PI * m), zum: 1 + 0.07 * s * sin(PI * m), tinggi: 0.045 * s * sin(PI * m) };
  }
  const fok = { x: 0, y: 1, zum: 1, gema: 1 };
  function langkah(dt, dt0) {
    st.waktu += dt; if (!st.henti) st.w += dt; const kam = kameraHidup(dt), putar = st.putar + kam.putar;
    // embusan napas menguat pelan lalu mereda. Dulu melompat dalam satu bingkai dan ikut memajukan kamera, sehingga semua pelatih tampak berdenyut
    dorongan *= exp(-dt * 1.3); semburan += (dorongan - semburan) * min(1, dt * 2.6); const w = st.waktu, kuat = (1.5 + 0.8 * PL.riak(w * 0.7, 1) + 3.6 * semburan) * (0.35 + 0.65 * st.efek);
    angin = [kuat, 0.35 * PL.riak(w, 5) + 0.7 * semburan, -0.55 * kuat + 0.8 * PL.riak(w * 0.5, 9)];
    const kan = $('#k'), dpr = min(1.5, window.devicePixelRatio || 1, Math.sqrt((st.piksel || 1e9) / (kan.clientWidth * kan.clientHeight || 1))) * st.tajam, W = Math.round(kan.clientWidth * dpr), Hh = Math.round(kan.clientHeight * dpr), as = W / Hh;
    // st.fokus { x, y, zum }: kamera mendekat pelan ke yang sedang berbicara
    const fo = st.fokus || { x: 0, y: 1, zum: 1 }; const geser = abs(fo.x - fok.x) + abs(fo.zum - fok.zum); for (const k of ['x', 'y', 'zum']) fok[k] += (fo[k] - fok[k]) * min(1, dt0 * 1.7);
    const redup = geser > 0.06 ? 0.02 : 1; fok.gema += (redup - fok.gema) * min(1, dt0 * (redup < 1 ? 12 : 1.4));   // jejak diredupkan selama kamera bergeser, supaya tidak menjadi garis-garis ramai
    const jauh = max(6.0, (st.siapa === 'dua' ? 9.8 : 5.2) / as) / (st.zum * kam.zum * fok.zum), e = st.tinggi + kam.tinggi, tuju = [fok.x, +(q.get('ty') || fok.y), 0], mata = [tuju[0] + sin(putar) * cos(e) * jauh, tuju[1] + sin(e) * jauh, cos(putar) * cos(e) * jauh];
    const keluar = { bagian: [], kain: [], pita: [], kaki: [] }; let f0 = null; const pijak = [], warna = [];
    TOKOH.forEach((t, i) => {
      const ada = st.siapa === 'dua' || st.siapa === t.id; if (!ada) { pijak.push(0, 0, 0, 0); warna.push(0, 0, 0); return; }
      const dua = st.siapa === 'dua', gk = PL.GERAKAN[st.gerak], belum = gk.bicara && PL.telatDengar > 0 && PL.giliran >= 0 && PL.giliran !== i, tujuHadap = belum ? t.hk : (gk.alat ? (i ? -SERONG_ALAT : SERONG_ALAT) : PL.GERAKAN[st.gerak].serong ? PL.GERAKAN[st.gerak].serong * (i ? -1 : 1) : !dua ? 0.12 : PL.GERAKAN[st.gerak].bicara ? (PL.arahBicara === 'R' ? (i ? -1.12 : 1.06) : PL.arahBicara === 'U' ? (i ? -0.42 : 0.38) : PL.arahBicara && PL.giliran >= 0 ? (PL.giliran === i ? 0.13 : 0.40) * (i ? -1 : 1) : (i ? -0.38 : 0.34)) : t.hadap);
      // badan berputar dengan awalan dan akhiran yang pelan; saat mengobrol lebih santai daripada saat bersiap latihan, dan keduanya tidak serempak
      const wh = gk.rehat ? (i ? 3.2 : 3.7) : 8, dh = min(dt0, 0.1); t.tujuH = tujuHadap; t.vh = (t.vh || 0) + (wh * wh * (tujuHadap - t.hk) - 2 * wh * (t.vh || 0)) * dh; t.hk += t.vh * dh;
      const f = rakit(t, i, mata, dt, keluar); f0 = f0 || f; pijak.push(t.xk, t.zk, 0.7 + 0.5 * t.hidup.tenaga, 0); warna.push(...t.aura);
    });
    if (dt > 0) { riakan.forEach(r => { r.t += dt; }); if (random() < dt * 26 * st.efek) partikel.tambah([-3 + random() * 5.5, random() * 2.4, -2 + random() * 3], [0.4, 0, 0], 3 + random() * 2, 0.004 + random() * 0.006, [1.0, 0.72, 0.5], 'debu'); }
    gambarJembatan(keluar, w); gambarArus(keluar, w, dt); partikel.maju(angin, w, dt); gambarAngin(dt, keluar);
    const rk = new Float32Array(24); riakan.forEach((r, k) => { const a = r.t / 1.5; if (a < 1) rk.set([r.x, r.z, 0.15 + 1.5 * (1 - (1 - a) * (1 - a)), (1 - a) * (1 - a) * 0.9 * st.efek], k * 4); });
    while (keluar.kaki.length < 16) keluar.kaki.push(0, 0, 0, 0);
    G.gambar({ mata, tuju, fov: 0.44, waktu: w, dt, putar, langit: st.langit, pulau: st.pulau, napas: TOKOH[0].hidup.napas, angin, bagian: keluar.bagian, kain: keluar.kain, pita: keluar.pita, partikel, aura: st.gema ? 0.13 : st.efek * 0.6, gema: st.gema * fok.gema, lantai: { pijak, warna, riak: rk, kaki: keluar.kaki } }, W, Hh);
    if (f0) hud(f0); st.siap = true;
  }

  // ---------- Tulisan & tombol ----------
  function hud(f) { if (!UI) return; const g = PL.GERAKAN[st.gerak], n = PL.fase(g, st.w); $('#ulang').textContent = n.ulangan + 1; $('#teks').textContent = n.tahap[3]; $('#napas').textContent = n.tahap[4] !== n.tahap[3].toLowerCase() ? n.tahap[4] : ''; $('#bilah').style.width = (n.maju * 100).toFixed(1) + '%'; }
  const tombol = [], tandai = () => tombol.forEach(([b, f]) => b.classList.toggle('pilih', f()));
  function tulis() { if (!UI) return; const g = PL.GERAKAN[st.gerak]; $('#nama').textContent = g.nama; $('#otot').textContent = g.otot; $('#fokus').textContent = g.fokus; tandai(); }
  function buat(wadah, teks, klik, aktif) { const b = document.createElement('button'); b.textContent = teks; b.onclick = () => { klik(); tandai(); }; $(wadah).appendChild(b); if (aktif) tombol.push([b, aktif]); }
  const jarak = () => { const s = document.createElement('span'); s.className = 'jarak'; $('#opsi').appendChild(s); };
  // berganti gerakan tidak perlu dicampur: pegas membawa badan ke pose baru dengan sendirinya
  PL.pilihGerak = id => { if (st.gerak !== id) { st.gerak = id; st.w = 0; tulis(); if (PL.saatGerakBerganti) PL.saatGerakBerganti(id); } };
  if (UI) { Object.entries(PL.GERAKAN).forEach(([id, g]) => buat('#gerakan', g.nama, () => PL.pilihGerak(id), () => st.gerak === id));
  [['Berdua', 'dua'], ['Pelatih perempuan', 'dia-p'], ['Pelatih laki-laki', 'dia-l']].forEach(([n, i]) => buat('#opsi', n, () => { st.siapa = i; }, () => st.siapa === i)); jarak();
  [['Depan', 0], ['Serong', 0.7], ['Samping', 1.5]].forEach(([n, a]) => buat('#opsi', n, () => { st.kamera = false; st.putar = a; }, () => !st.kamera && abs(st.putar - a) < 0.01)); buat('#opsi', 'Kamera hidup', () => { st.kamera = !st.kamera; if (st.kamera) { st.putar = 0; kmr.tunggu = 1; } }, () => st.kamera); jarak();
  [['Jejak artistik', 0.4, 0.7], ['Efek tenang', 0.4, 0], ['Tanpa efek', 0, 0]].forEach(([n, e, g]) => buat('#opsi', n, () => { st.efek = e; st.gema = g; }, () => st.efek === e && st.gema === g)); jarak();
  buat('#opsi', '½ lambat', () => { st.laju = st.laju === 1 ? 0.5 : 1; }, () => st.laju !== 1); buat('#opsi', 'Jeda', () => { st.jeda = !st.jeda; }, () => st.jeda);
  }
  const kan = $('#k'); let seret = null;
  if (UI) { kan.addEventListener('pointerdown', e => { seret = [e.clientX, e.clientY]; kan.setPointerCapture(e.pointerId); st.kamera = false; });
  kan.addEventListener('pointermove', e => { if (!seret) return; st.putar -= (e.clientX - seret[0]) * 0.007; st.tinggi = max(0.01, min(0.7, st.tinggi + (e.clientY - seret[1]) * 0.004)); seret = [e.clientX, e.clientY]; tandai(); });
  kan.addEventListener('pointerup', () => { seret = null; }); kan.addEventListener('wheel', e => { st.zum = max(0.7, min(3, st.zum * exp(-e.deltaY * 0.001))); }, { passive: true }); }
  tulis();
  setTimeout(() => { try { G = new PL.Pelukis(kan); TOKOH.forEach(siapkan); if ($('#muat')) $('#muat').remove(); requestAnimationFrame(putar); } catch (e) { console.error(e); if ($('#muat')) $('#muat').textContent = 'Pelatih gagal digambar.\n' + e.message; } }, 30);
})();
