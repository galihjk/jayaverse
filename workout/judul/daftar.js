// daftar.js — judul (cerita) yang tampil di galeri, urut sesuai tampilan. Isi tiap judul ada di judul/<id>/ dan baru
// diunduh setelah judul itu dimainkan; yang dimuat galeri hanya data di sini + judul/<id>/sampul.jpg.
// Menambah judul: buat folder judul/<id>/ (lihat CLAUDE.md), lalu tambahkan satu entri di sini.
//   jenis    = kelompok besar permainan ("Olahraga"); disiapkan kalau kelak ada judul selain olahraga
//   ringkas  = satu kalimat untuk kartu galeri; deskripsi = paragraf untuk halaman rincian
//   rincian  = [label, isi] yang tampil di halaman rincian, bebas ditambah per judul
window.JW = window.JW || {};
JW.DAFTAR_JUDUL = [
  {
    id: 'pulau-naga', nama: 'Legenda Pulau Seribu Naga',
    jenis: 'Olahraga', genre: ['Petualangan', 'Fantasi', 'Alam'],
    cocok: 'Semua umur', durasi: '±17 menit',
    ringkas: 'Antar Telur Fajar pulang ke sarang Ratu Naga sebelum matahari terbenam.',
    deskripsi: 'Gempa kecil membuat Telur Fajar tergelincir dari puncak gunung, lalu berpindah dari satu penghuni pulau ' +
      'ke penghuni lain karena salah sangka. Susuri pantai, laut, hutan bakau, langit, dan savana bersama Kak Anti ' +
      'dan Bubu untuk mengembalikannya sebelum matahari terbenam.',
    rincian: [
      ['Cocok untuk', 'Semua umur, sendiri atau berdua dengan teman dan keluarga'],
      ['Gerakan', 'Jalan dan lari di tempat, geser, lompat, merunduk, kayuh, kepak, lempar, panjat'],
      ['Sambil belajar', 'Fakta alam: karang, bakau, awan, komodo, gunung api'],
    ],
  },
];
