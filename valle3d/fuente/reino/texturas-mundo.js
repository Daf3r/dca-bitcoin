// (869) Lo que este mapa le dice al juego de materiales (texturas.js): `fuerza`, cuánto se nota todo; `capas`, los materiales que solo hay aquí o los que cambian; `capaDe`, de qué
// material es una pieza de tal color, si no es el de siempre. El reino: piedra labrada a cincel, pizarra en los techos y paño con su dibujo en los estandartes.
const { floor, abs, min, max, sin, cos, sqrt, PI } = Math, paso = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const DEL_MUNDO = {
  fuerza: 0.75,
  /** Debajo del repello hay piedra. */
  bajoCal: { capa: 'ladrillo', color: [0.4, 0.34, 0.25] },
  capas: {
    /** Piedra labrada: los golpes del cincel, en tandas que van cada una para su lado, y algún poro. */
    piedra: { lado: 1.9, color: 0.95, relieve: 1.05, haz: ({ nube, celdas, de }) => {
      const tanda = (a, b, s) => celdas(a, b, (_, __, k, x, y) => { const g = 0.75 * s + (k[0] - 0.5) * 0.5, e = 1.5 ** s, X = x * cos(g) - y * sin(g) * e, Y = y * cos(g) + (x * sin(g)) / e, [p, q] = s > 0 ? [X, Y] : [Y, X]; return max(0, 1 - (p * p) / 0.035) * paso(0.62, 0.4, abs(q)) * (0.3 + 0.7 * k[1]); }, 0.25);
      const m = nube(4, 4, 4), g = nube(34, 34, 2), t = nube(2, 3, 2), p = celdas(13, 13, (a, _, k) => (k[0] < 0.2 ? 1 - paso(0.06, 0.12 + k[1] * 0.16, a) : 0), 0.6), u = tanda(17, 11, 1), v = tanda(11, 17, -1), q = de((i) => u[i] * paso(0.56, 0.44, t[i]) + v[i] * paso(0.5, 0.62, t[i]));
      return [de((i) => 0.5 + (m[i] - 0.5) * 0.85 + (g[i] - 0.5) * 0.24 - q[i] * 0.12 - p[i] * 0.12), de((i) => m[i] * 0.45 + g[i] * 0.16 - q[i] * 0.24 - p[i] * 0.16)];
    } },
    /** Pizarra: se parte en hojas, y cada hoja deja su escalón; un azul más frío o más morado por zonas y un liquen de vez en cuando. */
    pizarra: { lado: 1.7, color: 1.15, relieve: 0.95, haz: ({ nube, ruido, celdas, de }) => {
      const h = nube(3, 5, 4), r = ruido(5, 60), m = nube(4, 4, 4), e = de((i) => { const v = h[i] * 9; return (floor(v) + paso(0, 0.16, v - floor(v))) / 9; }), l = celdas(6, 6, (a, _, k) => (k[0] < 0.22 ? 1 - paso(0.08, 0.16 + k[1] * 0.16, a) : 0), 1.2);
      return [de((i) => 0.45 + (e[i] - 0.5) * 0.7 + (r[i] - 0.5) * 0.26 + (m[i] - 0.5) * 0.5 + l[i] * 0.16), de((i) => e[i] * 0.95 + r[i] * 0.14)];
    } },
    /** Paño de estandarte: sarga fina y, encima, el rombo con su flor, que solo se nota cuando le da la luz. */
    tela: { lado: 0.9, color: 0.75, relieve: 0.7, haz: ({ nube, de, n }) => {
      const m = nube(3, 3, 3), s = de((_, x, y) => 0.5 + 0.5 * sin(((x + y) / n) * 2 * PI * 44));
      const f = de((_, x, y) => { const u = (x * 2) / n, v = (y * 2) / n, a = u + v, b = u - v, p = a - floor(a) - 0.5, q = b - floor(b) - 0.5, d = sqrt(p * p + q * q), w = Math.atan2(q, p); return max(paso(0.43, 0.46, max(abs(p), abs(q))), paso(0.02, -0.02, d - 0.24 * (0.6 + 0.4 * abs(cos(2 * w))))); });
      return [de((i) => 0.45 + (f[i] - 0.4) * 0.26 + (s[i] - 0.5) * 0.14 + (m[i] - 0.5) * 0.5), de((i) => f[i] * 0.3 + s[i] * 0.22 + m[i] * 0.2)];
    } },
  },
  /** Todo lo añil o morado que no diga otra cosa es techo: pizarra. */
  capaDe(color) {
    const r = (color >> 16) / 255, g = ((color >> 8) & 255) / 255, b = (color & 255) / 255, a = max(r, g, b), i = min(r, g, b), l = (a + i) / 2, s = a === i ? 0 : (a - i) / (1 - abs(2 * l - 1));
    return b === a && r < b * 0.92 && s > 0.16 && l > 0.14 && l < 0.7 ? 'pizarra' : undefined;
  },
};
