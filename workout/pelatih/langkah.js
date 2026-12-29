// langkah.js — langkah kaki pelatih saat istirahat dan mengambil/menaruh dumbbell. Telapak yang menapak dikunci di lantai (dunia),
// lalu diangkat dan dipindah bergantian bila sudah terlalu jauh dari tempat seharusnya; panggul mengikuti kedua telapak.
// Di luar itu (latihan) kaki kembali diatur pose gerakannya. Dipakai roh.js.
(function () {
  const PL = window.PL, { sin, cos, abs, min, max, hypot, sqrt, PI, random } = Math, { halus, jepit, campur } = PL;
  const BOLA = 0.115, BATAS = 0.095, JANGKAU = 0.36, RENGGANG = 0.54, RAPAT = 0.17, putarKe = (a, b, t) => a + (b - a) * t, lembut = t => t * t * t * (t * (t * 6 - 15) + 10);   // BOLA = letak bantalan telapak di depan titik kaki (pelatih-tubuh.js)
  // jarak titik ke ruas garis di lantai, dan titik terdekatnya
  const dekat = (px, pz, r) => { const bx = r.x2 - r.x1, bz = r.z2 - r.z1, t = jepit(((px - r.x1) * bx + (pz - r.z1) * bz) / (bx * bx + bz * bz + 1e-9), 0, 1), x = r.x1 + bx * t, z = r.z1 + bz * t; return { d: hypot(px - x, pz - z), x, z }; };
  PL.Langkah = function () {
    const L = { kaki: [null, null], jeda: 0, lama: 9, akhir: -1, vx: 0, vz: 0, berat: 0 };
    // o: { x, z, h } letak badan sekarang, tuju: { x, z, h }, sk, pose: kaki dari pegas, aktif, tepat (badan harus persis di tujuan), rintang: ruas dumbbell di lantai }
    L.maju = function (dt, o) {
      const { sk, tuju } = o, dunia = (k, m, b) => { const c = cos(b.h), s = sin(b.h), x = k.x * m, z = k.z + BOLA; return { x: (c * x + s * z) * sk + b.x, z: (-s * x + c * z) * sk + b.z, a: b.h + m * k.putar }; };
      const M = [1, -1], kini = o.pose.map((k, i) => dunia(k, M[i], o)), mau = o.pose.map((k, i) => dunia(k, M[i], tuju)); L.jeda -= dt; L.lama += dt;
      o.pose.forEach((k, i) => { const f = L.kaki[i]; if (!f) L.kaki[i] = { ...kini[i], y: k.y, bebas: true, ay: null }; else if (f.bebas) Object.assign(f, kini[i], { y: k.y }); });
      const K = L.kaki, melayang = K.some(f => f.ay);
      const mulai = (i, ke, d, tinggi) => { const f = K[i]; f.bebas = false; f.ay = { t: 0, d, x: f.x, z: f.z, a: f.a, y: f.y, ke, tinggi }; L.lama = 0; L.akhir = i; };
      if (o.aktif) {
        K.forEach(f => { f.bebas = false; });
        if (!melayang && L.jeda <= 0) {
          const salah = K.map((f, i) => hypot(mau[i].x - f.x, mau[i].z - f.z) + 0.17 * abs(mau[i].a - f.a) + f.y), batas = o.tepat ? 0.045 : BATAS, perlu = [0, 1].filter(i => salah[i] > batas);
          if (perlu.length) {
            // yang lebih dulu: kaki di sisi arah jalan; sesudah itu bergantian
            const dx = mau[0].x + mau[1].x - K[0].x - K[1].x, dz = mau[0].z + mau[1].z - K[0].z - K[1].z, maju = f => f.x * dx + f.z * dz;
            let i = perlu.length < 2 ? perlu[0] : L.lama < 0.8 ? 1 - L.akhir : hypot(dx, dz) > 0.12 ? (maju(K[0]) > maju(K[1]) ? 0 : 1) : salah[0] > salah[1] ? 0 : 1;
            for (let coba = 0; coba < 2; coba++, i = 1 - i) {
              const f = K[i], q = K[1 - i], m = mau[i], ke = { x: m.x, z: m.z, a: f.a + jepit(m.a - f.a, -0.85, 0.85) };
              const s = hypot(ke.x - f.x, ke.z - f.z), g = min(1, JANGKAU / (s || 1)); ke.x = f.x + (ke.x - f.x) * g; ke.z = f.z + (ke.z - f.z) * g;
              const jauh = hypot(ke.x - q.x, ke.z - q.z); if (jauh > RENGGANG || jauh < RAPAT) { const r = (jauh > RENGGANG ? RENGGANG : RAPAT) / (jauh || 1); ke.x = q.x + (ke.x - q.x) * r; ke.z = q.z + (ke.z - q.z) * r; }
              let tinggi = 0.022 + 0.035 * min(1, s / 0.3);
              for (const r of o.rintang) {
                for (const t of [-0.10, 0, 0.08]) { const x = ke.x + sin(ke.a) * t, z = ke.z + cos(ke.a) * t, n = dekat(x, z, r); if (n.d < 0.10 && !o.tepat) { const e = (0.105 - n.d) / (n.d || 1); ke.x += (x - n.x) * e; ke.z += (z - n.z) * e; } }
                for (const t of [0.25, 0.5, 0.75]) if (dekat(campur(f.x, ke.x, t), campur(f.z, ke.z, t), r).d < 0.13) tinggi = 0.115;
              }
              if (hypot(ke.x - f.x, ke.z - f.z) + 0.17 * abs(ke.a - f.a) + f.y < 0.03) continue;
              mulai(i, ke, 0.50 + 0.60 * min(0.36, s) + 0.08 * random() + (tinggi > 0.1 ? 0.12 : 0), tinggi); break;
            }
          }
        }
      } else if (!melayang) { const i = K.findIndex(f => !f.bebas); if (i >= 0) { const f = K[i], s = hypot(kini[i].x - f.x, kini[i].z - f.z) + 0.17 * abs(kini[i].a - f.a); mulai(i, null, s < 0.02 ? 0.10 : 0.26, min(0.05, 0.6 * s)); } }   // kembali ke pose gerakan
      K.forEach((f, i) => {
        const y = f.ay; if (!y) { if (!f.bebas) f.y *= Math.exp(-dt * 12); f.j = 0; return; } y.t += dt; const m = min(1, y.t / y.d), s = lembut(m), ke = y.ke || kini[i];
        f.x = campur(y.x, ke.x, s); f.z = campur(y.z, ke.z, s); f.a = putarKe(y.a, ke.a, s); f.y = campur(y.y, y.ke ? 0 : o.pose[i].y, s) + y.tinggi * max(0, sin(PI * s)) ** 1.5; f.j = 0.32 * sin(PI * min(1, m * 1.35)) * min(1, y.tinggi / 0.06);
        if (m >= 1) { f.ay = null; f.j = 0; if (!y.ke) f.bebas = true; L.jeda = o.aktif ? 0.06 + 0.10 * random() : 0; }
      });
      // badan: di tengah kedua telapak (yang sedang melayang dihitung di tempat mendaratnya)
      const tk = K.map(f => f.ay && f.ay.ke ? f.ay.ke : f), z0 = ((o.pose[0].z + o.pose[1].z) / 2 + BOLA) * sk, pas = o.tepat || !o.aktif;
      const X = pas ? tuju.x : (tk[0].x + tk[1].x) / 2 - sin(o.h) * z0, Z = pas ? tuju.z : (tk[0].z + tk[1].z) / 2 - cos(o.h) * z0, w = pas ? (o.aktif ? 5 : 7) : 3.8, h = min(dt, 0.05);
      L.vx += (w * w * (X - o.x) - 2 * w * L.vx) * h; L.vz += (w * w * (Z - o.z) - 2 * w * L.vz) * h; const x = o.x + L.vx * h, z = o.z + L.vz * h;
      const a = K.findIndex(f => f.ay && f.ay.ke); L.berat += ((a < 0 ? 0 : -M[a]) - L.berat) * min(1, dt * 4.5);   // berat badan pindah ke kaki yang menapak
      L.jalan = K.some(f => f.ay); L.sampai = o.aktif && !L.jalan && hypot(tuju.x - x, tuju.z - z) < 0.09;
      const c = cos(o.h), s = sin(o.h);
      const kaki = o.pose.map((k, i) => { const f = K[i]; if (f.bebas) return k; const dx = f.x - x, dz = f.z - z, p = M[i] * (f.a - o.h); return { x: M[i] * (c * dx - s * dz) / sk, y: f.y, z: (s * dx + c * dz) / sk - BOLA, putar: p, jinjit: k.jinjit + (f.j || 0), lutut: campur(k.lutut, p * 0.8, 0.6) }; });
      return { x, z, kaki };
    };
    // panggul diturunkan secukupnya supaya telapak yang jauh tetap terjangkau (kaki tidak terseret)
    L.panggul = p => { let y = p.py; const c = cos(p.putar), s = sin(p.putar); p.kaki.forEach((k, i) => { const m = i ? -1 : 1, dx = k.x * m + 0.01 * m - (p.px + c * 0.095 * m), dz = k.z - 0.012 - (p.pz - s * 0.095 * m); y = min(y, sqrt(max(0.2, 0.845 * 0.845 - dx * dx - dz * dz)) + 0.125 + k.y + 0.10 * sin(max(0, k.jinjit))); }); return y; };
    return L;
  };
})();
