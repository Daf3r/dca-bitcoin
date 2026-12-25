// La montaña del pueblo (borrador): seis terrazas de piedra que se ladean una para cada lado, y por ellas sube la calle, de vuelta en vuelta, entre casas y café. De noche se prenden las ventanas hasta donde va «Tú».
const FORMA = (() => {
  const { abs, cos, sin, sign, PI, hypot } = Math, CX = 25, CZ = -4;
  /** Cada terraza: medio ancho, medio hondo, por dónde entra y sale la calle (en grados: 180, a la izquierda) y de qué altura a cuál. */
  const TERRAZAS = [
    { rx: 38, rz: 36, a: [126, 7], y: [14.6, 21] }, { rx: 31.6, rz: 29.4, a: [9, 171], y: [21, 27.6] }, { rx: 25.4, rz: 23.2, a: [170, 10], y: [27.6, 34] },
    { rx: 19.6, rz: 17.6, a: [11, 168], y: [34, 40.2] }, { rx: 14, rz: 12.2, a: [166, 14], y: [40.2, 46] }, { rx: 8.4, rz: 7.2, a: [20, 120], y: [46, 50] },
  ].map((t, k) => ({ ...t, cx: CX + [0, 0.6, -0.5, 0.4, -0.3, -0.6][k], P: 2.35 }));
  // Nadie levanta un muro a compás: cada terraza sigue la falda, con sus entrantes.
  const onda = (t, dx, dz) => { const r = hypot(dx, dz) || 1; return 1 + (ruido((dx / r) * 1.7 + t.rx, (dz / r) * 1.7 + t.rz) - 0.5) * 0.2 * tope((t.rx - 6) / 14); };
  const en = (t, g, entra) => { const a = (g * PI) / 180, c = cos(a), s = sin(a), X = (t.rx - entra) * sign(c) * abs(c) ** (2 / t.P), Z = (t.rz - entra) * sign(s) * abs(s) ** (2 / t.P), k = onda(t, X, Z); return [t.cx + X * k, CZ + Z * k]; };
  for (const t of TERRAZAS) { const [x0] = en(t, t.a[0], 2.2), [x1] = en(t, t.a[1], 2.2); t.piso = (x) => mezcla(t.y[0], t.y[1], tope((x - x0) / (x1 - x0), t.a[0] > 90 && t.a[0] < 140 ? -0.3 : -0.06, 1.05)); }
  const planta2 = (t, x, z, y) => { const o = onda(t, x - t.cx, z - CZ), u = abs(x - t.cx) / t.rx / o, v = abs(z - CZ) / t.rz / o, k = (u ** t.P + v ** t.P) ** (1 / t.P); return (k - 1) * Math.min(t.rx, t.rz) * 0.96 - Math.max(0, t.piso(x) - y) * 0.055; };
  const muros = (x, y, z) => { let d = 99; for (const t of TERRAZAS) d = Math.min(d, Math.max(planta2(t, x, z, y), y - t.piso(x))); return d + ruido3(x, y, z, 0.35) * 0.5; };
  // La montaña de verdad: el peñón que asoma detrás de las casas, con su bosque, y en él se apoya todo.
  const PICOS = [pico(16.5, -17, 37, [[-30, 1.5], [30, 1.6], [95, 1.35], [150, 1.25], [205, 1.3], [270, 1.5]]), pico(1, -13, 29, [[20, 1.2], [84, 1.3], [140, 1.3], [200, 1.25], [270, 1.2]]), pico(42, -17, 32, [[-14, 1.3], [60, 1.5], [110, 1.3], [170, 1.3], [270, 1.3]]), pico(58, -11, 24, [[-10, 1.1], [60, 1.2], [120, 1.2], [190, 1.2], [270, 1.2]]), pico(-13, -7, 22.5, [[0, 1.2], [80, 1.1], [150, 1.05], [220, 1.1], [280, 1.1]])];
  const cerro = (x, z) => { let h = -99; for (const p of PICOS) h = Math.max(h, p(x, z)); return h; };
  const monte = (x, y, z) => (y - cerro(x, z)) * 0.62 + ruido3(x, y, z, 0.12) * 2.2 + ruido3(x, y, z, 0.4) * 0.7;
  /** Los dos miradores: el de la torre y el de los tres, cada uno en su baluarte. */
  const baluarte = (o, y0, a, b) => (x, y, z) => Math.max((hypot((x - o[0]) / a, (z - o[1]) / b) - 1) * Math.min(a, b) - Math.max(0, o[2] - y) * 0.06, y - o[2], y0 - y);
  const TORRE = [-6.6, 3.4, 27.3], OSOS = [48.8, 1.2, 41.2], BAL = [baluarte(TORRE, 9, 4.4, 4.2), baluarte(OSOS, 26, 5.7, 4.6)];
  const obra = (x, y, z) => Math.min(muros(x, y, z), BAL[0](x, y, z), BAL[1](x, y, z)), cuerpo = (x, y, z) => Math.min(obra(x, y, z), monte(x, y, z));
  const calle = TERRAZAS.flatMap((t, k) => { const n = Math.round((t.rx * abs(t.a[1] - t.a[0])) / 57.3 / 3.4); return Array.from({ length: n + 1 }, (_, i) => { const g = mezcla(t.a[0], t.a[1], i / n), [x, z] = en(t, g, 2.2); return [x, z, t.piso(x) + 0.05, 'rama']; }); });
  void frenteDe; void pegados; void resta; void huevo; void hueso; void une;
  return {
    losas: [], alza: 0.12, talud: 1.5, suyo: { cuerpo, obra, monte, cerro, TERRAZAS, en, CZ },
    claros: [[25, 14, 36, 1.35]],
    suelo(x, z, hoy) { return Math.max(-suave(-hoy, -12.6, 2.4), Math.min(12.4, cerro(x, z) - 3)); },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-12.4, 62.6], [-11.4, 55.4], [-6, 50.4], [-0.6, 45.6], [1.6, 39.6], [0.4, 33.6], ...calle, [22.4, -2.4, 50.4]],
    rellanos: { cabana: [-8.4, 41, 4, 2.2, 1.4], torre: [-6.8, 3.2, 2.6, 0.8, 1.3], cumbre: [23, -5, 3.2, 0.8, 1.3], osos: [48.8, 1.2, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { torre: 27.3, cumbre: 50.4, osos: 41.2 }, sueltos: ['torre', 'cumbre', 'osos'],
    rioAlto: [[25, 34], [25, 38], [25.2, 44], [25.8, 47.4], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
