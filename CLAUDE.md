# Jayaverse — catatan proyek

Situs game-game **Jayaverse by Jayanti Fun-Lab**. Dunia dan tokohnya dari novel pemilik (*Terjebak di Jayaverse*).
HTML statis tanpa build step; publish dir = root.

- Repo GitHub `galihjk/jayaverse`, branch `main`, di-deploy Netlify (situs dibuat pemilik dari repo ini).
- `index.html` di root = halaman depan: satu `<a class="kartu">` per game, sampul di `aset/`.
- Tiap game di foldernya sendiri dan punya `CLAUDE.md` sendiri. **Baca itu dulu** sebelum membaca kodenya.

| Folder | Game | Pemain | Cara main |
|---|---|---|---|
| `workout/` | Jayaverse Work Out: olahraga dengan deteksi kamera, ±10 menit, banyak judul/buku (**versi uji**) | 1–2 | Laptop/PC + webcam, berdiri berdampingan |

Asal-usul: Work Out dikembangkan di repo `galihjk/coopgames` (folder `jayaverse-workout/`, branch dev
`empat-penjuru/stabilisasi-fondasi`) lalu dipindah ke sini 26-12-2026. Riwayat commit sebelum itu ada di repo coopgames.
Di galeri coopgames cukup ada kartu yang menautkan ke situs ini.

## Cara kerja
- Balas dan tulis komentar kode dalam **Bahasa Indonesia**.
- **Commit & push hanya bila diminta.** Pesan commit dalam Bahasa Indonesia, diawali nama game, mis.
  `Jayaverse Work Out: ...`. Untuk halaman depan: `Beranda: ...`.
- Push ke `main` = rilis ke pemain.
- **Jangan mengklaim "sudah jalan" tanpa bukti**, dan sebutkan apa yang belum diuji pemilik dengan kamera/perangkat
  sungguhan.
- Setiap selesai mengubah struktur atau keputusan desain sebuah game, **perbarui `CLAUDE.md` game itu**. Isinya hanya
  hal yang tidak terlihat dari kode: peta file, alur, keputusan desain + alasannya, resep uji.
- Skrip uji sekali pakai disimpan di folder scratchpad sesi, **bukan di repo**.

## Aturan dunia Jayaverse (keputusan pemilik)
- **Tanpa mata** pada gambar apa pun, termasuk gambar buatan kode.
- Label "AI" di pojok kiri atas video tidak boleh ditutup. Watermark Dreamina (kanan bawah) ditutup HUD atau dipotong.
- Kredit wajib mencantumkan alat AI yang dipakai (Dreamina, Suno, ElevenLabs, ChatGPT/Gemini, Codex).
- Tanpa kekerasan. Gambar kamera diproses lokal, tidak dikirim ke mana pun.
