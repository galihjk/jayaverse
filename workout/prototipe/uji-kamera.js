// uji-kamera.js — halaman uji: pelatih (roh.js) berjalan bersama deteksi kamera (pelatih/kamera.js) dan penghitung ulangan (latihan.js).
// Tes terpandu berjalan sendiri karena pemain berdiri jauh dari laptop. Hasilnya laporan teks untuk disalin.
// Uji tanpa orang: ?tiruan=1|2 (pose tiruan, tanpa kamera) &otomatis=terpandu|bebas (langsung mulai) &gerakan=squat,press &ulangan=2.
(function () {
  const PL = window.PL, G = window.JW.gerak, K = PL.Kamera, $ = s => document.querySelector(s), q = new URLSearchParams(location.search), { min, max, round } = Math;
  const URUTAN = (q.get('gerakan') || 'squat,press,row,curl,rdl,raise,lunge,thruster').split(','), PIKSEL = 1.05e6 /* batas piksel gambar pelatih: layar berskala 1,5 membuat gambar dan deteksi berebut kartu grafis */, ULANGAN = +(q.get('ulangan') || 5), tiruan = +(q.get('tiruan') || 0);
  const U = PL.uji = { fase: 'awal', jumlah: 1, bebas: false, langkah: 0, t: 0, jeda: false, waktu: 0, deteksi: false, hasil: [] };
  const pembaca = [PL.Pembaca(), PL.Pembaca()], kartu = [0, 1].map(i => { const e = $('.pemain.p' + i); return { e, isi: e.querySelector('i'), n: e.querySelector('b'), ket: e.querySelector('em') }; });

  // ---------- Pengukuran kelancaran ----------
  let ukuran = null;
  const mulaiUkur = nama => (ukuran = { nama, bingkai: [], deteksi: [], dtk: 0 });
  const persentil = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[min(b.length - 1, Math.floor(b.length * p))] : 0; }, rata = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  function ringkas(u) {
    const b = u.bingkai, m = rata(b); return { nama: u.nama, fps: m ? 1000 / m : 0, lambat: persentil(b, 0.95), patah: b.length ? 100 * b.filter(x => x > 34).length / b.length : 0, ms: rata(u.deteksi), ms95: persentil(u.deteksi, 0.95), hz: u.dtk ? u.deteksi.length / u.dtk : 0 };
  }

  // ---------- Kamera ----------
  K.cara = q.get('deteksi') || K.cara; K.tiruan = tiruan; K.saatDeteksi = ms => { if (ukuran) ukuran.deteksi.push(ms); };
  K.poseTiruan = () => U.fase === 'kerja' || U.fase === 'sela' && !PL.GERAKAN[PL.keadaan.gerak].rehat ? { id: PL.keadaan.gerak, w: max(0, PL.keadaan.w - 0.4), dalam: [1, 0.62] } : null;
  const kt = $('#kam').getContext('2d'), saran = p => K.saran(p, pembaca[p.i].acuan);

  // ---------- Bunyi pendek ----------
  let suara = null;
  function bunyi(f, lama = 0.12, kuat = 0.12) { if (!suara) return; const o = suara.createOscillator(), g = suara.createGain(), t = suara.currentTime; o.frequency.value = f; g.gain.setValueAtTime(kuat, t); g.gain.exponentialRampToValueAtTime(0.001, t + lama); o.connect(g).connect(suara.destination); o.start(t); o.stop(t + lama); }

  // ---------- Alur ----------
  const kabar = t => { if ($('#kabar').textContent !== t) $('#kabar').textContent = t; };
  function ke(fase) { U.fase = fase; U.t = 0; U.detik = -1; document.body.classList.toggle('tenang', ['posisi', 'dasar', 'siap'].includes(fase)); }
  function mulaiKerja(id) { PL.pilihGerak(id); PL.keadaan.w = 0; pembaca.forEach(s => s.pilih(id)); mulaiUkur(PL.GERAKAN[id].nama); }
  function simpan(id) { if (!ukuran || !ukuran.bingkai.length) return; U.hasil.push({ id, nama: PL.GERAKAN[id].nama, ukur: ringkas(ukuran), target: U.bebas ? null : ULANGAN, p: G.pemain.filter(p => p.pernah).map(p => ({ i: p.i, n: pembaca[p.i].n, separuh: pembaca[p.i].separuh, puncak: pembaca[p.i].puncakSemua.slice(), lama: pembaca[p.i].lama.slice(), pesan: pembaca[p.i].pesan, rentang: Object.entries(pembaca[p.i].jejak).map(([n, a]) => `${n} ${persentil(a, 0.05).toFixed(2)}..${persentil(a, 0.5).toFixed(2)}..${persentil(a, 0.95).toFixed(2)}`).join(', ') })) }); ukuran = null; }

  async function mulai(bebas) {
    try { suara = suara || new (window.AudioContext || window.webkitAudioContext)(); suara.resume(); } catch (e) { /* tanpa bunyi pun uji tetap jalan */ }
    U.bebas = bebas; U.hasil = []; U.langkah = 0; U.dasar = null; $('#salah').textContent = ''; $('#awal').hidden = true; kabar('Menyiapkan kamera…');
    try { await K.nyalakan(U.jumlah, kabar); } catch (e) {
      console.warn(e); G.berhenti(); kabar(''); $('#awal').hidden = false;
      $('#salah').textContent = 'Kamera belum bisa dipakai. ' + K.galat(e) + '\n' + e.message; return;
    }
    pembaca.forEach(s => { s.pilih(null); s.lupakan(); }); document.body.classList.add('jalan'); document.body.classList.toggle('bebas', bebas); $('#lewati').hidden = bebas; U.jeda = PL.keadaan.jeda = false; U.deteksi = true; PL.pilihGerak('rehat'); ke('posisi');
  }
  function selesai() {
    if (U.fase === 'awal' || U.fase === 'laporan') return;
    if (U.fase === 'kerja' && pembaca.some(s => s.id)) simpan(pembaca[0].id);
    U.info = { kamera: G.video && G.video.videoWidth ? `${G.video.videoWidth}×${G.video.videoHeight}` : 'tiruan' }; U.deteksi = false; ukuran = null; G.berhenti(); U.fase = 'laporan'; document.body.classList.remove('jalan', 'bebas', 'tenang'); kabar(''); PL.keadaan.jeda = false; PL.pilihGerak('rehat');
    $('#isiLaporan').value = tulisLaporan(); $('#laporan').hidden = false;
  }
  function berikut() { U.langkah++; if (U.langkah >= URUTAN.length) return selesai(); PL.pilihGerak(URUTAN[U.langkah]); PL.keadaan.w = 0; ke('siap'); }
  function hitungMundur(sisa) { const d = Math.ceil(sisa); if (d !== U.detik) { U.detik = d; if (d <= 3 && d > 0) bunyi(520); } return d; }

  function alur(dt) {
    U.t += dt; const aktif = G.pemain.filter(p => p.ikut), id = URUTAN[U.langkah];
    if (U.fase === 'posisi') {
      const siap = aktif.length >= U.jumlah && aktif.every(p => pembaca[p.i].acuan && p.utuh);
      $('#langkah').textContent = 'Persiapan'; kabar(siap ? 'Posisi pas. Tetap di sini.' : 'Mundur sampai seluruh badan terlihat, lalu berdiri tegak'); U.tSiap = siap ? (U.tSiap || 0) + dt : 0;
      if (U.tSiap > 1.5) { U.tSiap = 0; aktif.forEach(p => G.kalibrasi(p)); bunyi(780, 0.25); if (U.bebas) { ke('kerja'); mulaiKerja('squat'); } else { U.deteksi = false; PL.pilihGerak('squat'); PL.keadaan.w = 0; ke('dasar'); mulaiUkur('Pelatih saja, tanpa deteksi'); ukuran.lewat = 1.5; } }
    } else if (U.fase === 'dasar') {
      $('#langkah').textContent = 'Mengukur kelancaran'; kabar(`Istirahat dulu, pelatih sedang diukur (${Math.ceil(9 - U.t)})`);
      if (U.t > 9) { U.dasar = ringkas(ukuran); ukuran = null; U.deteksi = true; ke('siap'); PL.keadaan.w = 0; }
    } else if (U.fase === 'siap') {
      const g = PL.GERAKAN[id]; $('#langkah').textContent = `Gerakan ${U.langkah + 1} dari ${URUTAN.length}`; kabar(`${g.nama}: ${g.serong ? 'berdiri menyerong seperti pelatih' : 'lihat dulu'}. Mulai dalam ${hitungMundur(6 - U.t)}`);
      if (U.t > 6) { bunyi(880, 0.3); mulaiKerja(id); ke('kerja'); }
    } else if (U.fase === 'kerja') {
      if (U.bebas) { $('#langkah').textContent = 'Coba bebas'; kabar(''); return; }
      const f = PL.fase(PL.GERAKAN[id], PL.keadaan.w); kabar(`Ikuti pelatih: ${min(ULANGAN, f.ulangan + 1)} dari ${ULANGAN}`);
      if (f.ulangan >= ULANGAN) { PL.pilihGerak('rehat'); ke('sela'); }
    } else if (U.fase === 'sela') {   // ulangan terakhir pemain biasanya selesai sedikit setelah pelatih
      kabar(U.t < 2 ? 'Selesaikan ulangan terakhir' : 'Bagus. Atur napas.'); if (U.t > 3.5) { simpan(id); berikut(); }
    }
  }

  // Dipanggil roh.js setiap bingkai, sebelum pelatih digambar
  PL.tiapBingkai = (now, dtNyata) => {
    if (U.fase === 'awal' || U.fase === 'laporan' || !document.body.classList.contains('jalan')) return;
    const dt = min(0.1, dtNyata); U.waktu += dt;
    if (ukuran && dtNyata < 0.5 && !U.jeda) { if (ukuran.lewat > 0) ukuran.lewat -= dt; else { ukuran.bingkai.push(dtNyata * 1000); ukuran.dtk += dtNyata; } }
    if (U.deteksi) K.maju(now, dt);
    const menghitung = U.fase === 'kerja' || U.fase === 'sela';
    if (U.deteksi && !U.jeda) for (const p of G.pemain) {
      const s = pembaca[p.i], h = s.maju(p, U.waktu, dt), k = kartu[p.i]; if (!menghitung) continue;
      if (h) { bunyi(h === 'penuh' ? 660 + 60 * p.i : 300, 0.16); k.sampai = U.waktu + 0.4; k.teks = h === 'penuh' ? '' : 'Belum penuh, gerakkan lebih jauh'; k.sampaiTeks = U.waktu + 2; }
      k.isi.style.height = min(100, s.u * 100).toFixed(0) + '%'; if (k.n.textContent !== String(s.n)) k.n.textContent = s.n; k.e.classList.toggle('kena', U.waktu < (k.sampai || 0));
      const t = s.pesan || (U.waktu < (k.sampaiTeks || 0) ? k.teks : ''); if (k.ket.textContent !== t) k.ket.textContent = t;
    }
    kartu[1].e.hidden = !G.pemain[1].ikut; kartu[0].e.hidden = !G.pemain[0].ikut;
    if (!U.jeda) alur(dt); else kabar('Jeda');
    if (U.fase === 'laporan') return;
    K.gambar(kt);
    const ps = G.pemain.filter(p => p.ikut).map(p => [p, saran(p)]).filter(x => x[1]); $('#posisi').textContent = U.deteksi ? ps.map(([p, t]) => `Pemain ${p.i + 1}: ${t}`).join('. ') : '';
    $('#kinerja').textContent = `Gambar ${PL.keadaan.fps.toFixed(0)} per detik\n` + (U.deteksi ? `Deteksi ${K.hz.toFixed(0)} per detik, ${K.ms.toFixed(0)} ms, ${K.orang} orang` : 'Deteksi dimatikan sebentar');
  };
  PL.saatGerakBerganti = id => { if (!U.bebas || U.fase !== 'kerja') return; if (pembaca[0].id) simpan(pembaca[0].id); pembaca.forEach(s => s.pilih(id)); if (!PL.GERAKAN[id].rehat) mulaiUkur(PL.GERAKAN[id].nama); else pembaca.forEach(s => { s.id = null; }); };

  // ---------- Laporan ----------
  function tulisLaporan() {
    const a = x => x.toFixed(1).replace('.', ','), brs = [], u = r => `${a(r.fps)} gambar/dtk; bingkai lambat ${a(r.lambat)} ms; tersendat ${a(r.patah)}%` + (r.ms ? `; deteksi ${a(r.hz)}/dtk, ${a(r.ms)} ms (terlama ${a(r.ms95)})` : '');
    let gpu = '?'; try { const gl = document.createElement('canvas').getContext('webgl'), e = gl.getExtension('WEBGL_debug_renderer_info'); gpu = gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER); } catch (e) { /* tidak wajib */ }
    brs.push('LAPORAN UJI KAMERA PELATIH' + (tiruan ? ' (PEMAIN TIRUAN)' : ''), `Cara: ${U.bebas ? 'bebas' : 'terpandu'}, ${U.jumlah} orang. Layar ${innerWidth}×${innerHeight} ×${devicePixelRatio}. Kamera ${U.info.kamera}. Deteksi ${tiruan ? 'tiruan' : K.cara}. Grafis: ${gpu}`, '');
    if (U.dasar) brs.push('KELANCARAN', 'Pelatih saja: ' + u(U.dasar));
    if (U.hasil.length) { if (!U.dasar) brs.push('KELANCARAN'); U.hasil.forEach(h => brs.push(`${h.nama}: ${u(h.ukur)}`)); }
    brs.push('', 'HITUNGAN'); if (!U.hasil.length) brs.push('(belum ada gerakan yang selesai)');
    U.hasil.forEach(h => h.p.forEach(p => brs.push(`${h.nama}, pemain ${p.i + 1}: ${p.n}${h.target ? ' dari ' + h.target : ''} penuh, ${p.separuh} separuh; kedalaman [${p.puncak.join(' ')}]; lama [${p.lama.join(' ')}] dtk${p.pesan ? '; terakhir: ' + p.pesan : ''}`)));
    brs.push('', 'UKURAN BADAN (rendah..tengah..tinggi)'); U.hasil.forEach(h => h.p.forEach(p => brs.push(`${h.nama}, pemain ${p.i + 1}: ${p.rentang}`)));
    return brs.join('\n');
  }

  // ---------- Tombol ----------
  const jeda = () => { if (U.fase === 'awal' || U.fase === 'laporan') return; U.jeda = PL.keadaan.jeda = !U.jeda; $('#jeda').textContent = U.jeda ? 'Lanjut (Spasi)' : 'Jeda (Spasi)'; };
  const lewati = () => { if (U.bebas || U.jeda || !document.body.classList.contains('jalan')) return; if (U.fase === 'siap') berikut(); else if (U.fase === 'kerja' || U.fase === 'sela') { simpan(URUTAN[U.langkah]); berikut(); } };
  document.querySelectorAll('[data-jumlah]').forEach(b => { b.onclick = () => { U.jumlah = +b.dataset.jumlah; document.querySelectorAll('[data-jumlah]').forEach(c => c.classList.toggle('pilih', c === b)); }; });
  $('#terpandu').onclick = () => mulai(false); $('#bebas').onclick = () => mulai(true); $('#jeda').onclick = e => { e.target.blur(); jeda(); }; $('#lewati').onclick = e => { e.target.blur(); lewati(); }; $('#akhiri').onclick = selesai;
  $('#ulangi').onclick = () => { $('#laporan').hidden = true; $('#awal').hidden = false; U.fase = 'awal'; };
  $('#salin').onclick = async e => { const b = e.target, t = $('#isiLaporan'); t.select(); let ok = document.execCommand('copy'); if (!ok) try { await navigator.clipboard.writeText(t.value); ok = true; } catch (x) { /* teksnya sudah terpilih */ } b.textContent = ok ? 'Tersalin' : 'Tekan Ctrl+C'; setTimeout(() => { b.textContent = 'Salin laporan'; }, 1800); };
  addEventListener('keydown', e => { if (e.target.tagName === 'TEXTAREA') return; if (e.code === 'Space' && document.body.classList.contains('jalan')) { e.preventDefault(); jeda(); } if (e.code === 'ArrowRight') lewati(); });
  // pilihan untuk mode bebas: mencari pengaturan yang tetap lancar bila laptop kewalahan
  const pilihan = (daftar, pakai, awal) => daftar.forEach(([n, v]) => { const b = document.createElement('button'); b.textContent = n; b.classList.toggle('pilih', v === awal); b.onclick = () => { pakai(v); daftar.forEach(d => d[2].classList.toggle('pilih', d[2] === b)); b.blur(); if (U.fase === 'kerja' && pembaca[0].id) mulaiUkur(PL.GERAKAN[pembaca[0].id].nama); }; daftar.find(d => d[1] === v)[2] = b; $('#bebasOpsi').appendChild(b); });
  pilihan([['Gambar seimbang', PIKSEL], ['Gambar tajam', 1e9]], v => { PL.keadaan.piksel = v; }, PIKSEL);
  pilihan([['Jejak artistik', 0.7], ['Tanpa jejak', 0]], v => { PL.keadaan.gema = v; }, 0.7);

  const tunggu = setInterval(() => { if (!PL.keadaan || !PL.keadaan.siap) return; clearInterval(tunggu); PL.keadaan.piksel = q.has('piksel') ? +q.get('piksel') * 1e6 : PIKSEL; $('#awal').hidden = false; if (tiruan) U.jumlah = tiruan; if (q.get('jumlah')) U.jumlah = +q.get('jumlah'); if (q.get('otomatis')) mulai(q.get('otomatis') === 'bebas'); }, 60);
})();
