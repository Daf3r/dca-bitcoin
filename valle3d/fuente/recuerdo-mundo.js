// (808) El recuerdo, a la manera del valle: el sol corre hacia atrás, la luz sube de farol en farol por el camino y, junto a donde iba «Tú», brota de la ladera un rótulo de madera con la fecha tallada.
// Cada mapa cuenta el suyo con sus cosas y no solo con otros colores: el del reino es un libro que se abre (reino/recuerdo-mundo.js) y el del remendado, una aguja que cose (remiendo/recuerdo-mundo.js).
import * as T from 'three';
import { LETRAS } from './aire-viva.js';
import { brasa } from './brasa.js';
import { brillo, halos } from './camino.js';
import { mate } from './materiales.js';
import { remate, TONO } from './piel-letrero.js';
import { plantado } from './plantado.js';
import { emblema, golpe } from './sello.js';
import { Modelo, semilla, tope } from './util.js';

const { cos, min, PI, sin } = Math, POSTE = 6.2;
/** Cómo se devuelve el tiempo antes de taparse la pantalla: aquí, con el sol, de ahora a la tarde anterior, pasando por su noche. En los otros mapas, por el camino: se deshace lo andado. */
export const ATRAS = 'sol';

/** Lo tallado en la madera: la fecha, chica, y debajo lo que pasó. El corte lleva su sombra arriba y su luz abajo. */
function tallado(titulo, fecha) {
  const c = Object.assign(document.createElement('canvas'), { width: 2048, height: 720 }), k = c.getContext('2d'), letra = (p, n) => `${p} ${n}px ${LETRAS.fuente}, "${LETRAS.fuente} reserva", sans-serif`, cabe = (x, p, n, an) => { k.font = letra(p, n); return min(n, (n * an) / k.measureText(x).width); };
  k.textAlign = 'center';
  k.lineJoin = 'round';
  const f = cabe(fecha, 640, 176, 1440), t = cabe(titulo, 800, 300, 1860);
  for (const [x, p, n, y] of [[fecha, 640, f, 160 + f * 0.36], [titulo, 800, t, 508 + t * 0.35]]) {
    k.font = letra(p, n);
    for (const [dx, dy, tono, w] of [[-0.012, -0.022, '#1f0e07', 0.075], [0.014, 0.026, 'rgba(226, 170, 112, .55)', 0.05]]) { k.strokeStyle = tono; k.lineWidth = n * w; k.strokeText(x, 1024 + dx * n, y + dy * n); }
    const g = k.createLinearGradient(0, y - n * 0.75, 0, y + n * 0.1);
    g.addColorStop(0, '#fffaf0');
    g.addColorStop(1, '#ffe3ac');
    k.fillStyle = g;
    k.fillText(x, 1024, y);
  }
  return c;
}

/**
 * El rótulo. En unidades de él: veinte de ancho.
 * @param {string} titulo @param {string} fecha @param {any} v @param {any} de lo que presta tele-viva.js
 */
export function rotulo(titulo, fecha, v, { letras, clase = 'primera' }) {
  const L = letras(titulo, fecha, v.altoPunto, { lienzo: tallado(titulo, fecha), toca: true }), madera = mate({}, { brillo: 'outgoingLight += diffuseColor.rgb*vec3(1., .66, .36)*(.10 + uFaroles*.4);' }), vidrio = brillo({ vertexColors: true, fuerza: 1.3 });
  L.scale.setScalar(10);
  L.position.set(0, 0.2, 0.36);
  /** Dos tablas labradas, una para la fecha y otra para lo que pasó, en dos troncos con su tejadito: como los letreros del camino, pero grande. */
  function arma(/** @type {number[]} */ [izq, , der]) {
    const m = new Modelo(), q = new Modelo(), az = semilla(808);
    for (const [s, baja] of [[-1, izq], [1, der]]) {
      const largo = 4.5 + baja, x = s * POSTE;
      m.cil(0.5, 0.62, largo, ['#4a2c1b', '#7d4d2f'], { x, y: 4.5 - largo / 2, z: -0.42, n: 12 });
      for (const y of [2.05, -1.1]) for (const d of [-0.16, 0.16]) m.cil(0.6, 0.6, 0.2, '#d8b98a', { x, y: y + d, z: -0.42, n: 12 }); // amarradas con soga
      for (let j = 0; j < 6; j++) m.esfera(0.5 + az() * 0.35, ['#8d8577', '#a49a88', '#787061'][j % 3], { x: x + cos(j * 1.05) * 0.95, y: -baja + 0.55, z: -0.42 + sin(j * 1.05) * 0.95, sy: 0.7, n: 7 });
      for (let j = 0; j < 12; j++) { const a = az() * 6.3, r = 1.1 + az() * 0.9, h = 0.7 + az() * 0.7; m.cil(0.09, 0.005, h, TONO.pasto[j % 3], { x: x + cos(a) * r, y: -baja + 0.45 + h / 2, z: -0.42 + sin(a) * r, rz: (az() - 0.5) * 0.5, n: 3 }); if (j % 4 === 0) m.esfera(0.2, TONO.flor, { x: x + cos(a) * r, y: -baja + 0.6 + h, z: -0.42 + sin(a) * r, sy: 0.6, n: 7 }); }
    }
    // Cada tabla, de una pieza y con las puntas hachadas; el canto, más claro.
    for (const [w, h, y, c, canto, ry] of /** @type {[number, number, number, string, string, number][]} */ ([[15.4, 2.35, 2.15, '#8f5c38', '#c08a58', -0.012], [20.4, 3.7, -1.25, '#7f4f2f', '#b67f4f', 0.008]])) {
      const f = new T.Shape(), p = [[-0.5, -0.36], [-0.485, 0.40], [-0.40, 0.5], [0.44, 0.49], [0.5, 0.30], [0.487, -0.42], [0.41, -0.5], [-0.46, -0.49]];
      p.forEach(([a, b], i) => { if (i) f.lineTo(a * w, b * h); else f.moveTo(a * w, b * h); });
      m.placa(f, 0.5, canto, { y, z: -0.32, rz: ry, bisel: 0.1 }).placa(f, 0.1, c, { y, z: 0.22, rz: ry, sx: 0.975, sy: 0.93 });
      for (let j = 0; j < 7; j++) m.caja(w * (0.12 + az() * 0.25), 0.05, 0.02, '#5e3a22', { x: (az() - 0.5) * w * 0.7, y: y + (j / 6 - 0.5) * h * 0.78, z: 0.325, rz: ry });
      for (const s of [-1, 1]) for (const d of [-0.26, 0.26]) m.esfera(0.15, TONO.oro, { x: s * POSTE, y: y + d * h, z: 0.33, sz: 0.5, n: 7 });
    }
    m.en({ y: -0.1, z: -0.2, s: 1.08 }, (/** @type {any} */ r) => remate(r, POSTE));
    // Un farolito en la punta de la tabla larga, por fuera.
    const x = POSTE + 3.6, y = -3.4;
    m.cil(0.05, 0.05, 0.5, TONO.fierro, { x, y: y + 0.4, n: 6 }).cil(0.66, 0.08, 0.42, TONO.farol, { x, y, n: 6 }).cil(0.55, 0.46, 0.16, TONO.farol, { x, y: y - 1.35, n: 6 });
    for (let j = 0; j < 6; j++) m.cil(0.04, 0.04, 1.15, TONO.farol, { x: x + 0.48 * cos((j * PI) / 3), y: y - 0.75, z: 0.48 * sin((j * PI) / 3), n: 4 });
    q.cil(0.45, 0.38, 1.1, '#ffe2a0', { x, y: y - 0.75, n: 10 });
    const cuerpo = new T.Group();
    for (const [g, mat] of [[m.geometria(), madera], [q.geometria(), vidrio]]) cuerpo.add(new T.Mesh(/** @type {any} */ (g), /** @type {any} */ (mat)));
    cuerpo.add(halos([[x, y - 0.75, 0.5, 6]], '#ffb04a', 0.8));
    return cuerpo;
  }
  // Si fue una meta, del rótulo se descuelga su medalla y se queda meciéndose.
  const medalla = new T.Group(), cae = golpe(2.6);
  if (clase !== 'primera') {
    const m = new Modelo();
    for (const s of [-1, 1]) m.cil(0.07, 0.07, 1.25, '#d8b98a', { x: s * 0.62, y: -0.55, rz: -s * 0.16, n: 6 });
    m.cil(1.72, 1.72, 0.42, '#c08a58', { y: -2.55, rx: PI / 2, n: 28 }).cil(1.5, 1.5, 0.5, '#7f4f2f', { y: -2.55, rx: PI / 2, n: 28 }).cil(1.24, 1.24, 0.54, '#93603a', { y: -2.55, rx: PI / 2, n: 28 });
    emblema(m, clase, { x: clase === 'campamento' ? -0.08 : 0, y: -2.58, z: 0.24, s: 1.12, tono: '#ff8a2a', claro: '#fff1d2' });
    medalla.add(new T.Mesh(/** @type {any} */ (m.geometria()), madera));
    medalla.position.set(0, -2.9, -0.1);
  }
  const G = plantado({
    medio: 0.29, alto: 0.34, P: POSTE, arma, listo: (sale) => L.desde(sale),
    asoma(va, fuera, t) {
      L.pon(1 - (1 - va) ** 1.6, tope(fuera / 0.5), t);
      const u = cae(va, fuera, t), b = 1 - u;
      medalla.visible = u > 0;
      medalla.scale.setScalar(1 - (1 - tope(u * 5)) ** 3 || 0.001);
      medalla.rotation.set(0.10 * sin(t * 1.3), 0, 0.42 * sin(u * 17) * b * b + 0.03 * sin(t * 1.1));
    },
  });
  G.add(L, medalla);
  return Object.assign(G, { destruye() { G.quita(); L.destruye(); medalla.traverse((/** @type {any} */ o) => o.geometry?.dispose()); madera.dispose(); vidrio.dispose(); G.removeFromParent(); } });
}

/** Lo que sube por el camino: la brasa, que va prendiendo los faroles. */
export const sube = brasa;
