// kampung.js — dunia "Membangunkan Pagi": langit subuh sampai pagi dan tiga tempat (gang, warung, lapangan) yang lampunya menyala satu per
// satu. Semua gambar dibuat kode: Canvas2D sekali saat mulai (dinding dan lampu), lalu WebGL menyalakan lampu, angin, asap, dan warna hari.
// Dipanggil pelatih/roh-lukis.js lewat PL.dunia. Keadaannya di PL.Kampung: pagi 0..1, maju 0..2 (tempat), nyala[3] 0..1, ketuk (denyut lagu).
// Satuan meter; tiap tempat digambar selebar 12 m dan setinggi 6 m, berdiri di z = -9.
(function () {
  const PL = window.PL, { sin, cos, PI, max, min, floor, round } = Math, L = 12, T = 6, Z = -9, S = 0.86, W = L * S;   // gambar 12 × 6 m, diperkecil S kali di dunia
  const Kp = PL.Kampung = { pagi: 0, maju: 0, nyala: [0, 0, 0], ketuk: 0, kilau: [0, 0, 0], lampu: [[], [], []], asap: 0 };
  let acakS = 7; const acak = () => { acakS = (acakS * 16807) % 2147483647; return acakS / 2147483647; }, antara = (a, b) => a + (b - a) * acak();

  // ---------- Melukis satu tempat ----------
  // g = gambar dasar (warna siang), e = cahaya lampu (hitam = padam), u = urutan menyala (merah: 0..1)
  function kanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'); k.setTransform(w / L, 0, 0, -h / T, w / 2, h); return k; }
  function tempat(i) {
    const g = kanvas(2048, 1024), e = kanvas(2048, 1024), u = kanvas(512, 256), lampu = Kp.lampu[i] = []; e.save(); e.resetTransform(); e.fillStyle = '#000'; e.fillRect(0, 0, 2048, 1024); e.restore();
    const kotak = (k, x, y, w, h, c) => { k.fillStyle = c; k.fillRect(x, y, w, h); }, poli = (k, c, ...t) => { k.fillStyle = c; k.beginPath(); t.forEach(([x, y], n) => n ? k.lineTo(x, y) : k.moveTo(x, y)); k.closePath(); k.fill(); }, bulat = (k, x, y, r, c, ry) => { k.fillStyle = c; k.beginPath(); k.ellipse(x, y, r, ry || r, 0, 0, 7); k.fill(); };
    const garis = (k, c, tb, ...t) => { k.strokeStyle = c; k.lineWidth = tb; k.lineCap = k.lineJoin = 'round'; k.beginPath(); t.forEach(([x, y], n) => n ? k.lineTo(x, y) : k.moveTo(x, y)); k.stroke(); };
    const lurus = (y0, y1, a, b) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
    const tulisan = (k, t, x, y, tinggi, c, tebal = 800) => { k.save(); k.translate(x, y); k.scale(0.01, -0.01); k.font = `${tebal} ${tinggi * 100}px "Trebuchet MS", "Segoe UI", sans-serif`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = c; k.fillText(t, 0, 0); k.restore(); };
    // mendaftarkan lampu: daerah menyala (kotak) + titik pendar; n = urutan 0..1
    const daftar = (n, x, y, w, h, warna, besar = 1) => { kotak(u, x - w / 2 - 0.03, y - h / 2 - 0.03, w + 0.06, h + 0.06, `rgb(${round(n * 250)},0,0)`); lampu.push({ n, x, y, warna, besar }); };
    // jendela berbingkai; sosok = bayangan penghuni di balik tirai
    function jendela(x, y, w, h, n, sosok, warna = ['#ffd98a', '#ff9d3e']) {
      kotak(g, x - w / 2 - 0.07, y - h / 2 - 0.07, w + 0.14, h + 0.14, '#f4ead8'); kotak(g, x - w / 2, y - h / 2, w, h, '#4b5a78'); poli(g, 'rgba(255,255,255,.16)', [x - w / 2, y + h / 2], [x - w * 0.1, y + h / 2], [x - w / 2, y - h * 0.1]);
      const q = e.createLinearGradient(0, y - h / 2, 0, y + h / 2); q.addColorStop(0, warna[1]); q.addColorStop(1, warna[0]); kotak(e, x - w / 2, y - h / 2, w, h, q);
      for (const s of [-1, 1]) { poli(e, 'rgba(190,60,40,.55)', [x + s * w / 2, y + h / 2], [x + s * w * 0.16, y + h / 2], [x + s * w * 0.36, y - h * 0.05], [x + s * w * 0.42, y - h / 2], [x + s * w / 2, y - h / 2]); }
      if (sosok === 'orang') { e.save(); e.beginPath(); e.rect(x - w / 2, y - h / 2, w, h); e.clip(); bulat(e, x + w * 0.06, y + h * 0.02, h * 0.15, '#5a2418'); bulat(e, x + w * 0.06, y - h * 0.42, h * 0.27, '#5a2418', h * 0.30); e.restore(); }
      if (sosok === 'kucing') { e.save(); e.beginPath(); e.rect(x - w / 2, y - h / 2, w, h); e.clip(); bulat(e, x, y - h * 0.38, h * 0.17, '#4a1e18', h * 0.24); bulat(e, x + 0.03, y - h * 0.08, h * 0.12, '#4a1e18'); poli(e, '#4a1e18', [x - h * 0.08, y - h * 0.04], [x - h * 0.05, y + h * 0.11], [x + 0.02, y + h * 0.01]); poli(e, '#4a1e18', [x + 0.04, y + h * 0.01], [x + h * 0.13, y + h * 0.11], [x + h * 0.14, y - h * 0.04]); e.restore(); }
      for (const k of [g, e]) { kotak(k, x - 0.018, y - h / 2, 0.036, h, k === g ? '#f4ead8' : '#7a3a1c'); kotak(k, x - w / 2, y + h * 0.16, w, 0.032, k === g ? '#f4ead8' : '#7a3a1c'); } kotak(g, x - w / 2 - 0.12, y - h / 2 - 0.13, w + 0.24, 0.07, '#d8c6a8'); daftar(n, x, y, w, h, [1.0, 0.62, 0.26], max(w, h));
    }
    function pintu(x, w, h, c, n) { kotak(g, x - w / 2 - 0.08, 0.10, w + 0.16, h + 0.08, '#f4ead8'); kotak(g, x - w / 2, 0.10, w, h, c); for (const s of [-1, 1]) for (const b of [0.16, 0.56]) kotak(g, x + s * w * 0.24 - w * 0.17, 0.10 + h * b, w * 0.34, h * 0.30, 'rgba(0,0,0,.16)'); bulat(g, x + w * 0.38, 0.10 + h * 0.48, 0.03, '#f0cf6a'); if (n != null) { kotak(g, x - w / 2, h - 0.12, w, 0.20, '#4b5a78'); kotak(e, x - w / 2, h - 0.12, w, 0.20, '#ffc266'); daftar(n, x, h - 0.02, w, 0.20, [1.0, 0.64, 0.30], 0.5); } }
    function lampuDinding(x, y, n, warna = '#ffe2a0') { garis(g, '#3a3550', 0.03, [x, y + 0.20], [x, y + 0.07]); poli(g, '#56506e', [x - 0.13, y + 0.04], [x + 0.13, y + 0.04], [x + 0.05, y + 0.13], [x - 0.05, y + 0.13]); bulat(g, x, y, 0.065, '#d8d4e0'); bulat(e, x, y, 0.075, warna); daftar(n, x, y, 0.16, 0.16, [1.0, 0.72, 0.36], 1.5); }
    function genteng(x0, x1, y, t, c, tonjol = 0.28) {
      const a = (x1 - x0) * 0.13; g.save(); g.beginPath(); g.moveTo(x0 - tonjol, y); g.lineTo(x1 + tonjol, y); g.lineTo(x1 - a, y + t); g.lineTo(x0 + a, y + t); g.closePath(); g.fillStyle = c[0]; g.fill(); g.clip();
      for (let r = 0, yy = y; yy < y + t; yy += 0.145, r++) { kotak(g, x0 - 1, yy, x1 - x0 + 2, 0.035, c[1]); for (let xx = x0 - 1 + (r % 2) * 0.09; xx < x1 + 1; xx += 0.18) { bulat(g, xx, yy + 0.075, 0.085, acak() < 0.3 ? c[2] : 'rgba(255,255,255,.05)', 0.07); kotak(g, xx + 0.082, yy + 0.02, 0.014, 0.13, c[1]); } }
      const q = g.createLinearGradient(0, y, 0, y + t); q.addColorStop(0, 'rgba(0,0,0,.20)'); q.addColorStop(0.5, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(255,230,190,.16)'); kotak(g, x0 - 1, y, x1 - x0 + 2, t, q); g.restore(); garis(g, c[1], 0.07, [x0 + a, y + t], [x1 - a, y + t]); kotak(g, x0 - tonjol, y - 0.09, x1 - x0 + 2 * tonjol, 0.10, '#7a5a48'); kotak(g, x0, y - 0.34, x1 - x0, 0.25, 'rgba(40,20,60,.20)');
    }
    function dinding(x0, x1, h, a, b) { kotak(g, x0, 0, x1 - x0, h, lurus(h, 0, a, b)); for (let n = 0; n < 26; n++) kotak(g, antara(x0, x1 - 0.3), antara(0.1, h), antara(0.1, 0.5), 0.02, 'rgba(60,30,50,.07)'); kotak(g, x0, 0, x1 - x0, 0.42, 'rgba(70,45,80,.26)'); kotak(g, x0, 0.42, x1 - x0, 0.03, 'rgba(255,255,255,.18)'); }
    function pot(x, s, c, bunga) { poli(g, c, [x - 0.15 * s, 0.30 * s], [x + 0.15 * s, 0.30 * s], [x + 0.11 * s, 0], [x - 0.11 * s, 0]); kotak(g, x - 0.17 * s, 0.27 * s, 0.34 * s, 0.06 * s, c); for (let n = 0; n < 15; n++) { const a = antara(0.25, 2.9), r = antara(0.18, 0.50) * s; garis(g, n % 2 ? '#3f9a5e' : '#2f7a58', 0.035 * s, [x, 0.30 * s], [x + cos(a) * r * 0.5, 0.30 * s + r * 0.7], [x + cos(a) * r, 0.30 * s + sin(a) * r]); if (bunga && n % 3 === 0) bulat(g, x + cos(a) * r, 0.30 * s + sin(a) * r, 0.045 * s, bunga); } }
    function pohon(x, y, r, c, batang = true) { if (batang) poli(g, '#6a4a48', [x - 0.13, 0], [x + 0.13, 0], [x + 0.06, y], [x - 0.06, y]); for (let n = 0; n < 46; n++) { const a = antara(0, 6.3), d = Math.sqrt(acak()) * r, px = x + cos(a) * d, py = y + sin(a) * d * 0.72; bulat(g, px, py, antara(0.16, 0.34) * r, c[py > y + r * 0.18 ? 2 : py > y - r * 0.25 ? 1 : 0]); } }
    function pagar(x0, x1, h, c) { for (let x = x0; x < x1 - 0.05; x += 0.17) poli(g, c, [x, 0], [x + 0.12, 0], [x + 0.12, h - 0.06], [x + 0.06, h], [x, h - 0.06]); kotak(g, x0, h * 0.30, x1 - x0, 0.06, 'rgba(0,0,0,.20)'); kotak(g, x0, h * 0.72, x1 - x0, 0.06, 'rgba(0,0,0,.20)'); }
    function tiang(x, h) { kotak(g, x - 0.05, 0, 0.10, h, '#5d5570'); kotak(g, x - 0.45, h - 0.30, 0.90, 0.07, '#5d5570'); }
    // untaian lampu kecil dari a ke b
    function untai(a, b, turun, n0, n1, jml = 9) { const P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - turun * 4 * t * (1 - t)], w = ['#ffd36b', '#ff8f6b', '#8fe6c8', '#8fc4ff', '#ff9ccb'], f = [[1, 0.72, 0.3], [1, 0.45, 0.3], [0.35, 0.95, 0.7], [0.4, 0.66, 1], [1, 0.45, 0.72]]; garis(g, '#3a3550', 0.022, ...Array.from({ length: 21 }, (_, k) => P(k / 20))); for (let k = 0; k < jml; k++) { const [x, y] = P((k + 0.5) / jml), m = k % 5; bulat(g, x, y - 0.08, 0.06, '#b8b2c8'); bulat(e, x, y - 0.08, 0.068, w[m]); daftar(n0 + (n1 - n0) * k / jml, x, y - 0.08, 0.14, 0.14, f[m], 0.65); } }
    const MERAH = ['#c9654a', '#8e3c3a', '#d9805a'], COKLAT = ['#a8604e', '#6e3a40', '#bd7860'], UNGU = ['#8a6a9c', '#5a4470', '#9c7cae'], HIJAU = ['#2c6a58', '#3f8f66', '#6fbf78'];

    if (i === 0) {   // gang: rumah-rumah kecil berdempetan
      dinding(-6.2, -4.05, 3.0, '#f2c9a0', '#dba888'); genteng(-6.2, -4.05, 3.0, 1.0, MERAH); jendela(-4.75, 1.75, 0.78, 0.95, 0.20, 'kucing'); pintu(-5.65, 0.72, 1.95, '#6f8f9c', 0.50);
      dinding(-3.95, -1.45, 3.45, '#9fd0c4', '#7cb0ac'); genteng(-3.95, -1.45, 3.45, 0.95, COKLAT); jendela(-3.25, 2.55, 0.66, 0.80, 0.62, 'orang'); jendela(-2.15, 2.55, 0.66, 0.80, 0.78); jendela(-3.15, 1.15, 0.80, 0.85, 0.12); pintu(-2.0, 0.74, 1.90, '#a8553f'); lampuDinding(-2.62, 2.05, 0.02);
      dinding(-1.3, 1.45, 2.75, '#f6dfa4', '#e0bb84'); genteng(-1.3, 1.45, 2.75, 1.15, MERAH); jendela(-0.70, 1.50, 0.78, 0.98, 0.28, 'orang'); pintu(0.42, 0.80, 1.98, '#4f7f6c', 0.42); lampuDinding(1.10, 1.95, 0.08); jendela(0.10, 3.28, 0.44, 0.36, 0.88);
      dinding(1.6, 3.85, 3.6, '#e9a7a0', '#c88490'); genteng(1.6, 3.85, 3.6, 0.9, UNGU); jendela(2.15, 2.70, 0.64, 0.80, 0.70); jendela(3.25, 2.70, 0.64, 0.80, 0.55, 'orang'); pintu(2.15, 0.74, 1.92, '#5a5f9c'); jendela(3.20, 1.15, 0.78, 0.85, 0.34);  lampuDinding(2.70, 2.02, 0.16);
      dinding(3.95, 6.2, 2.9, '#b9b4e6', '#948cc8'); genteng(3.95, 6.2, 2.9, 1.05, COKLAT); jendela(4.60, 1.65, 0.80, 0.98, 0.24, 'orang'); pintu(5.60, 0.74, 1.95, '#b06a48', 0.66);
      for (const [x, s, b] of [[-5.05, 1, '#ff8fb0'], [-1.38, 1.15, '#ffd36b'], [-0.15, 0.8, '#ff8f6b'], [1.50, 1.1, '#ff8fb0'], [3.90, 1.05, '#ffd36b'], [5.05, 0.85]]) pot(x, s, acak() < 0.5 ? '#c4664a' : '#d98a5c', b);
      tiang(-4.0, 5.3); tiang(3.9, 5.5); for (const d of [0, 0.35]) garis(g, '#3a3550', 0.018, ...Array.from({ length: 31 }, (_, k) => { const t = k / 30; return [-4.3 + d + 8 * t, 5.02 + 0.2 * t - 0.9 * 4 * t * (1 - t) * 0.4]; }));
    }
    if (i === 1) {   // warung: satu bangunan lebar dengan tenda
      dinding(-6.2, -3.5, 3.1, '#c9d6a0', '#a4b488'); genteng(-6.2, -3.5, 3.1, 1.0, COKLAT); jendela(-5.35, 1.75, 0.82, 0.98, 0.30, 'orang'); pintu(-4.25, 0.76, 1.95, '#8c5a70', 0.58);
      dinding(3.5, 6.2, 3.3, '#f0b898', '#d0928a'); genteng(3.5, 6.2, 3.3, 0.95, UNGU); jendela(5.35, 2.5, 0.72, 0.80, 0.74); pintu(4.30, 0.78, 1.95, '#4f7f9c'); jendela(5.35, 1.10, 0.84, 0.82, 0.40, 'kucing'); lampuDinding(4.85, 2.05, 0.18);
      dinding(-3.1, 3.1, 3.05, '#f7d79a', '#e2ae78'); genteng(-3.1, 3.1, 3.35, 1.05, MERAH, 0.35); kotak(g, -3.1, 3.0, 6.2, 0.4, '#e8c088');
      // bagian dalam warung, menyala paling awal
      kotak(g, -2.65, 1.02, 5.3, 1.28, '#4a3a58'); const q = e.createLinearGradient(0, 1.0, 0, 2.3); q.addColorStop(0, '#d8692e'); q.addColorStop(0.7, '#ffc877'); q.addColorStop(1, '#ffe0a0'); kotak(e, -2.65, 1.02, 5.3, 1.28, q); kotak(u, -2.7, 1.0, 5.4, 1.35, 'rgb(12,0,0)'); for (const x of [-1.8, 0, 1.8]) lampu.push({ n: 0.05, x, y: 1.75, warna: [1.0, 0.60, 0.26], besar: 1.7 });
      for (const [y, n] of [[1.62, 17], [1.98, 15]]) for (const k of [g, e]) { kotak(k, -2.55, y - 0.05, 5.1, 0.05, k === g ? '#8a6248' : '#8a4422'); for (let a = 0; a < n; a++) { const x = -2.4 + a * 4.8 / (n - 1), c = ['#d84a4a', '#4aa87a', '#e8b84a', '#5a7ad0', '#e88ab0'][(a * 3 + (y > 1.8)) % 5]; kotak(k, x - 0.075, y, 0.15, 0.13 + 0.10 * ((a * 7) % 3) / 2, c); } }
      for (const k of [g, e]) { const c = k === g ? '#3a2a44' : '#50201a'; bulat(k, -0.75, 1.52, 0.13, c); bulat(k, -0.75, 1.12, 0.24, c, 0.32); bulat(k, 0.85, 1.48, 0.13, c); poli(k, c, [0.60, 1.0], [1.10, 1.0], [1.02, 1.34], [0.68, 1.34]); }   // dua penghuni di balik meja
      kotak(g, -2.85, 0.10, 5.7, 0.95, lurus(1.0, 0.1, '#b87850', '#8a5448')); for (let x = -2.7; x < 2.8; x += 0.38) kotak(g, x, 0.14, 0.025, 0.82, 'rgba(50,20,40,.28)'); kotak(g, -3.0, 1.0, 6.0, 0.10, '#e0b078');
      for (const x of [-2.2, -1.75, 2.0]) { kotak(g, x - 0.12, 1.10, 0.24, 0.30, 'rgba(230,240,250,.75)'); kotak(g, x - 0.10, 1.11, 0.20, 0.19, ['#e8a84a', '#d86a4a', '#c8a070'][floor(x + 3) % 3]); kotak(g, x - 0.13, 1.40, 0.26, 0.05, '#c84a4a'); } bulat(g, 1.50, 1.24, 0.15, '#c8ccd8', 0.13); garis(g, '#c8ccd8', 0.05, [1.62, 1.24], [1.76, 1.36]); garis(g, '#6a6478', 0.03, [1.40, 1.34], [1.50, 1.46], [1.60, 1.34]);
      // tenda belang dan papan nama
      for (let n = 0; n < 16; n++) { const x = -3.2 + n * 0.4, c = n % 2 ? '#fff2dc' : '#e2574c'; poli(g, c, [x, 2.42], [x + 0.4, 2.42], [x + 0.4 - (x + 0.4) * 0.06, 2.98], [x - x * 0.06, 2.98]); bulat(g, x + 0.2, 2.42, 0.2, c, 0.13); } kotak(g, -3.0, 2.95, 6.0, 0.06, '#8a3a3a');
      kotak(g, -1.35, 3.10, 2.7, 0.62, '#2f5f58'); g.strokeStyle = '#f4e2b0'; g.lineWidth = 0.05; g.strokeRect(-1.29, 3.16, 2.58, 0.50); tulisan(g, 'WARUNG KOPI', 0, 3.40, 0.33, '#fff2cc'); kotak(e, -1.35, 3.10, 2.7, 0.62, '#2a5a40'); tulisan(e, 'WARUNG KOPI', 0, 3.40, 0.33, '#ffe9a8'); daftar(0.24, 0, 3.41, 2.7, 0.62, [1.0, 0.8, 0.45], 1.5);
      for (const [x, n] of [[-2.3, 0.10], [-0.0, 0.14], [2.3, 0.20]]) { garis(g, '#3a3550', 0.02, [x, 2.42], [x, 2.28]); bulat(g, x, 2.20, 0.10, '#d8d4e0'); bulat(e, x, 2.20, 0.11, '#fff0c0'); daftar(n, x, 2.20, 0.22, 0.22, [1.0, 0.74, 0.38], 1.5); }
      untai([-5.8, 4.5], [-3.0, 4.3], 0.45, 0.48, 0.72, 7); untai([3.0, 4.3], [5.9, 4.6], 0.45, 0.66, 0.95, 7);
      for (const x of [-2.1, 0.1, 1.5]) { kotak(g, x - 0.20, 0.44, 0.40, 0.07, '#7a90d0'); garis(g, '#5a6cae', 0.045, [x - 0.15, 0.44], [x - 0.19, 0]); garis(g, '#5a6cae', 0.045, [x + 0.15, 0.44], [x + 0.19, 0]); } pot(-3.3, 1.2, '#c4664a', '#ffd36b'); pot(3.3, 1.2, '#c4664a', '#ff8fb0'); pot(-6.0, 1, '#d98a5c', '#ff8fb0');
    }
    if (i === 2) {   // lapangan: gapura, pos ronda, pohon, untaian lampu
      for (const [x, y, r] of [[-5.5, 2.6, 1.15], [5.6, 2.8, 1.25], [-1.9, 2.1, 0.75], [2.0, 2.15, 0.8]]) pohon(x, y, r, HIJAU); for (let x = -6.2; x < 6.2; x += 0.34) bulat(g, x, 0.50 + 0.08 * sin(x * 5), 0.36, ['#2f6f58', '#37805c', '#4a9a66'][floor(acak() * 3)], 0.34); kotak(g, -6.2, 0, 12.4, 0.45, '#2c6352'); pagar(-6.15, -1.25, 0.62, '#f0e4cc'); pagar(1.28, 6.15, 0.62, '#f0e4cc');
      // gapura
      for (const s of [-1, 1]) { kotak(g, s * 1.02 - 0.20, 0, 0.40, 2.75, lurus(2.75, 0, '#e27a52', '#b8524a')); for (const y of [0.5, 1.15, 1.8, 2.45]) kotak(g, s * 1.02 - 0.26, y, 0.52, 0.10, '#f6dca0'); poli(g, '#8e3c3a', [s * 1.02 - 0.34, 2.75], [s * 1.02 + 0.34, 2.75], [s * 1.02, 3.35]); jendela(s * 1.02, 1.50, 0.16, 0.34, s < 0 ? 0.04 : 0.08); }
      kotak(g, -1.25, 2.75, 2.5, 0.56, '#f6dca0'); kotak(g, -1.17, 2.82, 2.34, 0.42, '#2f5f7c'); tulisan(g, 'KAMPUNG FAJAR', 0, 3.03, 0.25, '#fff2cc'); kotak(e, -1.17, 2.82, 2.34, 0.42, '#1e4a6a'); tulisan(e, 'KAMPUNG FAJAR', 0, 3.03, 0.25, '#ffe9a8'); daftar(0.14, 0, 3.03, 2.4, 0.5, [1.0, 0.82, 0.5], 1.5); poli(g, '#8e3c3a', [-1.45, 3.31], [1.45, 3.31], [0.95, 3.72], [-0.95, 3.72]); poli(g, '#c9654a', [-0.55, 3.72], [0.55, 3.72], [0, 4.15]);
      // pos ronda
      kotak(g, -4.55, 0, 1.75, 0.55, '#a8806a'); kotak(g, -4.45, 0.55, 1.55, 1.55, '#5a4668'); const q = e.createLinearGradient(0, 0.5, 0, 2.1); q.addColorStop(0, '#c8602c'); q.addColorStop(1, '#ffd488'); kotak(e, -4.45, 0.55, 1.55, 1.55, q); daftar(0.22, -3.67, 1.32, 1.55, 1.55, [1.0, 0.64, 0.28], 1.8); for (const x of [-4.5, -2.9]) kotak(g, x - 0.05, 0, 0.12, 2.15, '#7a5448'); kotak(g, -4.55, 0.55, 1.75, 0.50, '#c89468'); genteng(-4.6, -2.75, 2.15, 0.70, MERAH, 0.2); tulisan(g, 'POS RONDA', -3.67, 0.80, 0.21, '#5a2a30'); for (const k of [g, e]) { bulat(k, -3.35, 1.46, 0.12, '#3a1c24'); bulat(k, -3.35, 1.10, 0.22, '#3a1c24', 0.26); kotak(k, -4.1, 1.4, 0.10, 0.45, '#8a5a34'); }
      // lampu taman dan untaian dari gapura ke pohon
      for (const [x, n] of [[3.15, 0.28], [4.45, 0.38]]) { kotak(g, x - 0.04, 0, 0.08, 2.35, '#4a4560'); bulat(g, x, 2.45, 0.16, '#d8d4e0'); bulat(e, x, 2.45, 0.17, '#fff0c0'); daftar(n, x, 2.45, 0.34, 0.34, [1.0, 0.76, 0.42], 1.9); }
      untai([-0.95, 3.75], [-5.6, 4.0], 0.55, 0.44, 0.74, 12); untai([0.95, 3.75], [5.7, 4.1], 0.55, 0.68, 0.98, 12);
    }
    lampu.sort((a, b) => a.n - b.n); return [g.canvas, e.canvas, u.canvas];
  }
  // barisan atap dan bukit di kejauhan
  function jauh() {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const k = c.getContext('2d'); const bukit = (y, a, w, f) => { k.fillStyle = w; k.beginPath(); k.moveTo(0, 512); for (let x = 0; x <= 2048; x += 8) { const t = x / 2048 * 2 * PI; k.lineTo(x, y - a * (sin(t * f) * 0.5 + sin(t * (f + 3) + 1) * 0.3 + sin(t * (f * 2 + 5) + 2) * 0.12)); } k.lineTo(2048, 512); k.fill(); };
    bukit(180, 120, '#8f9fd0', 2); bukit(260, 80, '#7088b0', 3); for (let x = 0; x < 2048;) { const w = antara(60, 130), h = antara(60, 130), y = 512 - h - 70; k.fillStyle = ['#8a7aa8', '#9a88a8', '#7c86b0'][floor(acak() * 3)]; k.fillRect(x, y, w, 512); k.fillStyle = ['#94688c', '#a8707c', '#80648c'][floor(acak() * 3)]; k.beginPath(); k.moveTo(x - 10, y); k.lineTo(x + w * 0.22, y - h * 0.42); k.lineTo(x + w * 0.78, y - h * 0.42); k.lineTo(x + w + 10, y); k.fill(); if (acak() < 0.35) { k.fillStyle = '#4f8a78'; k.beginPath(); k.ellipse(x + w, y + 10, 42, 50, 0, 0, 7); k.fill(); } x += w + antara(-6, 14); } return c;
  }

  // ---------- Shader ----------
  const V = '#version 300 es\nprecision highp float;\nprecision highp int;\n', DR = 'float ac(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); } float dr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(ac(i),ac(i+vec2(1,0)),f.x),mix(ac(i+vec2(0,1)),ac(i+vec2(1,1)),f.x),f.y); } float fbm(vec2 p){ float a=0.5,s=0.0; for(int i=0;i<4;i++){ s+=a*dr(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=0.5; } return s; }\n' +
    // warna cahaya sekeliling: subuh biru, fajar jingga, pagi hangat
    'uniform float uPagi,uT; vec3 hari(){ vec3 a=vec3(0.085,0.105,0.26),b=vec3(0.44,0.26,0.36),c=vec3(0.90,0.74,0.58); return uPagi<0.5?mix(a,b,smoothstep(0.0,0.5,uPagi)):mix(b,c,smoothstep(0.5,1.0,uPagi)); }\n';
  const VS_U = V + 'out vec2 vU; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); vU=p; gl_Position=vec4(p*2.0-1.0,0.9999,1.0); }';
  const FS_LANGIT = V + DR + `in vec2 vU; out vec4 o; uniform float uAs,uUfuk,uMaju;
  void main(){ vec2 p=vec2((vU.x*2.0-1.0)*uAs,vU.y*2.0-1.0); float y=p.y-uUfuk, f=smoothstep(0.0,0.5,uPagi), g=smoothstep(0.5,1.0,uPagi);
    vec3 a=mix(vec3(0.10,0.10,0.27),vec3(0.018,0.026,0.115),smoothstep(0.0,1.2,y)), b=mix(mix(vec3(0.95,0.42,0.25),vec3(0.50,0.22,0.42),smoothstep(0.1,0.65,y)),vec3(0.10,0.11,0.34),smoothstep(0.45,1.4,y)), c=mix(mix(vec3(1.0,0.72,0.46),vec3(0.46,0.62,0.80),smoothstep(0.1,0.75,y)),vec3(0.15,0.36,0.70),smoothstep(0.5,1.6,y));
    vec3 w=mix(mix(a,b,f),c,g); vec2 q=p*12.0,i=floor(q); float h=ac(i); vec2 d=fract(q)-0.5-(vec2(ac(i+3.1),ac(i+7.7))-0.5)*0.6; w+=vec3(0.8,0.86,1.0)*step(0.70,h)*exp(-dot(d,d)*190.0)*(0.6+0.4*sin(uT*1.3+h*40.0))*(1.0-smoothstep(0.05,0.45,uPagi))*smoothstep(0.2,0.7,y);
    // bulan sabit turun, matahari naik dari balik bukit
    vec2 m=p-vec2(-1.05,uUfuk+1.05-0.5*uPagi); float bl=smoothstep(0.100,0.094,length(m))*smoothstep(0.088,0.096,length(m-vec2(0.042,0.022))); w+=vec3(0.95,0.92,0.80)*(bl+0.10*exp(-length(m)*6.0))*(1.0-smoothstep(0.2,0.6,uPagi));
    vec2 s=p-vec2(0.30,uUfuk+0.02+0.80*smoothstep(0.30,1.0,uPagi)); float r=length(s), ms=smoothstep(0.25,0.5,uPagi); w+=vec3(1.0,0.62,0.30)*(exp(-max(r-0.20,0.0)*2.6)*0.40+exp(-max(r-0.20,0.0)*11.0)*0.22)*ms; w=mix(w,mix(vec3(1.05,0.50,0.20),vec3(1.15,0.94,0.62),g),smoothstep(0.205,0.195,r)*ms);
    float aw=smoothstep(0.50,0.80,fbm(vec2(p.x*0.9-uT*0.012+uMaju*0.5,p.y*3.4)))*smoothstep(0.15,0.5,y); w=mix(w,mix(mix(vec3(0.10,0.10,0.24),vec3(1.0,0.50,0.38),f),vec3(1.0,0.90,0.82),g),aw*0.55); o=vec4(w+(ac(gl_FragCoord.xy*0.013)-0.5)*0.006,1.0); }`;
  const VS_B = V + 'uniform mat4 uVP; uniform vec4 uKt; uniform float uZ; out vec2 vU; out vec2 vP; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); vU=q; vP=uKt.xy+q*uKt.zw; gl_Position=uVP*vec4(vP,uZ,1.0); }';
  const FS_TEMPAT = V + DR + `in vec2 vU,vP; out vec4 o; uniform sampler2D uG,uE,uO; uniform float uNyala,uKetuk,uKilau;
  void main(){ vec2 t=vec2(vU.x,1.0-vU.y); vec4 b=texture(uG,t); vec3 w=pow(b.rgb/max(b.a,0.001),vec3(2.2)); float ab=dot(w,vec3(0.3,0.5,0.2)); w=mix(vec3(ab)*vec3(0.85,0.92,1.15),w,0.35+0.65*max(uNyala,smoothstep(0.55,1.0,uPagi)));
    w*=hari()*1.15*(1.0+0.20*uKilau); vec3 e=pow(texture(uE,t).rgb,vec3(2.2)); float n=texture(uO,t).r*1.02, s=smoothstep(n-0.005,n+0.035,uNyala*1.05)*step(0.001,uNyala), ad=step(0.02,max(e.r,max(e.g,e.b)));
    w=mix(w,e*(1.25+0.28*uKetuk+0.9*uKilau)+w*0.25,s*ad*mix(1.0,0.62,smoothstep(0.6,1.0,uPagi))); w+=vec3(1.0,0.55,0.22)*0.05*uNyala*(1.0-vU.y)*(1.0-uPagi); o=vec4(w*b.a,b.a); }`;
  const FS_JAUH = V + DR + 'in vec2 vU,vP; out vec4 o; uniform sampler2D uG; void main(){ vec4 b=texture(uG,vec2(vU.x,1.0-vU.y)); vec3 w=pow(b.rgb/max(b.a,0.001),vec3(2.2))*hari()*1.1; vec3 kb=mix(mix(vec3(0.09,0.10,0.25),vec3(0.80,0.38,0.32),smoothstep(0.0,0.5,uPagi)),vec3(0.95,0.78,0.62),smoothstep(0.5,1.0,uPagi)); w=mix(w,kb,0.34+0.28*(1.0-vU.y)); vec2 q=vP*vec2(2.6,3.0); float h=ac(floor(q)); vec2 d=abs(fract(q)-0.5); w+=vec3(1.0,0.6,0.25)*step(0.90,h)*step(max(d.x*0.9,d.y*0.8),0.10)*step(vU.y,0.30)*(1.0-smoothstep(0.5,0.9,uPagi))*0.7; o=vec4(w*b.a,b.a); }';
  // pendar lampu: satu kotak per lampu, ditambahkan ke gambar
  const VS_P = V + 'layout(location=0) in vec4 aA; layout(location=1) in vec4 aW; uniform mat4 uVP; uniform vec3 uX,uY; out vec2 vU; out vec4 vW; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.0-1.0; vU=q; vW=aW; gl_Position=uVP*vec4(aA.xyz+(uX*q.x+uY*q.y)*aA.w,1.0); }';
  const FS_P = V + 'in vec2 vU; in vec4 vW; out vec4 o; void main(){ float r=length(vU); o=vec4(vW.rgb*vW.a*(exp(-r*r*5.0)-0.0067)*step(r,1.0),0.0); }';
  // benda bergerak: uJ 0 jemuran, 1 asap, 2 layang-layang, 3 burung
  const VS_G = V + 'uniform mat4 uVP; uniform vec4 uKt; uniform float uZ,uT,uF; uniform int uJ; out vec2 vU; void main(){ vec2 q=vec2(float(gl_VertexID>>1)/12.0,float(gl_VertexID&1)); vU=q; vec3 p=vec3(uKt.xy+q*uKt.zw,uZ); if(uJ==0){ float a=(1.0-q.y); p.x+=a*(0.10*sin(uT*1.9+uF+q.x*2.0)+0.05); p.y+=a*0.05*sin(uT*2.6+uF+q.x*5.0); } gl_Position=uVP*vec4(p,1.0); }';
  const FS_G = V + DR + `in vec2 vU; out vec4 o; uniform int uJ; uniform vec3 uW; uniform float uF; void main(){ vec2 q=vU; if(uJ==0){ float l=0.82+0.24*sin(q.x*9.0+uT*1.9+uF); vec3 w=uW*l*(uF>2.5&&fract(q.y*5.0)<0.4?0.72:1.0); o=vec4(w*hari()*1.25,1.0); }
    else if(uJ==1){ vec2 a=vec2((q.x-0.5)*2.0,q.y); a.x+=0.35*sin(q.y*5.0-uT*0.9)*q.y; float n=fbm(vec2(a.x*2.2,a.y*3.2-uT*0.55)), k=smoothstep(0.34,0.75,n)*exp(-a.x*a.x*(9.0-6.0*a.y))*smoothstep(0.0,0.12,a.y)*smoothstep(1.0,0.35,a.y)*uF; o=vec4((hari()*1.1+vec3(0.20,0.12,0.06))*k*0.55,k*0.42); }
    else if(uJ==2){ vec2 a=(q-vec2(0.5,0.68))*vec2(1.0,1.55); a=mat2(0.96,0.28,-0.28,0.96)*a; float d=abs(a.x)*1.25+abs(a.y)*0.95-0.24, w=fwidth(d), k=1.0-smoothstep(-w,w,d); vec3 c=mix(uW,uW.brg*0.9+0.1,step(0.0,a.x*a.y)); float e=abs(q.x-0.5+0.16*sin(q.y*11.0+uT*3.0)*(0.5-q.y))-0.010, ek=(1.0-smoothstep(0.0,0.012,e))*step(q.y,0.53)*step(0.02,q.y); k=max(k,ek*0.9); o=vec4(c*hari()*1.3*k,k); }
    else { vec2 a=(q-0.5)*2.0; float s=abs(a.x), y=a.y-(0.55*sin(uT*7.0+uF)*s-0.25*s*s), k=(1.0-smoothstep(0.03,0.10,abs(y)))*step(s,0.9)*(1.0-s*0.7); o=vec4(vec3(0.10,0.08,0.14)*k*0.8,k*0.8); } }`;
  const VS_L = V + 'layout(location=0) in vec2 aP; uniform mat4 uVP; out vec3 vP; void main(){ vP=vec3(aP.x,0.0,aP.y)*14.0; gl_Position=uVP*vec4(vP,1.0); }';
  const FS_L = V + DR + `in vec3 vP; out vec4 o; uniform float uMaju,uKetuk; uniform vec3 uN; uniform vec4 uPj[2]; uniform vec3 uWr[2]; uniform vec4 uRk[6]; uniform vec4 uKk[4]; uniform vec2 uCh;
  void main(){ vec2 p=vec2(vP.x+uMaju*10.32,vP.z); float w=fwidth(p.x)+fwidth(p.y), jl=exp(-w*w*40.0), tp=p.x/10.32;
    vec2 q=p*vec2(2.6,5.2); q.x+=0.5*mod(floor(q.y),2.0); vec2 b=abs(fract(q)-0.5); float nat=smoothstep(0.43,0.49,max(b.x,b.y*0.94)); vec3 gang=mix(vec3(0.36,0.25,0.27),vec3(0.50,0.37,0.34),ac(floor(q)))*(1.0-0.45*nat*jl);
    vec2 k=abs(fract(p*1.25)-0.5); vec3 tegel=mix(vec3(0.44,0.33,0.30),vec3(0.52,0.42,0.38),mod(floor(p.x*1.25)+floor(p.y*1.25),2.0))*(1.0-0.35*smoothstep(0.47,0.495,max(k.x,k.y))*jl);
    float r=fbm(p*vec2(7.0,16.0)); vec3 rumput=mix(vec3(0.10,0.27,0.15),vec3(0.24,0.44,0.20),r); rumput=mix(rumput,vec3(0.80,0.80,0.74),(smoothstep(0.05,0.03,abs(p.y+2.6)))*0.6);
    vec3 c=mix(gang,tegel,smoothstep(0.48,0.52,tp)); c=mix(c,rumput,smoothstep(1.46,1.54,tp+0.03*(r-0.5))); c*=0.86+0.28*fbm(p*0.8); c*=hari()*0.80;
    // cahaya dari bangunan jatuh ke lantai
    float n=mix(mix(uN.x,uN.y,smoothstep(0.35,0.65,uMaju)),uN.z,smoothstep(1.35,1.65,uMaju)); c+=vec3(1.0,0.50,0.20)*n*(0.20+0.03*uKetuk)*smoothstep(0.5,-9.0,vP.z)*(0.55+0.45*sin(p.x*1.7+1.0))*(1.0-0.75*uPagi);
    float by=1.0; for(int i=0;i<4;i++){ vec2 d=(vP.xz-uKk[i].xy)/vec2(0.18,0.11); by*=1.0-uKk[i].z*exp(-dot(d,d)); } for(int i=0;i<2;i++){ vec2 d=(vP.xz-uPj[i].xy)/vec2(0.52,0.26); by*=1.0-0.42*step(0.01,uPj[i].z)*exp(-dot(d,d)); } c*=mix(0.25,1.0,by);
    for(int i=0;i<2;i++){ float d=length(vP.xz-uPj[i].xy), cn=abs(d-0.62); c+=uWr[i]*uPj[i].z*(exp(-cn*60.0)*0.22+exp(-d*d*3.0)*0.05)*(0.6+0.7*uKetuk)*(1.0-0.45*uPagi); }
    for(int i=0;i<6;i++){ if(uRk[i].w<=0.0) continue; float d=abs(length(vP.xz-uRk[i].xy)-uRk[i].z); c+=uWr[i-2*(i/2)]*uRk[i].w*(exp(-d*48.0)*0.6+exp(-d*8.0)*0.08); }
    o=vec4(c,1.0); }`;

  // ---------- Menggambar ----------
  let R = null; const WARNA_KAIN = [[0.95, 0.90, 0.82], [0.85, 0.22, 0.25], [0.16, 0.45, 0.62], [0.95, 0.66, 0.20], [0.42, 0.24, 0.60], [0.25, 0.60, 0.45]];
  // jemuran: [tempat, x, y atas, lebar, tinggi, warna]
  const KAIN = [[0, -4.00, 4.35, 0.52, 0.66, 1], [0, -3.38, 4.27, 0.60, 0.50, 0], [0, -2.68, 4.20, 0.44, 0.72, 2], [0, 2.10, 4.24, 0.50, 0.62, 3], [0, 2.72, 4.30, 0.64, 0.52, 4], [0, 3.46, 4.38, 0.42, 0.70, 0], [1, -5.9, 2.9, 0.46, 0.0, 5]];
  function siapkan(gl, prog) {
    const tex = (c, dekat) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !dekat); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (!dekat) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, dekat ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, dekat ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    R = { t: [0, 1, 2].map(i => { const [g, e, u] = tempat(i); return [tex(g), tex(e), tex(u, true)]; }), jauh: tex(jauh()), langit: prog(VS_U, FS_LANGIT), tempat: prog(VS_B, FS_TEMPAT), pjauh: prog(VS_B, FS_JAUH), pendar: prog(VS_P, FS_P), gerak: prog(VS_G, FS_G), lantai: prog(VS_L, FS_L), b: gl.createBuffer(), v: gl.createVertexArray() };
    gl.bindVertexArray(R.v); gl.bindBuffer(gl.ARRAY_BUFFER, R.b); for (const k of [0, 1]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, k * 16); gl.vertexAttribDivisor(k, 1); } gl.bindVertexArray(null);
  }
  // letak lampu di dunia; dipakai arus tenaga dari pemain (permainan.js)
  Kp.letak = (i, l) => [(i - Kp.maju) * W + l.x * S, l.y * S, Z + 0.1];
  // lampu yang berikutnya akan menyala di tempat i
  Kp.berikut = i => { const a = Kp.lampu[i], n = Kp.nyala[i] * 1.05; return a.find(l => l.n > n) || a[a.length - 1]; };
  PL.dunia = function (gl, o) {
    if (!R) siapkan(gl, o.prog); const { A, VP, kosong, tekstur } = o, umum = (G) => { gl.useProgram(G.p); if (G.u.uVP) gl.uniformMatrix4fv(G.u.uVP, false, VP); gl.uniform1f(G.u.uPagi, Kp.pagi); gl.uniform1f(G.u.uT, A.waktu); return G.u; };
    gl.disable(gl.BLEND); let u = umum(R.langit); gl.uniform1f(u.uAs, o.as); gl.uniform1f(u.uUfuk, o.ufuk); gl.uniform1f(u.uMaju, Kp.maju); o.penuh(); gl.bindVertexArray(kosong); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    u = umum(R.pjauh); tekstur(0, R.jauh); gl.uniform1i(u.uG, 0); gl.uniform1f(u.uZ, -22); for (let k = -1; k < 3; k++) { gl.uniform4f(u.uKt, k * 26 - 13 - Kp.maju * W, -0.6, 26, 6.9); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    u = umum(R.lantai); gl.uniform1f(u.uMaju, Kp.maju); gl.uniform1f(u.uKetuk, Kp.ketuk); gl.uniform3fv(u.uN, Kp.nyala); gl.uniform4fv(u.uPj, A.lantai.pijak); gl.uniform3fv(u.uWr, A.lantai.warna); gl.uniform4fv(u.uRk, A.lantai.riak); gl.uniform4fv(u.uKk, A.lantai.kaki); gl.bindVertexArray(o.vLantai); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(kosong);
    const benda = (j, kt, z, w, f) => { const g = R.gerak.u; gl.uniform1i(g.uJ, j); gl.uniform4f(g.uKt, ...kt.map(v => v * S)); gl.uniform1f(g.uZ, z); gl.uniform3f(g.uW, ...w); gl.uniform1f(g.uF, f); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 26); }, geser = i => (i - Kp.maju) * L, t = A.waktu;
    umum(R.gerak); if (Kp.maju > 1.2) [[-4.4, 2.75, [0.95, 0.30, 0.25], 0], [2.7, 2.95, [0.25, 0.60, 0.95], 2]].forEach(([x, y, w, f]) => benda(2, [geser(2) + x + 0.35 * sin(t * 0.4 + f), y + 0.18 * sin(t * 0.7 + f) - 2.4 * (1 - min(1, Kp.nyala[2] * 2)), 0.9, 1.35], Z - 0.6, w, f));
    if (Kp.pagi > 0.55) for (let k = 0; k < 5; k++) benda(3, [((t * 0.55 + k * 1.1) % 16) - 8, 4.6 + 0.35 * sin(k * 2.1) + 0.12 * sin(t + k), 0.34, 0.26], Z - 2, [0, 0, 0], k * 1.7);
    for (let k = -1; k < 4; k++) { const i = (k + 3) % 3, x = geser(k) * S - W / 2; if (x > 13 || x < -13 - W) continue; u = umum(R.tempat); R.t[i].forEach((q, n) => tekstur(n, q)); gl.uniform1i(u.uG, 0); gl.uniform1i(u.uE, 1); gl.uniform1i(u.uO, 2); gl.uniform1f(u.uZ, Z); gl.uniform4f(u.uKt, x, 0, W, T * S); gl.uniform1f(u.uNyala, k === i ? Kp.nyala[i] : Kp.pagi > 0.9 ? 1 : 0); gl.uniform1f(u.uKetuk, Kp.ketuk); gl.uniform1f(u.uKilau, k === i ? Kp.kilau[i] : 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    umum(R.gerak); for (const [i, x, y, w, h, c] of KAIN) if (h && Kp.maju < 1.1) benda(0, [geser(i) + x, y - h, w, h], Z + 0.05, WARNA_KAIN[c], c); if (Kp.maju > 0.2 && Kp.maju < 1.8) benda(1, [geser(1) + 1.0, 1.30, 1.0, 2.2], Z + 0.08, [1, 1, 1], min(1, Kp.nyala[1] * 4));
    // pendar
    const d = [], malam = 1 - 0.72 * Kp.pagi; Kp.lampu.forEach((a, i) => { const gx = geser(i) * S, n = Kp.nyala[i] * 1.05; if (Math.abs(gx) > 16) return; for (const l of a) { const s = min(1, max(0, (n - l.n) / 0.04)); if (s <= 0) continue; const baru = Math.exp(-max(0, n - l.n) * 22); d.push(gx + l.x * S, l.y * S, Z + 0.06, 0.56 * l.besar + 0.5 * baru, ...l.warna, s * malam * (0.30 + 0.10 * Kp.ketuk + 0.5 * baru + 0.3 * Kp.kilau[i])); } });
    if (d.length) { u = umum(R.pendar); gl.uniform3fv(u.uX, o.x); gl.uniform3fv(u.uY, o.y); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(R.v); gl.bindBuffer(gl.ARRAY_BUFFER, R.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, d.length / 8); gl.bindVertexArray(kosong); }
  };
})();
