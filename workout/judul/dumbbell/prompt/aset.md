# Aset "Mengangkat Langit" — suara, musik, sampul

Status 27-12-2026: **musik dan sampul sudah jadi dan terpasang.** Suara (bagian 1) **belum
perlu**: pemilik menilai suara browser sementara sudah cukup. Rekam hanya kalau mau, dari naskah versi 7 (gaya bahasa: `PEDOMAN-DIALOG.md` di root repo).

## 1. Suara (ElevenLabs)
Rencana: rekaman percakapan panjang yang dipotong per kalimat, bukan satu per satu. Percobaan pembuka (`percakapan-contoh.md`) berhasil dan disetujui pemilik 28-12-2026. **Sisanya: buka `naskah-rekam.html`** (8 rekaman). Pakai suara yang sama dengan pembuka; deskripsi di bawah hanya cadangan.

Untuk membaca naskah urut percakapan beserta ketawa dan gesturnya, buka `naskah-baca.html`.
Buka `daftar-rekam.html` di folder ini dengan browser: 305 rekaman: 6 ketawa dan 299 baris (171 di antaranya obrolan istirahat `O-…`, boleh menyusul), dikelompokkan per tokoh, dengan tombol salin dan centang selesai.

| Kode | Tokoh | Baris | Voice Design |
|---|---|---|---|
| S | Sekar | 152 + 3 ketawa | `An Indonesian woman in her early thirties, a caring close friend who happens to be a strength coach. Warm, low-medium pitch, casual everyday Indonesian conversation, relaxed, deadpan teasing humor, not a narrator, clear Indonesian pronunciation, close microphone, no background noise` |
| D | Damar | 147 + 3 ketawa | `An Indonesian man in his late twenties, warm and upbeat strength coach, spontaneous, casual everyday Indonesian conversation, playfully overconfident, laughs at himself, friendly masculine voice, natural pitch, encouraging but never shouting, clear Indonesian pronunciation, close microphone, no background noise` |
| A | Kak Anti | 0 | Tidak perlu direkam: memakai rekaman `A-00-…` dan `G-…` dari Pulau Naga (`aset/suara/`) |

- Model **Eleven v3**, stability ±45%. Baris yang sangat pendek (`T-…`, `G-…`) boleh memakai Multilingual v2 kalau v3 melantur.
- Baris `T-…` dan `G-…` diputar saat orang sedang mengangkat beban, jadi ucapkan singkat dan jelas. Baris `C…` adalah obrolan
  saat istirahat; santai saja.
- Istilah Inggris (*front squat*, *row*, *deadlift*, *curl*, *thruster*) dengarkan dulu satu per satu. Kalau salah ucap, tulis ejaan
  bunyinya di ElevenLabs, misalnya "skuat" atau "ded-lif".
- **Ketawa** (`TAWA-S-1` … `TAWA-D-3`): 6 klip pendek, 1–2 detik, direkam terpisah lalu dipakai berulang. Kata dalam kurung siku adalah petunjuk
  nada. Buat beberapa versi dan pilih yang wajar. Setelah terpasang, ubah `tawa.ada` di `naskah.js` menjadi `true`.
- MP3 44,1 kHz 128 kbps, satu file per baris, nama file = ID persis (misalnya `B-SEKAR-1.mp3`).

## 2. Musik (Suno, mode Simple, tempel di Song description)
Semua a cappella, sama seperti Pulau Naga. Buat 2–4 versi, pilih yang benar-benar tanpa alat musik.

### `tenang.mp3` — sapaan, pemanasan, pendinginan
```
Title: "Laut Awan". Calm ambient a cappella, vocals only, no instruments at all. Soft humming adult choir, long airy "ooh" and "mmm" harmonies, slow breathing feel, no beatbox. Wordless, no lyrics. Peaceful, spacious, golden sunset mood, 70 BPM.
```

### `latihan.mp3` — selama mengangkat pulau (sudah jadi, 27-12-2026)
Versi 1 (88 BPM) terlalu mirip pendinginan; prompt versi 2 (120 BPM) terlalu nge-beat. Ini versi tengahnya, dibuat panjang.
Hasil yang dipakai: 2 menit 57, terukur 100 BPM. Lagu kedua dan ketiga di bawah.
Pakai **mode Custom**: susunan di kotak Lyrics itulah yang memanjangkan lagunya. Title: `Mengangkat Langit`. Target 4 menit ke atas.

Style of Music:
```
a cappella, vocals only, no instruments, mid-tempo workout groove, 102 BPM, warm steady beatbox kick and soft snare, finger snaps, light claps, smooth walking vocal bass, layered wordless group harmonies, confident, uplifting, relaxed head-nod feel, even energy throughout, long extended version
```
Lyrics:
```
[Intro: beatbox and vocal bass groove, in tempo]
Bom ba-du, tik-a bom, ba-du tik-a

[Verse 1: low male voices]
Na-ro-wi, sa-lu-ma-ne
Ta-ro-wi, ka-lu-ma-ye

[Chorus: full group, warm]
Lu-ma-ya, so-la-re-ya
Lu-ma-ya, ta-ri-so-la

[Groove Break: beatbox, snaps, vocal bass]
Bom ba-du, tik-a bom, ba-du tik-a

[Verse 2: female voices lead]
Mi-ra-lo, wa-ne-su-ra
Ti-ra-lo, ya-ne-mu-ra

[Chorus: full group, warm]
Lu-ma-ya, so-la-re-ya
Lu-ma-ya, ta-ri-so-la

[Bridge: call and response, same tempo]
Sa-wi-ro (sa-wi-ro)
Lu-ne-ka (lu-ne-ka)

[Groove Break: beatbox, claps, vocal bass]
Bom ba-du, tik-a bom, ba-du tik-a

[Verse 3: all voices]
Na-ro-wi, wa-ne-su-ra
Ta-ro-wi, ya-ne-mu-ra

[Chorus: full group, warm]
Lu-ma-ya, so-la-re-ya
Lu-ma-ya, ta-ri-so-la

[Outro: same groove as the intro, no slowing down]
Bom ba-du, tik-a bom, ba-du tik-a
```
Suku katanya karangan tanpa arti. Versi "oh-oh, hey" ditolak Suno ("lyrics contain copyrighted material"). Kalau ini pun
ditolak, hapus semua baris nyanyian dan sisakan baris dalam kurung siku saja.

Masih pendek? Pakai **Extend** dari beberapa detik sebelum lagunya berakhir, lalu gabungkan (Get Whole Song).

### `latihan-2.mp3` dan `latihan-3.mp3` — bergantian dengan `latihan.mp3` (sudah jadi, 27-12-2026)
Lyrics sama, Style of Music berbeda. Hasil: 3 menit 58 (102 BPM) dan 2 menit 53 (±104 BPM).
```
a cappella, vocals only, no instruments, mid-tempo workout groove, 102 BPM, crisp soft beatbox, finger snaps, bright female-led wordless harmonies, sparkling high vocal echoes, bouncy vocal bass, playful, uplifting, even energy throughout, long extended version
```
```
a cappella, vocals only, no instruments, mid-tempo workout groove, 104 BPM, deep steady beatbox kick, stomps and claps, strong male-led wordless choir, rich low vocal bass, heroic, determined, warm, even energy throughout, long extended version
```

### `penutup.mp3` — layar hasil (tidak dipakai lagi sejak 28-12-2026; diganti lagu tema galeri; filenya di `bikin game/arsip/jayaverse/mengangkat-langit/`)
```
Title: "Tiga Pulau". Uplifting a cappella finale, vocals only, no instruments at all. Warm full adult choir, gentle claps, soaring wordless harmonies that settle into a quiet ending. No lyrics. Grateful, starry night mood, 80 BPM.
```

## 3. Sampul (ChatGPT/Gemini)
Sudah dipakai. Prompt yang menghasilkannya (dengan foto dari permainan sebagai acuan tokoh):
```
Repaint this scene as a polished stylized game cover, 16:9, 1600x900. Keep both characters exactly: a woman trainer with a wide coral hijab, violet long-sleeve tunic and leggings, and a man trainer with short dark hair, teal and white shirt, orange scarf and sash. Both wear large glossy opaque visors with a small microphone. Eyes are never visible. Both press dumbbells overhead with good posture. Behind them three floating islands (green trees with a waterfall, violet crystals, a red-white lighthouse) joined by thin bridges of light, above a sea of purple clouds, huge setting sun, first stars. Calm, warm, artistic, flowing wind lines. No text, no logo, no watermark.
```

## 4. Setelah file ada
Simpan semuanya di Downloads lalu minta Claude "cek download". Claude memeriksa kelengkapan dan volume, menaruhnya di `suara/` dan
`musik/`, lalu mengubah `suara` di `naskah.js` menjadi `true`.
