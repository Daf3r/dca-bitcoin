// (772) Regresiones de contacto. En Node, con los modelos y guiones que usa la aplicación.
// Uso: MUNDO=reino node contactos.mjs [feria misa …]
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), mundo = process.env.MUNDO ?? '', arg = process.argv.slice(2);
globalThis.DE_CORRIDO = true;
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const { outputFiles } = await build({
  stdin: { contents: `
    export { vida } from './vida.js';
    export { momentos } from './momentos.js';
    export { paseo } from './camina.js';
    export { llegan } from './osos.js';
    export { hay } from './aparte.js';
    export * as T from 'three';
  `, sourcefile: 'contactos.js', resolveDir: join(aqui, 'fuente') },
  write: false, bundle: true, format: 'esm', target: 'es2022', platform: 'node', logLevel: 'error',
});
const casa = await mkdtemp(join(tmpdir(), 'contactos-')), archivo = join(casa, 'motor.mjs');
await writeFile(archivo, outputFiles[0].text);
const { vida, momentos, paseo, llegan, hay, T } = await import(pathToFileURL(archivo).href).finally(() => rm(casa, { recursive: true }));
const diez = hay('los-diez');
if (diez) llegan(diez.visten);
llegan(hay('peluche').visten);

function espera() {
  const puesto = [-36.8, 101.45];
  for (const puntos of [[puesto], [puesto, puesto], [puesto, puesto, puesto]]) {
    const via = paseo(puntos, 2.3);
    assert.equal(via.largo, 0);
    assert.ok(via.dura > 0 && Number.isFinite(via.dura));
    for (const u of [-1, 0, via.dura / 2, via.dura, 5]) {
      assert.deepEqual(via.donde(u), puesto);
      assert.deepEqual(via.en(u), [...puesto, 0, 0, 0]);
    }
  }
  // Un paso muy corto sigue siendo un paso.
  const fin = [puesto[0] + 1e-7, puesto[1]], via = paseo([puesto, fin], 2.3);
  assert.ok(via.largo > 0 && via.dura > 0);
  assert.deepEqual(via.donde(via.dura), fin);
}

/** Llegan los diez con la escena de los demás ya a la vista. Se prueba también la colocación de una vez. */
function cambio(desde, hasta, hoy, hora, turno, navidad, deUna) {
  const g = vida(), corre = !navidad;
  let u = -1 / 30;
  const m = momentos(g, false, (t) => (hora - 24) * 3600 + t - 100, () => ({ hoy, hora, turno, s: ((3600 * hora + u) % 3600 + 3600) % 3600 }));
  const grupo = new T.Group();
  grupo.add(g.grupo, m.grupo);
  const mueve = () => {
    const t = 100 + u;
    m.mueve(t); g.anima(t, [0, 0], false, null); m.remata(t); grupo.updateMatrixWorld(true);
  };
  g.crecen(hoy);
  m.mueve(100 + u); m.pon(desde, true, '', navidad, corre); g.abriga(navidad); mueve();
  m.suma(diez, deUna);
  let plan;
  globalThis.CHIVATO = ({ van }) => { plan = Object.fromEntries(van.map(([q, , , sale, llega]) => [q, { sale, llega }])); };
  try {
    m.pon(hasta, deUna, '', navidad, corre);
    for (let n = 0; n <= (deUna ? 2 : 36 * 30); n++) {
      u = n / 30; mueve();
      for (const s of g.todos) if (s.obj.visible) assert.ok(s.obj.matrixWorld.elements.every(Number.isFinite), `${hasta}: ${s.quien} · ${n}`);
    }
    assert.ok(!m.deCamino, hasta);
    return { plan, visibles: g.todos.filter((s) => s.obj.visible).map((s) => s.quien) };
  } finally { delete globalThis.CHIVATO; }
}

function feria() {
  for (const deUna of [false, true]) {
    const { plan, visibles } = cambio('mercado', 'feria', '2027-02-13', 9.5, 'mercado', false, deUna);
    assert.ok(visibles.includes('maestra') && visibles.includes('cantero') && !visibles.includes('musico'));
    if (!deUna) assert.ok(plan.musico.llega < Math.min(plan.cantero.sale, plan.colmenera.sale), 'El callejón debe quedar libre antes de entrar.');
  }
}

function misa() {
  const { plan, visibles } = cambio('misa', 'misareal', '2026-12-24', 21, 'nb-misa', true, false);
  for (const q of ['vidriera', 'cantero', 'aguadora']) assert.ok(visibles.includes(q), q);
  assert.ok(plan.vidriera.llega > Math.max(plan.cantero.llega, plan.aguadora.llega) + 1, 'Han de haber terminado de girar antes de llegar la vidriera.');
}

const pruebas = { espera, ...(mundo === 'reino' && { feria, misa }) };
for (const k of arg.length ? arg : Object.keys(pruebas)) {
  assert.ok(Object.hasOwn(pruebas, k), `No hay prueba «${k}» en ${mundo || 'el valle'}`);
  pruebas[k]();
  console.log('✓', mundo || 'valle', k);
}
