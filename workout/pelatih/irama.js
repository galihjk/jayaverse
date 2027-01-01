// irama.js — jam lagu. Menjawab "sekarang ketukan ke berapa?" dari jam pengeras suara (AudioContext), dan memainkan lagu buatan kode tepat
// pada jam yang sama. Gambar yang tersendat tidak menggeser lagu; PL.Irama.b menyusul dengan halus sesudahnya.
// Lagunya dari PL.Lagu (judul/kardio/lagu.js): contoh(sr) = bunyi dasar, langkah(n, info) = bunyi pada seperempat ketukan ke-n.
(function () {
  const PL = window.PL, { min, max, abs, exp, ceil } = Math;
  const I = PL.Irama = { b: 0, bpm: 120, jalan: false, geser: 0, volume: 0.5, redam: 1, nyala: true, paksaDiam: false, laju: 1, info: {} };
  let ac = null, keluar = null, bunyi = null, t0 = 0, b0 = 0, lanjut = 0, gema = null;
  I.siapkan = () => {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); const tekan = ac.createDynamicsCompressor(); tekan.threshold.value = -14; tekan.ratio.value = 4; keluar = ac.createGain(); keluar.gain.value = 0; keluar.connect(tekan).connect(ac.destination);
        // gema ruang kecil supaya bunyinya tidak kering
        gema = ac.createDelay(0.6); gema.delayTime.value = 0.23; const balik = ac.createGain(), masuk = ac.createGain(); balik.gain.value = 0.28; masuk.gain.value = 0.22; I.kirim = ac.createGain(); I.kirim.connect(masuk).connect(gema); gema.connect(balik).connect(gema); gema.connect(keluar);
        const c = PL.Lagu.contoh(ac.sampleRate); bunyi = {}; for (const k in c) { const q = ac.createBuffer(1, c[k].length, ac.sampleRate); q.copyToChannel(c[k], 0); bunyi[k] = q; }
      }
      ac.resume();
    } catch (e) { ac = null; console.warn('lagu tanpa bunyi:', e.message); }
  };
  const adaBunyi = () => !!ac && ac.state === 'running' && !I.paksaDiam && I.laju === 1, telat = () => min(0.35, ac.outputLatency || ac.baseLatency || 0) + I.geser;
  // mulai dari ketukan `dari`; info diteruskan ke lagu: { kunci, lagu, lapis }
  I.mulai = (bpm, info = {}, dari = 0) => { I.bpm = bpm; I.info = info; I.jalan = true; pasang(dari); };
  function pasang(b) { I.b = b; b0 = b; lanjut = ceil(b * 4 - 1e-6); if (ac) { t0 = ac.currentTime + 0.12 - telat(); const g = keluar.gain; g.cancelScheduledValues(ac.currentTime); g.setValueAtTime(0.0001, ac.currentTime); } }
  // ganti tempo di tengah jalan tanpa melompat ketukan
  I.tempo = bpm => { if (bpm === I.bpm) return; if (adaBunyi()) { b0 = (ac.currentTime - telat() - t0) * I.bpm / 60 + b0; t0 = ac.currentTime - telat(); } I.bpm = bpm; };
  I.berhenti = () => { I.jalan = false; if (ac) { keluar.gain.cancelScheduledValues(ac.currentTime); keluar.gain.setTargetAtTime(0, ac.currentTime, 0.12); } };
  // dt = waktu nyata sejak gambar sebelumnya (tidak dipotong)
  I.maju = dt => {
    if (!I.jalan) return; const spb = 60 / I.bpm; I.b += dt * I.laju / spb; if (!adaBunyi()) { b0 = I.b; if (ac) t0 = ac.currentTime - telat(); lanjut = max(lanjut, ceil(I.b * 4)); return; }
    const kini = ac.currentTime, tuju = (kini - telat() - t0) / spb + b0, g = tuju - I.b; if (abs(g) * spb > 0.6) I.b = tuju; else I.b += g * (abs(g) * spb > 0.03 ? 1 - exp(-dt / 0.08) : min(1, dt * 4));
    keluar.gain.setTargetAtTime(I.nyala ? I.volume * I.redam : 0, kini, 0.10);
    for (;; lanjut++) { const t = t0 + telat() + (lanjut / 4 - b0) * spb; if (t > kini + 0.28) break; if (t < kini - 0.02 || !I.nyala) continue; for (const [nama, nada, kuat, geser] of PL.Lagu.langkah(lanjut, I.info)) main(nama, nada, kuat, max(kini, t + (geser || 0) * spb)); }
  };
  const GEMA = { angklung: 1, petik: 1, paduan: 0.7, tepuk: 0.5 };
  function main(nama, nada, kuat, t) { const q = bunyi[nama]; if (!q) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = q; s.playbackRate.value = 2 ** (nada / 12); g.gain.value = kuat; s.connect(g); g.connect(keluar); if (GEMA[nama]) { const h = ac.createGain(); h.gain.value = GEMA[nama]; g.connect(h).connect(I.kirim); } s.start(t); }
  I.bunyikan = (nama, nada = 0, kuat = 0.3) => { if (adaBunyi() && I.nyala) main(nama, nada, kuat, ac.currentTime); };
  // selisih = jarak langkah pelatih dari lagu saat ini (dtk)
  I.keadaan = () => ({ audio: ac ? ac.state : 'tidak ada', telat: ac ? telat() : 0, selisih: ac && I.jalan && adaBunyi() ? I.b * 60 / I.bpm - (ac.currentTime - telat() - t0) - b0 * 60 / I.bpm : 0 });
})();
