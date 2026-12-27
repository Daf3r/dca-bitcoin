// ── Los animales de los pinares. Este texto entra en animales.js, antes de HACER: medidas en centésimas de su alto, el frente hacia +z y los pies en y = 0. ──
/** La grulla de los estanques: blanca, cuello y cola oscuros y una gorrita roja. Está parada en un pie, mira, y a ratos baja el pico al agua o abre las alas. */
function grullaDeAqui({ obj, pieza }) {
  const B = '#fdfaf2', N = '#2f3444', G = '#6b6f78', PICO = '#c9a24a', ROJO = '#d8402c';
  const pata = (l) => pieza(obj, [4.4 * l, 38, -2], (m) => { m.tubo([[4.4 * l, 39, -2], [4.4 * l, 20, 0.4], [4.4 * l, 2, -1]], (t) => mezcla(1.5, 0.9, t), G, { n: 7, tramos: 6 }); m.esfera(1.35, G, { x: 4.4 * l, y: 20, z: 0.4, n: 8 }); for (const a of [-0.5, 0, 0.5]) m.tubo([[4.4 * l, 1.2, -1], [4.4 * l + Math.sin(a) * 7, 0.7, -1 + Math.cos(a) * 7]], (t) => mezcla(1.1, 0.5, t), G, { n: 6, tramos: 2 }); });
  const patas = [-1, 1].map(pata);
  const cuerpo = pieza(obj, [0, 40, -2], (m) => {
    m.tubo([[0, 47, -22], [0, 46, -12], [0, 47, 0], [0, 52, 10], [0, 57, 13]], tabla([[0, 5], [0.24, 12.4], [0.55, 14.6], [0.84, 9], [1, 5.4]]), B, { n: 28, tramos: 28 });
    bola(m, B, 0, 47, -21, 6.4, 6, 7);
    // La cola: plumas oscuras que caen en abanico.
    for (const [a, h, k] of [[-0.42, 21, 0], [0.42, 21, 0], [-0.2, 24, 1], [0.2, 24, 1], [0, 25, 2]]) m.en({ x: a * 8, y: 51 - k * 0.6, z: -17, ry: Math.PI + a, rx: 2.02 }, () => hoja(m, h, [[0, 3], [0.4, 5.4], [0.8, 4.2], [1, 0]], 1.7, N, { n: 10 }));
  });
  const cuello = pieza(cuerpo, [0, 57, 12], (m) => {
    m.tubo([[0, 55, 11], [0, 63, 16], [0, 73, 14], [0, 82, 10], [0, 89, 11]], (t) => mezcla(5.4, 3, Math.sqrt(t)), (_x, y) => mezclaColor(B, N, paso(57, 61, y)), { n: 14, tramos: 24 });
  });
  const cabeza = pieza(cuello, [0, 89, 11], (m) => {
    bola(m, B, 0, 91.6, 12.4, 6.4, 6, 7.2, { n: 22, k: 16 });
    bola(m, N, 0, 88.4, 12.2, 5.2, 4.2, 6);
    m.torno([[0, 17], [0.8, 13], [2.1, 3], [2.4, 0], [0, 0]].map(([r, y]) => [r, y]).reverse(), PICO, { y: 90.4, z: 17.4, rx: Math.PI / 2 + 0.1, n: 12 });
    m.sin(() => bola(m, ROJO, 0, 96.2, 12.6, 4.4, 2, 5, { n: 16, k: 9 }));
    for (const l of [-1, 1]) rubor(m, 5.2 * l, 89.6, 15.4, 1.1 * l, 1.7);
  });
  const ojos = pieza(cabeza, [0, 92.6, 16], (m) => { for (const l of [-1, 1]) ojo(m, 4.7 * l, 92.8, 16, 1.7, 0.85 * l); });
  const alas = [-1, 1].map((l) => pieza(cuerpo, [11 * l, 55, 4], (m) => m.en({ x: 12 * l, y: 53, z: 6, ry: 0.06 * l, rx: -1.72, rz: 0.2 * l }, () => { hoja(m, 33, [[0, 5], [0.3, 11], [0.66, 10], [0.9, 5], [1, 0]], 2.6, B, { n: 14 }); m.en({ y: 14, z: -0.6 }, () => hoja(m, 24, [[0, 4], [0.4, 7.6], [0.8, 5], [1, 0]], 1.8, N, { n: 10 })); })));
  return (t, f, { anda = 0, zanco = 0, pica: come = 1 } = {}) => {
    const w = zanco * 2 * Math.PI, r = rato(t, f, 11, 3.6), k = paso(0, 0.24, r) * (1 - paso(0.74, 1, r)) * come * (1 - anda), v = rato(t, f + 6.4, 17, 2.8), bate = paso(0, 0.2, v) * (1 - paso(0.78, 1, v)) * (1 - anda) * (1 - k), alza = (1 - anda) * (1 - k) * (1 - bate) * paso(-0.2, 0.3, Math.sin(t * 0.21 + f));
    cuerpo.rotation.set(0.34 * k - 0.14 * bate, 0, 0.03 * anda * Math.sin(w)); cuerpo.scale.y = 1 + 0.01 * Math.sin(t * 1.6 + f);
    cuello.rotation.set(1.16 * k - 0.1 * bate + 0.1 * anda * Math.sin(2 * w), 0.34 * otea(t, f, 5) * (1 - k) * (1 - 0.7 * anda), 0);
    cabeza.rotation.set(0.4 * k - 0.06 * bate, 0.5 * otea(t, f + 2, 4) * (1 - k), 0.1 * otea(t, f + 5, 6) * (1 - k));
    alas.forEach((a, i) => { const l = i ? 1 : -1; a.rotation.set(0, 0, l * bate * (1.05 + 0.34 * Math.sin(t * 8.5))); });
    patas.forEach((p, i) => { p.rotation.x = 0.5 * anda * Math.sin(w + (i ? Math.PI : 0)) - (i ? 0.72 * alza : 0); p.scale.y = i ? 1 - 0.34 * alza : 1; });
    parpadea(ojos, t, f);
  };
}
/** El tejoncito del monte: gris tostado, redondo, con antifaz y la cola peluda de anillos. Camina con el hocico bajo, escarba y se sienta a mirar. */
function tejonDeAqui({ obj, pieza }) {
  const G = '#a58b70', O = '#5b4638', P = '#f3e6cd';
  const cuerpo = pieza(obj, [0, 20, -14], (m) => {
    m.tubo([[0, 27, -34], [0, 32, -20], [0, 33, 0], [0, 33, 15]], tabla([[0, 12], [0.3, 22], [0.66, 22.6], [1, 16]]), (x, y) => mezclaColor(P, G, paso(15, 24, y)), { n: 32, tramos: 28 });
    bola(m, G, 0, 27.6, -34, 12.6, 12.4, 9); bola(m, G, 0, 33, 14, 16.4, 15.6, 11);
  });
  const PATAS = [[-1, 9, 0], [1, 9, 0.5], [-1, -26, 0.5], [1, -26, 0]].map(([l, z, w]) => ({ l, del: z > 0, w, g: pieza(obj, [11 * l, 20, z], (m) => { m.tubo([[11 * l, 22, z], [12 * l, 11, z + 1], [12 * l, 4, z + 2]], (t) => mezcla(7.4, 5.4, t), O, { n: 14, tramos: 7 }); bola(m, O, 12 * l, 3.4, z + 4, 5.8, 3.6, 7.2); }) }));
  const cola = pieza(cuerpo, [0, 28, -40], (m) => m.tubo([[0, 28, -39], [0, 31, -52], [0, 39, -64], [0, 49, -69]], tabla([[0, 6], [0.4, 11.6], [0.8, 10], [1, 4]]), (_x, y, z) => (Math.sin((y - z) * 0.31) > 0.1 ? G : O), { n: 22, tramos: 34 }));
  const cabeza = pieza(cuerpo, [0, 38, 18], (m) => {
    const cara = enBola(0, 45, 24, 20.6, 17.6, 17.4);
    bola(m, G, 0, 45, 24, 20.6, 17.6, 17.4, { n: 32, k: 22 });
    // El antifaz, los cachetes claros y el hocico.
    for (const l of [-1, 1]) { m.sin(() => m.en({ x: 9.4 * l, y: 46.6, z: cara(9.4, 46.6) - 2.6, ry: 0.5 * l, rz: 0.36 * l }, () => bola(m, O, 0, 0, 0, 8.4, 6.4, 3.4, { n: 20, k: 12 }))); m.sin(() => m.en({ x: 13 * l, y: 38.4, z: cara(13, 38.4) - 2, ry: 0.8 * l }, () => bola(m, P, 0, 0, 0, 6, 5.4, 3, { n: 16, k: 10 }))); }
    m.sin(() => bola(m, P, 0, 54.6, cara(0, 54.6) - 1.6, 3.6, 6.6, 2.4, { n: 14, k: 10 }));
    bola(m, P, 0, 39.4, 38, 8, 6.4, 8.4, { n: 20, k: 14 }); m.sin(() => { bola(m, TINTA, 0, 42.6, 45.4, 3.3, 2.5, 2.2, { n: 12, k: 8 }); bola(m, '#ffffff', -1, 43.8, 47, 0.9, 0.5, 0.5, { n: 7, k: 5 }); });
    for (const l of [-1, 1]) { linea(m, [[0, 38.4, 46.4], [1.8 * l, 36.4, 45.6], [4.4 * l, 36.8, 44.2]], 0.5); bola(m, G, 13.6 * l, 60.6, 18, 5.6, 6.2, 3.4); m.sin(() => bola(m, O, 13.4 * l, 60.4, 20.4, 3.3, 3.9, 1.8, { n: 12, k: 8 })); rubor(m, 14.4 * l, 42.4, cara(14.4, 42.4) + 0.4, 0.9 * l, 2.6); }
  });
  const ojos = pieza(cabeza, [0, 47, 38], (m) => { const cara = enBola(0, 45, 24, 20.6, 17.6, 17.4); for (const l of [-1, 1]) ojo(m, 8.4 * l, 47, cara(8.4, 47) + 0.7, 3.2, 0.46 * l); });
  return (t, f, { anda = 0, zanco = 0, escarba = 0, salto = 0 } = {}) => {
    const w = zanco * 2 * Math.PI, r = rato(t, f, 9, 2.8), k = Math.max(escarba, paso(0, 0.2, r) * (1 - paso(0.8, 1, r)) * (1 - anda));
    cuerpo.rotation.set(0.1 * k, 0, 0.05 * anda * Math.sin(w)); cuerpo.scale.y = 1 + 0.014 * Math.sin(t * 1.8 + f); cuerpo.position.y = 20 + (salto ? 8 * Math.sin(Math.PI * salto) : 0) + 1.1 * anda * Math.abs(Math.sin(w));
    cabeza.rotation.set(0.34 * k + 0.12 * anda + 0.05 * k * Math.sin(t * 11), 0.55 * otea(t, f, 4) * (1 - k) * (1 - 0.8 * anda), 0.12 * otea(t, f + 3, 6) * (1 - anda));
    cola.rotation.set(0.1 * Math.sin(t * 1.4 + f), 0.3 * Math.sin(t * 1.1 + f) * (1 - 0.5 * anda), 0);
    PATAS.forEach(({ g, del, w: q, l }) => { g.rotation.x = 0.55 * anda * Math.sin(w + q * 2 * Math.PI) - (del ? k * (0.3 + 0.3 * Math.sin(t * 11 + (l > 0 ? Math.PI : 0))) : 0); });
    parpadea(ojos, t, f);
  };
}
