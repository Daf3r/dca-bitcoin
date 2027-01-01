// (902) El marinero que se acerca al prado, en cada juego de los cinco: no roza a nadie, no le tapa la cara a quien
// pasa corriendo, vista la portada, y no atraviesa el árbol seco, el tocón ni las matas.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

process.env.MUNDO = 'islas';
const { build } = await import('../../mundos.mjs');
const { outputFiles: [f] } = await build({
  stdin: { contents: "export * from './juegos.js'; export { RONDAS } from './otras-rondas.js'; export { CLAROS } from './visitas.js'; export { estorbos } from './paseo.js'; export { vaElInvitado } from './lecciones.js';", resolveDir: fileURLToPath(new URL('..', import.meta.url)) },
  write: false, bundle: true, format: 'esm', platform: 'node', logLevel: 'error', nodePaths: [fileURLToPath(new URL('../../node_modules', import.meta.url))],
});
const P = await import(`data:text/javascript;base64,${Buffer.from(f.text).toString('base64')}`);
P.sumaRondas(P.RONDAS);
const { JUEGOS } = P.REVISA, OJO = [0, 23.82, 220], AIRE = 7, estorbos = P.estorbos('ancho', P.CLAROS.ancho);
/** Qué parte de una cara de alto `l` queda detrás de un cuerpo de alto `alto`, visto desde la portada. */
function tapa([x, z], l, [vx, vz], alto) {
  if (vz < z + .3) return 0;
  const k = (OJO[2] - vz) / (OJO[2] - z), fx = OJO[0] + (x - OJO[0]) * k, fy = OJO[1] + (.7 * l - OJO[1]) * k, r = .27 * l * k;
  let n = 0, m = 0;
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j <= 5) {
    m++;
    if (((fx + i * r / 2.3 - vx) / (.38 * alto)) ** 2 + ((fy + j * r / 2.3 - .52 * alto) / (.55 * alto)) ** 2 < 1) n++;
  }
  return n / m;
}
for (const [r, { T, va }] of Object.entries(JUEGOS)) for (const [segundo, alto] of [[false, 2.85], [false, 3.5], [true, 2.85]]) {
  const tapada = {}, turno = { T, r };
  for (let t = 2.1; t < T + 11.7; t += .1) {
    const { x, z } = P.vaElInvitado(turno, t, segundo);
    for (const [a, b, d] of estorbos) assert.ok(Math.hypot(a - x, b - z) - d > .34 * alto, `${r}: el invitado atraviesa lo que hay en ${a.toFixed(1)}, ${b.toFixed(1)}`);
    for (const q of P.CINCO) {
      // Después de la pausa más corta ya empezó la vuelta que sigue.
      const p = va[q].en(t <= T ? t : Math.max(0, t - T - AIRE) || T);
      assert.ok(Math.hypot(p.x - x, p.z - z) > .36 * (P.L[q] + alto) + .3, `${r}: el invitado roza a ${q} en el segundo ${t.toFixed(1)} de ${T.toFixed(0)}`);
      if (tapa([p.x, p.z], P.L[q], [x, z], alto) > .2) tapada[q] = (tapada[q] ?? 0) + .1;
    }
  }
  for (const [q, s] of Object.entries(tapada)) assert.ok(s < 1.5, `${r}: el invitado le tapa la cara a ${q} durante ${s.toFixed(1)} s`);
}
console.log(`La visita al prado · ${Object.keys(JUEGOS).length} juegos sin rozar, sin tapar una cara y sin atravesar el árbol.`);
