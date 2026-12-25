// (570) La escuela, en lo plano de la loma: entre la primera vuelta del sendero y el río. En el marco de la puerta van las rayitas de lo que crecen los
// oseznos (app/static/escuela-3d.js) y, al lado, la pared que pintan entre todos (mural.js). Lo quieto se funde con el pueblo (pueblo.js), y todo lo que va
// escrito o pintado sale de un solo lienzo: una llamada de dibujo.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { adornaEscuela } from './aldea.js';
import { ventana } from './camino.js';
import { LLEVA, mural as muralDe, rayas } from '../../app/static/escuela-3d.js';
import { mate } from './materiales.js';
import { MURAL, pintaMural } from './mural.js';
import { altura } from './terreno.js';
import { obra, semilla } from './util.js';

const { PI, cos, sin } = Math, CAL = '#fdf3dd', AZUL = '#3f86c6', AZULO = '#2c649e', ORO = '#e2a63c', MADO = '#5d331d', TABLA = '#f0d9a8', HIERRO = '#22323f';
/** Dónde está y hacia dónde mira; `PISO_E`, el piso de la entrada. El frente queda en z local `FRENTE`. */
export const ESCUELA = [14.8, 75.4, 0.02], PISO_E = 6.78, FRENTE = 2.95, MARCO = 1.02;
/** La pared del mural: el centro, el giro y la altura del suelo. */
export const PARED = [23.4, 70, -0.08], BASE = 6.62;
/** Lo que ocupan la escuela, su patio y la pared: ahí no crece nada alto. `alto` también cuida que nada las tape desde la portada. */
export const enEscuela = (x, z, r = 0, alto = false) => x > 9.8 - r && x < 28.6 + r && z > 67.4 - r && z < (alto ? 95 : 82.6) + r;
/** Lo que un animal no puede atravesar, con `r` de cuerpo: la casa con su escalón, la pared del mural con sus botes y las dos cercas de lápices (610). */
export const enPared = (x, z, r = 0) => [[11, 18.6, 73, 79.6], [19.8, 27, 69.6, 71], [9.6, 12.9, 82, 82.3], [16.7, 19, 82, 82.3]].some(([a, b, c, d]) => x > a - r && x < b + r && z > c - r && z < d + r);
/** Las losas de la entrada: entre ellas no sale pasto. */
export const enLosas = (x, z) => Math.abs(x - 14.95) < 1.15 && z > 79.6 && z < 86.2;
/** De un punto de la escuela (local) al valle. */
export const deEscuela = (x, z) => { const [a, b, g] = ESCUELA; return [a + x * cos(g) + z * sin(g), b - x * sin(g) + z * cos(g)]; };

/** @param {any} m lo quieto del pueblo @param {any} v los vidrios @param {number[][]} hal los halos @param {{ tejado: any, maceta: any }} de lo que ya sabe hacer el pueblo */
export function escuela(m, v, hal, { tejado, maceta }) {
  const hojas = []; // (561) dónde empieza cada hoja de la puerta en lo quieto, cuántas piezas tiene y su bisagra
  const az = semilla(570), W = 7.4, D = 4.4, H = 3.7, [X, Z, ry] = ESCUELA, donde = { x: X, y: PISO_E, z: Z, ry };
  m.en(donde, () => v.en(donde, () => {
    // El cuerpo: cal arriba, azul abajo y su teja.
    m.caja(W + 0.3, 2.4, D + 0.3, '#a89f8d', { y: -1.2 }).caja(W, H, D, CAL, { y: H / 2 }).caja(W + 0.08, 0.95, D + 0.08, AZUL, { y: 0.47 }).caja(W + 0.12, 0.09, D + 0.12, '#fffaf0', { y: 0.97 });
    for (const s of [-1, 1]) m.pon(new T.ExtrudeGeometry(new T.Shape([[-D / 2, 0], [D / 2, 0], [0, 1.8]].map((p) => new T.Vector2(...p))), { depth: 0.02, bevelEnabled: false }), CAL, { x: (s * (W - 0.02)) / 2, y: H - 0.001, ry: PI / 2 });
    m.en({ y: H - 0.02 }, () => tejado(m, W, D, 1.8, { semi: 57 }));
    for (const s of [-1, 1]) {
      const x = s * 2.78;
      ventana(m, v, x, 2.12, D / 2 + 0.01, 1.15, 1.35, '#fffaf0');
      for (const k of [-1, 1]) m.bloque(0.5, 1.5, 0.08, AZUL, { x: x + k * 0.95, y: 2.12, z: D / 2 + 0.05, r: 0.025 });
      ventana(m, v, s * (W / 2 + 0.01), 2.12, 0, 1.1, 1.2, '#fffaf0', { ry: (s * PI) / 2 });
    }
    // El cuerpo de en medio: sube hasta el arco de la campana y ahí está la puerta.
    const f = new T.Shape(), A = 1.86, hueco = new T.Path();
    f.moveTo(-A, -0.6).lineTo(A, -0.6).lineTo(A, 4.55).quadraticCurveTo(A * 0.98, 4.95, A * 0.72, 5.02).quadraticCurveTo(A * 0.6, 6.15, 0, 6.35).quadraticCurveTo(-A * 0.6, 6.15, -A * 0.72, 5.02).quadraticCurveTo(-A * 0.98, 4.95, -A, 4.55).closePath();
    hueco.moveTo(-0.56, 4.8).lineTo(0.56, 4.8).lineTo(0.56, 5.3).absarc(0, 5.3, 0.56, 0, PI, false).closePath();
    f.holes.push(hueco);
    m.placa(f, FRENTE - D / 2 + 0.37, '#fff8e8', { z: D / 2 - 0.4, bisel: 0.03, curva: 18 });
    const borde = f.getPoints(18).filter((p) => p.y > 4.4).map((p) => [p.x, p.y + 0.02, FRENTE - 0.12]);
    m.tubo(borde, 0.12, ORO, { n: 8, tramos: 60 });
    m.bloque(A * 2 + 0.2, 0.17, 0.62, ORO, { y: 4.62, z: FRENTE - 0.28, r: 0.05 }).bloque(A * 2 + 0.1, 0.95, 0.12, AZUL, { y: 0.3, z: FRENTE, r: 0.03 });
    m.bloque(1.3, 0.11, 0.13, MADO, { y: 5.76, z: FRENTE - 0.3, r: 0.03 }).torno([[0, 0.02], [0.4, 0], [0.43, 0.08], [0.31, 0.27], [0.26, 0.52], [0.17, 0.66], [0, 0.7]], '#f0b440', { y: 5.0, z: FRENTE - 0.3, n: 24 }).esfera(0.09, '#8a5a1c', { y: 4.98, z: FRENTE - 0.3, n: 10 });
    m.torno([[0, 0], [0.2, 0], [0.1, 0.12], [0.17, 0.28], [0, 0.46]], ORO, { y: 6.36, z: FRENTE - 0.25, n: 16 });
    // El letrero, con dos soportes; las letras van en el lienzo.
    m.bloque(3.1, 0.66, 0.1, '#1f5f8f', { y: 4.08, z: FRENTE + 0.12, r: 0.05 }).bloque(3.26, 0.82, 0.07, ORO, { y: 4.08, z: FRENTE + 0.07, r: 0.05 });
    // La puerta: dos hojas azules y un marco ancho de madera clara, que es donde se miden.
    m.caja(1.6, 3.32, 0.08, '#2a1a12', { y: 1.66, z: FRENTE - 0.02 });
    for (const s of [-1, 1]) {
      hojas.push([m.partes.length, 4, ...deEscuela(s * 0.77, FRENTE + 0.05)]);
      m.bloque(0.76, 3.2, 0.09, AZULO, { x: s * 0.39, y: 1.62, z: FRENTE + 0.05, r: 0.02 });
      for (const [y, h] of [[0.72, 1.05], [2.2, 1.5]]) m.bloque(0.52, h, 0.05, AZUL, { x: s * 0.39, y, z: FRENTE + 0.1, r: 0.02 });
      m.esfera(0.06, '#ffd05e', { x: s * 0.1, y: 1.5, z: FRENTE + 0.16, n: 10 });
      m.bloque(0.5, 3.5, 0.2, TABLA, { x: s * MARCO, y: 1.72, z: FRENTE + 0.06, r: 0.03 });
      maceta(m, s * 2.4, -0.32, FRENTE + 0.55, 0.95, semilla(s < 0 ? 5 : 23));
    }
    m.bloque(2.68, 0.32, 0.24, TABLA, { y: 3.42, z: FRENTE + 0.07, r: 0.03 });
    m.bloque(3.3, 0.5, 1.5, '#dcc49a', { y: -0.25, z: FRENTE + 0.62, r: 0.05 }).bloque(4.1, 0.5, 2.2, '#cdb288', { y: -0.42, z: FRENTE + 0.86, r: 0.05 });
    adornaEscuela(m, W, D);
    // El farol de la entrada.
    m.tubo([[1.66, 2.9, FRENTE + 0.02], [1.66, 3.05, FRENTE + 0.3], [1.66, 2.9, FRENTE + 0.44]], 0.03, HIERRO, { n: 5 }).cil(0.2, 0.06, 0.16, HIERRO, { x: 1.66, y: 2.83, z: FRENTE + 0.44, n: 6 }).cil(0.1, 0.14, 0.05, HIERRO, { x: 1.66, y: 2.35, z: FRENTE + 0.44, n: 6 });
    v.cil(0.12, 0.17, 0.4, '#fff3d0', { x: 1.66, y: 2.56, z: FRENTE + 0.44, n: 6 });
  }));
  const [hx, hz] = deEscuela(1.66, FRENTE + 0.44);
  hal.push([hx, PISO_E + 2.56, hz, 2.6]);
  // La cerca de lápices, a los dos lados de la entrada, y las losas que bajan al sendero.
  const LAPIZ = ['#e8573c', '#ffce5a', '#2f9ba0', '#f58db0', '#4f8fd4', '#7fb552', '#e5793c'];
  for (const [a, b, n] of [[-5.1, -1.95, 8], [1.95, 4.1, 6]]) for (let i = 0; i < n; i++) {
    const [x, z] = deEscuela(a + ((b - a) * i) / (n - 1), 6.75), y = altura(x, z), c = LAPIZ[(i + (a > 0 ? 3 : 0)) % 7];
    m.cil(0.13, 0.13, 1.1, c, { x, y: y + 0.2, z, n: 6 }).cil(0.13, 0.05, 0.2, '#f2d3a0', { x, y: y + 0.85, z, n: 6 }).cil(0.05, 0.004, 0.09, c, { x, y: y + 0.995, z, n: 6 });
    if (i < n - 1) { const [x2, z2] = deEscuela(a + ((b - a) * (i + 1)) / (n - 1), 6.75), L = Math.hypot(x2 - x, z2 - z); m.bloque(L + 0.02, 0.09, 0.07, '#fffaf0', { x: (x + x2) / 2, y: (y + altura(x2, z2)) / 2 + 0.44, z: (z + z2) / 2 - 0.1, ry: -Math.atan2(z2 - z, x2 - x), rz: Math.atan2(altura(x2, z2) - y, L), r: 0.03 }); }
  }
  for (let i = 0; i < 6; i++) { const [x, z] = deEscuela(sin(i * 1.4) * 0.25, 4.95 + i * 1.02); m.bloque(1.35, 0.2, 0.78, i % 2 ? '#e3d3ad' : '#d3c19a', { x, y: altura(x, z) + 0.04, z, ry: (az() - 0.5) * 0.24, r: 0.07 }); }
  // La pared del mural: encalada, con su zócalo y una hilera de teja encima.
  const [px, pz, pg] = PARED, { an, al } = MURAL;
  m.en({ x: px, y: BASE, z: pz, ry: pg }, () => {
    m.caja(an + 0.7, 2.2, 0.5, '#a89f8d', { y: -1.95 }).caja(an + 0.44, al + 0.62, 0.36, '#fffaf0', { y: 0.2 + (al + 0.62) / 2 }).caja(an + 0.48, 1.3, 0.42, AZUL, { y: -0.18 });
    for (const s of [-1, 1]) m.bloque(0.34, al + 1.95, 0.5, '#f3e4c4', { x: s * (an / 2 + 0.34), y: (al + 1.95) / 2 - 0.95, r: 0.05 });
    const n = 17, w = (an + 1.1) / n;
    for (let i = 0; i < n; i++) m.cil(w * 0.52, w * 0.56, 0.72, ['#d4573a', '#c84a32', '#dd6a48'][i % 3], { x: -(an + 1.1) / 2 + (i + 0.5) * w, y: al + 0.93, rx: PI / 2 - 0.12, sz: 0.62, n: 10 });
    // Los botes de pintura, al pie.
    ['#e8573c', '#4f8fd4', '#ffce5a'].forEach((c, i) => m.en({ x: -an / 2 + 0.7 + i * 0.42, y: altura(px - an / 2 + 0.7 + i * 0.42, pz + 0.7) - BASE - 0.02, z: 0.62 + (i % 2) * 0.16 }, () => m.cil(0.16, 0.15, 0.3, '#d9dfe2', { y: 0.15, n: 12 }).cil(0.135, 0.135, 0.02, c, { y: 0.3, n: 12 })));
  });
  return hojas;
}

/** El lienzo de todo lo escrito y lo pintado, y el sitio de cada cosa en él, de 0 a 1: [x, y, ancho, alto]. */
const LADO = 2048, ZONA = { mural: [0, 0, 0.83, 0.615], osezna: [0.845, 0, 0.07, 0.615], osezno: [0.925, 0, 0.07, 0.615], letrero: [0, 0.65, 0.72, 0.31] };
/** Las tablas del marco que se escriben: de qué altura a qué altura, y su ancho. */
const TABLON = { y0: 1.5, y1: 3.4, an: 0.44 };
export function letrasDeEscuela() {
  const an = Math.round(LADO * (obra.detalle < 1 ? 0.5 : 1)), al = an / 2, c = Object.assign(document.createElement('canvas'), { width: an, height: al }), k = c.getContext('2d'), partes = [];
  const [X, Z, ry] = ESCUELA, [px, pz, pg] = PARED;
  const plano = (zona, w, h, donde, dentro) => {
    const g = new T.PlaneGeometry(w, h), u = g.attributes.uv, [x0, y0, a, b] = ZONA[zona];
    for (let i = 0; i < 4; i++) u.setXY(i, x0 + u.getX(i) * a, 1 - y0 - (1 - u.getY(i)) * b);
    const M = (o) => new T.Matrix4().compose(new T.Vector3(o.x ?? 0, o.y ?? 0, o.z ?? 0), new T.Quaternion().setFromEuler(new T.Euler(0, o.ry ?? 0, 0)), new T.Vector3(1, 1, 1));
    partes.push(g.applyMatrix4(M(dentro)).applyMatrix4(M(donde)));
  };
  const E = { x: X, y: PISO_E, z: Z, ry };
  plano('mural', MURAL.an, MURAL.al, { x: px, y: BASE, z: pz, ry: pg }, { y: 0.58 + MURAL.al / 2, z: 0.192 });
  for (const [q, s] of [['osezna', -1], ['osezno', 1]]) plano(q, TABLON.an, TABLON.y1 - TABLON.y0, E, { x: s * MARCO, y: (TABLON.y0 + TABLON.y1) / 2, z: FRENTE + 0.166 });
  plano('letrero', 3.0, 0.6, E, { y: 4.08, z: FRENTE + 0.176 });
  const mapa = new T.CanvasTexture(c);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.anisotropy = 8;
  const malla = new T.Mesh(mergeGeometries(partes), mate({ map: mapa, vertexColors: false, transparent: true, depthWrite: false }, { brillo: 'outgoingLight += diffuseColor.rgb*vec3(1., .78, .5)*uFaroles*.22;' }));
  malla.receiveShadow = true;
  malla.layers.set(1);
  /** Cada zona se pinta con el lápiz puesto en su esquina; `w` y `h`, su tamaño en puntos. */
  const en = (zona, f) => {
    const [x, y, a, b] = ZONA[zona].map((n, i) => n * (i % 2 ? al : an));
    k.save();
    k.beginPath(); k.rect(x, y, a, b); k.clip(); k.clearRect(x, y, a, b); k.translate(x, y);
    f(a, b);
    k.restore();
  };
  function letrero(w, h) {
    k.fillStyle = '#fff3dc'; k.textAlign = 'center'; k.textBaseline = 'middle';
    k.font = `800 ${h * 0.74}px Bricolage, "Bricolage reserva", sans-serif`;
    k.letterSpacing = `${h * 0.07}px`;
    k.fillText('ESCUELA', w / 2, h * 0.54, w * 0.94);
  }
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  /** Las rayitas: la raya, hecha a mano, y encima la fecha. */
  const marco = (quien, l) => (w, h) => {
    const az = semilla(quien === 'osezna' ? 7 : 19), u = h / (TABLON.y1 - TABLON.y0), izq = quien === 'osezna', x = (a) => (izq ? a : 1 - a) * w;
    k.strokeStyle = k.fillStyle = izq ? '#b4305f' : '#1c6f72'; k.lineCap = 'round'; k.textAlign = izq ? 'left' : 'right'; k.textBaseline = 'alphabetic';
    for (const r of l) {
      const y = h - (r.alto * LLEVA[quien] - TABLON.y0) * u, x0 = x(r.dice ? 0.2 : 0.84), x1 = x(0.98), d = (r.dice ? az() - 0.5 : 0) * u * 0.02;
      if (y < u * 0.02) continue;
      k.lineWidth = u * (r.dice ? 0.022 : 0.016);
      k.beginPath(); k.moveTo(x0, y + d); k.quadraticCurveTo((x0 + x1) / 2, y - d * 1.5, x1, y - d); k.stroke();
      if (!r.dice) continue;
      k.font = `800 ${u * 0.095}px Bricolage, "Bricolage reserva", sans-serif`;
      k.fillText(`${Number(r.dia.slice(8))} ${MES[Number(r.dia.slice(5, 7)) - 1]} ${r.dia.slice(2, 4)}`, x(0.04), y - u * 0.027, w * 0.76);
    }
  };
  en('letrero', letrero);
  let hecho = '', visto = '';
  return {
    malla,
    /** Lo de ese día y esa hora: las rayitas que ya hay y lo que va pintado en la pared. @param {string} f @param {number} [h] @param {any} [visita] quién vino cada día */
    pon(f, h = 12, visita = undefined) {
      const ahora = `${f} ${Math.floor(h * 12)}`; // de cinco en cinco minutos: la cuenta del año no se repite en cada aviso
      if (ahora === visto) return;
      visto = ahora;
      const l = rayas(f, h), mural = muralDe(f, h, visita), de = `${f} ${l.length} ${Math.round(mural.va * 10)}`;
      if (de === hecho) return;
      hecho = de;
      en('osezna', marco('osezna', l));
      en('osezno', marco('osezno', l));
      en('mural', (w, h1) => pintaMural(k, w, h1, mural));
      mapa.needsUpdate = true;
    },
  };
}
