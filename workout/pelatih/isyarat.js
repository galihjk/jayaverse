// isyarat.js — gestur bernama untuk pelatih yang sedang berbicara, menyimak, atau menutup obrolan. Dipakai roh-hidup.js.
// PL.isyarat = [nama untuk pelatih 0, nama untuk pelatih 1], diisi permainan; kosong = gestur umum seperti biasa.
// Tangan: v relatif bahu [ke luar badan, atas, depan] (m), j = arah ibu jari, s = arah siku. Kepala: geleng & angguk (kuat 0..1),
// leng (miring), tunduk (+ ke bawah), toleh (+ ke rekan). luar = tangan di sisi luar panggung, dalam = tangan di sisi rekan.
(function () {
  const PL = window.PL, { sin, cos, abs, min, max, PI } = Math;
  const K = (v, j, s) => ({ v, j, s }), RAPAT = K([-0.105, -0.40, 0.20], [-0.2, 0.9, 0.3], [0.8, -0.2, -0.7]), PINGGANG = K([0.000, -0.375, 0.045], [0.3, 0.4, -1], [1, -0.1, -0.5]);
  const ayun = (t, f) => sin(t * f * 2 * PI), naik = (t, d) => { const m = max(0, min(1, t / d)); return m * m * (3 - 2 * m); };   // t < 0 = belum mulai; tanpa max(0) sasarannya terlempar bermeter-meter
  PL.ISYARAT = {
    // --- untuk pemain
    sapa: t => ({ luar: K([0.20 + 0.075 * ayun(t, 1.7), 0.27, 0.20], [-0.6, 0.6, 0], [0.5, -1, -0.1]), dalam: RAPAT, leng: 0.10 }),
    dada: t => ({ luar: K([-0.125, -0.17 + 0.010 * ayun(t, 1.2), 0.175], [0, 1, 0.2], [0.9, -0.5, -0.1]), angguk: 0.5 }),
    buka: t => ({ dua: K([0.34, -0.17 + 0.05 * naik(t, 0.6), 0.27], [0.9, 0.5, -0.1], [0.4, -1, -0.4]) }),
    ajak: t => ({ dua: K([0.10, -0.20 + 0.075 * ayun(t, 1.1), 0.34], [0.9, 0.5, 0], [0.5, -1, -0.4]), angguk: 0.7 }),
    kepal: t => ({ luar: K([0.06, 0.02 + 0.08 * abs(ayun(t, 0.8)), 0.24], [-0.3, 0.3, -1], [0.4, -1, 0]), angguk: 0.8 }),
    jempol: t => ({ luar: K([0.00, -0.10 + 0.02 * ayun(t, 1), 0.42], [0, 1, 0], [0.5, -1, -0.2]), angguk: 0.6 }),
    pelan: t => ({ dua: K([0.12, -0.24 - 0.055 * ayun(t, 0.7), 0.33], [-0.9, 0.2, 0.2], [0.7, -0.7, -0.4]) }),
    minum: t => ({ luar: K([-0.115, 0.13 + 0.02 * naik(t, 0.7), 0.20], [-0.3, 1, 0], [0.5, -1, 0.2]), tunduk: -0.16 * naik(t - 0.35, 0.5) }),
    syukur: () => ({ dua: K([-0.150, -0.15, 0.20], [0, 0.9, -0.5], [0.8, -0.8, 0]), tunduk: 0.14 }),
    simak: t => ({ dua: RAPAT, leng: 0.13, angguk: t > 1 ? 0.5 : 0, toleh: 0.02 }),
    lirik: t => ({ dua: RAPAT, toleh: 0.55 * naik(t, 0.7), leng: 0.08 * naik(t, 0.7) }),
    lemas: t => ({ bahu: 0.07 * ayun(t, 0.6), dua: K([0.10 + 0.02 * ayun(t, 2.4), -0.53, 0.06], [-0.1, 0, 1], [0.4, 0, -1]) }),
    // --- penyambung antarobrolan: melemaskan badan tanpa berkata apa-apa
    regang: t => { const u = naik(t, 1.1) * (1 - naik(t - 2.0, 1.0)), d = 4 * u * (1 - u); return { dua: K([0.06 - 0.10 * u + 0.10 * d, -0.35 + 0.92 * u, 0.12 + 0.20 * d], [-1, 0.2, 0.2], [1, -0.1, 0.2]), tunduk: -0.10 * u, bahu: 0.05 * u }; },   // butuh 3 dtk; permainan memberinya waktu cukup (sela)
    leher: t => ({ dalam: K([0.09, -0.585, 0.04], [-0.1, 0, 1], [0.4, 0, -1]), luar: K([-0.075, 0.075, -0.045], [0, 0.4, -1], [1, -0.3, 0.3]), leng: 0.24 * ayun(t, 0.28), tunduk: 0.08 }),
    kibas: t => ({ dua: K([0.13 + 0.022 * ayun(t, 2.7), -0.55, 0.07 + 0.022 * cos(t * 15)], [-0.1, 0, 1], [0.4, 0, -1]), tunduk: 0.06 }),
    santai: () => ({ luar: PINGGANG, dalam: K([0.10, -0.59, 0.05], [-0.1, 0, 1], [0.4, 0, -1]), leng: 0.06 }),
    tengok: t => ({ dalam: PINGGANG, luar: K([0.10, -0.59, 0.05], [-0.1, 0, 1], [0.4, 0, -1]), toleh: 0.60 * naik(t, 0.9), tunduk: -0.16 * naik(t, 0.9) }),
    // --- bercanda dan mengobrol
    jago: t => ({ luar: K([0.20, 0.17 + 0.03 * abs(ayun(t, 0.9)), 0.10], [-0.3, 0.2, -1], [1, 0.05, 0]), dalam: PINGGANG, tunduk: -0.08 }),
    garuk: t => ({ luar: K([-0.05 + 0.018 * ayun(t, 3.2), 0.27, -0.03], [0, -0.4, 1], [1, 0.35, 0.1]), leng: 0.12, tunduk: 0.10 }),
    entah: t => ({ dua: K([0.27, -0.22 + 0.04 * naik(t, 0.35), 0.23], [1, 0.4, 0], [0.4, -1, -0.5]), bahu: 0.11 * naik(t, 0.3), leng: 0.16 }),
    tolak: t => ({ dua: K([0.04 + 0.075 * ayun(t, 1.9), -0.09, 0.35], [-0.5, 0.8, 0], [0.7, -0.8, -0.2]), geleng: 0.9 }),
    kamu: t => ({ dalam: K([-0.02, -0.06 - 0.02 * ayun(t, 1.2), 0.47], [-0.4, 0.8, 0], [0.5, -1, -0.2]), angguk: 0.4 }),
    lipat: () => ({ luar: K([-0.225, -0.235, 0.190], [0, 1, 0.3], [1, -0.5, 0.35]), dalam: K([-0.215, -0.275, 0.150], [0, 1, 0.3], [1, -0.5, 0.35]), leng: 0.12, tunduk: 0.03 }),
    pinggang: () => ({ dua: PINGGANG, leng: 0.10 }),
    pikir: t => ({ luar: K([-0.120, 0.055, 0.175], [-0.2, 1, 0.1], [0.2, -1, 0.35]), dalam: K([-0.215, -0.235, 0.165], [0, 1, 0.3], [1, -0.5, 0.3]), leng: 0.15 + 0.03 * ayun(t, 0.4), tunduk: -0.10 }),
    dahi: t => ({ luar: K([-0.135, 0.255, 0.170], [-0.6, 0.6, 0], [0.8, -0.5, 0.3]), tunduk: 0.24 * naik(t, 0.4), geleng: t > 0.6 ? 0.35 : 0 }),
    usap: t => ({ luar: K([-0.115 + 0.055 * ayun(t, 0.7), 0.270, 0.170], [-0.6, 0.6, 0], [0.9, -0.3, 0.3]), tunduk: 0.06 }),
    geleng: () => ({ dua: PINGGANG, geleng: 1, tunduk: 0.10 }),
    pasrah: t => ({ dua: K([0.12, -0.55, 0.05], [-0.1, 0, 1], [0.4, 0, -1]), bahu: 0.09 * (1 - naik(t - 0.3, 0.7)) - 0.03, tunduk: 0.18 * naik(t, 0.6), geleng: t > 0.8 ? 0.3 : 0 }),
    angguk: () => ({ dua: RAPAT, angguk: 1 }),
    kaget: t => ({ dua: K([0.13, -0.13, 0.27], [-0.3, 0.9, 0], [0.7, -0.8, -0.3]), tunduk: -0.14 * (1 - naik(t - 0.6, 0.8)), bahu: 0.08 * (1 - naik(t - 0.6, 0.8)) }),
    tawa: t => ({ luar: K([-0.120, -0.335, 0.165], [0, 1, 0.3], [1, -0.3, -0.2]), tawa: 1, tunduk: 0.10 * ayun(t, 0.45) }),
    kekeh: () => ({ luar: K([-0.130, 0.105, 0.195], [-0.4, 1, 0], [0.4, -1, 0.2]), dalam: RAPAT, tawa: 0.7, tunduk: 0.08 }),
    // --- memperagakan yang diceritakan
    satu: t => ({ luar: K([0.05, 0.05 + 0.02 * ayun(t, 1), 0.24], [-0.5, 0.6, 0], [0.4, -1, 0]) }),
    tinggi: t => ({ dalam: K([0.10, 0.16 + 0.30 * naik(t, 0.8), 0.16], [0, 0.5, -1], [0.6, -0.8, 0]), tunduk: -0.20 * naik(t, 0.8) }),
    angkat: t => ({ dua: K([-0.01, -0.42 + 0.26 * naik(t % 2.4, 1.2), 0.32], [0.9, 0.4, 0], [0.8, -0.6, -0.5]), condong: 0.05 }),
    geser: t => ({ dua: K([0.03, -0.15, 0.32 + 0.09 * ayun(t, 0.55)], [-0.3, 1, 0], [0.7, -0.8, -0.4]), condong: 0.06 }),
    aduk: t => ({ luar: K([-0.02 + 0.055 * cos(t * 6), -0.21, 0.29 + 0.055 * sin(t * 6)], [0, 1, 0.2], [0.8, -0.7, -0.2]), dalam: K([-0.06, -0.31, 0.27], [0.9, 0.4, 0], [0.7, -0.8, -0.3]) }),
    dayung: t => ({ dua: K([0.05, -0.25, 0.27 + 0.13 * ayun(t, 0.6)], [-0.5, 0.8, 0], [0.5, -0.5, -1]), condong: 0.04 }),
    gulung: t => ({ dua: K([0.03, -0.32 + 0.20 * ayun(t, 0.55), 0.26], [0.9, 0.2, -0.3], [0.3, -1, -0.2]) }),
    dorong: t => ({ dua: K([0.08, 0.12 + 0.17 * (0.5 + 0.5 * ayun(t, 0.5)), 0.14], [-1, 0.1, 0.2], [0.8, -0.7, 0.2]) }),
    besar: t => ({ dua: K([0.05 + 0.20 * naik(t, 0.8), -0.18, 0.30], [0, 1, 0], [0.6, -0.9, -0.3]) }),
    kaki: () => ({ dalam: K([0.02, -0.50, 0.21], [-0.2, 0.2, 1], [0.5, -0.2, -1]), tunduk: 0.32, condong: 0.06 }),
    dengar: () => ({ luar: K([-0.040, 0.220, 0.075], [0, 1, 0.2], [1, -0.4, 0]), leng: 0.16 }),
  };
  // ubah pose p dan kembalikan arahan kepala. benih = nomor pelatih; tangan sisi rekan = indeks yang sama dengan nomornya
  PL.pasangIsyarat = (nama, p, t, benih, bebas) => {
    const f = PL.ISYARAT[nama]; if (!f) return null; const o = f(t);
    if (bebas) p.tangan.forEach((h, i) => { const k = o.dua || (i === benih ? o.dalam : o.luar) || (o.luar || o.dalam ? RAPAT : null); if (k) Object.assign(h, { v: k.v.slice(), jempol: k.j.slice(), siku: k.s.slice() }); });
    p.kepala += o.tunduk || 0; p.bahu += o.bahu || 0; p.condong += o.condong || 0; return o;
  };
})();
