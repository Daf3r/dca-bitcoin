// La cápsula del tiempo (573). Las cartas selladas del libro están en un cofre enterrado bajo la ceiba, con una cinta por carta: cada quien, su color. El
// día en que se abre alguna, el cartero lo desentierra, el pueblo se junta con el farol y la maestra la lee. Aquí no llega nada de lo que dicen.
import * as T from 'three';
import { halos } from './camino.js';
import { arma, enCapa } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { Modelo, paso, semilla, tope } from './util.js';

const { PI, cos, sin, abs, floor, max, sign } = Math, MAD = '#a3643a', MAD2 = '#8a4f2d', ORO = '#f2b83e', ORO2 = '#d99a2b', TIERRA = '#8a6242', TIERRA2 = '#a47a54', PAPEL = '#fff6e2';
const CINTAS = ['#e8573c', '#2f9ba0', '#8a5fd0', '#e76aa8', '#3f7fd0', '#5da04a'];
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
/** Dónde está enterrado, al pie de la ceiba, y dónde lo ponen al sacarlo. */
export const HOYO = [-39.5, 94.9], FUERA = [-38.9, 98.3];

/** De qué color va la cinta de cada quien, y el cofre abierto: caja, luz y sobres en su grupo. */
const cinta = (i) => CINTAS[i % CINTAS.length];
/** La caja, sin la tapa, y la tapa con su bisagra en el origen. En metros: 1.5 de ancho. */
const W = 1.5, D = 0.94, H = 0.62;
function caja(m) {
  m.bloque(W, H, D, MAD, { y: H / 2, r: 0.05 });
  for (const y of [0.16, 0.36]) m.sin(() => m.bloque(W + 0.012, 0.022, D + 0.012, MAD2, { y, r: 0.005 }));
  for (const x of [-0.56, 0.56]) m.bloque(0.15, H + 0.02, D + 0.05, ORO2, { x, y: H / 2, r: 0.03 });
  m.bloque(W + 0.05, 0.09, D + 0.05, ORO2, { y: 0.05, r: 0.03 });
  for (const s of [-1, 1]) m.pon(new T.TorusGeometry(0.11, 0.028, 8, 16, PI), '#6d5a48', { x: s * (W / 2 + 0.03), y: 0.36, ry: PI / 2, rz: PI });
}
function tapa(m, abierta = false) {
  const medio = (r, w, c, x = 0) => m.pon(new T.CylinderGeometry(r, r, w, m.redondo(22), 1, false, 0, PI), c, { x, z: D / 2, rz: PI / 2, sz: 1 });
  medio(D / 2 + 0.01, W, MAD);
  for (const x of [-0.56, 0.56]) medio(D / 2 + 0.04, 0.15, ORO2, x);
  if (!abierta) return;
  // Por dentro: el canto de madera, sus dos flejes y el forro.
  m.bloque(W + 0.02, 0.06, D + 0.04, MAD2, { z: D / 2, y: 0.02, r: 0.02 });
  for (const x of [-0.56, 0.56]) m.bloque(0.15, 0.07, D + 0.09, ORO2, { x, z: D / 2, y: 0.02, r: 0.02 });
  m.bloque(W - 0.52, 0.05, D - 0.24, '#8d3546', { z: D / 2, y: -0.004, r: 0.02 });
}
const chapa = (m) => m.bloque(0.26, 0.3, 0.05, ORO, { y: H - 0.05, z: D / 2 + 0.04, r: 0.05 }).cil(0.045, 0.045, 0.04, '#5b3a22', { y: H - 0.02, z: D / 2 + 0.07, rx: PI / 2, n: 10 }).bloque(0.03, 0.09, 0.03, '#5b3a22', { y: H - 0.09, z: D / 2 + 0.07, r: 0.008 });
/** La tierra removida: un ruedo de terrones y las losas que se levantaron. `hondo`: con el hoyo a la vista. */
function tierra(m, hondo) {
  const az = semilla(31);
  m.pon(new T.SphereGeometry(1, 24, 10, 0, PI * 2, 0, PI / 2), TIERRA, { y: -0.03, sx: 1.18, sy: hondo ? 0.16 : 0.24, sz: 0.86 });
  if (hondo) m.cil(0.82, 0.82, 0.05, '#4d3424', { y: 0.13, sz: 0.62, n: 22 });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.82 + az() * 0.4; m.pon(new T.IcosahedronGeometry(0.05 + az() * 0.09, 0), i % 3 ? TIERRA : TIERRA2, { x: cos(a) * r, y: 0.05 + az() * 0.07, z: sin(a) * r * 0.74, ry: az() * 6, sy: 0.8 }); }
  for (const [x, z, g] of [[1.42, 0.16, 0.3], [1.36, 0.3, 0.9], [-1.4, -0.1, 0.2]]) m.bloque(0.44, 0.1, 0.3, g > 0.5 ? '#d9b27c' : '#c99f69', { x, y: g > 0.5 ? 0.15 : 0.05, z, ry: g, r: 0.03 });
}
/** Una estaquita por carta, con la cinta de quien la selló. */
function cintas(m, l) {
  l.slice(0, 7).forEach((c, i, van) => {
    const a = van.length > 1 ? (i / (van.length - 1) - 0.5) * 2 : 1, x = a * 0.98, z = -0.62 + Math.abs(a) * 0.26, color = cinta(c), alto = 1.12 + (i % 2) * 0.16;
    m.cil(0.028, 0.034, alto, '#c98d4b', { x, y: alto / 2 - 0.05, z, rz: -a * 0.12, n: 7 });
    m.en({ x: x + a * 0.06, y: alto - 0.1, z: z + 0.04 }, () => {
      m.pon(new T.SphereGeometry(0.055, 10, 8), color);
      for (const s of [-1, 1]) m.pon(new T.SphereGeometry(0.1, 12, 8), color, { x: s * 0.1, y: 0.02, sy: 0.62, sz: 0.36, rz: s * 0.45 }).tubo([[0, 0, 0.01], [s * 0.05, -0.13, 0.03], [s * 0.1, -0.29, 0.01]], (t) => 0.034 - 0.012 * t, color, { n: 5, tramos: 5 });
    });
  });
}

/** Los sobres que asoman del cofre abierto. */
function sobres(m) {
  for (const [x, g, y] of [[-0.42, 0.25, 0.02], [0.02, -0.12, 0.08], [0.4, 0.3, 0]]) m.en({ x, y, rz: g, rx: -0.2 }, () => {
    m.bloque(0.46, 0.32, 0.03, PAPEL, { r: 0.01 });
    for (const q of [-1, 1]) m.tubo([[q * 0.22, 0.15, 0.017], [0, -0.01, 0.022]], 0.007, '#dcc79c', { n: 5, tramos: 2 });
    m.cil(0.055, 0.06, 0.02, '#c9402c', { z: 0.025, rx: PI / 2, n: 12 });
  });
}
const resplandor = (y) => halos([[0, y + H + 0.35, 0.2, 1.7]], '#ffc860', 0.55);
/** El cofre abierto de la escena, sobre su cajón: la luz de dentro, los sobres y la tapa, que respira. */
function abierto() {
  const m = new Modelo(), l = new Modelo(), v = new Modelo(), s = new Modelo(), Y = 0.45;
  for (const x of [-0.55, 0.55]) m.bloque(0.16, 0.36, 0.8, '#b98147', { x, y: 0.18, r: 0.03 });
  m.bloque(1.7, 0.1, 1.04, '#c98d4b', { y: 0.4, r: 0.03 }).en({ y: Y }, () => { caja(m); chapa(m); });
  v.bloque(W - 0.16, 0.03, D - 0.16, '#ffe1a0', { y: Y + H + 0.004, r: 0.01 });
  tapa(l, true);
  sobres(s);
  const G = arma(m, v), T1 = arma(l), S1 = arma(s), luz = resplandor(Y);
  T1.position.set(0, Y + H, -D / 2);
  S1.position.set(0, Y + H + 0.1, 0.05);
  G.add(T1, luz, S1);
  G.userData.mueve = (t) => {
    T1.rotation.x = -1.72 + 0.03 * sin(t * 1.2);
    luz.scale.setScalar(1 + 0.06 * sin(t * 1.9));
    S1.position.y = Y + H + 0.1 + 0.035 * sin(t * 1.1);
  };
  G.userData.mueve(0);
  return enCapa(G);
}

/** El de siempre: enterrado, con la tapa fuera, mientras haya cartas selladas. Se rehace solo si cambian sus cintas. */
export function cofreEnterrado(PISO) {
  const G = new T.Group();
  G.position.set(HOYO[0], PISO, HOYO[1]);
  let puesto = null;
  return {
    grupo: G,
    /** @param {{ cintas: number[], abierto?: boolean } | undefined} c lo que manda la portada @param {boolean} escena si la plaza ya lo está sacando.
     * `abierto`: hoy se abre una carta y en la plaza hay otra fiesta (o ya se fueron a dormir): el cofre las espera abierto en su sitio. */
    pon(c, escena) {
      const k = !escena && (c?.cintas?.length || c?.abierto) ? `${Boolean(c.abierto)}${c.cintas}` : '';
      G.visible = Boolean(k);
      if (!k || k === puesto) return;
      puesto = k;
      G.traverse((h) => h.geometry?.dispose());
      G.clear();
      const m = new Modelo();
      tierra(m);
      m.en({ y: c.abierto ? -0.2 : -0.44, rx: 0.1, rz: -0.07, ry: 0.12 }, () => {
        caja(m);
        chapa(m);
        m.en({ y: H, z: -D / 2, rx: c.abierto ? -1.72 : 0 }, () => tapa(m, c.abierto));
        if (c.abierto) m.bloque(W - 0.16, 0.03, D - 0.16, '#ffe1a0', { y: H + 0.004, r: 0.01 }).en({ y: H + 0.1, z: 0.05 }, () => sobres(m));
      });
      cintas(m, c.cintas);
      // De una pieza y sin sombra propia (la ceiba ya se la da): está ahí todo el año y no debe pesar.
      G.add(...enCapa(arma(m, null, null, false)).children);
      if (c.abierto) G.add(enCapa(resplandor(-0.2)));
    },
    get sitio() { return G.visible ? HOYO : null; },
  };
}

/** La pala corta: el mango termina en la patita de arriba y no llega a la cara. */
function pala() {
  const m = new Modelo();
  m.en({ rx: -0.18, rz: -0.3 }, () => {
    m.cil(1.6, 1.6, 38, '#c98d4b', { y: -15.5, n: 9 });
    const f = new T.Shape();
    f.moveTo(-7, 0).lineTo(7, 0).lineTo(7, -9).quadraticCurveTo(5.2, -16.5, 0, -19).quadraticCurveTo(-5.2, -16.5, -7, -9).closePath();
    m.en({ y: -33 }, () => m.placa(f, 1.5, '#8f99a6', { bisel: 0.4 })).cil(2.3, 2, 6, '#7b8591', { y: -34, n: 10 });
  });
  return enCapa(arma(m));
}
/** El farol de mano: cuelga de la patita. En medidas de oso. */
function farol() {
  const m = new Modelo(), v = new Modelo(), HIERRO = '#4a4640';
  m.tubo([[-6, -13, 0], [-6.4, -4, 0], [0, 1.4, 0], [6.4, -4, 0], [6, -13, 0]], 0.75, HIERRO, { n: 6, tramos: 18 });
  m.en({ y: -28 }, () => {
    m.cil(8.6, 7.6, 2.6, HIERRO, { y: -1, n: 18 }).cil(8, 4.4, 4.4, HIERRO, { y: 14.6, n: 18 }).cil(3, 2.4, 2.4, HIERRO, { y: 18, n: 12 });
    for (let i = 0; i < 4; i++) { const a = i * (PI / 2) + 0.4; m.cil(0.55, 0.55, 12.6, HIERRO, { x: cos(a) * 7.2, y: 6.4, z: sin(a) * 7.2, n: 5 }); }
    v.cil(6.1, 5.4, 12, '#ffd58a', { y: -21.8, n: 16 });
  });
  const G = arma(m, v);
  G.add(halos([[0, -21, 5, 1.25]], '#ffb95a', 0.6));
  return enCapa(G);
}
/** La carta, abierta entre las dos patitas: por fuera, el lacre; por dentro, sus renglones. Lo que dice no se lee: es de quien la abra en el libro. */
function carta() {
  const m = new Modelo();
  m.en({ x: -20.5, y: 1, z: 3.5, rx: -0.42 }, () => {
    m.bloque(41, 29, 0.8, PAPEL, { r: 0.3 });
    for (const y of [-4.8, 4.8]) m.sin(() => m.bloque(40.6, 0.5, 0.3, '#e2d2ae', { y, z: 0.45, r: 0.05 }));
    m.cil(3.1, 3.4, 1.2, '#c9402c', { y: 4.8, z: 0.9, rx: PI / 2, n: 18 }).cil(1.9, 1.9, 0.5, '#e8705c', { y: 4.8, z: 1.6, rx: PI / 2, n: 14 });
    for (let i = 0; i < 7; i++) m.sin(() => m.bloque(i % 3 === 2 ? 20 : 33, 0.8, 0.3, '#b9a583', { x: i % 3 === 2 ? 6.5 : 0, y: 10 - i * 3.3, z: -0.55, r: 0.1 }));
  });
  return enCapa(arma(m));
}
/** El sobre con su lacre, en la punta de los dedos. */
function sobre() {
  const m = new Modelo();
  m.en({ x: 2, y: 9, z: 3, rz: -0.12 }, () => {
    m.bloque(23, 15.5, 1.3, PAPEL, { r: 0.6 });
    for (const s of [-1, 1]) m.tubo([[s * 11, 7.2, 0.8], [0, -0.6, 1]], 0.32, '#dcc79c', { n: 5, tramos: 2 });
    m.cil(2.5, 2.8, 1, '#c9402c', { y: -0.6, z: 1.1, rx: PI / 2, n: 16 });
  });
  return enCapa(arma(m));
}

/** @param {any} c las manos del motor (momentos.js) @param {number} PISO el suelo de la plaza */
export function capsula({ pieza, lleva, hoy }, PISO) {
  const VUELTA = 26;
  const hoyo = () => { const m = new Modelo(); tierra(m, true); m.pon(new T.SphereGeometry(1, 18, 8, 0, PI * 2, 0, PI / 2), TIERRA2, { x: -1.25, z: -0.5, y: -0.05, sx: 0.8, sy: 0.55, sz: 0.6 }); return enCapa(arma(m)); };
  const dentro = () => { const m = new Modelo(); m.en({ rx: 0.1, rz: -0.07, ry: 0.12 }, () => { caja(m); chapa(m); m.en({ y: H, z: -D / 2 }, () => tapa(m)); }); return enCapa(arma(m)); };
  // De 0 a 1: lo que va de cavar a tenerlo fuera. Pasa a la media hora de empezar, y en ese momento el cambio dura un segundo.
  let K = null, visto = 0;
  const h = () => { const { capsula: c, hora } = hoy(); return c?.hora ? c.hora() - c.abre : hora - 17; };
  function ya(t) {
    if (K !== null && abs(t - visto) < 0.05) return K;
    const si = h() < 0.5 && h() > -1 ? 0 : 1, dt = t - visto;
    K = K === null || dt < 0 || dt > 1 ? si : K + sign(si - K) * Math.min(abs(si - K), dt);
    visto = t;
    return K;
  }
  /** Cada vuelta, la maestra lee un rato y, al terminar, aplauden. */
  /** Enseña su sobre a un lado, a la altura del hombro: más arriba le rozaría el cachete. */
  const ENSENA = { en: [51, 60, 27], dedos: [0.12, 0.72, 0.6], palma: [-0.3, -0.3, 0.9], polo: [54, 28, 0] };
  const lee = (u) => entre(u, 1.5, 2.6, 17.4, 18.6), fin = (u) => entre(u, 18.4, 19, 22.4, 23.4), palmas = (k, t, f) => [V.junta, V.abre, k * (0.24 + 0.24 * sin(t * 7.2 + f))];
  const oye = (l, f) => (t) => { const u = ciclo(t, VUELTA), a = ya(t) * fin(u); return { propio: true, manos: [palmas(a, t, f), palmas(a, t, f)], gira: 0.3 * l, baja: 0.16 - 0.12 * ya(t), mece: 0.35 * sin(t * 1.1 + f) + 0.5 * a * sin(t * 3.6 + f) }; };
  return () => {
    const c = pieza('cofre', abierto, FUERA[0], PISO, FUERA[1], 0.06), d = pieza('cofre en el hoyo', dentro, HOYO[0], PISO, HOYO[1]), papel = lleva('maestra', 'carta', 1, carta, V.diario), suyo = lleva('osezno', 'sobre', 1, sobre, V.vaso);
    return {
      luz: [FUERA[0], PISO + 2.2, FUERA[1] + 1.2, 9],
      estan: {
        // El cartero cava media hora de cara al hoyo; cuando el cofre sale, se voltea y descansa en la pala, a su lado.
        cartero: [-37.9, 96.45, 0.35, (t, s) => { const k = 0.5 + 0.5 * sin(t * 1.5), q = 1 - ya(t), va = 4 * q * (1 - q); s.obj.position.set(-37.9, PISO, 96.45); s.obj.rotation.set(0, 0.35 - 2.68 * q, 0); return { anda: 0.5 * va, zanco: 0.8 * q, propio: true, manos: [[V.escobaB, V.junta, 0.3 * k * q], [V.escobaA, V.vaso, 0.4 * k * q]], baja: 0.1 + (0.25 - 0.2 * k) * q, gira: -0.42 * (1 - q), mece: 0.4 * q * sin(t * 1.5) + 0.2 * (1 - q) * sin(t) }; }],
        abuela: [-33.7, 98.6, -0.66, (t) => ({ propio: true, manos: [V.junta, { capas: [[V.pregon, 1], [V.vara, 0.12 + 0.06 * sin(t * 0.8)]] }], gira: -0.25, cielo: 0.08, mece: 0.25 * sin(t * 0.9) })],
        maestra: [-41.3, 100.4, 0.55, (t) => { const u = ciclo(t, VUELTA), q = ya(t), k = q * lee(u), mira = entre(u, 8.6, 9.3, 10.8, 11.6); return { propio: true, manos: [{ capas: [[V.junta, 1], [V.diario, q * (0.6 + 0.4 * k)]] }, { capas: [[V.junta, 1 - q], [V.diario, q]] }], baja: 0.34 * k * (1 - mira), gira: 0.12 * k * sin(t * 1.4) + 0.3 * mira, cielo: 0.1 * mira, mece: 0.3 * sin(t * 1.1) }; }],
        osezna: [-42.3, 104.3, 1.2, (t) => { const u = ciclo(t, VUELTA), a = ya(t) * fin(u); return { propio: true, manos: [palmas(a, t, 1), palmas(a, t, 1)], gira: 0.45, cielo: 0.16, brinca: a && u > 18.8 && u < 20 ? ((u - 18.8) % 0.6) / 0.6 : 0, mece: 0.4 * sin(t * 1.5) }; }],
        osezno: [-34.0, 104.7, -1.05, (t) => { const u = ciclo(t, VUELTA), a = ya(t); return { propio: true, manos: [V.junta, { capas: [[V.junta, 1], [V.vaso, a * (1 - fin(u))], [ENSENA, a * entre(u, 18.4, 20, 21.8, 23.4)]] }], gira: -0.45, cielo: 0.12, brinca: !a && ciclo(t, 5) < 0.6 ? ciclo(t, 5) / 0.6 : 0, mece: 0.45 * sin(t * 1.7 + 1) }; }],
        panadera: [-30.5, 101.7, -0.85, (t) => { const { manos: _m, ...h } = oye(-1, 2)(t); return h; }, { suyo: true }], // no suelta la canasta para aplaudir
      },
      saca: () => [c, d, pieza('hoyo', hoyo, HOYO[0], PISO, HOYO[1])],
      lleva: () => [lleva('cartero', 'pala corta', 1, pala, V.escobaA), lleva('abuela', 'farol', 1, farol, V.pregon), papel, suyo],
      mueve(t) {
        const k = ya(t);
        // El que sale crece y el del hoyo se va: en un segundo, y casi siempre ya pasó.
        for (const x of c.children) x.visible = k > 0.02;
        for (const x of d.children) x.visible = k < 0.98;
        if (k < 0.98) d.children[0].position.y = -0.42 + 0.5 * tope(h() / 0.5) + 0.02 * max(0, sin(t * 1.5)); // va saliendo con la hora
        c.userData.mueve(t);
        papel.visible = suyo.visible = k > 0.5;
      },
    };
  };
}
