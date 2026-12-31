// Los guiones del resto del año: qué hacen los vecinos con la lluvia, cuando el precio los junta o los saca a la plaza, en la fiesta de una
// meta, en cada fecha del pueblo y a cada hora de un día cualquiera. Cada uno dice quién está, dónde, qué hace y qué se saca a la plaza.
// Lo cuenta, con sus porqués, docs/valle-3d-guiones.md.
import { alAbrigo, PUESTOS } from './quiosco.js';
import * as T from 'three';
import { suelo } from './camina.js';
import { EN_MANO, escalera, mesa, olla, pelota } from './enseres.js';
import { bota } from './pases.js';
import { alfombra, arbolito, arco, banderines, bloques, brasero, cafe, camara, carrito, chapoteo, comal, corazon, cruzDeMayo, dulces, EN_MANO_ANO as M, flores, hilo, monedon, papelillos, pastel, pinata, piscucha, pizzas, tambor, TIRAS, velitas, voladores } from './enseres-ano.js';
import { TRAS_CUENTO } from './cuentos.js';
import { canastos, chispitas, hamaca, pan, pizarra, trompos } from './enseres-dia.js';
import { TOMA as V } from './gestos.js';
import { MUELLE } from './laguna.js';
import { RECIEN } from './luces.js';
import { SUBEN } from './mundo.js';
import { PISO } from './pueblo.js';
import { regateo } from './regateo.js';
import { mezcla, paso, tabla, tope } from './util.js';
import { telescopio } from './utileria.js';

const ROJO = '#e0493c', ORO = '#ffc53a', VERDE = '#3fae6a', AZUL = '#3f7fd0', CREMA = '#fff4de', TEAL = '#1c9c9c', NARANJA = '#f58220', ROSA = '#e76aa8', MORADO = '#8a5fd0', BLANCO = '#ffffff';
/** De un turno de la app (cielo.js), el momento que se ve aquí. */
export const MOMENTO_ANO = {
  'tp-lluvia': 'lluvia', 'tp-charcos': 'charcos', 'tp-mejenga': 'mejenga', 'tp-atolada': 'atolada', 'tp-cuentos': 'cuentos', pupusas: 'pupusas', cocina: 'pupusas', misa: 'domingo', duerme: 'noche',
  'sr-ramos': 'ramos', 'sr-vuelta': 'ramos', 'ss-silencio': 'silencio', 'm10-mananitas': 'mananitas', 'm10-flores': 'mananitas', 'm10-mesa': 'almuerzo', 'm10-visita': 'mananitas',
  'ag-adorna': 'adorna', 'ag-misa': 'domingo', 'ag-almuerzo': 'almuerzo', 'ag-elotes': 'elotes', 'ag-plaza': 'baile',
  'p14-hacen': 'patria', 'p14-antorcha': 'antorcha', 'p14-farolitos': 'farolitos', 'p15-banderitas': 'patria', desfile: 'desfile', 'p15-plaza': 'patria', 'p15-guarda': 'patria',
  'n1-cuelga': 'cuelga', 'n1-plaza': 'elotes', 'n1-pinata': 'pinata', 'n1-dulces': 'dulces', 'd-flores': 'difuntos', 'd-vuelven': 'difuntos', 'd-velitas': 'velitas', 'i12-iglesia': 'domingo',
  'tp-mangos': 'mangos', 'p17-hombros': 'padre', 'vi-telescopio': 'telescopio', 'vi-boda': 'boda', 'vi-globos': 'globos', 'vi-fotografo': 'fotografo', 'vi-cine': 'cine', 'vi-paletero': 'paletero',
  // Las fechas que solo tienen escena aquí llegan ya con el nombre de su momento (app/static/fechas-3d.js).
  ...Object.fromEntries(['genesis', 'abuelos', 'cafe', 'amistad', 'lectura', 'cruz', 'pizza', 'arbol', 'maestro', 'moneda', 'cartas', 'calabiuza', 'musicos', 'aniversario', 'cumple', 'luna', 'apagon', 'heroe', 'visten', 'vistiendose', 'guardan', 'concurso', 'palmas', 'cuentos', 'playa'].map((k) => [k, k])),
};
/** Los turnos de un día cualquiera. Van después del ánimo del precio: si la semana se mueve, manda él. */
export const DIARIO = { alba: 'amanece', amanece: 'amanece', manana: 'clases', mercado: 'mercado', tortillas: 'sombra', salida: 'sombra', siesta: 'siesta', tarde: 'trompo', vuelta: 'trompo', fresca: 'fresca' };
/** (612) Con quién comparte la plaza el animal que marca la hora: su orilla queda libre mientras los vecinos hacen lo de todos los días. En una fiesta, con lluvia o en Semana Santa no baja. */
const COMPARTE = { amanece: 'gallo', primercafe: 'gallo', martillo: 'zanates', torres: 'zanates', siesta: 'garrobo', pupusas: 'zanates', cocina: 'zanates', trompo: 'zanates', noche: 'tecolote', abrepuertas: 'gallo', siestareal: 'garrobo', comal: 'zanates', malabares: 'zanates', vuelo: 'zanates' };
export const cabeAnimal = (momento, cual) => !momento || momento === 'sombra' || COMPARTE[momento] === cual;
/** La época también se ve en lo que cuelga de los faroles. */
// (787) Al girar se encuentran las dos parejas de manos. En el abrazo ella lo rodea por la cintura
// y él por la espalda, a dos alturas distintas. Las posturas de las demás parejas no cambian.
const VALS = [
  { gira: { ...V.pareja, en: [25, 47, 23.6] }, manos: [{ ...V.cruza, en: [-17, 37, 26] }, { ...V.rodea, en: [39, 22, -12], polo: [31, 18, -19] }] },
  { gira: { ...V.pareja, en: [24, 45, 22.8] }, manos: [{ ...V.rodea, en: [40, 46, -17], polo: [34, 43, -19] }, { ...V.cruza, en: [-17, 36, 26] }] },
];

const COLOR = { amor: [ROJO, ROSA, '#ffd9e4'], boda: [BLANCO, '#ffd9e4'], aniversario: ['#d8345a', '#fff0e4', ORO], agosto: [NARANJA, TEAL, ORO, ROSA, VERDE, MORADO], patria: [AZUL, BLANCO], nino: [ROJO, ORO, TEAL, ROSA], meta: [NARANJA, ORO, CREMA] };
const ciclo = (t, c) => { const k = Math.floor(t / c); return [t - k * c, k]; };
const entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u)), { sin, cos, max, min, floor } = Math;

/** @param {any} c las manos del motor (momentos.js): `pieza`, `lleva`, `brinda`… */
export function delAnio({ bajoElParaguas, enRonda, pieza, lleva, farolito, copas, mano, brinda, canta, pasa, barre, cosas, de, RUTA, LARGO, DE_NOCHE, MESA, puertaDeLaIglesia, extra }) {
  let garrote;
  // El codo por fuera del chaleco deja libre también el cabo del palo mientras tantea.
  const tantea = { ...V.garroteA, en: [28, 52, 34] };
  const blanco = new T.Vector3(), eje = new T.Vector3(), sentido = new T.Vector3(), inv = new T.Matrix4();
  const sinGiro = new T.Quaternion();
  const paraguas = (q, a, b, lado = 1) => lleva(q, 'paraguas', lado, M.paraguas(a, b), V.parasol);
  const adorna = (k) => pieza(`banderines ${k}`, () => banderines(COLOR[k], TIRAS, { picado: k === 'agosto', corazon: k === 'amor' }), 0, 0, 0);
  /** (857) Donde toca el músico cuando hay banderines: dos pasos delante de su sitio de siempre, que ahí la cuerda le cruza el sombrero. */
  const BAJO_LA_CUERDA = [-51.6, 102.9, 0.4, (t) => ({ toca: 1, mece: sin(t * 2.6) })];
  /** Por donde pasa un desfile, el globero se hace a un lado y saluda desde ahí. */
  const ORILLADO = [-21.4, 102.6, -0.45, (t) => ({ saluda: entre(ciclo(t, 7)[0], 1, 1.6, 4, 4.6), brazo: -1 }), { suyo: true }];
  const musica = [-41.6, 101.2, 0.35, (t) => ({ toca: 1, mece: sin(t * 2.6) })];
  const quieto = (mas = {}) => (t) => ({ mece: 0.25 * sin(t * 0.9), ...mas });
  /** Dos que bailan: giran agarrados, con un paso y un brinquito. */
  const baila = (x, z, lado, fase = 0) => (t, s) => {
    const a = t * 0.74 + 1.3 * sin(t * 0.13 + fase) + fase, r = 1.16; // unas vueltas más despacio que otras, sin dar tirones
    s.obj.position.set(x + sin(a) * r * lado, PISO, z + cos(a) * r * 0.9 * lado);
    s.obj.rotation.y = a + (lado > 0 ? Math.PI : 0);
    return { anda: 0.42, zanco: a * 1.05, manos: [V.pareja, V.pareja], mece: sin(t * 3.4) * 0.9, propio: true };
  };
  /** Da la vuelta a la plaza en fila: `i`, su lugar; `v`, a qué paso; `sep`, cuánto deja delante. */
  const enFila = (i, v = 1.35, sep = 2.3, zancada = 1.95, R = RUTA, L = LARGO) => (t, s) => {
    const d = (((t * v - i * sep) % L) + L) % L, p = R.getPointAt(d / L), q = R.getTangentAt(d / L);
    s.obj.position.set(p.x, PISO, p.z);
    s.obj.rotation.y = Math.atan2(q.x, q.z);
    return { anda: 1, zanco: (t * v - i * sep) / zancada }; // sin volver a cero al cerrar la vuelta: si no, cambia de pie de golpe
  };
  const redobla = (t) => { const u = t * 5.4; return [[V.palillo, V.redoble, 0.5 + 0.5 * sin(u)], [V.palillo, V.redoble, 0.5 - 0.5 * sin(u)]]; };
  const conTambor = (q) => { const o = de[q].tambor ??= tambor(); if (!o.parent) de[q].obj.add(o); return prestado(`tambor ${q}`, o); };
  /** Algo que no vive en la plaza ni en una mano: se enseña y se guarda como lo demás. */
  const prestado = (k, o) => { if (!cosas.has(k)) cosas.set(k, o); return o; };
  const aplaude = (fase = 0) => (t) => ({ manos: [[V.junta, V.abre, 0.24 + 0.24 * sin(t * 7.2 + fase)], [V.junta, V.abre, 0.24 + 0.24 * sin(t * 7.2 + fase)]], mece: 0.6 * sin(t * 3.6 + fase), propio: true });

  // ── Las piscuchas: el hilo sale de la mano y la cola va detrás ──
  const HX = -34.4, HZ = 103.6, HY = 2.65; // la hamaca; (656) antes colgaba de 3.3 y le tapaba media cara a la abuela
  const VUELA = { osezna: [-24.5, 15.6, 92, 0], osezno: [-45.5, 18.2, 90, 2.4] }, A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), X = new T.Vector3(1, 0, 0), EJES = new T.Matrix4(), GIRO = new T.Quaternion();
  const vuela = (q, t) => {
    const [x, y, z, f] = VUELA[q], o = cosas.get(`piscucha ${q}`), h = cosas.get(`hilo ${q}`), X = x + 2.6 * sin(t * 0.43 + f) + 0.8 * sin(t * 1.13 + f), Yy = y + 1.3 * sin(t * 0.61 + f * 2) + 0.35 * sin(t * 1.9), g = 0.32 * cos(t * 0.43 + f) + 0.10 * sin(t * 2.3 + f);
    o.position.set(X, Yy, z);
    o.rotation.set(-0.32, 0.2 * sin(t * 0.5 + f), -g);
    o.scale.setScalar(1.35);
    o.userData.cola.children.forEach((l, i) => { l.position.set(0.17 * (i + 1) * sin(t * 2.4 - i * 0.7 + f) + g * i * 0.12, -0.34 * (i + 1), 0.1 * cos(t * 2 - i)); l.rotation.z = 0.5 * sin(t * 2.4 - i * 0.7 + f); });
    lleva(q, 'carrete', 1, M.carrete, V.hilo).children[0].userData.punta.getWorldPosition(A);
    h.userData.tiende(A, B.set(X, Yy, z));
  };
  const piscuchas = (...qs) => qs.flatMap((q, i) => [pieza(`piscucha ${q}`, () => piscucha(...[[ROJO, ORO], [TEAL, CREMA]][i])), prestado(`hilo ${q}`, hiloDe(q)), lleva(q, 'carrete', 1, M.carrete, V.hilo)]);
  const hiloDe = (q) => { if (!cosas.has(`hilo ${q}`)) { const h = hilo(); extra(h); return h; } return cosas.get(`hilo ${q}`); };
  /** Tira del hilo, mira arriba y da un pasito atrás de vez en cuando. */
  const suelta = (x, z, ry, f) => (t, s) => {
    const [u] = ciclo(t + f, 9), k = entre(u, 5.4, 5.9, 7, 7.8), tira = 0.5 + 0.5 * sin(t * 2.1 + f);
    s.obj.position.set(x + 0.5 * k, PISO, z + 0.7 * k);
    s.obj.rotation.y = ry;
    return { manos: [V.abre, [V.hilo, V.brindis, 0.42 * tira]], cielo: 0.75, anda: k > 0.05 && k < 0.95 ? 0.6 : 0, zanco: t * 1.2, mece: 0.4 * sin(t * 1.1 + f), brinca: u < 0.6 ? u / 0.6 : 0 };
  };

  // ── Los charcos: carrerita, salto adentro y tres brincos ──
  let agua = null;
  const CHARCO = { osezna: [-30.6, 107.2, 1, 0], osezno: [-38.6, 105.8, -1, 4.1] };
  const chapotea = (q, i) => {
    const [x, z, l, f] = CHARCO[q], VA = 8.2, CARRERA = 3.3, SALTA = 1.9;
    return (t, s) => {
      // Corre de lado, salta adentro, tres brincos de frente, y vuelve andando a tomar impulso.
      const [u] = ciclo(t + f, VA), va = paso(0.7, SALTA + 0.45, u), sale = paso(5.6, 7.5, u), k = va - sale, salto = u > SALTA && u < SALTA + 0.6 ? (u - SALTA) / 0.6 : 0, b = u > 2.75 && u < 5 ? ((u - 2.75) % 0.75) / 0.75 : 0;
      const corre = entre(u, 0.7, 1.05, SALTA - 0.2, SALTA + 0.05), vuelve = entre(u, 5.6, 6, 7, 7.45);
      s.obj.position.set(x - l * CARRERA * (1 - k), PISO, z + 0.2 * (1 - k));
      s.obj.rotation.y = l * (0.14 + 1.2 * entre(u, 0.3, 1, SALTA + 0.1, SALTA + 0.75) - 1.5 * entre(u, 5, 5.8, 7.1, 7.9));
      const cae = u >= SALTA + 0.6 && u < 2.75 ? u - SALTA - 0.6 : u >= 2.75 && u < 5.7 ? (u - 2.75) % 0.75 : 9;
      agua?.userData.salta(i, x, z + 0.3, cae);
      return { anda: max(corre, vuelve), zanco: 3 * k, brinca: salto || b, saluda: entre(u, 2.4, 2.9, 4.7, 5.3), brazo: 0, propio: true };
    };
  };

  // ── La fiesta de una meta ──
  let fuerza = null, meta = '';
  const DURA = { campamento: 24, millon: 24, principal: 12, halving: 12, intermedia: 6 };
  /** En qué va la fiesta: [salen, rueda, brazos arriba, chocolate], cada una de 0 a 1. */
  const fases = (t) => {
    const D = DURA[meta] ?? 12, [r, a, c] = D === 24 ? [4.6, 10, 16] : D === 12 ? [2.5, 5.5, 99] : [99, 1.2, 99];
    return [1 - paso(r - 0.4, r + 0.5, t), entre(t, r - 0.2, r + 0.8, a - 0.5, a + 0.2), entre(t, a - 0.2, a + 0.4, c - 0.5, c + 0.4), paso(c - 0.2, c + 0.8, t)];
  };
  const CORRO = ['abuela', 'panadera', 'cartero', 'maestra', 'globero', 'osezna', 'osezno'], CENTRO = [-33.6, 104.9];
  const FILAS = { abuela: [-42.0, 102.8, 0.24], panadera: [-39.5, 101.9, 0.16], cartero: [-36.6, 101.4, 0.08], maestra: [-30.8, 101.5, -0.06], globero: [-27.4, 102.4, -0.18], osezna: [-35.6, 105.6, 0.08], osezno: [-31.6, 105.6, -0.08] };
  // (655) Del lugar de la fila al de la rueda se va por lo corto y sin cruzarse con nadie: la rueda se reparte en el orden en que ya están. Gira
  // hacia un lado, se para y vuelve, como las rondas de verdad, y cada quien acaba junto a su sitio de la fila.
  const EN_RUEDA = ['osezno', 'globero', 'maestra', 'cartero', 'panadera', 'abuela', 'osezna'], ANCHA = [6.2, 3.6];
  const tiempos = () => { const D = DURA[meta] ?? 12, [r, a] = D === 24 ? [4.6, 10] : D === 12 ? [2.5, 5.5] : [99, 99]; return { r, a, c: D === 24 ? 16 : 99 }; };
  /** Dónde está alguien de la rueda en el segundo `t`: [x, z, cuánto está en la rueda, su ángulo, hacia dónde va girando (de 1 a -1)]. */
  const vaEnRueda = (q, t) => {
    const { r, a } = tiempos(), k = entre(t, r - 0.9, r + 1.1, a - 1.1, a + 0.9), dura = a - r - 0.8, u = tope((t - r - 0.2) / dura), g = 0.63 + EN_RUEDA.indexOf(q) * 0.8976 + ((0.55 * dura) / Math.PI) * (0.5 - 0.5 * cos(2 * Math.PI * u));
    return [mezcla(FILAS[q][0], CENTRO[0] + sin(g) * ANCHA[0], k), mezcla(FILAS[q][1], CENTRO[1] + cos(g) * ANCHA[1], k), k, g, sin(2 * Math.PI * u)];
  };
  // Los pasos van con lo que se anda: se suma el camino una vez por fiesta, cada décima.
  const CAMINO = new Map(), PASO = 0.1;
  const camina = (q, donde, t) => {
    const { r, a } = tiempos(), t0 = r - 1.5, n = Math.ceil((a + 1.6 - t0) / PASO), k = `${q} ${meta}`;
    if (r > 90) return [0, 0];
    if (!CAMINO.has(k)) { let [x, z] = donde(t0), suma = 0; CAMINO.set(k, Array.from({ length: n + 1 }, (_, i) => { const p = donde(t0 + i * PASO); suma += Math.hypot(p[0] - x, p[1] - z); [x, z] = p; return suma; })); }
    const l = CAMINO.get(k), w = tope((t - t0) / (n * PASO)) * n, i = min(n - 1, Math.floor(w)), v = (y) => (l[min(n, max(0, y) + 1)] - l[max(0, min(n, y))]) / PASO;
    return [mezcla(l[i], l[i + 1], w - i), paso(0.15, 1.3, mezcla(v(i - 1), v(i), w - i))];
  };
  /** Brincos enteros mientras dura `[de, a]`: nadie empieza ni acaba en el aire. */
  const brincos = (t, f, de1, a) => { const p = t * 1.65 + f, n = Math.floor(p); return (n - f) / 1.65 >= de1 && (n + 1 - f) / 1.65 <= a ? p - n : 0; };
  const festeja = (q) => (t, s) => {
    const i = CORRO.indexOf(q), { r, a, c } = tiempos(), [sale, , sube, tibio] = fases(t), [x, z, k, g, va] = vaEnRueda(q, t), fr = FILAS[q][2], [anduvo, anda] = camina(q, (w) => vaEnRueda(q, w), t);
    s.obj.position.set(x, PISO, z);
    // En la rueda miran al centro, un poco hacia donde caminan. La vuelta se da siempre por el mismo lado, sin pasar de golpe de un giro al contrario.
    const al = Math.atan2(CENTRO[0] - x, CENTRO[1] - z), recto = g + Math.PI, hacia = k > 0.5 ? recto + ((((al - recto) % 6.2832) + 9.4248) % 6.2832) - 3.1416 : recto, otra = 6.2832 * Math.round((0.63 + EN_RUEDA.indexOf(q) * 0.8976 + Math.PI - fr) / 6.2832);
    s.obj.rotation.y = fr + (recto - otra + (hacia - recto) * paso(0.5, 1, k) + 0.45 * va - fr) * k;
    const alto = r > 90 ? sube : entre(t, a + 0.6, a + 1.2, c - 0.5, c + 0.4), alza = max(alto, sale * (1 - paso(r - 1.8, r - 0.6, t)) * entre(ciclo(t + i * 0.45, 3.2)[0], 0.2, 0.6, 1.9, 2.4)), abre = paso(0.35, 0.95, k), copa = tibio * (0.5 + 0.5 * sin(t * 1.1 + i)), f = i * 0.29;
    return {
      anda, zanco: anduvo / (1.95 * s.crecio), manos: [{ capas: [[V.abre, abre]] }, { capas: [[V.abre, abre], [[V.vaso, V.brindis, copa * 0.8], i < 5 ? tibio : 0]] }], saluda: alza, brazo: 0, cielo: 0.55 * alto + 0.2 * sale * (1 - k) + 0.35 * copa,
      brinca: brincos(t, f, r > 90 ? 1.4 : a + 0.9, c - 0.3) || (i % 2 ? brincos(t, f, 0.5, r > 90 ? 1.4 : r - 0.9) : 0), mece: 0.5 * sin(t * 2.4 + i) * (1 - 0.5 * anda), propio: true,
    };
  };
  // El músico tiene su hueco en la fila, entre el cartero y la maestra; al centro solo va mientras dura la rueda. Así no le tapa la cara a nadie.
  const DEL_MUSICO = [-33.7, 101.2, 0.02], vaAlMedio = (t) => { const { r, a } = tiempos(); return [DEL_MUSICO[0], mezcla(DEL_MUSICO[1], CENTRO[1] - 0.3, entre(t, r - 1.4, r + 0.6, a - 0.5, a + 1.5))]; };
  const tocaEnMedio = (t, s) => {
    const [x, z] = vaAlMedio(t), [anduvo, anda] = camina('musico', vaAlMedio, t), { a } = tiempos();
    s.obj.position.set(x, PISO, z);
    return { toca: 1, anda: 0.8 * anda, zanco: (t > a - 1 ? -1 : 1) * anduvo / 1.95, mece: sin(t * 3) * (1 - 0.7 * anda), propio: true }; // vuelve de espaldas, sin dejar de tocarles
  };

  return {
    // ─────────────────────────────── El tiempo ───────────────────────────────
    lluvia: () => ({
      fuera: ['musico'],
      estan: {
        // La abuela tapa a la osezna con su paraguas, y el osezno mira llover desde el kiosco.
        osezna: [-35.0, 103.7, 0.05, (t, s) => { s.obj.position.x = -35.75 + 0.75 * s.crecio; return bajoElParaguas(t); }], // (570) crece: se arrima según su talla; (656) y con el palo en medio, sin tocarlo
        osezno: [...PUESTOS.osezno, (t) => ({ manos: [null, [V.abre, V.senala, 0.25 + 0.2 * sin(t * 1.6)]], cielo: 0.35, mece: 0.4 * sin(t * 1.1 + 1) }), { ...alAbrigo(PISO, 'osezno') }],
        abuela: [-37.5, 103.5, 0.3, (t) => ({ manos: mano(V.parasol), mece: 0.3 * sin(t * 1.1), gira: 0.2 * sin(t * 0.5) })],
        maestra: [-40.3, 100.4, 0.1, (t) => ({ manos: [null, V.parasol], mece: 0.3 * sin(t * 1.1 + 2), baja: 0.1 })],
        cartero: [-30.3, 102.7, 0.1, (t) => ({ manos: mano(V.parasol), mece: 0.3 * sin(t * 1.2), gira: 0.35 * sin(t * 0.4) })],
        panadera: [-34.0, 96.3, 0.04, (t) => ({ mece: 0.3 * sin(t * 0.8), cielo: 0.3 * max(0, sin(t * 0.4)) }), { suyo: true }],
        globero: [-22.2, 102.6, 0.05, (t) => ({ manos: mano(V.parasol), cielo: 0.5 * entre(ciclo(t, 11)[0], 3, 4, 7, 8), mece: 0.3 * sin(t) })],
        pescador: [MUELLE.x, MUELLE.z, -0.35, () => ({ manos: [V.parasol, null] }), { casa: true, suyo: true }],
      },
      lleva: () => [paraguas('abuela', MORADO, '#f3e6ff'), paraguas('maestra', TEAL, CREMA), paraguas('cartero', ORO, '#ffe9ad'), paraguas('globero', ROJO, CREMA), paraguas('pescador', '#2f6fb0', '#8fc3ea', 0)],
    }),
    charcos: () => ({
      estan: {
        osezna: [0, 0, 0, chapotea('osezna', 0)], osezno: [0, 0, 0, chapotea('osezno', 1)],
        // Dos señalan el arcoíris; los demás salen a verlo.
        maestra: [-22.9, 105.4, 2.75, (t) => ({ manos: [[V.junta, V.senala, entre(ciclo(t, 9)[0], 0.8, 1.6, 6, 7)], null], cielo: 0.55, mece: 0.25 * sin(t) })],
        abuela: [-26.2, 104.9, -2.8, (t) => ({ manos: [V.junta, V.junta], cielo: 0.55, mece: 0.25 * sin(t + 1) })],
        cartero: [-34.2, 100.6, 0.1, aplaude(0)], panadera: [-37.6, 100.8, 0.2, aplaude(1.4)], globero: [-30.6, 101.0, -0.05, (t) => ({ saluda: entre(ciclo(t, 9)[0], 2, 2.6, 5, 5.6), brazo: -1, cielo: 0.3 }), { suyo: true }],
      },
      saca: () => { agua ??= chapoteo(); extra(agua); return [prestado('agua', agua)]; },
    }),

    // ─────────────────────────────── El precio, a su ritmo ───────────────────────────────
    // Si la semana va hacia abajo, se juntan al calor; si va hacia arriba, salen a la plaza. Nunca se ve peor un valle que el otro.
    fresco: () => ({
      luz: [-34, 2.2, 104.4, 6],
      estan: { abuela: [-36.7, 103.2, 0.75, (t) => ({ manos: mano([V.vaso, V.vela, 0.35 + 0.35 * sin(t * 0.7)]), baja: 0.12, mece: 0.25 * sin(t * 0.9) })], panadera: [-34.1, 101.6, 0.04, (t) => ({ manos: [V.calienta, V.calienta], baja: 0.2, mece: 0.3 * sin(t * 1.1) })], cartero: [-31.4, 103.3, -0.8, (t) => ({ manos: mano([V.vaso, V.vela, 0.35 - 0.35 * sin(t * 0.6)]), mece: 0.3 * sin(t * 0.8 + 1), gira: 0.15 * sin(t * 0.4) })] },
      saca: () => [pieza('brasero', brasero, -34, PISO, 104.4)],
      lleva: () => copas('abuela', 'cartero'),
    }),
    abrigo: () => ({
      luz: [-34, 2.6, 104.4, 8],
      estan: {
        abuela: [-38.7, 103.4, 1.0, (t) => ({ manos: mano([V.vaso, V.vela, 0.35 + 0.35 * sin(t * 0.7)]), baja: 0.12, mece: 0.25 * sin(t * 0.9) })], maestra: [-36.4, 101.0, 0.35, (t) => ({ manos: [V.libroA, V.libroB], baja: 0.12 + 0.12 * sin(t * 0.5), gira: 0.2 * sin(t * 0.7), mece: 0.2 * sin(t) })],
        panadera: [-32.8, 100.9, -0.2, (t) => ({ manos: [V.calienta, V.calienta], baja: 0.2, mece: 0.3 * sin(t * 1.1) })], cartero: [-29.4, 103.0, -0.95, (t) => ({ manos: mano([V.vaso, V.vela, 0.35 - 0.35 * sin(t * 0.6)]), mece: 0.3 * sin(t * 0.8 + 1) })],
        osezna: [-36.5, 106.5, 1.15, (t) => ({ manos: [V.calienta, V.calienta], mece: 0.4 * sin(t * 1.2), cielo: 0.15 })], osezno: [-31.3, 106.6, -1.1, (t) => ({ manos: [V.calienta, V.calienta], mece: 0.4 * sin(t * 1.2 + 2), cielo: 0.15 })],
        globero: [-26.6, 100.6, -0.7, (t) => ({ manos: mano([V.vaso, V.vela, 0.3 + 0.3 * sin(t * 0.8 + 2)]), mece: 0.3 * sin(t) })], musico: [-42.6, 101.4, 0.65, (t) => ({ toca: 1, mece: 0.7 * sin(t * 1.6) })],
      },
      saca: () => [pieza('brasero', brasero, -34, PISO, 104.4)],
      lleva: () => [...copas('abuela', 'cartero', 'globero'), lleva('maestra', 'libro', 1, M.libro, V.libroB)],
    }),
    aire: () => ({
      estan: { osezna: [0, 0, 0, suelta(-25.6, 108.2, 2.55, 0)], osezno: [0, 0, 0, suelta(-41.4, 108.8, 3.45, 3.4)], maestra: [0, 0, 0, enPareja(1)], cartero: [0, 0, 0, enPareja(-1)] },
      saca: () => piscuchas('osezna', 'osezno'),
      remata: (_u, t) => { vuela('osezna', t); vuela('osezno', t); },
    }),
    plaza: () => ({
      estan: {
        osezna: [0, 0, 0, suelta(-26.4, 108.6, 2.5, 0)], osezno: [0, 0, 0, suelta(-41.2, 109.4, 3.55, 3.4)], musico: [-39.8, 101.2, 0.3, musica[3]],
        maestra: [0, 0, 0, baila(-34.2, 104.6, 1)], cartero: [0, 0, 0, baila(-34.2, 104.6, -1)], globero: [-27.6, 102.4, -0.35, (t) => ({ mece: 0.8 * sin(t * 2.6) }), { suyo: true }], abuela: [-37.3, 100.3, 0.15, aplaude(0)], panadera: [-30.8, 100.9, -0.1, aplaude(0.9)],
      },
      saca: () => piscuchas('osezna', 'osezno'),
      remata: (_u, t) => { vuela('osezna', t); vuela('osezno', t); },
    }),

    // ─────────────────────────────── La meta ───────────────────────────────
    // Anuncio con campana, rueda alrededor de la música, brazos arriba con cohetes y papelillos, y chocolate.
    meta: (cual, cocina) => {
      meta = cual || 'principal';
      fuerza ??= { value: 0 };
      let u = 0;
      const grande = (DURA[meta] ?? 12) > 6;
      return {
        // (789) Ya hay una olla servida. La campana, los cohetes y los papelillos acompañan la cena.
        ...(cocina && { cocina, remata: cocina.remata, guarda: cocina.guarda, aparta: cocina.aparta }),
        luz: [-34, 5, 104, 13], campana: () => (u < 5 ? 1 : 0), cohetes: () => (grande ? fases(u)[2] : 0),
        estan: cocina?.estan ?? { ...Object.fromEntries(CORRO.map((q) => [q, [FILAS[q][0], FILAS[q][1], FILAS[q][2], festeja(q)]])), musico: [...DEL_MUSICO, tocaEnMedio], pescador: [-22.8, 103.6, -0.4, (t) => ({ manos: redobla(t), mece: 0.5 * sin(t * 2.7), propio: true })] },
        saca: () => [adorna('meta'), pieza('papelillos', () => papelillos(fuerza), 0, 0, 0), pieza('voladores', () => voladores(7), 0, 0, 0), ...(cocina ? cocina.saca() : [conTambor('pescador')])],
        lleva: cocina?.lleva ?? (() => copas('abuela', 'panadera', 'cartero', 'maestra', 'globero')),
        mueve(t) {
          u = t;
          const [sale, , arriba, tibio] = fases(t), v = cosas.get('voladores'), n = grande ? (DURA[meta] === 24 ? 7 : 3) : 1, desde = grande ? (DURA[meta] === 24 ? 5 : 2.5) : 1.5, dura = grande ? 15 : 4.5;
          fuerza.value = max(arriba, sale * 0.25) * (grande ? 1 : 0.4);
          for (let i = 0; i < 7; i++) {
            const k = i < n ? (t - desde - i * 0.9) / dura : -1, w = tope(k);
            v.userData.sube(i, ...SUBEN(i, w, t), k > 0 ? paso(0, 0.06, w) * (1 - paso(0.86, 1, w)) : 0);
          }
          // Las tazas aparecen con el chocolate, nunca sobre un tazón de sopa.
          if (cocina) return;
          for (const q of ['abuela', 'panadera', 'cartero', 'maestra', 'globero']) lleva(q, 'copa', 1, EN_MANO.copa, V.vaso).visible = tibio > 0.3;
        },
      };
    },

    // ─────────────────────────────── Las fechas del pueblo ───────────────────────────────
    domingo: () => ({
      luz: [-51.2, 3.6, 99.6, 8], campana: () => 0.7,
      estan: {
        abuela: [-56.2, 98.6, 0.8, canta([V.junta, V.junta], 1)], osezna: [-53.7, 97.5, 0.45, canta([V.junta, V.junta], 0.4)], osezno: [-50.0, 97.6, -0.45, canta([V.junta, V.junta], 1.4)], maestra: [-46.35, 100.0, -0.95, canta([V.junta, V.junta], 4)],
        cartero: [-40.2, 102.9, -1.3, canta([V.junta, V.junta], 5)], musico: [-37.1, 101.8, -0.9, (t) => ({ toca: 1, mece: sin(t * 1.5) })],
      },
      saca: () => [puertaDeLaIglesia()],
    }),
    ramos: () => ({
      luz: [-51.2, 3.6, 99.6, 8], campana: () => 0.7,
      estan: {
        abuela: [-55.8, 99.0, 0.7, canta([null, V.vara], 1)], osezna: [-53.6, 97.6, 0.4, canta([null, V.vara], 0.4)], osezno: [-49.6, 97.7, -0.3, canta([null, V.vara], 1.4)], maestra: [-46.35, 100.0, -0.75, canta([null, V.vara], 4)],
        panadera: [-41.6, 101.6, -0.9, canta([null, V.vara], 2)], cartero: [-38.4, 103.4, -1.0, canta([null, V.vara], 5)], globero: [-34.8, 102.2, -1.0, canta([null, V.vara], 6)], musico: [-31.4, 104.0, -1.0, (t) => ({ toca: 1, mece: sin(t * 1.5) })],
      },
      saca: () => [puertaDeLaIglesia()],
      lleva: () => ['abuela', 'osezna', 'osezno', 'maestra', 'panadera', 'cartero', 'globero'].map((q) => lleva(q, 'palma', 1, M.palma, V.vara)),
    }),
    // Jueves y Viernes Santo: la alfombra de aserrín y pocos vecinos, quietos. Ni campana, ni juego, ni música.
    silencio: () => ({
      fuera: ['musico', 'globero', 'osezno'],
      estan: { abuela: [-41.4, 101.5, 0.35, canta([V.junta, V.junta], 1)], osezna: [-39.3, 101.3, 0.2, canta([V.junta, V.junta], 0.4)], maestra: [-33.4, 101.0, -0.1, canta([V.junta, V.junta], 4)], panadera: [-30.0, 101.2, -0.25, canta([V.junta, V.junta], 2)], cartero: [-26.6, 102.2, -0.6, canta([V.junta, V.junta], 5)] },
      saca: () => [pieza('alfombra', alfombra, -34.8, PISO + 0.05, 105.6, 0.03), pieza('flores del santo', () => flores([[-42.2, 104.3, 0.9, BLANCO, MORADO], [-42.4, 107.2, 0.9, MORADO, BLANCO], [-27.4, 104.1, 0.9, BLANCO, MORADO], [-27.2, 107.0, 0.9, MORADO, BLANCO]]), 0, PISO, 0)],
    }),
    mananitas: () => ({
      estan: {
        abuela: [-33.4, 97.7, 0.02, (t) => ({ manos: [[V.junta, V.abre, entre(ciclo(t, 8)[0], 1, 1.8, 4, 5)], [V.junta, V.abre, entre(ciclo(t, 8)[0], 1, 1.8, 4, 5)]], mece: 0.5 * sin(t * 2.6) })], musico: [-38.1, 101.4, 0.55, musica[3]],
        osezna: [-35.0, 102.0, 0.35, (t) => ({ manos: [null, [V.caja, V.brindis, 0.3 * entre(ciclo(t, 6)[0], 1, 1.6, 3.4, 4)]], mece: 0.6 * sin(t * 2.6) })], osezno: [-31.8, 102.0, -0.35, (t) => ({ manos: [null, [V.caja, V.brindis, 0.3 * entre(ciclo(t + 2, 6)[0], 1, 1.6, 3.4, 4)]], mece: 0.6 * sin(t * 2.6 + 1) })],
        maestra: [-28.5, 101.6, -0.5, (t) => ({ manos: [null, V.caja], mece: 0.4 * sin(t * 2.6) })], cartero: [-23.9, 102.8, -0.6, aplaude(0)], panadera: [-30.2, 99.6, -0.3, aplaude(1)],
      },
      saca: () => [pieza('flores de mayo', () => flores([[-35.6, 98.0, 0.85, ROSA, BLANCO], [-31.2, 97.9, 0.85, ORO, ROSA]]), 0, PISO, 0)],
      lleva: () => [lleva('osezna', 'ramo rosa', 1, M.ramo(ROSA, BLANCO), V.caja), lleva('osezno', 'ramo oro', 1, M.ramo(ORO, ROJO), V.caja), lleva('maestra', 'ramo lila', 1, M.ramo(MORADO, BLANCO, ROSA), V.caja)],
    }),
    almuerzo: () => ({
      estan: {
        abuela: [-37.6, 103.0, 0.12, brinda(0.5)], panadera: [-35.5, 102.8, 0.05, brinda(0.2)], cartero: [-33.4, 102.8, -0.05, brinda(0)], maestra: [-31.4, 103.0, -0.14, brinda(0.35)], globero: [-40.3, 103.8, 0.85, brinda(0.7)], musico: [-42.5, 102.4, 0.4, musica[3]],
        osezna: [-38.4, 107.8, 1.13, (t) => pasa(t, 0)], osezno: [-30.4, 108.0, -1.13, (t) => pasa(t, 1)],
      },
      saca: () => [pieza('mesa de siempre', () => mesa(false), MESA[0], PISO, MESA[1]), pieza('pelota', pelota)],
      lleva: () => copas('abuela', 'panadera', 'cartero', 'maestra', 'globero'),
      remata: (t) => bota(t, cosas, de, PISO),
    }),
    // (857) La escalera, medio metro a la izquierda del toldo de la tienda: con ella en -30.8 le entraba en el pantalón. Y la panadera con ella (859), que si no se la tapa. El músico, entre la cuerda y la vuelta del osezno con su rehilete.
    adorna: () => ({
      estan: { cartero: [-31.3, 98.6, 2.6, (t) => ({ manos: [[V.brindis, V.senala, 0.5 + 0.5 * sin(t * 0.9)], V.senala], cielo: 0.7 }), { y: PISO + 1.6 }], panadera: [-35.1, 100.8, 0.2, barre], osezna: [-28.2, 102.4, 2.6, (t) => ({ manos: [V.caja, V.caja], cielo: 0.6, mece: 0.4 * sin(t * 1.3) })], musico: [-52.7, 104.1, ...BAJO_LA_CUERDA.slice(2)] },
      saca: () => [adorna('agosto'), pieza('escalera', () => escalera(1.6), -31.3, PISO, 98.6, -0.1)],
      lleva: () => [lleva('panadera', 'escoba', 1, EN_MANO.escoba, V.escobaA), lleva('osezna', 'caja', 1, () => EN_MANO.caja('#c08a52', '#e8d3a8'), V.caja)],
    }),
    elotes: () => ({
      estan: { osezna: [-35.8, 105.2, 0.3, come(0)], osezno: [-32.6, 105.4, -0.25, come(2)], maestra: [-29.2, 103.0, -0.3, come(4)], globero: [-25.4, 102.0, -0.25, (t) => ({ mece: 0.6 * sin(t * 1.8) }), { suyo: true }], musico: [-43.4, 101.7, 0.45, musica[3]], cartero: [-33.4, 101.8, -0.05, come(3)], panadera: [-36.2, 100.9, 0.12, (t) => ({ manos: [null, [V.vaso, V.brindis, entre(ciclo(t, 6)[0], 1, 1.8, 3.6, 4.4)]], mece: 0.4 * sin(t * 1.5) })] },
      saca: () => [adorna('agosto')],
      lleva: () => ['osezna', 'osezno', 'maestra', 'panadera', 'cartero'].map((q) => lleva(q, 'elote', 1, M.elote, V.vaso)),
    }),
    baile: () => ({
      luz: [-34, 4.6, 104, 13],
      estan: {
        maestra: [0, 0, 0, baila(-36.6, 104.4, 1)], cartero: [0, 0, 0, baila(-36.6, 104.4, -1)], panadera: [0, 0, 0, baila(-30.6, 105.2, 1, 2)], pescador: [0, 0, 0, baila(-30.6, 105.2, -1, 2)],
        musico: [-41.4, 101.0, 0.4, musica[3]], abuela: [-34.2, 99.6, 0, aplaude(0)], osezna: [-25.6, 106.4, -0.3, come(0)], osezno: [-41.6, 107.4, 0.35, come(2)], globero: [-26.0, 101.8, -0.25, (t) => ({ mece: 0.8 * sin(t * 2.6) }), { suyo: true }],
      },
      saca: () => [adorna('agosto')],
      lleva: () => ['osezna', 'osezno'].map((q) => lleva(q, 'elote', 1, M.elote, V.vaso)),
    }),
    patria: () => ({
      estan: { osezna: [-34.9, 104.8, 0.2, ondea(0)], osezno: [-31.2, 104.9, -0.2, ondea(1.5)], maestra: [-29.4, 102.2, -0.3, ondea(3)], abuela: [-39.4, 101.4, 0.3, ondea(4)], panadera: [-36.6, 101.2, 0.15, aplaude(2)], cartero: [-33.0, 101.6, 0, aplaude(1)],
        musico: BAJO_LA_CUERDA },
      saca: () => [adorna('patria')],
      lleva: () => ['osezna', 'osezno', 'maestra', 'abuela'].map((q) => lleva(q, 'banderita', 1, M.banderita(), V.vara)),
    }),
    farolitos: () => ({
      luz: [-34, 3.4, 104, 9],
      estan: { maestra: [0, 0, 0, conBandera(enFila(0, 1.1, 2.5))], osezna: [0, 0, 0, conBandera(enFila(1.2, 1.1, 2.5, 1.4))], osezno: [0, 0, 0, conBandera(enFila(2.3, 1.1, 2.5, 1.4))], cartero: [0, 0, 0, conBandera(enFila(3.55, 1.1, 2.5))], panadera: [0, 0, 0, conBandera(enFila(4.9, 1.1, 2.5))], abuela: [-33.6, 97.9, 0.02, canta([V.junta, V.junta], 1)], musico: [-39.6, 98.6, 0.35, musica[3]], globero: ORILLADO },
      saca: () => [adorna('patria')],
      lleva: () => [farolito('maestra', AZUL), farolito('osezna', '#8fc3ff'), farolito('osezno', AZUL), farolito('cartero', '#8fc3ff'), farolito('panadera', AZUL)],
    }),
    cuelga: () => ({
      estan: { cartero: [-35.3, 102.6, 0.5, (t) => ({ manos: [null, [V.brindis, V.senala, 0.6 + 0.4 * sin(t * 0.8)]], cielo: 0.6, mece: 0.3 * sin(t) })], osezna: [-36.0, 105.0, 0.3, (t) => ({ cielo: 0.6, brinca: ciclo(t, 4)[0] < 1.2 ? (ciclo(t, 4)[0] % 0.6) / 0.6 : 0, saluda: 0.9, brazo: 0 })], osezno: [-30.2, 104.8, -0.4, (t) => ({ cielo: 0.6, brinca: ciclo(t + 2, 4)[0] < 1.2 ? (ciclo(t + 2, 4)[0] % 0.6) / 0.6 : 0 })], musico: BAJO_LA_CUERDA },
      saca: () => [adorna('nino'), pieza('pinata', pinata, -33.4, PISO, 102.4)],
      mueve: (t) => mece(t, 0.02),
    }),
    pinata: () => ({
      estan: {
        osezno: [0, 0, 0, pega], osezna: [-37.6, 104.0, 0.75, salta(0)], maestra: [-39.4, 101.4, 0.6, aplaude(0)], panadera: [-28.4, 101.8, -0.6, aplaude(1)], cartero: [-26.4, 103.4, -0.9, aplaude(2)], abuela: [-30.9, 99.0, -0.15, aplaude(0.6)],
        musico: [-42.2, 102.6, 0.7, musica[3]], globero: [-23.4, 104.8, -0.8, (t) => ({ mece: 0.6 * sin(t * 2) }), { suyo: true }],
      },
      saca: () => [adorna('nino'), pieza('pinata', pinata, -33.4, PISO, 102.4)],
      lleva: () => { garrote = lleva('osezno', 'garrote', 1, M.garrote, tantea); return [garrote]; },
      mueve: (t) => mece(t, 0.02),
      remata: golpe,
    }),
    dulces: () => ({
      estan: { osezna: [-35.6, 104.2, 0.6, recoge(0)], osezno: [-31.2, 104.4, -0.5, recoge(1.3)], cartero: [-33.4, 100.4, 0, aplaude(2.2)], maestra: [-39.8, 102.7, 0.6, aplaude(0)], panadera: [-28.4, 101.4, -0.6, aplaude(1)], musico: [-42.8, 102.4, 0.7, musica[3]] },
      saca: () => [adorna('nino'), pieza('pinata', pinata, -33.4, PISO, 102.4), pieza('dulces', dulces, -33.4, PISO, 105.4)],
      mueve: (t) => { cosas.get('pinata').userData.cuelga.children[0].visible = false; void t; },
    }),
    difuntos: () => ({
      estan: { abuela: [-38.2, 100.6, 0.3, (t) => ({ manos: [null, V.caja], baja: 0.12, mece: 0.25 * sin(t) })], maestra: [-29.2, 101.2, -0.2, (t) => ({ manos: [null, V.caja], baja: 0.12, mece: 0.25 * sin(t + 2) })], osezna: [-34.6, 103.6, 0.1, (t) => ({ manos: [null, V.caja], mece: 0.3 * sin(t + 1) })], cartero: [-23.6, 102.9, -0.5, canta([V.junta, V.junta], 2)] },
      saca: () => [pieza('flores de noviembre', () => flores(DIFUNTOS), 0, PISO, 0)],
      lleva: () => [lleva('abuela', 'ramo lila', 1, M.ramo(MORADO, BLANCO), V.caja), lleva('maestra', 'ramo oro', 1, M.ramo('#ff9a2e', ORO), V.caja), lleva('osezna', 'ramo rosa', 1, M.ramo(ROSA, BLANCO), V.caja)],
    }),
    velitas: () => ({
      luz: [-33, 2.4, 100.4, 10], fuera: ['globero'],
      estan: {
        abuela: [-37.6, 100.8, 0.2, canta([null, V.vela], 1)], osezna: [-35.6, 101.2, 0.1, canta([null, V.vela], 0.4)], maestra: [-30.4, 100.8, -0.12, canta([null, V.vela], 4)], osezno: [-28.2, 101.2, -0.2, canta([null, V.vela], 2)], panadera: [-33.2, 98.0, 0, canta([V.junta, V.junta], 3)],
        cartero: [-24.8, 101.6, -0.35, canta([null, V.vela], 5)], musico: [-42.0, 101.4, 0.4, (t) => ({ toca: 1, mece: 0.5 * sin(t * 1.2) })],
      },
      saca: () => [pieza('flores de noviembre', () => flores(DIFUNTOS), 0, PISO, 0), pieza('velitas', () => velitas([...Array(13)].map((_, i) => [-40.4 + i * 1.32, 103.4 + 0.9 * sin(i * 0.52)])), 0, PISO, 0)],
      lleva: () => ['abuela', 'osezna', 'maestra', 'osezno', 'cartero'].map((q) => lleva(q, 'vela', 1, EN_MANO.vela, V.vela)),
    }),

    // ─────────────────────────────── Un día cualquiera ───────────────────────────────
    mejenga: () => ({
      estan: { osezna: [-37.2, 105.2, 1.13, (t) => pasa(t, 0)], osezno: [-29.4, 105.4, -1.13, (t) => pasa(t, 1)], cartero: [-30.3, 102.8, 0, salta(0)], maestra: [-39.8, 102.8, 0.5, aplaude(0)], globero: [-26.0, 101.6, -0.3, (t) => ({ mece: 0.4 * sin(t * 2) }), { suyo: true }] },
      saca: () => [pieza('pelota', pelota)],
      remata: (t) => bota(t, cosas, de, PISO),
    }),
    atolada: () => ({
      estan: {
        abuela: [-37.6, 103.4, 0.85, (t) => ({ manos: [null, [V.vaso, V.vara, 0.5 + 0.5 * sin(t * 1.4)]], baja: 0.35 })], panadera: [-33.4, 103.2, -0.6, brinda(0.3)], cartero: [-30.8, 104.0, -0.7, brinda(0)], maestra: [-28.2, 104.6, -0.8, brinda(0.6)], osezna: [-34.2, 106.4, -0.4, come(0)], osezno: [-37.8, 106.6, 0.5, come(2)], musico: [-41.8, 101.2, 0.4, musica[3]],
      },
      saca: () => [pieza('olla', olla, -35.6, PISO, 104.4)],
      lleva: () => [...copas('panadera', 'cartero', 'maestra'), ...['osezna', 'osezno'].map((q) => lleva(q, 'elote', 1, M.elote, V.vaso))],
    }),
    pupusas: () => ({
      luz: [-30.8, 3, 103.4, 7],
      estan: {
        // Palmea la masa y la pasa de una mano a otra.
        panadera: [-30.6, 101.5, 0.02, (t) => { const p = 0.5 + 0.5 * sin(t * 6.4), k = ciclo(t, 6)[0] < 4.4 ? 1 : 0; return { manos: [[V.junta, V.palillo, k * p * 0.8], [V.junta, V.palillo, k * (1 - p) * 0.8]], baja: 0.24, mece: 0.3 * sin(t * 1.6) }; }],
        cartero: [-35.3, 104.2, 0.75, brinda(0)], maestra: [-38.0, 104.6, 0.85, (t) => ({ mece: 0.3 * sin(t * 0.8) }), { suyo: true }], osezna: [-39.4, 107.0, 0.8, (t) => ({ brinca: ciclo(t, 6)[0] < 1.2 ? (ciclo(t, 6)[0] % 0.6) / 0.6 : 0, mece: 0.5 * sin(t * 1.4) })],
        abuela: [-23.9, 103.1, -0.5, brinda(0.6)], musico: [-40.8, 100.3, 0.35, musica[3]], osezno: [-28.6, 106.7, -0.75, (t) => ({ brinca: ciclo(t + 3, 6)[0] < 1.2 ? (ciclo(t + 3, 6)[0] % 0.6) / 0.6 : 0, mece: 0.5 * sin(t * 1.4 + 1) })],
      },
      saca: () => [pieza('comal', comal, -30.8, PISO, 103.4, 0)],
      lleva: () => copas('cartero', 'abuela'),
    }),
    // ─────────────────────────────── Más fechas del año ───────────────────────────────
    // 3 de enero: el primer bloque. Tres cubos de luz encadenados en medio de la plaza.
    genesis: () => ({
      fuera: ['globero'], // (su sitio lo tapa el portal, que sigue puesto hasta el 6 de enero)
      luz: [-34, 3, 105, 10],
      estan: {
        osezna: [-37.9, 105.0, 1.0, (t) => ({ manos: [null, [V.abre, V.senala, entre(ciclo(t, 6)[0], 0.6, 1.2, 3.6, 4.4)]], cielo: 0.35, mece: 0.4 * sin(t * 1.3) })], osezno: [-29.6, 105.0, -1.0, salta(0)], maestra: [-28.2, 101.4, -0.4, (t) => ({ manos: [V.libroA, V.libroB], baja: 0.12 + 0.12 * sin(t * 0.5), gira: -0.25, mece: 0.2 * sin(t) })],
        abuela: [-39.2, 101.4, 0.6, aplaude(0)], cartero: [-31.4, 100.4, -0.15, aplaude(1)], panadera: [-36.4, 100.4, 0.15, aplaude(2.2)], musico: [-42.6, 102.4, 0.6, musica[3]],
      },
      saca: () => [pieza('bloques', bloques, -33.8, PISO, 104.0)],
      lleva: () => [lleva('maestra', 'libro', 1, M.libro, V.libroB)],
    }),
    // Enero y febrero, por la mañana: el café del cerro se seca en la plaza.
    cafe: () => ({
      estan: {
        cartero: [-38.4, 103.0, 0.55, (t) => ({ manos: [V.escobaB, V.escobaA], barre: 0.8, baja: 0.3 })], panadera: [-29.6, 103.2, -0.35, (t) => ({ ...barre(t + 1.4), barre: 0.8 })], abuela: [-33.8, 101.8, 0.02, brinda(0.4)],
        osezna: [-41.9, 106.6, 0.75, (t) => ({ manos: [null, V.caja], mece: 0.4 * sin(t * 1.2), cielo: 0.1 })], osezno: [-26.2, 107.0, -0.7, recoge(0)], maestra: [-23.9, 102.5, -0.4, brinda(0.7)],
      },
      saca: () => [pieza('cafe', cafe, -34, PISO, 105.0)],
      lleva: () => [...['cartero', 'panadera'].map((q) => lleva(q, 'rastrillo', 1, M.rastrillo, V.escobaA)), ...copas('abuela', 'maestra')],
    }),
    amistad: () => ({
      estan: {
        osezna: [-36.0, 105.2, 0.95, ofrece(0)], osezno: [-32.6, 105.3, -0.95, ofrece(3.5)], maestra: [0, 0, 0, baila(-27.8, 104.6, 1, 1)], cartero: [0, 0, 0, baila(-27.8, 104.6, -1, 1)],
        abuela: [-39.1, 101.6, 0.2, abrazados(1)], panadera: [-37.07, 101.7, -0.2, abrazados(-1)], musico: [-42.4, 102.0, 0.5, musica[3]], globero: [-32.8, 101.2, 0, (t) => ({ mece: 0.6 * sin(t * 2.2) }), { suyo: true }],
      },
      saca: () => [adorna('amor')],
      lleva: () => [lleva('osezna', 'tarjeta', 1, M.tarjeta(ROJO), V.caja), lleva('osezno', 'tarjeta', 1, M.tarjeta(ROSA), V.caja)],
    }),
    mangos: () => ({
      estan: { osezna: [-36.2, 104.8, 0.4, come(0)], osezno: [-32.8, 105.0, -0.3, come(2)], cartero: [-29.2, 102.8, -0.3, come(3.4)], maestra: [-39.6, 103.0, 0.4, come(1.2)] },
      lleva: () => ['osezna', 'osezno', 'cartero', 'maestra'].map((q) => lleva(q, 'mango', 1, M.mango, V.vaso)),
    }),
    // Los domingos de marzo y abril, el de las paletas.
    paletero: () => ({
      estan: {
        globero: [-28.0, 101.4, -0.2, (t) => ({ manos: [null, [V.vaso, V.brindis, entre(ciclo(t, 7)[0], 1, 1.6, 4, 4.8)]], mece: 0.5 * sin(t * 1.6) })], osezna: [-35.0, 104.0, 0.75, come(0)], osezno: [-32.5, 105.9, 0.15, come(2)],
        maestra: [-37.4, 102.6, 0.5, come(3.6)], cartero: [-24.8, 104.0, -0.6, come(1.1)], abuela: [-39.8, 100.8, 0.4, (t) => ({ manos: [V.junta, V.junta], mece: 0.3 * sin(t) })],
      },
      saca: () => [pieza('carrito', carrito, -30.6, PISO, 102.6, 0.12)],
      lleva: () => [['globero', ORO, '#fff1c4'], ['osezna', '#ff7fa8', '#ffc4d6'], ['osezno', '#e8505a', '#ffb0a0'], ['maestra', '#7b5cc8', '#cdbcf2'], ['cartero', '#4fae62', '#bfe6b4']].map(([q, a, b]) => lleva(q, 'paleta', 1, M.paleta(a, b), V.vaso)),
    }),
    cruz: () => ({
      estan: {
        abuela: [-38.2, 102.0, 0.55, canta([V.junta, V.junta], 1)], maestra: [-30.8, 102.6, -0.55, canta([V.junta, V.junta], 4)], osezna: [-36.8, 105.6, 1.75, recoge(0)], osezno: [-31.6, 106.6, -0.3, come(1)],
        panadera: [-40.6, 101.6, 0.7, canta([V.junta, V.junta], 2)], cartero: [-28.4, 102.0, -0.7, canta([V.junta, V.junta], 5)], musico: [-43.4, 100.4, 0.6, (t) => ({ toca: 1, mece: 0.6 * sin(t * 1.4) })],
      },
      saca: () => [pieza('cruz de mayo', cruzDeMayo, -34, PISO, 103.2), pieza('flores de la cruz', () => flores([[-36.4, 104.2, 0.8, ROSA, BLANCO], [-31.6, 104.2, 0.8, ORO, ROJO]]), 0, PISO, 0)],
      lleva: () => [lleva('osezno', 'mango', 1, M.mango, V.vaso)],
    }),
    // 22 de mayo: las dos pizzas.
    pizza: () => ({
      estan: {
        abuela: [-37.6, 102.6, 0.12, come(0.6)], panadera: [-35.4, 102.3, 0.05, (t) => ({ manos: [V.abre, V.abre], mece: 0.5 * sin(t * 1.8), cielo: 0.1 })], cartero: [-33.2, 102.3, -0.05, come(2.4)], maestra: [-31.0, 102.6, -0.14, come(3.8)], globero: [-40.2, 103.4, 0.85, come(1.6)],
        osezna: [-38.2, 107.2, 0.3, come(3)], osezno: [-29.4, 106.6, -0.45, come(0)], musico: [-42.6, 101.4, 0.45, musica[3]],
      },
      saca: () => [pieza('pizzas', pizzas, -34.4, PISO, 104.4)],
      lleva: () => ['abuela', 'cartero', 'maestra', 'globero', 'osezna', 'osezno'].map((q) => lleva(q, 'rebanada', 1, M.rebanada, V.vaso)),
    }),
    // El cumpleaños de alguien de la familia: cantan, sopla las velas quien cumple (574: el osito que escogió; si no tiene, la osezna) y todos aplauden.
    // Dieciocho segundos la vuelta. La osezna le deja su sitio y se va al otro lado de la mesa.
    cumple: (sopla) => {
      const p = pieza('pastel', pastel, -34.4, PISO, 104.2), compas = (t) => { const [u, n] = ciclo(t, 18); return n * 14.4 + 0.6 * min(u, 9) + max(0, u - 9); }, // las palmas: despacio mientras cantan y luego deprisa, sin perder el compás
        canta = (t) => { const u = ciclo(t, 18)[0]; return 1 - paso(8.8, 9.6, u) * (1 - paso(17.2, 18, u)); },
        canta1 = (f) => (t) => { const k = canta(t), h = aplaude(f)(compas(t)); return { ...h, mece: mezcla(h.mece, 0.8 * sin(t * 1.9 + f * 0.1), k), baja: 0.08 * k }; },
        // Apagadas las velas, siete brincos con los brazos arriba: suben y bajan poco a poco, y cada brinco se da entero.
        brincan = (f, tarda) => (t) => { const u = ciclo(t, 18)[0] - tarda, k = entre(u, 10.3, 11, 15.3, 16); return { ...canta1(f)(t), saluda: 0.85 * k, brazo: 0, cielo: 0.3 * k, brinca: u > 10.9 && u < 15.27 ? ((u - 10.9) % 0.625) / 0.625 : 0 }; };
      const frente = [-37.6, 106.6, 0.75], toca1 = musica[3], sopla1 = (t, s) => {
        const u = ciclo(t, 18)[0], va = entre(u, 8, 8.8, 9.6, 10.2), alto = s.quien === 'osezna' || s.quien === 'osezno' ? 0 : 0.16;
        p.userData.llamas.visible = u < 9.3 || u > 16.6;
        if (s.quien === 'musico') return { ...toca1(t), baja: 0.1 + (0.42 + alto) * va, mece: 0.6 * sin(t * 1.9) * (1 - va) }; // no suelta la guitarra
        const h = brincan(5, 0)(t); return { ...h, baja: h.baja + (0.42 + alto) * va, mece: h.mece * (1 - va) };
      };
      const estan = {
        abuela: [-27.2, 102.4, -0.45, canta1(0)], panadera: [-36.2, 101.8, 0.14, canta1(1)], cartero: [-32.6, 101.8, -0.12, canta1(2)], maestra: [-30.0, 102.2, -0.26, canta1(3)], globero: [-41.3, 103.0, 0.6, canta1(4)],
        osezno: [-30.6, 106.4, -0.7, brincan(6, 0.28)], musico: [-44.2, 101.4, 0.5, musica[3]],
      };
      const quien = sopla in estan || sopla === 'pescador' ? sopla : 'osezna', deja = quien === 'osezno' ? estan.osezno : [-26.4, 105.4, -0.95, canta1(5)];
      estan[quien] = [...frente, sopla1];
      if (quien !== 'osezna') estan.osezna = deja;
      return { luz: [-34.4, 3.4, 105, 9], estan, saca: () => [adorna('nino'), p] };
    },
    padre: (_d, h = enRonda([-35.6, 103.2], [1.75, 0.55], () => [de.cartero, de.osezno])) => ({
      estan: {
        cartero: [-35.6, 103.2, 0.16, h.grande], osezno: [-33.85, 103.75, -0.2, h.chico], osezna: [-29.6, 104.6, -0.35, ofrece(0)], globero: [-27.4, 102.6, -0.55, aplaude(0)], abuela: [-39.4, 101.0, 0.3, brinda(0.5)], maestra: [-24.8, 103.8, -0.7, aplaude(1)], panadera: [-31.4, 101.0, -0.05, aplaude(2)],
      },
      lleva: () => [lleva('osezna', 'tarjeta', 1, M.tarjeta(AZUL), V.caja), ...copas('abuela')],
    }),
    arbol: () => ({
      estan: {
        osezna: [-36.2, 105.2, 1.05, (t) => ({ manos: [null, [V.vaso, V.caja, 0.5 + 0.3 * sin(t * 1.2)]], baja: 0.2, mece: 0.3 * sin(t * 1.2) })], cartero: [-31.4, 103.6, -0.75, (t) => { const k = 0.5 + 0.5 * sin(t * 1.5); return { manos: [[V.escobaB, V.junta, 0.3 * k], [V.escobaA, V.vaso, 0.4 * k]], baja: 0.35 - 0.2 * k, mece: 0.4 * sin(t * 1.5) }; }],
        osezno: [-31.4, 107.2, -0.6, salta(0.3)], maestra: [-38.2, 101.4, 0.5, aplaude(0)], abuela: [-40.9, 103.4, 0.8, aplaude(1)], panadera: [-35.7, 100.6, 0.15, aplaude(2)],
      },
      saca: () => [pieza('arbolito', arbolito, -34.0, PISO, 104.8)],
      lleva: () => [lleva('osezna', 'regadera', 1, M.regadera, V.vaso), lleva('cartero', 'pala', 1, M.pala, V.escobaA)],
    }),
    maestro: () => ({
      estan: {
        maestra: [-34.6, 101.9, 0.02, (t) => ({ manos: [[V.junta, V.abre, entre(ciclo(t, 8)[0], 1, 1.8, 4, 5)], [V.junta, V.abre, entre(ciclo(t, 8)[0], 1, 1.8, 4, 5)]], baja: 0.15, mece: 0.5 * sin(t * 1.6) })], osezna: [-36.2, 103.9, 0.85, ofrece(0)], osezno: [-31.8, 104.0, -0.85, ofrece(3.5)],
        abuela: [-38.8, 100.8, 0.35, aplaude(0)], cartero: [-29.6, 100.8, -0.3, aplaude(1)], musico: [-42.4, 102.0, 0.5, musica[3]],
      },
      lleva: () => [lleva('osezna', 'ramo oro', 1, M.ramo(ORO, BLANCO), V.caja), lleva('osezno', 'tarjeta', 1, M.tarjeta('#4fae62'), V.caja)],
    }),
    // 7 de septiembre: la moneda grande en su pedestal.
    moneda: () => ({
      luz: [-34, 3, 105, 9],
      estan: {
        osezna: [-37.4, 105.4, 0.6, salta(0)], osezno: [-30.6, 105.6, -0.6, salta(0.5)], maestra: [-29.2, 102.4, -0.5, aplaude(0)], cartero: [-38.9, 102.4, 0.5, aplaude(1)], abuela: [-39.9, 106.8, 0.8, aplaude(2)], panadera: [-22.9, 105.2, -0.7, aplaude(3)], musico: [-43.0, 101.2, 0.5, musica[3]],
      },
      saca: () => [adorna('meta'), pieza('monedon', monedon, -34, PISO, 102.8)],
    }),
    // La noche de la calabiuza: ayotes con luz, y ayote en miel junto al fuego. Ni sangre ni sustos.
    calabiuza: () => ({
      luz: [-34, 3, 104, 10],
      estan: {
        osezna: [0, 0, 0, conBandera(enFila(0, 1.15, 2.6, 1.4))], osezno: [0, 0, 0, conBandera(enFila(1, 1.15, 2.6, 1.4))], maestra: [0, 0, 0, conBandera(enFila(2.25, 1.15, 2.6))], cartero: [0, 0, 0, conBandera(enFila(3.65, 1.15, 2.6))], globero: [0, 0, 0, conBandera(enFila(5, 1.15, 2.6))],
        abuela: [-37.0, 98.7, 0.3, brinda(0.5)], panadera: [-32.0, 99.0, -0.3, (t) => ({ manos: [V.calienta, V.calienta], baja: 0.2, mece: 0.3 * sin(t * 1.1) })], musico: [-15.8, 104.6, -0.4, musica[3], { y: suelo(-15.8, 104.6) }], // donde arranca el camino: ahí la fila no le pasa por delante (657)
      },
      saca: () => [pieza('brasero de noviembre', brasero, -34.4, PISO, 100.3) /* fuera del paso de la fila: antes la pisaban al dar la vuelta (655) */],
      lleva: () => [...['osezna', 'osezno', 'maestra', 'cartero', 'globero'].map((q) => lleva(q, 'ayote', 1, M.ayote, V.vara)), ...copas('abuela')],
    }),
    // 17 de enero, los abuelos: flores y abrazos para la abuela y el pescador.
    abuelos: () => ({
      estan: {
        abuela: [-35.2, 102.4, 0.12, (t) => ({ manos: [[V.junta, V.abre, entre(ciclo(t, 8)[0], 1, 1.8, 4, 5)], [V.junta, V.abre, entre(ciclo(t, 8)[0], 1, 1.8, 4, 5)]], baja: 0.12, mece: 0.5 * sin(t * 1.5) })], pescador: [-30.7, 101.0, -0.1, (t) => ({ manos: mano([V.vaso, V.brindis, 0.7 * entre(ciclo(t, 9)[0], 5, 5.7, 7, 7.8)]), mece: 0.4 * sin(t * 1.3) })],
        osezna: [-37.2, 104.4, 0.95, ofrece(0)], osezno: [-29.8, 104.4, -0.9, ofrece(3.5)], maestra: [-39.6, 101.4, 0.45, aplaude(0)], cartero: [-28.45, 101.7, -0.45, aplaude(1)], musico: [-43.0, 102.4, 0.5, musica[3]],
      },
      lleva: () => [...copas('pescador'), lleva('osezna', 'ramo rosa', 1, M.ramo(ROSA, BLANCO), V.caja), lleva('osezno', 'tarjeta', 1, M.tarjeta(ORO), V.caja)],
    }),
    // 23 de abril, los libros: cada quien con el suyo, a la sombra de la ceiba.
    lectura: () => ({
      estan: {
        maestra: [-35.0, 101.8, 0.1, lee(0)], osezna: [-37.6, 104.0, 0.85, lee(2)], osezno: [-32.4, 104.2, -0.6, lee(4)], abuela: [-39.8, 101.6, 0.5, lee(1)], cartero: [-29.8, 102.4, -0.45, lee(3)],
      },
      lleva: () => ['maestra', 'osezna', 'osezno', 'abuela', 'cartero'].map((q) => lleva(q, 'libro', 1, M.libro, V.libroB)),
    }),
    // 9 de octubre, el correo: hoy hay carta para todos.
    cartas: () => ({
      estan: {
        cartero: [-33.8, 105.4, 0, (t) => ({ saluda: entre(ciclo(t, 8)[0], 1, 1.6, 4, 4.6), brazo: -1, mece: 0.4 * sin(t * 1.4) }), { suyo: true }], osezna: [-37.4, 105.4, 0.6, ofrece(0)], osezno: [-31.0, 105.4, -0.6, ofrece(2.2)], maestra: [-29.4, 102.6, -0.4, ofrece(4)], abuela: [-39.4, 102.2, 0.4, ofrece(5.4)], panadera: [-31.8, 100.6, -0.1, ofrece(1.2)],
      },
      lleva: () => [['osezna', ROSA], ['osezno', AZUL], ['maestra', ROJO], ['abuela', MORADO], ['panadera', '#4fae62']].map(([q, c]) => lleva(q, 'tarjeta', 1, M.tarjeta(c), V.caja)),
    }),
    // 22 de noviembre, los músicos: guitarra y tambor en la plaza, y dos parejas bailando.
    musicos: () => ({
      luz: [-34, 4.6, 104, 13],
      estan: {
        musico: [-36.0, 101.4, 0.12, (t) => ({ toca: 1, mece: sin(t * 3) })], pescador: [-32.4, 101.4, -0.1, (t) => ({ manos: redobla(t), mece: 0.5 * sin(t * 2.7) })], maestra: [0, 0, 0, baila(-39.4, 105.0, 1)], cartero: [0, 0, 0, baila(-39.4, 105.0, -1)], panadera: [0, 0, 0, baila(-28.6, 105.2, 1, 2)], globero: [0, 0, 0, baila(-28.6, 105.2, -1, 2)],
        abuela: [-42.8, 101.6, 0.5, aplaude(0)], osezna: [-35.4, 105.8, 0.1, salta(0)], osezno: [-32.6, 106.0, -0.1, salta(0.5)],
      },
      saca: () => [adorna('nino'), conTambor('pescador')],
    }),
    // Luna nueva: el cielo más oscuro, y un telescopio en la plaza.
    telescopio: () => ({
      luz: [-34, 2, 104, 5],
      estan: {
        maestra: [-36.0, 102.8, 0.3, () => ({ manos: [V.junta, V.enfoca], cielo: 0.05})], osezna: [-31.0, 105.0, -0.35, (t) => ({ manos: [null, [V.junta, V.senala, entre(ciclo(t, 8)[0], 1, 1.8, 5, 6)]], cielo: 0.75, mece: 0.3 * sin(t) })],
        osezno: [-38.6, 105.0, 0.5, (t) => ({ cielo: 0.8, mece: 0.3 * sin(t + 1), brinca: ciclo(t + 3, 8)[0] < 0.6 ? ciclo(t + 3, 8)[0] / 0.6 : 0 })], panadera: [-23.6, 103.2, -0.5, (t) => ({ manos: [V.junta, V.junta], cielo: 0.6, mece: 0.2 * sin(t + 2) })], abuela: [-40.4, 102.4, 0.4, (t) => ({ manos: [V.junta, V.junta], cielo: 0.7, mece: 0.2 * sin(t) })], cartero: [-29.0, 102.2, -0.3, (t) => ({ manos: mano([V.vaso, V.vela, 0.3 + 0.3 * sin(t * 0.7)]), cielo: 0.55 })],
      },
      saca: () => { const o = de.maestra.mira ??= telescopio(); if (!o.parent) { o.layers.set(1); o.position.set(5, 1, 27); o.rotation.y = -0.32; de.maestra.obj.add(o); } return [prestado('telescopio', o)]; },
      lleva: () => copas('cartero'),
    }),
    globos: () => ({
      estan: {
        osezna: [-36.0, 104.8, 0.3, (t) => ({ manos: mano([V.vaso, V.brindis, 0.3 + 0.2 * sin(t * 1.4)]), brinca: ciclo(t, 5)[0] < 1.2 ? (ciclo(t, 5)[0] % 0.6) / 0.6 : 0 })], osezno: [-32.4, 105.0, -0.3, (t) => ({ manos: mano([V.vaso, V.brindis, 0.3 + 0.2 * sin(t * 1.3 + 2)]), brinca: ciclo(t + 2, 5)[0] < 1.2 ? (ciclo(t + 2, 5)[0] % 0.6) / 0.6 : 0 })],
        globero: [-29.0, 102.4, -0.2, (t) => ({ saluda: entre(ciclo(t, 8)[0], 1, 1.6, 4, 4.6), brazo: -1, mece: 0.5 * sin(t * 1.8) }), { suyo: true }], maestra: [-40.3, 103.1, 0.45, (t) => ({ manos: mano(V.vaso), mece: 0.4 * sin(t * 1.2) })], cartero: [-25.2, 103.8, -0.6, aplaude(0)],
      },
      lleva: () => [['osezna', '#f58aa2'], ['osezno', '#2f8fd0'], ['maestra', '#f2a32c']].map(([q, c]) => lleva(q, 'globo', 1, M.globo(c), V.vaso)),
    }),
    // El fotógrafo: posan frente a la iglesia y él mira por la cámara.
    fotografo: () => ({
      estan: {
        globero: [-26.9, 107.9, -2.3, (t) => ({ manos: [null, [V.abre, V.senala, entre(ciclo(t, 9)[0], 4.4, 5, 7, 7.6)]], baja: 0.2 })], abuela: [-38.6, 101.9, 0.5, posa(1)], panadera: [-36.4, 101.0, 0.45, posa(2)], cartero: [-33.7, 100.8, 0.4, posa(3)], maestra: [-31.2, 101.0, 0.3, posa(4)], osezna: [-37.0, 103.8, 0.5, posa(5)], osezno: [-34.4, 103.4, 0.45, posa(6)],
      },
      saca: () => [pieza('camara', camara, -28.5, PISO, 106.5, 0.84)],
    }),
    boda: () => ({
      luz: [-51.2, 3.6, 99.6, 8], campana: () => 1,
      estan: {
        novia: [-35.0, 103.6, 0.2, abrazados(1, 2)], novio: [-32.9, 103.6, -0.2, abrazados(-1, 2)], abuela: [-39.0, 102.4, 0.5, aplaude(0)], panadera: [-28.8, 102.2, -0.4, aplaude(1)], cartero: [-42.0, 108.4, 0.7, aplaude(2)], musico: [-42.2, 102.6, 0.6, musica[3]],
        osezna: [-37.6, 106.4, 0.4, lanza(0)], osezno: [-30.2, 106.6, -0.4, lanza(1.2)], maestra: [-23.2, 105.8, -0.9, aplaude(0.5)],
      },
      saca: () => [adorna('boda'), pieza('arco', arco, -33.95, PISO, 102.2), pieza('petalos', () => papelillos({ value: 0.5 }, ['#ffffff', '#ffd9e4', '#f7b3c8'], true), 0, 0, 0)],
    }),
    // El aniversario (fechas-3d.js): bailan un vals frente al corazón de rosas. Cada 24 s se detienen, se abrazan de cara a la plaza y todos aplauden.
    aniversario: () => {
      const X = -33.95, Z = 104.9, abrazo = (t) => entre(ciclo(t, 24)[0], 14.6, 16, 21.8, 23.4);
      const vals = (lado) => (t) => {
        const k = abrazo(t), a = 4 * Math.PI * paso(0, 15.2, ciclo(t, 24)[0]) - Math.PI / 2;
        // Se dan espacio para girar los codos antes de cerrar el abrazo.
        const r = mezcla(1.34, 1.18, paso(0.8, 1, k)) + 0.04 * sin(Math.PI * k) ** 2;
        const g = a + (lado > 0 ? Math.PI : 0), { gira, manos } = VALS[lado > 0 ? 0 : 1];
        const s = de[lado > 0 ? 'dama' : 'galan'].obj;
        s.position.set(X + sin(a) * r * lado, PISO, Z + cos(a) * r * lado);
        s.rotation.y = mezcla(g - 2 * Math.PI * Math.round(g / (2 * Math.PI)), 0.2 * lado, k);
        return { propio: true, anda: 0.42 * (1 - k), zanco: t * 0.8, manos: manos.map((v) => [gira, v, k]), ladea: 0.1 * lado * k, mece: mezcla(0.9, 0.6, k) * sin(t * 2.6) };
      };
      const mirando = (f) => (t, s) => (abrazo(t) > 0.4 ? aplaude(f)(t, s) : { mece: 0.6 * sin(t * 2.6 + f), manos: [V.junta, V.junta] });
      return {
        luz: [X, 3.8, Z - 0.6, 10],
        estan: {
          dama: [X - 1.1, Z, 0.2, vals(1)], galan: [X + 1.1, Z, -0.2, vals(-1)], musico: [-42.0, 102.8, 0.6, musica[3]], abuela: [-39.4, 101.8, 0.5, mirando(0)], panadera: [-29.5, 101.2, -0.3, mirando(1)],
          cartero: [-26.9, 102.9, -0.5, mirando(2)], globero: [-24.4, 102.2, -0.6, (t) => ({ mece: 0.6 * sin(t * 2.6) }), { suyo: true }], maestra: [-43.2, 106.6, 0.75, mirando(0.5)], osezna: [-39.0, 107.0, 0.6, lanza(0)], osezno: [-29.0, 107.2, -0.55, lanza(1.2)],
        },
        saca: () => [adorna('aniversario'), pieza('corazon', corazon, X, PISO, 101.4), pieza('petalos rojos', () => papelillos({ value: 0.42 }, ['#d8345a', '#f7b3c8', '#ee7f9c'], true), 0, 0, 0)],
      };
    },
    // De 4:30 a 7:00: pan francés recién salido del horno y café con leche.
    amanece: () => ({
      luz: [-32.9, 3, 101, 7],
      estan: {
        panadera: [-32.8, 101.4, -0.02, (t) => ({ mece: 0.3 * sin(t * 1.2) }), { suyo: true }], cartero: [-29.2, 102.8, -0.45, come(0.4)], abuela: [-36.5, 102.1, 0.3, brinda(0)], maestra: [-38.9, 103.0, 0.5, brinda(0.8)],
        osezna: [-34.2, 105.0, 0.15, come(2)], osezno: [-31.2, 105.6, -0.3, (t) => { const k = entre(ciclo(t, 10)[0], 5, 5.8, 7.6, 8.4); return { ...come(1)(t), duerme: k, manos: [k > 0.02 ? [V.junta, V.boca, k] : V.junta, V.caja], cielo: 0.4 * k }; }],
      },
      lleva: () => [...['cartero', 'osezna', 'osezno'].map((q) => lleva(q, 'pan', 1, pan, V.vaso)), ...copas('abuela', 'maestra')],
    }),
    // De lunes a viernes, por la mañana: la clase es en la plaza.
    clases: () => ({
      estan: {
        maestra: [-40.2, 102.6, 0.75, (t) => { const k = entre(ciclo(t, 9)[0], 0.8, 1.6, 5.4, 6.2); return { manos: [[V.junta, V.senala, k], V.libroB], cielo: 0.15 * k, gira: 0.5 * k, mece: 0.3 * sin(t * 1.1) }; }],
        cartero: [-23.6, 104.4, -0.6, (t) => ({ manos: [V.junta, V.junta], gira: -0.3, mece: 0.3 * sin(t * 0.9) })], osezna: [-36.8, 107.0, 2.7, (t) => ({ saluda: entre(ciclo(t, 11)[0], 4, 4.5, 6.6, 7.2), brazo: 1, manos: [V.junta, V.junta], cielo: 0.2, mece: 0.35 * sin(t * 1.3) })], osezno: [-31.8, 106.6, -2.7, (t) => ({ saluda: entre(ciclo(t, 11)[0], 7.6, 8, 10, 10.6), brazo: -1, brinca: ciclo(t, 11)[0] > 8 && ciclo(t, 11)[0] < 9.2 ? ((ciclo(t, 11)[0] - 8) % 0.6) / 0.6 : 0, cielo: 0.2, mece: 0.4 * sin(t * 1.7) })],
        abuela: [-43.5, 101.4, 0.6, aplaude(5)], panadera: [-29.4, 100.6, -0.2, (t) => ({ mece: 0.3 * sin(t), gira: -0.3 }), { suyo: true }],
      },
      saca: () => [pieza('pizarra', pizarra, -34.2, PISO, 101.8)],
      lleva: () => [lleva('maestra', 'libro', 1, M.libro, V.libroB)],
    }),
    // Los sábados por la mañana: canastos en la plaza.
    mercado: () => regateo({ pieza, lleva, de, canastos, recoge }),
    // De 11:30 a 12:30, con el sol arriba: la abuela se pasa a la sombra de la ceiba y se echa aire con el soplador. Los demás, en lo suyo.
    sombra: () => ({
      estan: { abuela: [-38.7, 95.6, 0.12, (t) => { const [u] = ciclo(t, 17), k = 1 - entre(u, 11, 11.8, 14.6, 15.4); return { manos: [V.junta, { capas: [[V.reposa, 1], [[V.sopla, V.soplaB, 0.5 + 0.5 * sin(t * 5.4)], k]] }], mece: 0.25 * sin(t * 0.8), cielo: 0.14 * k, gira: 0.3 * sin(t * 0.31) }; }] },
      lleva: () => [lleva('abuela', 'soplador', 1, M.soplador, V.sopla)],
    }),
    // (554) Los días de playa: medio pueblo se va en el tren (playa-gente.js) y la plaza se queda con el músico y el pescador.
    playa: () => ({ fuera: ['panadera', 'abuela', 'globero', 'maestra', 'cartero', 'osezna', 'osezno'], estan: {} }),
    // De 12:30 a 14:00: el osezno duerme en la hamaca y la abuela lo mece. El cartero cabecea de pie.
    siesta: () => ({
      fuera: ['maestra'],
      estan: {
        osezno: [HX, HZ, 0, enHamaca], abuela: [HX - 2.4, HZ - 1.9, 0.3, (t) => ({ manos: [[V.caja, V.calienta, 0.5 + 0.5 * sin(t * 1.15)], V.junta], baja: 0.5, mece: 0.4 * sin(t * 1.15) })],
        cartero: [-28.8, 102.6, -0.3, (t) => { const u = ciclo(t, 7)[0], k = u < 5.4 ? u / 5.4 : max(0, 1 - (u - 5.4) * 5); return { manos: [V.junta, V.junta], duerme: u < 5.5 ? 1 : 0, baja: 1.5 * k * k, ladea: 0.16 * k, mece: 0.5 * sin(t * 0.7) }; }],
        musico: [-42.8, 102.2, 0.4, (t) => ({ toca: 1, mece: 0.5 * sin(t * 1.1) })], osezna: [-39.6, 107.4, -1.9, (t) => ({ manos: [V.junta, V.junta], baja: 0.35, mece: 0.4 * sin(t * 0.9) })],
      },
      saca: () => [pieza('hamaca', () => hamaca(8, HY), HX, PISO, HZ)],
    }),
    // De 14:00 a 18:00: los trompos.
    trompo: () => ({
      estan: {
        osezno: [-38.0, 104.6, 0.95, (t) => { const k = entre(ciclo(t, 6)[0], 0.4, 0.7, 1.1, 2); return { manos: [V.junta, [V.vaso, V.brindis, k]], baja: 0.5, brinca: ciclo(t, 6)[0] > 3 && ciclo(t, 6)[0] < 4.2 ? ((ciclo(t, 6)[0] - 3) % 0.6) / 0.6 : 0, mece: 0.4 * sin(t * 1.6) }; }], osezna: [-30.6, 104.8, -0.95, (t) => { const k = entre(ciclo(t + 3, 6)[0], 0.4, 0.7, 1.1, 2); return { manos: [V.junta, [V.vaso, V.brindis, k]], baja: 0.5, mece: 0.4 * sin(t * 1.5) }; }],
        abuela: [-37.0, 101.2, 0.2, (t) => ({ ...aplaude(0)(t), baja: 0.3 })], maestra: [-42.2, 102.6, 0.8, (t) => ({ ...aplaude(2)(t), baja: 0.3 })], cartero: [-23.6, 104.4, -0.7, (t) => ({ manos: [V.junta, V.junta], baja: 0.25, mece: 0.4 * sin(t * 1.2) })],
      },
      aparta: { cartero: [-27.4, 102.6] }, // (658) en diciembre, donde está él va el portal
      saca: () => [pieza('trompos', trompos, -34.3, PISO, 105.2)],
      mueve: (t) => cosas.get('trompos')?.userData.gira(t),
    }),
    // De 20:00 a 22:00: chocolate, plática y luciérnagas que nadie alcanza.
    fresca: () => ({
      estan: {
        abuela: [-38.8, 101.4, 0.45, brinda(0)], maestra: [-35.9, 101.0, -0.35, brinda(0.8)], panadera: [-31.4, 101.2, 0.3, brinda(0.5)], cartero: [-28.6, 101.8, -0.5, brinda(1.3)], musico: [-42.6, 102.6, 0.4, (t) => ({ toca: 1, mece: 0.8 * sin(t * 1.6) })],
        osezna: [-36.4, 106.0, 0.6, atrapa(0)], osezno: [-31.4, 106.2, -0.6, atrapa(2.6)],
      },
      saca: () => [pieza('luciernagas', chispitas)],
      lleva: () => copas('abuela', 'maestra', 'panadera', 'cartero'),
      mueve: (t) => cosas.get('luciernagas')?.userData.mueve(t),
    }),
    // (531) La noche más llena del mes, de diez a once y media: el músico sigue tocando, y tres se quedaron a oírlo mirando la luna.
    luna: () => ({
      fuera: ['osezna', 'osezno', 'panadera', 'globero'],
      luz: [-35.4, 2.6, 104.6, 7],
      estan: {
        musico: [-35.4, 102.8, 0.12, (t) => ({ toca: 1, cielo: 0.3 + 0.2 * sin(t * 0.21), mece: 0.8 * sin(t * 1.1) })], abuela: [-39.6, 103.4, 0.5, brinda(0.5)],
        maestra: [-31.4, 103.2, -0.4, (t) => ({ manos: [V.junta, V.junta], cielo: 0.55, mece: 0.6 * sin(t * 1.1 + 0.4) })], cartero: [-27.6, 104.4, -0.6, (t) => ({ manos: mano(V.vara), cielo: 0.4, mece: 0.45 * sin(t * 1.1 + 0.9) })],
      },
      lleva: () => [...copas('abuela'), farolito('cartero', '#ffb066')],
    }),
    // De noche cerrada: los niños y los que madrugan, en casa. Queda la música bajito, y dos que conversan.
    // (533) Se fue la luz: cada quien con su candela y la cara al cielo. Con cada farol que prende el farolero, los oseznos brincan y los demás alzan la candela.
    apagon: (tras) => {
      // (772) Deja a la abuela a la vista aun cuando crece la osezna. Tras el cuento siguen en su formación propia.
      const S = tras ? TRAS_CUENTO.sitios : { abuela: [-39.6, 102.6, 0.6], maestra: [-35.9, 100.9, 0.16], panadera: [-31.9, 101.7, -0.12], cartero: [-28.1, 102.5, -0.5], osezna: [-36.9, 105.9, 0.5], osezno: [-31.0, 105.9, -0.5] };
      return {
        fuera: ['globero'],
        luz: [-34.2, 2.4, 104.4, 9],
        estan: {
          abuela: [...S.abuela, conCandela(0)], maestra: [...S.maestra, (t) => { const k = entre(ciclo(t, 13)[0], 2, 2.9, 8.4, 9.4), v = viva(); return { manos: [[V.junta, V.senala, k], [V.vela, V.brindis, v]], cielo: max(0.25 + 0.5 * k, 0.5 * v), mece: 0.3 * sin(t * 0.8) }; }],
          panadera: [...S.panadera, conCandela(2.1)], cartero: [...S.cartero, conCandela(4.4)], musico: [-42.7, 101.2, 0.6, (t) => ({ toca: 1, mece: 0.6 * sin(t * 1.2) })],
          osezna: [...S.osezna, asombro(0)], osezno: [...S.osezno, asombro(2.6)],
        },
        saca: () => [pieza('candelas', () => velitas([[-3.4, -0.5], [-2.5, 0.4], [-1.3, 0.9], [0, 1.1], [1.3, 0.9], [2.5, 0.4], [3.4, -0.5]].map(([x, z]) => [x * 0.62, z])), -34, PISO, 104.5)],
        lleva: () => ['abuela', 'maestra', 'panadera', 'cartero'].map((q) => lleva(q, 'vela', 1, EN_MANO.vela, V.vela)),
        ...(tras && TRAS_CUENTO.guion(pieza)),
      };
    },
    // …y cuando vuelve, a las nueve y media, el farolero está en medio y todos le aplauden.
    heroe: () => ({
      fuera: ['globero'],
      luz: [-34, 2.8, 104.2, 9],
      estan: {
        // Alza su luz, saluda con la otra patita y hace una reverencia.
        farolero: [-34.0, 103.2, 0, (t) => { const [u] = ciclo(t, 9), s = entre(u, 0.6, 1.1, 3.6, 4.2), r = entre(u, 5, 5.6, 6.4, 7.1); return { manos: [[V.junta, V.cruza, r], V.farolAlto], saluda: s, brazo: -1, baja: 0.9 * r, mece: 0.5 * sin(t * 1.8) * (1 - r), cielo: 0.15 * s }; }, { suyo: true }],
        abuela: [-39.9, 102.6, 0.7, aplaude(0)], maestra: [-36.6, 100.4, 0.3, aplaude(1.4)], panadera: [-31.4, 100.4, -0.3, aplaude(2.6)], cartero: [-27.9, 102.4, -0.7, aplaude(3.8)], musico: [-42.7, 101.2, 0.6, (t) => ({ toca: 1, mece: 0.9 * sin(t * 2.4) })],
        osezna: [-37.0, 105.7, 0.8, vitorea(0)], osezno: [-31.0, 105.7, -0.8, vitorea(1.7)],
      },
    }),
    noche: () => ({
      fuera: ['osezna', 'osezno', 'panadera', 'globero'],
      estan: { abuela: [-38.6, 100.6, 0.35, brinda(0.5)], maestra: [-35.4, 100.8, -0.4, (t) => ({ mece: 0.25 * sin(t * 0.7) }), { suyo: true }], cartero: [0, 0, 0, conSuFarol], musico: [-29.8, 100.2, -0.15, (t) => ({ toca: 1, mece: 0.6 * sin(t * 1.3) })] },
      lleva: () => [...copas('abuela'), farolito('cartero', '#ffb066')],
    }),
  };

  /** (726) De noche el cartero da la vuelta con su farolito, por su propio camino: por el de los desfiles rozaba a la abuela y a la maestra y, en diciembre, el portal le tapaba la cara ocho segundos. */
  function conSuFarol(t, s) { return { ...enFila(0, 0.95, 0, 1.9, DE_NOCHE, DE_NOCHE.getLength())(t, s), manos: mano(V.vara) }; }
  /** (533) Lo que dura la alegría de un farol recién prendido, de 0 a 1. */
  function viva() { return entre(RECIEN.t, 0.1, 0.5, 2.2, 3); }
  /** Con su candela, mirando el cielo a ratos. */
  function conCandela(f) { return (t) => { const v = viva(), k = entre(ciclo(t + f, 11)[0], 3, 4.2, 8, 9.4); return { manos: [V.junta, [V.vela, V.brindis, v]], cielo: max(0.6 * k, 0.4 * v), baja: 0.16 * (1 - k) * (1 - v), gira: 0.2 * sin(t * 0.4 + f), mece: 0.35 * sin(t * 1.1 + f) }; }; }
  /** Un osezno que señala una estrella, y otra, y otra. */
  function asombro(f) {
    return (t) => {
      const [u, n] = ciclo(t + f, 7), k = entre(u, 0.8, 1.6, 5, 5.8), v = viva(), i = ((n % 2) + 2) % 2, m = [V.junta, V.junta];
      m[i] = { capas: [[V.junta, 1], [V.senala, k * (1 - v)], [V.brindis, v]] };
      m[1 - i] = [V.junta, V.brindis, v];
      return { manos: m, cielo: 0.8 * (1 - v), mece: 0.4 * sin(t * 1.2 + f), brinca: v > 0.4 ? (RECIEN.t % 0.6) / 0.6 : 0 };
    };
  }
  /** Brinca con los brazos arriba, por ratos. */
  function vitorea(f) { return (t) => { const [u] = ciclo(t + f, 5), k = entre(u, 0.3, 0.8, 3.2, 3.8); return { manos: [[V.junta, V.brindis, k], [V.junta, V.brindis, k]], brinca: u > 0.6 && u < 3 ? ((u - 0.6) % 0.6) / 0.6 : 0, mece: 0.4 * sin(t * 2 + f), propio: true }; }; }
  /** Se abrazan de lado un buen rato y luego se miran. `lado`: 1, a la izquierda del otro. */
  function abrazados(lado, f = 0) {
    const m = lado > 0 ? [V.cruza, V.rodea] : [V.rodea, V.cruza];
    return (t) => { const k = 1 - entre(ciclo(t + f, 12)[0], 8.4, 9.2, 10.8, 11.6); return { propio: true, manos: k > 0.02 ? m.map((v) => [V.junta, v, k]) : [V.junta, V.junta], ladea: -0.13 * lado * k, gira: 0.4 * lado * (1 - k), mece: 0.8 * k * sin(t * 1.8 + f) }; };
  }
  /** Ofrece lo que lleva y lo vuelve a guardar. */
  function ofrece(f, d = V.caja) { return (t) => { const k = entre(ciclo(t + f, 7)[0], 1, 1.8, 4.6, 5.4); return { manos: [k > 0.02 ? [V.junta, V.abre, k * 0.5] : V.junta, [d, V.vaso, k]], mece: 0.4 * sin(t * 1.4 + f), brinca: ciclo(t + f, 7)[0] > 5.6 && ciclo(t + f, 7)[0] < 6.2 ? (ciclo(t + f, 7)[0] - 5.6) / 0.6 : 0 }; }; }
  /** Van juntos, uno medio paso delante del otro para que se vean los dos, y se paran a mirar. */
  function enPareja(lado) {
    return (t, s) => {
      const d = (((t * 1.0) % LARGO) + LARGO) % LARGO, p = RUTA.getPointAt(d / LARGO), q = RUTA.getTangentAt(d / LARGO);
      s.obj.position.set(p.x + (q.z * 0.8 + q.x * 0.95) * lado, PISO, p.z + (q.z * 0.95 - q.x * 0.8) * lado);
      s.obj.rotation.y = Math.atan2(q.x, q.z);
      return { anda: 0.9, zanco: d / 1.9, gira: -0.35 * lado * max(0, sin(t * 0.5 + 1)) };
    };
  }
  function conBandera(anda) { return (t, s) => ({ ...anda(t, s), manos: mano([V.vara, V.brindis, 0.15 + 0.12 * sin(t * 2.6)]) }); }
  function ondea(f) { return (t) => ({ manos: mano([V.vara, V.brindis, 0.35 + 0.3 * sin(t * 2.2 + f)]), mece: 0.5 * sin(t * 1.6 + f), brinca: ciclo(t + f, 9)[0] < 1.2 ? (ciclo(t + f, 9)[0] % 0.6) / 0.6 : 0 }); }
  /** Se lleva el elote a la boca, muerde y sonríe. */
  function come(f) { return (t) => { const k = entre(ciclo(t + f, 5)[0], 0.8, 1.4, 2.6, 3.2); return { manos: [null, [V.vaso, V.boca, k]], baja: 0.1 * k, mece: 0.4 * sin(t * 1.8 + f) }; }; }
  /** Estira la patita hacia una luciérnaga, brinca y se queda mirándose las patitas. */
  function atrapa(f) { return (t) => { const u = ciclo(t + f, 7)[0], k = entre(u, 0.6, 1.3, 2.9, 3.4); return { manos: [[V.junta, V.senala, k], [V.junta, V.abre, k]], cielo: 0.5 * k, baja: 0.35 * entre(u, 3.4, 3.9, 5.6, 6.2), brinca: u > 1.6 && u < 2.8 ? ((u - 1.6) % 0.6) / 0.6 : 0, gira: 0.3 * sin(t * 0.7 + f), mece: 0.3 * sin(t * 1.3 + f) }; }; }
  /** Dormido en la hamaca: boca arriba, la cabeza a la derecha, y se mece con ella. */
  function enHamaca(t, s) {
    const g = cosas.get('hamaca'), a = 0.13 * sin(t * 1.15), cama = g?.userData.cama;
    if (cama) cama.rotation.x = a;
    // Los ejes del oso: hacia dónde queda su cabeza y hacia dónde su barriga (arriba y un poco hacia quien mira).
    A.set(cos(0.2), sin(0.2), 0); B.set(-sin(0.2) * 0.86, cos(0.2) * 0.86, 0.5).normalize(); C.crossVectors(A, B);
    EJES.makeBasis(C, A, B); s.obj.quaternion.setFromRotationMatrix(EJES); GIRO.setFromAxisAngle(X, a); s.obj.quaternion.premultiply(GIRO);
    C.set(-1.5, -1.62, 0.04).applyQuaternion(GIRO);
    s.obj.position.set(HX + C.x, PISO + HY + C.y, HZ + C.z);
    return { manos: [V.junta, V.junta], duerme: 1, baja: 0.5 + 0.1 * sin(t * 1.1), propio: true };
  }
  /** Lee, pasa la página y levanta la vista con lo que encontró. */
  function lee(f) { return (t) => { const k = entre(ciclo(t + f, 9)[0], 6, 6.5, 7.6, 8.2); return { manos: [V.libroA, V.libroB], baja: 0.16 * (1 - k), cielo: 0.15 * k, gira: 0.3 * sin(f * 2.3) * k, mece: 0.25 * sin(t * 0.8 + f) }; }; }
  /** Quietecitos para la foto… y al destello, saludan. */
  function posa(i) { return (t) => { const k = entre(ciclo(t, 9)[0], 6.2 + i * 0.05, 6.6, 8, 8.5); return { manos: k > 0.02 ? undefined : [V.junta, V.junta], saluda: k, brazo: i % 2 ? -1 : 1, mece: 0.15 * sin(t + i), ladea: 0.05 * sin(i * 2.1) }; }; }
  /** Avienta pétalos con las dos patitas. */
  function lanza(f) { return (t) => { const k = entre(ciclo(t + f, 2.6)[0], 0.3, 0.6, 1.2, 1.9); return { manos: [[V.junta, V.brindis, k], [V.junta, V.brindis, k]], cielo: 0.35 * k, brinca: k > 0.5 ? 0.3 : 0, propio: true }; }; }
  function salta(f) { return (t) => ({ brinca: ((t * 1.6 + f) % 1), saluda: 0.85, brazo: 0, cielo: 0.3, propio: true }); }
  function recoge(f) { return (t) => { const [u] = ciclo(t + f, 3.4), k = entre(u, 0.3, 0.9, 1.5, 2.1); return { manos: [[V.junta, V.escobaB, k], [V.junta, V.escobaB, k]], baja: 0.9 * k, brinca: u > 2.3 && u < 2.9 ? (u - 2.3) / 0.6 : 0 }; }; }
  /** El osezno tantea, gira y pega. Al crecer, se sitúa un paso más atrás. */
  function pega(t, s) {
    const [u] = ciclo(t, 4.6), g = entre(u, 1.26, 1.75, 2.1, 2.7), busca = sin(t * 2.1) * (1 - g);
    const L = s.alto, pasoFinal = entre(u, 1.18, 1.75, 1.98, 2.55);
    // La muñeca en el golpe queda al 72 % de la talla. La parte libre del palo mide un 66 %.
    const distancia = Math.sqrt(max(0.16, (0.66 * L) ** 2 - (3.41 - 0.72 * L) ** 2 - (0.73 - 0.312 * L) ** 2));
    s.obj.position.set(-35.14 + 0.25 * busca, PISO, 102.44 + 0.124 * L - distancia - (0.95 + 0.8 * max(0, L - 2.62)) * (1 - pasoFinal));
    s.obj.rotation.y = 0.15 + 0.5 * busca + 0.9 * g;
    return { manos: [[V.garroteB, V.brindis, 0.25 + 0.4 * g], [tantea, V.brindis, 0.2 + 0.75 * g]], anda: 0.35 * (1 - g), zanco: t * 0.8, cielo: 0.3 * g, propio: true };
  }
  /** La punta sigue al listón. Los dedos ajustan el agarre sobre la madera esos últimos
   * centímetros sin arrastrar el cuerpo con cada cambio de altura de la estrella. */
  function golpe(t) {
    if (!garrote) return;
    const [u] = ciclo(t, 4.6), w = u - 1.75, k = entre(u, 0.93, 1.75, 1.78, 2.45);
    const c = cosas.get('pinata').userData.cuelga, palo = garrote.children[0], punta = palo.userData.punta;
    palo.quaternion.identity();
    palo.position.set(0, 0, 0);
    if (t < 0 || !garrote.visible || !de.osezno.obj.visible) { mece(t, 0.02); return; }
    mece(t, 0.02, 1 - k);
    if (k > 0) {
      const est = c.children[0];
      garrote.updateWorldMatrix(true, false);
      inv.copy(garrote.matrixWorld).invert();
      est.localToWorld(blanco.copy(c.userData.blanco));
      blanco.y -= 0.012;
      blanco.applyMatrix4(inv);
      const corrige = entre(u, 1.52, 1.75, 1.78, 2.12) * tope(blanco.length() - punta.length(), -5, 3.1);
      // La punta se eleva en el golpe. La inclinación inicial no interviene en el último paso.
      blanco.addScaledVector(eje.setFromMatrixColumn(inv, 1), 1.1 * Math.tanh(6.4 * min(0, w) / 1.1));
      palo.quaternion.setFromUnitVectors(sentido.copy(punta).normalize(), blanco.normalize()).slerp(sinGiro, 1 - k);
      palo.position.copy(sentido).applyQuaternion(palo.quaternion).multiplyScalar(corrige);
    }
    // Desde la posición de reposo y con velocidad inicial hacia la derecha. Se amortigua antes del ciclo siguiente.
    if (w > 0) mece(t, 0.02 + 0.34 * Math.exp(-w * 0.9) * sin(w * 5) * (1 - paso(2.25, 2.85, w)), 1 - k);
  }
  function mece(t, a, libre = 1) { const c = cosas.get('pinata').userData.cuelga; c.children[0].visible = true; c.rotation.z = a + libre * 0.02 * sin(t * 1.4); c.rotation.y = libre * 0.2 * sin(t * 0.7) + a; }
}
const DIFUNTOS = [[-40.8, 99.2, 0.9, '#ff9a2e', ORO], [-36.4, 98.4, 0.85, MORADO, BLANCO], [-30.2, 98.9, 0.85, '#ff9a2e', ORO], [-27.0, 98.7, 0.9, ROSA, BLANCO], [-22.6, 100.0, 0.8, MORADO, BLANCO]];
void min; void floor; void VERDE;
