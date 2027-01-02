// (937) Al apagar el 3D, la playa pendiente y los materiales de la orilla
// no deben conservar la escena ni afectar a la siguiente apertura.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { delMundo } from '../valle3d/mundos.mjs';
import { ATRAS, deAtras, OLAS } from '../valle3d/fuente/tortuga/atras-tarde.js';

const vacia = OLAS.al, grupo = () => vacia.clone(false);
let olas = 0, avisos = 0;
const pieza = { olas: () => { olas++; return grupo(); } };
function pidePlaya() {
  let entrega;
  const pedido = new Promise((f) => { entrega = f; });
  const g = deAtras(grupo, { hay: () => null, trae: () => pedido });
  g.userData.mira(true, () => avisos++);
  return { g, llega: async () => { entrega(pieza); await pedido; } };
}

const a = pidePlaya();
a.g.userData.suelta?.();
await a.llega();
assert.equal(olas, 0, 'La descarga armó la playa ya cerrada');
assert.equal(avisos, 0);
assert.equal(OLAS.al, vacia);
assert.equal(ATRAS.libre(), false);

const b = pidePlaya(), c = pidePlaya(), nuevas = OLAS.al;
b.g.userData.suelta?.();
await b.llega();
assert.equal(OLAS.al, nuevas, 'El cierre anterior borró la nueva playa');
assert.equal(olas, 0);
assert.equal(avisos, 0);
await c.llega();
assert.equal(olas, 1);
assert.equal(avisos, 1);
assert.equal(ATRAS.libre(), true);
c.g.userData.suelta();
assert.equal(OLAS.al, vacia);
assert.equal(ATRAS.libre(), false);

// El mismo mapa se abre dos veces sin recargar sus módulos. Se observa
// el aviso dispose de Three, sin depender de cuándo se recoja la basura.
const fuente = fileURLToPath(new URL('../valle3d/fuente/', import.meta.url));
const { build } = createRequire(new URL('../valle3d/package.json', import.meta.url))('esbuild');
async function carga(p, mundo, contents) {
  const { outputFiles } = await build({ stdin: { contents, resolveDir: fuente }, plugins: [delMundo(mundo, { cocido: 'crudo' })],
    bundle: true, format: 'iife', globalName: 'escena', write: false, target: 'es2022', minify: true });
  await p.addScriptTag({ content: outputFiles[0].text });
}
const navegador = await chromium.launch();
try {
  const p = await navegador.newPage({ offline: true });
  await carga(p, 'tortuga', `export { cartel } from './carteles.js';
    export { orilla } from './orilla.js';
    export { tela } from './tortuga/en-la-arena.js';
    export { vidaDePlaya, llenaLaPlaya, piso } from './tortuga/vida-playa.js';`);
  const salidas = await p.evaluate(() => {
    const { cartel, orilla, tela, vidaDePlaya, llenaLaPlaya, piso } = window.escena;
    const suelo = piso(0, 0), cuentas = [];
    let anterior;
    for (const alto of [31, 59]) {
      const playa = vidaDePlaya();
      llenaLaPlaya(() => alto);
      anterior?.userData.suelta();
      anterior = playa;
      if (piso(0, 0) !== alto) throw Error('Falta el suelo de prueba');
      playa.userData.suelta?.();
      if (piso(0, 0) !== suelo) throw Error('La playa retiene el suelo anterior');
      const paseo = orilla();
      paseo.pon({ lugares: [{ id: 'prado', region: 'lago', x: 0, ancho: 18 }], tu: 0 });
      paseo.prepara(0); // cierra incluso si el lugar quedó a medio armar
      const lugar = paseo.lista.find((q) => q.x === 0).c;
      const paño = () => tela(lugar, 1, 1, (x, y) => [x, y, 0], () => '#123456').o.material;
      const tejido = paño();
      if (tejido !== paño() || tejido !== lugar.compartidos.tela) throw Error('La tela debe pertenecer a la orilla');
      const letreros = [true, false, true].map((hecho) => cartel({ nombre: 'Prado', cifra: '1', abajo: 'Lunes', hecho }, { px: 30 }));
      const madera = letreros.map((q) => q.G.children[0].children[0]);
      const recursos = new Set(madera.flatMap((o) => [o.geometry, o.material]));
      recursos.add(tejido);
      const bajas = new Map();
      for (const r of recursos) r.addEventListener('dispose', () => bajas.set(r, (bajas.get(r) ?? 0) + 1));
      for (const q of letreros) q.destruye();
      if (bajas.size) throw Error('Un cartel retiró recursos de otro');
      paseo.destruye();
      cuentas.push([...recursos].map((r) => bajas.get(r) ?? 0));
    }
    return cuentas;
  });
  assert.deepEqual(salidas, [[1, 1, 1, 1], [1, 1, 1, 1]], 'Hay que retirar la tela, las dos tablas y su material una vez en cada cierre');

  await carga(p, 'remiendo', "export { letras } from './letras-cielo.js';");
  const retiros = await p.evaluate(() => {
    const vueltas = [];
    for (let i = 0; i < 2; i++) {
      const cartel = window.escena.letras('Una vuelta por el prado', 'Lunes', { value: 475 });
      const hilos = [];
      cartel.traverse((o) => { if (o.isMesh && o.renderOrder === 79) hilos.push(o); });
      if (hilos.length !== 2) throw Error('Faltan los dos hilos del cartel');
      const [a, b] = hilos, bajas = [0, 0];
      if (a.geometry !== b.geometry || a.material !== b.material) throw Error('Los hilos dejaron de compartir recursos');
      a.geometry.addEventListener('dispose', () => bajas[0]++);
      a.material.addEventListener('dispose', () => bajas[1]++);
      cartel.destruye();
      vueltas.push(bajas);
    }
    return vueltas;
  });
  assert.deepEqual(retiros, [[1, 1], [1, 1]], 'Cada cartel debe liberar una vez la geometría y el material de sus dos hilos');
} finally { await navegador.close(); }
console.log('937 · Cierre de la playa y de la orilla, descarga pendiente e hilos del cartel');

