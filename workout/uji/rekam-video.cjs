// rekam-video.cjs — membuat video dari permainan tanpa merekam layar: waktu halaman dikendalikan, tiap gambar difoto, lalu suara disusun ulang.
// Lancar walau laptop lambat, karena waktunya bukan waktu sungguhan. Butuh server lokal (uji/server.cjs) dan ffmpeg di PATH.
// Pakai: node uji/rekam-video.cjs <url> <keluaran.mp4> <lewati dtk> <lama dtk> [--mulai "<js>"]
//   lewati = detik permainan yang dijalankan tanpa difoto; --mulai = tunggu sampai ekspresi ini benar dulu, baru menghitung lewati.
// Hasil: MP4 1080p 30 gambar/dtk + .srt (subtitle, waktunya dari permainan).
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const arg = process.argv.slice(2), opsi = k => { const i = arg.indexOf(k); return i >= 0 ? arg.splice(i, 2)[1] : null; }, mulaiEx = opsi('--mulai'), [url, keluaran, lewati, lama] = arg;
const FPS = 30, SUB = 2, SR = 48000, L = 1280, T = 720, SKALA = 1.5, port = 9800 + Math.floor(Math.random() * 190), tidur = ms => new Promise(r => setTimeout(r, ms));

// ---------- Dijalankan di halaman sebelum skrip apa pun ----------
function sisip() {
  let vt = 0; const asliDate = Date.now(), setAsli = window.setTimeout.bind(window), ambilRaf = [], waktu = new Map(); let nomor = 1, benih = 20261229;
  Math.random = () => { benih = benih + 0x6D2B79F5 | 0; let t = Math.imul(benih ^ benih >>> 15, 1 | benih); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  performance.now = () => vt; Date.now = () => asliDate + vt;
  window.requestAnimationFrame = f => { ambilRaf.push(f); return ambilRaf.length; };
  window.setTimeout = (f, d = 0, ...a) => { waktu.set(++nomor, { f: () => f(...a), t: vt + d }); return nomor; }; window.setInterval = (f, d = 0, ...a) => { waktu.set(++nomor, { f: () => f(...a), t: vt + d, d: Math.max(1, d) }); return nomor; };
  window.clearTimeout = window.clearInterval = i => waktu.delete(i);
  // suara: tidak diputar, hanya dicatat
  const R = window.__R = { audio: [], nada: [], ucap: [], tunggu: 0, salah: [] }, AudioAsli = window.Audio, lamaMp3 = {}, hidup = new Set();
  window.Audio = function (src) {
    const a = { src: new URL(src, location.href).href, loop: false, paused: true, ended: false, duration: NaN, _v: 1, _pos: 0, _mulai: 0 }, c = { src: a.src, main: [], vol: [[vt, 1]] }; R.audio.push(c);
    const siap = d => { a.duration = d; if (a.onloadedmetadata) a.onloadedmetadata(); };
    if (lamaMp3[a.src]) Promise.resolve().then(() => siap(lamaMp3[a.src])); else { R.tunggu++; const b = new AudioAsli(); b.preload = 'metadata'; b.onloadedmetadata = () => { R.tunggu--; siap(lamaMp3[a.src] = b.duration); }; b.onerror = () => { R.tunggu--; R.salah.push(a.src); if (a.onerror) a.onerror(); }; b.src = a.src; }
    Object.defineProperty(a, 'volume', { get: () => a._v, set: v => { if (Math.abs(v - a._v) > 1e-4) { a._v = v; c.vol.push([vt, v]); } } });
    Object.defineProperty(a, 'currentTime', { get: () => { const p = a.paused ? a._pos : a._pos + (vt - a._mulai) / 1000; return a.loop && a.duration ? p % a.duration : p; }, set: v => { if (!a.paused) { henti(); a._pos = v; jalan(); } else a._pos = v; } });
    const jalan = () => { a.paused = a.ended = false; a._mulai = vt; c.main.push({ t: vt, pos: a._pos, akhir: null, loop: a.loop }); hidup.add(a); }, henti = () => { a._pos = a.currentTime; a.paused = true; const k = c.main[c.main.length - 1]; if (k) k.akhir = vt; hidup.delete(a); };
    a.play = () => { if (a.paused) { if (a.ended) a._pos = 0; jalan(); } return Promise.resolve(); }; a.pause = () => { if (!a.paused) henti(); }; a._cek = () => { if (!a.loop && a.duration && a._pos + (vt - a._mulai) / 1000 >= a.duration) { henti(); a.ended = true; if (a.onended) a.onended(); } }; return a;
  };
  const parameter = () => { const p = { value: 1, j: [] }; p.setValueAtTime = (v, t) => p.j.push([t, v]); p.exponentialRampToValueAtTime = (v, t) => p.j.push([t, v]); return p; }, sambung = o => { o.connect = x => { o.ke = x; return x; }; return o; };
  window.AudioContext = window.webkitAudioContext = function () { return { get currentTime() { return vt / 1000; }, destination: {}, resume() {}, createGain: () => sambung({ gain: parameter() }), createOscillator: () => { const o = sambung({ type: 'sine', frequency: { value: 440 } }); o.start = t => { o.t = t; }; o.stop = t => R.nada.push({ f: o.frequency.value, tipe: o.type, t: o.t, akhir: t, j: o.ke.gain.j }); return o; } }; };
  const kanal = new MessageChannel(), antre = []; kanal.port1.onmessage = () => antre.shift()(); const napas = () => new Promise(r => { antre.push(r); kanal.port2.postMessage(0); });
  const animasi = new Map(); let ucapLama = null;
  window.__maju = async (n, d) => {
    for (let k = 0; k < n; k++) {
      while (R.tunggu > 0) await new Promise(r => setAsli(r, 5));
      vt += d; for (const [i, w] of [...waktu]) if (w.t <= vt && waktu.has(i)) { if (w.d) w.t += w.d; else waktu.delete(i); w.f(); }
      for (const a of [...hidup]) a._cek(); const f = ambilRaf.splice(0); f.forEach(g => { try { g(vt); } catch (e) { R.salah.push(String(e && e.stack || e)); } }); await napas();
      // animasi dan transisi CSS ikut waktu buatan
      for (const a of document.getAnimations()) { if (!animasi.has(a)) { a.pause(); animasi.set(a, vt); } const t = vt - animasi.get(a), akhir = a.effect.getComputedTiming().endTime; if (t >= akhir) { a.finish(); animasi.delete(a); } else a.currentTime = t; }
      const u = window.PL && PL.Suara && PL.Suara.sekarang; if (u !== ucapLama) { if (ucapLama) R.ucap[R.ucap.length - 1].akhir = vt; ucapLama = u; if (u) R.ucap.push({ t: vt, akhir: null, id: u.id, tokoh: NASKAH.tokoh[u.tokoh], teks: u.teks }); }
    }
    return vt;
  };
}

// ---------- Menyusun suara ----------
const pcm = f => new Promise((ya, tidak) => { const p = spawn('ffmpeg', ['-loglevel', 'error', '-i', f, '-ac', '2', '-ar', '' + SR, '-f', 'f32le', '-']), b = []; p.stdout.on('data', d => b.push(d)); p.on('close', k => { if (k) return tidak(Error('ffmpeg ' + f)); const x = Buffer.concat(b); ya(new Float32Array(x.buffer.slice(x.byteOffset, x.byteOffset + x.length - x.length % 8))); }); });
async function campur(R, awal, akhir, wav) {
  const N = Math.round((akhir - awal) / 1000 * SR), o = new Float32Array(N * 2), isi = {}, ke = t => Math.round((t - awal) / 1000 * SR);
  for (const c of R.audio) for (const m of c.main) {
    const b = m.akhir == null ? akhir : m.akhir; if (b <= awal || m.t >= akhir) continue; const x = isi[c.src] = isi[c.src] || await pcm(c.src), n = x.length / 2, s0 = ke(m.t), s1 = Math.min(N, ke(b)); let v = 0;
    for (let s = Math.max(0, s0); s < s1; s++) { const t = awal + s / SR * 1000; while (v + 1 < c.vol.length && c.vol[v + 1][0] <= t) v++; const [ta, va] = c.vol[v], q = c.vol[v + 1], g = q && q[0] - ta < 60 ? va + (q[1] - va) * (t - ta) / (q[0] - ta) : va; let i = Math.round(m.pos * SR) + s - s0; if (m.loop) i %= n; else if (i >= n) break; const h = g * Math.min(1, (s1 - s) / 240, (s - s0 + 1) / 48); o[s * 2] += x[i * 2] * h; o[s * 2 + 1] += x[i * 2 + 1] * h; }
  }
  for (const d of R.nada) for (let s = Math.max(0, ke(d.t * 1000)), a = ke(d.t * 1000); s < Math.min(N, ke(d.akhir * 1000)); s++) { const t = (s - a) / SR, w = d.t + t; let g = 0; for (let i = 0; i + 1 < d.j.length; i++) if (w >= d.j[i][0] && w < d.j[i + 1][0]) g = d.j[i][1] * Math.pow(d.j[i + 1][1] / d.j[i][1], (w - d.j[i][0]) / (d.j[i + 1][0] - d.j[i][0])); const f = d.f * t % 1, y = (d.tipe === 'triangle' ? 1 - 4 * Math.abs(f - 0.5) : Math.sin(2 * Math.PI * f)) * g * 0.7; o[s * 2] += y; o[s * 2 + 1] += y; }
  let puncak = 0; for (const v of o) puncak = Math.max(puncak, Math.abs(v)); fs.writeFileSync(wav, Buffer.from(o.buffer)); return puncak;
}

(async () => {
  const profil = path.join(process.env.TEMP, 'edge-rekam-' + port), pr = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + profil, '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
  let ws; for (let i = 0; i < 60 && !ws; i++) { try { ws = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page').webSocketDebuggerUrl; } catch (e) { await tidur(250); } }
  const so = new WebSocket(ws), menunggu = {}; let id = 0; await new Promise(r => { so.onopen = r; }); so.onmessage = m => { const d = JSON.parse(m.data); if (menunggu[d.id]) { menunggu[d.id](d); delete menunggu[d.id]; } if (d.method === 'Runtime.exceptionThrown') console.log('[ERROR]', (d.params.exceptionDetails.exception || {}).description); };
  const kirim = (method, params = {}) => new Promise(r => { menunggu[++id] = r; so.send(JSON.stringify({ id, method, params })); }), nilai = async e => { const r = (await kirim('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result; if (r.exceptionDetails) throw Error(r.exceptionDetails.exception.description); return r.result.value; };
  let kode = 0;
  try {
    await kirim('Runtime.enable'); await kirim('Page.enable'); await kirim('Emulation.setDeviceMetricsOverride', { width: L, height: T, deviceScaleFactor: SKALA, mobile: false }); await kirim('Page.addScriptToEvaluateOnNewDocument', { source: `(${sisip})()` }); await kirim('Page.navigate', { url });
    for (let i = 0; i < 80 && !(await nilai('document.readyState==="complete"&&!!window.__maju').catch(() => 0)); i++) await tidur(100);
    const d = 1000 / FPS / SUB, maju = n => nilai(`__maju(${n},${d})`), syarat = `!!(window.PL&&PL.permainan&&PL.permainan.main)`; let n = 0; const t0 = Date.now();
    while (!(await nilai(syarat)) && n++ < 400) { await maju(2); await tidur(5); } await nilai('PL.keadaan.piksel=1e9');   // tanpa batas resolusi: tidak perlu mengejar kecepatan
    if (mulaiEx) while (!(await nilai(`!!(${mulaiEx})`)) && n++ < 40000) await maju(10); for (let k = 0; k < +lewati * FPS; k += 10) await maju(20);
    const awal = await maju(1); console.log('siap', ((Date.now() - t0) / 1000).toFixed(0) + ' dtk, mulai memotret'); const t1 = Date.now(), jumlah = Math.round(+lama * FPS);
    const video = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '' + FPS, '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', keluaran + '.v.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] }), tamat = new Promise(r => video.on('close', r));
    for (let k = 0; k < jumlah; k++) { await maju(SUB); const s = await kirim('Page.captureScreenshot', { format: 'jpeg', quality: 95 }); if (!video.stdin.write(Buffer.from(s.result.data, 'base64'))) await new Promise(r => video.stdin.once('drain', r)); if (k % 150 === 149) console.log(`${k + 1}/${jumlah} gambar, ${((Date.now() - t1) / (k + 1)).toFixed(0)} md per gambar`); }
    video.stdin.end(); await tamat; const R = await nilai('__R'), akhir = awal + jumlah / FPS * 1000; if (R.salah.length) { console.log('SALAH', R.salah.slice(0, 5)); kode = 1; }
    const puncak = await campur(R, awal, akhir, keluaran + '.f32'); console.log('puncak suara', puncak.toFixed(2));
    await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', keluaran + '.v.mp4', '-f', 'f32le', '-ar', '' + SR, '-ac', '2', '-i', keluaran + '.f32', '-c:v', 'copy', '-af', 'alimiter=limit=0.89:level=0', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', keluaran], { stdio: 'inherit' }).on('close', r)); fs.unlinkSync(keluaran + '.v.mp4'); fs.unlinkSync(keluaran + '.f32');
    const jam = ms => new Date(Math.max(0, ms)).toISOString().slice(11, 23).replace('.', ','); fs.writeFileSync(keluaran.replace(/\.mp4$/, '.srt'), R.ucap.filter(u => (u.akhir || akhir) > awal && u.t < akhir).map((u, i) => `${i + 1}\n${jam(u.t - awal)} --> ${jam(Math.min(u.akhir || akhir, akhir) - awal)}\n${u.tokoh}: ${u.teks}\n`).join('\n'));
    console.log('selesai', ((Date.now() - t0) / 1000).toFixed(0) + ' dtk');
  } catch (e) { console.log('GAGAL', e.message); kode = 1; }
  so.close(); pr.kill(); process.exit(kode);
})();
