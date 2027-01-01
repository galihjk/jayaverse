# Judul ketiga: kardio tanpa alat — Rancangan

**Status: dibangun 1-1-2027** atas permintaan pemilik ("pikirkan dan putuskan yang terbaik, buat sampai jadi"). Keempat saran di bagian 13 dipakai.
Belum diuji dengan kamera sungguhan dan belum diperiksa instruktur. Ringkasan untuk sesi berikutnya ada di `workout/CLAUDE.md`.

**Yang berubah dari rancangan di bawah ini**

| Rancangan | Jadinya | Alasan |
|---|---|---|
| 2A langkah samping dobel | **Langkah V** | samping dobel perlu ruang lebih lebar, apalagi berdua |
| 3 lagu Suno baru | **lagu dibuat kode** (`lagu.js`) | hanya satu dari delapan lagu yang diukur temponya cukup tetap; lagu buatan kode meleset paling banyak 6 ms |
| Gambar sampul dari ChatGPT/Gemini | dari gambar permainan sendiri | tidak menunggu aset |
| ±78 baris suara baru | **53 baris** (`prompt/daftar-rekam.html`) | sebagian pemanasan dan pendinginan memakai rekaman yang ada |
| Dua jeda aktif 50 detik berisi minum dan obrolan | **peralihan ala SKJ**, ±31 detik, musik tidak putus; minum sebelum dan sesudah saja | lihat "Jeda dan minum" di bawah; disetujui pemilik 1-1-2027 |
| Prototipe bertahap | langsung sesi penuh, ukurannya diuji dengan skrip | permintaan pemilik |

**Hasil uji sesudah dibangun (tanpa orang sungguhan)**
- Telapak yang menapak tidak meluncur, pendaratan tepat di ketukan (Damar sengaja telat 20 ms). Langkah terhadap lagu saat diputar biasa: −15 sampai −38 ms.
- Lama sesi ±20 menit menurut hitungan ketukan. Sesi penuh yang dipercepat sampai ke layar hasil: tanpa kamera Santai, satu pemain tiruan Santai, dua pemain tiruan Bugar.
- Di peralihan lagu tidak pernah berhenti dan semua ucapannya keluar pada tempatnya (kecepatan asli, kedua peralihan).
- Lewat MediaPipe dengan rekaman pelatih sebagai kamera: yang bergerak terus dihitung; yang berdiri diam terhitung 1 detik dari 33 detik.

**Yang masih harus diuji pemilik:** kamera dengan orang sungguhan (sendiri dan berdua), lagu didengar langsung, ruang untuk langkah samping dan Langkah V
saat berdua, rasa beratnya ±10 menit tanpa jeda dari gang sampai lapangan, serta pemeriksaan kalimat keselamatan dan susunan oleh instruktur.

**Jeda dan minum (riset 1-1-2027, menggantikan semua yang tertulis tentang jeda aktif di bagian 3, 8, 9, dan 11)**

Jeda 50 detik semula terbawa dari latihan dumbbell, yang memang butuh istirahat antarset. Pemilik menceritakan pengalamannya: SKJ tidak berjeda, minum
sesudah senam saja, dan tidak nyaman minum sambil berdiri apalagi bergerak. Risetnya mendukung ketiganya.

| Temuan | Sumber | Kekuatan |
|---|---|---|
| Perpindahan latihan SKJ "tanpa selang waktu", antarseri 8 ketukan | [skripsi Universitas BBG](https://eprints.bbg.ac.id/61/1/Rahmanuddin%20BAB%20I-V.pdf) | bukan panduan resmi |
| Gerakan peralihan (jalan, tepuk tangan, maju-mundur) sejak SKJ '92 | [Wikipedia](https://id.wikipedia.org/wiki/SKJ) | lemah |
| SKJ 2018 versi panjang ±16,5 menit, intinya 9 menit; aerobik ±1 jam baru istirahat sesudah 30 menit | [jurnal STOK Bina Guna](https://jurnal.stokbinaguna.ac.id/index.php/JURDIP/article/download/1433/850) | sedang |
| Takaran minum berkala untuk olahraga lebih dari satu jam | [Nationwide Children's](https://www.nationwidechildrens.org/specialties/sports-medicine/sports-medicine-articles/fueling-and-hydrating-before-during-and-after-exercise) | halamannya dibaca |
| Minum berdiri tidak merusak ginjal, tetapi duduk tetap disarankan karena khawatir tersedak | [detikHealth](https://health.detik.com/berita-detikhealth/d-8137887/minum-sambil-berdiri-bikin-ginjal-rusak-dokter-pastikan-hoax-tapi-memang-berisiko) | pendapat dokter, tanpa penelitian khusus |
| Minum berdiri boleh, duduk lebih utama | [NU Online](https://nu.or.id/bahtsul-masail/hukum-makan-dan-minum-sambil-berdiri-OLgcl) | adab |

Tidak ditemukan bukti langsung apakah jeda membuat orang lebih betah. Tempo dan gerakan judul ini belum tentu seberat SKJ, jadi lamanya tanpa jeda tetap
perlu dinilai instruktur, terutama untuk pemula dan lansia. Karena itu istirahat kapan saja (Spasi, silang tangan) ditulis di layar selama peralihan.

Judul usulan: **"Membangunkan Pagi"**. Foldernya `kardio`, supaya alamatnya tetap walau judulnya diganti.

## 1. Ringkasan
Kelas aerobik ±21 menit untuk orang dewasa, tanpa alat, sendirian atau berdua. Sekar dan Damar bergerak mengikuti ketukan lagu, dan
pemain mengikuti mereka. Kampung di atas awan masih gelap. Gerakan pemain menyalakan lampunya satu per satu, sampai matahari terbit.

| | Pulau Naga | Mengangkat Langit | Membangunkan Pagi |
|---|---|---|---|
| Rasa | petualangan | tenang, terkendali | ramai, riang, berirama |
| Yang memimpin | cerita dan rintangan | tempo tiap repetisi | ketukan lagu |
| Yang dilakukan pemain | bereaksi pada benda yang datang | mengangkat beban | mengikuti rangkaian langkah yang berulang |
| Langit | fajar sampai senja | senja sampai malam | gelap sampai terang |
| Untuk siapa | semua umur | dewasa, dengan dumbbell | dewasa, tanpa alat |

## 2. Pilihan konsep
| Pilihan | Isi | Kelebihan | Kekurangan |
|---|---|---|---|
| **A. Membangunkan Pagi** (disarankan) | Kampung di atas awan dibangunkan: lampu, warung, jemuran, lalu matahari | Kemajuan terlihat dari gelap ke terang. Bahan obrolan Sekar dan Damar dekat dengan keseharian. Musik mulut dan tepuk tangan cocok dengan suasana orang membangunkan kampung | Perlu gambar kampung buatan kode |
| B. Pawai Lampion | Arak-arakan lampion berjalan di jembatan awan, makin lama makin panjang | Meriah | Banyak benda bergerak, berat digambar bersama dua pelatih. Suasana malamnya mirip akhir Mengangkat Langit |
| C. Menggiring Angin | Gerakan memutar kincir dan menerbangkan layang-layang | Garis angin sudah ada di panggung | Hasil gerakan kurang terasa, ceritanya tipis |

**Cara kampungnya bangun.** Tiap blok punya satu bagian kampung:

| Blok | Bagian | Yang muncul |
|---|---|---|
| 1 | Gang | lampu jendela menyala dari rumah ke rumah |
| 2 | Warung | lampu warung, asap gorengan, jemuran berkibar |
| 3 | Lapangan | layang-layang naik, lalu matahari terbit |

- Penghuni tidak digambar, jadi aturan tanpa mata aman.
- Cahaya berdenyut mengikuti lagu. Terangnya mengikuti banyaknya gerakan pemain.
- Tidak ada nyawa, kombo, atau kalah. Bagian yang belum menyala dilengkapi pelatih di akhir blok, seperti pulau di Mengangkat Langit.
- Yang disebut pelatih harus sudah terlihat di layar.

## 3. Susunan sesi (±21 menit)
Satuan susunannya **kalimat** = 32 ketukan, yaitu 15–16 detik di blok kardio. Gerakan hanya berganti di awal kalimat.

| # | Bagian | Ketukan/mnt | Lama | Isi |
|---|---|---|---|---|
| 0 | Gerbang dan sapaan | – | 0:45 | Kak Anti mengurus posisi, lalu Sekar dan Damar menyapa |
| 1 | Pemanasan | ±102 | 5:00 | Gerakan kecil yang membesar; langkah blok 1 dan 2 dikenalkan pelan |
| 2 | Blok 1: Gang | 120 | 3:12 | 12 kalimat |
| 3 | Jeda aktif | ±102 | 0:50 | Jalan pelan, minum, obrolan |
| 4 | Blok 2: Warung | 124 | 3:06 | 12 kalimat |
| 5 | Jeda aktif | ±102 | 0:50 | sama |
| 6 | Blok 3: Lapangan | 128 | 2:30 | 10 kalimat |
| 7 | Pendinginan | turun ke ±70 | 5:00 | Jalan makin pelan ±1:30, regang, napas, hasil |
| | **Total** | | **±21:15** | |

**Pola satu blok.** Setiap blok punya tiga gerakan, A, B, dan C.
- Blok 1 dan 2: `A A B B A B C C A B C C`.
- Blok 3: `A A B B C C A B C C`.
- Gerakan baru selalu bertahan dua kalimat (±30 detik) saat pertama muncul.

**Dua tingkat, lama dan lagunya sama**, jadi tidak perlu lagu atau suara tambahan.

| | Santai | Bugar |
|---|---|---|
| Lompatan | tidak ada | ada di blok 2 dan 3, selalu boleh diganti |
| Lengan | sampai setinggi bahu | penuh, sampai di atas kepala |
| Jalan pelan di tengah blok | dua kalimat per blok | tidak ada |
| Jeda aktif | langkah kecil atau berdiri santai | jalan di tempat |

Pembagian ini disusun dari pedoman umum dan belum diuji dengan orang.

## 4. Gerakan
Semua gerakan muat di tempat selebar ±1 langkah ke kiri dan kanan. Semuanya mulai dan selesai dengan kedua kaki di bawah badan, sehingga
bisa disambung.

| Blok | Gerakan | Versi tanpa lompat | Versi Bugar |
|---|---|---|---|
| 1A | Jalan di tempat, siku mengayun | kaki diangkat rendah | lutut lebih tinggi |
| 1B | Langkah samping, kaki dirapatkan | langkah pendek | lebih lebar, lengan ikut membuka |
| 1C | Tumit ke depan bergantian | tumit menyentuh lantai | lengan menekuk penuh |
| 2A | Langkah V: dua langkah maju melebar, dua langkah kembali | langkah pendek, tangan setinggi bahu | lebih lebar, tangan sampai atas |
| 2B | Tumit ke belakang bergantian | satu kaki selalu di lantai | lompatan kecil |
| 2C | Lutut naik, tangan menarik turun | setinggi nyaman | setinggi pinggul, lompatan kecil |
| 3A | Lari kecil di tempat | jalan cepat | lari kecil |
| 3B | Buka-tutup (*jack*) | satu kaki melangkah ke samping bergantian | lompat buka-tutup |
| 3C | Tekuk lutut sedikit, lalu raih ke atas | tekuk sedikit, tumit tetap di lantai | sampai berjinjit, tanpa lompat |

- **Pemanasan:** jalan kecil, putar bahu, buka dada, langkah samping kecil, tumit ke depan pelan, tekuk lutut ringan.
- **Pendinginan:** jalan makin pelan, regang samping, regang bahu, regang paha belakang, napas dalam. Empat yang terakhir sudah ada.
- **Tidak dipakai:** burpee, lompat tinggi, putaran badan cepat, gerakan di lantai, dan pukulan.
- **Berdua:** tangan *jack* naik lewat depan, tidak membentang. Perkiraan dari sudut kamera 61°: lebar gambar pada jarak 3 m hanya ±3,5 m,
  sedangkan dua orang membentangkan tangan perlu hampir selebar itu.

**Cara berganti gerakan**

| Waktu | Yang terjadi |
|---|---|
| 8 ketukan sebelumnya (±4 dtk) | Ucapan pendek dan gambar gerakan berikutnya muncul |
| 4 ketukan terakhir | Angka 4-3-2-1 di layar dengan bunyi pelan |
| Ketukan 1 | Kedua pelatih berganti bersama |
| 8 ketukan pertama | Masa menyesuaikan diri, pemain tidak dinilai |

Pelatih berlaku seperti cermin. Ucapan memakai "ke samping", bukan "kiri" atau "kanan", supaya tidak membingungkan.

## 5. Musik dan ketukan
**Ya, gerakan pelatih mengikuti ketukan lagu, dan lagulah yang menjadi jam.**

- **Masalah di kode sekarang:** waktu latihan dijumlahkan dari gambar ke gambar dan dibatasi 0,05 detik per gambar. Saat gambar tersendat lebih
  lama dari itu, pelatih tertinggal dari lagu dan tidak pernah mengejar. Di Mengangkat Langit tidak terasa, tetapi di sini akan langsung terlihat.
- **Cara baru:** setiap gambar menanyakan "lagunya sudah di ketukan berapa?", lalu pose dihitung dari situ. Gambar yang hilang hanya membuat
  gerakan patah sesaat. Sesudah macet, badan disusulkan halus selama ±0,2 detik.
- **Peta ketukan per lagu:** lagu Suno tidak selalu tepat temponya (permintaan 102 pernah menjadi ±104). Karena itu waktu setiap ketukan
  diukur dan disimpan, bukan dihitung dari angka tempo saja. Claude mengukurnya dengan skrip, lalu pemilik mendengarkan lagu yang diberi bunyi "tik".
- **Jeda:** lagu dan gerakan berhenti bersama. Lanjutnya dari awal kalimat dengan aba-aba 4 ketukan.
- **Speaker Bluetooth** bisa menunda suara. Disiapkan satu penggeser "pas-kan ketukan" di pengaturan; pengaruhnya diukur di prototipe.
- **Tempo** 120–128 dipilih di sekitar angka ACSM untuk latihan *step* ringan, 118–128 [1]. Itu bukan angka khusus untuk kelas seperti ini, jadi
  perlu dirasakan pemilik dan diperiksa instruktur.

## 6. Kamera
### Yang sudah diukur
Gerakan kaki buatan dikirim ke pembaca langkah `js/gerak.js` yang asli, dengan jumlah deteksi yang berbeda-beda. Angkanya adalah langkah yang terhitung.

| Langkah/mnt | 3 deteksi/dtk | 4/dtk | 6/dtk | 8/dtk | 12/dtk |
|---|---|---|---|---|---|
| 100 | 55% | 97% | 100% | 100% | 100% |
| 120 | 34% | 77% | 100% | 100% | 100% |
| 130 | 29% | 58% | 100% | 101% | 101% |
| 140 | 26% | 44% | 99% | 100% | 100% |
| 160 | 20% | 32% | 89% | 100% | 100% |

Sesi berdua pemilik pernah hanya 3 deteksi per detik. Pada kecepatan itu, menghitung langkah satu per satu **tidak bisa dipakai**.

Ukuran lain jauh lebih tahan: **seberapa banyak kaki bergerak dalam 4 detik terakhir**. Nilainya 0,13–0,20 pada 100–140 langkah per menit, bahkan pada
3 deteksi per detik, sedangkan berdiri diam paling tinggi 0,02. Pada 160 langkah dan 3 deteksi nilainya bisa turun ke 0,07.

**Batas bukti ini:** orangnya buatan. Gambar webcam yang kabur karena gerakan cepat belum ikut teruji.

### Keputusan rancangan
| Dibaca | Cara | Dipakai untuk |
|---|---|---|
| Bergerak atau diam | banyaknya gerakan dalam 4 detik | terang lampu, menit bergerak |
| Besar atau kecilnya gerakan | nilai yang sama, dibandingkan dengan pemanasan pemain itu sendiri | terang lampu |
| Tangan di atas bahu | bagian waktu selama 4 detik | gerakan 3B dan 3C |
| Pergi, atau badan tidak utuh | sudah ada | Kak Anti |
| Silang tangan 2 detik | sudah ada di `gerak.js` | jeda; bisa dipakai karena tangan kosong |

| Tidak dibaca | Alasan |
|---|---|
| Tepat atau tidaknya ketukan | jarak antarbacaan 80–400 ms, sedangkan satu ketukan hanya ±470–500 ms |
| Jumlah langkah | salah besar pada deteksi lambat |
| Tumit ke belakang | tertutup badan dari depan |
| Benar atau salahnya gerakan, napas, denyut, kelelahan | tidak bisa diketahui dari kamera ini |

- Tidak ada tulisan "tepat" atau "meleset".
- Hasil akhir memuat **menit bergerak** dan bagian kampung yang dibangunkan, tanpa jumlah langkah atau kalori.
- Pemain yang tidak terbaca selama dua kalimat: kampung mengikuti tempo pelatih, seperti di Mengangkat Langit.
- Pemain bergamis atau berok panjang: lutut bisa tertutup, jadi ayunan badan dan tangan ikut dihitung.

### Cara mengujinya lebih awal
Pemilik mengikuti tes terpandu ±4 menit di prototipe. Yang disimpan hanya **titik badannya**, bukan video, lalu Claude memutarnya ulang dengan
deteksi yang dikurangi menjadi 6 dan 3 per detik. Satu kali uji cukup untuk mencoba banyak pengaturan. Setelah itu, satu uji berdua.

## 7. Pelatih yang bergerak cepat
### Yang ditemukan di kode sekarang
| Temuan | Akibat pada gerakan cepat |
|---|---|
| Telatnya pegas ±80–110 ms untuk kaki, panggul, dan tangan; pose diambil 110 ms lebih awal | Masih bisa dipakai, asalkan disetel per bagian |
| Ayunan per ketukan (0,5 dtk) menyusut: tangan tersisa 81%, kaki 78%, condong badan 73% | Gerakan mengecil dan terlihat lembek |
| Damar sengaja terlambat 0,04–0,22 dtk supaya tidak kembar | Di sini ia akan tampak salah ketukan |
| Setiap tahap gerakan mulai dan berhenti pelan | Langkah terlihat putus-putus, seperti robot |
| Langkah kaki di `langkah.js` butuh ≥0,5 dtk dan hanya jalan saat istirahat | Terlalu lambat untuk langkah per ketukan |
| Partikel tangan bertambah menurut kecepatan, sampai 90 per detik per tangan | Aura bisa kembali terasa "terbakar", yang sudah ditolak pemilik |
| Tiap buang napas memunculkan embusan angin dan riak lantai | Terlalu ramai kalau terjadi tiap dua detik |

Persentase dan telatnya dihitung dari angka pegas di `roh-hidup.js`, bukan dilihat di layar.

### Yang ditambahkan, hanya untuk gerakan bertanda `irama`
1. **Kaki punya jadwal menapak.** Tiap gerakan menyebut kaki mana yang menapak di ketukan berapa. Kaki yang menapak dikunci di lantai, dan kaki
   yang melayang mengikuti lengkungan halus. Pegas kaki tidak dipakai di sini.
2. **Panggul mengikuti berat badan:** pindah ke kaki yang menapak, turun sedikit saat mendarat, naik di tengah langkah.
3. **Lompatan mengikuti gravitasi.** Lompatan 5 cm melayang ±0,2 detik, jadi muat dalam satu ketukan. Selalu ada ancang-ancang dan lutut
   menekuk saat mendarat. Tidak ada lompatan tinggi.
4. **Tangan berayun menyambung**, tanpa berhenti di tiap ujung. Siku dan pergelangan menyusul sedikit. Ada batas kecepatan supaya tidak melesat.
5. **Tidak kembar, tetapi tetap seirama.** Perbedaannya di tinggi lengan, lebar langkah, dan gaya kepala. Selisih waktu Damar paling besar ±30 ms.
6. **Kain mengikuti langkah.** Rok Sekar diberi redaman tambahan dan diperiksa dari depan dan serong di setiap gerakan.
7. **Efek ditenangkan:** partikel dibatasi, embusan angin paling sering sekali per 8 ketukan, kamera tidak ikut berdenyut.
8. **Ganti gerakan saat kedua kaki di lantai**, supaya tidak ada kaki yang meluncur.

Sekar selalu memperagakan versi tanpa lompat, dan di tingkat Bugar Damar memperagakan versi lompat. Jadi versi ringan **selalu terlihat**
dan pemain cukup melirik Sekar kalau mau menurunkan intensitas.

## 8. Ucapan
Semua ucapan mengikuti `PEDOMAN-DIALOG.md`. Saat blok berjalan, ucapan paling panjang ±2,5 detik atau 6 kata. Di luar aba-aba ganti gerakan, paling
banyak satu ucapan per kalimat musik.

| Bagian | Tetap atau berganti |
|---|---|
| Aba-aba gerakan, keselamatan, pemanasan, pendinginan | tetap |
| Petunjuk teknik | tetap, hanya saat gerakan pertama muncul |
| Penyemangat | acak dari 8, tidak berulang berturut-turut |
| Obrolan jeda | berganti tiap sesi, memakai aturan "paling lama tidak terdengar" yang sudah ada |

**Tempat mengobrol:** dua jeda aktif dan pendinginan. Di dalam blok tidak ada obrolan. Hitungan 4-3-2-1 memakai bunyi dan angka, bukan suara, karena
satu rekaman tidak akan pas untuk tiga tempo.

**Lelucon berulang (usulan):** Damar mengaku selalu bangun paling pagi, padahal alarmnya lima. Muncul sekali di pembuka, dibalas di pendinginan.

Contoh rasa, bukan naskah akhir:
> **Sekar** *(aba-aba)*: Habis ini, langkah samping.\
> **Damar** *(aba-aba)*: Siap-siap, lutut naik!\
> **Sekar** *(pilihan ringan)*: Kalau mau tanpa lompat, ikuti saya, ya.

> **Damar:** Aku sih tiap hari bangun paling pagi.\
> **Sekar:** Alarmmu lima, Mar.\
> **Damar:** Kok tahu?\
> **Sekar:** Kedengeran sampai sini.

## 9. Keselamatan
**Sebelum mulai (satu layar pendek)**
- Untuk orang dewasa sehat. Kalau sedang hamil, cedera, baru sembuh, atau punya penyakit jantung, tekanan darah tinggi, atau gangguan sendi, tanyakan
  dulu ke dokter. Begitu juga kalau pernah nyeri dada atau pingsan saat beraktivitas.
- Pakai sepatu olahraga. Lantainya rata, kering, dan tidak ada karpet yang bisa bergeser.
- Siapkan air minum. Jauhkan anak kecil, hewan, dan meja dari sekitar kaki. Berdua: beri jarak selebar tangan.

**Menurunkan intensitas di tengah jalan**
- Ikuti Sekar, kecilkan langkah, atau turunkan tangan. Tidak perlu menekan tombol.
- Ukurannya uji bicara: pada intensitas sedang orang masih bisa berbicara tetapi tidak bisa bernyanyi; pada intensitas berat hanya beberapa kata
  sebelum mengambil napas [2]. Anjuran di layar: "Kalau ngomong satu kalimat saja sudah susah, pelankan dulu."
- Pemain yang diam ±10 detik tidak ditegur. Satu ucapan saja: boleh istirahat, kalau bisa sambil jalan pelan.
- Setelah blok 3 pelatih tidak langsung berhenti. Berhenti mendadak bisa membuat darah berkumpul di kaki dan kepala terasa ringan [3].

**Berhenti, jangan dilanjutkan**
- Nyeri selain rasa panas biasa di otot [3], pusing, nyeri dada, atau detak jantung tidak teratur [4].
- Nyeri dada, rasa mau pingsan, atau sesak berat: cari pertolongan darurat. Nomor darurat yang ditulis di layar harus dipastikan dulu.

**Yang tidak dijanjikan:** kalori, berat badan, atau hasil kesehatan. Layar akhir boleh menyebut anjuran WHO untuk orang dewasa, yaitu 150–300 menit
aktivitas sedang per minggu [5], tanpa mengatakan bahwa sesi ini pasti berintensitas sedang.

**Belum diperiksa ahli:** susunan sesi, tempo, pilihan gerakan, pembagian Santai/Bugar, dan semua kalimat keselamatan di atas. Sebelum rilis perlu
dilihat instruktur aerobik, dan sebaiknya juga tenaga kesehatan.

## 10. Kode: dipakai lagi, baru, dan bersama
| Kelompok | Isi |
|---|---|
| **Dipakai apa adanya** | `pelatih-tubuh.js`, `roh-lukis.js`, `isyarat.js`, `kamera.js`, `deteksi-pekerja.js`, `js/gerak.js`, gerakan pemanasan dan pendinginan, rekaman Kak Anti, klip ketawa |
| **Ditambah dengan pengaman** | `roh-hidup.js` dan `roh.js`: jalur `irama`. Tanpa tanda itu, hasilnya harus sama persis seperti sekarang |
| **Baru, bersama** | `pelatih/irama.js`: jam lagu, peta ketukan, jadwal menapak |
| **Baru, khusus judul** | `gerak-kardio.js`, `permainan.js`, `naskah.js`, `obrolan.js`, `baca-gerak.js` (ukuran 4 detik), gambar kampung |
| **Dijadikan bersama belakangan** | gerbang Kak Anti, pencari posisi, jeda, ucapan dan musik, pemilih obrolan. Sekarang menyatu di `judul/dumbbell/` |

- Pemindahan kelompok terakhir dikerjakan **sesudah prototipe lolos**, sebagai langkah tersendiri.
- **Pengaman Mengangkat Langit:** sebelum mengubah apa pun, angka pose semua gerakannya direkam dengan acak yang dikunci. Sesudah perubahan
  dibandingkan, dan harus sama. Lalu `uji-latihan`, `uji-langkah`, dan `uji-peralihan` dijalankan, ditambah satu sesi otomatis penuh.
- `js/gerak.js` tidak diubah, karena dipakai Pulau Naga.

## 11. Aset dari pemilik
| Aset | Jumlah | Catatan |
|---|---|---|
| Musik Suno | **3 lagu baru**: 120, 124, 128 ketukan/mnt | A cappella, tempo rata, tanpa bagian melambat. Panjang minimal 3:25, 3:20, dan 2:45 |
| Musik lama | 0 | Pemanasan dan jeda memakai lagu latihan Mengangkat Langit (100–104); pendinginan memakai `tenang` (±70) |
| Suara ElevenLabs | **±78 baris**, kira-kira 3.500 huruf | Dua gelombang, lihat di bawah |
| Sampul | 1 gambar | ChatGPT/Gemini: kampung di atas awan menjelang terbit, kedua pelatih dari belakang |
| Video | 0 | |

| Gelombang | Isi | Baris |
|---|---|---|
| 1, wajib | pembuka 6, aba-aba 13, pemanasan dan pendinginan 10, penutup 5, jeda 4, penyemangat 4, pilihan ringan 3, keselamatan 2 | 47 |
| 2, pelengkap | 6 obrolan × 3 baris, petunjuk teknik 9, penyemangat 4 | 31 |

Suara baru direkam setelah rasa permainannya disetujui. Sebelum itu dipakai teks dan suara browser. Beberapa penyemangat Mengangkat Langit mungkin bisa
dipakai lagi kalau isinya tidak menyebut beban; ini diperiksa saat menulis naskah. Enam obrolan akan cepat terulang, jadi bisa ditambah bila kredit ada.

## 12. Urutan pengerjaan
| Tahap | Isi | Selesai kalau |
|---|---|---|
| **1. Prototipe irama** | Panggung polos, bunyi "tik" buatan kode, tiga gerakan: jalan di tempat, langkah samping, *jack* (dengan dan tanpa lompat). Belum perlu Suno | lihat ukuran di bawah, dan pemilik menilai geraknya natural |
| **2. Prototipe kamera** | Tes terpandu dengan gerakan yang sama, titik badan disimpan lalu diputar ulang pada 12, 6, dan 3 deteksi/dtk | bergerak dan diam selalu terbedakan, sendirian dan berdua |
| 3. Satu lagu asli | Satu lagu Suno 124, peta ketukan, dan uji dengar | pemilik merasa pelatih pas dengan lagu |
| 4. Blok 2 utuh | Ganti gerakan, aba-aba, warung, ucapan teks | pemilik mencoba dan menyetujui rasanya |
| 5. Kode bersama | Gerbang, posisi, jeda, suara dipindah | Mengangkat Langit terbukti tidak berubah |
| 6. Sesi penuh | Semua blok, pemanasan, pendinginan, hasil | uji sendirian dan berdua |
| 7. Pemeriksaan dan aset | Instruktur memeriksa, lalu suara gelombang 1, sampul, kredit | siap masuk `daftar.js` dan dirilis atas izin pemilik |

**Ukuran lolos tahap 1**, diuji pada 60 dan 25 gambar per detik:
- Kaki menapak paling jauh 40 ms dari ketukan.
- Kaki yang menapak bergeser kurang dari 5 mm per detik, batas yang sama dengan `uji-langkah`.
- Setelah gambar sengaja dimacetkan 0,3 detik, pelatih kembali pas paling lambat satu ketukan kemudian, tanpa anggota badan yang melesat.
- Pose Mengangkat Langit sama persis dengan sebelumnya.

Kalau tahap 1 gagal terlihat natural, mundurnya begini: semua gerakan dibuat satu kali per dua ketukan, dan versi lompat dihapus.

## 13. Keputusan pemilik
| # | Pertanyaan | Saran |
|---|---|---|
| 1 | Konsep dan judul "Membangunkan Pagi"? | Ya |
| 2 | Kamera hanya menilai banyaknya gerakan, tanpa nilai ketepatan ketukan dan tanpa jumlah langkah? | Ya, sampai uji kamera membuktikan bisa lebih |
| 3 | Sekar selalu tanpa lompat, Damar melompat di tingkat Bugar? | Ya |
| 4 | Lama ±21 menit, sama untuk kedua tingkat? | Ya. Versi ±12 menit (satu blok) bisa menyusul |

Boleh menyusul, tidak menahan prototipe: siapa instruktur aerobik yang bisa memeriksa.

## Sumber
1. ACSM, *Music Tempo Guidelines for Exercise*: https://www.acsm.org/wp-content/uploads/2025/02/Music-Tempo-Guidelines-for-Exercise-PDF.pdf —
   **hanya ringkasan hasil pencarian**, berkasnya menolak dibuka.
2. CDC, *How to Measure Physical Activity Intensity*: https://www.cdc.gov/physical-activity-basics/measuring/index.html — halamannya dibaca.
3. MSD Manuals, *Exercising Safely*: https://www.msdmanuals.com/home/fundamentals/exercise-and-fitness/exercising-safely — halamannya dibaca.
4. Bradford Teaching Hospitals NHS: https://bradfordhospitals.nhs.uk/?p=35704 — **hanya ringkasan hasil pencarian**.
5. WHO, *Physical activity*: https://www.who.int/News-Room/Fact-Sheets/Detail/Physical-Activity — **hanya ringkasan hasil pencarian**.
6. American Heart Association, *Warm Up, Cool Down*: https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/warm-up-cool-down —
   dasar pemanasan 5 menit (anjurannya 5–10 menit); **hanya ringkasan hasil pencarian**, halamannya menolak dibuka.
7. Better Health Channel, *Aerobics – preventing injury*: https://www.betterhealth.vic.gov.au/health/healthyliving/aerobics-preventing-injury — dasar anjuran
   sepatu dan air minum; halamannya dibaca, tetapi terakhir ditinjau 2012. Halaman ini juga menyarankan orang di atas 40 tahun memeriksakan jantung dan
   paru dulu; perlu ditanyakan ke tenaga kesehatan apakah anjuran itu masih berlaku.

Daftar orang yang perlu bertanya ke dokter melanjutkan peringatan Mengangkat Langit ditambah penilaian Claude, tidak disalin dari satu sumber.
