// (809) Dónde se para cada quien en un recuerdo y desde dónde se les mira: que quepan todos, que a cada uno se le vea la cara entera, y que ni un árbol ni la cifra les caigan encima. Se busca sobre el camino, y en su
// orilla si es pareja, así que sirve en cualquier metro y en cualquier mapa.
import * as T from 'three';
import { altura, enLargo, largos } from './terreno.js';
import { TALLA } from './tres-lugares.js';
import { CONTORNO } from './tu-traje.js';
import { tope } from './util.js';

const { abs, atan, atan2, cos, hypot, max, min, PI, sin, tan } = Math, L = largos.at(-1);
/** Lo que miden, y dónde se pararían sin nada que estorbe: metros más allá de «Tú» o, si vienen con él, detrás. Los más chicos, más cerca. */
export const MIDE = { ...TALLA.arriba, peluche: 4, peque: 3.92 }, SUYO = { chiquitin: 4.6, camisita: 8.8, guia: 13.6, peluche: -5, peque: -8.8 }, MIO = 7.6;
/** Con «Tú» vienen caminando: estos metros, o menos si por ahí los taparía una torre o un árbol (816). */
const ANDA = 9, MENOS = [9, 7, 5.4, 4];

export const mira = (p, d) => p.clone().addScaledVector(d, 100), hacia = (a, b) => b.clone().sub(a).normalize();

/** Un punto del camino: el metro `m` y `l`, a qué lado de su medio. */
export function punto(m, l = 0) {
  const { p } = enLargo(tope(m, 0.2, L)), a = enLargo(max(0, m - 0.6)).p, b = enLargo(min(L, m + 0.6)).p, n = hypot(b.x - a.x, b.z - a.z) || 1, x = p.x - ((b.z - a.z) / n) * l, z = p.z + ((b.x - a.x) / n) * l;
  return new T.Vector3(x, abs(l) > 1 ? altura(x, z) - 0.02 : p.y + 0.22, z);
}

/** Lo que ocupa cada uno en la pantalla de `cam`, de -1 a 1; y de «Tú», además, su silueta con lo que lleva: el sombrero, la patita en alto y la vara. */
const V = new T.Vector3(), LARGO = Math.max(...CONTORNO[2].map((c) => c[3]));
function caja(cam, [q, a]) {
  const t = tan((cam.fov * PI) / 360), l = q.distanceTo(cam.position), y0 = V.copy(q).project(cam).y, x = V.x, y1 = V.copy(q).setY(q.y + (a === MIO ? LARGO : a * 1.08)).project(cam).y, m = 1 / (l * t * cam.aspect), h = (y1 - y0) / (a === MIO ? LARGO : a * 1.08);
  return { x, w: (a === MIO ? 4 : 0.4 * a) * m, y0, y1, l, cara: y0 + h * a * 0.52, alta: y0 + h * a, partes: a === MIO ? CONTORNO[2].map(([de, hasta, abajo, arriba]) => [x + de * m, x + hasta * m, y0 + abajo * h, y0 + arriba * h]) : [[x - 0.36 * a * m, x + 0.36 * a * m, y0, y1]] };
}
/** Lo que tiene de malo donde cae uno: cortado por el borde o debajo de la cifra, que llega hasta `px`, `py`. */
const aSolas = (b, [px, py], orilla = 0.88) => 9 * (max(0, b.x + b.w - orilla) + max(0, -orilla - b.x + b.w) + max(0, b.y1 - 0.86) + max(0, -0.86 - b.y0)) + (b.x - b.w < px + 0.05 && b.y1 > py - 0.06 ? 1 + 3 * min(1, (px + 0.05 - b.x + b.w) / b.w) : 0);
/** Y lo de dos: que uno le tape la cara al otro es lo peor; el cuerpo, un poco. */
function deDos(b, e) {
  const [ante, tras] = b.l < e.l ? [b, e] : [e, b], w = tras.w * 0.8, alto = tras.alta - tras.cara;
  let cara = 0, cuerpo = 0;
  for (const [de, hasta, abajo, arriba] of ante.partes) {
    const x = (min(hasta, tras.x + w) - max(de, tras.x - w)) / (2 * w);
    if (x <= 0) continue;
    cara += x * tope((2 * (min(arriba, tras.alta) - max(abajo, tras.cara))) / alto);
    if (arriba > tras.y0 && abajo < tras.cara) cuerpo = max(cuerpo, x);
  }
  return 6 * min(1, cara) + 0.8 * cuerpo;
}
/** La bandera que se iza se ve entera: ni detrás de alguien ni debajo de la cifra. */
function deTela(cam, tela, cajas, [px, py]) {
  if (!tela) return 0;
  const t = tan((cam.fov * PI) / 360), l = V.set(tela[0], tela[1], tela[2]).distanceTo(cam.position), { x, y } = V.project(cam), w = 1.7 / (l * t * cam.aspect), al = 1.2 / (l * t);
  let n = abs(x) + w > 0.93 || y + al > 0.9 || (x - w < px && y + al > py) ? 3 : 0;
  for (const b of cajas) if (min(b.x + b.w, x + w) > max(b.x - b.w, x - w) && min(b.y1, y + al) > max(b.y0, y - al)) n += 3 * min(1, (min(b.x + b.w, x + w) - max(b.x - b.w, x - w)) / (2 * w));
  return n;
}
const enCamara = (p, o, fov, as) => { const cam = new T.PerspectiveCamera(fov, as, 0.5, 900); cam.position.copy(p); cam.lookAt(mira(p, o)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return cam; };

/** Cuánto se le ve a uno desde `p`, de 0 a 1, con lo que haya en medio: la cara de lado a lado, que es lo que más cuenta, el pecho y los pies. */
const DONDE = [[0.8, 0, 0.3], [0.8, -0.24, 0.16], [0.8, 0.24, 0.16], [0.5, 0, 0.2], [0.3, -0.24, 0.05], [0.3, 0.24, 0.05], [0.14, 0, 0.08]];
function seVe(tapa, p, q, a) {
  const x = p.x - q.x, z = p.z - q.z, n = hypot(x, z) || 1;
  let s = 0;
  for (const [y, l, w] of DONDE) if (tapa.alcanza(p, q.x + (z / n) * l * a, q.y + a * y, q.z - (x / n) * l * a, 0.35 * a)) s += w;
  return min(1, s);
}
/** (816) De «Tú», además, los lados: la patita que alza y la vara. Cuántos le tapan, de 0 a 2. */
const deLado = (tapa, p, q) => { const x = p.x - q.x, z = p.z - q.z, n = hypot(x, z) || 1; return [-0.44, 0.44].filter((l) => !tapa.alcanza(p, q.x + (z / n) * l * MIO, q.y + 0.55 * MIO, q.z - (x / n) * l * MIO, 0.35 * MIO)).length; };
/** ¿Cabe la cámara ahí? */
const cabe1 = (tapa, p) => !tapa.ocupa(p.x, p.y, p.z, 2) && [0, 1, 2, 3, 4, 5, 6, 7].every((i) => !tapa.ocupa(p.x + 2 * sin((i * PI) / 4), p.y, p.z + 2 * cos((i * PI) / 4), 1));
/** Mientras se les mira, la cámara se corre un poco a su alrededor: de aquí a allá. `vuelta`: de qué ángulo a cuál. */
const VUELTA = [-0.085, 0.07], O = new T.Vector3();
export function orbita({ p, o, medio, vuelta = VUELTA }) {
  const s = Math.sign(p.x - medio.x) || 1, Y = new T.Vector3(0, 1, 0);
  return vuelta.map((a) => [p.clone().sub(medio).applyAxisAngle(Y, a * s).multiplyScalar(1.025 - 0.645 * a).add(medio), o.clone().applyAxisAngle(Y, a * s)]);
}
/** (816) La misma toma con algo de aire en las orillas: si alguien quedaba pegado a una, se voltea apenas hacia él o se abre un poco. */
function conAire(toma, as, todos, tela, cubre) {
  const Y = new T.Vector3(0, 1, 0);
  let mejor = null;
  for (const abre of [1, 1.06, 1.12]) for (const a of [0, 0.02, -0.02, 0.04, -0.04, 0.06, -0.06]) {
    const q = { ...toma, o: toma.o.clone().applyAxisAngle(Y, a), fov: toma.fov * abre };
    let nota = 3 * abs(a) + 4 * (abre - 1);
    for (const [p, d] of orbita(q)) { const cam = enCamara(p, d, q.fov, as), cajas = todos.map((x) => caja(cam, x)); nota += deTela(cam, tela, cajas, cubre); for (const b of cajas) nota += aSolas(b, cubre, 0.78); }
    if (!mejor || nota < mejor.nota) mejor = { nota, q };
  }
  return mejor.q;
}
/** (816) La vuelta que se da: la de siempre, o una más corta o al revés si desde sus puntas una torre o un árbol tapa a alguien. `todos`: [sus pies, lo que mide, cuánto cuenta]. */
function* daVuelta(toma, tapa, todos) {
  const mal = (a) => { const [[p]] = orbita({ ...toma, vuelta: [a] }); return cabe1(tapa, p) ? todos.reduce((n, [q, h, k = 1]) => n + k * (1 - seVe(tapa, p, q, h)) ** 1.5, 0) : 9; };
  let mejor = null;
  for (const [i, v] of [VUELTA, [-0.05, 0.07], [-0.02, 0.07], [0.01, 0.08], [0.085, -0.07], [0.05, -0.07], [0.02, -0.07], [-0.05, 0.02], [0.05, -0.02], [-0.13, -0.04], [0.13, 0.04]].entries()) {
    yield;
    const nota = 1.5 * mal(v[0]) + mal(0.6 * v[0] + 0.4 * v[1]) + mal(v[1]) + 0.05 * i;
    if (!mejor || nota < mejor.nota) mejor = { nota, v };
  }
  return mejor.v;
}
/**
 * (816) Al irse la cámara con la luz, el saldo va subiendo y a los seis se les sigue viendo: se prueba a irse por un lado, por arriba y volteando algo más hacia ellos, y la mejor se afina hasta que no los pierda.
 * @param {(como: number[]) => (t: number) => { p: T.Vector3, o: T.Vector3, fov: number }} traza la cámara yéndose a un lado y más arriba (al salir y después), cuánto los mira y cuánto más lejos se va @param {number[]} veces @param {(t: number) => T.Vector3} luz
 * @param {[T.Vector3, number][]} todos @param {number} as @param {any} tapa @param {number[]} [cubre]
 */
export function* seAleja(traza, veces, luz, todos, as, tapa, cubre = [-0.22, 0.42]) {
  let mejor = null;
  const prueba = (/** @type {number[]} */ como) => {
    const q = traza(como), [l1, l2, a1, a2, m1, j1] = como;
    let nota = 0.015 * (abs(l1) + abs(l2) + abs(l1 - l2)) + 0.02 * (a1 + a2) + 0.4 * m1 + 1.5 * j1;
    for (const t of veces) {
      if (mejor && nota > mejor.nota) return false;
      const { p, o, fov } = q(t), cam = enCamara(p, hacia(p, o), fov, as), cajas = todos.map((w) => caja(cam, w));
      nota += tapa.ocupa(p.x, p.y, p.z, 2) ? 9 : 0;
      for (const [i, [w, a]] of todos.entries()) { nota += 2 * (1 - seVe(tapa, p, w, a)) ** 1.5 + 0.7 * aSolas(cajas[i], cubre); for (let j = i + 1; j < todos.length; j++) nota += 0.12 * deDos(cajas[i], cajas[j]); }
      const l = V.copy(luz(t)).project(cam); // y la luz tampoco se pierde
      nota += 6 * (max(0, abs(l.x) - 0.85) + max(0, abs(l.y) - 0.8));
    }
    if (mejor && nota >= mejor.nota) return false;
    mejor = { nota, q, como };
    return true;
  };
  for (const j1 of [0, 0.3]) for (const m1 of [0.35, 0.65, 0]) for (const a of [0, 7, 15, 24]) for (const l of [0, 7, -7, 15, -15, 25, -25]) { yield; prueba([l, 0.75 * l, a, 0.75 * a, m1, j1]); }
  for (const paso1 of [6, 3, 1.5]) for (let vez = 0, sigue = true; sigue && vez < 4; vez++) {
    sigue = false;
    for (const i of [0, 1, 2, 3, 4, 5]) for (const s of [1, -1]) { yield; const como = [...mejor.como]; como[i] += (s * paso1) / (i > 4 ? 60 : i > 3 ? 30 : 1); if (i < 2 || como[i] >= 0) sigue = prueba(como) || sigue; }
  }
  return mejor.q;
}
/** Hacia dónde se busca: primero de frente. */
const GIROS = [0, ...Array.from({ length: 11 }, (_, i) => [0.13 * (i + 1), -0.13 * (i + 1)]).flat()];
/**
 * Desde dónde se ve a todos. `todos`: [sus pies, lo que mide]. Va por partes, para no parar la pantalla: cada `yield` es un respiro.
 * @param {[T.Vector3, number][]} todos @param {number} as @param {any} tapa @param {number[] | null} [tela] la bandera que se iza @param {number[]} [cubre] hasta dónde llega la cifra: su orilla derecha y la de abajo, de -1 a 1
 * @param {number} [suyos] cuánto pesa que se vea a los demás: al principio menos, que ellos se pueden mover y «Tú» no
 */
export function* tomaDeTodos(todos, as, tapa, tela = null, cubre = [-0.22, 0.42], suyos = 1) {
  const parado = as < 1.2, medio = todos.reduce((m, [p, a]) => m.add(p).add(new T.Vector3(0, a / 2, 0)), new T.Vector3()).multiplyScalar(1 / todos.length), cam = new T.PerspectiveCamera(33, as, 0.5, 900), t = tan((cam.fov * PI) / 360);
  let mejor = null;
  for (const giro of GIROS) {
    yield;
    for (const lejos of parado ? [74, 62, 88] : [44, 50, 38, 57, 32]) for (const alto of [7, 11, 3, 15, 20, 26]) {
      const p = new T.Vector3(medio.x + sin(giro) * lejos, medio.y + alto, medio.z + cos(giro) * lejos), gusto = abs(giro) * 0.5 + max(0, lejos - 44) * 0.012 + max(0, 44 - lejos) * 0.03 + abs(alto - 7) * 0.02 + max(0, alto - 11) * 0.035; // de lejos y sin picado
      if (mejor && gusto > mejor.nota) continue;
      if (!cabe1(tapa, p)) continue;
      let fijo = gusto;
      for (const [q, a] of todos) { fijo += (a === MIO ? 6 : 6 * suyos) * (1 - seVe(tapa, p, q, a)) ** 1.5 + (a === MIO ? 0.9 * deLado(tapa, p, q) : 0); if (mejor && fijo > mejor.nota) break; }
      if (mejor && fijo > mejor.nota) continue;
      // Y desde las dos puntas de la vuelta, que se les mira todo el rato.
      for (const [p1] of orbita({ p, o: O, medio })) for (const [q, a] of todos) fijo += (a === MIO ? 2.5 : 2.5 * suyos) * (1 - seVe(tapa, p1, q, a)) ** 1.5;
      if (mejor && fijo > mejor.nota) continue;
      for (const lado of parado ? [0] : [0.1, 0.22, 0.34]) for (const baja of parado ? [0.3] : [0.05, 0.18, 0.3]) {
        const d = hacia(p, medio), g = atan2(d.x, d.z) + atan(lado * t * as), c = Math.asin(d.y) + atan(baja * t), o = new T.Vector3(sin(g) * cos(c), sin(c), cos(g) * cos(c));
        let nota = fijo;
        for (const [p1, o1] of orbita({ p, o, medio })) {
          cam.position.copy(p1); cam.lookAt(mira(p1, o1)); cam.updateMatrixWorld();
          const cajas = todos.map((q) => caja(cam, q));
          for (const [n, b] of cajas.entries()) { nota += 0.5 * (n ? suyos : 1) * aSolas(b, cubre); for (let i = n + 1; i < cajas.length; i++) nota += 0.5 * suyos * deDos(b, cajas[i]); }
          nota += 0.5 * deTela(cam, tela, cajas, cubre);
          if (nota > (mejor?.nota ?? 1e9)) break;
        }
        if (!mejor || nota < mejor.nota) mejor = { nota, p, o, giro, lejos, alto, medio, fov: cam.fov, lado, baja };
      }
    }
  }
  return mejor;
}

/**
 * Los cinco con «Tú» en el metro `s`: dónde se para cada uno y la toma. Se empieza por donde irían sin estorbos, se busca la cámara y, con ella puesta, a cada uno se le mueve hasta que se le vea la cara.
 * @param {number} s @param {number} as @param {any} tapa @param {number[] | null} tela @param {number[]} [cubre] @param {[T.Vector3, number][]} [vecinos] quién más hay por ahí: ni encima de ellos ni tapándoles la cara @param {T.Vector3 | null} [desde] la portada: hacia allá se va la cámara, y desde ahí también se les ve
 */
export function* acomoda(s, as, tapa, tela, cubre = [-0.22, 0.42], vecinos = [], desde = null) {
  const quienes = Object.keys(SUYO), yo = [enLargo(s).p, MIO], anda = [ANDA, ANDA * 0.7, ANDA * 0.4, ANDA * 0.15];
  /** Por dónde pasa hasta llegar: quien viene, su camino; quien espera, su sitio. */
  const via = (m, l, p, viene) => [...anda.map((a) => (viene ? punto(max(0.4, m - a), a > 3 ? 0 : l * 0.8) : p)), p], mia1 = via(s, 0, yo[0], true), cerca = (a, b) => a.reduce((d, p, i) => min(d, p.distanceTo(b[i])), 99);
  /** Quien llega caminando con «Tú», y dónde está cuando le faltan `d` metros. */
  const viene = (q, c) => c.m < s && (SUYO[q] < 0 || abs(c.l) < 2), llega = (c, d) => punto(max(0.4, c.m - d), d > 3 ? 0 : c.l * 0.8);
  /** @type {Record<string, { m: number, l: number, p: T.Vector3, via: T.Vector3[] }>} */
  let en = {};
  for (const q of quienes) { const m = s + SUYO[q], mejor = m > 0.4 && m < L - 0.5 ? m : s - SUYO[q]; const p = punto(mejor); en[q] = { m: mejor, l: 0, p, via: via(mejor, 0, p, mejor < s) }; }
  const todos = () => /** @type {[T.Vector3, number][]} */ ([yo, ...quienes.map((q) => [en[q].p, MIDE[q]])]);
  /** Los sitios donde cabe `q`: en el camino, y en su orilla si está pareja y no hay nada. Quien queda en el camino por detrás de «Tú» viene caminando con él. */
  const cabe = Object.fromEntries(quienes.map((q) => {
    const l = [], a = MIDE[q], conTu = SUYO[q] < 0;
    for (let d = 3.6; d <= 18; d += 0.7) for (const lado of [-1, 1]) for (const x of [0, 0.85, -0.85, 2.5, -2.5]) {
      const m = s + lado * d;
      if (m < 0.4 || m > L - 0.5) continue;
      const p = punto(m, x), y = enLargo(m).p.y;
      if (abs(x) > 1 && (abs(p.y - y) > 0.45 || !tapa.miraCamino || [0.25, 0.6, 0.95].some((k) => tapa.ocupa(p.x, p.y + a * k, p.z, 0.32 * a)))) continue;
      // Lo que cuesta cada sitio aunque se le vea bien: irse lejos, salirse del camino y, a quien viene con él, estar adelante.
      l.push({ m, l: x, p, via: via(m, x, p, m < s && (conTu || abs(x) < 2)), cuesta: 0.05 * abs(m - s - SUYO[q]) + (abs(x) > 1 ? 0.15 : 0.05 * abs(x)) + (conTu && m > s ? 0.6 : 0) + (!conTu && m < s ? 0.45 : 0) });
    }
    return [q, l];
  }));
  const enMedio = (q, m) => {
    const de = (w) => (w === q ? m : en[w].m), a = de('peluche'), b = de('peque'), x = de('chiquitin');
    return x > min(a, b) && x < max(a, b);
  };
  let toma = yield* tomaDeTodos(todos(), as, tapa, tela, cubre, 0.35);
  for (let vez = 0; vez < 3; vez++) {
    const cams = orbita(toma).map(([p, o]) => enCamara(p, o, toma.fov, as)), cajas = (p, a) => cams.map((cam) => caja(cam, [p, a])), dos = (b, e) => (deDos(b[0], e[0]) + deDos(b[1], e[1])) / 2, mia = cajas(...yo), suyas = vecinos.map(([p, a]) => ({ p, a, b: cajas(p, a) }));
    for (const q of quienes) { yield; for (const [i, c] of cabe[q].entries()) { if (i % 25 === 24) yield; c.b = cajas(c.p, MIDE[q]); c.nota = c.cuesta + max(...c.b.map((b, i) => aSolas(b, cubre) + deTela(cams[i], tela, [b], cubre))) + 6 * (1 - min(...cams.map((k) => seVe(tapa, k.position, c.p, MIDE[q])))) ** 1.5 + (desde && vez > 1 ? 1.2 * (1 - seVe(tapa, desde, c.p, MIDE[q])) ** 1.5 : 0) + dos(c.b, mia) + suyas.reduce((n, g) => n + 0.5 * dos(c.b, g.b) + (c.p.distanceTo(g.p) < 0.46 * (g.a + MIDE[q]) ? 4 : 0), 0) + (viene(q, c) ? 2.5 * [0.9, 1.8, 2.7, 3.6].reduce((n, d) => n + 1 - seVe(tapa, cams[0].position, llega(c, d), MIDE[q]), 0) : 0); } }
    for (const q of quienes) en[q] = { ...en[q], b: cajas(en[q].p, MIDE[q]) };
    /** Lo que le va mal a `q` en el sitio `c`, con los demás donde están. */
    const mal = (q, c) => {
      let x = c.nota ?? 0;
      for (const w of [null, ...quienes]) {
        if (w === q) continue;
        const d = cerca(c.via, w ? en[w].via : mia1), aire = 0.42 * ((w ? MIDE[w] : MIO) + MIDE[q]);
        if (d < aire) x += 4 + 6 * (aire - d);
        if (w) x += dos(c.b, en[w].b);
        // El cachorrito y el más chico son inseparables: lado a lado…
        if (w && SUYO[w] < 0 && SUYO[q] < 0) x += 0.3 * max(0, d - 4.2);
      }
      return x + (enMedio(q, c.m) ? 1.5 : 0); // …y nadie se les mete en medio
    };
    const baja = (n) => { while (n--) for (const q of quienes) en[q] = cabe[q].reduce((a, c) => { const x = mal(q, c); return x < a[1] ? [c, x] : a; }, [en[q], Infinity])[0]; }, total = () => quienes.reduce((n, q) => n + mal(q, en[q]), 0);
    baja(4);
    // De en medio no se sale moviéndose uno solo: se prueba a cambiarle el sitio.
    let gana = en, queda = total();
    if (enMedio('chiquitin', en.chiquitin.m)) for (const w of ['peluche', 'peque']) {
      yield;
      const de = gana, junto = (q, a) => cabe[q].reduce((x, c) => (c.p.distanceTo(a.p) < x.p.distanceTo(a.p) ? c : x));
      en = { ...de, chiquitin: junto('chiquitin', de[w]), [w]: junto(w, de.chiquitin) };
      baja(3);
      const x = total();
      if (x < queda) [gana, queda] = [en, x];
    }
    en = gana;
    if (vez < 2) toma = yield* tomaDeTodos(todos(), as, tapa, tela, cubre); // la última vuelta es solo de ellos, ya con su cámara
  }
  // También mientras llegan caminando: «Tú» y los que vienen con él.
  const vienen = [{ m: s, l: 0, a: MIO }, ...quienes.filter((q) => viene(q, en[q])).map((q) => ({ m: en[q].m, l: en[q].l, a: MIDE[q] }))];
  toma.vuelta = yield* daVuelta(toma, tapa, [...todos(), ...vienen.flatMap((q) => [1.2, 2.4, 3.6].map((d) => [llega(q, d), q.a, 0.6]))]);
  // Y vienen desde donde se les ve: de más cerca si, si no, saldrían de detrás de algo.
  const [[p0]] = orbita(toma), tapados = (/** @type {number} */ anda) => vienen.reduce((n, q) => max(n, ...[0.9, 0.7, 0.5, 0.3, 0.15].map((k) => 1 - seVe(tapa, p0, llega(q, anda * k), q.a))), 0), veces = MENOS.map(tapados), anda1 = MENOS[veces.findIndex((x) => x <= max(0.2, min(...veces)))];
  if (as >= 1.2) toma = conAire(toma, as, todos(), tela, cubre);
  return { en, toma, todos: todos(), anda: anda1 };
}
