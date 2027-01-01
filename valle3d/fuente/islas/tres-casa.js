// Un embarcadero de dos alturas. La punta de la manta cae hasta los
// dos cojines de abajo y deja libres las gradas y el salto al atajo.
import * as T from 'three';
import { almohada, bodega, HUECO, manta, tablado, tablita } from './tres-cosas.js';
import { NIDO, PUESTOS, TABLADO } from './tres-lugares.js';
export { PUERTAS, CON_ELLOS, cosasDeRato } from '../tres-casa.js';

const { cos, sin, PI } = Math;
const ORO = '#e9ba60', MADERA = '#583932', CABO = '#efd4a0', HIERRO = '#324859';
const VETA = ['#b47748', '#c98f54', '#af7044', '#d9a065'];
const curva = (m, puntos, r, c) => m.tubo(puntos, r, c, { n: 5, tramos: 2 * (puntos.length - 1), tapas: false });

function tarima(m) {
  const [x, , z] = PUESTOS.trampilla;
  // La junta entre las tablas continúa por debajo de cada larguero.
  for (let i = 0; i < 15; i++) {
    const w = 13.75 - Math.max(0, i - 12) * .4, u = -.32 - .6 * i;
    m.bloque(w, .27, .595, VETA[i % 4], { y: -.135, z: u, r: .04 });
    for (const l of [-1, 1]) {
      const a = l * (w / 2 - .24);
      m.cil(.043, .055, .028, HIERRO, { x: a, y: .004, z: u, n: 6 });
      const inicio = (1.2 + 1.35 * cos(i * 1.78) + .4 * l) * l;
      curva(m, [[inicio, 0, u], [inicio + l * 1.3, 0, u + .095], [inicio + l * 2.27, 0, u + .074]],
        .012, i % 2 ? '#e4b576' : '#9f603a');
    }
  }
  for (const l of [-1, 1]) {
    const u = l * 5.8;
    m.bloque(.42, .5, 9, MADERA, { x: u, y: -.44, z: -4.56, r: .07 })
      .tubo([[u, -.51, -.35], [u * .48, -3.62, -4.2]], .2, MADERA, { n: 8, tramos: 1 });
    for (const z of [-8.5, -3.1, -.32]) {
      m.cil(.21, .27, 1.8, HIERRO, { x: u, y: -.92, z, n: 9 });
      for (const y of [-.68, -.8, -.92]) m.cil(.24, .25, .09, CABO, { x: u, y, z, n: 10 });
    }
    m.bloque(13.8, .47, .35, '#784735', { y: -.35, z: l > 0 ? -.29 : -8.65, r: .05 });
  }
  // Puerta cuadrada. Al abrirla se ven los primeros peldaños en sombra.
  m.en({ x: x - TABLADO.x, z: z - TABLADO.z }, () => {
    const r = HUECO, w = r + .16;
    m.caja(2 * r, .04, 2 * r, '#182130', { y: .019 });
    for (const l of [-1, 1]) {
      m.bloque(.32, .18, w * 2 + .3, '#6c4d35', { x: l * w, y: .06, r: .05 })
        .bloque(2 * r, .18, .32, '#96623b', { z: l * w, y: .06, r: .04 });
      for (const k of [-1, 1]) m.cil(.088, .085, .06, ORO, { x: l * w, y: .17, z: k * w, n: 7 });
      m.bloque(.12, .12, .82, MADERA, { x: l * .62, y: .075, z: -r + .42, r: .02 });
    }
    for (let i = 0; i < 3; i++) m.cil(.048, .048, 1.21, i ? '#694536' : ORO, { y: .092, z: -r + .15 + i * .25, rz: PI / 2, n: 7 });
  });
}

// Cinco gajos turquesa y cinco de lino. Las costillas del globo continúan
// en las cinco amarras que sujetan el hornillo sobre el brasero de piedra.
function fogon(m, luz) {
  const radio = y => Math.sqrt(Math.max(0, 1 - y * y)) * (1.14 + .26 * y);
  for (let i = 0; i < 10; i++) {
    const a = 2 * PI * i / 10, c = cos(a), s = sin(a);
    m.pon(new T.IcosahedronGeometry(.29, 1), i % 2 ? '#7a7e85' : '#9d9894',
      { x: .67 * c, y: .24, z: .67 * s, sy: .87, ry: i });
    // Una costura de color y otra en relieve sobre la panza de cada gajo.
    const gajo = new T.SphereGeometry(1, 4, 12, a, PI / 5), p = gajo.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const k = 1.14 + .26 * p.getY(j) + .06 * sin(PI * (j % 5) / 4);
      p.setXYZ(j, p.getX(j) * k, 1.48 * p.getY(j), p.getZ(j) * k);
    }
    gajo.computeVertexNormals();
    m.pon(gajo, i % 2 ? ['#b99e73', '#fff3cd'] : ['#256274', '#58c3b5'], { y: 4.04 });
    if (i % 2) continue;
    const sobre = y => [-c * radio(y), 4.04 + y * 1.48, s * radio(y)];
    curva(m, [[-.43 * c, 1.48, .43 * s], sobre(-.75), sobre(-.4), sobre(.12), sobre(.52), sobre(.89), [0, 5.52, 0]], .031, CABO);
    m.en({ ry: a }, () => {
      m.cil(.102, .129, .94, '#6b392c', { y: .4, rz: 1.25, z: .1, n: 7 });
      luz.esfera(.16, i ? '#ffcc55' : '#fff3bc', { x: .19, y: .63, sy: 1.62, rz: -.25, n: 8 });
    });
  }
  m.cil(.22, .24, .19, ORO, { y: 5.48, n: 10 })
    .cil(.45, .37, .23, '#28605d', { y: 2.66, n: 14 })
    .torno([[.12, .81], [.41, .88], [.48, 1.13], [.44, 1.48], [.52, 1.5]], HIERRO, { n: 14 })
    .cil(.53, .53, .085, ORO, { y: 1.53, n: 14 })
    .esfera(.46, '#497889', { y: 1.56, sy: .39, n: 12 })
    .esfera(.094, MADERA, { y: 1.76, n: 8 });
  for (const l of [-1, 1]) curva(m, [[l * .46, 1.22, 0], [l * .97, .94, 0], [l * 1.06, .03, 0]], .04, CABO);
}

// El túnel desemboca en la ladera y en la puerta del mar. Las gradas
// comunes dan justo la altura que recorren los cinco en pisoAbajo.
function entrada(m) {
  for (const [x, z, w, h, s] of [[0, -3, 3.75, 5.75, 2.4], [-2.87, -2.34, 2.49, 3.57, 1.48], [2.63, -2.74, 1.84, 3.8, 1.99]]) {
    m.pon(new T.IcosahedronGeometry(1, 2), ['#536571', '#91968c'], { x, y: -.62, z, sx: w, sy: h, sz: s });
    m.pon(new T.IcosahedronGeometry(1, 2), ['#547647', '#9bba59'], { x, y: -.62 + h * .87, z, sx: w * .62, sy: h * .15, sz: s * .68 });
  }
  m.bloque(5.5, 1.5, 1.83, '#7f8177', { y: -.7, z: -.29, r: .09 });
}

export function casa(m, v) {
  const en = ([x, y, z, ry], f) => m.en({ x, y, z, ry }, f);
  en([TABLADO.x, NIDO, TABLADO.z, 0], () => tarima(m));
  en(PUESTOS.manta, () => manta(m, TABLADO, TABLADO.z - PUESTOS.manta[2]));
  en(PUESTOS.almohada, () => almohada(m));
  en([TABLADO.x, NIDO - TABLADO.baja, TABLADO.z, 0], () => tablado(m, TABLADO, ['#dca661', '#b67b49', '#714533']));
  en(PUESTOS.tablita, () => tablita(m, [[-.74, -.54], [.07, .12], [.52, .31]], '#6dbfb7'));
  const hornillo = { x: TABLADO.x + 5.64, y: NIDO, z: TABLADO.z - 1.06 };
  m.en(hornillo, () => v.en(hornillo, () => fogon(m, v)));
  for (const [cual, mar] of [['bodega', false], ['postigo', true]]) {
    const [x, y, z, ry] = PUESTOS[cual];
    m.en({ x, y, z, ry }, () => {
      if (!mar) entrada(m);
      v.en({ x, y, z, ry }, () => bodega(m, v, mar));
    });
  }
  const faroles = [PUESTOS.bodega, PUESTOS.postigo].map(([x, y, z, r]) => [x + Math.sin(r) * 1.05, y + 3.7, z + Math.cos(r) * 1.05, 2.6]);
  return [...faroles, [hornillo.x, hornillo.y + .7, hornillo.z, 2.2]];
}
