// 매장 바깥. 큰 그림 한 장을 자리마다 다시 찍어서, 멀리서든 문 앞이든 점 하나의 크기가 같다.
// 좌표: 문 아래 가운데가 (0,0), 위가 음수. 한 단위는 멀리서 볼 때의 점 하나, s는 한 단위가 몇 점인가.
(() => {
  const U = 4.354, OX = 838, OY = 912, DW = 27.56, DH = 55.8;        // 그림에서 문의 자리(위로 200픽셀 이어 그린 만큼 내려가 있다)
  const G0 = 3.6, G1 = 24, GT = -52.5, GB = -4.5, EYE = -43.6, FAR = 3 * DW;                // 문짝 유리의 자리(가운데에서 잰 거리), 눈높이, 보는 거리
  let P = null, PW = 0, PH = 0;
  const pick = (px, py, n, sx, sy, o) => {                                                    // 그림에서 네모 하나만큼의 평균 색
    let r = 0, g = 0, b = 0, a = 0;
    for (let v = 0; v < n; v++) { const Y = Math.min(PH - 1, Math.max(0, (py + v * sy) | 0)) * PW; for (let u = 0; u < n; u++) { const X = Math.min(PW - 1, Math.max(0, (px + u * sx) | 0)), j = (Y + X) * 4; if (P[j + 3] > 127) { r += P[j]; g += P[j + 1]; b += P[j + 2]; a++; } } }
    if (a * 2 < n * n) return false; o[0] = r / a; o[1] = g / a; o[2] = b / a; return true;
  };
  const WORLD = (d, W, H, s, cx, by, open) => {
    const k = U / s, n = k > 3 ? 4 : k > 1.6 ? 3 : k > 0.9 ? 2 : 1, st = k / n, c = [0, 0, 0];
    const th = open * 1.92, cs = Math.cos(th), sn = Math.sin(th), see = Math.min(1, open / 0.22), dim = 1 - 0.34 * Math.abs(sn);
    for (let y = 0, i = 0; y < H; y++) {
      const wy = (y + 0.5 - by) / s, py = OY + (y - by) * k + st / 2;
      for (let x = 0; x < W; x++, i += 4) {
        const wx = (x + 0.5 - cx) / s;
        if (open > 0 && wy < 0.4 && wy > -DH && wx > -DW && wx < DW) {                         // 문짝은 바깥쪽 경첩을 축으로 안으로 돈다. 문짝이 없는 곳은 비워서 카페가 보인다
          d[i + 3] = 0; const side = wx < 0 ? -1 : 1, m = wx * side, den = m * sn + FAR * cs; if (den <= 0) continue;
          const t = FAR * (DW - m) / (DW * den); if (t > 1) continue; const z = 1 + DW * t * sn / FAR, Y = EYE + (wy - EYE) * z, X = DW * (1 - t); if (Y <= -DH || Y >= 0.4) continue;
          if (X > G0 && X < G1 && Y > GT && Y < GB) {                                          // 유리: 비친 풍경은 움직이지 않고, 문이 돌면서 맑아져 진짜 카페가 보인다
            pick(OX + Math.min(G1 - 0.4, Math.max(G0 + 0.4, m)) * side * U - k / 2, OY + Math.min(GB - 0.4, Math.max(GT + 0.4, wy)) * U - k / 2, n, st, st, c);
            d[i] = c[0] + (214 - c[0]) * see; d[i + 1] = c[1] + (226 - c[1]) * see; d[i + 2] = c[2] + (255 - c[2]) * see; d[i + 3] = 255 - 221 * see; continue;
          }
          const wide = Math.min(6, (FAR * FAR * (DW * sn + FAR * cs)) / (den * den * FAR)) || 1; if (!pick(OX + X * side * U - k * wide / 2, OY + Y * U - k / 2, n, st * wide, st, c)) continue;
          d[i] = c[0] * dim; d[i + 1] = c[1] * dim; d[i + 2] = c[2] * dim; d[i + 3] = 255; continue;
        }
        if (!pick(OX + (x - cx) * k + st / 2, py, n, st, st, c)) { d[i + 3] = 0; continue; } d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      }
    }
  };
  const set = (p, w, h) => { P = p; PW = w; PH = h; };
  if (typeof document === 'undefined') self.onmessage = (e) => { const q = e.data; if (q.pix) { set(new Uint8ClampedArray(q.pix), q.w, q.h); return; } const a = new Uint8ClampedArray(q.W * q.H * 4); WORLD(a, q.W, q.H, q.s, q.cx, q.by, q.open); self.postMessage({ id: q.id, buf: a.buffer }, [a.buffer]); };
  else window.WORLD = Object.assign(WORLD, { set, DW, DH });
})();
