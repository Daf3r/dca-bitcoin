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
    export { RADIO } from './enseres.js';
    export { MUELLE } from './laguna.js';
    export { tren } from './tren.js';
    export { playa } from './playa.js';
    export { gentePlaya } from './playa-gente.js';
    export { alAbrigo, tarima } from './quiosco.js';
    export { momentos } from './momentos.js';
    export { companero } from './companero.js';
    export { enLargo } from './terreno.js';
    export { U } from './materiales.js';
    ${mundo ? '' : "export { vecindad } from './vecindad.js'; export { PASOS } from '../../app/static/pueblo-crece.js';"}
    export { paseo } from './camina.js';
    export { llegan } from './osos.js';
    export { hay } from './aparte.js';
    export { Modelo } from './util.js';
    export { tablado } from './tres-cosas.js';
    export { TABLADO, NIDO, PUESTOS } from './tres-lugares.js';
    ${{ remiendo: "export { hombrera, ALERO } from './tres-cosas.js';", tortuga: "export { repisaDeCinco } from './cumbre-de-coral.js'; export { ESCALERA as GRADAS } from './tres-lugares.js';" }[mundo] ?? "export { alero } from './tres-cosas.js';"}
    export { RAMPA, SILLA, ESCALA, TRAMOS } from './peluche-paso.js';
    export { tres } from './tres.js';
    export { FONDO_TAZON } from './chef.js';
    ${mundo === 'reino' ? "export { PELOTAS } from './cuelga.js'; export { REPISA } from './mazo.js'; export { balcon } from './murallas.js'; export { S, P } from './taller.js'; export { rellanos } from './terreno.js';" : ''}
    export * as T from 'three';
  `, sourcefile: 'contactos.js', resolveDir: join(aqui, 'fuente') },
  write: false, bundle: true, format: 'esm', target: 'es2022', platform: 'node', logLevel: 'error',
});
const casa = await mkdtemp(join(tmpdir(), 'contactos-')), archivo = join(casa, 'motor.mjs');
await writeFile(archivo, outputFiles[0].text);
const lib = await import(pathToFileURL(archivo).href).finally(() => rm(casa, { recursive: true }));
const { vida, momentos, paseo, llegan, hay, T, Modelo, tablado, TABLADO, NIDO, RAMPA, SILLA, balcon, S, P, rellanos } = lib;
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

/** El tablado se mide en su propio suelo. Los postes del balcón y la piedra vienen en coordenadas del mundo. */
function gradas() {
  const { x, z, baja, grada, pata } = TABLADO, t = new Modelo(), p0 = P.partes.length, s0 = S.partes.length;
  tablado(t, TABLADO);
  balcon(rellanos.osos);
  const caja = (g) => new T.Box3().setFromBufferAttribute(g.attributes.position);
  assert.equal(t.partes.length, 34);
  const [pie, alto] = t.partes.slice(-2).map(caja), baranda = P.partes.slice(p0);
  const postes = baranda.filter((g) => caja(g).getSize(new T.Vector3()).y > 0.85);
  assert.equal(postes.length, 14 + 3, 'Catorce postes y tres bases para los faroles.');
  assert.equal(baranda.filter((g) => g.index.count > 3 * 50).reduce((n, g) => n + g.index.count / 30, 0), 25);
  for (const q of [pie, alto]) {
    assert.ok(Math.abs(q.getCenter(new T.Vector3()).x - grada) < 1e-4);
    for (const g of t.partes.slice(0, -6)) if (caja(g).max.y > 0.1) assert.ok(!caja(g).intersectsBox(q), 'Las gradas han de quedar libres de cuerdas y postes laterales.');
  }
  const cara = new T.Mesh(S.partes[s0], new T.MeshBasicMaterial({ side: T.DoubleSide }));
  cara.updateMatrixWorld(true);
  const toca = (origen, dir) => new T.Raycaster(origen, dir).intersectObject(cara)[0]?.point;
  for (const q of postes.map(caja)) {
    const origen = q.getCenter(new T.Vector3());
    assert.ok(Math.abs(origen.x - x - grada) > 1.6, 'La entrada debe dejar sitio para girar.');
    const suelo = toca(origen, new T.Vector3(0, -1, 0));
    assert.ok(suelo && q.min.y <= suelo.y, 'Cada poste arranca en la cornisa.');
  }
  for (const lado of [-1, 1]) {
    const frente = toca(new T.Vector3(x + lado * pata[0], NIDO - baja + pata[1], z), new T.Vector3(0, 0, -1));
    assert.ok(frente && frente.z > z + pata[2], 'El puntal debe llegar hasta la piedra.');
  }
  for (const { casa: [xs, zs] } of Object.values(SILLA)) assert.ok(Math.abs(RAMPA(xs, zs) - (NIDO - baja)) < 1e-6);
  const piso = (d) => RAMPA(x + grada, z + d) - NIDO + baja;
  assert.ok(piso(-0.4) >= baja && piso(0.24) > alto.max.y && piso(0.68) > pie.max.y);
}

/** Un rato de la plaza con su reloj y sus personajes, incluida la ropa de la estación. */
function plaza(clave, hoy, hora, navidad = false) {
  const g = vida(), m = momentos(g, false, (t) => (hora - 24) * 3600 + t - 100, () => ({ hoy, hora, s: hora * 3600 }));
  const grupo = new T.Group();
  grupo.add(g.grupo, m.grupo);
  g.crecen(hoy);
  if (diez) m.suma(diez);
  m.suma(hay('peluche'), true);
  g.abriga(navidad);
  m.mueve(100); m.pon(clave, true, '', navidad);
  const paso = (u) => { const t = 100 + u; m.mueve(t); g.anima(t, [0, 0], false, null); m.remata(t); grupo.updateMatrixWorld(true); };
  paso(0);
  return { g, m, paso, de: (nombre) => g.todos.find((o) => o.quien === nombre && o.obj.visible) };
}

/** El peto y la barba dejan poco sitio en la curva. Sigue todos los dedos de la izquierda durante la zancada. */
function pescador() {
  const s = vida().todos.find((o) => o.quien === 'pescador'), piel = s.obj.children.find((o) => o.isSkinnedMesh && o.geometry.attributes.color);
  const { skinIndex, skinWeight } = piel.geometry.attributes, mano = [], p = new T.Vector3();
  for (let i = 0; i < skinIndex.count; i++) if (skinIndex.getX(i) === 11 && skinWeight.getX(i) > 0.99) mano.push(i);
  assert.ok(mano.length);
  let x = 0, z = 0;
  for (let j = 0; j <= 120; j++) {
    const t = j / 30, giro = 1.1 * Math.sin(3.8 * t);
    x += Math.sin(giro) * 4.5 / 30;
    z += Math.cos(giro) * 4.5 / 30;
    s.obj.position.set(x, 0, z);
    s.obj.rotation.y = giro;
    s.anima(100 + t, { anda: 1, zanco: 1.45 * t });
    s.obj.updateMatrixWorld(true);
    for (const i of mano) {
      piel.getVertexPosition(i, p);
      assert.ok(Math.hypot(p.x / 22.5, (p.y - 27) / 21, p.z / 20) > 1, 'Un dedo del pescador atraviesa el peto al doblar.');
    }
  }
}

function baston() {
  for (const [clave, hoy, hora] of [['bienvenida', '2027-01-21', 11], ['despedida', '2027-01-24', 15.7]]) {
    const { paso, de } = plaza(clave, hoy, hora), s = de('abuela'), [izq, der] = s.huesos.slice(11, 13);
    const a = new T.Vector3(), b = new T.Vector3(), reposo = der.getWorldPosition(new T.Vector3());
    for (const u of [1.5, 2.3, 2.6, 4.3, 6.5, 8.1]) {
      paso(u);
      izq.getWorldPosition(a); der.getWorldPosition(b);
      if (u === 4.3) assert.ok(a.y > b.y + 0.5, 'Saluda con la patita libre.');
      assert.ok(b.distanceTo(reposo) < 0.12, 'La derecha se queda en la empuñadura.');
    }
  }
}

function apagon() {
  // La cámara de la portada a 1920 × 1080. Los centros de las dos cabezas han de quedar separados incluso en 2031.
  const { paso, de } = plaza('apagon', '2031-06-22', 21);
  paso(34);
  const angulo = (q) => {
    const p = de(q).huesos[2].localToWorld(new T.Vector3(0, 22, 1));
    return Math.atan2(p.x + 0.672, 220 - p.z);
  };
  assert.ok(angulo('osezna') - angulo('abuela') > 0.011, 'La osezna eclipsa a la abuela.');
}

function balde() {
  const g = lib.vecindad(), p = new T.Vector3();
  g.pon({ n: lib.PASOS.findIndex((v) => v.id === 'bomberos') + 1 }, true);
  const s = g.todos.find((o) => o.quien === 'bombera'), piel = g.grupo.children.find((o) => o.isSkinnedMesh && o.geometry.attributes.color);
  const inicio = g.todos.slice(0, g.todos.indexOf(s)).reduce((n, o) => n + o.partes[0].geometry.attributes.position.count, 0);
  const { position, skinIndex } = s.partes[0].geometry.attributes, fondo = [];
  for (let i = 0; i < position.count; i++) if (skinIndex.getX(i) === 12 && position.getY(i) < -6.39) fondo.push(i + inicio);
  assert.ok(fondo.length);
  for (const t of [0, 0.5, 1, 2, 3, 4, 6, 8, 12]) {
    g.mueve(100 + t, { s: 34200 + t, fecha: '2027-06-14', cabe: true, llueve: false, deUna: t === 0, mira: [0, 0], quieto: false });
    if (!t) s.toque = 101;
    g.grupo.updateMatrixWorld(true);
    assert.ok(s.obj.visible);
    for (const i of fondo) {
      piel.getVertexPosition(i, p).applyMatrix4(piel.matrixWorld);
      assert.ok(p.y > s.obj.position.y, 'El balde atraviesa el suelo.');
    }
  }
}

function alforja() {
  const g = vida(), yo = g.todos.find((o) => o.quien === 'tu'), gato = lib.companero(yo), sitio = lib.enLargo(60);
  lib.U.uTu.value = sitio.s;
  gato.pon('gato');
  const p = new T.Vector3(), cuerpo = yo.obj.children.find((o) => o.isSkinnedMesh && o.geometry.attributes.color);
  let piel;
  for (let i = 0; i <= 60; i++) {
    const t = i / 60, saluda = (1 - Math.cos(t * 2 * Math.PI)) / 2;
    g.ponTu(sitio); g.acompana([]); g.anima(t, [0, 0], false, null);
    gato.mueve(t, 1 / 60, { s: 60, h: 20, saluda, deUna: !i });
    g.grupo.updateMatrixWorld(true);
    if (!i) yo.huesos[1].traverseVisible((o) => { if (o.isSkinnedMesh && o.geometry.attributes.color && o.skeleton.bones.length === 7) piel = o; });
    assert.ok(piel, 'El cuerpo, los cuatro tramos de pata, la cabeza y los ojos del gato.');
    const inv = yo.huesos[1].matrixWorld.clone().multiply(cuerpo.skeleton.boneInverses[1]).invert(), { skinIndex } = piel.geometry.attributes;
    let delante = -Infinity;
    for (let j = 0; j < skinIndex.count; j++) if (skinIndex.getX(j) >= 1 && skinIndex.getX(j) <= 4) {
      piel.getVertexPosition(j, p).applyMatrix4(piel.matrixWorld).applyMatrix4(inv);
      delante = Math.max(delante, p.z);
      if (p.y >= 40.9) continue;
      // Caja redondeada de bolsillo() en osos.js, incluidas las cuatro esquinas.
      const d = Math.hypot(Math.max(0, Math.abs(p.x + 30) - 5.5), Math.max(0, Math.abs(p.y - 29) - 9.5), Math.max(0, Math.abs(p.z + 25.5) - 4.5));
      assert.ok(d <= 6, 'La patita asoma por la pared de la alforja.');
    }
    if (!i) assert.ok(delante > -15, 'En reposo se ven las patitas en el borde.');
  }
}

/** Mide la separación vertical real entre los vértices del guante y las caras del torno.
 * En particular, una mano puede salvar el centro de la loza y atravesar su orilla. */
function bajoPlato(oso, lado, centro) {
  const piel = oso.obj.children.find((o) => o.isSkinnedMesh && o.geometry.attributes.color), p = new T.Vector3();
  const { skinIndex, skinWeight } = piel.geometry.attributes, mano = [], inv = new T.Matrix4();
  for (let i = 0; i < skinIndex.count; i++) if (skinIndex.getX(i) === 11 + lado && skinWeight.getX(i) > 0.99) mano.push(i);
  assert.ok(mano.length);
  return (plato, fondo, lados, radio) => {
    const delta = (2 * Math.PI) / lados, apotema = Math.cos(delta / 2);
    inv.copy(plato.matrixWorld).invert().multiply(piel.matrixWorld);
    let hueco = Infinity;
    centro?.set(0, 0, 0);
    for (const i of mano) {
      piel.getVertexPosition(i, p).applyMatrix4(inv);
      centro?.add(p);
      const ang = Math.atan2(p.x, p.z);
      const r = Math.hypot(p.x, p.z) * Math.cos(ang - (Math.floor(ang / delta) + 0.5) * delta) / (apotema * radio);
      for (let j = 1; j < fondo.length; j++) {
        const [a, y] = fondo[j - 1], [b, z] = fondo[j];
        if (b <= a) continue;
        if (r > b) continue;
        hueco = Math.min(hueco, radio * (y + ((r - a) * (z - y)) / (b - a)) - p.y);
        break;
      }
    }
    if (centro) centro.multiplyScalar(1 / mano.length).applyMatrix4(plato.matrixWorld);
    return hueco * plato.scale.y;
  };
}

// Cada panecillo es un elipsoide. Una vista frontal no distingue un pan delante de la nariz de uno dentro.
function libreDelPan(s) {
  const h = s.obj.children.find((o) => o.isSkinnedMesh && o.geometry.attributes.color), { skinIndex } = h.geometry.attributes;
  const cara = [], inv = new T.Matrix4(), p = new T.Vector3();
  for (let j = 0; j < skinIndex.count; j++) if (skinIndex.getX(j) === 2) cara.push(j);
  const panes = [[-0.14, 0.115, 0.08, 0.5], [0.14, 0.115, 0.09, -0.4], [0.01, 0.115, -0.13, 0.1], [0, 0.225, 0.02, 0.9]];
  return (plato) => {
    if (Math.abs(s.obj.position.x - plato.position.x) > 1.9) return;
    inv.copy(plato.matrixWorld).invert().multiply(h.matrixWorld);
    for (const j of cara) {
      h.getVertexPosition(j, p).applyMatrix4(inv);
      if (p.y > 0.31 || p.y < 0.03 || Math.abs(p.x) > 0.32 || Math.abs(p.z) > 0.32) continue;
      for (const [x, y, z, a] of panes) {
        const c = Math.cos(a), d = Math.sin(a), dx = p.x - x, dz = p.z - z;
        const radio2 = ((dx * c - dz * d) / 0.155) ** 2 + ((p.y - y) / 0.085) ** 2 + ((dx * d + dz * c) / 0.1) ** 2;
        assert.ok(radio2 > 1, 'El pan atraviesa la cara de ' + s.quien);
      }
    }
  };
}

function pan() {
  const { m, paso, de } = plaza('cena', '2026-12-24', 19, true);
  const f = m.grupo.children.find((o) => o.visible && o.position.y > 1.1 && o.position.y < 3.5 && o.position.x < -28 && o.position.z > 102 && o.position.z < 106);
  const mesa = m.grupo.children.find((o) => o.userData.nombre === 'mesa'), manos = ['abuela', 'panadera', 'cartero', 'maestra'].map((q) => bajoPlato(de(q), 0));
  const caras = ['abuela', 'panadera', 'cartero', 'maestra'].map((q) => libreDelPan(de(q)));
  const fondo = [[0, 0], [0.2, 0], [0.35, 0.055], [0.36, 0.08]], sostienen = new Set();
  for (let i = 0; i <= 30 * 8; i++) {
    paso(i / 8);
    assert.ok(f.visible && mesa.visible);
    for (const cara of caras) cara(f);
    assert.ok(mesa.position.z - f.position.z > 0.36 + 0.5, 'La fuente debe pasar por detrás del pavo y las velas.');
    const alturas = manos.map((mano) => mano(f, fondo, 30, 1)), d = Math.min(...alturas);
    assert.ok(Math.abs(d) < 0.005, 'Apoyo de la fuente a ' + d + ' m');
    sostienen.add(alturas.indexOf(d));
  }
  assert.equal(sostienen.size, 4, 'La fuente ha de llegar a las cuatro manos.');
}

/** Las plantas enteras deben quedar sobre la nieve o sobre la tela, también la exterior. */
function bordeDeLaManta(s) {
  const m = new Modelo(), [x, y, z] = mundo === 'tortuga' ? [0, 0, 0] : lib.PUESTOS.alero;
  if (mundo === 'remiendo') lib.hombrera(m, lib.ALERO);
  else if (mundo === 'tortuga') lib.repisaDeCinco(m, Object.assign(new Modelo(), { con: (_o, f) => f() }), [], { piso: NIDO, T: lib.TABLADO, E: lib.GRADAS });
  else lib.alero(m);
  const suelo = new T.Mesh(m.partes[0], new T.MeshBasicMaterial({ side: T.DoubleSide }));
  suelo.position.set(x, y, z);
  suelo.updateMatrixWorld(true);
  const piel = s.obj.children.find((o) => o.isSkinnedMesh && o.geometry.attributes.color);
  const { skinIndex, skinWeight } = piel.geometry.attributes;
  const rayo = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0)), p = new T.Vector3();
  for (const pie of [13, 14]) {
    let apoyo = Infinity;
    for (let i = 0; i < skinIndex.count; i++) {
      if (skinIndex.getX(i) !== pie || skinWeight.getX(i) < 0.99) continue;
      piel.getVertexPosition(i, p).applyMatrix4(piel.matrixWorld);
      if (p.y > NIDO + 0.01) continue;
      rayo.ray.origin.set(p.x, NIDO + 1, p.z);
      const donde = rayo.intersectObject(suelo)[0];
      assert.ok(donde, 'La pata de Puppy rebasa la cornisa.');
      apoyo = Math.min(apoyo, p.y - donde.point.y);
    }
    assert.ok(Math.abs(apoyo) < 0.005, 'El pie ' + pie + ' queda a ' + apoyo + ' m de la cornisa.');
  }
}

function tazones() {
  const her = lib.tres({ viejos: () => [], vecino: () => null }), pl = hay('peluche').cena(), amigos = hay('peluche').compania();
  const f = '2026-11-18', desde = 18 * 3600 + 47 * 60, hasta = 19 * 3600 + 20 * 60;
  her.suma(amigos, 'compania');
  her.suma(pl);
  her.pon({ f, ratos: [['cenan', desde / 3600, hasta / 3600]], circo: false, portal: false });
  const centros = Array.from({ length: 8 }, () => new T.Vector3());
  const manos = ['peluche', 'chiquitin', 'guia', 'camisita'].flatMap((q, i) => {
    const s = [...her.todos, ...pl.todos].find((o) => o.quien === q);
    return [bajoPlato(s, 0, centros[2 * i]), bajoPlato(s, 1, centros[2 * i + 1])];
  });
  const salida = 3.9 + lib.ESCALA + lib.TRAMOS.sirve.dura + 1.9;
  const cerca = new T.Vector3();
  const recibe = bajoPlato(amigos.todos.find((o) => o.quien === 'peque'), 1, cerca);
  const abajo = salida + 7.2 + 1.6 + lib.TRAMOS.baja.dura + 4.9;
  const chico = pl.grupo.children[4];
  const tazon = pl.grupo.children[16]; // el último de la fila, que pasa primero por el chiquitín y el guía
  for (const fin of [false, true]) {
    let antes;
    const sostienen = new Set();
    for (let i = 0; i <= 130; i++) {
      const u = salida + (fin ? 120 - i : i - 10) / 20, s = fin ? hasta - u : desde + u;
      her.mueve(s + 100, { s, tu: 60, deUna: !i, mira: [0, 0], quieto: false });
      her.grupo.updateMatrixWorld(true);
      assert.ok(tazon.visible);
      if (i === 65 && mundo !== 'reino') bordeDeLaManta(pl.todos.find((o) => o.quien === 'peluche'));
      const alturas = manos.map((mano) => mano(tazon, lib.FONDO_TAZON, 22, 10)), d = Math.min(...alturas);
      for (const j of [0, 2, 4]) assert.ok(centros[j].distanceTo(centros[j + 3]) > 0.55, 'Se cruzan las palmas al pasarse el tazón.');
      assert.ok(Math.abs(d) < 0.005, 'Apoyo del tazón a ' + d + ' m en ' + u);
      if (antes) assert.ok(antes.distanceTo(tazon.position) < 0.14, 'El tazón recorre ' + antes.distanceTo(tazon.position) + ' m en ' + u + ' de ' + (fin ? 'vuelta' : 'ida'));
      antes = tazon.position.clone();
      sostienen.add(Math.floor(alturas.indexOf(d) / 2));
    }
    assert.equal(sostienen.size, 4, 'Los cuatro participan en el relevo.');
    // Al sentarse, Puppy entrega otro tazón, más pequeño, con las dos muñecas muy cerca.
    // Repetir en los dos sentidos a la misma cadencia que el control de movimiento.
    let previo, paso;
    for (let i = 0; i <= 42; i++) {
      const u = abajo + (fin ? 27 - i : i - 15) / 30, s = fin ? hasta - u : desde + u;
      her.mueve(s + 100, { s, tu: 60, deUna: !i, mira: [0, 0], quieto: false });
      her.grupo.updateMatrixWorld(true);
      assert.ok(chico.visible);
      const d = Math.min(manos[0](chico, lib.FONDO_TAZON, 22, 10), recibe(chico, lib.FONDO_TAZON, 22, 10));
      assert.ok(Math.abs(d) < 0.005, 'Apoyo del tazón del más chico a ' + d + ' m en ' + u);
      assert.ok(centros[0].distanceTo(cerca) > 0.55, 'Los guantes se cruzan en el tablado.');
      if (previo) {
        const va = chico.position.clone().sub(previo);
        if (paso) assert.ok(paso.distanceTo(va) < 0.1, 'Salto del tazón del más chico en ' + u);
        paso = va;
      }
      previo = chico.position.clone();
    }
  }
}

function pinata() {
  for (const f of ['2026-10-01', '2035-10-01']) {
    const { m, paso, de } = plaza('pinata', f, 15.5);
    const girador = m.grupo.children.find((p) => p.userData.nombre === 'pinata').userData.cuelga;
    const estrella = girador.children[0];
    let palo;
    de('osezno').obj.traverseVisible((o) => { if (o.userData.punta) palo = o; });
    assert.ok(palo && girador.userData.blanco);
    const rayo = new T.Raycaster();
    rayo.layers.enableAll();
    for (let i = 0; i < 7; i++) {
      const a = i * 2 * Math.PI / 7 + 0.2;
      const desde = estrella.localToWorld(new T.Vector3(1.29 * Math.sin(a), 1.29 * Math.cos(a) - 0.2, 0.4));
      rayo.set(desde, new T.Vector3(0, 0, -1).transformDirection(estrella.matrixWorld));
      assert.ok(rayo.intersectObject(estrella, true).length, 'El fleco está separado del pico ' + i);
    }
    for (const golpe of [1.75, 6.35, 29.35]) {
      let antes;
      const pasos = [];
      for (let n = -10; n <= 12; n++) {
        paso(golpe + n / 60);
        const posicion = estrella.getWorldPosition(new T.Vector3()), p = de('osezno').obj.position;
        if (pasos.length >= 2) {
          const d = p.clone().addScaledVector(pasos.at(-1), -2).add(pasos.at(-2)).length();
          assert.ok(d < 0.035, 'El palo arrastra al osezno al apuntar la piñata.');
        }
        pasos.push(p.clone());
        if (antes) assert.ok(antes.distanceTo(posicion) < 0.05, 'La piñata dio un tirón.');
        antes = posicion;
        const a = estrella.localToWorld(girador.userData.blanco.clone()), b = palo.localToWorld(palo.userData.punta.clone());
        if (n === 0) assert.ok(a.distanceTo(b) < 0.04, 'El palo no alcanza el listón.');
        if (n === 8) assert.ok(girador.rotation.z > 0.17, 'El golpe debe mecer la estrella.');
      }
    }
  }
}

function pases() {
  for (const [turno, hoy, hora] of [['estrena', '2026-12-25', 10], ['mejenga', '2035-03-01', 15.5], ['almuerzo', '2026-05-10', 12.5]]) {
    const { m, paso, de } = plaza(turno, hoy, hora, turno === 'estrena');
    const balon = m.grupo.children.find((o) => o.userData.nombre === 'pelota'), centro = new T.Vector3(), p = new T.Vector3();
    const puntos = ['osezna', 'osezno'].map((q) => {
      const h = de(q).obj.children.find((o) => o.isSkinnedMesh && o.geometry.attributes.color), { skinIndex } = h.geometry.attributes;
      const partes = [[], [], []];
      for (let j = 0; j < skinIndex.count; j++) {
        const b = skinIndex.getX(j);
        if (b === 11 || b === 12) partes[b - 11].push(j);
        if (b === 1 || b === 2) partes[2].push(j);
      }
      return () => partes.map((indices) => {
        let d = Infinity;
        for (const j of indices) d = Math.min(d, h.getVertexPosition(j, p).applyMatrix4(h.matrixWorld).distanceTo(centro));
        return d - lib.RADIO;
      });
    });
    for (let n = 0; n <= 2; n++) {
      for (const dt of [0, 0.1, 0.2, 0.25]) {
        paso(2.1 * n + dt);
        balon.getWorldPosition(centro);
        const [izq, der, cara] = puntos[n % 2]();
        assert.ok(izq >= 0.002 && izq < 0.01 && der >= 0.002 && der < 0.01, 'El balón debe quedar contra las dos palmas.');
        assert.ok(cara > 0.04, 'El balón roza la cara o el cuerpo.');
      }
      paso(2.1 * n + 0.252 + (2.1 - 0.252) * 0.7);
      assert.ok(Math.abs(balon.position.y - 0.4 - lib.RADIO) < 1e-5, 'El bote no llega al suelo.');
    }
  }
}

function playa() {
  const g = vida(), p = lib.playa(lib.tren()), a = lib.gentePlaya(g, p), grupo = new T.Group();
  g.crecen('2026-08-03');
  for (const s of g.todos) s.obj.visible = false;
  a.pon(true);
  grupo.add(g.grupo, a.grupo);
  for (const inicio of [115, 226]) {
    let antes;
    for (let j = 0; j <= 60; j++) {
      const t = inicio + j / 30;
      p.mueve(t); a.mueve(t, { libre: true, deUna: true, queda: inicio === 226 ? 245 - t : 3600 });
      g.anima(t, [0, 0], false, null); grupo.updateMatrixWorld(true);
      const pelota = a.grupo.children[0].children[2], giro = pelota.getWorldQuaternion(new T.Quaternion());
      if (antes) assert.ok(antes.angleTo(giro) < 0.35, 'Cambio de color de golpe en la pelota de playa.');
      antes = giro;
    }
  }
}

function muelle() {
  for (const fecha of ['2026-04-04', '2035-03-24']) salto(fecha);
}

function salto(fecha) {
  const { paso, de } = plaza('gloria', fecha, 12);
  const s = de('osezno'), h = s.obj.children.find((o) => o.isSkinnedMesh && o.geometry.attributes.color);
  const { skinIndex, skinWeight } = h.geometry.attributes, cara = [], manos = [], suelas = [[], []], p = new T.Vector3();
  for (let j = 0; j < skinIndex.count; j++) {
    const b = skinIndex.getX(j);
    if (b === 2) cara.push(j);
    if (b === 11 || b === 12) manos.push(j);
    if ((b === 13 || b === 14) && skinWeight.getX(j) > 0.99) suelas[b - 13].push(j);
  }
  assert.ok(suelas.every((pie) => pie.length));
  const limite = 0.018;
  const recorrido = [];
  for (let n = 0; n <= 270; n++) {
    paso(n / 60);
    if (n >= 137 && n <= 246) for (const pie of suelas) for (const j of pie) {
      h.getVertexPosition(j, p).applyMatrix4(h.matrixWorld);
      assert.ok(p.y >= lib.MUELLE.y - 0.0001, 'La suela entra en la tabla ' + (lib.MUELLE.y - p.y) + ' m en ' + n / 60 + ' s.');
    }
    if (n < 240) continue;
    const pies = [13, 14].map((j) => s.huesos[j].getWorldPosition(new T.Vector3()));
    if (recorrido.length > 1) pies.forEach((pie, j) => {
      const d = pie.clone().addScaledVector(recorrido.at(-1)[j], -2).add(recorrido.at(-2)[j]).length();
      assert.ok(d < limite, 'El tobillo cambia de velocidad al despegar, ' + d + ' m');
    });
    recorrido.push(pies);
  }
  // La parte curva del pasamanos de muelle-laguna.js, en sus veinte tramos.
  // Basta un lado gracias a la simetría. En la cima de la subida se comprueban 60 cuadros por segundo.
  const arco = new T.CatmullRomCurve3([[-1.7, 1.3], [0.5, 1.3], [0.74, 1.16], [0.72, 0.96], [0, 0.9]].map(([y, z]) => new T.Vector3(0.34, lib.MUELLE.y + y, 95.4 + z)));
  const puntos = arco.getSpacedPoints(20), v = new T.Vector3();
  const tubos = puntos.slice(1).map((b, i) => new T.Line3(puntos[i], b));
  for (const inicio of [11.2, 29.2]) for (let n = 0; n <= 102; n++) {
    const t = inicio + (n <= 66 ? n / 30 : 2.2 + (n - 66) / 60);
    paso(t);
    if (n > 66) {
      for (const pie of suelas) for (const j of pie) {
        h.getVertexPosition(j, p).applyMatrix4(h.matrixWorld);
        p.x = Math.abs(p.x - 44.85);
        if (Math.abs(p.x - 0.34) > 0.055 || p.y > 1.44 || p.z < 96.2 || p.z > 96.8) continue;
        for (const tubo of tubos) {
          tubo.closestPointToPoint(p, true, v);
          assert.ok(p.distanceTo(v) > 0.055, 'Una bota entra en el pasamanos a los ' + t + ' s.');
        }
      }
      continue;
    }
    if (n >= 15 && n <= 50) {
      // El pasamanos mide 5,5 cm de radio. Se admite un centímetro para el hueco entre dos vértices del guante.
      let distancia = Infinity;
      for (const j of manos) {
        h.getVertexPosition(j, p).applyMatrix4(h.matrixWorld);
        const dx = Math.abs(p.x - 44.85) - 0.34;
        distancia = Math.min(distancia, Math.hypot(dx, Math.max(-1.08 - p.y, p.y - 1.12, 0), p.z - 96.7));
      }
      assert.ok(distancia < 0.065, 'Se soltaron las dos manos al salir del agua, ' + distancia + ' m.');
    }
    for (const j of cara) {
      h.getVertexPosition(j, p).applyMatrix4(h.matrixWorld);
      if (Math.abs(p.x - 44.85) > 0.38) continue;
      for (const y of [0.42, 0.02, -0.38, -0.78]) assert.ok(Math.hypot(p.y - y, p.z - 96.7) > 0.05, 'Un peldaño atraviesa la cara.');
    }
  }
}

function aguadora() {
  const { paso, de } = plaza('abrepuertas', '2027-02-01', 5.75), s = de('aguadora');
  const pies = [13, 14].map((i) => s.huesos[i]), antes = [];
  let apoyos = 0, alza = 0;
  for (let n = 1; n <= 39; n++) {
    paso(n / 30);
    const pos = pies.map((pie) => pie.getWorldPosition(new T.Vector3()));
    const piso = s.obj.position.y + s.alto * 0.072;
    assert.ok(Math.abs(Math.min(...pos.map((p) => p.y)) - piso) < 1e-5, 'Debe girar con al menos una suela apoyada.');
    pos.forEach((p, i) => {
      if (p.y > piso + 0.04) alza++;
      if (antes[i] && p.y < piso + 1e-5 && antes[i].y < piso + 1e-5) {
        assert.ok(p.distanceTo(antes[i]) < 0.0001, 'El pie apoyado patina.');
        apoyos++;
      }
      antes[i] = p;
    });
  }
  assert.ok(apoyos >= 30 && alza > 8, 'Se turnan los apoyos durante la media vuelta.');
}

function riendas() {
  const { paso, de, m } = plaza('anuncio', '2027-02-01', 11), s = de('ronda');
  const mano = s.jinete.da(0, new T.Group(), { dedos: [0, 1, 0], palma: [0, 0, 1] });
  const b = s.caracol.huesos;
  assert.equal(b.length, 9 + 2 * 7);
  let antes;
  for (let i = 0; i <= 6 * 30; i++) {
    paso(i / 30);
    if (i === 4 * 30) m.pon('meta', false, 'principal');
    const p = mano.getWorldPosition(new T.Vector3()), cara = b[5].getWorldPosition(new T.Vector3());
    if (antes) assert.ok(cara.distanceTo(antes) < 0.1, 'El caracol salta al convocar la fiesta.');
    antes = cara;
    for (const j of [15, 22]) assert.ok(b[j].getWorldPosition(new T.Vector3()).distanceTo(p) < 0.05, 'La rienda se soltó del puño.');
  }
}

function malabares() {
  const { paso, de } = plaza('malabares', '2027-03-01', 15.5), s = de('juglar');
  const piel = s.obj.children.find((h) => h.isSkinnedMesh && h.geometry.attributes.color), { bones, boneInverses } = piel.skeleton;
  const pelotas = [18, 19, 8].map((j, i) => {
    const v = new T.Vector3(...lib.PELOTAS[i]).applyMatrix4(piel.bindMatrix).applyMatrix4(boneInverses[j]);
    return () => v.clone().applyMatrix4(bones[j].matrixWorld);
  });
  const arriba = new Set();
  for (let i = 0; i <= 10 * 15; i++) {
    paso(i / 15);
    const p = pelotas.map((f) => f());
    for (let j = 0; j < 3; j++) {
      if (p[j].y > 4) arriba.add(j);
      // Incluye los pespuntes de los dos lados.
      assert.ok(p[j].distanceTo(p[(j + 1) % 3]) > 0.37635, 'Se cruzan dos pelotas en ' + i / 15);
    }
  }
  assert.equal(arriba.size, 3, 'Cada pelota tiene su turno.');
}

function vidrio() {
  const { paso, de, m } = plaza('vidrio', '2027-02-01', 9.5), s = de('cantero');
  const piel = s.obj.children.find((h) => h.isSkinnedMesh && h.geometry.attributes.color), { color, skinIndex } = piel.geometry.attributes;
  const mazo = [], c = new T.Color(), p = new T.Vector3(), ventana = m.grupo.children.find((o) => o.userData.nombre === 'ventana');
  const y = ventana.position.y + lib.REPISA;
  for (let j = 0; j < color.count; j++) if (skinIndex.getX(j) === 12 && ['b9793f', '7a4b2a'].includes(c.fromBufferAttribute(color, j).getHexString())) mazo.push(j);
  assert.ok(mazo.length);
  const pasos = [];
  for (let n = 7 * 30; n <= 10 * 30; n++) {
    paso(n / 30);
    pasos.push(s.huesos[12].getWorldPosition(new T.Vector3()));
    if (pasos.length === 3) {
      const salto = pasos.shift().addScaledVector(pasos[0], -2).add(pasos[1]);
      assert.ok(salto.length() < 0.1 * s.alto / 3.55, 'El mazo da un tirón antes del golpe.');
    }
    let bajo = Infinity;
    for (const j of mazo) {
      piel.getVertexPosition(j, p).applyMatrix4(piel.matrixWorld);
      if (p.x >= ventana.position.x - 1.6 && p.x <= ventana.position.x + 0.8 && Math.abs(p.z - ventana.position.z) <= 0.32) bajo = Math.min(bajo, p.y);
    }
    assert.ok(bajo > y, 'La madera penetra en la repisa.');
    if (n % 30 === 15) assert.ok(bajo - y < 0.001, 'El golpe no llega a la piedra.');
  }
}

function quiosco() {
  const forma = new Modelo();
  lib.tarima(forma, 2.15);
  const malla = new T.Mesh(forma.geometria(), new T.MeshBasicMaterial({ side: T.DoubleSide }));
  malla.position.set(-44.2, 0.4, 96.6); malla.rotation.y = Math.PI / 8; malla.updateMatrixWorld(true);
  const { vano } = lib.alAbrigo(0.4, 'heraldo');
  const rayo = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0));
  for (let n = 0; n <= 30; n++) {
    const z = 98.81 + n * 0.045;
    rayo.ray.origin.set(-44.2, 2, z);
    const donde = rayo.intersectObject(malla)[0];
    assert.ok(donde && Math.abs(donde.point.y - vano.altura(z)) < 1e-5, 'La ruta se aparta de la rampa.');
  }
  const { paso, de } = plaza('aguacero', '2027-05-01', 17.5);
  paso(2);
  for (const q of ['heraldo', 'osezno']) {
    const p = de(q).obj.position;
    assert.ok(Math.abs(p.y - 0.56) < 1e-5 && Math.hypot(p.x + 44.2, p.z - 96.6) < 1.2);
  }
  malla.material.dispose(); malla.geometry.dispose();
}

const pruebas = { espera, pinata, pases, playa, muelle, pan, tazones, apagon, alforja, ...(!mundo && { baston, balde, pescador }), ...(mundo === 'reino' && { feria, misa, gradas, aguadora, vidrio, riendas, malabares, quiosco }) };
for (const k of arg.length ? arg : Object.keys(pruebas)) {
  assert.ok(Object.hasOwn(pruebas, k), `No hay prueba «${k}» en ${mundo || 'el valle'}`);
  pruebas[k]();
  console.log('✓', mundo || 'valle', k);
}
