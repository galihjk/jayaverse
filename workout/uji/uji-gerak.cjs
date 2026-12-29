// uji-gerak.cjs — uji logika deteksi kamera di Node dengan pose buatan (tanpa MediaPipe, tanpa browser).
// Pakai: node workout/uji/uji-gerak.cjs   → baris OK/GAGAL per skenario; kode keluar 1 kalau ada yang gagal.
// Pose dibuat langsung sebagai 33 landmark MediaPipe (koordinat kamera 0..1, belum dicerminkan). Tors = 0,25.
// Ini membuktikan logika ambang dan alur, BUKAN akurasi deteksi dengan kamera sungguhan.
const vm = require('vm'), fs = require('fs'), path = require('path');
const kode = fs.readFileSync(path.join(__dirname, '..', 'js', 'gerak.js'), 'utf8');
let gagal = 0;
const cek = (ok, nama, info = '') => { if (!ok) gagal++; console.log(`${ok ? 'OK   ' : 'GAGAL'} ${nama.padEnd(50)} ${info}`); };

// orang berdiri di x; P = { pinggul, bahu, hidung } = turun (positif) dari posisi berdiri; jalan = lutut bergantian
function orang(x, P = {}, t = 0) {
  const lm = Array.from({ length: 33 }, () => ({ x, y: 0.5, visibility: 0.9 }));
  const set = (i, dx, y) => { lm[i] = { x: x + dx, y, visibility: 0.9 }; };
  const fase = P.jalan ? Math.sin(t * Math.PI * 1.8) : 0;
  const bob = P.jalan ? -Math.abs(fase) * 0.008 : 0;
  const ki = Math.max(0, fase) * 0.06, ka = Math.max(0, -fase) * 0.06;
  const pg = 0.55 + (P.pinggul || 0) + bob, bh = 0.30 + (P.bahu || 0) + bob, hd = 0.15 + (P.hidung || 0) + bob;
  set(0, 0, hd); set(11, -0.04, bh); set(12, 0.04, bh); set(15, -0.05, bh + 0.25); set(16, 0.05, bh + 0.25);
  set(23, -0.03, pg); set(24, 0.03, pg); set(25, -0.03, pg + 0.17 - ki); set(26, 0.03, pg + 0.17 - ka);
  set(27, -0.03, 0.9 - ki); set(28, 0.03, 0.9 - ka); set(31, -0.03, 0.93 - ki); set(32, 0.03, 0.93 - ka);
  return lm;
}

function siapkan(jumlah) {
  const ctx = { window: {}, console, Math, navigator: {}, document: {} };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(kode, ctx);
  const g = ctx.JW.gerak, uji = { g, t: 0, pose: () => [] };
  g.mode = 'kamera'; g.jumlah = jumlah; g.reset(); g.pemain[0].ikut = g.pemain[0].pernah = true;
  g.aspek = 4 / 3; g.landmarker = { detectForVideo: () => ({ landmarks: uji.pose(uji.t) }) };
  g.video = { readyState: 4, get currentTime() { return uji.t; } };
  // jalankan dtk detik pada 30 fps; amati(p) dipanggil tiap bingkai
  uji.jalan = (dtk, amati) => { for (let k = 0; k < dtk * 30; k++) { uji.t += 1 / 30; g.update(uji.t * 1000, 1 / 30); if (amati) amati(k / 30); } };
  return uji;
}

// ---------- merunduk / membungkuk ----------
console.log('# merunduk (jongkok atau membungkuk sambil jalan)');
{
  const u = siapkan(1), p = u.g.pemain[0];
  let P = {};
  u.pose = t => [orang(0.5, P, t)];
  const skenario = (nama, pose, dtk, harap) => {
    P = pose; let maks = 0, rMaks = 0; const l0 = p.langkah;
    // setengah detik pertama diabaikan: sisa keadaan skenario sebelumnya
    u.jalan(dtk, w => { if (w >= 0.5) { maks = Math.max(maks, +p.jongkok); rMaks = Math.max(rMaks, p.runduk || 0); } });
    cek((maks === 1) === harap, nama, `merunduk=${maks} runduk maks ${rMaks.toFixed(2)} langkah +${p.langkah - l0}`);
  };
  skenario('berdiri', {}, 3, false);
  skenario('jalan di tempat', { jalan: true }, 5, false);
  skenario('jalan sambil menunduk melihat lantai', { jalan: true, hidung: 0.035 }, 3, false);
  skenario('jalan sambil membungkuk', { jalan: true, pinggul: 0.01, bahu: 0.05, hidung: 0.08 }, 3, true);
  skenario('tegak lagi', { jalan: true }, 2, false);
  skenario('bungkuk ringan, kepala ikut turun', { jalan: true, pinggul: 0.005, bahu: 0.03, hidung: 0.075 }, 3, true);
  skenario('jongkok (pinggul turun)', { pinggul: 0.09, bahu: 0.09, hidung: 0.09 }, 2, true);
  skenario('tegak + jalan 10 dtk', { jalan: true }, 10, false);
}

// ---------- gabung / keluar di tengah permainan ----------
console.log('# gabung/keluar (A mulai sendiri; B masuk; A pergi; A kembali; semua pergi)');
{
  const u = siapkan(1), g = u.g;
  let orangan = [];
  u.pose = () => orangan;
  const ikut = () => g.pemain.map(p => +p.ikut).join(',');
  orangan = [orang(0.5)]; u.jalan(3);
  cek(ikut() === '1,0', 'solo: hanya P1 ikut', ikut());
  orangan = [orang(0.5), orang(0.8)]; u.jalan(1);
  cek(ikut() === '1,0', 'B baru 1 dtk: belum gabung', ikut());
  u.jalan(2);
  cek(ikut() === '1,1', 'B 3 dtk: gabung', ikut()); cek(g.pemain[0].lm[23].x < g.pemain[1].lm[23].x, 'yang di kiri layar P1, yang di kanan P2');
  orangan = [orang(0.8)]; u.jalan(4);
  cek(ikut() === '1,1', 'A hilang 4 dtk: belum keluar', ikut());
  u.jalan(3.5);
  cek(ikut() === '1,0', 'A (kanan) hilang 7,5 dtk: P2 keluar, P1 tetap', ikut());
  orangan = [orang(0.5), orang(0.8)]; u.jalan(3);
  cek(ikut() === '1,1', 'A kembali 3 dtk: gabung lagi', ikut());
  { // berpapasan: B berjalan dari kiri ke kanan dan A sebaliknya; P1 tetap milik sisi kiri
    let bolak = 0, dulu = 0; g.onTukar = () => { bolak++; }; for (let k = 0; k <= 40; k++) { orangan = [orang(0.5 + 0.3 * k / 40), orang(0.8 - 0.3 * k / 40)]; u.jalan(0.05); } u.jalan(1); g.onTukar = null;
    cek(g.pemain[0].lm[23].x < g.pemain[1].lm[23].x && bolak <= 1, 'berpapasan: P1 tetap di kiri, tidak bolak-balik', bolak + ' kali');
    bolak = 0; g.onTukar = () => { bolak++; }; orangan = [orang(0.5)]; u.jalan(4); orangan = [orang(0.5), orang(0.2)]; u.jalan(1); g.onTukar = null;   // yang kiri menghilang, lalu muncul di kanan temannya
    cek(ikut() === '1,1' && g.pemain[0].lm[23].x < g.pemain[1].lm[23].x && bolak === 1, 'muncul di sisi lain: ukuran badan ikut bertukar', bolak + ' kali'); }
  orangan = []; u.jalan(10);
  cek(ikut() !== '0,0', 'semua hilang 10 dtk: pemain terakhir tidak dikeluarkan', ikut());
  const w = g.pemain.map(p => g.wilayah(p).pusat);
  cek(w[0] < w[1], 'wilayah kursor: P1 kiri, P2 kanan', `P1 ${w[0]} P2 ${w[1]}`);
}

// ---------- geser: satu kaki ke samping lalu kembali ----------
console.log('# geser (tors 0,25; satuan geser = lebar gambar kamera, dikali rasio 4/3)');
{
  const u = siapkan(1), p = u.g.pemain[0], T = 0.25 * 3 / 4;   // satu tors dalam lebar gambar
  let x = 0.5; u.pose = t => [orang(1 - x, { jalan: true }, t)];   // x di layar (gambar kamera dicerminkan)
  const catat = (dtk, fx) => { const lihat = new Set(); const x0 = x; u.jalan(dtk, w => { x = x0 + fx(w); lihat.add(p.geser); }); x = x0; return [...lihat].sort().join(','); };
  u.jalan(3); u.g.kalibrasi(p);
  let h = catat(6, w => 0.12 * T * Math.sin(w * Math.PI * 1.8)); cek(h === '0', 'goyang jalan ±0,12 tors: bukan geser', h);
  h = catat(2, w => -0.32 * T * Math.sin(Math.min(1, w) * Math.PI)); cek(h === '-1,0', 'melangkah 0,32 tors ke kiri lalu kembali', h); u.jalan(1); cek(p.geser === 0, 'sesudahnya terbaca di tengah', p.geser);
  h = catat(2, w => 0.32 * T * Math.sin(Math.min(1, w) * Math.PI)); cek(h === '0,1', 'melangkah 0,32 tors ke kanan lalu kembali', h);
  x = 0.5 + 0.4 * T; u.jalan(4); cek(p.geser === 1, 'ada rintangan: menahan 4 dtk di kanan tetap terbaca', p.geser);
  u.g.tengahIkut = true; u.jalan(1.5); u.g.tengahIkut = false; cek(p.geser === 0, 'tanpa rintangan: tempat berdiri jadi titik tengah baru', p.geser);
  x -= 0.32 * T; u.jalan(0.5); cek(p.geser === -1, 'dari titik baru, melangkah ke kiri terbaca', p.geser);
}

// ---------- berpapasan dengan tinggi berbeda ----------
console.log('# berpapasan: dewasa dan anak (65%)');
const orangSkala = (x, s) => orang(x).map(q => ({ x: x + (q.x - x) * s, y: 0.93 - (0.93 - q.y) * s, visibility: 0.9 }));
// di layar (cermin) dewasa mulai di kanan lalu berakhir di kiri, jadi akhirnya P1 = dewasa
for (const [nama, s, tutup, harap] of [['selalu terlihat', 0.65, 0, 1], ['tertutup 1 dtk', 0.65, 1, 1], ['sama tinggi', 1, 0, 0]]) {
  const u = siapkan(2), g = u.g; g.pemain[1].ikut = g.pemain[1].pernah = true;
  let isi = [orangSkala(0.35, 1), orangSkala(0.65, s)], n = 0; u.pose = () => isi; g.onTukar = () => { n++; };
  u.jalan(4); g.pemain.forEach(p => g.kalibrasi(p)); u.jalan(1);
  for (let k = 1; k <= 60; k++) { const w = k / 60, a = orangSkala(0.35 + 0.3 * w, 1), b = orangSkala(0.65 - 0.3 * w, s); isi = Math.abs(w - 0.5) * 2 < tutup / 2 ? [a] : [a, b]; u.jalan(1 / 30); }
  u.jalan(1.5);
  const [p1, p2] = g.pemain, baik = [p1, p2].every(p => !p.lompat && !p.jongkok && Math.abs(p.nilai.naik) < 0.1);
  cek(n === harap && baik && Math.abs(p1.tors - 0.25) < 0.02 && Math.abs(p2.tors - 0.25 * s) < 0.02, nama + ': ukuran badan ikut orangnya', `tukar ${n} kali, tors ${p1.tors.toFixed(3)} / ${p2.tors.toFixed(3)}`);
}
{ // garis dasar yang salah tidak membuat "lompat" macet
  const u = siapkan(1), p = u.g.pemain[0]; let y = 0; u.pose = () => [orang(0.5, { pinggul: y, bahu: y, hidung: y })]; u.jalan(3); y = -0.08; u.jalan(1); const awal = p.lompat; u.jalan(2);
  cek(awal && !p.lompat, 'lompat > 2 dtk: posisi berdiri diukur ulang', `${awal} → ${p.lompat}`);
}

console.log(gagal ? `\n${gagal} GAGAL` : '\nsemua OK');
process.exit(gagal ? 1 : 0);
