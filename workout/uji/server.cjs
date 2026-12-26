// server.cjs — server statis kecil untuk menguji Work Out di browser, dengan dukungan Range (perlu untuk video).
// Pakai: node workout/uji/server.cjs [port]   (default 8123; jalankan dari mana saja)
// - Melayani seluruh repo jayaverse: http://localhost:8123/workout/ = game apa adanya.
// - http://localhost:8123/uji/main?jumlah=2&aksi=jalan,pintar = game + bot penggerak.js (halaman dibuat langsung dari
//   workout/index.html, jadi tidak ada salinan yang bisa basi).
// - Setiap permintaan yang tidak 200/206 dicetak ("404 /workout/..."), supaya file yang hilang langsung ketahuan.
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const port = +process.argv[2] || 8123;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.css': 'text/css', '.svg': 'image/svg+xml' };

http.createServer((req, res) => {
  res.on('finish', () => { if (res.statusCode !== 200 && res.statusCode !== 206) console.log(res.statusCode, req.url); });
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/uji/main') {
    const html = fs.readFileSync(path.join(ROOT, 'workout', 'index.html'), 'utf8')
      .replace('<head>', '<head><base href="/workout/">')
      .replace('</body>', '<script src="/workout/uji/penggerak.js"></script></body>');
    res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-store' });
    return res.end(html);
  }
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404); return res.end('404'); }
    const type = MIME[path.extname(f).toLowerCase()] || 'application/octet-stream';
    const r = req.headers.range;
    if (r) {
      const m = /bytes=(\d*)-(\d*)/.exec(r);
      const a = m[1] ? +m[1] : 0, b = Math.min(m[2] ? +m[2] : st.size - 1, st.size - 1);
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Accept-Ranges': 'bytes',
        'Content-Length': b - a + 1, 'Cache-Control': 'no-store' });
      fs.createReadStream(f, { start: a, end: b }).pipe(res);
    } else {
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
      fs.createReadStream(f).pipe(res);
    }
  });
}).listen(port, '127.0.0.1', () => console.log('http://localhost:' + port + '/workout/  ·  uji: http://localhost:' + port + '/uji/main'));
