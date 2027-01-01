// (876) Los tres trenes, sin navegador: de lejos pesan poco, el cambio entre lejos y cerca no parpadea, el que lleva la puerta abierta va siempre con todo, nadie comparte sitio
// en un vagón, junto a la puerta hay una cortina de donde salen las visitas, y el que tarda en bajar no aparece a media vía. Usa Three.js de valle3d: `npm ci --prefix valle3d`.
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.env.MUNDO = '';
const { delMundo } = await import('../valle3d/mundos.mjs'), valle3d = fileURLToPath(new URL('../valle3d/', import.meta.url)), esbuild = createRequire(valle3d)('esbuild');
// Las texturas que se dibujan en un lienzo no hacen falta aquí.
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
Object.assign(globalThis, { document: { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } } });
/** Como en la app: la forma del tren llega después, en su archivo. */
const despues = { name: 'despues', setup(/** @type {any} */ b) {
  b.onResolve({ filter: /\/aparte\.js$/ }, () => ({ path: 'aparte', namespace: 'despues' }));
  b.onLoad({ filter: /.*/, namespace: 'despues' }, () => ({ contents: 'export const hay = () => null, trae = () => new Promise(() => {});' }));
} };
const casa = await mkdtemp(join(tmpdir(), 'trenes-'));
try {
  for (const mundo of ['', 'reino', 'remiendo', 'tortuga', 'islas']) {
    const quien = mundo || 'valle', archivo = join(casa, `${quien}.mjs`);
    const { outputFiles } = await esbuild.build({
      stdin: { contents: "export { tren } from './tren.js'; export * as F from './tren-vestido.js'; export * as T from 'three';", resolveDir: join(valle3d, 'fuente') },
      write: false, bundle: true, format: 'esm', target: 'es2022', logLevel: 'warning', plugins: [despues, delMundo(mundo)],
    });
    await writeFile(archivo, outputFiles[0].text);
    const { tren, F, T } = await import(pathToFileURL(archivo).href), tr = tren(), { taller, mira, mueve, vagon } = tr.userData;
    const aLaVista = () => taller.piezas.filter((/** @type {any} */ [g]) => g.visible).length;

    // Mientras no llega su archivo, no hay tren; y si llega con el valle ya a la vista, entra cuando le toca, no de golpe en medio del puente.
    mueve(4);
    assert.equal(aLaVista(), 0, `${quien}: sin su archivo no sale`);
    tr.userData.vestir(F);
    let antes = 0, pasa = false;
    for (let t = 4; t < 90; t += 0.05) {
      mueve(t);
      const hoy = aLaVista(), g = taller.piezas[0][0];
      if (!antes && hoy) assert.ok(g.position.x < -108, `${quien}: aparece fuera de la portada, no a media vía (x = ${g.position.x.toFixed(1)}, a los ${t.toFixed(1)} s)`);
      antes = hoy;
      if (hoy === 4) pasa = true;
    }
    assert.ok(pasa, `${quien}: y a la vuelta siguiente ya pasa`);

    // De lejos y de cerca. A un metro de distancia, `px` son los puntos que ocupa un metro.
    mueve(70);
    const ojo = taller.piezas[0][0].position.clone().add(new T.Vector3(0, 0, 100)), va = (/** @type {number} */ n) => { mira(ojo, n * 100, false); return taller.piezas.map((/** @type {any} */ [g]) => (g.children[2].visible ? 'cerca' : 'lejos')).join(); };
    const TODAS = (/** @type {string} */ q) => Array(4).fill(q).join();
    assert.equal(va(10), TODAS('lejos'), `${quien}: en la portada, lo sencillo`);
    const pesa = (/** @type {any} */ g) => { let n = 0; g.traverseVisible((/** @type {any} */ o) => { if (o.isMesh) n += ((o.geometry.index ?? o.geometry.attributes.position)?.count ?? 0) / 3; }); return n; }, lejos = pesa(tr);
    assert.ok(lejos < 40000, `${quien}: de lejos pesa poco (${lejos} triángulos)`);
    assert.equal(va(30), TODAS('cerca'), `${quien}: al acercarse, todo`);
    const bielas = taller.piezas[0][0].children[2].children.map((/** @type {any} */ o) => o.position.toArray().map((/** @type {number} */ n) => n.toFixed(4)).join()).join();
    mueve(70);
    assert.equal(taller.piezas[0][0].children[2].children.map((/** @type {any} */ o) => o.position.toArray().map((/** @type {number} */ n) => n.toFixed(4)).join()).join(), bielas, `${quien}: al aparecer, las bielas ya van en su sitio`);
    assert.ok(pesa(tr) > lejos * 2, `${quien}: y de cerca lleva mucho más`);
    assert.equal(va(16.5), TODAS('cerca'), `${quien}: al alejarse aguanta un poco`);
    assert.equal(va(14), TODAS('lejos'), `${quien}: y vuelve a lo sencillo`);
    assert.equal(va(16.5), TODAS('lejos'), `${quien}: en ese margen no parpadea`);
    vagon.userData.abre = true;
    assert.equal(va(10), 'lejos,cerca,lejos,lejos', `${quien}: el de la puerta abierta va con todo`);
    vagon.userData.abre = false;

    // Cada quien en su lugar: ninguno encima de otro, ninguno a la mitad de la puerta y nadie donde se levantan las visitas.
    assert.equal(F.COCHES.length, 3, `${quien}: tres vagones`);
    for (const [i, c] of F.COCHES.entries()) {
      const van = [...c.gente, ...(c.saluda ? [{ x: c.saluda[1], z: c.saluda[3] }] : [])];
      van.forEach((/** @type {any} */ a, /** @type {number} */ j) => { for (const b of van.slice(j + 1)) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.5, `${quien}, vagón ${i + 1}: ${a.x} y ${b.x} comparten sitio`); });
      if (i < 2) for (const a of c.gente) assert.ok(Math.abs(a.x) < 1.6, `${quien}, vagón ${i + 1}: la cabeza de ${a.x} se sale por la punta`);
    }
    for (const a of F.COCHES[0].gente) assert.ok(Math.hypot(a.x - 1.02, a.z + 0.04) > 0.5, `${quien}: donde se levantan las visitas no va nadie (${a.x}, ${a.z})`);
  }
} finally { await rm(casa, { recursive: true }); }
console.log('876 · Los tres trenes: poco peso de lejos, sin parpadeo al acercarse, cada quien en su asiento, y ninguno aparece a media vía.');
