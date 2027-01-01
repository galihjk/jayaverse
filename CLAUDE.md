# Jayaverse — catatan proyek

Situs game-game **Jayaverse by Jayanti Fun-Lab**. Dunia dan tokohnya dari novel pemilik (*Terjebak di Jayaverse*).
HTML statis tanpa build step; publish dir = root.

- Repo GitHub `galihjk/jayaverse`, branch `main`. Setiap push ke `main` otomatis di-deploy Netlify ke
  **https://jayaverse.netlify.app** (live, dilihat pemain). Belum ada situs dev terpisah: uji dulu secara lokal
  (`workout/uji/`), baru push.
- `index.html` di root = halaman depan: satu `<a class="kartu">` per game, sampul di `aset/`.
- Tiap game di foldernya sendiri dan punya `CLAUDE.md` sendiri. **Baca itu dulu** sebelum membaca kodenya.

| Folder | Game | Pemain | Cara main |
|---|---|---|---|
| `workout/` | Jayaverse Work Out: olahraga dengan deteksi kamera, ±10 menit, banyak judul/buku (**versi uji**) | 1–2 | Laptop/PC + webcam, berdiri berdampingan; judul dumbbell perlu sepasang dumbbell per orang, judul kardio tanpa alat |

Asal-usul: Work Out dikembangkan di repo `galihjk/coopgames` (folder `jayaverse-workout/`) lalu dipindah ke sini
26-12-2026. Riwayat commit sebelum itu ada di repo coopgames. Galeri coopgames (https://gcoopgames.netlify.app) cukup
memuat kartu yang menautkan ke situs ini; folder lama di coopgames dihapus oleh sesi coopgames. Rencana game Jayaverse
lain, **Jayaverse Laga**, sengaja tetap di repo coopgames (`jayaverse-laga/`, keputusan pemilik).

## Cara kerja
- Balas dan tulis komentar kode dalam **Bahasa Indonesia**.
- **Commit & push hanya bila diminta.** Pesan commit dalam Bahasa Indonesia, diawali nama game, mis.
  `Jayaverse Work Out: ...`. Untuk halaman depan: `Beranda: ...`. Push ke `main` = rilis ke pemain.
- **Jangan mengklaim "sudah jalan" tanpa bukti**, dan sebutkan apa yang belum diuji pemilik dengan kamera sungguhan.
- Setiap selesai mengubah struktur atau keputusan desain sebuah game, **perbarui `CLAUDE.md` game itu**. Isinya hanya
  hal yang tidak terlihat dari kode: peta file, alur, keputusan desain + alasannya, resep uji. Jangan tulis daftar
  fitur atau angka balancing.
- **Ucapan tokoh di semua game mengikuti `PEDOMAN-DIALOG.md`** (permintaan pemilik 28-12-2026). Baca dulu sebelum menulis atau mengubah naskah.
- Skrip uji sekali pakai disimpan di folder scratchpad sesi, **bukan di repo**. Pengecualian: **harness uji permanen**
  `workout/uji/` (server lokal, bot penggerak, pengendali Edge headless, uji logika pose, pembuat daftar rekam suara),
  yang sengaja dipelihara bersama kodenya. Cara pakainya di `workout/CLAUDE.md`.

## Cara pemilik bekerja
- Pemilik membuat aset sendiri di alat AI luar: **Dreamina** (video), **ChatGPT/Gemini** (gambar, lembar 4×4),
  **Suno** (musik), **ElevenLabs** (suara), **Codex** (naskah). Claude menulis prompt/spesifikasinya, memeriksa
  hasilnya, mengolah file, dan menulis kode.
- Hasil unduhan pemilik ada di folder **Downloads** (`C:\Users\galih.kusumah\Downloads`). "Cek download" = cari file
  baru di sana, periksa, olah, lalu salin ke repo dengan nama yang benar. Mentah tidak masuk repo.
- Pemilik menguji di **laptop + webcam** (bukan HP), sering lewat situs live setelah push.

## Lingkungan (Windows)
- **ffmpeg**: `C:\Users\galih.kusumah\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe`
  (tidak ada di PATH; `ffprobe.exe` di folder yang sama). Dipakai untuk kompres video, olah suara/musik, ambil bingkai,
  kunci warna gambar. Resepnya di `workout/CLAUDE.md`.
- **Edge**: `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe` (screenshot headless / CDP).
- **Node 24** (WebSocket bawaan, dipakai `workout/uji/cdp.cjs`).
- Git Bash dan PowerShell 5.1 tersedia. Kredensial GitHub sudah tersimpan (push lewat https berjalan).

## Aturan dunia Jayaverse (keputusan pemilik)
- **Tanpa mata** pada gambar apa pun, termasuk gambar buatan kode. Tokoh dari depan memakai visor/kacamata atau
  dilihat dari belakang/samping.
- Label "AI" di pojok kiri atas video Dreamina tidak boleh ditutup. Watermark Dreamina (kanan bawah) ditutup HUD atau
  dipotong.
- Kredit wajib mencantumkan alat AI yang dipakai (Dreamina, Suno, ElevenLabs, ChatGPT/Gemini, Codex).
- **Tanpa kekerasan**. Tokoh utama novel (Akira, Kenzo, Nayla, Rafi, Si Ngebug, Si Penyapu, Om Baskara) tidak muncul;
  Kak Anti, Bubu, dan penghuni dunia boleh.
- Gambar kamera diproses lokal, tidak dikirim ke mana pun.
