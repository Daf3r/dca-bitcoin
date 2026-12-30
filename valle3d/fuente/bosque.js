// «Dos años en el valle»: el refugio por etapas y los pinos de los meses. Solo para fotos (`postales.mjs`, `retratos.mjs`); no entra en la app.
import * as T from 'three';
import { brillo, cabana, halos } from './camino.js';
import { SUYA } from './flora-suya.js';
import { mate } from './materiales.js';
import { carpa } from './parada.js';
import { Modelo } from './util.js';
import { UTILERIA } from './utileria.js';
import { pino } from './vegetacion.js';

const MAD = '#a8683a', MADO = '#7a4526', MADC = '#d39a5b', COLORES = ['#ff6b5e', '#ffd45e', '#6fd0ff', '#8be08a', '#ff9a3a'];
const malla = (m, mat = mate()) => { const o = new T.Mesh(m.geometria(), mat); o.castShadow = o.receiveShadow = true; return o; };

/** Cable de `a` a `b` que cuelga `cae`; devuelve dónde van sus bombillas. */
function cable(m, a, b, cae, n) {
  const en = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - cae * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  m.tubo(Array.from({ length: 9 }, (_, i) => en(i / 8)), 0.025, '#2b3a44', { n: 5, tramos: 16 });
  return Array.from({ length: n }, (_, i) => en((i + 0.5) / n));
}

/** El refugio familiar: 0, tienda; 1, cerca; 2, cabaña; 3, faroles; 4, la bandera en su pedestal. Mide unos 12 m de ancho y mira al frente. */
export function refugio(fase) {
  const G = new T.Group(), m = new Modelo(), v = new Modelo(), luz = new Modelo(), h = [];
  // El claro de tierra apisonada con piedras en el borde.
  m.pon(new T.CylinderGeometry(1, 1.06, 0.34, 48), ['#b79a68', '#cdb27c'], { y: -0.02, sx: 6.2, sz: 3.6 });
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; m.bloque(1.02, 0.42, 0.5, i % 3 ? '#9aa6a8' : '#84959c', { x: Math.cos(a) * 6.2, y: 0, z: Math.sin(a) * 3.6, ry: -a + Math.PI / 2 + (i % 2 ? 0.12 : -0.1), r: 0.14 }); }
  if (fase < 2) {
    G.add(carpa({ x: 0, y: 0.2, z: -0.4, firme: 1 }, 1.25));
    // La fogata: piedras, leños y la llama.
    for (let i = 0; i < 8; i++) m.bloque(0.3, 0.24, 0.26, '#8e9aa0', { x: 4.1 + Math.cos(i * 0.785) * 0.55, y: 0.25, z: 0.9 + Math.sin(i * 0.785) * 0.5, ry: i, r: 0.08 });
    for (const g of [0.5, -0.5, 1.5]) m.cil(0.09, 0.09, 0.9, MADO, { x: 4.1, y: 0.36, z: 0.9, rz: 1.35, ry: g, n: 7 });
    luz.torno([[0.02, 0.62], [0.12, 0.42], [0.22, 0.16], [0.14, 0]].reverse(), '#ff9a3a', { x: 4.1, y: 0.38, z: 0.9, n: 10 }).torno([[0.02, 0.4], [0.1, 0.18], [0.07, 0]].reverse(), '#ffe07a', { x: 4.1, y: 0.4, z: 1.02, n: 10 });
    h.push([4.1, 0.7, 1.1, 2.4]);
  } else {
    m.en({ x: -0.3, y: 0.16, z: -0.8, s: 1.16 }, () => cabana(m, v));
    h.push([-0.2, 1.7, 1.6, 4.2]);
  }
  if (fase >= 1) {
    // La cerca, a los lados: deja libre la entrada.
    for (const s of [-1, 1]) {
      const P = [[2.5, 3.35], [4.1, 2.75], [5.4, 1.75], [6, 0.4]].map(([x, z]) => [x * s, z]);
      for (const [x, z] of P) m.cil(0.11, 0.13, 1.25, MAD, { x, y: 0.7, z, n: 8 }).esfera(0.13, MADC, { x, y: 1.34, z, n: 10 });
      for (let i = 0; i < 3; i++) for (const y of [0.62, 1.06]) m.tubo([[P[i][0], y, P[i][1]], [P[i + 1][0], y, P[i + 1][1]]], 0.075, MADC, { n: 7, tramos: 1 });
    }
  }
  if (fase >= 3) {
    for (const s of [-1, 1]) {
      m.cil(0.09, 0.12, 3.3, '#27475a', { x: 2.5 * s, y: 1.7, z: 3.35, n: 10 }).cil(0.24, 0.2, 0.09, '#27475a', { x: 2.5 * s, y: 3.32, z: 3.35, n: 12 }).cil(0.06, 0.3, 0.24, '#27475a', { x: 2.5 * s, y: 3.86, z: 3.35, n: 12 });
      luz.cil(0.22, 0.18, 0.42, '#ffdf96', { x: 2.5 * s, y: 3.56, z: 3.35, n: 12 });
      h.push([2.5 * s, 3.56, 3.5, 2]);
      for (const [i, p] of cable(m, [2.5 * s, 3.3, 3.3], [-0.3 + 2.95 * s, 3.1, 1.3], 0.35, 5).entries()) luz.esfera(0.11, COLORES[i % 5], { x: p[0], y: p[1] - 0.12, z: p[2], n: 10 });
    }
    for (const [i, p] of cable(m, [-2.5, 3.3, 3.35], [2.5, 3.3, 3.35], 0.5, 9).entries()) luz.esfera(0.11, COLORES[(i + 2) % 5], { x: p[0], y: p[1] - 0.12, z: p[2], n: 10 });
  }
  if (fase >= 4) {
    m.cil(0.95, 1.1, 0.4, '#c9c4b2', { x: 4.6, y: 0.3, z: -0.2, n: 8 }).cil(0.7, 0.78, 0.4, '#dcd7c4', { x: 4.6, y: 0.68, z: -0.2, n: 8 });
    const b = UTILERIA.bandera();
    b.scale.setScalar(0.062);
    b.position.set(4.6, 3.1, -0.2);
    G.add(b);
  }
  G.add(malla(m), halos(h, '#ffa640', 0.95));
  if (fase !== 2) G.add(malla(luz, brillo({ vertexColors: true, fuerza: 1.2 })));
  if (fase >= 2) G.add(new T.Mesh(v.geometria(), brillo({ vertexColors: true })));
  return G;
}

/** Un pino de 100 de alto por mes: tres verdes; el 3 es el de diciembre, con luces y estrella; el 4, la piedra de un mes sin compras; el 5, el
 * que todavía crece, más claro y con su tutor; el 6, un claro con flores («Año por año», 464). */
export function pinoDelMes(k) {
  const G = new T.Group();
  if (k === 6) {
    const m = new Modelo();
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 9 + 40 * Math.sqrt(i / 26), h = 9 + (i * 7) % 6; m.cil(1.7, 0.1, h, i % 3 ? '#5f9a3c' : '#86b84e', { x: Math.cos(a) * r, y: h / 2, z: Math.sin(a) * r * 0.42, rz: Math.cos(a) * -0.35, n: 5 }); }
    for (const [x, z, h, c] of [[-33, 6, 15, '#fff6e3'], [-12, 14, 19, '#ffc94d'], [9, 5, 23, '#fff6e3'], [27, 15, 16, '#ff9f8a'], [42, 2, 18, '#ffc94d']]) {
      m.cil(0.8, 1.1, h, '#4f8a3a', { x, y: h / 2, z, n: 6 });
      for (let i = 0; i < 6; i++) { const a = i * 1.0472; m.esfera(2.7, c, { x: x + Math.cos(a) * 3.2, y: h + 2 + Math.sin(a) * 3.2, z: z + 1, sz: 0.5, n: 10 }); }
      m.esfera(2.2, '#e08a2c', { x, y: h + 2, z: z + 2.4, n: 10 });
    }
    G.add(malla(m));
    return G;
  }
  if (k === 4) {
    const m = new Modelo();
    m.pon(new T.SphereGeometry(1, 24, 14), ['#a9b2b0', '#e3e4d8'], { y: 3, sx: 15, sy: 7.5, sz: 11 }).pon(new T.SphereGeometry(1, 20, 12), ['#9aa6a8', '#cfd4cb'], { x: 15, y: 2, z: 4, sx: 7, sy: 4.6, sz: 6 });
    G.add(malla(m));
    return G;
  }
  const mat = mate({ color: ['#c4f5dc', '#d9f2a6', '#aee6f2', '#c4f5dc', '', '#f2ffb4'][k] }), g = pino(12), t = new T.Mesh(g, mat);
  g.computeBoundingBox();
  const { min, max } = g.boundingBox, e = 100 / max.y;
  void min;
  t.scale.set(e * 1.04, e, e * 1.04);
  t.castShadow = t.receiveShadow = true;
  G.add(t);
  // (852) En un mapa con otro árbol, las luces van por donde él las lleva (`prende`) y la última dice dónde está la punta: enrolladas como en un pino quedaban en el aire.
  const suyas = SUYA?.prende?.({ x: 0, z: 60, y: 0, s: e * 1.6, esta: (M) => M.makeScale(e * 1.04, e, e * 1.04) }, COLORES), [cx, , cz] = suyas?.at(-1) ?? [0, 0, 0];
  if (k === 5) {
    // El brote nuevo en la punta y el tutor, con su cinta.
    const m = new Modelo();
    m.torno([[2.4, 0], [2, 4], [0, 10]], '#bfe06a', { x: cx, y: 96, z: cz, n: 8 });
    m.cil(1.9, 1.7, 58, MADC, { x: 25, y: 29, z: 24, n: 8 }).cil(2.6, 2.6, 5, '#d9482f', { x: 25, y: 47, z: 24, n: 10 }).bloque(9, 5.4, 1, '#d9482f', { x: 30.5, y: 47, z: 24, r: 0.4 });
    G.add(malla(m));
  }
  if (k === 3) {
    const luz = new Modelo();
    if (suyas) for (const [x, y, z, r, c] of suyas.slice(0, -1)) luz.esfera(r, c, { x, y, z, n: 10 });
    else for (let i = 0; i < 34; i++) { const u = i / 34, a = u * 6.283 * 5, y = 20 + u * 66, r = (1 - (y - 16) / 88) * 27 + 3; luz.esfera(2, COLORES[i % 5], { x: Math.cos(a) * r, y, z: Math.sin(a) * r, n: 10 }); }
    luz.placa((() => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 3.6 : 8.4, a = Math.PI / 2 + (i * Math.PI) / 5; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; })(), 2.4, '#ffd45e', { x: cx, y: 101, z: cz - 1, bisel: 0.6 });
    G.add(malla(luz, brillo({ vertexColors: true, fuerza: 1.1 })));
  }
  return G;
}
