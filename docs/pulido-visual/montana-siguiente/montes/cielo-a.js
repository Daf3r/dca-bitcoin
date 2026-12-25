// Las islas del cielo, A, «La flota», segunda vuelta: la isla mayor navega. Es larga, con popa y proa; en su cumbre, un gran mástil con sus velas. Del pueblo se va por los campos hasta la laguna, por un muelle hasta la amarra, y por la amarra al cielo.
/** Una isla con forma de nave: `y`, su cubierta a media eslora, que sube hacia la proa y hacia la popa; `sube`, la loma; `picos`, las puntas que cuelgan: [x, z, medio ancho, medio hondo, cuánto cuelga, qué tan afilada]. */
function nave({ c: [cx, cz], r: [rx, rz], y, sube, picos, s, llano = 0.13, forma = 0.86 }) {
  const cubierta = (x) => { const u = (x - cx) / rx; return y + 3.4 * Math.max(0, u) ** 2.2 + 1.7 * Math.max(0, -u) ** 2.4; }, angosta = (x) => 1 - 0.46 * tope((x - cx) / rx) ** 2;
  const q = (x, z) => { const u = (x - cx) / rx, v = (z - cz) / (rz * angosta(x)), a = Math.atan2(v, u); return Math.hypot(u, v) / (1 + 0.04 * Math.sin(2 * a + s) + 0.04 * Math.sin(3 * a + s * 2.1) + 0.03 * Math.sin(5 * a + s * 3.3)); };
  const alto = (k, x = cx) => cubierta(x) + sube * tope((1 - k) / (1 - llano)) ** forma;
  const bajo = (k, x = cx, z = cz) => { let h = 0; for (const [px, pz, a, b, H, p] of picos) { const d = Math.hypot((x - px) / a, (z - pz) / b); if (d < 1) h = Math.max(h, H * (1 - d) ** p); } return cubierta(x) - 1.5 - 3.4 * tope((1 - k) / 0.3) - h * paso(0, 0.22, 1 - k); };
  const en = (g, h, sale = 0.5) => { const a = g * RAD, c = Math.cos(a), n = Math.sin(a); let k = 0.8, x = cx, z = cz; for (let i = 0; i < 9; i++) { k = 1 - (1 - llano) * tope((h - cubierta(x)) / sube) ** (1 / forma); x = cx + c * (rx * k + sale); z = cz + n * (rz * angosta(x) * k + sale); } return [x, z, h, 'rama']; };
  const d = (x, h, z) => { const k = q(x, z); if (k > 2.2) return (k - 1) * rz * 0.6; const n = ruido3(x, h, z, 0.16) * 2.4 + ruido3(x, h, z, 0.42), m = Math.min(k, 1); return Math.max((h - alto(m, x)) * 0.62 + n * 0.4, (bajo(m, x, z) - h) * 0.55 + n * 0.9, (k - 1) * rz * 0.8 + n * 0.5); };
  return { d, en, q, alto, bajo, cubierta, ladea: 0, c: [cx, cz], r: [rx, rz], y, sube, hondo: 20, s, llano };
}
const FORMA = (() => {
  const H = hueco({ c: [20, 12], r: [36, 26], sale: 78 });
  const N = nave({ c: [31, -9], r: [30, 16], y: 37, sube: 10, s: 5, picos: [[27.6, -10, 19, 14, 20, 1.15], [47, -8, 13, 10, 11, 1.2], [37.5, -7, 9, 9, 15, 1.05], [18, -11, 9, 9, 13, 1.05]] });
  const I = [isla({ c: [-11.6, 14], r: [10.4, 8.6], y: 20.6, sube: 2.4, hondo: 9.6, s: 3, llano: 0.55, punta: 0.8 }), isla({ c: [9.4, 15.6], r: [6.4, 5.4], y: 25.4, sube: 1.5, hondo: 8.4, s: 8, llano: 0.55, punta: 0.8 }), N, isla({ c: [71, -16], r: [7.8, 6], y: 28.4, sube: 1.4, hondo: 9.6, s: 12, llano: 0.6, punta: 0.8 })];
  const cuerpo = (x, y, z) => { let d = 99; for (const i of I) d = Math.min(d, i.d(x, y, z)); return d; }, e = (x, z, y, q) => [x, z, y, q];
  const ruta = [[-17.8, 102.9], [-10.8, 97.6], [-7.2, 90.6], [-8.6, 82.8], [-11.4, 75.2], [-10.2, 67.6], [-4.4, 61.8], [2.4, 57], [5.2, 50.8], [2.8, 45.2], [-1, 41], e(-2, 37.4, 9.9, 'muelle'), e(1.6, 33, 9.9), e(6.8, 29.2, 9.9), e(11.6, 25.8, 10), e(12, 22.8, 10.7, 'amarra'), e(5.4, 20.6, 15.6), e(-2.2, 18, 21.3, 'rama'), e(-6.4, 19.2, 21.9), e(-10.4, 18.4, 22.3), e(-12, 15.2, 22.7), e(-9.6, 12.2, 23), e(-5.2, 11.2, 23.3), e(-2.2, 11.4, 23.5, 'puente'), e(4.4, 14.4, 25.8), e(6.4, 16.4, 26.1, 'rama'), e(9.8, 18, 26.5), e(13, 17.4, 26.9), e(15.4, 16.6, 27.5, 'salto'), e(23, 13.6, 32.6), e(30.4, 9.4, 37.8),
    N.en(98, 38.4), N.en(112, 38.9), N.en(126, 39.4), N.en(140, 39.9), N.en(154, 40.4), N.en(166, 40.9), N.en(164, 41.5, 0), N.en(150, 42, 0.2), N.en(134, 42.5), N.en(116, 43), N.en(98, 43.4), N.en(80, 43.8), N.en(62, 44.2), N.en(46, 44.6), N.en(34, 45.2, 0.2), N.en(48, 45.8, 0), N.en(70, 46.3, 0.2), e(32.4, -9.2, 47.2, 'rama')];
  const pone = ruta.map((q, i) => { if (q[3] || q.length < 3) return q; let j = i; while (j && !ruta[j][3]) j--; return ruta[j][3] ? [q[0], q[1], q[2], ruta[j][3]] : q; });
  const MASTIL = [29.6, -14.6, 46, 61.6], PROA = [59, -9.4, 41.4], BAUPRES = [66.4, -9.4, 45.6], MOLINO = [9.4, -13.2, 40.4, 15.3, 3.8]; // x, z, suelo, alto del eje y largo del aspa: es el palo de mesana
  return {
    losas: [], alza: 0.12, talud: 1.5, suyo: { cuerpo, I, H, MASTIL, PROA, BAUPRES, MOLINO, CASA: [-17.4, 12, 22.9], SUELTAS: [[-25, 34, -6, 1.7], [60.5, 22.6, -19, 1.5]],
      // Racimos de cristal: [x, z, cuántos, qué tan gruesos, qué tan largos]. Nacen de la roca, por debajo.
      RACIMOS: [[27.6, -9.6, 9, 1.35, 6.4], [47, -7.4, 6, 0.95, 5.2], [18.4, -10.6, 6, 0.9, 4.4], [-11.6, 14.4, 6, 0.85, 4.2], [9.4, 15.6, 5, 0.75, 3.8], [71, -15.6, 5, 0.85, 4.2]],
      CUERDAS: [[[-20, -6, 9.6], [5.4, -8, 36.4]], [[57, -26, 9.9], [54, -9, 37.4]], [[71, -28, 2.3], [71, -20.6, 25.2]], [[-23.4, 24, 9.8], [-18.6, 16.4, 18.6]]], CAIDAS: [[[40.5, 7.7, 37.6], [41.2, 11.6, 8.3], 0.5, 2.5]],
      // El arroyo de la cubierta: nace en su poza y sale por la canal de la borda. [x, z]
      ARROYO: [[41.6, -2.4], [40.9, -0.8], [40.2, 1], [40.4, 2.8], [40.7, 4.4], [40.5, 5.6]] },
    claros: [[20, 14, 40, 1.2], [32, 56, 6]], suelo: H.suelo, ruta: pone,
    rellanos: { cabana: [-10.4, 18, 3.4, 0.8, 1.3], torre: [8.6, -4.6, 2.6, 0.8, 1.3], cumbre: [32.4, -9.6, 3.2, 0.8, 1.3], osos: [70.8, -14.6, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { cabana: 22.3, torre: 40.7, cumbre: 47.2, osos: 29.8 }, sueltos: ['cabana', 'torre', 'cumbre', 'osos'], ...RIOS,
  };
})();
