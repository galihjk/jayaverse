// obrolan.js — obrolan ringan Sekar (S) dan Damar (D) selama istirahat. permainan.js memilih yang paling lama tidak terdengar, jadi
// sesi berikutnya berbeda. Menambah obrolan = menambah satu entri di sini; id tidak boleh diganti karena dipakai untuk riwayat.
// Gaya bahasa: PEDOMAN-DIALOG.md di root repo.
// Tiap obrolan harus dibuka dan ditutup sendiri ("Eh, …", "Oh iya, …" → "Ya udah, iya.", "Iya, deh."), karena sesudahnya bisa muncul topik apa saja.
// ke = lawan bicara tiap kalimat: P pemain, R rekan, U pemain sambil menunjuk pulau. Obrolan ke rekan harus ditutup jawaban rekannya.
// syarat (boleh kosong, semua harus terpenuhi): pagi siang sore malam, jumat senin akhirpekan, berdua sendiri, pertama lagi lama kemarin,
// penuh (set barusan genap), pulau1 pulau2 pulau3 (hanya di pulau itu), usai-<gerakan> (gerakan itu termasuk dua set terakhir),
// awal sesi2 sesi3 (sedang di pulau pertama / kedua / ketiga), kristal (kristalnya sudah tumbuh). Batasan: tanpa sindiran soal bentuk badan, tanpa janji hasil,
// tanpa mengaku tahu hal yang tidak dibaca kamera.
(function () {
  const N = window.NASKAH;
  N.obrolan = [
    // ---------- Bebas: boleh muncul kapan saja (11) ----------
    { id: 'tumben', ke: 'RRR', isi: [['S', 'Tumben diem, Mar.'], ['D', 'Lagi ngatur napas.'], ['S', 'Oh. Kirain kenapa.']] },
    { id: 'favorit', ke: 'PRRRR', isi: [['S', 'Minum dulu, ya.'], ['D', 'Nah, ini bagian favoritku.'], ['S', 'Minum?'], ['D', 'Istirahatnya.'], ['S', 'Dasar.']] },
    { id: 'tangga', ke: 'RRRRRR', isi: [['D', 'Eh, kemarin aku naik tangga, lho. Nggak pakai lift.'], ['S', 'Wih. Sampai lantai berapa?'], ['D', 'Dua.'], ['S', 'Kantormu kan di lantai sembilan.'], ['D', 'Ya sisanya naik lift.'], ['S', 'Ya, yang penting naik.']] },
    { id: 'galon', ke: 'RRRRRR', isi: [['S', 'Oh iya, Mar. Galon di rumah udah diganti?'], ['D', 'Udah.'], ['S', 'Sama kamu?'], ['D', 'Sama mas-mas yang nganter.'], ['S', 'Ya ampun.'], ['D', 'Dia yang nawarin, kok!']] },
    { id: 'belanja', ke: 'RRRRR', isi: [['D', 'Aku tuh kalau belanja, bawa semua kantongnya sekali jalan.'], ['S', 'Yang kemarin telurnya pecah itu?'], ['D', 'Cuma dua, kok.'], ['S', 'Dua juga telur, Mar.'], ['D', 'Ya udah, iya. Besok dua kali jalan.']] },
    { id: 'kursi', ke: 'PP', isi: [['D', 'Besok kalau duduk terus bunyi "aduh", santai aja. Biasanya cuma pegal.'], ['S', 'Iya, pegal sedikit setelah latihan itu wajar. Tapi kalau nyerinya tajam, berhenti dulu, ya.']] },
    { id: 'gorengan', ke: 'RRRRRR', isi: [['D', 'Habis ini aku mau beli gorengan, ah.'], ['S', 'Lho, kan baru latihan.'], ['D', 'Satu aja, kok.'], ['S', 'Kemarin juga bilangnya satu.'], ['D', 'Satu kantong.'], ['S', 'Ya udah, bagi, ya.']] },
    { id: 'air', ke: 'PRRRR', isi: [['S', 'Sudah minum belum? Sedikit-sedikit saja.'], ['D', 'Aku bawa botol dua liter dari rumah.'], ['S', 'Wih, niat. Udah habis berapa?'], ['D', 'Belum dibuka.'], ['S', 'Ya dibuka dong, Mar.']] },
    { id: 'jemuran', ke: 'RRRRR', isi: [['S', 'Eh, Mar, tadi jemuran udah diangkat?'], ['D', 'Udah.'], ['S', 'Yakin?'], ['D', 'Kayaknya udah, deh.'], ['S', 'Semoga nggak hujan.']] },
    { id: 'lemari', ke: 'RRRRRR', isi: [['D', 'Oh iya, kemarin aku bantu ibuku geser lemari.'], ['S', 'Berat?'], ['D', 'Lumayan. Mana digesernya tiga kali.'], ['S', 'Terus balik ke tempat semula?'], ['D', 'Kok tahu?'], ['S', 'Ibuku juga gitu.']] },
    { id: 'dumbbell', ke: 'RRRRR', isi: [['D', 'Eh, dumbbell itu artinya apa, sih?'], ['S', 'Kalau diterjemahin, lonceng bisu.'], ['D', 'Hah? Kok lonceng?'], ['S', 'Dulu ada alat latihan yang ditarik kayak lonceng, tapi nggak bunyi.'], ['D', 'Oh, gitu. Baru tahu aku.']] },
    // ---------- Mengajak pemain menjawab. Angka di belakang kalimat = jeda menunggu jawaban (dtk). Tanggapannya harus cocok untuk jawaban apa pun (6) ----------
    { id: 'tanya-kabar', syarat: 'awal', ke: 'PPP', isi: [['S', 'Oh iya, gimana kabarmu hari ini?', 3], ['S', 'Terima kasih, ya, sudah menyempatkan latihan.'], ['D', 'Kami nggak bisa dengar jawabannya, sih. Tapi senang kamu datang.']] },
    { id: 'tanya-makan', ke: 'PPR', isi: [['D', 'Eh, habis ini kamu mau makan apa?', 3], ['D', 'Wah, aku jadi lapar.'], ['S', 'Kamu kapan nggak laparnya?']] },
    { id: 'tanya-berat', syarat: 'sesi3', ke: 'PRR', isi: [['S', 'Dari tadi, gerakan mana yang paling berat menurutmu?', 3], ['D', 'Kalau aku, semuanya.'], ['S', 'Jujur banget.']] },
    { id: 'tanya-hewan', ke: 'PPRRR', isi: [['D', 'Tebak-tebakan, nih. Kuda apa yang diam aja di tempat?', 3.5], ['D', 'Kuda-kuda!'], ['S', 'Ya ampun, Mar.'], ['D', 'Lucu, kan?'], ['S', 'Dikit.']] },
    { id: 'tanya-naik', ke: 'PPRRRR', isi: [['S', 'Coba tebak, apa yang naik terus, nggak pernah turun?', 3.5], ['S', 'Umur.'], ['D', 'Oh, kirain harga cabai.'], ['S', 'Itu kadang turun, Mar.'], ['D', 'Kapan?'], ['S', 'Ya udah, iya. Naik terus.']] },
    { id: 'tanya-galon', ke: 'PPR', isi: [['D', 'Eh, kamu bisa ganti galon sendiri, nggak?', 3], ['D', 'Kalau bisa, hebat. Kalau nggak, kita sama.'], ['S', 'Akhirnya ngaku juga.']] },
    // ---------- Gerakan yang baru saja dilakukan: kepakai buat apa sehari-hari (…-guna) dan asal namanya (…-nama) (6) ----------
    { id: 'g-squat-guna', syarat: 'usai-squat', ke: 'PRRRR', isi: [['S', 'Squat tadi itu terpakai terus, lho. Tiap bangun dari kursi juga squat.'], ['D', 'Berarti aku tiap hari latihan, dong.'], ['S', 'Berapa kali bangunnya?'], ['D', 'Dua.'], ['S', 'Lumayan, lah.']] },
    { id: 'g-row-nama', syarat: 'usai-row', ke: 'RRRRR', isi: [['D', 'Eh, row itu artinya apa, sih?'], ['S', 'Mendayung. Kan gerakannya narik gitu.'], ['D', 'Oh, pantesan. Kayak naik perahu bebek.'], ['S', 'Itu digenjot, Mar.'], ['D', 'Oh iya.']] },
    { id: 'g-rdl-guna', syarat: 'usai-rdl', ke: 'PRRRR', isi: [['S', 'Deadlift tadi terpakai sekali kalau mengambil barang di lantai. Pinggulnya mundur, punggungnya tetap lurus.'], ['D', 'Aku biasanya dijepit pakai jempol kaki.'], ['S', 'Ih, jorok.'], ['D', 'Cepat, lho.'], ['S', 'Iya, deh. Terserah.']] },
    { id: 'g-press-guna', syarat: 'usai-press', ke: 'PRRRR', isi: [['S', 'Press tadi terpakai kalau menaruh tas di bagasi kereta.'], ['D', 'Biasanya aku dibantuin, sih.'], ['S', 'Sama siapa?'], ['D', 'Ibu-ibu.'], ['S', 'Kasihan ibunya.']] },
    { id: 'g-lunge-nama', syarat: 'usai-lunge', ke: 'RRRRR', isi: [['D', 'Eh, lunge itu artinya apa, sih?'], ['S', 'Gerakan maju yang cepat, kayak di olahraga anggar.'], ['D', 'Lah, kita kan mundur.'], ['S', 'Makanya ada reverse-nya.'], ['D', 'Oh iya, ya.']] },
    { id: 'g-curl-nama', syarat: 'usai-curl', ke: 'RRRRRR', isi: [['D', 'Eh, curl itu artinya apa?'], ['S', 'Menggulung. Lengannya kan kayak digulung ke atas.'], ['D', 'Kirain keriting.'], ['S', 'Itu curly.'], ['D', 'Nah, mirip, kan.'], ['S', 'Iya, iya. Mirip.']] },
    // ---------- Tahap sesi: badan mulai hangat, lalu keringat dan napas di pulau terakhir. Jangan mengaku tahu keadaan pemain (3) ----------
    { id: 'hangat', syarat: 'sesi2', ke: 'PRRR', isi: [['S', 'Biasanya kalau sudah di tengah-tengah begini, badan mulai enak diajak gerak.'], ['D', 'Iya. Tadi awal-awal lututku bunyi.'], ['S', 'Itu lutut? Kirain pintu.'], ['D', 'Ya ampun.']] },
    { id: 'keringat-b', syarat: 'sesi3', ke: 'PP', isi: [['S', 'Kalau berkeringat, minum sedikit dulu, ya.'], ['D', 'Kalau belum keringetan juga nggak apa-apa. Tiap orang beda.']] },
    { id: 'gemetar', syarat: 'sesi3 usai-lunge', ke: 'RRRR', isi: [['D', 'Kakiku gemetar, nih.'], ['S', 'Habis lunge emang suka gitu.'], ['D', 'Nanti pulangnya gimana, ya?'], ['S', 'Ya duduk dulu, lah.']] },
    // ---------- Waktu dan hari (5) ----------
    { id: 'kopi', syarat: 'pagi', ke: 'PRRRRR', isi: [['D', 'Pagi-pagi gini biasanya aku masih megang kopi.'], ['S', 'Sambil lihat HP.'], ['D', 'Iya, sambil lihat HP.'], ['S', 'Terus kopinya dingin.'], ['D', 'Kok hafal?'], ['S', 'Tiap pagi gitu, Mar.']] },
    { id: 'sarapan', syarat: 'pagi', ke: 'RRRRR', isi: [['D', 'Habis ini sarapan bubur, ah.'], ['S', 'Diaduk apa nggak?'], ['D', 'Nggak, lah.'], ['S', 'Lho, aku diaduk.'], ['D', 'Udah, jangan dibahas.']] },
    { id: 'makanmalam', syarat: 'malam', ke: 'RRRRRR', isi: [['D', 'Eh, kalau malam, depan rumahku suka ada nasi goreng lewat.'], ['S', 'Terus kamu beli?'], ['D', 'Ya gimana, kedengaran.'], ['S', 'Tiap malam?'], ['D', 'Dia lewatnya tiap malam.'], ['S', 'Ya udah, rezeki abangnya.']] },
    { id: 'jumat', syarat: 'jumat', ke: 'PP', isi: [['S', 'Eh, hari Jumat, ya. Semoga berkah.'], ['D', 'Aamiin. Semoga kerjaan juga cepat beres.']] },
    { id: 'akhirpekan', syarat: 'akhirpekan', ke: 'PRRRR', isi: [['D', 'Akhir pekan gini biasanya aku bangun siang.'], ['S', 'Tadi juga.'], ['D', 'Tadi kan cuma telat dikit.'], ['S', 'Dua jam, Mar.'], ['D', 'Ya udah, iya.']] },
    // ---------- Keadaan pemain: berdua, sendiri, pertama kali, lama tidak datang, baru kemarin, set penuh (7) ----------
    { id: 'berdua1', syarat: 'berdua', ke: 'PRRR', isi: [['D', 'Enak, ya, latihannya berdua. Ada yang ngajakin.'], ['S', 'Kalau dua-duanya malas?'], ['D', 'Ya jajan berdua.'], ['S', 'Itu juga enak, sih.']] },
    { id: 'berdua2', syarat: 'berdua', ke: 'PRR', isi: [['S', 'Coba bilang ke sebelahnya, "Semangat, ya!"', 3], ['D', 'Semangat, ya, Sekar!'], ['S', 'Iya, kamu juga.']] },
    { id: 'sendiri2', syarat: 'sendiri', ke: 'PPP', isi: [['D', 'Enaknya latihan sendirian, mukanya bebas mau kayak gimana.'], ['S', 'Tenang, kami cuma melihat garis badanmu.'], ['D', 'Jadi aman.']] },
    { id: 'lama', syarat: 'lama', ke: 'PP', isi: [['S', 'Eh, kamu datang lagi. Senang, deh.'], ['D', 'Lama nggak ketemu! Pelan-pelan dulu aja, nggak usah langsung berat.']] },
    { id: 'kemarin', syarat: 'kemarin', ke: 'PP', isi: [['S', 'Baru latihan, sudah latihan lagi. Besok istirahat dulu, ya. Ototnya juga butuh.'], ['D', 'Kalau soal istirahat, tanya aku.']] },
    { id: 'pertama', syarat: 'pertama', ke: 'PP', isi: [['S', 'Kalau gerakannya masih kaku, nggak apa-apa. Namanya juga baru.'], ['D', 'Aku pertama kali squat malah jatuh duduk.']] },
    { id: 'penuh1', syarat: 'penuh', ke: 'PP', isi: [['D', 'Wih, barusan penuh semua!'], ['S', 'Iya, keren!']] },
    // ---------- Pulau yang sedang diangkat (3) ----------
    { id: 'pulau-a', syarat: 'pulau1', ke: 'RRRRRR', isi: [['D', 'Eh, kalau punya rumah di situ, kamu mau di sebelah mana?'], ['S', 'Dekat air terjun.'], ['D', 'Berisik, lho.'], ['S', 'Daripada dekat kamu.'], ['D', 'Lah.'], ['S', 'Bercanda.']] },
    { id: 'pulau-d', syarat: 'pulau2 kristal', ke: 'RRR', isi: [['D', 'Eh, kristalnya kalau kena matahari silau nggak, ya?'], ['S', 'Kamu kan pakai visor.'], ['D', 'Oh iya.']] },
    { id: 'pulau-f', syarat: 'pulau3', ke: 'UP', isi: [['S', 'Lihat garis tipis itu? Nanti di situ menaranya.'], ['D', 'Wih, tinggi juga, ya.']] }
  ];
  // tiap kalimat menjadi satu baris naskah: O-<id>-<nomor>
  N.obrolan.forEach(o => { o.baris = o.isi.map(([tokoh, teks, jeda], i) => { const id = `O-${o.id}-${i + 1}`; N.baris.push({ id, bagian: 'obrolan istirahat', tokoh, teks, rasa: o.ke[i] === 'R' ? 'mengobrol dengan rekan' : 'mengobrol dengan pemain', ke: o.ke[i], jeda }); return id; }); });
})();
