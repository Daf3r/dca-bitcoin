// (784) Cuándo despiertan los cinco y qué hacen en el tablado con el reloj de la escena.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
/** @type {any} */
const nada = new Proxy(() => nada, {
  get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada),
  set: () => true,
});
/** @type {any} */ (globalThis).document = {
  createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }),
  hidden: false,
  fonts: { status: 'loaded' },
};
const /** @type {any} */ ctx = {
    localStorage: { getItem: () => null },
    document: {
      documentElement: { style: { setProperty() {} }, dataset: {}, toggleAttribute() {} },
      querySelectorAll: () => [],
      addEventListener() {},
    },
    console,
  };
ctx.window = ctx;
vm.runInNewContext(readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
const C = ctx.libroCielo,
  { build } = await import('../valle3d/mundos.mjs'),
  { ratosDe } = await import('../app/static/hermanos-3d.js');
/** Las piezas de un mapa. @param {string} mundo @returns {Promise<any>} */
const piezas = async mundo => {
  process.env.MUNDO = mundo; // mundos.mjs lo lee al empezar
  const { outputFiles } = await build({
    stdin: {
      contents:
        "export { planDelDia } from './tres-plan.js';export { compania, visten } from './peluche.js';export { llegan } from './osos.js'; export { juegos } from './los-juegos.js';export { SILLA,SUELO } from './peluche-paso.js';export { RATOS,TABLADO } from './tres-lugares.js';",
      resolveDir: fileURLToPath(new URL('../valle3d/fuente', import.meta.url)),
    },
    write: false,
    bundle: true,
    format: 'esm',
    target: 'es2022',
    platform: 'node',
    logLevel: 'error',
    nodePaths: [fileURLToPath(new URL('../valle3d/node_modules', import.meta.url))],
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);
};
const mal = /** @type {string[]} */ ([]);
for (const mundo of ['', 'remiendo', 'reino']) {
  const P = await piezas(mundo),
    nombre = mundo || 'valle';
  P.llegan(P.visten);
  const compania = P.compania();
  P.juegos({ compania });
  const noche = '2026-12-28',
    hoy = ratosDe(C, noche, {}, mundo),
    plan = P.planDelDia(hoy);
  // Los juegos no dependen del último fotograma pintado, ni de entrar antes o después.
  const cuadro = (/** @type {number} */ seg, quieto = false) => {
    const h = /** @type {Record<string,any>} */ ({});
    for (const o of compania.todos)
      o.anima = (/** @type {number} */ _t, /** @type {any} */ H) => {
        h[o.quien] = H;
      };
    compania.mueve(seg, { seg, plan, tres: [], dt: 1 / 30, salta: true, quieto });
    return h;
  };
  const chequea = (/** @type {any} */ si, /** @type {string} */ texto) => {
    if (!si) mal.push(nombre + ' ' + texto);
  };
  for (const h of [4.99, 5.49, 20.86, 21.78, 22.02, 23.96]) {
    const duermen = h < 5 || h >= 22,
      a = cuadro(h * 3600);
    for (const q of ['peque', 'peluche']) chequea(a[q] && !!a[q].duerme === duermen, q + ' a las ' + h);
    const g = plan.tramos.guia.find((/** @type {any} */ x) => x.t0 <= h * 3600 && x.t1 > h * 3600);
    chequea(g?.rato && P.RATOS[g.rato].hace.guia(h * 3600 - g.c0, g.dura).duerme >= 0.99 === duermen, 'el guía a las ' + h);
  }
  const cuenta = /** @type {Record<string, number[]>} */ ({ peque: [], peluche: [] });
  const ini = 20.6 * 3600;
  for (let i = 0; i < 72 * 24; i++) {
    const seg = ini + i / 24,
      a = cuadro(seg),
      en = compania.sitios;
    for (const q of Object.keys(cuenta)) {
      const o = a[q];
      assert.ok(o && en[q], nombre + ' ' + q + ' debe seguir en la plataforma');
      const [x, y, z] = en[q].p,
        t = P.TABLADO;
      assert.ok(Math.abs(x - t.x) < t.ancho / 2 && z > t.z && z < t.z + t.fondo && y > P.SUELO - 0.42, 'sale de la plataforma');
      assert.ok(!o.duerme, 'Se ha dormido en mitad del juego');
      if (o.sienta < 0.05 && o.brinca > 0.2 && o.brinca < 0.6) cuenta[q].push(i);
    }
    assert.ok(en.peluche.p[0] - en.peque.p[0] >= 2.49, 'se cruzan los dos');
  }
  const { peque, peluche } = cuenta;
  for (const [uno, otro] of [
    [peque, peluche],
    [peluche, peque],
  ]) {
    assert.ok(
      uno.some(i => !otro.some(j => Math.abs(j - i) < 10) && otro.some(j => j > i + 10 && j < i + 54)),
      nombre + ' debe haber una respuesta'
    );
    assert.ok(
      uno.some(i => otro.includes(i)),
      nombre + ' deben saltar juntos'
    );
  }
  for (const t of peluche) {
    const a = cuadro(ini + t / 24, true);
    assert.ok(!a.peluche.brinca && !a.peque.brinca, 'El movimiento reducido no inicia saltos');
  }
  console.log(
    nombre,
    hoy.filter((/** @type {any} */ a) => ['despiertan', 'duermen'].includes(a[0])),
    peluche.length,
    peque.length
  );
}
assert.deepEqual(mal, []);
