// (773) Pies, postes y paños en las seis mallas del paisaje. Se cruzan aristas y caras en los dos sentidos.
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from '../valle3d/mundos.mjs';

const fuente = fileURLToPath(new URL('../valle3d/fuente', import.meta.url));
const vacio = new Proxy(() => vacio, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : vacio });
globalThis.document = { createElement: () => vacio, createElementNS: () => vacio, hidden: false, fonts: { status: 'loaded' } };
async function carga(mapa) {
  process.env.MUNDO = mapa === 'valle' ? '' : mapa;
  const { outputFiles } = await build({
    stdin: { resolveDir: fuente, contents: `
      export * as T from 'three';
      export { obra, olvida } from './util.js';
      export { mallaTerreno } from './terreno.js';
      export { faroles } from './faroles.js';
      export { sitios } from './postes.js';
      export { refugios, caminoEncendido } from './ladera.js';
      export { enSolar, enObra } from './obra.js';
      export { mapa, ruta, paseo } from './camina.js';
      export { pueblo, PUERTAS } from './pueblo.js';
      export { navidad } from './navidad.js';
      export { vegetacion } from './vegetacion.js';
      export { posa } from './posa.js';` },
    write: false, bundle: true, format: 'esm', platform: 'browser', logLevel: 'error',
  });
  const carpeta = await mkdtemp(join(tmpdir(), 'paisaje-'));
  try {
    const ruta = join(carpeta, 'modelo.mjs');
    await writeFile(ruta, outputFiles[0].text);
    return await import(pathToFileURL(ruta).href);
  } finally {
    await rm(carpeta, { recursive: true });
  }
}

const FAROLES = { valle: [], reino: [63, 64], remiendo: [31, 33, 34, 39, 40, 41, 43, 46, 48, 54, 55, 57, 58, 60, 61, 68, 69, 74] };
const RAICES = {
  valle: [[19.342, 20.939], [10.22, 42.609], [25.408, 84.925], [-22.5, 84.7], [-20.1, 83.2]],
  reino: [[30.906, 79.36], [31.402, 80.402], [25.468, 84.925], [34.23, 83.827]],
  remiendo: [[17.189, 92.616], [25.13, 83.644], [26.316, 82.808], [40.204, 80.352], [136.999, 24.734]],
};

function prueba(v, mapa, movil) {
  const { T } = v, vec = (...p) => new T.Vector3(...p), radio = new T.Ray(), punto = vec();
  const zona = (x, y, z, a, h = a, d = a) => new T.Box3(vec(x - a, y - h, z - d), vec(x + a, y + h, z + d));
  const muestra = (g, m) => ({ p: m ? g.attributes.position.clone().applyMatrix4(m) : g.attributes.position, ix: g.index?.array, dato: g.attributes.dato });
  function mallas(...grupos) {
    const res = [];
    for (const grupo of grupos) {
      grupo.updateMatrixWorld(true);
      grupo.traverseVisible(o => {
        if (o.isMesh && !o.isInstancedMesh && !o.material.transparent) res.push(muestra(o.geometry, o.matrixWorld));
      });
    }
    return res;
  }
  function caras(todo, donde) {
    const { min: a, max: b } = donde, lista = [];
    for (const { p, ix } of todo) {
      for (let k = 0, n = ix?.length ?? p.count; k < n; k += 3) {
        const i = ix ? ix[k] : k, j = ix ? ix[k + 1] : k + 1, l = ix ? ix[k + 2] : k + 2;
        if (Math.min(p.getX(i), p.getX(j), p.getX(l)) > b.x || Math.max(p.getX(i), p.getX(j), p.getX(l)) < a.x ||
            Math.min(p.getZ(i), p.getZ(j), p.getZ(l)) > b.z || Math.max(p.getZ(i), p.getZ(j), p.getZ(l)) < a.z ||
            Math.min(p.getY(i), p.getY(j), p.getY(l)) > b.y || Math.max(p.getY(i), p.getY(j), p.getY(l)) < a.y) continue;
        const tri = [i, j, l].map(q => vec().fromBufferAttribute(p, q));
        lista.push({ tri, caja: new T.Box3().setFromPoints(tri) });
      }
    }
    return lista;
  }
  const caja = m => new T.Box3().setFromBufferAttribute(m.p);
  function cruces(m, alrededor) {
    const todo = caja(m), cerca = alrededor.filter(t => todo.intersectsBox(t.caja)), hits = [];
    if (!cerca.length) return hits;
    const corta = (a, b) => {
      for (let i = 0; i < 3; i++) {
        radio.origin.copy(a[i]);
        const d = radio.direction.subVectors(a[(i + 1) % 3], a[i]).length();
        if (!d) continue;
        radio.direction.divideScalar(d);
        if (radio.intersectTriangle(b[0], b[1], b[2], false, punto) && punto.distanceTo(radio.origin) <= d + 1e-7) hits.push(punto.y);
      }
    };
    for (const a of caras([m], todo)) for (const b of cerca) if (a.caja.intersectsBox(b.caja)) { corta(a.tri, b.tri); corta(b.tri, a.tri); }
    return hits;
  }
  v.obra.detalle = movil ? 0.6 : 1;
  const suelo = v.mallaTerreno(), terreno = muestra(suelo), r = v.refugios(), sendero = v.caminoEncendido(), pueblo = v.pueblo();
  const sembrado = v.vegetacion(movil ? 5 : 3);
  v.posa(suelo, sembrado);
  const plantas = [];
  sembrado.traverseVisible(o => {
    if (!o.isInstancedMesh) return;
    for (let i = 0; i < o.count; i++) {
      const m = new T.Matrix4();
      o.getMatrixAt(i, m);
      if (m.determinant()) plantas.push({ o, m, x: m.elements[12], y: m.elements[13], z: m.elements[14] });
    }
  });
  const forma = a => muestra(a.o.geometry, a.m), dist = (a, x, z) => Math.hypot(a.x - x, a.z - z);
  const busca = (x, z) => plantas.find(a => dist(a, x, z) < 0.002);
  for (const [x, z] of RAICES[mapa]) {
    const a = busca(x, z);
    assert.ok(a, `falta la planta de ${x}, ${z}`);
    const planta = forma(a), cerca = caja(planta).expandByScalar(0.01);
    assert.ok(cruces(planta, caras([terreno], cerca)).length, `sin apoyo en ${x}, ${z}`);
    const otras = plantas.filter(b => b !== a && dist(b, x, z) < 6.5).map(forma);
    assert.equal(cruces(planta, caras(otras, cerca)).length, 0, `plantas entrecruzadas en ${x}, ${z}`);
  }
  if (mapa === 'valle') {
    assert.equal(busca(-16.349, 90.637), undefined);
    assert.equal(busca(-17.2, 92.4), undefined);
    const paseo = v.paseo(v.ruta(v.mapa(), [-35, 105], v.enObra(-4.1, 5.1)), 2);
    const navidad = v.navidad(sembrado.userData.pinos);
    const barrio = mallas(pueblo, navidad);
    for (const a of [busca(-22.5, 84.7), busca(-20.1, 83.2)]) {
      assert.equal(v.enSolar(a.x, a.z, 1.4), false);
      assert.ok(v.PUERTAS.every(([x, , z]) => dist(a, x, z) > 4));
      for (let i = 0; i <= 180; i++) assert.ok(dist(a, ...paseo.donde(i * paseo.dura / 180)) > 1.4, 'paso a la biblioteca');
      const cerca = caja(forma(a)).expandByScalar(0.3);
      const solidos = caras([...barrio, ...plantas.filter(b => b !== a && dist(b, a.x, a.z) < 7).map(forma)], cerca);
      // Misma amplitud y fase que en hojasMate. Las demás plantas permanecen en su sitio.
      const fase = a.x * 0.31 + a.z * 0.23;
      for (let j = 0; j < 16; j++) {
        const t = j * 1.21, m = muestra(a.o.geometry);
        m.p = m.p.clone();
        for (let i = 0; i < m.p.count; i++) {
          const k = Math.max(m.p.getY(i), 0) * 0.011;
          m.p.setX(i, m.p.getX(i) + (Math.sin(t * 1.15 + fase) + Math.sin(t * 2.3 + fase * 2.1) * 0.35) * k);
          m.p.setZ(i, m.p.getZ(i) + Math.cos(t * 0.9 + fase) * k * 0.6);
        }
        m.p.applyMatrix4(a.m);
        assert.equal(cruces(m, solidos).length, 0, 'rama contra la librería, los adornos o los árboles cercanos');
      }
    }
  }
  const entorno = [terreno, ...mallas(r.malla, r.vidrio, sendero)];
  // Las dos cámaras de la subida, también sobre la geometría ligera. El rastrillo se levanta al pasar.
  const vista = new T.Raycaster(), lados = new T.MeshBasicMaterial({ side: T.DoubleSide });
  const obstaculos = [...entorno, ...mallas(r.banderas)].map(({ p, ix, dato }) => {
    const g = new T.BufferGeometry().setAttribute('position', p);
    if (ix) g.setIndex(new T.BufferAttribute(ix, 1));
    if (dato) g.setAttribute('dato', dato);
    return new T.Mesh(g, lados);
  });
  const faroles = v.faroles(), [postes, vidrio, apagado, halo, destello] = faroles.children;
  const M = new T.Matrix4(), en = v.sitios();
  faroles.reparte(Array(76).fill(1), 1e5);
  faroles.hasta(1e5);
  assert.equal(en.length, 76);
  assert.deepEqual([vidrio.count, apagado.count, halo.geometry.instanceCount], [76, 0, 76]);
  for (const lugar of FAROLES[mapa]) {
    const i = lugar - 1, { x, y, z, s } = en[i], nombre = `farol ${lugar} de ${mapa}`;
    faroles.hasta(1e5);
    postes.getMatrixAt(i, M);
    assert.ok(vec().setFromMatrixPosition(M).distanceTo(vec(x, y, z)) < 0.0001);
    const poste = muestra(postes.geometry, M), pie = caja(poste).min.y, camino = caras(entorno, zona(x, y, z, 0.55, 2));
    radio.set(vec(x, pie + 0.16, z), vec(0, -1, 0));
    assert.ok(camino.some(({ tri }) => radio.intersectTriangle(...tri, false, punto) && punto.y >= pie), nombre + ' sin suelo en su eje');
    const toca = cruces(poste, camino);
    assert.ok(toca.length && Math.max(...toca) - pie <= 0.16, nombre + ' sin apoyo o enterrado');
    faroles.aviva(i, 1);
    faroles.aviva(i, 1, 1.5);
    faroles.mueve(1.3, 0.1);
    assert.equal(destello.geometry.instanceCount, 2);
    const luz = vec(x, y + faroles.vidrio, z);
    for (const ojo of [vec(0, 23.82, 220), vec(-102, 45, 200)]) {
      vista.set(ojo, luz.clone().sub(ojo).normalize());
      vista.far = ojo.distanceTo(luz) - 0.35;
      const tapa = vista.intersectObjects(obstaculos, false).find(g => g.object.geometry.attributes.dato?.getX(g.face.a) !== 7);
      assert.ok(!tapa, `${nombre} tapado para el ojo en ${ojo.x}, con detalle ${v.obra.detalle}`);
    }
    for (const a of [halo.geometry.attributes.en, destello.en]) assert.ok(vec().fromBufferAttribute(a, a === destello.en ? 0 : i).distanceTo(luz) < 0.0001);
    faroles.hasta(s + 0.15);
    faroles.mueve(1.4, 0.1);
    postes.getMatrixAt(i, M);
    assert.equal(M.determinant(), 0, 'el poste se aparta al pasar Tú');
    assert.equal(faroles.punta(i), undefined);
    assert.equal(destello.geometry.instanceCount, 0, 'el destello se aparta también');
  }

  const pano = r.banderas.userData.pano, codigo = { uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>', fragmentShader: '#include <opaque_fragment>' };
  pano.material.onBeforeCompile(codigo);
  assert.equal(pano.material.side, T.DoubleSide);
  assert.ok(pano.userData.entera && pano.castShadow);
  const alto = mapa === 'remiendo' ? 36 : 22, baja = mapa === 'remiendo' ? 3 : 3.9;
  assert.ok(codigo.vertexShader.includes(`bool primera = position.y < ${alto}.`));
  assert.ok(codigo.vertexShader.includes(`primera ? ${baja.toFixed(1)} : 4.6`));
  assert.ok(codigo.vertexShader.includes('primera ? smoothstep(.1, .7, iza) : smoothstep(0., .5, iza)'));
  if (mapa === 'reino') assert.ok(codigo.fragmentShader.includes('uNoche*vIza') && codigo.vertexShader.includes('vIza = position.y'));
  const g = pano.geometry, { position: p, hueso } = g.attributes, N = p.count / 3;
  assert.equal(N, 91 + 2 * 384, 'paño y bordados de ambos lados');
  const giro = -5 * Math.PI / 180;
  if (mapa === 'reino') {
    assert.ok(codigo.vertexShader.includes(`if (!primera && position.y < 42.)`));
    for (const d of [Math.cos(giro) - 1, Math.sin(giro)]) assert.ok(codigo.vertexShader.includes(d.toFixed(8)));
  }
  function compruebaBandera(torre) {
    const desde = torre ? N : 0;
    const paño = {
      p: new T.BufferAttribute(p.array.slice(desde * 3, (desde + N) * 3), 3),
      ix: g.index.array.filter(i => i >= desde && i < desde + N).map(i => i - desde),
    };
    const cajaInicio = caja(paño), cerca = cajaInicio.clone().expandByScalar(0.9);
    cerca.min.y -= 4.6;
    const alrededor = caras(entorno, cerca);
    const ancla = p.getX(desde) - hueso.getX(desde);
    for (let i = desde; i < desde + N; i++) {
      assert.ok(torre ? p.getY(i) > alto && p.getY(i) < 42 : p.getY(i) < alto);
      assert.ok(Math.abs(p.getX(i) - hueso.getX(i) - ancla) < 0.01);
    }
    function coloca(iza, t, anterior) {
      const u = Math.max(0, Math.min(1, anterior || torre ? iza * 2 : (iza - 0.1) / 0.6)), abre = u * u * (3 - 2 * u);
      const angulo = torre && !anterior ? giro : 0, recoge = anterior || torre ? 4.6 : baja;
      const dx = abre * Math.cos(angulo), dz = abre * Math.sin(angulo);
      for (let i = desde; i < desde + N; i++) {
        const d = hueso.getX(i), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        paño.p.setXYZ(i - desde, x - d * (1 - dx), y + Math.sin(d * 1.3 - t * 2.2) * 0.05 * d - d * d * 0.012 - (1 - iza) * recoge,
          z + d * dz + Math.sin(d * 2.1 - t * 3.1 + y * 0.5 + x * 0.05) * 0.17 * d * 0.55);
      }
    }
    // Control negativo. Con la trayectoria anterior sí hay un cruce en la misma malla.
    const [fase, tiempo] = torre ? [1, 6.3] : { valle: [0.5, 11.61], reino: [3 / 32, 0.15], remiendo: [0.25, 8.86] }[mapa];
    coloca(fase, tiempo, true);
    assert.ok(cruces(paño, alrededor).length, 'la prueba ha de detectar la intersección original');
    for (let paso = 0; paso <= 32; paso++) for (let n = 0; n < 24; n++) {
      const iza = paso / 32;
      coloca(iza, n * 0.47 + 1.6 * iza, false);
      assert.equal(cruces(paño, alrededor).length, 0, `bandera de ${mapa}, altura ${paso}/32, viento ${n}`);
    }
    const extremo = ancla + (cajaInicio.max.x - ancla) * (torre ? Math.cos(giro) : 1);
    assert.ok(Math.abs(caja(paño).max.x - extremo) < 1e-5);
  }
  compruebaBandera(false);
  if (mapa === 'reino') compruebaBandera(true);
  console.log(mapa, movil ? 'móvil' : 'completa', '·', RAICES[mapa].length, 'raíces,', FAROLES[mapa].length, 'faroles y', mapa === 'reino' ? 1584 : 792, 'estados del paño con ambos bordados.');
  v.olvida();
}

for (const mapa of ['valle', 'reino', 'remiendo']) {
  const v = await carga(mapa);
  for (const movil of [false, true]) prueba(v, mapa, movil);
}
