// ukur-ketukan.cjs — mengukur tempo dan letak ketukan sebuah lagu, untuk daftar lagu judul kardio (judul/kardio/lagu.js).
// Pakai: node workout/uji/ukur-ketukan.cjs <tempo kira-kira> <lagu.mp3> [...]
// Hasil: tempo rata-rata, letak ketukan pertama (dtk), dan simpangan tiap potongan 8 detik terhadap ketukan rata itu (ms). Simpangan kecil
// dan tidak makin besar = temponya tetap, jadi satu angka tempo cukup. Ini hitungan dari bunyi, telinga pemilik tetap yang menentukan.
const { spawnSync } = require('child_process');
const FF = process.env.FFMPEG || 'C:/Users/galih.kusumah/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.1-full_build/bin/ffmpeg.exe';
const SR = 22050, HOP = 110, R = SR / HOP;   // ±200 titik per detik
const PITA = ['lowpass=f=130', 'bandpass=f=350:width_type=o:w=1.5', 'bandpass=f=1300:width_type=o:w=1.5', 'highpass=f=4000'];
function bunyi(file) {   // kenaikan tenaga (awal bunyi) di empat pita nada, masing-masing disamakan kuatnya terhadap sekitarnya
  const pita = f => { const r = spawnSync(FF, ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(SR), '-af', f, '-f', 'f32le', '-'], { maxBuffer: 1 << 30 }); if (r.status) throw new Error(String(r.stderr)); const b = r.stdout; return new Float32Array(b.buffer, b.byteOffset, b.length >> 2); };
  const semua = PITA.map(f => { const x = pita(f), n = Math.floor(x.length / HOP), e = new Float32Array(n), o = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let k = -HOP; k < HOP; k++) s += (x[i * HOP + k] || 0) ** 2; e[i] = Math.log(1e-3 + Math.sqrt(s / HOP / 2)); }
    for (let i = 3; i < n; i++) o[i] = Math.max(0, e[i] - e[i - 3]); const L = Math.round(R * 2), h = new Float32Array(n); let s = 0; for (let i = 0; i < n + L; i++) { if (i < n) s += o[i]; if (i >= 2 * L) s -= o[i - 2 * L]; if (i >= L) h[i - L] = Math.max(0, o[i - L] - 1.2 * s / (2 * L)); } return h; });
  const n = Math.min(...semua.map(x => x.length)), o = new Float32Array(n); for (const x of semua) { const r = x.reduce((a, v) => a + v, 0) / n || 1; for (let i = 0; i < n; i++) o[i] += x[i] / r; } return o;
}
// kuat dan fase ketukan: satu frekuensi dan kelipatannya, dalam potongan [dari, sampai) detik
function fase(o, bpm, dari, sampai) { let c = 0, s = 0, t = 0; const a = Math.max(0, Math.floor(dari * R)), z = Math.min(o.length, Math.floor(sampai * R)), P = 60 / bpm; for (let i = a; i < z; i++) { const g = 2 * Math.PI * (i / R) / P; c += o[i] * Math.cos(g); s += o[i] * Math.sin(g); t += o[i]; } return { kuat: Math.hypot(c, s) / (t || 1), awal: ((Math.atan2(s, c) / (2 * Math.PI)) % 1 + 1) % 1 * P }; }
function ukur(file, kira) {
  const o = bunyi(file), lama = o.length / R; let baik = { kuat: 0 };
  // tempo dicari dari ketukan dan setengah ketukannya sekaligus; letaknya dari ketukan saja
  for (let b = kira * 0.9; b <= kira * 1.1; b += 0.02) { const f = fase(o, b, 2, lama - 2), k = f.kuat + 0.6 * fase(o, b * 2, 2, lama - 2).kuat; if (k > (baik.nilai || 0)) baik = { ...f, bpm: b, nilai: k }; }
  const P = 60 / baik.bpm, geser = []; for (let t = 0; t + 8 <= lama; t += 8) { const f = fase(o, baik.bpm, t, t + 8); let d = f.awal - baik.awal; d -= Math.round(d / P) * P; geser.push(f.kuat < 0.06 ? '?' : Math.round(d * 1000)); }
  return { bpm: +baik.bpm.toFixed(2), awal: +baik.awal.toFixed(3), kuat: +baik.kuat.toFixed(2), lama: +lama.toFixed(2), geser };
}
if (require.main === module) { const [kira, ...f] = process.argv.slice(2); for (const x of f) { const r = ukur(x, +kira); console.log(`${x}\n  tempo ${r.bpm}, ketukan pertama ${r.awal} dtk, kejelasan ${r.kuat}, lama ${r.lama} dtk\n  simpangan per 8 dtk (ms): ${r.geser.join(' ')}`); } }
module.exports = { ukur, bunyi, fase, R };
