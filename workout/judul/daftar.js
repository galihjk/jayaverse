// daftar.js — judul (cerita) yang tampil di galeri, urut sesuai tampilan. Isi tiap judul ada di judul/<id>/ dan baru
// diunduh setelah judul itu dimainkan; yang dimuat galeri hanya data di sini + judul/<id>/sampul.jpg.
// Menambah judul: buat folder judul/<id>/ (lihat CLAUDE.md), lalu tambahkan satu entri di sini.
//   jenis    = kelompok besar permainan ("Olahraga"); disiapkan kalau kelak ada judul selain olahraga
//   ringkas  = satu kalimat untuk kartu galeri; deskripsi = paragraf untuk halaman rincian
//   rincian  = [label, isi] yang tampil di halaman rincian, bebas ditambah per judul
//   halaman  = (opsional) judul dengan halaman permainan sendiri; tombol Mulai membuka halaman itu dan membawa pilihan
//              pemain & tingkat. Tanpa ini, judul dimainkan mesin video di js/.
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
  {
    id: 'dumbbell', nama: 'Mengangkat Langit', halaman: 'judul/dumbbell/index.html',
    jenis: 'Olahraga', genre: ['Latihan dumbbell', 'Kelas dipandu', 'Fantasi'],
    cocok: 'Dewasa', durasi: '±20 menit',
    ringkas: 'Angkat tiga pulau dari laut awan dengan latihan dumbbell. Versi uji.',
    deskripsi: 'Tiga pulau tenggelam di laut awan karena lama tidak dikunjungi. Berlatihlah dengan dumbbell bersama ' +
      'Sekar yang tenang dan Damar yang ceria. Setiap gerakan mengangkat pulau sedikit demi sedikit, dari ' +
      'sore sampai malam berbintang. Tidak ada adu cepat, dan boleh berhenti kapan saja.',
    rincian: [
      ['Cocok untuk', 'Orang dewasa sehat, sendiri atau berdua'],
      ['Perlu disiapkan', 'Sepasang dumbbell per orang, air minum, dan lantai kosong di sekitarmu'],
      ['Gerakan', 'Squat, row, deadlift, shoulder press, lunge, curl, ditambah satu gerakan penutup'],
      ['Susunan', 'Pemanasan, tiga pulau, jembatan cahaya, pendinginan'],
    ],
  },
  {
    id: 'kardio', nama: 'Membangunkan Pagi', halaman: 'judul/kardio/index.html',
    jenis: 'Olahraga', genre: ['Kardio', 'Kelas dipandu', 'Musik'],
    cocok: 'Dewasa', durasi: '±20 menit',
    ringkas: 'Bergerak mengikuti lagu dan nyalakan lampu kampung sampai pagi. Tanpa alat. Versi uji.',
    deskripsi: 'Kampung Fajar masih gelap. Ikuti langkah Sekar dan Damar mengikuti irama lagu: setiap gerakanmu menyalakan ' +
      'lampu gang, membuka warung, lalu menerangi lapangan sampai matahari terbit. Tidak ada nilai tepat atau meleset, dan versi ' +
      'tanpa lompat selalu diperagakan.',
    rincian: [
      ['Cocok untuk', 'Orang dewasa sehat, sendiri atau berdua'],
      ['Perlu disiapkan', 'Sepatu olahraga, air minum, dan lantai rata yang kosong di sekitarmu'],
      ['Gerakan', 'Jalan, langkah samping, tumit, langkah V, lutut naik, lari kecil, buka-tutup, tekuk lalu raih'],
      ['Susunan', 'Pemanasan, tiga tempat di kampung tanpa putus (jalan pelan di antaranya), pendinginan'],
    ],
  },
];
