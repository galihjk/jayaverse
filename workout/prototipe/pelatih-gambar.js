// pelatih-gambar.js — penggambar WebGL2 (tanpa pustaka luar): kulit tulang dual quaternion, bayangan, pantulan lantai,
// cahaya tepi, garis kontur, sorotan otot, jejak dumbbell, dan pendar (bloom).
// Gaya: 0 studio (padat), 1 garis (tanpa isian), 2 siluet.
(function () {
  const PL = window.PL, { sin, cos, tan, hypot, max, min, PI } = Math;
  const { nm, sl, tk, kr } = PL.vek;

  const VS_KULIT = `
  layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aS;
  layout(location=3) in vec4 aI; layout(location=4) in vec4 aW;
  uniform vec4 uT[46]; uniform mat4 uM;
  vec3 putar(vec4 q, vec3 v){ return v + 2.0*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
  void kulit(out vec3 p, out vec3 n){
    vec4 q0 = uT[int(aI.x)*2], a = q0*aW.x, d = uT[int(aI.x)*2+1]*aW.x;
    for(int i=1;i<4;i++){ int b=int(aI[i])*2; float w = aW[i]*(dot(q0,uT[b])<0.0?-1.0:1.0); a += uT[b]*w; d += uT[b+1]*w; }
    float l = 1.0/length(a); a*=l; d*=l;
    p = putar(a,aP) + 2.0*(a.w*d.xyz - d.w*a.xyz + cross(a.xyz,d.xyz));
    p = (uM*vec4(p,1.0)).xyz; n = normalize(mat3(uM)*putar(a,aN));
  }`;
  const KEPALA = '#version 300 es\nprecision highp float;\nprecision highp int;\n';
  const VS_TUBUH = KEPALA + VS_KULIT + `
  uniform mat4 uVP; uniform float uBalik;
  out vec3 vP, vN, vR, vS;
  void main(){ vec3 p,n; kulit(p,n); if(uBalik>0.5){p.y=-p.y;n.y=-n.y;} vP=p; vN=n; vR=aP; vS=aS; gl_Position=uVP*vec4(p,1.0); }`;
  const VS_BAYANG = KEPALA + VS_KULIT + `uniform mat4 uVP; void main(){ vec3 p,n; kulit(p,n); gl_Position=uVP*vec4(p-n*0.004,1.0); }`;
  const FS_KOSONG = KEPALA + 'void main(){}';
  const BAYANGAN = `
  uniform highp sampler2DShadow uBay; uniform mat4 uBVP;
  float bayang(vec3 p, float geser){
    vec4 s = uBVP*vec4(p,1.0); vec3 c = s.xyz*0.5+0.5; if(c.x<0.01||c.x>0.99||c.y<0.01||c.y>0.99) return 1.0;
    float r=0.0; for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) r += texture(uBay, vec3(c.xy+vec2(i,j)*geser, c.z-0.0022));
    return r/9.0;
  }`;
  const FS_TUBUH = KEPALA + BAYANGAN + `
  in vec3 vP, vN, vR, vS; out vec4 o;
  uniform vec3 uMata, uKunci, uWarna[9], uAksen, uTepiA, uTepiB; uniform float uGaya, uBalik, uTenaga, uWaktu, uRok;
  uniform vec4 uOtot[3];
  float garis(float v, float jarak, float tebal){ float f=v/jarak, w=fwidth(f); float d=abs(fract(f-0.5)-0.5); return (1.0-smoothstep(tebal*w, (tebal+1.1)*w, d))*(1.0-smoothstep(0.25,0.6,w)); }
  float pita(float d, float l){ float w=fwidth(d); return 1.0-smoothstep(l-w,l+w,abs(d)); }
  void main(){
    if(uBalik>0.5 && vP.y>0.0) discard;
    vec3 P=vP, N=normalize(vN), V=normalize(uMata-P);
    int b=int(vS.y+0.5); vec3 w=uWarna[b]; float ax=abs(vR.x), kilap=0.12, tajam=22.0, nyala=0.0; vec3 cahaya=vec3(0.0);
    // tekstur kain halus dari posisi istirahat, supaya ikut bergerak bersama badan
    if(b==1||b==2||b==5){ float s=sin(vR.y*900.0)*sin((vR.x+vR.z)*900.0); w*=1.0+0.035*s*(1.0-smoothstep(0.2,0.9,fwidth(vR.y*900.0)/3.14)); }
    if(b==2){ float d=pita(vR.z+0.004,0.0065)*step(0.118,ax)*step(vR.y,uRok>0.5?0.63:0.93); cahaya+=uAksen*d*1.1; }
    if(b==1 && uRok<0.5){ // garis serong di dada + lis lengan
      float d=pita((vR.y-1.318)-ax*0.55,0.006)*step(0.0,vR.z)*step(ax,0.115); cahaya+=uAksen*d*1.0;
    }
    if(b==1 && uRok>0.5){ cahaya+=uAksen*pita(vR.y-0.668,0.0045)*0.9; }
    if(b==3){ if(vR.y<0.024) w=vec3(0.80,0.80,0.90); cahaya+=uAksen*pita(vR.y-0.030,0.0035)*0.9; kilap=0.3; }
    if(b==4){ kilap=0.35; tajam=34.0; }
    if(b==0){ kilap=0.16; tajam=16.0; }
    if(b==7){ kilap=1.0; tajam=60.0; }
    if(b==8){ kilap=0.55; tajam=48.0; }
    if(b==1||b==2||b==5) kilap=0.045;
    float ao=vS.z; vec3 L=uKunci; float nl=dot(N,L);
    float bay=uBalik>0.5?1.0:bayang(P+N*0.012,1.0/1536.0);
    float terang=smoothstep(-0.15,1.0,nl)*mix(0.25,1.0,bay);
    vec3 langit=mix(vec3(0.17,0.10,0.30),vec3(0.42,0.36,0.72),N.y*0.5+0.5);
    vec3 H=normalize(L+V); float sp=pow(max(dot(N,H),0.0),tajam)*kilap*bay;
    float f=1.0-max(dot(N,V),0.0), f3=f*f*f;
    // dua lampu tepi: jingga dari kiri belakang, biru dari kanan belakang
    vec3 kanan=normalize(cross(vec3(0,1,0),uMata)); float sisi=dot(N,kanan);
    vec3 tepi=uTepiA*smoothstep(0.05,0.85,-sisi+0.15*N.y)+uTepiB*smoothstep(0.05,0.85,sisi+0.15*N.y);
    vec3 warna=w*(terang*vec3(1.12,1.00,0.92)+langit*ao*0.80)+sp*vec3(1.0,0.93,0.86);
    warna=mix(warna,warna*vec3(1.12,0.86,0.86),b==0?(1.0-terang)*0.35:0.0);
    warna+=tepi*pow(f,3.2)*0.95*mix(0.35,1.0,ao);
    // sorotan otot yang sedang bekerja
    float otot=0.0; if(b<=2){ vec3 q=vec3(ax,vR.yz); for(int i=0;i<3;i++) if(uOtot[i].w>0.0){ vec3 d=(q-uOtot[i].xyz)/uOtot[i].w; otot=max(otot,exp(-dot(d,d)*2.2)); } }
    float denyut=0.30+0.70*uTenaga;
    
    float kontur=garis(vS.x+0.006*sin(vR.x*18.0),0.0165,0.55);
    vec3 api=mix(vec3(1.0,0.16,0.10),vec3(1.0,0.36,0.05),otot);
    if(b==6){ // visor: kaca gelap dengan sapuan cahaya
      float g=smoothstep(-0.09,0.09,vR.x); vec3 v=mix(uAksen,mix(uTepiA,uTepiB,g),0.35);
      float sapu=exp(-pow((vR.x-0.13*sin(uWaktu*0.9))/0.022,2.0));
      float tepiV=smoothstep(0.017,0.024,abs(vR.y-1.686+0.02*(0.08-vR.z)))*step(0.03,vR.z);
      warna=vec3(0.010,0.008,0.030)+v*(0.035+0.85*tepiV+0.30*sapu)+vec3(0.55,0.6,0.9)*0.10*smoothstep(0.1,0.9,N.y)+vec3(1.0)*pow(max(dot(N,H),0.0),70.0)*0.35+tepi*f3*0.4;
    }
    if(b==8){ cahaya+=uAksen*pita(abs(vR.z+0.012)-0.082,0.0030)*1.6; }
    if(uGaya<0.5){
      warna=mix(warna,api*(0.55+0.75*kontur),clamp(otot*denyut*(0.55+0.55*kontur),0.0,1.0));
      warna+=cahaya*0.72;
    } else if(uGaya<1.5){ // garis: isian gelap (menutup garis di belakangnya), bentuk terbaca dari kontur
      vec3 dasar=mix(uTepiA,uTepiB,smoothstep(-0.8,0.8,sisi)); dasar=mix(dasar,w*2.2+0.12,(b==0||b==5)?0.55:0.15);
      float k=garis(vS.x+0.006*sin(vR.x*18.0),(b==0||b==6||b==4)?0.0085:0.0125,0.45);
      dasar=max(mix(vec3(dot(dasar,vec3(0.33))),dasar,1.45),0.0); float lampu=0.10+0.42*terang+0.40*f3;
      warna=vec3(0.020,0.012,0.050)+dasar*0.035*terang;
      warna+=dasar*k*lampu+dasar*smoothstep(0.66,0.95,f)*0.85+api*otot*denyut*(0.10+1.5*k)+cahaya*0.9;
      if(b==6) warna=vec3(0.03,0.02,0.07)+uAksen*(0.45+0.9*smoothstep(0.012,0.022,abs(vR.y-1.688)));
      if(b==7||b==8) warna+=dasar*0.10+cahaya;
    } else { // siluet: badan nyaris hitam, hanya cahaya tepi
      warna=vec3(0.018,0.010,0.045)+tepi*(pow(f,2.2)*2.0+0.05*terang)+api*otot*denyut*0.55+cahaya*0.55;
      if(b==6) warna=uAksen*(0.35+0.9*smoothstep(0.012,0.022,abs(vR.y-1.688)));
    }
    if(uBalik>0.5) warna*=smoothstep(-0.95,0.05,vP.y)*0.75;
    o=vec4(min(warna,vec3(2.2)),1.0);   // dibatasi supaya tepi tetap halus saat multisampel dirata-rata
  }`;
  const VS_PENUH = KEPALA + 'out vec2 vU; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); vU=p; gl_Position=vec4(p*2.0-1.0,0.9999,1.0); }';
  // latar: langit senja ungu + Matahari Jingga besar
  const FS_LATAR = KEPALA + `in vec2 vU; out vec4 o; uniform float uAspek, uWaktu, uGaya; uniform vec2 uMth; uniform float uJari;
  float acak(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ vec2 p=vec2((vU.x-0.5)*uAspek,vU.y-0.5), q=p-uMth; float r=length(q);
    vec3 c=mix(vec3(0.085,0.040,0.185),vec3(0.022,0.012,0.070),smoothstep(-0.25,0.55,p.y));
    c+=vec3(0.34,0.09,0.26)*exp(-r*r*3.2)*0.34;
    float w=fwidth(r), isi=1.0-smoothstep(uJari-w,uJari+w,r), t=clamp((q.y+uJari)/(2.0*uJari),0.0,1.0);
    vec3 m=mix(vec3(0.60,0.075,0.24),vec3(1.0,0.33,0.06),t);
    c=mix(c,m*(uGaya<0.5?0.40:uGaya<1.5?0.13:0.95),isi*smoothstep(-0.05,0.55,t));
    c+=vec3(1.0,0.55,0.25)*exp(-abs(r-uJari)*26.0)*0.10;
    for(int i=1;i<4;i++){ float R=uJari*(1.0+0.16*float(i)); float g=1.0-smoothstep(w*0.6,w*1.8,abs(r-R)); float a=atan(q.y,q.x)+uWaktu*0.05*(mod(float(i),2.0)*2.0-1.0);
      c+=mix(vec3(1.0,0.5,0.3),vec3(0.3,0.7,1.0),float(i)/3.0)*g*(0.10+0.22*smoothstep(0.55,1.0,sin(a*float(i+1)))); }
    o=vec4(c+(acak(gl_FragCoord.xy)-0.5)*0.006,1.0); }`;
  const VS_LANTAI = KEPALA + 'layout(location=0) in vec2 aP; uniform mat4 uVP; out vec3 vP; void main(){ vP=vec3(aP.x,0.0,aP.y)*9.0; gl_Position=uVP*vec4(vP,1.0); }';
  const FS_LANTAI = KEPALA + BAYANGAN + `in vec3 vP; out vec4 o; uniform vec3 uPos[2]; uniform vec3 uAks[2]; uniform float uGaya, uDenyut;
  void main(){ float r=length(vP.xz), s=bayang(vP,1.0/700.0); vec3 c=vec3(0.050,0.026,0.115)*mix(0.30,1.0,s);
    c+=vec3(0.30,0.10,0.22)*exp(-r*r*0.35)*0.22*mix(0.3,1.0,s);
    for(int i=0;i<2;i++){ if(uPos[i].z<0.01) continue; float d=length(vP.xz-uPos[i].xy), w=fwidth(d);
      float cn=1.0-smoothstep(0.007+w*0.3,0.007+w*1.5,abs(d-0.56)); float cl=1.0-smoothstep(0.002,0.002+w*1.5,abs(d-(0.60+0.10*uDenyut)));
      c+=uAks[i]*uPos[i].z*(cn*0.95+cl*0.4*(1.0-uDenyut)+exp(-abs(d-0.56)*16.0)*0.10); }
    float a=mix(0.94,0.76,exp(-r*0.5))*(1.0-smoothstep(3.0,8.5,r)); o=vec4(c,a); }`;
  const VS_JEJAK = KEPALA + 'layout(location=0) in vec4 aP; uniform mat4 uVP; out float vA; void main(){ vA=aP.w; gl_Position=uVP*vec4(aP.xyz,1.0); }';
  const FS_JEJAK = KEPALA + 'in float vA; out vec4 o; uniform vec3 uC; void main(){ o=vec4(uC*vA*vA*0.85,0.0); }';
  const FS_TERANG = KEPALA + 'in vec2 vU; out vec4 o; uniform sampler2D uG; void main(){ vec3 c=texture(uG,vU).rgb; float l=max(c.r,max(c.g,c.b)); o=vec4(min(c,vec3(4.0))*smoothstep(0.75,1.5,l),1.0); }';
  const FS_KABUR = KEPALA + `in vec2 vU; out vec4 o; uniform sampler2D uG; uniform vec2 uA; void main(){ vec3 c=texture(uG,vU).rgb*0.1964;
    c+=(texture(uG,vU+uA*1.411).rgb+texture(uG,vU-uA*1.411).rgb)*0.2969; c+=(texture(uG,vU+uA*3.294).rgb+texture(uG,vU-uA*3.294).rgb)*0.0945; c+=(texture(uG,vU+uA*5.176).rgb+texture(uG,vU-uA*5.176).rgb)*0.0104; o=vec4(c,1.0); }`;
  const FS_AKHIR = KEPALA + `in vec2 vU; out vec4 o; uniform sampler2D uG,uB1,uB2; void main(){ vec3 c=texture(uG,vU).rgb+texture(uB1,vU).rgb*0.26+texture(uB2,vU).rgb*0.28;
    c=(c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14); c=pow(clamp(c,0.0,1.0),vec3(1.0/2.2)); vec2 q=vU-0.5; c*=1.0-0.42*dot(q,q)*1.6; o=vec4(c,1.0); }`;

  // ---------- Matriks (kolom dulu) ----------
  const kali = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let b2 = 0; b2 < 4; b2++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + b2] * b[c * 4 + k]; r[c * 4 + b2] = s; } return r; };
  const perspektif = (fov, as, n, f) => { const t = 1 / tan(fov / 2); return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  const orto = (r, n, f) => new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
  const pandang = (e, t) => { const z = nm(kr(e, t)), x = nm(sl([0, 1, 0], z)), y = sl(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -tk(x, e), -tk(y, e), -tk(z, e), 1]); };

  PL.Penggambar = function (kanvas) {
    const gl = kanvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('Browser ini tidak mendukung WebGL2.');
    const hdr = !!gl.getExtension('EXT_color_buffer_float');
    function program(vs, fs) {
      const p = gl.createProgram();
      for (const [j, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const h = gl.createShader(j); gl.shaderSource(h, s); gl.compileShader(h);
        if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error('Shader: ' + gl.getShaderInfoLog(h));
        gl.attachShader(p, h);
      }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Program: ' + gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const nama = gl.getActiveUniform(p, i).name; u[nama.replace('[0]', '')] = gl.getUniformLocation(p, nama); }
      return { p, u };
    }
    const G = { tubuh: program(VS_TUBUH, FS_TUBUH), bayang: program(VS_BAYANG, FS_KOSONG), latar: program(VS_PENUH, FS_LATAR), lantai: program(VS_LANTAI, FS_LANTAI),
      jejak: program(VS_JEJAK, FS_JEJAK), terang: program(VS_PENUH, FS_TERANG), kabur: program(VS_PENUH, FS_KABUR), akhir: program(VS_PENUH, FS_AKHIR) };
    const vaoKosong = gl.createVertexArray();

    this.unggah = function (mesh) {
      const v = gl.createVertexArray(); gl.bindVertexArray(v);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, mesh.data, gl.STATIC_DRAW);
      let o = 0; [3, 3, 3, 4, 4].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, PL.LANGKAH * 4, o * 4); o += n; });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null); return { vao: v, n: mesh.idx.length };
    };
    const vaoLantai = gl.createVertexArray(); gl.bindVertexArray(vaoLantai); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const vaoJejak = gl.createVertexArray(), bufJejak = gl.createBuffer(); gl.bindVertexArray(vaoJejak); gl.bindBuffer(gl.ARRAY_BUFFER, bufJejak);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);

    // peta bayangan
    const UB = 1536, texB = gl.createTexture(), fbB = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, texB); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, UB, UB);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbB); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texB, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);

    // sasaran gambar
    let W = 0, H = 0, S = null;
    const fmt = hdr ? gl.RGBA16F : gl.RGBA8;
    function sasaran(w, h) {
      const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h };
    }
    function ukuran(w, h) {
      if (w === W && h === H) return; W = w; H = h; kanvas.width = w; kanvas.height = h;
      if (S) { for (const k of ['utuh', 'a1', 'b1', 'a2', 'b2']) { gl.deleteTexture(S[k].t); gl.deleteFramebuffer(S[k].f); } S.rb.forEach(r => gl.deleteRenderbuffer(r)); gl.deleteFramebuffer(S.ms); }
      const n = min(4, gl.getParameter(gl.MAX_SAMPLES)), ms = gl.createFramebuffer(), rb = [gl.createRenderbuffer(), gl.createRenderbuffer()];
      gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb[0]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, fmt, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb[0]);
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb[1]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb[1]);
      const p = (k) => [max(1, w >> k), max(1, h >> k)];
      S = { ms, rb, utuh: sasaran(w, h), a1: sasaran(...p(2)), b1: sasaran(...p(2)), a2: sasaran(...p(4)), b2: sasaran(...p(4)) };
    }
    const tekstur = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };
    const penuh = () => { gl.bindVertexArray(vaoKosong); gl.drawArrays(gl.TRIANGLES, 0, 3); };

    // adegan: { mata, tuju, fov, waktu, gaya, denyut, tokoh: [{ mesh, dq, M, warna, aksen, otot, tenaga, rok, lantai:[x,z,kuat], jejak:[[...],[...]] }] }
    this.gambar = function (A, w, h) {
      ukuran(w, h);
      const as = w / h, VP = kali(perspektif(A.fov, as, 0.3, 30), pandang(A.mata, A.tuju)), L = nm([0.45, 1.15, 0.85]);
      const BVP = kali(orto(2.25, 0.1, 9), pandang([L[0] * 4.5, L[1] * 4.5 + 0.7, L[2] * 4.5], [0, 0.7, 0]));
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbB); gl.viewport(0, 0, UB, UB); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(G.bayang.p); gl.uniformMatrix4fv(G.bayang.u.uVP, false, BVP);
      for (const t of A.tokoh) { gl.uniform4fv(G.bayang.u.uT, t.dq); gl.uniformMatrix4fv(G.bayang.u.uM, false, t.M); gl.bindVertexArray(t.mesh.vao); gl.drawElements(gl.TRIANGLES, t.mesh.n, gl.UNSIGNED_INT, 0); }

      gl.bindFramebuffer(gl.FRAMEBUFFER, S.ms); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.depthMask(false); gl.useProgram(G.latar.p); const l = G.latar.u;
      gl.uniform1f(l.uAspek, as); gl.uniform1f(l.uWaktu, A.waktu); gl.uniform1f(l.uGaya, A.gaya); gl.uniform2f(l.uMth, 0, 0.11); gl.uniform1f(l.uJari, 0.335); penuh(); gl.depthMask(true);

      tekstur(3, texB);
      const u = G.tubuh.u, tubuh = balik => {
        gl.useProgram(G.tubuh.p); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uBVP, false, BVP); gl.uniform1i(u.uBay, 3);
        gl.uniform3fv(u.uMata, A.mata); gl.uniform3fv(u.uKunci, L); gl.uniform1f(u.uGaya, A.gaya); gl.uniform1f(u.uBalik, balik); gl.uniform1f(u.uWaktu, A.waktu);
        gl.uniform3f(u.uTepiA, 1.45, 0.52, 0.20); gl.uniform3f(u.uTepiB, 0.22, 0.72, 1.45);
        for (const t of A.tokoh) {
          gl.uniform4fv(u.uT, t.dq); gl.uniformMatrix4fv(u.uM, false, t.M); gl.uniform3fv(u.uWarna, t.warna); gl.uniform3fv(u.uAksen, t.aksen);
          gl.uniform4fv(u.uOtot, t.otot); gl.uniform1f(u.uTenaga, t.tenaga); gl.uniform1f(u.uRok, t.rok);
          gl.bindVertexArray(t.mesh.vao); gl.drawElements(gl.TRIANGLES, t.mesh.n, gl.UNSIGNED_INT, 0);
        }
      };
      if (A.pantul !== false) tubuh(1);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(G.lantai.p); const f = G.lantai.u;
      // lantai ditulis di atas pantulan: kedalaman pantulan ada di bawah lantai, jadi selalu lolos uji
      gl.uniformMatrix4fv(f.uVP, false, VP); gl.uniformMatrix4fv(f.uBVP, false, BVP); gl.uniform1i(f.uBay, 3); gl.uniform1f(f.uDenyut, A.denyut);
      const pos = [], aks = []; for (let i = 0; i < 2; i++) { const t = A.tokoh[i]; pos.push(...(t ? t.lantai : [0, 0, 0])); aks.push(...(t ? t.aksen : [0, 0, 0])); }
      gl.uniform3fv(f.uPos, pos); gl.uniform3fv(f.uAks, aks); gl.bindVertexArray(vaoLantai); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND);
      tubuh(0);

      // jejak dumbbell: pita tipis menghadap kamera
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.useProgram(G.jejak.p); gl.uniformMatrix4fv(G.jejak.u.uVP, false, VP); gl.bindVertexArray(vaoJejak);
      for (const t of A.tokoh) for (const j of t.jejak) {
        if (j.length < 3) continue; const d = [];
        for (let i = 0; i < j.length; i++) { const a = j[max(0, i - 1)], b = j[min(j.length - 1, i + 1)], arah = kr(b, a);
          const s = nm(sl(arah, kr(A.mata, j[i]))), k = i / (j.length - 1), lb = 0.026 * k, kuat = k * min(1, hypot(...arah) * 28);
          d.push(j[i][0] + s[0] * lb, j[i][1] + s[1] * lb, j[i][2] + s[2] * lb, kuat, j[i][0] - s[0] * lb, j[i][1] - s[1] * lb, j[i][2] - s[2] * lb, kuat); }
        gl.bindBuffer(gl.ARRAY_BUFFER, bufJejak); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW);
        gl.uniform3fv(G.jejak.u.uC, t.aksen); gl.drawArrays(gl.TRIANGLE_STRIP, 0, d.length / 4);
      }
      gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.DEPTH_TEST);

      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, S.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, S.utuh.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      const saring = (g, dari, ke, atur) => { gl.bindFramebuffer(gl.FRAMEBUFFER, ke ? ke.f : null); gl.viewport(0, 0, ke ? ke.w : w, ke ? ke.h : h); gl.useProgram(g.p); tekstur(0, dari.t); gl.uniform1i(g.u.uG, 0); if (atur) atur(g.u); penuh(); };
      const kabur = (a, b) => { for (let i = 0; i < 2; i++) { saring(G.kabur, a, b, q => gl.uniform2f(q.uA, (1 + i) / a.w, 0)); saring(G.kabur, b, a, q => gl.uniform2f(q.uA, 0, (1 + i) / a.h)); } };
      saring(G.terang, S.utuh, S.a1); kabur(S.a1, S.b1); saring(G.kabur, S.a1, S.a2, q => gl.uniform2f(q.uA, 1 / S.a1.w, 0)); kabur(S.a2, S.b2);
      saring(G.akhir, S.utuh, null, q => { tekstur(1, S.a1.t); tekstur(2, S.a2.t); gl.uniform1i(q.uB1, 1); gl.uniform1i(q.uB2, 2); });
    };
    this.gl = gl;
  };
})();
