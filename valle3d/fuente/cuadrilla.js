// Quienes levantan la biblioteca (540; el edificio está en obra.js). Entre semana y el sábado, por la tarde, los vecinos dejan la plaza y se van
// al solar: una cadena pasa piedras, ladrillos, tejas o libros de mano en mano hasta quien los coloca, y la última semana todos pintan. El
// domingo que se inaugura, la abuela corta el listón.
import * as T from 'three';
import { suelo } from './camina.js';
import { arma, enCapa } from './enseres.js';
import { banderines } from './enseres-ano.js';
import { TOMA as V } from './gestos.js';
import { andamioDe, bote, enObra, SOLAR, tierra } from './obra.js';
import { maceta } from './pueblo.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { sin, cos, PI, floor, abs, max, min } = Math, F = SOLAR.al / 2;
/** Desde dónde se mira cuando el pueblo está aquí (montar.js: `VISTAS`). `gira` y `alto`: en la franja de Historia, para que quepa quien está en el andamio y no tape el árbol (franjas.js). */
export const MIRADOR_OBRA = { p: [-0.4, 14.6, 111], o: [-10.6, 2.3, 84.3], fov: 27, gira: 0.3, alto: 10.4 };
const ANIL = '#4f78c8', BLANCO = '#fffaf0', MAD = '#a9683a', MADC = '#d39a5b', LADRILLO = ['#c9774f', '#bf6b45', '#d1845c'], LOMOS = ['#e8573c', '#ffd05e', '#2f9ba0', '#f58db0', '#7fb552', '#8a5fd0'];
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
/** La patita estirada hacia la pared, abajo y arriba; y la que sostiene un pincel por delante. */
/** La brocha contra la pared, con la patita a la altura `y`, para quien está girado `a` de cara a su lado: la patita va delante, donde se ve, y las cerdas llegan al muro. */
const BROCHA = (a, y) => ({ en: [38 * cos(a) + 31 * sin(a), y, 38 * sin(a) - 31 * cos(a)], dedos: [0.15 * cos(a) + 0.99 * sin(a), 0.1, 0.15 * sin(a) - 0.99 * cos(a)], palma: [0, -1, 0.1], polo: [42, y * 0.75 - 9, -6] });
/** Pintan frente a frente, cada uno a un lado de lo que pintan. */
const CARTERO_PINTA = 1.5, GLOBERO_PINTA = 1.25, BROCHAS = [[BROCHA(CARTERO_PINTA, 31), BROCHA(CARTERO_PINTA, 63)], [BROCHA(GLOBERO_PINTA, 20), BROCHA(GLOBERO_PINTA, 43)]]; // el globero pinta lo de abajo, sin pasarse la patita por la cara
/** Quien recibe de un osezno baja la patita hasta la suya. */
const BAJITO = { en: [37, 30, 28], dedos: [0.8, -0.2, 0.55], palma: [0, 1, 0], polo: [38, 16, 0] };
const PINCEL = { en: [11, 41, 33], dedos: [-0.35, -0.2, 0.9], palma: [-0.5, -0.8, 0], polo: [38, 30, 4] };

// ── Lo que pasa de mano en mano, en metros y con el centro en el origen ──
const PASAN = {
  estaca: (m) => m.cil(0.06, 0.03, 0.95, MADC, { rz: PI / 2, n: 7 }).cil(0.08, 0.08, 0.1, '#e0452f', { x: -0.43, rz: PI / 2, n: 7 }),
  piedra: (m) => m.pon(new T.DodecahedronGeometry(0.27, 1), '#b3afa2', { sy: 0.78, sx: 1.12 }),
  ladrillos: (m) => { for (const [x, y, z, c] of [[0, -0.1, -0.13, 0], [0, -0.1, 0.13, 1], [0.03, 0.08, 0, 2]]) m.bloque(0.52, 0.17, 0.25, LADRILLO[c], { x, y, z, r: 0.02 }); },
  viga: (m) => m.bloque(1.5, 0.15, 0.17, MADC, { r: 0.03 }).cil(0.05, 0.05, 0.01, MAD, { x: 0.755, rz: PI / 2, n: 10 }),
  tejas: (m) => { for (let i = 0; i < 4; i++) m.pon(new T.CylinderGeometry(0.17, 0.2, 0.52, 14, 1, true, -PI / 2, PI), ['#d9694a', '#cf5a3e', '#e0785a'][i % 3], { y: -0.16 + i * 0.075, rx: PI / 2 }).pon(new T.CylinderGeometry(0.2, 0.17, 0.52, 14, 1, true, PI / 2, -PI), '#9c4430', { y: -0.17 + i * 0.075, rx: PI / 2 }); },
  libros: (m) => { [[0.42, 0.3, 0], [0.38, 0.28, 0.14], [0.4, 0.27, -0.1], [0.34, 0.25, 0.2]].forEach(([a, b, r], i) => m.en({ y: -0.18 + i * 0.11, ry: r }, () => m.bloque(a, 0.1, b, LOMOS[i], { r: 0.015 }).bloque(a - 0.02, 0.07, b - 0.02, BLANCO, { x: 0.025, z: 0.02, r: 0.01 }))); },
  macetas: (m) => maceta(m, 0, -0.24, 0, 0.42, semilla(9)),
};
/** Qué se pasa con `k` tardes ya hechas, de qué lado empieza la cadena, y dónde y a qué altura se coloca. */
function tarea(k) {
  if (k >= 22) return { que: k === 22 ? 'libros' : 'macetas', d: -1, pone: [0, 0.9, F + 0.3] };
  if (k >= 17) return null; // se repella y se pinta
  const que = k === 0 ? 'estaca' : k < 6 ? 'piedra' : k < 12 ? 'ladrillos' : k < 14 ? 'viga' : 'tejas', alto = [0.3, 0.45, 0.95, 1.5, 2.1, 2.8, 3.4][tope(k - 6, 0, 6)];
  return { que, d: 1, pone: k < 6 ? [2.7, -0.1, F + 0.2] : [2.3, alto, k < 12 ? F - 0.1 : F + 0.35] };
}
const enGrupo = (hace) => { const m = new Modelo(); hace(m); return arma(m); };

const MEDIO = 2.5; // lo que tarda algo en pasar de uno a otro
const cerca = (a, b) => { const d = abs((((a - b) % 2) + 3) % 2 - 1); return 1 - paso(0.16, 0.56, d); }; // de 1, justo en ese momento, a 0

/** El plano, abierto entre las dos patitas: papel azul con la casa en blanco. En medidas de oso. */
function plano() {
  return enCapa(enGrupo((m) => m.en({ x: -20.5, y: 1.5, z: 3.5, rx: -0.42 }, () => {
    m.bloque(41, 27, 0.7, '#3f74b5', { r: 0.3 }).bloque(42.4, 28.4, 0.5, '#f3ead6', { z: -0.25, r: 0.3 });
    for (const z of [0.45, -0.6]) {
      const raya = (x, y, w, h, rz = 0) => m.bloque(w, h, 0.25, '#eaf3ff', { x, y, z, rz, r: 0.1 });
      raya(0, -8, 28, 0.9); raya(-13.5, -2.4, 0.9, 11); raya(13.5, -2.4, 0.9, 11); raya(0, 3, 28, 0.9); raya(-7.6, 6.2, 16.4, 0.9, 0.42); raya(7.6, 6.2, 16.4, 0.9, -0.42); raya(0, -4.6, 5, 0.8); raya(-2.4, -6.2, 0.8, 4); raya(2.4, -6.2, 0.8, 4);
      for (const x of [-8.4, 8.4]) { raya(x, -0.4, 5, 0.7); raya(x, -4.4, 5, 0.7); raya(x - 2.3, -2.4, 0.7, 4.6); raya(x + 2.3, -2.4, 0.7, 4.6); }
    }
  })));
}
/** La brocha, con el mango en la patita y las cerdas hacia fuera; `tono`, la pintura. */
const brocha = (tono) => (l) => enCapa(enGrupo((m) => m.cil(1.1, 1.4, 13, MADC, { x: 3 * l, rz: PI / 2, n: 9 }).bloque(3.4, 3, 8.6, '#c9d2d6', { x: 10.6 * l, r: 0.5 }).bloque(5.4, 2.5, 8.2, '#e8d3a8', { x: 14.4 * l, r: 0.8 }).bloque(3.4, 2.8, 8.4, tono, { x: 17 * l, r: 1 })));
const pincel = (tono) => () => enCapa(enGrupo((m) => m.en({ rx: -0.5 }, () => m.cil(0.7, 0.9, 13, MADC, { z: 5, rx: PI / 2, n: 8 }).cil(1.2, 1.1, 2.4, '#c9d2d6', { z: 12.4, rx: PI / 2, n: 9 }).torno([[0, 5], [0.8, 3.4], [1.5, 1.2], [1.2, 0]], tono, { z: 13.4, rx: PI / 2, n: 10 }))));
const cuchara = (l) => enCapa(enGrupo((m) => m.cil(1.3, 1.5, 9, MAD, { x: 2 * l, rz: PI / 2, n: 9 }).tubo([[6 * l, 0, 0], [9 * l, 2.4, 0], [11 * l, 0, 0]], 0.7, '#8b9499', { n: 6, tramos: 6 }).pon((() => { const s = new T.Shape(); s.moveTo(0, -5).lineTo(0, 5).lineTo(15, 0).lineTo(0, -5); return new T.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: false }).rotateX(PI / 2); })(), '#c3ccd0', { x: 10.5 * l, ry: l > 0 ? 0 : PI })));
/** El cajón de donde salen los libros, las macetas o las estacas, y el montón de piedras: por dónde empieza la cadena. */
function monton(que) {
  return enGrupo((m) => {
    if (que === 'piedra') for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.2 * Math.sqrt(i); m.pon(new T.DodecahedronGeometry(0.27, 1), ['#a7a69c', '#b9b5a6', '#95968f'][i % 3], { x: cos(a) * r, y: 0.16 + (i < 6 ? 0.3 : 0) + (i < 2 ? 0.24 : 0), z: sin(a) * r, ry: a, sy: 0.8 }); }
    else if (que === 'ladrillos' || que === 'tejas') for (let i = 0; i < 18; i++) m.caja(0.5, 0.17, 0.27, (que === 'tejas' ? ['#d9694a', '#cf5a3e', '#e0785a'] : LADRILLO)[(i * 5) % 3], { x: ((i % 2) - 0.5) * 0.53, y: 0.12 + floor(i / 6) * 0.19, z: ((floor(i / 2) % 3) - 1) * 0.3 }).caja(1.16, 0.05, 0.96, MADC, { y: 0.02 });
    else if (que === 'viga') for (let i = 0; i < 7; i++) m.bloque(1.6, 0.15, 0.17, i % 2 ? MADC : '#c98d4e', { x: (i % 2) * 0.05, y: 0.1 + floor(i / 3) * 0.16, z: ((i % 3) - 1) * 0.2, r: 0.02 });
    else {
      m.bloque(1.15, 0.08, 0.8, MADC, { y: 0.06, r: 0.02 });
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) m.bloque(1.2, 0.16, 0.07, i % 2 ? MADC : '#c98d4e', { y: 0.14 + i * 0.19, z: s * 0.4, r: 0.02 }).bloque(0.07, 0.16, 0.8, i % 2 ? MADC : '#c98d4e', { x: s * 0.58, y: 0.14 + i * 0.19, r: 0.02 });
      for (let i = 0; i < 8; i++) m.en({ x: ((i % 4) - 1.5) * 0.27, y: que === 'libros' ? 0.52 : 0.4, z: (floor(i / 4) - 0.5) * 0.36 }, () => (que === 'libros' ? m.bloque(0.13, 0.44, 0.3, LOMOS[i % 6], { r: 0.015 }).bloque(0.1, 0.42, 0.28, BLANCO, { y: 0.02, r: 0.01 }) : que === 'macetas' ? maceta(m, 0, 0, 0, 0.27, semilla(i + 3)) : m.cil(0.05, 0.05, 0.9, MADC, { y: 0.1, rz: (i - 4) * 0.05, n: 7 })));
    }
  });
}
/** Una maceta de barro a medio pintar sobre su cajón, y el botecito de color. */
const dePintar = (tono, x) => () => enGrupo((m) => {
  m.bloque(0.8, 0.5, 0.7, '#c98d4e', { y: 0.26, r: 0.03 });
  for (const y of [0.1, 0.42]) m.bloque(0.84, 0.09, 0.74, MADC, { y, r: 0.02 });
  m.torno([[0, 0], [0.2, 0], [0.28, 0.38], [0.33, 0.39], [0.33, 0.5], [0.27, 0.5], [0.24, 0.42], [0, 0.42]], '#d9703f', { y: 0.51, n: 20 });
  for (let i = 0; i < 7; i++) m.esfera(0.05, tono, { x: sin(i * 0.9 - 0.4) * 0.262, y: 0.76, z: cos(i * 0.9 - 0.4) * 0.262, n: 8 });
  m.torno([[0.215, 0.05], [0.24, 0.12]], BLANCO, { y: 0.512, n: 20 });
  bote(m, x, 0.02, 0.35, tono);
});
/** La cubeta grande donde se revuelve la pintura. */
const cubeta = (tono) => () => enGrupo((m) => m.torno([[0, 0], [0.36, 0], [0.42, 0.62], [0.46, 0.64], [0.42, 0.68], [0.39, 0.56], [0, 0.56]], '#d7dde0', { n: 24 }).cil(0.385, 0.385, 0.03, tono, { y: 0.56, n: 24 }).torno([[0.385, 0.2], [0.405, 0.3]], '#aab3b8', { n: 24 }));
const palo = (tono) => () => enCapa(enGrupo((m) => m.cil(1.1, 1.1, 34, MADC, { y: -10, n: 8 }).cil(1.25, 1.25, 7, tono, { y: -25, n: 9 })));

/** El listón de la entrada: dos postes con flores y la cinta roja con su moño, en dos mitades que caen al cortarlo. */
const POSTE = 2.95, ZL = F + 2.62, YL = 0.82;
function liston() {
  const G = new T.Group(), y0 = tierra(0, ZL);
  G.add(enGrupo((m) => {
    for (const s of [-1, 1]) {
      const x = s * POSTE, y = tierra(x, ZL);
      m.cil(0.07, 0.09, 1.75, BLANCO, { x, y: y + 0.86, z: ZL, n: 12 }).torno([[0, 0], [0.3, 0], [0.3, 0.1], [0.12, 0.16], [0.1, 0.24]], '#e3d3ad', { x, y, z: ZL, n: 18 });
      for (let i = 0; i < 9; i++) m.esfera(0.12, ['#f2584e', '#ffd05e', '#f58db0', '#5aa957'][i % 4], { x: x + cos(i * 2.4) * 0.15, y: y + 1.78 + ((i % 3) - 1) * 0.1, z: ZL + sin(i * 2.4) * 0.15, n: 9 });
    }
  }));
  const mitades = [-1, 1].map((s) => {
    const c = enGrupo((m) => {
      const n = 14, g = new T.PlaneGeometry(POSTE, 0.24, n, 2), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + POSTE / 2) / POSTE, dentro = s < 0 ? u : 1 - u; p.setXYZ(i, -s * dentro * POSTE, p.getY(i) - 0.26 * sin((dentro * PI) / 2), 0.03 * sin(u * 9)); }
      g.computeVertexNormals();
      m.pon(g, '#e0383a').pon(g, '#c62c30', { sz: -1, z: -0.012 });
      if (s > 0) m.en({ x: -POSTE, y: -0.24, z: 0.05 }, () => { // el moño va con esta mitad
        for (const l of [-1, 1]) m.en({ rz: l * 0.28 }, () => m.pon(new T.TorusGeometry(0.19, 0.07, 8, 18), '#e0383a', { x: l * 0.24, sy: 0.72, sz: 0.8 }).bloque(0.13, 0.46, 0.05, '#c62c30', { x: l * 0.14, y: -0.3, rz: l * 0.3, r: 0.02 }));
        m.esfera(0.11, '#ff5a52', { n: 12 });
      });
    });
    c.position.set(s * POSTE, y0 + YL + 0.62, ZL);
    G.add(c);
    return c;
  });
  G.userData.mitades = mitades;
  return G;
}
const tijeras = () => enCapa(enGrupo((m) => {
  for (const s of [-1, 1]) m.en({ rz: s * 0.2 }, () => m.bloque(2, 17, 0.7, '#d5dde0', { y: 9, r: 0.3 }).pon(new T.TorusGeometry(3, 0.9, 8, 18), '#e0383a', { x: s * 1.6, y: -3.2 }));
  m.esfera(1, '#8b9499', { n: 8 });
}));

/** Los dos momentos de la obra. @param {{ pieza: Function, lleva: Function, cosas: Map<string, T.Object3D>, extra: Function }} con */
export function cuadrilla({ pieza, lleva, cosas, extra }) {
  /** Alguien en el solar: `x`, `z` y `alto` (sobre el piso de la biblioteca; si no se dice, en la tierra), en las medidas del solar. */
  const en = (x, z, ry, hace, alto, mas) => { const [a, b] = enObra(x, z); return [a, b, ry + SOLAR.ry, hace, { y: alto === undefined ? suelo(a, b) : SOLAR.y + alto, ...mas }]; };
  const saca = (k, hace, x, z, ry = 0, alto) => { const [a, b] = enObra(x, z); return pieza(k, hace, a, alto === undefined ? suelo(a, b) : SOLAR.y + alto, b, ry + SOLAR.ry); };
  /** El pie de la escalera del andamio: por ahí se sube y se baja. */
  const escalera = (a) => ({ sube: enObra(a.x + a.lado * (a.ancho / 2 + 1.25), a.z + 0.2) });
  /** Lo que se mueve suelto por el solar: se guarda en `cosas` para que salga y se esconda con el momento. */
  const suelta = (k, hace) => { if (!cosas.has(k)) { const o = hace(); extra(o); cosas.set(k, o); } return cosas.get(k); };
  const conPlano = (t) => { const u = ciclo(t, 11), ve = entre(u, 4.2, 5, 8.2, 9.2); return { propio: true, manos: [V.diario, V.diario], baja: 0.5 * (1 - ve), cielo: 0.25 * ve, gira: -0.62 * ve + 0.1 * sin(t * 0.7), mece: 0.2 * sin(t * 0.9) }; };
  const comun = () => ({
    estan: { maestra: en(7.5, F + 1.9, -0.32, conPlano) }, saca: () => [],
    lleva: () => [lleva('maestra', 'plano', 1, plano, V.diario)],
  });

  /** La cadena: cada quien se estira a un lado, recibe, se endereza y se lo da al siguiente; el de al lado hace lo mismo medio compás después. */
  function cadena(k, { que, d, pone }) {
    const c = comun(), sube = andamioDe(k), arriba = sube && k >= 9 ? sube.piso : undefined, corta = d < 0;
    const fila = corta ? ['osezna', 'osezno', 'panadera'] : ['osezna', 'osezno', 'panadera', 'globero'], N = fila.length, ultimo = 'cartero';
    const sitios = corta ? [[5.05, F + 3.45, -0.2], [3.25, F + 3.65, -0.08], [1.2, F + 3.25, 0.05]] : [[-4.7, F + 4.0, 0.2], [-2.95, F + 4.3, 0.1], [-0.95, F + 4.05, 0], [1.2, F + 3.35, -0.1]];
    const origen = corta ? [6.25, F + 3.45] : [-5.95, F + 3.8], palmas = [...fila, ultimo].map((q) => [0, 1].map((i) => lleva(q, 'palma', i, () => new T.Group(), i === (d > 0 ? 0 : 1) ? V.recibe : V.caja)));
    /** En qué va cada uno: cuánto recibe y cuánto da, de 0 a 1. */
    const va = (j, t) => { const f = t / MEDIO - j; return [cerca(f, 0), cerca(f, 1)]; };
    const lado = (izq, der) => (d > 0 ? [izq, der] : [der, izq]);
    const pasa = (j) => (t, s) => {
      const [r, g] = va(j, t);
      s.obj.rotation.y += d * 0.3 * (g - r);
      return { propio: true, manos: lado({ capas: [[V.caja, 1], [j === 2 ? BAJITO : V.recibe, r], [V.cruzada, g * 0.8]] }, { capas: [[V.caja, 1], [V.cruzada, r * 0.8], [V.recibe, g]] }), gira: d * 0.45 * (g - r), baja: 0.3 * (1 - g) + (j ? 0 : 0.35 * r), mece: d * 0.6 * (g - r) };
    };
    /** Quien coloca: lo toma de frente, se vuelve a la pared, lo asienta y le da sus golpecitos con la cuchara. */
    const coloca = (t, s) => {
      const f = t / MEDIO - N, u = ciclo(f + 0.5, 2), r = cerca(f, 0), p = entre(u, 0.75, 1.2, 1.85, 2.2) + (u < 0.2 ? 1 - paso(-0.15, 0.2, u) : 0), golpe = entre(u, 1.45, 1.55, 1.8, 1.9) * max(0, sin(t * 13));
      s.obj.rotation.y = SOLAR.ry + (d > 0 ? mezcla(-0.65, 1.8, tope(p)) : mezcla(0.6, 2.1, tope(p)));
      return { propio: true, manos: [{ capas: [[V.caja, 1], [V.agarra, p]] }, { capas: [[V.caja, 1], [V.agarra, p], [V.pizca, golpe * 0.5]] }], baja: 0.3 * p + 0.25 * r, anda: 0.35 * sin(PI * tope(p)) * (p < 1 ? 1 : 0), zanco: p };
    };
    const cuantos = Math.ceil((N + 2) / 2) + 1, cosasQue = Array.from({ length: cuantos }, (_, i) => suelta(`pasa ${que} ${i}`, () => enGrupo(PASAN[que]))), A = new T.Vector3(), B = new T.Vector3(), O = new T.Vector3(), P = new T.Vector3();
    const punto = (x, y, z, v) => { const [a, b] = enObra(x, z); return v.set(a, SOLAR.y + y, b); };
    /** Entre las dos patitas de `j`; si está dando o recibiendo, sobre la que tiene estirada. */
    const enManos = (j, t, v) => {
      const [r, g] = j < N ? va(j, t) : [0, 0], [i, k2] = d > 0 ? [0, 1] : [1, 0];
      palmas[j][i].children[0].getWorldPosition(A);
      palmas[j][k2].children[0].getWorldPosition(B);
      v.copy(A).multiplyScalar(0.5 + 0.5 * r - 0.5 * g).addScaledVector(B, 0.5 - 0.5 * r + 0.5 * g);
      v.y += 0.16;
      return v;
    };
    return {
      estan: {
        ...c.estan, ...Object.fromEntries(fila.map((q, j) => [q, en(...sitios[j], pasa(j))])),
        cartero: corta ? en(-1.05, F + 2.15, 0.6, coloca) : en(sube && arriba !== undefined ? 2.95 : 3.1, F + (arriba !== undefined ? 1.3 : 1.55), -0.65, coloca, arriba, arriba !== undefined && escalera(sube)),
        ...(corta ? { globero: en(-3.5, F + 3.3, 0.35, (t) => { const u = ciclo(t, 10), o = entre(u, 2, 3, 7, 8); return { propio: true, manos: [V.junta, { capas: [[V.junta, 1], [V.senala, o]] }], cielo: 0.4 * o, gira: 0.25 * o, mece: 0.3 * sin(t * 1.2) }; }) } : {}),
      },
      saca: () => [...c.saca(), saca(`montón de ${que}`, () => monton(que), ...origen, 0.15 * d), ...cosasQue],
      lleva: () => [...c.lleva(), ...palmas.flat(), ...(k >= 1 && k < 12 ? [lleva('cartero', 'cuchara', 1, cuchara, V.agarra)] : [])],
      remata(t) {
        cosasQue.forEach((o, i) => {
          // Cada cosa vuelve a salir del montón cuando ya quedó puesta: `s`, por qué manos va.
          const s = ciclo(t / MEDIO - i * 2 + 0.5, cuantos * 2) - 0.5, j = Math.round(s), k2 = paso(-0.2, 0.2, s - j);
          if (s < -0.2 || s > N + 1.25) { o.scale.setScalar(0.0001); return; }
          const desde = j <= 0 ? punto(origen[0], tierra(...origen) + 0.85, origen[1], O) : enManos(min(j - 1, N), t, O), hasta = j > N ? punto(...pone, P) : enManos(max(0, min(j, N)), t, P);
          o.position.lerpVectors(desde, hasta, k2);
          o.position.y += sin(PI * k2) * (j === N && arriba !== undefined ? 0.5 : 0.12);
          o.rotation.y = SOLAR.ry + 0.25 * sin(s * 1.7 + i);
          o.scale.setScalar(max(0.0001, paso(-0.2, -0.05, s) * (1 - paso(N + 1.1, N + 1.25, s))));
        });
      },
    };
  }

  /** Los días de pintura: arriba del andamio, desde el suelo, y los oseznos con sus macetas. */
  function pintan(k) {
    const c = comun(), sube = andamioDe(k), tono = k === 17 ? '#e6d9c1' : k === 21 ? BLANCO : ANIL, alCentro = k % 2 && k < 21;
    // `n`: 0, el cartero; 1, el globero, que lo hace al revés.
    const pinta = (f, n) => (t) => { const u = 0.5 + 0.5 * sin(t * 1.7 + f), moja = entre(ciclo(t + f, 13), 10, 10.7, 11.8, 12.6), a = u * (1 - moja), m = [V.reposa, { capas: [[BROCHAS[n][0], 1], [BROCHAS[n][1], a], [V.junta, moja * 0.6]] }]; return { propio: true, manos: n ? m.reverse() : m, cielo: 0.3 * a - 0.25 * (1 - a), gira: (n ? -0.3 : 0.3) * (1 - moja), baja: 0.4 * moja, mece: 0.25 * sin(t * 1.7 + f) }; };
    const pincela = (f) => (t) => { const u = ciclo(t + f, 9), ve = entre(u, 5.6, 6.3, 7.9, 8.6); return { propio: true, manos: [V.reposa, { capas: [[PINCEL, 1], [V.junta, 0.35 * ve + 0.12 * sin(t * 3 + f) * (1 - ve) + 0.12]] }], baja: 0.7 * (1 - ve), cielo: 0.3 * ve, gira: (f ? -0.5 : 0.5) * ve, ladea: 0.12 * sin(t * 0.8 + f), mece: 0.2 * sin(t * 3 + f), brinca: ve > 0.9 && u > 7 && u < 7.6 ? (u - 7) / 0.6 : 0 }; };
    const revuelve = (t) => ({ propio: true, manos: [null, { capas: [[V.agarra, 1], [V.caja, 0.5 + 0.5 * sin(t * 2.1)]] }], baja: 0.45, mece: 0.35 * sin(t * 2.1), gira: 0.1 * sin(t * 0.6) });
    const enLaCubeta = k === 20 ? -4.3 : alCentro ? 5.1 : 4.3; // la panadera, donde no le tapa la cara al que pinta
    const suyo = [2.55, -0.33, 2.55, 5.35, -0.6][k - 17]; // la brocha llega 1.45 más allá: a un paño de pared, no al hueco de una ventana
    return {
      estan: {
        ...c.estan,
        ...(k === 20 && { maestra: en(8.4, F + 1.7, -0.42, conPlano) }),
        cartero: sube ? en(sube.x, sube.z, CARTERO_PINTA, pinta(0, 0), sube.piso + 0.04, escalera(sube)) : en(-5.1, F + 1.9, CARTERO_PINTA, pinta(0, 0)),
        globero: en(suyo, F + (alCentro ? 2.52 : 1.9), -GLOBERO_PINTA, pinta(2.2, 1)),
        osezna: en(-0.7, F + 4.7, 0.16, pincela(0)), osezno: en(2.7, F + 4.6, -0.2, pincela(4)),
        panadera: en(enLaCubeta, F + 3.3, -0.12, revuelve),
      },
      saca: () => [...c.saca(), saca('maceta de la osezna', dePintar('#f58db0', -0.72), -0.55, F + 5.65, 0.1), saca('maceta del osezno', dePintar('#ffd05e', 0.72), 2.52, F + 5.55, -0.15), saca(`cubeta ${tono}`, cubeta(tono), enLaCubeta + 0.28, F + 4.25)],
      lleva: () => [...c.lleva(), lleva('cartero', `brocha ${tono}`, 1, brocha(tono), BROCHAS[0][0]), lleva('globero', `brocha ${tono}`, 0, brocha(tono), BROCHAS[1][0]), lleva('osezna', 'pincel', 1, pincel('#f58db0'), PINCEL), lleva('osezno', 'pincel', 1, pincel('#ffd05e'), PINCEL), lleva('panadera', `palo ${tono}`, 1, palo(tono), V.agarra)],
    };
  }

  /** La inauguración: la abuela corta el listón y todos aplauden. */
  const CORTA = 9;
  function inaugura() {
    const fiesta = (t) => paso(CORTA + 0.3, CORTA + 1.1, t), aplaude = (f, manos) => (t) => {
      const k = fiesta(t), u = ciclo(t + f, 12), a = k * (t < CORTA + 9 ? 1 : entre(u, 0, 0.6, 5, 6)), p = 0.5 + 0.5 * sin(t * 11 + f);
      return { propio: true, manos: manos ?? [[V.caja, V.junta, a * p], [V.caja, V.junta, a * p]], mece: (0.3 + 0.4 * a) * sin(t * 2.4 + f), cielo: 0.3 * a, brinca: a > 0.5 && f > 2 && ciclo(t + f, 2.4) < 0.6 ? ciclo(t + f, 2.4) / 0.6 : 0 };
    };
    const corta = (t) => { const k = entre(t, CORTA - 2.2, CORTA - 1.2, CORTA + 0.8, CORTA + 1.8), z = fiesta(t); return { propio: true, manos: [{ capas: [[V.junta, 1], [V.abre, z * (0.24 + 0.14 * sin(t * 1.6))]] }, { capas: [[V.vaso, 1], [V.agarra, k], [V.brindis, z * 0.6 * (1 - k)]] }], baja: 0.5 * k, cielo: 0.3 * z * (1 - k), mece: 0.4 * sin(t * 2), gira: 0.2 * sin(t * 0.7) * (1 - k) }; };
    const L = () => { const o = saca('el listón', liston, 0, 0, 0, 0); return o; };
    return {
      luz: [SOLAR.x, 3.5, SOLAR.z + 6, 10],
      estan: {
        abuela: en(0, F + 1.62, 0, corta, -0.42),
        osezna: en(-1.95, F + 1.95, 0.2, aplaude(2.6), -0.52), osezno: en(1.95, F + 1.95, -0.2, aplaude(3.4), -0.52),
        panadera: en(-4.1, F + 2.4, 0.42, aplaude(0)), maestra: en(6.3, F + 2.4, -0.46, aplaude(1.1)), cartero: en(4.1, F + 2.4, -0.42, aplaude(0.6)),
        musico: en(8.85, F + 1.95, -0.5, (t) => ({ toca: 1, propio: true, mece: sin(t * 2.6) })),
      },
      saca: () => [L(), saca('banderines de la biblioteca', () => { const g = banderines(['#e0493c', '#ffc53a', '#3fae6a', '#4a97ea', '#f58db0'], [[[-SOLAR.an / 2 - 0.5, 2.95, F + 0.62], [-1.5, 3.62, F + 0.72], 0.32], [[1.5, 3.62, F + 0.72], [SOLAR.an / 2 + 0.5, 2.95, F + 0.62], 0.32]]); return g; }, 0, 0, 0, 0)],
      lleva: () => [lleva('abuela', 'tijeras', 1, tijeras, V.vaso)],
      mueve(t) {
        const k = paso(CORTA, CORTA + 0.75, t), v = 0.16 * sin((t - CORTA) * 3.2) * Math.exp(-max(0, t - CORTA) * 0.45) * k;
        L().userData.mitades.forEach((c, i) => { c.rotation.z = (i ? 1 : -1) * (1.42 * k + v); c.scale.x = 1 - 0.42 * k; });
      },
    };
  }
  return {
    /** @param {string} dato cuántas tardes de trabajo lleva hechas */
    obra: (dato) => { const k = tope(Number(dato) || 0, 0, 23), que = tarea(k); return que ? cadena(k, que) : pintan(k); },
    inaugura,
  };
}
