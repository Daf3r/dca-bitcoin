// (543) El tren trae visitas: cuatro veces al año, un jueves, se paran en el andén y se bajan la maestra de otro pueblo y el abuelo que vende
// sombreros. Se quedan hasta el domingo y se van en el mismo tren. Qué días y a qué horas lo dice la app (app/static/en-el-pueblo.js).
import * as T from 'three';
import { enAnden, pisoDeAnden, TAQUILLA } from './anden.js';
import { entre as funde, gira, paseo } from './camina.js';
import { arma, enCapa } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { oso } from './osos.js';
import { ALTO } from './tren.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const { sin, cos, PI, floor, max } = Math;
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
const CUERO = '#a8652f', CUEROO = '#7a4522', ORO = '#ffce5a';
/** Desde dónde se mira el andén. */
export const MIRADOR_ANDEN = { p: [-61.6, 11.6, 52.5], o: [-65.4, 7.6, 33], fov: 27 };

// ── El equipaje, en medidas de oso: cuelga de la mano, que está en el origen ──
/** La maleta de cuero, con sus cantoneras, sus correas y una calcomanía de cada viaje. */
export function maleta() {
  const m = new Modelo();
  m.en({ y: -11.6 }, () => {
    m.bloque(8.6, 15, 25, CUERO, { r: 1.6 }).bloque(9, 1.1, 25.4, CUEROO, { y: 1.4, r: 0.4 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloque(9.2, 3.4, 3.4, CUEROO, { y: 6.1 * a, z: 11.2 * b, r: 1 });
    for (const z of [-6, 6]) m.bloque(9.3, 15.5, 2, '#5f3419', { z, r: 0.5 }).bloque(1, 2.6, 2.8, ORO, { x: 4.7, y: 2.4, z, r: 0.4 });
    for (const [l, y, z, c, r] of [[1, -3.2, -0.6, '#2f9088', 2.6], [1, -4, 9, '#e0503a', 1.9], [-1, -3, 1, '#f2b63c', 2.6], [-1, 4, -9.6, '#3f7fd0', 1.8]]) m.cil(r, r, 0.5, '#fff6e2', { x: 4.3 * l, y, z, rz: PI / 2, n: 16 }).cil(r * 0.72, r * 0.72, 0.6, c, { x: 4.35 * l, y, z, rz: PI / 2, n: 16 });
  });
  m.tubo([[0, -4.2, -5], [0, -0.8, -4.2], [0, 0.2, 0], [0, -0.8, 4.2], [0, -4.2, 5]], 1.05, CUEROO, { n: 8, tramos: 20 });
  return enCapa(arma(m));
}
const RAYAS = [['#f4e2bd', '#d94f3c'], ['#dff0ee', '#2f8f8c']];
/** Una caja redonda de sombreros, con su tapa. */
const cajaDe = (m, r, h, [a, b], donde) => m.en(donde, () => {
  m.cil(r, r * 0.97, h, a, { y: h / 2, n: 30 }).cil(r + 0.9, r + 0.9, h * 0.3, b, { y: h * 0.9, n: 30 }).cil(r * 0.98, r + 0.6, 0.7, b, { y: h * 1.05 + 0.3, n: 30 });
  for (let i = 0; i < 10; i++) { const g = (i / 10) * 2 * PI; m.bloque(1.5, h * 0.7, 0.6, b, { x: sin(g) * r, y: h * 0.4, z: cos(g) * r, ry: g, r: 0.2 }); }
});
/** Dos cajas amarradas con un cordel, que se llevan como una maleta. */
export function cajas() {
  const m = new Modelo(), R = 11.6;
  cajaDe(m, R, 7.6, RAYAS[0], { y: -20.6 });
  cajaDe(m, R * 0.86, 6.8, RAYAS[1], { y: -12 });
  for (const g of [0, PI / 2]) m.en({ ry: g }, () => m.tubo([[0, -20.6, -R - 0.4], [0, -13, -R - 1.1], [0, -5, -R * 0.8], [0, -3.8, -3], [0, 0, 0], [0, -3.8, 3], [0, -5, R * 0.8], [0, -13, R + 1.1], [0, -20.6, R + 0.4]], 0.5, '#8a6238', { n: 5, tramos: 50 }));
  m.tubo([[0, -0.6, -2.4], [0, 0.4, 0], [0, -0.6, 2.4]], 1, '#8a6238', { n: 7, tramos: 8 });
  return enCapa(arma(m));
}

// ── En el andén ──
const PASEA = 0.98;
/** La puerta del vagón y dónde espera cada quien, en medidas del andén. */
// Adentro esperan a un lado de la puerta, donde no se ven.
/** Se levantan detrás de la cortina corrida que hay junto a la puerta (en `COCHES`, tren-vestido.js): ahí no va nadie más, y nadie los ve aparecer. */
const PUERTA = [0, 0.95], ADENTRO = [[1.02, -0.04], [0.45, 0.04], [0, 0.42]], ESPERA = { forastera: [1.75, 3.05, 0.28], sombrerero: [-1.35, 3.0, 0.12] };
const ABRE = ALTO.llega + 1.6, SUBEN = ALTO.sale - 46, SEVAN = ALTO.sale + 17;
/** Cuánto tarda en salir cada uno tras el otro. */
const TURNO = { forastera: 0, sombrerero: 3.4 };
const aMundo = (P) => P.map(([x, z]) => enAnden(x, z));

/** El andén con su gente. `mueve(t, y, sale)`: `y`, los segundos desde que asomó el tren que se para (null, si hoy no); `sale`, si es el domingo y se van. */
export function estacion() {
  const G = new T.Group(), todos = {};
  let puerta = null, caras = null;
  G.visible = false;
  function arman(vagon) {
    for (const [q, cosa, alto] of [['forastera', maleta, 1.4], ['sombrerero', cajas, 1.46]]) {
      const s = oso(q, { alto, fase: q === 'forastera' ? 0.3 : 0.7 }), [ex, ez, giro] = ESPERA[q], T0 = TURNO[q];
      s.da(1, cosa(), V.maleta);
      // Llegan: de la puerta a su sitio; luego, grada abajo y por detrás de la casita. Los que se van hacen lo mismo al revés.
      const [cx, cz] = TAQUILLA, baja = [[ex, ez], [3.3, 3.5], [4.5, 4.3], [4.5, 5.6], [4.5, 9.6], [4.5, 10.9], [cx - 0.4 + (q === 'forastera' ? 0.7 : -0.1), cz - 1.95]];
      s.vias = { baja: paseo(aMundo([...ADENTRO, [PUERTA[0], 1.7], [ex, ez]]), PASEA), seVa: paseo(aMundo(baja), PASEA), viene: paseo(aMundo([...baja].reverse()), PASEA), sube: paseo(aMundo([[ex, ez], [PUERTA[0], 1.9], ...[...ADENTRO].reverse()]), PASEA) };
      s.espera = [...enAnden(ex, ez), giro];
      s.T0 = T0;
      todos[q] = s;
      G.add(s.obj);
    }
    // La puerta que se corre. Mientras alguien sube o baja, el vagón es el que tiene el hueco hecho (tren.js): nadie atraviesa la pared.
    puerta = new T.Group(); vagon.userData.hazla();
    const hoja = new T.Group(), [p, v] = vagon.userData.hoja(), [m2, v2] = vagon.userData.abierto(); // los de este mapa (tren-vestido.js)
    hoja.add(...[p, v].map((x, i) => { const o = new T.Mesh(i ? x.geometria() : vagon.userData.alumbra(x), vagon.children[i].material); o.userData.tanda = 'cerca'; o.castShadow = o.receiveShadow = !i; return o; }));
    puerta.add(hoja);
    caras = [vagon.children.slice(0, 2).map((x) => x.geometry), [vagon.userData.alumbra(m2), v2.geometria()]];
    puerta.userData.hoja = hoja;
  }
  /** Lo que hace mientras espera: mira el valle, saluda a los de abajo y conversa con el otro. */
  const espera = (q, t) => {
    const ella = q === 'forastera', u = ciclo(t + (ella ? 0 : 1.2), 26), habla = entre(u, 9, 10, 17, 18), saluda = entre(u, 3, 3.8, 6.6, 7.4), lejos = entre(u, 19.4, 20.6, 24, 25.2), lado = ella ? -1 : 1;
    return {
      manos: [{ capas: [[V.reposa, 0.85 * (1 - saluda)], [ella ? V.abre : V.senala, (ella ? 0.8 * habla * (0.6 + 0.4 * sin(t * 2.2)) : 0.75 * lejos)]] }, V.maleta], saluda: saluda, brazo: -1,
      gira: 0.62 * lado * habla * -1 + 0.35 * lejos * lado, cielo: 0.28 * lejos + 0.12 * saluda, baja: 0.22 * habla * max(0, sin(t * (ella ? 2.6 : 3.1))), mece: 0.3 * sin(t * 1.1 + (ella ? 0 : 2)),
    };
  };
  /** Despide al tren que los trajo: hacia él, con la patita en alto. */
  const adios = (t) => ({ manos: [null, V.maleta], saluda: 1, brazo: -1, cielo: 0.1, mece: 0.4 * sin(t * 1.6) });
  function ponlo(s, via, u, t, h = {}) {
    const [x, z, r, d, brio] = via.en(u), largo = 2 * (s.alto / 3.55) * 0.92;
    s.obj.position.set(x, pisa(x, z), z);
    s.obj.rotation.y = r;
    return { anda: brio, zanco: d / largo, manos: [null, V.maleta], ...h };
  }
  const pisa = (x, z) => { const [ox, oz] = enAnden(0, 0), dx = x - ox, dz = z - oz, c = cos(-0.03), k = sin(-0.03), lx = dx * c + dz * k, lz = -dx * k + dz * c; return lz < 0.9 ? mezcla(7.18, pisoDeAnden(lx, lz), paso(0.7, 0.9, lz)) : pisoDeAnden(lx, lz); };
  const quieto = (s, giro = s.espera[2]) => { s.obj.position.set(s.espera[0], pisa(s.espera[0], s.espera[1]), s.espera[1]); s.obj.rotation.y = giro; };
  /** De caminar a estarse quieto (o al revés), volteándose de a poco. `k`: cuánto lleva ya en lo segundo. */
  const llega = (s, a, b, ra, rb, k) => { s.obj.rotation.y = gira(ra, rb, k); return funde(a, b, k); };
  const AL_TREN = PI + 0.25;
  function anda(q, t, y, sale) {
    const s = todos[q], T0 = s.T0, giro = s.espera[2];
    if (sale) {
      const v = s.vias.viene, t0 = 1.5 + (q === 'sombrerero' ? 0 : 2.8), // su sitio está más allá: entra primero, para no pasar por encima de ella
         t1 = t0 + v.dura, b0 = SUBEN + T0;
      if (y < t0) return null;
      if (y < t1) return ponlo(s, v, y - t0, t);
      if (y < b0) {
        const k = paso(t1, t1 + 0.9, y), a = ponlo(s, v, v.dura, t), ra = s.obj.rotation.y;
        quieto(s);
        const fin = paso(b0 - 0.9, b0, y), rb = s.vias.sube.en(0.2)[2], h = llega(s, a, espera(q, t), ra, giro, k);
        if (fin) s.obj.rotation.y = gira(s.obj.rotation.y, rb, fin);
        return fin ? funde(h, { manos: [null, V.maleta] }, fin) : h;
      }
      return y < b0 + s.vias.sube.dura ? ponlo(s, s.vias.sube, y - b0, t) : null;
    }
    const v = s.vias.baja, t0 = ABRE + 0.4 + T0, t1 = t0 + v.dura, b0 = SEVAN + T0 * 0.7;
    if (y < t0) return null;
    if (y < t1) return ponlo(s, v, y - t0, t);
    if (y < b0) {
      const k = paso(t1, t1 + 0.9, y), a = ponlo(s, v, v.dura, t), ra = s.obj.rotation.y, d = entre(y, ALTO.sale - 1, ALTO.sale + 0.8, ALTO.sale + 11, ALTO.sale + 12.6);
      quieto(s);
      let h = llega(s, a, espera(q, t), ra, giro, k);
      if (d) { s.obj.rotation.y = gira(s.obj.rotation.y, gira(AL_TREN, PI * 0.62, paso(ALTO.sale + 2, ALTO.sale + 10, y)), d); h = funde(h, adios(t), d); }
      const fin = paso(b0 - 0.9, b0, y);
      if (fin) { s.obj.rotation.y = gira(s.obj.rotation.y, s.vias.seVa.en(0.2)[2], fin); h = funde(h, { manos: [null, V.maleta] }, fin); }
      return h;
    }
    return y < b0 + s.vias.seVa.dura ? ponlo(s, s.vias.seVa, y - b0, t) : null;
  }
  return {
    grupo: G,
    todos,
    mueve(t, y, sale, vagon) {
      G.visible = y !== null;
      const abre = (si) => { vagon.userData.abre = si; if (puerta && puerta.visible !== si) { puerta.visible = si; caras[si ? 1 : 0].forEach((g, i) => { vagon.children[i].geometry = g; }); } };
      if (y === null) { abre(false); return false; }
      const nueva = !puerta; if (nueva && !vagon.userData.hoja) return false; // el tren todavía no llega (aparte.js)
     
      if (nueva) { arman(vagon); puerta.visible = false; vagon.add(puerta); }
      // Se abre para que bajen y se cierra; el domingo, se abre cuando ya van a subir.
      const [a, b] = sale ? [SUBEN - 3, SUBEN + 11] : [ABRE, ABRE + 11], k = entre(y, a, a + 1.4, b, b + 1.4);
      abre(k > 0);
      puerta.userData.hoja.position.x = -1.3 * k;
      for (const [q, s] of Object.entries(todos)) {
        const h = anda(q, t, y, sale);
        s.obj.visible = Boolean(h);
        if (h) s.anima(t, h);
      }
      return nueva;
    },
  };
}

// ── En la plaza ──
/** Quiénes son los invitados de estos momentos. */
export const VISITAS = [['forastera', { alto: 3.44, fase: 0.3 }], ['sombrerero', { alto: 3.6, fase: 0.7 }]];
/** Dos que se dan la mano: `k`, cuánto; el sacudón va en `t`. Se paran a 2.6 m, vueltos el uno hacia el otro y un poco hacia quien mira. */
export const trato = (k, t) => { const b = 0.5 + 0.5 * sin(t * 6.4); return { capas: [[V.reposa, 0.5 * (1 - k)], [V.aprieta, k], [V.aprietaB, k * b]] }; };
const ALA = '#ecd7a4', COPA = '#f4e3b8';
/** Un sombrero de palma en las medidas de la cabeza de un oso, con la boca en `y` = 0. */
function deUnSombrero({ ala = ALA, copa = COPA, cinta = '#2b2530', r1 = 42, alto = 20, pluma }) {
  const m = new Modelo();
  m.torno([[23.4, -0.6], [33, -1.4], [r1 - 1.4, 0.4], [r1, 1.6], [r1 - 1, 2.4], [33, 0.8], [24.4, 1.4]], ala, { sz: 0.95, n: 40 });
  m.torno([[24.4, 0], [24.6, 1], [22.6, alto * 0.5], [20.4, alto * 0.86], [16.8, alto], [6, alto * 0.94], [0, alto * 0.9]], copa, { sz: 0.95, n: 34 });
  m.torno([[24.7, 0.6], [25.7, 1.4], [23.9, 7.2], [23.2, 7.8]], cinta, { sz: 0.95, n: 34 });
  m.torno([[23.2, -0.4], [21, alto * 0.5], [16, alto * 0.8], [0, alto * 0.82]].reverse(), '#cdb681', { sz: 0.95, n: 26 });
  if (pluma) m.en({ x: 22, y: 6, z: 9, rz: -0.35, rx: 0.2 }, () => m.tubo([[0, 0, 0], [2, 9, -1], [1, 17, -4]], (t) => 2 - 1.5 * t, pluma, { n: 7, tramos: 12 }));
  return enCapa(arma(m));
}
/** Los tres que se prueba el osezno: el enorme, el de muñeca y el suyo. `k`, su talla; `y`, a qué altura le queda en la cabeza. */
const PRUEBA = [{ k: 1.36, y: 78, op: { cinta: '#b83a2e', r1: 38, alto: 23 } }, { k: 0.52, y: 95.6, op: { cinta: '#2f8f8c' } }, { k: 1, y: 86.4, op: { cinta: '#e0503a', r1: 36, alto: 20, pluma: '#2f8f8c' } }];
const probado = (i) => { const g = deUnSombrero(PRUEBA[i].op); g.scale.setScalar(PRUEBA[i].k); return g; };
/** Una caja abierta en el suelo, otra cerrada encima de otra: lo que trajo. */
function abiertas() {
  const m = new Modelo(), S = 0.036;
  m.en({ s: S }, () => {
    cajaDe(m, 21, 15, RAYAS[1], { x: 14, z: -10 });
    cajaDe(m, 17, 13, RAYAS[0], { x: 15, y: 17.4, z: -9 });
    m.cil(22, 21.4, 16, RAYAS[0][0], { x: -22, y: 8, n: 30 }).torno([[20.4, 16], [22.6, 16], [22.6, 14.6], [22, 14.4]], RAYAS[0][1], { x: -22, n: 30 }).cil(20.2, 20.2, 0.6, '#5b4a3a', { x: -22, y: 15.2, n: 26 });
    for (let i = 0; i < 9; i++) m.esfera(5.2, i % 2 ? '#fffaf0' : '#f3e6cf', { x: -22 + cos(i * 2.4) * (4 + (i % 3) * 5), y: 15.6, z: sin(i * 2.4) * (4 + (i % 3) * 5), sy: 0.5, n: 8 });
    m.en({ x: -34, y: 2.3, z: 49 }, () => m.cil(23, 23, 4.4, RAYAS[0][1], { n: 30 }).cil(21.4, 21.4, 0.8, '#f4e2bd', { y: 2.2, n: 28 }));
  });
  return arma(m);
}
const PISO = 0.42;
/** El puesto: una mesa con su mantel, los sombreros en sus hormas y un árbol de palo con más. */
function puesto() {
  const m = new Modelo(), MAD = '#8a5a34', S = 0.0355;
  const hongo = (x, y, z, op, k = 1) => m.en({ x, y, z, s: S * k }, () => {
    const { ala = ALA, copa = COPA, cinta = '#2b2530' } = op;
    m.torno([[0, 0.4], [24, -0.4], [38, 0], [39, 1.2], [37.6, 2], [24.6, 1.4], [24.8, 2], [22.6, 11], [20.4, 17.4], [16.8, 20], [6, 18.8], [0, 18]], copa, { sz: 0.95, n: 30 }).torno([[25.4, 1.4], [38, 1.7], [39.2, 1.4], [38.4, 0.2], [25.4, 0.8]], ala, { sz: 0.95, n: 30 }).torno([[24.9, 1.6], [25.8, 2.2], [24.2, 8], [23.4, 8.4]], cinta, { sz: 0.95, n: 30 });
  });
  m.bloque(5.1, 0.12, 1.35, MAD, { y: 1.18, r: 0.04 }).bloque(5.22, 0.05, 1.46, '#fff4de', { y: 1.265, r: 0.02 });
  for (const x of [-2.35, 2.35]) for (const z of [-0.52, 0.52]) m.bloque(0.13, 1.16, 0.13, '#6f4526', { x, y: 0.58, z, r: 0.02 });
  // El mantel cae por delante, en franjas y con su orilla.
  for (let i = 0; i < 14; i++) m.bloque(0.373, 0.62, 0.05, i % 2 ? '#2f8f8c' : '#fff4de', { x: -2.425 + i * 0.373, y: 0.97, z: 0.74, r: 0.015 }).esfera(0.06, '#e0a93c', { x: -2.425 + i * 0.373, y: 0.64, z: 0.75, n: 8 });
  // Las hormas donde descansan los tres del día (abajo, `HORMA`).
  for (const [x, z, r] of [[-1.3, 0, 0.5], [0.42, 0.24, 0.18], [1.72, 0, 0.42]]) m.cil(0.1, 0.16, 0.16, '#b98147', { x, y: 1.36, z, n: 14 }).cil(r, r * 0.8, 0.12, '#c8935a', { x, y: 1.46, z, n: 18 });
  // El árbol de palo.
  m.en({ x: 3.55, z: -0.5 }, () => {
    m.cil(0.07, 0.09, 3.3, MAD, { y: 1.65, n: 10 }).torno([[0.52, 0], [0.5, 0.1], [0.16, 0.2], [0.09, 0.4]], '#6f4526', { n: 18 }).esfera(0.12, '#e0a93c', { y: 3.36, n: 12 });
    for (const [g, y, op] of [[0.5, 2.85, { cinta: '#e0503a' }], [2.7, 2.7, { copa: '#d9b77c', ala: '#cfa968', cinta: '#2b2530' }], [-1.4, 2.2, { cinta: '#7d4170' }], [0.9, 1.75, { cinta: '#3f7fd0' }], [3.6, 1.6, { cinta: '#2f8f8c' }]]) {
      const dx = sin(g), dz = cos(g);
      m.tubo([[0, y - 0.1, 0], [dx * 0.3, y - 0.02, dz * 0.3], [dx * 0.4, y + 0.1, dz * 0.4]], 0.035, MAD, { n: 6, tramos: 8 });
      m.en({ x: dx * 0.42, y: y - 0.06, z: dz * 0.42, ry: g, rx: 0.95 }, () => hongo(0, 0, 0, op, 0.62));
    }
  });
  return arma(m);
}
/** @param {{ pieza: any, lleva: any, enCabeza: any, de: any }} con lo que presta momentos.js */
export function forasteros({ pieza, lleva, enCabeza, de }) {
  const rie = (t, k) => ({ mece: 0.35 * sin(t * 1.3) * (1 - k) + 0.5 * sin(t * 9) * k, baja: 0.3 * k * (0.6 + 0.4 * sin(t * 9)) });
  const MANO_1 = () => lleva('forastera', 'maleta', 1, maleta, V.maleta);
  const Z = 104.2;
  /** El osezno y el sombrero que se le va hasta la nariz: lo sube con las dos patitas, mira, y se le vuelve a ir. */
  const GRANDE = 9, cae = (t) => { const u = ciclo(t, GRANDE); return { sube: paso(1.4, 2.3, u) * (1 - paso(5.2, 5.45, u)), manos: entre(u, 0.7, 1.5, 4.7, 5.3), u }; };
  const conElGrande = (t) => { const { sube, manos, u } = cae(t); return { manos: [{ capas: [[V.asombra, manos]] }, { capas: [[V.asombra, manos]] }], cielo: 0.3 * sube, gira: 0.3 * entre(u, 2.6, 3.2, 3.8, 4.4) - 0.35 * entre(u, 6, 6.6, 7.4, 8), mece: 0.5 * sin(t * 2.1), baja: 0.25 * entre(u, 5.3, 5.5, 5.9, 6.4) }; };
  function bienvenida(dato) {
    const seVan = dato === 'adios', C = 26, mano = (t) => entre(ciclo(t, C), 1.2, 2.2, 6, 7);
    const estan = {
      forastera: [-40.5, Z, 1.12, (t) => { const u = ciclo(t, C), k = mano(t), habla = entre(u, 9.6, 10.6, 14, 15), ve = entre(u, 16.6, 17.8, 22, 23.2); return { propio: true, manos: [{ capas: [...trato(k, t).capas, [V.abre, 0.8 * habla * (0.6 + 0.4 * sin(t * 2.3))]] }, V.maleta], baja: 0.3 * k + 0.2 * habla * max(0, sin(t * 3)), gira: -0.55 * ve, cielo: 0.25 * ve, mece: 0.3 * sin(t * 1.1) }; }],
      maestra: [-37.9, Z, -1.12, (t) => { const u = ciclo(t, C), k = mano(t), ve = entre(u, 16, 17, 22, 23), si = entre(u, 10, 11, 14, 15); return { manos: [trato(k, t), { capas: [[V.junta, 0.6 * (1 - k) * (1 - ve)], [seVan ? V.abre : V.senala, 0.9 * ve]] }], baja: 0.3 * k + 0.25 * si * max(0, sin(t * 3.2)), gira: 0.45 * ve, cielo: 0.25 * ve, mece: 0.3 * sin(t * 1.3 + 1) }; }],
      sombrerero: [-29.0, Z, -0.62, (t) => { const u = ciclo(t, GRANDE), k = seVan ? 0 : entre(u, 5.6, 6, 7.6, 8.4), s = seVan ? entre(ciclo(t, 14), 3, 3.8, 9, 10) : 0; return { propio: true, manos: [{ capas: [[V.reposa, 0.8 * (1 - s)]] }, seVan ? V.maleta : { capas: [[V.reposa, 0.8 * (1 - k)], [V.junta, 0.7 * k]] }], saluda: s, brazo: 0, ...rie(t, k) }; }],
      osezno: [-32.2, 105.4, 0.5, seVan ? (t) => { const u = ciclo(t, 7); return { saluda: entre(u, 2.4, 3, 5.6, 6.2), brazo: 0, brinca: u < 1.8 ? (u % 0.6) / 0.6 : 0, mece: 0.4 * sin(t * 1.7), cielo: 0.2 }; } : conElGrande],
      osezna: [-34.9, 105.2, 0.55, (t) => { const u = ciclo(t, GRANDE), k = seVan ? 0 : entre(u, 5.7, 6.1, 7.8, 8.4), s = seVan ? entre(ciclo(t, 9), 1, 1.6, 6, 7) : 0; return { manos: k ? [{ capas: [[V.junta, k]] }, { capas: [[V.junta, k]] }] : undefined, saluda: s, brazo: 0, brinca: !seVan && u > 6 && u < 7.2 ? ((u - 6) % 0.6) / 0.6 : 0, mece: 0.35 * sin(t * 1.5) }; }],
      globero: [-19.8, 104.7, -0.75, (t) => ({ mece: 0.4 * sin(t * 1.4) }), { suyo: true }],
      cartero: [-22.8, 104.2, -0.65, (t) => { const s = entre(ciclo(t, 15), 4, 4.8, 8, 9); return { saluda: s, brazo: 0, mece: 0.3 * sin(t * 0.9), cielo: 0.15 * s }; }, { suyo: true }],
      abuela: [-43.6, 100.8, 0.62, (t) => { const s = entre(ciclo(t, 13), 2, 2.8, 6, 7); return { saluda: s, brazo: -1, mece: 0.3 * sin(t) }; }, { suyo: true }],
    };
    let gorro = null;
    return {
      luz: [-34, 3.4, 104, 9], estan,
      saca: () => (seVan ? [] : [pieza('cajas abiertas', abiertas, -26.3, PISO, 105.0, -0.25)]),
      lleva: () => { gorro = seVan ? enCabeza('osezno', 'su sombrero', () => probado(2)) : enCabeza('osezno', 'sombrero enorme', () => probado(0)); return [MANO_1(), gorro, ...(seVan ? [lleva('sombrerero', 'cajas', 1, cajas, V.maleta)] : [])]; },
      mueve(t) {
        const o = gorro.children[0];
        if (seVan) { o.position.y = PRUEBA[2].y; return; }
        const { sube, u } = cae(t);
        o.position.set(0, PRUEBA[0].y + 9.5 * sube, -0.5);
        o.rotation.set(-0.16 * sube + 0.1, 0, 0.05 * sin(u * 14) * entre(u, 5.4, 5.5, 5.6, 6.6));
      },
    };
  }
  // ── El sábado, el puesto ──
  const MESA = [-29.9, 103.7], EL = [-30.3, 101.7], NINO = [-34.1, 104.3, 0.85], TURNO1 = 13, S = 0.0255;
  /** Dónde descansa cada uno en la mesa: x, altura y z. */
  const HORMA = [[-1.3, 0], [0.42, 0.24], [1.72, 0]].map(([x, z]) => [MESA[0] + x, PISO + 1.53, MESA[1] + z]);
  const paso1 = (t) => { const u = ciclo(t, TURNO1 * 3), i = floor(u / TURNO1); return [u - i * TURNO1, i]; };
  function sombreros() {
    let tres = [];
    const a = new T.Vector3(), b = new T.Vector3(), q = new T.Quaternion(), e = new T.Vector3(), M = new T.Matrix4(), L = new T.Matrix4();
    /** Dónde queda cada sombrero si lo tiene en la patita o en la cabeza. */
    const enSuMano = () => { const s = de.sombrerero; s.obj.updateMatrixWorld(true); s.huesos[11].getWorldPosition(a); return a.setY(a.y + 0.16); };
    const enSuCabeza = (i, baja) => { const s = de.osezno; s.obj.updateMatrixWorld(true); M.multiplyMatrices(s.huesos[2].matrixWorld, L.makeTranslation(0, PRUEBA[i].y - 49 - baja, -0.5)); M.decompose(b, q, e); return b; };
    return {
      luz: [-32, 3.4, 103.6, 9],
      estan: {
        // Toma uno de la mesa, se lo tira y espera a ver qué tal; de vuelta, lo ataja y lo pone en su horma.
        sombrerero: [...EL, -0.12, (t) => { const [u, i] = paso1(t), toma = entre(u, 0.2, 0.9, 1.5, 2.2), tira = entre(u, 1.2, 1.75, 2, 2.8), ataja = entre(u, 9.4, 10.1, 11, 11.8), bien = i === 2 ? entre(u, 3.4, 4, 8, 9) : 0, jaja = i < 2 ? entre(u, 3.2, 3.7, 5.6, 6.6) : 0; return { propio: true, manos: [{ capas: [[V.reposa, 0.7], [V.caja, toma], [V.recibe, max(tira, ataja)]] }, { capas: [[V.reposa, 0.7 * (1 - jaja)], [V.junta, 0.8 * jaja], [V.abre, 0.8 * bien]] }], gira: -0.55 * max(tira, ataja, jaja * 0.6, bien * 0.6), baja: 0.25 * toma + rie(t, jaja).baja, mece: rie(t, jaja).mece }; }],
        osezno: [...NINO, (t) => { const [u, i] = paso1(t), sigue = 0.6 * entre(u, 1, 1.7, 2.2, 2.8), carga = i === 0 ? entre(u, 4.2, 4.9, 7.4, 8) : 0, busca = i === 1 ? entre(u, 4, 4.6, 6.6, 7.2) : 0, feliz = i === 2 && u > 3.4 && u < 7.6 ? ((u - 3.4) % 0.7) / 0.7 : 0, quita = entre(u, 8.6, 9.2, 9.6, 10.4); return { propio: true, manos: [0, 1].map(() => ({ capas: [[V.asombra, max(carga, quita, 0.9 * busca)]] })), cielo: sigue + 0.35 * busca + 0.2 * carga, gira: 0.4 * busca * sin((u - 4) * 2.4) + (i === 2 ? 0.35 * entre(u, 3.4, 4, 7, 8) * sin((u - 3.4) * 1.8) : 0), brinca: feliz, mece: 0.35 * sin(t * 1.7) }; }],
        osezna: [-36.9, 105.6, 0.8, (t) => { const [u, i] = paso1(t), k = entre(u, 3.2, 3.7, 6.4, 7.2); return { manos: [0, 1].map(() => ({ capas: [[V.junta, k * (i === 2 ? 1 : 0.9)], [V.abre, i === 2 ? 0.45 * k * (0.5 + 0.5 * sin(t * 11)) : 0]] })), brinca: i === 2 && u > 3.8 && u < 5.6 ? ((u - 3.8) % 0.6) / 0.6 : 0, mece: 0.4 * sin(t * 1.4) + 0.4 * sin(t * 9) * (i < 2 ? k : 0) }; }],
        forastera: [-23.3, 102.7, -0.5, (t) => { const u = ciclo(t, 16), k = entre(u, 1, 1.8, 6, 7); return { propio: true, manos: [{ capas: [[V.reposa, 0.8], [V.abre, 0.8 * k * (0.6 + 0.4 * sin(t * 2.2))]] }, { capas: [[V.reposa, 0.8]] }], gira: 0.5 * entre(u, 0.6, 1.4, 11.6, 12.6), baja: 0.22 * entre(u, 7.4, 8.2, 11, 12) * max(0, sin(t * 3)), mece: 0.3 * sin(t) }; }],
        maestra: [-20.9, 103.8, -0.85, (t) => { const u = ciclo(t, 16), k = entre(u, 7.4, 8.2, 11.4, 12.4); return { manos: [{ capas: [[V.junta, 0.7]] }, { capas: [[V.junta, 0.7], [V.abre, 0.9 * k * (0.6 + 0.4 * sin(t * 2.5))]] }], baja: 0.22 * entre(u, 1.4, 2.2, 6, 7) * max(0, sin(t * 3.1)), mece: 0.3 * sin(t * 1.2 + 1) }; }],
        globero: [-43.4, 100.6, 0.55, (t) => ({ mece: 0.4 * sin(t * 1.4) }), { suyo: true }],
        abuela: [-40.4, 101.8, 0.6, (t) => ({ mece: 0.3 * sin(t * 1.1), baja: 0.15 * entre(ciclo(t, 13), 4, 4.6, 6.6, 7.4), gira: 0.2 * sin(t * 0.4) }), { suyo: true }],
      },
      saca() {
        tres = PRUEBA.map((p, i) => pieza(`pasa sombrero ${i}`, () => { const g = new T.Group(), o = deUnSombrero(p.op); o.scale.setScalar(p.k * S); g.add(o); return g; }));
        return [pieza('puesto de sombreros', puesto, MESA[0], PISO, MESA[1]), ...tres];
      },
      fuera: ['cartero'],
      remata(t) {
        const [u, i] = paso1(t);
        tres.forEach((g, j) => {
          const [hx, hy, hz] = HORMA[j];
          g.position.set(hx, hy, hz);
          g.quaternion.identity();
          if (j !== i || u < 0.75 || u > 10.9) return;
          const toma = paso(0.75, 1.3, u), va = tope((u - 1.72) / 0.72, 0, 1), vuelve = tope((u - 9.5) / 0.72, 0, 1), deja = paso(10.3, 10.9, u), bote = j === 0 ? 1 - paso(4.6, 5.2, u) * (1 - paso(7.2, 7.4, u)) : 0;
          const h = enSuCabeza(j, 0), en = va && !(vuelve >= 1);
          if (!va) { g.position.lerp(enSuMano(), toma); return; }
          // Por el aire va en arco y da media vuelta; en la cabeza, se asienta.
          if (en) {
            const k = vuelve ? 1 - vuelve : va, m = enSuMano();
            g.position.lerpVectors(m, h, k);
            g.position.y += 1.15 * 4 * k * (1 - k) + (j === 0 ? 0.2 * (1 - bote) : 0); // el enorme lo sube él un momento
            g.quaternion.slerp(q, paso(0.55, 1, k)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), 2 * PI * k * (vuelve ? -1 : 1)));
            return;
          }
          g.position.lerpVectors(enSuMano(), g.position, deja);
        });
      },
    };
  }
  return { anden: () => ({ estan: {} }), bienvenida, despedida: () => bienvenida('adios'), sombreros };
}
/** El resto de los días andan con los vecinos: el viernes la maestra va a la escuela, y por la noche los dos se arriman a la fresca y a las pupusas. */
export function conVisitas(GUION, { invita, brinda, copas }) {
  const cuenta = (t) => { const u = ciclo(t, 14), k = entre(u, 5.6, 6.6, 11, 12); return { propio: true, manos: [{ capas: [[V.reposa, 0.8], [V.abre, 0.85 * k * (0.6 + 0.4 * sin(t * 2.4))]] }, { capas: [[V.reposa, 0.8], [V.abre, 0.6 * k]] }], gira: 0.3 * (1 - k), mece: 0.3 * sin(t * 1.1), baja: 0.2 * k * max(0, sin(t * 3)) }; };
  const CON = {
    clases: { estan: { forastera: [-26.9, 102.4, -0.6, cuenta], globero: [-20.4, 104.8, -0.75, (t) => ({ mece: 0.4 * sin(t * 1.4) }), { suyo: true }] } },
    pupusas: { estan: { forastera: [-43.7, 104.4, 0.85, brinda(0.4)], sombrerero: [-21.8, 104.2, -0.7, brinda(0.9)] }, copas: ['forastera', 'sombrerero'] },
    fresca: { estan: { forastera: [-33.65, 103.6, 0.05, brinda(0.4)], sombrerero: [-22.7, 103.2, -0.55, brinda(0.9)] }, copas: ['forastera', 'sombrerero'] },
  };
  for (const [k, { estan, copas: c = [] }] of Object.entries(CON)) {
    const suyo = GUION[k];
    GUION[k] = (dato) => {
      const g = suyo(dato);
      if (dato !== 'visita') return g;
      for (const [q, op] of VISITAS) if (estan[q]) invita(q, op);
      return { ...g, estan: { ...g.estan, ...estan }, lleva: () => [...(g.lleva?.() ?? []), ...copas(...c)] };
    };
  }
}
