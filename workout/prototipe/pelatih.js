// pelatih.js — halaman prototipe: panggung dua pelatih, kamera, isyarat, dan tombol pilihan.
// Parameter URL (untuk uji): ?gerak=squat &gaya=0|1|2 &siapa=dua|dia|dia-l &sudut=derajat &u=0..1 (membekukan pose) &polos
(function () {
  const PL = window.PL, $ = s => document.querySelector(s), q = new URLSearchParams(location.search);
  const st = PL.keadaan = { gerak: PL.GERAKAN[q.get('gerak')] ? q.get('gerak') : 'squat', gaya: +(q.get('gaya') || 0), siapa: q.get('siapa') || 'dua', laju: 1,
    putar: (+(q.get('sudut') || 0)) * Math.PI / 180, tinggi: 0.06, zum: +(q.get('zum') || 1), beku: q.has('u') ? +q.get('u') : null, jeda: false, waktu: 0, w: 0, fps: 0 };
  if (q.has('polos')) document.body.classList.add('polos');
  const lin = h => [1, 3, 5].map(i => Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2));
  // urutan bahan: kulit, atasan, celana, sepatu, rambut, kerudung, visor, gagang, kepala dumbbell
  const TOKOH = [
    { id: 'dia-p', p: true, skala: 0.945, x: -0.82, hadap: 0, warna: ['#d79a70', '#4a3a9c', '#241f48', '#ece6ff', '#1a1420', '#e8486c', '#111111', '#b9b6cc', '#3a3358'], aksen: [0.06, 0.62, 1.15] },
    { id: 'dia-l', p: false, skala: 1, x: 0.82, hadap: -0.98, warna: ['#b97c52', '#12808c', '#23284c', '#ece6ff', '#17121c', '#000000', '#111111', '#b9b6cc', '#3a3358'], aksen: [1.25, 0.34, 0.05] },
  ];
  let G;
  function mulai() {
    G = new PL.Penggambar($('#k'));
    for (const t of TOKOH) {
      const m = PL.pahat(t.p); t.K = m.K; t.mesh = G.unggah(m); t.warna = new Float32Array(t.warna.flatMap(lin)); t.jejak = [[], []]; t.xk = t.x; t.kuat = 1; t.hk = t.hadap;
    }
    $('#muat').remove(); requestAnimationFrame(putar);
  }

  // ---------- Pose saat ini, dengan perpindahan lembut antargerakan ----------
  let lama = null, tPindah = 1;
  function pilihGerak(id) { if (id === st.gerak) return; lama = st.gerak; st.lamaW = st.w; st.gerak = id; tPindah = 0; st.w = 0; TOKOH.forEach(t => { t.jejak = [[], []]; }); tulis(); }
  function poseTokoh(t, i) {
    const g = PL.GERAKAN[st.gerak], tunda = i * 0.05;      // selisih kecil supaya keduanya tidak seperti salinan
    const f = PL.fase(g, Math.max(0, st.w - tunda)), u = st.beku != null ? st.beku : f.u;
    let p = g.pose(u, { ganjil: f.ganjil });
    if (tPindah < 1) { const a = PL.GERAKAN[lama], fa = PL.fase(a, st.lamaW); p = PL.campurPose(a.pose(fa.u, { ganjil: fa.ganjil }), p, PL.halus(0, 1, tPindah)); }
    // napas dan goyangan kecil: tubuh tidak pernah benar-benar diam
    const n = Math.sin(st.waktu * 1.7 + i * 1.3), m = Math.sin(st.waktu * 0.8 + i * 2);
    p.dada -= 0.010 * n; p.bahu += 0.012 * n; p.px += 0.004 * m; p.putar += 0.012 * m; p.kepala += 0.012 * Math.sin(st.waktu * 1.1 + i);
    return { p, f, u };
  }
  let tAkhir = 0;
  function putar(now) {
    const dt = Math.min(0.05, (now - tAkhir) / 1000 || 0.016); st.fps = st.fps * 0.95 + 0.05 / Math.max(0.001, (now - tAkhir) / 1000); tAkhir = now;
    const jalan = st.jeda ? 0 : dt * st.laju; st.waktu += st.jeda ? 0 : dt;
    if (tPindah < 1) tPindah = Math.min(1, tPindah + dt / 0.7); else st.w += jalan;
    if (st.auto) st.putar = 0.75 * Math.sin(st.waktu * 0.35);
    const kan = $('#k'), dpr = Math.min(1.5, window.devicePixelRatio || 1), w = Math.round(kan.clientWidth * dpr), h = Math.round(kan.clientHeight * dpr);
    const tokoh = []; let fase0 = null;
    TOKOH.forEach((t, i) => {
      if (st.siapa !== 'dua' && st.siapa !== t.id) return;
      const sendiri = st.siapa !== 'dua', kx = sendiri ? 0 : t.x, kh = sendiri ? 0 : t.hadap;
      t.xk += (kx - t.xk) * Math.min(1, dt * 7); t.hk += (kh - t.hk) * Math.min(1, dt * 7);
      if (st.beku != null) { t.xk = kx; t.hk = kh; }
      const { p, f, u } = poseTokoh(t, i), r = PL.selesaikan(t.K, p); fase0 = fase0 || f;
      const c = Math.cos(t.hk) * t.skala, s = Math.sin(t.hk) * t.skala, M = new Float32Array([c, 0, -s, 0, 0, t.skala, 0, 0, s, 0, c, 0, t.xk, 0, 0, 1]);
      if (!st.jeda && tPindah >= 1 && st.beku == null) r.genggam.forEach((g, k) => { const j = t.jejak[k]; j.push([c * g[0] + s * g[2] + t.xk, t.skala * g[1], -s * g[0] + c * g[2]]); if (j.length > 34) j.shift(); });
      const titik = PL.TITIK_OTOT(t.K), otot = new Float32Array(12); PL.GERAKAN[st.gerak].sorot.forEach((n, k) => { const [a, b] = titik[n]; otot.set([...a, b], k * 4); });
      tokoh.push({ mesh: t.mesh, dq: r.dq, M, warna: t.warna, aksen: t.aksen, otot, tenaga: Math.min(1, Math.abs(u)), rok: t.p ? 1 : 0, lantai: [t.xk, 0, 1], jejak: t.jejak });
    });
    const as = w / h, D = Math.max(5.95, (st.siapa === 'dua' ? 9.6 : 5.6) / as) / st.zum, e = st.tinggi;
    const tuju = [0, +(q.get('ty') || 0.95), 0], mata = [Math.sin(st.putar) * Math.cos(e) * D, tuju[1] + Math.sin(e) * D, Math.cos(st.putar) * Math.cos(e) * D];
    G.gambar({ mata, tuju, fov: 0.44, waktu: st.waktu, gaya: st.gaya, denyut: (st.waktu * 0.5) % 1, tokoh }, w, h);
    if (fase0) hud(fase0);
    st.siap = true; requestAnimationFrame(putar);
  }

  // ---------- Tulisan & tombol ----------
  function hud(f) { $('#ulang').textContent = f.ulangan + 1; $('#teks').textContent = f.tahap[3]; $('#napas').textContent = f.tahap[4]; $('#bilah').style.width = (f.maju * 100).toFixed(1) + '%'; }
  function tulis() { const g = PL.GERAKAN[st.gerak]; $('#nama').textContent = g.nama; $('#otot').textContent = g.otot; $('#fokus').textContent = g.fokus; tandai(); }
  const tombol = []; const tandai = () => tombol.forEach(([b, f]) => b.classList.toggle('pilih', f()));
  function buat(wadah, teks, klik, aktif) { const b = document.createElement('button'); b.textContent = teks; b.onclick = () => { klik(b); tandai(); }; $(wadah).appendChild(b); if (aktif) tombol.push([b, aktif]); return b; }
  const jarak = () => { const s = document.createElement('span'); s.className = 'jarak'; $('#opsi').appendChild(s); };
  Object.entries(PL.GERAKAN).forEach(([id, g]) => buat('#gerakan', g.nama, () => pilihGerak(id), () => st.gerak === id));
  [['Studio', 0], ['Garis neon', 1], ['Siluet', 2]].forEach(([n, i]) => buat('#opsi', n, () => { st.gaya = i; }, () => st.gaya === i)); jarak();
  [['Berdua', 'dua'], ['Pelatih perempuan', 'dia-p'], ['Pelatih laki-laki', 'dia-l']].forEach(([n, i]) => buat('#opsi', n, () => { st.siapa = i; }, () => st.siapa === i)); jarak();
  [['Depan', 0], ['Serong', 0.7], ['Samping', 1.5]].forEach(([n, a]) => buat('#opsi', n, () => { st.auto = false; st.putar = a; }, () => !st.auto && Math.abs(st.putar - a) < 0.01));
  buat('#opsi', 'Kamera berayun', () => { st.auto = !st.auto; }, () => !!st.auto); jarak();
  buat('#opsi', '½ lambat', () => { st.laju = st.laju === 1 ? 0.5 : 1; }, () => st.laju !== 1);
  buat('#opsi', 'Jeda', () => { st.jeda = !st.jeda; }, () => st.jeda);
  const kan = $('#k'); let seret = null;
  kan.addEventListener('pointerdown', e => { seret = [e.clientX, e.clientY]; kan.setPointerCapture(e.pointerId); st.auto = false; });
  kan.addEventListener('pointermove', e => { if (!seret) return; st.putar -= (e.clientX - seret[0]) * 0.007; st.tinggi = Math.max(0.01, Math.min(1.1, st.tinggi + (e.clientY - seret[1]) * 0.005)); seret = [e.clientX, e.clientY]; tandai(); });
  kan.addEventListener('pointerup', () => { seret = null; });
  kan.addEventListener('wheel', e => { st.zum = Math.max(0.7, Math.min(3, st.zum * Math.exp(-e.deltaY * 0.001))); }, { passive: true });
  tulis();
  setTimeout(() => { try { mulai(); } catch (e) { console.error(e); $('#muat').textContent = 'Pelatih gagal digambar.\n' + e.message; } }, 30);
})();
