// (869) «Nada liso»: el juego de materiales que comparten los mapas. Son dibujos pequeños que se repiten, hechos por código al abrir: el brochazo de la cal, la veta de la
// madera, el grano de la piedra. No hay archivos que bajar y de lejos se borran solos (con sus versiones de lejos), así que no parpadean.
//
// Cómo se usa, en tres pasos:
//   1. Lo que se modela con `Modelo` y se pinta con `mate()` ya la lleva: el material sale del color de la pieza (`capaDe`). Para decirlo: `m.caja(…, { de: 'madera' })`, o
//      `esDe(forma, 'asfalto')` si la forma no viene de `Modelo`. `m.liso = true` (un modelo) o `liso: true` (un material de `mate`) la quitan: los osos, los animales y las hojas.
//      `m.pie = y` dice dónde está el suelo de lo que sigue, y ahí sube la tierra y la humedad.
//   2. En el color de un `mate()` que ya pinta lo suyo: `vec3 g; vec2 t = grano(P, nm, CAPA_ROCA, 0., g); c *= 1. + uTrama.x*t.x;` y, en `normal`, `nm = normalize(nm - g*uTrama.y*2.6);`.
//      `t.x`, cuánto aclara u oscurece; `t.y`, la altura; `g`, hacia dónde se inclina. En un `ShaderMaterial`, además `${LEE}\n${GRANO}` y los uniformes de `U`.
//   3. Cada mapa pone en su `texturas-mundo.js` su fuerza (0 la apaga), sus capas propias (`capas: { escama: { lado, color, relieve, haz } }`) y qué color es de qué material.
import * as T from 'three';
import { DEL_MUNDO } from './texturas-mundo.js';

const { floor, abs, min, max, sin, cos, sqrt, round, PI, hypot } = Math;
const paso = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const mez = (a, b, t) => a + (b - a) * t;

// ── Los ladrillos con los que se hace un dibujo: todos cierran al repetirse ──
/** Un taller de `n` por `n` puntos. Cada función devuelve un campo de 0 a 1. */
function taller(n, az) {
  const nuevo = () => new Float32Array(n * n);
  /** Le suma a `s` un ruido suave de `fx` por `fy` manchas en el lado. Primero estira cada renglón de números y después mezcla los renglones: así son dos pasadas cortas. */
  const suma = (s, fx, fy, k) => {
    const g = new Float32Array(fx + 1), R = new Float32Array(fy * n);
    for (let j = 0; j < fy; j++) {
      for (let i = 0; i < fx; i++) g[i] = az();
      g[fx] = g[0];
      for (let x = 0; x < n; x++) { const u = (x * fx) / n, i = floor(u), f = u - i; R[j * n + x] = g[i] + (g[i + 1] - g[i]) * f * f * (3 - 2 * f); }
    }
    for (let y = 0, o = 0; y < n; y++) {
      const v = (y * fy) / n, j = floor(v), f = v - j, t = f * f * (3 - 2 * f) * k, w = k - t, a = j * n, b = ((j + 1) % fy) * n;
      for (let x = 0; x < n; x++, o++) s[o] += R[a + x] * w + R[b + x] * t;
    }
    return s;
  };
  const ruido = (fx, fy = fx) => suma(nuevo(), fx, fy, 1);
  /** El mismo ruido, con `oct` detalles cada vez más finos. */
  const nube = (fx, fy = fx, oct = 3) => {
    const s = nuevo(), t = 1 / (2 - 2 ** (1 - oct));
    for (let o = 0; o < oct; o++) suma(s, min(n / 2, fx << o), min(n / 2, fy << o), t / 2 ** o);
    return s;
  };
  /** Celdas: `f(d1, d2, k, qx, qy)` recibe la distancia al centro, la del vecino, tres números al azar de la celda y de dónde se mira. `corre`: cuánto se deforma. */
  const celdas = (fx, fy, f, corre = 0, junto = 0.9) => {
    const N = fx * fy, cx = new Float32Array(N), cy = new Float32Array(N), K = Array.from({ length: N }, (_, i) => { cx[i] = 0.5 + (az() - 0.5) * junto; cy[i] = 0.5 + (az() - 0.5) * junto; return [az(), az(), az()]; });
    const s = nuevo(), w1 = corre ? nube(4, 4, 2) : null, w2 = corre ? nube(5, 5, 2) : null;
    for (let y = 0, o = 0; y < n; y++) for (let x = 0; x < n; x++, o++) {
      let u = (x * fx) / n, v = (y * fy) / n;
      if (corre) { u += (w1[o] - 0.5) * corre; v += (w2[o] - 0.5) * corre; }
      const i = floor(u), j = floor(v);
      let a = 9, b = 9, k = 0, qx = 0, qy = 0;
      for (let J = j - 1; J < j + 2; J++) { const r = (J < 0 ? J + fy : J >= fy ? J - fy : J) * fx; for (let I = i - 1; I < i + 2; I++) {
        const c = r + (I < 0 ? I + fx : I >= fx ? I - fx : I), X = u - I - cx[c], Y = v - J - cy[c], d = X * X + Y * Y;
        if (d < a) { b = a; a = d; k = c; qx = X; qy = Y; } else if (d < b) b = d;
      } }
      s[o] = f(sqrt(a), sqrt(b), K[k], qx, qy);
    }
    return s;
  };
  const de = (f) => { const s = nuevo(); for (let i = 0; i < s.length; i++) s[i] = f(i, i % n, floor(i / n)); return s; };
  return { n, az, ruido, nube, celdas, de };
}
const DADOS = Float32Array.from({ length: 1024 }, (_, i) => { const s = sin(i * 127.1 + 3) * 43758.5453; return s - floor(s); });
/** Una raya suave que cambia con `t`, distinta para cada `k`: las cerdas de una brocha. */
const cerda = (t, k) => { const q = t + k * 977, i = floor(q), f = q - i; return mez(DADOS[i & 1023], DADOS[(i + 1) & 1023], f * f * (3 - 2 * f)); };

// ── Los materiales. `lado`: cuántos metros mide el dibujo; `color` y `relieve`: cuánto se le nota; `haz`: [tono, altura], de 0 a 1 ──
const BASE = {
  /** Manchas grandes, sin dibujo: van debajo de todas, para que nada quede de un solo tono ni se note que se repite. */
  mancha: { lado: 7, color: 1, relieve: 0, haz: ({ nube, de }) => { const a = nube(3, 3, 4), b = nube(5, 5, 4); return [de((i) => paso(0.3, 0.7, a[i])), de((i) => paso(0.3, 0.7, b[i]))]; } },
  /** El ruido de todos los sombreadores (`RUIDO`, materiales.js), ya hecho: leerlo cuesta mucho menos que calcularlo en cada punto. Sin centrar: van tal cual los cuatro. */
  ruido: { lado: 1, color: 0, relieve: 0, crudo: true, haz: ({ ruido, nube }) => [ruido(32), nube(16, 16, 4), ruido(32), nube(16, 16, 4)] },
  /** Madera o metal pintados: pinceladas anchas y suaves, casi nada. */
  pintura: { lado: 1.3, color: 0.5, relieve: 0.35, haz: ({ nube, ruido, de }) => { const a = nube(4, 4, 3), b = ruido(9, 48), c = ruido(48, 48); return [de((i) => a[i] * 0.6 + b[i] * 0.4), de((i) => b[i] * 0.55 + a[i] * 0.3 + c[i] * 0.15)]; } },
  /** Encalado: brochazos anchos que se cruzan, cada uno con la huella suave de las cerdas y su orilla, y algún saltado chico. */
  cal: { lado: 3.2, color: 0.7, relieve: 0.8, haz: ({ nube, ruido, celdas, de }) => {
    const pasada = (fx, fy, giro) => celdas(fx, fy, (a, b, k, x, y) => { const g = (k[0] - 0.5) * giro + (k[1] < 0.35 ? 1.35 : 0), p = -x * sin(g) + y * cos(g); return (cerda(p * 9 + 40, k[2]) * 0.35 + 0.65 * k[0]) * paso(0, 0.3, b - a) + 0.35 * (1 - paso(0, 0.3, b - a)); }, 0.5);
    const b = pasada(5, 7, 0.9), b2 = pasada(8, 10, 1.4), m = nube(3, 4, 4), g = ruido(90), s = celdas(9, 9, (a, _, k) => (k[0] < 0.22 ? 1 - paso(0.1 + k[1] * 0.1, 0.16 + k[1] * 0.14, a) : 0), 1.2);
    return [de((i) => 0.5 + (m[i] - 0.5) * 0.7 + (b[i] - 0.4) * 0.3 + (b2[i] - 0.4) * 0.15 - s[i] * 0.08), de((i) => b[i] * 0.4 + b2[i] * 0.25 + g[i] * 0.05 + m[i] * 0.3 - s[i] * 0.09)];
  } },
  /** Madera: la veta corre a lo largo (hacia arriba en el dibujo), con nudos. */
  madera: { lado: 1.1, color: 1.1, relieve: 0.9, haz: ({ nube, ruido, de, n, az }) => {
    const o = nube(3, 2, 3), f = ruido(60, 3), g = ruido(100, 7), K = Array.from({ length: 4 }, (_, i) => [(i % 2) * 0.5 + 0.12 + az() * 0.26, (i >> 1) * 0.5 + 0.1 + az() * 0.3, 0.022 + az() * 0.02]);
    const nudo = nuevoPar(n), v = de((i, x, y) => {
      let u = x / n + (o[i] - 0.5) * 0.16; const h = y / n; let k = 0;
      for (const [a, b, r] of K) { let dx = x / n - a, dy = h - b; dx -= round(dx); dy -= round(dy); const d = hypot(dx, dy * 0.42), e = Math.exp(-((d / (r * 2.4)) ** 2)); u += (dx < 0 ? -1 : 1) * r * 0.9 * e; k = max(k, 1 - paso(r * 0.55, r * 1.15, d)); }
      nudo[i] = k;
      return 0.5 + 0.5 * sin(u * 2 * PI * 9);
    });
    return [de((i) => 0.5 + (v[i] - 0.5) * 0.42 + (f[i] - 0.5) * 0.55 - nudo[i] * 0.42), de((i) => v[i] * 0.3 + f[i] * 0.45 + g[i] * 0.3 - nudo[i] * 0.2)];
  } },
  /** Piedra labrada: grano, poros y alguna grieta fina. */
  piedra: { lado: 2.2, color: 1, relieve: 1, haz: ({ nube, celdas, de }) => {
    const m = nube(4, 4, 4), g = nube(30, 30, 2), p = celdas(15, 15, (a, _, k) => (k[0] < 0.3 ? 1 - paso(0.06, 0.12 + k[1] * 0.16, a) : 0), 0.6), r = nube(3, 3, 2), c = celdas(3, 3, (a, b) => 1 - paso(0.0, 0.035, b - a), 0.9);
    const q = de((i) => c[i] * paso(0.48, 0.62, r[i]));
    return [de((i) => 0.5 + (m[i] - 0.5) * 0.85 + (g[i] - 0.5) * 0.3 - q[i] * 0.3 - p[i] * 0.13), de((i) => m[i] * 0.55 + g[i] * 0.22 - q[i] * 0.28 - p[i] * 0.16)];
  } },
  /** Barro cocido: moteado, con manchas de horno y de liquen. */
  barro: { lado: 1.7, color: 1.25, relieve: 0.8, haz: ({ nube, ruido, celdas, de }) => {
    const m = nube(4, 4, 4), g = ruido(70), q = nube(20, 20, 2), l = celdas(7, 7, (a, _, k) => (k[0] < 0.4 ? 1 - paso(0.1, 0.2 + k[1] * 0.22, a) : 0), 1.1);
    return [de((i) => 0.42 + (m[i] - 0.5) * 0.95 + (g[i] - 0.5) * 0.2 + l[i] * 0.2), de((i) => m[i] * 0.45 + g[i] * 0.18 + q[i] * 0.35 + l[i] * 0.12)];
  } },
  /** Ladrillo o sillar, por hiladas, con su junta hundida y las esquinas comidas. */
  ladrillo: { lado: 1.5, color: 1.1, relieve: 1.5, haz: ({ nube, ruido, de, n, az }) => {
    const F = 10, C = 5, t = Array.from({ length: F * C }, az), g = nube(24, 24, 3), m = ruido(40);
    const r = de((i, x, y) => { const v = (y * F) / n, f = floor(v), u = (x * C) / n + (f % 2) * 0.5, c = floor(u) % C, a = min(u - floor(u), 1 - (u - floor(u))) * 2.1, b = min(v - f, 1 - v + f); return paso(0.05, 0.17, min(a, b) + (g[i] - 0.5) * 0.11) * (0.55 + 0.45 * t[f * C + c]); });
    return [de((i) => (r[i] < 0.3 ? 0.62 + (m[i] - 0.5) * 0.3 : 0.1 + r[i] * 0.55 + (g[i] - 0.5) * 0.4)), de((i) => min(r[i] * 1.6, 0.8) + g[i] * 0.2)];
  } },
  /** Tejuela: tablitas partidas a mano, en hiladas que se montan; la punta de cada una queda en sombra sobre la de abajo. */
  tejuela: { lado: 2.4, color: 1.2, relieve: 1.6, haz: ({ nube, ruido, de, n, az }) => {
    const F = 6, C = 9, t = Array.from({ length: F * C }, () => [az(), az(), az()]), v = ruido(90, 6), m = nube(4, 4, 3);
    const q = de((i, x, y) => { const h = (y * F) / n, f = floor(h), u = (x * C) / n + (f % 2) * 0.5 + (v[i] - 0.5) * 0.03, c = (floor(u) + C) % C, k = t[f * C + c], d = min(u - floor(u), 1 - u + floor(u)), s = h - f - k[1] * 0.1; return paso(0.015, 0.06, d) * paso(0, 0.05, s) * (1 - 0.55 * max(0, s)); });
    return [de((i, x, y) => { const h = (y * F) / n, f = floor(h), k = t[f * C + (floor((x * C) / n + (f % 2) * 0.5) % C)]; return 0.2 + paso(0.05, 0.4, q[i]) * (0.25 + 0.3 * k[0]) + (v[i] - 0.5) * 0.24 + (m[i] - 0.5) * 0.25; }), de((i) => q[i] * 0.75 + v[i] * 0.16)];
  } },
  /** Metal: golpes suaves y rayitas. */
  metal: { lado: 0.9, color: 0.6, relieve: 0.7, haz: ({ nube, ruido, celdas, de }) => { const c = celdas(6, 6, (a, _, k) => (k[0] < 0.55 ? 1 - 0.8 * (1 - paso(0, 0.42, a)) * k[1] : 1), 0.4), m = nube(4, 4, 3), r = ruido(6, 90); return [de((i) => 0.5 + (m[i] - 0.5) * 0.7 + (r[i] - 0.5) * 0.3), de((i) => c[i] * 0.8 + r[i] * 0.12)]; } },
  /** Tela: la trama, un hilo por encima y otro por debajo. */
  tela: { lado: 0.5, color: 0.7, relieve: 1, haz: ({ nube, de, n }) => { const m = nube(5, 5, 3), H = 20, t = de((i, x, y) => { const u = (x * H) / n, v = (y * H) / n, s = (floor(u) + floor(v)) % 2, a = sin((u - floor(u)) * PI), b = sin((v - floor(v)) * PI); return s ? a * (0.55 + 0.45 * b) : b * (0.55 + 0.45 * a); }); return [de((i) => 0.35 + t[i] * 0.3 + (m[i] - 0.5) * 0.5), de((i) => t[i] * 0.9 + m[i] * 0.1)]; } },
  /** Hojas y copas: solo luces y sombras. */
  hoja: { lado: 1.4, color: 0.8, relieve: 0.5, haz: ({ nube, celdas, de }) => { const m = nube(5, 5, 3), c = celdas(11, 11, (a, b, k) => k[0] * 0.6 + paso(0, 0.3, b - a) * 0.4, 0.5); return [de((i) => m[i] * 0.55 + c[i] * 0.45), c]; } },
  /** Zacate: briznas cortas y sueltas, cada una para su lado, en matas; entre mata y mata, casi nada. */
  zacate: { lado: 3.4, color: 0.85, relieve: 0.55, haz: ({ nube, celdas, de }) => {
    // Cada celda es una brizna: angosta, ladeada como quiera, y se afina hacia la punta.
    const briznas = (fx, fy) => celdas(fx, fy, (_, __, k, x, y) => { const g = (k[0] - 0.5) * 1.5, X = x * cos(g) - (y * sin(g) * fx) / fy, Y = y * cos(g) + (x * sin(g) * fy) / fx, l = 0.5 - Y, w = 0.34 - l * 0.22; return max(0, 1 - (X * X) / (w * w)) * (0.25 + 0.75 * k[1]) * paso(1.1, 0.7, l) * (0.5 + 0.5 * l); }, 0.5, 1);
    const a = briznas(34, 19), b = briznas(25, 13), m = nube(6, 6, 4), t = celdas(8, 8, (a, b, k) => (0.4 + 0.6 * k[0]) * paso(0, 0.5, b - a), 1.6), d = nube(3, 4, 3), v = de((i) => max(a[i] * 0.8, b[i]) * (0.35 + 0.65 * paso(0.42, 0.6, d[i])));
    return [de((i) => 0.4 + v[i] * 0.42 + (m[i] - 0.5) * 0.45 + (t[i] - 0.5) * 0.3), de((i) => v[i] * 0.5 + t[i] * 0.25 + m[i] * 0.2)];
  } },
  /** Tierra pisada: grumos y piedritas. */
  tierra: { lado: 2.3, color: 1, relieve: 1, haz: ({ nube, celdas, de }) => { const m = nube(5, 5, 5), p = celdas(19, 19, (a, _, k) => (k[0] < 0.32 ? 1 - paso(0.1 + k[1] * 0.16, 0.2 + k[1] * 0.2, a) : 0), 0.5); return [de((i) => 0.45 + (m[i] - 0.5) * 1.1 + p[i] * 0.28), de((i) => m[i] * 0.6 + p[i] * 0.4)]; } },
  /** Arena: ondas y grano. */
  arena: { lado: 2.6, color: 0.7, relieve: 0.8, haz: ({ nube, ruido, de, n }) => { const m = nube(3, 3, 3), g = ruido(120), o = de((i, x, y) => 0.5 + 0.5 * sin((y / n) * 2 * PI * 11 + (m[i] - 0.5) * 9)); return [de((i) => 0.5 + (m[i] - 0.5) * 0.5 + (g[i] - 0.5) * 0.5 + (o[i] - 0.5) * 0.12), de((i) => o[i] * 0.5 + g[i] * 0.22 + m[i] * 0.3)]; } },
  /** Nieve: las ondas que deja el viento, cortadas de un lado y tendidas del otro, y el granito que brilla. Todo muy suave. */
  nieve: { lado: 5.5, color: 0.55, relieve: 1, haz: ({ nube, ruido, de, n }) => {
    const m = nube(3, 4, 3), g = ruido(120), f = nube(40, 40, 2), w = nube(3, 3, 3), o = de((i, x, y) => { const q = (y / n) * 9 + (w[i] - 0.5) * 4.5, u = q - floor(q); return (u < 0.72 ? u / 0.72 : (1 - u) / 0.28) * paso(0.36, 0.62, m[i]); });
    return [de((i) => 0.5 + (m[i] - 0.5) * 0.5 + (g[i] - 0.5) * 0.34 + (f[i] - 0.5) * 0.3 + (o[i] - 0.4) * 0.12), de((i) => m[i] * 0.5 + o[i] * 0.2 + f[i] * 0.12 + g[i] * 0.05)];
  } },
  /** Roca viva: planos grandes partidos, unas pocas grietas largas, otras cortas y finas en otro lado, y entre ellas, piedra limpia con su grano. */
  roca: { lado: 11, color: 0.9, relieve: 1.5, haz: ({ nube, celdas, de }) => {
    const plano = (fx, fy, corre) => celdas(fx, fy, (a, b, k, x, y) => k[2] * 0.55 + (x * (k[0] - 0.5) + y * (k[1] - 0.5)) * 1.3, corre), c = plano(3, 4, 0.7), c2 = plano(9, 7, 0.9), g = nube(30, 40, 3), w = nube(3, 3, 2), w2 = nube(4, 4, 2), m = nube(4, 5, 4);
    const larga = celdas(2, 3, (a, b) => 1 - paso(0, 0.02, b - a), 0.8), corta = celdas(7, 9, (a, b) => 1 - paso(0, 0.055, b - a), 0.9), q = de((i) => max(larga[i] * paso(0.46, 0.6, w[i]), 0.6 * corta[i] * paso(0.6, 0.72, w2[i]))), k = de((i) => paso(0.5, 0.68, w2[i]));
    return [de((i) => 0.5 + (c[i] - 0.28) * 0.5 + (c2[i] - 0.28) * 0.3 * k[i] + (g[i] - 0.5) * 0.3 + (m[i] - 0.5) * 0.5 - q[i] * 0.26), de((i) => c[i] * 0.55 + c2[i] * 0.3 * k[i] + g[i] * 0.2 + m[i] * 0.3 - q[i] * 0.26)];
  } },
  /** Agua: crestas largas que se cruzan, a lo largo de la corriente. */
  agua: { lado: 2, color: 1, relieve: 1, haz: ({ nube, ruido, celdas, de }) => { const c = celdas(7, 4, (a, b) => 1 - paso(0, 0.32, b - a), 1.1), a = nube(9, 4, 3), r = ruido(26, 9); return [de((i) => 0.4 + c[i] * 0.35 + (a[i] - 0.5) * 0.6), de((i) => c[i] * 0.45 + a[i] * 0.45 + r[i] * 0.12)]; } },
  /** Asfalto: piedrita menuda y algún parche. */
  asfalto: { lado: 1.6, color: 0.8, relieve: 0.8, haz: ({ nube, celdas, de }) => { const p = celdas(44, 44, (a, _, k) => (1 - paso(0.15, 0.5, a)) * k[0], 0, 0.8), m = nube(4, 4, 4); return [de((i) => 0.4 + p[i] * 0.4 + (m[i] - 0.5) * 0.6), de((i) => p[i] * 0.8 + m[i] * 0.2)]; } },
  // ── Los osos (medidas del oso: mide 100 de alto) ──
  /** Mimbre: varas que pasan por delante y por detrás de sus parales. */
  mimbre: { lado: 13, color: 1.1, relieve: 1.5, haz: ({ nube, ruido, de, n }) => { const m = nube(5, 5, 3), C = 6, F = 8, h = de((_, x, y) => { const u = (x * C) / n, v = (y * F) / n, f = floor(v), q = v - f, o = 0.5 + 0.5 * sin((u + (f % 2) * 0.5) * 2 * PI); return sin(q * PI) ** 0.6 * (0.45 + 0.55 * o); }), r = ruido(10, 90); return [de((i) => 0.15 + h[i] * 0.62 + (m[i] - 0.5) * 0.3 + (r[i] - 0.5) * 0.16), de((i) => h[i] + r[i] * 0.06)]; } },
  /** Corteza de pan: tostada a manchas, con sus cortes claros. */
  corteza: { lado: 17, color: 1, relieve: 0.7, haz: ({ nube, ruido, de, n }) => { const m = nube(4, 4, 4), g = ruido(80), c = de((i, x, y) => { const v = (y * 3) / n + (x / n) * 1 + (m[i] - 0.5) * 0.12, q = v - floor(v); return paso(0.2, 0.08, abs(q - 0.5)); }); return [de((i) => 0.3 + c[i] * 0.42 + (m[i] - 0.5) * 0.7 + (g[i] - 0.5) * 0.12), de((i) => m[i] * 0.4 + g[i] * 0.05 - c[i] * 0.2)]; } },
  mezclilla: { lado: 16, color: 1.15, relieve: 0.8, haz: ({ nube, ruido, de, n }) => { const m = nube(4, 4, 4), f = ruido(64, 6), g = ruido(8, 64); return [de((i, x, y) => { const d = ((x + y) * 22) / n, r = sin((d - floor(d)) * PI); return 0.42 + (r - 0.6) * 0.3 + (f[i] - 0.5) * 0.4 + (g[i] - 0.5) * 0.14 + (m[i] - 0.5) * 0.75; }), de((i, x, y) => { const d = ((x + y) * 22) / n; return sin((d - floor(d)) * PI) * 0.55 + f[i] * 0.2 + m[i] * 0.2; })]; } },
  algodon: { lado: 22, color: 0.4, relieve: 0.42, haz: ({ nube, de, n }) => { const m = nube(3, 2, 3), w = nube(7, 3, 2), H = 46; const t = de((i, x, y) => { const u = (x * H) / n, v = (y * H) / n; return (floor(u) + floor(v)) % 2 ? sin((u - floor(u)) * PI) : sin((v - floor(v)) * PI); }); return [de((i) => 0.4 + t[i] * 0.14 + (m[i] - 0.5) * 0.55 + (w[i] - 0.5) * 0.35), de((i) => t[i] * 0.22 + w[i] * 0.85)]; } },
  punto: { lado: 15, color: 0.9, relieve: 1.2, haz: ({ nube, de, n }) => { const m = nube(4, 4, 3), C = 7, F = 9, h = de((_, x, y) => { const u = (x * C) / n, a = abs((u - floor(u)) * 2 - 1), v = (y * F) / n - a * 0.75, f = v - floor(v); return paso(0, 0.28, a) * paso(1, 0.72, a) * sin(f * PI) ** 0.7; }); return [de((i) => 0.25 + h[i] * 0.5 + (m[i] - 0.5) * 0.35), h]; } },
  paja: { lado: 18, color: 0.9, relieve: 1.1, haz: ({ nube, ruido, de, n }) => { const m = nube(5, 5, 3), a = ruido(70, 8), b = ruido(8, 70), H = 10, par = (x, y) => (floor((x * H) / n) + floor((y * H) / n)) % 2, h = de((i, x, y) => { const u = (x * H) / n, v = (y * H) / n, s = par(x, y) ? u - floor(u) : v - floor(v); return sin(s * PI) ** 0.6 * 0.8 + (par(x, y) ? a[i] : b[i]) * 0.2; }); return [de((i, x, y) => 0.2 + h[i] * 0.45 + ((par(x, y) ? a[i] : b[i]) - 0.5) * 0.35 + (m[i] - 0.5) * 0.4), h]; } },
  cuero: { lado: 20, color: 0.8, relieve: 0.8, haz: ({ nube, celdas, de }) => { const m = nube(4, 4, 4), c = celdas(18, 18, (a, b) => paso(0, 0.3, b - a), 0.8), r = nube(3, 9, 3); return [de((i) => 0.3 + c[i] * 0.22 + (m[i] - 0.5) * 0.9 + (r[i] - 0.5) * 0.3), de((i) => c[i] * 0.4 + r[i] * 0.5)]; } },
};
const nuevoPar = (n) => new Float32Array(n * n);
const MATERIALES = { ...BASE, ...DEL_MUNDO.capas };
// (876) `de`: el dibujo de otro material, a otro tamaño.
for (const [k, v] of Object.entries(MATERIALES)) if (v.de) MATERIALES[k] = { ...BASE[v.de], ...v };
const NOMBRES = Object.keys(MATERIALES);
/** El número de cada material: es la capa donde está su dibujo. */
export const CAPAS = Object.fromEntries(NOMBRES.map((k, i) => [k, i]));

/** Hace los dibujos: tono, pendiente (dos) y altura, en un punto por color. `n`: puntos por lado. */
export function teje(n) {
  let s = 20261229;
  const az = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }, todo = new Uint8ClampedArray(n * n * 4 * NOMBRES.length);
  NOMBRES.forEach((k, c) => {
    const campos = MATERIALES[k].haz(taller(n, az)), [t, h] = campos, de = c * n * n * 4; let mt = 0, mh = 0;
    if (MATERIALES[k].crudo) { campos.forEach((f, j) => { for (let i = 0; i < f.length; i++) todo[de + i * 4 + j] = f[i] * 255; }); return; }
    for (let i = 0; i < t.length; i++) { mt += t[i]; mh += h[i]; }
    mt /= t.length; mh /= h.length;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, o = de + i * 4, dx = h[y * n + ((x + 1) % n)] - h[y * n + ((x + n - 1) % n)], dy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x], e = n / 256;
      // El promedio queda justo a la mitad: de lejos, la pieza vuelve a su color de siempre.
      todo[o] = 127.5 + (t[i] - mt) * 255; todo[o + 1] = 127.5 + dx * e * 255; todo[o + 2] = 127.5 + dy * e * 255; todo[o + 3] = 127.5 + (h[i] - mh) * 200;
    }
  });
  return new Uint8Array(todo.buffer);
}
/** Los dibujos en la tarjeta gráfica. Se hacen una vez, la primera que se pintan. */
let tejida = null;
export const uGrano = { get value() { return granos(); } };
/** Cuánto se nota: color, relieve, suciedad al pie y canto gastado. */
const TODA = DEL_MUNDO.fuerza ?? 1;
export const uTrama = { value: new T.Vector4(1, 1, 1, 1).multiplyScalar(TODA) };
/** Con la calidad baja (ajuste.js), la textura se va borrando en un segundo hasta no leerse: el paisaje queda como antes de tenerla y cuesta lo de antes. @param {number} meta de 0 a 1 @param {number} [dt] sin él, de una vez */
export const trama = (meta, dt = 9) => { const v = uTrama.value, d = meta * TODA - v.x; if (d) v.setScalar(abs(d) < dt * TODA ? meta * TODA : v.x + Math.sign(d) * dt * TODA); };
export function granos(n = 256) {
  if (tejida) return tejida;
  const t = new T.DataArrayTexture(teje(n), n, n, NOMBRES.length);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return (tejida = t);
}

// ── Para los sombreadores ──
const v3 = ({ lado, color, relieve }) => `vec3(${(1 / lado).toFixed(4)},${color.toFixed(2)},${relieve.toFixed(2)})`;
export const LEE = /* glsl */ `
#ifndef LEE_GRANO
#define LEE_GRANO
uniform mediump sampler2DArray uGrano; uniform vec4 uTrama;
#endif`;
/** El ruido, leído de su capa en vez de calcularlo en cada punto (dieciséis senos por mancha). Solo en lo que arma `mate`, que trae la textura: un sombreador suelto lo sigue calculando. */
export const RUIDO_LEIDO = /* glsl */ `
#ifdef LEE_GRANO
float ruido(vec2 p){ return textureLod(uGrano, vec3(p*.03125, ${CAPAS.ruido}.), 0.).r; }
float fbm(vec2 p){ return textureLod(uGrano, vec3(p*.0625, ${CAPAS.ruido}.), 0.).g*.9375; }
#else`;
export const GRANO = /* glsl */ `
#define LADO_GRANO log2(float(textureSize(uGrano, 0).x))
${NOMBRES.map((k, i) => `#define CAPA_${k.toUpperCase()} ${i}.`).join('\n')}
const vec3 MODO[${NOMBRES.length}] = vec3[${NOMBRES.length}](${NOMBRES.map((k) => v3(MATERIALES[k])).join(',')});
// El dibujo de la capa en el punto p, mirado por el lado que diga la normal n. Devuelve cuánto aclara u oscurece (x), la altura (y) y, en \`g\`, hacia dónde se inclina.
// \`veta\`: 0, la madera corre hacia arriba; 1, a lo largo de x; 2, a lo largo de z.
vec2 granoDe(vec3 p, vec3 X, vec3 Y, vec3 n, float capa, float veta, out vec3 g){
  g = vec3(0.); if (uTrama.x <= 0.) return vec2(0.); // apagada: ni se busca
  vec3 a = abs(n), m = MODO[int(capa)], q = p*m.x; vec2 u, dx, dy; int lado = a.y > max(a.x, a.z)*1.05 ? 1 : a.x > a.z*1.02 ? 0 : 2; // con margen: en una cara a 45° exactos, cada punto elegiría el suyo
  if (lado == 1) { u = q.xz; dx = X.xz; dy = Y.xz; } else if (lado == 0) { u = q.zy; dx = X.zy; dy = Y.zy; } else { u = q.xy; dx = X.xy; dy = Y.xy; }
  bool gira = veta > .5 && (lado == 0 ? veta > 1.5 : veta < 1.5);
  if (gira) { u = u.yx; dx = dx.yx; dy = dy.yx; }
  // La versión de lejos que toca, a mano: así no se marca la costura donde cambia de lado. Entre la que pide el lado más estirado y la del otro.
  float lx = dot(dx, dx), ly = dot(dy, dy), lod = .25*log2(max(lx, ly)*max(max(lx, ly)*.12, min(lx, ly))*m.x*m.x*m.x*m.x) + LADO_GRANO;
  vec4 t = textureLod(uGrano, vec3(u, capa), lod) - .5; vec2 d = gira ? t.zy : t.yz; d *= m.z;
  // De lejos no hay con qué ver un grano: se apaga antes de volverse puntitos.
  float lejos = 1. - .75*smoothstep(1.5, 4.5, lod); d *= lejos; t.x *= lejos;
  g = lado == 1 ? vec3(d.x, 0., d.y) : lado == 0 ? vec3(0., d.y, d.x) : vec3(d, 0.);
  return vec2(t.x*m.y, t.w);
}
vec2 grano(vec3 p, vec3 n, float capa, float veta, out vec3 g){ return granoDe(p, dFdx(p), dFdy(p), n, capa, veta, g); }
// Las manchas grandes, las mismas para todo lo que está junto.
vec2 manchas(vec3 p){ return uTrama.x <= 0. ? vec2(0.) : textureLod(uGrano, vec3(vec2(p.x + p.z*.62, p.y*1.3 + p.z*.55 - p.x*.2)*${(1 / BASE.mancha.lado).toFixed(4)}, 0.), 0.).xw - .5; }
`;
/** Para lo que ya se pinta solo con `mate(op, { color, normal })`: la textura de un material encima de su color. Se suma al final de cada uno. @param {string} capa @param {{ k?: number, bulto?: number, veta?: number, donde?: string }} [op] `k`, cuánto se nota; `bulto`, cuánto se levanta; `donde`, en qué parte (una cuenta de GLSL, de 0 a 1); `escala`, menos de 1 para lo muy grande. `capa` puede ser también una cuenta de GLSL. */
export const conTrama = (capa, { k = 1, bulto = k, veta = 0, donde = '1.', escala = 1 } = {}) => ({
  color: `vec3 gT; vec2 tT = grano(vMundo*${escala.toFixed(3)}, nm, ${CAPAS[capa] === undefined ? capa : `${CAPAS[capa]}.`}, ${veta}., gT); float dT = ${donde}; vec2 mT = manchas(vMundo); diffuseColor.rgb *= 1. + uTrama.x*dT*(tT.x*${k.toFixed(2)} + mT.x*.22 + mT.y*vec3(.08, .01, -.09));`,
  normal: `nm = normalize(nm - gT*dT*uTrama.y*${(2.6 * bulto).toFixed(2)});`,
});
/** (878) Las paredes encaladas no llegan enteras a viejas: por el pie, a trozos, el repello se cae y asoma de qué está hecha la pared. Solo lo calcula lo que es de cal. */
const { bajoCal = { capa: 'ladrillo', color: [0.4, 0.21, 0.11] } } = DEL_MUNDO;
const SALTADO = bajoCal && /* glsl */ `if (capaP == ${CAPAS.cal}.) {
    vec3 nP = abs(normalize(cross(xP, yP))); vec2 uP = vec2(nP.x > nP.z*1.02 ? vLugar.z : vLugar.x, vLugar.y); float aP = vTexto.z*2.55;
    float finoP = textureLod(uGrano, vec3(uP*.13, ${CAPAS.ruido}.), 0.).r, salP = textureLod(uGrano, vec3(uP*vec2(.036, .050), ${CAPAS.ruido}.), 0.).g + (finoP - .5)*.10 + .055*smoothstep(1.5, .2, aP) - .3*smoothstep(1., 2.2, aP) - nP.y;
    float caeP = smoothstep(.615, .621, salP);
    if (caeP > 0.) { vec3 gB; vec2 tB = granoDe(vLugar, xP, yP, cross(xP, yP), ${CAPAS[bajoCal.capa]}., 0., gB); cP = mix(cP, vec3(${bajoCal.color.map((c) => c.toFixed(3)).join(',')})*(1. + tB.x*1.3 + mP.x*.4)*mix(.55, 1., smoothstep(.619, .640, salP)), caeP); gP = mix(gP, gB, caeP); }
    else cP *= 1. + .10*smoothstep(.596, .615, salP); // el canto del repello, donde se quebró
  }`;
/** Lo que \`mate()\` le pone a toda pieza de \`Modelo\`: \`piel\` es (material, veta, canto, altura sobre su base). */
export const PIEL_V = `attribute vec4 piel; varying vec3 vTexto, vLugar;
#ifdef USE_SKINNING
attribute float talla; flat varying mat3 vGiro; // (879) lo que gira cada hueso: el relieve va con él
#endif`;
export const PIEL_F = `varying vec3 vTexto, vLugar; uniform mat4 modelViewMatrix;
#ifdef USE_SKINNING
flat varying mat3 vGiro;
#else
#define vGiro mat3(modelViewMatrix)
#endif`;
export const PONE_V = `vTexto = vec3(255.*(piel.x + piel.y*64.), piel.zw); vLugar = position;
#ifdef USE_SKINNING
float suTalla = talla > 0. ? talla : 1.; vLugar *= suTalla; vGiro = mat3(modelViewMatrix)*mat3(skinMatrix)/suTalla;
#endif`;
export const PONE_F = /* glsl */ `
float cualP = floor(vTexto.x + .5);
if (cualP > .5 && uTrama.x > 0.) {
  float vetaP = floor(cualP/64.), capaP = cualP - vetaP*64.; vec3 xP = dFdx(vLugar), yP = dFdy(vLugar), gP; vec2 tP = granoDe(vLugar, xP, yP, cross(xP, yP), capaP, vetaP, gP), mP = manchas(vLugar);
  vec3 cP = diffuseColor.rgb; float kP = MODO[int(capaP)].y;
  cP *= 1. + uTrama.x*(tP.x*1.05 + mP.x*.34*kP);
  // Un tono más cálido o más frío, no solo más claro o más oscuro.
  cP *= 1. + uTrama.x*mP.y*kP*vec3(.13, .02, -.15);
  // El canto gastado, donde más roza: a trozos.
  cP = mix(cP, cP*1.22 + .045, uTrama.w*smoothstep(.35, .8, vTexto.y + tP.y*.9 + mP.y*.5)*step(.01, vTexto.y)*.8);
  ${SALTADO}
  // La humedad y la tierra que sube por el pie.
  float pieP = smoothstep(.75, .0, vTexto.z*2.55 + (mP.x + tP.x)*.55); cP = mix(cP, cP*vec3(.60, .57, .44), uTrama.z*pieP*.75);
  diffuseColor.rgb = cP;
  normal = normalize(normal - vGiro*gP*uTrama.y*2.6*(gl_FrontFacing ? 1. : -1.));
}`;

/** Toda la forma `g`, que no viene de `Modelo`, es de este material. @param {T.BufferGeometry} g @param {string} de */
export function esDe(g, de) {
  const n = g.attributes.position.count, s = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { s[i * 4] = CAPAS[de]; s[i * 4 + 3] = 255; }
  return g.setAttribute('piel', new T.BufferAttribute(s, 4, true));
}

// ── Qué material le toca a una pieza, por su color ──
const HSL = { h: 0, s: 0, l: 0 }, sabidos = new Map(), C = new T.Color();
/** @param {number} color el de la pieza, como número */
export function capaDe(color) {
  let k = sabidos.get(color);
  if (k === undefined) {
    const suyo = DEL_MUNDO.capaDe?.(color);
    const { h, s, l } = C.set(color).getHSL(HSL, T.SRGBColorSpace), g = h * 360;
    k = suyo ?? (s < 0.16 ? (l > 0.86 ? 'pintura' : l < 0.3 ? 'metal' : 'piedra') : g > 65 && g < 170 && s > 0.2 && l < 0.62 ? 'hoja' : g > 10 && g < 46 && l < 0.5 && s < 0.75 ? 'madera' : g < 24 && l < 0.62 ? 'barro' : g > 24 && g < 60 && s < 0.5 && l < 0.86 ? 'piedra' : 'pintura');
    sabidos.set(color, (k = CAPAS[k]));
  }
  return k;
}
