// uji-peralihan.cjs — gestur yang terpotong (waktu istirahat habis, atau pemain menekan Lewati) harus kembali dengan pelan: tangan tidak boleh
// melesat, tetapi tetap sampai di dumbbell/posisi awal tepat waktu. Jalankan dari folder workout: node uji/uji-peralihan.cjs
process.chdir(require('path').join(__dirname, '..'));
const fs = require('fs'), vm = require('vm'), ctx = { console, structuredClone }; ctx.window = ctx; vm.createContext(ctx); let gagal = 0;
const cek = (b, n, i) => { if (!b) gagal++; console.log((b ? 'OK    ' : 'GAGAL ') + n.padEnd(46) + i); };
for (const f of ['pelatih-tubuh', 'pelatih-gerak', 'roh-hidup', 'isyarat', 'langkah']) vm.runInContext(fs.readFileSync('pelatih/' + f + '.js', 'utf8'), ctx);
const { PL } = ctx, { hypot, max } = Math, jarak = (a, b) => hypot(...a.map((v, k) => v - b[k]));
// kembalikan [laju tangan tertinggi (m/dtk), sisa jarak ke tangan yang tidak pernah meregang setelah `cek` detik]
function coba(isyarat, potong, tujuan, benih, fps, tCek) {
  const dt = 1 / fps, dua = [isyarat, 'santai'].map(nama => { PL.giliran = -1; PL.alat = 'lantai'; PL.sela = true; const H = PL.Hidup(benih); return { H, nama }; }); let laju = 0, sisa = 0;
  for (const o of dua) { PL.alat = 'lantai'; PL.sela = true; let w = 0; const g = PL.GERAKAN.bicara; for (let t = 0; t < 1.5 + potong; t += dt) { w += dt; PL.isyarat = t < 1.5 ? ['santai', 'santai'] : [o.nama, o.nama]; o.H.maju(g, w, w, dt); } }
  PL.isyarat = null; PL.sela = false; if (tujuan !== 'ambil') PL.alat = 'tangan'; const g = PL.GERAKAN[tujuan]; let w = 0, lama = dua[0].H.x.tangan.map(h => h.v.slice());
  for (let t = 0; t < tCek; t += dt) { if (tujuan === 'ambil') w += dt; dua.forEach(o => o.H.maju(g, w, w, dt)); dua[0].H.x.tangan.forEach((h, i) => { laju = max(laju, jarak(h.v, lama[i]) / dt); lama[i] = h.v.slice(); }); }
  dua[0].H.x.tangan.forEach((h, i) => { sisa = max(sisa, jarak(h.v, dua[1].H.x.tangan[i].v)); }); return [laju, sisa];
}
let jauh = 0; for (const f of Object.values(PL.ISYARAT)) for (let t = 0; t < 5; t += 0.1) { const o = f(t); for (const k of [o.dua, o.luar, o.dalam]) if (k) jauh = max(jauh, hypot(...k.v)); for (const k of ['tunduk', 'bahu', 'condong']) if (Math.abs(o[k] || 0) > 0.5) jauh = 9; }
cek(jauh < 0.75, 'sasaran semua gestur terjangkau lengan', jauh.toFixed(2) + ' m');
const T = PL.fase(PL.GERAKAN.ambil, 0).total;
for (const [nama, tujuan, tCek] of [['waktu habis, mengambil dumbbell', 'ambil', T * 0.5], ['dilewati, langsung bersiap squat', 'squat', 1.6], ['dilewati, langsung bersiap press', 'press', 1.6]]) {
  if (!PL.GERAKAN[tujuan]) { console.log('(tidak ada gerakan ' + tujuan + ')'); continue; }
  let laju = 0, sisa = 0; for (const is of Object.keys(PL.ISYARAT)) for (const [p, b, fps] of [[1.4, 0, 60], [2.0, 1, 25]]) { const r = coba(is, p, tujuan, b, fps, tCek); laju = max(laju, r[0]); sisa = max(sisa, r[1]); }
  const r = coba('regang', 1.6, tujuan, 0, 60, tCek); cek(laju < 2.2, nama + ': laju tangan', laju.toFixed(2) + ' m/dtk (meregang ' + r[0].toFixed(2) + ')'); cek(sisa < 0.06, nama + ': tepat waktu', 'sisa ' + (100 * sisa).toFixed(1) + ' cm');
}
console.log(gagal ? '\n' + gagal + ' GAGAL' : '\nsemua OK'); process.exit(gagal ? 1 : 0);
