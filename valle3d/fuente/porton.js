// El portón de la entrada (506): dos pilares encalados con su farol, el tejadito, la tapia con veraneras y dos hojas de madera. No entra en la
// app: son las láminas que saca `postales.mjs` con `porton.json` y junta `porton.py`. Medidas del valle (un osito, 3); el frente mira a +z.
import * as T from 'three';
import { tejado } from './aldea.js';
import { brillo } from './camino.js';
import { mate } from './materiales.js';
import { maceta, mata } from './pueblo.js';
import { tela } from './tinta.js';
import { Modelo, semilla } from './util.js';

const { PI, cos, sin } = Math, MAD = '#a8683a', MADO = '#7a4a2e', MADC = '#d39a5b', HIERRO = '#2c3b40', CAL = '#fff2da', CAL2 = '#f1dcb6', ORO = '#ffc24a';
const PIEDRA = ['#b8a98f', '#a89880', '#c8b99d', '#9c8f7b', '#bcae97'], TEJAS = ['#d4573a', '#c84a32', '#dd6a48', '#b9422e', '#e07b56'];
/** Media abertura, y dónde va el centro de cada pilar. */
const V = 3.3, X = V + 0.72;

const cierra = (m, v) => {
  const g = new T.Mesh(m.geometria(), mate({}, { brillo: 'outgoingLight += diffuseColor.rgb*vec3(.36, .31, .24)*(1. - uNoche*.82);' })); // el frente queda a contraluz: la luz que devuelve el camino
  g.castShadow = g.receiveShadow = true;
  if (v) g.add(new T.Mesh(v.geometria(), brillo({ vertexColors: true })));
  return g;
};
/** Un farol de hierro: su brazo, la caja de vidrio y el sombrerito. */
function farol(m, v, x, y, z) {
  m.tubo([[x, y + 1.05, z - 0.62], [x, y + 1.18, z - 0.25], [x, y + 0.82, z]], 0.045, HIERRO, { n: 8 });
  m.cil(0.4, 0.06, 0.28, HIERRO, { x, y: y + 0.72, z, n: 6 }).cil(0.34, 0.34, 0.07, HIERRO, { x, y: y + 0.56, z, n: 6 }).cil(0.24, 0.24, 0.08, HIERRO, { x, y: y - 0.1, z, n: 6 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; m.tubo([[x + sin(a) * 0.23, y - 0.08, z + cos(a) * 0.23], [x + sin(a) * 0.31, y + 0.54, z + cos(a) * 0.31]], 0.022, HIERRO, { n: 5, tramos: 1, tapas: false }); }
  v.cil(0.2, 0.27, 0.58, '#ffe9b4', { x, y: y + 0.23, z, n: 6 });
}
/** Una veranera que cae sobre la tapia: hojas y muchas flores. */
function veranera(m, x, y, z, ancho, az, tonos) {
  for (let i = 0; i < 90; i++) {
    const a = (az() - 0.5) * ancho, cae = az() ** 1.6 * 1.5 * (1 - Math.abs(a / ancho) * 0.9), s = 0.17 + az() * 0.13;
    m.esfera(1, ['#3f8f4c', '#57a855', '#347f47'][i % 3], { x: x + a, y: y - cae, z: z + 0.32 + az() * 0.2 - cae * 0.1, sx: s, sy: s * 0.8, sz: s * 0.7, n: 7, m: 5 });
  }
  for (let i = 0; i < 210; i++) {
    const a = (az() - 0.5) * ancho * 1.05, cae = az() ** 1.5 * 1.65 * (1 - Math.abs(a / ancho) * 0.9), s = 0.07 + az() * 0.05;
    m.esfera(1, tonos[i % tonos.length], { x: x + a, y: y + 0.16 - cae, z: z + 0.5 + az() * 0.24 - cae * 0.06, s, n: 6, m: 5 });
  }
}
export const PORTON = {
  /** Todo menos las hojas: el suelo de lajas, la tapia, los pilares y el tejadito con su letrero. */
  marco() {
    const m = new Modelo(), v = new Modelo(), az = semilla(31);
    // La lomita: una franja de prado que cae por delante y por detrás, con el camino en medio.
    const L = 60, F = 26, g = new T.PlaneGeometry(38, 13, L, F).rotateX(-PI / 2), p = g.attributes.position;
    const alto = (x, z) => -0.05 * Math.max(0, Math.abs(z) - 1.2) ** 1.7 + (Math.abs(x) > V ? 0.07 * sin(x * 1.3 + z) + 0.05 * sin(x * 3.1 - z * 2) : 0);
    for (let i = 0; i < p.count; i++) p.setY(i, alto(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    const orilla = (z) => 2.35 + 0.22 * sin(z * 2.1) + 0.12 * sin(z * 5.3);
    m.pon(g, (x, y, z) => (Math.abs(x) < orilla(z) ? '#dcbf8c' : Math.abs(x) < orilla(z) + 0.5 ? '#a9ad5c' : ['#79a845', '#86b34c', '#6f9f43', '#8fb955'][Math.floor((sin(x * 7.1) + sin(z * 9.7 + x) + 2) * 0.99)]));
    for (let i = 0; i < 40; i++) {
      const z = -3.5 + az() * 9, x = (az() - 0.5) * 4, r = 0.32 + az() * 0.3;
      m.cil(r * 0.94, r, 0.07, ['#cdbb99', '#c0ad8a', '#ddcdac', '#b5a583'][i % 4], { x, y: alto(x, z) + 0.03, z, sx: 1.2, sz: 0.8, ry: az() * 3, n: 9 });
    }
    for (let i = 0; i < 260; i++) {
      const s = az() < 0.5 ? -1 : 1, x = s * (2.9 + az() * 13), z = 0.9 + az() * 4.6, h = 0.16 + az() * 0.26;
      for (let j = -1; j < 2; j++) m.cil(0.045, 0, h, ['#6f9f43', '#8fb955', '#9cc25c'][(i + j + 3) % 3], { x: x + j * 0.07, y: alto(x, z) + h / 2 - 0.02, z, rz: -j * 0.35, n: 4 });
      if (i % 9 === 0) m.esfera(0.075, ['#fff6e0', '#ffd05e', '#f58db0'][i % 3], { x, y: alto(x, z) + h + 0.04, z, n: 7, m: 5 });
    }
    for (const s of [-1, 1]) {
      // La tapia encalada, con su zócalo de piedra y sus tejas.
      const w = 14, cx = s * (X + 0.7 + w / 2);
      m.bloque(w, 2.0, 0.62, CAL, { x: cx, y: 1.0, r: 0.08 });
      for (let i = 0; i < 44; i++) m.bloque(0.42 + az() * 0.12, 0.3 + az() * 0.08, 0.18, PIEDRA[(az() * 5) | 0], { x: s * (X + 0.95 + (i % 22) * 0.62 + (i > 21 ? 0.3 : 0)), y: 0.16 + (i > 21 ? 0.33 : 0), z: 0.34, r: 0.07, rz: (az() - 0.5) * 0.08 });
      m.en({ x: cx, y: 2.0 }, () => tejado(m, w + 0.1, 1.15, 0.42, { a: 0.3, tonos: TEJAS.map((c) => tela('tapia', c)), semi: 5 + s }));
      // El pilar: base de piedra, cuerpo encalado, moldura y su remate de tejas.
      const x = s * X;
      m.bloque(1.72, 0.3, 1.72, '#a89880', { x, y: 0.12, r: 0.08 });
      for (let f = 0; f < 3; f++) for (let i = 0; i < 3; i++) {
        const c = PIEDRA[(az() * 5) | 0], q = (i - 1) * 0.5 + (f % 2 ? 0.07 : -0.05);
        m.bloque(0.5, 0.36, 0.24, c, { x: x + q, y: 0.42 + f * 0.37, z: 0.7, r: 0.09 }).bloque(0.24, 0.36, 0.5, PIEDRA[(i + f) % 5], { x: x - s * 0.7, y: 0.42 + f * 0.37, z: q, r: 0.09 }).bloque(0.24, 0.36, 0.5, c, { x: x + s * 0.7, y: 0.42 + f * 0.37, z: q, r: 0.09 });
      }
      m.bloque(1.42, 1.3, 1.42, '#9c8f7b', { x, y: 0.75, r: 0.05 }).bloque(1.34, 3.7, 1.34, CAL, { x, y: 3.1, r: 0.09 });
      m.bloque(1.56, 0.2, 1.56, CAL2, { x, y: 1.52, r: 0.06 }).bloque(1.62, 0.24, 1.62, CAL2, { x, y: 4.86, r: 0.07 });
      farol(m, v, x, 2.9, 1.3);
      veranera(m, s * (X + 2.9), 2.5, 0.1, 3.6, az, s < 0 ? ['#d9357e', '#e8559a', '#c22a6c'] : ['#f2793c', '#ffa04f', '#e8559a']);
      maceta(m, s * (X + 0.02), 0.05, 1.75, 0.95, az);
      mata(m, s * (X + 1.35), 0.05, 1.0, 0.9, az, ['#fff6e0', '#ffd05e', '#f58db0'], 10);
    }
    // La viga con su tejado, a dos aguas hacia el frente y el fondo.
    m.bloque(2 * X + 1.9, 0.42, 0.5, MAD, { y: 5.18, z: 0.42, r: 0.07 }).bloque(2 * X + 1.9, 0.42, 0.5, MADO, { y: 5.18, z: -0.42, r: 0.07 });
    for (let i = 0; i < 11; i++) m.bloque(0.2, 0.2, 2.5, i % 2 ? MADO : MAD, { x: -X - 0.5 + (i * (2 * X + 1)) / 10, y: 5.46, r: 0.04 });
    m.en({ y: 5.55 }, () => tejado(m, 2 * X + 2.3, 2.5, 0.95, { a: 0.42, tonos: TEJAS.map((c) => tela('porton', c)), semi: 4 }));
    for (const s of [-1, 1]) m.tubo([[s * (V + 0.02), 4.0, 0.42], [s * (V - 0.45), 4.55, 0.42], [s * (V - 1.05), 5.02, 0.42]], 0.12, MADO, { n: 8 });
    // El letrero que cuelga: la montaña con su sol.
    for (const s of [-1, 1]) m.tubo([[s * 0.75, 5.02, 0.5], [s * 0.75, 4.72, 0.5]], 0.028, HIERRO, { n: 6, tramos: 1 });
    m.bloque(2.3, 1.02, 0.16, MADO, { y: 4.24, z: 0.5, r: 0.07 }).bloque(2.1, 0.84, 0.16, MADC, { y: 4.24, z: 0.54, r: 0.05 });
    const pico = new T.Shape([[-0.85, 0], [-0.3, 0.52], [0.02, 0.2], [0.3, 0.4], [0.85, 0]].map((q) => new T.Vector2(...q)));
    m.placa(pico, 0.06, '#fff4de', { y: 3.94, z: 0.62, bisel: 0.015 });
    m.cil(0.13, 0.13, 0.08, ORO, { x: 0.45, y: 4.48, z: 0.64, rx: PI / 2, n: 20 });
    return cierra(m, v);
  },
  /** Las dos hojas, cerradas: tablas, travesaños, herrajes y argolla. Por arriba bajan hacia el centro y dejan ver la montaña. */
  hojas() {
    const m = new Modelo('porton'), az = semilla(12), N = 8, W = V - 0.06, B = ['#2f8f92', '#2a8488', '#38999a', '#2d8a8a'];
    const cima = (u) => 3.62 - 0.8 * sin((Math.min(u, 1) * PI) / 2); // de la bisagra (0) al centro (1)
    for (const s of [-1, 1]) {
      const de = (u) => s * (V - 0.02 - u * W);
      for (let i = 0; i < N; i++) {
        const u = (i + 0.5) / N, h = cima(u) - 0.12;
        m.bloque(W / N - 0.025, h, 0.14, B[(az() * 4) | 0], { x: de(u), y: 0.12 + h / 2, r: 0.035 }).cil(0.13, 0.015, 0.2, '#23777b', { x: de(u), y: 0.21 + h, n: 8 });
      }
      for (const y of [0.55, 2.35]) m.bloque(W - 0.08, 0.32, 0.1, '#23777b', { x: de(0.5), y, z: 0.11, r: 0.04 });
      const an = Math.atan2(1.5, W - 0.5);
      m.bloque(Math.hypot(1.5, W - 0.5), 0.26, 0.09, '#277f83', { x: de(0.5), y: 1.45, z: 0.1, rz: s * an, r: 0.04 });
      for (const y of [0.55, 2.35]) {
        m.bloque(1.25, 0.11, 0.05, HIERRO, { x: de(0.2), y, z: 0.18, r: 0.02 }).esfera(0.12, HIERRO, { x: de(0.4), y, z: 0.17, sz: 0.4, n: 12 });
        for (const u of [0.06, 0.16, 0.27]) m.esfera(0.045, '#6d8187', { x: de(u), y, z: 0.21, n: 8 });
      }
      m.cil(0.17, 0.17, 0.05, HIERRO, { x: de(0.91), y: 1.72, z: 0.12, rx: PI / 2, n: 16 }).pon(new T.TorusGeometry(0.16, 0.035, 8, 22), ORO, { x: de(0.91), y: 1.58, z: 0.2 });
    }
    m.bloque(0.16, 2.74, 0.06, '#277f83', { x: 0.03, y: 1.49, z: 0.1, r: 0.025 }); // el tapajuntas, en la hoja derecha
    return cierra(m);
  },
};
