// kamera.js — deteksi pemain untuk halaman yang menampilkan pelatih: kamera + MediaPipe di worker, panel kamera, saran posisi.
// Membungkus js/gerak.js tanpa mengubahnya. Pemakai: prototipe/uji-kamera.js dan judul/dumbbell/permainan.js.
(function () {
  const PL = window.PL, G = window.JW.gerak, { min } = Math;
  const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14', MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
  // cara: pekerja-cpu (bawaan; di laptop pemilik lebih lancar), pekerja-gpu, atau utama (cara Pulau Naga: gambar menunggu deteksi).
  // tiruan: jumlah pemain tiruan (0 = kamera sungguhan); poseTiruan() → { id, w, dalam } gerakan yang sedang mereka lakukan.
  const K = PL.Kamera = { cara: 'pekerja-cpu', ms: 0, hz: 0, orang: 0, waktu: 0, jumlah: 1, tiruan: 0, poseTiruan: null, saatDeteksi: null };
  let jalur = 'pekerja-cpu', pekerja = null, sibuk = false, hasilBaru = null, tKirim = -1, dtTunggu = 0, nHitung = 0, tHitung = 0;
  const catat = (ms, orang) => { K.ms += (ms - K.ms) * 0.1; K.orang = orang; nHitung++; if (K.saatDeteksi) K.saatDeteksi(ms); };
  // sendirian: hanya orang yang paling besar di gambar, supaya pemain tidak berpindah slot atau tertukar dengan yang lewat
  const tinggiBadan = l => Math.abs(l[27].y + l[28].y - l[11].y - l[12].y), pilah = l => K.jumlah > 1 || l.length < 2 ? l : [l.slice().sort((a, b) => tinggiBadan(b) - tinggiBadan(a))[0]];
  function siapkanPemain() { G.mode = 'kamera'; G.jumlah = K.jumlah; G.reset(); G.pemain.forEach((p, i) => { p.ikut = p.pernah = i < K.jumlah; }); G.tVideo = -1; G.aspek = 4 / 3; }

  async function lewatPekerja(kabar) {
    if (!navigator.mediaDevices) throw new Error('Halaman harus dibuka lewat https atau localhost.');
    kabar('Meminta izin kamera…'); const v = document.createElement('video'); v.srcObject = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }, audio: false }); v.muted = v.playsInline = true; await v.play();
    siapkanPemain(); G.video = v; G.aspek = v.videoWidth / v.videoHeight || 4 / 3;
    if (!pekerja) {
      kabar('Memuat pendeteksi gerak (sekali saja, perlu internet)…'); const w = PL.buatPekerja();
      await new Promise((r, x) => { w.onerror = e => x(new Error(e.message || 'worker gagal')); w.onmessage = e => e.data.siap ? r() : x(new Error(e.data.galat)); w.postMessage({ mulai: K.cara === 'pekerja-gpu' ? 'GPU' : 'CPU', mp: MP, model: MODEL, orang: K.jumlah }); }).catch(e => { w.terminate(); throw e; });
      w.onmessage = e => { sibuk = false; if (e.data.galat) { console.warn('deteksi', e.data.galat); return; } hasilBaru = e.data; catat(e.data.ms, e.data.landmarks.length); }; pekerja = w;
    } else pekerja.postMessage({ orang: K.jumlah });
    sibuk = false; hasilBaru = null; tKirim = -1; G.landmarker = { detectForVideo: () => { const h = hasilBaru; hasilBaru = null; return h && { landmarks: pilah(h.landmarks) }; } };
  }
  async function lewatTiruan() {
    // dicoba ulang: Edge headless kadang membatalkan permintaan ini sendiri (ERR_ABORTED, ±1 dari 15; sebabnya belum diketahui)
    for (let k = 0; k < 3 && !PL.orangTiruan; k++) await new Promise((r, x) => { const s = document.createElement('script'), sini = [...document.scripts].find(e => /pelatih\/kamera\.js/.test(e.src)).src; s.src = new URL('../uji/orang-tiruan.js', sini).href; s.onload = r; s.onerror = () => k < 2 ? setTimeout(r, 300) : x(new Error('pemain tiruan gagal dimuat')); document.head.appendChild(s); });
    siapkanPemain(); const badan = [PL.kerangka(false), PL.kerangka(true)];
    G.video = { readyState: 4, get currentTime() { return Math.floor(K.waktu * 30) / 30; } };
    G.landmarker = { detectForVideo: () => { const g = K.poseTiruan && K.poseTiruan(); catat(0, K.tiruan); if (K.kosong) return { landmarks: [] };   // uji: semua pemain tiruan pergi
      return { landmarks: badan.slice(0, K.tiruan).map((k, i) => PL.orangTiruan(k, g ? g.id : 'raise', g ? g.w : 0, { x: K.tiruan > 1 ? (i ? 0.65 : -0.65) : 0, jarak: 3.3, derau: 0.002, hadap: g && PL.GERAKAN[g.id].serong || 0, dalam: g ? (g.dalam || [1, 1])[i] : 0 })) }; } };
  }

  K.nyalakan = async function (jumlah, kabar) {
    K.jumlah = K.tiruan || jumlah; dtTunggu = 0; jalur = K.cara; if (K.tiruan) return lewatTiruan();
    // pekerja dicoba dua kali: kegagalan pertama sering hanya internet yang sempat putus. K.cara tidak diubah, jadi percobaan pemain
    // berikutnya mulai lagi dari pekerja, bukan terjebak di jalur utama yang lambat.
    if (K.cara !== 'utama') for (let k = 0; k < 2; k++) try { return await lewatPekerja(kabar); } catch (e) {
      if (G.video) G.berhenti(); if (/Error$/.test(e.name) && e.name !== 'Error' && e.name !== 'TypeError') throw e;   // masalah kamera: bukan soal worker
      console.warn(k ? 'pekerja gagal, pakai jalur utama:' : 'pekerja gagal, dicoba lagi:', e.message); if (k) jalur = 'utama'; else await new Promise(r => setTimeout(r, 1200));
    }
    await G.mulaiKamera(jumlah, kabar); const asli = G.landmarker, detect = asli.detectForVideo.bind(asli);
    G.landmarker = { detectForVideo: (v, t) => { const a = performance.now(), h = detect(v, t); catat(performance.now() - a, h.landmarks.length); return { landmarks: pilah(h.landmarks) }; } };
  };
  K.jalur = () => jalur;
  K.matikan = () => { G.berhenti(); hasilBaru = null; };
  K.galat = e => ({ NotAllowedError: 'Izinkan akses kamera di ikon gembok pada bilah alamat, lalu coba lagi.', NotReadableError: 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu, lalu coba lagi.', NotFoundError: 'Tidak ada kamera yang terhubung.' }[e.name] || 'Periksa sambungan internet dan kamera, lalu coba lagi.');

  // Dipanggil setiap bingkai. Satu gambar dikirim setiap kali pekerja senggang; js/gerak.js baru dijalankan saat ada hasil baru, dengan
  // waktu sejak hasil sebelumnya, supaya kecepatan gerak dihitung benar walau gambar lebih sering daripada deteksi.
  K.maju = function (now, dt) {
    K.waktu += dt; tHitung += dt; if (tHitung >= 1) { K.hz = nHitung / tHitung; nHitung = 0; tHitung = 0; }
    if (!G.video) return; if (K.tiruan || jalur === 'utama') return G.update(now, dt);
    const v = G.video; dtTunggu += dt;
    if (!sibuk && v.readyState >= 2 && v.currentTime !== tKirim) { sibuk = true; tKirim = v.currentTime; createImageBitmap(v).then(b => pekerja.postMessage({ gambar: b, t: now }, [b])).catch(() => { sibuk = false; }); }
    if (hasilBaru) { G.tVideo = -1; G.update(now, min(0.2, dtTunggu)); dtTunggu = 0; }
  };

  const TULANG = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 31], [28, 32]], WARNA = ['#3fd0ff', '#ff9a4a'];
  // video = false: hanya garis badan (saat bermain); true: gambar kamera juga (saat mencari posisi)
  K.gambar = function (kt, video = true) {
    const W = kt.canvas.width, H = kt.canvas.height; kt.fillStyle = '#1a1140'; kt.fillRect(0, 0, W, H);
    if (video && G.video && G.video.videoWidth) { kt.save(); kt.translate(W, 0); kt.scale(-1, 1); kt.globalAlpha = 0.75; kt.drawImage(G.video, 0, 0, W, H); kt.restore(); }
    for (const p of G.pemain) {
      if (!p.lm || !p.terlihat) continue; const x = t => t.x / G.aspek * W, y = t => t.y * H; kt.strokeStyle = kt.fillStyle = WARNA[p.i]; kt.lineWidth = W / 80; kt.lineCap = 'round'; kt.globalAlpha = p.ikut ? 1 : 0.35;
      for (const [a, b] of TULANG) if (min(p.lm[a].v, p.lm[b].v) > 0.4) { kt.beginPath(); kt.moveTo(x(p.lm[a]), y(p.lm[a])); kt.lineTo(x(p.lm[b]), y(p.lm[b])); kt.stroke(); }
      kt.beginPath(); kt.arc(x(p.lm[0]), y(p.lm[0]), W / 36, 0, 7); kt.fill(); kt.globalAlpha = 1;
    }
  };
  // saran posisi berdiri; ruang di atas kepala diperlukan untuk gerakan mendorong ke atas
  K.saran = function (p, acuan) {
    if (!p.lm || !p.terlihat) return 'belum terlihat kamera'; if (!p.utuh) return 'mundur sampai kepala dan kaki terlihat';
    return acuan && p.lm[0].y < acuan.T * 1.0 && !p.jongkok && p.tenang < 0.6 && p.lm[15].y > p.lm[0].y ? 'mundur atau turunkan layar sedikit, supaya tangan di atas kepala terlihat' : '';
  };
})();
