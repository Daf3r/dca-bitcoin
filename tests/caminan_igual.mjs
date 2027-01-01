// (722) El valle y el mundo remendado caminan igual que siempre. El director de escenas (valle3d/fuente/momentos.js) es de los tres mapas, y lo que el reino le pide de más va detrás de `fino`:
// aquí se comprueba, de un rato a otro, por dónde va cada quien y a dónde mira, contra lo que hacían antes del lote 26 (caminan_igual.json, sacado de 753bb54f). Sin navegador.
// (787) Se renovaron catorce de los 61 pares al cambiar los puestos, el lugar de la abuela, la mesa de diciembre y el paso junto a la ceiba. El resto conserva la huella original.
// (790) La entrada trasera del quiosco cambia «nada lluvia» y «lluvia pupusas» en los dos mapas y «trueno faroles» en el Remendado.
// En este último la maestra conserva su camino. Solo cambian el osezno, el cartero y la hora de salida de la panadera.
// (879) La misa se acomodó para que nadie le tape la cara a otro frente a la iglesia: cambian «domingo nada», «amanece domingo», «cena misa» y «misa doce» en los dos mapas, y nada más.
// (859) Dos sitios de siempre estorbaban, y se corrieron en los cuatro mapas: el músico ya no toca metido en la fuente cuando se va la luz («fresca apagon», en los dos), y en diciembre el de los globos
// queda detrás de donde se posa el globo («amanece domingo» y «trompo posada», en los dos, y «posada fresca», en el valle). Nada más cambia.
// (817) La vuelta del cartero es más corta, porque atravesaba la maceta y el portal: cambian los pares en que hace su ronda («nada», «sombra» y «primercafe»), seis en el valle y siete en el Remendado. Los demás lo rodean por otro lado. Y «trono rasgadura», donde los dos oseznos se sientan 25 cm más afuera.
//   node tests/caminan_igual.mjs --guarda   vuelve a apuntarlos: solo si se cambió a propósito cómo caminan, un guion o un sitio de esos mapas
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { build } from '../valle3d/mundos.mjs';

/** Los cambios de un día corriente, los del sábado, lluvia, una meta y los de diciembre, con el portal puesto (`*`). */
const PASOS = [
  'nada amanece', 'amanece clases', 'clases sombra', 'sombra siesta', 'siesta trompo', 'trompo pupusas', 'cocina pupusas', 'pupusas fresca', 'fresca noche', 'amanece mercado', 'mercado sombra', 'domingo nada', 'nada lluvia', 'lluvia pupusas',
  'fresca apagon', 'fresca meta', 'siesta paletero', 'musicos cuentos', '*amanece domingo', '*trompo posada', '*posada fresca', '*cena misa', '*misa doce',
], SUYOS = ['nada primercafe', 'primercafe clases', 'clases ciencias', 'ciencias travesura', 'travesura paso', 'paso siesta', 'siesta torres', 'torres trono', 'trono rasgadura', 'rasgadura cocina', 'faroles martillo', 'martillo fresca', 'poda trono', 'trueno faroles', '*rasgadura posada'];
const GUARDA = process.argv.includes('--guarda'), DONDE = new URL('caminan_igual.json', import.meta.url), CADA = 2, DURA = 22, PASO = 1 / 12, TOPE = 2; // en centímetros y en centésimas de radián
/** @type {any} */ (globalThis).DE_CORRIDO = true; // el plan de cada cambio, entero en el primer cuadro
/** @type {any} */
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
/** @type {any} */ (globalThis).document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const antes = GUARDA ? {} : JSON.parse(readFileSync(DONDE, 'utf8')), /** @type {Record<string, any>} */ ahora = {}, malos = /** @type {string[]} */ ([]);
for (const mundo of ['', 'remiendo']) {
  process.env.MUNDO = mundo;
  const { outputFiles } = await build({
    stdin: { contents: "export { vida } from './vida.js'; export { hay } from './aparte.js'; export { llegan } from './osos.js'; export { momentos, MOMENTO } from './momentos.js'; export { DIARIO } from './guiones.js'; export { MOMENTO_MUNDO } from './guiones-mundo.js';", resolveDir: new URL('../valle3d/fuente', import.meta.url).pathname },
    write: false, bundle: true, format: 'esm', target: 'es2022', platform: 'node', logLevel: 'error',
  });
  const { vida, hay, llegan, momentos, MOMENTO, DIARIO, MOMENTO_MUNDO } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`), van = ['los-diez', 'peluche'].map(hay).filter(Boolean);
  for (const m of van) llegan(m.visten);
  const existen = new Set(['', 'cocina', 'meta', ...[MOMENTO, DIARIO, MOMENTO_MUNDO].flatMap((q) => Object.values(q))]);
  assert.ok(van.every((m) => !m.fino), `${mundo || 'el valle'} pide el paso fino del reino`);
  for (const x of [...PASOS, ...(mundo ? SUYOS : [])]) {
    const navidad = x.startsWith('*'), [a, b] = x.replace('*', '').split(' ').map((k) => (k === 'nada' ? '' : k)), hoy = navidad ? '2026-12-24' : '2027-02-03', g = vida(), m = momentos(g, false, (/** @type {number} */ t) => 36000 + t, () => ({ hoy, hora: 12 }));
    g.crecen(hoy);
    for (const q of van) m.suma(q);
    for (const k of [a, b]) assert.ok(existen.has(k), `«${k}» no es un momento`);
    /** @type {Record<string, number[]>} */
    const l = {}, T0 = 100;
    m.pon(a, true, '', navidad);
    for (let n = -36, i = 0; n * PASO < DURA; n++) {
      const t = T0 + n * PASO;
      if (!n) m.pon(b, false, b === 'meta' ? 'principal' : '', navidad);
      m.mueve(t); g.anima(t, [0, 0], false, null); m.remata(t);
      if (n * PASO < i * CADA) continue;
      for (const s of g.todos) if (s.obj.visible && s.obj.position.y < 12) { l[s.quien] ??= []; l[s.quien].push(i, Math.round(s.obj.position.x * 100), Math.round(s.obj.position.z * 100), Math.round(Math.atan2(Math.sin(s.obj.rotation.y), Math.cos(s.obj.rotation.y)) * 100)); }
      i++;
    }
    const k = `${mundo || 'valle'}: ${x}`; ahora[k] = l;
    if (GUARDA) continue;
    if (Object.keys(l).sort().join() !== Object.keys(antes[k]).sort().join()) { malos.push(`${k}: no están los mismos`); continue; }
    for (const [q, v] of Object.entries(l)) {
      const w = antes[k][q]; if (v.length !== w.length) { malos.push(`${k}: ${q} no está a la vista los mismos ratos`); continue; }
      for (let i = 0; i < v.length; i++) { const d = Math.abs(v[i] - w[i]), gira = i % 4 === 3 ? Math.min(d, 628 - d) : d; if (gira > TOPE) { malos.push(`${k}: a los ${v[i - (i % 4)] * CADA} s, ${q} va por otro lado (${v.slice(i - (i % 4), i - (i % 4) + 4)}; antes, ${w.slice(i - (i % 4), i - (i % 4) + 4)})`); break; } }
    }
  }
  console.log(`${mundo || 'el valle'}: ${PASOS.length + (mundo ? SUYOS.length : 0)} cambios de escena mirados`);
}
if (GUARDA) writeFileSync(DONDE, `{\n${Object.entries(ahora).map(([k, l]) => `${JSON.stringify(k)}: ${JSON.stringify(l)}`).join(',\n')}\n}\n`);
assert.deepEqual(malos, [], 'todos van por donde iban');
console.log('OK');
