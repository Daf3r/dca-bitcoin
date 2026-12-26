// (650) La ropa que solo existe en un mundo: quién vive nada más ahí y quién se viste distinto. En el valle de siempre, nadie. Cada mundo trae la suya (mundos.mjs).
/** Recibe con qué se cose (osos.js: COSE) y las piezas de los trajes que puede cambiar (PIEZAS); devuelve { nombre: (m) => … }, como VESTIR. */
export const vistenMundo = (_cose, _piezas) => ({});
/** Lo que «Tú» lleva en la mano: su vara, con una cinta. La sujeta por en medio, y en la punta se posa el pájaro que lo acompaña (companero.js). */
export const vara = (m) => {
  m.tubo([[21.5, 0, 14.5], [28, 32, 18.5], [34.6, 64, 22.5]], 1.8, '#8a5230', { n: 10, tramos: 6 })
    .esfera(4.6, '#6f3f20', { x: 35.2, y: 67, z: 22.9, sy: 1.12, n: 14 })
    .tubo([[33.6, 57, 24], [36.6, 56, 25], [38, 51, 24.6], [37.4, 46, 24]], (t) => 1.3 - 0.5 * t, '#ff8f2e', { n: 6, tramos: 8 });
};
