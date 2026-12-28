// uji-latihan.cjs — uji penghitung ulangan dumbbell (pelatih/latihan.js) di Node dengan pemain tiruan.
// Pakai: node workout/uji/uji-latihan.cjs   → baris OK/GAGAL; kode keluar 1 kalau ada yang gagal.
// Membuktikan logika hitungan pada gerakan yang jumlahnya diketahui, BUKAN ketelitian kamera terhadap orang sungguhan.
const vm = require('vm'), fs = require('fs'), path = require('path');
const kode = ['js/gerak.js', 'pelatih/pelatih-tubuh.js', 'pelatih/pelatih-gerak.js', 'pelatih/roh-hidup.js', 'pelatih/latihan.js', 'uji/orang-tiruan.js'].map(f => [f, fs.readFileSync(path.join(__dirname, '..', f), 'utf8')]);
let gagal = 0;
const cek = (ok, nama, info = '') => { if (!ok) gagal++; console.log(`${ok ? 'OK   ' : 'GAGAL'} ${nama.padEnd(52)} ${info}`); };

// pemain berdiri 2,5 dtk, lalu melakukan gerakan `buat` sebanyak n ulangan, sementara penghitung memakai `baca`
function main(buat, baca, n, o = {}) {
  const ctx = { console, structuredClone, navigator: {}, document: {} }; ctx.window = ctx; vm.createContext(ctx); kode.forEach(([f, k]) => vm.runInContext(k, ctx, { filename: f }));
  const { PL, JW } = ctx, g = JW.gerak, K = PL.kerangka(!!o.perempuan), G = PL.GERAKAN[buat], T = G.tahap.reduce((a, b) => a + b[2], 0) / (o.laju || 1), fps = o.fps || 30;
  let t = 0; g.mode = 'kamera'; g.jumlah = 1; g.reset(); g.pemain[0].ikut = true; g.aspek = 4 / 3; g.video = { readyState: 4, get currentTime() { return t; } };
  g.landmarker = { detectForVideo: () => { const w = t - 2.5, a = o.maju ? 1 - 0.12 * Math.min(1, t / 12) : 1; return { landmarks: [w < 0 ? PL.orangTiruan(K, 'raise', 0, { ...o, dalam: 0 }) : PL.orangTiruan(K, buat, Math.min(w, n * T - 0.01) * (o.laju || 1), { ...o, jarak: (o.jarak || 3) * a })] }; } };
  const s = PL.Pembaca(); s.pilih(baca);
  while (t < 2.5 + n * T + 1) { t += 1 / fps; g.update(t * 1000, 1 / fps); s.maju(g.pemain[0], t, 1 / fps); }
  return s;
}
const SEMUA = ['squat', 'press', 'curl', 'row', 'rdl', 'raise', 'lunge', 'thruster'];
const info = s => `penuh ${s.n} separuh ${s.separuh} puncak [${s.puncakSemua.join(' ')}] ${s.pesan}`;

const KEADAAN = [['tegak lurus kamera', {}], ['serong 35°, perempuan', { hadap: 0.6, perempuan: true }], ['titik kamera bergetar', { derau: 0.006 }], ['jauh, deteksi 15×/dtk', { jarak: 4.2, fps: 15 }], ['kamera rendah di meja', { tinggi: 0.6, lapang: 60 }], ['bergerak maju pelan', { maju: true }], ['lebih cepat dari pelatih', { laju: 1.5 }]];
for (const [nama, o] of KEADAAN) { console.log('# ' + nama); for (const id of SEMUA) { const s = main(id, id, 6, o); cek(s.n === 6 && !s.separuh, `${id} 6 ulangan`, info(s)); } }
console.log('# kurang membungkuk, kamera rendah di meja (laporan pemilik 26-12-2026: row 0/5, RDL 2/5)');
for (const [id, der, hadap] of [['row', 30, 0], ['row', 40, 0], ['row', 30, 0.95], ['row', 40, 1.5], ['rdl', 52, 0], ['rdl', 52, 0.95], ['rdl', 60, 1.5]]) { const s = main(id, id, 5, { condong: der * Math.PI / 180, hadap, tinggi: 0.75, jarak: 2.6, lapang: 55, derau: 0.004 }); cek(s.n === 5, `${id} condong ${der}°, menghadap ${Math.round(hadap * 57)}°`, info(s)); }
console.log('# gerakan separuh tidak dihitung penuh');
for (const id of ['squat', 'press', 'curl', 'rdl', 'raise', 'lunge']) { const s = main(id, id, 5, { dalam: 0.5 }); cek(s.n === 0, `${id} separuh`, info(s)); }
console.log('# gerakan lain tidak ikut terhitung');
for (const [buat, baca] of [['curl', 'press'], ['raise', 'press'], ['press', 'squat'], ['rdl', 'squat'], ['curl', 'raise'], ['raise', 'curl'], ['squat', 'rdl'], ['squat', 'thruster'], ['press', 'thruster'], ['curl', 'row'], ['rdl', 'row'], ['press', 'row']]) { const s = main(buat, baca, 5); cek(s.n === 0, `melakukan ${buat}, penghitung ${baca}`, info(s)); }
console.log('# dumbbell berpindah tepat sekali saat diambil dan ditaruh (temuan pemilik 28-12-2026: sempat kembali sebentar)');
for (const benih of [0, 1]) for (const id of ['taruh', 'ambil']) for (const fps of [60, 25]) {
  const ctx = { console, structuredClone }; ctx.window = ctx; vm.createContext(ctx); kode.slice(1, 4).forEach(([f, k]) => vm.runInContext(k, ctx, { filename: f })); const { PL } = ctx, H = PL.Hidup(benih), G = PL.GERAKAN, dt = 1 / fps;
  PL.giliran = -1; PL.alat = id === 'taruh' ? 'tangan' : 'lantai'; let t = 0, w = 0, lama = null, pindah = 0; const total = PL.fase(G[id], 0).total, jalan = (g, d) => { for (w = 0; w < d; w += dt) { H.maju(g, w, t += dt, dt); const k = H.lantai > 0.5; if (lama !== null && k !== lama) pindah++; lama = k; } };
  jalan(G.rehat, 1); jalan(G[id], total + 0.12); PL.alat = id === 'taruh' ? 'lantai' : 'tangan'; jalan(G.rehat, 1); cek(pindah === 1, `${id}, pelatih ${benih + 1}, ${fps} gambar/dtk`, pindah + ' kali'); }
console.log('# gestur tiap ucapan (judul/dumbbell/gestur.js)');
{ const w = { console }; w.window = w; vm.createContext(w); for (const f of ['judul/dumbbell/naskah.js', 'judul/dumbbell/obrolan.js', 'judul/dumbbell/gestur.js', 'pelatih/isyarat.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), w, { filename: f });
  const { PL, NASKAH } = w, ada = n => !n || !!PL.ISYARAT[n], id = new Set(NASKAH.baris.map(b => b.id)), salah = [...Object.entries(PL.GESTUR).flatMap(([k, v]) => [...(id.has(k) ? [] : [k]), ...v.split(/[>\/]/).filter(n => !ada(n))]), ...Object.values(PL.TUTUP).flat().filter(n => !ada(n))];
  cek(!salah.length, 'nama gestur dan id dikenal', salah.join(' ')); const kurang = NASKAH.obrolan.filter(o => (PL.GESTUR_OBROLAN[o.id] || '').split('=')[0].split('|').length !== o.isi.length || !PL.GESTUR_OBROLAN[o.id]).map(o => o.id); cek(!kurang.length, 'jumlah gestur = jumlah kalimat obrolan', kurang.join(' '));
  const buka = NASKAH.obrolan.filter(o => o.ke.includes('R') && !PL.TUTUP[o.baris[o.baris.length - 1]]).map(o => o.id); cek(!buka.length, 'obrolan antarpelatih punya reaksi penutup', buka.join(' ')); }
console.log(gagal ? `\n${gagal} GAGAL` : '\nsemua OK');
process.exit(gagal ? 1 : 0);
