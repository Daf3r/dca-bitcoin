// (773) Mallas reales de los tres mundos. Lienzo simulado solamente para las texturas.
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';
import { Worker } from 'node:worker_threads';
import { build } from '../valle3d/mundos.mjs';

const fuente = fileURLToPath(new URL('../valle3d/fuente', import.meta.url));
const vacio = new Proxy(() => vacio, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : vacio });
globalThis.document = { createElement: () => vacio, createElementNS: () => vacio, hidden: false, fonts: { status: 'loaded' } };

async function cargar(mapa) {
  process.env.MUNDO = mapa === 'valle' ? '' : mapa;
  const { outputFiles } = await build({
    stdin: { resolveDir: fuente, contents: `
      export * as T from 'three';
      export { rodar } from '../../app/static/pelicula-3d.js';
      export * as mundo from './mundo.js';
      export { OJO, F } from './encuadre.js';
      export { detalles } from './detalle.js';
      export { NIVELES } from './ajuste.js';
      export { temporada } from './temporada.js';
      export { luces } from './luces.js';
      export { LAMPARAS, U } from './materiales.js';
      export { ARBOL, NACE } from './navidad.js';
      export { solar } from './obra.js';
      export { huerto } from './huerto.js';
      export { pueblo } from './pueblo.js';
      export { vegetacion } from './vegetacion.js';` },
    // La película y las fechas son las de la app. Se sustituyen solo el acceso al libro y el traslado del lienzo.
    plugins: [{ name: 'libro-ficticio', setup(b) {
      b.onLoad({ filter: /\/app\/static\/estado\.js$/ }, () => ({ contents: 'export const R = { sats: 250000, items: [] }, $ = () => null, rutaCercana = () => null;' }));
      b.onLoad({ filter: /\/app\/static\/paisaje-3d\.js$/ }, () => ({ contents: 'export const hoyDelValle = () => window.actual, mudar = op => window.traslada(op);' }));
    } }],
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

const triangulos = g => (g.index?.count ?? g.attributes.position.count) / 3;
function escenario(v, conHilo = false) {
  const { T, OJO, F, mundo, detalles } = v, e = new T.Scene(), cam = new T.PerspectiveCamera();
  const portada = { p: OJO.toArray(), fov: 2 * 180 / Math.PI * Math.atan(Math.max(1710 * 1080 / 1920, mundo.ENCUADRE) / 2 / F) };
  const plaza = mundo.VISTAS?.plaza ?? { p: [-35, 10.5, 133], fov: 34 };
  let trabajo, hilo;
  function abre() {
    const modulo = new URL('../app/static/detalle-3d.js', import.meta.url);
    hilo = new Worker(`
      const {parentPort} = require('node:worker_threads');
      globalThis.self = { postMessage: (data, transfer) => parentPort.postMessage(data, transfer) };
      import(${JSON.stringify(modulo.href)}).then(() => parentPort.on('message', data => self.onmessage({data})));
    `, { eval: true });
    return {
      postMessage(m) {
        trabajo = new Promise((ok, falla) => {
          hilo.once('error', falla);
          hilo.once('message', data => { hilo.off('error', falla); this.onmessage({ data }); ok(); });
          hilo.postMessage(m);
        });
      },
      terminate() { hilo.terminate(); },
    };
  }
  const fino = detalles(e, cam, conHilo ? abre : undefined);
  async function mira(vista = portada, nivel = 0, h = 1080) {
    cam.position.fromArray(vista.p);
    cam.fov = vista.fov;
    e.updateMatrixWorld(true);
    const [escala, , holgura] = v.NIVELES.pc[nivel];
    fino.afloja(holgura);
    for (let i = 0, quieta = 0; i < 30000 && quieta < 92; i++) {
      fino.mira(h * escala, !i);
      if (trabajo) { await trabajo; trabajo = null; }
      quieta = fino.cuenta.faltan ? 0 : quieta + 1;
    }
    assert.equal(fino.cuenta.faltan, 0);
    let ahorro = 0;
    e.traverse(o => {
      const g = o.geometry?.userData.entera;
      if (g) ahorro += (triangulos(g) - triangulos(o.geometry)) * (o.isInstancedMesh ? o.count : 1);
    });
    assert.equal(fino.cuenta.ahorra, ahorro, 'el contador coincide con la geometría instalada');
  }
  return { e, cam, fino, portada, plaza, mira };
}

async function acercar(v, original, cuantos) {
  assert.equal(triangulos(original.geometry), cuantos);
  for (const hilo of [false, true]) for (const pasos of [[[0, 540], [0, 1080]], [[1], [2], [1], [0]]]) {
    const { e, fino, portada, plaza, mira } = escenario(v, hilo);
    const o = original.clone(false);
    e.add(o);
    try {
      await mira();
      assert.ok(triangulos(o.geometry) < cuantos);
      for (const paso of pasos) await mira(portada, ...paso);
      await mira(plaza);
      assert.equal(o.geometry, original.geometry, 'al acercarse recupera la pieza original');
      assert.equal(triangulos(o.geometry), cuantos);
      await mira();
      fino.usa(false);
      assert.equal(o.geometry, original.geometry);
    } finally {
      fino.cierra();
    }
  }
}

async function compartidas(v, original) {
  const { e, fino, mira, portada } = escenario(v);
  const a = original.clone(false), b = original.clone(false);
  e.add(a, b);
  await mira();
  assert.equal(a.geometry, b.geometry);
  let liberada = 0;
  a.geometry.addEventListener('dispose', () => liberada++);
  fino.olvida(a);
  e.remove(a);
  assert.equal(liberada, 0, 'la otra pieza usa aún la misma forma');
  await mira(portada, 0, 540);
  assert.equal(liberada, 1, 'solo se libera la versión retirada cuando nadie la usa');
  const externa = new v.T.BoxGeometry();
  b.geometry = externa;
  await mira();
  assert.equal(b.geometry, externa, 'un reemplazo ajeno se conserva');
  fino.cierra();
  assert.equal(b.geometry, externa);
  assert.equal(liberada, 1);
}

function tardias(v, arbol) {
  for (const falla of [false, true]) {
    const { e, cam, portada } = escenario(v);
    cam.position.fromArray(portada.p);
    cam.fov = portada.fov;
    const avisos = [], hilo = {
      terminate() {},
      postMessage([id]) {
        if (falla && avisos.length) throw new Error('sin hilo');
        avisos.push(id);
      },
    };
    const a = arbol.clone(false), b = arbol.clone(false);
    e.add(a, b);
    const fino = v.detalles(e, cam, () => hilo);
    fino.mira(1080, true);
    fino.mira(1080);
    assert.equal(fino.cuenta.faltan, 2);
    if (falla) {
      for (let i = 0; i < 10000 && fino.cuenta.faltan; i++) fino.mira(1080);
      assert.equal(fino.cuenta.faltan, 0);
      assert.ok(fino.cuenta.ahorra > 0);
    }
    fino.olvida(a);
    e.remove(a);
    hilo.onmessage({ data: [avisos[0], new Uint32Array([0, 1, 2])] });
    assert.equal(fino.cuenta.piezas, 1);
    assert.equal(a.geometry, arbol.geometry);
    fino.cierra();
    hilo.onmessage({ data: [avisos.at(-1), new Uint32Array([0, 1, 2])] });
    fino.cierra();
    assert.equal(b.geometry, arbol.geometry);
    assert.deepEqual(fino.cuenta, { piezas: 0, faltan: 0, ahorra: 0 });
  }
}

async function ciclos(v) {
  const { e, fino, mira } = escenario(v);
  const quitar = o => fino.olvida(o);
  const campo = v.temporada(quitar);
  e.add(campo.grupo);
  for (const milpa of ['siembra', 'jilote']) {
    let primera;
    for (let paso = 0; paso <= 12; paso++) {
      campo.pon({ milpa, brote: 0.45 });
      await mira();
      const matas = campo.grupo.children[0].children.find(o => o.isInstancedMesh);
      primera ??= matas;
      assert.equal(matas, primera, 'misma fase y tamaño conservan las instancias');
      assert.equal(fino.cuenta.piezas, 3);
    }
    if (milpa === 'siembra') {
      campo.pon({ milpa, brote: 0.52 });
      await mira();
      assert.equal(fino.cuenta.piezas, 3);
      assert.equal(primera.parent, null);
    }
  }
  fino.olvida(campo.grupo);
  e.remove(campo.grupo);
  for (const [pieza, datos] of [[v.solar(quitar), [3, 4, 11, 18, 24, 28]], [v.huerto(quitar), [1, 3, 5, 7, 9, 12].map(mes => ({ mes, fase: 1 }))]]) {
    e.add(pieza.grupo);
    for (const dato of datos) {
      pieza.pon(dato);
      await mira();
      assert.equal(fino.cuenta.piezas, 1);
    }
    pieza.pon();
    assert.equal(fino.cuenta.piezas, 0);
  }
  fino.cierra();
  assert.deepEqual(fino.cuenta, { piezas: 0, faltan: 0, ahorra: 0 });
}

async function calendario(mundo) {
  const marca = {}, c = {
    localStorage: { getItem: k => marca[k] ?? null },
    document: {
      ...document, querySelectorAll: () => [], addEventListener() {},
      documentElement: { style: { setProperty() {} }, dataset: { mundo }, toggleAttribute() {}, hasAttribute: () => false },
    },
  };
  c.window = c;
  runInNewContext(await readFile(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), c);
  globalThis.document = c.document;
  globalThis.window = c;
  const dia = await import(`../app/static/dia-3d.js?mapa=${mundo}`);
  return {
    ...dia, cielo: c.libroCielo,
    en(f, h) {
      marca['libro.dia'] = f;
      marca['libro.hora'] = String(h);
      return dia.otroDia(f, h);
    },
  };
}

function cultivo(v, mapa, dia) {
  const trigo = mapa === 'reino', campo = v.temporada();
  const revisar = (md, h, etapa, faena, carpa = false) => {
    const d = dia.en(`2026-${md}`, h), [titulo, texto] = dia.cartelDeMilpa();
    assert.equal(d.temporada.milpa, etapa);
    assert.equal(d.temporada.faena, faena);
    assert.equal(Boolean(d.circo), carpa);
    campo.pon(d.temporada, carpa);
    assert.equal(campo.grupo.children[0].visible, !trigo || !carpa);
    assert.equal(campo.enFaena, Boolean(faena));
    assert.equal(titulo, !trigo ? 'La milpa' : carpa ? 'El circo en el trigal' : 'El trigal');
    assert.ok(texto);
    if (trigo) assert.doesNotMatch(texto, /milpa|tapisca|mazorca|maíz|jilote/i);
    if (faena) assert.match(dia.cartelDeLaguna()[1], trigo ? /trigal/ : /milpa/);
    return texto;
  };
  for (const [md, etapa, frase] of [
    ['05-01', 'siembra', /brotes/], ['07-01', 'jilote', /espigas/], ['08-15', 'doblada', /doradas/],
    ['11-01', 'tapisca', /siega/], ['12-01', 'rastrojo', /gavillas/],
  ]) {
    const texto = revisar(md, 12, etapa, '');
    if (trigo) assert.match(texto, frase);
    else if (etapa === 'siembra') assert.match(texto, /maíz/);
  }
  for (const [md, etapa, faena] of [['05-06', 'siembra', 'siembra'], ['08-18', 'doblada', 'dobla'], ['11-05', 'tapisca', 'tapisca']]) revisar(md, 7, etapa, faena);
  const temporada = dia.cielo.focos.find(x => x.id === 'temporada');
  for (const md of ['05-01', '08-15', '11-03']) assert.match(temporada.frase(`2026-${md}`), trigo ? /trigo|trigal/ : /milpa/);
  for (const [md, h, circo] of [
    ['01-08', 13.99, false], ['01-08', 14, true], ['01-10', 12, true], ['01-10', 16, true],
    ['01-10', 19, true], ['01-14', 17.79, true], ['01-14', 17.8, false],
  ]) revisar(md, h, 'rastrojo', '', circo);
}

function corriente({ LAMPARAS, U, luces, ARBOL, NACE }, dia) {
  const normal = [[-44.2, 3.3, 96.6, 9], [-36.9, 4.5, 70, 14]];
  const navidad = [[NACE[0] + 0.1, 2.2, NACE[1] + 1.2, 6], [ARBOL[0] - 0.6, 4.6, ARBOL[2] + 4, 12]];
  const fijas = sitios => sitios.forEach((v, i) => LAMPARAS[6 + i].set(...v));
  const revisa = sitios => {
    assert.deepEqual(LAMPARAS.slice(6, 8).map(l => l.toArray()), sitios);
    assert.deepEqual([...U.uFarol.value], [1, 1, 1, 1, 1, 1]);
  };
  U.uFaroles.value = 1;
  for (const [f, hora] of [['2026-09-07', 22], ['2027-02-08', 21.5], ['2027-09-26', 21.5]]) {
    const antes = dia.otroDia(f, hora - 1 / 60).invierno().luces, despues = dia.otroDia(f, hora).invierno().luces;
    assert.ok(antes.apagon && !despues.apagon);
    for (const modo of ['abrir', 'deUna', 'gradual', 'interrumpir']) {
      fijas(normal);
      const faroles = luces({ todos: [] });
      const mueve = (pide, deUna) => faroles.mueve(1 / 60, 300, pide, { deUna });
      if (modo !== 'abrir') {
        mueve(antes, true);
        assert.equal(LAMPARAS[6].w, 0.01);
        assert.equal(LAMPARAS[7].w, 0.01);
      }
      if (modo === 'interrumpir') mueve(despues, false);
      if (modo === 'gradual') for (let i = 0; i < 600; i++) mueve(despues, false);
      else mueve(despues, true);
      revisa(normal);
      mueve(antes, true);
      fijas(navidad);
      faroles.fijas();
      mueve(despues, true);
      revisa(navidad);
    }
  }
}

function pelicula(v, dia) {
  globalThis.ResizeObserver = class { observe() {} disconnect() {} };
  for (const [hoy, desde] of [
    ['2026-12-27', '2026-07-15'], ['2026-07-15', '2025-12-15'],
    ['2026-04-02', '2026-02-03'], ['2026-11-01', '2026-04-02'],
    ['2027-03-12', '2027-01-10'], ['2027-01-10', '2026-12-15'],
    ['2027-04-20', '2027-04-03'], ['2026-07-30', '2026-07-15'],
  ]) {
    window.actual = dia.en(hoy, 13);
    let puesta = { ...window.actual, hermanos: { f: hoy } }, cerrada = false;
    const motor = { rueda() {}, ponDia(d) { puesta = { ...puesta, ...d }; } };
    window.traslada = op => {
      if (!op) { cerrada = true; return null; }
      motor.ponDia(op.dia());
      return motor;
    };
    const datos = d => [d.hoy, d.gala, d.navidad, d.temporada.milpa, d.obra, d.circo, d.huerto, d.turno];
    const dias = Math.round((Date.parse(hoy) - Date.parse(desde)) / 864e5);
    const p = v.rodar({ P: { desde, dias }, marco: {} });
    const inicio = datos(dia.otroDia(desde, 9));
    assert.deepEqual(datos(puesta), inicio, 'la plaza y las galas corresponden al primer día, incluso sin obra o carpa');
    assert.equal(puesta.hermanos, null);
    p.pon(2000, { fecha: desde, sats: 250000 });
    assert.deepEqual(datos(puesta), inicio);
    if (desde === '2026-07-15' && hoy === '2026-12-27') {
      for (const fecha of ['2026-09-15', '2026-09-16', '2026-09-15', '2026-09-16']) {
        p.pon(15000, { fecha, sats: 250000 }, { prisa: true });
        assert.equal(puesta.gala, dia.galaDelDia(fecha));
        assert.equal(puesta.tiempo.lluvia, 0);
        assert.equal(puesta.tiempo.viento, 0.08);
      }
    }
    p.pon(p.ms, { fecha: hoy, sats: 250000 });
    assert.deepEqual(datos(puesta), datos(window.actual));
    p.pon(0, { fecha: desde, sats: 0 }, { prisa: true });
    assert.deepEqual(datos(puesta), inicio);
    p.cierra();
    assert.ok(cerrada);
    assert.deepEqual(datos(puesta), datos(window.actual));
  }
}

for (const mapa of ['valle', 'reino', 'remiendo']) {
  const dia = await calendario(mapa);
  const v = await cargar(mapa);
  pelicula(v, dia);
  cultivo(v, mapa, dia);
  corriente(v, dia);
  // (868) El árbol en flor. En el remendado es un ovillo que ya no hace falta aligerar de lejos: ahí se mira el cafeto.
  const [cual, cuantos] = mapa === 'remiendo' ? [6, 1020] : [12, 1376], arbol = v.vegetacion(3).children[cual];
  await acercar(v, arbol, cuantos);
  if (mapa === 'valle') await acercar(v, v.pueblo().children[1], 4044);
  await compartidas(v, arbol);
  tardias(v, arbol);
  await ciclos(v);
  console.log(mapa, '· Acercamiento con hilo y sin él, versiones compartidas, siembra, huerto, biblioteca, carteles y vuelta de la corriente.');
}
