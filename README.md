# Jayaverse by Jayanti Fun-Lab

Game-game bermain sambil bugar dari dunia novel *Terjebak di Jayaverse*. Situs: https://jayaverse.netlify.app

- `workout/` — **Jayaverse Work Out**: olahraga ±10 menit di depan webcam laptop/PC, 1–2 pemain. Gambar kamera
  diproses di perangkat pemain dan tidak dikirim ke mana pun.

HTML statis tanpa build step. Untuk menjalankan secara lokal: `node workout/uji/server.cjs`, lalu buka
http://localhost:8123/workout/ (perlu server dengan dukungan Range; membuka file langsung tidak bisa).

Aset dibuat dengan bantuan AI: video Dreamina AI, musik Suno AI, suara ElevenLabs, gambar ChatGPT / Gemini,
naskah dibantu Codex. Deteksi gerak: MediaPipe Pose (Google).
