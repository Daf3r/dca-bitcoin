// (869) Lo que este mapa le dice al juego de materiales (texturas.js): `fuerza`, cuánto se nota todo; `capas`, los materiales que solo hay aquí o los que cambian; `capaDe`, de qué
// material es una pieza de tal color, si no es el de siempre. El remendado: lienzo zurcido, paño gordo y metal gastado.
const { floor, abs, min, max, sin, PI } = Math, paso = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** La trama de un lienzo de `h` hilos por lado: uno por encima y otro por debajo. */
const lienzo = (de, n, h) => de((_, x, y) => { const u = (x * h) / n, v = (y * h) / n, a = sin((u - floor(u)) * PI), b = sin((v - floor(v)) * PI); return (floor(u) + floor(v)) % 2 ? a * (0.5 + 0.5 * b) : b * (0.5 + 0.5 * a); });
export const DEL_MUNDO = {
  fuerza: 0.75,
  capas: {
    /** Lienzo zurcido: la trama y, donde se rompió, un parche de otro tono con sus puntadas alrededor. */
    tela: { lado: 1.5, color: 0.9, relieve: 0.95, haz: ({ nube, de, n }) => {
      const t = lienzo(de, n, 42), m = nube(4, 4, 3), P = [[0.27, 0.3, 0.15, 0.12, 0.4], [0.74, 0.7, 0.12, 0.16, 1]];
      const q = de(() => 0), k = de((i, x, y) => { let s = 0; for (const [a, b, w, h, c] of P) { const X = abs(x / n - a) - w, Y = abs(y / n - b) - h, d = max(X, Y), o = X > Y ? y : x; if (d < 0) s = c; q[i] = max(q[i], paso(0.022, 0.012, abs(d + 0.004)) * paso(0.62, 0.5, abs(((o * 26) / n) % 1 - 0.5) * 2)); } return s; });
      return [de((i) => 0.42 + t[i] * 0.2 + (m[i] - 0.5) * 0.45 + (k[i] === 1 ? 0.13 : k[i] ? -0.12 : 0) + q[i] * 0.4), de((i) => t[i] * 0.4 + (k[i] ? 0.12 : 0) + q[i] * 0.35 + m[i] * 0.2)];
    } },
    /** Paño gordo, para lo grande (la montaña es de tela): cordoncillo, arrugas flojas y pelusa. */
    pano: { lado: 1.6, color: 0.85, relieve: 1, haz: ({ nube, ruido, de, n }) => { const m = nube(3, 3, 4), f = ruido(100), w = nube(4, 3, 3), c = de((i, x, y) => 0.5 + 0.5 * sin(((x + 2 * y) / n) * 2 * PI * 15 + (w[i] - 0.5) * 2.5)); return [de((i) => 0.45 + (c[i] - 0.5) * 0.2 + (m[i] - 0.5) * 0.7 + (f[i] - 0.5) * 0.24), de((i) => c[i] * 0.4 + w[i] * 0.55 + f[i] * 0.1)]; } },
    /** (876) Tejido de punto y canasto, en metros: los de siempre son de la talla de un oso. */
    tejido: { de: 'punto', lado: 0.34 }, cesto: { de: 'mimbre', lado: 0.62 },
    /** (876) Lámina cepillada: rayitas finas a lo largo y nada de manchas. */
    lamina: { lado: 0.7, color: 0.42, relieve: 0.1, haz: ({ nube, ruido, de }) => { const r = ruido(2, 150), q = ruido(3, 60), m = nube(3, 9, 2); return [de((i) => 0.5 + (r[i] - 0.5) * 0.34 + (q[i] - 0.5) * 0.18 + (m[i] - 0.5) * 0.1), de((i) => r[i] * 0.6 + q[i] * 0.3)]; } },
    /** Metal gastado: rayones largos, golpes, la pintura que ya se fue de los filos y óxido en los huecos. */
    metal: { lado: 1.5, color: 1.05, relieve: 0.8, haz: ({ nube, ruido, celdas, de }) => {
      const c = celdas(7, 7, (a, _, k) => (k[0] < 0.4 ? 1 - 0.8 * (1 - paso(0, 0.42, a)) * k[1] : 1), 0.4), m = nube(4, 4, 4), r = ruido(4, 110), z = nube(3, 3, 2), o = nube(6, 6, 4), y = de((i) => paso(0.78, 0.86, r[i]) * paso(0.4, 0.6, z[i])), s = de((i) => paso(0.6, 0.7, o[i]));
      return [de((i) => 0.52 + (m[i] - 0.5) * 0.6 + y[i] * 0.24 - s[i] * 0.3 + (c[i] - 0.9) * 0.3), de((i) => c[i] * 0.7 - y[i] * 0.1 - s[i] * 0.12 + m[i] * 0.12)];
    } },
  },
};
