// Lo que trae el mar: las formas que comparte todo el mundo de la tortuga (conchas, caracoles, erizos, coral, palma, red, vidrio y troncos lavados).
// Cada función escribe en un `Modelo` (util.js), así que todo cae en la misma malla del pueblo. Medidas en metros. Sin texturas: el color va por vértice.
import * as T from 'three';
import { mate } from './materiales.js';
import { Modelo, mezcla, paso, semilla } from './util.js';

/** La paleta del mundo: ocho colores y sus sombras. */
export const MAR = {
  cal: '#fff3e0', cal2: '#f3dfc0', // cal y concha: paredes, filos y lo claro
  arena: '#dcae74', arena2: '#c8935a', // arena apisonada: la plaza. Más oscura que los osos, para que se recorten
  coral: '#f0705a', coral2: '#c94f45', // coral vivo: puertas, toldos y acentos
  rosa: '#f9b7a6', rosa2: '#e88f86', // el rosa de adentro de las conchas
  poza: '#25a79c', poza2: '#167a78', // turquesa de poza: ventanas, toldos y agua quieta
  carey: '#2c5f93', carey2: '#1d4168', // azul carey, el de ella: techos de placa, quiosco y reloj
  palma: '#d3a24a', palma2: '#a87a30', palma3: '#ecc873', // palma seca: techos
  tronco: '#a58868', tronco2: '#7c6249', tronco3: '#c9b08d', // madera lavada por el mar
  tinta: '#22333c', miel: '#ffce6a', lumbre: '#ffe3a4', soga: '#e8d3a3', soga2: '#c4a56b',
};
const { PI, sin, cos, abs, hypot, max, min } = Math, ARO = PI * 2, C0 = new T.Color();
export const tinta = (c, k = 1) => `#${C0.set(c).multiplyScalar(k).getHexString()}`;
const lerp = (a, b, t) => `#${C0.set(a).lerp(new T.Color(b), min(1, max(0, t))).getHexString()}`;
/** Una manta de filas × columnas: `f(i, j)` da [x, y, z, color]. `voltea` da vuelta las caras. */
export function manta(filas, cols, f, voltea = false) {
  const p = [], c = [], ix = [], q = new T.Color();
  for (let i = 0; i <= filas; i++) for (let j = 0; j <= cols; j++) { const [x, y, z, t] = f(i, j); p.push(x, y, z); q.set(t).toArray(c, c.length); }
  for (let i = 0; i < filas; i++) for (let j = 0; j < cols; j++) { const a = i * (cols + 1) + j, b = a + cols + 1; ix.push(...(voltea ? [a, a + 1, b, b, a + 1, b + 1] : [a, b, a + 1, b, b + 1, a + 1])); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return [g, new Float32Array(c)];
}
/** Una malla suelta a partir de un modelo, para la hoja de piezas. */
export const suelta = (f, mas = {}) => { const m = new Modelo(); f(m); const o = new T.Mesh(m.geometria(), mate(mas)); o.castShadow = o.receiveShadow = true; return o; };

/**
 * Una valva: la concha de abanico, o la de almeja gigante si lleva pocos rayos y mucha onda. Nace en su charnela (0, 0, 0), sube hacia +y y abomba hacia +z.
 * `alto`; `ancho`, cuánto abre en radianes a cada lado; `rayos`; `onda`, lo que sobresale cada rayo; `hondo`, la panza; `C`: [fondo, raya, filo, adentro]; `n`, cortes por rayo.
 */
export function valva(m, { alto = 1, ancho = 1.28, rayos = 11, onda = 0.03, hondo = 0.26, C = [MAR.rosa2, MAR.cal, MAR.cal, MAR.rosa], orejas = true, n = 4, filas = 9, grueso = 0.035, bandas = 3 } = {}) {
  const N = rayos * n, orilla = (u) => { const a = abs(u); return alto * (1 - 0.16 * a ** 2.6) * (1 + onda * 0.8 * cos(u * PI * rayos)); };
  const punto = (r, u, fuera) => { const a = u * ancho, R = orilla(u) * r, costilla = cos(u * PI * rayos), panza = hondo * alto * sin(PI * min(1, 0.06 + r * 0.8)) ** 0.85 * cos(u * 1.32) ** 0.6; return [sin(a) * R, cos(a) * R, panza + onda * alto * costilla * r ** 0.8 - (fuera ? 0 : grueso * alto * (0.4 + 0.6 * r))]; };
  const tono = (r, u) => { const k = 0.5 + 0.5 * cos(u * PI * rayos), b = 0.5 + 0.5 * cos(r * ARO * bandas); return lerp(lerp(C[0], C[1], k ** 1.6 * 0.85), C[2], max(paso(0.9, 0.98, r), b ** 6 * 0.35)); };
  m.pon(...manta(filas, N, (i, j) => { const r = 0.05 + 0.95 * (i / filas) ** 0.86, u = (j / N) * 2 - 1; return [...punto(r, u, true), tono(r, u)]; }, true));
  m.pon(...manta(max(3, filas - 4), N, (i, j) => { const r = 0.05 + (0.95 * i) / max(3, filas - 4), u = (j / N) * 2 - 1; return [...punto(r, u, false), lerp(C[3], C[2], paso(0.82, 1, r))]; }));
  // El canto, y la charnela con sus dos orejas.
  m.pon(...manta(1, N, (i, j) => [...punto(1, (j / N) * 2 - 1, !i), C[2]], true)); for (const l of [-1, 1]) m.pon(...manta(1, filas, (i, j) => [...punto(0.05 + 0.95 * (j / filas) ** 0.86, l, !i), C[2]], l < 0));
  if (orejas) for (const l of [-1, 1]) m.pon(new T.ConeGeometry(0.17 * alto, 0.3 * alto, 4), C[0], { x: l * 0.13 * alto, y: 0.05 * alto, z: 0.01 * alto, rz: l * 1.9, sz: 0.34 });
  m.esfera(0.075 * alto, C[0], { y: 0.02 * alto, z: 0.03 * alto, sz: 0.8, n: 8 });
}
/**
 * Un caracol: un cordón que da vueltas y se afina. De pie, con la punta hacia +y. `R`, el radio de abajo; `H`, lo alto: H grande da una torre, H chico un caracol gordo.
 * `C`: [cuerpo, franja, junta]; `picos`, cuántos nudos por vuelta en el hombro; `boca`: abre la última vuelta con un labio de color `labio`. Devuelve dónde quedó la boca: { p, ry }.
 */
export function caracol(m, { R = 1, H = 2, grueso = 0.54, C = [MAR.cal, MAR.rosa2, MAR.rosa], picos = 0, pico = 0.3, boca = true, labio = MAR.rosa2, n = 10, porVuelta = 18, vuelta0 = 0, fin = 0.07 } = {}) {
  const ro = R * grueso, k = max(0.3, 1 - (1.42 * ro) / H), L = -Math.log(k) / ARO, fiT = -Math.log(fin) / L, M = Math.ceil((fiT / ARO) * porVuelta), P = (i) => { const f = (i / M) * fiT, q = Math.exp(-L * f), a = f + vuelta0; return { a, q, x: cos(a) * (R - ro) * q, z: sin(a) * (R - ro) * q, y: ro * 0.98 + (H - ro) * (1 - q) }; };
  m.pon(...manta(M, n, (i, j) => {
    const { a, q, x, z, y } = P(i), b = (j / n) * ARO, hombro = picos ? 1 + pico * max(0, cos(b - 0.9)) ** 4 * (0.5 + 0.5 * cos(a * picos)) ** 3 : 1, r = ro * q * (i ? 1 : 1.04) * hombro, s = sin(b), c = cos(b), franja = 0.5 + 0.5 * cos(b * 2 - 1.2);
    return [x + cos(a) * c * r, y + s * r * 1.04, z + sin(a) * c * r, lerp(lerp(C[0], C[1], franja ** 3 * 0.8), C[2], paso(-0.55, -0.95, s) + 0.18 * paso(0.75, 1, cos(a * 9)))];
  }, true));
  const { x, y, z } = P(M); m.esfera(ro * fin * 1.5, C[1], { x, y: y + ro * fin, z, n: 7 });
  const o = P(0), ry = -o.a; if (boca) m.en({ x: o.x, y: o.y, z: o.z, ry }, () => { m.torno([[ro * 0.9, -0.02 * R], [ro * 1.16, 0.05 * R], [ro * 1.22, 0.13 * R], [ro * 1.05, 0.15 * R], [ro * 0.82, 0.05 * R]], labio, { rx: -PI / 2, n: 16 }).pon(new T.CircleGeometry(ro * 0.96, 16), tinta(labio, 0.42), { z: -0.055 * R, ry: PI }); });
  return { p: [o.x, o.y, o.z], ry };
}
/** La caracola de soplar, acostada: la punta hacia -x, la boca ancha y rosada hacia +z. Mide `L` de largo y se apoya en y = -0.27 L. Una sola piel, sin huecos: sube en espiral, engorda en el hombro con sus nudos y se afina en el canal. */
export function caracola(m, L = 1, C = [MAR.cal, '#e9b48a', MAR.rosa]) {
  const F = 26, N = 18, gordo = (s) => (s < 0.46 ? 0.27 * (s / 0.46) ** 1.05 : 0.27 * (1 - 0.82 * paso(0.46, 1, s) ** 0.85)), vuelta = (s, a) => cos(s * 5.6 * ARO - a), radio = (s, a) => L * (0.012 + gordo(s) * (1 + (0.13 * vuelta(s, a) + 0.2 * max(0, vuelta(s, a)) ** 5 * max(0, cos(a * 7)) ** 2) * paso(0.56, 0.44, s)));
  const P = (s, a, mas = 0) => { const r = radio(s, a) + mas; return [(s - 0.5) * 0.96 * L, cos(a) * r, sin(a) * r]; };
  m.pon(...manta(F, N, (i, j) => { const s = i / F, a = (j / N) * ARO, boca = paso(0.42, 0.52, s) * paso(1, 0.86, s) * paso(0.5, 0.9, a) * paso(2.3, 1.9, a), franja = s < 0.5 ? 0.5 - 0.5 * vuelta(s, a) : 0.35 + 0.35 * sin(s * 60); return [...P(s, a), boca > 0.35 ? lerp('#ff9d90', '#d9544f', boca) : lerp(C[0], C[1], franja ** 1.6 * 0.9)]; }, true));
  m.esfera(0.016 * L, C[1], { x: -0.48 * L, n: 6 }).esfera(0.05 * L, C[2], { x: 0.47 * L, n: 7 });
  // El labio: una hoja que nace debajo de la boca, se abre hacia delante y termina en ondas.
  const hoja = (d) => (u, v) => { const s = 0.44 + 0.46 * v, [x, y, z] = P(s, 2.02, -0.02 * L), k = v * 2 - 1, w = 0.31 * L * (1 - 0.6 * abs(k) ** 2.4) * (1 + 0.05 * sin(v * 26) * u); return [x + 0.05 * L * k * u, y - w * u * 0.72 + w * 0.42 * u * u - d * 0.5, z + w * u * 0.86 - d * 0.8]; };
  m.pon(...manta(4, 12, (i, j) => [...hoja(0)(i / 4, j / 12), lerp('#f58478', '#ffc4b4', i / 4)])).pon(...manta(4, 12, (i, j) => [...hoja(0.03 * L)(i / 4, j / 12), C[0]], true)); m.tubo(Array.from({ length: 13 }, (_, j) => hoja(0.015 * L)(1, j / 12)), 0.026 * L, C[0], { n: 5, tramos: 16 });
}
/** Una estrella de mar de cinco brazos, acostada sobre y = 0. `r`, hasta la punta. */
export function estrella(m, r = 0.4, c = MAR.coral, c2 = MAR.miel) {
  for (let i = 0; i < 5; i++) { const a = (i / 5) * ARO; m.tubo([[0, 0.14 * r, 0], [sin(a) * r * 0.5, 0.17 * r, cos(a) * r * 0.5], [sin(a) * r * 0.98, 0.04 * r, cos(a) * r * 0.98]], (t) => r * (0.32 - 0.22 * t), c, { n: 6, tramos: 4 }); for (const t of [0.34, 0.58, 0.8]) m.esfera(r * 0.055, c2, { x: sin(a) * r * t, y: r * (0.49 - 0.33 * t), z: cos(a) * r * t, n: 5, m: 4 }); }
  m.esfera(r * 0.1, c2, { y: 0.47 * r, sy: 0.6, n: 7 });
}
/** Un erizo ya sin púas: la cúpula con sus cinco pares de costillas y sus hileras de botones. `corte`: hasta dónde baja (0.5, media bola). */
export function erizo(m, r = 1, { C = ['#7d5aa8', '#a985cf', MAR.cal], alto = 0.78, corte = 0.56, gajos = 10, n = 5, botones = 6 } = {}) {
  const N = gajos * n; m.pon(...manta(10, N, (i, j) => { const b = 0.09 + (i / 10) * (PI * corte - 0.09), u = j / N, g = 0.5 + 0.5 * cos(u * gajos * ARO), R = r * (0.93 + 0.07 * g); return [cos(u * ARO) * sin(b) * R, cos(b) * r * alto, sin(u * ARO) * sin(b) * R, lerp(C[0], C[1], g ** 1.4)]; }, true));
  for (let k = 0; k < gajos; k++) for (let i = 1; i <= botones; i++) { const b = 0.2 + (i / (botones + 0.4)) * (PI * corte - 0.24), a = ((k + 0.0) / gajos) * ARO, s = 0.052 * r * (0.5 + sin(b)); m.esfera(s, C[2], { x: cos(a) * sin(b) * r, y: cos(b) * r * alto, z: sin(a) * sin(b) * r, n: 6, m: 5 }); }
  m.torno([[0.1 * r, 0], [0.13 * r, 0.03 * r], [0.07 * r, 0.05 * r]], C[2], { y: r * alto * 0.985, n: 10 });
}
/** Coral de ramas: se parte dos veces y termina en puntas claras. `s`, la escala; mide unos 2.4 × s de alto. */
export function cuernos(m, s = 1, [c, c2] = [MAR.coral, MAR.rosa], sem = 1, veces = 2) {
  const az = semilla(sem * 53 + 11), rama = (p, d, l, r, k) => { const q = p.map((v, i) => v + d[i] * l); m.tubo([p, [mezcla(p[0], q[0], 0.5) + d[0] * 0.1, mezcla(p[1], q[1], 0.5) - 0.06 * l, mezcla(p[2], q[2], 0.5)], q], (t) => r * (1 - 0.3 * t), k ? c : c2, { n: 6, tramos: 3, tapas: false }); if (!k) m.esfera(r * 0.76, MAR.cal, { x: q[0], y: q[1], z: q[2], n: 6, m: 5 }); else for (let i = 0; i < 2 + (k > 1 ? 1 : 0); i++) { const a = (i / (2 + (k > 1 ? 1 : 0))) * ARO + az() * 1.2, b = [d[0] + cos(a) * 0.62, d[1] + 0.28, d[2] + sin(a) * 0.55], L = hypot(...b); rama(q, b.map((e) => e / L), l * 0.76, r * 0.72, k - 1); } };
  m.en({ s }, () => { m.esfera(0.42, tinta(c, 0.85), { y: 0.02, sy: 0.4, n: 9 }); rama([0, 0, 0], [0, 1, 0], 0.8, 0.27, veces); });
}
/** Coral de tubos, con la boca oscura. */
export function tubos(m, s = 1, [c, c2] = [MAR.poza, '#8fe0d0'], n = 5, sem = 1) { const az = semilla(sem * 31 + 5); m.en({ s }, () => { for (let i = 0; i < n; i++) { const a = i * 2.4 + az(), d = i ? 0.3 + 0.08 * i : 0, h = (1.7 - i * 0.2) * (0.85 + az() * 0.3), r = 0.27 - i * 0.012; m.en({ x: cos(a) * d, z: sin(a) * d * 0.85, rz: -cos(a) * 0.16 * (i ? 1 : 0), rx: sin(a) * 0.16 * (i ? 1 : 0) }, () => m.cil(r * 0.66, r, h, c, { y: h / 2, n: 9 }).torno([[r * 0.6, h - 0.02], [r * 1.18, h], [r * 1.14, h + 0.08], [r * 0.62, h + 0.05], [0, h - 0.1]], (_x, y) => (y < h - 0.05 ? tinta(c, 0.35) : c2), { n: 11 })); } }); }
/** Coral cerebro: media bola con surcos. */
export function cerebro(m, r = 0.6, [c, c2] = [MAR.palma3, MAR.cal]) { m.pon(...manta(7, 22, (i, j) => { const a = (j / 22) * ARO, b = 0.02 + (i / 7) * PI * 0.53, s = sin(a * 9 + sin(b * 8) * 2.4), R = r * (1 + 0.04 * s); return [cos(a) * sin(b) * R, cos(b) * R * 0.82, sin(a) * sin(b) * R, s > 0 ? c2 : c]; }, true)); }
/** Abanico de mar: varillas y arcos, de frente a +z. Mide unos 1 × s. */
export function abanicoDeMar(m, s = 1, [c, c2] = ['#a77be0', '#d3b6f5']) { m.en({ s }, () => { const P = (a, r) => [sin(a) * r, 0.1 + cos(a) * r, 0.05 * sin(r * 8 + a)]; m.cil(0.05, 0.08, 0.2, c, { y: 0.06, n: 6 }); for (let i = -4; i <= 4; i++) { const a = i * 0.25, R = 0.94 - abs(i) * 0.04; m.tubo([P(a * 0.5, 0.04), P(a * 0.9, R * 0.5), P(a, R)], (t) => 0.032 - 0.014 * t, i % 2 ? c : c2, { n: 4, tramos: 4, tapas: false }); } for (const r of [0.34, 0.54, 0.74]) m.tubo(Array.from({ length: 9 }, (_, i) => P((i - 4) * 0.24, r)), 0.016, c2, { n: 3, tramos: 12, tapas: false }); }); }

/** Una capa de palma: baja de `a` (arriba) a `b` (abajo) y termina en flecos desparejos. `a(u)` y `b(u)`, dos puntos por cada u de 0 a 1. */
export function capaDePalma(m, a, b, { n = 24, fleco = 0.34, sale = 0.06, tonos = [MAR.palma2, MAR.palma, MAR.palma3], sem = 1, voltea = false } = {}) {
  const az = semilla(sem * 77 + 3), l = Array.from({ length: n + 1 }, () => [az(), az()]), P = [], K = [], q = new T.Color(), tri = (...v) => { for (const [p, c] of voltea ? [v[0], v[2], v[1]] : v) { P.push(...p); q.set(c).toArray(K, K.length); } };
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n, A0 = a(u0), A1 = a(u1), B0 = b(u0), B1 = b(u1), M = B0.map((v, k) => (v + B1[k]) / 2), D = M.map((v, k) => v - (A0[k] + A1[k]) / 2), L = hypot(...D) || 1, f = fleco * (0.6 + 0.8 * l[i][0]), F = M.map((v, k) => v + (D[k] / L) * f + (k === 1 ? -f * 0.35 : 0)), t = tonos[1 + (l[i][1] > 0.62 ? 1 : 0)], t2 = lerp(tonos[0], tonos[1], l[i][1]);
    // Cada hoja, abombada: un lomo claro y los dos lados más oscuros. Así la luz dibuja la palma sin poner una pieza por hoja.
    const N = new T.Vector3(...A1).sub(new T.Vector3(...A0)).cross(new T.Vector3(...D)).normalize().multiplyScalar((voltea ? 1 : -1) * sale), am = A0.map((v, k) => (v + A1[k]) / 2 + [N.x, N.y, N.z][k] * 0.6), bm = M.map((v, k) => v + [N.x, N.y, N.z][k] * 1.4);
    tri([A0, t2], [B0, t2], [bm, t]); tri([A0, t2], [bm, t], [am, t]); tri([am, t], [bm, t], [B1, t2]); tri([am, t], [B1, t2], [A1, t2]); tri([B0, t2], [F, tonos[2]], [bm, t]); tri([bm, t], [F, tonos[2]], [B1, t2]);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(K));
}
/** Techo de palma redondo, por capas. `perfil`: [[radio, alto], …] de afuera hacia la punta; se asienta en y = 0. */
export function palmaRedonda(m, R, H, { capas = 4, n = 34, sem = 1, copete = true, fleco = 0.3 } = {}) {
  const r = (t) => R * (1 - t) ** 0.86, y = (t) => H * t ** 1.12;
  for (let k = 0; k < capas; k++) { const t0 = k / capas, t1 = min(0.985, (k + 1.25) / capas), en = (t, mas) => (u) => [sin(u * ARO) * (r(t) + mas), y(t), cos(u * ARO) * (r(t) + mas)]; capaDePalma(m, en(t1, 0), en(t0, 0.05), { n: Math.round(n * (1 - t0 * 0.62)), fleco: fleco * (1 - t0 * 0.3), sem: sem * 9 + k }); }
  m.pon(...manta(1, 20, (i, j) => { const a = (j / 20) * ARO, q = i ? R * 0.3 : R * 0.97; return [sin(a) * q, i ? H * 0.42 : 0.04, cos(a) * q, MAR.palma2]; })); // por debajo
  if (copete) m.torno([[0.26 * R ** 0.5, -0.12], [0.2 * R ** 0.5, 0.16], [0.09, 0.42], [0, 0.46]], [MAR.palma2, MAR.palma3], { y: H * 0.95, n: 10 });
}
/** Techo de palma a dos aguas con la cumbrera a lo largo de x, para una casa de `w` × `d`; vuela `a`. */
export function palmaDosAguas(m, w, d, alto, { a = 0.55, capas = 4, sem = 1, comba = 0.22, fleco = 0.36 } = {}) {
  const W = w / 2 + a * 0.9, L = d / 2 + a, H = (alto * L) / (d / 2), baja = alto - H, Y = (t) => baja + H * t - comba * sin(PI * t) * 0.5, X = (u, t) => (u * 2 - 1) * (W + 0.12 * (1 - t)), n = Math.round(w * 3.4);
  for (const s of [1, -1]) for (let k = 0; k < capas; k++) { const t0 = k / capas, t1 = min(1, (k + 1.2) / capas), en = (t, mas) => (u) => [X(u, t), Y(t) + mas, s * L * (1 - t)]; capaDePalma(m, en(t1, 0.03), en(t0, 0.02), { n, fleco: k ? fleco * 0.8 : fleco, sem: sem * 13 + k + (s > 0 ? 50 : 0), voltea: s < 0 }); }
  // Por debajo y los dos hastiales, cerrados con palma más oscura; la cumbrera amarrada.
  for (const s of [1, -1]) m.pon(...manta(2, 2, (i, j) => [X(j / 2, 0) * 0.97, Y(i / 2) - 0.07, s * L * (1 - i / 2) * 0.97, MAR.palma2], s < 0)); for (const x of [-1, 1]) for (let k = 0; k < capas; k++) { const t0 = k / capas, t1 = min(1, (k + 1.3) / capas), en = (t, f) => (u) => [x * (W - 0.16 + f), Y(t) - 0.02, (x > 0 ? 1 - u * 2 : u * 2 - 1) * L * (1 - t) * 0.96]; capaDePalma(m, en(t1, 0), en(t0, 0.05), { n: max(2, Math.round(d * 2 * (1 - t0))), fleco: 0.24, sem: sem * 17 + k, tonos: [MAR.palma2, MAR.palma, MAR.palma] }); }
  m.tubo([[-W - 0.15, alto + 0.1, 0], [0, alto + 0.02, 0], [W + 0.15, alto + 0.1, 0]], 0.17, MAR.palma2, { n: 7, tramos: 8 }); for (let i = 0; i < Math.round(w * 1.1); i++) m.cil(0.2, 0.2, 0.1, MAR.soga, { x: -W + 0.4 + (i * (2 * W - 0.8)) / (Math.round(w * 1.1) - 1 || 1), y: alto + 0.05, rz: PI / 2, n: 8 });
}
/** Un tronco lavado por el mar: `l`, los puntos; `r`, el grueso. Con sus nudos y las puntas gastadas. */
export function tronco(m, l, r = 0.12, { sem = 1, c = [MAR.tronco2, MAR.tronco3], n = 7, nudos = 2 } = {}) { const az = semilla(sem * 41 + 9), f = az() * 6; m.tubo(l, (t) => r * (0.88 + 0.12 * sin(t * 11 + f)) * (1 - 0.28 * t), (_x, y, _z, i) => (i % n < n / 2 ? c[1] : lerp(c[0], c[1], 0.45)), { n, tramos: max(3, l.length * 3) }); const k = new T.CatmullRomCurve3(l.map((p) => new T.Vector3(...p))); for (let i = 0; i < nudos; i++) { const p = k.getPoint(0.2 + az() * 0.6), a = az() * 6; m.cil(r * 0.3, r * 0.42, r * 1.3, c[0], { x: p.x + cos(a) * r * 0.6, y: p.y + r * 0.5, z: p.z + sin(a) * r * 0.6, rx: sin(a), rz: -cos(a), n: 5 }); } }
/** Una red: `en(u, v)` da el punto; `nu` × `nv` rombos. Cuesta poco: hilos de tres lados. */
export function red(m, en, nu = 6, nv = 5, { r = 0.016, c = MAR.soga2, filo = MAR.soga, gFilo = 0.032 } = {}) {
  for (const s of [1, -1]) for (let i = -nv; i <= nu + nv; i++) { const p = []; for (let k = 0; k <= nv; k++) { const u = (i + s * k) / nu; if (u > -0.001 && u < 1.001) p.push(en(min(1, max(0, u)), k / nv)); } if (p.length > 1) m.tubo(p, r, c, { n: 3, tramos: p.length - 1, tapas: false }); }
  if (filo) { const L = (f) => m.tubo(Array.from({ length: 7 }, (_, i) => f(i / 6)), gFilo, filo, { n: 4, tramos: 8, tapas: false }); L((t) => en(t, 0)); L((t) => en(t, 1)); L((t) => en(0, t)); L((t) => en(1, t)); }
}
/** Un flotador de vidrio con su malla de soga. El vidrio va en `v`, la malla que se enciende de noche. */
export function flotador(m, v, x, y, z, r = 0.3, c = '#7fded2') { v.esfera(r, c, { x, y, z, n: 14 }); m.en({ x, y, z }, () => { for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(r * 1.02, r * 0.05, 4, 16), MAR.soga2, { ry: (i * PI) / 3 }); m.pon(new T.TorusGeometry(r * 1.02, r * 0.055, 4, 16), MAR.soga2, { rx: PI / 2 }).cil(r * 0.16, r * 0.2, r * 0.22, MAR.soga, { y: r * 1.04, n: 7 }); }); }
/** Soga colgada de `a` a `b`; devuelve `n` puntos para colgar cosas. */
export function soga(m, a, b, cae = 0.5, n = 0, r = 0.03, c = MAR.soga2) { const en = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)]; m.tubo(Array.from({ length: 7 }, (_, i) => en(i / 6)), r, c, { n: 4, tramos: 10, tapas: false }); return Array.from({ length: n }, (_, i) => en((i + 1) / (n + 1))); }
/** Una placa de carey: la baldosa de seis lados del caparazón, acostada en y = 0. `R`, de centro a esquina. */
export function placaDeCarey(m, R = 0.5, alto = 0.16, [filo, orilla, medio, centro] = ['#f3dca8', MAR.carey2, MAR.carey, '#4fb3a8'], lados = 6) {
  const F = [[1, -0.3, filo], [1, 0.35, filo], [0.9, 0.6, filo], [0.84, 0.62, orilla], [0.55, 0.86, medio], [0.2, 1, centro], [0.01, 1, centro]];
  m.pon(...manta(F.length - 1, lados * 2, (i, j) => { const a = (j / (lados * 2)) * ARO, k = j % 2 ? cos(PI / lados) : 1, [r, h, c] = F[i]; return [sin(a) * R * r * k, h * alto, cos(a) * R * r * k, i > 2 && j % 4 === 0 ? lerp(c, MAR.miel, 0.35) : c]; }, true));
}
/** El caparazón de lo chico: siete placas pintadas. `n`, cortes a la redonda: 24 o 18. */
export function caparazonChico(m, R, H, C, n = 24) { m.pon(...manta(5, n, (i, j) => { const k = n / 6, p = j % k, a = ((j - p) / k + (p ? [0.13, k > 3 ? 0.5 : 0.87, 0.87][p - 1] : 0)) * (ARO / 6), t = [1, 0.95, 0.86, 0.45, 0.37, 0.001][i], b = t * 1.4, filo = i > 0 && i < 4 && !p; return [(sin(a) * R * sin(b)) / 0.985, H * cos(b) - (i ? 0 : 0.05), (cos(a) * R * 1.08 * sin(b)) / 0.985, i < 2 || filo ? C[0] : i === 2 ? C[1] : i === 3 ? C[2] : i === 4 ? C[0] : C[3]]; }, true)); }
/**
 * La tortuguita recién nacida: la misma en todo el mundo. Mira a +z, con la cabeza en alto; mide 1 de largo y la boca queda en [0, 0.52, 0.66]. `fina: false`, la de pocos cortes, para cuando salen muchas o de lejos;
 * `aletas: false`, sin sus cuatro aletas, para moverlas aparte (aletaDeTortuguita, que nace en ±0.28, 0.14, 0.2).
 */
const PIEL_T = '#5fae9d';
export function tortuguita(m, { fina = true, aletas = true } = {}) {
  const k = fina ? 1 : 0.6, q = (n) => Math.round(n * k), piel = PIEL_T;
  m.en({ y: 0.16, rx: -0.2 }, () => caparazonChico(m, 0.42, 0.3, ['#f3d9a0', '#1f5a72', '#2b7f9c', '#54b3a8'], fina ? 24 : 18)); m.esfera(0.38, MAR.cal2, { y: 0.14, sy: 0.36, n: q(12) });
  m.tubo([[0, 0.2, 0.3], [0, 0.32, 0.46], [0, 0.46, 0.52]], 0.105, piel, { n: q(8), tramos: q(4), tapas: false }).esfera(0.165, piel, { y: 0.52, z: 0.55, sz: 1.12, n: q(12) }).esfera(0.1, MAR.cal2, { y: 0.47, z: 0.64, sx: 1.05, sy: 0.6, n: fina ? 9 : 8 });
  for (const l of [-1, 1]) { m.esfera(0.042, MAR.tinta, { x: l * 0.108, y: 0.57, z: 0.655, n: q(8) }).esfera(0.014, '#ffffff', { x: l * 0.115, y: 0.585, z: 0.69, n: 5 }); if (aletas) m.en({ x: l * 0.28, y: 0.14, z: 0.2 }, () => aletaDeTortuguita(m, l, k)); if (aletas) m.esfera(1, piel, { x: l * 0.3, y: 0.1, z: -0.33, sx: 0.15, sy: 0.05, sz: 0.1, ry: l * -0.7, n: q(8) }); }
}
export const aletaDeTortuguita = (m, l, k = 1) => m.esfera(1, PIEL_T, { x: l * 0.17, y: -0.02, sx: 0.27, sy: 0.055, sz: 0.13, ry: l * 0.55, rz: l * -0.25, n: Math.round(10 * k) });
/** Vidrio de mar: un pedacito gastado. */
export const vidriecito = (m, r, c, o = {}) => m.pon(new T.IcosahedronGeometry(r, 1), c, { sy: 0.5, sx: 1.2, ...o });

export const PIEZAS = {
  abanico: () => suelta((m) => valva(m, { alto: 1 })), almejaGigante: () => suelta((m) => { m.en({ rx: -1.15, y: 0.25, z: -0.5 }, () => valva(m, { alto: 1.4, ancho: 1.42, rayos: 5, onda: 0.085, hondo: 0.36, orejas: false, n: 8, C: ['#e7cfae', MAR.cal, MAR.cal, MAR.rosa] })); }),
  caracolTorre: () => suelta((m) => caracol(m, { R: 0.5, H: 2.6 })), caracolGordo: () => suelta((m) => caracol(m, { R: 1, H: 1.5, C: [MAR.rosa, MAR.coral, MAR.cal] })), caracolaDeSoplar: () => suelta((m) => m.en({ y: 0.4 }, () => caracola(m, 1))),
  estrella: () => suelta((m) => estrella(m, 0.6)), erizo: () => suelta((m) => erizo(m, 0.8)), cuernos: () => suelta((m) => cuernos(m, 0.8)), tubos: () => suelta((m) => tubos(m, 1)), cerebro: () => suelta((m) => cerebro(m, 0.6)), abanicoDeMar: () => suelta((m) => abanicoDeMar(m, 1.2)),
  palmaRedonda: () => suelta((m) => palmaRedonda(m, 2.4, 2.4)), palmaDosAguas: () => suelta((m) => palmaDosAguas(m, 5, 4.4, 2)), tronco: () => suelta((m) => tronco(m, [[-1, 0.15, 0], [0, 0.22, 0.1], [1, 0.12, 0]], 0.16)), red: () => suelta((m) => red(m, (u, v) => [u * 2 - 1, 1.4 - v * 1.2 - 0.2 * sin(PI * u), 0.1 * sin(v * 5)], 8, 6)),
  tortuguita: () => suelta((m) => tortuguita(m)), tortuguitaLigera: () => suelta((m) => tortuguita(m, { fina: false })),
  flotador: () => suelta((m) => flotador(m, m, 0, 0.4, 0, 0.4)), placaDeCarey: () => suelta((m) => placaDeCarey(m, 0.8, 0.3)),
};
