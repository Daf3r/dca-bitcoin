// La carpa del circo y con qué trabajan, que cada mapa puede hacer a su manera: uno con lo suyo pone su `circo-piezas.js`. Cuándo viene y quién sale, en circo.js.
import * as T from 'three';
import { brillo, halos } from './camino.js';
import { arma, enCapa } from './enseres.js';
import { mate } from './materiales.js';
import { altura } from './terreno.js';
import { tela } from './tinta.js';
import { mezcla, Modelo } from './util.js';

const { sin, cos, PI, floor, abs, max, min } = Math;
/** El centro de la carpa y el de la pista. */
export const LONA = [19, 100.6], PISTA = [19, 109.2], R = 4.5, RP = 3.7;
const ROJO = '#e2452f', CREMA = '#fff2d8', ORO = '#ffc53a', TEAL = '#2a9d9f', MAD = '#a9683a', MADC = '#d39a5b', ASERRIN = ['#e9c98a', '#dfba76', '#f0d49b'];
export const enGrupo = (hace) => { const m = new Modelo(); hace(m); return arma(m); };
/** Lo más alto del suelo dentro de un círculo: ahí se pone lo que tiene que quedar a nivel. */
const cima = ([x, z], r) => { let y = -9; for (let i = 0; i < 24; i++) for (const k of [0, 0.5, 1]) y = max(y, altura(x + sin(i * 0.262) * r * k, z + cos(i * 0.262) * r * k)); return y; };
export const YP = cima(PISTA, RP) + 0.05, YL = altura(LONA[0], LONA[1] + R) + 0.02, MASTIL = 8.3, ALERO = 2.7, PUNTA = 7.3;
/** El tamaño de la pelota y el del aro. */
export const RB = 0.62, RA = 1.02;

// ── La carpa ──
/** La lona: dieciséis gajos rojos y crema, el faldón de ondas y la pared, abierta por delante. Se arma entera y se estira según lo que lleve subida. */
export function lona() {
  const m = new Modelo('circo'), GAJOS = 16, POR = 5, franja = (i) => (i % 2 ? CREMA : ROJO);
  const malla = (nu, nv, f, color) => {
    const p = [], ix = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(...f(i / nu, j / nv));
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    m.pon(g, color);
  };
  for (let g = 0; g < GAJOS; g++) {
    const a0 = (g / GAJOS) * 2 * PI, a1 = ((g + 1) / GAJOS) * 2 * PI, medio = (a0 + a1) / 2;
    // El techo cae en curva y, entre una costura y otra, la tela se hunde un poco.
    malla(POR, 9, (u, v) => { const a = mezcla(a0, a1, u), r = mezcla(0.28, R, v), hunde = 0.16 * sin(PI * u) * sin(PI * min(1, v * 1.1)); return [sin(a) * r, ALERO + (PUNTA - ALERO) * (1 - v) ** 1.45 - hunde, cos(a) * r]; }, franja(g));
    // El faldón: una onda por gajo, de los colores cambiados, con su ribete dorado.
    malla(8, 2, (u, v) => { const a = mezcla(a0, a1, u), r = R + 0.03 + 0.07 * v; return [sin(a) * r, ALERO + 0.02 - v * (0.24 + 0.3 * sin(PI * u)), cos(a) * r]; }, franja(g + 1));
    malla(8, 1, (u, v) => { const a = mezcla(a0, a1, u), r = R + 0.115; return [sin(a) * r, ALERO + 0.02 - (0.24 + 0.3 * sin(PI * u)) - v * 0.07 + 0.02, cos(a) * r]; }, ORO);
    if (abs(((medio + PI) % (2 * PI)) - PI) > 0.45) malla(6, 3, (u, v) => { const a = mezcla(a0, a1, u), r = R - 0.12 + 0.05 * sin(u * PI * 4) * v; return [sin(a) * r, mezcla(ALERO, -0.35, v), cos(a) * r]; }, franja(g));
  }
  // Las cortinas de la entrada, recogidas a los lados.
  for (const s of [-1, 1]) malla(8, 10, (u, v) => { const ancho = mezcla(1.62, 0.34, sin(PI * min(1, v * 1.35) * 0.5) ** 1.5) * (v > 0.72 ? 1 + (v - 0.72) * 1.4 : 1), a = 0.405 - (u * ancho) / R, r = R - 0.02 + 0.06 * sin(u * PI * 5); return [s * sin(a) * r, mezcla(ALERO - 0.05, 0, v), cos(a) * r]; }, (_x, y) => (y > 0.63 && y < 0.82 ? ORO : TEAL));
  // Las estacas y los vientos que la tensan, y una bombilla en cada costura del alero.
  for (let i = 0; i < 8; i++) {
    const a = 0.39 + (i / 8) * 2 * PI, x = sin(a) * (R + 1.5), z = cos(a) * (R + 1.5), y = altura(LONA[0] + x, LONA[1] + z) - YL;
    if (cos(a) > 0.8) continue;
    m.cil(0.07, 0.05, 0.6, MAD, { x, y: y + 0.16, z, rz: -sin(a) * 0.35, rx: cos(a) * 0.35, n: 7 }).tubo([[x, y + 0.36, z], [sin(a) * R, ALERO, cos(a) * R]], 0.022, '#d8c7a0', { n: 4, tramos: 1, tapas: false });
  }
  const v = new Modelo(), hal = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; if (cos(a) > -0.3) bombilla(v, hal, sin(a) * (R + 0.16), ALERO + 0.06, cos(a) * (R + 0.16), i); }
  const o = new T.Mesh(m.geometria(), mate({ side: T.DoubleSide }));
  o.castShadow = o.receiveShadow = true;
  o.add(focos(v), halos(hal, '#ffb45a', 0.42));
  return o;
}
const BOMB = ['#ffd27a', '#ff8f6b', '#8fe0c8', '#fff0c0'], bombilla = (v, hal, x, y, z, i) => { v.esfera(0.12, BOMB[i % 4], { x, y, z, sy: 1.25, n: 8, m: 6 }); hal.push([x, y, z, 0.95]); };
export const focos = (v) => new T.Mesh(v.geometria(), brillo({ vertexColors: true, noche: '#ffcf7a', fuerza: 1.5 }));
/** Dónde va el rótulo de la entrada, contado desde el pie de la lona. */
export const ROTULO = [0, ALERO + 0.72, R - 0.34];
/** El rótulo de la entrada. */
export function rotulo() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 144;
  const k = c.getContext('2d');
  k.fillStyle = tela('circo', '#1f7f82'); k.fillRect(0, 0, 512, 144);
  k.strokeStyle = '#ffd77a'; k.lineWidth = 9; k.strokeRect(12, 12, 488, 120);
  k.fillStyle = '#fff5dc'; k.font = '700 104px Fraunces, Georgia, serif'; k.textAlign = 'center'; k.textBaseline = 'middle';
  if ('letterSpacing' in k) k.letterSpacing = '14px';
  k.fillText('CIRCO', 263, 78, 440);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const m = mate({ map: t, vertexColors: false }), o = new T.Mesh(new T.PlaneGeometry(2.5, 0.7), m);
  o.position.set(...ROTULO);
  o.rotation.x = -0.28;
  return o;
}
/** Todo lo demás: el mástil con su banderín, los postes, los vientos, la pista de aserrín y las bombillas. */
export function armazon() {
  const m = new Modelo(), v = new Modelo(), hal = [];
  const cable = (a, b, cae, n) => { m.tubo(Array.from({ length: 9 }, (_, i) => { const k = i / 8; return [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k) - cae * 4 * k * (1 - k), mezcla(a[2], b[2], k)]; }), 0.025, '#4a3026', { n: 4, tramos: 16, tapas: false }); for (let i = 1; i < n; i++) { const k = i / n; bombilla(v, hal, mezcla(a[0], b[0], k), mezcla(a[1], b[1], k) - cae * 4 * k * (1 - k) - 0.14, mezcla(a[2], b[2], k), i); } };
  m.cil(0.13, 0.17, MASTIL + 0.5, MADC, { x: LONA[0], y: YL + MASTIL / 2 - 0.25, z: LONA[1], n: 12 }).esfera(0.24, ORO, { x: LONA[0], y: YL + MASTIL + 0.1, z: LONA[1], n: 16 });
  // El banderín, a favor de la brisa.
  const b = new T.Shape(); b.moveTo(0, 0).lineTo(1.7, -0.42).lineTo(0, -0.84).lineTo(0, 0);
  m.placa(b, 0.05, tela('circo', '#f7931a'), { x: LONA[0] + 0.12, y: YL + MASTIL - 0.16, z: LONA[1] - 0.02 });
  // La pista: aserrín y su ruedo de tacos de colores, con estrellas; al frente, un hueco para entrar.
  const [px, pz] = PISTA, g = new T.CircleGeometry(RP, 56).rotateX(-PI / 2);
  m.pon(g, (x, _y, z) => ASERRIN[(abs(floor(x * 3.1)) + abs(floor(z * 2.7))) % 3], { x: px, y: YP, z: pz }).torno([[RP, -0.3], [RP + 0.06, 0.02], [RP - 0.1, 0.03]], ASERRIN[1], { x: px, y: YP - 0.03, z: pz, n: 56 });
  const TACOS = 26;
  for (let i = 0; i < TACOS; i++) {
    const a = ((i + 0.5) / TACOS) * 2 * PI, x = px + sin(a) * RP, z = pz + cos(a) * RP;
    m.en({ x, y: YP + 0.14, z, ry: a }, () => { m.bloque(0.87, 0.36, 0.26, i % 2 ? CREMA : ROJO, { r: 0.07 }); m.pon(estrella(0.12), i % 2 ? ROJO : ORO, { y: 0.01, z: 0.135 }); });
  }
  // Los dos postes con su guirnalda, desde lo alto del mástil.
  for (const s of [-1, 1]) {
    const x = px + s * 7.6, z = 103.6, y = altura(x, z);
    m.cil(0.09, 0.12, 5.4, MADC, { x, y: y + 2.6, z, n: 10 }).esfera(0.17, ORO, { x, y: y + 5.35, z, n: 12 });
    cable([LONA[0] + s * 0.1, YL + MASTIL - 0.5, LONA[1] + 0.12], [x, y + 5.2, z], 0.42, 14);
  }
  const G = arma(m);
  G.add(focos(v), halos([...hal, [LONA[0], YL + 1.9, LONA[1] + R - 0.6, 1.8]], '#ffb45a', 0.42));
  return G;
}
const estrella = (r) => { const s = new T.Shape(); for (let i = 0; i <= 10; i++) { const a = (i * PI) / 5, k = i % 2 ? r * 0.45 : r; s[i ? 'lineTo' : 'moveTo'](sin(a) * k, cos(a) * k); } return new T.ShapeGeometry(s); };

/** La pelota del número: gajos de colores y una franja de estrellas. */
export const pelotona = () => enCapa(enGrupo((m) => m.esfera(RB, (x, y, z) => (abs(y) < 0.13 ? ORO : floor(((Math.atan2(x, z) + PI) / (2 * PI)) * 8) % 2 ? ROJO : CREMA), { n: 40, m: 26, rx: PI / 2 })));
export const aro = () => enCapa(enGrupo((m) => m.pon(new T.TorusGeometry(RA, 0.055, 8, 56).rotateX(PI / 2), (x, _y, z) => (floor(((Math.atan2(x, z) + PI) / (2 * PI)) * 16) % 2 ? '#ff5f8a' : '#fff2d8'))));
/** Una de las tres bolas del malabar. */
const BOLAS = [['#e8452f', CREMA], ['#2a9d9f', CREMA], ['#ffb52e', '#e2452f']];
export const bola = (i) => { const [a, b] = BOLAS[i]; return enCapa(enGrupo((m) => m.esfera(0.185, (_x, y) => (abs(y) < 0.06 ? b : a), { n: 18 }))); };
export const tarima = () => enGrupo((m) => {
  m.torno([[0, 0], [1.25, 0], [1.25, 0.1], [1.12, 0.14], [1.05, 0.5], [1.18, 0.54], [1.18, 0.64], [0, 0.64]], (_x, y) => (y < 0.12 || y > 0.52 ? ORO : ROJO), { n: 40 }).torno([[0, 0.65], [1.08, 0.65]], CREMA, { n: 40 });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI; m.pon(estrella(0.17), CREMA, { x: sin(a) * 1.1, y: 0.32, z: cos(a) * 1.1, ry: a, rx: -0.18 }); }
});
