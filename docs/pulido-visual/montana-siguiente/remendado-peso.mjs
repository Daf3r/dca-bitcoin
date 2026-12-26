// Lo que pesa cada fiesta dentro de la app, con los diez y sin ellos: `node remendado-peso.mjs <copia de la app con los diez> <lista.json>`.
// La copia es la carpeta que deja remendado-puerto.mjs hecha sobre la rama del lote: su mundo, su recorte del espejo del agua y los osos con el detalle de la app (las láminas los dibujan más finos).
// La lista, la que deja remendado-dia.mjs con PORTADA=1920x1080. No se dibuja nada: solo se cuenta, como hace peso-mundo.mjs.
//   SOLO='^dia-f-boda$'   una sola        CUENTA=1   además, cada malla con sus triángulos        SIN=rey,prado   sin esos alivios, para ver cuánto quita cada uno
//   FOTO=<carpeta>        no cuenta: saca la foto como la pinta la app, con los alivios (y con SIN=todos, sin ellos), para compararlas
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const raiz = resolve(process.argv[2]), valle = join(raiz, 'valle3d'), una = (t, de, a) => { if (t.split(de).length !== 2) throw new Error(`${t.split(de).length - 1} veces «${de.slice(0, 80)}»`); return t.replace(de, () => a); };
process.env.MUNDO = 'remiendo';
/** Lo que alivia, en el código de la app: [archivo, lo que dice, lo que diría]. Sale una vez de cada archivo; si el lote lo cambió, avisa. */
export const ALIVIOS = {
  espejo: [['postales', 'armado.e.add(o); puestosDe.push(o);', 'armado.e.add(o); puestosDe.push(o); o.traverse((h) => { if (!h.isLight) h.layers.set(1); });']],
  rey: [['montar.js', '    e.traverse((o) => { if (o.userData.pesa) pesado.push(o);', '    enc.children[1].userData.rasa = true;\n    e.traverse((o) => { if (o.userData.pesa) pesado.push(o);']],
  prado: [['visitas.js', "import { mascotas } from './mascotas.js';", "import { mascotas } from './mascotas.js';\nimport { AHORRA } from './mundo.js';"], ['visitas.js', 'p.layers.set(1); G.add(p);', 'p.layers.set(1); p.castShadow = !AHORRA; G.add(p);']],
};
const sinEstos = (process.env.SIN ?? '').split(','), van = sinEstos[0] === 'todos' ? [] : Object.keys(ALIVIOS).filter((k) => !sinEstos.includes(k)), cambios = van.flatMap((k) => ALIVIOS[k]), alivia = (n, t) => cambios.filter(([a]) => a === n).reduce((q, [, de, a]) => una(q, de, a), t);
globalThis.alivia = { name: 'alivia', setup(b) { b.onLoad({ filter: /valle3d\/fuente\/(montar|visitas)\.js$/ }, ({ path }) => ({ contents: alivia(path.split('/').at(-1), readFileSync(path, 'utf8')), loader: 'js' })); } };
let t = readFileSync(join(valle, 'postales.mjs'), 'utf8');
t = una(alivia('postales', t), 'calidad.detalle = 1.3;', '');
t = una(t, 'await build({', 'await build({ plugins: [globalThis.alivia],');
if (!process.env.FOTO) t = una(t, "  if (!q.capas) return lienzo.toDataURL('image/png');", `  if (!q.capas) {
    const r = []; if (q.cuenta) { const ve = (o, d) => { if (!o.visible) return; if (o.isMesh || o.isPoints || o.isLine) r.push([d, (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 | 0, o.count ?? 1, o.castShadow ? 's' : '', o.layers.mask === 1 ? 'r' : '', o.material.type ?? '', o.name].join(' ')); o.children.forEach((c, i) => ve(c, d + '.' + i)); }; ve(armado.e, ''); }
    return JSON.stringify([v.info.calls, v.info.triangles, r]);
  }`);
t = una(t, "import { montar } from './montar.js';", `${process.env.FOTO ? '' : "for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[k] = () => {};"}\nimport { montar } from './montar.js';\nimport * as diez from './remiendo/los-diez.js';\nimport { llegan } from './osos.js';`);
t = una(t, 'let v, lienzo, armado,', 'llegan(diez.visten); Object.assign(UTILERIA, diez.COSAS);\nlet v, lienzo, armado,');
if (!process.env.FOTO) t = t.replace(/await guarda\(nombre, url\);/g, "globalThis.anota(nombre, url);");
const lista = JSON.parse(readFileSync(process.argv[3], 'utf8')).filter((q) => q.nombre.match(process.env.SOLO ?? '')), pasa = join(valle, `.peso-${process.pid}.mjs`), suya = join(valle, `.peso-${process.pid}.json`), sale = {};
// El peor caso: con el animal más pesado que la app saca al claro a esas horas. A las doce, el Jueves Santo y en las velitas no sale ninguno (`arte-fauna.js: faunaAhora`).
const sinNadie = ['ss-silencio', 'd-velitas', 'nb-doce', 'f31-doce'], con = (q) => (sinNadie.includes(q.dia.turno) || process.env.FAUNA === '' ? q.dia : { fauna: process.env.FAUNA ?? (q.foto.horas.includes('noche') ? 'buho' : 'bandada'), ...q.dia });
const todas = process.env.FOTO ? lista : lista.flatMap((q) => [{ ...q, nombre: `${q.nombre}--sin`, dia: con(q), foto: { ...q.foto, reparto: { sinAgujas: true } } }, { ...q, dia: con(q), foto: { ...q.foto, cuenta: Boolean(process.env.CUENTA) } }]);
globalThis.anota = (n, d) => { sale[n] = JSON.parse(d); };
delete process.env.SOLO;
writeFileSync(suya, JSON.stringify(todas)); writeFileSync(pasa, t);
process.argv = [process.argv[0], pasa, suya, resolve(process.env.FOTO ?? join(raiz, 'nada'))];
try { await import(pathToFileURL(pasa)); } finally { rmSync(pasa); rmSync(suya); }
const M = (n) => (n / 1e6).toFixed(3);
if (!process.env.FOTO) for (const { nombre: n } of lista) { const a = sale[`${n}--sin`], b = sale[n]; console.log(`${n.slice(4)}: sin los diez ${a[0]} · ${M(a[1])} → con los diez ${b[0]} · ${M(b[1])}${b[1] > 3.6e6 || b[0] > 320 ? '  ← PASA' : ''}`); for (const l of b[2]) console.log(l); }
