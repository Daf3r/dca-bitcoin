// Las piezas de la plaza de la tortuga: la fuente de almeja, el quiosco de caparazón, la iglesia de cal y concha, la caseta del reloj, el almendro, los puestos, las bancas, los faroles y lo menudo.
// Cada una se escribe en m (lo quieto) y v (lo que se enciende), en las medidas y las alturas de la pieza que reemplaza.
import * as T from 'three';
import { MAR, cuernos, flotador, manta, placaDeCarey, red, soga, tortuguita, tronco } from './piezas-mar.js';
import { abanico, conLuz, los2, ojo, ronda, sombra, arco as arcoDe } from './casas.js';
import { ALERO, FAROL, medioArco, poste, TARIMA, tarima, TRASERA } from './quiosco.js';
import { mezcla, mezclaColor as entre, Modelo, paso, semilla } from './util.js';

const { PI, sin, cos, abs, max, min } = Math, ARO = PI * 2;
const VIDRIOS = ['#8fe3cf', '#ffd07a', '#a9d8f0', '#ffab8f', '#cfe8a8'];

/**
 * Un caparazón: la placa del centro, seis alrededor y doce en el filo, cada una abombada y con su junta clara. Se asienta en y = 0 y sube `H`.
 * `C`: [junta, orilla, medio, centro].
 */

/**
 * Un caparazón bajo y ancho, de placas de verdad: una de seis lados al centro, seis alrededor, seis de relleno en la orilla y, abajo, el faldón de placas marginales, que abre hacia afuera. Se asienta en y = 0 y sube `H`.
 * `C`: [junta, orilla, medio, centro].
 */
export function caparazonDePlacas(m, R, H, { C = ['#ffe9bd', '#1f5a68', '#2b8a86', '#66bda0'], ambar = '#f0b860', sx = 1.07, sz = 0.96, faldon = 14, baja = 0.16, giro = 0 } = {}) {
  const Q = 0.885 * R, domo = (x, z) => { const r = min(1, Math.hypot(x, z) / R); return H * (1 - r * r) ** 0.62; }, en = (x, z, sale) => { const e = 0.02 * R, nx = domo(x - e, z) - domo(x + e, z), nz = domo(x, z - e) - domo(x, z + e), n = Math.hypot(nx, 2 * e, nz), q = Math.hypot(x, z); void q; return [(x + (nx / n) * sale) * sx, domo(x, z) + ((2 * e) / n) * sale, (z + (nz / n) * sale) * sz]; };
  m.en({ ry: giro }, () => {
    // Las juntas: un domo liso, claro, debajo de todo.
    ronda(m, 6, 36, (a, i) => { const r = Q * 1.04 * (1 - i / 6) + 0.01; return [...en(sin(a) * r, cos(a) * r, 0), C[0]]; });
    const s = 0.335 * R, placa = (cx, cz, g, tam, tono) => { const V = Array.from({ length: 12 }, (_, i) => { const a = g + (i / 12) * ARO, k = i % 2 ? cos(PI / 6) : 1; return [sin(a) * tam * k, cos(a) * tam * k]; }), F = [[1, 0.0, 0], [0.93, 0.05, 1], [0.8, 0.105, 1], [0.5, 0.15, 2], [0.16, 0.165, 3], [0.01, 0.17, 3]];
      m.pon(...manta(F.length - 1, 12, (i, j) => { const [k, sale, c] = F[i], [vx, vz] = V[j % 12]; let x = cx + vx * k, z = cz + vz * k; const r = Math.hypot(x, z); if (r > Q) { x *= Q / r; z *= Q / r; } const rayo = j % 2 === 0 && (i === 2 || i === 3); return [...en(x, z, sale * (R / 2.9)), i === 0 ? C[0] : rayo ? entre(C[c], ambar, i === 3 ? 0.42 : 0.2) : i > 3 ? entre(C[3], ambar, tono) : C[c]]; }, true)); };
    placa(0, 0, 0, s * 0.96, 0.35); for (let i = 0; i < 6; i++) { const a = (i / 6) * ARO + PI / 6; placa(sin(a) * s * 1.72, cos(a) * s * 1.72, 0, s * 0.95, i % 2 ? 0.15 : 0.45); const b = (i / 6) * ARO; placa(sin(b) * s * 2.92, cos(b) * s * 2.92, 0, s * 0.98, 0.3); }
    // El faldón: cada placa es un escudito abombado que baja y abre.
    for (let k = 0; k < faldon; k++) { const g = ARO / faldon, a0 = k * g + 0.022, w = g - 0.044, y0 = domo(Q, 0); m.pon(...manta(5, 4, (i, j) => { const u = j / 4, t = i / 5, a = a0 + u * w, punta = 0.05 * (1 - abs(u * 2 - 1)), r = mezcla(Q * 0.985, R * (1.09 + punta), t), b = sin(PI * u) ** 0.5 * sin(PI * min(1, 0.1 + t * 0.86)) ** 0.6, y = mezcla(y0 - 0.0, -baja, t ** 1.15) + 0.1 * b; return [sin(a) * (r + 0.1 * b) * sx, y, cos(a) * (r + 0.1 * b) * sz, i === 5 || j === 0 || j === 4 ? C[0] : i === 0 ? C[1] : i > 3 ? entre(C[2], ambar, 0.4) : entre(C[1], C[2], b)]; })); }
    ronda(m, 2, 36, (a, i) => { const [r, y] = [[R * 1.08, -baja - 0.01], [Q, domo(Q, 0) - 0.12], [0.02, H * 0.55]][2 - i]; return [sin(a) * r * sx, y, cos(a) * r * sz, i ? MAR.tronco3 : '#8a6b4a']; });
    ronda(m, 1, 36, (a, i) => { const r = [Q * 1.0, R * 1.07][i], y = [domo(Q, 0) - 0.05, -baja - 0.02][i]; return [sin(a) * r * sx, y, cos(a) * r * sz, C[0]]; });
  });
}

/** El quiosco: piso de piedra de coral con su rampa por detrás, ocho horcones con soga, barandas de red y el techo, un caparazón entero. Las medidas son las de ../quiosco.js: ahí caben de pie los osos grandes. */
export function quiosco(m, v, X, Z, y = 0) {
  const R = 2.15, n = 8, T0 = TARIMA, S = ALERO;
  los2(m, v, { x: X, y, z: Z, ry: PI / 8 }, () => {
    tarima(m, R, y);
    // Piedras de coral en el zócalo, menos en el escalón de adelante y en la rampa de atrás.
    for (let i = 0; i < 26; i++) { const a = ((i + 0.5) / 26) * ARO, f = cos(a - (TRASERA ? 0 : PI / 8) + PI / 8); if (abs(f) > 0.9) continue; m.esfera(1, ['#f3dcc0', '#e2b9a0', '#f7e8d2'][i % 3], { x: sin(a) * (R + 0.2), y: 0.2 + (i % 2) * 0.26, z: cos(a) * (R + 0.2), ry: a, sx: 0.32, sy: 0.17, sz: 0.1, n: 7, m: 5 }); }
    for (let i = 0; i < n; i++) {
      const a = poste(i), mitad = medioArco(i), x = cos(a) * R, z = sin(a) * R, b = a + mitad, q = R * cos(mitad), L = 2 * R * sin(mitad);
      m.tubo([[x, T0, z], [x * 1.01, 2.4, z * 1.01], [x, 3.6 + S, z]], (t) => 0.125 - 0.025 * t, [MAR.tronco2, MAR.tronco3], { n: 8, tramos: 4, tapas: false });
      for (const yy of [T0 + 0.14, 3.3 + S]) m.cil(0.16, 0.16, 0.2, MAR.soga, { x, y: yy, z, n: 9 });
      m.tubo([[x * 0.98, 3.1 + S, z * 0.98], [x * 1.12, 3.4 + S, z * 1.12], [x * 1.26, 3.62 + S, z * 1.26]], 0.06, MAR.tronco3, { n: 5, tramos: 3 });
      if (i !== 1 && i !== TRASERA?.tramo) m.en({ x: cos(b) * q, z: sin(b) * q, ry: -b + PI / 2 }, () => { m.cil(0.055, 0.055, L, MAR.tronco3, { y: T0 + 0.87, rz: PI / 2, n: 7 }).cil(0.045, 0.045, L, MAR.tronco3, { y: T0 + 0.24, rz: PI / 2, n: 7 }); red(m, (u, w) => [(u - 0.5) * L, T0 + 0.85 - w * 0.58, 0], 5, 2, { r: 0.014, filo: null, c: MAR.soga }); });
    }
    m.torno([[R + 0.02, -0.09], [R + 0.16, 0], [R + 0.02, 0.09], [R - 0.1, 0], [R + 0.02, -0.09]], MAR.tronco3, { y: 3.62 + S, n: 24 });
    m.en({ y: 3.98 + S }, () => caparazonDePlacas(m, R + 0.82, 1.62, { giro: -PI / 8 }));
    // Bajo el alero, conchas colgadas: una por horcón y otra en medio.
    for (let i = 0; i < 16; i++) { const a = (i / 16) * ARO; m.en({ ry: -PI / 8 }, () => m.en({ x: sin(a) * (R + 0.82) * 1.065 * 1.07, y: 3.86 + S, z: cos(a) * (R + 0.82) * 1.065 * 0.96, ry: a, rz: PI, s: 0.3 }, () => m.pon(...conchita(i % 2 ? MAR.coral : MAR.cal)))); }
    m.en({ x: FAROL * sin(PI / 8), z: -FAROL * cos(PI / 8) }, () => v.en({ x: FAROL * sin(PI / 8), z: -FAROL * cos(PI / 8) }, () => { flotador(m, v, 0, 2.9 + S, 0, 0.26, '#ffe7b0'); m.cil(0.02, 0.02, 1.6, MAR.soga2, { y: 3.95 + S, n: 5 }); }));
  });
}
const conchitas = new Map();
/** Una concha de colgar, de 44 triángulos y dos caras: para guirnaldas y filos. Mide 1 de alto y nace en su charnela. */
export function conchita(c) {
  if (!conchitas.has(c)) { const f = (s) => (i, j) => { const u = (j / 10) * 2 - 1, r = 0.12 + (i / 2) * 0.88, k = cos(u * PI * 5); return [sin(u * 1.15) * r, cos(u * 1.15) * r * (1 - 0.1 * abs(u)), (0.2 * sin(r * 2.6) + 0.05 * k * r) * s, i === 2 ? MAR.cal : k > 0 ? c : sombra(c, 0.82)]; }; const [a, ca] = manta(2, 10, f(1), true), [b, cb] = manta(2, 10, f(0.6), false), g = new T.BufferGeometry(), N = a.attributes.position.count; for (const k of ['position', 'normal']) g.setAttribute(k, new T.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], 3)); g.setIndex([...a.index.array, ...[...b.index.array].map((i) => i + N)]); conchitas.set(c, [g, Float32Array.from([...ca, ...cb])]); }
  return conchitas.get(c);
}

/** La fuente: una almeja gigante abierta sobre coral, dentro de su poza de conchas, y tres tortuguitas que echan agua. Devuelve [los discos y los chorros] para el agua viva. */
export function fuente(m, X, Z, y = 0) {
  const o = 0.075, N = 90, pared = [[2.66, -0.05, '#e2b9a0'], [2.74, 0.12, '#e2b9a0'], [2.6, 0.24, MAR.cal2], [2.5, 0.5, MAR.cal], [2.62, 0.84, MAR.cal], [2.6, 0.97, MAR.cal], [2.42, 0.99, MAR.rosa], [2.24, 0.9, MAR.rosa], [2.12, 0.4, '#bfe6dc']];
  m.en({ x: X, y, z: Z }, () => {
    // La poza: el labio de la concha, en ondas parejas.
    ronda(m, 8, N, (a, i) => { const [r, h, c] = pared[i], k = cos(a * 18), s = i > 1 && i < 8 ? 1 : 0.2; return [sin(a) * r * (1 + o * 0.42 * k * s), h + (i > 3 && i < 7 ? 0.035 * k : 0), cos(a) * r * (1 + o * 0.42 * k * s), i > 1 && i < 6 ? entre(c, MAR.rosa2, paso(0.1, -0.95, k)) : c]; });
    m.pon(new T.CircleGeometry(2.2, 30).rotateX(-PI / 2), '#8fd3c6', { y: 0.42 });
    // El pie de coral y la almeja gigante: abierta hacia arriba, con sus dos labios en zigzag y el manto de colores que se asoma. No sube más: detrás de la fuente se paran los niños.
    m.torno([[0.95, 0.4], [0.72, 0.62], [0.54, 0.74], [0.5, 0.84], [0.64, 0.97]], ['#d8867a', MAR.rosa], { n: 16 });
    for (const [a, s, c] of [[2.4, 0.36, 0], [-2.4, 0.32, 1]]) m.en({ x: sin(a) * 1.25, y: 0.42, z: cos(a) * 1.25, s: s * 1.25 }, () => cuernos(m, 1, c ? [MAR.poza, '#8fe0d0'] : [MAR.coral, MAR.rosa], 3 + c, 1));
    const LADO = 60, labio = (i, a, de) => { const k = cos(a * 10) * paso(0.0, 0.5, abs(cos(a))), t = i / 4, atras = max(0, -cos(a)), r = [0.4, 0.86, 1.14, 1.3, 1.36][i] - de; return [sin(a) * r * 1.04, 0.86 + [0, 0.08, 0.2, 0.3, 0.38][i] + (0.11 * k + 0.05 * atras) * t ** 2 + de * 0.5, cos(a) * (r * 0.7 + 0.08 * k * t), i > 3 ? MAR.cal : entre('#dcbb94', MAR.cal, 0.3 + 0.7 * paso(-0.8, 0.8, k))]; };
    ronda(m, 4, LADO, (a, i) => labio(i, a, 0));
    m.pon(...manta(4, LADO, (i, j) => { const a = (j / LADO) * ARO, q = [labio(4, a, 0), labio(4, a, 0.09), labio(3, a, 0.16), labio(3, a, 0.34), labio(2, a, 0.4)][i]; return [...q.slice(0, 3), [MAR.cal, MAR.rosa, i === 2 && j % 3 === 0 ? '#bff0e2' : MAR.poza, i === 3 && j % 3 === 1 ? '#8fd8f0' : MAR.carey, '#8fd3c6'][i]]; }, true));
    // Las tres tortuguitas, en sus piedras, mirando hacia afuera.
    for (const a of [-1.15, 0, 1.15]) m.en({ x: sin(a) * 1.24, y: 0.84, z: cos(a) * 1.16, ry: a }, () => { m.esfera(0.52, '#e2b9a0', { y: -0.16, sy: 0.5, n: 10 }); m.en({ s: 1.02 }, () => tortuguita(m, { fina: false })); });
    // El barquito de papel de siempre.
    m.pon(new T.ConeGeometry(0.42, 0.24, 4).rotateX(PI), MAR.coral, { x: -1.05, y: 0.88, z: 1.62, sx: 1.1, sz: 0.55, ry: 0.4 }); m.placa(new T.Shape([[-0.25, 0], [0.25, 0], [0, 0.6]].map((p) => new T.Vector2(...p))), 0.03, '#fffaf0', { x: -1.05, y: 0.96, z: 1.6, ry: 0.4 });
  });
  const partes = [], disco = (r, h, dz = 0) => { const c = new T.CircleGeometry(r, 26).rotateX(-PI / 2).translate(X, y + h, Z + dz), u = c.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, Math.hypot(u.getX(i) - 0.5, u.getY(i) - 0.5) * 2, 0); partes.push(c.toNonIndexed()); };
  disco(2.18, 0.8); disco(0.78, 1.12);
  const chorro = (p, q, alto, r, n = 5) => { const pts = Array.from({ length: 7 }, (_, k) => { const t = k / 6; return new T.Vector3(X + mezcla(p[0], q[0], t), y + mezcla(p[1], q[1], t) + 4 * alto * t * (1 - t), Z + mezcla(p[2], q[2], t)); }), c = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 8, r, n), u = c.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, 2.5 + u.getY(k), u.getX(k)); partes.push(c.toNonIndexed()); };
  // De la boca de cada tortuguita a la poza; de los canales de la almeja, seis hilos; y al centro, un borbotón.
  for (const a of [-1.15, 0, 1.15]) { const R = [1.24 + 0.68, 1.16 + 0.68]; chorro([sin(a) * R[0], 1.37, cos(a) * R[1]], [sin(a) * 2.14, 0.8, cos(a) * 2.14], 0.24, 0.055, 6); }
  for (const a of [-0.62, 0.62, 1.88, -1.88, 2.6, -2.6]) chorro([sin(a) * 1.35, 1.22, cos(a) * 0.9], [sin(a) * 1.74, 0.8, cos(a) * 1.32], 0.12, 0.045);
  for (const a of [0.4, 2.5, 4.6]) chorro([sin(a) * 0.05, 1.14, cos(a) * 0.05], [sin(a) * 0.42, 1.12, cos(a) * 0.34], 0.2, 0.045);
  return partes;
}

/** La iglesia: nave de cal con techo de concha acanalada, fachada con su frontón, la campana entre dos abanicos y la cruz de madera. `camp`: la campana, que se mece aparte desde [0, 7.18, 0.02]. */
export function iglesia(m, v, X, Z, camp, y = 0) {
  const w = 6.4, d = 8.6, h = 4.2, CR = '#fff6e4';
  los2(m, v, { x: X, y, z: Z }, () => {
    m.caja(w - 0.6, h + 0.6, d - 0.1, MAR.cal2, { y: h / 2 - 0.3, z: -d / 2 - 0.15 }).bloque(w - 0.3, 0.9, d + 0.1, '#e2b9a0', { y: 0.36, z: -d / 2 - 0.15, r: 0.1 });
    // El techo: una bóveda con las costillas de una concha, de lado a lado.
    const F = 54; m.pon(...manta(F, 12, (i, j) => { const k = cos((i / F) * ARO * 9), b = (j / 12) * PI, R = (w - 0.1) / 2 + 0.06 * k, z = -0.25 - (i / F) * (d - 0.1); return [-cos(b) * R, h - 0.1 + sin(b) * (1.75 + 0.07 * k), z, j < 1 || j > 11 ? MAR.cal : entre(MAR.coral, MAR.rosa, 0.5 + 0.5 * k)]; }, true));
    m.pon(new T.CircleGeometry((w - 0.2) / 2, 18, 0, PI), MAR.cal2, { y: h - 0.1, z: -d - 0.12, ry: PI, sy: 1.7 / ((w - 0.2) / 2) });
    for (const s of [-1, 1]) for (const z of [-2.4, -4.6, -6.8]) ojo(m, v, s * ((w - 0.6) / 2), 2.5, z, 0.5, { ry: (s * PI) / 2, marco: MAR.rosa2, n: 14 });
    // La fachada: el mismo contorno de siempre, con el vano de la campana en lo alto.
    const s = new T.Shape(), W = w / 2 + 0.05, hueco = new T.Path();
    s.moveTo(-W, 0).lineTo(-W, 5.0).bezierCurveTo(-W, 5.5, -W + 0.2, 5.75, -W + 0.75, 5.8).bezierCurveTo(-W + 1.5, 5.9, -1.75, 6.4, -1.5, 7.1).bezierCurveTo(-1.25, 7.85, -0.6, 8.05, 0, 8.05).bezierCurveTo(0.6, 8.05, 1.25, 7.85, 1.5, 7.1).bezierCurveTo(1.75, 6.4, W - 1.5, 5.9, W - 0.75, 5.8).bezierCurveTo(W - 0.2, 5.75, W, 5.5, W, 5.0).lineTo(W, 0);
    hueco.moveTo(-0.72, 5.98).lineTo(0.72, 5.98).lineTo(0.72, 6.85).absarc(0, 6.85, 0.72, 0, PI, false).lineTo(-0.72, 5.98); s.holes.push(hueco);
    m.placa(s, 0.7, CR, { z: -0.35, bisel: 0.05, curva: 9 });
    const borde = s.getPoints(9).filter((p) => p.y > 4.95).map((p) => [p.x, p.y + 0.04, 0.05]); m.tubo(borde, 0.17, MAR.rosa2, { n: 7, tramos: 44 });
    m.bloque(w + 0.45, 0.26, 0.95, MAR.rosa2, { y: 4.02, r: 0.1 }).bloque(w + 0.3, 0.85, 0.95, '#e2b9a0', { y: 0.42, r: 0.1 });
    const az = semilla(31); for (let i = 0; i < 12; i++) { const x = -3.05 + (i % 6) * 0.42 + (i % 6 > 2 ? 3.6 : 0) + (i > 5 ? 0.2 : 0); m.esfera(1, ['#f3dcc0', '#f7e8d2', '#d9a08c'][Math.floor(az() * 3)], { x, y: i > 5 ? 0.6 : 0.24, z: 0.47, sx: 0.23, sy: 0.15, sz: 0.09, n: 7, m: 5 }); }
    // Los dos abanicos de la campana y uno a cada lado, sobre la cornisa.
    for (const l of [-1, 1]) { m.en({ x: l * 1.86, y: 5.5, z: 0.34, rz: -l * 0.3 }, () => abanico(m, 1.5, [MAR.coral, MAR.cal], { rayos: 9, n: 3, filas: 6, hondo: 0.16 })); m.en({ x: l * 2.18, y: 4.2, z: 0.4 }, () => abanico(m, 0.98, [MAR.rosa2, MAR.cal])); }
    // La campana y su viga; el rosetón, un nautilo en vidrio.
    m.cil(0.07, 0.07, 1.4, MAR.tronco2, { y: 7.2, z: 0, rz: PI / 2, n: 8 });
    camp.torno([[0, 0.92], [0.14, 0.92], [0.21, 0.83], [0.27, 0.5], [0.37, 0.23], [0.55, 0.05], [0.55, 0], [0, 0]], '#f0b440', { y: -0.98, n: 18 }).esfera(0.12, '#8a5a1c', { y: -1.0, n: 8 });
    m.torno([[0.62, -0.02], [0.84, -0.02], [0.86, 0.12], [0.74, 0.2], [0.62, 0.12]], MAR.rosa2, { y: 4.98, z: 0.38, rx: PI / 2, n: 24 }); v.cil(0.64, 0.64, 0.06, '#1f7d86', { y: 4.98, z: 0.42, rx: PI / 2, n: 24 });
    // El rosetón: un nautilo en vidrio, con sus cámaras de dos colores y el hilo de cal que lo enrosca.
    const vuelta = (t) => [cos(t) * 0.56 * Math.exp(-0.2 * (ARO * 2 - t) * 0.9), sin(t) * 0.56 * Math.exp(-0.2 * (ARO * 2 - t) * 0.9)]; for (let i = 0; i < 11; i++) { const t = ARO * 2 - i * 0.56, [x, y] = vuelta(t), k = Math.hypot(x, y); v.esfera(1, ['#ffd05e', '#ff9a7a', '#fff1c9'][i % 3], { x, y: 4.98 + y, z: 0.46, sx: k * 0.27, sy: k * 0.27, sz: 0.05, n: 9 }); } m.tubo(Array.from({ length: 26 }, (_, i) => { const [x, y] = vuelta(ARO * 2 - i * 0.44); return [x * 0.72, 4.98 + y * 0.72, 0.5]; }), (t) => 0.05 - 0.028 * t, MAR.cal, { n: 5, tramos: 40 });
    // El portón, con su arco de cal y su filo de rosa.
    m.placa(arcoDe(2.45, 3.4), 0.18, MAR.rosa2, { z: 0.34, bisel: 0.03, curva: 9 }).placa(arcoDe(2.1, 3.2), 0.12, MAR.cal, { z: 0.5, bisel: 0.03, curva: 9 }).placa(arcoDe(1.65, 2.95), 0.1, MAR.tronco2, { z: 0.62, bisel: 0.015, curva: 9 });
    m.caja(0.05, 2.7, 0.04, '#3d2c1e', { y: 1.4, z: 0.75 }); for (const k of [-0.55, -0.28, 0.28, 0.55]) m.caja(0.03, 2.4, 0.03, '#5e4733', { x: k, y: 1.25, z: 0.74 }); for (const k of [-1, 1]) m.esfera(0.075, MAR.miel, { x: 0.17 * k, y: 1.35, z: 0.79, n: 8 });
    for (const k of [-1, 1]) { m.placa(arcoDe(0.92, 1.72), 0.12, MAR.rosa2, { x: k * 2.18, y: 1.1, z: 0.36, bisel: 0.02, curva: 6 }); v.placa(arcoDe(0.6, 1.46), 0.03, '#35707c', { x: k * 2.18, y: 1.2, z: 0.5, curva: 6 }); m.caja(0.06, 1.44, 0.05, MAR.cal, { x: k * 2.18, y: 1.92, z: 0.55 }).caja(0.6, 0.06, 0.05, MAR.cal, { x: k * 2.18, y: 1.95, z: 0.55 }); }
    m.cil(1.9, 1.9, 0.2, '#f3dcc0', { y: 0.02, z: 0.62, sz: 0.6, n: 22 }).cil(2.4, 2.4, 0.16, '#e2c49c', { y: -0.1, z: 0.66, sz: 0.72, n: 22 });
    for (const k of [-1, 1]) maceta(m, k * 1.65, 0.12, 1.2, 0.86, semilla(3 + k));
    // La cruz sencilla, de madera del mar, amarrada con soga.
    tronco(m, [[0, 7.95, 0], [0.01, 8.8, 0], [0, 9.6, 0]], 0.1, { nudos: 0, n: 7, c: [MAR.tronco2, MAR.tronco] }); tronco(m, [[-0.44, 9.12, 0.02], [0, 9.14, 0.04], [0.44, 9.12, 0.02]], 0.085, { nudos: 0, n: 7, c: [MAR.tronco2, MAR.tronco] }); m.esfera(0.13, MAR.soga, { y: 9.13, z: 0.04, n: 8 });
  });
}

/** Techo de caseta: cuatro aguas de tabla traslapada, con sus limatesas y el alero volado. Medio lado `R`, alto `H`; se asienta en y = 0. */
export function cuatroAguas(m, R, H, { filas = 5, C = ['#e7d3b0', '#d8bf98', '#f0e0c2'], filo = MAR.coral } = {}) {
  for (let l = 0; l < 4; l++) m.en({ ry: (l * PI) / 2 }, () => { for (let i = 0; i < filas; i++) { const t0 = i / filas, t1 = (i + 1.12) / filas, r = (t) => R * (1 - min(1, t)) + 0.05, y = (t) => H * min(1, t) + 0.32 * (t - t * t) * -1, sale = 0.085; m.pon(...manta(1, 1, (a, b) => [(b * 2 - 1) * r(a ? t1 : t0), (a ? y(t1) : y(t0) + sale), (a ? r(t1) : r(t0) + 0.03), C[(i * 2 + l) % 3]], true)).pon(...manta(1, 1, (a, b) => [(b * 2 - 1) * r(t0), y(t0) + (a ? sale : -0.02), r(t0) + 0.03, sombra(C[(i * 2 + l) % 3], 0.72)], true)); } m.tubo([[R + 0.06, 0.05, R + 0.06], [R * 0.5, H * 0.5 - 0.02, R * 0.5], [0, H + 0.06, 0]], 0.1, filo, { n: 6, tramos: 4 }).bloque(R * 2 + 0.16, 0.16, 0.12, filo, { y: -0.02, z: R + 0.05, r: 0.05 }); });
  m.caja(R * 2, 0.05, R * 2, MAR.tronco2, { y: -0.04 }).cil(0.2, 0.3, 0.24, filo, { y: H + 0.06, n: 8 });
}
/** La manga de viento de los salvavidas: cinco franjas de coral y cal, panda por su peso. Nace en el mástil y sale hacia +x; 2.1 m de largo. */
export function manga(m, L = 2.0) {
  const eje = (t) => [0.2 + L * t * (1 - 0.1 * t), 0.02 - 0.5 * t ** 1.7 + 0.05 * sin(t * 8), 0.1 * sin(t * 5)], F = [0, 0.2, 0.2, 0.4, 0.4, 0.6, 0.6, 0.8, 0.8, 1], tela = (k, dentro) => (i, j) => { const t = F[i] * k, a = (j / 14) * ARO, r = 0.37 - 0.2 * t - (dentro ? 0.012 : 0), [x, y, z] = eje(t); return [x + sin(a) * r * 0.24, y + sin(a) * r, z + cos(a) * r, dentro ? '#d9614f' : (i >> 1) % 2 ? MAR.cal : MAR.coral]; };
  m.pon(...manta(9, 14, tela(1, false))).pon(...manta(1, 14, tela(1, true), true)).pon(new T.TorusGeometry(0.375, 0.03, 5, 18), MAR.tronco2, { x: 0.2, y: 0.02, ry: PI / 2 });
  for (const a of [0.7, 2.6, 4.7]) m.tubo([[0, 0.02, 0], [0.2, 0.02 + sin(a) * 0.36, cos(a) * 0.36]], 0.016, MAR.soga2, { n: 4, tramos: 1 });
}
/** La torre del reloj: la caseta de los salvavidas, en alto sobre postes, con techo de tablas a cuatro aguas. La esfera la pone la app en [0, 5.62, 1.55]; aquí, su cerco. */
export function torre(m, v, X, Z, y = 0) {
  los2(m, v, { x: X, y, z: Z }, () => {
    for (const a of [-1, 1]) for (const b of [-1, 1]) { tronco(m, [[a * 1.62, -0.2, b * 1.62], [a * 1.4, 2.2, b * 1.4], [a * 1.24, 4.2, b * 1.24]], 0.2, { sem: a * 2 + b + 5, n: 8, nudos: 1 }); m.esfera(0.42, '#e2b9a0', { x: a * 1.62, y: 0.04, z: b * 1.62, sy: 0.55, n: 9 }); m.cil(0.22, 0.22, 0.24, MAR.soga, { x: a * 1.41, y: 2.2, z: b * 1.41, n: 9 }); }
    for (let i = 0; i < 4; i++) m.en({ ry: (i * PI) / 2 }, () => { for (const s of [-1, 1]) m.tubo([[-s * 1.54, 0.6, 1.5], [s * 1.28, 3.7, 1.28]], 0.085, MAR.tronco3, { n: 6, tramos: 2 }); });
    // El balcón, con baranda de soga y tablas.
    m.bloque(4.0, 0.2, 4.0, MAR.tronco, { y: 4.02, r: 0.06 }).bloque(3.6, 0.16, 3.6, MAR.tronco2, { y: 3.84, r: 0.05 });
    for (const [a, b] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) m.cil(0.075, 0.09, 0.95, MAR.tronco3, { x: a * 1.86, y: 4.55, z: b * 1.86, n: 7 }).esfera(0.12, MAR.cal, { x: a * 1.86, y: 5.06, z: b * 1.86, n: 8 });
    for (let i = 0; i < 4; i++) m.en({ ry: (i * PI) / 2 }, () => { if (!i) return; soga(m, [-1.86, 4.96, 1.86], [1.86, 4.96, 1.86], 0.1, 0, 0.045, MAR.soga); soga(m, [-1.86, 4.6, 1.86], [1.86, 4.6, 1.86], 0.1, 0, 0.04, MAR.soga2); });
    // La caseta, de tablas pintadas de poza, con sus ventanitas a los lados.
    m.bloque(2.86, 3.1, 2.86, MAR.poza2, { y: 5.62, r: 0.08 });
    for (let i = 0; i < 4; i++) m.en({ ry: (i * PI) / 2 }, () => { for (let k = 0; k < 7; k++) m.bloque(0.38, 2.96, 0.09, ['#2fb0a4', MAR.poza, '#48c0b2'][(k + i) % 3], { x: -1.25 + k * 0.417, y: 5.62, z: 1.44, r: 0.02 }); });
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.cil(0.13, 0.13, 3.1, MAR.cal, { x: a * 1.45, y: 5.62, z: b * 1.45, n: 8 });
    m.cil(1.42, 1.42, 0.12, MAR.cal, { y: 5.62, z: 1.48, rx: PI / 2, n: 30 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * ARO; m.esfera(0.115, i % 3 ? MAR.rosa : MAR.coral, { x: sin(a) * 1.29, y: 5.62 + cos(a) * 1.29, z: 1.56, sz: 0.6, n: 7 }); }
    for (const s of [-1, 1]) ojo(m, v, s * 1.5, 5.7, 0, 0.5, { ry: (s * PI) / 2, n: 14 });
    m.bloque(3.3, 0.18, 3.3, MAR.cal, { y: 7.2, r: 0.07 });
    m.en({ y: 7.26 }, () => cuatroAguas(m, 2.2, 1.95));
    // El mástil, con su manga de viento.
    m.cil(0.06, 0.08, 2.5, MAR.cal, { y: 10.1, n: 8 }).esfera(0.15, MAR.miel, { y: 11.4, n: 10 }); m.en({ y: 11.02 }, () => manga(m));
    // La escalera, el salvavidas y una tabla recostada.
    for (const s of [-1, 1]) m.tubo([[s * 0.38, -0.1, 2.9], [s * 0.38, 4.3, 1.98]], 0.07, MAR.tronco3, { n: 6, tramos: 1 }); for (let i = 1; i < 10; i++) m.cil(0.05, 0.05, 0.76, MAR.tronco3, { y: i * 0.44, z: 2.9 - i * 0.092, rz: PI / 2, n: 6 });
    m.en({ x: -1.3, y: 4.5, z: 2.06 }, () => { for (let i = 0; i < 8; i++) m.pon(new T.TorusGeometry(0.4, 0.115, 7, 5, ARO / 8), i % 2 ? MAR.cal : MAR.coral, { rz: (i / 8) * ARO }); });
    m.en({ x: 1.86, y: 1.72, z: 1.86, rx: -0.16, rz: -0.1 }, () => m.esfera(1, MAR.coral, { sx: 0.4, sy: 1.72, sz: 0.08, n: 18 }).esfera(1, MAR.cal, { z: 0.02, sx: 0.1, sy: 1.6, sz: 0.085, n: 10 }));
  });
}

/** Una hoja de almendro: grande, angosta en el pie y ancha hacia la punta (obovada), con su nervio. */
let hojaG; const hojaAlm = () => { if (hojaG) return hojaG; const F = [[0, 0.03], [0.3, 0.1], [0.62, 0.25], [0.86, 0.29], [1.02, 0.1]], [g] = manta(4, 2, (i, j) => { const [t, w] = F[i], s = j - 1; return [s * w, 0.09 * abs(s) * w * 3 + 0.13 * sin(t * 2.6) - 0.2 * t * t, t - 0.05 * abs(s) * (i === 4 ? 1 : 0), '#ffffff']; }); return (hojaG = g); };
/** Las puntas de rama del almendro: [x, y, z, ancho de la copa, de qué piso]. Dos pisos abiertos: el de abajo, ancho y a la altura de los aleros; el de arriba, chico y corrido. Entre los dos y por encima se ven las casas. */
const COPAS = [[-3.5, 4.15, 0.3, 1.5, 0], [-1.7, 4.45, 1.75, 1.4, 0], [1.0, 4.25, 2.0, 1.45, 0], [3.1, 4.5, 0.5, 1.45, 0], [2.4, 4.3, -1.7, 1.4, 0], [-1.2, 4.35, -2.0, 1.45, 0], [-1.35, 6.05, 0.2, 1.3, 1], [0.75, 6.35, 0.5, 1.35, 1], [0.1, 6.15, -1.0, 1.2, 1]];
/** El almendro de playa: tronco gris a la vista, con sus raíces, ramas casi acostadas y rosetas de hojas grandes, unas ya rojas. Las hojas van en `H`, que se mece. Mide 9.6 × 7 × 6.6 m. */
export function almendro(m, H, X, Z, y = 0, pie = X) {
  const g = new T.CylinderGeometry(1, 1, 1, 16, 8).translate(0, 0.5, 0), p = g.attributes.position, eje = (t) => (pie - X) * (1 - paso(0.32, 0.72, t)) + 0.3 * sin(t * 3.2) * paso(0.3, 0.8, t);
  for (let i = 0; i < p.count; i++) { const t = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), q = Math.hypot(p.getX(i), p.getZ(i)), raiz = max(0, cos(a * 5 + 0.7)) ** 1.6 * 1.1 * (1 - min(1, t * 2.4)) ** 2.4, r = q * (0.62 - t * 0.38 + (1 - min(1, t * 5)) ** 2 * 0.2 + raiz); p.setXYZ(i, cos(a) * r + eje(t), t * 6.1 - 0.1, sin(a) * r); }
  g.computeVertexNormals(); m.pon(g, (_x, yy) => (sin(yy * 6) > 0.72 ? '#a08e78' : '#bba890'), { x: X, y, z: Z });
  const az = semilla(21), V = [['#2f7d45', '#55a658'], ['#3b8f4a', '#74bd62'], ['#4b9d4f', '#93cf6c']], ROJ = [['#b8352c', '#ee5f4a'], ['#d8702c', '#f7ac50']];
  for (const [k, [cx, cy, cz, R, piso]] of COPAS.entries()) {
    const nace = piso ? 4.7 : 2.95, x0 = X + eje(nace / 6.1); m.tubo([[x0, y + nace, Z], [mezcla(x0, X + cx, 0.5), y + cy - 0.28, Z + cz * 0.5], [X + cx, y + cy - 0.02, Z + cz]], (t) => (piso ? 0.16 : 0.22) * (1 - 0.62 * t), '#ab987f', { n: 6, tramos: 5, tapas: false });
    // El colchón de sombra, muy delgado, y encima las rosetas: cada una abre cinco o seis hojas grandes.
    H.pon(new T.IcosahedronGeometry(1, 1), ['#245f3c', '#3a8a48'], { x: X + cx, y: y + cy + 0.12, z: Z + cz, sx: R * 0.84, sy: 0.2, sz: R * 0.78, ry: k });
    const M = piso ? 9 : 10; for (let i = 0; i < M; i++) {
      const u = (i + 0.35) / M, a = i * 2.39996 + k * 1.3, r = R * 0.92 * u ** 0.55, rx = cos(a) * r, rz = sin(a) * r * 0.92, roja = az() < 0.17, c = roja ? ROJ[i % 2] : V[(i + k) % 3];
      H.en({ x: X + cx + rx, y: y + cy + 0.22 + 0.24 * (1 - (r / R) ** 2) + az() * 0.1, z: Z + cz + rz, rx: (rz / R) * 0.42, rz: (-rx / R) * 0.42, s: 0.86 + az() * 0.24 }, () => { const n = 6; for (let q = 0; q < n; q++) H.pon(hojaAlm(), roja && q % 3 === 2 ? V[1] : c, { ry: (q / n) * ARO + a, rx: 0.02 + (q % 2) * 0.2, s: 1.0 }); });
    }
  }
  // La rama baja hacia la plaza, donde se posa el tecolote.
  m.tubo([[X + 0.1, y + 4.0, Z + 0.1], [X + 1.5, y + 4.31, Z + 1.1], [X + 2.7, y + 4.05, Z + 1.95], [X + 3.9, y + 4.5, Z + 2.5]], (t) => 0.24 - 0.16 * t, '#ab987f', { n: 7, tramos: 8 });
  H.en({ x: X + 4.25, y: y + 4.62, z: Z + 2.4, s: 0.85 }, () => { for (let i = 0; i < 6; i++) H.pon(hojaAlm(), i === 4 ? ROJ[0] : V[i % 3], { ry: i * 1.047, rx: 0.1 + (i % 2) * 0.25 }); });
  for (const [a, b, s] of [[1.7, 1.5, 0.9], [-1.5, 1.7, 1.1], [0.6, 2.4, 0.8], [-2.6, 2.3, 0.9]]) m.pon(hojaAlm(), ROJ[a > 0 ? 0 : 1], { x: X + a, y: y + 0.12, z: Z + b, ry: a * 5, s: s * 0.8 }); // las que ya cayeron
}

/** El farol: un palo del mar y, arriba, un flotador de vidrio en su malla de soga. El vidrio queda donde siempre, a 4.16 del suelo. */
export function farol(m, v, x, z, hal, y) {
  m.en({ x, y, z }, () => {
    m.cil(0.2, 0.36, 0.26, '#e2b9a0', { y: 0.1, n: 9 }).tubo([[0, 0, 0], [0.05, 1.2, 0.01], [-0.03, 2.5, 0], [0, 3.72, 0]], (t) => 0.115 - 0.035 * t, [MAR.tronco2, MAR.tronco3], { n: 7, tramos: 7, tapas: false }).cil(0.13, 0.13, 0.22, MAR.soga, { y: 2.1, n: 8 }).cil(0.13, 0.12, 0.2, MAR.soga, { y: 3.55, n: 8 });
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; m.tubo([[0, 3.6, 0], [sin(a) * 0.3, 3.78, cos(a) * 0.3], [sin(a) * 0.41, 4.1, cos(a) * 0.41]], 0.036, MAR.tronco3, { n: 5, tramos: 3 }); }
    m.cil(0.13, 0.3, 0.12, MAR.carey, { y: 4.58, n: 10 }).esfera(0.09, MAR.cal, { y: 4.68, n: 7 });
  });
  v.esfera(0.34, '#fff0c4', { x, y: y + 4.16, z, n: 14 }); malla(m, x, y + 4.16, z, 0.35);
  hal.push([x, y + 4.16, z, 3.4]);
}
/** La malla de soga de un flotador: tres aros de pie y uno acostado. */
export function malla(m, x, y, z, r, c = MAR.soga2) { m.en({ x, y, z }, () => { for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(r, r * 0.05, 3, 16), c, { ry: (i * PI) / 3 }); m.pon(new T.TorusGeometry(r, r * 0.055, 3, 16), c, { rx: PI / 2 }); }); }

/** Una guirnalda de conchas y vidrio de mar; devuelve dónde van las luces. */
export function guirnalda(m, a, b, cae, n) {
  const en = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)], r = [], ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  m.tubo(Array.from({ length: 7 }, (_, i) => en(i / 6)), 0.028, MAR.soga2, { n: 4, tramos: 10, tapas: false });
  for (let i = 1; i < n; i++) { const [x, y, z] = en(i / n); r.push([x, y - 0.15, z]); const [p, q, s] = en((i + 0.5) / n); if (i < n - 1) m.pon(...conchita([MAR.coral, MAR.cal, MAR.rosa2, MAR.poza][i % 4]), { x: p, y: q + 0.02, z: s, rz: PI, ry, s: 0.27 }); }
  return r;
}
/** La banca: medio tronco lavado, con respaldo y dos tocones. El asiento, a 0.67. */
export function banca(m) {
  m.tubo([[-1.18, 0.5, 0.02], [0, 0.52, 0.04], [1.18, 0.5, 0.02]], (t) => 0.24 + 0.02 * sin(t * 7), (_x, y, _z, i) => (i % 11 < 5 ? MAR.tronco3 : MAR.tronco), { n: 10, tramos: 6, sy: 1, sz: 1.25 });
  m.bloque(2.24, 0.07, 0.52, MAR.tronco3, { y: 0.665, z: 0.04, r: 0.03 });
  m.tubo([[-1.12, 1.18, -0.4], [0, 1.24, -0.43], [1.12, 1.17, -0.4]], (t) => 0.14 + 0.015 * sin(t * 9), [MAR.tronco, MAR.tronco3], { n: 8, tramos: 6 });
  for (const s of [-1, 1]) { m.cil(0.22, 0.27, 0.46, MAR.tronco2, { x: s * 0.82, y: 0.2, z: 0.02, n: 9 }).tubo([[s * 0.86, 0.5, -0.2], [s * 0.88, 0.95, -0.36], [s * 0.87, 1.26, -0.42]], 0.075, MAR.tronco2, { n: 6, tramos: 3 }).cil(0.17, 0.17, 0.14, MAR.soga, { x: s * 0.87, y: 1.2, z: -0.41, rz: PI / 2, n: 8 }); }
  m.en({ x: 1.02, y: 0.02, z: 0.4, ry: 0.5, rx: -0.95 }, () => abanico(m, 0.34, [MAR.coral, MAR.cal]));
}
/** El puesto: mesa de madera del mar, toldo de vela remendada, su red colgada y la fruta con los cocos. La mesa, a 0.98. */
export function puesto(m) {
  m.bloque(2.6, 0.78, 1.0, MAR.tronco, { y: 0.44, r: 0.05 }).bloque(2.86, 0.12, 1.32, MAR.tronco3, { y: 0.92, r: 0.05 });
  for (let i = 0; i < 5; i++) m.bloque(0.47, 0.72, 0.06, [MAR.tronco3, MAR.tronco, '#b99b78'][i % 3], { x: -1.02 + i * 0.51, y: 0.44, z: 0.52, r: 0.02 });
  red(m, (u, w) => [-1.3 + u * 2.6, 0.86 - w * (0.42 + 0.14 * sin(PI * u)), 0.62 + 0.05 * sin(u * 6)], 9, 2, { r: 0.013, filo: MAR.soga, gFilo: 0.022 }); for (const x of [-0.95, 0, 0.95]) m.esfera(0.1, x ? MAR.coral : MAR.poza, { x, y: 0.42 - (x ? 0 : 0.1), z: 0.7, n: 8 });
  for (const x of [-1.32, 1.32]) { tronco(m, [[x, 0, 0.52], [x + 0.02, 1.2, 0.55], [x, 2.42, 0.6]], 0.062, { n: 6, nudos: 0 }); tronco(m, [[x, 0, -0.52], [x, 1.5, -0.55], [x, 3.05, -0.72]], 0.066, { n: 6, nudos: 0 }); }
  vela(m, 3.1, [-0.78, 3.06], [0.98, 2.36], [MAR.cal, MAR.poza]);
  const fr = ['#e8573c', '#ffb53d', '#7fb552', '#f7d25a', '#c9384a']; for (let c = 0; c < 4; c++) for (let i = 0; i < 8; i++) m.esfera(0.13, fr[c], { x: -1.08 + c * 0.48 + ((i % 3) - 1) * 0.15, y: 1.03 + (i > 5 ? 0.16 : 0), z: 0.08 + (Math.floor(i / 3) - 1) * 0.26, n: 7, m: 6 });
  for (const [x, y, z] of [[0.92, 1.12, -0.12], [1.12, 1.12, 0.22], [0.78, 1.12, 0.3], [0.96, 1.36, 0.12]]) m.esfera(0.19, ['#6f9a45', '#a6c763'], { x, y, z, sy: 1.12, n: 9 });
}
/** Un toldo de vela: paños cosidos, comba hacia abajo y filo de soga. De (z, y) atrás a (z, y) adelante. */
export function vela(m, w, [z0, y0], [z1, y1], [a, b] = [MAR.cal, MAR.coral], { x = 0, ondas = 0.1 } = {}) {
  const N = 12, en = (i, j) => { const u = j / N, t = i / 4, orilla = i === 4 ? 0.09 * cos(u * PI * 12) : 0; return [x + (u - 0.5) * w * (1 - 0.03 * sin(PI * t)), mezcla(y0, y1, t) - ondas * sin(PI * t) * 1.3 - 0.05 * sin(PI * ((j % 4) / 4)) - orilla - (i === 4 ? 0.05 : 0), mezcla(z0, z1, t)]; };
  const col = (j) => (Math.floor(Math.min(j, N - 1) / 2) % 2 ? b : a);
  // Cada paño con su color entero: se ponen por separado para que el filo salga limpio.
  for (let k = 0; k < N; k += 2) { m.pon(...manta(4, 2, (i, j) => [...en(i, k + j), col(k)])); m.pon(...manta(4, 2, (i, j) => { const p = en(i, k + j); return [p[0], p[1] - 0.05, p[2], sombra(col(k), 0.78)]; }, true)); }
  m.tubo(Array.from({ length: N + 1 }, (_, j) => en(4, j)), 0.035, MAR.soga, { n: 4, tramos: 16 }).cil(0.055, 0.055, w + 0.2, MAR.tronco3, { x, y: y0, z: z0, rz: PI / 2, n: 7 });
}
/** Una hoja gorda, en dos caras: ancha, de punta redonda y abombada. Nace en 0 y corre hacia +z. */
let gorda; const hojaGorda = () => (gorda ??= [false, true].map((v) => manta(4, v ? 2 : 4, (i, j) => { const t = i / 4, l = v ? j - 1 : j / 2 - 1, w = 0.27 * sin(PI * (0.1 + 0.8 * t)) ** 0.75; return [l * w, 0.05 * (1 - l * l) + 0.2 * sin(t * 2.3) - 0.2 * t * t - (v ? 0.012 : 0), t * 0.92 * (1 - 0.05 * l * l * t), '#fff']; }, v)[0]));
/** La maceta: una concha honda, de labio en ondas; las hojas y las flores, como siempre. */
export function maceta(m, x, y, z, s, az, hojaDe) {
  m.en({ x, y, z, s }, () => {
    ronda(m, 4, 24, (a, i) => { const k = cos(a * 8), [r, h] = [[0.2, 0], [0.33, 0.16], [0.47, 0.5], [0.55, 0.72], [0.42, 0.66]][i], q = i && i < 4 ? 1 + 0.075 * k : 1; return [sin(a) * r * q, h + (i === 3 ? 0.03 * k : 0), cos(a) * r * q, i > 2 ? MAR.cal : entre(MAR.coral, MAR.cal, 0.5 + 0.5 * k)]; });
    m.pon(new T.CircleGeometry(0.45, 10).rotateX(-PI / 2), '#6b4a34', { y: 0.62 });
  });
  // Hojas gordas y redondas, con el nervio claro, y tres flores de cinco pétalos.
  for (let i = 0; i < 9; i++) { const a = i * 2.4, u = i / 9; for (const g of hojaGorda()) m.pon(g, hojaDe ? '#4aa758' : i % 2 ? ['#2f8a57', '#5bb06a'] : ['#3c9a5c', '#86c97a'], { x, y: y + 0.6 * s, z, ry: a, rx: -1.12 + u * 0.95 + (az() - 0.5) * 0.2, s: s * (0.62 + u * 0.24 + az() * 0.1) }); }
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4, r = 0.24; m.en({ x: x + sin(a) * r * s, y: y + (1.18 + (i % 2) * 0.2) * s, z: z + (cos(a) * r + 0.12) * s, rx: 0.75, ry: sin(a) * 0.4, s: s * 0.95 }, () => { for (let q = 0; q < 5; q++) m.esfera(0.14, i % 2 ? '#ff8d7a' : MAR.coral, { x: sin(q * 1.2566) * 0.15, z: cos(q * 1.2566) * 0.15, y: 0.02, sy: 0.5, n: 7, m: 4 }); m.esfera(0.075, MAR.miel, { y: 0.07, n: 7, m: 4 }); }); m.tubo([[x, y + 0.66 * s, z], [x + sin(a) * r * s, y + (1.14 + (i % 2) * 0.2) * s, z + (cos(a) * r + 0.1) * s]], 0.03 * s, '#4d9a58', { n: 5, tramos: 1, tapas: false }); }
}
/** La bici de la playa, con su canasto de palma y una tabla al costado. */
export function bici(m) {
  for (const s of [-1, 1]) { m.pon(new T.TorusGeometry(0.42, 0.055, 5, 18), MAR.tinta, { x: s * 0.72, y: 0.47 }); for (let i = 0; i < 4; i++) m.caja(0.014, 0.8, 0.014, '#e8ddc8', { x: s * 0.72, y: 0.47, rz: (i * PI) / 4 }); m.cil(0.06, 0.06, 0.14, '#e8ddc8', { x: s * 0.72, y: 0.47, rx: PI / 2, n: 8 }); m.tubo(Array.from({ length: 6 }, (_, i) => { const a = 0.5 + i * 0.44; return [s * 0.72 + cos(a) * 0.52, 0.47 + sin(a) * 0.52, 0]; }), 0.04, MAR.cal, { n: 5, tramos: 7 }); }
  const t = (a, b, r = 0.045, c = MAR.poza) => m.tubo([a, b], r, c, { n: 6, tramos: 1 });
  t([-0.72, 0.47, 0], [-0.1, 0.42, 0]); t([-0.72, 0.47, 0], [-0.25, 1.02, 0]); t([-0.1, 0.42, 0], [-0.27, 1.12, 0]); t([-0.1, 0.42, 0], [0.5, 1.05, 0]); t([-0.25, 1.0, 0], [0.5, 1.05, 0]); t([0.72, 0.47, 0], [0.46, 1.3, 0]); t([0.46, 1.3, -0.28], [0.46, 1.3, 0.28], 0.035, MAR.tronco2);
  m.bloque(0.42, 0.1, 0.2, MAR.coral, { x: -0.3, y: 1.16, r: 0.045 }).torno([[0, 0], [0.2, 0], [0.27, 0.3], [0.24, 0.3], [0.18, 0.05]], [MAR.palma2, MAR.palma3], { x: 0.78, y: 1.0, n: 12 });
  for (let i = 0; i < 4; i++) m.en({ x: 0.7 + (i % 2) * 0.17, y: 1.2, z: (i - 1.5) * 0.09, ry: i, s: 0.24, rx: -0.3 }, () => m.pon(...conchita([MAR.coral, MAR.cal, MAR.rosa][i % 3])));
  m.en({ x: -0.15, y: 0.86, z: -0.2, rz: PI / 2 - 0.06 }, () => m.esfera(1, MAR.cal, { sx: 0.25, sy: 1.06, sz: 0.05, n: 16 }).esfera(1, MAR.coral, { sx: 0.07, sy: 1.0, sz: 0.06, n: 8 }));
}

export const PIEZAS = {
  quiosco: () => conLuz((m, v) => quiosco(m, v, 0, 0)), fuente: () => { const g = conLuz((m) => { const p = fuente(m, 0, 0), a = new Modelo(); for (const q of p) { q.setIndex(Array.from({ length: q.attributes.position.count }, (_, i) => i)); if (!q.attributes.normal) q.computeVertexNormals(); m.pon(q, '#a9e6ea'); } void a; }); return g; },
  iglesia: () => conLuz((m, v) => { const c = new Modelo(); iglesia(m, v, 0, 0, c); const g = c.geometria(); m.pon(g, g.attributes.color.array, { y: 7.18, z: 0.02 }); }), torreDelReloj: () => conLuz((m, v) => { torre(m, v, 0, 0); m.cil(0.92, 0.92, 0.1, '#fff6df', { y: 5.62, z: 1.62, rx: PI / 2, n: 30 }).bloque(0.08, 0.7, 0.04, MAR.tinta, { y: 5.9, z: 1.7 }).bloque(0.5, 0.1, 0.04, MAR.tinta, { x: 0.2, y: 5.62, z: 1.7 }); }),
  almendro: () => conLuz((m) => almendro(m, m, 0, 0)), farol: () => conLuz((m, v) => farol(m, v, 0, 0, [], 0)), banca: () => conLuz((m) => banca(m)), puesto: () => conLuz((m) => puesto(m)), bici: () => conLuz((m) => bici(m)), maceta: () => conLuz((m) => maceta(m, 0, 0, 0, 1, semilla(4))),
  guirnalda: () => conLuz((m, v) => { for (const [i, [x, y, z]] of guirnalda(m, [-2.4, 2.4, 0], [2.4, 2.4, 0], 0.5, 9).entries()) v.esfera(0.12, VIDRIOS[i % 5], { x, y, z, sy: 1.2, n: 8 }); }), tortuguita: () => conLuz((m) => tortuguita(m)),
};
/** Una concha medio enterrada, para el filo de la plaza. */
export const concha = (m, s) => abanico(m, s, [MAR.coral, MAR.cal], { rayos: 5, filas: 4 });
/** Lo propio de la librería: el escaparate con sus libros y el letrero, un libro abierto sobre una placa de carey. `d`, el fondo de la casa; `H`, el alto del muro. */
export function libreria(m, v, d, H) {
  const F = d / 2, az = semilla(44), lib = [MAR.coral, MAR.miel, MAR.poza, MAR.rosa2, MAR.carey, MAR.cal, '#7fb552'];
  // Lo que se ve cuando la puerta se abre: el cuarto en penumbra, con un estante de libros y una lámpara. Cerrada, queda dentro de la hoja.
  m.placa(arcoDe(0.96, 1.84), 0.01, ['#5d4030', '#9a7050'], { x: -1.65, z: F + 0.137, curva: 6 }).caja(0.94, 0.2, 0.012, '#caa27c', { x: -1.65, y: 0.13, z: F + 0.15 }); for (const y of [0.72, 1.2]) { m.caja(0.86, 0.05, 0.03, MAR.tronco3, { x: -1.65, y, z: F + 0.15 }); for (let i = 0; i < 6; i++) m.caja(0.1, 0.24 + (i % 3) * 0.05, 0.02, lib[(i + (y > 1 ? 3 : 0)) % 7], { x: -1.98 + i * 0.13, y: y + 0.15 + (i % 3) * 0.025, z: F + 0.153 }); } v.cil(0.09, 0.09, 0.012, '#ffe6ac', { x: -1.65, y: 1.66, z: F + 0.153, rx: PI / 2, n: 10 });
  m.bloque(2.7, 1.5, 0.16, MAR.tronco3, { x: 0.75, y: 1.5, z: F + 0.02, r: 0.05 }); v.caja(2.4, 1.2, 0.06, '#2f6470', { x: 0.75, y: 1.54, z: F + 0.1 });
  for (let i = 0; i < 12; i++) { const hh = 0.44 + az() * 0.3; m.bloque(0.15, hh, 0.16, lib[i % 7], { x: -0.26 + i * 0.184, y: 0.98 + hh / 2, z: F + 0.24, r: 0.02, rz: i % 5 === 4 ? 0.18 : 0 }); }
  m.bloque(2.85, 0.12, 0.44, MAR.tronco, { x: 0.75, y: 0.9, z: F + 0.22, r: 0.03 });
  for (const x of [-0.5, 0.5]) m.cil(0.06, 0.06, 1.3, MAR.tronco2, { x: x + 0.3, y: H + 0.62, z: F - 0.02, n: 6 });
  m.en({ x: 0.3, y: H + 1.12, z: F + 0.1 }, () => { m.en({ rx: PI / 2, sz: 0.74 }, () => placaDeCarey(m, 1.12, 0.2)); for (const s of [-1, 1]) m.en({ x: 0.33 * s, z: 0.27, ry: -0.28 * s }, () => { m.bloque(0.62, 0.62, 0.07, '#fff6e2', { r: 0.03 }); for (const k of [-0.14, 0, 0.14]) m.caja(0.4, 0.035, 0.02, MAR.coral, { y: k, z: 0.045 }); }); });
}
