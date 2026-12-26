// El circo (542): una semana de enero hay carpa en el prado, entre el sendero y la laguna. Qué día y a qué hora lo dice la app
// (app/static/en-el-pueblo.js); aquí, la carpa, la pista y los números: el globero hace malabares, el osezno camina sobre la pelota y la
// osezna baila el aro.
import * as T from 'three';
import { suelo } from './camina.js';
import { brillo, halos } from './camino.js';
import { arma, enCapa } from './enseres.js';
import { papelillos } from './enseres-ano.js';
import { TOMA as V } from './gestos.js';
import { mate } from './materiales.js';
import { altura } from './terreno.js';
import { tela } from './tinta.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const { sin, cos, PI, floor, abs, max, min, hypot } = Math;
/** El centro de la carpa y el de la pista. */
const LONA = [19, 100.6], PISTA = [19, 109.2], R = 4.5, RP = 3.7;
const ROJO = '#e2452f', CREMA = '#fff2d8', ORO = '#ffc53a', TEAL = '#2a9d9f', MAD = '#a9683a', MADC = '#d39a5b', ASERRIN = ['#e9c98a', '#dfba76', '#f0d49b'];
/** Desde dónde se mira cuando el pueblo está aquí. */
export const MIRADOR_CIRCO = { p: [18.6, 9.4, 136], o: [19, 4, 103], fov: 31 };
/** En el prado queda ese claro todo el año: así la carpa no nace encima de una piedra. */
export const enCirco = (x, z, r = 0) => [[...LONA, R + 0.7], [...PISTA, RP + 0.5], [10.4, 109.3, 2], [26, 108.4, 1.6], [12.8, 105.4, 1.3], [12.2, 111.8, 1.5]].some(([a, b, k]) => hypot(x - a, z - b) < k + r);
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
const enGrupo = (hace) => { const m = new Modelo(); hace(m); return arma(m); };
/** Lo más alto del suelo dentro de un círculo: ahí se pone lo que tiene que quedar a nivel. */
const cima = ([x, z], r) => { let y = -9; for (let i = 0; i < 24; i++) for (const k of [0, 0.5, 1]) y = max(y, altura(x + sin(i * 0.262) * r * k, z + cos(i * 0.262) * r * k)); return y; };
const YP = cima(PISTA, RP) + 0.05, YL = altura(LONA[0], LONA[1] + R) + 0.02, MASTIL = 8.3, ALERO = 2.7, PUNTA = 7.3;

// ── La carpa ──
/** La lona: dieciséis gajos rojos y crema, el faldón de ondas y la pared, abierta por delante. Se arma entera y se estira según lo que lleve subida. */
function lona() {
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
const focos = (v) => new T.Mesh(v.geometria(), brillo({ vertexColors: true, noche: '#ffcf7a', fuerza: 1.5 }));
/** El rótulo de la entrada. */
function rotulo() {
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
  o.position.set(0, ALERO + 0.72, R - 0.34);
  o.rotation.x = -0.28;
  return o;
}
/** Todo lo demás: el mástil con su banderín, los postes, los vientos, la pista de aserrín y las bombillas. */
function armazon() {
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

/** El circo en el valle: `pon({ alza })` lo enseña y deja la carpa a esa altura; sin nada, lo guarda. Dice si algo cambió. */
export function circo() {
  const G = new T.Group();
  let tela = null, van = -1;
  G.visible = false;
  return {
    grupo: G,
    /** @param {{ alza: number }} [d] */
    pon(d) {
      const k = d ? d.alza : -1;
      if (k === van) return false;
      const nuevo = !tela && Boolean(d);
      van = k;
      if (nuevo) { tela = new T.Group(); tela.add(lona(), rotulo()); tela.position.set(LONA[0], YL, LONA[1]); G.add(armazon(), tela); }
      G.visible = Boolean(d);
      // Mientras sube, la tela que sobra queda recogida al pie del mástil.
      if (d) { const e = mezcla(0.05, 1, k); tela.children[1].visible = k === 1; tela.scale.set(mezcla(1.05, 1, k), e, mezcla(1.05, 1, k)); }
      return nuevo;
    },
  };
}

// ── La gente ──
const AU = 0.0355; // una centésima de oso, en metros
const ARRIBA = { en: [41, 74, 10], dedos: [0.3, 1, 0.2], palma: [-0.6, 0, 0.8], polo: [48, 48, 0] }, ALTA = { ...ARRIBA, en: [36, 80, 10] }, ANCHO = { en: [46, 60, 8], dedos: [0.9, 0.5, 0.2], palma: [0, -0.4, 0.9], polo: [40, 46, -8] };
/** Las patitas del malabar: suben y bajan con lo que cae. */
const ATRAPA = (k) => ({ en: [24, 45 - 5 * k, 31], dedos: [0, 0.15, 1], palma: [0, 1, 0], polo: [42, 22, 4] });
const BOLAS = [['#e8452f', CREMA], ['#2a9d9f', CREMA], ['#ffb52e', '#e2452f']];
const RB = 0.62, RA = 1.02;
/** La pelota del número: gajos de colores y una franja de estrellas. */
const pelotona = () => enCapa(enGrupo((m) => m.esfera(RB, (x, y, z) => (abs(y) < 0.13 ? ORO : floor(((Math.atan2(x, z) + PI) / (2 * PI)) * 8) % 2 ? ROJO : CREMA), { n: 40, m: 26, rx: PI / 2 })));
const aro = () => enCapa(enGrupo((m) => m.pon(new T.TorusGeometry(RA, 0.055, 8, 56).rotateX(PI / 2), (x, _y, z) => (floor(((Math.atan2(x, z) + PI) / (2 * PI)) * 16) % 2 ? '#ff5f8a' : '#fff2d8'))));
const tarima = () => enGrupo((m) => {
  m.torno([[0, 0], [1.25, 0], [1.25, 0.1], [1.12, 0.14], [1.05, 0.5], [1.18, 0.54], [1.18, 0.64], [0, 0.64]], (_x, y) => (y < 0.12 || y > 0.52 ? ORO : ROJO), { n: 40 }).torno([[0, 0.65], [1.08, 0.65]], CREMA, { n: 40 });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI; m.pon(estrella(0.17), CREMA, { x: sin(a) * 1.1, y: 0.32, z: cos(a) * 1.1, ry: a, rx: -0.18 }); }
});

/** La cuerda de cada lado: va de las patitas a la punta del mástil; lo que sobra cae y se enrolla. `s`, dónde la agarra cada patita, en centésimas de oso. */
const A = [13.4, 105], B = [24.6, 105], MIRA = 1.5, PUNTO = [2, 44, 33];
const rumbo = (() => { const [x, z] = A, y = suelo(x, z), de = [x + AU * (PUNTO[0] * cos(MIRA) + PUNTO[2] * sin(MIRA)), y + AU * PUNTO[1], z + AU * (PUNTO[2] * cos(MIRA) - PUNTO[0] * sin(MIRA))], d = [LONA[0] - 0.15 - de[0], YL + MASTIL - 0.35 - de[1], LONA[1] - de[2]], n = hypot(...d); return [(d[0] * cos(MIRA) - d[2] * sin(MIRA)) / n, d[1] / n, (d[0] * sin(MIRA) + d[2] * cos(MIRA)) / n]; })();
const JALA = (lado, h, s) => { const l = h ? 1 : -1, x = lado * (PUNTO[0] + rumbo[0] * s); return { en: [x * l + 4.4, PUNTO[1] + rumbo[1] * s - 1, PUNTO[2] + rumbo[2] * s - 4.6], dedos: [-0.1, 0.25, 0.97], palma: [-0.95, 0, 0.1], polo: [37, 24, 6] }; };
const cuerdas = () => enGrupo((m) => {
  for (const [[x, z], lado] of [[A, 1], [B, -1]]) {
    const y = suelo(x, z), cabo = (s) => [x + lado * AU * ((PUNTO[0] + rumbo[0] * s) * cos(MIRA) + (PUNTO[2] + rumbo[2] * s) * sin(MIRA)), y + AU * (PUNTO[1] + rumbo[1] * s), z + AU * ((PUNTO[2] + rumbo[2] * s) * cos(MIRA) - (PUNTO[0] + rumbo[0] * s) * sin(MIRA))];
    const [fx, , fz] = cabo(0), rollo = Array.from({ length: 26 }, (_, i) => [fx + lado * 0.1 + sin(i * 0.7) * (0.32 + i * 0.004), y + 0.05 + i * 0.006, fz + 0.35 + cos(i * 0.7) * (0.3 + i * 0.004)]);
    m.tubo([cabo(-12), [LONA[0] - lado * 0.15, YL + MASTIL - 0.35, LONA[1]]], 0.045, '#e0c58c', { n: 6, tramos: 2 }).tubo([cabo(-12), [fx - lado * 0.05, y + 0.7, fz + 0.12], ...rollo.reverse()], 0.045, '#e0c58c', { n: 6, tramos: 90 });
  }
});
const mazo = () => enCapa(enGrupo((m) => m.tubo([[0, -1, -9], [0, 1, 6], [0, 4, 22]], 1.15, MAD, { n: 8, tramos: 6 }).en({ y: 4.2, z: 23 }, () => m.cil(4.6, 4.6, 12.5, MADC, { n: 16 }).cil(4.9, 4.9, 1.6, '#7b8794', { y: 4.4, n: 16 }).cil(4.9, 4.9, 1.6, '#7b8794', { y: -4.4, n: 16 }))));

/** Una función completa: malabares, la pelota, el aro y, al final, los tres juntos y el saludo. */
const TURNO = 12, FINAL = 11, VUELTA = 3 * TURNO + FINAL;
/** Lo que tarda una bola en ir de una patita a la otra, y cuánto sube. */
const SALTO = 1.5, SUBE = 2.75;

/** Los tres momentos del circo. @param {{ pieza: Function, lleva: Function }} con */
export function delCirco({ pieza, lleva }) {
  const [px, pz] = PISTA, en = (x, z, ry, hace, mas) => [x, z, ry, hace, { y: suelo(x, z), ...mas }], enPista = (dx, dz, ry, hace, dy = 0) => [px + dx, pz + dz, ry, hace, { y: YP + dy }];
  const MALABAR = [px, YP + 0.64, pz - 1.75], PELOTA = [px - 2.3, YP, pz + 0.95], ARO = [px + 2.05, YP, pz + 0.85];
  const activo = (t, i, funcion) => { if (!funcion) return 1; const u = ciclo(t, VUELTA); return max(entre(u, i * TURNO + 0.2, i * TURNO + 1, (i + 1) * TURNO - 1, (i + 1) * TURNO), entre(u, 3 * TURNO + 0.2, 3 * TURNO + 1, VUELTA - 5, VUELTA - 4.2)); };
  const saludo = (t, funcion) => (funcion ? entre(ciclo(t, VUELTA), VUELTA - 4, VUELTA - 3.3, VUELTA - 1.6, VUELTA - 0.8) : 0), aplauden = (t, funcion) => { if (!funcion) return 0; const u = ciclo(t, VUELTA); return max(entre(u, TURNO - 1.4, TURNO - 0.8, TURNO + 1, TURNO + 1.6), entre(u, 2 * TURNO - 1.4, 2 * TURNO - 0.8, 2 * TURNO + 1, 2 * TURNO + 1.6), entre(u, 3 * TURNO - 1.4, 3 * TURNO - 0.8, 3 * TURNO + 1, 3 * TURNO + 1.6), entre(u, VUELTA - 5.4, VUELTA - 4.6, VUELTA - 0.6, VUELTA)); };

  // El malabar: cada bola pasa de una patita a la otra por encima del sombrero. Ensayando, una se le va, rebota y él la recoge.
  const REPITE = 17, manoEn = (h) => [MALABAR[0] + (h ? 1 : -1) * 24 * AU, MALABAR[1] + 47 * AU + 0.12, MALABAR[2] + 31 * AU];
  function bola(i, t, funcion) {
    const w = t / SALTO + (i * 2) / 3, n = floor(w), u = w - n, h = (((n % 2) + 2) % 2), [x0, y0, z0] = manoEn(h), [x1] = manoEn(1 - h), k = tope((u - 0.14) / 0.86), base = [mezcla(x0, x1, k), y0 + SUBE * 4 * k * (1 - k), z0 + 0.28 * sin(PI * k)];
    if (funcion) { const s = saludo(t, true), fin = i === 2 ? [MALABAR[0], MALABAR[1] + 33 * AU, MALABAR[2] + 40 * AU] : manoEn(i); return base.map((v, j) => mezcla(v, fin[j], s)); }
    if (i !== 2) return base;
    const c = ciclo(t, REPITE), va = paso(8, 8.5, c) * (1 - paso(14.4, 15, c)), s = tope((c - 8) / 4.2), rebota = 2.4 * abs(cos(s * PI * 2.5)) * (1 - s) ** 1.6;
    return [mezcla(base[0], px + 0.35 + 0.5 * s, va), mezcla(base[1], YP + 0.19 + rebota, va), mezcla(base[2], pz + 0.1 + 1.5 * s, va)];
  }
  const malabarista = (funcion) => (t) => {
    const golpe = (h) => { const w = (t / SALTO) * 1.5 + (h ? 0.75 : 0), u = w - floor(w); return sin(PI * u); }, s = saludo(t, funcion), c = ciclo(t, REPITE), pierde = funcion ? 0 : entre(c, 8.4, 9, 14, 14.8);
    return { propio: true, manos: [0, 1].map((h) => ({ capas: [[ATRAPA(golpe(h)), 1], [h ? V.cruzada : ANCHO, s], [h ? V.boca : V.junta, h ? pierde : 0]] })), cielo: 0.42 * (1 - s) * (1 - pierde), baja: 0.95 * s + 0.6 * pierde, gira: 0.1 * sin(t * 2.1) * (1 - s), mece: 0.35 * sin((t * 2 * PI) / SALTO) * (1 - s) };
  };
  // La pelota: el osezno camina encima mientras ella rueda de un lado a otro. Ensayando se cae, se sacude y vuelve a subir.
  const SE_CAE = 15, encima = (t, funcion) => { if (funcion) return activo(t, 1, true); const c = ciclo(t, SE_CAE); return paso(1.2, 2.1, c) * (1 - paso(9.6, 10.4, c)); };
  const rueda = (t, funcion) => {
    if (!funcion) return 0.52 * sin(t * 1.3) * entre(ciclo(t, SE_CAE), 1.8, 2.6, 8.8, 11.5);
    const u = ciclo(t, VUELTA), solo = entre(u, TURNO + 0.2, TURNO + 1, 2 * TURNO - 1, 2 * TURNO), juntos = entre(u, 3 * TURNO + 0.2, 3 * TURNO + 1, VUELTA - 5, VUELTA - 4.2);
    return 0.52 * sin(t * 1.3) * solo + (0.1 * sin(t * 1.3) - 0.51) * juntos; // con los tres a la vez, más a su lado: que no le ponga la patita encima al globero
  };
  const equilibra = (funcion) => (t, s) => {
    const k = encima(t, funcion), alzada = funcion && ciclo(t, VUELTA) > 3 * TURNO ? 0.8 * k : 0, x = rueda(t, funcion), v = (rueda(t + 0.05, funcion) - rueda(t - 0.05, funcion)) / 0.1, sal = saludo(t, funcion), cae = funcion ? 0 : entre(ciclo(t, SE_CAE), 9.6, 10, 12, 12.6), salta = 4 * k * (1 - k), a = aplauden(t, funcion) * (1 - k), tiembla = funcion ? 1 : 1 + 1.6 * paso(6, 9.4, ciclo(t, SE_CAE));
    s.obj.position.set(mezcla(PELOTA[0] - 1.1, PELOTA[0] + x, k), mezcla(YP, YP + 2 * RB - 0.03, k) + 0.6 * salta, PELOTA[2] + 0.25 * (1 - k));
    s.obj.rotation.z = -0.1 * k * tiembla * sin(t * 1.3 + 0.6);
    return { propio: true, anda: 0.55 * k * min(1, abs(v) * 1.6), zanco: -x * 1.15, manos: [0, 1].map((h) => ({ capas: [[V.reposa, 1], [V.junta, a * (0.5 + 0.5 * sin(t * 11))], [ANCHO, k], [ARRIBA, k * (0.5 + (0.5 * sin(t * 2.3 + h * PI) + 0.12 * (tiembla - 1) * sin(t * 6.1 + h * PI))) * 0.55], [ALTA, alzada], [h ? V.cruzada : ANCHO, sal], [V.boca, cae]] })), baja: 0.9 * sal + 0.35 * cae + 0.2 * k, mece: 0.5 * tiembla * sin(t * 2.3) * k + 1.2 * cae * sin(t * 9), gira: 0.3 * (1 - k) * (1 - sal) };
  };
  // El aro: da vueltas en la cintura de la osezna; cuando no le toca, descansa en el suelo, a sus pies.
  const gira = (t, funcion) => (funcion ? activo(t, 2, true) : entre(ciclo(t + 4, 19), 0.6, 1.6, 15.4, 16.4)), W = 6.4;
  const baila = (funcion) => (t) => { const k = gira(t, funcion), sal = saludo(t, funcion), a = aplauden(t, funcion) * (1 - k), coge = 4 * k * (1 - k); return { propio: true, manos: [0, 1].map((h) => ({ capas: [[V.reposa, 1], [V.junta, a * (0.5 + 0.5 * sin(t * 11 + 1))], [ARRIBA, k], [V.agarra, coge], [h ? V.cruzada : ANCHO, sal]] })), mece: 1.1 * k * sin(t * W), baja: 0.9 * sal + 0.5 * coge, gira: 0.12 * k * cos(t * W) - 0.3 * (1 - k) * (1 - sal), cielo: 0.15 * k }; };

  const publico = (f, haciaDonde) => (t) => {
    const u = ciclo(t, VUELTA), a = aplauden(t, true), quien = u < TURNO ? 0 : u < 2 * TURNO ? -1 : u < 3 * TURNO ? 1 : 0, p = 0.5 + 0.5 * sin(t * 10.4 + f), asombro = entre(u, TURNO + 3, TURNO + 3.8, TURNO + 6.5, TURNO + 7.2);
    return { propio: true, manos: [[V.caja, V.junta, max(a * p, 0.9 * asombro * (f % 2))], [V.caja, V.junta, max(a * p, 0.9 * asombro * (f % 2))]], gira: haciaDonde + 0.14 * quien, cielo: 0.3 * (u < TURNO ? 1 : 0.4) + 0.2 * a, mece: (0.25 + 0.55 * a) * sin(t * 2.4 + f), brinca: u > VUELTA - 4 && u < VUELTA - 1 && ciclo(t + f * 0.2, 1.1) < 0.55 ? ciclo(t + f * 0.2, 1.1) / 0.55 : 0 };
  };
  const toca = (t) => ({ toca: 1, propio: true, mece: 0.8 * sin(t * 2.6) }), quieto = (f) => (t) => ({ propio: true, manos: [V.junta, V.junta], mece: 0.3 * sin(t * 1.1 + f), gira: 0.35, cielo: 0.15 });
  const numeros = () => ({
    bolas: BOLAS.map(([a, b], i) => pieza(`pasa bola ${i}`, () => enCapa(enGrupo((m) => m.esfera(0.185, (_x, y) => (abs(y) < 0.06 ? b : a), { n: 18 }))), ...manoEn(i % 2))),
    pelota: pieza('pasa pelota del circo', pelotona, PELOTA[0], YP + RB, PELOTA[2]), aro: pieza('pasa aro', aro, ARO[0], YP + 0.07, ARO[2]), tarima: pieza('tarima del circo', tarima, MALABAR[0], YP, MALABAR[2]),
  });
  const mueve = (funcion) => (t) => {
    const n = numeros(), x = rueda(t, funcion), k = gira(t, funcion);
    n.bolas.forEach((o, i) => { o.position.set(...bola(i, t, funcion)); o.rotation.set(t * 3 + i, t * 2, 0); });
    n.pelota.position.x = PELOTA[0] + x;
    n.pelota.rotation.z = -x / RB;
    n.aro.position.set(ARO[0] + 0.3 * k * cos(t * W), mezcla(YP + 0.07, YP + 0.98, k), ARO[2] + 0.3 * k * sin(t * W));
    n.aro.rotation.set(0.1 * k * cos(t * W), -t * W * k, -0.1 * k * sin(t * W));
  };
  const artistas = (funcion) => ({ globero: [MALABAR[0], MALABAR[2], 0, malabarista(funcion), { y: MALABAR[1] }], osezno: enPista(PELOTA[0] - px, PELOTA[2] - pz, 0.12, equilibra(funcion)), osezna: enPista(ARO[0] - px, ARO[2] - pz, -0.12, baila(funcion)) });
  const saca = () => { const n = numeros(); return [...n.bolas, n.pelota, n.aro, n.tarima]; };

  /** La tarde en que la carpa sube, o baja: dos tiran de las cuerdas, la panadera clava las estacas y el músico les lleva el compás. */
  function carpa() {
    const TIRON = 3.2, jala = (f, lado) => (t) => { const u = ciclo(t + f, TIRON) / TIRON, k = u < 0.55 ? paso(0, 0.55, u) : 1 - paso(0.55, 1, u); return { propio: true, manos: [JALA(lado, 0, (lado > 0 ? 2 : 17) - 9 * k), JALA(lado, 1, (lado > 0 ? 17 : 2) - 9 * k)], baja: -0.15 + 0.35 * k, cielo: 0.35 * (1 - k), mece: 0.5 * sin(u * 2 * PI) }; };
    const clava = (t) => { const u = ciclo(t, 1.9), k = paso(0, 0.95, u) * (1 - paso(1, 1.45, u)); return { propio: true, manos: [V.reposa, { capas: [[V.agarra, 1], [V.brindis, k]] }], baja: 0.75 - 0.4 * k, mece: 0.15 * sin(t) }; };
    const anima = (f) => (t) => { const u = ciclo(t + f, 9), k = entre(u, 5, 5.6, 7.4, 8); return { propio: true, manos: [[V.junta, ARRIBA, k], [V.junta, ARRIBA, k]], cielo: 0.4, gira: 0.2 * sin(t * 0.7 + f), brinca: u > 5.6 && u < 7.4 ? ((u - 5.6) % 0.6) / 0.6 : 0, mece: 0.3 * sin(t * 1.4) }; };
    return {
      estan: {
        cartero: en(...A, MIRA, jala(0, 1)), globero: en(...B, -MIRA, jala(TIRON / 2, -1)), panadera: en(9.6, 108.4, 0.5, clava), musico: en(27.4, 108.2, -0.5, toca),
        osezna: enPista(-1.3, 0.4, 0.15, anima(0)), osezno: enPista(1.3, 0.5, -0.15, anima(0.5)),
      },
      saca: () => [pieza('cuerdas de la carpa', cuerdas, 0, 0, 0), pieza('estaca del circo', () => enGrupo((m) => m.cil(0.1, 0.06, 1.5, MADC, { y: 0.55, n: 9 }).torno([[0.1, 1.16], [0.14, 1.22], [0.1, 1.28]], ROJO, { n: 12 })), 10.8, suelo(10.8, 109.8), 109.8)],
      lleva: () => [lleva('panadera', 'mazo', 1, mazo, V.agarra)],
    };
  }
  return {
    carpa,
    ensayo: () => ({ estan: { ...artistas(false), musico: en(12.5, 105.6, 0.42, toca), abuela: en(24.6, 107, -0.62, quieto(0)) }, saca, mueve: mueve(false) }),
    funcion: () => ({
      luz: [px, YP + 3.4, pz + 3.4, 15],
      estan: { ...artistas(true), musico: en(12.7, 104.0, 0.42, toca), abuela: en(10.9, 108.2, 0.72, publico(1, 0.15)), panadera: en(8.7, 110.7, 0.95, publico(2, 0.1)), maestra: en(24.2, 106.4, -0.5, publico(3, -0.15)), cartero: en(26.0, 109.0, -0.8, publico(4, -0.12)) },
      saca: () => [...saca(), pieza('papelillos del circo', () => papelillos(CONFETI, undefined, false, [px - 8, px + 8, pz - 6, pz + 5]), 0, 0, 0)],
      mueve(t) { mueve(true)(t); CONFETI.value = 0.55 * entre(ciclo(t, VUELTA), VUELTA - 6, VUELTA - 4.6, VUELTA - 1.4, VUELTA); },
    }),
  };
}
const CONFETI = { value: 0 };
