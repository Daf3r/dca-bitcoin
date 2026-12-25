// El 31 de diciembre, de once de la noche a una: la espera con el tazón de uvas, doce campanadas con una uva por golpe y, al terminar, los
// abrazos. Lo lleva la hora de verdad (`reloj`: los segundos desde las doce, negativos antes), así que va todo seguido, nadie cambia de sitio y
// quien abre la app a las 12:10 los encuentra ya abrazándose.
import * as T from 'three';
import { meneo } from './detalles.js';
import { arma, enCapa } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { PISO } from './pueblo.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

/** Cada cuánto suena la campana y cuándo se apaga la última. */
export const GOLPE = 3, FIN = 12 * GOLPE;
const { sin, cos, exp, min, PI } = Math, VERDE = ['#8fb84a', '#c3dc7c'], MORADA = ['#6d2a55', '#a85a86'], LOZA = '#fdf3e0', AZUL = '#3f7fd0', ORO = '#e9ae3c';

// ── Las cosas ──
let racimo = null;
/** Las doce uvas del tazón, de abajo arriba: se van quitando de la última a la primera. */
function doceUvas() {
  racimo ??= (() => {
    const m = new Modelo();
    for (const [n, r, y, a0] of [[6, 4.3, 4.2, 0], [4, 2.5, 6.7, 0.5], [2, 1.2, 8.9, 1.1]]) for (let i = 0; i < n; i++) m.esfera(2.15, VERDE, { x: cos(a0 + (i * 2 * PI) / n) * r, y, z: sin(a0 + (i * 2 * PI) / n) * r, n: 9 });
    return m.geometria();
  })();
  const g = new T.BufferGeometry();
  for (const [k, a] of Object.entries(racimo.attributes)) g.setAttribute(k, a);
  g.setIndex(racimo.index);
  g.boundingSphere = racimo.boundingSphere;
  return g;
}
/** El tazón, entre las dos patitas. `quedan` dice cuántas uvas se ven. */
function tazon() {
  const m = new Modelo();
  m.torno([[0, -5.4], [3.4, -5.4], [3.7, -4.4], [6.2, -0.6], [7.4, 3.6], [7.5, 4.6], [6.7, 4.6], [5.4, 1.4], [0, 0.8]], LOZA, { n: 22 }).torno([[6.55, 0.4], [7.25, 2.7], [7.15, 2.75]], AZUL, { n: 22 });
  const G = arma(m), u = new T.Mesh(doceUvas(), G.children[0].material), una = u.geometry.index.count / 12;
  u.castShadow = true;
  G.add(u);
  for (const h of G.children) h.position.x = 9.5; // la patita izquierda lo toma por el borde
  u.userData.entera = true; // se enseña a trozos: la de lejos no sirve (detalle.js)
  G.userData.quedan = (n) => u.geometry.setDrawRange(0, una * n);
  return enCapa(G);
}
const uva = () => enCapa(arma(new Modelo().esfera(2.3, VERDE, { x: -1.6, y: 6.4, z: 0.6, n: 10 })));
/** La mesita redonda: el frutero con las uvas de todos y dos velas. */
function mesita() {
  const m = new Modelo(), v = new Modelo(), az = semilla(12), H = 0.98, R = 0.92;
  m.cil(0.12, 0.2, H, '#8a5230', { y: H / 2, n: 12 }).cil(0.5, 0.58, 0.09, '#8a5230', { y: 0.045, n: 20 });
  // El mantel cae en ondas, con su orilla dorada.
  const g = new T.CylinderGeometry(R, R, 0.62, 72, 6, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), t = 0.5 - p.getY(i) / 0.62, r = R + t * (0.1 + 0.055 * sin(a * 12)); p.setXYZ(i, cos(a) * r, H - t * 0.62, sin(a) * r); }
  g.computeVertexNormals();
  m.pon(g, (_x, y) => (y < H - 0.54 ? ORO : '#fff8ea')).cil(R, R, 0.03, '#fff8ea', { y: H, n: 40 });
  m.torno([[0, 0], [0.24, 0], [0.26, 0.03], [0.1, 0.09], [0.1, 0.16], [0.5, 0.26], [0.6, 0.36], [0.56, 0.37], [0.3, 0.26], [0, 0.25]], LOZA, { y: H + 0.015, n: 28 }).torno([[0.42, 0.235], [0.56, 0.325], [0.57, 0.32]], AZUL, { y: H + 0.01, n: 28 });
  for (let i = 0; i < 46; i++) {
    const c = i / 46, k = 1 - c, a = i * 2.4, r = 0.5 * Math.sqrt(k), y = H + 0.36 + 0.3 * (1 - k) + 0.03 * az();
    m.esfera(0.085, cos(a) + 0.4 * sin(a * 2) > 0.15 ? MORADA : VERDE, { x: cos(a) * r, y, z: sin(a) * r, n: 8 });
  }
  m.tubo([[0, H + 0.68, 0], [0.03, H + 0.8, 0], [0.11, H + 0.86, 0.02]], 0.022, '#7a5a34', { n: 6, tramos: 8 });
  for (const [x, z] of [[-0.68, 0.24], [0.66, 0.3]]) {
    m.torno([[0, 0], [0.13, 0.01], [0.16, 0.05], [0.07, 0.04]], ORO, { x, y: H + 0.015, z, n: 16 }).cil(0.055, 0.06, 0.34, '#fff6e2', { x, y: H + 0.2, z, n: 12 });
    v.torno([[0, 0], [0.035, 0.035], [0.04, 0.08], [0, 0.19]], '#ffe7a8', { x, y: H + 0.38, z, n: 10 });
  }
  return arma(m, v);
}
/** El golpe se ve: dos ondas doradas salen de la campana. */
function ondas() {
  const G = new T.Group(), g = new T.RingGeometry(0.955, 1, 72);
  for (let i = 0; i < 2; i++) G.add(new T.Mesh(g, new T.MeshBasicMaterial({ color: '#ffc861', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })));
  G.userData.suena = (f) => G.children.forEach((o, i) => { const k = tope((f - i * 0.28) / 1.7); o.scale.setScalar(1.1 + 5.2 * (1 - (1 - k) ** 2)); o.material.opacity = k > 0 && k < 1 ? 0.75 * (1 - k) ** 1.6 : 0; });
  return enCapa(G);
}

// ── Quién está y a qué ritmo come ──
const SITIO = {
  abuela: [-40.4, 101.0, 0.42], osezna: [-38.7, 101.3, -0.42], panadera: [-36.6, 100.1, 0.42], cartero: [-34.6, 100.3, -0.42], maestra: [-30.5, 101.0, 0.36], globero: [-28.5, 101.2, -0.46],
  pescador: [-26.1, 100.9, -0.45], osezno: [-35.2, 105.5, -0.05], musico: [-43.4, 102.8, 0.4],
};
const COMEN = Object.keys(SITIO).filter((q) => q !== 'musico'), TORRE = -0.86;
/** Cuándo toma cada uva, en segundos desde la primera campanada. Todos van al compás; el osezno se distrae y al final se las come corriendo. */
const COMPAS = Object.fromEntries(COMEN.map((q, i) => [q, Array.from({ length: 12 }, (_, n) => n * GOLPE + 0.12 + ((i * 5) % 8) * 0.05)]));
COMPAS.osezno = [0.6, 5.4, 10.4, 15.8, 21.4, 26.8, 28.8, 30.3, 31.7, 33, 34.2, 35.3];
/** Por dónde va: cuántas se ha comido, cuánto lleva del bocado (0 a 1) y si va una en el aire. */
function bocado(l, u) {
  let n = -1;
  while (n < 11 && l[n + 1] <= u) n++;
  if (n < 0) return [0, 1, false];
  const w = tope((u - l[n]) / min(1.7, (l[n + 1] ?? FIN) - l[n]));
  return [n + (w > 0.2 ? 1 : 0), w, w > 0.2 && w < 0.56];
}
const ventana = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));

/** @param {{ pieza: any, lleva: any, chispa: any, conChispa: any, abraza: any, brasas: any[], reloj: (t: number) => number }} con lo que presta momentos.js */
export function finDeAno({ pieza, lleva, chispa, conChispa, abraza, brasas, reloj }) {
  let u = -600, fiesta = null, tazas = {}, sueltas = {}, onda = null;
  const espera = (q, i) => (t, s) => {
    const [, , ry] = SITIO[q], nino = q === 'osezno' || q === 'osezna';
    // De ratos alguien mira la torre; en el último medio minuto, todos.
    const v = (t + i * 4.3) % 23, mira = Math.max(ventana(v, 2, 3, 5.4, 6.4) * 0.7, paso(-24 + i * 0.5, -21.5 + i * 0.5, u)), n = (((t + i * 0.2) % 0.62) / 0.62);
    s.obj.rotation.y = mezcla(ry, TORRE, mira);
    const [, w] = bocado(COMPAS[q], u), toma = paso(0, 0.2, w), boca = ventana(w, 0.24, 0.48, 0.62, 0.95), mastica = u > 0 ? ventana(w, 0.5, 0.62, 0.92, 1) : 0;
    const derecha = w < 0.24 ? [V.cuna, V.pizca, toma] : w < 0.62 ? [V.pizca, V.bocado, boca] : [V.cuna, V.bocado, boca];
    return {
      propio: true, manos: [V.cuna, derecha], cielo: 0.42 * mira * (1 - boca), gira: (1 - mira) * 0.2 * sin(t * 0.5 + i * 2), mece: 0.5 * sin(t * 1.7 + i) * (1 - mira) + 0.3 * mastica * sin(t * 13),
      baja: 0.12 * toma * (1 - boca) + 0.06 * mastica * (1 + sin(t * 13)) + (nino ? (1 - mira) * 0.3 * ventana(v, 9, 9.6, 11.4, 12) : 0), brinca: nino && u > -9 && u < -0.6 ? n : 0,
    };
  };
  /** Con la última uva: los brazos arriba, y de ahí a los abrazos. */
  const celebra = (q, i) => {
    const parejas = { abuela: 0, osezna: 0, panadera: 1, cartero: 1, maestra: 2, globero: 2 }, sigue = q in parejas ? abraza(parejas[q]) : conChispa(q === 'osezno' ? 1 : 4), antes = espera(q, i);
    return (t, s) => {
      if (u < FIN) return antes(t, s);
      const d = u - FIN, [, , ry] = SITIO[q];
      if (d < 3.4) {
        s.obj.rotation.y = mezcla(TORRE, ry * 0.4, paso(0, 0.7, d));
        const k = paso(0.05, 0.5, d) * (q in parejas ? 1 - paso(2.8, 3.4, d) : 1);
        return { propio: true, manos: k < 0.5 && d < 1 ? [V.cuna, V.cuna] : undefined, saluda: k, brazo: 0, cielo: 0.5 * k, brinca: d > 0.4 && d < 2.9 ? ((d * 1.6 + i * 0.13) % 1) : 0, mece: sin(t * 3) * k };
      }
      return q in parejas ? sigue(d - 3.4 + 12.4, s) : { ...sigue(t, s), cielo: 0.5 };
    };
  };
  return () => ({
    luz: [-36, 4, 103, 13],
    estan: {
      ...Object.fromEntries(COMEN.map((q, i) => [q, [...SITIO[q], celebra(q, i)]])),
      musico: [...SITIO.musico, (t, s) => {
        // Toca mientras esperan, calla para oír la campana y arranca otra vez con la fiesta.
        const calla = ventana(u, -14, -12, FIN, FIN + 0.8), mira = ventana(u, -13, -11, FIN, FIN + 1);
        s.obj.rotation.y = mezcla(SITIO.musico[2], -0.7, mira);
        return { toca: 1 - calla, propio: true, mece: sin(t * 2.6) * (1 - calla), cielo: 0.4 * mira + (u > FIN ? 0.5 : 0) };
      }],
    },
    saca: () => { onda = pieza('ondas', ondas, -56.3, PISO + 8.3, 95.4); return [pieza('mesita', mesita, -37.4, PISO, 104.7), onda]; },
    lleva: () => {
      fiesta = null;
      tazas = Object.fromEntries(COMEN.map((q) => [q, lleva(q, 'tazon', 0, tazon, V.cuna)]));
      sueltas = Object.fromEntries(COMEN.map((q) => [q, lleva(q, 'uva', 1, uva, V.bocado)]));
      return Object.values(tazas);
    },
    /** La campana, golpe a golpe: el ángulo al que cuelga. Después de las doce repica. */
    get golpe() { return u < 0 || u > FIN ? null : meneo(u % GOLPE); },
    campana: () => (u > FIN && u < 1800 ? 1 : 0),
    /** Mientras esperan y suenan las campanadas, el cielo calla. */
    get calla() { return u > -20 && u < FIN; },
    get estalla() { return u >= FIN && u < 1800; },
    mueve(t) {
      u = reloj(t);
      const ya = u >= FIN;
      onda.userData.suena(u >= 0 && !ya ? u % GOLPE : -1);
      for (const q of COMEN) {
        const [n, , vuela] = bocado(COMPAS[q], u), c = tazas[q];
        c.userData.quedan ??= c.children[0].userData.quedan;
        c.userData.quedan(12 - n);
        c.visible = u < FIN + 0.5;
        c.scale.setScalar(Math.max(0.001, 1 - paso(FIN + 0.15, FIN + 0.5, u)));
        sueltas[q].visible = vuela && !ya;
      }
      if (ya !== fiesta) {
        fiesta = ya;
        brasas.length = 0;
        for (const q of ['osezno', 'pescador']) chispa(q).visible = ya;
        if (!ya) brasas.length = 0;
      }
    },
  });
}
