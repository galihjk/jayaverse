# Aset "Mengangkat Langit" — suara, musik, sampul

Buat aset ini **setelah** mencoba permainannya dengan teks. Kalau naskah masih berubah, rekamannya harus diulang.

## 1. Suara (ElevenLabs)
Buka `daftar-rekam.html` di folder ini dengan browser: 101 baris, dikelompokkan per tokoh, dengan tombol salin dan centang selesai.

| Kode | Tokoh | Baris | Voice Design |
|---|---|---|---|
| S | Sekar | 53 | `An Indonesian woman in her early thirties, calm and grounded like an experienced yoga and strength coach. Warm, low-medium pitch, unhurried, gentle authority, dry subtle humor, clear Indonesian pronunciation, close microphone, no background noise` |
| D | Damar | 47 | `An Indonesian man in his late twenties, warm and upbeat strength coach, friendly big-brother energy, laughs at himself, medium-deep voice, encouraging but never shouting, clear Indonesian pronunciation, close microphone, no background noise` |
| A | Kak Anti | 1 | Suara Kak Anti yang sudah tersimpan dari Pulau Naga |

- Model **Eleven v3**, stability ±45%. Baris yang sangat pendek (`T-…`, `G-…`) boleh memakai Multilingual v2 kalau v3 melantur.
- Baris `T-…` dan `G-…` diputar saat orang sedang mengangkat beban, jadi ucapkan singkat dan jelas. Baris `C…` adalah obrolan
  saat istirahat; santai saja.
- Istilah Inggris (*front squat*, *row*, *deadlift*, *curl*, *thruster*) dengarkan dulu satu per satu. Kalau salah ucap, tulis ejaan
  bunyinya di ElevenLabs, misalnya "skuat" atau "ded-lif".
- MP3 44,1 kHz 128 kbps, satu file per baris, nama file = ID persis (misalnya `B-SEKAR-1.mp3`).

## 2. Musik (Suno, mode Simple, tempel di Song description)
Semua a cappella, sama seperti Pulau Naga. Buat 2–4 versi, pilih yang benar-benar tanpa alat musik.

### `tenang.mp3` — sapaan, pemanasan, pendinginan
```
Title: "Laut Awan". Calm ambient a cappella, vocals only, no instruments at all. Soft humming adult choir, long airy "ooh" and "mmm" harmonies, slow breathing feel, no beatbox. Wordless, no lyrics. Peaceful, spacious, golden sunset mood, 70 BPM.
```

### `latihan.mp3` — selama mengangkat pulau
```
Title: "Mengangkat Langit". Steady cinematic a cappella groove, vocals only, no instruments at all. Deep bass voices, restrained beatbox, slow finger snaps, rising layered "oh-oh" harmonies. Wordless, no lyrics. Strong, focused, unhurried, for adults, never frantic, 88 BPM.
```

### `penutup.mp3` — layar hasil
```
Title: "Tiga Pulau". Uplifting a cappella finale, vocals only, no instruments at all. Warm full adult choir, gentle claps, soaring wordless harmonies that settle into a quiet ending. No lyrics. Grateful, starry night mood, 80 BPM.
```

## 3. Sampul (ChatGPT/Gemini)
Sampul sekarang adalah foto dari permainannya dan boleh tetap dipakai. Kalau ingin versi lukisan, lampirkan
`judul/dumbbell/sampul.jpg` sebagai acuan tokoh, lalu tempel:
```
Repaint this scene as a polished stylized game cover, 16:9, 1600x900. Keep both characters exactly: a woman trainer with a wide coral hijab, violet long-sleeve tunic and leggings, and a man trainer with short dark hair, teal and white shirt, orange scarf and sash. Both wear large glossy opaque visors with a small microphone. Eyes are never visible. Both press dumbbells overhead with good posture. Behind them three floating islands (green trees with a waterfall, violet crystals, a red-white lighthouse) joined by thin bridges of light, above a sea of purple clouds, huge setting sun, first stars. Calm, warm, artistic, flowing wind lines. No text, no logo, no watermark.
```

## 4. Setelah file ada
Simpan semuanya di Downloads lalu minta Claude "cek download". Claude memeriksa kelengkapan dan volume, menaruhnya di `suara/` dan
`musik/`, lalu mengubah `suara`/`musik` di `naskah.js` menjadi `true`.
