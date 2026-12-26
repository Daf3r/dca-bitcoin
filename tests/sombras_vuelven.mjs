// (663) Al salir de la orilla, el valle queda como estaba: la misma caja de sombras, quién hace sombra y qué se refleja. También si se vuelve a medio viaje, y al ir a la playa, que tiene
// las suyas. En los tres mapas, con el valle entero armado y sin pintar un píxel. Necesita npm ci --prefix valle3d.
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { sinTarjeta } from './sin_tarjeta.mjs';

const { build } = await import('../valle3d/mundos.mjs');
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
const entrada = `import { montar } from './montar.js';
let e, t = 6, v;
const LUGARES = ['faro', 'molino', 'embarcadero', 'arco', 'garzas', 'vado', 'escalinata', 'ninfas'].map((id, i) => ({ id, nombre: id, cifra: '1', abajo: '2', region: 'lago', ancho: 18, x: i * 18, hecho: false }));
/** Quién hace sombra, qué capas lleva cada pieza y hasta dónde llega el sol. */
const firma = () => { const l = new Map(); e.traverse((o) => { if (o.isMesh) l.set(o.uuid, o.castShadow + '/' + o.layers.mask); if (o.isDirectionalLight && o.castShadow) { const c = o.shadow.camera; l.set(o.uuid, [c.left, c.right, c.top, c.bottom, c.near, c.far, ...o.target.position.toArray()].join()); } }); return l; };
const anda = (s) => { for (let i = 0; i < s * 20; i++) { t += 0.05; v.cuadro({ t, dt: 0.05 }); } };
window.mide = async () => {
  const c = document.createElement('canvas');
  v = await montar(c, { gl: window.sinTarjeta(c), caja: () => [300, 200], hora: 'dia', vista: 'portada', fijo: true, entero: true, doce: () => 39600 + t, dia: { hoy: '2027-06-10', turno: '' }, alArmar: (a) => { e = a.e; } });
  v.ponOrilla({ lugares: LUGARES, tu: 20, traje: 'faro', banderines: [] }); anda(3);
  const casa = firma(), sale = { piezas: casa.size }, compara = (k) => { const l = firma(); sale[k] = [...casa].filter(([q, x]) => l.has(q) && l.get(q) !== x).length; };
  v.ve('orilla'); anda(8); compara('orilla'); v.ve('portada'); anda(8); compara('vuelve');
  for (const s of [0.2, 0.8, 1.6]) { v.ve('orilla'); anda(s); v.ve('portada'); anda(8); compara('a los ' + s + ' s'); }
  v.ve('orilla'); anda(8); v.ve('portada'); anda(0.6); v.ve('orilla'); anda(8); v.ve('portada'); anda(8); compara('ida y vuelta');
  v.ve('playa'); anda(8); compara('playa'); v.ve('portada'); anda(8); compara('de la playa');
  v.destruye();
  return sale;
};`;
const b = await chromium.launch();
try {
  for (const [mundo, nombre] of [['', 'el valle'], ['reino', 'el reino'], ['remiendo', 'el mundo remendado']]) {
    const antes = process.env.MUNDO;
    process.env.MUNDO = mundo;
    const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: fileURLToPath(new URL('../valle3d/fuente', import.meta.url)) }, write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'error' });
    process.env.MUNDO = antes ?? '';
    const p = await b.newPage();
    p.on('pageerror', (/** @type {any} */ x) => console.error(x.stack.slice(0, 600)));
    await p.addInitScript(sinTarjeta);
    await p.route('http://valle.prueba/**', (/** @type {any} */ r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }));
    await p.goto('http://valle.prueba/');
    await p.addScriptTag({ content: outputFiles[0].text });
    const { piezas, orilla, playa, ...vuelve } = await p.evaluate(() => /** @type {any} */ (window).mide());
    if (process.env.VER) console.log(nombre, piezas, orilla, playa, JSON.stringify(vuelve));
    cumple(piezas > 150 && orilla > 0, `en ${nombre}, en la orilla cambian las sombras (${orilla} de ${piezas})`);
    const quedan = Object.entries(vuelve).filter(([, n]) => n);
    cumple(!quedan.length, `en ${nombre}, al volver queda como estaba, también a medio viaje${quedan.length ? `, menos ${quedan.map(([k, n]) => `${k} (${n})`).join('; ')}` : ''}`);
    if (mundo === 'remiendo') cumple(playa > 0, `en ${nombre}, la playa tiene sus sombras cuando se la visita (${playa})`);
    await p.close();
  }
} finally { await b.close(); }
if (mal) process.exit(1);
