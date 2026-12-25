// El reino de la montaña (borrador): una peña con tres anillos de muralla. Cada puerta es un campamento, el camino las cruza todas y arriba está la capital, con la bandera de siempre. Aparte, en su propio risco, la torre de los libros.
const FORMA = (() => {
  const { abs, cos, sin, hypot, PI, max, min } = Math;
  /** Cada peldaño de la peña: su centro, medio ancho, medio hondo, cuánto se deforma y a qué altura va su piso. */
  const PENAS = [
    { cx: 22, cz: -6, rx: 40, rz: 35, on: 0.13, s: 3, piso: (x) => mezcla(13, 18.6, tope((x - 5) / 51)) },
    { cx: 13, cz: -6, rx: 27, rz: 21, on: 0.12, s: 21, piso: (x) => mezcla(27.5, 31, tope((x - 9) / 25)) },
    { cx: 17, cz: -12, rx: 17, rz: 12, on: 0.1, s: 47, piso: () => 39 },
    { cx: 53, cz: -6, rx: 9.2, rz: 8.6, on: 0.16, s: 71, piso: (x) => mezcla(33.4, 35.6, tope((x - 46) / 6)) },
    { cx: 15.6, cz: -11.6, rx: 11.6, rz: 6.6, on: 0.08, s: 83, piso: () => 46.2 },
    { cx: 22.8, cz: -10, rx: 6, rz: 5.4, on: 0.08, s: 91, piso: () => 50.35 },
  ];
  /** Hasta dónde llega el piso en esa dirección. */
  const llega = (t, c, s) => ((abs(c) / t.rx) ** 2.3 + (abs(s) / t.rz) ** 2.3) ** (-1 / 2.3) * (1 + (ruido(c * 2.1 + t.s, s * 2.1 - t.s) - 0.5) * 2 * t.on);
  /** Un punto del borde de la peña `k`, a `g` grados (180, a la izquierda; 90, a quien mira), `entra` metros hacia adentro. */
  const en = (k, g, entra = 0) => { const t = PENAS[k], a = (g * PI) / 180, c = cos(a), s = sin(a), r = llega(t, c, s) - entra; return [t.cx + c * r, t.cz + s * r]; };
  // La roca se ensancha hacia abajo, a bocados: la muralla se le para encima.
  const pena = (t, x, y, z) => {
    const p = t.piso(x), f = p - y; if (f < -9) return 9; const dx = x - t.cx, dz = z - t.cz, r = hypot(dx, dz) || 1, g = r - llega(t, dx / r, dz / r); if (g > 24) return g - 14;
    const q = paso(3.2, 6.6, f + ruido3(x, 0, z, 0.3) * 3.4), tosco = ruido3(x, y, z, 0.13) * 4.6 + ruido3(x, y, z, 0.36) * 1.7;
    return max((g + 0.75 - q * (1.7 + max(0, f - 5) * 0.26 + tosco)) * 0.8, -f);
  };
  // Los riscos que mandan: suben más que las murallas y entre ellos se mete el reino.
  const RISCOS = [pico(-2, -21, 57, [[-30, 1.9], [12, 2.5], [62, 2.1], [98, 1.75], [140, 1.42], [184, 1.18], [235, 1.3], [300, 1.5]]), pico(-15, -8, 38, [[-10, 1.9], [48, 2.1], [102, 1.8], [160, 1.45], [205, 1.2], [280, 1.4]]), pico(-23, 6, 25.5, [[-10, 1.4], [60, 1.7], [115, 1.5], [185, 1.2], [280, 1.3]]),
    pico(35, -29, 45, [[-8, 1.4], [58, 1.75], [118, 2.1], [190, 1.7], [270, 1.5]]), pico(66.5, -14, 38, [[-14, 1.35], [40, 1.6], [92, 2.1], [150, 2.2], [200, 1.9], [270, 1.5]]), pico(76, -3, 23.5, [[-10, 1.1], [70, 1.4], [130, 1.5], [200, 1.4], [280, 1.3]]),
    // Un peñasco entre la calle y la rampa, y otro que rompe la muralla de abajo.
    pico(40.4, 15.4, 23.6, [[-10, 2.4], [60, 2.6], [120, 2.3], [200, 2.2], [280, 2]]), pico(46.6, 25.4, 18.6, [[-20, 1.8], [50, 1.9], [110, 2.2], [190, 1.8], [280, 2.6]]), pico(-0.4, -4, 36.4, [[0, 2.4], [60, 2.6], [120, 2.4], [200, 1.8], [280, 1.6]])];
  const cerro = (x, z) => { let h = -99; for (const p of RISCOS) h = max(h, p(x, z)); return h; };
  const risco = (x, y, z) => (y - cerro(x, z)) * 0.5 + ruido3(x, y, z, 0.12) * 2.6 + ruido3(x, y, z, 0.38) * 0.9;
  const monte = (x, y, z) => { let d = risco(x, y, z); for (const t of PENAS) d = min(d, pena(t, x, y, z)); return d; };
  // ── El camino ──
  const calle1 = [112, 104, 96, 88, 80, 72, 64, 56, 48, 40, 33].map((g) => { const [x, z] = en(0, g, 3.2); return [x, z, PENAS[0].piso(x) + 0.05, 'rama']; });
  const rampa = [30, 38, 47, 56, 65, 74, 83, 92, 101, 109].map((g, i, l) => { const [x, z] = en(1, g, -2.5); return [x, z, mezcla(20.6, 27.1, i / (l.length - 1)), 'rama']; });
  const calle2 = [101, 92, 83, 74, 65, 56, 47, 38, 29].map((g) => { const [x, z] = en(1, g, 2.9); return [x, z, PENAS[1].piso(x) + 0.05, 'rama']; });
  const PUERTAS = [[2.2, 26.4, 12.9, 0.06], [3.4, 14, 27.45, 0.72], [33.6, -3.2, 39.05, 0.95]]; // [x, z, y, hacia dónde mira]
  const sube3 = [[28.6, -2.2, 39.9], [22.6, -1.6, 42], [16, -1.6, 44.1], [9.4, -2, 45.8], [6.4, -4.4, 46.3], [8.6, -6.9, 46.8], [13.6, -7.2, 48.4], [18.4, -7.6, 50], [22.3, -8, 50.4]].map((q) => [...q, 'rama']);
  const ruta = [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-12.4, 62.6], [-11.4, 55.4], [-6, 50.4], [-0.6, 45.6], [1.8, 39.6], [1.8, 33.4], [2.2, 26.4, 12.9, 'rama'], [4, 23, 13, 'rama'], ...calle1,
    ...[[58.6, 6.6, 18.9], [55.4, 3.6, 19.2], [49, 6.4, 19.8]].map((q) => [...q, 'rama']), ...rampa, [3.4, 14, 27.45, 'rama'], [-0.6, 9.4, 27.5, 'rama'], [-1, 4.4, 27.5, 'rama'], [3.4, 2.6, 27.5, 'rama'], [6.6, 6.6, 27.5, 'rama'], ...calle2,
    [37.6, -0.2, 31.6, 'rama'], [42, -0.4, 32.7, 'rama'], [46.4, -0.4, 33.7, 'rama'], [50.4, -1.4, 34.9, 'rama'], [50.8, -4.2, 35.7, 'rama'], [47, -5.6, 36.7, 'rama'], [42, -5.2, 37.9, 'rama'], [37.6, -4.6, 38.9, 'rama'], [33.6, -3.2, 39.05, 'rama'], ...sube3];
  // ── La obra: lo que levantaron encima. ──
  /** Lo macizo que va debajo de un tramo del camino, hasta `y0`; `ojos`: los arcos de un puente, [de 0 a 1, medio ancho, cuánto baja la clave]. */
  const bajo = (l, y0, medio, ojos = null) => { const L = []; let s = 0; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], d = hypot(b[0] - a[0], b[1] - a[1]); L.push([a, b, s, d]); s += d; }
    return (x, y, z) => { let m = 99, yy = 0, u = 0; for (const [a, b, de, d] of L) { const ex = b[0] - a[0], ez = b[1] - a[1], t = tope(((x - a[0]) * ex + (z - a[1]) * ez) / (d * d)), h = hypot(x - a[0] - ex * t, z - a[1] - ez * t); if (h < m) { m = h; yy = mezcla(a[2], b[2], t); u = de + d * t; } }
      let q = max(m - medio, y - yy + 0.25, y0 - y); if (ojos) for (const [c, w, k] of ojos) q = max(q, w - hypot(u - c * s, max(0, y - (yy - k - w)))); return q; }; };
  const PUENTES = [bajo([[36, -0.2, 31.3], [42, -0.4, 32.7], [47.6, -0.6, 34]], 19, 2.6, [[0.5, 3.4, 1.5]]), bajo([[48.6, -5, 36.3], [42, -5.2, 37.9], [36, -4, 39]], 22, 2.55, [[0.5, 3.6, 1.5]])];
  const obra = (x, y, z) => { let d = 99; for (const f of PUENTES) d = min(d, f(x, y, z)); return d; };
  const cuerpo = (x, y, z) => min(obra(x, y, z), monte(x, y, z));
  void frenteDe; void pegados; void resta; void huevo; void hueso; void une;
  return {
    losas: [], alza: 0.12, talud: 1.5, suyo: { cuerpo, obra, monte, risco, cerro, PENAS, en, PUERTAS },
    claros: [[24, 14, 36, 1.35]],
    suelo(x, z, hoy) { return max(-suave(-hoy, -12.6, 2.4), min(12.4, cerro(x, z) - 3)); },
    ruta,
    rellanos: { cabana: [-10.4, 36.4, 4, 2.2, 1.4], torre: [12.2, 8, 2.6, 0.8, 1.3], cumbre: [23, -8.4, 3.2, 0.8, 1.3], osos: [57.6, 1.6, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { torre: 27.96, cumbre: 50.4, osos: 35.8 }, sueltos: ['torre', 'cumbre', 'osos'],
    rioAlto: [[30.4, 31.6], [29.6, 35], [28.4, 39.6], [27.2, 44.4], [26.6, 47.6], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
