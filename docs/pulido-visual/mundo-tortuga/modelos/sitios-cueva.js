// La cueva de la tortuga: el hueco que queda debajo del caparazón. Se entra por la cortina de agua que le cae del borde. El techo es la concha por dentro, con sus
// costillas claras y las placas entre una y otra; el piso, arena; y cada campamento alcanzado enciende un coral. La poza brilla sola y manda sus reflejos al techo.
// Lo usa cueva.js en lugar de la roca, las lajas y los cristales: mismos sitios, mismo farolero, misma cámara.
import * as T from 'three';
import { cerebro, manta, placaDeCarey, tortuguita, valva } from './mar.js';
import { fbm, mezcla, Modelo, paso, ruido, semilla, tope } from './util.js';

const { sin, cos, PI, abs, max, hypot } = Math, C0 = new T.Color();
const lerp = (a, b, t) => `#${C0.set(a).lerp(new T.Color(b), tope(t)).getHexString()}`;
const HUESO = ['#c9b79c', '#efe0c4'], CAREY = [['#1b5567', '#2f8c8c'], ['#1f4f78', '#3a80a8'], ['#1c5f5b', '#46997f']], PIEDRA = ['#6d5a86', '#8d6a94', '#b57f95'], PASO = 3.05;

/** La concha por dentro. `ancha(z)` y `alta(z)`, lo que mide; `bulto(i, z)`, cuánto se mete la pared (i, de 0 a 24). */
export function conchaPorDentro(m, ancha, alta, bulto) {
  const N = 84, K = 104;
  m.pon(...manta(K, N, (j, i) => {
    const z = -1.2 + (j / K) ** 1.12 * 28, a = -0.12 + (i / N) * (PI + 0.24), g = bulto((i / N) * 24, z), lomo = sin(a);
    // Las costillas cruzan de lado a lado; el espinazo corre por el medio del techo.
    const v = (z - 0.7) / PASO, cerca = abs(v - Math.round(v)) * PASO, arriba = paso(0.1, 0.42, lomo), costilla = z > 1.6 ? paso(0.36, 0.13, cerca) * arriba : 0, eje = paso(0.075, 0.03, abs(a - PI / 2)) * paso(1.6, 3, z), hueso = max(costilla, eje);
    // Entre costillas, tres placas por lado. Su junta es una raya honda.
    const q = abs(a - PI / 2), w = q / 0.47, junta = z > 1.6 ? paso(0.07, 0.02, abs(w - Math.round(w)) * 0.47) * (w > 0.5 ? 1 : 0) * arriba : 0, panza = sin(PI * tope((v - Math.floor(v)))) ** 0.6 * sin(PI * tope(w - Math.floor(w))) ** 0.5;
    const mete = 1 - 0.055 * hueso + 0.03 * panza * arriba + 0.012 * junta, h = alta(z) * g, x = -cos(a) * ancha(z) * g * mete, y = max(-1, lomo * h * (0.86 + 0.14 * abs(lomo)) * mete);
    // El color: abajo, piedra de coral; arriba, la concha.
    const p = CAREY[(Math.floor(v) + Math.floor(w) + 9) % 3], miel = paso(0.75, 1, panza) * 0.35, n = fbm(x * 0.5 + 3, z * 0.4 + y * 0.6, 3), capa = 0.5 + 0.5 * sin(y * 3.1 + n * 5);
    let c = lerp(p[0], p[1], 0.15 + 0.85 * panza); c = lerp(c, '#d9a85c', miel); c = lerp(c, '#0f2f3d', junta * 0.75); c = lerp(c, lerp(HUESO[0], HUESO[1], n), hueso);
    const roca = lerp(lerp(PIEDRA[0], PIEDRA[1], capa), PIEDRA[2], paso(0.55, 0.75, n) * 0.8), sube = paso(0.62, 0.3, lomo + (n - 0.5) * 0.22);
    return [x, y, z, lerp(c, roca, z < 1.3 ? max(sube, paso(1.4, 0.6, z)) : sube)];
  }));
  // Las caras miran hacia adentro.
  const g = m.partes.at(-1), P = g.attributes.position, Q = g.attributes.normal, k = Math.floor(K / 2) * (N + 1) + N / 2;
  if (Q.getY(k) > 0 && P.getY(k) > 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; for (let i = 0; i < Q.array.length; i++) Q.array[i] *= -1; }
}
/** El piso: arena con rizos, más clara donde se camina y mojada al borde de la poza. */
export function pisoDeArena(m, suelo, enPoza, alCamino) {
  m.pon(...manta(78, 64, (j, i) => {
    const x = -10 + (i / 64) * 20, z = -1 + (j / 78) * 28, e = enPoza(x, z), r = 0.5 + 0.5 * sin(z * 4.6 + x * 0.7 + ruido(x * 0.4, z * 0.4) * 5), lejos = paso(0.7, 1.9, alCamino(x, z)) * paso(1.05, 1.4, e);
    let c = lerp('#a08fa0', '#cbb6ac', 0.45 + 0.4 * fbm(x * 0.7, z * 0.7, 3)); c = lerp(c, '#80708f', r * r * 0.4 * lejos); c = lerp(c, '#5d5476', paso(1.22, 1.02, e)); c = lerp(c, '#173e58', paso(1.02, 0.82, e));
    return [x, suelo(x, z) + 0.035 * r * lejos, z, c];
  }));
  const g = m.partes.at(-1), Q = g.attributes.normal; if (Q.getY(40 * 65 + 30) < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; for (let i = 0; i < Q.array.length; i++) Q.array[i] *= -1; }
}
/** Por dónde se camina: placas de carey viejas, gastadas y claras, puestas a mano en la arena. */
export function lajas(m, va, az) {
  for (let d = 0.2; d < va.dura; d += 0.6) { const [x, z, g] = va.en(d); m.en({ x: x + (az() - 0.5) * 0.18, y: 0.07, z, ry: g + az() * 2, sx: 1.12, sz: 0.86 }, () => placaDeCarey(m, 0.5 + az() * 0.06, 0.1, ['#f3e6d0', '#5f8f98', '#79a9a6', '#a9c9b6'], 6)); }
}
/** Lo que se queda en la arena y en las paredes: conchas, corales que duermen y piedra redonda. `s` angosta la cueva. */
export function rincones(m, suelo, s) {
  const en = (x, z, f, sube = 0) => m.en({ x: x * s, y: suelo(x * s, z) + sube, z }, f);
  for (const [x, z, r, k] of [[-7.6, 6.9, 1.0, 0], [-7.9, 10.8, 1.25, 1], [7.7, 8.6, 1.05, 1], [7.6, 12.2, 1.2, 0], [2.9, 0.9, 0.7, 1], [-5.4, 4.0, 0.62, 0], [6.1, 3.2, 0.66, 1], [-5.6, 13.6, 0.8, 1]]) en(x, z, () => cerebro(m, r, [['#6a5688', '#a487b0'], ['#8a5c7c', '#c08f9c']][k]));
  for (const [x, z, a, g, k] of [[-3.3, 9.4, 0.72, 0.5, 0], [-2.7, 10.2, 0.44, -0.3, 1], [0.6, 11.4, 0.5, 0.2, 1], [7.2, 6.5, 0.85, -0.6, 0], [-5.3, 11.4, 0.66, 0.7, 1], [0.2, 4.3, 0.42, 0.3, 0]]) en(x, z, () => m.en({ ry: g, rx: -1.02, z: -a * 0.3, y: 0.05 }, () => valva(m, { alto: a, rayos: 9, n: 3, filas: 6, C: k ? ['#a98a9c', '#d8c6bc', '#e6d9c8', '#c79aa0'] : ['#8b7fae', '#cbbdd0', '#e6d9c8', '#b9a4cf'] })));
  // Tubos apagados junto a la entrada: marcan la puerta sin robar luz.
  for (const [x, z, h] of [[-3.0, 1.2, 1.5], [-3.35, 1.75, 1.0], [-2.75, 1.85, 0.7], [3.35, 1.7, 1.2], [3.7, 2.2, 0.8]]) en(x, z, () => m.torno([[0.2, 0], [0.17, h * 0.5], [0.24, h * 0.92], [0.29, h], [0.2, h + 0.02], [0.12, h * 0.8]], ['#5c4a7c', '#a78fb4'], { n: 14, rz: x * 0.03 }), -0.08);
}

/** Un coral que da luz, en lugar de cada cristal: `cr.p`, `cr.n` y `cr.c` (cuál es, a qué altura va y un número por rama). La forma cambia con el campamento, así se reconocen. */
export function coralVivo(cr, cual, [x, y, z, s, cuelga], menos = 1) {
  const az = semilla(90 + cual * 17), m = new Modelo(), t = s * menos * (cuelga ? 0.86 : 1); let k = 0;
  m.detalle = 1;
  const rama = (p, d, l, r, veces) => {
    const q = p.map((v, i) => v + d[i] * l), curva = [p, p.map((v, i) => mezcla(v, q[i], 0.5) + (i === 1 ? -0.05 : 0.04 * sin(cual + v * 9)) * l), q]; m.hueso = ++k;
    m.tubo(curva, (u) => r * (1 - 0.32 * u), '#ffffff', { n: 8, tramos: 6, tapas: false });
    if (!veces) { m.esfera(r * 0.98, '#ffffff', { x: q[0], y: q[1], z: q[2], n: 10 }); return; }
    m.esfera(r * 0.7, '#ffffff', { x: q[0], y: q[1], z: q[2], n: 8 });
    const n = 2 + (az() > 0.55 ? 1 : 0), g = az() * 6.28; for (let i = 0; i < n; i++) { const a = g + (i / n) * 6.28, b = [d[0] * 0.7 + cos(a) * 0.6, d[1] * 0.85 + 0.3, d[2] * 0.7 + sin(a) * 0.52], L = hypot(...b); rama(q, b.map((e) => e / L), l * (0.66 + az() * 0.16), r * 0.72, veces - 1); }
  };
  const forma = cuelga ? 4 : [0, 1, 2, 3][cual % 4];
  if (forma === 0) for (let i = 0; i < 4; i++) { const a = i * 1.62 + az(); rama([cos(a) * 0.24, 0, sin(a) * 0.24], [cos(a) * 0.4, 0.88, sin(a) * 0.36], 0.98, 0.21, 2); } // cuernos
  else if (forma === 1) for (let i = 0; i < 9; i++) { // tubos
    const a = i * 2.4, d = i ? 0.42 + 0.075 * i : 0, h = (2.7 - i * 0.2) * (0.86 + az() * 0.24), r = 0.27 - i * 0.012; m.hueso = ++k;
    m.torno([[r * 0.8, 0], [r * 0.72, h * 0.45], [r * 0.92, h * 0.86], [r * 1.22, h * 0.97], [r * 1.16, h], [r * 0.8, h * 0.95], [r * 0.6, h * 0.8]], '#ffffff', { x: cos(a) * d, z: sin(a) * d, rz: -cos(a) * 0.2 * (i ? 1 : 0), rx: sin(a) * 0.2 * (i ? 1 : 0), n: 14 });
  } else if (forma === 2) { // abanico
    const P = (a, r) => [sin(a) * r * 1.05, 0.25 + cos(a) * r, 0.16 * sin(r * 2 + a * 2)]; m.hueso = ++k; m.tubo([[0, -0.1, 0], [0, 0.5, 0]], 0.2, '#ffffff', { n: 8, tramos: 2 });
    for (let i = -5; i <= 5; i++) { m.hueso = ++k; const a = i * 0.21, R = 2.55 - abs(i) * 0.09; m.tubo([P(a * 0.4, 0.1), P(a * 0.85, R * 0.5), P(a, R)], (u) => 0.115 - 0.05 * u, '#ffffff', { n: 7, tramos: 8 }); m.esfera(0.105, '#ffffff', { x: P(a, R)[0], y: P(a, R)[1], z: P(a, R)[2], n: 8 }); }
    for (const r of [0.9, 1.4, 1.9, 2.3]) { m.hueso = ++k; m.tubo(Array.from({ length: 11 }, (_, i) => P((i - 5) * 0.2, r - abs(i - 5) * 0.03)), 0.05, '#ffffff', { n: 5, tramos: 22 }); }
  } else if (forma === 3) for (let i = 0; i < 24; i++) { // dedos de anémona
    const a = i * 2.4, d = 0.13 * i ** 0.62, abre = d * 0.72, h = 1.95 - d * 0.75 + az() * 0.35; m.hueso = ++k; const q = [cos(a) * (d + abre * 0.9), h, sin(a) * (d + abre * 0.9)];
    m.tubo([[cos(a) * d * 0.7, 0, sin(a) * d * 0.7], [cos(a) * (d + abre * 0.35), h * 0.55, sin(a) * (d + abre * 0.35)], q], (u) => 0.125 - 0.03 * u, '#ffffff', { n: 7, tramos: 7, tapas: false }); m.esfera(0.15, '#ffffff', { x: q[0], y: q[1], z: q[2], n: 9 });
  } else for (let i = 0; i < 7; i++) { // sartas que cuelgan
    const a = i * 0.9 + az() * 0.3, d = i ? 0.42 : 0, h = i ? 1.35 + az() * 0.9 : 2.75, n = Math.round(h / 0.34); m.hueso = ++k; m.tubo([[cos(a) * d, 0, sin(a) * d], [cos(a) * d * 1.15, h, sin(a) * d * 1.15]], 0.028, '#ffffff', { n: 5, tramos: 3 });
    for (let j = 1; j <= n; j++) { m.hueso = ++k; const u = j / n; m.esfera(0.075 + 0.075 * u ** 2, '#ffffff', { x: cos(a) * d * (1 + 0.15 * u), y: h * u, z: sin(a) * d * (1 + 0.15 * u), sy: 1.15, n: 9 }); }
  }
  const gira = az() * 1.2 - 0.6, cg = cos(gira), sg = sin(gira), v = cuelga ? -1 : 1;
  for (const g of m.partes) {
    const P = g.attributes.position, N = g.attributes.normal, h = g.attributes.hueso.getX(0), f = (Math.sin(h * 78.2 + cual) * 43758.5) % 1, tono = f < 0 ? f + 1 : f, I = g.index.array;
    for (let i = 0; i < I.length; i += 3) for (const j of cuelga ? [0, 2, 1] : [0, 1, 2]) { const q = I[i + j], a = P.getX(q), b = P.getY(q), c = P.getZ(q), nx = N.getX(q), nz = N.getZ(q); cr.p.push(x + (a * cg + c * sg) * t, y + v * b * t, z + (c * cg - a * sg) * t); cr.n.push(nx * cg + nz * sg, v * N.getY(q), nz * cg - nx * sg); cr.c.push(cual, tope(b / 2.8), tono); }
  }
}
/** La tortuguita que nada en la poza: la de siempre (mar.js), con luz propia muy bajita. */
export const nadadora = () => { const m = new Modelo(); m.en({ y: -0.17, s: 1.2 }, () => tortuguita(m)); return m; };
