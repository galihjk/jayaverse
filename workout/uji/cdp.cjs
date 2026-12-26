// cdp.cjs — buka Edge headless, ambil screenshot pada detik-detik tertentu, cetak laporan penggerak + error halaman.
// Waktu sungguhan (bukan --virtual-time-budget, yang macet saat audio diputar). Butuh Node 22+ (WebSocket bawaan).
//
// Pakai:
//   node workout/uji/cdp.cjs <url> <awalan-file> <detik1,detik2,...>
//   node workout/uji/cdp.cjs <url> <awalan-file> <detik,...> --syarat "<ekspresi JS>" [--batas 200]
//     dengan --syarat: tunggu sampai ekspresi bernilai benar (maks. --batas detik), lalu detik dihitung dari saat itu.
// Contoh:
//   node workout/uji/cdp.cjs "http://localhost:8123/uji/main?jumlah=2&mulai=S3&aksi=jalan,pintar" C:/tmp/s3 20,40
//   node workout/uji/cdp.cjs "http://localhost:8123/uji/main?mulai=S3&aksi=jalan" C:/tmp/runduk 0.8 \
//     --syarat "!!(JW.dunia.isyarat && JW.dunia.isyarat.ikon==='jongkok')"
// Lingkungan: TANPA_AUTOPLAY=1 → tanpa izin autoplay (meniru browser biasa). EDGE_OPSI="--a|--b" → argumen Edge tambahan, mis.
//   --use-file-for-fake-video-capture=C:/x/orang.mjpeg (kamera palsu dari rekaman; mjpeg 640x480).
// LEBAR, TINGGI, SKALA → ukuran layar (bawaan 1366×768 skala 1; laptop pemilik 1280×665 skala 1,5).
// --nilai "<js>" → cetak hasil ekspresi itu di setiap detik foto, selain laporan bot.
const { spawn } = require('child_process'); const fs = require('fs');
const arg = process.argv.slice(2);
const opsi = k => { const i = arg.indexOf(k); return i >= 0 ? arg.splice(i, 2)[1] : null; };
const nilaiEx = opsi('--nilai'), syarat = opsi('--syarat'), batas = +(opsi('--batas') || 200);
const [url, awalan, jadwal] = arg;
if (!jadwal) { console.log('pakai: node cdp.cjs <url> <awalan-file> <detik,...> [--syarat "<js>"] [--batas detik]'); process.exit(1); }
const titik = jadwal.split(',').map(Number);
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const port = 9300 + Math.floor(Math.random() * 500);
const profil = (process.env.TEMP || '.') + '/edge-uji-' + port;
const pr = spawn(EDGE, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + profil, '--window-size=1366,768',
  ...(process.env.TANPA_AUTOPLAY ? [] : ['--autoplay-policy=no-user-gesture-required']),
  '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', ...(process.env.EDGE_OPSI ? process.env.EDGE_OPSI.split('|') : []), 'about:blank'], { stdio: 'ignore' });
const tidur = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ws;
  for (let i = 0; i < 40 && !ws; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); const p = l.find(x => x.type === 'page'); if (p) ws = p.webSocketDebuggerUrl; } catch (e) { /* Edge belum siap */ }
    if (!ws) await tidur(250);
  }
  const so = new WebSocket(ws); await new Promise(r => so.onopen = r);
  let id = 0; const tunggu = {}, alamat = {};
  so.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id && tunggu[d.id]) { tunggu[d.id](d); delete tunggu[d.id]; }
    if (d.method === 'Runtime.consoleAPICalled' && !['log', 'info', 'debug'].includes(d.params.type))
      console.log('[konsol]', d.params.type, d.params.args.map(a => a.value || a.description).join(' ').slice(0, 300));
    if (d.method === 'Network.requestWillBeSent') alamat[d.params.requestId] = d.params.request.url;
    if (d.method === 'Network.loadingFailed') console.log('[jaringan]', d.params.canceled ? 'dibatalkan' : '', d.params.errorText, d.params.blockedReason || '', alamat[d.params.requestId]);
    if (d.method === 'Runtime.exceptionThrown') console.log('[ERROR]', (d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text);
  };
  const kirim = (method, params = {}) => new Promise(r => { const i = ++id; tunggu[i] = r; so.send(JSON.stringify({ id: i, method, params })); });
  const nilai = async ex => (await kirim('Runtime.evaluate', { expression: ex, userGesture: true })).result.result.value;
  await kirim('Runtime.enable'); await kirim('Network.enable'); await kirim('Page.enable');
  await kirim('Emulation.setDeviceMetricsOverride', { width: +(process.env.LEBAR || 1366), height: +(process.env.TINGGI || 768), deviceScaleFactor: +(process.env.SKALA || 1), mobile: false });
  await kirim('Page.navigate', { url });
  let t0 = Date.now();
  if (syarat) {
    let ada = false;
    while (Date.now() - t0 < batas * 1000) { try { if (await nilai(syarat)) { ada = true; break; } } catch (e) { /* halaman belum siap */ } await tidur(150); }
    console.log(ada ? `syarat terpenuhi pada ${((Date.now() - t0) / 1000).toFixed(1)} dtk` : 'SYARAT TIDAK TERPENUHI');
    t0 = Date.now();
  }
  for (const t of titik) {
    await tidur(Math.max(0, t * 1000 - (Date.now() - t0)));
    const s = await kirim('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${awalan}-${t}.png`, Buffer.from(s.result.data, 'base64'));
    console.log(`--- ${t}s\n` + (await nilai(nilaiEx || "(document.getElementById('laporUji')||{}).textContent")));
  }
  so.close(); pr.kill(); process.exit(0);
})();
