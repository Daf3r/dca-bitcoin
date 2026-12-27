// (711) El velero de la maqueta da su vuelta por el agua en los tres mapas: en el reino y en el remendado la montaña llega más al naciente, y con la ruta del
// valle el velero se subía al cerro. Sin navegador; necesita npm ci --prefix valle3d.
const { build } = await import('../valle3d/mundos.mjs'), { cos, hypot, max, min, sin } = Math;
/** Medio largo y medio ancho del casco, sin agrandar, y el agua que quiere debajo. */
const LARGO = 3.6, ANCHO = 1.05, HONDO = 1;
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
for (const [mundo, nombre] of [['', 'el valle'], ['reino', 'el reino'], ['remiendo', 'el mundo remendado']]) {
  process.env.MUNDO = mundo;
  const { outputFiles } = await build({
    stdin: { contents: "export { alBorde, TALLA_VELERO, velero } from './maqueta-corte.js'; export { AGUA, altura } from './terreno.js';", resolveDir: new URL('../valle3d/fuente', import.meta.url).pathname },
    write: false, bundle: true, format: 'esm', platform: 'neutral', logLevel: 'error', treeShaking: true, mainFields: ['module', 'main'],
  });
  const { AGUA, alBorde, altura, TALLA_VELERO: k, velero } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);
  let agua = 99, borde = 99, rapido = 0, lento = 99, tuerce = 0, antes = velero(0);
  for (let t = 0.5; t < 260; t += 0.5) {
    const q = velero(t), [x, z, ry] = q, anda = hypot(x - antes[0], z - antes[1]) / 0.5;
    // El casco entero, proa y popa también, y no solo su centro.
    for (const a of [-1, -0.5, 0, 0.5, 1]) for (const b of [-1, 0, 1]) {
      const u = a * LARGO * k, w = b * ANCHO * k, px = x + u * cos(ry) + w * sin(ry), pz = z - u * sin(ry) + w * cos(ry);
      agua = min(agua, AGUA - altura(px, pz));
      borde = min(borde, alBorde(px, pz));
    }
    rapido = max(rapido, anda);
    lento = min(lento, anda);
    // Va con la proa por delante.
    tuerce = max(tuerce, 1 - (cos(ry) * (x - antes[0]) - sin(ry) * (z - antes[1])) / (anda * 0.5));
    antes = q;
  }
  cumple(agua > HONDO, `en ${nombre} nunca le faltan ${HONDO} m de agua debajo (lo menos, ${agua.toFixed(1)})`);
  cumple(borde > 0.5, `en ${nombre} cabe en la mesa (${borde.toFixed(1)} m al borde)`);
  cumple(rapido < 1.3 && lento > 0.15 && tuerce < 0.01, `en ${nombre} va con la proa por delante, de ${lento.toFixed(2)} a ${rapido.toFixed(2)} m por segundo`);
}
process.exit(mal ? 1 : 0);
