// Desde valle3d, con sus dependencias instaladas: node fuente/islas/comprobar.mjs
// Los mismos modelos, huesos y horarios que usa el mapa. No abre la libreta.
import './revision.mjs';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { delMundo } from '../../mundos.mjs';

const dir = dirname(fileURLToPath(import.meta.url));
const { outputFiles } = await build({
  stdin: { resolveDir: dir, contents: `
    export { Plane, Scene, Vector3 } from 'three';
    export { redondo } from './arboleda.js';
    export { barco } from './barco.js';
    export { bandada } from './gaviotas.js';
    export { guardianes, visten } from './guardia-islas.js';
    export { llegan } from '../osos.js';
    export { refugios } from './ladera.js';
    export { engalana } from './engalana.js';
    export { embarca } from './guiones-mundo.js';
    export { aire, LONAS } from './puerto.js';
    export { U } from '../materiales.js';
    export { orilla } from './orilla.js';
    export { viajes, montajes } from 'pedidos-islas';
  ` },
  plugins: [{
    // El resto de la maqueta precarga los módulos. Contamos solo las descargas
    // pedidas por el adaptador de la orilla, con la red todavía vacía.
    name: 'pedidos-islas',
    setup(b) {
      b.onResolve({ filter: /^(pedidos-islas|\.\/aparte\.js)$/ }, ({ path, importer }) => {
        if (path === 'pedidos-islas' || importer === join(dir, 'orilla.js')) return { path: 'pedidos-islas', namespace: 'red' };
      });
      b.onLoad({ filter: /.*/, namespace: 'red' }, () => ({ contents: `
        export const viajes = [], montajes = [], hay = () => null;
        export const trae = async k => {
          viajes.push(k);
          return { LUGARES: { ensenada: { haz() { montajes.push('ensenada'); } } } };
        };
      ` }));
    },
  }, delMundo('islas', { cocido: 'crudo' })],
  target: 'es2022', platform: 'node', format: 'esm', write: false, bundle: true,
});
const carpeta = await mkdtemp(join(tmpdir(), 'apoyos-islas-'));
try {
  const ruta = join(carpeta, 'mundo.mjs');
  await writeFile(ruta, outputFiles[0].contents);
  const mundo = await import(pathToFileURL(ruta));
  const { Scene, Vector3, barco, bandada, guardianes, llegan, visten } = mundo;
  copas(mundo);
  llegan(visten);
  await peticiones(mundo);
  const nave = barco({ compacto: true, semana: 4, orilla: bandada });
  const escena = new Scene(), guardia = guardianes();
  guardia.entera();
  escena.add(nave.grupo, guardia.grupo);
  const pieza = nombre => {
    const p = nave.grupo.getObjectByName(nombre);
    assert(p?.isBone, 'Falta ' + nombre + ' en el barco compacto');
    return p;
  };
  vuelos(nave, pieza);
  oficios(nave, pieza, escena, guardia, Vector3);
  nave.destruir();
  luzFija(mundo);
  cierre(mundo);
} finally {
  await rm(carpeta, { recursive: true, force: true });
}

// La parte que da sombra acaba con las tres masas de follaje. Cada una
// tiene veinte caras. Luego vienen los limbos con cuatro vértices por hoja.
function copas({ redondo, Plane, Vector3 }) {
  let total = 0;
  for (const tipo of [1, 3]) {
    const g = redondo(tipo), p = g.attributes.position;
    const desde = g.index.getX(g.userData.grandes);
    const v = i => new Vector3().fromBufferAttribute(p, i);
    const ramas = Array.from({ length: 3 }, (_, j) =>
      Array.from({ length: 20 }, (_, k) => {
        const a = desde - 180 + 60 * j + 3 * k;
        return new Plane().setFromCoplanarPoints(v(a), v(a + 1), v(a + 2));
      }));
    assert(desde >= 180 && desde < p.count && (p.count - desde) % 4 === 0);
    for (let i = desde; i < p.count; i += 4) {
      const raiz = v(i);
      assert(ramas.some(r => r.every(cara => cara.distanceToPoint(raiz) <= 1e-5)),
        'Hoja sin apoyo en la copa ' + tipo + ', vértice ' + i);
      total++;
    }
    g.dispose();
  }
  console.log(total, 'hojas con raíz dentro de la copa.');
}

function vuelos(nave, pieza) {
  const aves = Array.from({ length: 5 }, (_, i) => pieza('Gaviota del prado ' + (i + 1)));
  const mueve = (s, noche = 0, quieto = false) => nave.mover(s, { segundo: s, noche, quieto });
  mueve(0, 1);
  const postes = aves.map(g => g.position.clone());
  const salidas = [43, 51, 64, 57, 76].map(m => (4 * 60 + m) * 60);
  const llegadas = [19, 32, 25, 48, 40].map(m => (18 * 60 + m) * 60);
  for (const [i, g] of aves.entries()) {
    const ala = pieza(g.name + ' · ala 1'), patas = pieza(g.name + ' · patas');
    const distancia = () => g.position.distanceTo(postes[i]);
    for (const [hora, sentido] of [[salidas[i], 1], [llegadas[i], -1]]) {
      // El reloj de la app da segundos negativos después del mediodía.
      const s = hora > 43200 ? hora - 86400 : hora;
      mueve(s, .5);
      assert(distancia() < 1e-5 && ala.scale.z < .55 && patas.rotation.z === 0, g.name + ' al apoyarse');
      mueve(s + sentido * 1.15);
      assert(ala.scale.z > .95 && Math.abs(patas.rotation.z) < .02, g.name + ' antes del apoyo');
      mueve(s + sentido * 4);
      const mitad = distancia();
      assert(mitad > 3 && mitad < 16, g.name + ' a medio camino');
      mueve(s + sentido * 8);
      assert(distancia() > 16 && patas.rotation.z < -1, g.name + ' en vuelo');
      const p = g.position.clone();
      mueve(s + sentido * 8, 1);
      assert(p.distanceTo(g.position) < 1e-5, g.name + ' cambió de sitio con la luz');
    }
  }
  const descansos = aves.map(() => 0), rutas = aves.map(() => new Set());
  for (let t = 0; t < 600; t++) {
    mueve(36000 + t);
    for (const [i, g] of aves.entries()) {
      const { x, y, z } = g.position;
      assert(Number.isFinite(x + y + z));
      if (g.position.distanceTo(postes[i]) < .001) descansos[i]++;
      else rutas[i].add(Math.round(x / 4) + ',' + Math.round(z / 4));
    }
  }
  for (const [i, g] of aves.entries()) {
    assert(descansos[i] > 20 && descansos[i] < 280 && rutas[i].size > 30, g.name + ' de día');
  }
  for (const s of [-1, 0, 1, 36000]) {
    mueve(s, 0, s === 36000);
    aves.forEach((g, i) => assert(g.position.distanceTo(postes[i]) < 1e-5, g.name + ' en reposo'));
  }
  console.log('Cinco aves en la salida, el regreso, el vuelo diurno, la medianoche y el reposo.');
}

function oficios(nave, pieza, escena, guardia, Vector3) {
  const hoy = '2027-02-08', dia = Date.parse(hoy) / 864e5;
  const herramientas = {
    ferran: [pieza('mazo')],
    zeno: [pieza('pesa de babor'), pieza('pesa de estribor')],
    runa: [pieza('página del cuento')],
    ulises: [pieza('catalejo')],
    jiro: [pieza('rueda')],
  };
  const todos = Object.values(herramientas).flat(), apoyo = todos.map(o => o.position.clone());
  const giro = todos.map(o => o.quaternion.clone());
  const mueve = (t, h) => {
    guardia.mueve(t, { h, dia: { hoy, hora: h, tiempo: { lluvia: 0 } }, deUna: true,
      tu: new Vector3(-12, 4, 99), ojo: new Vector3(36, 50, -8), aspecto: 16 / 9 });
    nave.mover(t, { quieto: false, segundo: h * 3600 });
    escena.updateMatrixWorld(true);
    assert(todos.every(o => o.matrixWorld.elements.every(Number.isFinite)));
  };
  // Medimos sobre los vértices ya deformados, en el espacio local del objeto.
  // La distancia desde la muñeca por sí sola no dice si lo alcanza la pata.
  function distancia(s, hueso, pieza, superficie) {
    const piel = s.partes[0], atributo = piel.geometry.attributes.skinIndex;
    const v = new Vector3(), local = pieza.matrixWorld.clone().invert().multiply(piel.matrixWorld);
    let d = Infinity;
    for (let i = 0; i < atributo.count; i++) {
      if (atributo.getX(i) !== hueso) continue;
      piel.getVertexPosition(i, v).applyMatrix4(local);
      d = Math.min(d, superficie(v));
    }
    return d;
  }
  const mango = ({ x, y, z }) => {
    const a = Math.round(Math.atan2(y, x) * 4 / Math.PI) * Math.PI / 4;
    return Math.hypot(-x * Math.sin(a) + y * Math.cos(a),
      (x * Math.cos(a) + y * Math.sin(a) - 1.176) * .091 / .124, z) - .091;
  };
  const aro = v => Math.min(mango(v), Math.hypot(Math.hypot(v.x, v.y) - .94, v.z) - .127);
  const pagina = ({ x, y, z }) => Math.hypot(Math.max(x - .492, -x, 0),
    Math.max(0, Math.abs(z) - .314), y - .048 * Math.sin(Math.PI * x / .492));
  const agarrar = (s, p, superficie) => Math.min(...[11, 12].map(k => distancia(s, k, p, superficie)));
  for (const [id, fase, t] of [['ferran', 4, 1.2083], ['zeno', 3.14, 4], ['runa', 2.85, 3], ['ulises', 4, 3], ['jiro', 4, 3.7]]) {
    const s = guardia.ellos.find(a => a.quien === id);
    mueve(t, 11.4 + ((18 + fase - s.fase) % 18) / 3600);
    const [util] = herramientas[id];
    assert(s.obj.visible && s.actual === s.puesto, id + ' fuera de su puesto');
    if (id === 'ferran') {
      assert(util.position.distanceTo(s.mazo.getWorldPosition(new Vector3())) < .001);
      const asa = v => Math.max(Math.hypot(v.x, v.y) - .065, -.044 - v.z, v.z - .55);
      assert(distancia(s, 12, util, asa) < .005, 'El mazo se soltó');
    }
    if (id === 'zeno') {
      for (const [lado, p] of herramientas.zeno.entries()) {
        assert(Math.abs(p.position.y - apoyo[todos.indexOf(p)].y - 1.52) < .001, p.name + ' no subió');
        const eje = v => Math.max(Math.hypot(v.y, v.z) - .05344, Math.abs(v.x) - .374);
        assert(distancia(s, 11 + lado, p, eje) < .005, p.name + ' fuera de la pata');
      }
    }
    if (id === 'runa') {
      assert(Math.abs(util.rotation.z - Math.PI / 2) < .001, 'La hoja no llegó al centro');
      for (const k of [11, 12]) assert(distancia(s, k, util, pagina) < .005, 'Hoja sin apoyo en el relevo');
    }
    if (id === 'ulises') {
      const ojo = util.worldToLocal(s.huesos[2].localToWorld(new Vector3(11.2, 24.2, 25.1)));
      assert(Math.hypot(ojo.y, ojo.z) < .01 && ojo.x < 0, 'El ocular perdió el ojo');
      const tubo = v => Math.max(Math.abs(v.x - .163) - .617, Math.hypot(v.y, v.z) - .14);
      assert(agarrar(s, util, tubo) < .005, 'El catalejo se soltó');
    }
    if (id === 'jiro') {
      assert(Math.abs(util.rotation.z) > .01, 'La rueda no gira');
      assert(agarrar(s, util, mango) < .005, 'Ninguna pata al timón');
      assert(distancia(s, 2, util, aro) > .24, 'El hocico roza el timón');
      continue;
    }
    // La familia puede llamar a un invitado después de animar los oficios, dentro del mismo cuadro.
    const leccion = { n: 1000000 + guardia.ellos.indexOf(s) - dia, T: 22, r: 'senales' };
    guardia.visita.reacciona(leccion, 6, 'guia', {});
    guardia.visita.mueve(leccion, 6, () => null);
    assert(s.obj.position.distanceTo(new Vector3(s.puesto.x, s.puesto.y, s.puesto.z)) > 2);
    for (const p of herramientas[id]) {
      const i = todos.indexOf(p);
      assert(p.position.distanceTo(apoyo[i]) < .0001 && p.quaternion.angleTo(giro[i]) < .0001, p.name + ' sin apoyo');
    }
    mueve(18, 2.8);
  }
  console.log('Cinco oficios y devolución de los útiles en el mismo cuadro de la visita al prado.');
}

// DesdeLasDoce se detiene cuando la tele fija la luz. A la misma hora,
// la guardia debe llevar al ave hasta la tabla con o sin luz prestada.
function luzFija({ Scene, refugios, engalana, embarca, U }) {
  const escena = new Scene(), isla = refugios(), gala = engalana(), guardia = {};
  escena.add(isla.malla, isla.vidrio, gala.grupo);
  embarca(escena, guardia);
  const g = isla.malla.getObjectByName('Gaviota del prado 1');
  const inicio = (18 * 60 + 19) * 60 - 6.8;
  const recorrido = prestada => {
    globalThis.libroCielo = { horaPrestada: () => prestada };
    return Array.from({ length: 13 }, (_, i) => {
      const t = 6.8 * i / 12;
      U.uReloj.value = t;
      guardia.segundo = inicio + t;
      gala.mueve(6.8 / 12, inicio - 86400 + (prestada ? 0 : t));
      return g.position.clone();
    });
  };
  const real = recorrido(false), fija = recorrido(true);
  delete globalThis.libroCielo;
  assert(real[0].distanceTo(real.at(-1)) > 16);
  assert(fija.every((p, i) => p.distanceTo(real[i]) < .0001), 'Ave suspendida al fijar la luz');
  console.log('Mismo aterrizaje con el reloj del Libro y con la luz fija en la tele.');
}

// (937) Apagar y volver a encender el 3D: el puerto viejo se suelta, y su cierre no toca al nuevo aunque llegue tarde.
function cierre({ aire, LONAS }) {
  const viejo = aire(), nuevo = aire();
  assert(LONAS.puerto === nuevo, 'El puerto nuevo no quedó puesto');
  viejo.userData.suelta();
  assert(LONAS.puerto === nuevo, 'Un cierre tardío borró el puerto nuevo');
  nuevo.userData.suelta();
  assert(LONAS.puerto === null, 'El puerto se queda en memoria al apagar');
  console.log('El puerto se suelta al apagar, y un cierre tardío no borra el nuevo.');
}

async function peticiones({ orilla, viajes, montajes }) {
  for (const ligero of [true, false]) {
    // Presupuestos de adelanta(), encuadra() y la caminata de una compra en montar.js.
    for (const ms of [24, 6, ligero ? 9 : 14, undefined]) {
      const o = orilla({ ligero });
      const antes = viajes.length;
      try {
        const andando = ligero && ms === 24;
        if (andando) o.pon({ lugares: [{ id: 'ensenada', x: 21, ancho: 42, region: 'costa' }], tu: 21 });
        for (let i = 0; i < 3; i++) o.prepara(ligero ? 4 : 7);
        assert.equal(viajes.length, antes, 'La portada solicitó las obras de la orilla');
        if (andando) assert.equal(montajes.length, 0, 'Obra provisional montada antes del paseo');
        assert.equal(o.prepara(ms), false, 'La cámara pasó antes de tener la orilla');
        o.prepara(ms);
        assert.deepEqual(viajes.slice(antes), ['orilla-islas']);
        await Promise.resolve();
        assert.equal(o.prepara(), true, 'La orilla no terminó de prepararse');
        if (andando) assert.deepEqual(montajes, ['ensenada']);
      } finally { o.destruye(); }
    }
  }
  console.log('Portada sin descarga de la orilla. Una sola petición al ir o guardar una compra.');
}
