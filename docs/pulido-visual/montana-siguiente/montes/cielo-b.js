// Las islas del cielo, B, «La montaña cosida»: una noche la montaña se soltó en tres pedazos. No se la llevó el viento porque la cosieron con cuerdas. Entre pedazo y pedazo se ve el cielo.
const FORMA = (() => {
  const H = hueco({ c: [25, 9], r: [35, 29] });
  const I = [isla({ c: [27, -5], r: [32, 22.6], y: 19.4, sube: 7, hondo: 4, s: 3, llano: 0.7, punta: 2, forma: 1, ladea: -0.05 }), isla({ c: [14.6, -8], r: [20, 14.6], y: 33.6, sube: 6, hondo: 2.8, s: 7, llano: 0.62, punta: 2, forma: 1, ladea: 0.085 }), isla({ c: [28, -10.4], r: [13, 10.4], y: 46.4, sube: 5.2, hondo: 3, s: 12, llano: 0.36, punta: 1.6, forma: 1, ladea: -0.05 }), isla({ c: [57, 3], r: [7.8, 6], y: 33, sube: 1.4, hondo: 8, s: 5, llano: 0.6 })];
  const cuerpo = (x, y, z) => { let d = 99; for (const i of I) d = Math.min(d, i.d(x, y, z)); return d; }, [A, B, C] = I;
  const e = (x, z, y, q) => [x, z, y, q], va = (i, g0, g1, y0, y1, n) => Array.from({ length: n }, (_, k) => i.en(mezcla(g0, g1, k / (n - 1)), mezcla(y0, y1, k / (n - 1))));
  const ruta = [...SALIDA_CIELO, e(-19.4, 33.6, 10.4, 'amarra'), e(-17.4, 27, 13.4), e(-13, 19.6, 17.4), ...va(A, 152, 30, 20.6, 25.8, 12), e(54.4, 5.6, 25.4, 'salto'), e(54.6, 0, 27.4), e(51.4, -4.4, 29.8), e(46.4, -6.4, 32.2), e(40.6, -6, 34.6), ...va(B, 12, 158, 35, 38.8, 11), e(-1, -4.6, 38.6, 'rama'), e(2, -2.4, 39.2, 'puente'), e(15.4, -4.6, 47, 'rama'), ...va(C, 142, 34, 47.4, 51, 7), e(33.4, -10.2, 51.3, 'rama'), e(28.4, -9.8, 51.6, 'rama')];
  const pone = ruta.map((q, i) => { if (q[3] || q.length < 3) return q; let j = i; while (j && !ruta[j][3]) j--; return ruta[j][3] ? [q[0], q[1], q[2], ruta[j][3]] : q; });
  /** La costura: de un filo al otro, en zigzag, como una bota. */
  const cose = (a, b, g0, g1, n) => Array.from({ length: n }, (_, k) => { const g = mezcla(g0, g1, k / n), h = mezcla(g0, g1, (k + 1) / n), [x0, z0] = a.en(k % 2 ? h : g, a.y + a.sube * 0.9, 0.2), p = b.en(k % 2 ? g : h, b.y + b.sube * 0.1, 0.3), q = a.en(k % 2 ? h : g, a.y + a.sube * 0.9, 0.2); void x0; void z0; return [[q[0], q[1], q[2]], [p[0], p[1], p[2]]]; });
  const alSuelo = [[172, -18, 8], [112, 6, 41], [58, 50, 38], [14, 70, 20]].map(([g, x, z]) => { const [a, b] = A.en(g, A.y + 0.5, 0.2); return [[x, z, 9.4], [a, b, A.y + 0.2]]; });
  return {
    losas: [], alza: 0.12, talud: 1.5, suyo: { cuerpo, I, H, CAMPS: [[4, 0.6, 27.4], [2.6, -8.6, 38.8]], SUELTAS: [[-15, 27, -2, 1.8], [67, 25, -8, 2.2], [-6, 43, -14, 1.7], [44, 45, -12, 1.8], [62, 48, -14, 1.5]], CUERDAS: [...alSuelo, ...cose(A, B, 150, 30, 8), ...cose(B, C, 150, 26, 6), [[52, 2, 23], [55.6, 3.6, 27.6]]], CAIDAS: [[[24, 5.4, 33.6], [24.4, 8.2, 26.2], 0.8, 1.2], [[36, 17, 18.6], [36.6, 20.4, 8.3], 1.2, 2]] },
    claros: [[25, 15, 38, 1.15]], suelo: H.suelo, ruta: pone,
    rellanos: { cabana: [...A.en(122, 22.6, -0.6).slice(0, 2), 3, 0.8, 1.3], torre: [0.4, -6, 2.6, 0.8, 1.3], cumbre: [28, -10.6, 3.2, 0.8, 1.3], osos: [56.8, 4.6, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { cabana: 23.4, torre: 38.7, cumbre: 51.6, osos: 34.4 }, sueltos: ['cabana', 'torre', 'cumbre', 'osos'], ...RIOS,
  };
})();
