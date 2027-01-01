// roh-hidup.js — lapisan "hidup" di atas pustaka gerakan: pegas per bagian badan (gerak susul-menyusul), napas, perpindahan
// berat, variasi antarulangan, simulasi kain, dan partikel. Dipakai roh.html.
(function () {
  const PL = window.PL, { sin, cos, max, min, hypot, PI, random, exp, floor, sqrt } = Math, { halus, jepit, campur } = PL;
  const { tb, kr, kl, tk, sl, nm, qp } = PL.vek;

  // ---------- Gerakan tambahan: jeda di antara set, badan bertumpu bergantian ----------
  PL.GERAKAN.rehat = { nama: 'Istirahat', otot: 'Atur napas', sorot: [], rehat: true, fokus: 'Lemaskan bahu, goyangkan badan, ikuti irama napas.',
    tahap: [['tarik', 1, 2.4, 'Tarik napas', 'tarik napas'], ['buang', 0, 3.0, 'Buang napas', 'buang napas']],
    pose(u, info) {
      const w = info.waktu || 0, a = sin(w * 1.15), b = sin(w * 2.3 + 0.6), kiri = halus(-0.5, 0.5, a);
      const p = PL.GERAKAN.squat.pose(0, info);
      return Object.assign(p, { px: 0.050 * a, py: 0.962 - 0.012 * Math.abs(b), miring: -0.075 * a, putar: 0.10 * sin(w * 0.55), pinggang: 0.03, dada: -0.02, kepala: 0.06 - 0.10 * u, bahu: 0.05 * sin(w * 1.15 + 1.2),
        kaki: [1, 0].map((_, i) => ({ x: 0.15, y: 0, z: i ? 0.03 : -0.02, putar: 0.28, jinjit: 0.16 * (i ? kiri : 1 - kiri), lutut: 0.2 })),
        tangan: [0, 1].map(i => ({ v: [0.12 + 0.015 * b, -0.59, 0.035 + 0.075 * sin(w * 1.15 + (i ? PI : 0))], f: 0, siku: [0.35, 0, -1], jempol: [-0.15, 0, 1] })) });
    } };

  // Berbicara: tahap[0] = siapa yang bicara ('p' / 'l'); gestur, anggukan, dan reaksi pendengar diisi di Hidup.maju
  PL.GERAKAN.bicara = { nama: 'Bicara', otot: 'Gestur dan anggukan', sorot: [], rehat: true, bicara: true, fokus: 'Contoh pelatih berbicara bergantian. Yang satu bergestur, yang lain menyimak.',
    tahap: [['p', 0, 5.2, 'Halo! Siap berkeringat bareng kami?', ''], ['l', 0, 5.2, 'Ambil dumbbell-mu. Kita mulai pelan-pelan.', ''], ['p', 0, 5.2, 'Ingat, punggung tetap tegak, ya!', ''], ['l', 0, 5.2, 'Capek? Istirahat dulu juga boleh.', '']],
    pose(u, info) { const w = info.waktu || 0, a = sin(w * 0.62), p = PL.GERAKAN.rehat.pose(0.4, info); return Object.assign(p, { px: 0.045 * a, py: 0.966, miring: -0.060 * a, putar: 0.07 * sin(w * 0.43), bahu: 0.01 }); } };
  // letak tangan saat bergestur (relatif bahu, x ke luar badan) + arah ibu jari
  const GESTUR = [ { v: [0.10, -0.27, 0.36], j: [1, 0.35, 0.1] }, { v: [0.30, -0.25, 0.29], j: [0.8, 0.6, -0.2] }, { v: [-0.02, -0.17, 0.33], j: [0.3, 1, -0.2] }, { v: [-0.09, -0.20, 0.17], j: [0.1, 1, 0.1] }, { v: [0.20, -0.08, 0.31], j: [-0.3, 0.5, -1] }, { v: [0.05, -0.40, 0.22], j: [0.2, 0.7, 0.8] } ];

  // ---------- Pegas ----------
  // frekuensi (rad/dtk) dan redaman tiap bagian: panggul memimpin, dada menyusul, lengan dan kepala paling akhir
  const SIFAT = { px: [13, .8], py: [17, .72], pz: [15, .8], condong: [15, .8], putar: [8, .7], miring: [9, .7], pinggang: [12, .7], dada: [10, .62], kepala: [7, .62], bahu: [9, .6], kaki: [22, .95], tangan: [14, .68] };
  function pegas(x, v, t, dt, s) {
    if (typeof t === 'number') { const a = s[0] * s[0] * (t - x) - 2 * s[1] * s[0] * v; v += a * dt; return [x + v * dt, v]; }
    const ax = Array.isArray(t) ? [] : {}, av = Array.isArray(t) ? [] : {};
    for (const k in t) [ax[k], av[k]] = pegas(x[k], v[k], t[k], dt, s);
    return [ax, av];
  }
  const nol = t => typeof t === 'number' ? 0 : Array.isArray(t) ? t.map(nol) : Object.fromEntries(Object.entries(t).map(([k, v]) => [k, nol(v)]));
  // riak halus tak beraturan
  const riak = (t, b) => 0.5 * sin(t * 1.0 + b) + 0.3 * sin(t * 1.73 + b * 2.1) + 0.2 * sin(t * 2.9 + b * 3.7);

  // Kebiasaan kecil yang muncul acak, supaya dua pelatih tidak pernah tampak kembar. [lama dtk, bobot]
  const TUGAS = { lirik: [2.2, 4], bahu: [2.6, 2], leher: [2.8, 1.5], kibas: [1.5, 2], beban: [2.6, 1.5], regang: [2.8, 1.5] };

  // H.teman = Hidup pelatih satunya (null kalau sendirian); H.hadap = arah badan sekarang, menentukan seberapa jauh menengok
  PL.Hidup = function (benih) {
    const H = { angguk: 0, vAngguk: 0, leng: 0, suara: 0, beban: 1, gs: [5, 5], tGs: 0, tTekan: 0, tekan: 0, x: null, v: null, napas: 0.3, vNapas: 0, tenaga: 0, waktu: benih * 7, tengok: 0, u: 0, teman: null, hadap: 0, jam: benih * 2.9, tugas: null, tTugas: 1.2 + benih * 1.7, balas: 0 };
    const mulaiTugas = (id, lama) => { H.tugas = { id, t: 0, lama: lama || TUGAS[id][0] * (0.85 + 0.4 * random()), sisi: random() < 0.5 ? 0 : 1 }; H.lamaTugas = id; };
    // memilih kebiasaan berikutnya: bukan yang baru dilakukan, dan bukan yang sedang dilakukan rekannya
    function aturTugas(g, dt) {
      const santai = g.rehat && !g.bicara, T = H.teman;
      if (H.balas > 0 && (H.balas -= dt) <= 0 && !g.bicara) { mulaiTugas('lirik', 1.3 + random() * 0.6); H.vAngguk += 1.5; H.tTugas = 2 + random() * 3; }   // membalas lirikan dengan anggukan kecil
      if (H.tugas) { H.tugas.t += dt; if (H.tugas.t >= H.tugas.lama || g.bicara || (!santai && H.tugas.id !== 'lirik')) H.tugas = null; return; }
      if (g.bicara || (H.tTugas -= dt) > 0) return;
      const sibuk = T && T.tugas && T.tugas.id, boleh = Object.keys(TUGAS).filter(k => k !== H.lamaTugas && k !== sibuk && (k !== 'lirik' || T) && (santai || k === 'lirik'));
      if (!santai && T) boleh.splice(0, 9, ...(sibuk ? [] : ['lirik']));
      H.tTugas = santai ? 1.0 + random() * 3.2 : 5 + random() * 8; if (!boleh.length) return;
      let s = random() * boleh.reduce((a, k) => a + TUGAS[k][1], 0); const id = boleh.find(k => (s -= TUGAS[k][1]) <= 0) || boleh[0]; mulaiTugas(id);
      if (id === 'lirik' && !T.tugas && random() < (santai ? 0.7 : 0.3)) T.balas = 0.45 + random() * 0.6;
    }
    let ulangLama = -1, dalam = 1;
    // gerakan bertanda `irama` (gerak-irama.js): pose dihitung dari nomor ketukan PL.ketukan, tidak lewat pegas, supaya selalu pas dengan lagu
    function majuIrama(g, waktu, dt) {
      const t = H.waktu, p = PL.poseIrama(benih, PL.ketukan || 0, t); H.jam += dt; H.tugas = null;
      H.vNapas += (14 * (0.5 + 0.45 * sin(t * 2.1 + benih) - H.napas) - 7 * H.vNapas) * dt; H.napas += H.vNapas * dt; const n = H.napas - 0.4; p.dada -= 0.05 * n; p.bahu += 0.03 * n;
      // dari gerakan berpegas: badan dan tangan menyusul dalam setengah detik; telapak langsung ikut jadwal
      if (!H.irama) { H.irama = { t: 0, dari: H.x ? structuredClone(H.x) : null }; } const m = H.irama; m.t += dt; let q = p; if (m.dari && m.t < 0.55) { q = PL.campurPose(m.dari, p, halus(0, 0.55, m.t)); }
      H.vAngguk += (-150 * H.angguk - 13 * H.vAngguk) * min(dt, 0.02); H.angguk += H.vAngguk * min(dt, 0.02);
      const bicara = PL.giliran === benih, lafal = bicara ? PL.kuatSuara ? PL.kuatSuara() : (0.45 + 0.55 * Math.abs(sin(t * 11 + sin(t * 3.1) * 2))) * halus(-0.75, -0.35, sin(t * 2.3 + sin(t * 0.9))) : 0; H.suara += (lafal - H.suara) * min(1, dt * 18);
      H.toleh = (H.toleh || 0) + ((bicara ? jepit(H.keKamera || 0, -0.6, 0.6) : 0.10 * riak(t * 0.5, benih + 7) + (sin(t * 0.37 + benih * 2.4) > 0.93 ? 0.4 : 0)) - (H.toleh || 0)) * min(1, dt * 4); H.tengok = H.toleh; H.leng += ((benih ? 0.05 : 0.03) * sin((PL.ketukan || 0) * PI / 2 + benih) - H.leng) * min(1, dt * 6);
      H.beban += (0 - H.beban) * min(1, dt * 5); H.lantai = PL.alat === 'lantai' ? 1 : 0; H.tenaga += (0.55 - H.tenaga) * min(1, dt * 2); H.tawa = 0; H.tSikap = 9; H.sikap = 'gerak'; H.kunciIs = 'gerak|'; H.alih = null; H.arahNapas = ''; H.buang = false; H.u = 0;
      H.x = q; H.v = nol(q); return H.fase = PL.fase(g, 0);
    }
    H.maju = function (g, w, waktu, dt) {
      H.waktu += dt;
      if (g.irama && PL.jadwal) return majuIrama(g, waktu, dt); H.irama = null;
      // sasaran diambil sedikit di depan waktu isyarat, karena pegas selalu menyusul
      // saat istirahat tiap pelatih memakai jamnya sendiri; pelatih pertama tetap mengikuti petunjuk napas di layar.
      // saat latihan selisihnya kecil dan berubah-ubah, supaya tetap jelas ditiru tetapi tidak seperti satu mesin
      const t = H.waktu, santai = g.rehat && !g.bicara, telat = benih ? 0.13 + 0.09 * riak(t * 0.31, 5) : 0.03 * riak(t * 0.27, 1);
      H.jam += dt * (benih ? 0.80 : 1.0) * (1 + 0.22 * riak(t * 0.23, benih * 4 + 2)); aturTugas(g, dt);
      let wf = santai && benih ? w * 0.84 + 2.3 : max(0, w + 0.11 - telat);
      if (g.alat) { const T = PL.fase(g, 0).total; wf = min(wf, (PL.alat ? 1 : floor(w / T) + 1) * T - 0.001); }   // ambil/taruh hanya sekali (prototipe mengulang terus): jangan mendahului ke putaran berikutnya, nanti dumbbell sempat kembali ke tempat asal
      const f = PL.fase(g, wf);
      if (f.ulangan !== ulangLama) { ulangLama = f.ulangan; dalam = 0.965 + 0.05 * random(); }
      const arah = H.arahNapas = PL.napasPaksa != null && !g.rehat ? PL.napasPaksa : f.tahap[4];   // permainan bisa mengatur napas saat pelatih menunggu di posisi awal
      const naik = arah.startsWith('buang'), u = f.u * (f.u > 0 && !g.rehat && !g.alat ? dalam * (H.dalam || 1) : 1);   // H.dalam < 1: memperagakan versi ringan
      const p = structuredClone(g.pose(u, { ganjil: f.ganjil, siklus: f.siklus, waktu: g.rehat ? H.jam : waktu }));   // salinan: pose memuat larik bersama yang tidak boleh berubah
      // napas: pegas pelan menuju penuh saat menarik, kosong saat membuang
      const sasar = arah.startsWith('tarik') ? 1 : naik ? 0 : H.napas;
      H.vNapas += (18 * (sasar - H.napas) - 7 * H.vNapas) * dt; H.napas += H.vNapas * dt;
      const n = H.napas - 0.4;
      p.dada -= 0.085 * n; p.pinggang += 0.020 * n; p.bahu += 0.060 * n; p.kepala -= 0.05 * n; p.py += 0.007 * n;
      // berat badan tidak pernah tepat di tengah
      p.px += 0.013 * riak(t * 0.9, benih); p.miring += 0.022 * riak(t * 0.8, benih + 2); p.putar += 0.040 * riak(t * 0.6, benih + 4); p.condong += 0.012 * riak(t * 1.1, benih + 1);
      if (g.rehat && benih) { p.px *= 0.75; p.miring *= 0.75; p.kaki.forEach(k => { k.x += 0.02; }); }   // kuda-kudanya lebih lebar dan lebih tenang
      // --- kebiasaan kecil saat istirahat
      const tg = H.tugas, mt = tg ? tg.t / tg.lama : 0, et = tg ? halus(0, 0.28, mt) * halus(1, 0.70, mt) : 0; let lengTugas = 0;
      if (tg && tg.id === 'bahu') { const o = mt * 4 * PI; p.bahu += 0.11 * et * (0.4 + sin(o)); p.dada -= 0.05 * et * sin(o + 1); p.tangan.forEach(h => { h.v[2] -= 0.05 * et * sin(o + 1); }); }
      if (tg && tg.id === 'leher') { lengTugas = 0.34 * et * (tg.sisi ? 1 : -1); p.kepala += 0.06 * et; }
      if (tg && tg.id === 'kibas') p.tangan.forEach((h, i) => { h.v[0] += et * (0.05 + 0.022 * sin(t * 17 + i * 2)); h.v[2] += et * 0.022 * cos(t * 15 + i); h.v[1] += et * 0.03; });
      if (tg && tg.id === 'beban') { const h = p.tangan[tg.sisi]; h.v = h.v.map((v, k) => campur(v, [0.07, -0.33, 0.31][k], et)); h.jempol = h.jempol.map((v, k) => campur(v, [1, 0.25, 0.2][k], et)); p.kepala += 0.20 * et; }
      if (tg && tg.id === 'regang') { p.dada -= 0.13 * et; p.pinggang -= 0.04 * et; p.kepala -= 0.05 * et; p.tangan.forEach(h => { h.v[2] -= 0.15 * et; h.v[0] += 0.05 * et; }); }
      // --- berbicara dan menyimak
      // PL.giliran diisi permainan: 0/1 = pelatih yang sedang berbicara, -1 = tidak ada, null/undefined = contoh bergantian di prototipe
      const naskah = PL.giliran != null, giliran = naskah ? PL.giliran : g.bicara ? (f.tahap[0] === 'p' ? 0 : 1) : -1, bicara = g.bicara && giliran === benih, belum = g.bicara && giliran >= 0 && !bicara && PL.telatDengar > 0, menyimak = g.bicara && giliran >= 0 && !bicara && !belum,   // belum = rekannya baru mulai bicara, ia belum menoleh
         maju = naskah ? 0.4 : f.maju;
      // arah bicara (PL.arahBicara): 'P' ke pemain = badan dan wajah ke kamera, sesekali tangan terulur ke pemain; 'R' ke rekan = saling berhadapan; 'U' = menunjuk pulau
      const ke = naskah && g.bicara ? PL.arahBicara || 'P' : ''; if (naskah && PL.nomorUcap !== H.nomor) { H.nomor = PL.nomorUcap; H.tunjuk = bicara && (ke === 'U' ? 2.6 : ke === 'P' && random() < 0.75 ? 1.5 : 0) || 0; H.tGs = 0; } H.tunjuk = max(0, (H.tunjuk || 0) - dt);
      // isyarat bernama (isyarat.js), diisi permainan menurut ucapannya; tanpa itu dipakai gestur umum di bawah
      const namaIs = g.bicara && PL.isyarat && !belum ? PL.isyarat[benih] || '' : ''; if (namaIs !== H.namaIs) { H.namaIs = namaIs; H.tIs = 0; } else H.tIs += dt;
      const tawa = g.bicara && /^(tawa|kekeh)$/.test(namaIs) ? (namaIs === 'tawa' ? 1 : 0.7) * (0.6 + 0.4 * sin(t * 1.3 + benih * 2)) : 0; H.tawa = (H.tawa || 0) + (tawa - (H.tawa || 0)) * min(1, dt * 6); p.bahu += 0.05 * H.tawa * (0.5 + 0.5 * sin(t * 19 + benih)); p.kepala -= 0.10 * H.tawa; p.dada -= 0.04 * H.tawa;
      H.atas = (H.atas || 0) + ((PL.tengadah ? 1 : 0) - (H.atas || 0)) * min(1, dt * 1.6); p.kepala -= 0.42 * H.atas; p.dada -= 0.10 * H.atas;   // menengadah melihat pulau
      // PL.alat (diisi permainan): 'tangan' | 'lantai' = dumbbell selalu ada, digenggam atau tergeletak; kosong = cara lama, dumbbell memudar
      H.beban += ((PL.alat || g.alat ? 1 : PL.tanpaAlat || g.bicara || g.tanpaBeban ? 0 : 1) - H.beban) * min(1, dt * 5);
      const lepas = f.tahap[0] === 'naik' || f.tahap[0] === 'pegang' && f.maju > 0.45, diLantai = g.alat ? (g.alat === 'ambil') !== lepas : PL.alat === 'lantai'; H.lantai = H.lantai == null ? +diLantai : H.lantai + (diLantai - H.lantai) * min(1, dt * 14);
      // irama suara: suku kata cepat, dipotong jeda antarfrasa; nanti bisa diganti kekuatan suara MP3
      const lafal = giliran === benih && PL.kuatSuara ? PL.kuatSuara() : giliran === benih && maju > 0.04 && maju < 0.80 ? (0.45 + 0.55 * Math.abs(sin(t * 11 + sin(t * 3.1) * 2))) * halus(-0.75, -0.35, sin(t * 2.3 + sin(t * 0.9))) : 0;
      H.suara += (lafal - H.suara) * min(1, dt * 18);
      H.tTekan -= dt; H.tekan *= exp(-dt * 5);
      if (bicara && H.tTekan <= 0 && lafal > 0.3) { H.tTekan = 0.45 + random() * 0.65; H.tekan = 0.6 + random() * 0.4; H.vAngguk += 1.5 * H.tekan; }          // tekanan kata: kepala dan tangan ikut
      if (menyimak && H.tTekan <= 0) { H.tTekan = 1.0 + random() * 1.4; H.vAngguk += 1.7; H.dua = 0.28; }                                            // "iya, iya": anggukan ganda
      if (naskah && !g.bicara && giliran === benih && H.tTekan <= 0 && lafal > 0.3) { H.tTekan = 0.7 + random() * 0.8; H.vAngguk += 0.9; }   // memberi petunjuk sambil bergerak: anggukan kecil saja
      if (H.dua > 0) { H.dua -= dt; if (H.dua <= 0) H.vAngguk += 1.2; }
      if (g.bicara) {
        p.dada -= 0.03 * sin(maju * PI) * (bicara ? 1 : 0); p.condong += bicara ? 0.03 + 0.03 * H.tekan : 0.015;
        H.tGs -= dt; if (H.tGs <= 0) { H.tGs = 0.8 + random() * 1.1; const n = GESTUR.length - 1; H.gs = random() < 0.45 ? [floor(random() * n), 5] : random() < 0.5 ? [5, floor(random() * n)] : [0, 1].map(() => floor(random() * 3)); }
        p.tangan.forEach((h, i) => { if (PL.alat !== 'tangan' && H.tunjuk > 0 && i === (ke === 'U' ? benih : 1 - benih)) { Object.assign(h, ke === 'U' ? { v: [0.50, 0.06 + 0.02 * sin(t * 3), -0.04], jempol: [0, 1, 0.3], siku: [0.3, -1, -0.2] } : { v: [0.02, -0.03 - 0.03 * H.tekan, 0.54], jempol: [0.5, 0.8, 0], siku: [0.5, -1, -0.2] }); return; }
          if (PL.alat === 'tangan') return; const s = bicara && maju < 0.86 ? GESTUR[H.gs[i]] : null; if (s) Object.assign(h, { v: [s.v[0], s.v[1] - 0.055 * H.tekan + 0.012 * sin(t * 5 + i), s.v[2] + 0.02 * H.tekan], jempol: s.j.slice(), siku: [0.55, -0.5, -0.8] });
          else if (menyimak) Object.assign(h, { v: [-0.105, -0.40, 0.20 + i * 0.02], jempol: [-0.2, 0.9, 0.3], siku: [0.8, -0.2, -0.7] }); });
      }
      const isy = namaIs ? PL.pasangIsyarat(namaIs, p, H.tIs, benih, PL.alat !== 'tangan') : null;
      if (isy && isy.angguk && (H.tAng = (H.tAng || 0) - dt) <= 0) { H.tAng = 0.55 + random() * 0.5; H.vAngguk += 2.0 * isy.angguk; }
      H.kGeleng = (H.kGeleng || 0) + ((isy && isy.geleng || 0) - (H.kGeleng || 0)) * min(1, dt * 5);
      // pengingat kecil: pelatih mengangguk memberi semangat setelah satu ulangan selesai; tidak selalu, dan jarang berbarengan
      if (!g.rehat && f.ulangan !== H.lamaU) { H.lamaU = f.ulangan; if (f.ulangan && random() < 0.45) H.tAngguk = 0.05 + random() * 0.9; }
      if (H.tAngguk > 0 && (H.tAngguk -= dt) <= 0) { H.vAngguk += 1.2 + random() * 0.6; if (random() < 0.5) H.dua = 0.3; }
      { const n = max(1, Math.ceil(dt * 40)), h = dt / n; for (let k = 0; k < n; k++) { H.vAngguk += (-150 * H.angguk - 13 * H.vAngguk) * h; H.angguk += H.vAngguk * h; } }   // dipecah: langkah besar (uji dipercepat) membuat hitungannya meledak dan kepala hilang
      // usaha: getaran kecil saat menahan beban di titik terberat
      const berat = g.rehat ? 0 : f.tahap[0] === 'tahan' ? 1 : naik ? 0.6 : 0.25, getar = 0.0035 * berat * min(1, 0.4 + f.ulangan * 0.12);
      p.tangan.forEach((h, i) => { h.v[1] += getar * sin(t * 37 + i * 2) + 0.006 * riak(t * 1.4, i * 3 + benih); h.v[0] += getar * sin(t * 31 + i); h.v[2] += 0.006 * riak(t * 1.2, i * 5 + benih); });
      // satu lengan sedikit lebih dulu daripada yang lain
      if (!H.x) { H.x = p; H.v = nol(p); }
      // antara sikap istirahat dan gestur obrolan pegasnya dilunakkan dulu, supaya tangan dan badan berpindah pelan, tidak menyentak (usul pemilik)
      const sikap = g.rehat ? PL.sela ? 'sela' : (bicara || menyimak || namaIs ? 'obrol' : 'santai') : 'gerak'; if (sikap !== H.sikap) { H.tSikap = sikap === 'gerak' ? 9 : 0; H.sikap = sikap; } H.tSikap += dt;
      const lunak = campur(sikap === 'obrol' ? 0.50 : 0.32, sikap === 'sela' ? 0.60 : 1, halus(0.3, 1.5, H.tSikap));
      // gestur atau sikap berganti saat tangan masih jauh (mis. sedang meregang lalu istirahatnya habis atau dilewati): sasaran tangan digeser
      // dari tempatnya sekarang menuju tempat baru, makin jauh makin lama, lewat depan badan. Tanpa ini tangannya melesat (temuan pemilik)
      const kunciIs = sikap + '|' + namaIs; if (kunciIs !== H.kunciIs) { H.kunciIs = kunciIs; const o = p.tangan.map((q, i) => Object.fromEntries(['v', 'siku', 'jempol'].map(k => [k, q[k].map((x, c) => H.x.tangan[i][k][c] - x)]))), d = max(...o.map(q => Math.hypot(...q.v))); H.alih = d > (sikap === 'gerak' ? 0.15 : 0.4) ? { t: 0, T: jepit(d * 1.25, 0.45, 1.25), o } : null; }
      if (H.alih) { const a = H.alih; a.t += dt; const m = halus(0, a.T, a.t), e = 1 - m; p.tangan = p.tangan.map(q => ({ ...q, v: q.v.slice() })); p.tangan.forEach((q, i) => { for (const k in a.o[i]) q[k] = q[k].map((x, c) => x + a.o[i][k][c] * e); const l = Math.hypot(...a.o[i].v), b = 4 * m * e * min(1, l); q.v[2] += 0.16 * b; q.v[0] += 0.08 * b; }); if (a.t >= a.T) H.alih = null; }
      const langkah = max(1, Math.ceil(dt * 120)), h = dt / langkah;
      for (let k = 0; k < langkah; k++) for (const kunci in p) {
        const s = kunci === 'kaki' ? SIFAT.kaki : [SIFAT[kunci][0] * lunak, SIFAT[kunci][1] + 0.25 * (1 - lunak)];
        if (kunci === 'tangan') p.tangan.forEach((q, i) => { [H.x.tangan[i], H.v.tangan[i]] = pegas(H.x.tangan[i], H.v.tangan[i], q, h, [s[0] * (g.bicara ? 0.55 : 1) * (i ? 0.93 : 1.07), g.bicara ? 0.80 : s[1]]); });   // gestur lebih lembut daripada mengangkat beban
        else [H.x[kunci], H.v[kunci]] = pegas(H.x[kunci], H.v[kunci], p[kunci], h, s);
      }
      H.x.kaki.forEach(k => { k.y = max(0, k.y); });
      // arah pandang: ke pemain, sesekali ke rekan; pendengar lebih sering menatap yang bicara. Leher selalu lebih lembut dari mata
      const keRekan = belum ? 0.05 : ke === 'P' ? (bicara ? 0.06 : giliran >= 0 ? 0.50 * halus(-0.5, 0.1, sin(t * 0.55 + 1)) : 0.05) : ke === 'R' ? 0.55 : ke === 'U' ? (bicara && H.tunjuk > 0.9 ? 0.75 : bicara ? 0.06 : 0.55) : menyimak ? 0.62 + 0.10 * sin(t * 0.7) : bicara ? 0.55 * halus(0.55, 0.8, sin(t * 0.8 + 1)) : tg && tg.id === 'lirik' ? et * jepit(1.45 - Math.abs(H.hadap), 0.3, 0.95) * (santai ? 1 : 0.75) : tg && tg.id === 'beban' ? 0.22 * et * (tg.sisi === benih ? 1 : -1) : 0;
      // berbicara sambil memperagakan gerakan: badannya sering menyamping, jadi kepala menoleh ke kamera supaya jelas bicaranya kepada pemain
      const sapa = naskah && !g.bicara && giliran === benih && !PL.tengadah; H.toleh = H.toleh || 0; H.toleh += ((sapa ? jepit(H.keKamera || 0, -0.85, 0.85) : 0.10 * riak(t * 0.5, benih + 7) + (isy && isy.toleh != null ? isy.toleh : keRekan)) - H.toleh) * min(1, dt * 4.5); H.tengok = H.toleh + 0.24 * H.kGeleng * sin(t * 9.5);   // gelengan ditambahkan sesudah penghalusan, supaya tidak teredam
      H.leng += ((isy && isy.leng != null ? isy.leng * (benih ? 1 : -1) + 0.03 * riak(t * 0.9, benih) : ke === 'P' && bicara ? 0.05 * riak(t * 1.2, 3) : menyimak ? 0.13 * sin(t * 0.45 + 1) : bicara ? 0.12 * riak(t * 1.6, 3) : lengTugas + 0.04 * riak(t * 0.7, benih)) - H.leng) * min(1, dt * 4);
      H.tenaga += ((g.rehat ? 0 : naik ? 1 : 0.35 + 0.4 * Math.abs(u)) - H.tenaga) * min(1, dt * 2.5);
      H.u = u; H.buang = naik; H.fase = f; return f;
    };
    return H;
  };

  // titik pada tulang: posisi istirahat → posisi sekarang
  PL.titikTulang = function (dq, i, p) {
    const q = dq.subarray(i * 8, i * 8 + 4), d = dq.subarray(i * 8 + 4, i * 8 + 8), c = sl(q, d);
    return tb(qp([q[0], q[1], q[2], q[3]], p), [2 * (q[3] * d[0] - d[3] * q[0] + c[0]), 2 * (q[3] * d[1] - d[3] * q[1] + c[1]), 2 * (q[3] * d[2] - d[3] * q[2] + c[2])]);
  };

  // ---------- Kain (Verlet) ----------
  // jala kolom × baris; baris 0 ditempel. cincin = kolom terakhir tersambung ke kolom pertama (tunik)
  PL.Kain = function (kol, bar, cincin, lebarDi, panjang, opsi) {
    const N = kol * bar, p = new Float32Array(N * 3), l = new Float32Array(N * 3), ik = [];
    const dy = panjang / (bar - 1), id = (i, j) => i + j * kol;
    for (let j = 0; j < bar; j++) for (let i = 0; i < kol; i++) {
      const w = lebarDi(j / (bar - 1));
      if (j) ik.push([id(i, j - 1), id(i, j), dy, 1]);
      if (j && (i < kol - 1 || cincin)) ik.push([id(i, j), id((i + 1) % kol, j), w, 0.6]);
      if (j && (i < kol - 1 || cincin)) { const s = hypot(dy, w); ik.push([id(i, j - 1), id((i + 1) % kol, j), s, 0.25], [id((i + 1) % kol, j - 1), id(i, j), s, 0.25]); }
      if (j > 1) ik.push([id(i, j - 2), id(i, j), dy * 2, 0.16]);
    }
    const K = { kol, bar, cincin, p, baru: true, ukuran: opsi };
    // bentuk(i, j) → { p, luar }: letak asal titik dan arah keluarnya (hanya tunik), supaya kain selalu kembali rapi dan
    // titik yang masuk ke kaki didorong ke sisi luar, bukan terjepit di antara kedua paha
    K.maju = function (tempel, halangan, angin, waktu, dt, bentuk) {
      const asal = bentuk && Array.from({ length: N }, (_, k) => bentuk(k % kol, Math.floor(k / kol) / (bar - 1)));
      if (K.baru) { for (let j = 0; j < bar; j++) for (let i = 0; i < kol; i++) { const a = tempel(i, 0), k = id(i, j) * 3; p[k] = a[0]; p[k + 1] = a[1] - j * dy; p[k + 2] = a[2]; } l.set(p); K.baru = false; }
      const n = max(1, min(4, Math.round(dt * 120))), h = dt / n;
      for (let s = 0; s < n; s++) {
        const f = (s + 1) / n;
        for (let j = 0; j < bar; j++) for (let i = 0; i < kol; i++) {
          const k = id(i, j) * 3;
          if (!j) { const a = tempel(i, 0); for (let c = 0; c < 3; c++) { p[k + c] += (a[c] - p[k + c]) * f; l[k + c] = p[k + c]; } continue; }
          const r = j / bar, t = waktu * 2.6, gx = sin(t + p[k + 1] * 5 + p[k + 2] * 3) * 0.5 + sin(t * 1.9 - r * 6 + i * 0.4) * 0.45;
          const ax = angin[0] * (0.75 + 0.6 * gx) * opsi.layang, ay = -opsi.berat + angin[1] + opsi.layang * hypot(...angin) * 0.38 * sin(t * 1.4 - r * 5), az = angin[2] * opsi.layang + gx * 1.6 * opsi.layang;
          const a = [ax, ay, az];
          if (asal) for (let c = 0; c < 3; c++) a[c] += (asal[id(i, j)].p[c] - p[k + c]) * 240;
          for (let c = 0; c < 3; c++) { const q = p[k + c]; p[k + c] += (q - l[k + c]) * opsi.redam + a[c] * h * h; l[k + c] = q; }
        }
        for (let it = 0; it < 5; it++) {
          for (const [a, b, r, kuat] of ik) {
            const A = a * 3, B = b * 3, x = p[B] - p[A], y = p[B + 1] - p[A + 1], z = p[B + 2] - p[A + 2], d = hypot(x, y, z) || 1e-6, e = (d - r) / d * kuat, wa = a < kol ? 0 : 0.5, wb = b < kol ? 0 : a < kol ? 1 : 0.5;
            p[A] += x * e * wa; p[A + 1] += y * e * wa; p[A + 2] += z * e * wa; p[B] -= x * e * wb; p[B + 1] -= y * e * wb; p[B + 2] -= z * e * wb;
          }
          if (it % 2 === 0) for (let k = kol; k < N; k++) for (const [a, b, r1, r2] of halangan) {
            const K3 = k * 3, bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = p[K3] - a[0], py = p[K3 + 1] - a[1], pz = p[K3 + 2] - a[2];
            const t = jepit((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-9), 0, 1), x = px - bx * t, y = py - by * t, z = pz - bz * t, d = hypot(x, y, z) || 1e-6, r = r1 + (r2 - r1) * t;
            if (d < r && asal) {
              const L = hypot(bx, by, bz) || 1, ux = bx / L, uy = by / L, uz = bz / L, o = asal[k].luar; let vx = o[0], vy = o[1] + 0.55, vz = o[2]; const s = vx * ux + vy * uy + vz * uz;
              vx -= ux * s; vy -= uy * s; vz -= uz * s; const e = hypot(vx, vy, vz) || 1; vx /= e; vy /= e; vz /= e; const qd = x * vx + y * vy + z * vz, m = min(0.06, -qd + sqrt(max(0, qd * qd - d * d + r * r))); p[K3] += vx * m; p[K3 + 1] += vy * m; p[K3 + 2] += vz * m;
            } else if (d < r) { const m = (r - d) / d; p[K3] += x * m; p[K3 + 1] += y * m; p[K3 + 2] += z * m; }
          }
        }
        // tunik: setelah semua kendala, tarik langsung sebagian ke bentuk asal; sisanya tetap bebas berkibar
        if (asal) { const m = 1 - exp(-h * 26); for (let k = kol; k < N; k++) for (let c = 0; c < 3; c++) { const e = (asal[k].p[c] - p[k * 3 + c]) * m; p[k * 3 + c] += e; l[k * 3 + c] += e * 0.7; } }
        for (let k = kol; k < N; k++) if (p[k * 3 + 1] < 0.015) p[k * 3 + 1] = 0.015;
      }
    };
    // verteks: pos3, normal3, u, v
    K.verteks = function () {
      const o = new Float32Array(N * 8), at = (i, j) => { i = cincin ? (i + kol) % kol : jepit(i, 0, kol - 1); return id(i, jepit(j, 0, bar - 1)) * 3; };
      for (let j = 0; j < bar; j++) for (let i = 0; i < kol; i++) {
        const a = at(i - 1, j), b = at(i + 1, j), c = at(i, j - 1), d = at(i, j + 1), k = id(i, j);
        const n = nm(sl([p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]], [p[d] - p[c], p[d + 1] - p[c + 1], p[d + 2] - p[c + 2]]));
        o.set([p[k * 3], p[k * 3 + 1], p[k * 3 + 2], n[0], n[1], n[2], cincin ? i / kol : i / (kol - 1), j / (bar - 1)], k * 8);
      }
      return o;
    };
    const idx = []; for (let j = 0; j < bar - 1; j++) for (let i = 0; i < (cincin ? kol : kol - 1); i++) { const a = id(i, j), b = id((i + 1) % kol, j), c = id(i, j + 1), d = id((i + 1) % kol, j + 1); idx.push(a, c, b, b, c, d); }
    K.idx = new Uint16Array(idx); return K;
  };

  // ---------- Partikel ----------
  PL.Partikel = function (maks) {
    const P = { data: new Float32Array(maks * 12), n: 0, isi: [] };
    P.tambah = function (x, v, umur, ukuran, warna, jenis, tarik) { if (P.isi.length < maks) P.isi.push({ x, v, umur, t: 0, ukuran, warna, jenis, tarik, b: random() * 6.3 }); };
    P.maju = function (angin, waktu, dt) {
      const isi = []; let n = 0;
      for (const q of P.isi) {
        q.t += dt; if (q.t >= q.umur) continue; isi.push(q);
        const [x, y, z] = q.x, s = 2.1, w = waktu * 0.7;
        // aliran berpusar tanpa sumber: partikel berkelok, tidak menggumpal
        const cx = sin(y * s + w) + cos(z * s * 1.3 - w * 0.8), cy = sin(z * s + w * 1.1 + q.b * 0.2) + cos(x * s * 1.2 + w), cz = sin(x * s - w) + cos(y * s * 1.1 + w * 0.6);
        const g = q.jenis === 'napas' ? 0.35 : 1, r = exp(-dt * (q.jenis === 'napas' ? 1.5 : 2.2));
        for (let c = 0; c < 3; c++) q.v[c] = q.v[c] * r + ([cx, cy, cz][c] * 0.75 * g + angin[c] * 0.16 * g + (c === 1 && q.jenis === 'bara' ? 0.75 : 0)) * dt * 1.6;
        if (q.tarik) { const a = q.tarik(), d = kr(a, q.x), j = hypot(...d); if (j < 0.09) { q.t = q.umur; } for (let c = 0; c < 3; c++) q.v[c] += d[c] / (j + 0.15) * 6.5 * dt; }
        for (let c = 0; c < 3; c++) q.x[c] += q.v[c] * dt;
        const a = q.t / q.umur, pudar = min(1, a * 7) * (1 - a) * (0.7 + 0.3 * sin(waktu * 9 + q.b)); 
        P.data.set([q.x[0], q.x[1], q.x[2], q.ukuran * (1 - 0.5 * a), q.v[0], q.v[1], q.v[2], 0, q.warna[0], q.warna[1], q.warna[2], pudar], n * 12); n++;
      }
      P.isi = isi; P.n = n;
    };
    return P;
  };
  PL.riak = riak;
})();
