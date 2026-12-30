// permainan.js — alur judul "Mengangkat Langit": sapaan → pemanasan → tiga pulau → jembatan cahaya → pendinginan → hasil.
// Pelatih dan panggung digambar pelatih/roh.js; berkas ini mengatur waktu, hitungan pemain, pulau, dan tulisan di layar.
// Uji: ?otomatis=1 &tiruan=1|2 &laju=4 (waktu dipercepat) &mulai=pemanasan|1|2|3|jembatan|pendinginan &hanya=1 (satu bagian itu saja) &n=4 (ulangan per set) &tanpa=1 (tanpa kamera) &bisu=1. Tombol T = angka kelancaran.
(function () {
  const PL = window.PL, G = window.JW.gerak, K = PL.Kamera, S = PL.Suara, $ = s => document.querySelector(s), q = new URLSearchParams(location.search), { min, max, floor, ceil, random } = Math, { jepit, halus } = PL;
  const PIKSEL = 1.05e6, LAJU = +(q.get('laju') || 1), terakhir = {}, pilihAcak = a => { const b = a.filter(x => x !== terakhir[a[0]]), x = b[floor(random() * b.length)] || a[0]; terakhir[a[0]] = x; return x; };   // tidak mengulang ucapan yang baru dipakai
  // Santai: ulangan lebih sedikit, istirahat lebih panjang, dan gerakan kaki yang lebih dangkal sudah dihitung penuh
  const TINGKAT = { santai: { n: 8, istirahat: 60, penutup: 'raise' }, bugar: { n: 10, istirahat: 45, penutup: 'thruster' } }, GANTI = 12;
  const PULAU = [
    { nama: 'Pulau Rimbun', gerak: ['squat', 'row'], jenis: 0, tahap: ['Rumput', 'Pohon', 'Air terjun', 'Rumah'], tuju: [[0, 0.05], [0, 0.22], [0.30, 0], [-0.13, 0.12]], akhir: { x: -3.72, y: 1.40, z: -6, s: 0.95 } },
    { nama: 'Pulau Kristal', gerak: ['rdl', 'press'], jenis: 1, tahap: ['Rumput', 'Kristal kecil', 'Kristal besar', 'Cahaya'], tuju: [[0, 0.05], [0, 0.15], [0, 0.30], [0, 0.35]], akhir: { x: 3.72, y: 1.40, z: -6, s: 0.95 } },
    { nama: 'Pulau Mercusuar', gerak: ['lunge', 'curl'], jenis: 2, tahap: ['Rumput', 'Pohon', 'Menara', 'Lampu'], tuju: [[0, 0.05], [-0.2, 0.22], [0.18, 0.30], [0.18, 0.62]], akhir: { x: 0, y: 1.45, z: -6, s: 1.05 } } ];
  const CERITA = [['C1-1', 'C1-2', 'C1-3', 'C1-5', 'C1-6', 'C1-4'], ['C2-1', 'C2-2', 'C2-3', 'C2-4', 'C2-5', 'C2-6'], ['C3-1', 'C3-2', 'C3-3', 'C3-4', 'C3-5', 'C3-6'], ['C4-1', 'C4-2', 'C4-3'], ['C5-1', 'C5-2', 'C5-3', 'C5-4', 'C5-5'], ['C6-1', 'C6-6', 'C6-4', 'C6-5']];
  const M = PL.permainan = { jumlah: q.get('pemain') === '2' ? 2 : 1, tingkat: q.get('tingkat') === 'bugar' ? 'bugar' : 'santai', tanpaKamera: false, main: false, jeda: false, waktu: 0, kerja: null, hasil: [], langit: 0, bagian: '', catatan: [], fps: [] };
  const pembaca = [PL.Pembaca(), PL.Pembaca()], kartu = [0, 1].map(i => { const e = $('.pemain.p' + i); return { e, isi: e.querySelector('i'), garis: e.querySelector('u'), n: e.querySelector('b'), dari: e.querySelector('.dari'), ket: e.querySelector('em'), siapa: e.querySelector('.siapa') }; });
  const tulis = (s, t) => { const e = $(s); if (e.textContent !== t) e.textContent = t; }, aktif = () => M.tanpaKamera ? [] : G.pemain.filter(p => p.ikut);

  G.onTukar = () => { const [a, b] = pembaca; [a.acuan, b.acuan] = [b.acuan, a.acuan]; [a.tTegak, b.tTegak] = [b.tTegak, a.tTegak]; };   // pemain bertukar tempat: hitungan ikut sisi layar, ukuran badan ikut orangnya

  // ---------- Waktu: semua penantian ikut berhenti saat jeda dan batal saat permainan dihentikan ----------
  let menunggu = [], sesiKe = 0;
  const HENTI = new Error('henti');
  const sampai = (syarat, batas = Infinity) => new Promise((ya, tidak) => { menunggu.push({ syarat, habis: M.waktu + batas, ya, tidak }); }), tunggu = d => sampai(() => false, d);
  const batalkan = () => { const m = menunggu; menunggu = []; m.forEach(x => x.tidak(HENTI)); };
  const ucap = async (...ids) => { for (const id of ids) { if (PERAGA[id]) PERAGA[id]();
    // ucapan yang terpotong jeda diulang dari awal setelah permainan lanjut
    do { M.putus = false; await Promise.race([S.ucap(id), sampai(() => M.lewati, 60)]); if (M.putus) await sampai(() => true); } while (M.putus && !M.lewati); await tunggu(0.35); } };
  // Hitung mundur sebelum set: tarik napas dulu (kalau gerakannya dimulai dengan membuang napas) → contoh dalam jumlah UTUH → pelatih
  // berhenti di posisi awal sambil mengatur napas sampai angka 0. Contoh tidak pernah terpotong oleh hitungan.
  const buangDulu = g => g.tahap[0][4].startsWith('buang'), napasTunggu = (arah, maju) => { PL.napasPaksa = arah; M.napasMaju = maju; }, lepasTunggu = () => { PL.keadaan.henti = false; PL.napasPaksa = null; };
  const tungguNapas = (g, h) => { const awal = buangDulu(g) ? ['buang napas', 'tarik napas'] : ['tarik napas', 'buang napas']; napasTunggu(awal[h < 0.5 ? 0 : 1], h % 0.5 * 2); };
  async function hitungMundur(d, id) {
    const g = PL.GERAKAN[id], st = PL.keadaan, T = PL.fase(g, 0).total, pra = buangDulu(g) ? 1.6 : 0.8, n = max(1, floor((d - pra - 2.4) / T + 0.01)), usai = pra + n * T, mulai = M.waktu; let lama = -1;
    try { await sampai(() => {
      const t = M.waktu - mulai, s = max(0, ceil(d - t)); if (s !== lama) { lama = s; if (s <= 3 && s > 0) S.bunyi.hitung(); }
      if (t < pra) { st.henti = true; st.w = 0; napasTunggu(buangDulu(g) ? 'tarik napas' : '', t / pra); } else if (t < usai) { if (st.henti) st.w = 0; lepasTunggu(); } else { st.henti = true; st.w = 0; tungguNapas(g, (t - usai) / (d - usai)); }
      M.hitung = { judul: 'Siapkan ' + g.nama, s, maju: t / d, ket: t < usai ? (g.serong ? 'Berdiri menyerong, lihat contohnya' : 'Lihat contohnya dulu') : 'Siap di posisi awal' }; return M.lewati; }, d);
    } finally { lepasTunggu(); M.hitung = null; } M.lewati = false;
  }

  // gerakan yang berakhir dengan menarik napas (press, curl, row, raise, peregangan) selalu ditutup dengan membuang napas
  async function hembus(g) {
    if (!PL.napasUjung(g).startsWith('tarik') || M.lewati) return; const m = M.waktu; M.teksNapas = 'Selesai';
    try { await sampai(() => { PL.keadaan.henti = true; PL.keadaan.w = 0; napasTunggu('buang napas', (M.waktu - m) / 1.8); return M.lewati; }, 1.8); } finally { lepasTunggu(); M.teksNapas = null; }
  }

  // ---------- Pulau ----------
  const pulauDi = i => M.pulau[i], DASAR = { y: 0.98, naik: 0.52, s: 0.92 };   // tinggi awal, kenaikan, ukuran
  PL.tokoh_x = [-1.15, 1.15];   // pelatih berdiri lebih renggang supaya pulau terlihat utuh di antaranya
  function siapkanPulau() { M.pulau = PULAU.map(p => ({ jenis: p.jenis, x: 0, y: DASAR.y, z: -3, s: DASAR.s, hidup: 0, nyala: 0, kabut: -0.75, ada: 0, naik: 0, tampil: false, selesai: false })); M.jembatan = 0; PL.keadaan.jembatan = 0; }
  function majuPulau(dt) {
    PL.keadaan.zum += ((M.pandang ? 0.66 : 1) - PL.keadaan.zum) * min(1, dt * 0.9);
    M.pulau.forEach((p, i) => {
      const a = min(1, dt * 1.6), t = M.terangkat ? { x: PULAU[i].akhir.x * (M.pandang ? 0.86 : 1), y: (M.pandang ? 3.0 : 2.2) + (i === 2 ? 0.25 : 0), z: -6, s: PULAU[i].akhir.s } : p.selesai ? PULAU[i].akhir : { x: 0, y: DASAR.y + DASAR.naik * p.hidup, z: -3, s: DASAR.s }, h = p.naik;
      p.hidup += (h - p.hidup) * min(1, dt * 1.3); for (const k of ['x', 'y', 'z', 's']) p[k] += (t[k] - p[k]) * (p.selesai ? min(1, dt * 0.9) : a);
      p.ada += ((p.tampil ? 1 : 0) - p.ada) * a; p.nyala = max(p.nyala * Math.exp(-dt * 1.6), 0.10 * p.hidup); p.kabut = -1.7 + 0.95 * halus(0.4, 0, p.hidup);
    });
    PL.keadaan.pulau = M.pulau.filter(p => p.ada > 0.01); PL.keadaan.jembatan += (M.jembatan - PL.keadaan.jembatan) * min(1, dt * 1.4); PL.keadaan.langit += (M.langit - PL.keadaan.langit) * min(1, dt * 0.12);
  }

  // ---------- Tenaga mengalir ke pulau ----------
  const WARNA_P = [[0.25, 0.85, 1.25], [1.25, 0.60, 0.22]], ASAL = [[-1.55, 0.35, 1.4], [1.55, 0.35, 1.4]], ASAL_PELATIH = [[-0.95, 1.1, 0.4], [0.95, 1.1, 0.4]];   // dari angka pemain, atau dari pelatih
  // titik pada pulau yang sedang tumbuh; saat jembatan cahaya: pulau tengah
  const tujuan = () => { const i = M.pulauAktif ? M.pulau.indexOf(M.pulauAktif) : 2, p = M.pulau[i], o = PULAU[i].tuju[min(3, floor(p.naik * 4))]; return [p.x + o[0] * p.s, p.y + o[1] * p.s, p.z + 0.1]; };
  const terima = n => () => { const t = M.pulauAktif; if (t) { t.nyala = 1; PL.percik(t, n); } else M.pulau.forEach(x => { if (x.ada > 0.5) { x.nyala = 0.8; PL.percik(x, 8); } }); };
  const alirkan = (i, pelatih) => PL.alir({ dari: (pelatih ? ASAL_PELATIH : ASAL)[i], ke: tujuan, warna: WARNA_P[i], tiba: terima(16) });
  function aturSaluran() { const st = PL.keadaan; st.saluran = st.saluran || [0, 1].map(i => ({ ke: tujuan, warna: WARNA_P[i] })); st.saluran.forEach((s, i) => { s.dari = (M.tanpaKamera ? ASAL_PELATIH : ASAL)[i]; s.kuat = !M.kerja || M.tahan || M.kerja.usai ? 0 : M.tanpaKamera ? 0.35 : G.pemain[i].ikut ? (pembaca[i].bergerak ? 0.6 : 0.16) : 0; }); }
  // yang dikatakan pelatih tentang pulau diperagakan saat itu juga, supaya jelas apa yang dimaksud
  const nanti = (d, f) => { sampai(() => false, d).then(f).catch(() => {}); };
  const PERAGA = { 'B-DAMAR-4': () => { M.label = 0; M.pulau[0].nyala = 1; }, 'B-DAMAR-2': () => { M.pulauAktif = M.pulau[0]; nanti(2.4, () => { alirkan(0, true); M.pulau[0].naik = 0.05; }); nanti(3.6, () => { alirkan(1, true); M.pulau[0].naik = 0.10; }); nanti(5.5, () => { M.pulauAktif = null; }); } };

  // bagian pulau yang sudah tumbuh (0..4). Ucapan yang menyebut isi pulau hanya boleh keluar kalau bagiannya memang sudah ada:
  // set bisa dilewati atau dihentikan lebih awal (temuan pemilik: pohon disebut padahal baru rumput)
  const tumbuh = () => floor((M.pulau[M.kini] || { naik: 0 }).naik * 4 + 0.06), PERLU = { 'C1-2': 1, 'C1-3': 1, 'C1-5': 1, 'C1-6': 1, 'C3-2': 2, 'C3-3': 2, 'C3-4': 2, 'C3-5': 2, 'C3-6': 2 };
  const ceritaKini = () => CERITA[M.kini * 2 + M.putaran].filter(id => !(tumbuh() < PERLU[id]));

  // ---------- Mengambil dan menaruh dumbbell: PL.alat = 'tangan' | 'lantai' ----------
  async function gantiAlat(id) {
    const jadi = id === 'ambil' ? 'tangan' : 'lantai'; if (PL.alat === jadi) return; if (M.lewati) { PL.alat = jadi; return; }
    if (id === 'ambil') await sampai(() => M.lewati || PL.tokoh.every(t => Math.abs(t.xk - t.x) < 0.09 && Math.abs(t.zk) < 0.09 && !t.kaki.jalan), 3);   // berjalan kembali ke dumbbell masing-masing dulu
    pilih(id); try { await sampai(() => M.lewati, PL.fase(PL.GERAKAN[id], 0).total - 0.03); } finally { PL.alat = jadi; } pilih('rehat');
  }

  // ---------- Satu set ----------
  const LAMA_ABA = 1;   // "Mulai!" tetap terbaca selama ini sambil gerakan pertama sudah berjalan (dulu hanya sekejap: temuan pemilik)
  function pilih(id) { M.batasUlang = Infinity; PL.pilihGerak(id); PL.keadaan.w = 0; const g = PL.GERAKAN[id]; tulis('#nama', g.rehat ? '' : g.nama); tulis('#fokus', g.rehat ? '' : g.fokus); if (PL.tokoh[1].hidup) PL.tokoh[1].hidup.dalam = M.tingkat === 'santai' && ['squat', 'lunge'].includes(id) ? 0.70 : 1; }
  // pasang(f): f = 0..1 kemajuan set, dirata-ratakan antarpemain
  async function set(id, n, pasang, jeda = GANTI, kataUsai = null) {
    const lagi = M.hasil.some(h => h.id === id); pilih(id); if (jeda) { sampai(() => !S.sekarang, 4).then(() => S.sela(lagi ? pilihAcak(['K-GANTI-1', 'K-GANTI-2']) : 'M-' + id + '-1')).catch(() => {}); await hitungMundur(jeda, id); }
    M.batasUlang = n; PL.keadaan.w = 0; pembaca.forEach(s => { s.pilih(id); s.longgar = M.tingkat === 'santai' && id !== 'rdl' ? 0.78 : 1; }); S.bunyi.mulai(); M.aba = M.waktu + LAMA_ABA;
    const k = M.kerja = { id, n, pasang, petunjuk: lagi ? 2 : 1, f: 0, ucapan: {}, tDiam: M.waktu, tSaran: M.waktu, separuh: 0, cepat: 0, tempo: [false, false], tHilang: [0, 0], tak: [{}, {}], repLama: 0, ikut: [false, false], mulai: M.waktu }; document.body.classList.add('set'); kartu.forEach(c => { c.garis.style.bottom = 70 * pembaca[0].longgar * (id === 'rdl' ? 0.86 : 1) + '%'; });
    const g = PL.GERAKAN[id], rep = () => PL.fase(g, PL.keadaan.w).ulangan;
    await sampai(() => { const r = rep(); aba(k, r, n); return r >= n || M.lewati; });
    k.usai = true; await hembus(g); if (!M.lewati) { pilih('rehat'); await sampai(() => aktif().every(p => pembaca[p.i].n >= n || !pembaca[p.i].bergerak && M.waktu - pembaca[p.i].tHitung2 > 1.2) || M.lewati, 4); }
    M.lewati = false; const orang = [0, 1].filter(i => k.ikut[i]).map(i => ({ i, n: min(n, pembaca[i].n), separuh: pembaca[i].separuh, tempo: k.tempo[i], tak: k.tak[i], puncak: pembaca[i].puncakSemua.slice(), lama: pembaca[i].lama.slice() }));
    M.hasil.push({ id, target: n, orang, maju: k.f }); M.catatan.push(`${g.nama}: ` + (orang.map(o => `P${o.i + 1} ${o.n}/${n}+${o.separuh}½${o.tempo ? ' (ikut tempo)' : ''} [${o.puncak.join(' ')}] ${o.lama.join(' ')} dtk${Object.entries(o.tak).filter(x => x[1] > 2).map(([a, b]) => `, ${b.toFixed(0)} dtk "${a}"`).join('')}`).join('; ') || 'tanpa kamera'));
    M.kerja = null; document.body.classList.remove('set'); pembaca.forEach(s => s.pilih(null)); const kata = kataUsai && kataUsai(); if (kata) S.sela(kata); else if (kata !== false && random() < 0.6) S.sela(pilihAcak(['G-7', 'G-8', 'G-10']));
  }
  // aba-aba menurut ulangan pelatih. Per set hanya satu petunjuk teknik + satu penyemangat, supaya pelatih tidak cerewet.
  function aba(k, r, n) {
    const sekali = (nama, ids) => { if (!k.ucapan[nama] && S.sela(pilihAcak(ids))) k.ucapan[nama] = true; };
    const kapan = k.kapan = k.kapan || pilihAcak(['tengah', 'dua', 'akhir']);
    // petunjuk teknik urutannya tetap: set pertama T-…-1, set kedua T-…-2; ditunggu sampai repetisi ketiga kalau masih ada yang bicara
    if (!k.ucapan.teknik && (r === 1 || r === 2)) sekali('teknik', [`T-${k.id}-${k.petunjuk}`]); else if (kapan === 'tengah' && r === floor(n / 2)) sekali('tengah', ['G-1', 'G-2', 'G-11', 'G-12']); else if (kapan === 'dua' && n > 4 && r === n - 2) sekali('dua', ['G-3', 'G-4']); else if (kapan === 'akhir' && r === n - 1) sekali('akhir', ['G-5', 'G-6']);
  }
  function nilai(dt) {
    const k = M.kerja, g = k && PL.GERAKAN[k.id], fp = k && (k.usai ? k.n : min(k.n, PL.fase(g, PL.keadaan.w).ulangan + PL.fase(g, PL.keadaan.w).maju * 0.25)); let jumlahF = 0, orang = aktif();
    for (const p of M.tanpaKamera ? [] : G.pemain) {
      const s = pembaca[p.i], h = s.maju(p, M.waktu, dt); if (!k || !p.ikut) continue; if (s.pesan) k.tak[p.i][s.pesan] = (k.tak[p.i][s.pesan] || 0) + dt; const c = kartu[p.i]; k.ikut[p.i] = true; if (s.tHitung2 == null || s.bergerak || h) s.tHitung2 = M.waktu;
      if (h) {
        k.tDiam = M.waktu; PL.riakPanggung(p.i); const lama = s.lama[s.lama.length - 1]; k.cepat = lama < 0.85 ? k.cepat + 1 : 0;
        if (h === 'penuh' && s.n <= k.n) { S.bunyi.penuh(s.n, p.i); k.separuh = 0; k.tempo[p.i] = false; c.sampai = M.waktu + 0.5; alirkan(p.i); }
        else if (h === 'separuh') { alirkan(p.i); S.bunyi.separuh(); k.separuh++; c.teks = 'Hampir, tambah sedikit lagi'; c.sampaiTeks = M.waktu + 2.5; }
        if (k.separuh >= 2 && M.waktu > k.tSaran && S.sela(pilihAcak(['K-SEPARUH-1', 'K-SEPARUH-2']))) { k.separuh = 0; k.tSaran = M.waktu + 15; }
        if (k.cepat >= 2 && M.waktu > k.tSaran && S.sela(pilihAcak(['K-CEPAT-1', 'K-CEPAT-2']))) { k.cepat = 0; k.tSaran = M.waktu + 15; }
      } else if (s.bergerak) k.tDiam = M.waktu;
      k.tHilang[p.i] = p.terlihat && !/belum terlihat|kaki terlihat/i.test(s.pesan) ? 0 : k.tHilang[p.i] + dt; if (k.tHilang[p.i] > 3 && orang.some(x => x.terlihat) && M.waktu > k.tSaran && S.sela(p.terlihat ? 'G-TAK-TERLIHAT-1' : 'G-TAK-TERLIHAT-2')) k.tSaran = M.waktu + 15;
      // gerakan yang tidak terbaca sama sekali: pulau naik mengikuti tempo pelatih, supaya pemain tidak merasa gagal
      if (fp >= 4 && !s.n && !s.separuh) k.tempo[p.i] = true;
      jumlahF += k.tempo[p.i] ? fp / k.n : min(1, (s.n + 0.5 * s.separuh) / k.n);
      c.isi.style.height = min(100, s.u * 100).toFixed(0) + '%'; const angka = String(min(k.n, s.n)); if (c.n.textContent !== angka) c.n.textContent = angka; if (c.dari.textContent !== '/' + k.n) c.dari.textContent = '/' + k.n; c.e.classList.toggle('kena', M.waktu < (c.sampai || 0)); const sp = `Pemain ${p.i + 1}` + (s.separuh ? ` · ${s.separuh} separuh` : ''); if (c.siapa.textContent !== sp) c.siapa.textContent = sp;
      const t = s.pesan || (M.waktu < (c.sampaiTeks || 0) ? c.teks : s.n >= k.n ? 'Selesai!' : k.tempo[p.i] ? 'Ikuti tempo pelatih' : ''); if (c.ket.textContent !== t) c.ket.textContent = t;
      if (/menyerong/.test(s.pesan) && !k.ucapan.serong && M.waktu - k.mulai > 8 && S.sela('K-SERONG-1')) k.ucapan.serong = true;
    }
    if (!k) return; const rp = floor(fp + 0.001); if (rp > k.repLama && !k.usai || k.usai && k.repLama < k.n) { k.repLama = k.usai ? k.n : rp; if (M.tanpaKamera) alirkan(k.repLama % 2, true); else G.pemain.forEach(p => { if (p.ikut && k.tempo[p.i]) alirkan(p.i); }); }
    if (orang.length && !k.usai && M.waktu - k.tDiam > 10 && !k.ucapan.diam && orang.every(p => p.terlihat && pembaca[p.i].n < k.n && !k.tempo[p.i]) && S.sela(pilihAcak(['K-DIAM-1', 'K-DIAM-2']))) k.ucapan.diam = true;
    k.f = max(k.f, M.tanpaKamera ? fp / k.n : orang.length ? jumlahF / orang.length : 0); k.pasang(k.f);
  }

  // ---------- Bagian-bagian sesi ----------
  const bagian = (t, langit) => { M.bagian = t; if (langit != null) M.langit = langit; };
  // ---------- Pemain pergi, atau kembali dari jeda: cari posisi → hitung mundur → lanjut dari awal repetisi yang terpotong ----------
  // Selama M.tahan terisi, jam permainan (M.waktu) berhenti, tetapi pelatih tetap hidup: berdiri menunggu, bukan membeku.
  let simpan = null, tTahan = 0, tSiap = 0, tPergi = 0, tUcap = 0;
  const siap = n => { const a = aktif(); return a.length >= n && a.every(p => pembaca[p.i].acuan && p.utuh); };
  function tampilCari(b) { if (document.body.classList.contains('cari') === b) return; document.body.classList.toggle('cari', b); const c = $('#kam'); c.width = b ? 640 : 320; c.height = b ? 480 : 240; }
  function mulaiTahan(cara, pergi) {
    const st = PL.keadaan;
    if (!simpan) { const g = PL.GERAKAN[st.gerak]; simpan = { gerak: st.gerak, w: g.rehat || g.bicara || g.alat || M.hitung ? st.w : st.w - st.w % PL.fase(g, st.w).total, id: pembaca.map(s => s.id), kerja: !!M.kerja }; if (S.sekarang) { M.putus = true; S.diam(); } }
    lepasTunggu(); st.gerak = 'rehat'; st.w = 0; if (cara === 'hitung' && simpan.kerja) { st.gerak = simpan.gerak; st.w = simpan.w; st.henti = true; } pembaca.forEach(s => { Object.assign(s, { id: null, u: 0, puncak: 0, bergerak: false }); if (cara === 'cari') s.lupakan(); }); kartu.forEach(c => { c.ket.textContent = ''; c.isi.style.height = 0; }); M.tahan = cara; M.hitungTahan = null; tTahan = tSiap = tPergi = 0; tUcap = 12; tampilCari(cara === 'cari');
    if (pergi) S.ucap('G-JEDA-1'); else if (cara === 'hitung') S.sela('K-LANJUT-1');
  }
  function batalTahan() { M.tahan = M.teksTahan = M.hitungTahan = null; lepasTunggu(); simpan = null; tPergi = 0; tampilCari(false); }
  function majuTahan(dt) {
    tTahan += dt; aktif().forEach(p => pembaca[p.i].maju(p, M.waktu, dt)); const adaOrang = M.tanpaKamera || aktif().some(p => p.terlihat); if (adaOrang) M.abaikanPergi = false;
    if (M.tahan === 'cari') {
      M.teksTahan = [adaOrang ? 'Berdiri tegak, seluruh badan terlihat' : 'Permainan menunggumu', adaOrang ? '' : 'Kembali ke depan kamera untuk melanjutkan', 0]; tSiap = siap(1) ? tSiap + dt : 0;
      if (adaOrang && tTahan > tUcap && S.sela('G-TAK-TERLIHAT-1')) tUcap = tTahan + 20;
      if (M.lewati) M.abaikanPergi = true; if (tSiap > 0.6 || M.lewati) { M.lewati = false; aktif().forEach(p => G.kalibrasi(p)); mulaiTahan('hitung'); } return;
    }
    const lama = simpan.kerja ? 5 : 3, s = max(0, ceil(lama - tTahan)); if (s !== M.sTahan) { M.sTahan = s; if (s > 0 && s <= 3) S.bunyi.hitung(); }
    M.teksTahan = null; M.hitungTahan = { judul: simpan.kerja ? 'Ambil posisi lagi' : 'Kita lanjut', s, maju: tTahan / lama, ket: '' }; if (simpan.kerja) tungguNapas(PL.GERAKAN[simpan.gerak], min(0.999, tTahan / lama)); tPergi = adaOrang || M.abaikanPergi ? 0 : tPergi + dt; if (tPergi > 1.5) return mulaiTahan('cari');
    if (tTahan >= lama) { PL.keadaan.gerak = simpan.gerak; PL.keadaan.w = simpan.w; pembaca.forEach((p, i) => { p.id = simpan.id[i]; }); if (M.kerja) { M.kerja.tDiam = M.waktu; S.bunyi.mulai(); M.aba = M.waktu + LAMA_ABA; } batalTahan(); }
  }
  // saat istirahat pemain boleh pergi minum: waktu istirahat tetap berjalan, dan permainan baru menunggu ketika set berikutnya mau mulai
  function cekPergi(dt) {
    if (M.tanpaKamera || M.awalCari || M.istirahat || M.pandang) { tPergi = 0; return; } if (aktif().some(p => p.terlihat)) { tPergi = 0; M.abaikanPergi = false; } else if (!M.abaikanPergi) tPergi += dt;
    if (tPergi > 4) mulaiTahan('cari', true);
  }
  async function obrol(ids, dtk) {   // pelatih berbicara selama paling sedikit dtk detik; sisanya diam beristirahat
    await sampai(() => !S.sekarang, 4); const akhir = M.waktu + dtk; pilih('bicara'); M.istirahat = dtk >= 20 ? { akhir, dtk } : null; for (const id of ids) { await ucap(id); if (M.lewati) break; }
    if (M.waktu < akhir - 1.5 && !M.lewati) { pilih('rehat'); await sampai(() => M.lewati, akhir - M.waktu); } S.diam(); M.lewati = false; M.istirahat = null;
  }
  // ---------- Obrolan istirahat: diisi sampai waktunya hampir habis, dan memilih yang paling lama tidak terdengar ----------
  const KUNCI_O = 'jayaverse-dumbbell-obrolan'; let riwayatO = []; try { riwayatO = JSON.parse(localStorage.getItem(KUNCI_O)) || []; } catch (e) { /* mode privat */ }
  const jam = () => new Date().getHours(), hari = () => new Date().getDay(), lalu = () => { const x = M.sesiLalu; return x ? (Date.now() - x.tgl) / 864e5 : null; };
  const SYARAT = { pagi: () => jam() >= 4 && jam() < 11, siang: () => jam() >= 11 && jam() < 15, sore: () => jam() >= 15 && jam() < 18, malam: () => jam() >= 18 || jam() < 4, senin: () => hari() === 1, jumat: () => hari() === 5, akhirpekan: () => hari() % 6 === 0,
    berdua: () => aktif().length > 1, sendiri: () => aktif().length === 1, pertama: () => !M.sesiLalu, lagi: () => !!M.sesiLalu, lama: () => lalu() > 10, kemarin: () => lalu() != null && lalu() < 1.6, penuh: () => { const h = M.hasil[M.hasil.length - 1]; return !!h && h.orang.length > 0 && h.orang.every(o => o.n >= h.target); },
    awal: () => M.kini === 0, kristal: () => tumbuh() > 1, sesi2: () => M.kini === 1, sesi3: () => M.kini === 2,
    pulau1: () => M.kini === 0 && M.putaran === 0, pulau2: () => M.kini === 1 && M.putaran === 0, pulau3: () => M.kini === 2 && M.putaran === 0 };
  // jenis: nyambung = tentang gerakan barusan atau tahap sesi, tanya = mengajak pemain menjawab, bebas = lainnya
  // TUTUP: reaksi kedua pelatih sesudah kalimat terakhir sebuah obrolan (gestur.js), mis. Sekar geleng-geleng sambil Damar tertawa
  const { GESTUR, TUTUP } = PL, LAMA_TUTUP = 1.9;
  const JEDA = Object.fromEntries(window.NASKAH.baris.filter(b => b.jeda).map(b => [b.id, b.jeda])), lamaObrol = ids => ids.reduce((a, id) => a + S.lama(id) + 0.35 + (JEDA[id] || 0) + (TUTUP[id] ? LAMA_TUTUP : 0), 0), jenisObrol = o => /usai-|sesi\d/.test(o.syarat || '') ? 'nyambung' : o.baris.some(id => JEDA[id]) ? 'tanya' : 'bebas';
  // cerita pulau (C1..C6) "sekali dengar": didahulukan sampai pernah diputar (dicatat walau sesinya tidak selesai), sesudah itu ikut antrean biasa
  const idCerita = () => 'cerita-' + M.kini + '-' + M.putaran, BARU_SAJA = { santai: 10, bugar: 6 };   // sebanyak inilah obrolan terakhir sebelum sesi ini yang dihindari, kira-kira isi satu sesi (hasil simulasi: pengulangan sekitar 1%)
  function pilihObrol(sisa, sudahJenis) {
    const cerita = ceritaKini(), semua = [...window.NASKAH.obrolan, { id: idCerita(), baris: cerita, khusus: true }];
    let bisa = semua.filter(o => (o.rekaman || o.khusus) && !M.sudahO.has(o.id) && (!o.syarat || o.syarat.split(' ').every(s => s.startsWith('usai-') ? M.hasil.slice(-2).some(h => h.id === s.slice(5) && h.maju > 0.3) : SYARAT[s]())) && lamaObrol(o.baris) + (o.hening || 0) <= sisa).map(o => ({ o, k: riwayatO.lastIndexOf(o.id) })).sort((a, b) => a.k - b.k);
    // yang terdengar di sesi sebelumnya dihindari; kalau hanya itu yang ada, sisa waktu yang pendek diisi gerakan saja
    const segar = bisa.filter(x => !M.baruO.has(x.o.id)); if (segar.length || sisa < 14) bisa = segar; if (!bisa.length) return null;
    if (sisa >= 14 && bisa.some(x => !x.o.pendek)) bisa = bisa.filter(x => !x.o.pendek);   // omongan pendek disimpan untuk sisa waktu
    // menjelang habis waktu, dahulukan yang panjangnya paling pas dengan sisa waktu
    if (sisa < 24) { const p = x => lamaObrol(x.o.baris), batas = max(...bisa.map(p)) - 4; bisa = bisa.filter(x => p(x) >= batas); }
    // peluang: 40% nyambung, 25% tanya, sisanya bebas; nyambung dan tanya paling banyak satu per istirahat
    const grup = j => sudahJenis.has(j) ? [] : bisa.filter(x => jenisObrol(x.o) === j), sebagian = a => a[floor(random() * ceil(a.length / 2))].o, bebas = bisa.filter(x => jenisObrol(x.o) === 'bebas'), nyambung = grup('nyambung'), tanya = grup('tanya'), u = random();
    if (nyambung.length && u < 0.4) return sebagian(nyambung); if (tanya.length && u > 0.75) return sebagian(tanya); if (!bebas.length) return nyambung.length ? sebagian(nyambung) : tanya.length ? sebagian(tanya) : null;
    const belum = bebas.filter(x => x.k < 0), muda = belum.length ? belum : bebas.slice(0, max(4, ceil(bebas.length / 3))), khas = muda.filter(x => x.o.syarat || x.o.khusus), dari = khas.length && random() < 0.45 ? khas : muda; return dari[floor(random() * dari.length)].o;   // yang cocok dengan keadaan sekarang lebih sering terpilih
  }
  const catatObrol = id => { M.sudahO.add(id); riwayatO = [...riwayatO.filter(x => x !== id), id]; if (!K.tiruan) try { localStorage.setItem(KUNCI_O, JSON.stringify(riwayatO)); } catch (e) { /* mode privat */ } };
  // ---------- Berpindah tempat dan gerakan penyambung antarobrolan: badan tidak pernah berhenti; diam sungguhan hanya di obrolan "tumben" ----------
  // geseran dari tempat latihan: x mendekat ke rekan, z mendekat ke kamera (melewati dumbbell di lantai)
  const TEMPAT = [[[0.36, 0.22], [0.32, 0.20]], [[0.16, 0.28], [0.42, 0.22]], [[0.46, 0.24], [0.18, 0.22]], [[0.26, 0.32], [0.30, 0.24]], [[0.12, 0.24], [0.20, 0.30]]], SELA = ['usap', 'lemas', 'regang', 'leher', 'kibas', 'santai', 'tengok'], LAMA_REGANG = 3.2; let tempatLama = -1, selaLama = [];   // meregang hanya kalau waktunya cukup sampai tangannya turun lagi
  function pindah() {   // tidak berangkat serempak
    let k; do k = floor(random() * TEMPAT.length); while (k === tempatLama); tempatLama = k; const T = PL.tempat = [...(PL.tempat || [null, null])], dulu = random() < 0.5 ? 0 : 1;
    [0, 1].forEach(i => nanti(i === dulu ? 0 : 0.35 + random() * 0.7, () => { if (PL.tempat === T) T[i] = { x: TEMPAT[k][i][0], z: TEMPAT[k][i][1] }; }));
  }
  async function sela(d) {
    const akhir = M.waktu + d; pilih('bicara'); try { while (!M.lewati && akhir - M.waktu > 0.1) { const s = akhir - M.waktu, boleh = SELA.filter(x => !selaLama.includes(x) && (x !== 'regang' || s >= LAMA_REGANG)), a = pilihAcak(boleh), b = pilihAcak(boleh.filter(x => x !== a)); M.sela = selaLama = [a, b]; await sampai(() => M.lewati, s < 4.5 ? s : a === 'regang' || b === 'regang' ? LAMA_REGANG : 2.4 + random() * 1.4); } } finally { M.sela = null; }
  }
  async function istirahat(dtk, penutup) {
    await sampai(() => !S.sekarang, 4); const akhir = M.waktu + dtk; M.istirahat = { akhir, dtk }; await gantiAlat('taruh'); const sisa = () => akhir - M.waktu, habis = lamaObrol(penutup) + 3.5; M.istirahat = { akhir, dtk }; pilih('bicara'); const pertama = !riwayatO.includes(idCerita()); let diam = 0, topik = 0; const sudahJenis = new Set();
    const bicara = async ids => { pilih('bicara'); for (const id of ids) { if (M.lewati) return; await ucap(id); if (JEDA[id] && !M.lewati) { M.giliranmu = true; try { await sampai(() => M.lewati, JEDA[id]); } finally { M.giliranmu = false; } }
      if (TUTUP[id] && !M.lewati) { PL.tawa = LAMA_TUTUP; M.tutup = TUTUP[id]; S.tawa(M.tutup); try { await sampai(() => M.lewati, LAMA_TUTUP); } finally { M.tutup = null; PL.tawa = 0; } } } };
    pindah(); if (pertama) { catatObrol(idCerita()); await bicara(ceritaKini()); } else await bicara([pilihAcak(['R-1', 'R-2', 'R-3', 'R-4'])]); if (M.kini === 1 && !M.putaran) await bicara([pilihAcak(['W-1', 'W-2'])]);   // istirahat ini jatuh di sekitar pertengahan sesi
    // diam dulu sebelum "Tumben diem, Mar.": Damar mengatur napas, Sekar melirik menjelang menegur. `diam` barusan ikut dihitung
    const hening = async d => { pilih('bicara'); try { M.hening = ['simak', 'lemas']; await sampai(() => M.lewati, max(0, d - 1.4)); M.hening = ['lirik', 'lemas']; await sampai(() => M.lewati, min(1.4, d)); } finally { M.hening = null; } };
    while (!M.lewati && sisa() > habis + 5) { diam = random() < 0.3 ? 3.3 : 1.4 + random() * 1.2; if (++topik % 2 === 0) pindah(); await sela(diam); const o = M.lewati ? null : pilihObrol(sisa() - habis, sudahJenis); if (!o) break; sudahJenis.add(jenisObrol(o)); catatObrol(o.id); if (o.hening) await hening(o.hening - diam); await bicara(o.baris); }
    if (sisa() > habis + 6) { await sela(sisa() - habis - 3); } PL.tempat = null; await sela(sisa() - habis); await bicara(penutup.slice(0, -1)); if (!M.lewati) await Promise.all([ucap(penutup[penutup.length - 1]), gantiAlat('ambil')]); PL.alat = 'tangan'; if (!M.lewati && sisa() > 0.3) { pilih('rehat'); await sampai(() => M.lewati, sisa()); }
    PL.tempat = M.sela = null; S.diam(); M.lewati = false; M.istirahat = null;
  }
  // ---------- Gerbang: kalibrasi awal dipandu Kak Anti. Gambar kamera ada di dalam gerbang; makin pas posisinya, makin terang ----------
  // Sambutan hanya untuk pemain baru dan diucapkan sambil posisi dibaca, supaya tidak menambah waktu (keputusan pemilik).
  const gb = $('#gerbang'), anti = p => { $('#anti').className = p; }, judulBesar = () => { const e = $('#judulBesar'); e.classList.remove('tampil'); void e.offsetWidth; e.classList.add('tampil'); };
  new Image().src = 'gambar/kak-anti.webp';
  function gerbang(b) {
    if (gb.hidden !== b) return; gb.hidden = !b; gb.classList.remove('buka'); M.terang = 0; const dua = b && K.jumlah > 1; gb.classList.toggle('dua', dua); document.body.classList.toggle('dua', dua); document.body.classList.toggle('gerbang', b);
    if (b) { gb.querySelector('.busur').append($('#kam')); gb.append($('#status')); } else $('.kanan').prepend($('#kam'), $('#status'));
  }
  // keluar lagi dari gerbang di akhir sesi: latar layar hasil (permintaan pemilik 29-12-2026). Pelatih melambai di dalamnya, lalu bergerak santai; tanpa gambar kamera
  function pulang(b, tamat) {
    document.body.classList.toggle('pulang', b); gb.classList.toggle('pulang', b); gb.hidden = !b; M.pulang = b ? { t: 0, ganti: 5 } : null; PL.isyarat = PL.keadaan.fokus = null; PL.sela = false; if (!b) return;
    gb.classList.remove('buka', 'dua'); gb.style.setProperty('--t', 0.85); anti(tamat ? 'jempol' : 'lambai'); PL.giliran = -1; PL.arahBicara = 'P'; PL.pilihGerak('bicara'); PL.isyarat = ['sapa', 'sapa'];
  }
  function majuPulang(dt) {
    const p = M.pulang; if (!p) return; PL.keadaan.fokus = { x: 0, y: 1.45, zum: 0.60 }; if ((p.t += dt) < p.ganti) return;
    p.ganti = p.t + LAMA_REGANG + random() * 2.5; PL.sela = true; PL.isyarat = random() < 0.2 ? ['sapa', 'sapa'] : [0, 1].map(() => pilihAcak(['santai', 'lemas', 'tengok', 'usap', 'regang', 'kibas']));
  }
  async function lewatGerbang() {
    M.awalCari = true; tampilCari(true); gerbang(true); anti('lambai');
    // gerbang menunggu sambutan selesai; panduan posisi hanya kalau memang belum pas
    let t = 0, sambut = M.cerita, ulang = M.waktu + (M.cerita ? 0 : 2.5), nomor = 0; const PANDU = K.jumlah > 1 ? ['A-00-KALIBRASI-DUO', 'A-00-KALIBRASI-1', 'G-TAK-TERLIHAT-1'] : ['A-00-KALIBRASI-1', 'G-TAK-TERLIHAT-1'];
    if (sambut) ucap('A-00-SAMBUT-1').then(() => { sambut = false; ulang = M.waktu + 0.3; }, () => {});
    await sampai(() => {
      const pas = siap(K.jumlah), a = aktif(); t = pas ? t + M.dt : 0; const nilai = p => !p.terlihat ? 0 : !p.utuh ? 0.25 : pembaca[p.i].acuan ? 1 : 0.5 + 0.4 * min(1, pembaca[p.i].tTegak / 1.2);
      const mau = a.length ? a.reduce((x, p) => x + nilai(p), 0) / max(a.length, K.jumlah) : 0; M.terang += (mau - M.terang) * min(1, M.dt * 5); gb.style.setProperty('--t', M.terang.toFixed(3));
      if (!pas && !sambut && M.waktu > ulang && S.sela(PANDU[nomor % PANDU.length])) { anti('bicara'); nomor++; ulang = M.waktu + 18; }
      return t > 0.6 && !sambut || M.lewati;
    });
    const dilewati = M.lewati; M.lewati = false; aktif().forEach(p => G.kalibrasi(p)); gb.style.setProperty('--t', 1); anti('jempol');
    const buka = async () => { if (!dilewati) await sampai(() => M.lewati, 3); gb.classList.add('buka'); judulBesar(); await tunggu(1.25); };
    await Promise.all([dilewati ? null : ucap('A-00-KALIBRASI-OK'), buka()]); M.lewati = false; M.awalCari = false; gerbang(false); tampilCari(false);
  }
  // ?rekam (uji/rekam-video.cjs): video latihan tanpa kamera tetap dibuka lewat gerbang; yang terlihat di lubangnya dunia, bukan kamera
  async function gerbangRekam() {
    let t = 0; const kecil = () => { PL.keadaan.fokus = { x: 0, y: 1.45, zum: 0.60 }; t += M.dt; gb.style.setProperty('--t', min(1, t / 5.5).toFixed(3)); }; gerbang(true); $('#kam').hidden = $('#status').hidden = true; M.pulangRekam = kecil; anti('lambai'); PL.isyarat = null;
    await tunggu(0.8); await ucap(q.get('sambut') || 'A-00-SAMBUT-1'); anti('jempol'); await tunggu(0.9);
    gb.classList.add('buka'); judulBesar(); M.pulangRekam = null; PL.keadaan.fokus = null; await tunggu(1.35); gerbang(false);
  }
  async function sapaan() {
    bagian('', 0); PL.tanpaAlat = true; pilih('bicara'); S.musik('tenang');
    if (!M.tanpaKamera) await lewatGerbang(); else if (q.has('rekam')) await gerbangRekam(); else judulBesar();
    M.pulau[0].tampil = true; document.body.classList.add('pembuka'); await obrol(M.cerita ? ['B-SEKAR-1', 'B-DAMAR-1', 'B-SEKAR-3', 'B-DAMAR-4', 'B-SEKAR-2', 'B-DAMAR-2', 'B-DAMAR-3'] : [pilihAcak(['B-LAGI-1', 'B-LAGI-2', 'B-LAGI-3'])], 1); M.pulauAktif = null; document.body.classList.remove('pembuka');
  }
  // kamera mundur dan panel disingkirkan supaya pulau-pulau terlihat utuh
  const pandang = b => { M.pandang = b; document.body.classList.toggle('pandang', b); };
  // gerakan tanpa hitungan (pemanasan, pendinginan): selalu berakhir di ujung gerakan, dan tarik napas dulu bila dimulai dengan membuang napas
  const contoh = async (id, detik, ucapan) => {
    pilih(id); if (ucapan[0]) S.sela(ucapan[0]); const g = PL.GERAKAN[id], st = PL.keadaan, T = PL.fase(g, 0).total, pra = buangDulu(g) ? 2 : 0.6, n = max(1, Math.round(detik / T)), lama = pra + n * T, m = M.waktu; let k = 1; M.batasUlang = n;
    try { await sampai(() => { const t = M.waktu - m; if (t < pra) { st.henti = true; st.w = 0; napasTunggu(buangDulu(g) ? 'tarik napas' : '', t / pra); } else if (st.henti) { st.w = 0; lepasTunggu(); } if (ucapan[k] && t > lama * 0.45 && S.sela(ucapan[k])) k++; return M.lewati; }, lama); } finally { lepasTunggu(); } await hembus(g); M.lewati = false;
  };
  async function pemanasan() {
    PL.tanpaAlat = true; bagian('Pemanasan', 0.04); await obrol(['H-MULAI-1'], 1); const L = pilihAcak(['BAHU', 'SQUAT', 'ENGSEL']), kata = x => L === x ? [`H-${x}-1`, `H-${x}-2`] : [`H-${x}-1`];   // satu candaan saja per pemanasan
    await contoh('putarBahu', 24, kata('BAHU')); await contoh('bukaDada', 25, ['H-DADA-1']); await contoh('squatRingan', 32, kata('SQUAT')); await contoh('engsel', 32, kata('ENGSEL')); bagian(''); const mulai = M.waktu; await Promise.all([ucap('H-SELESAI-1'), gantiAlat('ambil')]); PL.alat = 'tangan'; await obrol([], max(0, 9 - (M.waktu - mulai))); PL.tanpaAlat = false; await obrol(['I1-BUKA-1', 'I1-BUKA-2'], 1);
  }
  async function pulau(i) {
    const P = PULAU[i], p = pulauDi(i), T = TINGKAT[M.tingkat]; PL.tanpaAlat = false; M.pulauAktif = p; M.kini = M.label = i; p.tampil = true; S.musik('latihan', i); let dasar = 0;
    for (let r = 0; r < 2; r++) {
      bagian(`${P.nama} · putaran ${r + 1} dari 2`, 0.10 + i * 0.24 + r * 0.12);
      M.putaran = r;
      for (const id of P.gerak) { const d0 = dasar, terakhir = r === 1 && id === P.gerak[1]; await set(id, M.n || T.n, f => { p.naik = max(p.naik, d0 + 0.25 * f); }, GANTI, () => { const b = floor(p.naik * 4 + 0.06) - 1; return terakhir ? false : b >= 0 && b > floor(d0 * 4 + 0.06) - 1 ? `J-${i}-${b}` : null; }); dasar = p.naik; }
      if (r === 1) { if (p.naik < 0.98) { alirkan(0, true); alirkan(1, true); } p.naik = 1; S.sela(`J-${i}-3`); const t0 = M.waktu; await gantiAlat('taruh'); pilih('bicara'); await sampai(() => M.lewati, max(0, 4.5 - (M.waktu - t0))); M.lewati = false; p.selesai = true; p.nyala = 1;   // yang belum tumbuh dilengkapi pelatih, jadi pulau selalu selesai
        S.bunyi.pulau(); PL.percik(p, 60); if (M.pulau[i + 1]) sampai(() => false, 5).then(() => { M.pulau[i + 1].tampil = true; M.label = i + 1; }).catch(() => {}); }
      bagian('Istirahat'); await istirahat(T.istirahat - GANTI - (r ? 4 : 0), r === 0 ? [pilihAcak(['R-SIAP-1', 'R-SIAP-2'])] : i < 2 ? [`I${i + 2}-BUKA-1`, `I${i + 2}-BUKA-2`] : ['C6-2', 'C6-3']);
    }
    M.pulauAktif = null; M.label = null;
  }
  async function jembatan() { PL.tanpaAlat = false; M.label = 'jembatan'; bagian('Jembatan cahaya', 0.80); S.musik('latihan'); await set(TINGKAT[M.tingkat].penutup, M.n || 8, f => { M.jembatan = f; }); M.jembatan = 1; M.label = null; S.bunyi.pulau(); M.pulau.forEach(p => { p.nyala = 1; PL.percik(p, 30); }); }
  async function pendinginan() {
    bagian('Pendinginan', 1); S.musik('tenang'); M.terangkat = true; pandang(true); PL.tengadah = true; pilih('bicara'); try { await sampai(() => M.lewati, 2.6); await obrol(['N-JEMBATAN-1'], 6.5); } finally { PL.tengadah = false; } pandang(false);   // pulau naik melewati kepala pelatih, kamera mundur, baru kalimatnya diucapkan
    const mulai = M.waktu; await Promise.all([ucap('N-MULAI-1'), gantiAlat('taruh')]); PL.alat = 'lantai'; await obrol([], max(0, 6 - (M.waktu - mulai))); PL.tanpaAlat = true; await contoh('regangSamping', 27.2, ['N-SAMPING-1']); await contoh('regangBahu', 26.4, ['N-BAHU-1']); await contoh('regangKaki', 24.6, ['N-KAKI-1']); await contoh('napasDalam', 26.4, ['N-NAPAS-1']); pandang(true); await obrol(['N-AKHIR-1', 'N-AKHIR-2'], 13); pandang(false);
  }
  const URUT = [['sapaan', sapaan], ['pemanasan', pemanasan], ['1', () => pulau(0)], ['2', () => pulau(1)], ['3', () => pulau(2)], ['jembatan', jembatan], ['pendinginan', pendinginan]];
  // ---------- Kemajuan sesi: rencana lama tiap bagian (dtk) + sudah sampai mana. Bagian yang dilewati dianggap selesai. ----------
  function rencana() {
    const T = TINGKAT[M.tingkat], lamaSet = (id, n) => { const g = PL.GERAKAN[id]; return GANTI + n * PL.fase(g, 0).total + (PL.napasUjung(g).startsWith('tarik') ? 1.8 : 0) + 1; };
    const bagian = [(M.tanpaKamera ? 0 : M.cerita ? 12 : 9) + (M.cerita ? 34 : 7), 136, ...PULAU.map(p => 2 * p.gerak.reduce((a, id) => a + lamaSet(id, M.n || T.n), 0) + 2 * (T.istirahat - GANTI) + 1), lamaSet(T.penutup, M.n || 8), 144]; return { bagian, total: bagian.reduce((a, b) => a + b, 0) };
  }
  function majuSesi() { const R = M.rencana, awal = R.bagian.slice(0, M.ke).reduce((a, b) => a + b, 0); return min(R.total, awal + min(R.bagian[M.ke], M.waktu - M.mulaiBagian)); }
  async function jalankan(dari) {
    const sesi = ++sesiKe, a = max(0, URUT.findIndex(u => u[0] === dari)); siapkanPulau(); PL.alat = a < 2 ? 'lantai' : 'tangan'; M.rencana = rencana(); M.ke = a; M.mulaiBagian = 0; $('#sesi').replaceChildren($('#sesi i'), ...M.rencana.bagian.slice(0, -1).map((_, i) => { const u = document.createElement('u'); u.style.left = M.rencana.bagian.slice(0, i + 1).reduce((x, y) => x + y, 0) / M.rencana.total * 100 + '%'; return u; })); for (let i = 0; i < 3; i++) if (a > i + 2) Object.assign(M.pulau[i], { naik: 1, hidup: 1, tampil: true, selesai: true, ada: 1 }, PULAU[i].akhir);  if (dari === 'pendinginan') M.jembatan = 1;
    try { for (const [nama, f] of URUT.slice(a, q.has('hanya') ? a + 1 : undefined)) { const t = M.waktu; M.ke = URUT.findIndex(u => u[0] === nama); M.mulaiBagian = t; await f(); M.catatan.push(`— ${nama}: ${(M.waktu - t).toFixed(0)} dtk`); } if (sesi === sesiKe) selesai(true); } catch (e) { if (e !== HENTI) throw e; }
  }

  // ---------- Mulai, jeda, selesai ----------
  async function mulai(tanpaKamera) {
    if (M.memuat) return; M.memuat = true; S.siapkan(); M.tanpaKamera = tanpaKamera; $('#salah').textContent = ''; const tombol = $('#mulaiKamera'), kabar = t => { tombol.textContent = t; };
    try { if (!tanpaKamera) { K.tiruan = +(q.get('tiruan') || 0); K.cara = q.get('deteksi') || K.cara; await K.nyalakan(M.jumlah, kabar); } } catch (e) { console.warn(e); K.matikan(); $('#salah').textContent = 'Kamera belum bisa dipakai. ' + K.galat(e) + ' Kamu juga bisa berlatih tanpa kamera.' + (e.message ? '\n' + e.message : ''); return; } finally { M.memuat = false; tombol.textContent = 'Mulai dengan kamera'; }
    try { if (!q.has('otomatis') && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen(); } catch (e) { /* boleh gagal */ }
    pembaca.forEach(s => { s.pilih(null); s.lupakan(); }); Object.assign(M, { main: true, jeda: false, hasil: [], baruO: new Set(riwayatO.slice(-BARU_SAJA[M.tingkat])), catatan: [], fps: [], det: [], waktu: 0, kerja: null, teks: null, istirahat: null, lewati: false, langit: 0, pulauAktif: null, awalCari: false, putus: false, abaikanPergi: false, terangkat: false, teksNapas: null, hitung: null, label: null, kini: 0, putaran: 0, sudahO: new Set(), sesiLalu: tamatLalu() }); PL.keadaan.saluran = null; batalTahan(); PL.keadaan.langit = 0; PL.keadaan.jeda = false;
    if (M.pulang) { pulang(false); PL.pilihGerak('rehat'); } gerbang(false); $('#awal').hidden = $('#hasil').hidden = true; document.body.classList.add('main'); document.body.classList.toggle('tanpaKamera', tanpaKamera); jalankan(q.get('mulai'));
  }
  function setJeda(b, langsung) {
    if (!M.main || M.jeda === b) return; if (b && S.sekarang && !S.sekarang.audio) M.putus = true;   // MP3 cukup dijeda lalu diteruskan; suara browser diulang
    M.jeda = PL.keadaan.jeda = b; S.jeda(b); $('#jeda').hidden = !b; if (b) { $('#lanjut').focus(); return; }
    // pemain menekan Spasi di laptop, jadi ia perlu waktu berjalan kembali; saat istirahat atau mencari posisi awal tidak perlu
    if (!langsung && !M.awalCari && !M.istirahat) mulaiTahan(M.tanpaKamera ? 'hitung' : 'cari');
  }
  // lama deteksi per bagian sesi + baterai: untuk mencari sebab laptop melambat (sesi pemilik 27-12-2026: 401 ms, biasanya ±100)
  let baterai = null; if (navigator.getBattery) navigator.getBattery().then(b => { baterai = b; }).catch(() => {});
  const kabarDeteksi = () => { const d = M.det, r = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(0) : '-', n = ceil(d.length / 4) || 1; return d.length ? `Deteksi ${K.jalur()}: ${[0, 1, 2, 3].map(i => r(d.slice(i * n, i * n + n))).join(' → ')} ms (tiap seperempat sesi), terakhir ${K.hz.toFixed(0)}/dtk.` + (baterai ? ` ${baterai.charging ? 'Listrik tercolok' : 'Memakai baterai'}, ${(baterai.level * 100).toFixed(0)}%.` : '') : ''; };
  const KUNCI = 'jayaverse-dumbbell', baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || []; } catch (e) { return []; } };
  // kapan terakhir tamat, juga tanpa kamera (riwayat repetisi hanya dicatat bila kamera dipakai)
  const tamatLalu = () => { let t = 0; try { t = +localStorage.getItem(KUNCI + '-tamat') || 0; } catch (e) { /* mode privat */ } const x = baca().filter(y => y.tamat).pop(); t = max(t, x ? x.tgl : 0); return t ? { tgl: t } : null; };
  function selesai(tamat) {
    if (tamat && !K.tiruan) try { localStorage.setItem(KUNCI + '-tamat', Date.now()); } catch (e) { /* mode privat */ }
    setJeda(false, true); batalTahan(); gerbang(false); M.awalCari = false; pandang(false); sesiKe++; batalkan(); S.diam(); S.musik(tamat ? 'penutup' : null); if (!M.tanpaKamera) K.matikan(); M.main = false; M.kerja = null; M.hitung = null; aturSaluran(); document.body.classList.remove('main', 'set', 'pembuka'); PL.tanpaAlat = true; PL.tempat = M.sela = null; PL.tengadah = false; M.pulauAktif = null; pulang(true, tamat);
    const siapa = [0, 1].filter(i => M.hasil.some(h => h.orang.some(o => o.i === i))), total = siapa.map(i => M.hasil.reduce((a, h) => a + (h.orang.find(o => o.i === i) || { n: 0 }).n, 0)), nama = [...new Set(M.hasil.map(h => h.id))];
    $('#judulHasil').textContent = tamat ? 'Langit terangkat' : 'Sampai di sini dulu'; const jadi = M.pulau.filter(p => p.selesai).length, semuaPenuh = tamat && siapa.length && M.hasil.every(h => h.orang.every(o => o.n >= h.target));
    $('#kataHasil').textContent = (jadi === 3 ? 'Ketiga pulau sudah melayang. ' : jadi ? `${jadi} pulau sudah melayang. ` : '') + (semuaPenuh ? 'Semua set penuh!' : tamat ? 'Latihanmu hari ini selesai.' : 'Tidak apa-apa. Datang lagi kapan pun kamu siap.');
    // anjuran jadwal dan naik tingkat; tidak ditampilkan kalau berhenti awal, supaya tidak terasa menegur
    const saran = tamat ? ['Latihan 2–3 kali seminggu sudah baik. Beri jeda minimal sehari di antaranya.', M.tingkat === 'bugar' ? 'Kalau semua repetisi terasa ringan dan gerakanmu tetap rapi, naikkan beban sedikit.' : 'Kalau semua repetisi terasa ringan dan gerakanmu tetap rapi, coba tingkat Bugar dengan beban yang sama.'] : [];
    $('#saran').hidden = !tamat; $('#saran').replaceChildren(...saran.map(t => { const li = document.createElement('li'); li.textContent = t; return li; }));
    const T = $('#tabelHasil'); T.replaceChildren(); T.hidden = !siapa.length; const br = (sel, tag) => { const r = T.insertRow(); sel.forEach(t => { const c = document.createElement(tag); c.textContent = t; r.appendChild(c); }); };
    br(['Gerakan', ...siapa.map(i => 'Pemain ' + (i + 1))], 'th'); nama.forEach(id => { const hs = M.hasil.filter(h => h.id === id); br([PL.GERAKAN[id].nama, ...siapa.map(i => { const o = hs.map(h => h.orang.find(x => x.i === i)).filter(Boolean); const sp = o.reduce((a, x) => a + x.separuh, 0); return o.length && o.every(x => x.tempo && !x.n) ? 'ikut tempo pelatih' : `${o.reduce((a, x) => a + x.n, 0)} dari ${hs.reduce((a, h) => a + h.target, 0)}` + (sp ? `, ${sp} separuh` : ''); })], 'td'); }); br(['Total repetisi penuh', ...total.map(String)], 'td');
    const lalu = baca().filter(x => x.tamat).pop(); $('#lalu').textContent = lalu && siapa.length ? `Latihan lengkap terakhir: ${new Date(lalu.tgl).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })}, tingkat ${lalu.tingkat === 'bugar' ? 'Bugar' : 'Santai'}, total ${lalu.total.join(' dan ')} repetisi.` : '';
    if (siapa.length && !K.tiruan) try { localStorage.setItem(KUNCI, JSON.stringify([...baca(), { tgl: Date.now(), tingkat: M.tingkat, tamat, total }].slice(-60))); } catch (e) { /* mode privat */ }
    const f = M.fps, a = f.length ? f.reduce((x, y) => x + y, 0) / f.length : 0; $('#catatan').textContent = [`Mengangkat Langit, ${M.tingkat}, ${M.tanpaKamera ? 'tanpa kamera' : K.jumlah + ' orang'}, ${(M.waktu / 60).toFixed(1)} menit. Gambar rata-rata ${a.toFixed(0)}/dtk, terendah ${f.length ? min(...f).toFixed(0) : '-'}; ${kabarDeteksi()} Suara Damar: ${S.namaSuara('D')}.`, ...M.catatan].join('\n'); $('#hasil').hidden = false;
  }

  // ---------- Setiap bingkai (dipanggil roh.js sebelum menggambar) ----------
  let tFps = 0;
  PL.tiapBingkai = (now, nyata) => {
    if (!M.pulau) { siapkanPulau(); PL.tokoh.forEach((t, i) => { t.x = PL.tokoh_x[i]; }); PL.keadaan.piksel = PIKSEL; PL.keadaan.ayun = 0.35; PL.keadaan.laju = LAJU; PL.keadaan.langit = 0.35; PL.pilihGerak('rehat'); PL.tanpaAlat = true; PL.alat = 'lantai'; }
    const dt = min(0.05, nyata) * LAJU; M.dtLayar = dt; if (!M.main) { if (!M.pulau.some(p => p.selesai)) { M.langit = 0.35; } majuPulau(dt); S.maju(dt); majuPulang(dt); return; }
    if (!M.tanpaKamera) { if (!M.jeda) K.maju(now, dt); K.gambar($('#kam').getContext('2d'), M.awalCari || M.tahan === 'cari'); } if (M.jeda) return;
    if (M.tahan) { majuTahan(dt); aturSaluran(); S.maju(dt); majuPulau(dt); layar(); return; } cekPergi(dt); if (M.tahan) return;
    M.dt = dt; M.waktu += dt; tFps += nyata; if (tFps > 2) { tFps = 0; M.fps.push(PL.keadaan.fps); if (!M.tanpaKamera) M.det.push(K.ms); }
    nilai(dt); aturSaluran(); S.maju(dt); aturBicara(dt); majuPulau(dt);
    const selesaiTunggu = menunggu.filter(m => m.syarat() || M.waktu >= m.habis); if (selesaiTunggu.length) { menunggu = menunggu.filter(m => !selesaiTunggu.includes(m)); selesaiTunggu.forEach(m => m.ya()); }
    layar();
  };
  // ---------- Gambar napas: paru-paru mengembang dan terisi saat menarik napas, mengempis saat membuang ----------
  const paru = { v: 0.15, t: 0, butir: Array.from({ length: 9 }, (_, i) => i / 9) };
  function gambarNapas(arah, maju, sisa) {
    const c = $('#paru').getContext('2d'), W = c.canvas.width, dt = M.dtLayar || 0.016, tarik = arah.startsWith('tarik'), buang = arah.startsWith('buang'), w = buang ? '#ff9d5c' : '#5cc8ff'; paru.t += dt; if (tarik || buang) paru.v += ((tarik ? 1 : 0.08) - paru.v) * min(1, dt * 3 / max(0.5, sisa + 0.35)); const v = paru.v;
    c.clearRect(0, 0, W, W); c.save(); c.translate(W / 2, W / 2); c.lineCap = c.lineJoin = 'round'; c.fillStyle = 'rgba(18,10,46,.72)'; c.beginPath(); c.arc(0, 0, 98, 0, 7); c.fill(); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.arc(0, 0, 94, 0, 7); c.stroke();
    if (tarik || buang) { c.strokeStyle = w; c.beginPath(); c.arc(0, 0, 94, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * maju); c.stroke(); }
    const k = 0.80 + 0.24 * v, lobus = s => { c.beginPath(); c.moveTo(s * 9, -18); c.bezierCurveTo(s * 20, -46, s * 40, -44, s * 52, -8); c.bezierCurveTo(s * 64, 24, s * 62, 52, s * 50, 55); c.bezierCurveTo(s * 34, 56, s * 12, 48, s * 10, 34); c.closePath(); };
    c.translate(0, 8); c.scale(k, k); for (const s of [-1, 1]) { lobus(s); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); c.save(); lobus(s); c.clip(); const g = c.createLinearGradient(0, 60, 0, -50); g.addColorStop(0, w); g.addColorStop(1, buang ? '#ffd9a8' : '#c8f1ff'); c.fillStyle = g; c.globalAlpha = 0.95; const y = 58 - 106 * v; c.beginPath(); c.moveTo(s * 70, 60); c.lineTo(0, 60); for (let i = 0; i <= 8; i++) c.lineTo(s * i * 8.8, y + 3 * Math.sin(i * 0.9 + paru.t * 4)); c.fill(); c.restore(); lobus(s); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -74); c.lineTo(0, -34); c.lineTo(-16, -16); c.moveTo(0, -34); c.lineTo(16, -16); c.stroke();
    // butir udara: masuk ke bawah saat menarik, keluar ke atas saat membuang
    if (tarik || buang) for (let i = 0; i < paru.butir.length; i++) { const m = paru.butir[i] = (paru.butir[i] + dt * 1.1) % 1, a = tarik ? m : 1 - m, s = i % 2 ? 1 : -1, y = -92 + 110 * a, x = a > 0.5 ? s * (a - 0.5) * 60 : s * (0.5 - a) * 22; c.globalAlpha = Math.sin(m * Math.PI); c.fillStyle = buang ? '#ffe2c2' : '#e6f9ff'; c.beginPath(); c.arc(x, y, 4.2, 0, 7); c.fill(); }
    c.restore();
  }
  // ---------- Siapa bicara kepada siapa: arah badan pelatih (roh-hidup.js) dan kamera yang mendekat pelan ke pembicaranya ----------
  let ucapLama = null, tPegang = 0, lamaU = 0;
  function aturBicara(dt) {
    if (M.pulangRekam) { M.pulangRekam(); PL.isyarat = ['simak', 'simak']; PL.arahBicara = 'P'; return; }
    const u = S.sekarang, st = PL.keadaan; PL.sela = !!M.sela && !u; PL.tenang = !!M.hening; PL.tawa = max(0, (PL.tawa || 0) - dt); PL.telatDengar = max(0, (PL.telatDengar || 0) - dt);
    // kalimat pembuka obrolan: pendengar baru menoleh dan menghadap setelah rekannya mulai bicara (usul pemilik)
    if (u && u !== ucapLama) { if (tPegang <= 0 && !M.tutup) PL.telatDengar = 0.55 + random() * 0.4; PL.nomorUcap = (PL.nomorUcap || 0) + 1; PL.arahBicara = u.ke; tPegang = 0.9; lamaU = 0; } ucapLama = u; lamaU += dt;
    // gestur mengikuti kalimatnya: "a>b" berurutan sepanjang kalimat, "a/b" = pembicara a, pendengar b
    if (u) { const [aku, dia] = (GESTUR[u.id] || '').split('/'), urut = aku.split('>'), siapa = PL.giliran, k = urut[min(urut.length - 1, floor(lamaU / max(0.8, S.lama(u.id)) * urut.length))]; PL.isyarat = siapa > 1 ? ['', ''] : siapa ? [dia || '', k] : [k, dia || '']; } else if (M.tutup) PL.isyarat = M.tutup; else if (M.hening) PL.isyarat = M.hening; else if (M.giliranmu) PL.isyarat = ['simak', 'simak']; else if (M.sela) PL.isyarat = M.sela; else if (tPegang <= 0) PL.isyarat = null;
    if (!u && (tPegang -= dt) <= 0 && !PL.tawa) PL.arahBicara = 'P';   // sikapnya bertahan sebentar, supaya tidak langsung berpaling
    if (!PL.GERAKAN[st.gerak].bicara || M.pandang) { st.fokus = null; return; } if (!u) { if (tPegang <= 0 && !PL.tawa) st.fokus = null; return; } const t = PL.tokoh[PL.giliran];
    st.fokus = !t ? null : u.ke === 'P' ? { x: t.xk * 0.66, y: PL.giliran ? 1.30 : 1.20, zum: 1.34 - 0.30 * t.zk } : u.ke === 'R' ? { x: t.x * 0.16, y: 1.14, zum: 1.18 } : { x: t.x * 0.22, y: 1.12, zum: 1.08 };
  }
  function layar() {
    const u = S.sekarang, e = $('#ucap'); e.classList.toggle('sembunyi', !u); if (u) e.classList.toggle('anti', u.tokoh === 'A'); if (u && e.dataset.id !== u.id) { e.dataset.id = u.id; e.style.setProperty('--w', { S: '#ff9fb8', D: '#ffb866', A: '#8fdcff' }[u.tokoh]); e.children[0].textContent = window.NASKAH.tokoh[u.tokoh] + (u.ke === 'R' ? ' → ' + window.NASKAH.tokoh[u.tokoh === 'S' ? 'D' : 'S'] : ''); e.children[1].textContent = u.teks; } if (!u) e.dataset.id = '';
    if (M.rencana) { const m = majuSesi(); $('#sesi i').style.width = (m / M.rencana.total * 100).toFixed(2) + '%'; tulis('#menit', `Menit ${floor(m / 60)} dari ±${Math.round(M.rencana.total / 60)}`); }
    tulis('#bagian', M.bagian); const g = PL.GERAKAN[PL.keadaan.gerak], f = PL.fase(g, PL.keadaan.w); let t = '', n = '', b = 0, napas = false;
    if (M.teksTahan) [t, n, b] = M.teksTahan; else if (M.teks) [t, n, b] = M.teks; else if (!g.bicara && !g.rehat) { const paksa = PL.napasPaksa, nf = PL.napasFase(g, PL.keadaan.w), arah = paksa != null ? paksa : f.ulangan >= M.batasUlang ? '' : nf.arah; t = paksa != null ? M.teksNapas || 'Posisi awal' : f.tahap[3]; b = paksa != null ? M.napasMaju : nf.maju; napas = true;
      n = arah ? arah[0].toUpperCase() + arah.slice(1) + (paksa && arah.startsWith('tarik') && buangDulu(g) ? ' dulu' : '') : ''; if (n.toLowerCase() === t.toLowerCase()) t = ''; $('#napas').style.color = arah.startsWith('buang') ? '#ffc08a' : '#8fe0ff'; gambarNapas(arah, jepit(b, 0, 1), paksa != null ? 1 : nf.sisa); }
    tulis('#teks', t); tulis('#napas', n); $('#paru').hidden = !napas; if (!napas) $('#napas').style.color = '';
    // angka besar di tengah atas: hitung mundur sebelum set, lanjut dari jeda, dan sisa istirahat
    const H = M.hitungTahan || (M.tahan ? null : M.hitung || (M.kerja && M.waktu < M.aba ? { judul: PL.GERAKAN[M.kerja.id].nama, s: 0, maju: 1, ket: '\u00a0' } : null)), I = !H && !M.tahan && M.istirahat, s = H ? H.s : I ? max(0, ceil(I.akhir - M.waktu)) : 0, hit = $('#hitung'); document.body.classList.toggle('hitung', !!H); document.body.classList.toggle('bicara', !!g.bicara); document.body.classList.toggle('istirahat', !!I); hit.hidden = !H && !I;
    if (H || I) { tulis('#hitung small', H ? H.judul : 'Istirahat'); tulis('#hitung b', s ? String(s) : H ? 'Mulai!' : '0'); tulis('#hitung span', H ? H.ket : 'Minum seteguk kalau perlu'); hit.classList.toggle('dekat', !!H && s <= 3); hit.style.setProperty('--isi', (jepit(H ? H.maju : 1 - s / I.dtk, 0, 1) * 100).toFixed(1) + '%'); if (H && hit.dataset.s !== String(s)) { hit.dataset.s = s; hit.children[1].animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], 260); } }
    // keterangan di bawah pulau: apa yang sudah dan sedang tumbuh
    const lb = $('#pulau'), L = M.label; lb.hidden = L == null || !!M.awalCari || M.tahan === 'cari';
    if (L != null) { const J = L === 'jembatan', nm = J ? ['Jembatan'] : PULAU[L].tahap, h = J ? M.jembatan : M.pulau[L].hidup * 4; tulis('#pulau small', J ? 'Hubungkan ketiga pulau' : PULAU[L].nama); const w = lb.children[1]; if (lb.dataset.l !== String(L)) { lb.dataset.l = L; w.replaceChildren(...nm.map(x => { const d = document.createElement('div'); d.append(document.createElement('i'), document.createElement('span')); d.children[1].textContent = x; return d; })); }
      nm.forEach((x, k) => { const v = jepit(h - k, 0, 1), d = w.children[k]; d.style.setProperty('--isi', (v * 100).toFixed(0) + '%'); d.className = v > 0.95 ? 'jadi' : (M.kerja && k === min(nm.length - 1, floor(h + 0.05)) ? 'kini' : ''); }); }
    kartu.forEach((c, i) => { c.e.hidden = M.tanpaKamera || !G.pemain[i].ikut; }); tulis('#posisi', M.tanpaKamera || M.kerja && !aktif().some(p => !p.terlihat) ? '' : aktif().map(p => [p, K.saran(p, pembaca[p.i].acuan)]).filter(x => x[1]).map(([p, s]) => `Pemain ${p.i + 1}: ${s}`).join('. '));
    if (document.body.classList.contains('cari')) {
      const e = $('#status'), a = aktif(); if (e.children.length !== a.length) e.replaceChildren(...a.map(() => { const d = document.createElement('div'); d.append(document.createElement('i'), document.createElement('span')); return d; }));
      a.forEach((p, k) => { const s = pembaca[p.i], ok = s.acuan && p.utuh, d = e.children[k]; d.style.setProperty('--w', ok ? '#7ee0a8' : ['#3fd0ff', '#ff9a4a'][p.i]); d.style.setProperty('--isi', ok ? 100 : p.utuh ? min(100, s.tTegak / 1.2 * 100).toFixed(0) : 0); d.children[0].textContent = ok ? '✓' : 'P' + (p.i + 1); d.children[1].textContent = ok ? 'Siap!' : !p.terlihat ? 'Masuk ke gambar kamera' : !p.utuh ? 'Mundur, kepala sampai kaki harus terlihat' : 'Berdiri tegak sebentar'; });
    }
    if (!$('#kinerja').hidden) tulis('#kinerja', `Gambar ${PL.keadaan.fps.toFixed(0)}/dtk, deteksi ${K.hz.toFixed(0)}/dtk ${K.ms.toFixed(0)} ms`);
  }
  // pemain tiruan mengikuti pelatih sedikit terlambat; pemain kedua bergerak setengah
  K.poseTiruan = () => { const g = PL.keadaan.gerak; return M.kerja && !PL.GERAKAN[g].rehat && !q.has('diam') ? { id: g, w: max(0, PL.keadaan.w - 0.4), dalam: [1, 0.62] } : null; };

  // ---------- Tombol ----------
  const kelompok = (k, nilai0, pakai) => { const b = [...document.querySelectorAll(`[data-${k}]`)], tandai = v => b.forEach(x => { x.classList.toggle('pilih', x.dataset[k] === v); x.setAttribute('aria-pressed', x.dataset[k] === v); }); b.forEach(x => { x.onclick = () => { pakai(x.dataset[k]); tandai(x.dataset[k]); }; }); tandai(String(nilai0)); };
  kelompok('pemain', M.jumlah, v => { M.jumlah = +v; }); kelompok('tingkat', M.tingkat, v => { M.tingkat = v; });
  const tandaiSuara = () => { $('#tSuara').textContent = S.nyala ? 'Suara menyala' : 'Suara mati'; $('#tSuara').classList.toggle('pilih', S.nyala); $('#ketSuara').textContent = !S.nyala ? 'Ucapan pelatih tampil sebagai teks.' : window.NASKAH.suara ? '' : S.adaSementara() ? 'Untuk sementara memakai suara bawaan browser.' : 'Browser ini tidak punya suara bahasa Indonesia, jadi ucapan tampil sebagai teks.'; if (S.nyala && !window.NASKAH.suara && S.adaSementara() && !S.adaPria()) $('#ketSuara').textContent += ' Suara laki-laki untuk Damar hanya ada di Microsoft Edge.'; }; S.saatSiap = tandaiSuara; tandaiSuara();
  $('#tSuara').onclick = () => { S.nyala = !S.nyala; if (!S.nyala) S.diam(); tandaiSuara(); };
  // cerita pembuka: diputar sampai pemain pernah menyelesaikan satu sesi; setelah itu bawaannya langsung pemanasan
  const tandaiCerita = () => { $('#tCerita').textContent = M.cerita ? 'Dengan cerita pembuka' : 'Tanpa cerita pembuka'; $('#tCerita').classList.toggle('pilih', M.cerita); }; M.cerita = !tamatLalu(); tandaiCerita(); $('#tCerita').onclick = () => { M.cerita = !M.cerita; tandaiCerita(); };
  $('#mulaiKamera').onclick = () => mulai(false); $('#mulaiTanpa').onclick = () => mulai(true); $('#lanjut').onclick = () => setJeda(false); $('#akhiri').onclick = () => selesai(false); $('#tJeda').onclick = e => { e.target.blur(); setJeda(true); }; $('#tLewati').onclick = e => { e.target.blur(); lewati(); };
  $('#ulangi').onclick = () => { pulang(false); PL.pilihGerak('rehat'); $('#hasil').hidden = true; $('#awal').hidden = false; siapkanPulau(); }; $('#salin').onclick = async e => { const r = document.createRange(); r.selectNodeContents($('#catatan')); const p = getSelection(); p.removeAllRanges(); p.addRange(r); let ok = document.execCommand('copy'); if (!ok) try { await navigator.clipboard.writeText($('#catatan').textContent); ok = true; } catch (x) { /* sudah terpilih */ } e.target.textContent = ok ? 'Tersalin' : 'Tekan Ctrl+C'; };
  const lewati = () => { if (M.main && !M.jeda && M.tahan !== 'hitung') { M.lewati = true; if (!M.kerja && !M.tahan) S.diam(); } };
  addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'Space' && M.main) { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); setJeda(!M.jeda); } else if (e.code === 'Escape' && M.main) setJeda(true); else if (e.code === 'ArrowRight') lewati(); else if (e.code === 'KeyT') $('#kinerja').hidden = !$('#kinerja').hidden; });
  let tTetikus; addEventListener('pointermove', () => { document.body.classList.add('gerakTetikus'); clearTimeout(tTetikus); tTetikus = setTimeout(() => document.body.classList.remove('gerakTetikus'), 2500); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) setJeda(true); });
  if (q.has('rekam')) document.body.classList.add('rekam'); if (q.has('bisu')) { S.nyala = false; tandaiSuara(); } if (q.get('n')) M.n = +q.get('n');
  const cek = setInterval(() => { if (!PL.keadaan || !PL.keadaan.siap) return; clearInterval(cek); $('#awal').hidden = false; if (q.has('otomatis')) mulai(q.has('tanpa')); }, 60);
})();
