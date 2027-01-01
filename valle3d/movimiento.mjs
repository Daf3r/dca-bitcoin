// Revisa cómo se mueven los osos y las cosas de cada momento, cuadro por cuadro y sin navegador: que nada dé saltos, que ningún brazo se
// estire de más ni se tuerza la muñeca, y que nada se aplaste. Es la parte «en movimiento» de la revisión de un modelo (LEEME.md); la tira de
// cuadros se mira aparte, porque hay cosas que solo se ven.
// Uso: node movimiento.mjs [--segundos 60] [--fino] [--llega] [--parte 1/4] ensayo funcion obra=10 cosecha=5   (sin nombres, todos)
//      node movimiento.mjs --seguidos 24 nada obra=15 nada reparte=5 nada   (uno tras otro, a pie: nadie se encima ni salta; `nada` es la plaza de siempre)
//      node movimiento.mjs --reales 1/4   (los pasos que de verdad se dan en dos años de calendario, cada uno desde su escena; una parte de cuatro) [645]
//      node movimiento.mjs --dias 1/4 [--desde 40]   (días enteros de esos dos años, los que juntos traen todos los cambios: cada quien sale de donde lo dejó la escena de antes. Es la medida más fiel; en diciembre pone el portal) [817]
//      node movimiento.mjs --pares malabares comal inaugura siestareal   (esos pasos sueltos, de dos en dos, medidos como los reales) [722]
//      --antes feria,velada   momentos vistos antes de empezar la medida. Conservan el orden en que se invitó a los vecinos.
//      --desde 47.3   en qué segundo del reloj empieza (40): quien anda en su rato sale de otro punto, y el paso cambia. [722]
//      node movimiento.mjs cumbre ronda ronda=obra geminidas rueda playa   (lo que no es un momento de la plaza: `SUELTOS`)
//      node movimiento.mjs orilla orilla=garzas   (llegar a un lugar de la orilla, que saluden, acampar y recoger; sin lugar, uno tras otro)
//      node movimiento.mjs --fino almuerzo tablado   (el almuerzo de los cinco, y el más chico en su tablado) [761]
//      node movimiento.mjs --fino rato=surf rato=pozas:2027-03-03   (un rato de los cinco: que llegan, un buen trozo y que se van; con la fecha, el de ese día) [833]
//      node movimiento.mjs --fino cena   (la cena de los tres hermanos, de que él sale con la charola a que guarda; `cena=2027-02-07`, otro día) [731]
//      node movimiento.mjs --diciembre --seguidos 24 posada fresca posada   (lo mismo, con el portal puesto) [657]
//      --solo cabeza   solo lo que diga eso (en la orilla, las patitas que saludan llenan la lista)
//      --talla 2035-09-15 lo mide con los oseznos de ese día, que crecen (570): una escena nueva se mira con la de hoy y con esa.
//      `=dato` es lo que ese momento necesita saber (el mes del huerto, las tardes de obra); `--llega`, cómo caminan hasta su puesto.
globalThis.DE_CORRIDO = true; // el plan de cada cambio de escena, entero en el primer cuadro (momentos.js)
import { spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { CARTELES, programaDe } from '../app/static/programa-plaza.js';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';
import { build } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), arg = process.argv.slice(2), lee = (k, d) => { const i = arg.indexOf(k); return i < 0 ? d : Number(arg.splice(i, 2)[1]); };
const MIRA = lee('--mira', 0), DURA = lee('--segundos', 60), SEGUIDOS = lee('--seguidos', 0), DESDE = lee('--desde', 40), PARES = arg.includes('--pares') && Boolean(arg.splice(arg.indexOf('--pares'), 1)), REALES = arg.includes('--reales') ? arg.splice(arg.indexOf('--reales'), 2)[1].split('/').map(Number) : null, DIAS = arg.includes('--dias') ? arg.splice(arg.indexOf('--dias'), 2)[1].split('/').map(Number) : null, ACABA = arg.includes('--acaba') && Boolean(arg.splice(arg.indexOf('--acaba'), 1)), llega = arg.includes('--llega') && Boolean(arg.splice(arg.indexOf('--llega'), 1)), PASO = 1 / 30;
const DICIEMBRE = arg.includes('--diciembre') && Boolean(arg.splice(arg.indexOf('--diciembre'), 1)); // con el portal puesto: el de los globos tiene otro sitio (657)
const PREVIOS = arg.includes('--antes') ? arg.splice(arg.indexOf('--antes'), 2)[1].split(',') : [];
const SOLO = arg.includes('--solo') ? arg.splice(arg.indexOf('--solo'), 2)[1] : '';
const TALLA = arg.includes('--talla') ? arg.splice(arg.indexOf('--talla'), 2)[1] : '2026-12-24';
/** Lo que se perdona: metros de salto en un cuadro (en un adulto), cuánto se estira un brazo (el motor llega a 1.3) y grados que gira de golpe una patita.
 * Con `--fino`, lo que se le pide a algo nuevo; sin él, lo que no se le perdona a nada. */
const TOPE = arg.includes('--fino') && arg.splice(arg.indexOf('--fino'), 1) ? { salto: 0.1, cosa: 0.25, estira: 1.31, tuerce: 34, roce: 0.12, mano: 0.1, pico: 9 } : { salto: 0.3, cosa: 0.6, estira: 1.31, tuerce: 45, roce: 0.3, mano: 0.25, pico: 9 };

// Las texturas que se dibujan en un lienzo no hacen falta aquí.
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const { outputFiles } = await build({
  stdin: { contents: "export { vida } from './vida.js'; export { hay } from './aparte.js'; export { llegan } from './osos.js'; export { MOMENTO_MUNDO, ratoMundo } from './guiones-mundo.js'; export { momentos, MOMENTO } from './momentos.js'; export { DIARIO } from './guiones.js'; export { hayCirco } from './camina.js'; export { estacion } from './forasteros.js'; export { tren, ALTO } from './tren.js'; export { COCHES } from './tren-vestido.js'; export { luces } from './luces.js'; export { mirador } from './geminidas.js'; export { orilla } from './orilla.js'; export { gente as genteOrilla } from './gente-orilla.js'; export { LUGARES } from './lago.js'; export { playa } from './playa.js'; export { gentePlaya } from './playa-gente.js'; export { enRueda } from './en-rueda.js'; export { arranca } from './util.js'; export { tres } from './tres.js'; export { ratosDe } from '../../app/static/hermanos-3d.js'; export { U } from './materiales.js'; export * as T from 'three';", resolveDir: join(aqui, 'fuente'), sourcefile: 'movimiento.js' },
  write: false, bundle: true, format: 'esm', target: 'es2022', platform: 'node', logLevel: 'error',
});
const casa = await mkdtemp(join(tmpdir(), 'movimiento-')), archivo = join(casa, 'm.mjs');
await writeFile(archivo, outputFiles[0].text);
const { vida, hay, llegan, MOMENTO_MUNDO, ratoMundo, momentos, MOMENTO, DIARIO, hayCirco, estacion, tren, ALTO, COCHES, luces, mirador, orilla, genteOrilla, LUGARES, playa, gentePlaya, enRueda, arranca, tres, ratosDe, U, T } = await import(pathToFileURL(archivo).href);
await rm(casa, { recursive: true });
/** (666) Quienes solo viven en un mundo: en la app llegan después (aparte.js); aquí, desde el principio. */
const visita = hay('plaza-viva'), mapa = Math.max(0, ['', 'reino', 'remiendo'].indexOf(process.env.MUNDO ?? '')); // los demás hacen la función con los colores del valle
const datoDe = (k, dato) => CARTELES[k] && !dato.includes('/') ? (dato || '2') + '/' + mapa + (DICIEMBRE ? '/portal' : '') : dato;
const diez = hay('los-diez');
if (diez) llegan(diez.visten);
const peluche = hay('peluche');
if (peluche) llegan(peluche.visten);

const PARTES = { cabeza: 2, 'patita izq.': 11, 'patita der.': 12, 'pie izq.': 13, 'pie der.': 14 }, V = () => new T.Vector3(), Q = () => new T.Quaternion(), q1 = Q(), pos = V(), esc = V();
const DE_DOCE = { finde: -400, doce: -100 }, /* (669) las escenas en las que cambia quién va según la fecha */ DE_FECHA = { limpia: '2026-12-31', patria: '2027-09-15', difuntos: '2026-11-01', velitas: '2026-11-02' }, DE_CIRCO = /^(carpa|ensayo|funcion)$/;
/** Los oseznos, de la talla de ese día. @param {any} g */
const deTalla = (g) => { g.crecen(TALLA); return g; };
/** Pone un momento, lo deja correr y apunta lo peor de cada quien y de cada cosa. */
function mide(k, dato) {
  if (k === 'anden') return mide2(dato);
  if (SUELTOS[k]) return mide3(SUELTOS[k], dato);
  if (k === 'orilla') return mideOrilla(dato);
  if (k === 'cena') return mideCena(dato);
  if (k === 'almuerzo') return mideAlmuerzo(dato);
  if (k === 'tablado') return mideTablado(dato);
  if (k === 'rato') return mideRato(...(dato ?? '').split(':'));
  const gente = deTalla(vida()), m = momentos(gente, false, (t) => (DE_DOCE[k] ?? 36000) + t, () => ({ hoy: DE_FECHA[k] ?? TALLA, hora: 12 })), raiz = new T.Group(), antes = new Map(), malo = new Map(), t0 = 100;
  hayCirco(DE_CIRCO.test(k));
  if (visita) m.suma(visita);
  if (diez) m.suma(diez);
  if (peluche) m.suma(peluche, !llega);
  raiz.add(gente.grupo, m.grupo);
  const apunta = (quien, que, cuanto, t, tope) => { const c = `${quien} · ${que}`, x = malo.get(c) ?? { n: 0, peor: 0, t: 0 }; if (cuanto > tope) x.n++; if (cuanto > x.peor) { x.peor = cuanto; x.t = t; } x.tope = tope; malo.set(c, x); };
  const salta = (quien, que, p, escala, t, tope) => { // cuánto se aparta de donde lo llevaba su propio paso
    const c = `${quien} ${que}`, l = antes.get(c) ?? [];
    if (l.length === 2) apunta(quien, `${que} da un salto (m)`, Math.hypot(...[0, 1, 2].map((i) => p[i] - 2 * l[1][i] + l[0][i])) / escala, t, tope);
    antes.set(c, [...l, p].slice(-2));
    if (MIRA && Math.abs(t - MIRA) < 0.17 && globalThis.process.env.QUIEN === c) console.log('     ', c, t.toFixed(3), p.map((x) => x.toFixed(3)).join(' '));
  };
  if (llega) { m.pon('', true, ''); m.mueve(t0 - PASO); gente.anima(t0 - PASO, [0, 0], false, null); }
  m.pon(k, !llega, datoDe(k, dato), DICIEMBRE);
  for (let n = 0; n < DURA / PASO; n++) {
    const t = t0 + n * PASO, u = n * PASO;
    m.mueve(t);
    gente.anima(t, [0, 0], false, null);
    m.remata(t);
    raiz.updateMatrixWorld(true);
    for (const s of gente.todos) {
      s.huesos[2].getWorldPosition(pos); // buceando (verano.js) nadie lo ve
      if (!s.obj.visible || pos.y < -2) { for (const c of [...antes.keys()]) if (c.startsWith(`${s.quien} `)) antes.delete(c); continue; }
      if (['guia', 'camisita', 'chiquitin', 'tu'].includes(s.quien)) continue;
      const talla = s.alto / 3.55;
      for (const [que, i] of Object.entries(PARTES)) {
        s.huesos[i].getWorldPosition(pos);
        salta(s.quien, que, pos.toArray(), talla, u, TOPE.salto);
      }
      for (const [que, codo, mano] of [['brazo izq.', 9, 11], ['brazo der.', 10, 12]]) {
        const c = `${s.quien} largo ${codo}`, L = s.huesos[codo].position.length(), L0 = antes.get(c) ?? L;
        antes.set(c, Math.min(L, L0));
        apunta(s.quien, `${que} se estira (veces)`, L / Math.min(L, L0), u, TOPE.estira);
        const w = `${s.quien} giro ${mano}`, g = s.huesos[mano].getWorldQuaternion(Q()).normalize(), a = antes.get(w); // (sin normalizar, el pecho que toma aire contaba como giro)
        if (a) apunta(s.quien, `${que}, la muñeca gira de golpe (°)`, (a.angleTo(g) * 180) / Math.PI, u, TOPE.tuerce);
        antes.set(w, g);
      }
      const e = s.obj.scale;
      if (Math.max(Math.abs(e.x - e.y), Math.abs(e.z - e.y)) > 1e-4) apunta(s.quien, 'se aplasta', Math.max(e.x, e.y, e.z) / Math.min(e.x, e.y, e.z), u, 1.001);
    }
    if (!(n % 3)) for (const [q, que, h] of encima(gente.todos.filter((s) => s.obj.visible && !['guia', 'camisita', 'chiquitin', 'tu'].includes(s.quien) && !(s.obj.position.z < 92 && s.obj.position.x < -17)))) // (detrás de las casas nadie los ve)
      apunta(q, `${que} (m)`, h, u, /^patita/.test(que) ? TOPE.mano : TOPE.roce);
    if (n % 45 === 20) for (const s of gente.todos) if (s.obj.visible) { const [h, donde] = pico(s); apunta(s.quien, `un pico en la malla: ${donde} (centésimas)`, h, u, TOPE.pico); }
    if (k === 'cocina' && !(n % 3)) hocico(gente.todos.find((s) => s.quien === 'peluche'), u, (c, d, w, tope) => apunta('cocina', c, d, w, tope));
    if (k === 'cocina') for (const x of peluche.revisa()) { salta(x.que, 'pieza', x.p.toArray(), 1, u, TOPE.salto); loza(x, gente.todos.filter((s) => s.obj.visible), u, (c, d, w, tope) => apunta('cocina', c, d, w, tope)); }
    // Lo que rueda, vuela o se lleva en la mano. Lo que son muchas cosas chiquitas (papelillos, chispas) se mira a ojo.
    if (!llega) m.grupo.traverseVisible((o) => { // (al llegar, las cosas crecen en su sitio)
      if (o === m.grupo || o.isInstancedMesh || o.isPoints || !(o.isMesh || o.parent === m.grupo)) return;
      o.matrixWorld.decompose(pos, q1, esc);
      if (pos.y < -20 || (o.children.length && o.children.every((h) => !h.visible)) || Math.max(Math.abs(esc.x), Math.abs(esc.y)) < 0.03) return antes.delete(`cosa ${nombre(o)} pieza`); // guardada
      if (Number.isNaN(pos.x)) return apunta(`cosa ${o.name || o.id}`, 'sin sitio (NaN)', 9, u, 0);
      salta(`cosa ${nombre(o)}`, 'pieza', pos.toArray(), 1, u, TOPE.cosa);
    });
  }
  return [...malo].filter(([, x]) => x.n).sort((a, b) => b[1].peor / b[1].tope - a[1].peor / a[1].tope);
}
/** (543) El andén no es de la plaza: su gente y su tren van aparte. Se miran la llegada o la salida enteras, y un rato de la espera. */
function mide2(sale) {
  const est = estacion(), tr = tren(hay('tren-vestido')), antes = new Map(), malo = new Map();
  for (const [a, b] of [[0, 70], [ALTO.sale - 60, ALTO.sale + 50]]) {
    antes.clear();
    for (let y = a; y < b; y += PASO) {
      tr.userData.para(y, y, true);
      tr.userData.mueve(y);
      est.mueve(y, y, sale === 'sale', tr.userData.vagon);
      est.grupo.updateMatrixWorld(true);
      const mira = (c, p, escala, tope) => { const l = antes.get(c) ?? [], d = l.length === 2 ? Math.hypot(...[0, 1, 2].map((i) => p[i] - 2 * l[1][i] + l[0][i])) / escala : 0, x = malo.get(c) ?? { n: 0, peor: 0, t: 0 }; if (d > tope) x.n++; if (d > x.peor) { x.peor = d; x.t = y; } x.tope = tope; malo.set(c, x); antes.set(c, [...l, p].slice(-2)); };
      for (const [q, s] of Object.entries(est.todos)) for (const [que, i] of Object.entries(PARTES)) { if (s.obj.visible) { s.huesos[i].getWorldPosition(pos); mira(`${q} · ${que} da un salto (m)`, pos.toArray(), s.alto / 3.55, TOPE.salto); } else antes.delete(`${q} · ${que} da un salto (m)`); }
      // (876) Quien se levanta o se sienta no pasa por dentro de los que van en su ventana.
      for (const [q, s] of Object.entries(est.todos)) if (s.obj.visible) for (const c of COCHES[0].gente) { tr.userData.vagon.localToWorld(pos.set(c.x, c.y, c.z)); const d = 0.44 - Math.hypot(pos.x - s.obj.position.x, pos.z - s.obj.position.z), k = `${q} · se mete en el pasajero de ${c.x.toFixed(1)}, ${c.z} (m)`, x = malo.get(k) ?? { n: 0, peor: 0, t: 0, tope: 0 }; if (d > 0) { x.n++; if (d > x.peor) { x.peor = d; x.t = y; } } malo.set(k, x); }
      if (!tr.userData.vagon.visible) antes.delete('el vagón · da un salto (m)'); else mira('el vagón · da un salto (m)', tr.userData.vagon.position.toArray(), 1, 0.03);
    }
  }
  return [...malo].filter(([, x]) => x.n).sort((p, q) => q[1].peor - p[1].peor);
}
const TRES = ['guia', 'camisita', 'chiquitin'];
/** Lo que no es un momento de la plaza: los tres de la cumbre (el saludo, un toque y las doce), la ronda del farolero (`ronda=fresca`, con quien esté) y
 * la noche de las Gemínidas, que bajan y vuelven a subir, el acomodo de los tres cuando alguien sube a sentarse (553) y el día en la playa, de la llegada a la vuelta (554). Cada uno: `arma(gente, dato)` da lo que mueve en el segundo `u`; `quienes`, a quién se mira; `solo`, qué. */
const SUELTOS = {
  cumbre: { dura: 240, quienes: (q) => TRES.includes(q), solo: /^patita/, arma: (g) => (u, t) => { g.festeja(u > 150); if (Math.abs(u - 60) < PASO / 2) for (const s of g.todos) if (TRES.includes(s.quien)) s.toque = t; } },
  ronda: { dura: 150, quienes: (q) => ![...TRES, 'tu'].includes(q), foco: 'farolero', arma: (g, dato) => {
    const m = momentos(g, false, (t) => 36000 + t), L = luces(g, () => m.estorbos ?? []);
    U.uFaroles.value = 1;
    const [k = '', con = ''] = (dato ?? '').split(':'); // `ronda=apagon:cuento`, con lo que ese momento necesita saber
    m.pon(k, true, con, DICIEMBRE);
    return (u, t, dt) => { m.mueve(t); L.mueve(dt, t, { sale: true, apagon: k === 'apagon' ? 0.01 : 0, faroles: 1 }, {}); };
  } },
  rueda: { dura: 12, quienes: (q) => TRES.includes(q), arma: (g) => { const c = enRueda(g, { visible: false }); return (u, t, dt) => c.mueve(dt, u > 2 && u < 7); } },
  playa: { dura: 150, quienes: (q) => ![...TRES, 'tu', 'musico', 'pescador'].includes(q), arma: (g) => {
    const tr = tren(hay('tren-vestido')), pla = playa(tr, { hay, trae: () => Promise.resolve() }), alla = gentePlaya(deTalla(g), pla);
    for (const s of g.todos) s.obj.visible = false;
    alla.pon(true);
    return (u, t) => { pla.mueve(t); alla.mueve(t, { libre: true, deUna: false, queda: 145 - u }); };
  } },
  geminidas: { dura: 210, quienes: (q) => TRES.includes(q), arma: (g) => { const c = mirador(g); return (u, t, dt) => c.mueve(t, dt, u > 3 && u < 90, { s: t % 3600, yo: 60, alto: false, deUna: false }); } },
};
function mide3({ dura, quienes, solo, foco, arma }, dato) {
  const g = vida(), mueve = arma(g, dato), antes = new Map(), malo = new Map();
  const apunta = (c, d, u, tope) => { const x = malo.get(c) ?? { n: 0, peor: 0, t: 0 }; if (d > tope) x.n++; if (d > x.peor) { x.peor = d; x.t = u; } x.tope = tope; malo.set(c, x); };
  for (let n = 0; n < dura / PASO; n++) {
    const u = n * PASO, t = 100 + u;
    mueve(u, t, PASO);
    g.anima(t, [0, 0], false, null);
    g.grupo.updateMatrixWorld(true);
    const ellos = g.todos.filter((s) => s.obj.visible && quienes(s.quien));
    for (const s of g.todos) if (!ellos.includes(s)) for (const que in PARTES) antes.delete(`${s.quien} ${que}`);
    for (const s of ellos) if (!foco || s.quien === foco) for (const [que, i] of Object.entries(PARTES)) {
      s.huesos[i].getWorldPosition(pos);
      const c = `${s.quien} ${que}`, l = antes.get(c) ?? [], p = pos.toArray();
      if (l.length === 2) apunta(`${s.quien} · ${que} da un salto (m)`, Math.hypot(...[0, 1, 2].map((j) => p[j] - 2 * l[1][j] + l[0][j])) / (s.alto * (s.crece ?? 1) / 3.55), u, TOPE.salto);
      antes.set(c, [...l, p].slice(-2));
    }
    if (!(n % 3)) for (const [q, que, h] of encima(ellos)) if ((!solo || solo.test(que)) && (!foco || q === foco || que.endsWith(foco))) apunta(`${q} · ${que} (m)`, h, u, /^patita/.test(que) ? TOPE.mano : TOPE.roce);
  }
  U.uFaroles.value = 0;
  return [...malo].filter(([, x]) => x.n).sort((p, q) => q[1].peor - p[1].peor);
}
/**
 * (521) La orilla: «Tú» anda con una compra hasta un lugar, los tres bajan a saludar, a los 30 s se acampa, a los 55 se van a dormir y a los 80 se recoge.
 * Se miran ellos, los vecinos de cada lugar que está a la vista y quien se cruce con quien. `dato`, el lugar; sin él, todos los del lago, uno tras otro.
 */
function mideOrilla(dato) {
  const malo = new Map(), ids = Object.keys(LUGARES), anchos = { arco: 36, escalinata: 36, dedal: 36, puntada: 36, aleta: 36, perla: 36 };
  let x = 0;
  const lugares = ids.map((id, i) => { const ancho = anchos[id] ?? 18; if (i) x += (ancho + (anchos[ids[i - 1]] ?? 18)) / 2; return { m: i + 1, id, region: 'lago', ancho, x, permanente: ancho > 18, nombre: id, cifra: '1', abajo: 'a', reverso: null, hecho: false }; });
  for (const nav of [false, true]) for (const [i, q] of lugares.entries()) {
    if (dato && q.id !== dato) continue;
    const g = vida(), ori = orilla({}), alla = genteOrilla(ori, g, () => {}), antes = new Map(), de = i ? lugares[i - 1].x : -7, pon = (tu, llegada) => {
      ori.pon({ lugares: lugares.map((l) => ({ ...l, hecho: l.x <= tu + 0.01 })), tu, traje: 'faro', banderines: [] }, nav);
      ori.llego(llegada);
    };
    pon(de, null);
    ori.grupo.visible = true;
    ori.coloca(q.x);
    ori.pide(q.x, 30);
    ori.prepara();
    alla.abriga(nav);
    alla.ponCompanero(['perro', 'gato', 'buho'][i % 3]);
    const apunta = (c, d, u, tope) => { const w = malo.get(c) ?? { n: 0, peor: 0, t: 0 }; if (d > tope) w.n++; if (d > w.peor) { w.peor = d; w.t = u; } w.tope = tope; malo.set(c, w); };
    const largo = q.x - de, tarda = 1 + largo / 4.4, tranco = (largo / tarda) * 0.42;
    let pasos = de, va = -1;
    for (let n = 0; n < 100 / PASO; n++) {
      const u = n * PASO, t = 100 + u, k = Math.min(1, Math.max(0, (u - 2) / tarda)), e = arranca(k, 0.12, 0.14);
      if (u > 2 && va < 1) {
        pasos = de + largo * e;
        ori.ponTu(pasos, Math.min(1, k * 20, (1 - k) * 16), 1, tranco);
        if ((1 - k) * tarda < 2.4 && va < 0) { va = 0; alla.saludan(); }
        if (k === 1) { va = 1; pon(q.x, q.m); alla.llego(t); }
      }
      if (Math.abs(u - 20) < PASO / 2) ori.llego(null);
      alla.mueve(t, PASO, { acampa: u < 30 || u > 80 ? '' : u < 55 ? 'visita' : 'duerme', x: ori.alcanzado?.x ?? 0, ve: true, lejos: true, borde: q.x - 24, h: 19, camina: u > 2 && va < 1 ? q.x : null, deUna: !n });
      const sigue = va === 1 && ['', 'saluda'].includes(alla.hace);
      ori.mueve(t, PASO, { hora: 19, sigue, puede: sigue }); // (667) como en montar.js: lo que «Tú» hace en su parada
      ori.grupo.updateMatrixWorld(true);
      const ellos = [ori.tu.oso, ...alla.osos, ...ori.lista.flatMap((l) => (l.O?.visible ? l.osos.map((s) => Object.assign(s, { quien: `${s.quien.split(' ')[0]} de ${l.id}` })) : []))]
        .filter((s) => s.obj.visible && Math.abs(s.obj.getWorldPosition(pos).x - 18) < 25); // lo que cabe en el cuadro: por el borde se entra y se sale
      for (const c of [...antes.keys()]) if (!ellos.some((s) => c.startsWith(`${s.quien}|`))) antes.delete(c);
      for (const s of ellos) for (const [que, h] of Object.entries(PARTES)) {
        s.huesos[h].getWorldPosition(pos);
        const c = `${s.quien}|${que}`, l = antes.get(c) ?? [], p = pos.toArray();
        if (l.length === 2) apunta(`${q.id}${nav ? ' en Navidad' : ''}: ${s.quien} · ${que} da un salto (m)`, Math.hypot(...[0, 1, 2].map((j) => p[j] - 2 * l[1][j] + l[0][j])) / (s.alto / 3.55), u, TOPE.salto);
        if (MIRA && Math.abs(u - MIRA) < 0.2 && c === globalThis.process.env.QUIEN) console.log('     ', u.toFixed(3), p.map((y) => y.toFixed(3)).join(' '), 'anda', (alla.tres.find((b) => b.quien === s.quien)?.anda ?? ori.tu.anda).toFixed(2));
        antes.set(c, [...l, p].slice(-2));
      }
      if (!(n % 3)) for (const [a, que, h] of encima(ellos)) apunta(`${q.id}${nav ? ' en Navidad' : ''}: ${a} · ${que} (m)`, h, u, /^patita/.test(que) ? TOPE.mano : TOPE.roce);
      if (n % 45 === 20) for (const s of ellos) { const [h, donde] = pico(s); apunta(`${q.id}${nav ? ' en Navidad' : ''}: ${s.quien} · un pico en la malla: ${donde} (centésimas)`, h, u, TOPE.pico); }
    }
    ori.destruye();
  }
  return [...malo].filter(([, w]) => w.n).sort((a, b) => b[1].peor / b[1].tope - a[1].peor / a[1].tope);
}
/** El calendario de la app (cielo.js), que es un script clásico. */
function calendario() {
  const sin = () => 0;
  const ctx = { localStorage: { getItem: () => null }, document: { documentElement: { style: { setProperty: sin }, dataset: {}, toggleAttribute: sin }, querySelectorAll: () => [], addEventListener: sin }, console, Date, Intl, Math, setTimeout: sin, setInterval: sin, clearTimeout: sin, addEventListener: sin, matchMedia: () => ({ matches: false, addEventListener: sin }), URLSearchParams, location: { search: '' }, dispatchEvent: sin };
  ctx.window = ctx;
  runInNewContext(readFileSync(join(aqui, '../app/static/cielo.js'), 'utf8'), ctx);
  return ctx.libroCielo;
}
/** (764) Los que cenan abajo van en dos partes: el más chico en compania.js y Puppy en peluche-cena.js. */
const LOS_DOS = () => [peluche.compania(), peluche.cena()];
/**
 * (731) La cena de los tres hermanos: de que el cachorrito sale con la charola a que guarda, y un rato de comer. Se miran los cinco y cada tazón, cada cuchara y la charola: que nada salte, que nadie se encime, que ningún tazón se meta
 * en nadie y que cada cuchara la lleve su patita.
 */
const mideCena = (dia) => mideCon(dia, 'cenan', LOS_DOS, (a, b) => [[a - 45, a + 62], [a + 500, a + 545], [b - 40, b + 9]]);
/** (761) El almuerzo de los cinco: que el más chico se tira por la trampilla, que llegan los dos, que Puppy les sirve y se sienta; que se va por más y vuelve; y que se van. */
const mideAlmuerzo = (dia) => mideCon(dia, 'comen', () => peluche.compania(), (a, b) => [[a - 6, a + 64], [a + 345, a + 440], [b - 52, b - 6]]).filter(([q]) => /peque|peluche|charola/.test(q)); // (lo que ya hacían los otros tres se mide aparte)
/** (762) El más chico en su tablado: solo, cuando se despiertan, en la cena y al dormirse. (764) Y Puppy con él: cuando vuelve, cuando se duermen los dos, cuando despiertan y cuando se va. Y tres de las veces que el más chico sube a la manta: él solo, con ellos de pie y con ellos sentados. */
const mideTablado = (dia) => mideCon(dia, 'cenan', LOS_DOS, (a, b, [{ visitas }]) => [...[visitas[0], visitas.findLast((t) => t < a), visitas.at(-1)].map((t) => [t - 3, t + 46]), [7.4 * 3600, 7.4 * 3600 + 40], [a - 8, a + 42], [b - 14, b + 12], [b + 56, b + 92], [20.5 * 3600 - 3, 20.5 * 3600 + 40], [20.6 * 3600, 20.6 * 3600 + 72], [22 * 3600 - 3, 22 * 3600 + 34], [5 * 3600 - 3, 5 * 3600 + 24], [5.5 * 3600 - 1304, 5.5 * 3600 - 1182], [7.05 * 3600 - 524, 7.05 * 3600 - 480], [7.05 * 3600 - 430, 7.05 * 3600 - 396], [7.05 * 3600 - 3, 7.05 * 3600 + 12], [7.05 * 3600 + 60, 7.05 * 3600 + 96], [7.68 * 3600 - 4, 7.68 * 3600 + 20]]).filter(([q]) => /peque|peluche/.test(q));
/** (833) Cualquier rato de los cinco, los juegos también. Sin día, el primero en que toca. */
const mideRato = (rato, dia) => {
  const C = calendario(), mundo = process.env.MUNDO ?? '', f = dia || Array.from({ length: 366 }, (_, i) => new Date(Date.parse('2026-12-29T12:00:00Z') + i * 864e5).toISOString().slice(0, 10)).find((d) => ratosDe(C, d, {}, mundo).some(([r]) => r === rato));
  if (!f) throw new Error(`En este mapa nunca toca «${rato}»`);
  return mideCon(f, rato, (visitas) => { const dos = peluche.compania(); visitas.compania = dos; return [dos, hay('los-juegos').juegos(visitas)]; }, (a, b) => [[a - 20, a + 150], [b - 30, b + 20]], ['compania', 'juegos']);
};
/** (768) `FASE=2.5`: el mismo momento con el vaivén en otro punto. En la app no siempre coinciden, y un roce puede salir solo a ratos. */
const FASE = Number(process.env.FASE ?? 0);
function mideCon(dia, rato, hace, tramos, nombres = ['compania', 'cena']) {
  const f = dia || '2026-11-18', C = calendario(), malo = new Map(), her = tres({ viejos: () => [], vecino: () => null }), con = [hace(her.visitas)].flat(), cena = { todos: con.flatMap((v) => v.todos), grupo: { get visible() { return con.some((v) => v.grupo.visible); } }, revisa: () => con.flatMap((v) => (v.grupo.visible ? v.revisa?.() ?? [] : [])) }, ratos = ratosDe(C, f, {}, process.env.MUNDO ?? ''), [, a, b] = ratos.find(([r]) => r === rato).map((x) => x * 3600);
  con.forEach((v, i) => her.suma(v, nombres[i]));
  her.pon({ f, ratos, circo: false, portal: false });
  const apunta = (c, d, u, tope) => { const x = malo.get(c) ?? { n: 0, peor: 0, t: 0 }; if (d > tope) x.n++; if (d > x.peor) { x.peor = d; x.t = u; } x.tope = tope; malo.set(c, x); };
  her.mueve(100, { s: 8 * 3600, tu: 60, deUna: true, mira: [0, 0], quieto: false });
  if (process.env.VISITAS) console.log(con[0].visitas?.map((t) => `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}:${String(Math.round(t % 60)).padStart(2, '0')}`).join(' '));
  for (const [de, hasta] of tramos(a, b, con)) {
    const antes = new Map();
    for (let n = 0; n < (hasta - de) / PASO; n++) {
      const s = de + n * PASO, u = s - a, t = 100 + s + FASE;
      her.mueve(t, { s, tu: 60, deUna: !n, mira: [0, 0], quieto: false });
      her.grupo.updateMatrixWorld(true);
      const cenan = her.sitios, ellos = [...her.todos, ...cena.todos].filter((o) => o.obj.visible && (cena.todos.includes(o) || u > 0) && cenan[o.quien]?.rato !== 'arriba' && (cena.grupo.visible || !cena.todos.includes(o))), vistas = new Set();
      const salta = (c, p, e, tope) => { const l = antes.get(c) ?? []; vistas.add(c); if (MIRA && Math.abs(u - MIRA) < 0.2 && c === globalThis.process.env.QUIEN) console.log('     ', u.toFixed(3), p.map((y) => y.toFixed(3)).join(' ')); if (l.length === 2) apunta(`${c} da un salto (m)`, Math.hypot(...[0, 1, 2].map((j) => p[j] - 2 * l[1][j] + l[0][j])) / e, u, tope); antes.set(c, [...l, p].slice(-2)); };
      for (const o of ellos) {
        const e = o.alto / 3.55;
        for (const [que, i] of Object.entries(PARTES)) { o.huesos[i].getWorldPosition(pos); salta(`${o.quien} · ${que}`, pos.toArray(), e, TOPE.salto); }
        for (const [que, codo, mano] of [['brazo izq.', 9, 11], ['brazo der.', 10, 12]]) {
          const c = `${o.quien} largo ${codo}`, L = o.huesos[codo].position.length(), L0 = min(L, antes.get(c) ?? L), w = `${o.quien} giro ${mano}`, g = o.huesos[mano].getWorldQuaternion(Q()), q0 = antes.get(w);
          antes.set(c, L0); vistas.add(c); vistas.add(w);
          apunta(`${o.quien} · ${que} se estira (veces)`, L / L0, u, TOPE.estira);
          if (q0) apunta(`${o.quien} · ${que}, la muñeca gira de golpe (°)`, (q0.angleTo(g) * 180) / Math.PI, u, TOPE.tuerce);
          antes.set(w, g);
        }
        if (n % 45 === 20) { const [h, donde] = pico(o); apunta(`${o.quien} · un pico en la malla: ${donde} (centésimas)`, h, u, TOPE.pico); }
      }
      if (!(n % 3)) for (const [q, que, h] of encima(ellos)) apunta(`${q} · ${que} (m)`, h / 1.2, u, /^patita/.test(que) ? TOPE.mano : TOPE.roce); // (son más grandes que los vecinos)
      if (cena.grupo.visible && !(n % 3)) for (const o of cena.todos) if (o.obj.visible) hocico(o, u, apunta);
      if (cena.grupo.visible) for (const x of cena.revisa()) { salta(x.que, x.p.toArray(), 1, TOPE.salto); loza(x, ellos, u, apunta); }
      for (const c of [...antes.keys()]) if (!vistas.has(c)) antes.delete(c);
    }
  }
  return [...malo].filter(([, x]) => x.n).sort((p, q) => q[1].peor / q[1].tope - p[1].peor / p[1].tope);
}
/** (730) El hocico del cachorrito sale mucho más que el de un oso, y sus manoplas pasan cerca al revolver y al comer: cuánto se le mete cada una. */
const HOCICOS = { peluche: [[0, 64.4, 18], [19.4, 16.4, 21]], peque: [[0, 60, 19.4], [17.8, 12, 17]] }, MANOPLA = [[0, 5.4, 0], [8, 9.7, 6.3]], ALREDEDOR = Array.from({ length: 60 }, (_, i) => { const y = 1 - (2 * i + 1) / 60, a = i * 2.39996, r = Math.sqrt(1 - y * y); return [r * Math.cos(a), y, r * Math.sin(a)]; }), manoplas = new WeakMap();
function hocico(yo, u, apunta) {
  if (!manoplas.has(yo)) { let piel = null; yo.obj.traverse((o) => { if (o.isSkinnedMesh) piel ??= o.skeleton; }); manoplas.set(yo, { cabeza: piel.boneInverses[piel.bones.indexOf(yo.huesos[2])], l: [0, 1].map((i) => yo.da(i, new T.Object3D(), { dedos: [0, 1, 0], palma: [0, 0, 1] })) }); }
  const HOCICO = HOCICOS[yo.quien], { cabeza, l } = manoplas.get(yo), m = M4().multiplyMatrices(yo.huesos[2].matrixWorld, cabeza).invert();
  l.forEach((g, i) => {
    g.updateWorldMatrix(true, false);
    const hondo = Math.max(...ALREDEDOR.map((d) => { v1.set(...d.map((x, j) => MANOPLA[0][j] + x * MANOPLA[1][j])).applyMatrix4(g.matrixWorld).applyMatrix4(m); return 1 - Math.hypot(...v1.toArray().map((x, j) => (x - HOCICO[0][j]) / HOCICO[1][j])); })) * 19 * (yo.alto / 100);
    apunta(`${yo.quien} · la patita ${i ? 'der.' : 'izq.'} se le mete en el hocico (m)`, hondo, u, 0.02);
  });
}
/** (731) Lo que lleva la loza del cachorrito: que ningún tazón esté dentro de nadie y que nadie suelte su cuchara. */
function loza({ que, p, r, de: dueno, mide }, ellos, u, apunta) {
  if (r) for (const o of ellos) for (const [h, c, q] of CASCO) { const m = h === 1 ? o.obj.matrixWorld : o.huesos[h].matrixWorld; v1.set(c[0], h === 1 ? 27 : c[1], c[2]).applyMatrix4(m); v2.copy(p).sub(v1).applyMatrix4(M4().copy(m).setPosition(0, 0, 0).invert()); const k = Math.hypot(v2.x / q[0], v2.y / q[1], v2.z / q[2]); apunta(`${que} dentro de ${h === 1 ? 'el torso' : 'la cabeza'} de ${o.quien} (m)`, (1 - k) * p.distanceTo(v1) + r * 0.5, u, 0.12); }
  if (mide) apunta(`${que}: ${dueno} no lo tiene (m)`, mide, u, 0.06);
}
/**
 * Quién se mete en quién, en metros: cada oso es su cabeza y su torso (dos elipsoides, con las medidas de osos.js), y cada patita, su centro.
 * Devuelve [quién, qué, cuánto]. Lo que se roza al darse la mano o abrazarse cae por debajo del tope.
 */
const { max, min } = Math, CASCO = [[2, [0, 22, 1], [30, 26.5, 28]], [1, [0, 0, 0], [22.5, 21, 20]]], M4 = () => new T.Matrix4(), v1 = V(), v2 = V();
function encima(lista) {
  const E = lista.map((s) => {
    return { s, partes: CASCO.map(([h, c, r], i) => { const m = i ? s.obj.matrixWorld : s.huesos[h].matrixWorld, e = m.getMaxScaleOnAxis(), centro = V().set(c[0], i ? 27 : c[1], c[2]).applyMatrix4(m); return { que: i ? 'el torso' : 'la cabeza', centro, r, e, inv: M4().copy(m).setPosition(0, 0, 0).invert() }; }), manos: [11, 12].map((h) => s.huesos[h].getWorldPosition(V())) };
  });
  const radio = (p, d) => { v2.copy(d).normalize().applyMatrix4(p.inv); return 1 / Math.hypot(v2.x / p.r[0], v2.y / p.r[1], v2.z / p.r[2]); }, sale = [];
  for (let i = 0; i < E.length; i++) {
    for (const [j, mano] of E[i].manos.entries()) for (const o of E) for (const p of o.partes) {
      v1.copy(mano).sub(p.centro);
      const d = v1.length(), hondo = radio(p, v1) - d;
      if (hondo > 0.02) sale.push([E[i].s.quien, `patita ${j ? 'der.' : 'izq.'} dentro de ${p.que}${o === E[i] ? '' : ` de ${o.s.quien}`}`, hondo]);
    }
    for (let j = 0; j < i; j++) for (const p of E[i].partes) for (const q of E[j].partes) {
      v1.copy(p.centro).sub(q.centro);
      const d = v1.length();
      if (d > 3) continue;
      const hondo = radio(p, v1) + radio(q, v1) - d;
      if (hondo > 0) sale.push([E[i].s.quien, `${p.que} en ${q.que} de ${E[j].s.quien}`, hondo]);
    }
  }
  return sale;
}
/** Cuánto se estira la malla de un oso: la peor arista entre vértices que obedecen a huesos distintos, en centésimas de su alto y de más que en
 * reposo. Un puño, un cuello o una falda mal repartidos salen aquí como un pico. (546) */
const ARISTAS = new Map(), m1 = M4(), v3 = V();
function pico(s) {
  let peor = [0, ''];
  s.obj.traverse((o) => {
    if (!o.isSkinnedMesh || o.material.side === T.BackSide || !o.visible) return;
    const g = o.geometry, { position: P, skinIndex: I, skinWeight: W } = g.attributes;
    if (!ARISTAS.has(g)) {
      const ix = g.index.array, L = new Map(), de = (i) => `${I.getX(i)} ${W.getX(i).toFixed(2)}`;
      for (let i = 0; i < ix.length; i += 3) for (const [a, b] of [[ix[i], ix[i + 1]], [ix[i + 1], ix[i + 2]], [ix[i + 2], ix[i]]]) if (a < b && de(a) !== de(b)) L.set(a * 1e6 + b, [a, b, v1.fromBufferAttribute(P, a).distanceTo(v2.fromBufferAttribute(P, b))]);
      ARISTAS.set(g, [...L.values()]);
    }
    const M = o.skeleton.bones.map((h, i) => M4().multiplyMatrices(h.matrixWorld, o.skeleton.boneInverses[i])), e = 1 / o.matrixWorld.getMaxScaleOnAxis(), hecho = new Map();
    const pon = (i) => { if (!hecho.has(i)) { const r = V(); for (const [h, w] of [[I.getX(i), W.getX(i)], [I.getY(i), W.getY(i)], [I.getZ(i), W.getZ(i)], [I.getW(i), W.getW(i)]]) if (w) r.addScaledVector(v3.fromBufferAttribute(P, i).applyMatrix4(o.bindMatrix).applyMatrix4(m1.copy(M[h])), w); hecho.set(i, r); } return hecho.get(i); };
    for (const [a, b, l] of ARISTAS.get(g)) { const d = pon(a).distanceTo(pon(b)) * e - l; if (d > peor[0]) peor = [d, `huesos ${I.getX(a)} y ${I.getX(b)}, en ${[P.getX(a), P.getY(a), P.getZ(a)].map((x) => x.toFixed(0))}`]; }
  });
  return peor;
}
const nombre = (o) => { let p = o; while (p && !p.userData.nombre && p.parent?.parent) p = p.parent; return `${p?.userData.nombre ?? '?'} #${o.id}`; };
const DATO = { obra: 10, cosecha: 10, reparte: 10, siembra: 5 }, PARTE = arg.includes('--parte') ? arg.splice(arg.indexOf('--parte'), 2)[1].split('/').map(Number) : [1, 1], lista = (arg.length ? arg : [...new Set([...Object.values(MOMENTO), ...Object.keys(MOMENTO_MUNDO), ...Object.keys(CARTELES)])].map((k) => (DATO[k] ? `${k}=${DATO[k]}` : k))).filter((_, i) => i % PARTE[1] === PARTE[0] - 1);
let mal = 0;
/** (666) Los que van por el aire: más deprisa que andando, pero parejo. */
const AIRE = new Set(['armadura', 'hechicero', 'trepa']);
/** Un momento tras otro, caminando de uno al siguiente: nadie salta ni pisa el sitio de otro. Con `solo2`, solo se mira el segundo: el primero ya estaba. */
function seguidos(lista, solo2 = false) {
  const gente = deTalla(vida()), k0 = lista.map((x) => x.split('=')), m = momentos(gente, false, (t) => (DE_DOCE[k0.find(([k]) => DE_DOCE[k])?.[0]] ?? 36000) + t, () => ({ hoy: TALLA, hora: 12 })), malos = [];
  let t = DESDE, sale = t, antes = {};
  if (visita) m.suma(visita);
  if (diez) m.suma(diez);
  if (peluche) m.suma(peluche);
  hayCirco(false);
  m.pon('', true, '', DICIEMBRE);
  for (const k of PREVIOS) m.pon(k, true, datoDe(k, ''), DICIEMBRE);
  for (const [i, [k, dato = '']] of k0.entries()) {
    const nom = k === 'nada' ? '' : k;
    hayCirco(DE_CIRCO.test(k) || (k === 'nada' && DE_CIRCO.test(k0[i - 1]?.[0] ?? '')));
    const deUna = solo2 ? i % 2 === 0 : !i, mira = !deUna || !solo2, dura = solo2 ? (deUna ? 8 : 60) : SEGUIDOS;
    if (deUna) sale = t;
    let llego = 0; // en los pasos reales, hasta dos segundos después de que llegue el último
    m.pon(nom, deUna, datoDe(nom, dato), DICIEMBRE);
    if (deUna) antes = {};
    for (let n = 0; n < dura * 10 && (ACABA ? (deUna ? n < 30 : llego < 60) : !solo2 || deUna || llego < 20); n++, t += 0.1) {
      llego = m.deCamino ? 0 : llego + 1;
      try { m.mueve(t); gente.anima(t, [0, 0], false, null); } catch (e) { console.log(`se cae en ${k0[i - 1]?.[0]}>${k} a los ${(n / 10).toFixed(1)} s`); throw e; }
      m.remata(t);
      const S = Object.fromEntries(gente.todos.filter((s) => s.obj.visible && !['guia', 'camisita', 'chiquitin', 'tu'].includes(s.quien)).map((s) => [s.quien, s.obj.position.toArray()])), Q = Object.keys(S), di = (que) => mira && (!i || n > 24) && malos.push(`${i} ${solo2 ? `${k0[i - 1][0]}>${k} (--desde ${sale.toFixed(1)})` : k} a los ${(n / 10).toFixed(1)} s: ${que}`);
      for (const q of Q) {
        const [x, y, z] = S[q], w = antes[q];
        if (w && !(x > 36 && x < 46 && z > 94 && z < 101) && min(y, w[1]) > -1.9 && ( /* (en la laguna se echan clavados) */ Math.hypot(x - w[0], z - w[2]) > (AIRE.has(q) ? 1.2 : 0.6) || Math.abs(y - w[1]) > (AIRE.has(q) ? 1.2 : max(y, w[1]) < 0.75 ? 0.25 : 0.5))) di(`${q} salta de ${w.map((v) => v.toFixed(1))} a ${S[q].map((v) => v.toFixed(1))}`);
      }
      if (!mira) { antes = S; continue; }
      gente.grupo.updateMatrixWorld(true); // (detrás de las casas nadie los ve; en el diciembre del reino, tampoco detrás del árbol grande)
      for (const [q, que, h] of encima(gente.todos.filter((s) => S[s.quien] && !(S[s.quien][2] < 92 && S[s.quien][0] < -17) && !(DICIEMBRE && S[s.quien][2] < 88.5 && S[s.quien][0] < -11 && CON_ARBOL)))) if (/ de /.test(que) && h > (/^patita/.test(que) ? TOPE.mano : TOPE.roce)) di(`${q}: ${que} (${h.toFixed(2)} m) en ${S[q][0].toFixed(1)}, ${S[q][2].toFixed(1)}`);
      antes = S;
    }
  }
  console.log(malos.length ? malos.slice(0, 4000).join('\n') : 'nadie se encima ni salta');
  process.exit(malos.length ? 1 : 0);
}
const CON_ARBOL = process.env.MUNDO === 'reino';
/** Los pasos de una escena a otra que da el calendario en dos años, sin repetir. */
async function reales() {
  const { momentoEn } = await import('../app/static/fechas-3d.js'), C = calendario(), hay = new Set();
  globalThis.window = /** @type {any} */ ({ libroCielo: C });
  const { delCalendario, galaDelDia } = await import('../app/static/dia-3d.js');
  for (const cumple of [false, true]) for (let i = 0; i < 731; i += cumple ? 7 : 1) {
    const f = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
    let a = null;
    for (let h = 4; h < 24; h += 1 / 12) { const turno = momentoEn(C, f, h, { cumple }), x = ratoMundo({ ...delCalendario(f, Math.floor(h * 2 + 1e-6) / 2), turno, navidad: C.navidad(f) }) || ({ ...DIARIO, ...MOMENTO }[turno] ?? 'nada'), b = DATO[x] ? `${x}=${DATO[x]}` : x; if (a && a !== b) hay.add(`${a} ${b}`); a = b; }
  }
  // (778–780) Se siguen revisando todos los enlaces antiguos, incluso si algún año
  // los tapa una función. Sumamos los de la plaza y sus dos años de estreno.
  const mundo = process.env.MUNDO ?? '', { conEllos } = await import('../app/static/hermanos-3d.js');
  for (let i = 0; i < 731; i++) {
    const f = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), gala = galaDelDia(f);
    if (!programaDe(f, 6.5, gala, mundo)) continue;
    const ratos = ratosDe(C, f, {}, mundo), navidad = C.navidad(f);
    for (const [c, tope] of [[75, 83], [197, 200], [209, 212], [245, 248]]) {
      let antes = '';
      for (let n = c; n <= tope; n++) {
        const hora = n / 12, turno = conEllos(momentoEn(C, f, hora), ratos, hora, mundo);
        const base = ratoMundo({ ...delCalendario(f, hora), turno, navidad }) || (turno === 'cocina' ? turno : MOMENTO[turno] || DIARIO[turno] || 'nada');
        const programa = programaDe(f, hora, gala, mundo), ahora = programa?.turno === base ? programa.nombre : base;
        if (antes && antes !== ahora && (CARTELES[antes] || CARTELES[ahora])) hay.add(`${antes} ${ahora}`);
        antes = ahora;
      }
    }
  }
  return [...hay].sort();
}
/** (817) De los días de dos años, los que juntos traen todos los cambios de escena, caminados enteros. Cada escena vive seis segundos más desde que llega el último: cortada antes, agarra un relevo a medias. Suelto, un cambio parte de una plaza recién puesta, y ahí se escapan roces y salen otros que no ocurren. */
async function dias([parte, de]) {
  const { momentoEn } = await import('../app/static/fechas-3d.js'), C = calendario(), D = [], falta = new Set(), malos = [];
  globalThis.window = /** @type {any} */ ({ libroCielo: C });
  const { delCalendario } = await import('../app/static/dia-3d.js');
  for (let i = 0; i < 731; i++) {
    const f = new Date(Date.UTC(2026, 11, 31 + i)).toISOString().slice(0, 10), navidad = C.navidad(f), L = [];
    for (let n = 48; n < 288; n++) { const h = n / 12, turno = momentoEn(C, f, h, {}), x = ratoMundo({ ...delCalendario(f, Math.floor(h * 2 + 1e-6) / 2), turno, navidad }) || ({ ...DIARIO, ...MOMENTO }[turno] ?? 'nada'), k = DATO[x] ? `${x}=${DATO[x]}` : x; if (L.at(-1)?.k !== k) L.push({ k, h }); }
    const cambios = L.slice(1).map((x, j) => `${navidad} ${L[j].k}>${x.k}`);
    for (const x of cambios) falta.add(x);
    D.push({ f, navidad, L, cambios });
  }
  const van = [], cuantos = falta.size, trae = (d) => new Set(d.cambios.filter((x) => falta.has(x))).size;
  while (falta.size) { const d = D.reduce((a, b) => (trae(b) > trae(a) ? b : a)); van.push(d); for (const x of d.cambios) falta.delete(x); }
  const mios = van.filter((_, i) => i % de === parte - 1);
  console.log(`${cuantos} cambios en ${van.length} días; aquí, ${mios.length}`);
  for (const { f, navidad, L } of mios) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--acaba', '--seguidos', '60', '--desde', String(DESDE), '--talla', f, ...(navidad ? ['--diciembre'] : []), ...L.map((x) => x.k)], { encoding: 'utf8', maxBuffer: 1 << 26 });
    if (r.status !== 0 && r.status !== 1) throw new Error(`${f}: ${r.stderr.slice(-400)}`);
    for (const l of r.stdout.split('\n')) { const m = l.match(/^([1-9]\d*) \S+ (a los .*)/); if (m) malos.push(`${f} ${Math.floor(L[m[1]].h)}:${String(Math.round((L[m[1]].h % 1) * 60)).padStart(2, '0')} ${L[m[1] - 1].k}>${L[m[1]].k} ${m[2]}`); }
  }
  console.log(malos.length ? malos.join('\n') : 'nadie se encima ni salta');
  process.exit(malos.length ? 1 : 0);
}
if (DIAS) await dias(DIAS);
if (REALES) { const pasos = (await reales()).filter((x) => !lista.length || !arg.length || arg.some((k) => x.startsWith(`${k} `) || x.endsWith(` ${k}`))); seguidos(pasos.filter((_, i) => i % REALES[1] === REALES[0] - 1).flatMap((x) => x.split(' ')), true); }
if (PARES) seguidos(lista, true);
if (SEGUIDOS) seguidos(lista);
for (const x of lista) {
  const [k, dato = ''] = x.split('='), l = mide(k, dato).filter(([que]) => que.includes(SOLO));
  if (l.length) mal++;
  console.log(`${l.length ? '✗' : '✓'} ${x}`);
  for (const [que, { n, peor, t }] of l.slice(0, 14)) console.log(`   ${que}: ${peor.toFixed(2)} en el segundo ${t.toFixed(1)}${n > 1 ? ` · ${n} cuadros` : ''}`);
}
process.exitCode = mal ? 1 : 0;
console.log(mal ? `${mal} de ${lista.length} con algo que mirar` : `${lista.length} momentos, todo se mueve parejo`);
