// D안: 유화가 입자로 부서졌다가 도트가 되고, 월이의 카페 한 곳에서 이야기가 끝까지 이어진다.
// 앞부분(film)은 자동재생, 카페에 들어온 뒤(page)는 스크롤. 점 하나의 크기는 처음부터 끝까지 같다.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, body = document.body, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dot = $('#dot'), oil = $('#oil'), dc = dot.getContext('2d', { willReadFrequently: true }), oc = oil.getContext('2d');
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => t * t * (3 - 2 * t), out = (t) => 1 - Math.pow(1 - t, 3), mix = (a, b, t) => a + (b - a) * t, R0 = Math.round;
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47), bay = (x, y) => BY[(y & 3) * 4 + (x & 3)];
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; return [c, x]; };

  // ---------- 화면 크기: 점 하나의 크기를 기기 픽셀 정수배로 고정 ----------
  let S = 4, W = 360, H = 225, D = 1, lastW = 0, lastH = 0, tall = false, oilKey = '', dirty = true;
  const lvh = document.createElement('div'); lvh.style.cssText = 'position:fixed;top:0;height:100vh;height:100lvh;width:0;visibility:hidden'; body.append(lvh);
  const [bc, bx] = cv(8, 8), [sc, sx] = cv(8, 8);
  const fit = () => {
    if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 130 && lastH) return false;
    lastW = innerWidth; lastH = innerHeight; D = Math.min(devicePixelRatio || 1, 3); const vh = Math.max(innerHeight, lvh.offsetHeight);
    tall = vh > innerWidth * 1.15; const n = Math.max(1, Math.ceil((tall ? Math.max(innerWidth * D / 200, vh * D / 384) : Math.max(innerWidth * D / 384, vh * D / 256)) - 0.02));
    S = n / D; W = Math.ceil(innerWidth / S); H = Math.ceil(vh / S);
    dot.width = W; dot.height = H; oil.width = R0(W * S * Math.min(D, 2)); oil.height = R0(H * S * Math.min(D, 2)); for (const c of [dot, oil]) { c.style.width = W * S + 'px'; c.style.height = H * S + 'px'; }
    [bc, sc].forEach((c) => { c.width = W; c.height = H; }); [bx, sx, dc].forEach((x) => { x.imageSmoothingEnabled = false; });
    root.style.setProperty('--dot', S + 'px'); body.classList.toggle('tall', tall); oilKey = ''; bst = null; dirty = true; return true;
  };

  // ---------- 그림 ----------
  const I = {}, V = document.currentScript && document.currentScript.src ? new URL('.', document.currentScript.src).href : '';
  const load = async (k, src) => {
    const u = V + 'img/' + src;
    try { I[k] = await createImageBitmap(await (await fetch(u)).blob()); }
    catch (e) { I[k] = await new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; }); }
  };
  // 월이 전신은 처음 확정한 그림을 카페 안 월이와 같은 칸, 같은 색, 같은 얼굴로 찍은 것이다(한 장 112×110, 몸 가운데 53). 화면 픽셀에 딱 맞춰 키워 한 겹 위에 얹는다
  const pups = $('#pups'), pup = $('#pup'), pc = pup.getContext('2d'), POSE = ['sit', 'blink', 'bark', 'angry', 'walk1', 'walk2', 'stand', 'wagl', 'wagr'], PW = 112, PH = 110, CUT = 74, EX = 12; let pupKey = '', pupZ = 0;
  const hidePup = () => { if (pupKey) { pupKey = ''; pups.style.visibility = 'hidden'; pups.style.clipPath = ''; } };
  const showPup = (o, w, t) => {
    let k = o.k, up = 0; if (!still) { if (k === 'stand') k = ['wagl', 'stand', 'wagr', 'stand'][Math.floor(t * 7) % 4]; else if (k === 'sit') { up = (t * 0.9) % 1 > 0.5 ? 2 : 0; if (t % 3.3 > 3.16) k = 'blink'; } }   // 서면 꼬리를 흔들고, 앉으면 숨을 쉰다
    let z = w.f * S * D; const n = Math.max(1, Math.ceil(z - 0.03)), whole = Math.abs(z - n) < 0.03, m = o.mad ? Math.floor(t * 6) % 2 : 9, id = [k, up, m, n, D].join(), x = POSE.indexOf(k) * PW; if (whole) z = n;
    if (id !== pupKey) {
      pupKey = id; pups.style.visibility = 'visible'; pup.width = (PW + EX * 2) * n; pup.height = (PH + EX * 2) * n; pup.style.width = pup.width / D + 'px'; pup.style.height = pup.height / D + 'px'; pc.imageSmoothingEnabled = false;
      pc.drawImage(I.pup, x, CUT, PW, PH - CUT, EX * n, (EX + CUT) * n, PW * n, (PH - CUT) * n); pc.drawImage(I.pup, x, 0, PW, CUT, EX * n, (EX + up) * n, PW * n, CUT * n);
      if (o.mad) { pc.fillStyle = '#EC3424'; ['  # #', '  # #', '### ###', '', '### ###', '  # #', '  # #'].forEach((r, b) => [...r].forEach((c, a) => { if (c === '#') pc.fillRect((EX + 66 + a * 2) * n, (EX + 26 - m * 2 + b * 2) * n, 2 * n, 2 * n); })); }   // 화난 표시는 이마에. 위에 두면 월월!!! 글자에 가려진다
    }
    const hold = Math.abs(z - pupZ) < 0.001, q = whole || hold ? R0 : (v) => v; pupZ = z; pup.style.imageRendering = whole || (hold && z > 3.4) ? 'pixelated' : 'auto';      // 멈춰 있으면 픽셀에 딱 맞추고, 크기가 변하는 동안은 부드럽게
    pup.style.transform = `translate(${q((w.X * S + st.jx) * D - (EX + 53) * z) / D}px,${q((w.y * S + st.jy) * D - EX * z) / D}px) scale(${(z / n).toFixed(5)})`;
  };

  // ---------- 하늘, 행성, 유화 ----------
  const STAR = Array.from({ length: 74 }, (_, i) => ({ x: Math.floor(hash(i, 1) * 514), y: Math.floor(hash(i, 2) * 400), b: hash(i, 3) < 0.24, p: hash(i, 4) * 6.28 }));
  const camX = () => clamp(R0(258 - W / 2), 0, 514 - W), [skf, skx] = cv(514, 257);
  const skyAt = (sy, t) => {
    const cx = camX(); sy = R0(sy); dc.drawImage(I.sky, 0, 0, 514, 257, -cx, -sy, 514, 257); if (257 - sy < H) dc.drawImage(skf, -cx, 257 - sy);
    if (t === undefined) return;
    for (const s of STAR) {
      const x = s.x - cx, y = s.y - sy, a = still ? 0.5 : Math.sin(t * 1.7 + s.p); if (x < 1 || y < 1 || x >= W || y >= H || a < -0.55) continue;
      dc.fillStyle = s.b ? '#F4DE9C' : '#C9D8F5'; dc.fillRect(x, y, 1, 1); if (s.b && a > 0.1) { dc.fillRect(x - 1, y, 3, 1); dc.fillRect(x, y - 1, 1, 3); }
    }
  };
  const drawBean = (x, y, w) => {
    const h = w * 454 / 913, x0 = Math.max(0, Math.floor(x - w / 2)), x1 = Math.min(W, Math.ceil(x + w / 2)), y0 = Math.max(0, Math.floor(y - h / 2)), y1 = Math.min(H, Math.ceil(y + h / 2)), cw = x1 - x0, ch = y1 - y0; if (cw < 1 || ch < 1) return;
    bx.clearRect(0, 0, W, H); bx.imageSmoothingEnabled = true; bx.imageSmoothingQuality = 'high'; bx.drawImage(I.bean, x - w / 2, y - h / 2, w, h);
    const id = bx.getImageData(x0, y0, cw, ch), d = id.data;
    for (let j = 0, i = 0; j < ch; j++) for (let k = 0; k < cw; k++, i += 4) { if (d[i + 3] < 118) { d[i + 3] = 0; continue; } d[i + 3] = 255; const b = bay(k + x0, j + y0) * 26; for (let c = 0; c < 3; c++) d[i + c] = R0(clamp((d[i + c] + b) / 255) * 7) / 7 * 255; }
    bx.putImageData(id, x0, y0); dc.drawImage(bc, x0, y0, cw, ch, x0, y0, cw, ch);
  };
  const paintOil = (g, u, b) => {        // u: 점 하나가 몇 픽셀인가
    const cx = camX(), h = b.w * 454 / 913; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(I.bg, -cx * u, 0, 514 * u, 257 * u); if (257 < H) { g.save(); g.translate(0, 514 * u); g.scale(1, -1); g.drawImage(I.bg, -cx * u, 0, 514 * u, 257 * u); g.restore(); }
    const q = g.createRadialGradient(b.x * u, b.y * u, 0, b.x * u, b.y * u, b.w * u * 0.8); q.addColorStop(0, 'rgba(244,200,110,.40)'); q.addColorStop(0.45, 'rgba(201,162,74,.12)'); q.addColorStop(1, 'rgba(201,162,74,0)');
    g.fillStyle = q; g.fillRect(0, 0, W * u, H * u); g.drawImage(I.bean, (b.x - b.w / 2) * u, (b.y - h / 2) * u, b.w * u, h * u);
  };
  const hero = () => ({ x: W * 0.5, y: H * (tall ? 0.36 : 0.40), w: Math.min(W * (tall ? 0.92 : 0.52), H * 0.92, 250) });

  // ---------- 화면 전체가 흔들리다 고운 가루로 부서지고, 결을 따라 흐르다 다시 모여 도트가 된다 ----------
  // 도트 한 점을 가로세로 넷으로 더 쪼갠 가루(화면에 130만 알)라서 그래픽 칩으로 그린다. 쓸 수 없는 기기에서는 점 크기 그대로 부순다
  let bst = null, G = null; const dust = $('#dust');
  const HEAD = `#version 300 es
precision highp float;precision highp int;uniform float p,z;uniform ivec2 F;uniform int L;uniform sampler2D A,B;
float R(uint v){v=v*747796405u+2891336453u;v=((v>>((v>>28u)+4u))^v)*277803737u;return float(((v>>22u)^v)>>8u)/16777216.;}
vec2 T(uint s){return vec2(.16+.22*R(s),.74+.22*R(s+2654435769u));}`;
  const VS = HEAD + `out vec3 c;
void main(){ivec2 g=F/L;int id=gl_VertexID;uint s=uint(id);vec2 t=T(s);gl_PointSize=float(L);gl_Position=vec4(2,2,2,1);c=vec3(0);if(p<=t.x||p>=t.y)return;
 vec2 h=(vec2(id%g.x,id/g.x)+.5)*float(L),d=h/z;float q=(p-t.x)/(t.y-t.x),w=sin(3.14159*q),r=R(s*3u+17u),a=R(s*5u+91u);
 float f=2.9*sin(d.x*.026+1.9*sin(d.y*.021+.6))+2.4*cos(d.y*.030-d.x*.011+1.1),an=f+(a-.5)*1.7+(q-.5)*3.4,m=pow(w,.85)*(13.+24.*r+46.*r*r*r)*z;
 vec2 P=floor(h+vec2(cos(an),sin(an)*.8)*m-vec2(0,w*5.*z))+.5;gl_Position=vec4(P.x/float(F.x)*2.-1.,1.-P.y/float(F.y)*2.,0,1);
 c=mix(texture(A,h/vec2(F)).rgb,texelFetch(B,ivec2(d),0).rgb,smoothstep(.36,.80,q));}`;
  const FS1 = HEAD + `in vec3 c;out vec4 o;void main(){o=vec4(c,1);}`;
  const FS2 = HEAD + `out vec4 o;void main(){ivec2 k=ivec2(int(gl_FragCoord.x),F.y-1-int(gl_FragCoord.y)),g=F/L,j=k/L;vec2 t=T(uint(j.y*g.x+j.x));o=p<=t.x?vec4(0):p>=t.y?vec4(texelFetch(B,ivec2(vec2(k)/z),0).rgb,1):vec4(.031,.063,.173,1);}`;
  const dustReady = () => {
    if (G !== null) return !!G; G = false; const g = dust.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!g) return false;
    const mk = (v, f) => { const q = g.createProgram(); for (const [k, src] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(k); g.shaderSource(h, src); g.compileShader(h); g.attachShader(q, h); } g.linkProgram(q); if (!g.getProgramParameter(q, g.LINK_STATUS)) return null; const u = {}; ['p', 'z', 'F', 'L', 'A', 'B'].forEach((n) => { u[n] = g.getUniformLocation(q, n); }); return { q, u }; };
    const pts = mk(VS, FS1), bg = mk(`#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}`, FS2); if (!pts || !bg) return false;
    const tex = [0, 1].map(() => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([a, b]) => g.texParameteri(g.TEXTURE_2D, a, b)); return t; });
    g.bindVertexArray(g.createVertexArray()); dust.addEventListener('webglcontextlost', () => { G = false; }); G = { g, pts, bg, tex }; return true;
  };
  const prepBurst = () => {
    const b = hero(), N = W * H; skyAt(0, performance.now() / 1000 + 3.4); drawBean(b.x, b.y, b.w); const dst = dc.getImageData(0, 0, W, H).data; dc.clearRect(0, 0, W, H);
    if (dustReady()) {
      const { g, tex } = G, z = Math.max(2, Math.min(4, R0(S / (D > 1 ? 1 : 1.01)))), w = W * z, h = H * z, [c, x] = cv(w, h); paintOil(x, z, b); dust.width = w; dust.height = h; dust.style.width = W * S + 'px'; dust.style.height = H * S + 'px';
      [[0, w, h, new Uint8Array(x.getImageData(0, 0, w, h).data.buffer)], [1, W, H, new Uint8Array(dst.buffer)]].forEach(([i, a, e, d]) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, tex[i]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, a, e, 0, g.RGBA, g.UNSIGNED_BYTE, d); }); c.width = 1;
      bst = { gl: true, z, w, h, L: 1, slow: 0, last: 0 }; return;
    }
    paintOil(sx, 1, b); const src = sx.getImageData(0, 0, W, H).data, f = () => { const a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = Math.random(); return a; }; bst = { src, dst, a: f(), r: f(), d: f(), e: f(), im: dc.createImageData(W, H) }; bst.u = new Uint32Array(bst.im.data.buffer);
  };
  const dustDraw = (p) => {                                          // 느린 기기에서는 가루를 조금 굵게 해서 끊기지 않게 한다
    const { g, pts, bg } = G, b = bst, n = performance.now(); if (b.last && p > 0.2 && !st.fine) { b.slow = b.slow * 0.7 + (n - b.last) * 0.3; if (b.slow > 34 && b.L < b.z) { b.L *= 2; b.slow = 18; } } b.last = n;
    g.viewport(0, 0, b.w, b.h); g.disable(g.BLEND); for (const [k, m, c] of [[bg, g.TRIANGLES, 3], [pts, g.POINTS, Math.floor(b.w / b.L) * Math.floor(b.h / b.L)]]) { g.useProgram(k.q); g.uniform1f(k.u.p, p); g.uniform1f(k.u.z, b.z); g.uniform2i(k.u.F, b.w, b.h); g.uniform1i(k.u.L, b.L); g.uniform1i(k.u.A, 0); g.uniform1i(k.u.B, 1); g.drawArrays(m, 0, c); }
  };
  const hideDust = () => { if (dust.style.visibility === 'visible') { dust.style.visibility = 'hidden'; dust.width = dust.height = 1; } };   // 다음 장면을 그린 바로 그때 걷는다
  const burst = (p) => {
    const sw = p < 0.30 ? Math.pow(p / 0.30, 1.6) : Math.max(0, 1 - (p - 0.30) / 0.12), j = (n) => R0((Math.random() - 0.5) * 2 * n * sw); oil.style.transform = `translate(${j(9)}px,${j(6)}px)`;
    if (bst.gl) { if (!G) { bst = null; prepBurst(); return burst(p); } dust.style.visibility = 'visible'; dustDraw(p); return; }
    const { src, dst, a, r, d, e, u, im } = bst, DARK = 0xFF2C1008, big = Math.max(W, H) / 384; u.fill(0);
    for (let i = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const t0 = 0.17 + 0.19 * d[i]; if (p <= t0) continue; if (p >= 0.80 + 0.18 * e[i]) { const k = i * 4; u[i] = 0xFF000000 | (dst[k + 2] << 16) | (dst[k + 1] << 8) | dst[k]; } else u[i] = DARK; }
    for (let i = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
      const t0 = 0.17 + 0.19 * d[i], t1 = 0.80 + 0.18 * e[i]; if (p <= t0 || p >= t1) continue;
      const q = (p - t0) / (t1 - t0), s = Math.sin(Math.PI * q), R = Math.pow(s, 0.8) * (6 + 62 * r[i] * r[i] + 14 * r[i]) * big, g = a[i] * 6.2832 + (q - 0.5) * (d[i] - 0.5) * 3.2, X = R0(x + Math.cos(g) * R + s * 5 * Math.sin(y * 0.05 + p * 9)), Y = R0(y + Math.sin(g) * R * 0.9 - s * 7);
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const c = clamp((q - 0.34) / 0.42), k = i * 4; u[Y * W + X] = 0xFF000000 | (mix(src[k + 2], dst[k + 2], c) << 16) | (mix(src[k + 1], dst[k + 1], c) << 8) | (mix(src[k], dst[k], c) | 0);
    }
    dc.putImageData(im, 0, 0);
  };

  // 눈꺼풀. o=0 감음, 1 다 뜸
  const lids = (o) => {
    if (o >= 0.99) return; if (o <= 0.01) { dc.fillStyle = '#03050D'; dc.fillRect(0, 0, W, H); return; }
    [[9, 'rgba(3,5,13,.35)'], [4, 'rgba(3,5,13,.5)'], [0, '#03050D']].forEach(([m, c]) => { dc.fillStyle = c; for (let x = 0; x < W; x++) { const k = (x + 0.5 - W / 2) / (W * 0.62), h = o * H * 0.92 * Math.sqrt(Math.max(0, 1 - k * k)) - m, a = R0(H * 0.5 - h), b = R0(H * 0.5 + h * 0.94); if (a > 0) dc.fillRect(x, 0, 1, Math.min(a, H)); if (b < H) dc.fillRect(x, Math.max(0, b), 1, H); } });
  };

  // ---------- 매장 바깥(world.js). 카메라가 앞으로만 가고, 화면을 뒤에서 미리 찍어 둔다 ----------
  // C: 0 멀리, C[1] 월이가 반쯤 갔을 때, C[2] 짜증낼 때부터 문 앞, C[3] 주인공이 문 앞, C[4] 문 열림, C[5] 문 안으로
  const C = [0, 28, 42, 96, 118, 150], LAST = C[5], { DW, DH } = window.WORLD; let shots = [], worker = null, job = 0, facPix = null;
  const keys = () => {
    const sA = Math.max(1, W / 384), sD = tall ? Math.min(3, W / 60) : clamp(H / 72, 1.7, 3.2), sE = Math.max(W / (2 * DW), H / DH) * 1.06;
    return tall ? [[sA, H * 0.50], [1.25, H * 0.53], [1.6, H * 0.585], [sD, H * 0.52 + DH * 0.5 * sD], [sD, H * 0.52 + DH * 0.5 * sD], [sE, H * 0.5 + DH * 0.5 * sE]]
      : [[sA, Math.max(H * 0.635, 98 * sA + 13)], [1.3, H * 0.52], [1.7, H * 0.60], [sD, H * 0.52 + DH * 0.5 * sD], [sD, H * 0.52 + DH * 0.5 * sD], [sE, H * 0.5 + DH * 0.5 * sE]];
  };
  const cam = (i) => {
    const K = keys(); let n = 0; while (n < 4 && i > C[n + 1]) n++; const u = clamp((i - C[n]) / (C[n + 1] - C[n])), e = n === 2 ? mix(u, ease(u), 0.6) : n === 4 ? Math.pow(u, 1.15) : ease(u), a = K[n], b = K[n + 1], s = Math.exp(mix(Math.log(a[0]), Math.log(b[0]), e)), q = b[0] === a[0] ? u : (s - a[0]) / (b[0] - a[0]);
    const step = n === 2 ? Math.abs(Math.sin(u * Math.PI * 6)) * 2.4 : n === 4 ? Math.abs(Math.sin(u * Math.PI * 3)) * 2 : 0; return { s, by: R0(mix(a[1], b[1], q) - step), open: n < 3 ? 0 : n === 3 ? ease(u) : 1 };
  };
  const keep = (i, a) => { const [c, x] = cv(W, H); x.putImageData(new ImageData(a, W, H), 0, 0); shots[i] = c; };
  const plan = () => {
    if (!facPix) { const f = I.fac, [, x] = cv(f.width, f.height); x.drawImage(f, 0, 0); facPix = x.getImageData(0, 0, f.width, f.height); window.WORLD.set(facPix.data, f.width, f.height); }
    shots = []; const me = ++job; if (worker) worker.terminate(); worker = null; let n = 0; const msg = (i) => ({ id: i, W, H, cx: R0(W / 2), ...cam(i) });
    const start = (w) => { worker = w; w.onmessage = (e) => { if (me !== job) return; keep(e.data.id, new Uint8ClampedArray(e.data.buf)); if (n <= LAST) w.postMessage(msg(n++)); else { w.terminate(); worker = null; } }; w.onerror = () => { worker = null; }; const p = facPix.data.slice().buffer; w.postMessage({ pix: p, w: facPix.width, h: facPix.height }, [p]); w.postMessage(msg(n++)); };
    try { start(new Worker(V + 'world.js')); } catch (e) { fetch(V + 'world.js').then((r) => r.text()).then((s) => me === job && start(new Worker(URL.createObjectURL(new Blob([s], { type: 'text/javascript' }))))).catch(() => {}); }
  };
  const shot = (i) => { if (!shots[i]) { const a = new Uint8ClampedArray(W * H * 4), c = cam(i); window.WORLD(a, W, H, c.s, R0(W / 2), c.by, c.open); keep(i, a); } return shots[i]; };
  // 월이: x, y는 문 앞에서 잰 거리, g는 그 자리에서의 크기
  const wolAt = (o, c) => { const f = clamp(c.s * o.g, 0.18, 3), X = R0(W / 2) + o.x * c.s + (o.dx || 0), Y = c.by + o.y * c.s; return { f, X, Y, y: Y - (PH + (o.hop || 0) * 1.67) * f }; };
  const DRIFT = { snow: ['#F4F8FF', '#B9C8EC', 15, 4], petal: ['#FFD3E0', '#F19DBA', 11, 9], leaf: ['#F2A53A', '#D2691E', 13, 9], fly: ['#F6F2A0', '#A8C66A', 0, 0] };
  const yard = (i, o, t) => {
    const c = cam(i), cx = R0(W / 2); skyAt(clamp(20 + (H * 0.63 - c.by) * 0.2, 0, 40), t);
    if (c.open > 0) { dc.save(); dc.beginPath(); dc.rect(cx - Math.ceil((DW + 1) * c.s), c.by - Math.ceil((DH + 1) * c.s), Math.ceil((DW + 1) * 2 * c.s), Math.ceil((DH + 2) * c.s)); dc.clip(); paintRoom({ a: NOW, duck: 96, t }); blitRoom(191 - W / 2, camY()); const g = 0.62 * (1 - seg(i, C[4], C[4] + 22)); if (g > 0) { dc.globalCompositeOperation = 'multiply'; dc.fillStyle = `rgba(255,178,84,${g.toFixed(3)})`; dc.fillRect(0, 0, W, H); } dc.restore(); }     // 밖에서 볼 때는 창문과 같은 노란 불빛, 들어가면서 원래 색
    dc.drawImage(shot(i), 0, 0); const w = o && wolAt(o, c); if (!o) hidePup();
    if (o && !o.inn) { dc.fillStyle = 'rgba(22,8,30,.40)'; for (let j = -2; j <= 2; j++) { const q = R0(35 * w.f * Math.sqrt(1 - j * j / 7)); dc.fillRect(R0(w.X) - q, R0(w.Y - 5 * w.f + j * w.f * 1.5), q * 2, Math.max(1, R0(w.f * 1.67))); } }
    const F = DRIFT[MONTHS[NOW].fx]; if (!still) for (let n = 0; n < (F[2] ? 54 : 16); n++) {                       // 그달의 눈, 꽃잎, 잎, 반딧불
      const h1 = hash(n, 5), h2 = hash(n, 6), a = Math.sin(t * (0.9 + h2) + n * 2); if (!F[2] && a < 0.1) continue; const x = R0((h1 * W * 1.2 + t * F[3] * (0.5 + h2) + Math.sin(t * 0.8 + n) * 5) % (W * 1.2) - W * 0.1), y = R0(F[2] ? (h2 * H * 1.3 + t * F[2] * (0.6 + h1)) % (H * 1.1) : c.by - 50 + h2 * 90 + Math.cos(t * 0.7 + n * 3) * 5);
      if (c.s < 4 || Math.abs(x - cx) > DW * c.s) { dc.fillStyle = n % 3 ? F[0] : F[1]; dc.fillRect(x, y, n % 4 || !F[2] ? 1 : 2, n % 4 || !F[2] ? 1 : 2); }
    }
    if (!o) return; showPup(o, w, t); const l = (cx - DW * c.s) * S, r = (cx + DW * c.s) * S;                       // 문 안으로 들어가면 문틈으로만 보인다
    pups.style.clipPath = o.inn ? `inset(${((c.by - DH * c.s) * S).toFixed(1)}px calc(100% - ${r.toFixed(1)}px) calc(100% - ${(c.by * S).toFixed(1)}px) ${l.toFixed(1)}px)` : st.lid >= 0.99 ? '' : st.lid <= 0.01 ? 'inset(50%)' : `ellipse(${(W * 0.62 * S).toFixed(1)}px ${Math.max(0, st.lid * H * 0.92 * S - 4 * S).toFixed(1)}px at ${(W / 2 * S).toFixed(1)}px ${(H / 2 * S).toFixed(1)}px)`;
  };

  // ---------- 카페 안: 384×256 점. 영업 중에는 원래 그림 그대로 밝게 ----------
  const RW = 384, RH = 256, [rc, rx] = cv(RW, RH), [rm, rmx] = cv(RW, RH), M1 = new Float32Array(RW * RH), PANE = new Uint8Array(RW * RH), WOL = new Uint8Array(RW * RH);
  const inPane = (x, y) => ((x >= 11 && x < 46) || (x >= 51 && x < 85)) && ((y >= 51 && y < 88) || (y >= 93 && y < 124));
  const buildLight = () => { const [, wx] = cv(RW, 176); wx.drawImage(I.wol, 138, 85); const a = wx.getImageData(0, 0, RW, 176).data; for (let i = 0; i < RW * 176; i++) WOL[i] = a[i * 4 + 3] ? 1 : 0; for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const i = y * RW + x; PANE[i] = inPane(x, y) ? 1 : 0; const f = (cx) => Math.pow(clamp(1 - Math.hypot(x - cx, (y - 70) * 0.86) / 340), 3.6), a = f(134), b = f(249.5); M1[i] = a / (a + b + 1e-4); } };
  const MONTHS = [
    { m: 1, name: '겨울', fx: 'snow' }, { m: 2, name: '설날', fx: 'snow' }, { m: 4, name: '봄', fx: 'petal' }, { m: 5, name: '가정의 달', fx: 'petal' },
    { m: 7, name: '여름', fx: 'fly' }, { m: 8, name: '여름 휴가', fx: 'fly' }, { m: 9, name: '추석', fx: 'leaf' }, { m: 11, name: '가을', fx: 'leaf' },
    { m: 11, name: '수능 응원', fx: 'leaf' }, { m: 12, name: '크리스마스', fx: 'snow' }];
  const now = new Date().getMonth() + 1, NOW = MONTHS.reduce((b, v, i) => { const d = Math.min(Math.abs(v.m - now), 12 - Math.abs(v.m - now)); return d < b.d ? { d, i } : b; }, { d: 99, i: 9 }).i;
  const FX = { snow: ['#FFFFFF', 9, 3], petal: ['#F7B6C2', 6, 7], leaf: ['#E79A4A', 7, 8], fly: ['#F4DE9C', 0, 0] };
  let clean = true; const RP = {}, roomPic = (i, day) => {                             // 창밖만 저녁으로. 달을 넘길 때는 낮 그대로 둔다
    const A = I['m' + i]; if (!A) return i === NOW ? null : roomPic(NOW, day); const id = i + (day ? 'd' : ''); if (RP[id]) return RP[id]; const [c, x] = cv(RW, RH); x.drawImage(A, 0, 0); const im = x.getImageData(0, 0, RW, RH), d = im.data;
    if (!day) { for (let k = 0; k < PANE.length; k++) if (PANE[k]) { const j = k * 4; d[j] = d[j] * 0.44 + 8; d[j + 1] = d[j + 1] * 0.56 + 14; d[j + 2] = d[j + 2] * 0.82 + 36; } x.putImageData(im, 0, 0); } c.px = d; return (RP[id] = c);
  };
  const paintRoom = (o) => {
    const A = roomPic(o.a, o.day); if (!A) return false; rx.drawImage(A, 0, 0);
    if (!(o.duck >= 96)) rx.drawImage(o.blink ? I.wolb : I.wol, 138, 85 + (o.bob | 0) + R0(o.duck || 0));
    const f = FX[MONTHS[o.a].fx], t = o.t || 0; rx.fillStyle = f[0];
    for (let n = 0; n < 22; n++) { const h1 = hash(n, 3), h2 = hash(n, 9), x = Math.floor(11 + ((h1 * 74 + t * f[2] * (0.6 + h2) + Math.sin(t + n) * 2) % 74)), y = Math.floor(51 + ((h2 * 73 + t * f[1] * (0.6 + h1)) % 73)); if (inPane(x, y) && (f[1] || Math.sin(t * 1.6 + n * 2) > 0.3)) rx.fillRect(x, y, 1, 1); }
    rx.drawImage(I.counter, 0, 0, 384, 80, 0, 176, 384, 80); clean = !o.cups; if (o.cups) { rmx.drawImage(rc, 0, 0); cups(o.cups, t); }
    const l1 = o.l1 ?? 1, l2 = o.l2 ?? 1, mo = o.moon ?? 1; if (l1 < 1 || l2 < 1 || mo < 1) {      // 불을 끌 때만 빛을 계산한다
      const id = rx.getImageData(0, 0, RW, RH), d = id.data, a = 0.10 + 0.12 * mo;
      for (let y = 0, i = 0; y < RH; y++) for (let x = 0; x < RW; x++, i++) { if (o.lit && WOL[i]) continue; const j = i * 4; if (PANE[i]) { const q = 0.5 + 0.5 * mo; d[j] *= q; d[j + 1] *= q; d[j + 2] *= q; continue; } let L = M1[i] * l1 + (1 - M1[i]) * l2; L = clamp(Math.floor(L * 8 + bay(x, y) * 0.8 + 0.5) / 8); d[j] *= mix(a, 1, L); d[j + 1] *= mix(a * 1.2, 1, L); d[j + 2] *= mix(a * 2.1, 1, L); }
      rx.putImageData(id, 0, 0);
    }
    return true;
  };
  // 색 잔: 큰 잔 둘 사이에 진한 샷 한 잔. 큰 잔의 높이는 화면에서 차지하는 넓이(20 대 26)를 따른다
  const LIQ = [{ lo: [18, 27, 70], hi: [54, 78, 160], st: '#24357A', v: 0.73 }, { lo: [30, 54, 186], hi: [92, 126, 255], st: '#2B4AC8', v: 0.9 }, { lo: [226, 204, 178], hi: [255, 248, 236], st: '#F2E4D5', v: 0.95 }];
  const GLASS = [[-1, 60, 86], [0, 34, 42], [1, 60, 86]].map(([i, w, h]) => ({ i, w, h })), gap = () => tall ? 54 : 80;
  const glasses = (f) => GLASS.map((o, n) => ({ x: 191 + o.i * gap(), w: tall ? R0(o.w * 0.74) : o.w, h: tall ? R0(o.h * 0.78) : o.h, f: 1, ...(f ? f(n) : {}) }));
  const BASE = 178, cups = (list, t) => list.forEach((g, i) => {
    if (g.x > RW + 40 || g.x < -40) return; const w = g.w, h = g.h, x = R0(g.x), base = BASE, top = base - h, q = LIQ[i], f = clamp(g.f), ly = base - 4 - R0((h - 10) * q.v * f), x0 = Math.max(0, x - (w >> 1) - 1), x1 = Math.min(RW - 1, x + (w >> 1) + 1); if (x1 <= x0) return;
    rx.fillStyle = 'rgba(70,34,16,.34)'; rx.fillRect(x - (w >> 1) + 5, base, w - 6, 2);
    if (f > 0 && f < 1) { const sw = i === 1 ? 2 : 4, ed = `rgb(${q.lo.map((v) => v * 0.78 | 0)})`; for (let y = 0; y < ly; y++) { const X = x - (sw >> 1) + (Math.sin(y * 0.22 + t * 9) > 0.86 ? 1 : 0); rx.fillStyle = ed; rx.fillRect(X - 1, y, sw + 2, 1); rx.fillStyle = q.st; rx.fillRect(X, y, sw, 1); } }
    const id = rx.getImageData(x0, top, x1 - x0 + 1, h), d = id.data, W2 = x1 - x0 + 1;
    for (let y = top; y < base; y++) { const k = R0((y - top) / h * w * 0.10), l = x - (w >> 1) + k, r = x + (w >> 1) - k; for (let u = Math.max(l, x0); u <= Math.min(r, x1); u++) {
      const j = ((y - top) * W2 + u - x0) * 4; if (u < l + 2 || u > r - 2 || y >= base - 3 || y < top + 2) { d[j] = 22; d[j + 1] = 18; d[j + 2] = 34; continue; }
      const z = (u - l) / (r - l), hl = (Math.abs(z - 0.16) < 0.045 && y - top > 5 && y - top < h - 9) || (Math.abs(z - 0.86) < 0.025 && y - top > 8 && y - top < h * 0.6); let R, G, B;
      if (f > 0 && y >= ly) { const m = clamp(0.40 + 0.42 * Math.exp(-Math.pow((z - 0.30) / 0.16, 2)) - 0.22 * z + bay(u, y) * 0.30); R = mix(q.lo[0], q.hi[0], m); G = mix(q.lo[1], q.hi[1], m); B = mix(q.lo[2], q.hi[2], m); if (y < ly + 2) { R = q.hi[0] * 0.55 + 115; G = q.hi[1] * 0.55 + 115; B = q.hi[2] * 0.55 + 115; } } else { R = d[j] * 0.66 + 80; G = d[j + 1] * 0.66 + 83; B = d[j + 2] * 0.66 + 87; }
      if (hl) { R = R * 0.45 + 140; G = G * 0.45 + 140; B = B * 0.45 + 140; } d[j] = R; d[j + 1] = G; d[j + 2] = B;
    } }
    rx.putImageData(id, x0, top);
    if (f > 0 && f < 1) { rx.fillStyle = `rgb(${q.hi})`; for (let n = 0; n < 5; n++) { const a = hash(n, Math.floor(t * 12)); rx.fillRect(R0(x + (a - 0.5) * w * 0.5), ly - 1 - Math.floor(hash(n + 9, Math.floor(t * 12)) * 5), 1, 1); } }
  });
  const room = { x: 0, y: 0 }; let first = true, busy = false;
  const camY = () => H >= 256 ? 0 : clamp(R0(Math.max(122 - H * 0.5, 209 - H)), 0, Math.min(56, 256 - H));
  const roomTo = (x, y, dt) => { if (first) { room.x = x; room.y = y; first = false; } const f = still ? 1 : 1 - Math.pow(0.002, dt); room.x += (x - room.x) * f; room.y += (y - room.y) * f; if (Math.abs(x - room.x) > 0.5 || Math.abs(y - room.y) > 0.5) busy = true; };
  const blitRoom = (cx, cy) => {                                     // 옆으로 모자라는 자리는 같은 카페를 접어 이어 붙인다
    const x = -R0(cx), y = -R0(cy), sd = clean ? rc : rm; dc.fillStyle = '#141627'; dc.fillRect(0, 0, W, H);
    if (x > 0) { dc.save(); dc.translate(x + 6, y); dc.scale(-1, 1); dc.drawImage(sd, 0, 0); dc.restore(); dc.drawImage(rc, 3, 0, 381, 256, x + 3, y, 381, 256); } else dc.drawImage(rc, x, y);
    if (x + 384 < W) { dc.save(); dc.translate(x + 767, y); dc.scale(-1, 1); dc.drawImage(sd, 0, 0); dc.restore(); }
    if (y + 250 < H) for (let k = x > 0 ? x - 384 : x; k < W; k += 384) dc.drawImage(rc, 0, 244, 384, 1, k, y + 245, 384, H - y - 245);
  };
  const idle = (t) => ({ blink: !still && (t % 4.3) > 4.14, bob: !still && (t % 2.4) > 1.2 ? 1 : 0, t });
  const showRoom = (o) => { if (paintRoom({ a: NOW, ...o })) { blitRoom(room.x, room.y); bubble(o.duck || 0); } };

  // ---------- 카운터에 올려 보여 주는 것들: 사진 카드, 모니터, 폰 ----------
  // x: 화면에서의 가운데(점), base: 바닥 줄(점)
  const stand = (kind, x, base, w, h) => {
    x = R0(x); const L = x - (w >> 1), T = base - (kind === 'card' ? 7 : kind === 'mon' ? 17 : 6) - h - 4, F = (c, a, b, m, n) => { dc.fillStyle = c; dc.fillRect(a, b, m, n); };
    if (L > W + 8 || L + w < -8) return null;
    F('rgba(70,34,16,.34)', L - 2, base, w + 10, 2);
    if (kind === 'card') { [[L + 8], [L + w - 20]].forEach(([a]) => { F('#2A1810', a - 1, base - 6, 14, 6); F('#B8733E', a, base - 5, 12, 4); F('#D98F52', a, base - 5, 12, 1); }); F('#161222', L - 5, T - 5, w + 10, h + 10); F('#FFF9EC', L - 4, T - 4, w + 8, h + 8); F('#E6D8BC', L - 4, T + h + 3, w + 8, 1); }
    else if (kind === 'mon') { F('#161222', x - 9, base - 15, 18, 14); F('#3A4470', x - 8, base - 15, 16, 13); F('#161222', x - 27, base - 5, 54, 5); F('#4A568C', x - 26, base - 4, 52, 2); F('#161222', L - 6, T - 6, w + 12, h + 13); F('#2A3360', L - 5, T - 5, w + 10, h + 11); F('#5A68A6', L - 5, T - 5, w + 10, 1); F('#F2C871', x - 1, T + h + 2, 2, 1); }
    else { F('#2A1810', x - 15, base - 5, 30, 5); F('#B8733E', x - 14, base - 4, 28, 3); F('#161222', L - 4, T - 6, w + 8, h + 12); F('#161222', L - 5, T - 5, w + 10, h + 10); F('#2A3360', L - 4, T - 5, w + 8, h + 10); F('#5A68A6', x - 5, T - 3, 10, 1); }
    F('#10183A', L, T, w, h); return { x: L, y: T, w, h };
  };
  const pics = Object.fromEntries($$('[data-k]').map((e) => [e.dataset.k, e])), tagsOf = Object.fromEntries($$('[data-t]').map((e) => [e.dataset.t, e]));
  // 실사(DOM)를 점 좌표에 맞춰 놓는다
  const putPic = (id, r, base, a) => {
    const el = pics[id], tg = tagsOf[id]; if (!r) { el.style.visibility = 'hidden'; if (tg) { tg.style.opacity = 0; tg.style.visibility = 'hidden'; } return; }
    el.style.visibility = 'visible'; el.style.transform = `translate3d(${r.x * S}px,${r.y * S}px,0)`; const w = r.w * S + 'px', h = r.h * S + 'px'; if (el.style.width !== w || el.style.height !== h) { el.style.width = w; el.style.height = h; if (el.classList.contains('roll')) reroll(el); }
    if (tg) { tg.style.left = clamp((r.x + r.w / 2) * S, tg.offsetWidth / 2 + 12, innerWidth - tg.offsetWidth / 2 - 12) + 'px'; tg.style.top = Math.min((base + (tall ? 12 : 10)) * S, innerHeight - tg.offsetHeight - 10) + 'px'; tg.style.opacity = a; tg.style.visibility = a ? 'visible' : 'hidden'; }
  };
  const rolls = new Map(), reroll = (el) => { const im = $('img', el), old = rolls.get(el); if (old) old.cancel(); rolls.delete(el); if (still) return; const go = () => { const d = im.offsetHeight - el.clientHeight; if (d < 10) return; const a = im.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(0)', offset: 0.05 }, { transform: `translateY(${-d}px)`, offset: 0.95 }, { transform: `translateY(${-d}px)` }], { duration: Math.max(12000, d / 0.085), iterations: Infinity, direction: 'alternate' }); rolls.set(el, a); }; im.complete && im.naturalHeight ? go() : im.addEventListener('load', go, { once: true }); };

  // ---------- 달마다의 카페 하나가 점 하나 ----------
  const mos = { px: null, w: 0, h: 0, full: null, th: {} };
  const buildMosaic = () => {
    if (mos.full) return true; if (!MONTHS.every((_, i) => I['m' + i]) || !I.woln) return false;
    mos.full = [0, 1].map((on) => MONTHS.map((_, i) => { paintRoom({ a: i, day: on, l1: on, l2: on, moon: on ? 1 : 0.5, t: i }); const [c, x] = cv(RW, RH); x.drawImage(rc, 0, 0); return c; }));
    const w = I.woln.width, h = I.woln.height, [, x] = cv(w, h); x.drawImage(I.woln, 0, 0); mos.px = x.getImageData(0, 0, w, h).data; mos.w = w; mos.h = h; return true;
  };
  const thumb = (on, m, w, h) => {                                    // 카페 한 장을 w×h 점으로 줄인 것
    const id = [on, m, w, h].join(); if (mos.th[id]) return mos.th[id]; const [c, x] = cv(w, h); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; const r = w / h, sw = Math.min(W, 384, r * 216), sh = sw / r; x.drawImage(mos.full[on][m], 191 - sw / 2, clamp(132 - sh / 2, 0, 256 - sh), sw, sh, 0, 0, w, h);
    if (w > 20) { x.strokeStyle = '#161222'; x.strokeRect(0.5, 0.5, w - 1, h - 1); } return (mos.th[id] = c);
  };
  const STEP = [1, 0.8, 0.64, 0.5, 0.4, 0.32, 0.25, 0.2, 0.16, 0.12];
  const mosaicRect = (r, lastM) => {                                  // 가운데 한 장이 지금 보던 카페. 물러나면 옆에 다른 달이 보인다
    const w = Math.max(8, R0(W * r)), h = Math.max(6, R0(Math.min(H, 256) * r)), nx0 = Math.ceil((W / w - 1) / 2) + 1, ny0 = Math.ceil((H / h - 1) / 2) + 1, X0 = R0((W - w) / 2), Y0 = R0((H - h) / 2); dc.fillStyle = '#0A1230'; dc.fillRect(0, 0, W, H);
    for (let j = -ny0; j <= ny0; j++) for (let i = -nx0; i <= nx0; i++) { const m = i || j ? Math.floor(hash(i + 50, j + 50) * 10) : lastM, on = i || j ? (hash(i + 9, j + 77) > 0.2 ? 1 : 0) : 1; dc.drawImage(thumb(on, m, w, h), X0 + i * w, Y0 + j * h); }
  };
  const mosaic = (size, t, ox, oy) => {
    const { w: mw, h: mh, px } = mos; ox = R0(ox ?? W / 2 - mw * size / 2); oy = R0(oy ?? H / 2 - mh * size / 2 + (size <= 7 ? -H * 0.05 : 0)); dc.fillStyle = '#0A1230'; dc.fillRect(0, 0, W, H);
    const x0 = Math.floor(-ox / size), x1 = Math.ceil((W - ox) / size), y0 = Math.floor(-oy / size), y1 = Math.ceil((H - oy) / size), tint = size > 20 ? 0.34 : size > 14 ? 0.52 : size > 9 ? 0.7 : size > 7 ? 0.82 : 0.96;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const inn = x >= 0 && y >= 0 && x < mw && y < mh, i = (y * mw + x) * 4, a = inn && px[i + 3] > 0, r = a ? px[i] : 0, g = a ? px[i + 1] : 0, b = a ? px[i + 2] : 0, on = a && (r + g + b) / 3 > 70 ? 1 : 0, m = Math.floor(hash(x + 7, y + 3) * 10), X = ox + x * size, Y = oy + y * size;
      if (size > 7) dc.drawImage(thumb(on, m, size, size), X, Y);
      if (a) { const n = size <= 7 && size > 2 ? 0.93 + hash(x, y) * 0.1 + 0.04 * Math.sin(t * 2 + hash(y, x) * 6.28) : 1; dc.globalAlpha = size === 2 ? 1 : tint; dc.fillStyle = `rgb(${Math.min(255, r * n) | 0},${Math.min(255, g * n) | 0},${Math.min(255, b * n) | 0})`; dc.fillRect(X, Y, size, size); dc.globalAlpha = 1; }
      else if (size <= 7) { const s = hash(x * 3, y * 5); if (s > (size < 3 ? 0.985 : 0.95)) { dc.fillStyle = Math.sin(t * 1.4 + s * 90) > 0 ? '#F4DE9C' : '#3A4A7E'; dc.fillRect(X, Y, 1, 1); } }
    }
  };

  // ---------- 끝: 손과 앞발이 만났다가 떨어지고, 그 사이에 입자가 모여 잔이 된다 ----------
  const halo = {}, glow = (R) => halo[R] || (halo[R] = (() => { const [c, x] = cv(R * 2, R * 2), C = ['#1A2654', '#2E3A66', '#5A5458', '#96733F', '#D2A050']; for (let y = 0; y < R * 2; y++) for (let u = 0; u < R * 2; u++) { const d = Math.hypot(u - R, (y - R) * 1.08) / R; if (d < 1) { const v = Math.floor(Math.pow(1 - d, 1.35) * 5.2 + bay(u, y) * 0.95 - 0.15); if (v > 0) { x.fillStyle = C[Math.min(4, v - 1)]; x.fillRect(u, y, 1, 1); } } } return c; })());
  let cupD = null; const cupData = (c) => { if (cupD && cupD.c === c) return cupD; const [, x] = cv(c.width, c.height); x.drawImage(c, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, L = []; for (let y = 0; y < c.height; y++) for (let u = 0; u < c.width; u++) { const i = (y * c.width + u) * 4; if (d[i + 3]) L.push([u, y, d[i], d[i + 1], d[i + 2], hash(u * 7, y * 5), hash(y, u) * 6.283, hash(u, y + 40)]); } return (cupD = { c, L }); };
  const hands = (p, t) => {
    const small = tall, low = tall || H < 172, cup = low ? I.cup : I.cupl, cx = R0(W / 2), cy = R0(H * (small ? 0.50 : low ? 0.52 : H < 200 ? 0.53 : 0.55)); skyAt(20, t); dc.fillStyle = `rgba(6,10,28,${mix(0.94, 0.60, R0(seg(p, 0, 0.10) * 6) / 6)})`; dc.fillRect(0, 0, W, H);
    const hd = small ? I.hands : I.hand, hw = hd.width, tipy = small ? 39 : 87, pw = small ? I.paws : I.paw, py = small ? 34 : 80, cw = cup.width, ch = cup.height, bx0 = low ? 34 : 51, by0 = low ? 9 : 12, GL = small ? 32 : low ? 45 : 61, GR = small ? 27 : low ? 37 : 52;
    const come = ease(seg(p, 0.02, 0.27)), go = ease(seg(p, 0.36, 0.60)), far = mix(W / 2 + 6, 1, come), g = R0(mix(far, GL, go)), g2 = R0(mix(far, GR, go)), hit = seg(p, 0.26, 0.30) * (1 - seg(p, 0.34, 0.48)), rv = seg(p, 0.36, 0.72);
    const X0 = cx + 1 - bx0, Y0 = cy - (ch >> 1), warm = seg(p, 0.60, 0.80);
    if (warm > 0) { const R = low ? 44 : 84; dc.globalAlpha = R0(warm * 6) / 6 * 0.9; dc.drawImage(glow(R), cx - R, Y0 + by0 - R); dc.globalAlpha = 1; }
    if (hit > 0) { const R = small ? 26 : 50; dc.globalAlpha = R0(hit * 5) / 5; dc.drawImage(glow(R), cx - R, cy - R); dc.globalAlpha = 1; }
    dc.drawImage(hd, cx - hw - g, cy - tipy); dc.drawImage(pw, cx + g2 - (small ? 3 : 6), cy - py);
    if (hit > 0.05 && rv < 0.05) for (let n = 0; n < 26; n++) { const a = hash(n, 3) * 6.283, r = (4 + hash(n, 4) * (small ? 16 : 30)) * (0.4 + hit * 0.6) + Math.sin(t * 5 + n) * 1.4; dc.fillStyle = n % 3 ? '#F4DE9C' : '#8FB0FF'; dc.fillRect(R0(cx + Math.cos(a) * r), R0(cy + Math.sin(a) * r * 0.8), 1, 1); }
    if (rv >= 1) dc.drawImage(cup, X0, Y0);
    else if (rv > 0) for (const [u, v, r, gr, b, h, a, h2] of cupData(cup).L) {      // 닿은 자리에서 튀어 나와 한 바퀴 돌며 잔으로 모인다
      const q = clamp((rv - h * 0.42) / 0.58); if (q <= 0) continue; const e = ease(q), R = Math.sin(Math.PI * Math.pow(q, 0.7)) * (small ? 14 + h2 * 34 : 26 + h2 * 66), an = a + e * 2.4; dc.fillStyle = `rgb(${r},${gr},${b})`; dc.fillRect(R0(mix(cx, X0 + u, e) + Math.cos(an) * R), R0(mix(cy, Y0 + v, e) + Math.sin(an) * R * 0.72), 1, 1); }
    if (warm > 0) { const sx0 = X0 + bx0, sy0 = Y0 + by0 - 2, up = low ? 26 : 40, n = 6 + Math.floor(warm * (low ? 14 : 30)); for (let i = 0; i < n; i++) { const h1 = hash(i, 5), h2 = hash(i, 6), f = ((h1 + (still ? 0 : t * (0.09 + h2 * 0.09))) % 1), x = R0(sx0 + (h2 - 0.5) * (low ? 20 : 40) * (0.6 + f * 0.6) + (still ? 0 : Math.sin(t * 1.6 + i + f * 5) * 3)), y = R0(sy0 - f * up); dc.globalAlpha = f > 0.66 ? 0.32 : 0.72; dc.fillStyle = i % 3 ? '#E9E2D2' : '#F4DE9C'; dc.fillRect(x, y, 1, i % 3 ? 2 : 1); } dc.globalAlpha = 1; }
    root.style.setProperty('--touch', seg(p, 0.70, 0.78).toFixed(3)); root.style.setProperty('--end', seg(p, 0.82, 0.92).toFixed(3));
  };

  // ==================== 앞부분: 자동재생 ====================
  let mode = 'film', ff = false, tasks = []; const st = { scene: 'cover', jx: 0, jy: 0 }, box = $('#box'), boxT = $('#box p'), yell = $('#shout'), at = (i, x, Y, h) => { const c = cam(C[i]), z = h * H / 102 * S * D, n = R0(z); return { x: x * W / c.s, y: (Y * H - c.by) / c.s, g: (Math.abs(n / z - 1) < 0.1 ? n : z) / (S * D) / c.s }; },
    START = () => tall ? at(0, -0.20, 0.875, 0.30) : at(0, -0.222, 0.965, 0.56), HALF = () => tall ? at(1, -0.10, 0.715, 0.215) : at(1, -0.085, 0.645, 0.345), DOOR = () => tall ? at(2, 0, 0.605, 0.18) : at(2, 0, 0.635, 0.305);
  const run = (ms, f, tag) => new Promise((res) => tasks.push({ ms, f, res, tag, t0: 0 }));
  const tick = (n) => { for (const k of [...tasks]) { k.t0 = k.t0 || n; const p = ff || k.cut ? 1 : clamp((n - k.t0) / k.ms); if (k.f) k.f(p); if (p >= 1) { tasks.splice(tasks.indexOf(k), 1); k.res(); } } };
  const say2 = async (s) => { if (ff) return; box.classList.remove('done'); box.classList.add('on'); boxT.textContent = ''; await run(s.length * 60, (p) => { boxT.textContent = s.slice(0, Math.ceil(p * s.length)); }, 'say'); box.classList.add('done'); await run(820 + s.length * 45, null, 'say'); };
  const hush = () => box.classList.remove('on');
  const shout = async (id, ms, cls = '', at) => {                    // 글자도 화면과 같은 점 크기로 찍은 그림이다
    if (ff) return; const im = I[id]; yell.width = im.width; yell.height = im.height; yell.getContext('2d').drawImage(im, 0, 0); yell.style.width = R0(im.width * S * (cls === 'mad' ? Math.min(1, H / 200) : 1)) + 'px'; yell.className = ''; void yell.offsetWidth; yell.className = 'on ' + cls; yell.style.left = at ? at[0] + 'px' : ''; yell.style.top = at ? at[1] + 'px' : '';
    await run(ms, (p) => { const a = cls === 'sm' ? 0 : (1 - p) * 3, on = p < 1 && a > 0.4; st.jx = on ? R0((Math.random() - 0.5) * a) * S : 0; st.jy = on ? R0((Math.random() - 0.5) * a) * S : 0; dot.style.transform = on ? `translate(${st.jx}px,${st.jy}px)` : ''; }); yell.className = '';
  };
  const blink = async () => { await run(420, (p) => { st.lid = ease(p) * 0.36; }); await run(240, (p) => { st.lid = 0.36 - p * 0.30; }); await run(760, (p) => { st.lid = 0.06 + ease(p) * 0.94; }); };
  const walk = async (to, ms) => { const f = { ...st.wol }; await run(ms, (p) => { Object.assign(st.wol, { x: mix(f.x, to.x, p), y: mix(f.y, to.y, p), g: Math.exp(mix(Math.log(f.g), Math.log(to.g), p)), k: Math.floor(p * ms / 150) % 2 ? 'walk1' : 'walk2', hop: Math.abs(Math.sin(p * ms / 150 * Math.PI / 2)) * 4 }); }); st.wol.hop = 0; };
  const headAt = () => { const w = wolAt(st.wol, cam(st.fi)); return [w.X * S, (w.y - 7 * w.f) * S]; };
  const play = async () => {
    if (st.scene !== 'cover' || !ready) return; if (still) return openPage(); reset(); body.dataset.film = 'on'; prepBurst(); st.scene = 'burst'; st.p = 0;
    await run(3400, (p) => { st.p = p; }); oil.style.transform = ''; st.scene = 'fall'; st.p = 0; await run(600); await run(1500, (p) => { st.p = p; });
    st.scene = 'sky'; st.lid = 0; st.star = -1; await run(420); await blink(); await run(260);
    await say2('여기가 어디지?'); hush(); await run(320);
    await run(780, (p) => { st.star = p; }); st.star = -1; await run(200);
    await shout('woof', 1150); await run(240);
    await say2('뭔 소리지?'); hush(); await run(160); await run(340, (p) => { st.lid = 1 - ease(p); });
    st.scene = 'yard'; st.fi = 0; st.wol = { ...START(), k: 'sit' }; await run(420); await run(760, (p) => { st.lid = ease(p); }); await run(380);
    for (let i = 0; i < 2 && !ff; i++) { st.wol.k = 'bark'; st.wol.hop = 4; shout('woof3', 380, 'sm', headAt()); await run(380); st.wol.k = 'sit'; st.wol.hop = 0; await run(190); }
    await run(180); run(1700, (p) => { st.fi = R0(p * C[1]); }); await walk(HALF(), 1700); st.wol.k = 'stand'; await run(420);
    await say2('따라오라는 건가?'); hush(); st.wol.k = 'angry'; st.wol.mad = true; await run(300, (p) => { st.fi = C[1] + R0(p * (C[2] - C[1])); }); await run(160);
    const sh = run(1250, (p) => { st.wol.dx = p < 1 ? (Math.floor(p * 24) % 2 ? 1 : -1) : 0; st.wol.hop = p < 1 ? Math.abs(Math.sin(p * 14)) * 3 : 0; }); await shout('woof2', 1250, 'mad'); await sh; await run(200);
    st.wol.mad = false; await walk(DOOR(), 1300); st.wol.k = 'sit'; await run(420);
    await say2('어쩔 수 없지.'); hush(); await run(220);
    await run(3000, (p) => { st.fi = C[2] + R0(p * (C[3] - C[2])); }); await run(260); await run(950, (p) => { st.fi = C[3] + Math.ceil(p * (C[4] - C[3])); }); await run(160);
    const d0 = { ...st.wol }; await run(1000, (p) => { Object.assign(st.wol, { k: Math.floor(p * 7) % 2 ? 'walk1' : 'walk2', inn: p > 0.36, x: p > 0.42 ? mix(0, DW * 2.1, (p - 0.42) / 0.58) : 0, y: mix(d0.y, -1.2, seg(p, 0, 0.40)), g: d0.g * mix(1, 0.86, p) }); }); st.wol = null;
    await run(1500, (p) => { st.fi = C[4] + Math.ceil(p * (C[5] - C[4])); }); openPage();
  };
  const drawFilm = (t) => {
    const s = st.scene, h = hero(); if (s !== 'yard') hidePup(); if (s !== 'burst') hideDust();
    if (s === 'cover') { const b = { ...h, y: h.y + (still ? 0 : Math.sin(t * 0.8) * 1.6) }; oil.style.visibility = 'visible'; dc.clearRect(0, 0, W, H); const k = b.y.toFixed(2); if (oilKey !== k) { oc.setTransform(1, 0, 0, 1, 0, 0); paintOil(oc, oil.width / W, b); oilKey = k; } }
    else if (s === 'burst') { if (st.p < 0.02) { oc.setTransform(1, 0, 0, 1, 0, 0); paintOil(oc, oil.width / W, h); oilKey = ''; } if (!bst) prepBurst(); burst(st.p); if (st.p > 0.5) oil.style.visibility = 'hidden'; }
    else if (s === 'fall') { oil.style.visibility = 'hidden'; const z = st.p, e = ease(z); skyAt(0, t); drawBean(mix(h.x, W / 2, e), mix(h.y, H / 2, e), h.w * Math.pow(Math.max(W, H * 1.7) * 2.3 / h.w, z * z)); lids(1 - ease(seg(z, 0.62, 0.97))); }
    else if (s === 'sky') { oil.style.visibility = 'hidden'; skyAt(26 + (still ? 0 : Math.sin(t * 0.5) * 2), t); if (st.star >= 0) comet(st.star); lids(st.lid); }
    else if (s === 'yard') { oil.style.visibility = 'hidden'; yard(st.fi, st.wol, t); lids(st.lid); }
  };
  const comet = (p) => {                                             // 별똥별
    const n = Math.max(W, H), x1 = W * 0.80, y1 = H * 0.06, dx = -0.80, dy = 0.42, L = n * 0.95, hd = out(p) * L, tl = Math.max(0, out(Math.max(0, p - 0.22)) * L);
    for (let q = tl; q < hd; q += 0.7) { const f = (q - tl) / Math.max(1, hd - tl), x = R0(x1 + dx * q), y = R0(y1 + dy * q); dc.fillStyle = f > 0.86 ? '#FFFDF0' : f > 0.5 ? '#F4DE9C' : f > 0.24 ? '#9DB4EA' : '#4C66AE'; const w = f > 0.9 ? 3 : f > 0.6 ? 2 : 1; if (f > 0.2 || hash(x, y) > 0.4) dc.fillRect(x, y, w, w); }
    if (p < 0.8) { const x = R0(x1 + dx * hd), y = R0(y1 + dy * hd); dc.fillStyle = '#FFFDF0'; dc.fillRect(x - 3, y + 1, 8, 1); dc.fillRect(x + 1, y - 3, 1, 8); }
  };

  // ==================== 카페: 스크롤 ====================
  const tw = { duck: 96 }, to = (k, v, dt, sp = 0.004) => { if (still) { tw[k] = v; return v; } const f = 1 - Math.pow(sp, dt); tw[k] += (v - tw[k]) * f; if (Math.abs(v - tw[k]) < 0.004 * Math.max(1, Math.abs(v))) tw[k] = v; else busy = true; return tw[k]; };
  const say = $('#say'), sayT = $('#say span'), tags = $$('.cup'), caps = $$('.cap'), mon = $('#mon'); let sayNow = null, timer, monNow = -1;
  let sayH = 0; const speak = (s) => {
    if (s === sayNow) return; sayNow = s; clearInterval(timer); say.classList.toggle('on', !!s); if (!s) return; sayT.style.width = sayT.style.height = ''; sayT.textContent = s; const q = sayT.getBoundingClientRect(); sayT.style.width = Math.ceil(q.width + 0.5) + 'px'; sayT.style.height = q.height + 'px'; sayH = say.offsetHeight; if (still) return;
    let i = 0; sayT.textContent = ''; timer = setInterval(() => { sayT.textContent = s.slice(0, ++i); if (i >= s.length) clearInterval(timer); }, 42);
  };
  const bubble = (duck) => { if (mode !== 'page') return; const x = (191 - room.x) * S, y = Math.max((78 - room.y) * S, (tall ? 0 : Math.max(44, 11.5 * S)) + sayH + 7 * S + 6); say.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; say.classList.toggle('off', duck > 30); };
  const L_ = () => 191 - Math.max(W * 0.215, 54), spot = () => { const a = tall ? 8 : Math.max(W * 0.215, 54) + 58, b = W - (tall ? 8 : 10); return { a, b, w: b - a, x: (a + b) / 2, one: tall || W < 310 }; }, left = (dt, y) => roomTo(tall ? 191 - W / 2 : L_(), y ?? (tall ? Math.max(0, 126 - H * 0.25) : camY()), dt);
  const setMonth = (i) => { if (i === monNow) return; monNow = i; $('b', mon).textContent = MONTHS[i].m + '월'; $('span', mon).textContent = MONTHS[i].name; };

  const roomH = () => BASE - camY() - 46 / S - 16;                    // 위 메뉴와 카운터 사이에 남는 점 수
  // 카운터 위 물건들을 오른쪽에서 밀어 넣고, 다 보면 오른쪽으로 치운다
  const props = (p, list) => list.forEach((o) => { const a = out(seg(p, o.in, o.in + 0.09)), z = o.out ? Math.pow(seg(p, o.out, o.out + 0.08), 2) : 0, base = BASE - R0(room.y), x = mix(W + o.w, o.x, a) + z * (W + o.w - o.x), r = a > 0 && z < 1 ? stand(o.kind, x, base, o.w, o.h) : null; putPic(o.id, r, base, a > 0.98 && z < 0.02 ? 1 : 0); });
  const acts = {
    cafe: (p, t, dt) => {
      const d = to('duck', 0, dt, 0.002); roomTo(191 - W * (tall || p < 0.20 ? 0.5 : 0.33), camY(), dt); showRoom({ ...idle(t), duck: d }); root.style.setProperty('--bd', ease(seg(p, 0.22, 0.46)).toFixed(3)); $('#hint2').style.opacity = clamp(1 - p * 14); speak(p < 0.66 ? '스물다섯 살 이디야의 새 가족,\n월이예요!' : '');
    },
    read: (p, t, dt) => { left(dt); showRoom({ ...idle(t), duck: to('duck', 0, dt), cups: 'cups' in cur.el.dataset ? glasses() : null }); },
    readr: (p, t, dt) => { roomTo(tall ? 191 - W / 2 : 191 - W * 0.795, tall ? Math.max(0, 126 - H * 0.25) : camY(), dt); showRoom({ ...idle(t), duck: to('duck', 0, dt) }); },
    // 색을 잔에 따른다. 이름표는 카운터에 붙어 있다
    counter: (p, t, dt) => {
      roomTo(191 - W / 2, tall ? Math.max(0, 126 - H * 0.30) : clamp(R0(178 - H * 0.70), 0, Math.min(56, 256 - H)), dt); const T = [[0.20, 0.33, 0.50], [0.23, 0.50, 0.60], [0.26, 0.60, 0.78]], on = T.map((q) => ease(seg(p, q[0], q[0] + 0.09)));
      showRoom({ ...idle(t), duck: to('duck', p > 0.17 && p < 0.86 ? 96 : 0, dt, 0.004), cups: p > 0.18 ? glasses((n) => ({ x: mix(RW + 60, 191 + GLASS[n].i * gap(), on[n]), f: seg(p, T[n][1], T[n][2]) })) : null });
      root.style.setProperty('--ct', Math.min((181 - R0(room.y) + (tall ? 11 : 10)) * S, innerHeight - tags[0].offsetHeight - S - 6) + 'px'); tags.forEach((el, i) => { el.style.left = (191 + (i - 1) * gap() - R0(room.x)) * S + 'px'; el.style.opacity = seg(on[i], 0.9, 1); }); speak(p < 0.17 ? '파란색은 지키고,\n나머지는 새로 블렌딩했어요.' : '');
    },
    // 커피 사진을 한 장씩 카운터에 올린다
    brew: (p, t, dt) => {
      left(dt, tall ? 0 : undefined); const z = seg(p, 0, 0.10), g = p < 0.10 ? glasses((n) => ({ x: 191 + GLASS[n].i * gap() - Math.pow(clamp(z * 1.5 - n * 0.2), 2) * 420 })) : null; showRoom({ ...idle(t), duck: to('duck', tall && p > 0.08 ? 96 : 0, dt), cups: g });
      const o = spot(), rh = tall ? 124 : roomH(), w1 = R0(Math.min(94, o.w - 8, rh / 1.3)), cw = Math.min(62, Math.floor((o.w - 12) / 3) - 8), sl = o.x - (cw + 14);
      props(p, [0, 1, 2].map((i) => o.one ? { id: 'p' + i, kind: 'card', w: w1, h: R0(w1 * 1.32), x: o.x, in: [0.10, 0.38, 0.66][i], out: [0.32, 0.60, 0.90][i] } : { id: 'p' + i, kind: 'card', w: cw, h: R0(Math.min(cw * 1.45, rh)), x: sl + i * (cw + 14), in: 0.12 + i * 0.15, out: 0.86 + (2 - i) * 0.025 }));
      speak(!tall && p > 0.08 && p < 0.84 ? '갈고, 내리고,\n건네기까지!' : '');
    },
    // 홈페이지. 화면은 저절로 내려간다
    screen: (p, t, dt) => {
      left(dt, tall ? 0 : undefined); showRoom({ ...idle(t), duck: to('duck', tall ? 96 : 0, dt) }); const o = spot(), rh = tall ? 124 : roomH(), mw = R0(Math.min(tall ? 142 : 152, o.one ? o.w - 12 : o.w - 68)), mh = R0(Math.min(tall ? 104 : 92, mw * 0.74, rh - 12)), sl = o.x - (mw + 68) / 2;
      props(p, o.one ? [{ id: 'ho', kind: 'mon', w: mw, h: mh, x: o.x, in: 0.05, out: 0.46 }, { id: 'mo', kind: 'pho', w: R0(Math.min(60, rh * 0.49)), h: R0(Math.min(122, rh - 4)), x: o.x, in: 0.54, out: 0.91 }]
        : [{ id: 'ho', kind: 'mon', w: mw, h: mh, x: sl + 6 + mw / 2, in: 0.05, out: 0.91 }, { id: 'mo', kind: 'pho', w: 40, h: R0(Math.min(82, rh - 4)), x: sl + mw + 43, in: 0.14, out: 0.89 }]);
      speak(!tall && p > 0.12 && p < 0.88 ? '보기만 하는 홈페이지 말고,\n들르는 홈페이지예요.' : '');
    },
    // 같은 자리에서 카페가 달마다 옷을 갈아입는다
    months: (p, t, dt) => {
      const n = MONTHS.length, f = clamp((p - 0.02) / 0.96) * (n - 0.001), i = Math.floor(f), M = 191 - W / 2, pan = ease(seg(f - i, 0.04, 0.60)), side = (j) => j < 0 || j >= n - 1 ? M : j % 2 ? 22 : 362 - W, A = (NOW + i) % n;   // 다음 달은 섞지 않고 바로 뜬다
      roomTo(W < 300 ? mix(side(i - 1), side(i), pan) : M, tall ? Math.max(0, 126 - H * 0.30) : camY(), dt); showRoom({ ...idle(t), duck: to('duck', 0, dt), a: A, day: true }); setMonth(A); mon.style.top = Math.min((181 - R0(room.y) + (tall ? 14 : 9)) * S, innerHeight - (tall ? 41 + 7 * S : 22.6 * S) - 10) + 'px'; speak('');
    },
    // 그 카페 한 장이 점 하나. 달마다 쌓이면 월이가 된다
    mosaic: (p, t) => {
      if (!buildMosaic()) return; const lastM = (NOW + 9) % 10, end = Math.max(3, Math.min(6, Math.floor(Math.min(W * 0.97 / 53, H * 0.84 / 48)))), sq = [24, 20, 16, 12, 10, 8, 6, 5, 4, 3].filter((v) => v >= end), n = STEP.length + sq.length, f = Math.floor(seg(p, 0.03, 0.58) * (n - 0.001)), mv = seg(p, 0.79, 0.85), lamp = (a, b, q) => { const v = seg(p, a, b); return v <= 0 ? 0 : v >= 1 ? 1 : Math.sin(t * 60 + q) > 0 ? 1 : 0.2; }, ry = tall ? Math.max(0, 126 - H * 0.30) : camY();
      room.x = 191 - W / 2; room.y = ry; first = false; tw.duck = 0;
      if (p > 0.87) showRoom({ ...idle(t), bob: 0, blink: false, l1: lamp(0.89, 0.92, 0), l2: lamp(0.93, 0.96, 2), moon: 1, lit: true });   // 월이는 그 자리에 있고, 둘레의 카페에 불이 켜진다
      else if (mv > 0) { const s = mv < 0.5 ? Math.max(2, end - 1) : 2; mosaic(s, t, s === 2 ? 138 - room.x : undefined, s === 2 ? 85 - ry : undefined); } else if (f === 0) showRoom({ ...idle(t), a: lastM, day: true }); else if (f < STEP.length) mosaicRect(STEP[f], lastM); else mosaic(sq[f - STEP.length], t);
      caps.forEach((el, i) => el.classList.toggle('on', p > [0.03, 0.26, 0.58][i] && p < [0.26, 0.58, 0.80][i])); speak('');
    },
    close: (p, t, dt) => {
      const a = seg(p, 0.30, 0.37), b = seg(p, 0.55, 0.62), dk = seg(p, 0.76, 0.98), flick = (v, s) => v > 0 && v < 1 ? (Math.sin(t * 60 + s) > 0 ? 1 : 0.2) : 1 - v; roomTo(191 - W / 2, tall ? Math.max(0, 126 - H * 0.30) : camY(), dt);
      showRoom({ ...idle(t), duck: 0, l1: flick(a, 0), l2: flick(b, 2), moon: 1 - dk * 0.6, blink: p > 0.55 || idle(t).blink }); if (dk > 0) { dc.fillStyle = `rgba(6,10,28,${R0(dk * 8) / 8 * 0.94})`; dc.fillRect(0, 0, W, H); } speak(p < 0.24 ? '오늘은 여기까지예요.' : p < 0.76 ? '불 끌게요.\n또 와요!' : '');
    },
    bye: (p, t) => { hands(p, t); speak(''); }
  };

  // ---------- 스크롤에 맞춰 막을 고른다 ----------
  let cur = null, lastT = 0, ready = false, edges = [], lastY = -1, wasDk = null; const secs = $$('[data-act]'), nav = $$('#nav a');
  const measure = () => { const vh = innerHeight; edges = secs.map((el, i) => { const rd = el.classList.contains('read'), pr = i && secs[i - 1].classList.contains('read'); return { el, act: el.dataset.act, a: el.offsetTop - vh * (rd ? 0.55 : pr ? 0.34 : 0) }; }); edges.forEach((b, i) => { b.b = i < edges.length - 1 ? edges[i + 1].a : root.scrollHeight - vh; }); dirty = true; };
  const frame = (ts) => {
    requestAnimationFrame(frame); if (!ready) return; const t = ts / 1000;
    if (mode === 'film') { if (st.scene === 'cover' && t - lastT < 1 / 24 && !dirty) return; lastT = t; dirty = false; tick(ts); if (mode === 'film') drawFilm(t); return; }
    const y = scrollY; if (y === lastY && !dirty && !busy && t - lastT < (still ? 0.5 : 1 / 20)) return; const dt = Math.min(0.1, t - lastT); lastY = y; lastT = t; dirty = false; busy = false;
    let a = edges[0]; for (const b of edges) if (b.a <= y + 1) a = b;
    if (a !== cur) { const from = cur; cur = a; secs.forEach((s) => s.classList.toggle('on', s === a.el)); body.dataset.scene = a.act; if (!from) first = true; nav.forEach((n) => n.toggleAttribute('data-on', n.hash === '#' + a.el.dataset.nav)); if (a.act.startsWith('read')) { sayNow = null; speak(a.el.dataset.say || ''); } if (a.act !== 'cafe') $('#hint2').style.opacity = 0; Object.keys(pics).forEach((k) => putPic(k, null)); }
    const p = clamp((y - a.a) / Math.max(1, a.b - a.a)), dk = (a.act === 'mosaic' && p > 0.54 && p < 0.93) || (a.act === 'close' && p > 0.6) || a.act === 'bye'; if (dk !== wasDk) { wasDk = dk; body.classList.toggle('dk', dk); } acts[a.act](p, t, dt);
  };
  // 이벤트가 끝나면(또는 건너뛰면) 카페에서 스크롤을 푼다. 맨 위로 가면 표지부터 다시
  const openPage = () => { reset(); st.scene = 'done'; mode = 'page'; oil.style.visibility = 'hidden'; body.dataset.mode = 'page'; root.classList.remove('lock'); scrollTo(0, 0); measure(); };
  const reset = () => {                                             // 표지로 돌아갈 때, 새로 시작할 때 모두 처음 상태로
    if (document.activeElement) document.activeElement.blur(); ff = false; tasks = []; Object.assign(st, { scene: 'cover', p: 0, lid: 1, star: -1, fi: 0, wol: null, jx: 0, jy: 0 }); bst = null; hidePup(); hideDust();
    box.className = ''; boxT.textContent = ''; yell.className = ''; yell.style.left = yell.style.top = ''; speak(''); sayT.textContent = ''; sayT.style.width = sayT.style.height = ''; say.className = ''; $('#hint2').style.opacity = '';
    secs.forEach((e) => e.classList.remove('on')); nav.forEach((e) => e.removeAttribute('data-on')); caps.forEach((e) => e.classList.remove('on')); tags.forEach((e) => { e.style.opacity = 0; }); Object.keys(pics).forEach((k) => putPic(k, null)); rolls.forEach((a) => { a.currentTime = 0; });
    ['--bd', '--touch', '--end', '--ct'].forEach((k) => root.style.removeProperty(k)); dot.style.transform = oil.style.transform = ''; cur = null; wasDk = null; monNow = -1; first = true; lastY = -1; tw.duck = 96; oilKey = ''; dirty = true; delete body.dataset.film; delete body.dataset.scene;
  };
  const toCover = () => { reset(); mode = 'film'; body.dataset.mode = 'film'; body.classList.add('dk'); root.classList.add('lock'); scrollTo(0, 0); };
  const SPOT = { look: 0.6, color: 0.9, brew: 0.68, bye: 0.97 }, ONE = { brew: 0.50 };
  const jump = (id) => { if (mode === 'film') openPage(); const b = edges.find((q) => q.el.id === id); if (!b) return; const at = spot().one && ONE[id] || SPOT[id]; scrollTo(0, at !== undefined ? b.a + (b.b - b.a) * at : $('.sheet', b.el).getBoundingClientRect().top + scrollY - innerHeight * 0.16); };
  addEventListener('click', (e) => {
    const l = e.target.closest('a[href^="#"]'); if (l) { e.preventDefault(); const id = l.hash.slice(1); if (id === 'cover') toCover(); else if (id === 'skip') openPage(); else jump(id); return; }
    if (e.target.closest('a,button')) return; if (mode === 'film') { if (st.scene === 'cover') play(); else tasks.forEach((k) => { if (k.tag === 'say') k.cut = true; }); return; }
    if (e.target.closest('.sheet') || !/read|cafe|months/.test(body.dataset.scene)) return; const x = e.clientX / S + room.x, y = e.clientY / S + room.y; if (x > 139 && x < 243 && y > 80 && y < 180) { speak('월! 월!'); setTimeout(() => cur && cur.act.startsWith('read') && speak(cur.el.dataset.say || ''), 1500); }   // 월이를 누르면 짖는다
  });
  addEventListener('wheel', (e) => { if (mode === 'film' && e.deltaY > 0) play(); }, { passive: true });
  let ty = 0; addEventListener('touchstart', (e) => { ty = e.touches[0].clientY; }, { passive: true }); addEventListener('touchmove', (e) => { if (mode === 'film' && ty - e.touches[0].clientY > 14) play(); }, { passive: true });
  addEventListener('keydown', (e) => { if (mode !== 'film') return; const on = e.target.closest && e.target.closest('a,button'); if (['ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key) && !(on && /^( |Enter)$/.test(e.key))) { e.preventDefault(); if (st.scene === 'cover') play(); else tasks.forEach((k) => { if (k.tag === 'say') k.cut = true; }); } if (e.key === 'Escape') openPage(); });
  addEventListener('resize', () => { if (fit()) { if (ready) plan(); } measure(); }); new ResizeObserver(measure).observe($('main'));

  const boot = async () => {
    try { history.scrollRestoration = 'manual'; } catch (e) {} fit(); scrollTo(0, 0);
    await Promise.all([['bg', 'bg.jpg'], ['bean', 'bean.webp'], ['sky', 'sky.png'], ['m' + NOW, `m${String(NOW + 1).padStart(2, '0')}.webp`], ['fac', `fac_${{ snow: 'w', petal: 's', fly: 'g', leaf: 'a' }[MONTHS[NOW].fx]}.webp`], ['counter', 'counter.png'], ['wol', 'wol.png'], ['wolb', 'wol_blink.png']].map((a) => load(...a)));
    skx.save(); skx.translate(0, 257); skx.scale(1, -1); skx.drawImage(I.sky, 0, 0, 514, 257, 0, 0, 514, 257); skx.restore();
    await Promise.all([['pup', 'pup.png'], ['woof', 'woof.png'], ['woof2', 'woof2.png'], ['woof3', 'woof3.png'], ['hand', 'hand.png'], ['paw', 'paw.png'], ['paws', 'paw_s.png'], ['hands', 'hand_s.png'], ['cup', 'cup.png'], ['cupl', 'cup_l.png'], ['woln', 'wol_n.png']].map((a) => load(...a)));
    buildLight(); ready = true; plan(); measure(); body.classList.add('ready');
    await Promise.all(MONTHS.map((_, i) => I['m' + i] ? 0 : load('m' + i, `m${String(i + 1).padStart(2, '0')}.webp`))); dirty = true; setTimeout(() => { buildMosaic(); dustReady(); }, 1200);
  };
  requestAnimationFrame(frame); boot(); window.__D = { st, openPage, play };
})();
