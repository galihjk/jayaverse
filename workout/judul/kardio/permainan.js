// permainan.js — alur "Membangunkan Pagi": gerbang & sapaan → pemanasan → gang → warung → lapangan → pendinginan → hasil.
// Waktunya dipegang lagu (pelatih/irama.js), pelatih digambar pelatih/roh.js memakai jadwal langkah (pelatih/gerak-irama.js), dunia di kampung.js.
// Berkas ini mengatur urutan, ucapan, bacaan pemain, dan tulisan di layar. Pola gerbang, jeda, dan hasilnya mengikuti judul/dumbbell/permainan.js.
// Uji: ?otomatis=1 &tiruan=1|2 &diam=1 (pemain tiruan diam) &tanpa=1 (tanpa kamera) &bisu=1 &laju=6 (waktu dipercepat, tanpa lagu) &mulai=pemanasan|1|2|3|pendinginan
//      &hanya=1 (satu bagian itu saja) &tingkat=bugar &pemain=2. Tombol T = angka kelancaran.
(function () {
  const PL = window.PL, G = window.JW.gerak, K = PL.Kamera, S = PL.Suara, I = PL.Irama, Kp = PL.Kampung, $ = s => document.querySelector(s), q = new URLSearchParams(location.search), { min, max, floor, ceil, random, exp } = Math, { jepit, halus } = PL;
  const PIKSEL = 1.05e6, LAJU = +(q.get('laju') || 1), BUGAR = () => M.tingkat === 'bugar', KLM = 32;   // satu kalimat lagu = 32 ketukan = satu gerakan
  // tiga tempat; gerakan A, B, C menurut pola. Di Santai dua kalimat (pelan) diganti jalan pelan.
  const TEMPAT = [
    { nama: 'Gang', bpm: 120, kunci: 0, lagu: 'jalan', A: 'jalan', B: 'samping', C: 'tumitDepan', pola: 'AABBABCCABCC', pelan: [4, 9], pagi: [0.14, 0.34] },
    { nama: 'Warung', bpm: 124, kunci: 2, lagu: 'warung', A: 'langkahV', B: 'tumitBelakang', C: 'lutut', pola: 'AABBABCCABCC', pelan: [4, 9], pagi: [0.38, 0.60] },
    { nama: 'Lapangan', bpm: 128, kunci: 4, lagu: 'lapangan', A: 'lari', B: 'jack', C: 'raih', pola: 'AABBCCABCC', pelan: [4, 7], pagi: [0.64, 0.90] } ];
  const PEMANASAN = [['jalanKecil', 2], ['jalanBahu', 2], ['sampingDada', 2], ['tekuk', 2], ['samping', 2], ['tumitDepan', 2], ['langkahV', 2], ['jalan', 2]], UCAP_H = { jalanKecil: 'KH-1', jalanBahu: 'H-BAHU-1', sampingDada: 'H-DADA-1', tekuk: 'KH-TEKUK', samping: 'KH-SAMPING', tumitDepan: 'KH-TUMIT', langkahV: 'KH-V', jalan: 'KH-JALAN' };
  const M = PL.permainan = { jumlah: q.get('pemain') === '2' ? 2 : 1, tingkat: q.get('tingkat') === 'bugar' ? 'bugar' : 'santai', tanpaKamera: false, main: false, jeda: false, waktu: 0, hasil: [], bagian: '', catatan: [], fps: [], det: [], blok: null, pagi: 0, tempat: 0, terang: 0 };
  const pembaca = [PL.Pembaca(), PL.Pembaca()], baca = [PL.BacaGerak(), PL.BacaGerak()], kartu = [0, 1].map(i => { const e = $('.pemain.p' + i); return { e, isi: e.querySelector('i'), n: e.querySelector('b'), ket: e.querySelector('em') }; });
  const tulis = (s, t) => { const e = typeof s === 'string' ? $(s) : s; if (e.textContent !== t) e.textContent = t; }, aktif = () => M.tanpaKamera ? [] : G.pemain.filter(p => p.ikut), kls = (n, b) => document.body.classList.toggle(n, !!b), mnt = d => floor(d / 60) + ':' + String(floor(d % 60)).padStart(2, '0');
  const terakhir = {}, pilihAcak = (a, kunci = a[0]) => { const b = a.filter(x => x !== terakhir[kunci]), x = b[floor(random() * b.length)] || a[0]; terakhir[kunci] = x; return x; };
  G.onTukar = () => { const [a, b] = pembaca; [a.acuan, b.acuan] = [b.acuan, a.acuan]; [a.tTegak, b.tTegak] = [b.tTegak, a.tTegak]; [baca[0].acuan, baca[1].acuan] = [baca[1].acuan, baca[0].acuan]; baca.forEach(s => s.lupa()); };   // bertukar tempat: ukuran badan ikut orangnya

  // ---------- Waktu: semua penantian berhenti saat jeda dan batal saat permainan dihentikan ----------
  let menunggu = [], sesiKe = 0; const HENTI = new Error('henti');
  const sampai = (syarat, batas = Infinity) => new Promise((ya, tidak) => { menunggu.push({ syarat, habis: M.waktu + batas, ya, tidak }); }), tunggu = d => sampai(() => false, d), batalkan = () => { const m = menunggu; menunggu = []; m.forEach(x => x.tidak(HENTI)); };
  const ucap = async (...ids) => { for (const id of ids) { do { M.putus = false; await Promise.race([S.ucap(id), sampai(() => M.lewati, 60)]); if (M.putus) await sampai(() => true); } while (M.putus && !M.lewati); await tunggu(0.35); } };
  const nanti = (d, f) => { sampai(() => false, d).then(f).catch(() => {}); };
  const pilih = id => { PL.pilihGerak(id); PL.keadaan.w = 0; };

  // ---------- Kampung: lampu, arus tenaga, warna hari ----------
  const WARNA_P = [[0.25, 0.85, 1.25], [1.25, 0.60, 0.22]], ASAL = [[-1.55, 0.35, 1.4], [1.55, 0.35, 1.4]], ASAL_PELATIH = [[-0.95, 1.1, 0.4], [0.95, 1.1, 0.4]];
  const alirkan = (i, pelatih) => { const k = M.tempat, l = Kp.berikut(k); if (!l) return; PL.alir({ dari: (pelatih ? ASAL_PELATIH : ASAL)[i], ke: () => Kp.letak(k, l), warna: WARNA_P[i], tiba: () => { Kp.kilau[k] = min(0.5, Kp.kilau[k] + 0.22); } }); };
  PL.tokoh_x = [-1.15, 1.15];
  function majuKampung(dt) {
    Kp.pagi += (M.pagi - Kp.pagi) * min(1, dt * 0.35); const d = M.tempat - Kp.maju; M.vMaju = (M.vMaju || 0) + (d * 1.1 - (M.vMaju || 0) * 2.1) * dt; Kp.maju += M.vMaju * dt; for (let i = 0; i < 3; i++) { Kp.kilau[i] *= exp(-dt * 2.2); Kp.nyala[i] += (min(1, M.nyala[i]) - Kp.nyala[i]) * min(1, dt * 2.5); }
    Kp.ketuk = I.jalan && I.b >= 0 ? (1 - I.b % 1) ** 2 : Kp.ketuk * exp(-dt * 5); PL.keadaan.zum += ((M.pandang ? 0.80 : 1) - PL.keadaan.zum) * min(1, dt * 0.9);
  }
  const aturPagi = () => { M.nyala = [0, 0, 0]; M.pagi = 0; M.tempat = 0; Kp.pagi = Kp.maju = M.vMaju = 0; Kp.nyala = [0, 0, 0]; };

  // ---------- Bagian yang mengikuti lagu ----------
  // daftar = [{ id, lama (ketukan), versi }]. Selalu didahului 8 ketukan jalan di tempat sebagai aba-aba, juga sesudah jeda.
  function mulaiDari(k) {
    const B = M.blok; B.ke = k; B.awal = k ? B.mulai[k] : 0; const pelan = ['ringan', 'ringan'], sisa = B.daftar.slice(k);
    PL.jadwal = PL.susunIrama([{ id: 'jalanKecil', lama: 8, versi: pelan, aba: true }, ...sisa], B.bpm, B.awal - 8); I.mulai(B.bpm, B.info, B.awal - 8); PL.ketukan = I.b; pilih('jalanKecil'); B.hitung = -1;
  }
  async function ikutiLagu(daftar, bpm, info, saat) {
    let a = 0; const B = M.blok = { daftar: daftar.map(x => ({ versi: ['ringan', 'ringan'], ...x })), bpm, info, mulai: daftar.map(x => { const m = a; a += x.lama; return m; }), saat, kunci: new Set(), tDiam: M.waktu, panjang: 0 }; B.panjang = a; baca.forEach(s => s.lupa()); mulaiDari(0);
    try { await sampai(() => I.b >= B.panjang - 0.02 || M.lewati); } finally { M.blok = null; M.berikut = null; } M.lewati = false; return B;
  }
  const sekali = (B, k, f) => { if (!B.kunci.has(k)) { if (f() !== false) B.kunci.add(k); } };
  function majuLagu(dt) {
    const B = M.blok; if (!B) return; PL.ketukan = I.b; const g = PL.bagianIrama(I.b), i = g && !g.aba ? B.daftar.findIndex((x, n) => I.b < B.mulai[n] + x.lama) : -1, k = i < 0 ? 0 : i; if (g && PL.keadaan.gerak !== g.id) pilih(g.id); B.ke = k;
    B.kini = i; const b = I.b - B.mulai[k], lama = B.daftar[k].lama, sisa = i < 0 ? -I.b + B.mulai[k] : lama - b, lanjut = i < 0 ? B.daftar[k] : B.daftar[i + 1], ganti = lanjut && (i < 0 || lanjut.id !== B.daftar[i].id);
    // delapan ketukan sebelum berganti: nama dan contoh gerakan berikutnya; empat ketukan terakhir: angka dan bunyi
    M.berikut = ganti && sisa <= 8.01 ? { id: lanjut.id, versi: lanjut.versi[1], sisa, maju: 1 - sisa / 8 } : null; const h = ganti && sisa <= 4 && sisa > 0 ? ceil(sisa) : -1; if (h !== B.hitung) { B.hitung = h; if (h > 0) I.bunyikan('petik', h === 1 ? 19 : 12, 0.34); }
    if (B.saat) B.saat(B, i, b, sisa, ganti ? lanjut : null, dt);
  }

  // ---------- Membaca pemain ----------
  function nilai(dt) {
    const B = M.blok, hidup = B && B.kini >= 0, id = PL.keadaan.gerak; let orang = 0, jumlah = 0;
    if (!M.tanpaKamera) for (const p of G.pemain) {
      pembaca[p.i].maju(p, M.waktu, dt); if (!p.ikut) continue; const s = baca[p.i], dulu = s.dtk; s.gerakan(id, M.waktu); s.belajar = M.bagianKe === 'pemanasan' && hidup; s.maju(p, M.waktu, dt); if (!hidup) { s.dtk = dulu; continue; } const c = kartu[p.i];
      M.detik[p.i][M.bagianKe] = (M.detik[p.i][M.bagianKe] || 0) + s.dtk - dulu; if (s.bergerak) B.tDiam = M.waktu;
      // tidak terbaca sama sekali selama dua kalimat: lampu mengikuti tempo pelatih, supaya pemain tidak merasa gagal
      s.tak = s.bergerak ? 0 : (s.tak || 0) + dt; s.ikutTempo = s.tak > 26 || s.ikutTempo && !s.bergerak; orang++; jumlah += s.ikutTempo ? 0.7 : s.bergerak ? jepit(0.45 + 0.55 * s.tingkat, 0, 1.15) : 0.12;
      c.isi.style.height = (jepit(s.bergerak ? 0.15 + 0.62 * s.tingkat : 0.05, 0, 1) * 100).toFixed(0) + '%'; tulis(c.n, mnt(s.dtk)); tulis(c.ket, !p.terlihat ? 'Belum terlihat kamera' : s.ikutTempo ? 'Ikuti tempo pelatih' : ''); c.e.classList.toggle('kena', s.bergerak);
      if (!p.terlihat && s.tHilang > 3 && aktif().some(x => x.terlihat) && M.waktu > (M.tSaran || 0) && S.sela('G-TAK-TERLIHAT-2')) M.tSaran = M.waktu + 20;
    }
    M.semangat = M.tanpaKamera ? 1 : orang ? jumlah / orang : 0;
    // arus tenaga tiap empat ketukan, dari tiap pemain yang sedang bergerak
    if (hidup && M.menyala) { const e = floor(I.b / 4); if (e !== M.eArus) { M.eArus = e; if (M.tanpaKamera) alirkan(e & 1, true); else aktif().forEach(p => { const s = baca[p.i]; if (s.bergerak || s.ikutTempo) alirkan(p.i); }); } }
    if (hidup && orang && M.waktu - B.tDiam > 12 && !B.kunci.has('diam') && aktif().every(p => p.terlihat && !baca[p.i].ikutTempo) && S.sela(pilihAcak(['K-DIAM-1', 'K-DIAM-2']))) B.kunci.add('diam');
  }

  // ---------- Bagian sesi ----------
  const bagian = t => { M.bagian = t; };
  async function obrol(ids) { await sampai(() => !S.sekarang, 4); pilih('bicara'); for (const id of ids) { await ucap(id); await tutupObrol(id); if (M.lewati) break; } S.diam(); M.lewati = false; }
  const LAMA_TUTUP = 1.9; async function tutupObrol(id) { if (!PL.TUTUP[id] || M.lewati) return; PL.tawa = LAMA_TUTUP; M.tutup = PL.TUTUP[id]; S.tawa(M.tutup); try { await sampai(() => M.lewati, LAMA_TUTUP); } finally { M.tutup = null; PL.tawa = 0; } }
  async function sapaan() { bagian(''); pilih('bicara'); S.musik('tenang'); if (!M.tanpaKamera) await lewatGerbang(); else judulBesar(); kls('pembuka', true); await obrol(M.cerita ? ['KB-1', 'KB-2', 'KB-3', 'KB-4', 'KB-5', 'KB-6'] : [pilihAcak(['B-LAGI-2', 'KB-LAGI'])]); kls('pembuka', false); }
  async function pemanasan() {
    bagian('Pemanasan'); M.pagi = 0.14; S.musik(null); const d = PEMANASAN.flatMap(([id, n]) => Array.from({ length: n }, () => ({ id, lama: KLM })));
    await ikutiLagu(d, 102, { lagu: 'jalan', kunci: -3, lapis: b => b < 64 ? 0 : b < 256 ? 1 : 2 }, (B, i, b, sisa, lanjut) => { if (i < 0) sekali(B, 'KH-1', () => S.sela('KH-1')); else { if (lanjut && sisa <= 8) sekali(B, lanjut.id, () => S.sela(UCAP_H[lanjut.id])); if (B.daftar[i].id === 'jalanBahu' && b > 12) sekali(B, 'santai', () => S.sela('H-BAHU-2')); if (i === d.length - 1 && b > 2) { sekali(B, 'hangat', () => S.sela('KH-SELESAI')); if (sisa < 18) sekali(B, 'gang', () => S.sela('KT-0')); } } });
    baca.forEach(s => { s.tetapkan(); s.belajar = false; }); M.catatan.push('ukuran gerak pemanasan: ' + aktif().map(p => `P${p.i + 1} ${baca[p.i].acuan.toFixed(2)}`).join(', '));
  }
  // Satu tempat, lalu (kecuali yang terakhir) PERALIHAN ala SKJ: jalan sambil tepuk tangan, lalu jalan pelan menuju tempat berikutnya.
  // Keduanya satu lagu yang tidak putus; tidak ada jeda berhitung waktu dan tidak ada ajakan minum di tengah latihan (alasannya di RANCANGAN.md).
  const PERALIHAN = ['tepuk', 'jalanKecil'];
  async function tempat(k) {
    const P = TEMPAT[k], bugar = BUGAR(), lanjutan = k < 2, inti = [...P.pola].map((h, n) => ({ id: !bugar && P.pelan.includes(n) ? 'jalanKecil' : P[h], lama: KLM, versi: ['ringan', bugar ? 'penuh' : 'ringan'] })), n = inti.length, total = n * KLM, d = lanjutan ? [...inti, ...PERALIHAN.map(id => ({ id, lama: KLM }))] : inti;
    bagian(P.nama); M.tempat = k; M.menyala = true; M.eArus = -99; S.musik(null); M.pagi = P.pagi[0]; kls('set', true); const pertama = new Set(), lompat = bugar && k > 0;
    // lampu yang belum menyala dilengkapi pelatih, jadi tempatnya selalu selesai
    const jadi = () => { M.menyala = false; M.selesaiTempat = k + 1; alirkan(0, true); alirkan(1, true); M.nyala[k] = 1; Kp.kilau[k] = 0.9; S.bunyi.pulau(); M.hasil.push(k); };
    const B = await ikutiLagu(d, P.bpm, { lagu: P.lagu, kunci: P.kunci, lapis: b => b < 0 ? 1 : b < 32 ? 2 : b < total * 0.66 ? 3 : b < total ? 4 : b < total + KLM ? 3 : 2 }, (B, i, b, sisa, lanjut, dt) => {
      if (B.ke >= n) return peralihan(B, i, b, sisa, lanjut); M.pagi = P.pagi[0] + (P.pagi[1] - P.pagi[0]) * jepit(I.b / total, 0, 1); if (i >= 0) M.nyala[k] = min(0.99, M.nyala[k] + dt * LAJU * P.bpm / 60 / total * (0.35 + 0.65 * M.semangat));
      if (i < 0) { sekali(B, 'aba' + B.ke, () => S.sela('KA-' + B.daftar[B.ke].id)); return; } const id = B.daftar[i].id;
      if (lanjut && sisa <= 8.6) return sekali(B, 'aba' + (i + 1), () => S.sela('KA-' + lanjut.id)); if (b < 9 || sisa < 13 || B.kunci.has('isi' + i)) return;
      // paling banyak satu ucapan per kalimat: petunjuk saat gerakan pertama kali muncul, tawaran versi ringan, lalu penyemangat
      const kata = !pertama.has(id) && id !== 'jalanKecil' ? 'KP-' + id : lompat && !B.kunci.has('ringan') ? 'KP-RINGAN' : i >= n - 2 && !B.kunci.has('akhir') ? 'KE-AKHIR' : random() < 0.62 ? pilihAcak(['G-2', 'G-7', 'G-10', 'KE-1', 'KE-2', 'KE-3', 'KE-4', ...(M.semangat > 0.5 ? ['KE-5'] : [])], 'semangat') : null;
      if (kata && !S.sela(kata)) return; B.kunci.add('isi' + i); pertama.add(id); if (kata === 'KP-RINGAN') B.kunci.add('ringan'); if (kata === 'KE-AKHIR') B.kunci.add('akhir');
    });
    function peralihan(B, i, b, sisa, lanjut) {
      sekali(B, 'jadi', () => { jadi(); bagian('Menuju ' + TEMPAT[k + 1].nama.toLowerCase()); M.peralihan = true; }); if (i < 0) return;
      if (i === n) { if (b > 1) sekali(B, 'tadi', () => S.sela('KJ-' + k)); if (!k && b > 13 && sisa > 12) sekali(B, 'separuh', () => S.sela('W-2')); if (lanjut && sisa <= 8.6) sekali(B, 'aba' + (i + 1), () => S.sela('KA-' + lanjut.id)); return; }
      M.tempat = k + 1; M.pagi = TEMPAT[k + 1].pagi[0]; if (b > 4 && sisa > 18) sekali(B, 'napas', () => S.sela(k ? 'R-3' : 'KR-2')); if (sisa <= 14) sekali(B, 'nanti', () => S.sela('KT-' + (k + 1)));
    }
    M.peralihan = false; kls('set', false); if (!B.kunci.has('jadi')) jadi(); if (lanjutan) return;
    pilih('jalanKecil'); jalanSantai(P.bpm, P); await sampai(() => !S.sekarang, 2); await ucap('KJ-' + k); M.lewati = false;
  }
  // jalan pelan tanpa batas waktu: sesudah lapangan, sambil menunggu ucapannya selesai
  function jalanSantai(bpm, P, lapis = 1) { const info = { lagu: P ? P.lagu : 'jalan', kunci: P ? P.kunci : 0, lapis }; PL.jadwal = PL.susunIrama([{ id: 'jalanKecil', lama: 512, versi: ['ringan', 'ringan'] }], bpm, 0); I.mulai(bpm, info, 0); M.santaiJalan = { bpm, P, lapis }; PL.ketukan = 0; pilih('jalanKecil'); }
  const henti = () => { M.santaiJalan = null; I.berhenti(); };
  // gerakan pendinginan yang bernapas: berakhir di ujung gerakan, dan tarik napas dulu bila dimulai dengan membuang napas
  const napasTunggu = (arah, maju) => { PL.napasPaksa = arah; M.napasMaju = maju; }, lepasTunggu = () => { PL.keadaan.henti = false; PL.napasPaksa = null; }, buangDulu = g => g.tahap[0][4].startsWith('buang');
  async function regang(id, detik, kata) {
    pilih(id); S.sela(kata); const g = PL.GERAKAN[id], st = PL.keadaan, T = PL.fase(g, 0).total, pra = buangDulu(g) ? 2 : 0.6, n = max(1, Math.round(detik / T)), lama = pra + n * T, m = M.waktu; M.regang = g;
    try { await sampai(() => { const t = M.waktu - m; if (t < pra) { st.henti = true; st.w = 0; napasTunggu(buangDulu(g) ? 'tarik napas' : '', t / pra); } else if (st.henti) { st.w = 0; lepasTunggu(); } return M.lewati; }, lama); if (PL.napasUjung(g).startsWith('tarik') && !M.lewati) { const a = M.waktu; await sampai(() => { st.henti = true; st.w = 0; napasTunggu('buang napas', (M.waktu - a) / 1.8); return M.lewati; }, 1.8); } } finally { lepasTunggu(); M.regang = null; } M.lewati = false;
  }
  async function pendinginan() {
    bagian('Pendinginan'); M.pagi = 1; M.tempat = 2; henti(); S.musik(null);
    // tiga potong jalan yang makin pelan, supaya badan tidak berhenti mendadak
    for (const [bpm, n, kata] of [[108, 48, 'KN-1'], [90, 40, 'KN-2'], [72, 32, null]]) await ikutiLagu([{ id: 'jalanKecil', lama: n }], bpm, { lagu: 'tenang', kunci: 4, lapis: bpm > 80 ? 1 : 0 }, B => { if (kata) sekali(B, kata, () => S.sela(kata)); });
    henti(); S.musik('tenang'); await regang('regangSamping', 30, 'N-SAMPING-1'); await regang('regangBahu', 30, 'N-BAHU-1'); await regang('regangKaki', 34, 'N-KAKI-1'); await regang('napasDalam', 32, 'N-NAPAS-1');
    M.pandang = true; kls('pandang', true); await obrol(['N-AKHIR-1', 'KN-3', 'KN-4', 'KN-5', 'N-AKHIR-2']); await sampai(() => M.lewati, 1.5); M.pandang = false; kls('pandang', false);
  }
  const URUT = [['sapaan', sapaan], ['pemanasan', pemanasan], ['1', () => tempat(0)], ['2', () => tempat(1)], ['3', () => tempat(2)], ['pendinginan', pendinginan]];
  const LAMA_BLOK = k => ((TEMPAT[k].pola.length + (k < 2 ? PERALIHAN.length : 0)) * KLM + 8) * 60 / TEMPAT[k].bpm + (k < 2 ? 0 : 3);
  const rencana = () => { const b = [(M.tanpaKamera ? 0 : M.cerita ? 12 : 9) + (M.cerita ? 24 : 5), 520 * 60 / 102, LAMA_BLOK(0), LAMA_BLOK(1), LAMA_BLOK(2), 89 + 134 + 24]; return { bagian: b, total: b.reduce((x, y) => x + y, 0) }; };
  async function jalankan(dari) {
    const sesi = ++sesiKe, a = max(0, URUT.findIndex(u => u[0] === dari)); aturPagi(); M.rencana = rencana(); M.ke = a; M.mulaiBagian = 0; $('#sesi').replaceChildren($('#sesi i'), ...M.rencana.bagian.slice(0, -1).map((_, i) => { const u = document.createElement('u'); u.style.left = M.rencana.bagian.slice(0, i + 1).reduce((x, y) => x + y, 0) / M.rencana.total * 100 + '%'; return u; }));
    for (let k = 0; k < 3; k++) if (a > 2 + k) { M.nyala[k] = Kp.nyala[k] = 1; M.hasil.push(k); M.selesaiTempat = k + 1; M.tempat = min(2, k + 1); M.pagi = TEMPAT[k].pagi[1]; } Kp.maju = M.tempat; Kp.pagi = M.pagi;
    try { for (const [nama, f] of URUT.slice(a, q.has('hanya') ? a + 1 : undefined)) { const t = M.waktu; M.ke = URUT.findIndex(u => u[0] === nama); M.bagianKe = nama; M.mulaiBagian = t; await f(); M.catatan.push(`— ${nama}: ${(M.waktu - t).toFixed(0)} dtk`); } if (sesi === sesiKe) selesai(true); } catch (e) { if (e !== HENTI) throw e; }
  }

  // ---------- Pemain pergi, atau kembali dari jeda: cari posisi → lanjut dari awal kalimat lagu yang terpotong ----------
  let simpan = null, tTahan = 0, tSiap = 0, tPergi = 0, tUcap = 0; const siap = n => { const a = aktif(); return a.length >= n && a.every(p => pembaca[p.i].acuan && p.utuh); };
  function tampilCari(b) { if (document.body.classList.contains('cari') === b) return; kls('cari', b); const c = $('#kam'); c.width = b ? 640 : 320; c.height = b ? 480 : 240; }
  function mulaiTahan(cara, pergi) {
    const st = PL.keadaan; if (!simpan) { simpan = { gerak: st.gerak, w: st.w, k: M.blok ? M.blok.ke : 0 }; if (S.sekarang) { M.putus = true; S.diam(); } } I.berhenti(); lepasTunggu(); pilih('rehat'); pembaca.forEach(s => { if (cara === 'cari') s.lupakan(); }); M.tahan = cara; M.hitungTahan = null; M.berikut = null; tTahan = tSiap = tPergi = 0; tUcap = 12; tampilCari(cara === 'cari'); if (pergi) S.ucap('G-JEDA-1'); else if (cara === 'hitung') S.sela('K-LANJUT-1');
  }
  function lepasTahan(lanjut) { M.tahan = M.teksTahan = M.hitungTahan = null; lepasTunggu(); tampilCari(false); const s = simpan; simpan = null; tPergi = 0; if (!lanjut || !s) return; baca.forEach(x => x.lupa()); if (M.blok) mulaiDari(s.k); else if (M.santaiJalan) jalanSantai(M.santaiJalan.bpm, M.santaiJalan.P, M.santaiJalan.lapis); else { PL.pilihGerak(s.gerak); PL.keadaan.w = s.w; } }
  function majuTahan(dt) {
    tTahan += dt; aktif().forEach(p => pembaca[p.i].maju(p, M.waktu, dt)); const ada = M.tanpaKamera || aktif().some(p => p.terlihat); if (ada) M.abaikanPergi = false;
    if (M.tahan === 'cari') {
      M.teksTahan = [ada ? 'Berdiri tegak, seluruh badan terlihat' : 'Permainan menunggumu', ada ? '' : 'Kembali ke depan kamera untuk melanjutkan']; tSiap = siap(1) ? tSiap + dt : 0; if (ada && tTahan > tUcap && S.sela('G-TAK-TERLIHAT-1')) tUcap = tTahan + 20;
      if (M.lewati) M.abaikanPergi = true; if (tSiap > 0.6 || M.lewati) { M.lewati = false; aktif().forEach(p => G.kalibrasi(p)); mulaiTahan('hitung'); } return;
    }
    // sesudah angka ini masih ada 8 ketukan jalan di tempat, jadi cukup tiga detik
    const s = max(0, ceil(3 - tTahan)); if (s !== M.sTahan) { M.sTahan = s; if (s > 0) S.bunyi.hitung(); } M.teksTahan = null; M.hitungTahan = { s, maju: tTahan / 3 }; tPergi = ada || M.abaikanPergi ? 0 : tPergi + dt; if (tPergi > 1.5) return mulaiTahan('cari'); if (tTahan >= 3) lepasTahan(true);
  }
  function cekPergi(dt) { if (M.tanpaKamera || M.awalCari || M.pandang) { tPergi = 0; return; } if (aktif().some(p => p.terlihat)) { tPergi = 0; M.abaikanPergi = false; } else if (!M.abaikanPergi) tPergi += dt; if (tPergi > 4) mulaiTahan('cari', true); }
  // tangan disilang di dada selama 2 detik sambil berdiri diam = jeda (tangan pemain kosong di judul ini)
  function cekSilang() { if (M.tanpaKamera || M.awalCari) return; if (aktif().some(p => p.terlihat && p.tSilang > 2 && p.tenang < 0.6 && !baca[p.i].bergerak)) setJeda(true); }

  // ---------- Gerbang: kalibrasi awal dipandu Kak Anti (pola yang sama dengan Mengangkat Langit) ----------
  const gb = $('#gerbang'), anti = p => { $('#anti').className = p; }, judulBesar = () => { const e = $('#judulBesar'); e.classList.remove('tampil'); void e.offsetWidth; e.classList.add('tampil'); }; new Image().src = '../dumbbell/gambar/kak-anti.webp';
  function gerbang(b) { if (gb.hidden !== b) return; gb.hidden = !b; gb.classList.remove('buka'); M.terang = 0; const dua = b && K.jumlah > 1; gb.classList.toggle('dua', dua); kls('dua', dua); kls('gerbang', b); if (b) { gb.querySelector('.busur').append($('#kam')); gb.append($('#status')); } else $('.kanan').prepend($('#kam'), $('#status')); }
  function pulang(b, tamat) { kls('pulang', b); gb.classList.toggle('pulang', b); gb.hidden = !b; M.pulang = b ? { t: 0, ganti: 5 } : null; PL.isyarat = null; PL.sela = false; if (!b) return; gb.classList.remove('buka', 'dua'); gb.style.setProperty('--t', 0.85); anti(tamat ? 'jempol' : 'lambai'); PL.giliran = -1; PL.arahBicara = 'P'; PL.pilihGerak('bicara'); PL.isyarat = ['sapa', 'sapa']; }
  function majuPulang(dt) { const p = M.pulang; if (!p || (p.t += dt) < p.ganti) return; p.ganti = p.t + 3.2 + random() * 2.5; PL.sela = true; PL.isyarat = random() < 0.2 ? ['sapa', 'sapa'] : [0, 1].map(() => pilihAcak(['santai', 'lemas', 'tengok', 'usap', 'regang', 'kibas'])); }
  async function lewatGerbang() {
    M.awalCari = true; tampilCari(true); gerbang(true); anti('lambai'); let t = 0, sambut = M.cerita, ulang = M.waktu + (M.cerita ? 0 : 2.5), nomor = 0; const PANDU = K.jumlah > 1 ? ['A-00-KALIBRASI-DUO', 'A-00-KALIBRASI-1', 'G-TAK-TERLIHAT-1'] : ['A-00-KALIBRASI-1', 'G-TAK-TERLIHAT-1'];
    if (sambut) ucap('A-00-SAMBUT-1').then(() => { sambut = false; ulang = M.waktu + 0.3; }, () => {});
    await sampai(() => {
      const pas = siap(K.jumlah), a = aktif(); t = pas ? t + M.dt : 0; const nilai = p => !p.terlihat ? 0 : !p.utuh ? 0.25 : pembaca[p.i].acuan ? 1 : 0.5 + 0.4 * min(1, pembaca[p.i].tTegak / 1.2), mau = a.length ? a.reduce((x, p) => x + nilai(p), 0) / max(a.length, K.jumlah) : 0; M.terang += (mau - M.terang) * min(1, M.dt * 5); gb.style.setProperty('--t', M.terang.toFixed(3));
      if (!pas && !sambut && M.waktu > ulang && S.sela(PANDU[nomor % PANDU.length])) { anti('bicara'); nomor++; ulang = M.waktu + 18; } return t > 0.6 && !sambut || M.lewati; });
    const lewat = M.lewati; M.lewati = false; aktif().forEach(p => G.kalibrasi(p)); gb.style.setProperty('--t', 1); anti('jempol'); const buka = async () => { if (!lewat) await sampai(() => M.lewati, 3); gb.classList.add('buka'); judulBesar(); await tunggu(1.25); };
    await Promise.all([lewat ? null : ucap('A-00-KALIBRASI-OK'), buka()]); M.lewati = false; M.awalCari = false; gerbang(false); tampilCari(false);
  }

  // ---------- Mulai, jeda, selesai ----------
  const KUNCI = 'jayaverse-kardio', riwayat = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || []; } catch (e) { return []; } }, simpanData = (k, v) => { if (!K.tiruan && !q.has('otomatis')) try { localStorage.setItem(k, v); } catch (e) { /* mode privat */ } };
  async function mulai(tanpaKamera) {
    if (M.memuat) return; M.memuat = true; S.siapkan(); I.laju = LAJU; I.paksaDiam = q.has('bisu'); if (LAJU === 1 && !I.paksaDiam) I.siapkan(); M.tanpaKamera = tanpaKamera; $('#salah').textContent = ''; const tombol = $('#mulaiKamera');
    try { if (!tanpaKamera) { K.tiruan = +(q.get('tiruan') || 0); K.cara = q.get('deteksi') || K.cara; await K.nyalakan(M.jumlah, t => { tombol.textContent = t; }); } } catch (e) { console.warn(e); K.matikan(); $('#salah').textContent = 'Kamera belum bisa dipakai. ' + K.galat(e) + ' Kamu juga bisa berlatih tanpa kamera.' + (e.message ? '\n' + e.message : ''); return; } finally { M.memuat = false; tombol.textContent = 'Mulai dengan kamera'; }
    try { if (!q.has('otomatis') && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen(); } catch (e) { /* boleh gagal */ }
    pembaca.forEach(s => { s.pilih(null); s.lupakan(); }); baca.forEach(s => { s.baru(); s.tak = 0; s.ikutTempo = false; }); Object.assign(M, { main: true, jeda: false, hasil: [], selesaiTempat: 0, catatan: [], fps: [], det: [], detik: [{}, {}], waktu: 0, blok: null, berikut: null, lewati: false, awalCari: false, putus: false, abaikanPergi: false, menyala: false, santaiJalan: null, pandang: false, peralihan: false, tSaran: 0 });
    lepasTahan(false); PL.keadaan.jeda = false; if (M.pulang) pulang(false); pilih('rehat'); gerbang(false); $('#awal').hidden = $('#hasil').hidden = true; kls('main', true); kls('tanpaKamera', tanpaKamera); jalankan(q.get('mulai'));
  }
  function setJeda(b, langsung) {
    if (!M.main || M.jeda === b) return; if (b && S.sekarang && !S.sekarang.audio) M.putus = true; M.jeda = PL.keadaan.jeda = b; S.jeda(b); $('#jeda').hidden = !b; if (b) { I.berhenti(); $('#lanjut').focus(); return; }
    if (langsung || M.awalCari) return; mulaiTahan(M.tanpaKamera ? 'hitung' : 'cari');
  }
  function selesai(tamat) {
    if (tamat) simpanData(KUNCI + '-tamat', Date.now()); setJeda(false, true); lepasTahan(false); gerbang(false); M.awalCari = false; M.pandang = false; kls('pandang', false); sesiKe++; batalkan(); S.diam(); henti(); S.musik(tamat ? 'penutup' : null); if (!M.tanpaKamera) K.matikan(); M.main = false; M.blok = null; M.berikut = null; M.peralihan = false; M.menyala = false; PL.tawa = 0; M.tutup = null; for (const c of ['main', 'set', 'pembuka']) kls(c, false); pulang(true, tamat);
    const siapa = [0, 1].filter(i => Object.values(M.detik[i]).some(v => v > 1)), jml = new Set(M.hasil).size, total = siapa.map(i => Object.values(M.detik[i]).reduce((a, b) => a + b, 0));
    tulis('#judulHasil', tamat ? 'Kampungnya sudah bangun' : 'Sampai di sini dulu'); tulis('#kataHasil', tamat ? 'Gang, warung, dan lapangan sudah terang. Latihanmu hari ini selesai.' : (jml ? `${['Gang', 'Gang dan warung', 'Gang, warung, dan lapangan'][jml - 1]} sudah terang. ` : '') + 'Tidak apa-apa. Datang lagi kapan pun kamu siap.');
    const saran = tamat ? ['Duduk sebentar dan minum. Kalau masih terengah, jalan pelan dulu.', 'Untuk orang dewasa, WHO menganjurkan 150–300 menit aktivitas sedang per minggu. Jalan kaki juga dihitung.', BUGAR() ? 'Hari berikutnya boleh pilih Santai. Tidak harus selalu melompat.' : 'Kalau seluruh sesi terasa ringan, coba tingkat Bugar. Versi tanpa lompat tetap ada.'] : []; $('#saran').hidden = !tamat; $('#saran').replaceChildren(...saran.map(t => { const li = document.createElement('li'); li.textContent = t; return li; }));
    const T = $('#tabelHasil'); T.replaceChildren(); T.hidden = !siapa.length; const br = (sel, tag) => { const r = T.insertRow(); sel.forEach(t => { const c = document.createElement(tag); c.textContent = t; r.appendChild(c); }); }; br(['Waktu bergerak', ...siapa.map(i => 'Pemain ' + (i + 1))], 'th'); for (const [k, n] of [['pemanasan', 'Pemanasan'], ['1', 'Gang'], ['2', 'Warung'], ['3', 'Lapangan'], ['pendinginan', 'Jalan pendinginan']]) if (siapa.some(i => M.detik[i][k] > 1)) br([n, ...siapa.map(i => mnt(M.detik[i][k] || 0))], 'td'); br(['Seluruhnya (menit:detik)', ...total.map(mnt)], 'td');
    const lalu = riwayat().filter(x => x.tamat).pop(); tulis('#lalu', lalu && siapa.length ? `Latihan lengkap terakhir: ${new Date(lalu.tgl).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })}, bergerak ${lalu.total.map(mnt).join(' dan ')}.` : ''); if (siapa.length) simpanData(KUNCI, JSON.stringify([...riwayat(), { tgl: Date.now(), tingkat: M.tingkat, tamat, total: total.map(Math.round) }].slice(-60)));
    const f = M.fps, r = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, au = I.keadaan(); tulis('#catatan', [`Membangunkan Pagi, ${M.tingkat}, ${M.tanpaKamera ? 'tanpa kamera' : K.jumlah + ' orang'}, ${(M.waktu / 60).toFixed(1)} menit. Gambar rata-rata ${r(f).toFixed(0)}/dtk, terendah ${f.length ? min(...f).toFixed(0) : '-'}; deteksi ${K.jalur()} ${r(M.det).toFixed(0)} ms, terakhir ${K.hz.toFixed(0)}/dtk. Lagu: ${au.audio}, telat suara ${(au.telat * 1000).toFixed(0)} ms. Suara Damar: ${S.namaSuara('D')}.`, ...M.catatan].join('\n')); $('#hasil').hidden = false;
  }

  // ---------- Setiap bingkai (dipanggil roh.js sebelum menggambar) ----------
  let tFps = 0, siapDunia = false; aturPagi();
  PL.tiapBingkai = (now, nyata) => {
    if (!siapDunia) { siapDunia = true; PL.tokoh.forEach((t, i) => { t.x = PL.tokoh_x[i]; }); Object.assign(PL.keadaan, { piksel: PIKSEL, ayun: 0.25, laju: LAJU, gema: 0.22, efek: 0.3, tinggi: 0.03 }); PL.pilihGerak('rehat'); PL.tanpaAlat = true; PL.alat = 'lantai'; }
    const dt = min(0.05, nyata) * LAJU; M.dt = dt; if (!M.main) { majuKampung(dt); S.maju(dt); majuPulang(dt); aturBicara(dt); return; }
    if (!M.tanpaKamera) { if (!M.jeda) K.maju(now, dt); K.gambar($('#kam').getContext('2d'), M.awalCari || M.tahan === 'cari'); } if (M.jeda) return;
    if (M.tahan) { majuTahan(dt); S.maju(dt); majuKampung(dt); aturBicara(dt); layar(); return; } cekPergi(dt); cekSilang(); if (M.tahan || M.jeda) return;
    M.waktu += dt; tFps += nyata; if (tFps > 2) { tFps = 0; M.fps.push(PL.keadaan.fps); if (!M.tanpaKamera) M.det.push(K.ms); }
    I.redam = S.sekarang ? 0.55 : 1; I.nyala = S.nyala; I.maju(nyata); if (M.blok) majuLagu(min(0.25, nyata)); else if (M.santaiJalan) PL.ketukan = I.b; nilai(dt); S.maju(dt); aturBicara(dt); majuKampung(dt);
    const beres = menunggu.filter(m => m.syarat() || M.waktu >= m.habis); if (beres.length) { menunggu = menunggu.filter(m => !beres.includes(m)); beres.forEach(m => m.ya()); } layar();
  };
  // siapa bicara kepada siapa, gestur, dan kamera yang mendekat pelan ke pembicaranya
  let ucapLama = null, tPegang = 0, lamaU = 0; const DEPAN = { x: 0, y: 1.13, zum: 1 };
  function aturBicara(dt) {
    const u = S.sekarang, st = PL.keadaan; if (M.pulang) { st.fokus = { x: 0, y: 1.45, zum: 0.60 }; return; } PL.tawa = max(0, (PL.tawa || 0) - dt); PL.telatDengar = max(0, (PL.telatDengar || 0) - dt);
    if (u && u !== ucapLama) { if (tPegang <= 0 && !M.tutup) PL.telatDengar = 0.55 + random() * 0.4; PL.nomorUcap = (PL.nomorUcap || 0) + 1; PL.arahBicara = u.ke; tPegang = 0.9; lamaU = 0; } ucapLama = u; lamaU += dt;
    if (u) { const [aku, dia] = (PL.GESTUR[u.id] || '').split('/'), urut = aku.split('>'), siapa = PL.giliran, k = urut[min(urut.length - 1, floor(lamaU / max(0.8, S.lama(u.id)) * urut.length))]; PL.isyarat = siapa > 1 ? ['', ''] : siapa ? [dia || '', k] : [k, dia || '']; } else if (M.tutup) PL.isyarat = M.tutup; else if (tPegang <= 0) PL.isyarat = null;
    if (!u && (tPegang -= dt) <= 0 && !PL.tawa) PL.arahBicara = 'P'; const t = u && PL.tokoh[PL.giliran];
    if (!PL.GERAKAN[st.gerak].bicara || M.pandang || !t) { if (!PL.GERAKAN[st.gerak].bicara || M.pandang || tPegang <= 0 && !PL.tawa) st.fokus = DEPAN; return; }
    st.fokus = u.ke === 'P' ? { x: t.xk * 0.28, y: 1.17, zum: 1.10 } : u.ke === 'R' ? { x: t.x * 0.16, y: 1.18, zum: 1.14 } : { x: t.x * 0.12, y: 1.22, zum: 0.92 };
  }

  // ---------- Layar ----------
  // contoh gerakan berikutnya: sosok garis kecil yang bergerak menurut ketukan
  const KER = PL.kerangka(false); function gambarContoh(id, versi) {
    const k = $('#contoh').getContext('2d'), W = k.canvas.width, H = k.canvas.height, g = PL.GERAKAN[id], r = PL.selesaikan(KER, g.pose(0, { ulangan: max(0, I.b + 800), siklus: 0, versi })), P = p => [W / 2 + p[0] * 84, H - 12 - p[1] * 84 + p[2] * 10], grs = (w, tb, ...t) => { k.strokeStyle = w; k.lineWidth = tb; k.beginPath(); t.forEach((p, i) => { const [x, y] = P(p); i ? k.lineTo(x, y) : k.moveTo(x, y); }); k.stroke(); };
    k.clearRect(0, 0, W, H); k.lineCap = k.lineJoin = 'round'; const s = r.sendi, th = (a, b) => a.map((v, i) => (v + b[i]) / 2), ph = th(s[0].pinggul, s[1].pinggul), bh = th(s[0].bahu, s[1].bahu); k.fillStyle = 'rgba(255,211,107,.25)'; k.beginPath(); k.ellipse(W / 2, H - 9, 46, 6, 0, 0, 7); k.fill();
    s.forEach((j, i) => { grs(i ? '#ffd36b' : '#ff9a4a', 9, j.pinggul, j.lutut, j.kaki); const [x, y] = P(j.kaki); k.fillStyle = '#fff'; k.beginPath(); k.ellipse(x, y + 4, 8, 5, 0, 0, 7); k.fill(); }); grs('#f4efff', 15, ph, bh); s.forEach((j, i) => grs(i ? '#ffd36b' : '#ff9a4a', 7, j.bahu, j.siku, r.genggam[i])); const [hx, hy] = P([bh[0], bh[1] + 0.22, bh[2]]); k.fillStyle = '#f4efff'; k.beginPath(); k.arc(hx, hy, 12, 0, 7); k.fill(); k.fillStyle = '#2a1860'; k.fillRect(hx - 10, hy - 5, 20, 7);
  }
  function layar() {
    const u = S.sekarang, e = $('#ucap'); e.classList.toggle('sembunyi', !u); if (u) e.classList.toggle('anti', u.tokoh === 'A'); if (u && e.dataset.id !== u.id) { e.dataset.id = u.id; e.style.setProperty('--w', { S: '#ff9fb8', D: '#ffb866', A: '#8fdcff' }[u.tokoh]); e.children[0].textContent = window.NASKAH.tokoh[u.tokoh] + (u.ke === 'R' ? ' → ' + window.NASKAH.tokoh[u.tokoh === 'S' ? 'D' : 'S'] : ''); e.children[1].textContent = u.teks; } if (!u) e.dataset.id = '';
    const R = M.rencana; if (R) { const a = R.bagian.slice(0, M.ke).reduce((x, y) => x + y, 0), m = min(R.total, a + min(R.bagian[M.ke], M.waktu - M.mulaiBagian)); $('#sesi i').style.width = (m / R.total * 100).toFixed(2) + '%'; tulis('#menit', `Menit ${floor(m / 60)} dari ±${Math.round(R.total / 60)}`); }
    const g = PL.GERAKAN[PL.keadaan.gerak], irama = g.irama && !M.tahan, rg = M.regang && !M.tahan ? M.regang : null; tulis('#bagian', M.bagian); tulis('#nama', irama && !M.santaiJalan ? g.nama : rg ? rg.nama : ''); tulis('#fokus', irama && M.peralihan ? 'Mau istirahat? ' + (M.tanpaKamera ? 'Tekan Spasi.' : 'Tekan Spasi, atau diam dan silangkan tangan 2 detik.') : irama && !M.santaiJalan ? g.fokus : rg ? rg.fokus : ''); kls('bicara', g.bicara); $('#ringan').hidden = !(BUGAR() && M.blok && irama && ['tumitBelakang', 'lutut', 'lari', 'jack'].includes(PL.keadaan.gerak));
    // tengah atas: gerakan berikutnya, atau hitungan lanjut dari jeda
    const H = M.hitungTahan, B = !H && !M.tahan && M.berikut, hit = $('#hitung'); hit.hidden = !H && !B; kls('hitung', H || B); $('#contoh').hidden = !B;
    if (H) { tulis('#hitung small', 'Kita lanjut'); tulis('#hitung b', String(H.s || '')); tulis('#hitung span', 'Ambil posisi lagi'); } else if (B) { tulis('#hitung small', 'Berikutnya'); tulis('#hitung span', PL.GERAKAN[B.id].nama); tulis('#hitung b', B.sisa <= 4 ? String(max(1, ceil(B.sisa))) : '\u00a0'); gambarContoh(B.id, B.versi); }
    if (!hit.hidden) hit.style.setProperty('--isi', (jepit(H ? H.maju : B.maju, 0, 1) * 100).toFixed(1) + '%');
    // empat titik ketukan; menyala bergantian, tidak berkedip
    const kt = $('#ketuk'); kt.hidden = !M.blok || !!M.tahan; if (!kt.hidden) { const n = ((floor(I.b) % 4) + 4) % 4; if (kt.dataset.n !== String(n)) { kt.dataset.n = n; [...kt.children].forEach((x, i) => x.classList.toggle('kini', i === n)); } }
    let t = '', n = ''; if (M.teksTahan) [t, n] = M.teksTahan; else if (rg) { const paksa = PL.napasPaksa, nf = PL.napasFase(rg, PL.keadaan.w), arah = paksa != null ? paksa : nf.arah; n = arah ? arah[0].toUpperCase() + arah.slice(1) : ''; t = paksa != null ? '' : PL.fase(rg, PL.keadaan.w).tahap[3]; if (t.toLowerCase() === n.toLowerCase()) t = ''; $('#napas').style.color = arah.startsWith('buang') ? '#ffc08a' : '#8fe0ff'; const m = jepit(paksa != null ? M.napasMaju : nf.maju, 0, 1); $('#paru').style.transform = `scale(${(arah.startsWith('tarik') ? 0.5 + 0.5 * halus(0, 1, m) : arah.startsWith('buang') ? 1 - 0.5 * halus(0, 1, m) : 0.75).toFixed(3)})`; $('#paru').style.background = arah.startsWith('buang') ? 'radial-gradient(#ffb27a, #ff8a3d88)' : 'radial-gradient(#a5e4ff, #3fa9ff88)'; } tulis('#teks', t); tulis('#napas', n); $('#paru').hidden = !rg;
    kartu.forEach((c, i) => { c.e.hidden = M.tanpaKamera || !G.pemain[i].ikut; }); tulis('#posisi', M.tanpaKamera ? '' : aktif().filter(p => !p.terlihat || !p.utuh).map(p => `Pemain ${p.i + 1}: ${K.saran(p)}`).join('. '));
    if (document.body.classList.contains('cari')) { const e = $('#status'), a = aktif(); if (e.children.length !== a.length) e.replaceChildren(...a.map(() => { const d = document.createElement('div'); d.append(document.createElement('i'), document.createElement('span')); return d; })); a.forEach((p, k) => { const s = pembaca[p.i], ok = s.acuan && p.utuh, d = e.children[k]; d.style.setProperty('--w', ok ? '#7ee0a8' : ['#3fd0ff', '#ff9a4a'][p.i]); d.style.setProperty('--isi', ok ? 100 : p.utuh ? min(100, s.tTegak / 1.2 * 100).toFixed(0) : 0); tulis(d.children[0], ok ? '✓' : 'P' + (p.i + 1)); tulis(d.children[1], ok ? 'Siap!' : !p.terlihat ? 'Masuk ke gambar kamera' : !p.utuh ? 'Mundur, kepala sampai kaki harus terlihat' : 'Berdiri tegak sebentar'); }); }
    if (!$('#kinerja').hidden) tulis('#kinerja', `Gambar ${PL.keadaan.fps.toFixed(0)}/dtk, deteksi ${K.hz.toFixed(0)}/dtk ${K.ms.toFixed(0)} ms, gerak ${baca.map(s => s.besar.toFixed(3) + '×' + s.tingkat.toFixed(1)).join(' ')}`);
  }
  // pemain tiruan mengikuti pelatih sedikit terlambat
  K.poseTiruan = () => { const g = PL.bagianIrama && M.blok && !q.has('diam') ? PL.bagianIrama(I.b) : null; return g ? { id: g.id, w: max(0, I.b - g.mulai - 0.6), dalam: [1, 1] } : { id: 'raise', w: 0, dalam: [0, 0] }; };

  // ---------- Tombol ----------
  const kelompok = (k, v0, pakai) => { const b = [...document.querySelectorAll(`[data-${k}]`)], tandai = v => b.forEach(x => { x.classList.toggle('pilih', x.dataset[k] === v); x.setAttribute('aria-pressed', x.dataset[k] === v); }); b.forEach(x => { x.onclick = () => { pakai(x.dataset[k]); tandai(x.dataset[k]); }; }); tandai(String(v0)); }; kelompok('pemain', M.jumlah, v => { M.jumlah = +v; }); kelompok('tingkat', M.tingkat, v => { M.tingkat = v; });
  const tandaiSuara = () => { $('#tSuara').textContent = S.nyala ? 'Suara menyala' : 'Suara mati'; $('#tSuara').classList.toggle('pilih', S.nyala); tulis('#ketSuara', !S.nyala ? 'Ucapan tampil sebagai teks. Lagu juga mati, jadi ikuti titik ketukan di layar.' : S.adaSementara() ? 'Sebagian ucapan untuk sementara memakai suara bawaan browser.' : 'Sebagian ucapan tampil sebagai teks saja di browser ini.'); }; S.saatSiap = tandaiSuara; tandaiSuara(); $('#tSuara').onclick = () => { S.nyala = !S.nyala; if (!S.nyala) S.diam(); tandaiSuara(); };
  let tamatLalu = 0; try { tamatLalu = +localStorage.getItem(KUNCI + '-tamat') || 0; } catch (e) { /* mode privat */ } const tandaiCerita = () => { $('#tCerita').textContent = M.cerita ? 'Dengan cerita pembuka' : 'Tanpa cerita pembuka'; $('#tCerita').classList.toggle('pilih', M.cerita); }; M.cerita = !tamatLalu; tandaiCerita(); $('#tCerita').onclick = () => { M.cerita = !M.cerita; tandaiCerita(); };
  // pas-kan ketukan: untuk speaker Bluetooth yang suaranya terlambat
  const gsr = [...document.querySelectorAll('.geser')], pakaiGeser = v => { I.geser = v / 1000; gsr.forEach(x => { x.querySelector('input').value = v; x.querySelector('output').textContent = v + ' ms'; }); }; let g0 = 0; try { g0 = +localStorage.getItem(KUNCI + '-geser') || 0; } catch (e) { /* mode privat */ } pakaiGeser(g0); gsr.forEach(x => { x.querySelector('input').oninput = e => { pakaiGeser(+e.target.value); simpanData(KUNCI + '-geser', e.target.value); }; });
  const lewati = () => { if (M.main && !M.jeda && M.tahan !== 'hitung') { M.lewati = true; if (!M.tahan) S.diam(); } };
  $('#mulaiKamera').onclick = () => mulai(false); $('#mulaiTanpa').onclick = () => mulai(true); $('#lanjut').onclick = () => setJeda(false); $('#akhiri').onclick = () => selesai(false); $('#tJeda').onclick = e => { e.target.blur(); setJeda(true); }; $('#tLewati').onclick = e => { e.target.blur(); lewati(); };
  $('#ulangi').onclick = () => { pulang(false); PL.pilihGerak('rehat'); S.musik(null); $('#hasil').hidden = true; $('#awal').hidden = false; aturPagi(); M.cerita = false; tandaiCerita(); }; $('#salin').onclick = async e => { let ok = false; try { await navigator.clipboard.writeText($('#catatan').textContent); ok = true; } catch (x) { const r = document.createRange(); r.selectNodeContents($('#catatan')); const p = getSelection(); p.removeAllRanges(); p.addRange(r); } e.target.textContent = ok ? 'Tersalin' : 'Tekan Ctrl+C'; };
  addEventListener('keydown', e => { if (e.repeat || e.target.type === 'range') return; if (e.code === 'Space' && M.main) { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); setJeda(!M.jeda); } else if (e.code === 'Escape' && M.main) setJeda(true); else if (e.code === 'ArrowRight') lewati(); else if (e.code === 'KeyT') $('#kinerja').hidden = !$('#kinerja').hidden; });
  let tTetikus; addEventListener('pointermove', () => { kls('gerakTetikus', true); clearTimeout(tTetikus); tTetikus = setTimeout(() => kls('gerakTetikus', false), 2500); }); document.addEventListener('visibilitychange', () => { if (document.hidden) setJeda(true); }); if (q.has('bisu')) { S.nyala = false; tandaiSuara(); }
  const cek = setInterval(() => { if (!PL.keadaan || !PL.keadaan.siap) return; clearInterval(cek); $('#awal').hidden = false; if (q.has('otomatis')) mulai(q.has('tanpa')); }, 60);
})();
