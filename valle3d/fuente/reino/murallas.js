// (651) Las murallas, que nacen de la peña; sus contrafuertes, los apoyos del camino, el balcón de los tres y la plazoleta.
import * as T from 'three';
import { ARO, caraPlana } from './canteria.js';
import { PORTON } from './casas.js';
import { ARCOS, cuerpo, en, PENAS, rampa, sube3, TERRAPLEN } from './forma.js';
import { ANCLAS, ANIL, farolon, lejosDe, MUROS, P, PIEDRAS, S, TE, TECHOS_DE, todos, ventanita } from './taller.js';
import { altura } from './terreno.js';
import { LOSA } from './tramos.js';
import { mezcla, semilla } from './util.js';
/** La muralla del anillo `k`, de `g0` a `g1` grados: talud de piedra que sale de la peña, cordón, antepecho y almenas. */
export function muralla(k, g0, g1, { baja = 3.6, sube = 1.25, entra = 0.5 } = {}) {
  const l = []; let ant = null; for (let g = g0; g >= g1; g -= 0.5) { const [x, z] = en(k, g, entra); if (ant && Math.hypot(x - ant[0], z - ant[1]) < 1.7 && g > g1) continue; ant = [x, z]; const [u, w] = en(k, g, entra - 1), L = Math.hypot(u - x, w - z); l.push([x, PENAS[k].piso(x), z, (u - x) / L, (w - z) / L]); }
  // Cuánto baja en cada sitio: hasta pisar la peña, y parejo con los de al lado.
  const pisa = l.map(([x, y, z, a, b]) => { let h = baja; while (h < 13 && (cuerpo(x + a * 0.55, y - h, z + b * 0.55) > 0 || cuerpo(x - a * 0.4, y - h, z - b * 0.4) > 0)) h += 0.4; return h + 0.5; }), hondo = pisa.map((_, i) => Math.max(...pisa.slice(Math.max(0, i - 2), i + 3)));
  const PER = [[-0.6, -1], [0.62, -1], [0.52, -0.45], [0.46, -0.2], [0.44, -0.06], [0.44, 0.2], [0.1, 0.32], [0.1, sube], [-0.8, sube], [-0.8, -0.6]], p = [];
  const v = (i, j) => { const [x, y, z, a, b] = l[i], [o, h] = PER[j]; return [x + a * o, y + (j < 3 ? h * hondo[i] : h), z + b * o]; };
  const paso = l.map(([x, y, z]) => !lejosDe(x, y + sube, z, 2.1, 4)); ANCLAS.muros.push({ k, sube, l: l.map((q, i) => (paso[i] ? null : q)) }); // donde cruza «Tú», el muro se abre entre dos pilares
  for (let i = 0; i + 1 < l.length; i++) if (!paso[i] && !paso[i + 1]) for (let j = 0; j + 1 < PER.length; j++) { const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1); p.push(...a, ...b, ...c, ...a, ...c, ...d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); MUROS[k].pon(g, PIEDRAS[0]);
  l.forEach(([x, y, z, a, b], i) => { const ry = Math.atan2(a, b); if (!paso[i] && (paso[i + 1] || paso[i - 1])) { S.bloque(1, baja + sube + 1.1, 1.15, PIEDRAS[1], { x: x - a * 0.35, y: y + (sube + 1.1 - baja) / 2, z: z - b * 0.35, ry, r: 0.08 }).bloque(1.24, 0.28, 1.4, '#f6edd8', { x: x - a * 0.35, y: y + sube + 1.2, z: z - b * 0.35, ry, r: 0.06 }); farolon(x - a * 0.35, y + sube + 1.6, z - b * 0.35, 0.22); return; } if (i === l.length - 1 || paso[i]) return; const n = l[i + 1]; if (!lejosDe((x + n[0]) / 2 - a * 0.35, y + sube, (z + n[2]) / 2 - b * 0.35, 2.3, 4)) return; S.bloque(0.95, 0.8, 0.86, PIEDRAS[i % 3], { x: (x + n[0]) / 2 - a * 0.35, y: (y + n[1]) / 2 + sube + 0.36, z: (z + n[2]) / 2 - b * 0.35, ry, r: 0.07 }); if (i % 4 === 2) farolon((x + n[0]) / 2 - a * 0.35, (y + n[1]) / 2 + sube + 0.97, (z + n[2]) / 2 - b * 0.35, 0.2); /* encima de la almena, no en el hueco */ });
}
/** Un contrafuerte que baja por la peña, y una saetera con luz a cada lado. */
export function contrafuerte(k, g, baja = 5, luz = true) { const [x, z] = en(k, g, 0.1), [a, b] = en(k, g, -1), y = PENAS[k].piso(x), ry = Math.atan2(a - x, b - z), u = (a - x) / Math.hypot(a - x, b - z), w = (b - z) / Math.hypot(a - x, b - z); while (baja < 16 && cuerpo(x + u * 1.8, y - baja, z + w * 1.8) > 0) baja += 0.5; baja += 0.8; /* baja hasta pisar la roca */ todos({ x, y, z, ry }, () => { S.pon(caraPlana(0.75, 1.75, baja + 0.6, 4), PIEDRAS[(g | 0) % 3], { y: -baja / 2 - 0.1, z: 0.35, ry: Math.PI / 4, sx: 1.05 }).bloque(1.5, 0.3, 1.5, '#f6edd8', { y: 0.24, z: 0.3, r: 0.06 }); });
  // Las saeteras, pegadas al muro donde de verdad pasa, que va en curva.
  if (luz) for (const l of [-1, 1]) { const q = g + (l * 2.2 * 57.3) / Math.hypot(x - PENAS[k].cx, z - PENAS[k].cz), [c, d] = en(k, q, 0.5), [e, f] = en(k, q, -0.6); if (cuerpo(c + (e - c) * 0.8, PENAS[k].piso(c) - 1.5, d + (f - d) * 0.8) < -0.2) continue; /* ahí la peña tapa el muro */ todos({ x: c, y: PENAS[k].piso(c), z: d, ry: Math.atan2(e - c, f - d) }, () => { S.bloque(0.74, 1.5, 0.24, '#f6edd8', { y: -1.5, z: 0.5, r: 0.05 }); ventanita(0, -1.5, 0.64, 0.34, 1.1); }); } }
/** Lo que hace muro al muro que sostiene las subidas: el cordón debajo de la calzada, los contrafuertes entre arco y arco, las ventanas de quienes viven adentro y los portales de abajo. */
export function apoyos() {
  const az = semilla(53), filo = (l, medio, baja) => { const p = []; for (let i = 0; i < l.length; i++) { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, s = nz > 0 ? 1 : -1; p.push([l[i][0] + nx * s * medio, l[i][2] - baja, l[i][1] + nz * s * medio, nx * s, nz * s]); } return p; };
  const enX = (p, x) => { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]]; if ((a[0] - x) * (b[0] - x) <= 0) { const t = (x - a[0]) / (b[0] - a[0] || 1); return a.map((v, k) => mezcla(v, b[k], t)); } } return p[0]; };
  const cordon = (p) => { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(L / 2.4)); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n; S.bloque(L / n + 0.05, 0.4, 0.5, '#f6edd8', { x: mezcla(a[0], b[0], t), y: mezcla(a[1], b[1], t), z: mezcla(a[2], b[2], t), ry: -Math.atan2(b[2] - a[2], b[0] - a[0]), rz: Math.asin((b[1] - a[1]) / L), r: 0.06 }); } } };
  const pilar = (p, x, baja, w = 1.3) => { const [a, y, b, nx, nz] = enX(p, x); todos({ x: a, y, z: b, ry: Math.atan2(nx, nz) }, () => { S.pon(caraPlana(w * 0.52, w * 1.05, baja, 4), PIEDRAS[(x | 0) % 3], { y: -baja / 2 - 0.3, z: 0.1, ry: Math.PI / 4 }).bloque(w, 0.28, 0.9, '#f6edd8', { y: -0.34, z: 0.16, r: 0.05 }); }); };
  const luz = (p, x, baja, w = 0.9, h = 1.7, sale = -1.1) => { const [a, y, b, nx, nz] = enX(p, x); todos({ x: a, y: y - baja, z: b, ry: Math.atan2(nx, nz) }, () => { S.bloque(w + 0.4, h + 0.4, 0.16, '#fbf4e2', { z: sale + 0.02, r: 0.05 }); ventanita(0, 0, sale + 0.13, w, h); }); };
  const abajo = filo([...rampa, [-3.6, 17.5, 27.3]], 2.5, 0.42), arriba = filo([[33.6, -3.2, 39.05], ...sube3.slice(0, 4)], 2.5, 0.42);
  cordon(abajo); cordon(arriba); ANCLAS.filos = { abajo, arriba };
  for (const [x, b] of [[13, 10.5], [17.5, 9.4], [29.3, 5.4], [33.4, 4.4]]) pilar(abajo, x, b, x === 13 ? 0.9 : 1.3);
  for (const [x, b] of [[27.8, 3.6], [23.8, 4.4], [19.2, 5.4], [11.6, 7]]) pilar(arriba, x, b, 1.1);
  for (const [x, b] of [[25.8, 2.3], [21.6, 2.7]]) luz(arriba, x, b);
  for (const [x, b, w, h] of [[11.4, 9.6, 0.8, 1.6], [10.4, 14, 0.6, 1.4]]) luz(arriba, x, b, w, h, -0.02 + (b - 1) * 0.045);
  // (656) Cada arco, con su rueda de dovelas: el canto tallado en la roca quedaba roto, y lo que hay detrás parecía cortado.
  const anillo = (p, [c, w, k]) => { const N = Math.max(4, Math.round((Math.PI * w) / 2.1)) * 2 + 1, grueso = w > 3 ? 0.8 : 0.56;
    // Cada piedra, por sus cuatro esquinas: la subida va en cuesta y el muro en curva, y así ninguna queda suelta de la de al lado.
    const pto = (t, r, d) => { const [a, y, b, nx, nz] = enX(p, c + Math.cos(t) * r), Y = y + 0.42 - k - w + Math.sin(t) * r, s = d + Math.max(0, y - 0.58 - Y) * 0.045; return [a + nx * s, Y, b + nz * s]; };
    for (let i = 0; i < N; i++) {
      const clave = i === (N - 1) / 2, R = w + grueso + (clave ? 0.3 : 0), r = w - 0.14, sale = clave ? 0.5 : 0.36, u = 0.02 / w, t0 = (i / N) * Math.PI + u, t1 = ((i + 1) / N) * Math.PI - u, [A, B, C, D] = [[t0, r], [t0, R], [t1, R], [t1, r]].map(([t, q]) => pto(t, q, sale)), [E, F, G, H] = [[t0, r], [t0, R], [t1, R], [t1, r]].map(([t, q]) => pto(t, q, -0.7));
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([[A, B, C], [A, C, D], [B, F, G], [B, G, C], [E, A, D], [E, D, H], [E, F, B], [E, B, A], [D, C, G], [D, G, H]].flat(2), 3)); g.computeVertexNormals(); S.m = new T.Matrix4(); S.pon(g, i % 2 ? '#f6edd8' : '#dccba4');
    }
  };
  for (const q of ARCOS.abajo) anillo(abajo, q);
  for (const q of ARCOS.arriba) anillo(arriba, q);
  for (const [l, q] of ARCOS.puentes) anillo(filo(l, 2.65, 0.42), q);
  // La esquina de la subida: un mirador de madera colgado del muro, con sus tejas, y otro más chico.
  for (const [x, b, w, c, te] of [[17.1, 3.4, 2.9, '#f7cd86', TECHOS_DE[1][2]], [9.2, 4.2, 2.8, '#fbf1dc', ANIL[1]]]) { const [a, y, q, nx, nz] = enX(arriba, x); todos({ x: a, y: y - b, z: q, ry: Math.atan2(nx, nz) }, () => { P.bloque(w, 2.6, 1.5, c, { z: 0.6, r: 0.06 }); for (const l of [-1, 1]) P.bloque(0.2, 2.6, 0.12, '#6b4a33', { x: l * (w / 2 - 0.1), z: 1.38, r: 0.02 }).bloque(0.26, 0.26, 1.7, '#6b4a33', { x: l * (w / 2 - 0.3), y: -1.75, z: 0.2, rx: 0.7, r: 0.03 }); P.bloque(w + 0.1, 0.2, 0.12, '#6b4a33', { y: -1.2, z: 1.38, r: 0.02 }); TE.bloque(w + 0.7, 0.26, 2.3, te, { y: 1.75, z: 0.75, rx: 0.5, r: 0.05 }); for (const l of [-1, 1]) { P.bloque(w * 0.36, 1.5, 0.1, '#fff7e8', { x: l * w * 0.21, y: 0.1, z: 1.36, r: 0.03 }); ventanita(l * w * 0.21, 0.1, 1.43, w * 0.28, 1.25); } }); }
  // Los portales de abajo: una puerta de color y su lámpara en cada arco.
  for (const [x, i] of [[15.2, 0], [31.4, 1]]) { const [a, , b, nx, nz] = enX(abajo, x), y = PENAS[0].piso(a) + 0.05; const alto = enX(abajo, x)[1] - y - 1.1; todos({ x: a - nx * 2.6, y, z: b - nz * 2.6, ry: Math.atan2(nx, nz) }, () => { P.bloque(4, alto, 0.3, ['#f1ae9b', '#f6e0b4', '#a6d6bd'][i], { y: alto / 2, r: 0.05 }).bloque(1.7, 2.7, 0.24, PORTON[i], { y: 1.3, z: 0.1, r: 0.04 }).pon(new T.CylinderGeometry(0.85, 0.85, 0.24, 14), PORTON[i], { y: 2.65, z: 0.1, rx: Math.PI / 2 }).bloque(2.3, 2.8, 0.14, '#fff7e8', { y: 1.35, z: 0.1, r: 0.04 }).pon(new T.CylinderGeometry(1.15, 1.15, 0.14, 14), '#fff7e8', { y: 2.65, z: 0.1, rx: Math.PI / 2 }).bloque(4, 0.26, 0.2, '#fff3dc', { y: 4.3, z: 0.16, r: 0.03 }); if (alto > 7) { P.bloque(1.5, 1.9, 0.14, PORTON[i], { y: 6, z: 0.16, r: 0.04 }); ventanita(0, 6, 0.26, 1.1, 1.5); for (let k = 0; k < 4; k++) P.esfera(0.22, ['#e84d6f', '#ffd35a', '#f58ab0', '#4f9a48'][k], { x: k * 0.34 - 0.51, y: 5, z: 0.4, n: 6 }); } farolon(1.5, 2.9, 0.7, 0.2); }); }
  // El terraplén de la puerta grande es la casa de quien la cuida: redonda, con su puerta, sus ventanas y un cordón arriba.
  const [tx, tz, tr, ty] = TERRAPLEN; for (let i = 0; i < 22; i++) { const a = (i / 22) * ARO; S.bloque(1.36, 0.4, 0.5, '#f6edd8', { x: tx + Math.sin(a) * (tr + 0.06), y: ty - 0.42, z: tz + Math.cos(a) * (tr + 0.06), ry: a, r: 0.06 }); }
  for (const [a, y, w, h] of [[-0.62, 23, 1, 1.9], [0.1, 23, 1, 1.9], [0.78, 23, 1, 1.9], [-0.3, 18.4, 1, 1.7], [0.6, 18.4, 1, 1.7]]) todos({ x: tx, y, z: tz, ry: a }, () => { const q = tr + (ty - 1 - y) * 0.05; S.bloque(w + 0.44, h + 0.44, 0.2, '#fbf4e2', { z: q, r: 0.05 }); P.bloque(w + 0.9, 0.16, 0.5, '#a8703f', { y: -h / 2 - 0.3, z: q + 0.2, r: 0.03 }); for (let i = 0; i < 4; i++) P.esfera(0.2, ['#e84d6f', '#ffd35a', '#f58ab0', '#4f9a48'][i], { x: -0.5 + i * 0.33, y: -h / 2 - 0.14, z: q + 0.28, n: 6 }); ventanita(0, 0, q + 0.12, w, h); });
  void az;
}
/** El balcón de los tres: de la misma piedra que la torre de los libros, con su cornisa, sus ménsulas que nacen de la peña y una baranda dorada que no pasa de los pies. */
export function balcon(o) {
  // (772) La cornisa se abre a los lados de la manta. Se conserva el perfil de la peña detrás, junto a la escalera de los libros, y en la parte inferior.
  const N = 26, R = [[0, 1.03, 0], [-0.42, 1.03, 0], [-0.42, 0.95, 0], [-2.1, 0.92, -0.1], [-2.1, 1, -0.05], [-2.5, 1, -0.05], [-3.4, 0.74, -0.7], [-5, 0.5, -1.7], [-7, 0.2, -2.8]], p = [];
  const borde = R.map(([y, s, dz], r) => Array.from({ length: N }, (_, i) => {
    const a = (i / N) * ARO, c = Math.cos(a), q = i === N / 2 ? 0 : Math.sin(a), frente = r < 6 && i <= N / 2;
    const x = frente ? -0.5 + Math.sign(c) * Math.abs(c) ** 0.32 * 7 * s : -0.1 + Math.sign(c) * Math.abs(c) ** 0.72 * 5.7 * s;
    const z = frente ? q ** 0.3 * 2.93 : q > 0 ? q ** 0.7 * 2.7 : -(Math.abs(q) ** 0.6) * 3.2;
    return [o.x + x, o.y - 0.02 + y, o.z + dz + z * s];
  }));
  const v = (r, i) => borde[r][i % N];
  for (let i = 0; i < N; i++) {
    p.push(o.x, o.y - 0.02, o.z - 0.4, ...v(0, i + 1), ...v(0, i));
    for (let r = 0; r + 1 < R.length; r++) p.push(...v(r, i), ...v(r, i + 1), ...v(r + 1, i), ...v(r, i + 1), ...v(r + 1, i + 1), ...v(r + 1, i));
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); S.m = new T.Matrix4(); S.pon(g, PIEDRAS[2]);
  // La entrada queda entre las dos gradas y la esquina donde Puppy reparte los tazones. Los catorce postes,
  // los tres faroles y los veinticinco tramos rodean todo ese recorrido, también cuando el pequeño sube de visita.
  P.m = new T.Matrix4();
  const l = [[6.85, 0], [6.84, 0.8], [6.77, 1.66], [6.55, 2.25], [6.14, 2.63], [-0.35, 2.54], [-1.82, 2.64], [-3.18, 2.7], [-4.45, 2.79], [-5.56, 2.73], [-6.31, 2.32], [-6.73, 1.71], [-6.84, 0.86], [-6.72, 0]].map(([x, z]) => [o.x - 0.5 + x, o.y, o.z + z]);
  l.forEach(([x, y, z], i) => {
    P.cil(0.07, 0.09, 0.93, '#e8b64a', { x, y: y + 0.435, z, n: 5 });
    if (i === 0 || i === 5 || i === l.length - 1) { P.cil(0.16, 0.2, 1.17, '#f6edd8', { x, y: y + 0.55, z, n: 6 }); farolon(x, y + 1.36, z, 0.24); }
  });
  for (const [a, b, tramos] of [[0, 5, 8], [5, 14, 17]]) P.tubo(l.slice(a, b).map(([x, y, z]) => [x, y + 0.92, z]), 0.09, '#ffd873', { n: 5, tramos });
}
/** Una plazoleta redonda en el camino: ruedas de losas alrededor de una piedra, en vez de las hileras. */
export function plazoleta(m, { x, y, z, r }, s, tonos) { const az = semilla(71); m.hueso = LOSA(s); m.pon(caraPlana(0.8, 0.8, 0.2, 10), tonos[2], { x, y, z }); for (const [r0, r1, n] of [[0.86, r * 0.52, 9], [r * 0.52 + 0.05, r - 0.62, 16], [r - 0.57, r, 24]]) for (let i = 0; i < n; i++) { const t0 = (i / n) * ARO + 0.02 / r0, t1 = ((i + 1) / n) * ARO - 0.02 / r0, q = new T.Shape([[r0, t0], [r1, t0], [r1, (t0 + t1) / 2], [r1, t1], [r0, t1]].map(([k, t]) => new T.Vector2(Math.cos(t) * k, Math.sin(t) * k))); m.hueso = LOSA(s - 0.5 + r0 * 0.3); m.pon(new T.ShapeGeometry(q).rotateX(-Math.PI / 2), r1 === r ? '#f6edd8' : tonos[Math.floor(az() * 3)], { x, y: y + 0.1 + (r1 === r ? 0.05 : az() * 0.03), z }); } m.hueso = 0; }
/** (654) Las gárgolas: un caño de piedra en cada contrafuerte de abajo, uno grande en la torre de la bandera (en el tambor de la puerta le caía encima la cifra del campamento) y otro en el muro de la atalaya. Cuando llueve fuerte, por ahí escupe la muralla; y por el risco de los tres baja un hilo de agua, uno solo, que la cascada es otra. Ninguno cae en el camino ni en una puerta. */
export function gargolas() {
  for (const g of [156, 141, 104, 98, 77.5, 41, 33]) { const [x, z] = en(0, g, 0.5), [a, b] = en(0, g, -0.5), L = Math.hypot(a - x, b - z), u = (a - x) / L, w = (b - z) / L, y = PENAS[0].piso(x) - 0.55, X = x + u * 3.2, Z = z + w * 3.2;
    todos({ x, y, z, ry: Math.atan2(u, w) }, () => S.bloque(0.62, 0.5, 2, '#f6edd8', { z: 1.2, r: 0.08 }).bloque(0.8, 0.7, 0.5, PIEDRAS[1], { y: 0.02, z: 2.1, r: 0.1 })); ANCLAS.gargolas.push([[x + u * 2.3, y + 0.1, z + w * 2.3], [X, altura(X, Z) + 0.1, Z]]); }
  for (const [x, y, z, u, w, abajo] of [[-17.7, 25, 10.6, -0.08, 1, altura(-18, 14.6)], [5.2, 43.3, -2.3, -0.67, 0.74, 28.1]]) {
    // Una cabeza de oso de piedra oscura, con sus orejas y la boca abierta: que se vea de dónde sale el agua.
    todos({ x, y, z, ry: Math.atan2(u, w) }, () => { S.bloque(0.95, 0.85, 2.7, '#a39c8c', { z: 1, r: 0.12 }).esfera(0.98, '#7f8088', { y: 0.36, z: 2.2, sy: 0.92, n: 12 }).bloque(0.86, 0.36, 0.85, '#8f9098', { y: 0.36, z: 3.05, r: 0.14 }).bloque(0.74, 0.22, 0.7, '#6d6e77', { y: -0.26, z: 2.95, r: 0.09 }); for (const l of [-1, 1]) S.esfera(0.36, '#6d6e77', { x: l * 0.72, y: 1.12, z: 2.05, sz: 0.6, n: 9 }).esfera(0.12, '#2a2b33', { x: l * 0.36, y: 0.66, z: 3.02, n: 7 }); });
    // Y abajo, una pila redonda donde cae.
    const X = x + u * 4, Z = z + w * 4; todos({ x: X, y: abajo - 0.1, z: Z }, () => S.pon(new T.TorusGeometry(1.35, 0.34, 7, 18), ['#c9bfa6', '#efe5cb'], { y: 0.36, rx: Math.PI / 2 }).cil(1.4, 1.3, 0.5, '#b9b09a', { y: 0.1, n: 18 }).cil(1.18, 1.18, 0.08, '#5fb3d6', { y: 0.42, n: 18 }));
    ANCLAS.gargolas.push([[x + u * 3.2, y, z + w * 3.2], [X, abajo + 0.36, Z]]);
  }
}
