// ── El pueblo de la flota (boceto 56, A): cada techo es un casco volteado. Ocupa el sitio de `tejado` en pueblo.js, así que lo heredan todas las casas. ──
const NAVE = [['#3a3741', '#443f48', '#312e37'], ['#b5402f', '#a33728', '#c44e3b'], ['#d79c34', '#c48a28', '#e6b24e'], ['#2c7f7a', '#256c69', '#379189'], ['#3a3741', '#443f48', '#312e37'], ['#a86f43', '#99623a', '#b87d4f']];
/** Las medidas de un casco puesto boca abajo sobre una casa de `w` por `d`: por dónde va la borda, qué tan ancho y qué tan alto es en cada punto de su largo. */
const volteado = (w, d, alto, a, semi) => { const proa = 1, vuela = Math.min(2.1, 0.55 + w * 0.27), L = w + a * 0.9 + vuela, H = alto * 1.2, B = d / 2 + a + 0.12, c = 1 - vuela / L; void semi; return { proa, L, H, B, x: (u) => -w / 2 - a * 0.9 + u * L, ancho: (u) => B * Math.max(0.03, 1 - Math.max(0, (u - 0.5) / 0.5) ** 2.5), borda: (u) => -0.3 - 0.7 * Math.max(0, (u - 0.5) / 0.5) ** 2 - 0.16 * (1 - u) ** 3, quilla: (u) => { const q = Math.max(0, (u - c * 0.97) / (1 - c * 0.97)); return H - (H + 0.8) * (1 - Math.sqrt(Math.max(0, 1 - q ** 2.1))); } }; };
export function tejado(m, w, d, alto, { a = 0.42, semi = 1 } = {}) {
  const q = volteado(w, d, alto, a, semi), T_ = NAVE[semi % NAVE.length], K = d > 3 ? 6 : 4, N = Math.max(10, Math.round(w * 2.6)), P = [], C = [], I = [], c = new T.Color(), J = K * 2;
  const en = (u, k) => { const l = k < K ? -1 : 1, f = Math.abs(k - K) / K, an = f * Math.PI * 0.5, b = q.borda(u), h = q.quilla(u); return [q.x(u), b + (h - b) * Math.cos(an) ** 0.82, l * q.ancho(u) * Math.sin(an) ** 0.86]; };
  // Cada tabla, con su canto: monta un poco sobre la de abajo y así se ve la sombra entre una y otra.
  for (let k = 0; k < J; k++) for (let i = 0; i < N; i++) { const o = P.length / 3, l = k < K ? 0 : 1, f = Math.abs(k + 0.5 - K) / K; c.set(f > 0.84 ? '#f2e0ba' : f > 0.62 ? T_[2] : T_[(Math.floor(f * K) + (i % 7 === 3 ? 1 : 0)) % 2]).multiplyScalar(Math.floor(f * K) % 2 ? 0.86 : 1.04);
    for (const [u, r] of [[i / N, 0], [(i + 1) / N, 0], [i / N, 1], [(i + 1) / N, 1]]) { const [x, y, z] = en(1 - (1 - u) ** 1.35, k + r), abajo = l ? r === 1 : r === 0, s = abajo ? 1.05 : 1; P.push(x, y + (abajo ? 0.05 : 0), z * s); c.toArray(C, C.length); }
    I.push(...(q.proa > 0 ? [o, o + 2, o + 1, o + 1, o + 2, o + 3] : [o, o + 1, o + 2, o + 1, o + 3, o + 2])); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); m.pon(g, new Float32Array(C));
  // El espejo de popa: cierra el casco por atrás, a ras de la pared.
  { const s = new T.Shape(); for (let i = 0; i <= 14; i++) { const [, y, z] = en(0.02, (i / 14) * J); (i ? s.lineTo : s.moveTo).call(s, -z * 0.985, y); } m.pon(new T.ShapeGeometry(s), T_[1], { x: -w / 2 - 0.035, ry: -Math.PI / 2 }); }
  // La quilla, la borda clara y el arco de popa: le dan canto.
  const tira = (f, r, col, n = 5, tr = 12) => m.tubo(Array.from({ length: 15 }, (_, i) => f(1 - (1 - i / 14) ** 1.5)), r, col, { n, tramos: tr });
  tira((u) => { const [x, y] = en(u, K); return [x, y + 0.07, 0]; }, 0.13, '#e6b04a', 4, 18);
  for (const s of [-1, 1]) tira((u) => [q.x(u), q.borda(u), s * q.ancho(u) * 1.02], 0.085, '#f2e0ba', 4);
  m.tubo(Array.from({ length: 13 }, (_, i) => en(0.005, (i / 12) * J)), 0.1, '#f2e0ba', { n: 4, tramos: 14 });
}
/** Las ventanas del techo: ojos de buey prendidos en el costado del casco. */
export function ojosDelTecho(m, v, w, d, alto, semi) {
  const q = volteado(w, d, alto, 0.42, semi), n = w > 5.2 ? 3 : 2;
  for (let i = 0; i < n; i++) { const u = 0.2 + i * (n > 2 ? 0.2 : 0.27), f = 0.62, an = f * Math.PI * 0.5, b = q.borda(u), y = b + (q.quilla(u) - b) * Math.cos(an) ** 0.82, z = q.ancho(u) * Math.sin(an) ** 0.86, o = { x: q.x(u), y, z: z + 0.02, rx: Math.PI / 2 - 0.42 };
    m.cil(0.36, 0.36, 0.16, '#e6b04a', { ...o, n: 14 }); v.cil(0.26, 0.26, 0.2, '#ffd998', { ...o, n: 12 }); }
}
const TELA = ['#e8604a', '#fff1d8', '#f0b544', '#3f9c96', '#fff1d8', '#6f8fc4'];
/** Ropa tendida de una casa a otra, en un cabo que cuelga. */
function tendida(m, a, b, n, de = 0, cae = 0.5) {
  const p = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)], ry = -Math.atan2(b[2] - a[2], b[0] - a[0]);
  m.tubo([0, 0.2, 0.4, 0.6, 0.8, 1].map(p), 0.03, '#e2cb9c', { n: 3, tramos: 10, tapas: false });
  for (let i = 0; i < n; i++) { const [x, y, z] = p((i + 0.8) / (n + 0.6)), c = TELA[(i + de) % 6], k = (i * 2 + de) % 3; m.en({ x, y, z, ry }, () => { if (k === 0) m.caja(0.62, 0.74, 0.05, c, { y: -0.4 }).caja(1, 0.24, 0.05, c, { y: -0.16 }); else if (k === 1) m.caja(0.9, 0.95, 0.04, c, { y: -0.5 }); else { for (const l of [-1, 1]) m.caja(0.22, 0.75, 0.05, c, { x: l * 0.14, y: -0.42 }); m.caja(0.52, 0.2, 0.05, c, { y: -0.1 }); } }); }
}
/** La plaza es un muelle: tablones largos, con sus clavos. */
function tablones(k, az) {
  k.fillStyle = '#5d4230'; k.fillRect(0, 0, 512, 512);
  const n = 10, h = 512 / n;
  for (let f = 0; f < n; f++) { let x = -az() * 200; while (x < 512) { const w = 170 + az() * 150; k.fillStyle = ['#c0905c', '#b5834f', '#cb9c68', '#a97a4a', '#c59763'][Math.floor(az() * 5)]; for (const o of [0, 512]) { k.fillRect(x + o + 1.5, f * h + 2, w - 3, h - 4); } k.fillStyle = 'rgba(70,45,28,.55)'; for (const q of [10, w - 14]) for (const r of [0.28, 0.72]) k.fillRect(x + q, f * h + h * r, 4, 4); x += w; } }
}
