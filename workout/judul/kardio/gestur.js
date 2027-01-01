// gestur.js — gestur ucapan judul ini (nama gestur di pelatih/isyarat.js). Dimuat SESUDAH ../dumbbell/gestur.js, yang memuat gestur baris lama.
// Hanya untuk ucapan sambil berdiri; saat mengikuti lagu, tangan pelatih dipegang gerakannya.
(function () {
  const PL = window.PL;
  Object.assign(PL.GESTUR, { 'KB-1': 'dada>sapa/angguk', 'KB-2': 'dada>jago/lipat', 'KB-3': 'pinggang/kaget', 'KB-4': 'garuk>/geleng', 'KB-5': '/angguk', 'KB-6': 'pelan>ajak/angguk', 'KB-LAGI': 'sapa>/sapa', 'KN-3': 'jago/lipat', 'KN-4': 'kamu/garuk', 'KN-5': 'pasrah/kekeh' });
  Object.assign(PL.TUTUP, { 'KN-5': ['tawa', 'kekeh'] });
})();
