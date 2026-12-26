// deteksi-pekerja.js — Web Worker: MediaPipe berjalan di jalur terpisah supaya pelatih tidak menunggu setiap deteksi.
// Kodenya dibungkus fungsi lalu dijadikan Blob, supaya tetap jalan saat halaman dibuka langsung sebagai file (file://).
// Worker klasik (bukan modul), karena pemuat wasm MediaPipe memakai importScripts. Gambar tidak keluar dari komputer.
// Masuk: { mulai: 'CPU'|'GPU', mp, model, orang: 1|2 } atau { orang } lalu { gambar: ImageBitmap, t }. Keluar: { siap } | { landmarks, ms } | { galat }.
window.PL = window.PL || {};
window.PL.buatPekerja = () => new Worker(URL.createObjectURL(new Blob(['(' + function () {
let lm = null;
onmessage = async e => {
  const d = e.data;
  try {
    if (d.mulai) {
      const v = await import(d.mp + '/vision_bundle.mjs'), f = await v.FilesetResolver.forVisionTasks(d.mp + '/wasm');
      lm = await v.PoseLandmarker.createFromOptions(f, { baseOptions: { modelAssetPath: d.model, delegate: d.mulai }, runningMode: 'VIDEO', numPoses: d.orang || 2, minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5 });
      postMessage({ siap: true });
    } else if (d.orang) await lm.setOptions({ numPoses: d.orang });   // mencari 2 orang padahal hanya ada 1 membuat pencarian penuh diulang tiap bingkai
    else if (d.gambar) {
      const a = performance.now(), h = lm.detectForVideo(d.gambar, d.t); d.gambar.close();
      postMessage({ landmarks: h.landmarks, ms: performance.now() - a });
    }
  } catch (x) { postMessage({ galat: String(x && x.message || x) }); }
};
} + ')()'], { type: 'text/javascript' })));
