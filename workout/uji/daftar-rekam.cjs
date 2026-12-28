// daftar-rekam.cjs — buat halaman daftar rekam ElevenLabs dari satu atau beberapa naskah.json.
// Pakai: node workout/uji/daftar-rekam.cjs <keluaran.html> <naskah.json> [naskah2.json ...]
// Contoh (judul Pulau Naga + baris bersama):
//   node workout/uji/daftar-rekam.cjs workout/prompt/05-daftar-rekam.html workout/data/naskah.json workout/judul/pulau-naga/naskah.json
// Halaman: dikelompokkan per suara/tokoh, tombol salin teks & salin nama file, centang selesai (tersimpan di browser).
// Tiap baris menyebut folder tujuan MP3-nya (aset/suara/ untuk bersama, judul/<id>/suara/ untuk judul).
const fs = require('fs'), path = require('path');
const [, , keluar, ...sumber] = process.argv;
if (!keluar || !sumber.length) { console.log('pakai: node daftar-rekam.cjs <keluaran.html> <naskah.json> [naskah2.json ...]'); process.exit(1); }
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// folder suara untuk tiap naskah: data/naskah.json → aset/suara/, judul/<id>/naskah.json → judul/<id>/suara/
const folderSuara = f => { const p = path.resolve(f).replace(/\\/g, '/'); const m = p.match(/judul\/([^/]+)\/naskah\.js(?:on)?$/); return m ? `judul/${m[1]}/suara/` : 'aset/suara/'; };
const tokoh = {}, baris = [], judul = [];
for (const f of sumber) {
  // naskah.js dijalankan bersama obrolan.js di folder yang sama (kalau ada), karena obrolan menambah barisnya sendiri
  const isi = fs.readFileSync(f, 'utf8'), n = f.endsWith('.js') ? (() => { const w = { window: {} }, o = path.join(path.dirname(f), 'obrolan.js'); require('vm').runInNewContext(isi + '\n' + (fs.existsSync(o) ? fs.readFileSync(o, 'utf8') : ''), w); return w.window.NASKAH; })() : JSON.parse(isi);
  Object.assign(tokoh, n.tokoh); judul.push(n.judul);
  for (const b of (n.tawa && !n.tawa.ada ? n.tawa.klip : [])) baris.push({ ...b, folder: folderSuara(f) });   // ketawa yang dipakai berulang
  for (const b of n.baris) if (!b.rekaman) baris.push({ ...b, folder: folderSuara(f) });
}
let h = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Daftar rekam ElevenLabs</title>
<style>body{font-family:system-ui,sans-serif;max-width:900px;margin:20px auto;padding:0 12px;background:#f6f6f8}
h2{margin-top:32px;position:sticky;top:0;background:#f6f6f8;padding:8px 0}
.r{display:grid;grid-template-columns:20px 190px 1fr auto;gap:10px;align-items:center;background:#fff;margin:6px 0;padding:8px 10px;border-radius:8px}
.r.done{opacity:.4}.id{font-family:monospace;font-size:13px}.rasa,.folder{color:#777;font-size:12px}
button{cursor:pointer;padding:4px 8px;font-size:12px}</style></head><body>
<h1>Daftar rekam ElevenLabs</h1>
<p>Dari: ${judul.map(esc).join(' + ')}. Per suara: klik <b>Salin teks</b> → tempel ke ElevenLabs → unduh → klik
<b>Salin nama</b> dan simpan sebagai nama itu. Centang bila selesai (tersimpan di browser).</p>`;
for (const [k, nama] of Object.entries(tokoh)) {
  const bs = baris.filter(b => b.tokoh === k); if (!bs.length) continue;
  h += `<h2>${esc(nama)} (${bs.length} baris)</h2>`;
  for (const b of bs) h += `<div class="r" data-id="${esc(b.folder + b.id)}"><input type="checkbox"><div class="id">${esc(b.id)}.mp3<div class="folder">${esc(b.folder)}</div></div><div>${esc(b.ucap || b.teks)}<div class="rasa">rasa: ${esc(b.rasa)}</div></div><div><button data-c="${esc(b.ucap || b.teks)}">Salin teks</button> <button data-c="${esc(b.id)}">Salin nama</button></div></div>`;
}
h += `<script>
const K='rekam-jayaverse';const s=JSON.parse(localStorage.getItem(K)||'{}');
document.querySelectorAll('.r').forEach(r=>{const c=r.querySelector('input');c.checked=!!s[r.dataset.id];r.classList.toggle('done',c.checked);
c.onchange=()=>{s[r.dataset.id]=c.checked;localStorage.setItem(K,JSON.stringify(s));r.classList.toggle('done',c.checked)}});
document.querySelectorAll('button').forEach(b=>b.onclick=()=>{navigator.clipboard.writeText(b.dataset.c);const t=b.textContent;b.textContent='Tersalin ✓';setTimeout(()=>b.textContent=t,900)});
</script></body></html>`;
fs.writeFileSync(keluar, h);
console.log(baris.length + ' baris →', keluar, '|', Object.entries(tokoh).map(([k, v]) => v + ':' + baris.filter(b => b.tokoh === k).length).join(' '));
