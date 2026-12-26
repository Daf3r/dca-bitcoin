// Una montaña esculpida, en barro gris y sin armar el valle: para corregir la forma en segundos. `node barro.mjs remiendo-a sale.png [vistas] [ancho]`.
// Vistas: `portada`, `tel`, o los grados alrededor (`g0`, `g45`…). Sigue el rayo sobre la función de distancia del cuerpo y el terreno; el camino va en naranja.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import * as U from '../../../valle3d/fuente/util.js';

const lee = (n) => readFileSync(new URL(`./montes/${n}.js`, import.meta.url), 'utf8');
const arma = (n) => new Function('U', `const { mezcla, tope, paso, ruido, fbm, tabla, semilla } = U; const suave = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };\n${lee('cuerpo-comun')}\n${lee('remiendo-comun')}\n${lee(n)}\nreturn FORMA;`)(U);
function pinta(n, vista, W, H, y0, y1) {
  const FO = arma(n), { cuerpo: solo, trono } = FO.suyo, cuerpo = trono ? (x, y, z) => Math.min(solo(x, y, z), trono(x, y, z)) : solo, piso = (x, z) => FO.suyo.capa && FO.suyo.radio(x, z) < 80 && z > -8 ? FO.suelo(x, z, -20) : Math.max(FO.suelo(x, z, -20), Math.min(FO.suyo.disco ? 7 : 12.8, z > 84 ? 0.5 : z > 50 ? 12.8 - (z - 50) * 0.36 : z > -30 ? 12.8 : -3) - 11 * U.paso(-8, -30, x) - 11 * U.paso(44, 64, x)), O = [], out = new Uint8Array(W * (y1 - y0) * 3);
  let ojo = [0, 23.82, 220], mira = [-7.17, 24.58, 50], fov = 2 * Math.atan(481 / 2015);
  if (vista[0] === 'g') { const a = (Number(vista.slice(1)) * Math.PI) / 180; ojo = [27 + Math.sin(a) * 190, 34, -2 + Math.cos(a) * 190]; mira = [27, 27, -2]; fov = 0.5; }
  if (vista === 'cara') { ojo = [14, 45, 70]; mira = [27, 44, 0]; fov = 0.42; }
  if (vista === 'cerca') { ojo = [18, 40, 130]; mira = [27, 32, 0]; fov = 0.42; }
  if (vista === 'tel') { ojo = [10, 26, 230]; mira = [22, 30, 0]; fov = 0.52; }
  const n3 = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); }, cx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], f = n3(mira.map((q, i) => q - ojo[i])), r = n3(cx(f, [0, 1, 0])), u = cx(r, f), K = Math.tan(fov / 2);
  const d = (x, y, z) => { const p = (y - piso(x, z)) * 0.7; return x < -36 || x > 96 || y > 68 || z > 58 || z < -46 ? Math.min(p, Math.max(1.5, Math.hypot(Math.max(-36 - x, x - 96, 0), Math.max(y - 68, 0), Math.max(-46 - z, z - 58, 0)))) : Math.min(p, cuerpo(x, y, z)); }, sol = n3([0.55, 0.62, 0.56]);
  for (let j = y0; j < y1; j++) for (let i = 0; i < W; i++) {
    const a = ((i + 0.5) / W * 2 - 1) * K * (W / H), b = (1 - (j + 0.5) / H * 2) * K, v = n3([0, 1, 2].map((q) => f[q] + r[q] * a + u[q] * b)); let t = 60, c = process.env.NEGRO ? [255, 255, 255] : [226, 228, 230], pega = false;
    for (let s = 0; s < 260 && t < 420; s++) { const h = d(ojo[0] + v[0] * t, ojo[1] + v[1] * t, ojo[2] + v[2] * t); if (h < 0.06) { pega = true; break; } t += h * 0.85; }
    if (pega) { const p = [0, 1, 2].map((q) => ojo[q] + v[q] * t), e = 0.18, N = n3([d(p[0] + e, p[1], p[2]) - d(p[0] - e, p[1], p[2]), d(p[0], p[1] + e, p[2]) - d(p[0], p[1] - e, p[2]), d(p[0], p[1], p[2] + e) - d(p[0], p[1], p[2] - e)]);
      let ao = 0; for (const h of [0.8, 2, 4]) ao += Math.max(0, h - d(p[0] + N[0] * h, p[1] + N[1] * h, p[2] + N[2] * h)) / h / 3; let so = 1; for (let s = 0.6; s < 60; ) { const h = d(p[0] + N[0] * 0.2 + sol[0] * s, p[1] + N[1] * 0.2 + sol[1] * s, p[2] + N[2] * 0.2 + sol[2] * s); if (h < 0.03) { so = 0; break; } s += Math.max(0.4, h); }
      const l = Math.max(0, N[0] * sol[0] + N[1] * sol[1] + N[2] * sol[2]) * so; let g = (58 + 34 * (N[1] * 0.5 + 0.5) + 128 * l) * (1 - 0.62 * Math.min(1, ao)); const suelo = cuerpo(...p) > 0.4; c = [g, g, g + 4]; if ((FO.suyo.hierro && FO.suyo.hierro(...p) < 0.2) || (FO.suyo.cuero && FO.suyo.cuero(...p) < 0.2) || (trono && trono(...p) < 0.3)) c = c.map((q) => q * 0.62); if (suelo) c = [g * 0.92, g * 1.02, g * 0.9]; if (process.env.NEGRO) c = suelo ? [255, 255, 255] : [20, 20, 24]; }
    out.set(c.map((q) => Math.max(0, Math.min(255, q))), ((j - y0) * W + i) * 3);
  }
  // El camino, por encima si nada lo tapa.
  if (!process.env.NEGRO) for (let k = 1; k < FO.ruta.length; k++) { const A = FO.ruta[k - 1], B = FO.ruta[k]; for (let q = 0; q < 1; q += 0.02) { const x = A[0] + (B[0] - A[0]) * q, z = A[1] + (B[1] - A[1]) * q, ya = A[2] ?? piso(A[0], A[1]), yb = B[2] ?? piso(B[0], B[1]), y = ya + (yb - ya) * q + 1.4, w = [x - ojo[0], y - ojo[1], z - ojo[2]], D = w[0] * f[0] + w[1] * f[1] + w[2] * f[2], i = Math.round(((w[0] * r[0] + w[1] * r[1] + w[2] * r[2]) / D / K / (W / H) + 1) / 2 * W), j = Math.round((1 - (w[0] * u[0] + w[1] * u[1] + w[2] * u[2]) / D / K) / 2 * H); if (j < y0 + 1 || j >= y1 - 1 || i < 1 || i >= W - 1) continue; const L = Math.hypot(...w); let t = 60, tapa = false; const v = w.map((e) => e / L); for (let s = 0; s < 120 && t < L - 2.5; s++) { const h = d(ojo[0] + v[0] * t, ojo[1] + v[1] * t, ojo[2] + v[2] * t); if (h < 0.05) { tapa = true; break; } t += h * 0.85; } const c = tapa ? [120, 60, 160] : [255, 140, 30]; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) out.set(c, ((j + b - y0) * W + i + a) * 3); } }
  void O; return out;
}
if (!isMainThread) { const { n, vista, W, H, y0, y1 } = workerData; parentPort.postMessage(pinta(n, vista, W, H, y0, y1)); } else {
  const [n, sale, vistas = 'portada', ancho = '960'] = process.argv.slice(2), W = Number(ancho), L = vistas.split(','), piezas = [];
  for (const vista of L) { const w = vista === 'tel' ? Math.round(W * 0.42) : W, H = vista === 'tel' ? Math.round(w * 1.6) : Math.round(w * 0.5625), P = 4; const r = await Promise.all(Array.from({ length: P }, (_, k) => new Promise((si, no) => { const h = new Worker(new URL(import.meta.url), { workerData: { n, vista, W: w, H, y0: Math.floor((H * k) / P), y1: Math.floor((H * (k + 1)) / P) } }); h.on('message', si); h.on('error', no); }))); piezas.push([w, H, Buffer.concat(r.map((q) => Buffer.from(q)))]); }
  const cols = Math.min(L.length, L.length > 4 ? 4 : 2); spawnSync('python3', ['-c', `import sys,json
from PIL import Image
b=sys.stdin.buffer.read(); m=json.loads(sys.argv[1]); c=int(sys.argv[3]); o=0; I=[]
for w,h in m: I.append(Image.frombytes('RGB',(w,h),b[o:o+w*h*3])); o+=w*h*3
w=max(i.width for i in I); h=max(i.height for i in I); S=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)),'white')
for k,i in enumerate(I): S.paste(i,((k%c)*w,(k//c)*h))
S.save(sys.argv[2])`, JSON.stringify(piezas.map(([w, h]) => [w, h])), sale, String(cols)], { input: Buffer.concat(piezas.map((q) => q[2])), stdio: ['pipe', 'inherit', 'inherit'] });
}
