// gestur.js — gestur tiap ucapan, dipasangkan dengan naskah.js dan obrolan.js. Nama gestur ada di pelatih/isyarat.js.
// Bentuk: pembicara atau pembicara/pendengar; "a>b" = berurutan sepanjang kalimat. Kosong = gestur umum (baris 'U' menunjuk pulau).
// Obrolan: satu gestur per kalimat dipisah "|", lalu "=" reaksi penutup Sekar,Damar (satu geleng-geleng, satunya tertawa).
// Kalau kalimat obrolan ditambah atau dihapus, sesuaikan jumlahnya di sini (uji/uji-latihan.cjs memeriksanya).
(function () {
  const PL = window.PL = window.PL || {}, N = window.NASKAH, G = PL.GESTUR = {
    'B-SEKAR-1': 'dada>sapa/angguk', 'B-DAMAR-1': 'dada>jago/lipat', 'B-SEKAR-3': 'pinggang/kaget', 'B-DAMAR-4': 'garuk>/geleng', 'B-SEKAR-2': 'geleng>angguk/kekeh', 'B-DAMAR-2': '/angguk', 'B-DAMAR-3': 'pelan>ajak/angguk',
    'B-LAGI-1': 'sapa>ajak/sapa', 'B-LAGI-2': 'sapa>pelan/sapa', 'B-LAGI-3': 'entah>tolak>ajak/kekeh', 'I1-BUKA-2': 'satu>kepal', 'I3-BUKA-2': 'satu>kepal', 'I2-BUKA-2': 'kaki>dorong',
    'C1-1': 'lemas/lemas', 'C1-3': 'pikir/simak', 'C1-5': 'kamu/kaget', 'C1-6': 'usap/geleng', 'C1-4': 'buka>minum/minum',
    'C2-1': 'pelan/lemas', 'C2-2': 'syukur>ajak/simak', 'C2-3': 'lipat/kaget', 'C2-4': 'garuk/lipat', 'C2-5': 'kamu/pikir', 'C2-6': 'tolak/kekeh',
    'C3-1': 'pelan/lemas', 'C3-3': 'syukur/lipat', 'C3-4': 'pinggang/syukur', 'C3-5': 'entah/kekeh', 'C3-6': 'tolak/pasrah',
    'C4-1': 'usap>pelan/lemas', 'C4-2': 'tolak>angkat>pikir/kekeh', 'C4-3': 'jempol/angguk',
    'C5-1': 'lemas>satu/lemas', 'C5-3': 'garuk/simak', 'C5-4': 'tinggi/dahi', 'C5-5': 'dahi/kekeh', 'C6-6': 'jago/lipat', 'C6-4': 'angkat>kamu/kaget', 'C6-5': 'pasrah/kekeh', 'C6-3': 'ajak/kepal',
    'R-1': 'pelan/lemas', 'R-2': 'lemas/lemas', 'R-3': 'lemas>dada/angguk', 'R-4': 'pelan>minum/minum', 'W-1': 'kepal/jempol', 'W-2': 'buka/angguk',
    'H-MULAI-1': 'pelan/angguk', 'N-AKHIR-1': 'jempol>kepal/angguk', 'N-AKHIR-2': 'syukur>minum>sapa/sapa', 'N-JEMBATAN-1': '',
  };
  const T = PL.TUTUP = { 'C2-6': ['tawa', 'geleng'], 'C3-6': ['kekeh', 'geleng'], 'C5-5': ['kekeh', 'tawa'], 'C6-5': ['kekeh', 'geleng'] };
  const O = PL.GESTUR_OBROLAN = {
    tumben: 'lipat/kaget | pelan/simak | angguk = geleng,tawa', favorit: 'minum/angguk | jempol/simak | minum/geleng | lemas/lipat | geleng/tawa = geleng,tawa',
    tangga: 'tinggi/simak | jempol/jago | satu/lipat | pinggang/garuk | entah/geleng | jempol/kekeh = kekeh,tawa', galon: 'pikir/simak | jempol/lipat | kamu/garuk | entah/kaget | dahi/kekeh | tolak/geleng = geleng,kekeh',
    belanja: 'angkat/simak | lipat/dahi | satu/geleng | satu/garuk | pasrah/kekeh = kekeh,geleng', kursi: 'kaki/kekeh | pelan/angguk', gorengan: 'usap/simak | pinggang/kaget | satu/lipat | satu/garuk | besar/dahi | kamu/tawa = geleng,tawa',
    air: 'minum/angguk | besar/simak | jempol/jago | garuk/kaget | geleng/kekeh = geleng,kekeh', jemuran: 'pikir/simak | jempol/simak | lipat/pikir | garuk/lipat | syukur/garuk = geleng,garuk',
    lemari: 'geser/simak | pinggang/usap | geser/kekeh | kamu/pasrah | kaget/angguk | entah/tawa = tawa,geleng', dumbbell: 'pikir/simak | satu/simak | kaget/kekeh | angkat/pikir | angguk/angguk = kekeh,angguk',
    'tanya-kabar': 'buka/simak | dada/angguk | dengar>dada/kekeh', 'tanya-makan': 'pikir/simak | usap/geleng | pinggang/garuk = geleng,kekeh', 'tanya-berat': 'pikir/simak | pasrah/kekeh | jempol/tawa = kekeh,tawa',
    'tanya-hewan': 'pikir/simak | jago/dahi | dahi/tawa | jempol/geleng | satu/tawa = geleng,tawa', 'tanya-naik': 'tinggi/pikir | entah/dahi | garuk/kaget | lipat/simak | pinggang/pikir | pasrah/tawa = geleng,tawa',
    'tanya-galon': 'angkat/simak | jempol>dada/kekeh | geleng/garuk = kekeh,geleng',
    'g-squat-guna': 'kaki/simak | jago/lipat | pinggang/pikir | satu/geleng | jempol/kekeh = kekeh,tawa', 'g-row-nama': 'pikir/simak | dayung/simak | dayung/lipat | geleng/kaget | dahi/kekeh = tawa,garuk',
    'g-rdl-guna': 'kaki/simak | jago>kaki/simak | tolak/kekeh | jempol/geleng | pasrah/tawa = geleng,tawa', 'g-press-guna': 'dorong/simak | garuk/simak | pinggang/pikir | entah/dahi | geleng/pasrah = geleng,kekeh',
    'g-lunge-nama': 'pikir/simak | geser/simak | entah/lipat | kaki/pikir | dahi/angguk = kekeh,geleng', 'g-curl-nama': 'pikir/simak | gulung/simak | garuk/geleng | satu/pikir | jago/dahi | pasrah/tawa = geleng,tawa',
    hangat: 'buka/angguk | kaki/simak | lipat/kaget | geleng/kekeh = tawa,geleng', 'keringat-b': 'usap>minum/usap | tolak/angguk', gemetar: 'kaki/simak | angguk/usap | garuk/lipat | pelan/pasrah = kekeh,geleng',
    kopi: 'minum/simak | lipat/angguk | pasrah/geleng | entah/dahi | kaget/kekeh | pinggang/garuk = geleng,kekeh', sarapan: 'usap/simak | aduk/pikir | tolak/kaget | aduk/dahi | tolak/kekeh = kekeh,geleng',
    makanmalam: 'dengar/simak | lipat/garuk | entah/geleng | pinggang/garuk | dengar/dahi | pasrah/tawa = geleng,tawa', jumat: 'syukur/syukur | syukur/angguk', akhirpekan: 'usap/simak | kamu/kaget | satu/lipat | pinggang/dahi | pasrah/kekeh = kekeh,geleng',
    berdua1: 'buka/angguk | pikir/kaget | entah/geleng | jempol/tawa = kekeh,tawa', berdua2: 'ajak/simak | kepal/kaget | kamu/kepal = kekeh,tawa', sendiri2: 'entah/kekeh | tolak/angguk | usap/geleng',
    lama: 'sapa/sapa | sapa>pelan/angguk', kemarin: 'jempol>pelan/angguk | jago/geleng', pertama: 'pelan/angguk | kaki>pasrah/kekeh', penuh1: 'kepal/jempol | jempol/kepal',
    'pulau-a': 'pikir/simak | satu/simak | dengar/lipat | kekeh/kaget | pasrah/kekeh | tolak/tawa = tawa,geleng', 'pulau-d': 'usap/simak | lipat/pikir | dahi/kekeh = geleng,tawa', 'pulau-f': '/angguk | tinggi/angguk'
  };
  N.obrolan.forEach(o => { const [isi, akhir] = (O[o.id] || '').split('='), g = isi.split('|').map(x => x.trim()); o.baris.forEach((id, i) => { if (g[i]) G[id] = g[i]; });
    if (akhir) T[o.baris[o.baris.length - 1]] = akhir.trim().split(','); });
})();
