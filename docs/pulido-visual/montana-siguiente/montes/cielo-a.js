// Las islas del cielo, A, «La flota»: la montaña grande flota al revés, como un trompo, encima de su hueco; dos islas más chicas van subiendo hasta ella. Todas, amarradas como barcos.
const FORMA = (() => {
  const H = hueco({ c: [27, 10], r: [33, 28] });
  const I = [isla({ c: [-10, 14.6], r: [9.8, 7.8], y: 20.6, sube: 2.4, hondo: 8, s: 3, llano: 0.55 }), isla({ c: [11, 14], r: [7.6, 6.2], y: 25.2, sube: 1.8, hondo: 6.6, s: 8, llano: 0.55 }), isla({ c: [32, -8], r: [25, 18.6], y: 35, sube: 16.6, hondo: 17, s: 5, llano: 0.13, punta: 0.8, forma: 0.86 }), isla({ c: [56.4, 7.4], r: [8.2, 6], y: 26.8, sube: 1.4, hondo: 9, s: 12, llano: 0.6 })];
  const cuerpo = (x, y, z) => { let d = 99; for (const i of I) d = Math.min(d, i.d(x, y, z)); return d; }, [A, B, C] = I;
  const e = (x, z, y, q) => [x, z, y, q];
  const ruta = [...SALIDA_CIELO, e(-19.6, 35.4, 10.4, 'amarra'), e(-19.4, 30, 13.8), e(-18.4, 24.4, 17.8), A.en(152, 21.6), A.en(130, 21.9), A.en(108, 22.2), A.en(86, 22.4), A.en(62, 22.6), A.en(38, 22.8), e(-1.4, 17.6, 23, 'puente'), e(4.6, 17.4, 25.8, 'rama'), B.en(130, 26), B.en(106, 26.2), B.en(82, 26.4), B.en(56, 26.7), B.en(32, 27),
    e(19.6, 17.6, 27.6, 'salto'), e(25.6, 20, 29.2), e(32, 20.6, 31), e(38, 19.4, 32.9), e(43, 16, 34.8), e(45.6, 11.6, 36.2), C.en(52, 37), C.en(64, 37.6), C.en(78, 38.7), C.en(92, 39.8), C.en(106, 40.9), C.en(122, 42), C.en(138, 43), C.en(152, 43.8), C.en(168, 44.6), C.en(166, 45.4, 0.1), C.en(150, 46, 0.2), C.en(132, 46.7), C.en(112, 47.4), C.en(92, 48.2), C.en(70, 49.1), C.en(46, 50), C.en(18, 50.9, 0.6), e(32.4, -7.4, 51.6, 'rama')];
  const pone = ruta.map((q, i) => { if (q[3] || q.length < 3) return q; let j = i; while (j && !ruta[j][3]) j--; return ruta[j][3] ? [q[0], q[1], q[2], ruta[j][3]] : q; });
  return {
    losas: [], alza: 0.12, talud: 1.5, suyo: { cuerpo, I, H, CAMPS: [[-11.4, 14.2, 22.8], [11.6, -5, 44.4]], SUELTAS: [[-24, 30, 2, 2], [68, 34, -12, 2.4], [4, 40, -14, 1.9], [48, 21, 20, 1.6], [62, 47, -16, 1.7], [-1, 31, 2, 1.4]],
      CUERDAS: [[[-25, 27, 9.4], [-16.6, 14, 17.4]], [[-4.6, 34.8, 9.4], [8, 15, 20.6]], [[72, 26, 10.6], [51, -3, 30.6]], [[66, 38, 9.4], [58.2, 9, 21.8]], [[-14, -2, 9.4], [12, -6, 31]]], CAIDAS: [[[39, 7, 34.6], [39.6, 12.4, 8.3], 1.1, 2.1]], CORAZON: [32, 15.6, -7, 2, 6.4], },
    claros: [[27, 16, 37, 1.15]], suelo: H.suelo, ruta: pone,
    rellanos: { cabana: [...A.en(100, 22.2, -0.6).slice(0, 2), 3.4, 0.8, 1.3], torre: [12.4, -3.8, 2.6, 0.8, 1.3], cumbre: [32, -8.4, 3.2, 0.8, 1.3], osos: [56.2, 9, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { cabana: 22.3, torre: 44.6, cumbre: 51.6, osos: 28.2 }, sueltos: ['cabana', 'torre', 'cumbre', 'osos'], ...RIOS,
  };
})();
