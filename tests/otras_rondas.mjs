// 776 · Un año de calendario y las figuras de verdad en las cinco rondas.
import assert from 'node:assert/strict';
import { VAN_LOS_CINCO } from '../app/static/arriba-3d.js';
import { juegosDe, RONDAS_DEL_PRADO } from '../app/static/hermanos-3d.js';
import { semanaDelCirco } from '../app/static/en-el-pueblo.js';
import { piezasDelMapa } from './piezas_del_mapa.mjs';

const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const nuevos = ['aro', 'cesta', 'ola', 'alas', 'espejo'];
assert.deepEqual(RONDAS_DEL_PRADO, nuevos);
assert.ok(nuevos.every(r => VAN_LOS_CINCO.includes(r)), 'La cámara y el cartel tienen que contar a los cinco');
const entrada = `
  import './aparte.js'; // primero, que aquí ya lo trae todo: si no, los lugares de los tres se dan la vuelta
  export { JUNTOS } from './con-ellos.js';
  export { L, REVISA } from './juegos.js';
  export { tres } from './tres.js';
  export { compania, visten } from './peluche.js';
  export { llegan } from './osos.js';
  export { juegos } from './los-juegos.js';
  export { Vector3, Matrix4 } from 'three';`;
for (const mapa of ['', 'reino', 'remiendo', 'tortuga', 'islas']) {
  const nombre = mapa || 'valle', veces = new Map();
  for (let d = 0; d < 365; d++) {
    const f = new Date(Date.UTC(2027, 0, 1 + d)).toISOString().slice(0, 10);
    const hoy = juegosDe(f, mapa);
    assert.equal(hoy.length, semanaDelCirco(f) ? 0 : 7, f);
    assert.equal(new Set(hoy).size, hoy.length, f);
    assert.ok(!nuevos.includes(hoy.at(-1)), 'Puppy puede irse a cocinar en el último rato');
    for (const r of hoy) veces.set(r, 1 + (veces.get(r) ?? 0));
  }
  for (const r of [...nuevos, 'lleva', 'pelota', 'escondidas', 'hombros', 'bandeja', 'barrilete', 'carrera']) {
    assert.ok(veces.get(r) > 20, nombre + ' conserva ' + r);
  }
  const P = await piezasDelMapa(mapa, entrada);
  P.llegan(P.visten);
  const her = P.tres({ viejos: () => [], vecino: () => null }), dos = P.compania();
  her.suma(dos, 'compania');
  her.suma(P.juegos(her.visitas), 'juegos');
  const posar = x => {
    her.mueve(x, { s:x, tu:160, deUna:true, mira:[0,0], quieto:false, ojo:new P.Vector3(0,40,90) });
    her.grupo.updateMatrixWorld(true);
  };
  const v = new P.Vector3(), objeto = nombre => her.visitas.juegos.grupo.children.find(o => o.visible && o.name === nombre);
  let espacio = 99, aro = 99, error = 0, vertices = 0, saltan = 0, izquierda = 0, derecha = 0, juntas = 0;
  for (const [i, r] of nuevos.entries()) {
    her.pon({ f: '2027-06-' + (14+i), ratos: [[r, 9.45, 10.35]], circo: false, portal: false });
    posar(9.5*3600);
    const { hoy } = P.JUNTOS;
    const inicio = hoy.plan.ratos[r].c0 + Math.max(4, hoy.llegan[r] + 1.6);
    const { va, T } = P.REVISA.JUEGOS[r];
    assert.notEqual(va, P.REVISA.JUEGOS.lleva.va, 'Ha llegado el archivo de rondas');
    for (const ruta of Object.values(va)) {
      const a = ruta.en(0), b = ruta.en(T);
      assert.ok(Math.hypot(b.x-a.x,b.z-a.z) < .001 && Math.cos(b.ry-a.ry) > .9999, 'Vuelven a su sitio sin salto');
    }
    for (let j=0; j<=T*120; j++) {
      const t = j/120;
      const puntos = Object.entries(va).map(([q, ruta]) => [q, ruta.en(t)]);
      for (let z=0; z<puntos.length; z++) {
        const [q,a] = puntos[z];
        for (const [otro,b] of puntos.slice(z+1)) espacio = Math.min(espacio, Math.hypot(a.x-b.x, a.z-b.z)/(.3*(P.L[q]+P.L[otro])));
      }
    }
    for (let j=0; j<=48; j++) {
      const t = j/8;
      posar(inicio+8+t);
      const [p, b] = dos.todos;
      const todos = [...dos.todos, ...P.JUNTOS.tres];
      assert.equal(new Set(todos.map(s => s.quien)).size, 5);
      assert.ok(todos.every(s => s.obj.visible), r + ' necesita a los cinco');
      if (r === 'aro') {
        const ruedo = objeto('Aro de rayas');
        const s = t < 3 ? p : b, cerca = t < 3 ? 1.485 : 3.78;
        if (Math.abs(t - cerca) > .42) continue;
        const inv = new P.Matrix4().copy(ruedo.matrixWorld).invert();
        s.obj.traverseVisible(o => {
          if (!o.isMesh) return;
          o.skeleton?.update();
          const m = inv.clone().multiply(o.matrixWorld);
          for (let k=0; k<o.geometry.attributes.position.count; k++) {
            o.getVertexPosition(k,v).applyMatrix4(m);
            const radial = Math.hypot(v.x,v.y)-1.52;
            aro = Math.min(aro, Math.hypot(radial,v.z)-.094);
            vertices++;
          }
        });
      } else if (r === 'cesta') {
        const cesta = objeto('Cesta de dos asas');
        for (const [s, mano] of [[p,1],[b,0]]) {
          const asa = cesta.position.clone().add(new P.Vector3(mano ? -.717 : .717, .256, .01));
          error = Math.max(error, s.anima.brazos[mano].mano.getWorldPosition(v).distanceTo(asa));
        }
      } else if (r === 'alas') {
        const alas = objeto('Mariposa');
        assert.ok(alas.position.equals(objeto('Ala izquierda').position) && alas.position.equals(objeto('Ala derecha').position));
        const nariz = t === 1.5 ? p.huesos[2].localToWorld(v.set(0,21.2,42.7)) : t === 3.75 ? b.huesos[2].localToWorld(v.set(0,23.7,35.96)) : null;
        if (nariz) assert.ok(nariz.distanceTo(alas.position) < .001, nombre + ' la mariposa se posa en el hocico');
      } else if (r === 'ola') {
        if (todos.every(s => P.REVISA.JUEGOS.ola.hace(s.quien, 8+t, 7).brinca > 0)) saltan++;
      } else {
        const i = -p.huesos[15].rotation.z, d = p.huesos[16].rotation.z;
        if (t < 2.5) izquierda = Math.max(izquierda, i-d);
        else if (t < 4.4) derecha = Math.max(derecha, d-i);
        else juntas = Math.max(juntas, Math.min(i,d));
      }
    }
    posar(inicio + T + .5);
    assert.ok(!objeto('Aro de rayas') && !objeto('Cesta de dos asas') && !objeto('Mariposa'));
  }
  assert.ok(saltan > 0);
  assert.ok(izquierda > .32 && derecha > .32 && juntas > .32, 'Puppy responde con cada oreja y luego con las dos ' + [izquierda,derecha,juntas]);
  const espejo = P.REVISA.JUEGOS.espejo;
  const copia = (q, t) => espejo.hace(q, 8+t, 10).manos.map(Boolean);
  assert.deepEqual(copia('guia', .64), [false,true], 'el guía da la señal');
  assert.deepEqual(copia('camisita', .64), [false,false], 'espera a que se entienda la señal');
  assert.deepEqual(copia('camisita', 1.44), [true,false], 'la copia como en un espejo');
  assert.ok(espacio > 1.15, 'Separa las entradas y salidas de los cinco, ' + espacio);
  assert.ok(vertices > 100000 && aro > .025, 'Deja sitio a las patas y a las orejas en el aro, ' + aro);
  assert.ok(error < .025, 'Las dos manos llevan la cesta, error máximo ' + error);
  console.log('OK', nombre, '· 365 días ·', espacio.toFixed(2), 'cuerpos ·', vertices, 'vértices del salto · holgura', aro.toFixed(4), '· error en asas', error.toFixed(4));
}
