// Desde valle3d, node fuente/islas/comprobar-ratos.mjs
// Reloj y guiones del Libro. No necesita abrir una cuenta ni bajar recursos.
import './revision.mjs';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { build } from 'esbuild';
import { delMundo } from '../../mundos.mjs';

const fuente = dirname(dirname(fileURLToPath(import.meta.url)));
const app = new URL('../../../app/static/', import.meta.url);
const nada = new Proxy(() => nada, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 :
  k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada, set: () => true });
const doc = {
  createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }),
  documentElement: { style: { setProperty() {} }, dataset: { mundo: 'islas' }, toggleAttribute() {} },
  querySelectorAll: () => [], addEventListener() {}, hidden: false, fonts: { status: 'loaded' },
};
const ctx = { localStorage: { getItem: () => null }, document: doc, console };
ctx.window = ctx;
vm.runInNewContext(await readFile(new URL('cielo.js', app), 'utf8'), ctx);
Object.assign(globalThis, { document: doc, window: globalThis, libroCielo: ctx.libroCielo, location: { search: '' } });
const { otroDia } = await import(new URL('dia-3d.js', app));

// Misma primera pasada que usa paraLaApp. Si la plaza importa el taller,
// PRESTA captura prenda y caraZ antes de que la guardia llame a cose.
// Las herramientas ya traen los módulos unidos y por sí solas no lo ven.
const { metafile } = await build({
  entryPoints: [join(fuente, 'montar.js')], plugins: [delMundo('islas', { cocido: 'aparte' })],
  format: 'esm', target: 'es2022', write: false, bundle: true, metafile: true,
});
const entradas = new Set(Object.keys(metafile.inputs).map(f => resolve(f)));
for (const k of ['costura-de-mar', 'guardia-islas', 'los-diez', 'regla-del-muelle', 'pan-de-turno', 'cuento-de-bruma', 'orilla-islas']) {
  assert(!entradas.has(join(fuente, 'islas', k + '.js')), k + ' se adelantó a la portada');
}
console.log('Portada sin las prendas de la guardia, los encuentros ni la orilla detallada.');

// Solo se simula la red. Las poses, vértices, paradas y agendas son los del mapa.
const red = {
  name: 'red-islas',
  setup(b) {
    b.onResolve({ filter: /^(red-islas|\.\/aparte\.js)$/ }, ({ path, importer }) => {
      if (path === 'red-islas' || ['orilla', 'gente-orilla', 'detenido'].some(k => importer === join(fuente, 'islas', k + '.js')))
        return { path: 'red-islas', namespace: 'enlace' };
    });
    b.onLoad({ filter: /.*/, namespace: 'enlace' }, () => ({ contents: `
      export const enlace = { veces: 0, piezas: null };
      export const hay = nombre => nombre === 'orilla-islas' ? enlace.piezas : null;
      export async function trae(nombre) {
        enlace.veces++;
        return enlace.pide(nombre);
      }
    ` }));
  },
};
const { outputFiles } = await build({
  stdin: { resolveDir: fuente, contents: `
    export { Scene, Vector3, Triangle, Matrix4, Ray, Box3 } from 'three';
    export { barco } from './islas/barco.js';
    export { SUELTO } from './islas/huesos.js';
    export { palma } from './islas/lancha-del-correo.js';
    export { llegan, oso } from './osos.js';
    export { ratoMundo, losEspera } from './guiones-mundo.js';
    export { tres } from './tres.js';
    export { MIRAS } from './tres-lugares.js';
    export { JUNTOS } from './con-ellos.js';
    export { hay } from './aparte.js';
    export { orilla } from './islas/orilla.js';
    export { gente } from './islas/gente-orilla.js';
    export { enlace } from 'red-islas';
  ` },
  plugins: [red, delMundo('islas', { cocido: 'crudo' })],
  platform: 'node', format: 'esm', target: 'es2022', write: false, bundle: true,
});
const dir = await mkdtemp(join(tmpdir(), 'tres-ratos-'));
try {
  const ruta = join(dir, 'mundo.mjs');
  await writeFile(ruta, outputFiles[0].contents);
  const mundo = await import(pathToFileURL(ruta));
  const citas = [
    ['2027-02-01', 37620, 142.625, 'reglaDelMuelle', 'ferran', 'Regla de mareas', 111, 255],
    ['2027-02-06', 44400, 472.8, 'panDeTurno', 'santi', 'El último pan', 399.99, 517.99],
    ['2027-02-07', 48600, 61.7, 'cuentoDeBruma', 'runa', 'El marcapáginas', 11, 155],
  ];
  calendario(mundo, citas);
  conRetraso(mundo, citas);
  turnos(mundo, citas);
  await paseo(mundo);
} finally {
  await rm(dir, { recursive: true, force: true });
}


// La red puede entregar a los pequeños después de pintar. En la tele
// con hora prestada se entra en la foto. Con el reloj andando todavía
// llegan por el camino. No se puede pasar un objeto a la pata en (0,0,0).
function conRetraso(mundo, citas) {
  const { Scene, Vector3, llegan, hay, barco, palma, tres, oso, JUNTOS } = mundo;
  const escena = new Scene(), ojo = new Vector3(16, 14, 80);
  const guardia = hay('guardia-islas'), invitados = hay('peluche');
  llegan(guardia.visten);
  const g = guardia.guardianes(), nave = barco({ semana: 3, compacto: true });
  g.entera();
  llegan(invitados.visten);
  escena.add(nave.grupo, g.grupo);
  const reloj = globalThis.libroCielo;
  try {
    const pruebas = ['elegida', 'caminan', 'sinGuion'].flatMap(modo => [...citas].reverse().map(cita => [modo, cita]));
    // A las 14:04 aún hay tiempo para que los dos vayan a la plaza,
    // pero ya no para que Runa haga la visita completa y vuelva.
    pruebas.push(['alFinal', citas.find(a => a[4] === 'runa')]);
    for (const [modo, [fecha, inicio, c, k, nombre, pieza, empieza]] of pruebas) {
      const fija = modo === 'elegida', sinGuion = modo === 'sinGuion';
      globalThis.libroCielo = { ...reloj, horaPrestada: () => fija };
      const casa = {}, f = tres({ viejos: () => [], vecino: q => casa[q] ??= oso(q, { alto: 2.9 }) });
      const dia = otroDia(fecha, (inicio+c)/3600);
      escena.add(f.grupo);
      f.suma(invitados.compania({ tarde: !sinGuion }), 'compania');
      f.suma(hay('los-juegos').juegos(f.visitas), 'juegos');
      f.pon(dia.hermanos);
      const [puppy, peque] = f.visitas.compania.todos;
      const s = g.ellos.find(a => a.quien === nombre);
      const cuadro = (u, deUna = true) => {
        const seg = inicio + u, h = seg/3600, t = seg%3600;
        nave.mover(t, { viento: 1 });
        g.mueve(t, { h, dia: { ...dia, hora: h }, tu: escena.position, ojo, deUna, aspecto: 16/9 });
        f.mueve(t, { s: seg, tu: 127, deUna, mira: [0, 0], ojo });
        escena.updateMatrixWorld(true);
        return g.grupo.getObjectByName(pieza);
      };
      if (modo === 'alFinal') {
        const anima = peque.anima;
        let alas;
        peque.anima = Object.assign((t, h) => {
          alas = peque.anima.retira;
          anima(t, h);
        }, anima);
        cuadro(2040);
        const o = cuadro(2102);
        assert(peque.obj.visible && puppy.obj.visible, 'Los pequeños no llegaron a la siesta');
        assert(!o?.visible && s.actual === s.puesto, 'Runa no alcanzaba a volver');
        assert(!alas, 'Peque espera el avión aunque Runa siga a bordo');
        escena.remove(f.grupo);
        continue;
      }
      const primero = cuadro(c, !sinGuion);
      if (sinGuion) {
        // Los pequeños ya están en su sitio cuando se abre la primera
        // oportunidad de bajar. El visitante aún tiene que hacer el viaje.
        assert(peque.obj.visible && puppy.obj.visible, 'Faltan los pequeños antes de recibir el guion');
        const { x, y, z } = s.puesto;
        assert(!primero?.visible && s.obj.position.distanceTo(new Vector3(x, y, z)) < .06,
          nombre + ' apareció en tierra sin hacer el viaje');
      } else if (!fija) {
        assert(!primero?.visible && s.actual === s.puesto, nombre + ' se adelantó a los pequeños');
        assert(!peque.obj.visible && !puppy.obj.visible, 'Se saltaron el viaje al descargar tarde');
      }
      const plan = JUNTOS.hoy;
      const turno = nombre === 'santi' && plan.L.find(t => t.come-55 > (fija ? 0 : c));
      const u = nombre === 'santi' ? turno.come + 16.1 : c + (fija ? 0 : sinGuion ? c-empieza :
        nombre === 'runa' ? plan.llegan.siesta - 45 : plan.llegan.escuela - 111);
      const o = cuadro(u);
      assert(o?.visible && s.actual.quien === nombre && f.anda.mira === k, nombre + ' no llegó a la cita');
      const pata = (actor,i) => palma(actor,i,new Vector3());
      if (nombre === 'runa') {
        assert(Math.abs(o.position.z-108.6) < 1, 'El avión quedó fuera de la plaza al entrar a mitad del cuento');
        assert(o.position.distanceTo(pata(peque,0)) < .019, 'El avión no llegó a la mano del pequeño');
      } else if (nombre === 'santi') {
        assert(o.position.distanceTo(pata(puppy,0)) < .19, 'Puppy no recibió el pan al abrir a la hora de la mesa');
      } else {
        assert(peque.obj.position.x > 22.9, 'El más chico no dejó sitio para el mazo');
      }
      assert(peque.obj.visible && puppy.obj.visible, 'Faltan los dos compañeros de ' + nombre);
      escena.remove(f.grupo);
    }
    console.log('Llegadas tardías · tres visitas con hora prestada, tres en marcha, tres con el guion al final y una sin tiempo de volver.');
  } finally {
    globalThis.libroCielo = reloj;
    nave.destruir();
  }
}

function calendario({ losEspera, ratoMundo }, citas) {
  for (const [fecha, a, c, k] of citas) {
    const d = otroDia(fecha, (a+c)/3600);
    assert.equal(losEspera(d), true, k);
    assert.equal(ratoMundo(d), k);
    for (const excepcion of [
      { tiempo: { lluvia: .12 } }, { meta: 'llegada' }, { gala: 'plaza' }, { animo: 'baja' },
      { santo: true }, { circense: true }, { visita: {} }, { navidad: true }, { plazaViva: {} },
      { turno: 'mercado' }, { hermanos: null }, { hermanos: { ratos: [] } }, { hora: 22 }, { hora: 4.49 },
    ]) {
      const x = { ...d, ...excepcion };
      assert.equal(losEspera(x), false, k + ' con ' + JSON.stringify(excepcion));
      assert.equal(ratoMundo(x), '');
    }
  }
  console.log('Tres horarios del Libro. La fiesta, el clima, la visita, la noche y el ánimo tienen prioridad.');
}

// El pivote de la cabeza está a 49 en el oso de cien unidades. Rodeamos
// mofletes, hocico y nariz con las medidas de osos.js. Se prueba también
// el interior de los triángulos, no solo los vértices de la punta del ala.
function vigilaCaras({ Triangle, Matrix4, Vector3 }, nave, mazo) {
  const zonas = [
    ['cara', 22, 0, 31.5, 26.5, 27],
    ['hocico', 11, 19, 15.5, 11, 14],
    ['nariz', 18.2, 30.6, 6.6, 4.7, 4.3],
  ];
  const centro = new Vector3(), punto = new Vector3(), tria = new Triangle(), m = new Matrix4();
  // El mazo es un hueso del aparejo y se dibuja en una sola llamada con
  // otras herramientas. Solo interesan las caras que viajan con ese hueso.
  const aparejos = nave.grupo.getObjectByName('aparejos móviles');
  const i = aparejos.skeleton.bones.indexOf(mazo);
  assert(i >= 0);
  const g = aparejos.geometry, indices = [];
  for (let j = 0; j < (g.index?.count ?? g.attributes.position.count); j++) {
    const v = g.index?.getX(j) ?? j;
    if (g.attributes.skinIndex.getX(v) === i) indices.push(v);
  }
  assert(indices.length > 0 && indices.length % 3 === 0);

  return (o, s, u) => {
    const cabeza = s.huesos[2];
    let vistas = 0;
    function mide(obj, geometria, ix, inversa) {
      m.copy(cabeza.matrixWorld).invert().multiply(obj.matrixWorld);
      if (inversa) m.multiply(inversa);
      const p = geometria.attributes.position;
      for (const [parte, y, z, rx, ry, rz] of zonas) {
        function pon(v, j) {
          v.fromBufferAttribute(p, ix ? ix[j] : j).applyMatrix4(m);
          v.set(v.x/rx, (v.y-y)/ry, (v.z-z)/rz);
        }
        for (let j = 0; j < (ix?.length ?? p.count); j += 3) {
          pon(tria.a,j);
          pon(tria.b,j+1);
          pon(tria.c,j+2);
          tria.closestPointToPoint(centro, punto);
          assert(punto.lengthSq() > 1, o.name + ' atraviesa ' + parte + ' de ' + s.quien + ' en ' + u);
          vistas++;
        }
      }
    }
    if (o === mazo) mide(mazo, g, indices);
    else if (o.hueso) mide(o.hueso, o.geo, o.ix, o.inversa);
    else o.traverseVisible(malla => {
      if (malla.isMesh) mide(malla, malla.geometry, malla.geometry.index?.array);
    });
    assert(vistas > 0, 'No se midió ' + o.name);
  };
}

// Al girar hacia la lancha importan también el canto del bote, el paso
// lateral de la cocina y el arco de la biblioteca. Se usan los triángulos
// del barco y la piel ya animada. La cuadrícula solo acota los candidatos.
function vigilaMallas({ Box3, Ray, Vector3 }, nave) {
  const celdas = new Map(), rayo = new Ray(), punto = new Vector3(), caja = new Box3();
  const suelo = new Box3(new Vector3(11,9.5,25), new Vector3(20,21,33));
  const casas = new Box3(new Vector3(41,41.7,-13), new Vector3(54,54,0));
  function recorre(o, prueba, incluye, equipaje = false) {
    const g = o.geometry, ix = g.index?.array, pos = g.attributes.position;
    const v = Array.from({ length: pos.count }, (_, j) => o.getVertexPosition(j,new Vector3()).applyMatrix4(o.matrixWorld));
    for (let j = 0; j < (ix?.length ?? pos.count); j += 3) {
      const a = ix?.[j] ?? j, b = ix?.[j+1] ?? j+1, c = ix?.[j+2] ?? j+2;
      if (incluye && !incluye(a)) continue;
      const triangulo = [v[a],v[b],v[c]];
      caja.setFromPoints(triangulo);
      if (equipaje) { prueba(triangulo,a); continue; }
      if (!caja.intersectsBox(suelo) && !caja.intersectsBox(casas)) continue;
      const { min, max } = caja;
      for (let x = Math.floor(min.x); x <= max.x; x++) for (let y = Math.floor(min.y); y <= max.y; y++) {
        for (let z = Math.floor(min.z); z <= max.z; z++) prueba(x + 256*(y + 256*z),triangulo,a);
      }
    }
  }
  function cruza([a,b,c], [p,q,r]) {
    function corta(i,j) {
      rayo.origin.copy(i);
      rayo.direction.subVectors(j,i);
      return rayo.intersectTriangle(p,q,r,false,punto) && punto.distanceToSquared(i) <= rayo.direction.lengthSq();
    }
    return corta(a,b) || corta(b,c) || corta(c,a);
  }
  function salida(s,u) {
    if (!celdas.size) for (const nombre of ['base del casco','taller del muelle','casas del barco','telas']) {
      recorre(nave.grupo.getObjectByName(nombre), (k,t) => {
        if (!celdas.has(k)) celdas.set(k,[]);
        celdas.get(k).push({ nombre, t, caja: caja.clone() });
      });
    }
    // El balanceo no tiene la misma fase al salir y al volver. La barra
    // queda fija, pero se reconstruyen las seis ollas para cada cruce.
    const ollas = new Map();
    if (s.quien === 'santi') {
      const m = nave.grupo.getObjectByName('aparejos móviles');
      const nombre = a => m.skeleton.bones[m.geometry.attributes.skinIndex.getX(a)].name;
      recorre(m, (k,t,a) => {
        if (!ollas.has(k)) ollas.set(k,[]);
        ollas.get(k).push({ nombre: nombre(a), t, caja: caja.clone() });
      }, a => nombre(a).startsWith('olla '));
      assert(ollas.size);
    }
    let cerca = 0;
    const piel = s.partes[0];
    recorre(piel, (k,triangulo,a) => {
      const fijas = celdas.get(k) ?? [], lote = ollas.has(k) ? fijas.concat(ollas.get(k)) : fijas;
      for (const b of lote) {
        cerca++;
        if (!b.caja.intersectsBox(caja) || !(cruza(triangulo,b.t) || cruza(b.t,triangulo))) continue;
        // Solo se admite que el tronco apoye en el cojín al sentarse.
        if (s.quien === 'runa' && piel.geometry.attributes.skinIndex.getX(a) === 1 &&
            punto.y < 43.74 && Math.hypot(punto.x-45.32,punto.z+9.47) < .464) continue;
        assert.fail(s.quien + ' atraviesa ' + b.nombre + ' en ' + u + ' · ' + punto.toArray());
      }
    });
    assert(cerca, 'No se contrastó la salida de ' + s.quien + ' en ' + u);
  }
  // Cada objeto de viaje pertenece a una sola pata. Contrastamos la
  // malla ya deformada con el resto del oso, incluido el antebrazo.
  function agarre(s,u) {
    const o = s.partes[0], piel = o.geometry.attributes.skinIndex;
    const hueso = o.skeleton.bones.indexOf(s.suelto), mano = s.suelto.parent;
    const pieza = [], limites = new Box3();
    recorre(o, t => {
      pieza.push({ t, caja: caja.clone() });
      limites.union(caja);
    }, a => piel.getX(a) === hueso, true);
    assert(pieza.length);
    const toca = new Set();
    recorre(o, (t,a) => {
      if (!limites.intersectsBox(caja)) return;
      const id = piel.getX(a);
      if (toca.has(id)) return;
      for (const b of pieza) {
        if (!b.caja.intersectsBox(caja) || !(cruza(t,b.t) || cruza(b.t,t))) continue;
        assert(o.skeleton.bones[id] === mano, 'Equipaje de ' + s.quien + ' atraviesa el hueso ' + id + ' en ' + u);
        toca.add(id);
        break;
      }
    }, a => piel.getX(a) !== hueso, true);
    assert(toca.size, 'Falta contacto entre la mano y el equipaje de ' + s.quien + ' en ' + u);
  }
  return { salida, agarre };
}

// Se usa la propia tripulación del barco, con los huesos del mazo y de la página.
function turnos(mundo, citas) {
  const { Scene, Vector3, llegan, hay, barco, palma, tres, oso, MIRAS } = mundo;
  const escena = new Scene(), ojos = new Vector3(16, 14, 80);
  const guardia = hay('guardia-islas'), compania = hay('peluche');
  llegan(guardia.visten);
  const g = guardia.guardianes();
  g.entera();
  llegan(compania.visten);
  const casa = {}, f = tres({ viejos: () => [], vecino: q => casa[q] ??= oso(q, { alto: 2.9 }) });
  const nave = barco({ semana: 3, compacto: true });
  escena.add(nave.grupo, g.grupo, f.grupo);
  f.suma(compania.compania(), 'compania');
  f.suma(hay('los-juegos').juegos(f.visitas), 'juegos');
  const de = Object.fromEntries(g.ellos.map(s => [s.quien, s]));
  assert.equal(Object.keys(de).length, 10);
  const mazo = nave.grupo.getObjectByName('mazo');
  const libre = vigilaCaras(mundo, nave, mazo);
  const { salida, agarre } = vigilaMallas(mundo, nave);
  const atril = nave.grupo.getObjectByName('atril de lectura');
  const pata = (oso, i) => palma(oso, i, new Vector3());
  const punto = (o, x, y, z) => o.localToWorld(new Vector3(x, y, z));
  const cerca = (a, b, max, que) => assert.ok(a.distanceTo(b) < max, que + ' a ' + a.distanceTo(b));
  // La tapa y el tomo van cosidos a la malla. Desde el molde pasamos
  // cada triángulo al hueso que lo sostiene en este cuadro.
  function equipaje(s, name) {
    const piel = s.partes[0], id = mundo.SUELTO, geo = piel.geometry;
    const hueso = piel.skeleton.bones[id], ix = [];
    for (let j = 0; j < (geo.index?.count ?? geo.attributes.position.count); j++) {
      const v = geo.index?.getX(j) ?? j;
      if (geo.attributes.skinIndex.getX(v) === id) ix.push(v);
    }
    assert(ix.length && ix.length % 3 === 0);
    return { name, hueso, geo, ix, inversa: piel.skeleton.boneInverses[id] };
  }
  for (const [fecha, inicio, c, k, nombre, cosa, a, b] of citas) {
    const dia = otroDia(fecha, (inicio+c)/3600);
    f.pon(null);
    f.pon(dia.hermanos);
    const s = de[nombre], puesto = s.puesto;
    const [puppy, peque] = f.visitas.compania.todos;
    const objeto = nombre => g.grupo.getObjectByName(nombre);
    function cuadro(u, datos = {}, sigue) {
      const seg = inicio+u, h = seg/3600, t = seg%3600;
      nave.mover(t, { viento: 1 });
      g.mueve(t, { h, dia: { ...dia, hora: h, ...datos }, tu: escena.position, ojo: ojos, deUna: true, aspecto: 16/9 });
      // El motor consulta la cámara después de preparar los relevos y
      // antes de mover a los hermanos. El encuadre debe seguir vigente.
      if (sigue) assert.equal(f.anda.mira, sigue, 'La cámara cae al encuadre común entre la guardia y la familia');
      f.mueve(t, { s: seg, tu: 127, deUna: true, mira: [0, 0], ojo: ojos });
      escena.updateMatrixWorld(true);
      assert.equal(g.ellos.find(o => o.quien === nombre), s, 'Cambió el visitante');
      assert(s.obj.visible);
      for (const [i, hueso] of s.huesos.entries()) {
        assert(hueso.matrixWorld.elements.every(Number.isFinite), k + ' hueso ' + i + ' en ' + u);
      }
      assert.equal(s.obj.scale.x, s.alto/100);
      return objeto(cosa);
    }
    function visita(u) {
      const o = cuadro(u);
      assert(o?.visible, cosa + ' ausente en ' + u);
      assert.equal(s.actual.quien, nombre);
      assert.equal(f.anda.mira, k, 'Falta el encuadre de la visita');
      assert.equal(MIRAS[k].length, 3);
      assert(!g.retratos().some(o => o.id === nombre), 'Se quedó también en cubierta');
      assert(f.todos.length === 3 && puppy.obj.visible && peque.obj.visible);
      return o;
    }
    function aBordo(u, op) {
      const o = cuadro(u, op);
      assert(!o?.visible && !objeto('Lancha de correo')?.visible);
      assert.equal(s.actual, puesto);
      assert.notEqual(f.anda.mira, k, 'Sigue la cámara de visita sin invitado');
      assert(g.retratos().some(o => o.id === nombre));
    }
    const primera = visita(c).position.clone();
    cuadro(c,{},k);
    aBordo(a-1);
    let anterior;
    for (const u of [a+.1, a+11, a+20.5, a+22.5, a+24.5, c, b-24.5, b-22.5, b-20.5, b-11, b-.1]) {
      cuadro(u);
      assert.equal(s.actual.quien, nombre, k + ' en ' + u);
      if (anterior && u !== c && u !== b-24.5) assert(s.obj.position.distanceTo(anterior) > .1, 'Se quedó inmóvil en ' + u);
      anterior = s.obj.position.clone();
    }
    aBordo(b+1);
    aBordo(c, { tiempo: { lluvia: .6 } });
    aBordo(c, { animo: 'baja' });
    cerca(primera, visita(c).position, .013, 'Cambia al repetir ' + k);
    if (nombre === 'ferran') {
      for (const u of [111.6,111.7,113.4,135.46,135.87,136.01,141.8,142.66,150,172.09,173.375,200.36,226.125,229.93,230.17,230.43,252.55,254.3]) {
        const tabla = cuadro(u);
        libre(mazo,s,u);
        if (tabla?.visible && tabla.scale.x > .1) {
          libre(tabla,s,u);
          libre(tabla,f.todos[1],u);
        }
      }
      for (const u of [142.625, 143.875, 145.125, 146.375]) {
        const tabla = visita(u);
        cerca(pata(f.todos[1], 1), punto(tabla, -1.034,-.045,0), .022, 'Extremo de la regla');
        cerca(pata(s, 1), mazo.position, .003, 'Mango del mazo');
        cerca(punto(tabla, 1,.2,0), punto(mazo, 0,-.253,.55), .022, 'Remache de latón');
      }
    } else if (nombre === 'santi') {
      const tapa = equipaje(s, 'Tapadera'), { hueso } = tapa;
      for (const u of [400.5,401.87,402.14,411.55,422,433,451,453.98,454.083,454.62,455.3,472.1,491,499,514,516,517]) {
        cuadro(u);
        if (u <= 433 || u >= 491) assert(hueso.scale.x > .99, 'Santi perdió la bandeja en ' + u);
        if ([402.14,422,433,499].includes(u)) agarre(s,u);
        if (u === 451) assert(hueso.scale.x > .1 && hueso.scale.x < .9, 'La tapa se guarda de golpe');
        if (u >= 453 && u < 485) assert(hueso.scale.x < .001, 'La tapa sigue en el camino de Puppy en ' + u);
        if (hueso.scale.x > .001) {
          libre(tapa,s,u);
          libre(tapa,puppy,u);
        }
      }
      for (const u of [467.9,468.36,469.6333,469.7,470.51,471,472.1,473.6,474.03,475.8,476.03,477.1]) {
        const pan = visita(u);
        libre(pan,s,u);
        libre(pan,puppy,u);
      }
      for (const u of [459.521, 460.729, 461.938, 463.146, 464.354, 465.563]) {
        const pan = visita(u), radio = .165 * .86 * pan.scale.y;
        assert(radio < .112, 'La masa no cede bajo la pata');
        cerca(pata(s, 0), pan.position.clone().setY(pan.position.y - radio), .015, 'Pan en la palma izquierda');
        cerca(pata(s, 1), pan.position.clone().setY(pan.position.y + radio), .01, 'Amasado con la derecha');
      }
      for (const [u, actor, y] of [[468.5, s, .188], [471, puppy, .181], [474.2, puppy, .181], [480.1, s, .188], [482.7, s, .188], [483.4, s, .188]]) {
        const pan = visita(u);
        cerca(pan.position, pata(actor,0).add(new Vector3(0,y*pan.scale.y/1.41,0)), .005, 'Pan sobre la mano');
      }
      // En el bocado la corteza roza el labio, sin subir hasta la nariz.
      const pan = visita(480.41667);
      const boca = punto(s.huesos[2],-2.1,8.9,32.7);
      assert(Math.abs(boca.distanceTo(pan.position) - .165*pan.scale.z) < .014);
      assert(punto(s.huesos[2],0,18.2,30.6).distanceTo(pan.position) > .165*pan.scale.z + .14);
      assert(visita(472.83).position.y > 3, 'Puppy no lanzó el pan');
    } else {
      const tomo = equipaje(s, 'Tomo de viaje');
      for (const u of [13.5,13.54,13.74,14.1,16,23.9,34.93,39.7,114,121,143,151.9,152.25,152.5]) {
        cuadro(u);
        if (u >= 16 && u < 39 || u >= 115 && u < 151) assert(tomo.hueso.scale.x > .99, 'Runa perdió el libro');
        if ([16,23.9,34.93,121,143].includes(u)) agarre(s,u);
        if (tomo.hueso.scale.x > .001) libre(tomo,s,u);
      }
      // Una interrupción y un cambio de sentido dejan la biblioteca lista
      // sin depender de que se haya dibujado el último cuadro del paseo.
      for (const u of [a + 1.35, b - 1.35]) {
        cuadro(u);
        assert(Math.abs(atril.rotation.y - 1.74) < 1e-5, 'El atril cierra el paso');
        aBordo(u, { tiempo: { lluvia: .6 } });
        assert(Math.abs(atril.rotation.y) < 1e-5, 'El atril quedó girado al leer');
        cuadro(u);
        cuadro(c);
        assert(Math.abs(atril.rotation.y) < 1e-5, 'El atril quedó girado sin visita');
      }
      for (const u of [40,40.7,41.8,111.6,112.47,113]) {
        cuadro(u);
        libre(objeto('El cuento de bruma'),s,u);
      }
      for (const u of [55,56.08,57.6,61,61.2,61.7,68.65,70.17,70.34,70.52,74.6,76.6]) {
        const avion = visita(u);
        libre(avion,peque,u);
        libre(avion,s,u);
      }
      for (const [u, actor, i] of [[57.7,s,1], [61.5,peque,0], [69.7,peque,0], [75,s,1]]) {
        const avion = visita(u);
        cerca(avion.position, pata(actor,i), .019, 'Mano y marcapáginas');
        cerca(objeto('El cuento de bruma').position, pata(s,0), .045, 'Lomo del cuento');
      }
      // En los dos vuelos pasa por encima de las manos y por delante
      // de los dos lectores. La vuelta es más amplia que la ida.
      let arco = 0;
      for (const instante of [59.65, 72.25]) {
        const avion = visita(instante);
        const a = pata(s, 1), b = pata(peque, 0);
        assert(avion.position.y > Math.max(a.y, b.y) + .44, 'El avión no se elevó');
        const vuelo = avion.position.z - Math.max(a.z, b.z);
        assert(vuelo > arco + .38, 'El avión debe volver por otro camino');
        arco = vuelo;
      }
    }
    const segundos = nombre === 'ferran' ? [.2,.33,.65,1] :
      nombre === 'santi' ? [.1,.31,.42,.5,1.33,1.37,1.45,1.625,1.68,2,2.17,2.63,2.78] : [.04,.48,1.03,1.2];
    for (const u of segundos) for (const instante of [a+u,b-u]) {
      cuadro(instante);
      salida(s, instante);
    }
    console.log(k, '· llegada, salida, vuelta del reloj, primera lectura y contactos.');
  }
  nave.destruir();
}

// La plaza no adelanta esta descarga. Tras tres fallos se puede pasear por
// el prado. Al recuperar la conexión se completa la visita fuera de cuadro.
async function paseo({ enlace, hay, orilla, gente }) {
  const piezas = hay('orilla-islas');
  assert(piezas.gente && piezas.detenido && piezas.LUGARES.faro);
  let reloj = 0;
  const antes = performance.now;
  performance.now = () => reloj;
  const o = orilla({ ligero: true });
  const visita = gente(o, { todos: [] }, () => {});
  const datos = { lugares: [{ id: 'faro', nombre: 'Faro', x: 9, ancho: 18, region: 'lago' }], tu: 8 };
  const montado = () => o.lista.find(q => q.id === 'faro').p;
  try {
    o.grupo.visible = false;
    o.pon(datos);
    o.pide(8, 12);
    visita.abriga(false);
    visita.ponCompanero('perro');
    visita.llego(10);
    o.prepara(4);
    assert.equal(enlace.veces, 0);
    enlace.pide = () => { throw new Error('Sin red'); };
    for (let i = 1; i <= 3; i++) {
      assert.equal(o.prepara(24), false);
      await Promise.resolve();
      assert.equal(enlace.veces, i);
      assert(!montado());
      assert.equal(o.prepara(24), i === 3);
      assert.equal(enlace.veces, i, 'Volvió a pedir antes del reintento');
      reloj += 60000;
    }
    o.grupo.visible = true;
    enlace.pide = () => enlace.piezas = piezas;
    o.prepara();
    await Promise.resolve();
    assert(!montado(), 'Cambió el piso en mitad de la caminata');
    o.grupo.visible = false;
    assert.equal(o.prepara(), true);
    assert.equal(montado(), piezas.LUGARES.faro);
    assert.equal(visita.base, o.tu.en);
    assert(visita.prepara(false)?.isGroup);
    o.grupo.visible = true;
    o.prepara();
    assert.equal(enlace.veces, 4);
    console.log('Orilla · prado sin conexión, recuperación tras tres fallos y segunda entrada sin descarga.');
  } finally {
    performance.now = antes;
    visita.destruye();
    o.destruye();
  }
}
