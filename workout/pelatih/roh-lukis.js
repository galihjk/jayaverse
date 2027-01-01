// roh-lukis.js — pelukis WebGL2 untuk roh.html. Badan bukan mesh: tiap bagian (lengan, tungkai, badan, kepala) adalah
// gabungan ruas membulat yang dihitung langsung di layar, jadi garisnya selalu bersih seperti gambar. Aura = penyangga umpan
// balik: siluet digambar ke tekstur kecil yang terus terseret angin dan memudar, sehingga gerakan meninggalkan jejak.
(function () {
  const PL = window.PL, { tan, max, min, hypot } = Math, { nm, sl, tk, kr } = PL.vek;
  const K = '#version 300 es\nprecision highp float;\nprecision highp int;\n';
  const DERAU = `
  float ac(vec2 p){ uvec2 q=uvec2(ivec2(floor(p*8.0+0.5))+ivec2(1<<20)); uint h=q.x*1597334677u^q.y*3812015801u; h=(h^(h>>15))*2246822519u; h^=h>>13; return float(h&0xffffffu)/16777215.0; }
  float dr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(ac(i),ac(i+vec2(1,0)),f.x),mix(ac(i+vec2(0,1)),ac(i+vec2(1,1)),f.x),f.y); }
  float fbm(vec2 p){ float a=0.5,s=0.0; for(int i=0;i<4;i++){ s+=a*dr(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=0.5; } return s; }`;
  const VS_PENUH = K + 'out vec2 vU; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); vU=p; gl_Position=vec4(p*2.0-1.0,0.9999,1.0); }';

  // ---------- Langit dunia Jayaverse ----------
  const FS_LATAR = K + DERAU + `in vec2 vU; out vec4 o; uniform float uAs,uT,uUfuk,uPutar,uNapas,uAngin,uLangit;   // uLangit: 0 sore, 0.5 senja, 1 malam berbintang
  void main(){ vec2 p=vec2((vU.x*2.0-1.0)*uAs,vU.y*2.0-1.0); float y=p.y-uUfuk, g=uPutar*1.4, sore=1.0-smoothstep(0.0,0.45,uLangit), malam=smoothstep(0.55,1.0,uLangit);
    vec3 c=mix(vec3(0.62,0.20,0.27),vec3(0.17,0.075,0.31),smoothstep(0.0,0.42,y)); c=mix(c,vec3(0.040,0.040,0.190),smoothstep(0.25,1.05,y)); c=mix(c,vec3(0.012,0.016,0.075),smoothstep(0.9,1.7,y));
    vec3 cs=mix(vec3(0.95,0.42,0.22),vec3(0.42,0.24,0.46),smoothstep(0.0,0.55,y)); cs=mix(cs,vec3(0.10,0.16,0.44),smoothstep(0.35,1.35,y)); c=mix(c,cs,sore*0.80);
    vec3 cm=mix(vec3(0.16,0.09,0.30),vec3(0.035,0.045,0.20),smoothstep(0.0,0.5,y)); cm=mix(cm,vec3(0.008,0.012,0.070),smoothstep(0.4,1.4,y)); c=mix(c,cm,malam*0.92);
    // bintang
    vec2 q=(p+vec2(g,0))*13.0, i=floor(q); float b=ac(i); vec2 f=fract(q)-0.5-(vec2(ac(i+3.1),ac(i+7.7))-0.5)*0.6;
    c+=vec3(0.8,0.85,1.0)*step(mix(0.86,0.62,malam),b)*exp(-dot(f,f)*mix(260.0,170.0,malam*b))*(0.5+0.5*sin(uT*1.5+b*40.0))*smoothstep(mix(0.35,0.05,malam),1.0,y)*(1.0-0.9*sore)*(1.0+1.3*malam);
    // Matahari Jingga, dipotong awan tipis
    vec2 m=p-vec2(-g*0.35,uUfuk+0.40+0.16*sore-0.95*malam); float r=length(m), R=0.50+0.016*uNapas, w=fwidth(r);
    float serat=smoothstep(0.42,0.62,fbm(vec2(m.x*1.4-uT*0.035,m.y*9.0))), isi=1.0-smoothstep(R-w,R+w,r);
    vec3 sm=mix(vec3(1.0,0.22,0.16),vec3(1.0,0.60,0.22),smoothstep(-R,R,m.y)); c=mix(c,sm*0.74,isi*(0.94-0.62*serat*smoothstep(0.30,-0.55,m.y)));
    c+=vec3(1.0,0.38,0.18)*(exp(-max(r-R,0.0)*3.4)*0.26+exp(-max(r-R,0.0)*13.0)*0.16)*(0.8+0.4*uNapas)*(1.0-isi);
    // pita aurora mengikuti angin
    float au=fbm(vec2(p.x*0.8+g-uT*0.05,p.y*0.5+uT*0.02)); float pita=exp(-pow((y-1.0-0.35*au-0.12*sin(p.x*1.6+uT*0.2))/0.16,2.0));
    c+=mix(vec3(0.10,0.55,0.65),vec3(0.55,0.18,0.75),au)*pita*(0.20+0.16*uAngin+0.22*malam)*(1.0-0.7*sore)*(0.6+0.6*dr(vec2(p.x*14.0+uT*0.3,2.0)));
    // lautan awan berlapis (tanpa siluet pulau: dulu dikira pulau yang sedang dibicarakan pelatih)
    for(int k=0;k<4;k++){ float n=float(k), s=1.0-n*0.22; vec2 a=vec2(p.x+g*(0.5+n*0.25)+n*3.7,0.0);
      float h=0.10-n*0.085+0.15*(1.0-n*0.16)*(fbm(vec2(a.x*(0.9+n*0.35)-uT*0.012*(n+1.0),n*7.0))*2.0-1.0);
      vec3 kb=mix(vec3(0.27,0.10,0.30),vec3(0.040,0.032,0.150),n/3.0); kb=mix(kb,kb*vec3(1.55,1.25,1.05)+vec3(0.10,0.035,0.0)*(1.0-n/3.0),sore); kb*=mix(vec3(1.0),vec3(0.42,0.60,0.85),malam); float d=h-y; float tp=smoothstep(0.0,0.010,d);
      c=mix(c,mix(kb*1.35+vec3(0.13,0.04,0.07),kb,smoothstep(0.0,0.10,d)),tp*0.93); }
    o=vec4(c+(ac(gl_FragCoord.xy*0.013)-0.5)*0.008,1.0); }`;

  // ---------- Pulau yang diangkat pemain ----------
  // Satu bidang menghadap kamera per pulau; bentuknya dihitung di shader. uJ: 0 air terjun, 1 kristal, 2 mercusuar.
  // Pulau tumbuh dalam empat bagian (uHidup 0..1 = bagian 0..3 berurutan). Yang belum tumbuh tampil sebagai garis cahaya tipis, supaya
  // pemain tahu apa yang sedang ia bangun; bagian yang sedang tumbuh menyala setiap kali tenaga tiba (uNyala).
  const VS_PULAU = K + 'uniform mat4 uVP; uniform vec3 uPos,uX,uY; uniform float uS; out vec2 vA; void main(){ vA=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.0-1.0)*vec2(1.25,1.45)+vec2(0.0,-0.05); gl_Position=uVP*vec4(uPos+(uX*vA.x+uY*vA.y)*uS,1.0); }';
  const FS_PULAU = K + DERAU + `in vec2 vA; out vec4 o; uniform float uT,uHidup,uNyala,uKabut,uAda,uLangit,uJ;
  float isi(float d){ float w=fwidth(d)+1e-4; return 1.0-smoothstep(-w,w,d); }
  float puncak(float x){ return (0.13*fbm(vec2(x*2.6+uJ*9.0,1.0+uJ))+0.02)*(1.0-x*x); }
  float kotak(vec2 q,float l,float t){ return max(abs(q.x)-l,max(-q.y,q.y-t)); }
  void tindih(inout vec4 c,vec3 w,float a){ c.rgb=mix(c.rgb,w,a); c.a=max(c.a,a); }
  float tahap(float b){ return clamp(uHidup*4.0-b,0.0,1.0); }
  // satu benda di atas pulau: dp = bentuk jadinya, dj = bentuk sekarang, s = seberapa tumbuh, b = bagian keberapa
  void benda(inout vec4 c,float dp,float dj,vec3 w,float s,float b){ float ak=1.0-step(0.5,abs(b-min(3.0,floor(uHidup*4.0)))), sisa=1.0-smoothstep(0.35,0.95,s), wd=fwidth(dp)+1e-4;
    float gh=sisa*(0.30+ak*(0.45+0.20*sin(uT*2.2-vA.y*9.0))); tindih(c,vec3(0.50,0.80,1.10),isi(dp)*gh*0.16); tindih(c,vec3(0.62,0.90,1.25),(1.0-smoothstep(0.003,0.003+1.6*wd,abs(dp)))*gh);
    tindih(c,w+(w*0.7+vec3(0.55,0.36,0.16))*uNyala*ak,isi(dj)*step(0.02,s)); }
  float tajuk(vec2 k,float r){ return min(length(k)-r,min(length(k-vec2(0.06,-0.035))-r*0.75,length(k+vec2(0.062,0.03))-r*0.72)); }
  float menara(vec2 q){ return max(abs(q.x)-mix(0.090,0.056,clamp(q.y/0.56,0.0,1.0)),max(-q.y,q.y-0.56)); }
  float kristal(vec2 q,float t){ return max(abs(q.x)-0.066*(1.0-smoothstep(t*0.62,t,q.y)),max(-q.y,q.y-t)); }
  void main(){ vec2 a=vA; float x=a.x, bw=max(1.0-x*x,0.0), malam=smoothstep(0.5,1.0,uLangit), h=uHidup, gelap=mix(1.0,0.70,malam); vec4 c=vec4(0.0);
    float s0=tahap(0.0), s1=tahap(1.0), s2=tahap(2.0), s3=tahap(3.0), ak0=1.0-step(1.0,h*4.0);
    vec3 rumput=uJ<0.5?vec3(0.16,0.62,0.40):uJ<1.5?vec3(0.46,0.30,0.88):vec3(0.86,0.46,0.30), batu=mix(vec3(0.27,0.22,0.40),vec3(0.24,0.13,0.40),h), tepi=vec3(1.0,0.60,0.36);
    float dasar=-(pow(bw,0.75))*(0.40+0.42*fbm(vec2(x*3.6+uJ*5.0,4.0)))-0.02, atas=puncak(x);
    // batang tubuh pulau, dengan garis tepi terang supaya terpisah dari langit
    float d=max(max(a.y-atas,dasar-a.y),abs(x)-0.97), bt=isi(d), lap=fbm(vec2(x*5.0+uJ*3.0,a.y*3.2)); vec3 wb=mix(batu*0.60,batu*1.75,smoothstep(0.3,0.75,lap))*mix(0.60,1.25,smoothstep(-0.7,0.1,a.y)); wb+=tepi*(0.16+0.30*h)*smoothstep(0.30,1.0,-x*0.8+0.25)*smoothstep(-0.5,0.05,a.y);
    // urat cahaya: tenaga yang sudah terkumpul mengalir di dalam batu
    float ur=1.0-smoothstep(0.0,0.05,abs(fbm(vec2(x*3.2,a.y*2.6-uT*0.10)+uJ*4.0)-0.47)); wb+=vec3(1.0,0.55,0.22)*ur*(0.10+0.55*h+0.9*uNyala)*smoothstep(-0.75,-0.05,a.y)*0.55;
    tindih(c,wb*gelap,bt); tindih(c,mix(vec3(0.60,0.72,1.0),vec3(1.0,0.78,0.52),h),(1.0-smoothstep(0.004,0.022,abs(d)))*(0.38+0.30*h+0.3*uNyala));
    // bagian 0: rumput menjalar dari kiri ke kanan, lalu bunga
    float jalar=smoothstep(0.0,0.10,-1.05+2.15*s0-x+0.10*sin(a.y*40.0)), rp=isi(max(a.y-atas,atas-0.085-0.06*fbm(vec2(x*9.0,uJ+2.0))-a.y))*bt; tindih(c,vec3(0.50,0.80,1.10),rp*(1.0-jalar)*0.22);
    tindih(c,(rumput*(1.0+0.35*smoothstep(0.05,0.0,atas-a.y))+vec3(0.7,0.5,0.25)*uNyala*ak0*smoothstep(0.30,0.0,abs(x+1.05-2.15*s0)))*gelap,rp*jalar);
    vec2 bi=vec2(floor(x*17.0),0.0), bf=vec2(fract(x*17.0)-0.5,(a.y-puncak((bi.x+0.5)/17.0)-0.012-0.014*ac(bi+2.0))*17.0); tindih(c,mix(vec3(1.0,0.86,0.45),vec3(1.0,0.55,0.75),step(0.5,ac(bi)))*gelap,(1.0-smoothstep(0.22,0.32,length(bf)))*step(0.35,ac(bi+5.0))*smoothstep(0.6,1.0,s0)*step(abs(x),0.86));
    // bagian 1: pohon (atau kristal kecil) satu per satu
    if(uJ<0.5||uJ>1.5) for(int i=0;i<7;i++){ float n=float(i), px=-0.72+n*0.235+0.05*sin(n*7.0+uJ*3.0), s=smoothstep(n*0.115,n*0.115+0.28,s1); if(uJ>1.5&&abs(px-0.18)<0.17) continue;
      float tg=0.19+0.10*ac(vec2(n,uJ+3.0)), r=0.088+0.034*ac(vec2(n,9.0)), sk=max(s,0.03); vec2 q=a-vec2(px+0.012*sin(uT*0.9+n)*step(0.05,a.y-puncak(px)),puncak(px)-0.012), qs=q/sk;
      benda(c,kotak(q,0.012,tg),kotak(qs,0.012,tg)*sk,vec3(0.20,0.10,0.22)*gelap,s,1.0); vec2 k=qs-vec2(0.0,tg);
      vec3 wd=(uJ<0.5?mix(vec3(0.08,0.46,0.40),vec3(0.42,0.86,0.44),ac(vec2(n,2.0))):mix(vec3(0.92,0.32,0.36),vec3(1.0,0.66,0.28),ac(vec2(n,2.0)))); wd=mix(wd*0.55,wd*1.15,smoothstep(-0.09,0.08,k.y-k.x*0.5)); benda(c,tajuk(q-vec2(0.0,tg),r),tajuk(k,r)*sk,wd*gelap,s,1.0); }
    // pulau kristal: bagian 1 kristal kecil, bagian 2 kristal besar, bagian 3 semuanya bersinar ke langit
    if(uJ>0.5&&uJ<1.5) for(int i=0;i<7;i++){ float n=float(i), bs=mod(n,2.0), m=floor(n*0.5), px=-0.69+n*0.23, s=bs<0.5?smoothstep(m*0.20,m*0.20+0.38,s1):smoothstep(m*0.28,m*0.28+0.42,s2), tg=bs<0.5?0.19+0.07*ac(vec2(n,5.0)):0.46+0.14*ac(vec2(n,5.0)), sk=max(s,0.03); vec2 q=a-vec2(px,puncak(px)-0.02); q.x-=q.y*(ac(vec2(n,6.0))-0.5)*0.5; vec2 qs=q/sk;
      vec3 wk=mix(vec3(0.32,0.52,1.10),vec3(1.05,0.46,1.0),ac(vec2(n,8.0)))*(q.x>0.0?0.72:1.35)*(0.90+(0.15+0.45*s3)*(0.5+0.5*sin(uT*1.4+n*2.0))); benda(c,kristal(q,tg),kristal(qs,tg)*sk,wk,s,1.0+bs);
      float sr=exp(-abs(q.x)*16.0)*smoothstep(0.0,0.15,q.y)*(1.0-smoothstep(0.45,1.25,q.y))*smoothstep(n*0.10,n*0.10+0.35,s3)*(0.75+0.25*sin(uT*2.0+n)); c.rgb+=vec3(0.62,0.50,1.15)*sr*0.55; c.a=max(c.a,sr*0.40); }
    // pulau rimbun: bagian 2 air terjun, bagian 3 rumah berlampu
    if(uJ<0.5){ float ax=0.30+0.018*sin(a.y*9.0), l=abs(x-ax)-(0.062+0.034*smoothstep(0.0,-1.1,a.y)), pj=mix(0.06,-0.90,s2), at=a.y-puncak(ax)-0.004, alir=fbm(vec2(x*26.0,a.y*5.0+uT*2.6));
      benda(c,max(l,max(at,-0.88-a.y)),max(l,max(at,pj-a.y)),mix(vec3(0.24,0.66,0.95),vec3(0.92,1.0,1.05),smoothstep(0.35,0.7,alir))*mix(1.0,0.85,malam),s2*0.999,2.0); float bu=exp(-dot(a-vec2(ax,pj),a-vec2(ax,pj))*70.0)*step(0.03,s2); c.rgb+=vec3(0.7,0.85,1.0)*bu*0.6; c.a=max(c.a,bu*0.6);
      for(int i=0;i<3;i++){ float n=float(i), px=n<0.5?-0.60:n<1.5?-0.13:0.60, s=smoothstep(n*0.28,n*0.28+0.40,s3), sk=max(s,0.03); vec2 q=a-vec2(px,puncak(px)-0.065), qs=q/sk; vec2 aq=qs-vec2(0.0,0.115), ap=q-vec2(0.0,0.115);
        benda(c,kotak(q,0.075,0.115),kotak(qs,0.075,0.115)*sk,vec3(0.98,0.88,0.80)*(q.x>0.02?0.72:1.0)*gelap,s,3.0); benda(c,max(abs(ap.x)*0.75+ap.y-0.082,-ap.y),max(abs(aq.x)*0.75+aq.y-0.082,-aq.y)*sk,vec3(0.86,0.30,0.30)*gelap,s,3.0);
        float jd=isi(max(abs(abs(qs.x)-0.034)-0.017,abs(qs.y-0.062)-0.022)*sk)*smoothstep(0.6,1.0,s); tindih(c,vec3(1.75,1.20,0.45),jd); } }
    // pulau mercusuar: bagian 2 menara, bagian 3 lampunya
    if(uJ>1.5){ float s=s2, sk=max(s,0.03); vec2 q=a-vec2(0.18,puncak(0.18)-0.02), qs=q/sk; vec3 wm=mix(vec3(1.0,0.95,1.0),vec3(0.95,0.27,0.32),step(0.5,fract(qs.y*5.4+0.1)))*(q.x>0.0?0.66:1.0); benda(c,menara(q),menara(qs)*sk,wm*gelap,s,2.0);
      vec2 k=q-vec2(0.0,0.60), ks=qs-vec2(0.0,0.60); benda(c,max(abs(k.x)-0.044,abs(k.y)-0.042),max(abs(ks.x)-0.044,abs(ks.y)-0.042)*sk,mix(vec3(0.24,0.17,0.40),vec3(1.9,1.35,0.55),s3),s,s3>0.0?3.0:2.0); benda(c,max(abs(k.x)+k.y*0.9-0.118,0.042-k.y),max(abs(ks.x)+ks.y*0.9-0.118,0.042-ks.y)*sk,vec3(0.40,0.15,0.42),s,2.0);
      float sr=atan(k.y,k.x)-0.30*sin(uT*0.5), sb=exp(-pow(sin(sr)/0.12,2.0))*exp(-length(k)*1.5)*s3*(0.55+0.45*malam)+exp(-dot(k,k)*60.0)*s3*0.8; c.rgb+=vec3(1.0,0.74,0.36)*sb*0.9; c.a=max(c.a,sb*0.6); }
    // kabut tipis di ujung bawah: pulau yang belum terangkat masih menyentuh laut awan
    float kb=smoothstep(uKabut-0.30,uKabut+0.18,a.y+0.16*(fbm(vec2(x*2.2-uT*0.10,a.y*2.0))-0.5)); c.a*=kb; c.rgb*=c.a;
    vec2 e=a*vec2(0.95,1.25)+vec2(0.0,0.10); float sinar=exp(-dot(e,e)*3.2)*(uNyala*0.85+0.16*h)*(1.0-c.a*0.75); c.rgb+=vec3(1.0,0.66,0.32)*sinar*0.55*smoothstep(1.25,0.8,abs(x))*smoothstep(1.4,0.9,abs(a.y)); o=vec4(c.rgb*uAda,c.a*uAda); }`;

  // ---------- Lantai: kabut mengilap dengan riak cahaya ----------
  const VS_LANTAI = K + 'layout(location=0) in vec2 aP; uniform mat4 uVP; out vec3 vP; void main(){ vP=vec3(aP.x,0.0,aP.y)*14.0; gl_Position=uVP*vec4(vP,1.0); }';
  const FS_LANTAI = K + DERAU + `in vec3 vP; out vec4 o; uniform float uT,uLangit; uniform vec4 uPj[2]; uniform vec3 uWr[2]; uniform vec4 uRk[6]; uniform vec4 uKk[4];
  void main(){ float r=length(vP.xz); vec3 c=mix(vec3(0.050,0.026,0.130),vec3(0.36,0.11,0.24),smoothstep(1.0,-9.0,vP.z)*0.8);
    c*=mix(vec3(1.0),vec3(0.50,0.66,0.95),smoothstep(0.55,1.0,uLangit)); c=mix(c,c*vec3(1.45,1.35,1.15),1.0-smoothstep(0.0,0.45,uLangit)); float kb=fbm(vP.xz*0.9+vec2(-uT*0.16,uT*0.03)); c+=vec3(0.16,0.07,0.22)*smoothstep(0.42,0.8,kb)*0.45;
    float by=1.0; for(int i=0;i<4;i++){ vec2 d=(vP.xz-uKk[i].xy)/vec2(0.17,0.12); by*=1.0-uKk[i].z*exp(-dot(d,d)); } c*=mix(1.0,by,0.8);
    for(int i=0;i<2;i++){ float d=length(vP.xz-uPj[i].xy); c+=uWr[i]*uPj[i].z*(exp(-d*d*2.6)*0.20); float cn=abs(d-0.55-0.02*sin(atan(vP.z-uPj[i].y,vP.x-uPj[i].x)*5.0+uT)); c+=uWr[i]*uPj[i].z*exp(-cn*70.0)*0.35; }
    for(int i=0;i<6;i++){ if(uRk[i].w<=0.0) continue; float d=abs(length(vP.xz-uRk[i].xy)-uRk[i].z); c+=uWr[i-2*(i/2)]*uRk[i].w*(exp(-d*55.0)*0.8+exp(-d*9.0)*0.10); }
    o=vec4(c,0.96*(1.0-smoothstep(4.0,11.0,r))); }`;

  // motif kawung: empat kelopak bersilang, dipakai di tepi kain dan badan seragam
  const KAWUNG = `
  float kawung(vec2 p){ p=fract(p)-0.5; vec2 a=abs(p)-0.25; vec2 r=vec2(a.x+a.y,a.x-a.y)*0.7071; float d=length(r*vec2(1.0,2.5))-0.27, w=fwidth(d)+1e-4; float t=length(p)-0.055; return max((1.0-smoothstep(-w,w,abs(d)-0.030)),1.0-smoothstep(-w,w,t))*(1.0-smoothstep(0.25,0.7,w)); }
  float grs(float d,float l){ float w=fwidth(d)+1e-5; return 1.0-smoothstep(l-w*0.5,l+w*0.8,abs(d)); }
  float sisi(float d){ float w=fwidth(d)+1e-5; return smoothstep(-w*0.7,w*0.7,d); }`;
  // ---------- Bagian badan ----------
  const VS_BAGIAN = K + 'uniform vec4 uKt; uniform float uAs; out vec2 vP; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); vP=mix(uKt.xy,uKt.zw,q); gl_Position=vec4(vP.x/uAs,vP.y,0.0,1.0); }';
  const FS_BAGIAN = K + DERAU + KAWUNG + `uniform int uMotif; uniform vec2 uO,uIx,uIy; uniform float uHadap,uSuara; uniform vec3 uPutih,uAksen; uniform sampler2D uLb;
  in vec2 vP; out vec4 o; uniform int uN; uniform vec4 uA[7],uB[7],uC[7]; uniform float uK,uT,uMode,uPx,uPanas,uSinar,uKuat; uniform vec3 uW1,uW2,uGl,uTepi,uAura; uniform vec2 uZ; uniform vec2 uCahaya; uniform float uTinggi,uF;
  void main(){ float d=0.0,z=0.0,pn=0.0,tp=0.0,sj=0.0,rr=0.0; vec2 n=vec2(0.0);
    for(int i=0;i<uN;i++){ vec2 a=uA[i].xy,b=uB[i].xy-a,p=vP-a; float t=clamp(dot(p,b)/(dot(b,b)+1e-7),0.0,1.0); vec2 q=p-b*t; float r=mix(uA[i].w,uB[i].w,t),l=length(q),e=l-r;
      vec2 ni=q/max(r,1e-5); float zi=mix(uA[i].z,uB[i].z,t),pi=mix(uC[i].x,uC[i].y,t),ti=mix(uC[i].z,uC[i].w,t),si=(float(i)+t);
      if(i==0){ d=e;z=zi;pn=pi;tp=ti;sj=si;rr=r;n=ni; } else { float h=clamp(0.5+0.5*(d-e)/uK,0.0,1.0); d=mix(d,e,h)-uK*h*(1.0-h); z=mix(z,zi,h);pn=mix(pn,pi,h);tp=mix(tp,ti,h);sj=mix(sj,si,h);rr=mix(rr,r,h);n=mix(n,ni,h); } }
    float al=1.0-smoothstep(-uPx,uPx,d);
    if(uMode>1.5){ if(al<0.5) discard; o=vec4(uAura,1.0); return; }
    if(uMode>0.5){ // siluet untuk aura
      al=1.0-smoothstep(-0.004,0.010,d); if(al<0.01) discard; o=vec4(mix(uAura,vec3(1.0,0.42,0.10),pn*uPanas*0.8)*uKuat*al,al); return; }
    if(al<0.004) discard;
    float m=min(1.0,length(n)); vec3 N=vec3(n,sqrt(max(0.0,1.0-m*m)));
    float gr=clamp((vP.y-uTinggi+0.55)/1.1,0.0,1.0);
    vec3 terang=mix(uW2,uW1,gr), gelap=uGl, nyala=vec3(0.0); vec2 q0=vP-uO, v=vec2(dot(q0,uIx),dot(q0,uIy)); vec3 ptg=mix(uPutih*vec3(0.42,0.36,0.72),uGl,0.25);
    if(uMotif==1){ // badan seragam: bahu putih berbentuk V, dua garis serong, panel samping, kawung halus
      float y0=0.012+0.62*abs(v.x), s=sisi(v.y-y0), dp=smoothstep(0.05,0.35,uHadap); s=mix(sisi(v.y-0.075),s,dp); terang=mix(terang,uPutih,s); gelap=mix(gelap,ptg,s);
      nyala+=uAksen*dp*(grs(v.y-y0+0.020,0.0060)+0.65*grs(v.y-y0+0.040,0.0028));
      float sp=sisi(abs(v.x)-0.088+0.10*max(0.0,-v.y-0.08))*(1.0-s)*dp; terang=mix(terang,gelap*1.5,sp*0.75);
      terang+=terang*0.34*kawung(v*21.0)*(1.0-s)*(1.0-sp)*dp;
      vec2 e=(v-vec2(0.0,0.050))/0.088+0.5; if(uHadap>0.05&&e.x>0.0&&e.x<1.0&&e.y>0.0&&e.y<1.0){ float m2=texture(uLb,vec2(e.x,1.0-e.y)).r; terang=mix(terang,uGl*0.8,m2); }
    } else if(uMotif==2){ // lengan: tutup bahu putih, dua lis, manset
      float s=1.0-sisi(sj-0.34); terang=mix(terang,uPutih,s); gelap=mix(gelap,ptg,s); nyala+=uAksen*(grs(sj-0.42,0.022)+0.6*grs(sj-0.52,0.010)+grs(sj-1.90,0.035));
    } else if(uMotif==3){ // celana: lis samping panjang dan pelindung lutut
      vec2 nx=normalize(uIx+1e-6); float a=dot(n,nx); nyala+=uAksen*grs(a-0.52,0.060)*smoothstep(0.05,0.2,uHadap)*0.9; float lt=grs(sj-1.0+0.10*a*a,0.13)*(1.0-smoothstep(0.55,0.75,m)); terang=mix(terang,terang*1.9+0.03,lt); nyala+=uAksen*0.7*grs(sj-2.55+0.12*abs(a),0.030);
    } else if(uMotif==4){ float s=sisi(sj-1.35); terang=mix(terang,vec3(0.15,0.12,0.50),s); gelap=mix(gelap,vec3(0.04,0.03,0.17),s); nyala+=uAksen*(grs(sj-1.42,0.10)+grs(sj-0.80,0.05)*0.6);
    } else if(uMotif==5){ // kerudung: bordir mengikuti tepi kain yang sebenarnya (jarak ke tepi = -d), lapisan melintang, emblem
      float tj=-d*z/uF, bw=1.0-smoothstep(0.035,0.085,v.y), an=atan(v.x,0.16-v.y), w2=fwidth(tj)+1e-5;
      // lapisan kain yang melintang dari pipi ke bahu, dengan lis tipis
      float lk=v.y-(0.085+0.55*v.x+1.6*v.x*v.x), dp=smoothstep(0.05,0.35,uHadap), lp=sisi(lk)*(1.0-smoothstep(0.17,0.20,v.y))*dp; terang=mix(terang,terang*1.22+0.03,lp); float ls=grs(lk,0.0022)*(1.0-smoothstep(0.15,0.19,v.y))*dp;
      // pita bordir: dasar lebih tua, dua lis emas, kawung di tengahnya
      float pt=smoothstep(0.013-w2,0.013,tj)*(1.0-smoothstep(0.045,0.045+w2,tj))*bw; terang=mix(terang,terang*vec3(0.62,0.38,0.75),pt); gelap=mix(gelap,gelap*0.8,pt);
      float kw=pt*kawung(vec2(an*8.0,(tj-0.029)/0.030+0.5)), em=max((grs(tj-0.011,0.0020)+grs(tj-0.047,0.0014))*bw,ls); vec3 emas=vec3(1.0,0.66,0.34);
      terang=mix(terang,vec3(1.0,0.86,0.80),kw*0.92); gelap=mix(gelap,ptg*1.6,kw); terang=mix(terang,emas,em); gelap=mix(gelap,emas*0.45,em);
      // taburan bintang kecil di atas bordir
      vec2 bt=vec2(an*11.0,(tj-0.066)/0.024), bi=floor(bt); vec2 bf=abs(fract(bt)-0.5); float bn=(1.0-smoothstep(0.10,0.16,bf.x+bf.y+2.2*bf.x*bf.y))*step(0.0,bt.y)*step(bt.y,1.0)*bw; terang=mix(terang,emas,bn*0.9);
      vec2 e=(v-vec2(0.0,0.020))/0.092+0.5; if(uHadap>0.05&&e.x>0.0&&e.x<1.0&&e.y>0.0&&e.y<1.0){ float m2=texture(uLb,vec2(e.x,1.0-e.y)).r*0.95; terang=mix(terang,uPutih,m2); gelap=mix(gelap,ptg*1.7,m2); }
    }
    // tiga nada warna datar dengan batas lembut, seperti cat
    float l=dot(N,normalize(vec3(uCahaya,0.55))), goyang=0.10*(fbm(vP*9.0+uT*0.05)-0.5);
    vec3 c=mix(gelap,terang,smoothstep(-0.02,0.16,l+goyang)); c=mix(c,terang*1.28+0.05,smoothstep(0.66,0.76,l+goyang)*0.55);
    // bagian gelap berisi langit malam: kabut dan bintang yang mengalir
    float dl=1.0-smoothstep(-0.05,0.30,l), kb=fbm(vP*5.0+vec2(uT*0.10,-uT*0.16)); c+=uAura*dl*smoothstep(0.45,0.85,kb)*0.20;
    vec2 q=vP*34.0+vec2(0.0,-uT*0.5),i2=floor(q),f=fract(q)-0.5; c+=vec3(1.0,0.95,1.0)*dl*step(0.90,ac(i2))*exp(-dot(f,f)*40.0)*(0.4+0.6*sin(uT*3.0+ac(i2+2.0)*30.0))*0.7;
    c+=nyala*0.80;
    if(uMotif==6){ // lensa visor: kaca malam dengan pantulan senja; batang cahaya menari saat pelatih bicara
      float gx=clamp(v.x/0.16+0.5,0.0,1.0); c=mix(vec3(0.020,0.018,0.085),mix(uAura,vec3(0.85,0.12,0.55),gx)*0.42,smoothstep(0.035,-0.040,v.y)); float k=v.x*0.8+v.y; c+=vec3(0.75,0.85,1.0)*(grs(k-0.026,0.0085)*0.34+grs(k-0.044,0.0030)*0.28); c+=uAura*0.5*exp(-pow((v.x-0.14*sin(uT*0.7))/0.020,2.0));
      float b=floor(v.x/0.0125+0.5), t2=(0.0035+0.024*uSuara*(0.35+0.65*ac(vec2(b,floor(uT*14.0))))*exp(-b*b*0.045))*step(abs(b),5.0); c+=mix(uAura,vec3(1.0),0.35)*1.5*(1.0-smoothstep(0.0030,0.0042,abs(v.x-b*0.0125)))*(1.0-smoothstep(t2,t2+0.0015,abs(v.y+0.004)))*smoothstep(0.03,0.15,uSuara);
    }
    // garis cahaya tepi, tebal di sisi matahari dan tipis di sisi lain
    vec2 nn=normalize(n+1e-5); float sm=max(dot(nn,uCahaya),0.0), lw=max(dot(nn,-uCahaya),0.0);
    float t1=1.0-smoothstep(0.35,1.0,-d/(rr*(0.05+0.26*sm)+uPx)), t2=1.0-smoothstep(0.3,1.0,-d/(rr*(0.02+0.10*lw)+uPx));
    c=mix(c,uTepi*1.25,t1*smoothstep(0.05,0.5,sm)*tp*0.95); c=mix(c,uAura*1.35,t2*smoothstep(0.1,0.6,lw)*tp*0.9);
    // tenaga mengalir di otot yang bekerja
    float hs=pn*uPanas; if(hs>0.01){ float al2=0.5+0.5*sin(sj*5.0-uT*5.0+fbm(vP*7.0)*2.5); vec3 api=mix(vec3(0.95,0.05,0.42),vec3(1.0,0.38,0.10),al2*hs); float nh=clamp(hs*(0.45+0.45*al2)*(1.0-m*m*0.95),0.0,1.0); c=c*(1.0-0.30*nh)+api*nh*nh*0.95; }
    c=mix(c,uW1*uSinar,step(1.01,uSinar)*(0.55+0.45*(1.0-m*m)));
    float D=z-N.z*rr*z/uF*0.85; gl_FragDepth=clamp((uZ.x+uZ.y/D)*0.5+0.5,0.0,1.0); o=vec4(min(c,vec3(2.6)),al); }`;

  // ---------- Kain ----------
  const VS_KAIN = K + 'layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; uniform mat4 uVP; out vec3 vN,vP; out vec2 vU; void main(){ vP=aP; vN=aN; vU=aU; gl_Position=uVP*vec4(aP,1.0); }';
  const FS_KAIN = K + DERAU + KAWUNG + `uniform vec3 uPutih,uAksen; in vec3 vN,vP; in vec2 vU; out vec4 o; uniform vec3 uMata,uW1,uW2,uGl,uTepi,uAura,uL; uniform float uT,uUrai,uMode,uKuat;
  void main(){ vec3 N=normalize(vN),V=normalize(uMata-vP); if(dot(N,V)<0.0) N=-N; float ur=uUrai*smoothstep(0.58,1.02,vU.y), n=fbm(vec2(vU.x*5.0,vU.y*9.0-uT*1.1)+vP.xy*2.0);
    if(n<ur*0.74) discard; if(uMode>1.5){ o=vec4(uAura,1.0); return; } if(uMode>0.5){ o=vec4(uAura*uKuat*0.8,0.8); return; }
    float l=dot(N,uL); vec3 t=mix(uW1,uW2,vU.y), ny=vec3(0.0);
    if(uUrai<=0.0){ float b=smoothstep(0.64,0.65,vU.y)*(1.0-smoothstep(0.90,0.91,vU.y)); t=mix(t,uPutih,0.80*b*kawung(vec2(vU.x*20.0,(vU.y-0.65)*4.0*0.98))); ny=uAksen*(grs(vU.y-0.615,0.012)+0.5*grs(vU.y-0.57,0.005)); }
    else { float x=abs(vU.x*2.0-1.0); t=mix(t,uPutih,0.75*grs(x-0.52,0.07)*(1.0-smoothstep(0.75,0.95,vU.y))); } vec3 c=mix(uGl,t,smoothstep(-0.12,0.20,l))+ny*0.7; c=mix(c,t*1.35+0.05,smoothstep(0.62,0.74,l)*0.6);
    float f=1.0-abs(dot(N,V)); c=mix(c,uTepi,smoothstep(0.72,0.95,f)*0.55);
    float e=uUrai>0.0?max(smoothstep(0.90,0.97,abs(vU.x*2.0-1.0)),0.0):smoothstep(0.945,0.965,vU.y); c=mix(c,uTepi*1.2,e*0.85);
    c+=mix(uTepi,uAura,0.5)*smoothstep(0.10,0.0,n-ur*0.74)*step(0.02,ur)*0.7; o=vec4(min(c,vec3(2.4)),1.0); }`;

  const VS_PITA = K + 'layout(location=0) in vec4 aP; layout(location=1) in float aS; uniform mat4 uVP; out float vA,vS; void main(){ vA=aP.w; vS=aS; gl_Position=uVP*vec4(aP.xyz,1.0); }';
  const FS_PITA = K + 'in float vA,vS; out vec4 o; uniform vec3 uC; void main(){ float s=1.0-vS*vS; o=vec4(uC*vA*s*s,0.0); }';
  const VS_TITIK = K + `layout(location=0) in vec4 aA; layout(location=1) in vec4 aV; layout(location=2) in vec4 aW; uniform mat4 uVP; uniform float uAs,uF; out vec2 vQ; out vec4 vW;
  void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.0-1.0; vec4 a=uVP*vec4(aA.xyz,1.0),b=uVP*vec4(aA.xyz-aV.xyz*0.035,1.0); vec2 s=vec2(uAs,1.0),e=(a.xy/a.w-b.xy/b.w)*s; float l=length(e); vec2 x=l>1e-5?e/l:vec2(1,0),y=vec2(-x.y,x.x); float r=aA.w*uF/a.w;
    a.xy+=(x*q.x*(r+min(l,r*7.0))+y*q.y*r)/s*a.w; gl_Position=a; vQ=q; vW=aW; }`;
  const FS_TITIK = K + 'in vec2 vQ; in vec4 vW; out vec4 o; void main(){ float r=dot(vQ,vQ); if(r>1.0) discard; float g=exp(-r*3.2)*0.55+exp(-r*22.0)*1.7; o=vec4(vW.rgb*g*vW.a*(1.0-r),0.0); }';

  // ---------- Aura ----------
  const FS_SERET = K + DERAU + `in vec2 vU; out vec4 o; uniform sampler2D uG; uniform float uT,uAs,uDt; uniform vec2 uAngin;
  void main(){ vec2 p=vec2(vU.x*uAs,vU.y); float e=0.02; vec2 q=p*4.2+vec2(-uT*0.25,-uT*0.7); float a=fbm(q),bx=fbm(q+vec2(e,0)),by=fbm(q+vec2(0,e));
    vec2 v=vec2(by-a,a-bx)/e*0.050+vec2(uAngin.x*0.020,0.085+uAngin.y*0.02); vec2 u=vU-v*uDt*vec2(1.0/uAs,1.0)*2.4;
    vec2 k=1.0/vec2(textureSize(uG,0)); vec4 c=texture(uG,u)*0.6+(texture(uG,u+vec2(k.x,0))+texture(uG,u-vec2(k.x,0))+texture(uG,u+vec2(0,k.y))+texture(uG,u-vec2(0,k.y)))*0.1;
    float h=fbm(p*7.0+vec2(0,-uT*1.3)); o=max(c*exp(-uDt*(1.5+3.6*h))-uDt*0.030,0.0); }`;
  const FS_AURA = K + 'in vec2 vU; out vec4 o; uniform sampler2D uG; uniform float uKuat; void main(){ vec3 c=texture(uG,vU).rgb; float l=max(c.r,max(c.g,c.b)); float g=smoothstep(0.05,0.22,l)*0.45+smoothstep(0.32,0.44,l)*0.30+l*0.35; o=vec4(c/(l+0.08)*g*uKuat,0.0); }';
  const FS_PUDAR = K + 'in vec2 vU; out vec4 o; uniform sampler2D uG; uniform float uDt,uT,uAs; uniform vec2 uAngin; void main(){ vec2 s=vec2(uAngin.x*0.010/uAs,0.012+0.010*sin(vU.x*9.0+uT*0.8))*uDt; o=max(texture(uG,vU-s)-uDt/0.85,0.0); }';
  const FS_GEMA = K + `in vec2 vU; out vec4 o; uniform sampler2D uG; uniform vec3 uWr[2]; uniform float uKuat;
  void main(){ vec2 a=texture(uG,vU).rg; vec3 c=vec3(0.0); float al=0.0;
    for(int i=0;i<2;i++){ float s=a[i]; if(s<0.02) continue; vec3 muda=uWr[i],tengah=i==0?vec3(0.62,0.22,1.0):vec3(1.0,0.20,0.42),tua=i==0?vec3(1.0,0.30,0.62):vec3(0.55,0.20,0.95); vec3 w=s>0.5?mix(tengah,muda,(s-0.5)*2.0):mix(tua,tengah,s*2.0);
      float f=s*5.0, wd=fwidth(f), gr=(1.0-smoothstep(0.045+wd*0.6,0.045+wd*1.7,abs(fract(f)-0.5)))*(1.0-smoothstep(0.07,0.22,wd)), pt=0.55+0.45*step(0.5,fract(f*0.5));
      float k=smoothstep(0.0,0.55,s); c+=w*(k*0.30*pt+gr*k*0.95); al=max(al,k*0.34*pt); }
    o=vec4(c*uKuat,al*uKuat); }`;
  const FS_TERANG = K + 'in vec2 vU; out vec4 o; uniform sampler2D uG; void main(){ vec3 c=texture(uG,vU).rgb; float l=max(c.r,max(c.g,c.b)); o=vec4(min(c,vec3(4.0))*smoothstep(0.80,1.6,l),1.0); }';
  const FS_KABUR = K + `in vec2 vU; out vec4 o; uniform sampler2D uG; uniform vec2 uA; void main(){ vec3 c=texture(uG,vU).rgb*0.1964;
    c+=(texture(uG,vU+uA*1.411).rgb+texture(uG,vU-uA*1.411).rgb)*0.2969; c+=(texture(uG,vU+uA*3.294).rgb+texture(uG,vU-uA*3.294).rgb)*0.0945; c+=(texture(uG,vU+uA*5.176).rgb+texture(uG,vU-uA*5.176).rgb)*0.0104; o=vec4(c,1.0); }`;
  const FS_AKHIR = K + `in vec2 vU; out vec4 o; uniform sampler2D uG,uB1,uB2; void main(){ vec3 c=texture(uG,vU).rgb+texture(uB1,vU).rgb*0.34+texture(uB2,vU).rgb*0.40;
    float l=max(c.r,max(c.g,c.b)); c*=(l<0.7?1.0:(0.7+0.38*(1.0-exp(-(l-0.7)/0.38)))/l); c=pow(clamp(c,0.0,1.0),vec3(1.0/2.2)); c=mix(c,c*c*(3.0-2.0*c),0.45); vec2 q=vU-0.5; c*=1.0-0.55*dot(q,q); o=vec4(c,1.0); }`;

  const kali = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + i] * b[c * 4 + k]; r[c * 4 + i] = s; } return r; };

  PL.Pelukis = function (kanvas) {
    const gl = kanvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('Browser ini tidak mendukung WebGL2.');
    const hdr = !!gl.getExtension('EXT_color_buffer_float'), FMT = hdr ? gl.RGBA16F : gl.RGBA8;
    function prog(vs, fs) {
      const p = gl.createProgram();
      for (const [j, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(j); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error('Shader: ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Program: ' + gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k.replace('[0]', '')] = gl.getUniformLocation(p, k); }
      return { p, u };
    }
    const G = { latar: prog(VS_PENUH, FS_LATAR), lantai: prog(VS_LANTAI, FS_LANTAI), pulau: prog(VS_PULAU, FS_PULAU), bagian: prog(VS_BAGIAN, FS_BAGIAN), kain: prog(VS_KAIN, FS_KAIN), pita: prog(VS_PITA, FS_PITA), titik: prog(VS_TITIK, FS_TITIK),
      seret: prog(VS_PENUH, FS_SERET), aura: prog(VS_PENUH, FS_AURA), pudar: prog(VS_PENUH, FS_PUDAR), gema: prog(VS_PENUH, FS_GEMA), terang: prog(VS_PENUH, FS_TERANG), kabur: prog(VS_PENUH, FS_KABUR), akhir: prog(VS_PENUH, FS_AKHIR) };
    const kosong = gl.createVertexArray(), vao = f => { const v = gl.createVertexArray(); gl.bindVertexArray(v); f(); gl.bindVertexArray(null); return v; };
    const buf = () => gl.createBuffer(), bLantai = buf(), bKain = buf(), iKain = buf(), bPita = buf(), bTitik = buf();
    const attr = (i, n, l, o, d) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, l * 4, o * 4); if (d) gl.vertexAttribDivisor(i, 1); };
    const vLantai = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, bLantai); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); attr(0, 2, 2, 0); });
    const vKain = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, bKain); attr(0, 3, 8, 0); attr(1, 3, 8, 3); attr(2, 2, 8, 6); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iKain); });
    const vPita = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, bPita); attr(0, 4, 5, 0); attr(1, 1, 5, 4); });
    const vTitik = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, bTitik); attr(0, 4, 12, 0, 1); attr(1, 4, 12, 4, 1); attr(2, 4, 12, 8, 1); });

    // emblem seragam: matahari berhuruf J dengan orbit, bertuliskan JAYAVERSE dan JAYANTI FUN-LAB
    const lb = document.createElement('canvas'); lb.width = lb.height = 512; { const c = lb.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 512, 512); c.strokeStyle = c.fillStyle = '#fff'; c.translate(256, 190);
      c.beginPath(); c.arc(0, 0, 92, 0, 7); c.fill(); c.lineWidth = 15; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * 112, Math.sin(a) * 112); c.lineTo(Math.cos(a) * 138, Math.sin(a) * 138); c.stroke(); }
      c.save(); c.rotate(-0.42); c.lineWidth = 11; c.beginPath(); c.ellipse(0, 0, 186, 52, 0, 0.25, Math.PI - 0.25); c.stroke(); c.beginPath(); c.arc(176, 22, 17, 0, 7); c.fill(); c.restore();
      c.fillStyle = '#000'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 150px "Segoe UI", sans-serif'; c.fillText('J', -2, 2); c.fillStyle = '#fff'; c.font = '900 76px "Segoe UI", sans-serif'; c.fillText('JAYAVERSE', 0, 204, 490); c.font = '700 40px "Segoe UI", sans-serif'; c.fillText('JAYANTI FUN-LAB', 0, 272, 440); }
    const texLambang = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, texLambang); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lb); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

    let W = 0, H = 0, S = null;
    function sasaran(w, h) { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, FMT, w, h);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f, w, h }; }
    function ukuran(w, h) {
      if (w === W && h === H) return; W = w; H = h; kanvas.width = w; kanvas.height = h;
      if (S) { for (const k in S) if (S[k].t) { gl.deleteTexture(S[k].t); gl.deleteFramebuffer(S[k].f); } S.rb.forEach(r => gl.deleteRenderbuffer(r)); gl.deleteFramebuffer(S.ms); }
      const n = min(4, gl.getParameter(gl.MAX_SAMPLES)), ms = gl.createFramebuffer(), rb = [gl.createRenderbuffer(), gl.createRenderbuffer()]; gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
      [[FMT, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].forEach(([f, a], i) => { gl.bindRenderbuffer(gl.RENDERBUFFER, rb[i]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, rb[i]); });
      const p = k => [max(1, w >> k), max(1, h >> k)]; S = { ms, rb, utuh: sasaran(w, h), a1: sasaran(...p(2)), b1: sasaran(...p(2)), a2: sasaran(...p(4)), b2: sasaran(...p(4)), r1: sasaran(...p(1)), r2: sasaran(...p(1)), g1: sasaran(w, h), g2: sasaran(w, h) };
    }
    const tekstur = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); }, penuh = () => { gl.bindVertexArray(kosong); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const f3 = (l, v) => gl.uniform3fv(l, v);

    // A: { mata, tuju, fov, waktu, dt, putar, napas, angin, bagian:[...], kain:[...], pita:[...], partikel, lantai, aura }
    this.gambar = function (A, w, h) {
      ukuran(w, h); const as = w / h, n0 = 0.3, f0 = 40, F = 1 / tan(A.fov / 2), z = nm(kr(A.mata, A.tuju)), x = nm(sl([0, 1, 0], z)), y = sl(z, x), e = A.mata;
      const VP = kali([F / as, 0, 0, 0, 0, F, 0, 0, 0, 0, (f0 + n0) / (n0 - f0), -1, 0, 0, 2 * f0 * n0 / (n0 - f0), 0], [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -tk(x, e), -tk(y, e), -tk(z, e), 1]);
      const Z = [(f0 + n0) / (f0 - n0), -2 * f0 * n0 / (f0 - n0)], ufuk = z[1] / hypot(z[0], z[2]) * F;
      const proy = p => { const q = kr(p, e), d = -tk(q, z); return [tk(q, x) * F / d, tk(q, y) * F / d, d]; };
      const cahaya = nm([-0.62, 0.70, 0]).slice(0, 2);
      // siapkan bagian: titik dunia → layar, urut dari yang terjauh
      const daftar = A.bagian.map(b => {
        const a = new Float32Array(28), c = new Float32Array(28), d = new Float32Array(28), k = [1e9, 1e9, -1e9, -1e9]; let j = 0;
        b.ruas.forEach((r, i) => { const p = proy(r.a), q = proy(r.b), r1 = r.r1 * F / p[2], r2 = r.r2 * F / q[2]; a.set([p[0], p[1], p[2] - (b.maju || 0), r1], i * 4); c.set([q[0], q[1], q[2] - (b.maju || 0), r2], i * 4); d.set([r.p1 || 0, r.p2 || 0, r.t1 == null ? 1 : r.t1, r.t2 == null ? 1 : r.t2], i * 4); j += p[2] + q[2];
          for (const [s, t] of [[p, r1], [q, r2]]) { k[0] = min(k[0], s[0] - t); k[1] = min(k[1], s[1] - t); k[2] = max(k[2], s[0] + t); k[3] = max(k[3], s[1] + t); } });
        // kerangka lokal (meter) untuk motif: titik asal, sumbu x dan y di layar, dibalik supaya layar → lokal
        let lok = [[0, 0], [0, 0], [0, 0], 0]; if (b.lokal) { const L = b.lokal, o = proy(L.o), px = proy(L.o.map((v, i) => v + L.x[i] * 0.05)), py = proy(L.o.map((v, i) => v + L.y[i] * 0.05)), ax = (px[0] - o[0]) / 0.05, ay = (px[1] - o[1]) / 0.05, bx = (py[0] - o[0]) / 0.05, by = (py[1] - o[1]) / 0.05, dt = ax * by - ay * bx, D = Math.abs(dt) < 0.02 ? 0.02 : dt;
          lok = [[o[0], o[1]], [by / D, -bx / D], [-ay / D, ax / D], tk(L.z, nm(kr(e, L.o)))]; }
        const m = 0.025; return { lok, b, a, c, d, n: b.ruas.length, kt: [k[0] - m, k[1] - m, k[2] + m, k[3] + m], jauh: j / b.ruas.length / 2 - (b.maju || 0), pus: b.pusat ? proy(b.pusat)[1] : 0 };
      }).sort((p, q) => q.jauh - p.jauh);
      const lukis = mode => {
        const u = G.bagian.u; gl.useProgram(G.bagian.p); tekstur(2, texLambang); gl.uniform1i(u.uLb, 2); gl.bindVertexArray(kosong); gl.uniform1f(u.uAs, as); gl.uniform1f(u.uT, A.waktu); gl.uniform1f(u.uMode, mode); gl.uniform1f(u.uPx, 1.3 / h * 1.0); gl.uniform1f(u.uF, F); gl.uniform2fv(u.uZ, Z); gl.uniform2fv(u.uCahaya, cahaya);
        for (const s of daftar) { const b = s.b, W = b.warna; gl.uniform4fv(u.uKt, s.kt); gl.uniform1i(u.uN, s.n); gl.uniform4fv(u.uA, s.a); gl.uniform4fv(u.uB, s.c); gl.uniform4fv(u.uC, s.d); gl.uniform1f(u.uK, (b.k || 0.03) * F / s.jauh);
          f3(u.uW1, W[0]); f3(u.uW2, W[1]); f3(u.uGl, W[2]); f3(u.uTepi, b.tepi); f3(u.uAura, mode > 1 ? b.saluran : b.aura); f3(u.uPutih, b.putih); f3(u.uAksen, b.aksen); gl.uniform1i(u.uMotif, b.motif || 0); gl.uniform1f(u.uSuara, b.suara || 0); gl.uniform2fv(u.uO, s.lok[0]); gl.uniform2fv(u.uIx, s.lok[1]); gl.uniform2fv(u.uIy, s.lok[2]); gl.uniform1f(u.uHadap, s.lok[3]); gl.uniform1f(u.uPanas, b.panas || 0); gl.uniform1f(u.uSinar, b.sinar || 1); gl.uniform1f(u.uKuat, b.kuat || 0.5); gl.uniform1f(u.uTinggi, s.pus); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      };
      const kain = mode => {
        const u = G.kain.u; gl.useProgram(G.kain.p); gl.bindVertexArray(vKain); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1f(u.uT, A.waktu); f3(u.uMata, e); f3(u.uL, nm([x[0] * -0.62 + z[0] * 0.55, 0.70, x[2] * -0.62 + z[2] * 0.55])); gl.uniform1f(u.uMode, mode);
        for (const k of A.kain) { gl.bindBuffer(gl.ARRAY_BUFFER, bKain); gl.bufferData(gl.ARRAY_BUFFER, k.v, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iKain); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, k.idx, gl.DYNAMIC_DRAW);
          f3(u.uW1, k.warna[0]); f3(u.uW2, k.warna[1]); f3(u.uGl, k.warna[2]); f3(u.uTepi, k.tepi); f3(u.uAura, mode > 1 ? k.saluran : k.aura); f3(u.uPutih, k.putih); f3(u.uAksen, k.aksen); gl.uniform1f(u.uUrai, k.urai); gl.uniform1f(u.uKuat, k.kuat || 0.4); gl.drawElements(gl.TRIANGLES, k.idx.length, gl.UNSIGNED_SHORT, 0); }
      };
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);

      // 1. aura: seret hasil bingkai lalu, tambahkan siluet sekarang
      if (A.aura > 0) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, S.r2.f); gl.viewport(0, 0, S.r2.w, S.r2.h); gl.useProgram(G.seret.p); tekstur(0, S.r1.t); const u = G.seret.u; gl.uniform1i(u.uG, 0); gl.uniform1f(u.uT, A.waktu); gl.uniform1f(u.uAs, as); gl.uniform1f(u.uDt, A.dt); gl.uniform2f(u.uAngin, tk(A.angin, x), A.angin[1]); penuh();
        gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); kain(1); lukis(1); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); [S.r1, S.r2] = [S.r2, S.r1];
      }
      if (A.gema > 0) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, S.g2.f); gl.viewport(0, 0, w, h); gl.useProgram(G.pudar.p); tekstur(0, S.g1.t); const u = G.pudar.u; gl.uniform1i(u.uG, 0); gl.uniform1f(u.uDt, A.dt); gl.uniform1f(u.uT, A.waktu); gl.uniform1f(u.uAs, as); gl.uniform2f(u.uAngin, tk(A.angin, x), A.angin[1]); penuh();
        gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); kain(2); lukis(2); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); [S.g1, S.g2] = [S.g2, S.g1];
      }
      // 2. dunia
      gl.bindFramebuffer(gl.FRAMEBUFFER, S.ms); gl.viewport(0, 0, w, h); gl.clear(gl.DEPTH_BUFFER_BIT);
      // PL.dunia(gl, {...}): judul yang punya tempat sendiri (judul/kardio/kampung.js) menggantikan langit, lantai, dan pulau
      if (PL.dunia) PL.dunia(gl, { A, VP, ufuk, as, w, h, x, y, prog, penuh, tekstur, kosong, vLantai }); else {
      gl.useProgram(G.latar.p); { const u = G.latar.u; gl.uniform1f(u.uAs, as); gl.uniform1f(u.uT, A.waktu); gl.uniform1f(u.uUfuk, ufuk); gl.uniform1f(u.uPutar, A.putar); gl.uniform1f(u.uNapas, A.napas); gl.uniform1f(u.uLangit, A.langit == null ? 0.5 : A.langit); gl.uniform1f(u.uAngin, min(1, hypot(...A.angin) / 6)); }
      penuh(); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(G.lantai.p); { const u = G.lantai.u; gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1f(u.uT, A.waktu); gl.uniform1f(u.uLangit, A.langit == null ? 0.5 : A.langit); gl.uniform4fv(u.uPj, A.lantai.pijak); gl.uniform3fv(u.uWr, A.lantai.warna); gl.uniform4fv(u.uRk, A.lantai.riak); gl.uniform4fv(u.uKk, A.lantai.kaki); }
      gl.bindVertexArray(vLantai); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (A.pulau && A.pulau.length) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(G.pulau.p); gl.bindVertexArray(kosong); const u = G.pulau.u; gl.uniformMatrix4fv(u.uVP, false, VP); f3(u.uX, x); f3(u.uY, y); gl.uniform1f(u.uT, A.waktu); gl.uniform1f(u.uLangit, A.langit);
        for (const p of A.pulau.slice().sort((a, b) => a.z - b.z)) { gl.uniform3f(u.uPos, p.x, p.y, p.z); gl.uniform1f(u.uS, p.s); gl.uniform1f(u.uJ, p.jenis); gl.uniform1f(u.uHidup, p.hidup); gl.uniform1f(u.uNyala, p.nyala || 0); gl.uniform1f(u.uKabut, p.kabut); gl.uniform1f(u.uAda, p.ada == null ? 1 : p.ada); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
      }
      if (A.aura > 0) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(G.aura.p); tekstur(0, S.r1.t); gl.uniform1i(G.aura.u.uG, 0); gl.uniform1f(G.aura.u.uKuat, A.aura); penuh(); }
      if (A.gema > 0) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(G.gema.p); tekstur(0, S.g1.t); gl.uniform1i(G.gema.u.uG, 0); gl.uniform3fv(G.gema.u.uWr, A.lantai.warna); gl.uniform1f(G.gema.u.uKuat, A.gema); penuh(); }
      // 3. kain dan badan
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); kain(0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); lukis(0);
      // 4. angin, jejak, partikel
      gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.useProgram(G.pita.p); gl.uniformMatrix4fv(G.pita.u.uVP, false, VP); gl.bindVertexArray(vPita);
      for (const p of A.pita) { const t = p.titik; if (t.length < 3) continue; const d = [];
        for (let i = 0; i < t.length; i++) { const s = nm(sl(kr(t[min(t.length - 1, i + 1)], t[max(0, i - 1)]), kr(e, t[i]))), l = t[i][3], a = t[i][4]; d.push(t[i][0] + s[0] * l, t[i][1] + s[1] * l, t[i][2] + s[2] * l, a, 1, t[i][0] - s[0] * l, t[i][1] - s[1] * l, t[i][2] - s[2] * l, a, -1); }
        gl.bindBuffer(gl.ARRAY_BUFFER, bPita); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW); f3(G.pita.u.uC, p.warna); gl.drawArrays(gl.TRIANGLE_STRIP, 0, t.length * 2); }
      if (A.partikel.n) { gl.useProgram(G.titik.p); const u = G.titik.u; gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1f(u.uAs, as); gl.uniform1f(u.uF, F); gl.bindVertexArray(vTitik); gl.bindBuffer(gl.ARRAY_BUFFER, bTitik); gl.bufferData(gl.ARRAY_BUFFER, A.partikel.data.subarray(0, A.partikel.n * 12), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, A.partikel.n); }
      gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      // 5. pendar dan nada akhir
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, S.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, S.utuh.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      const saring = (g, a, b, f) => { gl.bindFramebuffer(gl.FRAMEBUFFER, b ? b.f : null); gl.viewport(0, 0, b ? b.w : w, b ? b.h : h); gl.useProgram(g.p); tekstur(0, a.t); gl.uniform1i(g.u.uG, 0); if (f) f(g.u); penuh(); };
      const kabur = (a, b) => { for (let i = 1; i < 3; i++) { saring(G.kabur, a, b, u => gl.uniform2f(u.uA, i / a.w, 0)); saring(G.kabur, b, a, u => gl.uniform2f(u.uA, 0, i / a.h)); } };
      saring(G.terang, S.utuh, S.a1); kabur(S.a1, S.b1); saring(G.kabur, S.a1, S.a2, u => gl.uniform2f(u.uA, 1 / S.a1.w, 0)); kabur(S.a2, S.b2);
      saring(G.akhir, S.utuh, null, u => { tekstur(1, S.a1.t); tekstur(2, S.a2.t); gl.uniform1i(u.uB1, 1); gl.uniform1i(u.uB2, 2); });
    };
    this.gl = gl;
  };
})();
