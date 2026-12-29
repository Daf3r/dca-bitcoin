// Las fiestas medianas de la tortuga, segunda mitad: circo, cine, mercado, fogata y piscuchas; y lo que se lleva en la mano en las nueve.
// En metros, con el piso en y = 0 y el frente hacia +z; lo de la mano, en medidas de oso (100 = su altura).
import { ARO, abs, arma, boya, cos, CREMA, enCapa, floor, halos, hypot, mallaDeTela, manta, MAR, max, mezcla, min, Modelo, PI, semilla, sin, T } from './fiestas-comun.js';
import { caracola, red, soga, tronco, vidriecito } from './mar.js';
import { fuego } from './enseres-ano.js';
import { U } from './materiales.js';
import { lancha } from './pueblo-agua.js';
import { conchita } from './pueblo-plaza.js';
import { floresEnConcha } from './fiestas-comun.js';
import { puestoVolteado } from './dia-cosas.js';
import { arcoDeBoda, arcoDePalma, canastoDeFlores, cruzDePalo, fruta, lanchaDeNovios, PAPEL, pasillo, pastelDeTortuga, palmaEnsartada, pinataDeConcha } from './medianas-piezas.js';

// ── El circo ──
/** Las velas de la carpa: doce paños de lancha cosidos, cada uno con sus costuras y algún remiendo. Medidas de la app: R 4.5, alero 2.7, punta 7.3. La app la estira al subirla. */
export function velasDeCarpa({ R = 4.5, alero = 2.7, punta = 7.3 } = {}) {
  const m = new Modelo(), v = new Modelo(), hal = [], N = 12, C = [MAR.cal, MAR.coral, MAR.cal, MAR.poza], frente = (a) => abs(((a + PI) % ARO) - PI);
  const dos = (nf, nc, f) => m.pon(...manta(nf, nc, f)).pon(...manta(nf, nc, (i, j) => { const p = f(i, j); return [p[0] * 0.988, p[1] - 0.03, p[2] * 0.988, p[3]]; }, true));
  for (let g = 0; g < N; g++) {
    const a0 = (g / N) * ARO, a1 = ((g + 1) / N) * ARO, med = (a0 + a1) / 2, c = C[g % 4];
    dos(9, 6, (i, j) => { const u = j / 6, t = i / 9, a = mezcla(a0, a1, u), r = mezcla(0.26, R, t), h = 0.2 * sin(PI * u) * sin(PI * min(1, t * 1.05)); return [sin(a) * r, alero + (punta - alero) * (1 - t) ** 1.5 - h, cos(a) * r, i === 3 || i === 6 ? new T.Color(c).multiplyScalar(0.9).getStyle() : c]; });
    // La costura de soga y, en el alero, la vela que cuelga en pico, con su boya.
    m.tubo(Array.from({ length: 8 }, (_, i) => { const t = i / 7, r = mezcla(0.26, R, t); return [sin(a0) * r, alero + (punta - alero) * (1 - t) ** 1.5 + 0.03, cos(a0) * r]; }), 0.045, MAR.soga, { n: 5, tramos: 12, tapas: false });
    dos(3, 8, (i, j) => { const u = j / 8, a = mezcla(a0, a1, u), r = R + 0.03 + 0.1 * (i / 3); return [sin(a) * r, alero + 0.03 - (i / 3) * (0.12 + 0.52 * sin(PI * u)), cos(a) * r, i === 3 ? MAR.miel : C[(g + 1) % 4]]; }); boya(m, sin(med) * (R + 0.15), alero - 0.74, cos(med) * (R + 0.15), 0.14, g % 2 ? MAR.coral : MAR.miel, CREMA, 9);
    // La pared: red por delante de una tela, abierta al frente.
    if (frente(med) > 0.62) { dos(3, 6, (i, j) => { const a = mezcla(a0, a1, j / 6), r = R - 0.14 + 0.05 * sin((j / 6) * PI * 4) * (i / 3); return [sin(a) * r, mezcla(alero, -0.32, i / 3), cos(a) * r, C[g % 4] === MAR.cal ? '#f4e3c4' : C[g % 4]]; }); }
    v.esfera(0.12, [MAR.miel, '#ff9d8c', '#8fe0d0'][g % 3], { x: sin(a0) * (R + 0.14), y: alero + 0.1, z: cos(a0) * (R + 0.14), n: 8 }); hal.push([sin(a0) * (R + 0.14), alero + 0.1, cos(a0) * (R + 0.14), 0.95]);
  }
  // Un remiendo a puntadas, a la vista.
  for (const [a, t, c] of [[0.27, 0.72, MAR.poza], [-0.8, 0.6, MAR.miel], [1.3, 0.7, MAR.coral]]) { const r = mezcla(0.26, R, t), y = alero + (punta - alero) * (1 - t) ** 1.5; m.en({ x: sin(a) * r, y: y + 0.02, z: cos(a) * r, ry: a, rx: -0.62 }, () => { m.bloque(0.62, 0.56, 0.05, c, { r: 0.02, rz: 0.12 }); for (let i = 0; i < 8; i++) m.bloque(0.04, 0.12, 0.07, CREMA, { x: (i % 4 - 1.5) * 0.17, y: i < 4 ? 0.28 : -0.28, r: 0.01 }); }); }
  // Las cortinas de la entrada: red recogida con un cabo.
  for (const s of [-1, 1]) dos(8, 8, (i, j) => { const v1 = i / 8, u = j / 8, ancho = mezcla(1.75, 0.34, sin(PI * min(1, v1 * 1.35) * 0.5) ** 1.5) * (v1 > 0.72 ? 1 + (v1 - 0.72) * 1.4 : 1), a = 0.5 - (u * ancho) / R, r = R - 0.02 + 0.06 * sin(u * PI * 5); return [s * sin(a) * r, mezcla(alero - 0.05, 0, v1), cos(a) * r, i === 6 ? MAR.miel : MAR.carey]; });
  const o = new T.Mesh(m.geometria(), arma(new Modelo().caja(0.1, 0.1, 0.1, '#fff')).children[0].material); o.castShadow = o.receiveShadow = true; const G = arma(null, v); G.add(halos(hal, '#ffb45a', 0.42)); o.add(...G.children.slice()); return o;
}
/** Lo que no sube con la carpa: el mástil con su canasta de vigía, los vientos con anclas y la pista de arena con conchas y boyas. `P`: dónde queda la pista, contada desde el mástil; `suelo(x, z)`. */
export function armazonDeVela({ mastil = 8.3, R = 4.5, alero = 2.7, P = [0, 8.6], RP = 3.7, yp = 0.05, suelo = () => 0 } = {}) {
  const m = new Modelo(), v = new Modelo(), hal = [], t = new Modelo();
  m.cil(0.13, 0.18, mastil + 0.6, MAR.tronco3, { y: mastil / 2 - 0.1, n: 11 }); m.torno([[0, 0], [0.3, 0], [0.42, 0.38], [0.36, 0.38], [0, 0.1]], (_x, y) => (floor(y * 14) % 2 ? MAR.palma : MAR.palma3), { y: mastil - 0.62, n: 16 }); boya(m, 0, mastil + 0.3, 0, 0.2, MAR.coral, CREMA, 12);
  t.hueso = 0.3; t.pon(...manta(1, 5, (i, j) => { const u = j / 5; return [0.1 + u * 1.7, mastil + 0.12 - (i ? 0.84 - 0.42 * u : 0.42 * u), 0.05 * sin(u * 5), u > 0.42 && u < 0.62 ? CREMA : MAR.coral]; })); t.hueso = 0;
  // Los vientos: soga y ancla.
  for (let i = 0; i < 8; i++) { const a = 0.39 + (i / 8) * ARO; if (cos(a) > 0.8) continue; const x = sin(a) * (R + 1.55), z = cos(a) * (R + 1.55), y = suelo(x, z); m.tubo([[x, y + 0.5, z], [sin(a) * R, alero, cos(a) * R]], 0.028, MAR.soga, { n: 4, tramos: 1, tapas: false }); ancla(m, x, y, z, a, 0.62); }
  const pi = new Modelo();
  // La pista.
  const [px, pz] = P; pi.pon(...manta(6, 36, (i, j) => { const a = (j / 36) * ARO, r = [0.01, 0.8, 1.6, 2.4, 3.2, RP, RP + 0.16][i]; return [px + sin(a) * r, i === 6 ? yp - 0.3 : yp + 0.012 * sin(a * 5 + i), pz + cos(a) * r, i % 2 ? '#f4deb0' : '#e9cb94']; }));
  // La espiral de cantos de la plaza, en chico: se sabe de quién es el circo.
  for (let i = 0; i < 46; i++) { const q = i / 46, a = q * ARO * 2.1, r = 0.5 + q * 2.5; pi.esfera(0.085, [MAR.coral, MAR.cal, MAR.poza][i % 3], { x: px + sin(a) * r, y: yp + 0.03, z: pz + cos(a) * r, sy: 0.5, n: 6, m: 4 }); }
  for (let i = 0; i < 22; i++) { const a = ((i + 0.5) / 22) * ARO, x = px + sin(a) * RP, z = pz + cos(a) * RP; if (i % 2) boya(pi, x, yp + 0.2, z, 0.24, [MAR.coral, MAR.miel, MAR.poza][(i >> 1) % 3], CREMA, 10); else pi.pon(...conchita([MAR.cal, MAR.rosa2, MAR.miel][(i >> 1) % 3]), { x, y: yp - 0.02, z, ry: a, rx: -0.2, s: 0.52 }); }
  // Dos remos clavados sostienen la sarta de luces que baja del mástil.
  for (const s of [-1, 1]) { const x = px + s * 7.6, z = 3.0, y = suelo(x, z); m.cil(0.07, 0.09, 4.4, '#c98a4c', { x, y: y + 2.1, z, n: 8 }).esfera(1, MAR.coral, { x, y: y + 4.8, z, sx: 0.24, sy: 0.72, sz: 0.07, n: 12 }).esfera(1, CREMA, { x, y: y + 4.75, z, sx: 0.15, sy: 0.16, sz: 0.08, n: 10 }); m.pon(new T.IcosahedronGeometry(0.4, 1), '#e2b9a0', { x, y: y + 0.12, z, sy: 0.6 });
    const l = soga(m, [s * 0.1, mastil - 0.5, 0.12], [x, y + 4.15, z], 0.5, 11, 0.026); l.forEach(([a, b, c], i) => { v.esfera(0.13, [MAR.miel, '#ff9d8c', '#8fe0d0', '#fff0c0'][i % 4], { x: a, y: b - 0.14, z: c, sy: 1.2, n: 8 }); hal.push([a, b - 0.14, c, 0.95]); }); }
  const G = arma(m, v), pista = arma(pi); pista.children[0].castShadow = false; G.add(pista, mallaDeTela(t), halos(hal, '#ffb45a', 0.42)); return G;
}
/** Un ancla parada en la arena, con su argolla. */
export function ancla(m, x, y, z, ry, s = 0.7, c = '#4b6472') { m.en({ x, y, z, ry, s }, () => { m.cil(0.06, 0.07, 1.3, c, { y: 0.55, n: 7 }).pon(new T.TorusGeometry(0.15, 0.045, 5, 12), c, { y: 1.3 }).bloque(0.7, 0.09, 0.09, c, { y: 0.98, r: 0.03 }); m.tubo([[-0.62, 0.34, 0], [-0.4, 0.02, 0], [0, -0.1, 0], [0.4, 0.02, 0], [0.62, 0.34, 0]], 0.075, c, { n: 6, tramos: 12 }); for (const l of [-1, 1]) m.pon(new T.ConeGeometry(0.15, 0.3, 4), c, { x: l * 0.64, y: 0.42, rz: l * -0.35, sz: 0.5 }); m.esfera(0.3, '#e0bd82', { y: -0.05, sy: 0.35, n: 9 }); }); }
/** El rótulo: una tabla lavada entre dos conchas, con la palabra pintada. */
export function tablaCirco() {
  const m = new Modelo(); for (let i = 0; i < 3; i++) m.bloque(2.9 - (i % 2) * 0.16, 0.3, 0.12, [MAR.carey2, MAR.carey, MAR.carey2][i], { y: (1 - i) * 0.3, r: 0.04 }); for (const s of [-1, 1]) m.pon(...conchita(MAR.coral), { x: s * 1.72, y: -0.4, z: 0.04, s: 0.8, rz: -s * 0.3 }); const L = 'CIRCO', w = 0.46; // las letras, de soga gruesa
  const T1 = { C: [[[0.17, 0.2], [0.02, 0.29], [-0.15, 0.2], [-0.2, 0], [-0.15, -0.2], [0.02, -0.29], [0.17, -0.2]]], I: [[[0, 0.28], [0, 0], [0, -0.28]]], R: [[[-0.16, -0.28], [-0.16, 0], [-0.16, 0.28]], [[-0.16, 0.27], [0.08, 0.25], [0.16, 0.13], [0.07, 0.01], [-0.14, 0]], [[-0.02, 0], [0.08, -0.14], [0.17, -0.28]]], O: [[[0, 0.29], [-0.17, 0.2], [-0.21, 0], [-0.17, -0.2], [0, -0.29], [0.17, -0.2], [0.21, 0], [0.17, 0.2], [0, 0.29]]] };
  [...L].forEach((q, i) => T1[q].forEach((l) => m.tubo(l.map(([x, y]) => [(i - 2) * w + x, y, 0.12]), 0.075, i % 2 ? MAR.miel : MAR.cal, { n: 6, tramos: l.length * 3 }))); return enCapa(arma(m));
}
/** El aro: caña doblada, forrada de tela y soga. Con `conRed`, la red adentro. Acostado en el plano xz, como el de la app. */
export const aro = (r = 1.02, conRed = false, c = [MAR.coral, CREMA]) => { const m = new Modelo(); m.pon(new T.TorusGeometry(r, 0.06, 7, 44).rotateX(PI / 2), (x, _y, z) => (floor(((Math.atan2(x, z) + PI) / ARO) * 16) % 2 ? c[0] : c[1])); if (conRed) red(m, (u, v) => { const x = (u * 2 - 1) * r, z = (v * 2 - 1) * r, k = max(abs(x), abs(z)) / (hypot(x, z) || 1); return [x * k * 0.97, -0.02, z * k * 0.97]; }, 8, 8, { r: 0.016, filo: null }); return enCapa(arma(m)); };
/** El aro de pie, con su red, en dos remos cruzados: para que se vea desde la entrada. 3 × 3.6 m. */
export function aroDeRed() { const m = new Modelo(), r = 1.25, Y = 1.75; m.pon(new T.TorusGeometry(r, 0.09, 8, 48), (x, y) => (floor(((Math.atan2(x, y) + PI) / ARO) * 18) % 2 ? MAR.coral : CREMA), { y: Y }); for (const s of [-1, 1]) { tronco(m, [[s * 1.75, 0, 0.1], [s * 1.45, 1.4, 0], [s * 1.16, 2.7, -0.05]], 0.09, { n: 7, nudos: 0, sem: s + 5 }); m.pon(new T.TorusGeometry(0.12, 0.04, 5, 10), MAR.soga, { x: s * 1.27, y: 2.0, rx: PI / 2 }).pon(new T.IcosahedronGeometry(0.3, 1), '#e2b9a0', { x: s * 1.75, y: 0.1, z: 0.1, sy: 0.65 }); } for (let i = 0; i < 11; i++) { const a = (i / 11) * ARO; m.pon(...conchita(PAPEL[i % 5]), { x: sin(a) * (r + 0.12), y: Y + cos(a) * (r + 0.12), z: 0.05, rz: -a, s: 0.2 }); }
  // La red cuelga del aro hacia atrás, como manga: por ahí se pasa.
  red(m, (u, v) => { const a = u * ARO, k = r * (1 - 0.32 * v); return [sin(a) * k, Y + cos(a) * k, -0.05 - v * 0.8]; }, 20, 4, { r: 0.018, c: '#3fae9f', gFilo: 0.03, filo: MAR.soga }); return enCapa(arma(m)); }
/** La boya de equilibrio: de gajos, con franja. Radio 0.62, como la pelota de la app. */
/** Tres cocos en el aire, en el arco del malabar: `f`, en qué va la vuelta. En la app se mueven solos; aquí es un instante. */
export const cocosEnElAire = (l, r = 0.27) => { const m = new Modelo(); l.forEach(([x, y, z], i) => m.esfera(r, i % 2 ? ['#4f8f3e', '#8fc452'] : ['#5f3f28', '#a5764a'], { x, y, z, sy: 1.08, n: 12 }).cil(r * 0.12, r * 0.2, r * 0.16, '#a98a55', { x, y: y + r * 1.1, z, n: 6 })); return enCapa(arma(m)); };
export const boyaGigante = (R = 0.62) => { const m = new Modelo(); m.esfera(R, (x, y, z) => (abs(y) < R * 0.2 ? CREMA : floor(((Math.atan2(x, z) + PI) / ARO) * 8) % 2 ? MAR.coral : MAR.miel), { n: 32, m: 22 }); return enCapa(arma(m)); };
/** La tarima: medio barril de la pesca, con sus aros y conchas pintadas. 2.5 × 0.64 m. */
export const barril = () => { const m = new Modelo(); m.torno([[0, 0], [1.12, 0], [1.24, 0.3], [1.16, 0.62], [0, 0.64]], (x, y, z) => (y > 0.6 ? '#d8c09c' : floor(((Math.atan2(x, z) + PI) / ARO) * 22) % 2 ? MAR.tronco3 : MAR.tronco), { n: 44 }); for (const [y, r] of [[0.1, 1.17], [0.52, 1.2]]) m.pon(new T.TorusGeometry(r, 0.045, 5, 40), MAR.miel, { y, rx: PI / 2 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * ARO; m.pon(...conchita(PAPEL[i % 5]), { x: sin(a) * 1.24, y: 0.18, z: cos(a) * 1.24, ry: a, s: 0.28 }); } return enCapa(arma(m)); };

// ── El cine ──
export const CINE = { W: 7.6, H: 4.3, ABAJO: 2.5 };
/** La pantalla: la vela mayor de una lancha varada, tensa entre su mástil y un tronco. Devuelve el grupo sin lo que se proyecta. 9.6 × 7.6 × 2.4 m; la tela, en el mismo sitio que la sábana de la app. */
export function velaDeCine(m = new Modelo()) {
  const { W, H, ABAJO } = CINE, X = W / 2 + 0.36, alto = ABAJO + H + 0.4; for (const x of [-2.6, 2.6]) tronco(m, [[x, 0.17, -1.6], [x + 0.03, 0.19, -0.6], [x, 0.17, 0.5]], 0.18, { n: 8, nudos: 0, sem: 4 + x });
  m.en({ y: 1.3, z: -0.62 }, () => { lancha(m, { L: 4.5, A: 1.0, H: 0.95, C: [MAR.carey, MAR.cal, MAR.coral], lados: 28 }); for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) m.pon(...conchita([MAR.coral, MAR.miel, MAR.cal][abs(x * 10) % 3]), { x, y: -0.52, z: 0.92 - abs(x) * 0.04, rx: 0.5, s: 0.32 }); });
  for (const s of [-1, 1]) { tronco(m, [[s * X, 0.9, -0.5], [s * X, 3.4, -0.14], [s * (X + 0.02), alto + 0.42, 0]], 0.13, { n: 8, nudos: 1, sem: s + 8 }); boya(m, s * (X + 0.02), alto + 0.55, 0, 0.17, MAR.coral, CREMA, 11); m.tubo([[s * X, alto + 0.2, 0], [s * (X + 1.3), 0.1, 0.6]], 0.026, MAR.soga, { n: 4, tramos: 1, tapas: false }); ancla(m, s * (X + 1.35), 0.02, 0.62, s * 0.5, 0.6); }
  tronco(m, [[-X - 0.35, alto, 0.02], [0, alto + 0.07, 0.03], [X + 0.35, alto, 0.02]], 0.1, { n: 8, nudos: 0, sem: 3 }); tronco(m, [[-X - 0.2, ABAJO - 0.2, 0.0], [X + 0.2, ABAJO - 0.2, 0.0]], 0.085, { n: 7, nudos: 0, sem: 9 });
  // La vela: lona con su dobladillo, ojales y puntadas de soga.
  m.pon(...manta(6, 14, (i, j) => { const u = j / 14, v = i / 6, k = 0.07 * sin(PI * u) * sin(PI * v); return [(u - 0.5) * (W + 0.36), ABAJO + H + 0.18 - v * (H + 0.36), -0.08 - k, '#fff3dc']; })).pon(...manta(6, 14, (i, j) => { const u = j / 14, v = i / 6; return [(u - 0.5) * (W + 0.36), ABAJO + H + 0.18 - v * (H + 0.36), -0.13, j % 4 ? '#efdcb8' : '#dcc294']; }, true));
  for (let i = 0; i < 12; i++) { const x = (i / 11 - 0.5) * (W + 0.16); m.tubo([[x, ABAJO + H + 0.1, -0.02], [x + 0.1, alto + 0.12, 0.12], [x + 0.16, alto - 0.02, -0.1]], 0.022, MAR.soga, { n: 4, tramos: 4 }); m.tubo([[x, ABAJO - 0.1, -0.02], [x + 0.08, ABAJO - 0.3, 0.1]], 0.022, MAR.soga, { n: 4, tramos: 2 }); } for (let i = 0; i < 7; i++) for (const s of [-1, 1]) m.tubo([[s * (W / 2 + 0.1), ABAJO + 0.1 + (i / 6) * (H - 0.2), -0.02], [s * X, ABAJO + 0.16 + (i / 6) * (H - 0.2), 0.1]], 0.022, MAR.soga, { n: 4, tramos: 1 });
  return m;
}
/** Lo que se ve si no hay libro: sombras de recortes de cartón, con luna, olas y una tortuga. No es ninguna película. Plano en z = 0, del (−W/2, 0) al (W/2, H). */
export function sombrasDelMar() {
  const { W, H } = CINE, g = new T.PlaneGeometry(W, H).translate(0, H / 2, 0), m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...U }, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 q; uniform float uTiempo, uNoche;
      float el(vec2 p, vec2 c, vec2 r, float a){ p -= c; float s = sin(a), k = cos(a); p = vec2(p.x*k + p.y*s, -p.x*s + p.y*k)/r; return (length(p) - 1.)*min(r.x, r.y); }
      void main(){ vec2 p = q; float vi = length((p - vec2(0., ${(H / 2).toFixed(2)}))/vec2(4.6, 3.1)); vec3 c = mix(vec3(.93,.76,.47), vec3(.72,.40,.20), smoothstep(.1, 1.15, vi)); float s = 1.;
        float lu = length(p - vec2(1.9, 3.05)) - .56; c = mix(vec3(1.,.95,.78), c, smoothstep(-.02, .04, lu)); c += vec3(.12,.09,.04)*exp(-max(lu, 0.)*2.2);
        vec2 t = p - vec2(-.75 + .12*sin(uTiempo*.35), 2.05 + .07*sin(uTiempo*1.1)); t = vec2(t.x*.985 + t.y*.17, -t.x*.17 + t.y*.985); float al = .16*sin(uTiempo*1.4);
        float d = el(t, vec2(0.), vec2(1.02, .58), 0.); d = max(d, -(t.y + .30)); d = min(d, el(t, vec2(1.32, .16), vec2(.32, .24), .1)); d = min(d, el(t, vec2(1.02, .02), vec2(.32, .15), .25)); d = min(d, el(t, vec2(.45, -.62 - al*.3), vec2(.24, .66), .62 + al)); d = min(d, el(t, vec2(-.86, -.40), vec2(.16, .40), -.72 - al)); d = min(d, el(t, vec2(-1.10, -.12), vec2(.22, .08), .3));
        float j = min(abs(length(t/vec2(1.02,.58)) - .60)*.55, abs(fract(atan(t.y, t.x*.57)*.9549) - .5)*.55 + step(length(t/vec2(1.02,.58)), .60)); float pl = smoothstep(.012, .028, j) ; vec3 so = vec3(.16,.075,.085); vec3 ct = mix(vec3(.70,.40,.21), so, mix(1., pl, step(d, -.07)*step(-.22, t.y))); c = mix(ct, c, smoothstep(-.012, .022, d));
        float o = el(t, vec2(1.42, .22), vec2(.035), 0.); c = mix(vec3(1.,.9,.7), c, smoothstep(-.01, .012, o));
        float o1 = .74 + .12*sin(p.x*2.1 + uTiempo*.7) + .05*sin(p.x*5.3 - uTiempo*.4), o2 = .40 + .11*sin(p.x*1.7 - uTiempo*.6 + 1.); c = mix(vec3(.38,.19,.14), c, smoothstep(o1 - .015, o1 + .02, p.y)); c = mix(so, c, smoothstep(o2 - .015, o2 + .02, p.y));
        c *= mix(.86, 1.02, uNoche)*(.985 + .015*sin(uTiempo*17.)); gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` })); return m;
}
export function pantallaDeVela() { const G = arma(velaDeCine()), d = sombrasDelMar(); d.position.set(0, CINE.ABAJO, 0.02); G.add(d, halos([[0, CINE.ABAJO + CINE.H / 2, 0.8, 8.5]], '#ffc88a', 0.07)); return enCapa(G); }
/** El cuerpo del proyector: un barrilito sobre tres palos, con lente de botella y una caracola que hace de bocina. El lente, a la misma altura que el de la app (1.70). */
export function cuerpoDeLinterna(m) {
  for (const a of [PI / 2, PI * 1.17, PI * 1.83]) tronco(m, [[cos(a) * 0.62, 0, sin(a) * 0.62], [cos(a) * 0.34, 0.55, sin(a) * 0.34], [cos(a) * 0.12, 1.06, sin(a) * 0.12]], 0.085, { n: 7, nudos: 0, sem: 3 + a }); m.cil(0.32, 0.32, 0.1, MAR.tronco2, { y: 1.04, n: 16 });
  m.en({ y: 1.52, rx: PI / 2 }, () => m.torno([[0, -0.5], [0.34, -0.5], [0.42, -0.2], [0.42, 0.2], [0.34, 0.5], [0, 0.5]], (x, _y, z) => (floor(((Math.atan2(x, z) + PI) / ARO) * 14) % 2 ? MAR.poza : MAR.poza2), { n: 28 }).pon(new T.TorusGeometry(0.4, 0.035, 5, 24), MAR.miel, { y: 0.32, rx: PI / 2 }).pon(new T.TorusGeometry(0.4, 0.035, 5, 24), MAR.miel, { y: -0.32, rx: PI / 2 }));
  m.cil(0.16, 0.21, 0.32, '#3f5560', { y: 1.7, z: 0.62, rx: PI / 2, n: 18 }).cil(0.2, 0.2, 0.07, MAR.miel, { y: 1.7, z: 0.76, rx: PI / 2, n: 18 }).cil(0.14, 0.14, 0.02, '#fff3c4', { y: 1.7, z: 0.8, rx: PI / 2, n: 16 }); m.bloque(0.08, 0.5, 0.1, MAR.tronco2, { y: 2.16, z: -0.3, r: 0.03 }).bloque(0.08, 0.42, 0.1, MAR.tronco2, { y: 2.1, z: 0.32, r: 0.03 });
  m.en({ x: -0.52, y: 1.62, z: 0.1, ry: 0.5 }, () => caracola(m, 0.8));
}
/** El proyector entero, para la lámina: el cuerpo, sus dos carretes, la manivela y el haz que llega a la pantalla. `P` y `S`: dónde está él y dónde la vela, [x, z]. En la app el haz y los carretes son los suyos. */
export function linternaDeCine(P = [-28.2, 102.9], S = [-33.2, 98.9]) {
  const m = new Modelo(); cuerpoDeLinterna(m); for (const [y, z] of [[2.5, -0.32], [2.38, 0.52]]) { for (const x of [-0.07, 0.07]) { m.pon(new T.TorusGeometry(0.4, 0.035, 6, 28), '#e8dcc2', { x, y, z, ry: PI / 2 }); for (let i = 0; i < 5; i++) m.bloque(0.025, 0.34, 0.1, '#e8dcc2', { x, y: y + cos(i * 1.2566) * 0.24, z: z + sin(i * 1.2566) * 0.24, rx: i * 1.2566, r: 0.02 }); } m.cil(0.3, 0.3, 0.1, '#4a3a3a', { y, z, rz: PI / 2, n: 20 }).cil(0.05, 0.05, 0.26, MAR.miel, { y, z, rz: PI / 2, n: 8 }); }
  m.cil(0.045, 0.045, 0.16, MAR.miel, { y: 1.52, z: -0.57, rx: PI / 2, n: 8 }).tubo([[0, 1.52, -0.65], [0.2, 1.52, -0.65]], 0.035, MAR.miel, { n: 6, tramos: 1 }).cil(0.045, 0.045, 0.24, MAR.tronco2, { x: 0.2, y: 1.52, z: -0.76, rx: PI / 2, n: 9 });
  const { W, H, ABAJO } = CINE, r = Math.atan2(S[0] - P[0], S[1] - P[1]), c = cos(r), s = sin(r), E = [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([x, y]) => { const X = S[0] + (x * W) / 2 - P[0], Z = S[1] - P[1]; return [X * c - Z * s, ABAJO + y * H, X * s + Z * c - 0.12]; }), O = [0, 1.7, 0.8], p = [], u = []; E.forEach((a, i) => { p.push(...O, ...a, ...E[(i + 1) % 4]); u.push(0, 1, 1); });
  const haz = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)).setAttribute('u', new T.BufferAttribute(new Float32Array(u), 1)), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { ...U }, vertexShader: 'attribute float u; varying float vU; void main(){ vU = u; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: 'varying float vU; void main(){ gl_FragColor = vec4(1., .90, .66, .15*pow(1. - vU, 1.6) + .012); }' })); haz.renderOrder = 21;
  const G = arma(m); G.add(haz, halos([[0, 1.7, 0.95, 1.1]], '#ffe6a8', 0.6)); G.rotation.y = r; const Q = new T.Group(); Q.add(G); return enCapa(Q);
}
/** Un petate con dos cojines de vela: para quien se sienta a ver. */
export const petateDeCine = (a = MAR.palma3, b = MAR.poza) => { const m = new Modelo(); m.bloque(2.5, 0.07, 1.6, a, { y: 0.035, r: 0.02 }); for (let i = 0; i < 6; i++) m.bloque(0.09, 0.075, 1.62, i % 2 ? b : MAR.cal, { x: -1.1 + i * 0.44, y: 0.037, r: 0.01 }); return enCapa(arma(m)); };

// ── El mercado ──
/** El toldo de vela para una lancha volteada: atrás dos troncos, adelante dos remos. Su orilla queda a 4.5 m, sobre los sombreros. 4.7 × 5.6 × 3.3 m. */
export function toldoDeVela(a = MAR.coral, b = MAR.cal, ondas = MAR.miel) {
  const m = new Modelo(), W = 4.3, zA = -1.75, zB = 1.05, yA = 5.35, yB = 4.85; for (const s of [-1, 1]) { tronco(m, [[s * 2.05, 0, zA], [s * 2.08, 2.4, zA], [s * 2.05, yA + 0.1, zA]], 0.11, { n: 7, nudos: 1, sem: s + 3 }); m.cil(0.065, 0.075, 4.75, '#c98a4c', { x: s * 2.12, y: 2.45, z: zB, n: 7 }).esfera(1, ondas, { x: s * 2.12, y: 5.1, z: zB, sx: 0.17, sy: 0.42, sz: 0.06, n: 10 }); for (const z of [zA, zB]) m.pon(new T.IcosahedronGeometry(0.27, 1), '#e2b9a0', { x: s * 2.08, y: 0.08, z, sy: 0.6 }); }
  const P = (u, v) => [(u - 0.5) * W, mezcla(yA, yB, v) - 0.26 * sin(PI * v) - 0.1 * sin(PI * u) * v, mezcla(zA, zB, v)], N = 8; for (const d of [0, 1]) for (let k = 0; k < N; k++) m.pon(...manta(4, 2, (i, j) => { const p = P((k + j / 2) / N, i / 4); return [p[0], p[1] - d * 0.035, p[2], k % 2 ? a : b]; }, d > 0));
  for (let k = 0; k < N; k++) for (const d of [0, 1]) m.pon(...manta(2, 4, (i, j) => { const u = (k + j / 4) / N, p = P(u, 1); return [p[0], p[1] - (i / 2) * (0.1 + 0.26 * sin(PI * (j / 4))), p[2] + 0.03 * i - d * 0.02, i === 2 ? ondas : k % 2 ? b : a]; }, d > 0)); m.tubo([P(0, 1), P(0.5, 1), P(1, 1)], 0.04, MAR.soga, { n: 5, tramos: 10 }); m.cil(0.06, 0.06, W + 0.3, MAR.tronco3, { y: yA, z: zA, rz: PI / 2, n: 7 });
  // De la orilla cuelgan boyas y conchas, a los lados: al centro no, que ahí está quien vende.
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const p = P(0.5 + s * (0.47 - i * 0.075), 1); m.cil(0.013, 0.013, 0.5 + i * 0.16, MAR.soga, { x: p[0], y: p[1] - 0.25 - i * 0.08, z: p[2] + 0.02, n: 4 }); if (i) m.pon(...conchita(MAR.coral), { x: p[0], y: p[1] - 0.62, z: p[2] + 0.02, rz: PI, s: 0.2 }); else boya(m, p[0], p[1] - 0.62, p[2] + 0.02, 0.14, ondas, CREMA, 9); }
  return enCapa(arma(m));
}
/** El puesto del vidriero: su lancha volteada con frascos, móviles y conchas de la playa. Mide lo mismo que los otros dos. */
export function puestoDeVidrio() {
  const m = new Modelo(), v = new Modelo(), C = ['#3fd0a4', '#7fd8e6', '#f7836b', '#ffd36a', '#b9a1ec', '#4f97dc']; m.en({ y: 0.06, rx: PI }, () => lancha(m, { L: 1.86, A: 0.76, H: 0.86, C: ['#a77be0', MAR.cal, MAR.poza], bancas: false, lados: 20 })); m.bloque(3.2, 0.1, 0.12, MAR.poza, { y: 0.93, r: 0.03 }); for (let i = 0; i < 3; i++) m.bloque(3.3 - (i % 2) * 0.12, 0.1, 0.36, [MAR.tronco2, '#8a6e52', MAR.tronco][i], { y: 1.02, z: (i - 1) * 0.385, r: 0.03 });
  for (let i = 0; i < 9; i++) m.pon(...manta(3, 4, (k, j) => { const u = j / 4, x = -1.62 + (i + u) * 0.36; return [x, 1.06 - (k / 3) * (0.26 + 0.12 * sin(PI * u)), 0.6 + 0.03 * k, i % 2 ? MAR.cal : '#a77be0']; })); for (let i = -1; i <= 1; i++) m.pon(...conchita([MAR.miel, MAR.cal, MAR.coral][i + 1]), { x: i * 0.52, y: 0.34, z: 0.72, rx: -0.42, s: 0.32 });
  // Tres frascos llenos, una batea con vidrio suelto y conchas en fila.
  [[-1.3, -0.12, 0.2, 0.5], [-0.82, -0.2, 0.17, 0.62], [-0.42, -0.08, 0.19, 0.42]].forEach(([x, z, r, h], q) => { v.cil(r, r, h, ['#bfeee6', '#d6ecf8', '#ffe3d6'][q], { x, y: 1.07 + h / 2, z, n: 12 }); m.cil(r * 1.08, r * 1.08, 0.08, MAR.tronco2, { x, y: 1.1 + h, z, n: 12 }); for (let i = 0; i < 9; i++) { const a = i * 2.4; vidriecito(m, 0.07, C[(i + q * 2) % 6], { x: x + cos(a) * r * 0.975, y: 1.15 + (i / 9) * h * 0.78, z: z + sin(a) * r * 0.975, sx: 0.95, sy: 0.85, sz: 0.32, ry: PI / 2 - a }); } });
  m.torno([[0, 0], [0.42, 0.02], [0.56, 0.16], [0.5, 0.17], [0, 0.07]], [MAR.palma, MAR.palma3], { x: 0.42, y: 1.07, z: 0.08, n: 18 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.085 * Math.sqrt(i); vidriecito(m, 0.085, C[i % 6], { x: 0.42 + cos(a) * r, y: 1.24 - r * 0.1, z: 0.08 + sin(a) * r, ry: i, rz: i * 0.3 }); }
  for (const [x, z, c, s] of [[1.18, -0.16, MAR.coral, 0.36], [1.46, 0.12, MAR.rosa2, 0.28], [1.02, 0.28, MAR.miel, 0.26]]) m.pon(...conchita(c), { x, y: 1.08, z, rx: -0.35, s });
  return enCapa(arma(m, v));
}

// ── La fogata ──
/** El fuego de madera de mar: la sal le pinta de turquesa la base. */
export function fuegoDeMar(x, y, z, k) { const f = fuego(x, y, z, k); f.material.fragmentShader = f.material.fragmentShader.replace('gl_FragColor = vec4(k, a*.95)', 'k = mix(mix(vec3(.08,.62,.78), vec3(.55,1.,.90), b), k, smoothstep(.10, .80, p.y + .10*sin(p.x*17. + uTiempo*3.))); gl_FragColor = vec4(k, a*.95)'); return f; }
/** La hoguera: un hoyo en la arena, rueda de piedra de coral y conchas, y madera de mar parada en punta. Radio 1.4, como la de la app. */
export function hogueraDeMar() {
  const m = new Modelo(), v = new Modelo(), az = semilla(12); m.torno([[0, 0.05], [0.95, 0.04], [1.3, 0.09], [1.75, 0.0], [1.76, -0.1]], (x, _y, z) => (hypot(x, z) < 1 ? '#5b4638' : '#e3c28c'), { n: 32 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * ARO, r = 0.21 + az() * 0.07; if (i % 4 === 3) m.pon(...conchita([MAR.cal, MAR.rosa2, MAR.coral][(i >> 2) % 3]), { x: sin(a) * 1.22, y: 0.03, z: cos(a) * 1.22, ry: a, rx: -0.3, s: 0.42 }); else m.pon(new T.IcosahedronGeometry(1, 1), ['#e2b9a0', '#d2a78f', '#ecd6bc'][i % 3], { x: sin(a) * 1.18, y: r * 0.6, z: cos(a) * 1.18, sx: r * 1.2, sy: r * 0.85, sz: r, ry: a }); }
  for (let i = 0; i < 7; i++) { const a = i * 0.898 + 0.3, h = 1.06 + az() * 0.3; tronco(m, [[sin(a) * 0.72, 0.06, cos(a) * 0.72], [sin(a) * 0.36, h * 0.55, cos(a) * 0.36], [-sin(a) * 0.08, h, -cos(a) * 0.08]], 0.12, { sem: i + 2, nudos: 1, n: 7, c: [MAR.tronco2, MAR.tronco3] }); m.tubo([[sin(a) * 0.3, 0.66, cos(a) * 0.3], [-sin(a) * 0.09, h + 0.02, -cos(a) * 0.09]], 0.115, '#2f2420', { n: 7, tramos: 2 }); }
  for (let i = 0; i < 15; i++) v.pon(new T.DodecahedronGeometry(0.1 + (i % 3) * 0.035, 0), ['#ff7a2c', '#ffc04a', '#59d6c4'][i % 5 === 4 ? 2 : i % 2], { x: sin(i * 2.4) * 0.13 * i ** 0.6, y: 0.14, z: cos(i * 2.4) * 0.13 * i ** 0.6 });
  const G = arma(m, v); G.add(fuegoDeMar(0, 0.2, 0, 1.45), halos([[0, 1.75, 0.4, 3.3], [0, 0.5, 0.5, 1.5]], '#ff8a3a', 0.55)); return enCapa(G);
}
/** Un tronco lavado para sentarse, con su manta de red. `L`, el largo; el asiento, a 2r. */
export function troncoDeSentarse(m, L = 2.6, r = 0.36, manta1 = MAR.coral) { tronco(m, [[-L / 2, r * 0.86, 0], [0, r * 0.94, 0.05], [L / 2, r * 0.86, 0]], r, { sem: floor(L * 7), nudos: 2, n: 14 }); for (const s of [-1, 1]) m.cil(r * 0.72, r * 0.72, 0.05, '#e6d2b0', { x: s * L * 0.5, y: r * 0.86, rz: PI / 2, n: 12 }); m.pon(...manta(6, 10, (i, j) => { const a = -1.5 + (i / 6) * 3.0, x = (j / 10 - 0.5) * L * 0.46; return [x, r * 0.93 + cos(a) * r * 1.06, sin(a) * r * 1.08 + 0.03, i % 3 === 1 ? MAR.cal : manta1]; })); }
/** La lancha volteada donde se sienta quien cuenta. 4.4 × 0.95 × 1.6 m. */
export const lanchaDeCuento = () => { const m = new Modelo(); m.en({ y: 0.05, rx: PI }, () => lancha(m, { L: 2.2, A: 0.8, H: 0.88, C: [MAR.coral, MAR.cal, MAR.poza], bancas: false, lados: 22 })); m.tubo([[-1.9, 0.44, 0], [-1.35, 0.72, 0], [-0.7, 0.9, 0], [0, 0.94, 0], [0.7, 0.9, 0], [1.35, 0.72, 0], [1.9, 0.44, 0]], 0.05, MAR.cal, { n: 5, tramos: 14 }); for (const x of [-0.7, 0, 0.7]) m.pon(...conchita(MAR.cal), { x, y: 0.32, z: 0.76, rx: -0.42, s: 0.32 }); return enCapa(arma(m)); };
export const troncosDeFogata = (donde, suelo = () => 0) => { const m = new Modelo(); donde.forEach(([x, z, ry, L, r], i) => m.en({ x, y: suelo(x, z), z, ry }, () => troncoDeSentarse(m, L, r, [MAR.poza, MAR.coral, MAR.miel][i % 3]))); return enCapa(arma(m)); };
/** La leña de mar, amontonada y amarrada. */
export const lenaDeMar = () => { const m = new Modelo(); [[-0.44, 0.2], [0, 0.2], [0.44, 0.2], [-0.22, 0.56], [0.22, 0.56], [0, 0.92]].forEach(([x, y], i) => { tronco(m, [[x, y, -0.7 - (i % 2) * 0.12], [x + 0.03, y + 0.02, 0], [x, y, 0.7 + (i % 3) * 0.1]], 0.2, { sem: i + 4, nudos: 1, n: 9 }); m.cil(0.14, 0.14, 0.04, '#e6d2b0', { x, y, z: 0.71 + (i % 3) * 0.1, rx: PI / 2, n: 9 }); }); return arma(m); };
/** El caldero de chocolate en su trípode de remos, con jícaras de coco al pie. 1.9 × 2.2 m. */
export const chocolate = () => { const m = new Modelo(), v = new Modelo(); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; tronco(m, [[sin(a) * 0.95, 0, cos(a) * 0.95], [sin(a) * 0.4, 1.2, cos(a) * 0.4], [-sin(a) * 0.1, 2.15, -cos(a) * 0.1]], 0.07, { n: 6, nudos: 0, sem: i + 1 }); m.pon(new T.IcosahedronGeometry(0.2, 1), '#e2b9a0', { x: sin(a + 1) * 0.42, y: 0.1, z: cos(a + 1) * 0.42, sy: 0.7 }); v.pon(new T.DodecahedronGeometry(0.1, 0), i % 2 ? '#ff7a2c' : '#ffc04a', { x: sin(a) * 0.18, y: 0.12, z: cos(a) * 0.18 }); } m.pon(new T.TorusGeometry(0.13, 0.05, 5, 12), MAR.soga, { y: 1.95, rx: PI / 2 }).cil(0.015, 0.015, 1.0, '#5a5f66', { y: 1.45, n: 4 }).torno([[0, 0.42], [0.3, 0.45], [0.48, 0.66], [0.46, 0.9], [0.52, 0.94], [0.46, 0.98], [0.42, 0.88], [0, 0.86]], (_x, y) => (y > 0.85 && y < 0.9 ? '#6b3a22' : '#4e565e'), { n: 22 }); return enCapa(arma(m, v)); };

// ── Las piscuchas ──
/** La raya: dos alas de papel de China con su orilla, la panza clara, dos cuernitos, ojos y las varitas a la vista. Mira a +z; la cola va aparte en `userData.cola`, como en la app. 3 × 2.3 m sin la cola. */
const FRENTE_R = (u) => 0.98 - 0.5 * u ** 1.5 - 0.1 * sin(PI * u), TRAS_R = (u) => -0.92 + 1.24 * u ** 0.75 + 0.14 * sin(PI * u); // el filo de adelante y el de atrás de cada ala
export function rayaDePapel(a = MAR.coral, b = MAR.miel, c = CREMA) {
  const m = new Modelo(), A = 1.5, borde = FRENTE_R, tras = TRAS_R, z = (u, v) => 0.2 * (1 - u) * sin(PI * (0.15 + 0.8 * v)) + 0.02;
  const col = (u, v) => (v < 0.07 || v > 0.93 || u > 0.93 ? c : (u - 0.42) ** 2 / 0.05 + (v - 0.45) ** 2 / 0.09 < 1 ? b : a), F = (l, d) => (i, j) => { const u = j / 12, v = i / 10; return [l * u * A, mezcla(tras(u), borde(u), v), z(u, v) - d, col(u, v)]; };
  for (const l of [-1, 1]) m.pon(...manta(10, 12, F(l, 0), l > 0 ? false : true)).pon(...manta(10, 12, F(l, 0.012), l > 0 ? true : false));
  const cara = m.partes.length; void cara; m.pon(...manta(8, 10, (i, j) => { const v = i / 8, l = j / 5 - 1, w = 0.4 * sin(PI * (0.1 + 0.82 * v)) ** 0.7; return [l * w, mezcla(-0.86, 0.96, v), 0.25 * sin(PI * (0.15 + 0.8 * v)) + 0.05 * (1 - l * l), c]; })); for (const l of [-1, 1]) { for (const d of [0, 1]) m.pon(...manta(4, 4, (i, j) => { const t = i / 4, k = j / 4 - 0.5, w = 0.2 * sin(PI * (0.3 + 0.62 * t)); return [l * (0.33 - 0.1 * t * t) + k * w, 0.84 + t * 0.34, 0.1 + 0.12 * t * t - d * 0.012, j === 0 || j === 4 || i === 4 ? c : b]; }, d > 0)); m.esfera(0.085, '#ffffff', { x: l * 0.36, y: 0.6, z: 0.2, sz: 0.5, n: 10 }).esfera(0.055, '#2c2430', { x: l * 0.365, y: 0.6, z: 0.245, sz: 0.5, n: 9 }); } for (const l of [-1, 1]) for (let k = 0; k < 3; k++) m.tubo([[l * 0.1, 0.2 - k * 0.15, 0.31], [l * 0.24, 0.24 - k * 0.15, 0.25]], 0.017, a, { n: 4, tramos: 1 });
  // Las varitas, por detrás, y los rizos de papel en las puntas.
  m.tubo([[0, 1.0, -0.02], [0, -0.96, -0.02]], 0.028, '#c9a45c', { n: 5, tramos: 1 }).tubo([[-A * 0.97, 0.4, 0.0], [0, 0.72, 0.1], [A * 0.97, 0.4, 0.0]], 0.024, '#c9a45c', { n: 5, tramos: 8 }); for (const l of [-1, 1]) for (let k = 0; k < 4; k++) m.tubo([[l * A * 0.98, 0.42, 0.01], [l * (A + 0.16), 0.3 - 0.06 * k, 0.05], [l * (A + 0.1 + 0.07 * k), 0.02 - 0.05 * k, 0]], 0.02, [b, c, a, MAR.poza][k], { n: 4, tramos: 5 });
  const G = arma(m), cola = new T.Group(); for (let i = 0; i < 6; i++) { const q = new Modelo(); for (const k of [-1, 1]) q.pon(new T.ConeGeometry(0.15, 0.32, 5), [a, b, MAR.poza][i % 3], { x: 0.16 * k, rz: (k * PI) / 2, sz: 0.5 }); q.esfera(0.07, c, { n: 6 }); cola.add(arma(q)); } cola.position.y = -0.95; G.add(cola); G.userData.cola = cola; return enCapa(G);
}
/** La misma raya, de pocos cortes, para las diez del concurso (concurso.js: papel). `C`: [varita, un papel, el otro]; son señas que el sombreador cambia por los colores de cada quien. La cola nace en (0, -1.35, 0). */
export function rayaDelConcurso(m, [MAD, A, B]) {
  const N = 7, en = (u, v) => [1.75 * u, 0.1 + 1.42 * mezcla(TRAS_R(abs(u)), FRENTE_R(abs(u)), v), 0.03 + 0.26 * (1 - abs(u)) * sin(PI * (0.12 + 0.8 * v))];
  for (const l of [-1, 1]) m.pon(...manta(4, N, (i, j) => { const u = j / N, v = i / 4; return [...en(l * u, v), j === N || i === 0 || (i === 4 && j > 1) ? B : j > 1 && j < 5 && i > 0 && i < 4 && (i + j) % 3 === 0 ? B : A]; }, l < 0));
  for (const l of [-1, 1]) m.pon(...manta(2, 2, (i, j) => { const t = i / 2, k = j - 1; return [l * (0.38 - 0.12 * t) + k * (0.15 - 0.06 * t), 1.36 + 0.46 * t, 0.12 + 0.1 * t, B]; }));
  const hilo = (r, ...l) => m.tubo(l, r, MAD, { n: 4, tramos: 8, tapas: false }); hilo(0.028, en(0, 1), en(0, 0.5), en(0, 0)); hilo(0.022, en(-1, 0.5), en(-0.5, 0.8), en(0, 0.86), en(0.5, 0.8), en(1, 0.5)); for (const l of [-1, 1]) m.esfera(0.1, MAD, { x: 0.5 * l, y: 0.95, z: 0.24, sz: 0.5, n: 6 });
}
/** La raya ya en el aire, para una foto: la cola en curva con su hilo y cada lacito en su sitio. `f`, en qué punto del vaivén va. */
export function rayaVolando(a, b, c, f = 0) { const G = rayaDePapel(a, b, c), cola = G.userData.cola, m = new Modelo(), P = (i) => [0.24 * i ** 0.9 * sin(1.1 * i - f), -0.36 * i, 0.08 * sin(i + f)]; m.tubo(Array.from({ length: 7 }, (_, i) => P(i)), 0.02, '#f6e9cc', { n: 4, tramos: 24 }); cola.children.forEach((l, i) => { l.position.set(...P(i + 1)); l.rotation.z = 0.5 * sin(i * 1.3 + f); }); cola.add(arma(m)); return enCapa(G); }
/** El hilo de la mano a la raya, tirante y con poca comba. Puntos del mundo. */
export const hiloDeRaya = (a, b, r = 0.022) => { const m = new Modelo(), d = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); m.tubo(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - 4 * t * (1 - t) * d * 0.035, mezcla(a[2], b[2], t)]; }), r, '#fff8ea', { n: 4, tramos: 20, tapas: false }); const G = arma(m); G.children[0].castShadow = false; return enCapa(G); };
/** La mesita donde se arman: tabla, varitas, pliegos y una raya a medias. 3 × 1.1 × 1.4 m. */
export function mesaDePiscuchas() { const m = new Modelo(); for (const x of [-1.15, 1.15]) m.cil(0.28, 0.34, 0.86, MAR.tronco2, { x, y: 0.43, n: 10 }); for (let i = 0; i < 3; i++) m.bloque(3 - (i % 2) * 0.14, 0.1, 0.4, [MAR.tronco3, MAR.tronco, '#b99b78'][i], { y: 0.92, z: (i - 1) * 0.42, r: 0.03 }); [MAR.coral, MAR.poza, MAR.miel, '#a77be0'].forEach((c, i) => m.bloque(0.72, 0.02, 0.55, c, { x: -0.98 + i * 0.07, y: 0.985 + i * 0.022, z: -0.1 + i * 0.04, ry: 0.2 * i - 0.2, r: 0.005 })); m.en({ x: 0.42, y: 1.0, z: 0.05, rx: -PI / 2, s: 0.5 }, () => { for (const l of [-1, 1]) m.pon(...manta(4, 6, (i, j) => { const u = j / 6, v = i / 4; return [l * u * 1.5, mezcla(-0.92 + 1.24 * u ** 0.75, 0.98 - 0.5 * u ** 1.5, v), 0.03, '#a77be0']; }, l < 0)); m.tubo([[0, 1.05, 0.06], [0, -1, 0.06]], 0.035, '#e3c07a', { n: 5, tramos: 1 }).tubo([[-1.5, 0.4, 0.06], [0, 0.72, 0.08], [1.5, 0.4, 0.06]], 0.035, '#e3c07a', { n: 5, tramos: 6 }); }); for (let i = 0; i < 4; i++) m.cil(0.02, 0.02, 1.3, '#e3c07a', { x: -0.2, y: 0.99 + (i % 2) * 0.03, z: 0.38 + i * 0.05, rz: PI / 2, ry: 0.05 * i, n: 5 }); m.cil(0.1, 0.1, 0.18, CREMA, { x: 1.28, y: 1.06, z: 0.3, n: 10 }).cil(0.13, 0.13, 0.03, MAR.coral, { x: 1.28, y: 1.16, z: 0.3, n: 10 }).cil(0.13, 0.13, 0.03, MAR.coral, { x: 1.28, y: 0.98, z: 0.3, n: 10 }); return enCapa(arma(m)); }

// ── En la mano ──
const enLaMano = (f) => { const m = new Modelo(); f(m); return enCapa(arma(m)); };
export const MANO = {
  /** El ramo de la novia: flores blancas y de concha, con su cola de cinta. */
  ramo: () => enLaMano((m) => { m.m.makeScale(1.35, 1.35, 1.35); m.cil(2.6, 1.6, 12, '#67a850', { y: -3, n: 7 }).cil(3.0, 2.8, 3, MAR.coral, { y: -2, n: 8 }); for (const l of [-1, 1]) m.tubo([[0, -2, 2], [l * 2.4, -9, 3.4], [l * 3.6, -16, 2]], 0.9, MAR.coral, { n: 5, tramos: 5 }); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 2.3 * Math.sqrt(i); m.en({ x: cos(a) * r, y: 9 - r * r * 0.11, z: sin(a) * r * 0.85 + 1 }, () => { for (let k = 0; k < 5; k++) m.esfera(1.9, ['#ffffff', '#ffd9e4', MAR.rosa][i % 3], { x: cos(k * 1.257) * 1.9, y: 0.4, z: sin(k * 1.257) * 1.9, sy: 0.6, n: 6 }); m.esfera(1.3, MAR.miel, { y: 1.3, n: 6 }); }); } }),
  /** Los anillos, en una almeja abierta. */
  anillos: (dx = 0) => enLaMano((m) => m.en({ x: dx, y: 1, z: 5 }, () => { for (const [rx, s] of [[-1.42, 13], [-0.35, 13]]) m.pon(...conchita(MAR.rosa2), { z: -8, y: 0, rx: rx + (s ? 0 : 0), s }); m.esfera(4.6, CREMA, { y: 2.6, z: 0, sy: 0.5, n: 10 }); for (const l of [-1, 1]) m.pon(new T.TorusGeometry(2.1, 0.55, 6, 16), '#ffc53a', { x: l * 1.7, y: 6.2, z: 0.6, ry: l * 0.5 }); })),
  /** El canastito de pétalos. */
  petalos: () => enLaMano((m) => { m.m.makeScale(1.25, 1.25, 1.25).setPosition(0, -9.5, 0); m.torno([[0, -9], [5.4, -9], [8, -2], [7.4, -2], [0, -4]], [MAR.palma, MAR.palma3], { n: 16 }).tubo([[-7.4, -2, 0], [-5, 5, 0], [0, 7.4, 0], [5, 5, 0], [7.4, -2, 0]], 0.8, MAR.palma, { n: 5, tramos: 12 }); for (let i = 0; i < 18; i++) m.esfera(1.6, [MAR.rosa, '#ff8fa8', '#ffffff'][i % 3], { x: cos(i * 2.4) * 1.5 * Math.sqrt(i), y: -2 + (i < 7 ? 1.4 : 0), z: sin(i * 2.4) * 1.5 * Math.sqrt(i), sy: 0.6, n: 6 }); }),
  /** El palo de la piñata, con cintas. */
  palo: () => enLaMano((m) => m.en({ rx: 0.1, rz: -0.32 }, () => { m.cil(1.7, 1.9, 62, MAR.tronco3, { y: 20, n: 9 }); for (let i = 0; i < 6; i++) m.cil(2.1, 2.1, 5.4, PAPEL[i % 5], { y: 22 + i * 5.5, n: 9 }); })),
  coco: (c = MAR.coral) => enLaMano((m) => m.en({ y: 2, z: 4 }, () => { m.esfera(8.4, ['#4f8f3e', '#8fc452'], { sy: 1.08, n: 12 }).cil(5.2, 5.8, 1.4, '#fff8ea', { y: 8.2, n: 11 }).tubo([[0.8, 8, 0], [2.4, 16, 0], [6.4, 18.6, 0]], 0.8, c, { n: 5, tramos: 6 }); })),
  /** Palomitas en una concha honda. */
  palomitas: () => enLaMano((m) => { const az = semilla(5); for (const d of [false, true]) m.pon(...manta(4, 20, (i, j) => { const a = (j / 20) * ARO, r = [0.5, 6.5, 9.6, 11, 10][i] * (i > 1 ? 1 + 0.06 * cos(a * 8) : 1); return [sin(a) * r, [-8, -7, -2, 3, 2.6][i], cos(a) * r, i === 3 ? CREMA : j % 2 ? MAR.coral : '#ffc9b8']; }, d)); for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 1.75 * Math.sqrt(i); m.esfera(1.9 + 0.5 * az(), i % 4 ? '#fff6da' : '#ffe08f', { x: cos(a) * r, y: 3.4 + 3.6 * (1 - (r / 10) ** 2), z: sin(a) * r, n: 7 }); } }),
  /** Una varita con su bombón, y otra con guineo asado. */
  varita: (que = 'bombon', lado = 1) => enLaMano((m) => { m.tubo([[0, -2, -12], [0, 1, 20], [-1.5 * lado, 6, 60]], 1.1, MAR.tronco3, { n: 6, tramos: 6 }); if (que === 'bombon') m.en({ x: -1.5 * lado, y: 6.2, z: 63, rx: PI / 2 - 0.08 }, () => m.torno([[0, -5.6], [4.4, -5.4], [5.4, -4], [5.5, 4], [4.4, 5.4], [0, 5.6]], ['#fff6e6', '#efcf9c'], { n: 16 })); else m.en({ x: -1.5 * lado, y: 6, z: 62 }, () => m.tubo([[0, -2, -10], [0, 1.6, 0], [0, -1, 11]], (t) => 1.4 + 2.8 * sin(PI * (0.1 + 0.8 * t)), ['#d98a2c', '#ffd65a'], { n: 9, tramos: 8 })); }),
  /** El farolito de botella, para el camino de vuelta. */
  frasco: (c = '#7fe0cf') => { const m = new Modelo(), v = new Modelo(); v.cil(5.6, 5.8, 13, c, { y: -16, n: 12 }); m.cil(6.2, 6.2, 2, MAR.soga, { y: -9.6, n: 12 }).cil(6.2, 6.6, 1.8, MAR.tronco2, { y: -23, n: 12 }).tubo([[-5.6, -9.6, 0], [-3, 0, 0], [0, 2.4, 0], [3, 0, 0], [5.6, -9.6, 0]], 0.7, MAR.soga2, { n: 5, tramos: 12 }); v.esfera(2.4, '#fff3c4', { y: -15, sy: 1.6, n: 7 }); const G = arma(m, v); G.add(halos([[0, -15, 4, 0.85]], '#ffcf7a', 0.55)); return enCapa(G); },
  /** Una sarta de flores a medio ensartar, entre las dos manos. */
  aros: () => enLaMano((m) => { for (const [i, c] of [[0, MAR.coral], [1, MAR.miel], [2, MAR.poza]]) m.pon(new T.TorusGeometry(15 - i, 1.1, 6, 30), (x, y) => (floor(((Math.atan2(x, y) + PI) / ARO) * 12) % 2 ? c : CREMA), { y: -13 + i * 0.6, x: i * 1.6 - 1.6, ry: 0.25 * (i - 1) }); }),
  florDeCanasto: (dx = 0) => { const o = canastoDeFlores(), G = new T.Group(); o.scale.setScalar(19); o.position.set(dx, -4, 6); G.add(o); return enCapa(G); },
  /** Una fruta suelta en la palma. */
  fruta: (q = 'mango') => fruta(q),
  /** Un aro que da vueltas en el brazo. */
  aroEnBrazo: (c = MAR.coral) => enLaMano((m) => m.pon(new T.TorusGeometry(20, 1.9, 7, 36), (x, y) => (floor(((Math.atan2(x, y) + PI) / ARO) * 14) % 2 ? c : CREMA), { y: -15.5, x: -3, ry: 0.72 })),
  canastoDeFruta: (dx = 0, k = 1) => enLaMano((m) => { m.m.makeScale(k, k, k).setPosition(dx, 0, dx ? 3 : 0); m.torno([[0, -8], [8, -8], [12, -1], [11, -1], [0, -3]], (_x, y) => (floor(y * 0.9) % 2 ? MAR.palma3 : MAR.palma), { n: 18 }); [['#ffb02e', 4.6, 0, 0], ['#e8503a', 4.4, 6, 2], ['#ffd23a', 4, -6, 2.4], ['#8fc452', 4.6, 1, -6], ['#ff962e', 4.2, -2, 6.4], ['#ffb02e', 4, 5, -4]].forEach(([c, r, x, z], i) => m.esfera(r, c, { x, y: i ? 0.6 : 4.4, z, n: 9 })); }),
  /** La palma, en medidas de oso. */
  palma: (i = 0) => { const o = palmaEnsartada(i), G = new T.Group(); o.scale.setScalar(28.2); o.position.y = 11; G.add(o); return enCapa(G); },
  carrete: (c = MAR.coral) => { const m = new Modelo(); m.cil(2.1, 2.1, 16, MAR.tronco2, { n: 9 }).cil(4.8, 4.8, 7, CREMA, { y: 1, n: 13 }); for (const y of [-3.4, 5.4]) m.cil(6.2, 6.2, 1.6, c, { y, n: 15 }); return enCapa(arma(m)); },
  pescadoEnSarta: () => enLaMano((m) => { m.tubo([[0, 2, 0], [0, -4, 1], [0, -10, 1]], 0.6, MAR.soga, { n: 4, tramos: 4 }); [['#4f97a8', '#e6f1ef'], ['#e0604c', '#ffe1cf'], ['#4f97a8', '#e6f1ef']].forEach((c, i) => m.en({ x: (i - 1) * 6.4, y: -19 - (i % 2) * 2, z: 1, rz: (i - 1) * 0.28 + PI / 2 }, () => m.esfera(1, c, { sx: 11, sy: 4.6, sz: 3, n: 12 }).pon(new T.ConeGeometry(4.6, 7, 4), c[0], { x: -12, rz: -PI / 2, sz: 0.4 }).esfera(1.0, '#22333c', { x: 6.6, y: 1.2, z: 2.6, n: 6 }))); }),
};
/** Lo que sale a la plaza, por nombre, para las fotos y para la hoja de piezas. */
export const SALE = { flores: (l) => floresEnConcha(l), puesto: (q) => puestoVolteado(q)(), arcoDeBoda, pasillo, lanchaDeNovios, pastelDeTortuga, pinataDeConcha, cruzDePalo, palmaEnsartada, arcoDePalma, canastoDeFlores, aroDeRed, aro, cocosEnElAire, boyaGigante, barril, pantallaDeVela, linternaDeCine, petateDeCine, toldoDeVela, puestoDeVidrio, hogueraDeMar, lanchaDeCuento, lenaDeMar, chocolate, troncosDeFogata, rayaVolando, hiloDeRaya, mesaDePiscuchas };
export const PIEZAS = {
  carpa: () => { const G = new T.Group(); const l = velasDeCarpa(), t = tablaCirco(); t.position.set(0, 3.42, 4.16); t.rotation.x = -0.28; G.add(armazonDeVela(), l, t); return G; }, aroDeRed, aroSuelto: () => aro(1.02), boyaGigante: () => boyaGigante(), barril, pantallaDeVela, linterna: () => { const m = new Modelo(); cuerpoDeLinterna(m); return arma(m); }, petateDeCine: () => petateDeCine(), toldoDeVela: () => toldoDeVela(), puestoDeVidrio, hogueraDeMar, lanchaDeCuento, troncoDeSentarse: () => troncosDeFogata([[0, 0, 0, 2.6, 0.36]]), lenaDeMar, chocolate, raya: () => rayaVolando(MAR.coral, MAR.miel, CREMA, 0.6), mesaDePiscuchas,
  ...Object.fromEntries(['ramo', 'anillos', 'petalos', 'palo', 'coco', 'palomitas', 'varita', 'frasco', 'aros', 'canastoDeFruta', 'carrete', 'pescadoEnSarta'].map((k) => [k, () => { const o = MANO[k](); o.scale.setScalar(0.035); const G = new T.Group(); G.add(o); return G; }])),
};
