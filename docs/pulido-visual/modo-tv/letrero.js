// Versión B: quien mira la tele está en un mirador, y el mirador tiene su letrero. Dos tablas colgadas de un travesaño bajito, en primer plano y
// sobre el prado: la hora y el precio. La del precio se da la vuelta y por detrás dice lo que vale el libro. El cartero se asoma por detrás, apoya las
// patitas en su carta y enseña la última compra.
import * as T from 'three';
import { halos } from './camino.js';
import { rayo } from './encuadre.js';
import { TOMA } from './gestos.js';
import { mate } from './materiales.js';
import { oso } from './osos.js';
import { Modelo } from './util.js';

const REINO = MUNDO_TV === 'reino', M = Math;
const MADERA = '#6a4128', MADERA2 = '#5b3621', VIGA = '#4c2e1e', CREMA = '#fff3dc', ORO = '#ffd27a', FIERRO = '#2f3540';
const BRICOLAGE = 'Bricolage, "Bricolage reserva", sans-serif', FRAUNCES = 'Fraunces, "Fraunces reserva", serif';
const D = 47, AL = 1.56, TABLAS = [[-3.72, 5.3], [2.98, 6.9]], VIGA_Y = 1.2, POSTE = 7.05, CX = 1318, CY = 1001; // a qué distancia está; de cada tabla, el centro y el ancho; y dónde cae en la pantalla
/** De un punto de la pantalla de 1920 × 1080 a su sitio en el valle, a `d` metros de quien mira (montar.js: `portada`, a 16:9). */
const enTele = (x, y, d) => rayo(875 + (x - 960) / 1.1228, 391 + (y - 540) / 1.1228, d);

/** Una tabla gruesa de tres tablones, con su canto y sus clavos. Por los dos lados se ve igual. */
function tablon(w, h, tono, tono2) {
  const m = new Modelo(), n = 3;
  for (let i = 0; i < n; i++) m.bloque(w - (i === 1 ? 0 : 0.07), h / n - 0.018, 0.2, i === 1 ? tono2 : tono, { y: h / 2 - (h / n) * (i + 0.5), x: i === 1 ? 0.02 : 0, r: 0.05 });
  for (const x of [-w / 2 + 0.27, w / 2 - 0.27]) {
    m.bloque(0.15, h + 0.05, 0.25, VIGA, { x, r: 0.04 });
    for (const y of [-h * 0.33, 0, h * 0.33]) for (const z of [-0.13, 0.13]) m.esfera(0.042, ORO, { x, y, z, sz: 0.5, n: 7 });
  }
  return m.geometria();
}
/** Las letras de una cara: un lienzo en una lámina, delante o detrás de la tabla. */
export function letras(w, h, px = 150) {
  const c = Object.assign(document.createElement('canvas'), { width: M.round(w * px), height: M.round(h * px) }), k = c.getContext('2d'), mapa = new T.CanvasTexture(c);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.anisotropy = 8;
  const malla = new T.Mesh(new T.PlaneGeometry(w, h), mate({ map: mapa, vertexColors: false, transparent: true, depthWrite: false }, { brillo: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb*vec3(1., .93, .8), .35 + .6*uNoche);' }));
  malla.renderOrder = 3;
  malla.layers.set(1);
  /** Cada renglón es una fila de partes, [texto, tamaño, letra con su peso, color], centrada y tan grande como quepa. `y`: a qué altura va, de 0 a 1. */
  const escribe = (...renglones) => {
    k.clearRect(0, 0, c.width, c.height);
    for (const { y = 0.5, de } of renglones) {
      const A = c.height, aire = 0.1 * A, pon = (f, [t, tam, peso, letra]) => { k.font = `${peso} ${tam * f * A}px ${letra}`; return k.measureText(t).width; };
      const mide = (f) => de.reduce((s, q, i) => s + pon(f, q) + (i ? aire * f : 0), 0), f = M.min(1, (c.width * 0.95) / mide(1)), mayor = M.max(...de.map((q) => q[1]));
      let x = (c.width - mide(f)) / 2;
      for (const q of de) {
        const w = pon(f, q);
        k.fillStyle = q[4];
        k.fillText(q[0], x, A * y + 0.355 * mayor * f * A);
        x += w + aire * f;
      }
    }
    mapa.needsUpdate = true;
  };
  return { malla, escribe };
}
/** Los postes, que salen por abajo de la pantalla, el travesaño, sus tornapuntas y las cadenas. */
function armazon() {
  const m = new Modelo(), arriba = VIGA_Y + 0.26;
  for (const x of [-1, 1].map((q) => q * POSTE)) {
    m.bloque(0.34, 6, 0.34, [VIGA, MADERA2], { x, y: arriba - 3, r: 0.05 });
    if (REINO) m.torno([[0, 0], [0.23, 0], [0.26, 0.09], [0.12, 0.15], [0.19, 0.32], [0.1, 0.46], [0, 0.5]], '#e2ad45', { x, y: arriba, n: 12 });
    else m.torno([[0, 0], [0.27, 0], [0.21, 0.12], [0, 0.18]], '#c9592f', { x, y: arriba, n: 12 });
  }
  m.bloque(2 * POSTE + 0.9, 0.22, 0.28, MADERA2, { y: VIGA_Y, r: 0.05 });
  // Cada tabla cuelga de sus dos puntas, sobre un pasador en su eje: así puede dar la vuelta entera sin enredarse.
  for (const x of TABLAS.flatMap(([c, w]) => [c - w / 2 - 0.13, c + w / 2 + 0.13])) {
    for (let i = 0; i < 8; i++) m.pon(new T.TorusGeometry(0.066, 0.023, 6, 12), FIERRO, { x, y: VIGA_Y - 0.15 - (i * (VIGA_Y - 0.2)) / 7, sy: 1.25, ry: i % 2 ? 1.57 : 0 });
    m.cil(0.05, 0.05, 0.34, FIERRO, { x, rz: 1.5708, n: 8 });
  }
  return m.geometria();
}
/** El farolito que cuelga de la punta del travesaño. */
export function farolito() {
  const m = new Modelo(), l = new Modelo();
  m.cil(0.02, 0.02, 0.34, FIERRO, { y: 0.17, n: 6 }).torno([[0, 0], [0.09, 0], [0.24, -0.13], [0.26, -0.18], [0, -0.18]], FIERRO, { n: 8 }).torno([[0, -0.62], [0.2, -0.62], [0.24, -0.56], [0, -0.56]], FIERRO, { n: 8 });
  for (let i = 0; i < 4; i++) m.cil(0.018, 0.018, 0.4, FIERRO, { x: M.cos(i * 1.571 + 0.78) * 0.2, z: M.sin(i * 1.571 + 0.78) * 0.2, y: -0.37, n: 5 });
  l.torno([[0, -0.56], [0.15, -0.56], [0.18, -0.2], [0, -0.2]], '#ffdf9a', { n: 10 });
  return [m.geometria(), l.geometria()];
}
/** La carta gigante del cartero: el sobre crema con su solapa, y por delante lo que se compró. */
export function sobre(w, h) {
  const m = new Modelo();
  m.bloque(w, h, 0.12, '#fff6e2', { r: 0.05 });
  for (const [x, y, a, b] of [[0, h / 2 - 0.05, w, 0.1], [0, -h / 2 + 0.05, w, 0.1], [-w / 2 + 0.05, 0, 0.1, h], [w / 2 - 0.05, 0, 0.1, h]]) m.bloque(a, b, 0.14, REINO ? '#35539f' : '#d9752f', { x, y, r: 0.03 });
  return m.geometria();
}

export function letrero({ e }) {
  const G = new T.Group(), sitio = enTele(CX, CY, D);
  G.position.copy(sitio);
  G.rotation.y = -0.05;
  const madera = mate({}, { brillo: 'outgoingLight += diffuseColor.rgb*vec3(1., .66, .36)*uFaroles*.42;' });
  const marco = new T.Mesh(armazon(), madera);
  G.add(marco);
  const tablas = TABLAS.map(([x, w]) => {
    const g = new T.Group(), t = new T.Mesh(tablon(w, AL, MADERA, MADERA2), madera), a = letras(w - 0.75, AL - 0.08), b = letras(w - 0.75, AL - 0.08);
    g.position.x = x;
    a.malla.position.z = 0.112;
    b.malla.position.z = -0.112;
    b.malla.rotation.x = M.PI; // da la vuelta sobre su eje largo: por detrás va de cabeza y al girar queda derecha
    g.add(t, a.malla, b.malla);
    G.add(g);
    return { g, a, b };
  });
  const [fm, fl] = farolito(), farol = new T.Group();
  farol.add(new T.Mesh(fm, madera), new T.Mesh(fl, mate({}, { brillo: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb*1.5, .25 + .75*uFaroles);' })));
  farol.position.set(-(POSTE + 0.4), VIGA_Y - 0.44, 0.05);
  G.add(farol);
  e.add(G);
  G.updateMatrixWorld(true);
  const f0 = farol.getWorldPosition(new T.Vector3());
  e.add(halos([[f0.x, f0.y - 0.3, f0.z, 1.25]], '#ffb04a', 0.8));

  // El cartero: sube por detrás del letrero, con las patitas en el canto de su carta. La carta le llega al pecho: la cara queda siempre libre.
  const C = new T.Group(), ALTO = 5.7, quien = oso('cartero', { alto: ALTO }), W = 6.5, H = 2.75, canto = 0.405 * ALTO;
  const tibio = 'outgoingLight = mix(outgoingLight, diffuseColor.rgb*vec3(1., .94, .82), .15 + .6*uNoche);';
  const carta = new T.Mesh(sobre(W, H), mate({}, { brillo: tibio })), dice = letras(W - 0.5, H - 0.3);
  quien.guarda(true);
  C.rotation.y = -0.06;
  carta.position.set(0, canto - H / 2, 0.29 * ALTO);
  dice.malla.position.set(0, canto - H / 2 - 0.02, 0.29 * ALTO + 0.09);
  C.add(quien.obj, carta, dice.malla);
  C.visible = false;
  e.add(C);
  const abajo = 5.4, donde = enTele(1482, 926, D + 3.2); // sobre el arroyo, donde no tapa a nadie; el canto de abajo de la carta queda justo encima del travesaño
  donde.y -= canto - H;
  let sale = 0, vira = 0, saluda = 0;
  const est = {
    G, C, quien,
    pon(q) {
      const B = BRICOLAGE, F = FRAUNCES;
      tablas[0].a.escribe({ de: [[q.hora, 0.82, 720, B, CREMA], [q.ap, 0.5, 600, B, ORO]] });
      tablas[1].a.escribe({ de: [['BTC', 0.5, 640, B, ORO], [q.precio, 0.82, 720, B, CREMA]] });
      tablas[1].b.escribe({ de: [['valen', 0.6, 'italic 520', F, ORO], [q.vale, 0.82, 720, B, CREMA]] });
      dice.escribe({ y: 0.45, de: [[q.compra, 0.4, 740, B, '#5a3018']] }, { y: 0.82, de: [[q.cuando, 0.31, 'italic 540', F, '#7a4a2a']] });
    },
    /** De 0 a 1: cuánto se ha dado la vuelta la tabla del precio, y cuánto asoma el cartero. */
    vira(k) { vira = k; },
    sale(k, s = 0) { sale = k; saluda = s; },
    pinta(t) {
      // Las tablas se mecen apenas, cada una a su ritmo: cuelgan de cadenas.
      tablas[0].g.rotation.x = 0.014 * M.sin(t * 0.7);
      tablas[1].g.rotation.x = 0.017 * M.sin(t * 0.7 - 0.6) + M.PI * vira;
      farol.rotation.z = 0.04 * M.sin(t * 0.9);
      C.visible = sale > 0.002;
      if (!C.visible) return;
      C.position.copy(donde);
      C.position.y -= abajo * (1 - sale);
      C.rotation.z = 0.03 * M.sin(sale * M.PI);
      quien.anima(t, { manos: [TOMA.borde, TOMA.borde], mira: [0, 0.1], mece: 0.35 * M.sin(t * 1.1), saluda, brazo: 1 });
    },
  };
  return est;
}
