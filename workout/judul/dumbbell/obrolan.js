// obrolan.js — obrolan ringan Sekar (S) dan Damar (D) selama istirahat. permainan.js memilih yang paling lama tidak terdengar, jadi
// sesi berikutnya berbeda. Menambah obrolan = menambah satu entri di sini; id tidak boleh diganti karena dipakai untuk riwayat.
// Gaya bahasa: PEDOMAN-DIALOG.md di root repo.
// Tiap obrolan harus dibuka dan ditutup sendiri ("Eh, …", "Oh iya, …" → "Ya udah, iya.", "Iya, deh."), karena sesudahnya bisa muncul topik apa saja.
// ke = lawan bicara tiap kalimat: P pemain, R rekan, U pemain sambil menunjuk pulau. Obrolan ke rekan harus ditutup jawaban rekannya.
// syarat (boleh kosong, semua harus terpenuhi): pagi siang sore malam, jumat senin akhirpekan, berdua sendiri, pertama lagi lama kemarin,
// penuh (set barusan genap), pulau1 pulau2 pulau3 (hanya di pulau itu), usai-<gerakan> (gerakan itu termasuk dua set terakhir),
// hening (detik) = keduanya diam dulu selama itu sebelum kalimat pertama; diambil dari waktu istirahat, tidak menambah durasi.
// rekaman: true = semua kalimatnya sudah ada di suara/O-<id>-<nomor>.mp3. Kalau kalimatnya diubah, buang tandanya sampai direkam ulang.
// pendek: true = hanya dipakai saat sisa istirahat tidak cukup untuk obrolan biasa. Obrolan tanpa `rekaman` tidak diputar.
// rekaman: 'baru' = direkam dengan suara Voice Design kedua, MP3-nya di suara-baru/. Satu obrolan tidak boleh mencampur kedua suara.
// awal sesi2 sesi3 (sedang di pulau pertama / kedua / ketiga), kristal (kristalnya sudah tumbuh). Batasan: tanpa sindiran soal bentuk badan, tanpa janji hasil,
// tanpa mengaku tahu hal yang tidak dibaca kamera.
(function () {
  const N = window.NASKAH;
  N.obrolan = [
    // ---------- Bebas: boleh muncul kapan saja (8) ----------
    { id: 'tumben', rekaman: true, hening: 4, ke: 'RRR', isi: [['S', 'Tumben diem, Mar.'], ['D', 'Lagi ngatur napas.'], ['S', 'Oh. Kirain kenapa.']] },
    { id: 'favorit', rekaman: true, ke: 'PRRRR', isi: [['S', 'Minum dulu, ya.'], ['D', 'Siap! Ngomong-ngomong, kamu tau nggak gerakan favoritku?'], ['S', 'Gerakan minum?'], ['D', 'Kok tau?'], ['S', 'Dasar.']] },
    { id: 'tangga', rekaman: true, ke: 'RRRR', isi: [['D', 'Eh, kemarin aku naik tangga, lho. Nggak pakai lift.'], ['S', 'Wih! Kantormu kan di lantai empat. Olahraga?'], ['D', 'Iya, tapi naik tangganya cuma satu lantai. Sisanya naik lift.'], ['S', 'Yah, nggak jadi takjub, deh.']] },
    { id: 'galon', rekaman: true, ke: 'RRRRRR', isi: [['S', 'Oh iya, Mar. Galon di rumah udah diganti?'], ['D', 'Udah.'], ['S', 'Sama kamu?'], ['D', 'Sama mas-mas yang nganter.'], ['S', 'Ya ampun.'], ['D', 'Dia yang nawarin, kok!']] },
    { id: 'kursi', rekaman: true, ke: 'PRRP', isi: [['D', 'Eh, kalau besok badannya sakit, jangan salahin aku, ya.'], ['S', 'Pegal, Mar. Bukan sakit.'], ['D', 'Oh iya, pegal.'], ['S', 'Pegal sedikit itu wajar, nanti juga hilang. Kalau sampai sakit, istirahat dulu, ya.']] },
    { id: 'gorengan', rekaman: true, ke: 'RRRRRR', isi: [['D', 'Habis ini aku mau beli gorengan, ah.'], ['S', 'Jangan kebanyakan, lho.'], ['D', 'Satu aja, kok.'], ['S', 'Kemarin juga bilangnya satu.'], ['D', 'Satu kantong.'], ['S', 'Ya udah, bagi, ya.']] },
    { id: 'lemari', rekaman: true, ke: 'RRRRRR', isi: [['D', 'Oh iya, kemarin aku bantu ibuku geser lemari.'], ['S', 'Berat?'], ['D', 'Lumayan. Mana digesernya tiga kali.'], ['S', 'Baguslah, melatih otot sekaligus berbakti.'], ['D', 'Tapi ujung-ujungnya balik ke tempat semula.'], ['S', 'Lah.']] },
    { id: 'dumbbell', rekaman: true, ke: 'RRRRR', isi: [['D', 'Eh, dumbbell itu artinya apa, sih?'], ['S', 'Kalau diterjemahin, lonceng bisu.'], ['D', 'Hah? Kok lonceng?'], ['S', 'Dulu ada alat latihan yang ditarik kayak lonceng, tapi nggak bunyi.'], ['D', 'Oh, gitu. Baru tahu aku.']] },
    // ---------- Mengajak pemain menjawab. Angka di belakang kalimat = jeda menunggu jawaban (dtk). Tanggapannya harus cocok untuk jawaban apa pun (6) ----------
    { id: 'tanya-kabar', rekaman: true, syarat: 'awal', ke: 'PPP', isi: [['S', 'Oh iya, gimana kabarmu hari ini?', 3], ['S', 'Terima kasih, ya, sudah menyempatkan latihan.'], ['D', 'Iya, senang kamu datang.']] },
    { id: 'tanya-makan', rekaman: true, ke: 'PPR', isi: [['D', 'Eh, habis ini kamu mau makan apa?', 3], ['D', 'Wah, aku jadi lapar.'], ['S', 'Kamu kapan nggak laparnya?']] },
    { id: 'tanya-berat', rekaman: true, syarat: 'sesi3', ke: 'PRR', isi: [['S', 'Dari tadi, gerakan mana yang paling berat menurutmu?', 3], ['D', 'Kalau aku, semuanya.'], ['S', 'Jujur banget.']] },
    { id: 'tanya-hewan', rekaman: true, ke: 'PPRRR', isi: [['D', 'Tebak-tebakan, nih. Kuda apa yang diam aja di tempat?', 3.5], ['D', 'Kuda-kuda!'], ['S', 'Ya ampun, Mar.'], ['D', 'Lucu, kan?'], ['S', 'Nggak tau, ah. Mending minum aja.']] },
    { id: 'tanya-naik', rekaman: true, ke: 'PPRRRR', isi: [['S', 'Coba tebak, apa yang naik terus, nggak pernah turun?', 3.5], ['S', 'Umur.'], ['D', 'Oh, kirain harga cabai.'], ['S', 'Itu kadang turun, Mar.'], ['D', 'Kapan?'], ['S', 'Kapan-kapan.']] },
    { id: 'tanya-galon', rekaman: 'baru', ke: 'PPR', isi: [['D', 'Eh, kamu bisa ganti galon sendiri, nggak?', 3], ['D', 'Kalau aku sih, takut tumpah.'], ['S', 'Akhirnya ngaku juga.']] },
    // ---------- Gerakan yang baru saja dilakukan: kepakai buat apa sehari-hari (…-guna) dan asal namanya (…-nama) (6) ----------
    { id: 'g-squat-guna', rekaman: true, syarat: 'usai-squat', ke: 'PRRRR', isi: [['S', 'Squat tadi itu terpakai terus, lho. Tiap bangun dari kursi juga squat.'], ['D', 'Berarti aku sering latihan, dong.'], ['S', 'Sering bangun dari kursi?'], ['D', 'Sehari bisa sampai... dua kali.'], ['S', 'Baiklah.']] },
    { id: 'g-row-nama', rekaman: true, syarat: 'usai-row', ke: 'RRRRR', isi: [['D', 'Eh, row itu artinya apa, sih?'], ['S', 'Mendayung. Kan gerakannya narik gitu, kayak mendayung perahu.'], ['D', 'Aku sih perahunya digenjot.'], ['S', 'Itu perahu bebek!'], ['D', 'Oh iya.']] },
    { id: 'g-rdl-guna', rekaman: true, syarat: 'usai-rdl', ke: 'PRRRR', isi: [['S', 'Deadlift tadi terpakai sekali kalau mengambil barang di lantai. Pinggulnya mundur, punggungnya tetap lurus.'], ['D', 'Aku biasanya dijepit pakai jempol kaki.'], ['S', 'Ih, jorok.'], ['D', 'Lebih cepat, lho.'], ['S', 'Iya, deh. Terserah.']] },
    { id: 'g-press-guna', rekaman: true, syarat: 'usai-press', ke: 'PRRRR', isi: [['S', 'Press tadi terpakai kalau menaruh tas di bagasi kereta.'], ['D', 'Pantes, pas mudik kemarin tanganku pegal.'], ['S', 'Tasnya berat?'], ['D', 'Salah kereta. Naikinnya dua kali.'], ['S', 'Yee, kirain.']] },
    { id: 'g-lunge-nama', rekaman: true, syarat: 'usai-lunge', ke: 'RRRRR', isi: [['D', 'Eh, lunge itu artinya apa, sih?'], ['S', 'Gerakan maju yang cepat, kayak di olahraga anggar.'], ['D', 'Lah, kita kan mundur.'], ['S', 'Makanya ada reverse-nya.'], ['D', 'Oh iya, ya.']] },
    { id: 'g-curl-nama', rekaman: true, syarat: 'usai-curl', ke: 'RRRRRR', isi: [['D', 'Eh, curl itu artinya apa?'], ['S', 'Menggulung. Lengannya kan kayak digulung ke atas.'], ['D', 'Kirain keriting.'], ['S', 'Itu curly.'], ['D', 'Nah, mirip, kan.'], ['S', 'Iya, iya. Mirip.']] },
    // ---------- Tahap sesi: badan mulai hangat, lalu keringat dan napas di pulau terakhir. Jangan mengaku tahu keadaan pemain (3) ----------
    { id: 'hangat', rekaman: true, syarat: 'sesi2', ke: 'PRRR', isi: [['S', 'Biasanya kalau sudah di tengah-tengah begini, badan mulai enak diajak gerak.'], ['D', 'Iya. Tadi awal-awal lututku bunyi.'], ['S', 'Itu lutut? Kirain pintu.'], ['D', 'Ya ampun.']] },
    { id: 'keringat-b', rekaman: true, syarat: 'sesi3', ke: 'PP', isi: [['S', 'Kalau berkeringat, minum dulu sedikit, ya.'], ['D', 'Kalau belum keringetan juga nggak apa-apa. Tiap orang beda.']] },
    { id: 'gemetar', rekaman: true, syarat: 'sesi3 usai-lunge', ke: 'RRRR', isi: [['D', 'Kakiku gemetar, nih.'], ['S', 'Habis lunge emang suka gitu.'], ['D', 'Nanti pulangnya gimana, ya?'], ['S', 'Ya duduk dulu, lah.']] },
    // ---------- Waktu dan hari (4) ----------
    { id: 'sarapan', rekaman: true, syarat: 'pagi', ke: 'RRRRR', isi: [['D', 'Habis ini sarapan bubur, ah.'], ['S', 'Diaduk apa nggak?'], ['D', 'Nggak, lah.'], ['S', 'Lho, aku diaduk.'], ['D', 'Udah, jangan dibahas.']] },
    { id: 'makanmalam', rekaman: 'baru', syarat: 'malam', ke: 'RRRRRR', isi: [['D', 'Eh, kalau malam, depan rumahku suka ada nasi goreng lewat.'], ['S', 'Terus kamu beli?'], ['D', 'Ya gimana, kedengaran.'], ['S', 'Tiap malam?'], ['D', 'Dia lewatnya tiap malam.'], ['S', 'Ya udah, rezeki abangnya.']] },
    { id: 'jumat', rekaman: true, syarat: 'jumat', ke: 'PP', isi: [['S', 'Eh, hari Jumat, ya. Semoga berkah.'], ['D', 'Aamiin. Semoga kerjaan juga cepat beres.']] },
    { id: 'akhirpekan', rekaman: 'baru', syarat: 'akhirpekan', ke: 'PRRR', isi: [['D', 'Akhir pekan gini enaknya leyeh-leyeh.'], ['S', 'Terus kenapa kamu malah latihan?'], ['D', 'Lah, aku kan pelatihnya.'], ['S', 'Oh iya. Suka lupa.']] },
    // ---------- Keadaan pemain: berdua, sendiri, pertama kali, lama tidak datang, baru kemarin, set penuh (7) ----------
    { id: 'berdua1', rekaman: 'baru', syarat: 'berdua', ke: 'PRRR', isi: [['D', 'Enak, ya, latihannya berdua. Ada yang ngajakin.'], ['S', 'Kalau dua-duanya malas?'], ['D', 'Ya jajan berdua.'], ['S', 'Itu juga enak, sih.']] },
    { id: 'berdua2', rekaman: 'baru', syarat: 'berdua', ke: 'PRR', isi: [['S', 'Coba bilang ke sebelahnya, "Semangat, ya!"', 3], ['D', 'Semangat, ya, Sekar!'], ['S', 'Iya, kamu juga.']] },
    { id: 'sendiri2', rekaman: 'baru', syarat: 'sendiri', ke: 'PPP', isi: [['D', 'Enaknya latihan sendirian, mukanya bebas mau kayak gimana.'], ['S', 'Tenang, kami cuma melihat garis badanmu.'], ['D', 'Jadi aman.']] },
    { id: 'lama', rekaman: 'baru', syarat: 'lama', ke: 'PP', isi: [['S', 'Eh, kamu datang lagi. Senang, deh.'], ['D', 'Lama nggak ketemu! Pelan-pelan dulu aja, nggak usah langsung berat.']] },
    { id: 'kemarin', rekaman: 'baru', syarat: 'kemarin', ke: 'PP', isi: [['S', 'Baru latihan, sudah latihan lagi. Besok istirahat dulu, ya. Ototnya juga butuh.'], ['D', 'Kalau soal istirahat, aku ahlinya.']] },
    { id: 'pertama', rekaman: 'baru', syarat: 'pertama', ke: 'PP', isi: [['S', 'Kalau gerakannya masih kaku, nggak apa-apa. Namanya juga baru.'], ['D', 'Dulu, aku baru pemanasan udah nanya kapan selesainya.']] },
    { id: 'penuh1', rekaman: true, syarat: 'penuh', ke: 'PP', isi: [['D', 'Wih, barusan penuh semua!'], ['S', 'Iya, keren!']] },
    // ---------- Pulau yang sedang diangkat (3) ----------
    { id: 'pulau-a', rekaman: 'baru', syarat: 'pulau1', ke: 'RRRRRR', isi: [['D', 'Eh, kalau punya rumah di situ, kamu mau di sebelah mana?'], ['S', 'Dekat air terjun.'], ['D', 'Berisik, lho.'], ['S', 'Daripada dekat kamu.'], ['D', 'Lah.'], ['S', 'Bercanda.']] },
    { id: 'pulau-d', rekaman: 'baru', syarat: 'pulau2 kristal', ke: 'RRR', isi: [['D', 'Eh, kristalnya kalau kena matahari silau nggak, ya?'], ['S', 'Kamu kan pakai visor.'], ['D', 'Oh iya.']] },
    { id: 'pulau-f', rekaman: 'baru', syarat: 'pulau3', ke: 'UP', isi: [['S', 'Lihat garis tipis itu? Nanti di situ menaranya.'], ['D', 'Wih, tinggi juga, ya.']] },
    // ---------- Omongan pendek: pengisi sisa waktu yang tidak cukup untuk obrolan lain (5) ----------
    { id: 'p-angin', pendek: true, rekaman: 'baru', ke: 'RR', isi: [['S', 'Anginnya enak, ya.'], ['D', 'Iya, syal kita jadi terbang, kayak pahlawan.']] },
    { id: 'p-keren', pendek: true, rekaman: 'baru', ke: 'RR', isi: [['D', 'Tadi aku kelihatan keren nggak?'], ['S', 'Kelihatan capek.']] },
    { id: 'p-habisini', pendek: true, rekaman: 'baru', ke: 'RR', isi: [['D', 'Habis ini apa, sih?'], ['S', 'Pelatih masa nggak tahu?']] },
    { id: 'p-kilo', pendek: true, rekaman: 'baru', ke: 'RR', isi: [['S', 'Dumbbell-mu berapa kilo?'], ['D', 'Nggak seberat beban hidup.']] },
    { id: 'p-keringat', pendek: true, rekaman: 'baru', ke: 'RR', isi: [['D', 'Kok kamu nggak keringetan?'], ['S', 'Nggak kelihatan aja.']] }
  ];
  // kalimat yang ucapannya perlu direkam ulang dengan suara lama: teks untuk ElevenLabs (subtitle tetap). Hapus dari sini setelah rekaman barunya terpasang.
  const PERBAIKI = { 'O-g-lunge-nama-1': 'Eh, lanj itu artinya apa, sih?', 'O-gemetar-2': 'Habis lanj emang suka gitu.' };
  // tiap kalimat menjadi satu baris naskah: O-<id>-<nomor>
  N.obrolan.forEach(o => { o.baris = o.isi.map(([tokoh, teks, jeda], i) => { const id = `O-${o.id}-${i + 1}`; N.baris.push({ id, bagian: 'obrolan istirahat', tokoh, teks, ucap: PERBAIKI[id], perbaiki: !!PERBAIKI[id], rasa: o.ke[i] === 'R' ? 'mengobrol dengan rekan' : 'mengobrol dengan pemain', ke: o.ke[i], jeda, rekaman: o.rekaman === 'baru' ? 'suara-baru/' : o.rekaman ? 'suara/' : undefined }); return id; }); });
})();
