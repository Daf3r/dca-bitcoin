// ── Una montaña esculpida (borradores de la primera). Se cose en terreno.js, delante de FORMA. El cuerpo es una función de distancia: menos que 0, dentro de la roca. ──
/** Junta dos volúmenes con una curva de `k` metros; `resta` quita el segundo. */
const une = (a, b, k) => { const h = tope(0.5 + (0.5 * (b - a)) / k); return mezcla(b, a, h) - k * h * (1 - h); };
const resta = (a, b, k) => -une(-a, b, k);
/** Ruido con volumen, de -0.5 a 0.5. */
const ruido3 = (x, y, z, f) => (ruido(x * f + y * f * 0.31 + 3, z * f - y * f * 0.27) + ruido(y * f + 11, (x + z * 0.7) * f)) / 2 - 0.5;
/** Un pico de caras planas: `caras`, hacia dónde mira cada una (0, a la derecha; 90, a quien mira) y cuánto cae por metro. */
const pico = (cx, cz, y, caras) => { const c = caras.map(([a, m]) => [Math.cos((a * Math.PI) / 180) * m, Math.sin((a * Math.PI) / 180) * m]); return (x, z) => { let q = -1e9; for (const [u, w] of c) q = Math.max(q, (x - cx) * u + (z - cz) * w); return y - q; }; };
/** Un elipsoide girado `g` radianes de lado (en el plano de quien mira). */
const huevo = (cx, cy, cz, rx, ry, rz, g = 0) => { const c = Math.cos(g), s = Math.sin(g), r = Math.min(rx, ry, rz); return (x, y, z) => { const a = x - cx, b = y - cy, u = (a * c + b * s) / rx, v = (b * c - a * s) / ry, w = (z - cz) / rz, k = Math.hypot(u, v, w); return k < 1e-4 ? -r : (k * (k - 1)) / Math.hypot(u / rx, v / ry, w / rz); }; };
/** Una cápsula de `a` a `b`, con su grueso en cada punta. */
const hueso = (a, b, ra, rb = ra) => { const d = b.map((q, i) => q - a[i]), L = d.reduce((s, q) => s + q * q, 0); return (x, y, z) => { const t = tope(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / L); return Math.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - mezcla(ra, rb, t); }; };
/** La cara de delante del cuerpo en (x, y): su z. */
const frenteDe = (f, x, y, z = 62) => { for (let i = 0; i < 260; i++) { const d = f(x, y, z); if (d < 0.02) return z; z -= Math.max(0.05, d * 0.6); if (z < -60) return null; } return z; };
/** Puntos del camino pegados a la roca: [x, y, qué, cuánto se separa]. */
const pegados = (f, l) => l.map(([x, y, que = 'rama', q = 0]) => { const z = frenteDe(f, x, y + 0.6); if (z == null) throw new Error(`el camino no toca la roca en ${x}, ${y}`); return [x, z - 0.5 + q, y, que]; });
