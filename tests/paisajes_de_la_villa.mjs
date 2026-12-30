// Las dos calidades de la villa. Las laderas y la vegetación se examinan
// sobre los mismos triángulos que se entregan a la tarjeta gráfica.
import assert from 'node:assert/strict';
import { carga } from './medidas_3d.mjs';

function revisa(o, marca, limite) {
  assert.ok(o.isMesh && !Array.isArray(o.material) && o.children.length === 0, o.name);
  const g = o.geometry,
    p = g.attributes.position,
    ix = g.index.array;
  assert.ok(ix.length > 0 && ix.length % 3 === 0 && ix.length <= limite * 3, o.name);
  for (const k of ['position', 'normal', 'color', marca]) {
    const a = g.attributes[k];
    assert.equal(a.count, p.count, k);
    assert.ok(a.array.every(Number.isFinite), o.name + ' ' + k);
  }
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) assert.ok(Math.abs(1 - Math.hypot(n.getX(i), n.getY(i), n.getZ(i))) < 0.002, o.name + ' normal ' + i);
  const a = p.array;
  for (let k = 0; k < ix.length; k += 3) {
    const x = 3 * ix[k],
      y = 3 * ix[k + 1],
      z = 3 * ix[k + 2];
    const ux = a[y] - a[x],
      uy = a[y + 1] - a[x + 1],
      uz = a[y + 2] - a[x + 2];
    const vx = a[z] - a[x],
      vy = a[z + 1] - a[x + 1],
      vz = a[z + 2] - a[x + 2];
    assert.ok(Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) > 1e-10, o.name + ' triángulo ' + k / 3);
    const tramos = g.attributes[marca].array;
    assert.equal(tramos[ix[k]], tramos[ix[k + 1]]);
    assert.equal(tramos[ix[k]], tramos[ix[k + 2]]);
  }
  g.computeBoundingBox();
  return g.index.count / 3;
}

// (792) El letrero de la tele: con su tramo guardado, ninguna planta queda
// delante de las tablas ni partida entre dos tramos, en sus tres claros.
// (875) El pasto bajo de la franja de adelante no se guarda: no pasa de 80 cm
// y crece por delante, así que de las tablas solo roza el pie.
function despeja(P, g, piso, mundo) {
  const p = g.attributes.position,
    ix = g.index.array,
    raiz = g.attributes.raiz,
    cortes = P.tramos.value.toArray();
  const tramo = x => cortes.filter(t => x > t).length;
  for (let i = 0; i < ix.length; i += 3) {
    if (raiz.getX(ix[i]) > P.SE_QUEDA) continue;
    const t = tramo(p.getX(ix[i]));
    assert.ok(t === tramo(p.getX(ix[i + 1])) && t === tramo(p.getX(ix[i + 2])), mundo + ': una mata partida en ' + p.getX(ix[i]));
  }
  const dejaVer = { a: [1], c: [1], b: [1, 2] };
  for (const [claro, [cx]] of Object.entries(P.CLAROS)) {
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      if (raiz.getX(i) > P.SE_QUEDA) {
        if (Math.abs(x - cx) < 8.4) assert.ok(y - piso(x, z) < 0.8, `${mundo}: el pasto bajo tapa el letrero en ${x}, ${z}`);
        continue;
      }
      const baja = dejaVer[claro].includes(tramo(x)) ? P.HONDO : 0;
      if (baja || Math.abs(x - cx) < 8.4) assert.ok(y - baja < piso(x, z), `${mundo}: algo asoma ante el letrero ${claro} en ${x}, ${z}`);
    }
  }
}

for (const mundo of ['valle', 'reino', 'remiendo']) {
  const P = await carga(
    mundo,
    `
    export { bordeDelPrado, GUARDA, guarda, HONDO, tramos } from './bancales.js';
    export { CLAROS } from './letrero-tele.js';
    export { SE_QUEDA } from './pasto-bajo.js';
    export { materialSuelo } from './suelo.js';
    export { lejosDelLago } from './lejos-del-lago.js';
    export { perfil } from './perfil-del-lago.js';
    export { detalles } from './detalle.js';
  `
  );
  const piso = P.posa(P.mallaTerreno(), new P.T.Group());
  let anterior;
  for (const detalle of [1, 0.6]) {
    P.obra.detalle = detalle;
    const raices = { value: null },
      puntos = [];
    const cerca = P.bordeDelPrado((x, z) => {
      const y = piso(x, z);
      assert.ok(Number.isFinite(y) && z > 121.3 && z < 141);
      assert.ok(x < -36 || x > -12 || z > 130, 'pasa la cría');
      assert.ok(x < 20 || x > 39 || z > 135, 'queda libre la tablilla');
      puntos.push([x, y, z]);
      return y;
    }, raices);
    assert.ok(puntos.length > 120, mundo);
    if (anterior) assert.deepEqual(puntos, anterior, 'mismas raíces en las dos calidades');
    anterior = puntos;
    const suelo = P.materialSuelo({ raices });
    const shader = { uniforms: {}, vertexShader: '#include <common>', fragmentShader: '#include <common>\n#include <normal_fragment_maps>' };
    suelo.onBeforeCompile(shader);
    assert.equal(shader.uniforms.uRaices.value, raices.value);
    assert.ok(shader.fragmentShader.includes('texture2D(uRaices'));
    assert.ok(shader.fragmentShader.includes(P.GUARDA) && shader.uniforms.uGuarda === P.guarda, 'la sombra se guarda con su planta');
    despeja(P, cerca.geometry, piso, mundo);
    const { data, width, height } = raices.value.image;
    assert.equal(data.byteLength, 56 * 1024);
    assert.ok(data.some(v => v > 125) && data.some(v => !v));
    for (const [x, , z] of puntos) {
      const u = Math.floor(((x + 56) * width) / 112),
        v = Math.floor(((z - 112) * height) / 32);
      assert.ok(data[v * width + u] > 0, `${mundo} sin sombra bajo ${x}, ${z}`);
    }
    const lejos = P.lejosDelLago(),
      nt = revisa(lejos, 'tramo', 51000),
      nc = revisa(cerca, 'raiz', 110000);
    // La GPU desplaza los tramos. El simplificador solo ve su posición
    // inicial y puede tapar un cauce incluso desde la plaza.
    const cam = new P.T.PerspectiveCamera(34, 360 / 240);
    cam.position.set(-35, 10.5, 133);
    const detalleLejano = P.detalles(lejos, cam);
    detalleLejano.mira(240, true);
    assert.equal(detalleLejano.cuenta.piezas, 0, mundo + ' conserva el relieve animado');
    detalleLejano.cierra();
    const bloques = new Set(lejos.geometry.attributes.tramo.array.map(k => Math.floor(k / 32)));
    // En Remiendo hasta el último canto viaja con una de las dos islas.
    // Las otras dos vistas conservan el suelo fijo en el bloque cero.
    const moviles = mundo === 'remiendo' ? 37 : 3;
    assert.equal(bloques.has(0), mundo !== 'remiendo');
    for (let i = 1; i <= moviles; i++) assert.ok(bloques.has(i));
    if (mundo === 'remiendo') {
      const piel = new Set(lejos.geometry.attributes.tramo.array.map(k => Math.floor((k % 32) / 4)));
      for (const i of [1, 2, 3, 4, 5]) assert.ok(piel.has(i));
    }
    // El fondo se mide contra la distancia: (878) en Remiendo pasó de 555 a 480 m
    // con el mismo tamaño a la vista, así que en metros todo mide un poco menos.
    const { max, min } = lejos.geometry.boundingBox;
    assert.ok((max.z - min.z) / P.perfil.d > 0.054, `${mundo}: el paisaje de lejos quedó plano`);
    let libero = false;
    raices.value.addEventListener('dispose', () => {
      libero = true;
    });
    cerca.geometry.dispose();
    assert.ok(libero);
    console.log(`ok   ${mundo} a ${detalle}, ${puntos.length} apoyos, ${nt} y ${nc} triángulos en dos dibujos`);
  }
}
