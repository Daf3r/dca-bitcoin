// (784) Cuándo despiertan los cinco y qué hacen en la plaza y en el tablado con el reloj de la escena.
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
  { JUEGOS, ratosDe } = await import('../app/static/hermanos-3d.js');
// (940) En Navidad y fin de año la fiesta es en la plaza: ellos bajan a jugar al prado, y no pasan más de veinticinco minutos seguidos sentados. El Viernes Santo, no.
for (const mundo of ['', 'reino', 'remiendo', 'tortuga', 'islas'])
  for (const f of ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01', '2027-01-03']) {
    const fuera = ratosDe(C, f, {}, mundo).filter(([r]) => !/^(despiertan|descansan|duermen|cuento|cenan)$/.test(r)),
      juegan = fuera.filter(([r]) => JUEGOS.includes(r));
    assert.ok(juegan.length === 9 && new Set(juegan.map(([r]) => r)).size === 9, `${mundo || 'valle'}, ${f}: juegan a ${juegan.map(([r]) => r)}`);
    assert.ok(!fuera.some(([r]) => ['cartero', 'libreria', 'comen', 'siesta'].includes(r)), `${mundo || 'valle'}, ${f}: se meten en la fiesta de la plaza`);
    fuera.slice(1).forEach(([r, a], i) => assert.ok(a - fuera[i][2] < 25 / 60, `${mundo || 'valle'}, ${f}: antes de ${r} se quedan arriba`));
  }
assert.ok(!ratosDe(C, '2027-03-26').some(([r]) => JUEGOS.includes(r)), 'el Viernes Santo no se juega');
/** Las piezas de un mapa. @param {string} mundo @returns {Promise<any>} */
const piezas = async mundo => {
  process.env.MUNDO = mundo; // mundos.mjs lo lee al empezar
  const { outputFiles } = await build({
    stdin: {
      contents:
        "import './aparte.js';export * as T from 'three';export { tres } from './tres.js';export { planDelDia } from './tres-plan.js';export { compania, visten } from './peluche.js';export { llegan } from './osos.js'; export { juegos } from './los-juegos.js';export { SILLA,SUELO } from './peluche-paso.js';export { HOLA,MIRAS,RATOS,TABLADO } from './tres-lugares.js';export { Modelo } from './util.js';export { CLAROS } from './visitas.js';export { paloSeco } from './prado.js';",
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
/** (784) El timbre y la bandera. Se mide la piel articulada con el reloj de los
 * personajes, también en el cambio de manos antes de ir a la librería.
 * @param {any} P @param {any} hoy @param {string} mundo */
function elReparto(P, hoy, mundo) {
  const cumbre = ['guia', 'camisita', 'chiquitin'].map(quien => ({
    quien,
    obj: new P.T.Group(),
    casa: { p: new P.T.Vector3(), ry: 0 },
  }));
  const her = P.tres({ viejos: () => cumbre, vecino: () => null });
  const dia = { f: '2026-12-28', ratos: hoy, circo: false, portal: true };
  her.pon(dia);
  const pon = (/** @type {number} */ s) => {
    her.mueve(100 + s, { s, tu: 60, deUna: true, mira: [0, 0], quieto: false });
    her.grupo.updateMatrixWorld(true);
  };
  pon(8 * 3600);
  pon(11.5 * 3600);
  // La película cambia de día y pregunta por la carta antes del siguiente cuadro.
  assert.ok(her.activo && cumbre.every(o => !o.obj.visible));
  const { carta, anda } = her;
  her.pon(null);
  assert.equal(her.carta, null);
  assert.equal(her.anda, null);
  assert.deepEqual([her.junto, her.caras(60), her.ratos, her.sitios], [[], [], {}, {}]);
  assert.ok(!her.activo && !her.grupo.visible && cumbre.every(o => o.obj.visible));
  pon(9 * 3600);
  her.pon(dia);
  pon(11.5 * 3600);
  assert.deepEqual([her.carta, her.anda], [carta, anda]);
  assert.ok(her.activo && her.grupo.visible && cumbre.every(o => !o.obj.visible));
  const buzon = her.grupo.getObjectByName('Buzón del reparto');
  if (mundo === 'reino') {
    assert.ok(!buzon?.visible, 'en la calle del castillo llaman a la puerta');
    return;
  }
  assert.ok(buzon?.visible && her.carta?.sale, 'faltan el buzón o la carta de la maestra');
  const { T } = P,
    bandera = buzon.children.find((/** @type {any} */ o) => o.isGroup);
  const inv = new T.Matrix4(),
    haciaBandera = new T.Matrix4(),
    p = new T.Vector3();
  const manos = her.todos
    .filter((/** @type {any} */ o) => ['camisita', 'guia'].includes(o.quien))
    .map((/** @type {any} */ o) => {
      const piel = o.obj.children.find((/** @type {any} */ m) => m.isSkinnedMesh && m.geometry.attributes.color);
      const { skinIndex: hueso } = piel.geometry.attributes,
        ids = [];
      for (let i = 0; i < hueso.count; i++) if ([11, 12].includes(hueso.getX(i))) ids.push(i);
      assert.ok(ids.length);
      return { piel, ids, q: o.quien };
    });
  assert.equal(manos.length, 2);
  const caja = new T.Box3().setFromCenterAndSize(new T.Vector3(0, 1.13, 0), new T.Vector3(1, 1.02, 0.75));
  const tapa = new T.Box3().setFromCenterAndSize(new T.Vector3(0, 1.6, 0), new T.Vector3(1.08, 0.16, 0.84));
  const asta = new T.Box3().setFromCenterAndSize(new T.Vector3(0, 0.45, 0), new T.Vector3(0.055, 0.91, 0.073));
  const tela = new T.Box3().setFromCenterAndSize(new T.Vector3(0.12, 0.8, 0), new T.Vector3(0.27, 0.24, 0.053));
  const timbre = new T.Vector3(-0.15, 2.13, -0.53);
  let arriba = false,
    abajo = false,
    cerca = false,
    pulsos = 0,
    libre = Infinity;
  const inicio = 11.5 * 3600;
  for (const [desde, hasta] of [
    [inicio, inicio + 13],
    [her.carta.sale - 5, her.carta.sale + 2],
  ]) {
    for (let i = 0; i < (hasta - desde) * 30; i++) {
      const s = desde + i / 30;
      pon(s);
      assert.ok(buzon.visible);
      arriba ||= bandera.rotation.x < 0.2;
      abajo ||= bandera.rotation.x > 1.2;
      haciaBandera.copy(bandera.matrix).invert();
      let d = Infinity;
      for (const { piel, ids, q } of manos) {
        inv.copy(buzon.matrixWorld).invert().multiply(piel.matrixWorld);
        for (const j of ids) {
          piel.getVertexPosition(j, p).applyMatrix4(inv);
          if (q === 'camisita') d = Math.min(d, timbre.distanceTo(p) - 0.15);
          libre = Math.min(libre, caja.distanceToPoint(p), tapa.distanceToPoint(p));
          p.applyMatrix4(haciaBandera);
          libre = Math.min(libre, asta.distanceToPoint(p), tela.distanceToPoint(p));
        }
      }
      assert.ok(d >= 0, `la mano se mete en el timbre a las ${s}`);
      if (!cerca && d < 0.045 && s - inicio > 1.5 && s - inicio < 4.5) pulsos++;
      cerca = d < 0.045;
    }
  }
  assert.equal(pulsos, 5, 'debe tocar cinco veces y retirar la manopla entre llamadas');
  assert.ok(arriba && abajo && libre > 0, 'el asta o el buzón se cruzan con las manos');
  pon(12.5 * 3600);
  assert.ok(!buzon.visible, 'el cartero deja el buzón en mitad del almuerzo');
}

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
  // (810) En la tele, cada recuerdo pide el día con «Tú» en otro metro, y ninguno se soltaba: se quedan los últimos.
  for (let metro = 40; metro < 52; metro++) P.planDelDia(hoy, metro);
  const otra = P.planDelDia(hoy);
  assert.ok(P.planDelDia(hoy) === otra, `${nombre}: el plan del día se vuelve a calcular cada vez`);
  assert.ok(otra !== plan, `${nombre}: los planes de otros días se quedan guardados para siempre`);
  elReparto(P, hoy, mundo);
  if (plan.ratos.cartero) {
    // Desde el móvil, la rama de la izquierda pasaba por la oreja del pequeño.
    // Se proyecta el palo completo en el plano de las cabezas, incluido el vaivén de la cámara.
    const [cx, cz, escala] = P.CLAROS.alto,
      [cam] = P.MIRAS.cartero,
      m = new P.Modelo();
    P.paloSeco(m, 'alto');
    const vertices = m.geometria().attributes.position,
      seg = 11 * 3600 + 47 * 60;
    compania.mueve(seg, { seg, plan, tres: [], dt: 1 / 30, salta: true, quieto: false });
    for (const o of compania.todos) {
      o.obj.updateMatrixWorld(true);
      const cara = o.huesos[2].getWorldPosition(new P.T.Vector3());
      let margen = Infinity;
      for (const ojo of [cam[0] - 0.3, cam[0] + 0.3]) {
        for (let i = 0; i < vertices.count; i++) {
          const x = cx + escala * vertices.getX(i),
            z = cz + escala * vertices.getZ(i);
          if (z > cara.z && z < cam[2]) margen = Math.min(margen, ojo + ((x - ojo) * (cara.z - cam[2])) / (z - cam[2]) - cara.x);
        }
      }
      assert.ok(margen > 0.68, nombre + ' el palo del prado invade la cabeza de ' + o.quien + ' a ' + margen.toFixed(2) + ' m');
    }
  }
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
  if (plan.ratos.cartero) {
    // Al estornudo le contestan «¡salud!». Al volver a abrir en mitad de la seña no se repite el turno.
    const a = plan.ratos.cartero.c0 + 175;
    // vive convierte saluda en la pose de una pata antes de llamar a anima.
    const pata = (/** @type {any} */ h, /** @type {number} */ i) => h.manos[i]?.capas?.find((/** @type {any} */ [q]) => q[0] === P.HOLA[0])?.[1] ?? 0;
    const quieto = (/** @type {any} */ h) => !pata(h, 0) && !pata(h, 1);
    const chico = cuadro(a + 11.9),
      ambos = cuadro(a + 20),
      puppy = cuadro(a + 15.7);
    chequea(pata(chico.peque, 1) > 0.85 && quieto(chico.peluche), 'el pequeño responde primero');
    chequea(pata(puppy.peluche, 0) > 0.85 && quieto(puppy.peque), 'Puppy devuelve la seña');
    chequea(ambos.peque.gira < -0.35 && ambos.peluche.gira > 0.35, 'se miran antes de volver al reparto');
    const quietos = cuadro(a + 11.9, true);
    chequea(quieto(quietos.peque) && quieto(quietos.peluche), 'sin saludos al pedir menos movimiento');
    chequea(cuadro(a + 20).peluche.gira === ambos.peluche.gira, 'abrir tarde conserva el gesto');
  }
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
