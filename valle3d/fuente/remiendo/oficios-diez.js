// (666) Lo que tres de los diez hacen fuera de la plaza: el de la armadura endereza la chimenea del primer tren después de las 6:30, el que trepa se cose el traje en el taller de la
// hebilla y el hechicero, por la noche, busca en la palma dónde se va a abrir la próxima rasgadura. Uno a la vez, y ninguno quita a nadie de la plaza. Cada oso se arma la primera vez
// que le toca. `u`, los segundos de lo que hace; en la app salen del reloj, y las herramientas los dicen (`dia.clip`).
import { enAnden, pisoDeAnden, TAQUILLA } from './anden.js';
import { entre as funde, gira, paseo } from './camina.js';
import * as T from 'three';
import { mate } from './materiales.js';
import { oso } from './osos.js';
import { Modelo, mezcla, paso, tope } from './util.js';
import { ESFERA } from './campamentos.js';
import { COSAS } from './cosas-diez.js';
import { aros, brilla, destello, llama } from './luces-diez.js';

const { PI, cos, max, min, sin } = Math;
const ciclo = (t, c) => t - Math.floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u)), suave = (k) => { const v = tope(k); return min(1, v * v * v * (v * (v * 6 - 15) + 10)); };
/** Un punto del valle en las medidas del oso `o`, y al revés. */
const aMedidas = ([x, y, z], o, alto) => { const s = alto / 100, { x: px, y: py, z: pz } = o.position, a = (x - px) / s, b = (z - pz) / s, c = cos(o.rotation.y), n = sin(o.rotation.y); return [a * c - b * n, (y - py) / s, a * n + b * c]; };
/** Por una curva de cuatro puntos. */
const curva = (l, k) => { const a = (1 - k) ** 3, b = 3 * (1 - k) ** 2 * k, c = 3 * (1 - k) * k * k, d = k ** 3; return [0, 1, 2].map((i) => a * l[0][i] + b * l[1][i] + c * l[2][i] + d * l[3][i]); };
const pega = (s, o, p = [0, 0, 0]) => { o.position.set(...p); s.obj.add(o); return o; };

const P = {
  cae: { en: [31, 24, 9], dedos: [0.05, -1, 0.15], palma: [-1, 0, 0.1], polo: [40, 30, -6] }, vuela: { en: [37, 25, -4], dedos: [0.35, -0.9, -0.1], palma: [-0.2, -0.3, -0.95], polo: [44, 30, -14] }, saluda: { en: [38, 72, 12], dedos: [0.2, 0.97, 0.1], palma: [-0.1, -0.1, 1], polo: [48, 34, -2] },
  // El tren: empuja la chimenea con una y aprieta el aro con la llave en la otra. `en` lo mueve el guion.
  empuja: { en: [30, 50, 30], dedos: [-0.1, 0.35, 0.93], palma: [-0.1, -0.93, 0.35], polo: [46, 26, 4] }, llave: { en: [31, 26, 20], dedos: [-0.55, 0.05, 0.83], palma: [-0.83, 0, -0.55], polo: [46, 28, 0] },
  floja: { en: [30, 30, 30], dedos: [-0.62, -0.425, 0.72], palma: [-0.72, 0.1, -0.62], polo: [48, 22, 0] }, aprieta: { en: [30, 30, 30], dedos: [-0.62, -0.095, 0.72], palma: [-0.72, 0.1, -0.62], polo: [48, 22, 0] },
  // El taller: con una detiene la tela y con la otra lleva la aguja.
  tela: { en: [14, 34, 32], dedos: [-0.6, 0.3, 0.7], palma: [-0.7, 0, -0.7], polo: [40, 24, 8] }, entra: { en: [16, 42, 34], dedos: [-0.5, 0.4, 0.7], palma: [-0.8, -0.1, -0.6], polo: [42, 28, 8] }, sale: { en: [29, 52, 34], dedos: [-0.3, 0.6, 0.72], palma: [-0.85, -0.1, -0.5], polo: [46, 34, 6] },
  hiloA: { en: [7, 10, 25], dedos: [-0.5, -0.5, 0.6], palma: [-0.8, 0, -0.6], polo: [40, 18, 10] }, hiloB: { en: [7, 20, 25], dedos: [-0.5, 0.4, 0.6], palma: [-0.8, 0, -0.6], polo: [40, 24, 10] },
  busca: { en: [41, 42, 26], dedos: [0.12, 0.9, 0.4], palma: [0.1, -0.4, 1], polo: [50, 28, 0] }, halla: { en: [45, 49, 31], dedos: [0.35, 0.72, 0.6], palma: [0.05, -0.6, 0.8], polo: [52, 32, 2] },
};

// ── La hora de cada uno ──
/** `gala`: los días de sobriedad no hay nada de esto. El tren sale con la primera vuelta después de las 6:30: por eso basta con mirar ese minuto. */
export function oficioDe({ turno = '', hoy = '2026-12-24', gala = '', visita, tiempo, meta }, h) {
  if (gala === 'calla' || gala === 'difuntos' || meta || tiempo?.lluvia > 0.2) return '';
  const dia = new Date(`${hoy}T12:00:00Z`).getUTCDay();
  if (h >= 6.5 && h < 6.52 && !visita?.anden && /^(alba|amanece)$/.test(turno)) return 'tren';
  if (h >= 7 && h < 9 && dia % 6 && /^manana/.test(turno)) return 'taller';
  return h >= 20 && h < 22 && /^(fresca|cuentos|fogata)$/.test(turno) ? 'palma' : '';
}

// ── El tren que llega con la chimenea torcida ──
const RIEL = 6.5, PARADA = 107.65, VEL = 5.6, NACE = 2.1 - VEL / 2.9 - (PARADA - VEL ** 2 / 5.8 - 20) / VEL, VUELTA = 64;
/** Por dónde va la máquina en el segundo `c`: el 2.1 se para y el 7.6 arranca. */
const maquinaEn = (c) => (c < 2.1 - VEL / 2.9 ? PARADA - VEL ** 2 / 5.8 - (2.1 - VEL / 2.9 - c) * VEL : c < 2.1 ? PARADA - 1.45 * (2.1 - c) ** 2 : c < 7.6 ? PARADA : c < 7.6 + VEL / 1.9 ? PARADA + 0.95 * (c - 7.6) ** 2 : PARADA + VEL ** 2 / 3.8 + (c - 7.6 - VEL / 1.9) * VEL);
/** Al frenar cabecea; él la empuja hasta que queda derecha, y se pasa un poquito. */
const torcida = (c) => (c < 3.2 ? 0.44 + 0.05 * sin(c * 7) * (1 - paso(1.8, 2.8, c)) : mezcla(0.44, 0, paso(3.2, 4.2, c)) - 0.05 * entre(c, 4, 4.2, 4.25, 4.5));
/** El humo que salió en el segundo `c`: cuánto y de qué color. Negro mientras está torcida; en cuanto queda, una bocanada grande y ya sale blanco. */
const humo = (c) => [max(0.75 * (1 - paso(1.4, 2.2, c)), 0.15, 0.72 * entre(c, 6.2, 6.4, 6.9, 7.4), paso(7.6, 8.6, c)), mezcla(0.3, 1, paso(5.95, 6.25, c))];
const APRIETA = [4.85, 5.4, 5.95], BAJA = -7, SEVA = 14.5, FIN = 22.5;
// Sale de detrás de los tejados, pasa por encima del pueblo y llega por la derecha; al terminar vuelve por lo alto.
const VIENE = [[-36.5, 1.5, 84.5], [-34, 25, 80], [-52, 17, 33], [-57.5, 12.6, 28.6]], JUNTO = [-66.36, 15.02 - RIEL + 0.02, 30.56], LEJOS = [-63.6, 8.6, 31.6], SUELO = [-65, 7.02, 34];
/** El jefe de estación: sale de detrás de la casita de los boletos, sube la grada y espera donde se para la máquina. */
const [CX, CZ] = TAQUILLA, SUBE = [[CX - 0.1, CZ - 1.95], [4.5, 10.9], [4.5, 9.6], [4.5, 5.6], [4.5, 4.3], [3.3, 3.5], [0.6, 3], [-1.6, 2.4], [-2.4, 1.71]], ALTO_J = 1.5, ALTO_A = 1.75;
function elTren(tr) {
  const jefe = oso('maquinista', { alto: ALTO_J, fase: 0.6 }), el = oso('armadura', { alto: ALTO_A }), G = [jefe.obj, el.obj], chimenea = tr.userData.sueltaChimenea(), llave = el.da(1, COSAS.llaveR(), P.llave);
  const via = paseo(SUBE.map(([x, z]) => enAnden(x, z)), 0.98), vuelve = paseo([...SUBE].reverse().map(([x, z]) => enAnden(x, z)), 0.98), [ox, oz] = enAnden(0, 0), [ux, uz] = enAnden(1, 0), EMPIEZA = 1.2 - via.dura;
  // El aro que se aprieta: seis tornillos, alrededor de la chimenea.
  const m = new Modelo(); m.torno([[0.17, 0.3], [0.235, 0.32], [0.235, 0.42], [0.17, 0.44]], '#ffce5a', { n: 18 }); for (let i = 0; i < 6; i++) m.cil(0.035, 0.035, 0.05, '#17303d', { x: cos(i * 1.047 + 0.3) * 0.24, y: 0.37, z: sin(i * 1.047 + 0.3) * 0.24, rz: PI / 2, ry: -(i * 1.047 + 0.3), n: 6 });
  const aro = new T.Mesh(m.geometria(), mate()); chimenea.add(aro);
  const llamas = [-1, 1].map((n) => pega(el, llama(6), [10.5 * n, -1, -4])), brasa = pega(el, destello('#6fc4ff', 24, 0), [0, -9, 2]), pecho = pega(el, destello('#a8ecff', 20, 0), [0, 34, 25]), chispas = [23, 5.5, 5.5, 5.5, 5.5, 5.5].map((r, j) => pega(el, destello(j ? (j % 2 ? '#ffb32e' : '#ff7a12') : '#ff8a1c', r, 0)));
  const camina = (v, u) => { const [x, z, r, d, brio] = v.en(u), dx = x - ox, dz = z - oz, a = ux - ox, b = uz - oz; jefe.obj.position.set(x, pisoDeAnden(dx * a + dz * b, dz * a - dx * b), z); jefe.obj.rotation.y = r; return { anda: brio, zanco: d / (2 * (ALTO_J / 3.55) * 0.92) }; };
  return {
    G, FIN: SEVA + vuelve.dura + 1, EMPIEZA: min(EMPIEZA, NACE),
    mueve(c, t) {
      tr.userData.averia = (y) => { const q = y + NACE; return [maquinaEn(q), torcida(q), ...humo(q)]; };
      aro.visible = c < 24;
      // El jefe: llega antes que el tren, mira la chimenea, celebra y despide.
      const j = jefe.obj; j.visible = c > EMPIEZA && c < SEVA + vuelve.dura;
      if (j.visible) {
        const quieto = { cielo: 0.45 * paso(1.6, 2.4, c) * (1 - paso(7.6, 8.2, c)), baja: 0.4 * entre(c, 0.8, 1.2, 1.5, 1.8), brinca: c > 6.4 && c < 7.6 ? ((c - 6.4) / 0.6) % 1 : 0, saluda: max(0.95 * entre(c, 6.35, 6.6, 7.4, 7.7), entre(c, 8.1, 8.5, 12.2, 12.9)), brazo: c < 7.75 ? 0 : 1, mece: 0.3 * sin(t * 1.1) }, frente = mezcla(1, 0.35, paso(7.8, 8.5, c));
        const ida = c < 3, anda = camina(ida ? via : vuelve, ida ? c - EMPIEZA : c - SEVA), k = ida ? paso(0.4, 1.3, c) : 1 - paso(SEVA - 0.7, SEVA + 0.1, c), r0 = j.rotation.y;
        j.rotation.y = gira(r0, frente, k);
        jefe.anima(t, funde(anda, quieto, k));
      }
      // Él: entra volando, trabaja por detrás de la chimenea (así se le ve la cara), baja al andén, saluda y se va por donde vino.
      const o = el.obj; o.visible = c > BAJA && c < FIN;
      if (!o.visible) return;
      const k0 = suave((c - BAJA) / (1.7 - BAJA)), k1 = paso(1.2, 2.9, c), k2 = paso(6.5, 7.15, c), k3 = paso(7.05, 7.9, c), ido = suave((c - 15) / (FIN - 15)), arriba = c < 7 ? 1 : max(1 - k3, paso(14.4, 15.4, c)), alza = 0.03 * sin(t * 3.1) * arriba;
      let p = curva(VIENE, k0); if (k1 > 0) p = p.map((n, i) => mezcla(n, JUNTO[i], k1)); if (k2 > 0) p = p.map((n, i) => mezcla(n, LEJOS[i], k2)); if (k3 > 0) p = p.map((n, i) => mezcla(n, SUELO[i], k3));
      if (c > 14.6) p = curva([SUELO, [-63, 12, 36], VIENE[1], VIENE[0]], ido);
      o.position.set(p[0], p[1] + alza + 0.5 * sin(PI * k2) * (1 - k3) + 0.35 * entre(c, 14.4, 15.2, 15.2, 16.4), p[2]);
      const vuelo = max(entre(c, BAJA, BAJA + 1, 0.6, 2.4), paso(15, 16, c));
      o.rotation.set(0.4 * vuelo, c < 9 ? mezcla(mezcla(mezcla(-1.2, -0.6, paso(2.2, 3, c)), 0.5, paso(6.5, 7.2, c)), -0.12, paso(7.5, 8.2, c)) : gira(-0.12, 0.9, paso(14.4, 15.6, c)), 0);
      const giro = APRIETA.reduce((q, s) => q + (paso(s - 0.28, s, c) - paso(s + 0.05, s + 0.27, c)), 0), toca = paso(2.7, 3.15, c) * (1 - paso(6.2, 6.6, c)), con = paso(4.2, 4.6, c) * (1 - paso(6.1, 6.5, c)), tu = torcida(c);
      const C = (h, x = 0, z = 0) => aMedidas([-67 + x + h * sin(tu), 1.9 + RIEL + h * cos(tu), 31.18 + z], o, ALTO_A), a = C(0.93), b = C(0.36), j0 = C(0.36, 0.2, 0.24), hola = entre(c, 8.4, 8.9, 12.6, 13.3);
      P.empuja.en = [-(a[0] - 2), a[1] + 1, a[2] - 15];
      P.floja.en = [b[0] + 21, b[1] - 10, b[2] - 12]; P.aprieta.en = [b[0] + 14, b[1] - 10, b[2] - 7];
      const v = brilla() ? 1 : 0, f = arriba * v; llamas.forEach((l, i) => l.userData.pon((22 + 5 * sin(t * 31 + i * 2)) * f, f)); brasa.userData.pon(24 * f, 0.6 * f); pecho.userData.pon(20 + 2 * sin(t * 2.2), 0.5 * v);
      const s = APRIETA.find((n) => c > n - 0.12 && c < n + 0.3), w = s === undefined ? 0 : c - s + 0.05, z = s === undefined ? 0 : (1 - tope(Math.abs(w - 0.03) / 0.3)) * v, q = max(0, w), e = ALTO_A / 100;
      chispas.forEach((l, i) => { const g = i * 1.26 + (s ?? 0); l.position.set(j0[0] + (i ? (cos(g) * q * 1.7) / e : 0), j0[1] + (i ? (sin(g) * q * 1.5 + 0.35 * q - 3.2 * q * q) / e : 0), j0[2] + (i ? (0.4 * q) / e : 0)); l.userData.pon((i ? 5.5 : 23) * z, z); });
      llave.visible = true;
      el.anima(t, { vuela: arriba, viento: 0.9 * vuelo, propio: true, aire: arriba, suelo: 7.02, saluda: 0.95 * hola, brazo: -1, baja: 0.3 * con + 0.35 * entre(c, 7.75, 7.95, 8, 8.3), cielo: 0.2 * entre(c, 6.2, 6.4, 6.8, 7.2), mece: 0.2 * entre(c, 3.2, 3.4, 4, 4.3) * sin(t * 20),
        manos: [{ capas: [[P.cae, 1], [P.vuela, vuelo], [P.empuja, toca]] }, { capas: [[P.llave, 1], [P.floja, con], [P.aprieta, con * giro]] }] });
    },
    deja() { tr.userData.averia = null; aro.geometry.dispose(); tr.userData.sueltaChimenea(false); },
  };
}

// ── En la hebilla: se cose el traje, colgado del palo del toldo ──
const PALO = [29.3, 28, 8.1], CUELGA = 28.15, ALTO_T = 2.7, GANCHO = [37, 44, 5.5], DESDE = [45.3, 33.6, 4.6];
function elTaller() {
  const s = oso('trepa', { alto: ALTO_T }), o = s.obj, corto = pega(s, COSAS.hiloR(14), [0, -20, 25]), largo = pega(s, COSAS.hiloR(62), [0, -20, 25]), aguja = COSAS.agujaR();
  aguja.scale.setScalar(0.6); s.da(1, aguja, P.entra);
  return {
    G: [o], DURA: 4.4,
    /** `k`: 0, detrás del cerro; 1, en su palo. Llega meciéndose en un hilo largo; con el suyo ya enganchado, el largo se recoge. */
    mueve(t, k) {
      const e = suave(tope(k / 0.86)), de = [DESDE[0] - GANCHO[0], GANCHO[1] - DESDE[1]], hasta = [PALO[0] - GANCHO[0], GANCHO[1] - CUELGA], A0 = Math.atan2(de[0], de[1]), A1 = Math.atan2(hasta[0], hasta[1]), a = mezcla(A0, A1, e), l = mezcla(Math.hypot(...de), Math.hypot(...hasta), e ** 1.6) - 1.4 * sin(PI * e), ya = paso(0.84, 0.98, k), mece = 0.03 * sin(t * 1.15) * ya;
      o.position.set(GANCHO[0] + l * sin(a), GANCHO[1] - l * cos(a), mezcla(DESDE[2], PALO[2], paso(0.1, 0.8, e)));
      o.rotation.set(0, mezcla(-0.5, -0.1, e), mezcla(a, 0, ya) + mece);
      const u = ALTO_T / 100, sube = 1 - paso(0.86, 1, k); largo.visible = sube > 0.01; largo.scale.y = ((l / u + 20) / 62) * max(0.01, sube); largo.position.y = -20 + (1 - sube) * (l / u); corto.visible = k > 0.84;
      // Seis puntadas y un nudo; de cuando en cuando mira cómo va quedando y saluda a quien sube.
      const q = ciclo(t, 23), cose = 1 - entre(q, 13, 13.8, 20.4, 21.2), punto = cose * (0.5 - 0.5 * cos(t * 2.4)), hola = entre(q, 15.6, 16.2, 19, 19.7), mira = entre(q, 13, 13.8, 15.2, 16), trepa = 1 - ya;
      s.anima(t, { voltea: 1, sienta: 1, propio: true, aire: 1, manos: [{ capas: [[P.tela, 1], [P.saluda, 0.9 * hola * (0.82 + 0.18 * sin(t * 7))], [P.hiloA, trepa]] }, { capas: [[P.entra, 1], [P.sale, punto], [P.hiloB, trepa]] }], baja: 0.35 * cose + 0.15 * mira, gira: 0.2 - 0.35 * hola + 0.06 * sin(t * 0.5), ladea: 0.18 * mira });
    },
  };
}

// ── En la palma: el hechicero le da vueltas al mundito ──
const SITIO = [58.3, 50.7, 6.2], ALTO_H = 4.6, LLEGA = [[46, 33, -13], [44, 64, -14], [62, 66, 5], SITIO];
function laPalma() {
  const s = oso('hechicero', { alto: ALTO_H }), o = s.obj, ar = [-1, 1].map((n) => pega(s, aros(12.5), [45 * n, 51, 45])), luz = destello('#c77bff', 1, 0);
  luz.layers.set(1);
  return {
    G: [o, luz], DURA: 4.8,
    mueve(t, k) {
      const e = suave(k), ya = paso(0.84, 1, k), p = curva(LLEGA, e), v = brilla() ? 1 : 0;
      o.position.set(p[0], p[1] + 0.12 * sin(t * 1.7) * ya, p[2]);
      o.rotation.set(0.3 * sin(PI * e), mezcla(1.1, -0.55, paso(0.3, 0.9, k)), 0);
      // Busca; cuando la halla, se le enciende el puntito en el mundo y se queda mirándolo.
      const q = ciclo(t, 21), halla = entre(q, 12, 13.2, 17.4, 18.6), g = 0.9 + 0.35 * sin(t * 0.8);
      ar.forEach((l, i) => l.userData.pon((i ? -1 : 1) * t * (1.1 + 0.5 * halla), ya * v)); ar[0].position.set(-45 - 4 * halla, 51 + 7 * halla, 45 + 5 * halla);
      luz.position.set(ESFERA.x + sin(g) * 1.2, ESFERA.y + 0.45, ESFERA.z + cos(g) * 1.2); luz.userData.pon(1.5 * halla * (1 + 0.12 * sin(t * 6)), 0.95 * halla * ya * v);
      P.busca.en[1] = 42 + 3 * sin(t * 1.3);
      s.anima(t, { vuela: 1, viento: mezcla(0.9, 0.35, ya), propio: true, aire: 1, manos: [{ capas: [[P.vuela, 1 - ya], [P.busca, ya], [P.halla, halla * ya]] }, { capas: [[P.vuela, 1 - ya], [P.busca, ya]] }], gira: ya * (-0.35 - 0.12 * sin(t * 0.7) * (1 - halla)), baja: 0.22 * ya + 0.12 * halla });
    },
  };
}

/** Dónde trabaja cada uno, a la altura del camino. «Tú» mide 7.6 m: cuando se acerca le dejan el paso, y si su saldo lo tiene ahí parado, ese día no vienen. */
export const TRABAJO = { taller: [29.3, 23.3, 8.1], palma: [58.3, 46.5, 6.2] }, CEDE = 9;

/**
 * Los tres. `mueve(t, { h, dia, deUna, tu })` va en cada cuadro; devuelve si acaba de armar a alguien, para que el valle le prepare la sombra y el espejo. `dia.oficio` y `dia.clip` (el
 * segundo del reloj en que empieza) y `dia.avance` (cuánto ha llegado) los ponen las herramientas.
 */
export function oficios(tr) {
  const G = new T.Group(), hechos = {}, k = { taller: 0, palma: 0 }, cede = { taller: false, palma: false }, ARMA = { tren: () => elTren(tr), taller: elTaller, palma: laPalma };
  let antes = null, R = null;
  const arma = (q) => { if (hechos[q]) return false; hechos[q] = ARMA[q](); for (const o of hechos[q].G) { o.traverse((h) => { if (h.isSkinnedMesh) h.frustumCulled = false; }); G.add(o); } return true; };
  return {
    grupo: G,
    mueve(t, { h, dia, deUna, tu }) {
      const toca = dia.oficio ?? oficioDe(dia, h), dt = antes === null ? 0 : tope(t - antes, 0, 0.2);
      let nuevo = false;
      antes = t;
      for (const q of ['taller', 'palma']) {
        if (tu) { const [x, y, z] = TRABAJO[q]; cede[q] = Math.hypot(tu.x - x, tu.y - y, tu.z - z) < CEDE + (cede[q] ? 1.5 : 0); }
        const va = toca === q && !cede[q];
        if (!va && !k[q]) { if (hechos[q]) for (const o of hechos[q].G) o.visible = false; continue; }
        if (va) nuevo = arma(q) || nuevo;
        const s = hechos[q]; k[q] = dia.avance ?? (deUna ? Number(va) : tope(k[q] + ((va ? 1 : -1) * dt) / s.DURA));
        for (const o of s.G) o.visible = k[q] > 0;
        s.mueve(t, k[q]);
      }
      // El tren: la primera vuelta que empiece con tiempo de que el jefe suba la grada. Con las animaciones apagadas, ese día no se descompone.
      // (876) Sin el archivo del tren no hay chimenea que enderezar: se espera a que llegue.
      const tren = toca === 'tren' && tr.userData.listo();
      if (tren && R === null && (!deUna || dia.clip !== undefined)) { nuevo = arma('tren') || nuevo; R = Math.ceil((t + 14 + 4) / VUELTA) * VUELTA - 14; }
      if (tren && dia.clip !== undefined) R = dia.clip + NACE;
      if (tren && R !== null) tr.userData.averiaEn(R);
      if (R !== null) {
        const c = t - R + NACE, s = hechos.tren;
        if (dia.clip === undefined && c > s.FIN + 24) { s.deja(); for (const o of s.G) G.remove(o); delete hechos.tren; R = null; } else s.mueve(c, t);
      }
      return nuevo;
    },
  };
}
