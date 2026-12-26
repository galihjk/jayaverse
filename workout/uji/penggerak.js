// penggerak uji (disisipkan server.cjs ke halaman /uji/main): bot yang mengklik menu dan menahan tombol simulasi.
// Parameter URL: jumlah=1|2, tingkat=bugar, judul=<id>, mulai=S1..S7, aksi=jalan,pintar,kayuh, tekanJ=20,50, mode=kamera.
// Laporan keadaan ditulis ke <pre id="laporUji"> (dibaca cdp.cjs). Baris GALAT berisi error halaman.
const q=new URLSearchParams(location.search);
const galat=[];window.addEventListener('error',e=>galat.push(e.message+' @'+(e.filename||'').split('/').pop()+':'+e.lineno));
window.addEventListener('unhandledrejection',e=>galat.push('rej: '+(e.reason&&e.reason.message||e.reason)));
const kotak=document.createElement('pre');kotak.id='laporUji';kotak.style.cssText='position:fixed;left:0;top:30%;z-index:999;color:#0f0;background:rgba(0,0,0,.7);font:12px monospace;max-width:45vw;white-space:pre-wrap;margin:0;padding:4px';document.body.appendChild(kotak);
setInterval(()=>{const J=window.JW;if(!J||!J.sesi)return;kotak.textContent=`waktu sesi ${J.sesi.waktu.toFixed(1)} modus ${J.sesi.modus} suara ${J.suara.sedang&&J.suara.sedang.id}\nlangkah ${J.gerak.aktif().map(p=>p.langkah)} kec ${J.gerak.tim.kecepatan.toFixed(2)} bintang ${J.main.status.pemain.map(s=>s.bintang)} kerang ${J.main.status.kerang} gel ${J.main.status.gelembung} awan ${J.main.status.awan} buah ${J.main.status.buah} kejar ${J.dunia.kejar} badai ${J.dunia.badai&&J.dunia.badai.toFixed(2)}/${J.dunia.badaiTarget} lolos ${J.main.status.lolos} gerbang ${J.dunia.gerbang.toFixed(2)}\nobjek ${J.dunia.objek.length} latar ${J.dunia.latar.jenis}/${J.dunia.latar.klip} vid ${J.dunia.latar.klip?J.aset.videoKlip(J.dunia.latar.klip).map(v=>v.readyState+"/"+v.networkState+"/"+v.paused+"/"+(v.error&&v.error.code)).join(" "):"-"}\nGALAT: ${galat.join(' | ')||'-'}`;},200);
if(!q.get('mode')) setTimeout(async()=>{
  if(q.get('jumlah')==='2')document.querySelector('[data-pemain="2"]').click();
  if(q.get('tingkat')==='bugar')document.querySelector('[data-tingkat="bugar"]').click();
  document.querySelector('#tombolSimulasi').click();
  const tunggu=ms=>new Promise(r=>setTimeout(r,ms));
  for(let i=0;i<50&&!document.querySelector('.tombolSim');i++)await tunggu(100);
  document.querySelector('.tombolSim').click();
  const J=window.JW;const t=J.gerak.tombol;
  const aksi=q.get('aksi')||'jalan';
  if(aksi.includes('jalan'))t.add('KeyF'),t.add('KeyK'); if(aksi.includes('kayuh'))t.add('KeyC');
  // pemain menghindar otomatis mengikuti isyarat, dan meraih kerang
  if(aksi.includes('pintar'))setInterval(()=>{const is=J.dunia.isyarat;t.delete('KeyA');t.delete('KeyD');t.delete('ArrowLeft');t.delete('ArrowRight');
    if(is&&is.ikon==='panah-kiri'){t.add('KeyA');t.add('ArrowLeft');} if(is&&is.ikon==='panah-kanan'){t.add('KeyD');t.add('ArrowRight');}
    const kr=J.dunia.objek.find(o=>o.tinggi&&o.d<0.4&&!o.terkumpul); t.delete('KeyQ');t.delete('KeyE');
    if(kr)t.add(kr.lajur<0?'KeyQ':'KeyE'); if(J.dunia.kejar!=null){t.add('KeyG');t.add('KeyL');}else{t.delete('KeyG');t.delete('KeyL');}},100);
},300);
if(q.get('mode')==='kamera') setTimeout(()=>{document.querySelector('#tombolMulai').click();
  setInterval(()=>{const J=window.JW;kotak.textContent+=`\nmuat: ${document.querySelector('#pesanMuat').textContent} | landmarker ${!!(J.gerak.landmarker)} | video ${J.gerak.video&&J.gerak.video.videoWidth}x${J.gerak.video&&J.gerak.video.videoHeight} | main ${J.main.main} | terlihat ${J.gerak.aktif().map(p=>p.terlihat)}`;},1000);},300);
// bot tambahan untuk zona 2–3: lompat/jongkok, gelembung, kayuh
if(!q.get('mode')&&(q.get('aksi')||'').includes('pintar')) setInterval(()=>{const J=window.JW;if(!J||!J.dunia)return;const t=J.gerak.tombol;
  ['KeyV','KeyM','KeyW','KeyS','ArrowUp','ArrowDown','KeyR','KeyI','KeyC','KeyN','KeyU','KeyO'].forEach(k=>t.delete(k));
  const is=J.dunia.isyarat, dekat=J.dunia.objek.some(o=>!o.tinggi||o.tinggi>0.7?o.d<0.2&&!o.dinilai:false);
  if(is&&is.ikon==='lompat'&&J.dunia.objek.some(o=>(o.sprite==='akar'||o.sprite==='semak')&&o.d<0.2)){t.add('KeyW');t.add('ArrowUp');}
  if(is&&is.ikon==='jongkok'&&J.dunia.objek.some(o=>o.sprite==='dahan'&&o.d<0.2)){t.add('KeyS');t.add('ArrowDown');}
  const g=J.dunia.objek.find(o=>o.hover&&o.d<=0.3&&!o.dinilai);
  if(g){ if(g.lajur<0){t.add('KeyQ');} else if(g.lajur>0){t.add('KeyE');t.add('KeyO');} else {t.add('KeyR');t.add('KeyI');} }
  if(['laut','langit','lereng','danau'].includes(J.sesi.modus)){t.add('KeyC');t.add('KeyN');} if(is&&is.ikon==='daya-khayal'){t.add('KeyR');t.add('KeyI');}
},80);
// bot lempar: tekan V/M (bergantian lepas) saat keranjang menunggu
if(!q.get('mode')&&(q.get('aksi')||'').includes('pintar')){let n=0;setInterval(()=>{const J=window.JW;if(!J||!J.sesi)return;const k=J.sesi.keranjang;
  if(k&&!k.terisi&&k.d<=0.3&&(n++%4)<2){J.gerak.tombol.add('KeyV');J.gerak.tombol.add('KeyM');}},120);}
// ?tekanJ=20,50 → tekan J (P2 gabung/keluar) pada detik itu
if(q.get('tekanJ'))q.get('tekanJ').split(',').map(Number).forEach(s=>setTimeout(()=>{const t=window.JW.gerak.tombol;t.add('KeyJ');setTimeout(()=>t.delete('KeyJ'),300);},s*1000));
setInterval(()=>{const J=window.JW;if(!J||!J.gerak)return;kotak.textContent+=`\nikut ${J.gerak.pemain.map(p=>+p.ikut).join(',')} pernah ${J.gerak.pemain.map(p=>+p.pernah).join(',')} langkahSemua ${J.gerak.pemain.map(p=>p.langkah).join(',')}`;},200);
