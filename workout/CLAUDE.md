# Jayaverse Work Out — catatan untuk sesi game

Live: https://jayaverse.netlify.app/workout/ . Aturan proyek, lingkungan (path ffmpeg/Edge), dan cara pemilik bekerja
ada di `../CLAUDE.md`. Baca `RENCANA.md` untuk keputusan awal pemilik, cerita judul pertama, peta sesi, dan gerakan.
Prompt untuk alat AI luar (Codex, Dreamina, gambar, Suno, ElevenLabs) judul pertama ada di `prompt/`.

## Status (26-12-2026)
- **Judul pertama "Legenda Pulau Seribu Naga" lengkap**: Sesi 0–7 (Ruang Gerbang sampai Pendinginan), semua 151 baris
  naskah bersuara. Pemilik sudah memainkan seluruhnya (solo, Santai, kamera) dan durasinya "terasa pas" (simulasi
  berdua ±17 menit waktu sesi; tidak dipangkas).
- Masukan terakhir pemilik: merunduk sambil membungkuk tidak terbaca → sudah diperbaiki (lihat `jongkok` di bawah),
  **belum dicoba ulang dengan kamera**.
- Aset sudah dipisah per judul (lihat "Judul"); pemain hanya mengunduh judul yang dipilih.
- Belum diuji dengan kamera sungguhan secara khusus: kepak, lempar, panjat, Daya Khayal berdua, gabung/keluar dengan
  orang sungguhan (ambang 2 dtk / 6 dtk), interval lari.

## Pekerjaan berikutnya
1. **Judul kedua "Mengangkat Langit"** (dumbbell): versi uji sudah tayang (27-12-2026) dengan musik dan sampul dari pemilik; suara
   MP3 baru pembukanya, 7 baris (naskah versi 7, 299 baris; jumlah pastinya di `prompt/daftar-rekam.html`). **Gerbang, pencari posisi dan jeda belum dicoba dengan orang sungguhan.** Urutannya: pemilik mencoba → perbaiki → gerakan diperiksa orang yang paham latihan beban → suara dan musik
   (`judul/dumbbell/prompt/`) → rilis. Klip Dreamina untuk pembuka/penutup diputuskan setelah pemilik mencoba.
2. Tombol **"Powered by Netlify"** muncul di pojok kanan bawah situs, tepat di area Gelang Jaya (HUD). Pemilik diminta
   mengecek pengaturannya di dasbor Netlify; kalau tidak bisa dimatikan, cari jalan lain.
3. Setel ambang dari masukan uji kamera pemilik (tombol `T` menampilkan angka mentah). Geser yang dipermudah dan berpapasan beda
   tinggi (29-12-2026) **belum dicoba dengan kamera**.

## Mengangkat Langit (judul kedua, dumbbell, dewasa)
Halaman sendiri: `judul/dumbbell/index.html`, dibuka dari galeri lewat `halaman` di `daftar.js`. **Tidak memakai mesin `js/`** kecuali
`js/gerak.js`, karena panggungnya WebGL (bukan video) dan pelatihlah yang menentukan tempo. Bisa dibuka langsung sebagai file.
- `permainan.js`: alur (`URUT`), set, pulau, tulisan layar, hasil. `naskah.js`: ucapan (JS, bukan JSON, supaya jalan lewat `file://`).
  `obrolan.js`: obrolan istirahat. `suara.js`: ucapan, bunyi, musik. `RANCANGAN.md`: analisis gameplay, susunan, keselamatan. `prompt/`: aset yang perlu dibuat.
- **Tanpa hukuman** (keputusan rancangan): pemain memegang beban, jadi tidak ada kecepatan, nyawa, atau kombo. Ulangan separuh tetap
  mengangkat pulau setengahnya; berhenti awal = pulau tetap melayang. Gerakan yang sama sekali tidak terbaca kamera setelah 4 ulangan
  pelatih → pulau mengikuti tempo pelatih, dan hasilnya tertulis "ikut tempo pelatih", bukan 0.
- Set berakhir mengikuti pelatih (N ulangan) + tenggang ≤4 dtk. Santai: 8 ulangan, istirahat 60 dtk, ambang penuh ×0,78 (kecuali RDL,
  yang sudah rendah), Damar memperagakan versi dangkal, penutup lateral raise. Bugar: 10 ulangan, 45 dtk, penutup thruster.
  Lama sesi keduanya **sengaja sama** ±20 menit (keputusan pemilik 27-12-2026); bedanya kepadatan, dan itu dijelaskan di tombol tingkat.
  Layar hasil memberi anjuran jadwal dan naik tingkat hanya kalau sesi tamat. Pembagian tingkat disusun dari pedoman umum, belum diuji riset.
- **Akhir sesi keluar lagi lewat gerbang** (permintaan pemilik 29-12-2026): `pulang()` = kebalikan pembukaan gerbang; hasil latihan tampil di dinding di samping gerbang,
  dunia dan pelatih yang melambai terlihat di dalam lubangnya. Dipakai juga saat berhenti awal dan tanpa kamera. Jangan kembali ke panggung yang digelapkan.
- **Kamera adalah gerbang** (keputusan pemilik 27-12-2026): Kak Anti tampil di kalibrasi awal (`lewatGerbang`), di samping gerbang yang
  berisi gambar kamera dan makin terang kalau posisi makin pas. Cukup berdiri tegak; tidak ada jalan di tempat, dan ia tidak muncul lagi di akhir.
  **Tidak boleh menambah durasi**: sambutan (hanya pemain baru) diucapkan sambil posisi dibaca, dan panduan hanya kalau belum pas. Tanpa kamera,
  gerbang dilewati. Suaranya MP3 bersama dari `aset/suara/` (field `rekaman` di naskah), walau pelatih masih suara browser.
  Dinding gelap = bayangan `.busur`, jadi lubangnya tembus ke panggung. `#kam` dan `#status` dipindah ke gerbang lalu dikembalikan (`gerbang(b)`).
  **Semua urusan kamera dipegang Kak Anti** (keputusan pemilik): badan tidak utuh, keluar bingkai, dan jeda karena pemain pergi memakai rekaman
  `G-*` yang sudah ada, dengan potretnya di balon ucapan. Sekar dan Damar hanya melatih (termasuk ajakan menyerong, karena itu soal gerakan).
- Obrolan istirahat ada tiga jenis (`jenisObrol`): nyambung (gerakan barusan, tahap sesi), tanya (pelatih bertanya lalu diam menunggu jawaban;
  mikrofon **tidak** dipakai, jadi tanggapannya harus cocok untuk jawaban apa pun dan tidak pura-pura mendengar), dan bebas.
- **Bahasa lisan** (ulasan pemilik 28-12-2026: naskah lama terdengar seperti terjemahan): seluruh ucapan Sekar dan Damar ditulis ulang menurut
  `../PEDOMAN-DIALOG.md`. Candaan galon di pembuka (`B-SEKAR-3`, `B-DAMAR-4`) dibalas di istirahat terakhir (`C6-6`, `C6-4`, `C6-5`).
  Tiap cerita dan obrolan dibuka dan ditutup sendiri, karena sesudahnya bisa muncul topik apa saja (masukan pemilik).
- **Gestur mengikuti ucapan** (permintaan pemilik 28-12-2026): `gestur.js` memasangkan tiap baris naskah dan obrolan dengan gestur bernama dari
  `pelatih/isyarat.js` (pembicara, reaksi pendengar), ditambah reaksi penutup obrolan (`TUTUP`, mis. Sekar geleng-geleng sambil Damar tertawa). Mengubah
  jumlah kalimat obrolan = sesuaikan `gestur.js`; `uji-latihan.cjs` memeriksanya. Tanpa gestur bernama, dipakai gestur umum. Tidak dipakai saat dumbbell digenggam.
- **Masuk dan keluar obrolan dibuat pelan** (usul pemilik 28-12-2026): pegas dilunakkan saat berpindah antara sikap istirahat dan gestur (`lunak`), badan
  berputar dengan awalan pelan (`t.vh` di `roh.js`), dan pendengar baru menghadap sesudah rekannya mulai bicara (`PL.telatDengar`, hanya di kalimat pembuka).
- **Suara ketawa** (keputusan pemilik 28-12-2026): 6 klip dipakai berulang (`tawa` di `naskah.js`, `S.tawa`), hanya di penutup obrolan dan tidak setiap
  obrolan. Ketawa saat mendengar cukup gestur, supaya tidak mengganggu yang bicara. Tanpa subtitle. Sudah direkam 28-12-2026 (`tawa.ada: true`).
- Membaca naskah urut percakapan beserta gestur dan ketawanya: `judul/dumbbell/prompt/naskah-baca.html`.
- Saat pelatih menunggu jawaban pemain **tidak ada kotak "Giliranmu"**, cukup jeda kosong dan kedua pelatih menyimak (keputusan pemilik).
- **P1 selalu sisi kiri, P2 selalu sisi kanan** (keputusan pemilik; berlaku juga di Pulau Naga, di `js/gerak.js`). Pemain boleh bertukar tempat dan angkanya
  dibiarkan ikut sisi layar. Ukuran badan (`acuan`) diukur ulang di luar set kalau orangnya berganti. Sendirian: slot tidak berpindah karena orang lewat.
- Layar hasil memakai lagu tema galeri (`laguBersama` di `naskah.js`), supaya tidak mengunduh lagu 3 menit hanya untuk layar terakhir.
- **Dumbbell selalu ada di panggung** (`PL.alat` = `tangan` / `lantai`): diambil sesudah pemanasan dan di akhir istirahat, ditaruh di awal istirahat
  dan sebelum pendinginan, lewat gerakan `ambil`/`taruh` (`gantiAlat`), di dalam waktu yang sudah ada sehingga durasi tidak bertambah. Letaknya
  tetap di lantai (`PL.LETAK`); tangan dihitung mundur dari situ. Prototipe tanpa `PL.alat` memakai cara lama (dumbbell memudar).
- Ucapan tentang isi pulau memeriksa yang sudah tumbuh (`tumbuh()`, `PERLU`, syarat `kristal`), karena set bisa dilewati atau dihentikan lebih awal.
- **Naskah utama sengaja tetap, hanya obrolan istirahat yang dinamis** (keputusan pemilik 27-12-2026, supaya audio yang direkam sedikit).
  Petunjuk teknik urutannya tetap: set 1 `T-…-1`, set 2 `T-…-2`; gerakan penutup hanya satu set, jadi hanya punya `-1`.
- Musik latihan ada tiga (`latihan`, `latihan-2`, `latihan-3`): pulau ke-i dibuka lagu ke-i, lalu bergantian (`S.musik('latihan', i)`).
  Menambah lagu = taruh `musik/latihan-4.mp3` dan daftarkan di `musik` pada `naskah.js`.
- **Yang diucapkan harus terlihat** (masukan pemilik 27-12-2026: pulaunya dulu tak terlihat, sehingga pelatih "seperti berkhayal sendiri").
  Pulau ada di tengah, pelatih berdiri lebih renggang, siluet pulau di latar dihapus. Satu set = satu bagian pulau (`tahap`: rumput → pohon →
  air terjun → rumah, dst.); yang belum tumbuh tampil sebagai garis cahaya, dan keterangannya ada di bawah pulau. Tiap repetisi mengirim
  arus tenaga dari angka pemain (`PL.alir`) ke bagian yang sedang tumbuh. Ucapan `J-<pulau>-<bagian>` hanya keluar kalau bagian itu benar-benar
  jadi; `PERAGA` memperagakan kalimat pembuka. Jangan menulis cerita tentang hal yang tidak ada di layar. Bagian yang kurang dilengkapi
  pelatih di akhir pulau, jadi pulau selalu jadi.
- **Hitung mundur** (`hitungMundur`): angka besar di tengah atas; contoh pelatih selalu berjumlah utuh lalu ia berhenti di posisi awal
  (`PL.keadaan.henti`) ±3 dtk sebelum 0. Gerakan yang dimulai dengan membuang napas didahului tarik napas, sebelum contoh maupun sebelum
  set (`PL.napasPaksa` mengatur napas pelatih saat menunggu). Gambar paru-paru di tengah bawah mengikuti napas yang sama. Jangan menulis
  "tahan" di baris napas: "Tahan" pada gerakan berarti menahan posisi, bukan napas.
- **Napas selalu bergantian tarik → buang** (masukan pemilik), diawali tarik dan ditutup buang di setiap set, pemanasan, dan peregangan:
  `PL.napasFase` menggabung tahap searah yang berurutan, `hembus()` menutup gerakan yang berakhir dengan tarik napas. Setelah mengubah
  `tahap`, periksa urutannya; menahan posisi yang lama harus diisi tarik lalu buang.
- **Siapa bicara kepada siapa** (masukan pemilik): `ke` pada tiap baris naskah → `PL.arahBicara`: `P` wajah dan tangan ke kamera, `R` saling
  berhadapan (nama di layar "Damar → Sekar"), `U` menunjuk pulau. Kamera mendekat pelan ke pembicara (`st.fokus`), hanya saat
  mengobrol, tidak saat latihan. Saat latihan yang bicara cukup menoleh ke kamera (`H.keKamera`), karena badannya sering menyamping dan dulu
  tampak berbicara ke tempat kosong (masukan pemilik 28-12-2026). Obrolan ke rekan **harus ditutup jawaban rekannya**, lalu keduanya tertawa kecil (`PL.tawa`).
- **Kemajuan sesi** (ide pemilik): bilah di tepi atas + "Menit 10 dari ±20", dari `rencana()` (perkiraan lama tiap bagian; angka tetap untuk
  pemanasan dan pendinginan, jadi perbarui bila isinya berubah). Jeda tidak dihitung. `W-*` diucapkan di istirahat pertama pulau 2,
  yang jatuh di sekitar pertengahan; kata "setengah jalan" jangan dipakai untuk separuh set.
- **Cerita dan rincian hanya di waktu istirahat** (masukan pemilik); di pembuka, pemanasan, dan sesudah set cukup kalimat pendek.
- Di akhir, pulau naik melewati kepala pelatih dan kamera mundur (`M.terangkat`, `pandang`) sebelum "Lihat ke atas" diucapkan.
- **Obrolan istirahat** (`istirahat()`, `obrolan.js`): waktu istirahat diisi obrolan pendek yang dipilih dari yang paling lama tidak terdengar
  (riwayat `jayaverse-dumbbell-obrolan`), menurut syarat (jam, hari, berdua, pulau, dst.).
- **Cerita pulau (`CERITA` C1..C6) "sekali dengar"** (setuju pemilik 29-12-2026): didahulukan sampai pernah diputar, dicatat walau sesinya dihentikan, lalu ikut
  antrean seperti obrolan biasa di pulau dan putarannya sendiri. Dulu ditentukan oleh sesi yang tamat, sehingga terulang bila sesi pertama tidak selesai.
- **Obrolan sesi sebelumnya dihindari** (`BARU_SAJA`); bila sisa waktunya pendek dan tidak ada yang segar, diisi gerakan saja. Angkanya dari simulasi: makin banyak
  dihindari, makin sering istirahat Bugar tanpa obrolan.
- **Omongan pendek** (`pendek: true`, naskah dikoreksi pemilik 29-12-2026): mengisi sisa waktu yang tidak cukup untuk obrolan biasa. Direkam
  dengan suara kedua (`suara-baru/`), jadi ikut daftar rekam ulang. Obrolan tanpa `rekaman` tidak diputar, supaya suara browser tidak menyela.
- **Istirahat tidak boleh kaku** (masukan pemilik 29-12-2026: "diem tegak, terpaku pada pijakannya"): pelatih berjalan mendekat dan berpindah (`pindah`, `PL.tempat`),
  dan jeda antarobrolan diisi gerakan pelan (`sela`, gestur `SELA`). Diam sungguhan hanya di obrolan "tumben". Langkahnya pelan, rendah, dan jarang (masukan pemilik: "dilembutkan, sewajarnya aja"). Sebelum mengambil dumbbell keduanya kembali ke tempat.
- Tidak ada isyarat silang tangan untuk jeda (tangan memegang dumbbell): Spasi, Esc, atau tombol; pindah tab = jeda. → = lewati.
- **Pencari posisi** (permintaan pemilik 27-12-2026, meniru Pulau Naga): panel besar dengan gambar kamera di awal; selama bermain
  panelnya hanya garis badan. Semua pemain hilang ±4 dtk → permainan menunggu (`M.tahan`: `cari` → `hitung` → lanjut dari awal
  repetisi yang terpotong; ucapan yang terpotong diulang). Lanjut dari Spasi lewat jalur yang sama, karena pemain harus berjalan
  kembali dan mengambil dumbbell. Saat istirahat tidak menunggu: pemain boleh pergi minum. Satu dari dua pemain pergi = lanjut sendiri.
- **Pelatih jangan cerewet** (masukan naskah pemilik): satu petunjuk teknik dan satu penyemangat per set; cerita dan humor di waktu
  istirahat; ucapan tidak boleh mengaku tahu hal yang tidak dibaca kamera (mis. napas) atau memberi kesan gagal. Kata yang dilihat
  pemain "repetisi"/"gerakan", bukan "ulangan". Cerita pembuka bawaannya mati setelah pemain pernah tamat.
- Suara: selama `suara: false` di `naskah.js`, dipakai suara bahasa Indonesia bawaan browser (suara "Online" milik Edge mengirim
  teks naskah, bukan data pemain, ke Microsoft); tanpa itu, teks saja. Setelah MP3 ada, ubah menjadi `true`.
- **Suara Damar tidak harus gagah** (keputusan pemilik 28-12-2026, menggantikan prinsip lama): acuannya rekaman pembuka di `judul/dumbbell/suara/` yang ia
  setujui; hangat, spontan, dan nadanya boleh naik saat gelagapan atau bersemangat. Jangan direndahkan atau diminta diulang karena kurang berat.
- Embusan napas di rekaman memakai petunjuk `[sighs]` saja; "Fyuh" yang ditulis ikut dibaca sebagai kata (temuan pemilik). Subtitle tetap `teks`, rekaman memakai `ucap`.
- **Obrolan sudah diperiksa pemilik satu per satu** (28-12-2026). Jumlahnya tidak harus tetap; hasil simulasi: di bawah ±30, obrolan yang sama makin sering terulang antarsesi, dan yang tanpa syarat (`Bebas`) sebaiknya tidak dikurangi lagi. Bila penyemangat ditambah: mengajak, bukan menekan (dibahas lagi bila pemilik minta).
- Obrolan "tumben" memakai `hening: 4` di `obrolan.js`: keduanya diam ±4 detik dulu (Damar mengatur napas, Sekar melirik), supaya tegurannya masuk akal. Diambil dari waktu istirahat.
- **Rekaman ElevenLabs dibuat sebagai percakapan panjang** lalu dipotong per kalimat. `uji/naskah-rekam.cjs` menyusun baris yang belum direkam menjadi
  `prompt/naskah-rekam.html`. Cara potong: `silencedetect` (−38 dB, 0,12 dtk) + transkripsi lokal (filter `whisper` ffmpeg, model ggml-small) untuk mencocokkan
  kalimat; volume −17 LUFS (setara Kak Anti), mono 96 kbps. Baris yang sudah ada diberi `"rekaman":"suara/"`, jadi boleh dicicil. Untuk obrolan: `rekaman: true` per obrolan di `obrolan.js`, hanya kalau semua kalimatnya sudah ada; kalau kalimatnya diubah, buang tandanya dan hapus MP3-nya. ElevenLabs menerima paling banyak 50 baris sekali buat.
- Tombol "Salin untuk ElevenLabs" di halaman naskah rekam menyalin HTML `<div data-voiceid>` per ucapan, supaya tokohnya ikut tertempel. Kode suara dikenali dari hasil
  salin pemilik (kotak biru), disimpan di browser saja, tidak ditulis di repo.
- **Suara kedua, ditandai** (keputusan pemilik 28-12-2026, karena kredit habis): 12 obrolan terakhir dan 5 omongan pendek direkam dengan Voice Design baru, disimpan di `suara-baru/` dengan
  `rekaman: 'baru'`. Diganti suara lama bulan depan, atau dibiarkan kalau pemilik merasa sudah mirip. Daftar ulangnya: `naskah-rekam.cjs ulang`.
- **Rekam ulang Januari 2027** (kredit ElevenLabs baru, suara lama): `O-g-lunge-nama-1` dan `O-gemetar-2`, karena "lunge" terbaca "lunja"/"lunye"; teks rekamannya "lanj" (`PERBAIKI` di `obrolan.js`),
  subtitle tetap "lunge". Naskahnya rekaman pertama di `prompt/naskah-rekam.html` (`naskah-rekam.cjs ulang`). Rekaman terakhir di halaman itu = `V-SAPA-1..5`,
  sapaan Kak Anti khusus video YouTube (suara Kak Anti, bukan Sekar/Damar); tidak dipakai di permainan.
- **Gestur yang terpotong kembali pelan** (temuan pemilik 30-12-2026): saat istirahat habis atau dilewati di tengah gestur, sasaran tangan digeser bertahap (`H.alih` di `roh-hidup.js`).
  `regang` butuh 3 dtk, jadi hanya dipilih kalau jedanya cukup (`LAMA_REGANG`). Ujinya `node uji/uji-peralihan.cjs`. "Mulai!" bertahan 1 dtk sambil gerakan pertama berjalan (`LAMA_ABA`).
- **Video YouTube** dibuat dari kode, bukan rekam layar: `uji/rekam-video.cjs` + parameter `rekam` (gerbang pembuka tanpa kamera). Intro yang disetujui pemilik 29-12-2026: cuplikan
  gerakan 3–5 dtk → `V-SAPA` di gerbang dengan info di layar mengikuti ucapannya → masuk gerbang. **Belum dibuat**; menunggu rekaman Januari 2027.
- Sementara belum direkam, Damar memakai suara laki-laki Edge (Ardi) yang direndahkan (`NADA`; coba nilai lain dengan `?nada=0.7`); Chrome tidak punya suara laki-laki.
- Deteksi di sesi berdua pemilik (27-12-2026) hanya 3/dtk, 401 ms; di pengujian ±100 ms berdua dan sebabnya belum ditemukan. Menurunkan
  piksel atau gambar/dtk **tidak** mempercepatnya (sudah diukur). `#catatan` kini mencatat lama deteksi per seperempat sesi, baterai, dan
  berapa detik tiap pemain tidak terbaca beserta alasannya. Penghitung tetap 8/8 pada 2,4 deteksi/dtk selama titik badannya benar.
- Hasil disimpan di `localStorage` `jayaverse-dumbbell` (60 sesi terakhir), hanya di perangkat itu.
- Uji pemain pergi: `PL.Kamera.kosong = true`. Uji: `?otomatis&bisu&tiruan=1|2&pemain=2&laju=3&mulai=pemanasan|1|2|3|jembatan|pendinginan&hanya&n=4&tanpa`. `laju` ≤3 bila memakai
  pemain tiruan. Selesai = `#hasil` tampil; angkanya di `#catatan`. Pemain tiruan kedua sengaja bergerak 62%.

## Membangunkan Pagi (judul ketiga, kardio tanpa alat, dewasa)
`judul/kardio/`, dibangun 1-1-2027. Alasan lengkap, riset, dan batas buktinya di `judul/kardio/RANCANGAN.md`. **Belum diuji pemilik dengan
kamera sungguhan dan belum diperiksa instruktur.**
- **Lagu adalah jam.** `pelatih/irama.js` menjawab "ketukan ke berapa" dari jam AudioContext; pose = fungsi murni dari ketukan
  (`PL.poseIrama`), jadi gambar yang macet tidak membuat pelatih tertinggal. Jangan menjumlahkan `dt` untuk gerakan pelatih di judul ini.
- **Gerakan = jadwal mendarat** (`pelatih/gerak-irama.js`): tiap gerakan menyebut kaki mana menapak di ketukan berapa. Telapak yang menapak
  tidak mungkin meluncur, lompatan mengikuti gravitasi, dan panggul dihitung dari tumpuan. Menambah gerakan = satu entri `GERAK_IRAMA`,
  tambah patokan di `WAJAR` (`baca-gerak.js`), lalu `uji-irama.cjs`. Satu kalimat = 32 ketukan; gerakan hanya berganti di awal kalimat.
- **Kait di kode bersama**, semuanya diam bila tidak dipakai: `g.irama` di `roh-hidup.js` (melewati pegas) dan `roh.js` (partikel tangan
  dibatasi), `PL.dunia` di `roh-lukis.js` (menggantikan langit, lantai, pulau). Mengangkat Langit tidak memuat berkas barunya.
- **Lagu, kampung, dan sampul dibuat kode** (`lagu.js`, `kampung.js`): lagu Suno yang ada goyah temponya (diukur `uji/ukur-ketukan.cjs`),
  dan langkah tidak boleh meleset. Mengganti dengan lagu Suno berarti mengukur ketukannya dulu. Lapisan lagu bertambah selama kampung bangun.
- **Kamera hanya membaca banyaknya gerakan** dalam 4 detik, dibanding wajarnya gerakan itu dan pemanasan pemain sendiri. Tidak ada jumlah langkah,
  nilai ketukan, atau kalori: deteksi bisa hanya 3 kali per detik. Hasil akhir = waktu bergerak.
- **Tanpa rasa gagal:** lampu tetap menyala pelan walau pemain diam, sisanya dilengkapi pelatih di akhir tempat; 26 detik tak terbaca = ikut
  tempo pelatih. Silang tangan 2 detik sambil diam = jeda.
- **Sekar selalu versi tanpa lompat**; Damar melompat di Bugar, hanya di warung dan lapangan. Sesudah lapangan jalan makin pelan dulu.
- **Ucapan saat lagu paling panjang 6 kata**, satu per kalimat di luar aba-aba. 4-3-2-1 lewat angka dan bunyi, bukan suara.
- **Tanpa jeda berhitung waktu** (disetujui pemilik 1-1-2027, sesudah riset SKJ di `RANCANGAN.md`): antartempat ada `peralihan` dua kalimat lagu (jalan sambil
  tepuk tangan, lalu jalan pelan) di dalam lagu tempat itu sendiri, jadi musik tidak putus. Istirahat lewat Spasi atau silang tangan. **Ajakan minum hanya
  sebelum mulai dan sesudah selesai sambil duduk**, jangan ditaruh di tengah gerakan. Tidak ada obrolan istirahat di judul ini.
- Gestur lama, `suara.js`, dan Kak Anti diambil dari `judul/dumbbell/`. **Mengubah berkas itu ikut
  mengubah judul ini.** Gerbang dan pencari posisi masih salinan; kalau diubah, ubah di kedua `permainan.js`.
- Lelucon berulangnya alarm Damar (pembuka, lalu dibalas di penutup), bukan galon.
- Baris tanpa `rekaman` di `naskah.js` memakai suara browser. Daftar rekamnya `judul/kardio/prompt/daftar-rekam.html`.
- **Uji:** `node workout/uji/uji-irama.cjs` (`--bagian=satu|pasangan|ketukan|judul` untuk dijalankan bersamaan). Sesi penuh ±90 detik:
  `judul/kardio/index.html?otomatis=1&tiruan=1&bisu=1&laju=16`. Parameter lain di kepala `permainan.js`; `laju` selain 1 mematikan lagu.

## Pelatih dan panggung (`pelatih/`, dipakai bersama)
Dipakai permainan, `prototipe/roh.html` (panggung polos dengan tombol), dan `prototipe/uji-kamera.html`. Semua di `window.PL`.
- `PL.keadaan` mengatur panggung: `gerak`, `w`, `laju`, `jeda`, `zum`, `langit` (0 sore – 1 malam), `pulau` (jenis 0 air terjun, 1 kristal,
  2 mercusuar), `jembatan`. `PL.giliran` = siapa yang bicara. Halaman menumpang lewat `PL.tiapBingkai`. Cukup `<canvas id="k">`.
- `tanpaBeban` pada gerakan atau `PL.tanpaAlat` menghilangkan dumbbell (pemanasan, pendinginan).
- Dua pelatih faceless bervisor, perempuan berkerudung dan laki-laki (ide pemilik), digambar seluruhnya oleh kode tanpa file aset.
  Gayanya sosok khayal seperti lukisan: tanpa detail realistis (jari, kerut), dengan partikel, angin, dan jejak gerak. Prototipe
  pertama yang bergaya 3D realistis **ditolak pemilik** dan sudah dihapus (ada di riwayat git, commit 100c70b).
- `pelatih-tubuh.js`: ukuran kerangka. `pelatih-gerak.js`: IK dan pustaka gerakan. Gerakan baru = satu entri `PL.GERAKAN`: `tahap`
  (tempo + petunjuk + napas) dan `pose(u)`; `tangan.v` = genggaman relatif bahu, x ke arah luar badan.
- Uji: `?gerak=squat&siapa=dia-p&sudut=-45&zum=1.5&ty=0.85&polos`, foto dengan `uji/cdp.cjs` (syarat
  `!!(window.PL&&PL.keadaan&&PL.keadaan.siap)`).
- `langkah.js`: langkah kaki saat istirahat dan ambil/taruh. Telapak dikunci di lantai lalu dipindah bergantian, badan mengikuti; dumbbell di lantai dihindari.
  Saat latihan kaki kembali diatur pose. Uji: `node uji/uji-langkah.cjs` (telapak tidak meluncur, tidak menginjak dumbbell, sempat pulang).
- `roh-hidup.js`: pegas per bagian badan (panggul memimpin, lengan dan kepala menyusul), napas, perpindahan berat, kain, partikel.
  Hasil `pose()` wajib disalin sebelum diubah, karena memuat larik bersama (pernah membuat dumbbell naik perlahan).
- `roh-lukis.js`: badan bukan mesh, tetapi ruas membulat yang dihitung di shader (tanpa jari, tanpa kerut). Aura = siluet yang
  terseret angin dari bingkai ke bingkai. `roh.js`: merakit sosok, warna, pakaian, kamera, tombol.
- Napas sengaja terlihat: menarik napas = cahaya masuk ke dada; membuang napas = uap dari bibir, embusan angin, riak lantai.
  Embusannya harus menguat pelan dan **tidak boleh menggerakkan kamera**: dulu melompat dalam satu bingkai, sehingga semua pelatih tampak
  berdenyut di setiap gerakan (temuan pemilik 28-12-2026).
- **Pedoman tetap pemilik: pelatih selalu bergerak natural seperti orang sungguhan**, termasuk saat bicara (mengangguk, bergestur,
  menengok; yang tidak bicara menyimak dan ikut mengangguk). Contohnya gerakan `bicara`. `H.suara` (0–1) kini irama buatan;
  `PL.kuatSuara()` bisa mengisinya dari kekuatan MP3. Ia menggerakkan anggukan, gestur, serta batang suara di visor (pengganti mulut).
- **Dua pelatih tidak boleh tampak kembar** (masukan pemilik: saat istirahat dulu mengangguk bersamaan). Tiap `PL.Hidup` punya jam
  sendiri, selisih waktu yang berubah-ubah, dan kebiasaan acak (`TUGAS`: melirik rekan, bahu, leher, kibas, dumbbell, regang) yang
  tidak pernah sama dengan rekannya pada saat yang sama; lirikan kadang dibalas anggukan. Saat latihan hanya lirikan. Pelatih pertama
  tetap mengikuti petunjuk napas di layar.
- Kamera hidup (usul pemilik): lebih banyak diam, sesekali mengayun pelan lalu kembali. `?kamera=ayun|diam` untuk uji; `sudut` atau
  `polos` mematikannya.
- Efek (keputusan pemilik): aura penuh terasa seperti terbakar, jadi bawaannya efek tenang + **jejak artistik**. Tekstur jejak
  menyimpan "kesegaran" siluet per tokoh (R/G) yang memudar; garis konturnya menjadi gema gerakan. Badan diam = tanpa jejak.
- Seragam: visor besar + mikrofon mengikuti Kak Anti, emblem "J" Jayaverse / Jayanti Fun-Lab, motif kawung. Motif digambar di shader
  dalam koordinat lokal badan (`motif` + `lokal` pada tiap bagian), jadi ikut miring dan memendek bersama badan.
- Rok/tunik ditarik ke bentuk asal: bagian belakang menggantung lurus, bagian depan mengikuti kedua paha (masukan pemilik: saat
  front squat kain depan dulu tersingkap ke pinggang). Selalu cek squat dan lunge dari depan **dan** serong setelah mengubah kain.
- Kerudung lebar menutup bahu dan dada; bordirnya mengikuti tepi kain lewat jarak SDF, jadi tetap pas saat badan berputar.

### Kamera dan penghitung ulangan (`pelatih/kamera.js`, `latihan.js`; halaman uji `prototipe/uji-kamera.html`)
Menjalankan pelatih `roh.*` bersama deteksi kamera dan penghitung ulangan. Pemain berdiri jauh dari laptop, jadi tes terpandunya
berjalan sendiri dan berakhir dengan laporan teks yang disalin pemilik ke Claude. Uji pertama pemilik (26-12-2026, solo, menghadap
depan): 6 dari 8 gerakan 5/5; row 0/5, RDL 2/5. Setelah diperbaiki, uji ulang pemilik: row 5/5, RDL 4/5 (satu di 0,67; ambang RDL lalu
diturunkan ke 0,60), gambar 60/dtk, deteksi 12/dtk. **Belum diuji: berdua dengan orang sungguhan.**
- **Deteksi wajib di worker** (`deteksi-pekerja.js`), bawaannya **CPU**, dan gambar pelatih dibatasi ±1 juta piksel (`piksel`). Di jalur
  utama seperti `js/gerak.js` sekarang, gambar jatuh ke ±19/dtk. Dengan worker GPU pada layar pemilik (1280×665 skala 1,5) gambar dan
  deteksi berebut kartu grafis: ±43 gambar dan ±7 deteksi/dtk; CPU + batas piksel ±54–59 dan ±11–12 (berdua ±47 dan ±6, diukur saat memakai baterai). Ukur selalu dengan `SKALA=1.5`
  (lihat `cdp.cjs`), karena pada skala 1 worker GPU tampak lebih baik. Bandingkan: `?deteksi=pekerja-cpu|pekerja-gpu|utama&piksel=1.05`.
- **Row dan RDL diperagakan menyerong** (`serong` di `PL.GERAKAN`) dan pemain diminta ikut (temuan pemilik): dari depan, badan yang
  membungkuk hampir tidak memendek, dan MediaPipe bahkan bisa membacanya lebih panjang. Row dihitung dari tarikan siku dan tangan;
  kurang condong hanya memunculkan saran. Acuan ukuran badan disesuaikan dari panjang kaki saja, karena badan ikut memendek.
- `js/gerak.js` sengaja tidak diubah (dipakai Pulau Naga yang live): halaman uji memberinya `landmarker` pengganti dan memanggil
  `update` hanya saat ada hasil baru, dengan `dt` sejak hasil sebelumnya. Memindahkan Pulau Naga ke worker juga menarik, tetapi harus diuji ulang pemilik.
- Solo memakai `numPoses: 1` dan orang yang paling besar di gambar; dengan 2, MediaPipe mencari orang kedua terus-menerus.
- `latihan.js`: tiap gerakan diringkas menjadi u (0 = awal, 1 = penuh); satu ulangan = u melewati `penuh` lalu kembali. Ukurannya
  relatif terhadap badan pemain saat berdiri tegak, yang terus disesuaikan pelan. Setel `AMBANG_LATIHAN` dan
  rumus `PL.BACA` dari "kedalaman" dan "UKURAN BADAN" di laporan pemilik (squat pemilik ±0,8; gerakan tangan ±1).
- Uji: `node workout/uji/uji-latihan.cjs` (jalankan setiap mengubah `latihan.js`, `gerak.js`, atau `PL.GERAKAN`); pemain tiruan
  `uji/orang-tiruan.js` memproyeksikan pose pelatih menjadi landmark. Di browser: `?tiruan=1|2&otomatis=terpandu&ulangan=1&gerakan=squat`
  (dengan tiruan=2, salah satu pemain sengaja bergerak setengah). Lewat MediaPipe sungguhan: `EDGE_OPSI` di `cdp.cjs` + rekaman mjpeg; pelatih
  buatan kode pun dikenali MediaPipe sebagai orang, jadi rekamannya bisa dibuat dari `roh.html`. Ukur kelancaran satu browser saja.

## Peta kode
Skrip biasa (bukan modul), semuanya di bawah satu objek global `JW`, dimuat berurutan oleh `index.html`:
- `js/aset.js`: memuat aset **bersama** saat mulai (`aset/`, `data/naskah.json`) dan aset **judul** setelah judul
  dipilih (`aset.muatJudul(id)`), video latar (dua `<video>` per klip), `aset.sprite()` untuk sprite atlas. Alamat
  file selalu lewat `aset.urlMusik/urlVideo/urlSuara` (bersama atau folder judul aktif).
- `js/suara.js`: suara tokoh (`bicara(id)` → Promise selesai; `sela(id)` hanya kalau tidak ada yang bicara), musik
  dengan silang-pudar dan ducking, efek bunyi sintetis WebAudio. **MP3 yang belum ada tidak menghentikan alur**: baris
  tampil sebagai subtitle selama perkiraan waktu baca.
- `js/gerak.js`: kamera + MediaPipe Pose Landmarker (CDN jsdelivr, model lite dari Google Storage, maks. 2 orang) →
  fitur per pemain (langkah/irama, lompat, jongkok, geser, raih kiri/kanan, dua tangan, silang, kayuh, kepak,
  lempar, panjat, kursor tangan). Koordinat
  dicerminkan; ambang relatif "tors" (bahu→pinggul) dan ada di `AMBANG`. Garis dasar lutut/pinggul/tengah beradaptasi
  pelan, jadi kalibrasi hanya mengatur ulang garis dasar + memastikan badan utuh. Mode simulasi keyboard mengisi
  fitur yang sama.
- `js/dunia.js`: semua gambar di satu canvas. Proyeksi benda dari titik hilang (`vp` per zona, dalam koordinat video),
  Kak Anti (kiri bawah), Bubu, penghuni, Gelang Jaya, panel kamera (kanan atas; besar saat kalibrasi), layar uji.
- `js/sesi.js`: mesin waktu (`tunggu`, `sampai`, `selama`; berhenti saat jeda, dibatalkan saat ke menu) + `sesi0()`
  bersama (Ruang Gerbang, kalibrasi, pemanasan, Lobi) + aturan (bintang, pulih, celetukan berjarak waktu, Telur Fajar,
  Matahari Jingga per zona) + registri `JW.judul` (`daftar`, `aktif`, `alat` = fungsi bersama untuk alur judul).
- `judul/daftar.js`: judul yang tampil di galeri beserta rinciannya (genre, cocok untuk siapa, durasi, deskripsi). `judul/<id>/alur.js`: isi satu judul (lihat "Judul").
- `js/main.js`: menu (galeri judul → rincian judul), jeda (Spasi / tombol / silang tangan 2 dtk), keyboard, subtitle,
  putaran utama.
- `pelatih/` dan `judul/dumbbell/`: lihat dua bagian di atas; terpisah dari `JW` kecuali `js/gerak.js`.
- `uji/`: harness uji permanen (lihat "Cara menjalankan & menguji"). `prompt/`: prompt aset judul pertama (arsip).

## Judul (cerita)
Satu wahana (Ruang Gerbang + Lobi Pelangi + Kak Anti + Bubu), banyak judul/buku. **Pemain hanya mengunduh judul yang
dipilih** (keputusan pemilik 26-12-2026, menjelang judul kedua).
- **Menu dua tingkat** (keputusan pemilik 26-12-2026): halaman depan Jayaverse tetap satu kartu Work Out; `/workout/` dibuka
  dengan **galeri judul**, tiap kartu membuka **halaman rincian** (deskripsi, genre, cocok untuk siapa, pilihan pemain/tingkat,
  Mulai). Alasannya: pilihan judul harus jelas, dan galeri kelak bisa memuat judul selain olahraga (`jenis` di
  `daftar.js` disiapkan untuk itu). Alamat rincian = `/workout/#<id>`, supaya tombol Back browser kembali ke galeri dan
  satu judul bisa dibagikan langsung.
- Bersama: `aset/gambar` (Kak Anti, Bubu, ikon HUD), `aset/musik` (tema, menang, lobi), `aset/video/zona0-lobi-a`,
  `aset/suara` + `data/naskah.json` (baris `G-*`, `A-00-*` kecuali `A-00-BUKU`, `B-00-KENALAN`). Daftar musik/video
  bersama ada di `MUSIK_BERSAMA`/`VIDEO_BERSAMA` di `aset.js`; nama lain dicari di folder judul.
- Per judul `judul/<id>/`: `alur.js`, `naskah.json` (ID boleh sama dengan judul lain; MP3-nya dicari di folder judul),
  `gambar/`, `musik/`, `suara/`, `video/`, `sampul.jpg` (kartu galeri; dari klip zona, sisi kanan/bawah dipotong supaya
  watermark hilang, label "AI" kiri atas tetap ada).
- `alur.js` memanggil `JW.judul.daftar({ id, nama, lembar, gambarLepas, klipAwal, berikutnya, ringkasan, potret,
  buat(alat) })`. `buat` mengembalikan `{ lobi, urutan: [['S1', fn], ...] }`: `lobi()` = bagian Lobi milik judul
  (buku dibuka, peribahasa pembuka), dipanggil dari `sesi0`; `urutan` = zona judul setelah S0. `berikutnya` = null →
  layar akhir "Petualangan selesai!".
- `prompt/` berisi prompt aset Pulau Naga yang sudah dipakai. Alamat di dalamnya (`data/naskah.json`, `aset/...`) masih
  susunan sebelum dipisah: naskah dan aset khas Pulau Naga kini di `judul/pulau-naga/`. Judul baru perlu prompt baru.
- Judul dengan halaman sendiri (seperti `dumbbell`) cukup mengisi `halaman` di `daftar.js`; aturan `alur.js` tidak berlaku.
- Judul baru bermesin video: buat folder `judul/<id>/` dengan isi di atas, tambahkan satu entri di `judul/daftar.js`. Tes langsung:
  `?judul=<id>&mulai=S3`.
- **Belum dipisah:** gambar makhluk/benda khas Pulau Naga masih di `dunia.js` (kepiting, elang, komodo, Ratu, jembatan,
  sarang, …) dan penangan modus (`saatKayuh` laut/danau, `saatKepak`, `saatPanjat`, `saatLempar`) masih di `sesi.js`,
  begitu juga Telur Fajar/Matahari Jingga di HUD. Itu kode, bukan unduhan besar. Judul kedua ternyata tidak memakai
  mesin ini, jadi pemindahannya ditunda sampai ada judul video berikutnya.

Keputusan teknis:
- **Video dijangkar ke kiri atas** (cover), jadi yang terpotong selalu kanan/bawah: label "AI" tidak pernah hilang.
- Elemen video ditempel ke halaman (kotak 2 px nyaris transparan) dan semua klip mulai diunduh begitu aset dimuat.
  Klip yang error/macet dimuat ulang otomatis; selama belum siap tampil latar cadangan ungu, bukan hitam (laporan
  layar hitam di laptop pemilik 26-12-2026, penyebab pastinya belum diketahui). Status video ada di layar `T`.
- **Pemain bisa gabung/keluar di tengah permainan** (permintaan pemilik). `p.ikut` = sedang bermain; `g.aktif()`
  hanya berisi yang ikut, `g.jumlah` hanya pilihan awal di menu. Kamera selalu mendeteksi 2 orang dan mengisi dua slot;
  identitas dijaga dari posisi terakhir yang masih segar (< 3 dtk), jadi P1 tidak tertukar. Orang di slot kosong yang
  berdiri utuh ±2 dtk (dan tidak jauh lebih kecil dari temannya) **gabung**; pemain yang hilang > 6 dtk saat temannya
  masih terlihat **keluar**; pemain terakhir tidak pernah dikeluarkan. Kode yang menilai per pemain harus memakai
  `p.i` (bukan indeks di `aktif()`), jumlah pemain pakai `nP()` di sesi, wilayah kursor pakai `g.wilayah(p)` (dibagi
  menurut posisi berdiri). Simulasi: tombol J. Uji logika kamera: pose buatan di Node lewat `landmarker` palsu.
- Kecepatan video = irama langkah tim (rata-rata pemain). Benda mendekat dengan laju 0,55 + 0,45 × kecepatan,
  supaya tetap datang walau pemain berhenti. Rintangan **dinilai per pemain** menurut lajurnya (`geser` −1/0/1);
  kerang diraih tim (siapa saja yang mengangkat tangan di sisi itu).
- Kelapa = dua kelapa di dua lajur, satu lajur aman; ikon panah tetap tampil sampai kelapa tiba. Pemain perlu tahu
  posisinya sendiri (masukan pemilik 26-12-2026), jadi ada **papan tiga lajur** di bawah ikon (merah = kelapa, hijau =
  aman, bulatan tiap pemain di lajurnya, ✓ kalau benar) + lintasan putus-putus dan bayangan merah di titik tabrakan.
  Setelah kelapa lewat, lajur tengah disorot (kembali ke tengah).
- **Geser dipermudah** (permintaan pemilik 29-12-2026: ruang sempit, apalagi berdua): cukup satu kaki melangkah ke samping lalu
  kembali. Ambangnya kecil karena salah baca hampir tidak merugikan (lajur tengah memang selalu kena). Dihitung lolos kalau sempat ke
  lajur aman saat benda sudah dekat (`papan.lolos`; ✓ dan bunyi baru muncul saat itu, supaya pemain tidak kembali terlalu cepat).
  Titik tengah **tidak** ikut pindah setelah rintangan lewat (keputusan pemilik: supaya tidak mentok ke satu sisi): papan lajur tetap
  menunjukkan pemain di samping sampai ia kembali. Baru kalau papan hilang (semua di tengah, atau 8 dtk tidak kembali) titik tengah
  mengikuti tempat berdiri (`g.tengahIkut`, diatur `aturan()` di `sesi.js`).
  **Condong badan** (kaki tetap di tempat) sengaja tidak dipakai di sini; pemilik menyimpannya untuk judul lain. Bacanya: selisih bahu
  dan pinggul mendatar ± 0,25 tors; condong di atas ±30° ikut terbaca merunduk; cocok untuk benda setinggi badan, bukan yang menggelinding.
- **Bilah kejar selalu penuh sebelum cerita berlanjut** (masukan pemilik 29-12-2026; dulu waktu habis = lanjut walau belum penuh):
  `sampaiPenuh(lama, tiap)` di `alur.js`. Lewat waktunya, sisanya terisi sendiri, jadi tidak pernah buntu.
- **Berpapasan** (`periksaPapasan` di `gerak.js`): posisi saja tidak bisa menunjukkan orangnya bertukar, jadi ukuran berdiri difoto saat
  berdekatan lalu dicocokkan dengan tinggi badan sesudah berjauhan. Lompat yang terbaca > 2 dtk = garis dasar salah, diukur ulang.
- **Langkah dari dua sumber**: lutut/mata kaki/ujung kaki terangkat, atau **ayunan badan** (bahu+pinggul naik tiap
  langkah) untuk pemain bergamis/rok panjang yang lututnya tidak terdeteksi (masukan pemilik). Ayunan baru dihitung
  kalau ada ayunan kedua dalam 1,2 dtk; dua sumber yang berdekatan < 0,22 dtk dihitung satu langkah.
- **`jongkok` = merunduk apa saja**: pinggul turun (jongkok) **atau** bahu/hidung turun dari posisi berdiri (membungkuk
  sambil jalan kecil; masukan pemilik 26-12-2026: membungkuk tidak terbaca karena dulu hanya pinggul yang dilihat).
  `p.runduk` ≥ 1 = cukup; `tors` dibekukan selama merunduk karena badan memendek di gambar. Di bawah ikon lompat/merunduk
  tampil bulatan tiap pemain (✓ hijau = terbaca, bilah kuning = seberapa rendah), supaya pemain tahu gerakannya sudah benar.
- Gerbang Jaya: target naik per langkah (Santai 8, Bugar 12 langkah per pemain), tampilan mengejar target dengan mulus.
  Selama Kak Anti mengucapkan `A-00-GERBANG-1`, gerbang dibatasi setengah jalan supaya pemain tidak menunggu di
  depan gerbang yang sudah penuh layar. Pengingat jalan di tempat tiap 4 dtk diam.
- Bahan rintangan Pulau Naga (di `judul/pulau-naga/alur.js`, bisa disalin untuk judul lain): `rintanganLajur(aman, T, J)` (dua benda, satu lajur aman;
  `KELAPA`, `UBUR`), `rintanganPenuh('lompat'|'jongkok', T)` (selebar jalan: akar/dahan; lolos kalau sempat lompat/
  jongkok saat d < 0,25), `kerang()` (raih kiri/kanan), `gelembung()`/`awanBadai()` (melayang di depan menunggu disentuh kursor),
  `kilat()`, `keranjang()` (bayi komodo menunggu lemparan siapa saja), `intervalLari()` (bar terisi kalau tim lari
  kencang, tanpa hukuman). `rintanganPenuh` menerima sprite pengganti (semak). **Lempar**: pergelangan di atas kepala
  lalu dalam 0,8 dtk turun ke bawah bahu. **Panjat**: tangan bergantian naik melewati kepala (`majuTangan` = 'panjat').
- Zona 6 berganti video di tengah zona (lereng → danau) lewat `aturLatar` langsung. Jurang dan sarang memakai
  `D.bekukanVideo()` (berhenti di bingkai terakhir klip danau, saat sarang di tiang batu sudah dekat); posisi sarang
  (0,505; 0,285) dan kaki tiang (0,505; 0,47) diukur dari bingkai itu. **Daya Khayal**: semua pemain yang ikut harus
  `duaTangan` bersamaan; bar turun pelan kalau dilepas; setelah 40 dtk jembatan tetap jadi (tidak pernah buntu).
  Gambar Ratu Naga sudah memuat sarang + telur, jadi telur di tiang dipudarkan saat Ratu datang.
- Zona 7 memakai `D.lajuVideo` tetap (pemandangan bergerak sendiri, pemain tidak perlu melangkah) dan tanpa pantauan
  "lambat".
- `D.tambahObjek()` mengembalikan objek yang benar-benar digambar (salinan berisi nilai bawaan), jadi simpan hasilnya
  kalau sesi perlu membaca posisinya (`px`, `py`, `pu`).
- **Kursor tangan**: pergelangan relatif bahu dipetakan ke wilayah layar pemain (solo seluruh layar; berdua P1 kiri,
  P2 kanan). Karena perspektif membuat benda tetap dekat titik hilang sampai detik terakhir, gelembung diberi `hover`
  (berhenti di d = 0,15) dan lajur ±2 supaya cukup jauh ke samping untuk dijangkau. Berdua: gelembung tengah digeser
  ke ±1 karena tepat di batas wilayah P1/P2.
- **Kayuh**: kedua pergelangan merapat (< 0,8 tors) lalu mengembang (> 1,6 tors) = satu kayuhan. Di zona laut/langit
  (`gerak.majuTangan` = 'kayuh'/'kepak', dinyalakan sesi) kecepatan maju tiap pemain = yang lebih cepat dari langkah dan
  gerak tangan, jadi mengayuh/mengepak saja sudah maju (masukan pemilik). **Kepak**: rata-rata kedua pergelangan naik
  melewati bahu lalu turun di bawah bahu. Simulasi: tombol C/N mengisi kayuh dan kepak sekaligus. Kejar arus di Kota Karang diisi oleh kayuhan.
- Pose Kak Anti digambar dengan skala seragam (tinggi kotak ÷ 346), supaya pose mendatar (kayuh) tidak membesar.
- `aturLatar(..., faktor)`: pengali kecepatan video per klip (Lobi 1,7 karena gerak kameranya pelan; zona lain 1,15–1,2).
- Suara: `aset/suara/<id>.mp3` (bersama) atau `judul/<id>/suara/<id>.mp3`. Pemilik mengunduh ke Downloads; Claude menyalinnya dengan
  `ffmpeg -i <unduhan>.mp3 -af loudnorm=I=-16:TP=-1.5:LRA=11 -ac 1 -ar 44100 -b:a 96k <id>.mp3`. Nama file = ID baris naskah.
  Hati-hati dengan loop `while read` di bash: baris terakhir tanpa newline terlewat.
- `?mulai=S1` … `S7` langsung ke zona itu. Tombol `T` = angka deteksi mentah (untuk menyetel `AMBANG`). `Enter` saat
  kalibrasi = lewati.

## Cara menjalankan & menguji
Pulau Naga harus lewat http(s) (fetch JSON + kamera); `file://` gagal. Server harus mendukung **Range** supaya video bisa diulang
(`python -m http.server` tidak; Netlify dan `uji/server.cjs` ya). Harness permanen ada di `uji/` (perintah dari root repo):
- `node workout/uji/server.cjs [port]`: server lokal (default 8123) untuk seluruh repo. `/workout/` = game apa adanya;
  `/uji/main?…` = game + bot `uji/penggerak.js`. Permintaan yang bukan 200/206 dicetak, jadi file hilang langsung
  ketahuan. Jalankan di latar (`run_in_background`) dan hentikan setelah selesai.
- Parameter bot: `jumlah=1|2`, `tingkat=bugar`, `judul=<id>`, `mulai=S1..S7`, `aksi=jalan,pintar,kayuh` (`pintar` =
  menghindar mengikuti isyarat, lompat/merunduk, raih, pecahkan, lempar, Daya Khayal), `tekanJ=20,50` (P2 gabung/keluar
  pada detik itu). Laporan keadaan tampil di kotak hijau `#laporUji` (baris `GALAT` = error halaman).
- `node workout/uji/cdp.cjs <url> <awalan-file> <detik,...> [--syarat "<js>"] [--batas dtk]`: Edge headless lewat
  **CDP** dengan waktu sungguhan, screenshot `<awalan>-<detik>.png` + cetak laporan bot dan error. `--syarat` menunggu
  keadaan tertentu dulu (mis. ikon merunduk tampil). Simpan screenshot di scratchpad. `--virtual-time-budget` **tidak
  bisa dipakai** karena waktu virtual macet saat audio diputar. Satu permainan penuh berdua ±18 menit waktu nyata.
- `node workout/uji/uji-gerak.cjs`: uji logika deteksi kamera (merunduk/membungkuk, gabung/keluar, wilayah kursor, geser, berpapasan) di
  Node dengan pose buatan lewat `landmarker` palsu. Jalankan setiap kali mengubah `gerak.js`; tambah skenario di sana.
- `node workout/uji/daftar-rekam.cjs <keluaran.html> <naskah.json> [...]`: halaman daftar rekam ElevenLabs untuk
  pemilik (salin teks, salin nama file, folder tujuan MP3); menerima juga `naskah.js`. Contoh: `prompt/05-daftar-rekam.html` dibuat dari
  `data/naskah.json` + `judul/pulau-naga/naskah.json`.
- Jalur kamera bisa dicek dengan `?mode=kamera` (Edge headless sudah diberi kamera palsu): membuktikan MediaPipe termuat
  dan berjalan, **bukan** bahwa deteksinya akurat.

## Aturan yang wajib dijaga (keputusan pemilik, 24-12-2026)
- **Co-op 1–2 pemain di depan satu kamera**, ditambah mode solo.
- **Perangkat utama laptop/PC + webcam, layar mendatar.** Ini pengecualian dari kebiasaan "uji di HP tegak".
- **Target semua umur**, dengan tingkat Santai/Bugar.
- **Dunia novel tanpa tokoh utama novel**: Kak Anti, Bubu, dan penghuni Pulau Seribu Naga boleh dipakai.
  Akira, Kenzo, Nayla, Rafi, Si Ngebug, Si Penyapu, dan Om Baskara tidak muncul.
- **Tanpa kekerasan**: pukul/lempar diarahkan ke benda, bukan makhluk.
- **Tanpa gambar mata** di semua gambar, termasuk gambar yang digambar kode (siluet pemain, Bubu, efek).
  Rinciannya ada di `prompt/03-gambar.md`.
- **Bintang habis tidak menghentikan permainan**, karena pemain harus terus bergerak.
- Video kamera diproses lokal dan tidak dikirim ke mana pun.

## Aset video
- Mentah dari Dreamina (1248×704, 5–8 dtk, bitrate 7–34 Mbps) ada di folder Downloads pemilik dan **tidak masuk
  repo**. Hasil kompres disimpan di `judul/<id>/video/zonaN-nama-[a|b|c].mp4` (Lobi: `aset/video/`).
- Resep kompres (ffmpeg, path lengkapnya di `../CLAUDE.md`): `-an -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p
  -movflags +faststart`. Hasilnya ±0,4–1,4 MB per klip, dan secara kasat mata sama dengan aslinya.
- Semua klip punya **watermark "Dreamina AI" di pojok kanan bawah**, kira-kira x ≥ 76% dan y ≥ 90% dari bingkai
  video. **Keputusan pemilik (24-12-2026): watermark ditutup Gelang Jaya (HUD) di pojok kanan bawah.** Video
  ditampilkan memenuhi layar (`object-fit: cover`) yang rasionya bisa berbeda, jadi posisi dan ukuran HUD harus
  dihitung dari bingkai video yang tampil, bukan dari ukuran layar.
- Di pojok kiri atas ada label kecil "AI" (penanda konten AI). **Jangan ditutup** (keputusan pemilik). Jangan
  letakkan elemen HUD di pojok kiri atas video.

## Aset musik
- Pemilik sudah mendengarkan dan menyetujui setiap MP3 dari Suno sebelum mengunduhnya. Mentahnya ada di Downloads.
- Resep: `atrim` sampai awal hening di ujung lagu (cari dengan `silencedetect=n=-45dB:d=0.4`), lalu
  `loudnorm=I=-16:TP=-1.5:LRA=11`, fade-out 0,3 dtk, 44,1 kHz, MP3 128 kbps → `aset/musik/` (tema, menang, lobi) atau `judul/<id>/musik/`.
- Sambungan loop **tidak bisa dinilai Claude** (tidak bisa mendengar). Game memutar lagu utuh lalu memudarkan
  ujung ke awal (crossfade ±2 dtk). Kalau sambungannya terdengar janggal, pemilik yang melapor.

## Aset gambar
- `aset/gambar/kak-anti-pose.png` (1024×1536, transparan asli) + `kak-anti-pose.json`: kotak `[x,y,w,h]` untuk
  16 pose bernama. Kotaknya didapat dari **deteksi sosok** (komponen terhubung kanal alfa), bukan dari potongan
  sel 4×4, karena 6 pose melewati batas selnya. Kilau dan garis gerak kecil digabung ke pose terdekat. Titik
  pijak = tengah bawah kotak. Skrip pendeteksinya sekali pakai dan tidak disimpan di repo. Untuk lembar baru,
  tulis ulang dengan cara yang sama.
- `aset/gambar/kak-anti-potret.png` (232×226): avatar bulat berlatar putih (tidak transparan), untuk ikon
  pembicara di subtitle.
- Lembar sprite lain: `bubu` (bersama), lalu di `judul/pulau-naga/gambar/`: `zona-pantai-laut`, `zona-bakau-langit`, `zona-savana-gunung` (`.png` + `.json`, kunci
  `sprite` → `[x,y,w,h]`, nama sprite ada di JSON). Kotaknya dihitung dengan cara lain: setiap komponen kanal alfa
  dikelompokkan ke sel 4×4 tempat **titik pusatnya** berada. Cara ini dipakai karena efek yang terpecah (gelembung
  pecah, awan buyar, konfeti) terdiri dari banyak potongan. Ambang alfa 40, kecuali `bubu` (140) dan `zona-pantai-laut`
  (100), karena pendar lebarnya menyambung antarsel pada ambang rendah. Akibatnya kotak sprite itu hanya mencakup
  inti sosok tanpa kabut pendar, dan pendar sebaiknya digambar kode.
- `zona-savana-gunung` asalnya JPEG berlatar magenta. Kuncinya: `colorkey=0xFF00FF:0.32:0.12` lalu buang tumpahan
  magenta hanya di piksel semi-transparan (`geq`: kurangi R dan B sebesar `(1−α)·max(0,min(R,B)−G)`). Filter despill
  bawaan ffmpeg tidak mendukung magenta. **Telur bingkai 2–4 masih berpinggiran merah muda**, jadi pakai `telur-1`
  dan gambar cahayanya dengan kode.
- Lembar D (`zona-bakau-langit`) aslinya 2048², sudah dikecilkan ke 1024². Lembar E juga.
- `ratu-naga.png` (1152×864, satu gambar, bukan atlas): dari JPEG magenta, dikunci dengan resep lembar E. Matanya
  tertutup tirai manik. Sisa merah muda tipis di pinggir kilau telur/sarang masih bisa diterima.
- `ikon-hud.png/.json` (2048² dikecilkan ke 1024², ambang 40, tanpa komponen yang melintasi batas sel): 16 ikon HUD,
  dengan kunci `sprite` → `[x,y,w,h]`.
- **Sprite kepiting (`kepiting-1..4`) dan elang (`elang-1..4`) sudah menggambar Telur Fajar** di punggung/cakarnya.
  Jangan gambar telur tambahan di atasnya. Saat makhluk itu tidak membawa telur, bagian telurnya dibuang dengan
  opsi `potongAtas`/`potongBawah` di `aset.sprite()` (pecahan per bingkai ada di `dunia.js`, `TELUR_ELANG`).
- **`kakaktua-1` jangan dipakai** karena terlihat dari depan, melanggar aturan "tanpa mata". Animasi kakaktua cukup
  memakai `kakaktua-2..4`. **Kelapa tetap dipakai**: lubangnya bentuk alami kelapa, bukan mata (keputusan
  pemilik 24-12-2026).

## Kredit (wajib ada di layar kredit/tentang)
Video: Dreamina AI · Musik: Suno AI · Suara: ElevenLabs · Gambar: ChatGPT / Gemini · Naskah: dibantu Codex.
Mengangkat Langit: pelatih dan panggung digambar dengan kode; kode dan naskah dibantu Claude.
Dunia dan tokoh: novel *Terjebak di Jayaverse* karya pemilik.

## Yang tidak bisa diuji Claude
Kamera dan deteksi pose tidak bisa diuji headless. Logika diuji lewat **mode simulasi keyboard** atau data
pose rekaman. Rasa gerakan dan ambang deteksi **harus diuji pemilik di laptop sungguhan**.
