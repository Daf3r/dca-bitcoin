// 775 · El envío a WebGL puede ser más corto. Los triángulos del libro
// siguen en su sitio para otra cámara, el raycaster, el reflejo y la sombra.
import assert from 'node:assert/strict';
import * as T from '../valle3d/node_modules/three/build/three.module.js';
import { optimizarEnvios, reconocerMaterial } from '../valle3d/fuente/visible.js';

const escena = new T.Scene(), cam = new T.PerspectiveCamera(75, 1.25, .1, 800);
const bloque = 384, saltos = 48, n = saltos * bloque + 9;
let destino = null, llamadas, solicitada;
const r = {
  capabilities: { precision: 'highp' }, xr: { isPresenting: false },
  domElement: new EventTarget(), getRenderTarget: () => destino,
  renderBufferDirect(c, s, g, m, o, grupo) {
    assert.equal(this, r);
    assert.equal(c, solicitada);
    assert.equal(g, o.geometry);
    assert.equal(m, o.material);
    assert.equal(s, escena);
    llamadas.push(grupo);
    return 'entregado';
  },
};
const original = r.renderBufferDirect;
assert.equal(optimizarEnvios({ ...r, capabilities: { precision: 'mediump' } }), null);
const filtro = optimizarEnvios(r);
assert.ok(filtro);
function trozo(Indice) {
  const g = new T.BufferGeometry(), ar = new Float32Array(3 * n);
  const ind = Indice ? new Indice(n) : null;
  for (let i = 0; i < n; i++) {
    const k = ind ? n - i - 1 : i;
    ar[3*k] = Math.floor(i / bloque) - 24 + (i % 3 === 0 ? .2 : 0);
    ar[3*k+1] = i % 3 === 1 ? .2 : 0;
    ar[3*k+2] = -10;
    if (ind) ind[i] = k;
  }
  g.setAttribute('position', new T.BufferAttribute(ar, 3));
  if (ind) g.setIndex(new T.BufferAttribute(ind, 1));
  return new T.Mesh(g, new T.MeshLambertMaterial());
}
function paso(o, c = cam, grupo = null) {
  llamadas = [];
  solicitada = c;
  const antes = filtro.estado().ahorrados;
  const resultado = r.renderBufferDirect(c, escena, o.geometry, o.material, o, grupo);
  assert.ok(llamadas.length <= 1, 'No añade llamadas de dibujo');
  if (llamadas.length) assert.equal(resultado, 'entregado');
  const devuelto = llamadas[0] ?? (llamadas.length ? { start: 0, count: n } : { start: 0, count: 0 });
  assert.equal(filtro.estado().ahorrados - antes, grupo ? 0 : (n-devuelto.count)/3);
  return devuelto;
}
function entero(o, c) { assert.deepEqual(paso(o, c), { start: 0, count: n }); }
function abrevia(o) {
  const t = paso(o);
  assert.ok(t.start > 0 && t.count > 0 && t.start + t.count < n);
  assert.equal(t.start % 3 + t.count % 3, 0);
}
const grupo = { start: 42, count: 333, materialIndex: 0 };
const a = trozo();
abrevia(a);
assert.equal(paso(a, cam, grupo), grupo);
destino = {};
entero(a);
destino = null;
r.xr.isPresenting = true;
entero(a);
r.xr.isPresenting = false;
entero(a, new T.OrthographicCamera(-1, 1, 1, -1, .1, 100));
a.modelViewMatrix.makeTranslation(200, 0, 0);
assert.equal(paso(a).count, 0);
a.modelViewMatrix.makeTranslation(-24, 0, 0);
const borde = paso(a);
assert.equal(borde.start + borde.count, n, 'Incluye el último bloque incompleto');
a.modelViewMatrix.identity();
for (const cambio of [
  o => o.geometry.addGroup(0,n), o => o.geometry.setDrawRange(0, n - 3),
  o => o.geometry.morphAttributes.position = [o.geometry.attributes.position],
  o => o.geometry.attributes.position.setUsage(T.DynamicDrawUsage),
  o => o.geometry.attributes.position.addUpdateRange(0, 3),
  o => o.geometry.attributes.position.array[0] = NaN,
  o => o.geometry.index.array[0] = 65535, o => o.geometry.index.array[0] = n,
  o => o.isInstancedMesh = true, o => o.isSkinnedMesh = true,
  o => o.material.transparent = true, o => o.material.displacementMap = {},
  o => o.material.wireframe = true, o => o.material.onBeforeCompile = () => {},
  o => o.onBeforeRender = () => {}, o => o.modelViewMatrix.elements[0] = Infinity,
  o => reconocerMaterial(o.material, { vertice: 'transformed.x += 2.;' }),
  o => reconocerMaterial(o.material, { get vertice() { throw Error('No se leen accesores'); } }),
  o => reconocerMaterial(o.material, { otro: 'shader' }),
]) {
  const o = trozo(Uint16Array);
  cambio(o);
  entero(o);
  o.geometry.dispose();
}
const t = trozo(), trozos = { color: 'diffuseColor.rgb *= 0.5;' };
t.material.onBeforeCompile = () => {};
reconocerMaterial(t.material, trozos);
abrevia(t);
trozos.vertice = 'transformed.x += 2.;';
entero(t);
delete trozos.vertice;
entero(t);
t.geometry.dispose();
a.geometry.dispose();
assert.equal(filtro.estado().bytes, 0);
const b = trozo(Uint32Array), d = trozo();
d.geometry.setAttribute('position', b.geometry.attributes.position);
abrevia(b);
abrevia(d);
assert.equal(filtro.estado().mallas, 2);
b.geometry.index.needsUpdate = true;
entero(b);
entero(d);
assert.equal(filtro.estado().bytes, 0);
const e = trozo();
abrevia(e);
r.domElement.dispatchEvent(new Event('webglcontextlost'));
entero(e);
assert.equal(filtro.estado().bytes, 0);
r.domElement.dispatchEvent(new Event('webglcontextrestored'));
abrevia(e);
e.geometry.dispose();

// Oráculo independiente. Proyectamos cada triángulo descartado por separado,
// incluidas las puntas que rozan los bordes. Sus tres vértices deben quedar
// en el mismo semiespacio exterior. No basta que los tres estén fuera.
const p = new T.Vector4(), lados = (x,y,w) => (x < -w ? 1 : 0) | (x > w ? 2 : 0) | (y < -w ? 4 : 0) | (y > w ? 8 : 0);
let semilla = 775, probados = 0;
const azar = () => {
  semilla = (Math.imul(semilla, 1664525) + 1013904223) >>> 0;
  return semilla / 2**32;
};
for (const indice of [null, Uint16Array, Uint32Array]) {
  const o = trozo(indice), g = o.geometry, pos = g.attributes.position;
  const copia = pos.array.slice(), orden = g.index?.array.slice();
  for (let i = 0; i < 80; i++) {
    cam.fov = 12 + 88 * azar();
    cam.aspect = .4 + 2 * azar();
    cam.updateProjectionMatrix();
    o.modelViewMatrix.makeRotationFromEuler(new T.Euler(azar()-.5, azar()*1.2-.6, azar()*3));
    o.modelViewMatrix.scale(new T.Vector3(azar()*2+.5, azar()*3+.5, azar()+.1));
    o.modelViewMatrix.setPosition(60*azar()-30, 10*azar()-5, 18*azar()-12);
    const { start, count } = paso(o);
    for (let j = 0; j < n; j += 3) {
      if (start <= j && j < start + count) continue;
      let fuera = 15;
      for (let k = j; k < j+3; k++) {
        const h = g.index ? g.index.getX(k) : k;
        p.set(pos.getX(h), pos.getY(h), pos.getZ(h), 1).applyMatrix4(o.modelViewMatrix).applyMatrix4(cam.projectionMatrix);
        fuera &= lados(p.x, p.y, p.w);
      }
      assert.ok(fuera, 'Solo se descartan triángulos detrás del mismo plano lateral');
      probados++;
    }
  }
  assert.deepEqual(pos.array, copia);
  assert.deepEqual(g.index?.array, orden);
  assert.deepEqual(g.drawRange, { start: 0, count: Infinity });
  g.dispose();
}
assert.ok(probados > 500000);
filtro.quitar();
filtro.quitar();
assert.equal(r.renderBufferDirect, original);
assert.equal(filtro.estado().bytes, 0);
console.log('OK · 775 ·', probados, 'triángulos comprobados por separado en 240 poses, sin cambiar geometrías ni sumar llamadas.');
