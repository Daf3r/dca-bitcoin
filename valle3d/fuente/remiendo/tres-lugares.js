// (686) Dónde viven y a dónde van los tres hermanos en el mundo remendado: el hombro del rey, el atajo de bolsillo a bolsillo, el telar, las capitas tendidas y el carrete del gato. El pueblo es el mismo plano, así
// que lo de la plaza y casi todos los gestos salen de ../tres-lugares.js; aquí va lo que cambia, con los mismos nombres.
import { TOMA as V } from './gestos.js';
import { enLargo } from './terreno.js';
import { alCamino, ENCIMA } from './tres-camino.js';
import { escalera } from './tres-cosas.js';
import { deNoche } from './tres-noche.js';
import { BOLSILLO, GRADAS, GUARDIAS, LAZO, porBolsillo } from './tres-plano.js';
import * as VALLE from '../tres-lugares.js';
import { mezcla, paso, tope } from './util.js';

export * from '../tres-lugares.js';

const { abs, atan2, cos, hypot, max, sin, PI } = Math;
const { capas, entre, porEscalones, seno, vuelta } = VALLE;
export const ANDAN = true;
/** El piso de la hombrera. */
export const NIDO = 42.05;
/** Arriba, lo mismo que en su nieve del valle, corrido al hombro. */
const DX = -11, DZ = -13.7, alHombro = ([x, z, ...r]) => [x + DX, z + DZ, ...r], sentado = ([x, y, z]) => [x + DX, y - VALLE.NIDO + NIDO, z + DZ], todos = (o, f) => Object.fromEntries(Object.entries(o).map(([q, v]) => [q, Array.isArray(v) ? f(v) : v]));

/** Dónde va lo suyo, [x, y, z, hacia dónde mira]. `bodega`, el bolsillo del barrio; `postigo`, el del otro lado de la capa, junto a la playa. */
export const PUESTOS = { ...todos(VALLE.PUESTOS, ([x, y, z, r]) => [...sentado([x, y, z]), r]), bodega: BOLSILLO, postigo: VALLE.PUESTOS.postigo };
/** De la hombrera al camino: doce pilas de cobijas dobladas. */
export const ESCALERA = escalera(GRADAS, NIDO, 34.62, 12, [2.2, 0.6]);
export const BAJADA = 213.4;
/** (762) El tablado, delante de la hombrera (../tres-lugares.js). */
export const TABLADO = { ...VALLE.TABLADO, x: 7.8, z: 3.3, baja: 1.6, ancho: 6, grada: 2.15, pata: [2.2, -3, -0.25], lugar: { peque: -2.05, peluche: 0.45 }, cama: { peque: -2.9, peluche: 2.05 }, punta: [0, 2] }; // (763) a más de 35 cm del medallón

// ── El bolsillo del barrio y el camino, que aquí es una calle con su cordón ──
const [BX, BY, BZ, BR] = PUESTOS.bodega;
/** Un punto del bolsillo: `a`, los metros que se ha salido; `l`, a un lado. Y al revés. */
const enBolsillo = (a, l = 0) => [BX + sin(BR) * a + cos(BR) * l, BZ + cos(BR) * a - sin(BR) * l];
/** El paso de cebra: de este lado y del de la plaza. */
export const CEBRA = [[-3.6, 73.4], [-8, 76.4]];
// (783) El retazo de la acera. d va hacia la plaza, u a través de la tela.
// El labio pasa por encima del hilo sin hundir la puntada. Se abre más
// por la izquierda y vuelve a doblar al tomar la curva hacia el patio.
const [[X, Z], [AX, AZ]] = CEBRA, largo = hypot(AX - X, AZ - Z), vx = (AX - X) / largo, vz = (AZ - Z) / largo;
const DOBLA = 4.41, bajada = d => max(0, d - DOBLA);
export const VADO = {
  borde: 4.05, dobla: DOBLA, fin: 8.72,
  izq: d => -1.65 - .87 * bajada(d), der: d => 1.24 - .48 * bajada(d),
  en: (d, u = 0) => [X + vx * d + vz * u, Z + vz * d - vx * u],
  alto: (d, u) => max(.08, 1.565 - .067 * u - .269 * bajada(d) - .205 * max(0, -1.65 - u)),
};
let pasos = null;
/** A qué altura se pisa la calle en (x, z), y cuánto de ese punto es calle. */
function laCalle(x, z) {
  pasos ??= Array.from({ length: 180 }, (_, i) => { const { p } = enLargo(10 + i / 4); return [p.x, p.z, p.y]; });
  let d = Infinity, y = 0;
  for (const p of pasos) { const e = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (e < d) { d = e; y = p[2]; } }
  d = Math.sqrt(d);
  return [y + 0.13 + 0.12 * paso(1.5, 1.75, d), 1 - paso(2.15, 2.65, d)];
}
export const pisoAbajo = (x, z) => {
  if (z < 0) return VALLE.pisoAbajo(x, z);
  const [a, l] = porBolsillo(x, z), suelo = VALLE.pisoAbajo(x, z), [calle, k] = x > -14 && x < 1 && z > 66 && z < 98 ? laCalle(x, z) : [0, 0], h = k ? mezcla(suelo, calle, k) : suelo;
  // (783) La última losa de la casa rosada (pueblo.js) sobresale 11 cm.
  // Se sube de a poco, con la misma altura del camino fuera del peldaño.
  if (x > -26 && x < -23.5 && z > 85.4 && z < 87) {
    return h + .11 * (1 - paso(.65, 1.18, abs(x + 24.786))) * (1 - paso(.35, .75, abs(z - 86.2)));
  }
  if (x > -14 && x < -5 && z > 73 && z < 79) {
    const d = (x - X) * vx + (z - Z) * vz, u = (x - X) * vz - (z - Z) * vx;
    if (d >= VADO.borde && d <= VADO.fin && u >= VADO.izq(d) && u <= VADO.der(d)) return max(h, VADO.alto(d, u) + .031);
  }
  return a > -3 && a < 2.2 && abs(l) < 1.9 ? mezcla(mezcla(BY + 0.11, BY - 0.08, paso(1.02, 1.32, a)), h, paso(1.55, 1.9, a)) : h;
};
export const enPuerta = (x, z) => { if (z < 0) return VALLE.enPuerta(x, z); const [a, l] = porBolsillo(x, z); return a > -2.2 && a < 2.7 && abs(l) < 2.6 ? 'bodega' : ''; };
export const dentroDe = (x, z) => { if (z < 0) return VALLE.dentroDe(x, z); const [a, l] = porBolsillo(x, z); return (a < -0.75 && abs(l) < 1.8) || hypot(x - VALLE.DETRAS[0], z - VALLE.DETRAS[1]) < 0.3; };
export const porDetras = (tu) => { const { p } = enLargo(tu); return hypot(p.x - BX, p.z - BZ) < 15; };
/** Aquí lo quita posa.js, de una vez. */
export const TALA = [];

const CRUCE = [-2, 73.3];
export const ATAJO = {
  ...VALLE.ATAJO, trampa: [PUESTOS.trampilla[0], PUESTOS.trampilla[2]], frente: alHombro(VALLE.ATAJO.frente), dentro: enBolsillo(-1.9), puerta: [enBolsillo(0.6), enBolsillo(2.6)],
  salen: { camisita: [-2.3, 74.9, 0.25], chiquitin: [-1.2, 71.9, 0.3], guia: [-4.2, 71.3, 0.1] },
  /** Cada uno arranca derecho de donde se sacudió, sin pasar por el cruce de la puerta; solo el guía, si va para la derecha, pasa por donde se sacudió el chiquitín, que ya va adelante, y no encima del de la camisita, que espera. */
  arranca: (q, hacia) => (q === 'guia' && hacia?.[0] > 0 ? [[-2.5, 71.5], [-0.8, 72.4]] : []), aUnLado: CRUCE,
};
export const RODEOS = todos(VALLE.RODEOS, (l) => l.map(alHombro));

// ── Los caminos de abajo: los del pueblo son los del valle; del bolsillo se sale al prado, y a la plaza se va por el paso de cebra ──
const { CRUCES, CAMINOS } = VALLE.PLANO, SOBRAN = /^(bodega|escuela|mural|cuesta|esquina|prado|milpa|pesca)$/;
// (783) La calle del correo pasa detrás de la obra. La diagonal prestada
// cruzaba los muros de la biblioteca y el camino del correo rozaba el alero.
// En el recodo se separan quienes van al correo y quienes van a comer.
const porElPatio = (a, b) => (a === 'patio' && (b === 'calle' || b === 'callejon')) || (a === 'detras' && b === 'patio');
Object.assign(CRUCES, { bodega: CRUCE, cebra: CEBRA[0], acera: CEBRA[1], patio: [-9.42, 76.24], recodo: [-21.04, 75.32], aros: [7.2, 88.9], telar: [13.6, 94.8], frente: [13.4, 102.6], capitas: [20.4, 87.2] });
CAMINOS.splice(0, Infinity, ...CAMINOS.filter(([a, b]) => !SOBRAN.test(a) && !SOBRAN.test(b) && !porElPatio(a, b)),
  ['patio', 'recodo', [-11.2, 74.9], [-13.86, 72.35], [-15.6, 71.4], [-16.65, 71.46], [-17.75, 71.92], [-19.52, 73.5]],
  ['recodo', 'calle', [-22, 75.44], [-23.45, 75.25]],
  ['recodo', 'detras', [-21, 77.88], [-20.3, 79.96], [-19.78, 81.45], [-19.86, 83.54], [-21.1, 85.3], [-22.52, 86.02]],
  ['bodega', 'cebra'], ['cebra', 'acera'], ['acera', 'patio'], ['bodega', 'aros', [0.1, 75.8], [0.7, 79.5], [1.8, 83.4], [3.9, 87]],
  ['aros', 'loma'], ['aros', 'telar', [10.4, 91.2]], ['telar', 'capitas', [12.6, 91], [14, 87.8], [15.8, 85.9], [18.8, 86.2]], ['capitas', 'aros', [18.8, 86.2], [15.8, 85.9], [12.6, 87.6], [9.6, 88.6]], ['telar', 'loma'], ['telar', 'frente', [14.6, 98]], ['aros', 'norte', [4.6, 91.4], [1.4, 95]], ['norte', 'frente', [4.6, 100], [9.4, 101.6]]);
// (777) En el remendado se entra hacia la loma por la misma esquina
// que lleva a los aros. La diagonal del valle pasaba por el bastidor.
const aLaLoma = CAMINOS.find(([a, b]) => a === 'norte' && b === 'loma');
aLaLoma.splice(2, aLaLoma.length - 2, [1.4, 95], [3.05, 94.25], [6.15, 94.15]);

export const { ARRIBA, cuestaArriba, metroDe, separa, saludar, rutaACamino } = alCamino({ BAJADA, ESCALERA, NIDO, saludan: () => RATOS.saludan, dentro: [12.4, 0.2], fijos: GUARDIAS });
export const HOMBROS = todos(VALLE.HOMBROS, alHombro);
export const A_UN_LADO = todos(VALLE.A_UN_LADO, ([t, ...p]) => [t, ...alHombro(p)]);

// ── El telar ──
/** Dónde está, a qué altura se teje y por dónde corre la lanzadera, de un lado a otro. El gato se sube al carrete de arriba (mundo.js: `GATO`). */
export const TELAR = { x: 9, z: 98.2, ancho: 5.3, y: 1.52, corre: 2.35 };
/** Cada once segundos la lanzadera va y vuelve; a cada pasada el chiquitín brinca en el pedal y el peine baja. */
const PASADA = 11, teje = (c, dura) => { const [w, k] = vuelta(c - 3, PASADA, dura - 5), va = paso(1.5, 2.35, w) - paso(6, 6.85, w), b = (t) => (w > t && w < t + 0.62 ? (w - t) / 0.62 : 0), golpe = (t) => entre(t, t + 0.12, t + 0.5, t + 1.3, w); return { w, k, va: w < 0 ? 0 : va, brinca: b(2.8) || b(7.3), golpe: w < 0 ? 0 : golpe(3.36) + golpe(7.86), par: w < 0 ? 0 : paso(3.3, 3.7, w) - paso(7.8, 8.2, w), rie: w < 0 || k % 3 !== 2 ? 0 : entre(8.8, 9.2, 10.3, 10.9, w) }; };
/** La patita que toma la lanzadera, y la que la espera. */
const LANZA = { en: [49, 50, 12], dedos: [0.75, 0, 0.65], palma: [-0.1, 0.4, 0.9], polo: [44, 30, -4] };

// (783) Sobre la calle del correo, mirar por encima de la librería y
// el almendro. Al otro lado del cruce, por encima de la copa de los aros.
export const MIRAS = {
  ...VALLE.MIRAS,
  pasoCorreo: [[-15.8, 57, 103], [-15.8, 2.2, 81.8], 38],
  pasoAros: [[1.4, 48, 95], [1.4, 1.8, 86.2], 51],
  telar: [[12.2, 7, 122], [8.8, 2.5, 98.8], 24],
  capitas: [[21.6, 9, 105], [23.2, 4.6, 82.5], 26], gato: [[12.4, 8, 123.5], [9.1, 3, 99], 26], atardecer: [[-70, 6.8, -79], [-65.3, 4.5, -60], 29] };
delete MIRAS.pesca; delete MIRAS.escuela;

/** Seguir la fila por donde pasa, en ambos sentidos. Para el atajo solo
 * cuentan quienes ya salieron. No cambia el rato ni dónde se escucha. */
export function miraDePaso(todos, de, a) {
  if (a === 'arriba' && de !== 'telar' && !RATOS[de]?.prado) return '';
  let x = 0, z = 0, n = 0;
  for (const { obj } of todos) {
    if (!obj.visible || obj.position.y > 9) continue;
    x += obj.position.x;
    z += obj.position.z;
    n++;
  }
  if (!n) return '';
  x /= n;
  z /= n;
  if (de === 'telar' && a === 'arriba' && x > -9 && x < 14.8 && z > 72 && z < 99.4) return 'pasoAros';
  if (x >= -35 && x < -9 && z > 70.2 && z < 86.9) return 'pasoCorreo';
  if (x >= -9 && x < 10 && z > 72 && z < 95.6) return 'pasoAros';
  return '';
}

const hace = (r, q) => VALLE.RATOS[r].hace[q];
/** El lazo de las capitas, en el patio de la escuela (aldea.js), y hacia dónde queda su frente. El chiquitín se esconde detrás de la grande. */
const LD = hypot(LAZO.b[0] - LAZO.a[0], LAZO.b[1] - LAZO.a[1]), LU = [(LAZO.b[0] - LAZO.a[0]) / LD, (LAZO.b[1] - LAZO.a[1]) / LD], FRENTE = atan2(-LU[1], LU[0]);
const enLazo = (t, a) => [mezcla(LAZO.a[0], LAZO.b[0], t) - LU[1] * a, mezcla(LAZO.a[1], LAZO.b[1], t) + LU[0] * a];
/** Cu-cú: cada 24 segundos se asoma por un lado de la capita y por el otro. `x`, cuánto se corre; `ve`, si se le ve la cara. */
const cucu = (c, dura) => { const [w, k] = vuelta(c - 2, 24, dura - 4), a = w < 0 ? 0 : entre(5, 5.9, 8.4, 9.2, w), b = w < 0 ? 0 : entre(14, 14.9, 18.6, 19.4, w); return { w, k, x: a - b, ve: a + b, hola: w < 0 ? 0 : entre(15.2, 15.8, 18, 18.6, w) }; };
export const RATOS = {
  ...VALLE.RATOS, ...VALLE.porAtras(VALLE.RATOS, { gato: { directo: 'sin salida', fila: ['camisita', 'guia', 'chiquitin'], entra: { guia: [], chiquitin: [[8, 103.2]], camisita: [[12.6, 103.4], [6, 105.2]] } }, cartero: {} }),
  arriba: { ...VALLE.RATOS.arriba, estan: todos(VALLE.RATOS.arriba.estan, alHombro) },
  ...deNoche({ estan: todos(VALLE.RATOS.cuento.estan, alHombro), asiento: todos(VALLE.RATOS.cuento.asiento, sentado), cama: sentado(VALLE.RATOS.cuento.cama), ronda: { camisita: [[4.9, 1.45, 0.35]], chiquitin: [[14.8, -0.3], [14.9, -1.2, 1.1]] }, piso: porEscalones(ESCALERA, NIDO) }),
  // 8:30, el telar: el de la camisita y el guía se pasan la lanzadera, y el chiquitín brinca en el pedal para que baje el peine.
  telar: {
    talla: 'abajo', fila: ['camisita', 'chiquitin', 'guia'], cruce: 'frente', llega: 'frente', desde: { prado: { directo: 'sin salida', fila: ['guia', 'chiquitin', 'camisita'], entra: { guia: [[6, 105.2], [12.4, 103.8]], chiquitin: [], camisita: [[-2.8, 101.4], [2, 100.3]] } } }, entra: { camisita: [[9.6, 103], [6.4, 102.4]], chiquitin: [[9.6, 103]], guia: [] }, sale: { camisita: [[6.4, 102.4], [9.6, 103]], chiquitin: [[9.6, 103]] },
    estan: { camisita: [5.2, 99.5, 0.75], chiquitin: [7.25, 100.6, 0.15], guia: [12.65, 99.85, -0.8] },
    cosas: (c, dura) => ({ teje: teje(c, dura) }),
    hace: {
      camisita(c, dura) {
        const { w, va, golpe, rie } = teje(c, dura), da = w < 0 ? 0 : max(1 - paso(2.1, 2.8, w), paso(5.4, 6.2, w)), ve = 0.5 * va;
        return { gira: 0.35 * da + 0.2 * ve, baja: 0.12 * da + 0.1 * golpe, inclina: 0.1 * entre(1.2, 1.6, 2, 2.6, w), mece: 0.25 * sin(c * 0.8) + 0.5 * rie * sin(c * 8), cielo: 0.12 * rie, manos: [capas([V.panza, 0.7 * (1 - da) * (1 - rie)], [V.sube, rie]), capas([LANZA, da], [V.panza, 0.7 * (1 - da) * (1 - rie)], [V.sube, rie])] };
      },
      guia(c, dura) {
        const { w, va, rie } = teje(c, dura), da = w < 0 ? 0 : entre(1.2, 1.9, 6.7, 7.4, w);
        return { gira: -0.35 * da + 0.2 * (1 - va) * (1 - rie), baja: 0.14 * da, inclina: 0.1 * entre(5.6, 6, 6.5, 7.1, w), ladea: 0.05 * sin(c * 0.5), mece: 0.2 * sin(c * 0.6) + 0.5 * rie * sin(c * 7), manos: [capas([LANZA, da], [V.panza, 0.8 * (1 - da)]), capas([V.panza, max(rie, 0.75 * (1 - da))])] };
      },
      // Se prepara, brinca y mira para atrás a ver cómo quedó.
      chiquitin(c, dura) {
        const { w, brinca, rie } = teje(c, dura), ve = w < 0 ? 0 : entre(3.8, 4.4, 5.8, 6.4, w), sube = w < 0 ? 0 : entre(2.7, 2.95, 3.5, 3.9, w) + entre(7.2, 7.45, 8, 8.4, w);
        return { brinca, prepara: seno(2.3, 2.85, w) + seno(6.8, 7.35, w), rumbo: 0.9 * ve, gira: 0.5 * ve + 0.12 * sin(c * 0.7) * (1 - ve), cielo: 0.15 * (rie + ve), mece: 0.3 * sin(c * 1.1) + 0.5 * rie * sin(c * 7), manos: [capas([V.sube, max(sube, rie)], [V.reposa, 0.6 * (1 - max(sube, rie))]), capas([V.sube, max(sube, rie)], [V.reposa, 0.6 * (1 - max(sube, rie))])] };
      },
    },
  },
  // 10:00, las capitas tendidas en el patio de la escuela: el chiquitín se esconde detrás de la grande, y solo se le ven los pies.
  capitas: {
    talla: 'abajo', fila: ['chiquitin', 'guia', 'camisita'], entra: { chiquitin: [[19, 84.6], [19.4, 82.9]], guia: [[23.4, 86.2]], camisita: [] }, sale: { chiquitin: [[19.4, 82.9], [19, 84.6]], guia: [[23.4, 86.2]] },
    estan: { chiquitin: [...enLazo(0.5, -0.95), FRENTE], guia: [...enLazo(0.94, 1.75), FRENTE - 0.75], camisita: [...enLazo(-0.2, 3), 0.62] },
    va(q, c, dura) { if (q !== 'chiquitin') return null; const lado = (x) => x * (x > 0 ? 1.35 : 0.9), u = lado(cucu(c, dura).x), v = (lado(cucu(c + 0.05, dura).x) - lado(cucu(c - 0.05, dura).x)) * 10; return { x: enLazo(0.5, -0.95)[0] + LU[0] * u, z: enLazo(0.5, -0.95)[1] + LU[1] * u, ry: FRENTE, anda: tope(abs(v) / 1.1), dist: u }; },
    hace: {
      chiquitin(c, dura) { const { x, ve, hola } = cucu(c, dura); return { ladea: -0.16 * x, baja: 0.28 * (1 - ve), cielo: 0.1 * ve, saluda: hola, brazo: -1, mece: 0.35 * sin(c * 2.2) * (1 - ve) + 0.3 * hola * sin(c * 5), manos: [capas([V.junta, 0.9 * (1 - hola)]), capas([V.junta, 0.9 * (1 - hola)])] }; },
      camisita: hace('gato', 'camisita'),
      // Ya lo vio, y no lo dice: se tapa la risa y, cuando el otro busca, señala para otro lado.
      guia(c, dura) {
        const { w, ve } = cucu(c, dura), rie = w < 0 ? 0 : entre(5.6, 6.3, 9.6, 10.6, w), otro = w < 0 ? 0 : entre(11, 11.8, 13.6, 14.4, w), tapa = w < 0 ? 0 : entre(15, 15.8, 20, 21, w);
        return { gira: -0.45 * ve + 0.55 * otro + 0.1 * sin(c * 0.35), baja: 0.12 * ve, cielo: 0.1 * otro, ladea: 0.06 * tapa, mece: 0.2 * sin(c * 0.6) * (1 - rie) + 0.6 * rie * sin(c * 7), manos: [capas([V.panza, max(rie, 0.7 * tapa)]), capas([V.panza, rie], [V.senala, otro], [V.boca, tapa])] };
      },
    },
  },
  // 15:00, otra vez el telar: el gato, en el carrete de arriba; ellos lo buscan detrás, a lo lejos y por el suelo.
  gato: {
    ...VALLE.RATOS.gato, fila: ['guia', 'chiquitin', 'camisita'], cruce: 'frente', llega: 'frente', desde: { prado: { directo: 'sin salida', entra: { guia: [], camisita: [[-1.8, 106.2], [3, 106.4], [9.6, 104.6], [13.4, 102.6]], chiquitin: [[8, 103.4]] } } }, entra: { camisita: [], chiquitin: [], guia: [[9.6, 103], [7, 102.4]] }, sale: { guia: [[7, 102.4], [9.6, 103]] },
    estan: { camisita: [12.9, 99.2, -2.2], chiquitin: [10.5, 101.2, 0], guia: [5.6, 100.4, 0.45] },
  },
};
delete RATOS.pesca; delete RATOS.escuela;
export const DIA = VALLE.DIA.map(([r, ...h]) => [{ pesca: 'telar', escuela: 'capitas' }[r] ?? r, ...h]);
/** Por dónde va `q` de un sitio a otro, con lo de este mapa. */
export const llegada = (de, a) => VALLE.llegada(de, a, RATOS);
export const caminoDe = (de, a, q) => VALLE.caminoEntre(RATOS, de, a, q);
