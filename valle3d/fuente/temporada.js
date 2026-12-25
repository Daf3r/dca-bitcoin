// Lo que cambia con los meses fuera de la plaza: la milpa al pie de la montaña, que se siembra en mayo, jilotea en julio, se dobla en agosto,
// se tapisca en noviembre y queda en rastrojo; los azacuanes que cruzan en octubre y en abril; y el pez que salta en la laguna. Cuándo toca
// cada cosa lo dice la app (`cielo.js: milpa, faenaDelDia, azacuanes`); aquí, cómo se ve.
import * as T from 'three';
import { hoja } from './animales.js';
import { TOMA as POSE } from './gestos.js';
import { BORDE } from './maqueta-corte.js';
import { U, mate } from './materiales.js';
import { oso } from './osos.js';
import { AGUA, altura } from './terreno.js';
import { Modelo, paso, semilla } from './util.js';
import { sombras } from './vida.js';

/** La parcela: su centro, su giro y su medida, en el prado que queda entre el sendero y la laguna. */
export const MILPA = { x: 13.2, z: 98.6, ry: -0.12, an: 9.6, al: 5 };
const co = Math.cos(MILPA.ry), se = Math.sin(MILPA.ry);
/** Un punto de la parcela (`u` a lo ancho, `v` hacia quien mira) en el valle. */
const aqui = (u, v) => [MILPA.x + u * co + v * se, MILPA.z - u * se + v * co];
/** Lo que hay sembrado al azar no se mete en la parcela. */
export const enMilpa = (x, z, r = 0) => { const a = x - MILPA.x, b = z - MILPA.z; return Math.abs(a * co - b * se) < MILPA.an / 2 + r && Math.abs(a * se + b * co) < MILPA.al / 2 + r; };

const SURCOS = 4, MATAS = 10, HOJA = [[0, 0.03], [0.12, 0.085], [0.5, 0.075], [0.85, 0.035], [1, 0]];
/** Una mazorca en su tusa, con los pelitos del jilote. */
const mazorca = (m, o, seca) => m.en(o, () => {
  m.torno([[0, 0], [0.085, 0.05], [0.115, 0.2], [0.09, 0.38], [0.03, 0.5], [0, 0.52]], seca ? '#e8cf93' : '#9ccc5b', { n: 10 });
  if (seca) m.torno([[0.075, 0.2], [0.088, 0.32], [0.055, 0.47], [0, 0.55]], '#ffc23d', { n: 10, x: 0.035, z: 0.03 });
  else for (const a of [-0.35, 0, 0.35]) m.tubo([[0, 0.49, 0], [a * 0.12, 0.6, 0.02], [a * 0.3, 0.64, 0.05]], 0.016, '#d9824f', { n: 5, tramos: 5 });
});
/** Una mata de maíz en la etapa que toca, de unos 3 m cuando ya jilotea. */
function maiz(etapa) {
  const m = new Modelo(), seca = etapa === 'doblada' || etapa === 'tapisca', verde = ['#4b8f3a', '#86bf4e'], paja = ['#b98f4d', '#e2c27c'];
  const hojas = (n, y0, y1, largo, color) => { for (let i = 0; i < n; i++) hoja(m, largo * (1 - i * 0.05), HOJA, 0.02, color, { x: 0, y: y0 + ((y1 - y0) * i) / Math.max(1, n - 1), z: 0, ry: i * 2.5 + 0.4, rx: 0.62, dobla: 0.95, lleno: 0.1, n: 8 }); };
  if (etapa === 'siembra') {
    m.tubo([[0, -0.1, 0], [0.01, 0.2, 0], [0, 0.42, 0.01]], 0.045, '#7fb94c', { n: 6, tramos: 4 });
    hojas(4, 0.12, 0.4, 0.62, verde);
  } else if (!seca) {
    m.tubo([[0, -0.1, 0], [0.03, 1.2, 0], [0, 2.5, 0.02]], 0.06, '#6da545', { n: 7, tramos: 6 });
    hojas(8, 0.35, 2.25, 1.1, verde);
    // La espiga, arriba, y dos jilotes.
    for (let i = 0; i < 5; i++) m.tubo([[0, 2.45, 0], [Math.cos(i * 1.257) * 0.07, 2.75, Math.sin(i * 1.257) * 0.07], [Math.cos(i * 1.257) * 0.22, 2.98, Math.sin(i * 1.257) * 0.22]], 0.024, '#f0c65a', { n: 5, tramos: 5 });
    m.tubo([[0, 2.45, 0], [0, 3.12, 0]], 0.026, '#f0c65a', { n: 5, tramos: 2 });
    mazorca(m, { x: 0.05, y: 1.25, z: 0.04, rz: -0.38, ry: 0.4 });
    mazorca(m, { x: -0.05, y: 1.62, z: 0.02, rz: 0.4, ry: -0.5 });
  } else {
    // Doblada: la caña se quiebra a media altura y la mazorca queda boca abajo, para que no le entre el agua.
    m.tubo([[0, -0.1, 0], [0.02, 0.8, 0], [0, 1.52, 0]], 0.058, '#c39a55', { n: 7, tramos: 5 }).tubo([[0, 1.5, 0], [0.2, 1.62, 0.02], [0.44, 1.3, 0.04], [0.52, 0.86, 0.05]], 0.045, '#cda664', { n: 7, tramos: 8 });
    hojas(4, 0.3, 1.25, 0.85, paja);
    for (const [x, y, a] of [[0.3, 1.55, 2.2], [0.46, 1.2, 2.7]]) hoja(m, 0.72, HOJA, 0.02, paja, { x, y, z: 0.04, rz: -a, dobla: 0.2, lleno: 0.1, n: 8 });
    mazorca(m, { x: 0.4, y: 1.36, z: 0.09, rz: -2.85 }, etapa === 'tapisca');
    if (etapa === 'doblada') mazorca(m, { x: 0.04, y: 1.05, z: 0.06, rz: -2.6, ry: 1.2 }, true);
  }
  return m.geometria();
}
/** La tierra labrada, con sus surcos, y lo que hay entre las matas en cada etapa. */
function tierra(etapa) {
  const m = new Modelo(), az = semilla(77), NX = 44, NZ = 26, p = [], ix = [], { an, al } = MILPA;
  const lomo = (v) => 0.13 * Math.cos((v / al + 0.5) * SURCOS * 6.2832 + Math.PI) + 0.1;
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const u = (i / NX - 0.5) * (an + 0.9), v = (j / NZ - 0.5) * (al + 0.7), orilla = 0.035 * Math.sin(u * 2.3 + v) + 0.025 * Math.sin(v * 4.1 - u * 1.4), borde = Math.min(1, (0.97 + orilla - (Math.abs(u / (an / 2 + 0.45)) ** 5 + Math.abs(v / (al / 2 + 0.35)) ** 5) ** 0.2) * 7), [x, z] = aqui(u, v);
    p.push(x, altura(x, z) + (borde <= 0.02 ? -0.14 : 0.05 * borde + lomo(v) * borde + (az() - 0.5) * 0.045), z);
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  m.pon(g, (x, y, z, i) => ['#7a5136', '#855a3c', '#6f4a31'][(i * 7 + (i >> 3)) % 3]);
  const pon = (u, v, f) => { const [x, z] = aqui(u, v); m.en({ x, y: altura(x, z), z, ry: MILPA.ry }, f); };
  // El zacate se mete por la orilla.
  for (let i = 0; i < 46; i++) {
    const a = i * 0.1366 + az() * 0.1, c = Math.cos(a), n = Math.sin(a), r = (Math.abs(c / (an / 2 + 0.4)) ** 5 + Math.abs(n / (al / 2 + 0.3)) ** 5) ** -0.2;
    pon(c * r, n * r, () => { for (let k = 0; k < 4; k++) hoja(m, 0.34 + az() * 0.3, [[0, 0.03], [0.4, 0.05], [1, 0]], 0.015, k % 2 ? '#5fa84e' : '#7cba57', { x: (az() - 0.5) * 0.34, y: -0.04, z: (az() - 0.5) * 0.2, ry: az() * 6.28, rx: 0.25 + az() * 0.3, dobla: 0.25, lleno: 0.1, n: 5 }); });
  }
  // El ayote crece entre el maíz: guía, hojas anchas y su fruto cuando la milpa ya está doblada.
  if (etapa !== 'siembra' && etapa !== 'rastrojo') for (const [u, v, k, gi] of [[-3.6, 2.35, 1, 0.3], [0.9, 2.5, 1.15, 1.2], [3.7, 2.3, 0.9, 2.2]]) pon(u, v, () => {
    for (let i = 0; i < 5; i++) m.torno([[0, 0.1], [0.16, 0.12], [0.3, 0.05], [0.34, 0]], i % 2 ? '#5f9c46' : '#76b052', { x: Math.cos(gi + i * 1.3) * 0.62, y: 0.16 + (i % 2) * 0.1, z: Math.sin(gi + i * 1.3) * 0.34, rx: 0.3, n: 9 });
    if (etapa === 'jilote') m.torno([[0, 0], [0.05, 0.1], [0.17, 0.24], [0.14, 0.23], [0.03, 0.1]], '#ffb52e', { x: 0.1, y: 0.2, z: 0.3, rx: 0.5, n: 8 });
    else {
      for (let i = 0; i < 9; i++) m.esfera(1, ['#e98a2b', '#f5a13a'], { x: Math.cos(i * 0.698) * 0.2 * k, y: 0.3 * k, z: 0.16 + Math.sin(i * 0.698) * 0.2 * k, sx: 0.21 * k, sy: 0.29 * k, sz: 0.21 * k, n: 10 });
      m.tubo([[0, 0.5 * k, 0.16], [0.03, 0.68 * k, 0.17], [0.13, 0.76 * k, 0.2]], 0.045 * k, '#6f8a3c', { n: 6, tramos: 5 });
    }
  });
  if (etapa === 'rastrojo') {
    // Los tocones de la caña y la hoja seca en el suelo; el resto, en manojos parados.
    for (let s = 0; s < SURCOS; s++) for (let i = 0; i < MATAS; i++) {
      const u = (i - (MATAS - 1) / 2) * 0.94 + (az() - 0.5) * 0.2, v = (s + 0.5 - SURCOS / 2) * (al / SURCOS), h = 0.3 + az() * 0.22;
      if ([[-2.9, -0.5], [0.5, 0.2], [3.4, -0.7]].some(([a, b]) => Math.hypot(a - u, b - v) < 0.95)) continue;
      pon(u, v, () => { m.cil(0.06, 0.055, h, ['#a9803f', '#dcb978'], { y: 0.15 + h / 2, rz: (az() - 0.5) * 0.35, n: 7 }); if (az() < 0.5) hoja(m, 0.6, HOJA, 0.02, '#d8b671', { y: 0.22, rx: 1.35, ry: az() * 6, dobla: 0.1, lleno: 0.1, n: 6 }); });
    }
    for (const [u, v, k] of [[-2.9, -0.5, 1], [0.5, 0.2, 1.12], [3.4, -0.7, 0.95]]) pon(u, v, () => m.en({ y: 0.12, s: k }, () => {
      for (let i = 0; i < 22; i++) { const a = i * 0.2856, r = 0.62 + (i % 3) * 0.05; m.tubo([[Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * 0.2, 1.42, Math.sin(a) * 0.2], [Math.cos(a) * 0.46, 2.16 + (i % 4) * 0.08, Math.sin(a) * 0.46]], 0.06, i % 3 ? ['#b98d4a', '#e6c884'] : ['#a67c3c', '#d3ad68'], { n: 5, tramos: 7 }); }
      for (let i = 0; i < 12; i++) hoja(m, 0.8, HOJA, 0.02, i % 2 ? '#e2c27c' : '#cda664', { x: Math.cos(i * 0.52) * 0.3, y: 1.66, z: Math.sin(i * 0.52) * 0.3, ry: -i * 0.52 + 1.57, rx: 0.75, dobla: 0.8, lleno: 0.1, n: 7 });
      m.torno([[0.235, -0.06], [0.275, 0], [0.235, 0.06]], '#8a5a2c', { y: 1.42, n: 16 });
    }));
  }
  return m.geometria();
}
/** El espantapájaros: camisa vieja, sombrero de palma y un zanate que no le tiene miedo. */
function espanta() {
  const m = new Modelo(), paja = (o, n = 7) => m.en(o, () => { for (let i = 0; i < n; i++) m.tubo([[0, 0, 0], [Math.cos(i * 0.9) * 0.05, 0.12, Math.sin(i * 0.9) * 0.05], [Math.cos(i * 0.9) * 0.12, 0.26, Math.sin(i * 0.9) * 0.12]], 0.022, i % 2 ? '#e8c56a' : '#d3a848', { n: 5, tramos: 4 }); });
  m.cil(0.09, 0.075, 2.5, '#8a5a34', { y: 1.1, n: 9 }).cil(0.06, 0.06, 2.5, '#9b6840', { y: 1.82, rz: Math.PI / 2, n: 9 });
  // La camisa: cuerpo que se ensancha y dos mangas sobre el palo.
  m.torno([[0, 0.78], [0.16, 0.76], [0.3, 0.68], [0.33, 0.4], [0.4, -0.08], [0.43, -0.12], [0.38, -0.1], [0, 0]], '#c8513c', { y: 1.28, sz: 0.72, n: 22 });
  for (const l of [-1, 1]) {
    m.torno([[0, 0], [0.16, 0], [0.17, 0.2], [0.21, 0.74], [0.18, 0.75], [0, 0.6]], '#c8513c', { x: l * 0.22, y: 1.83, rz: -l * 1.57, n: 14 });
    paja({ x: l * 0.93, y: 1.82, rz: -l * 1.57 });
  }
  paja({ y: 1.24, rx: Math.PI, s: 1.3 }, 11);
  m.bloque(0.22, 0.24, 0.03, '#f2c14e', { x: 0.13, y: 1.62, z: 0.265, rz: 0.12, r: 0.02 });
  for (const y of [1.88, 1.7, 1.52]) m.esfera(0.028, '#fff3d6', { x: -0.05, y, z: 0.245 + (1.88 - y) * 0.09, n: 8 });
  // La cabeza de costal, con botones por ojos y la sonrisa cosida.
  m.esfera(0.31, ['#d9bb84', '#edd6a6'], { y: 2.34, sy: 1.06, sz: 0.94, n: 20 }).torno([[0.17, -0.05], [0.2, 0], [0.17, 0.05]], '#8a5a2c', { y: 2.06, n: 14 });
  for (const l of [-1, 1]) m.esfera(0.05, '#3a2a28', { x: l * 0.115, y: 2.38, z: 0.262, sz: 0.5, n: 10 });
  m.tubo([[-0.13, 2.25, 0.265], [0, 2.2, 0.292], [0.13, 2.25, 0.265]], 0.014, '#7a4030', { n: 5, tramos: 8 });
  m.torno([[0, 0.34], [0.12, 0.33], [0.2, 0.22], [0.235, 0.02], [0.5, -0.05], [0.53, -0.03], [0.5, -0.02], [0.24, 0.05], [0, 0.36]], ['#d3a548', '#f0cf7c'], { y: 2.56, rz: 0.08, n: 26 }).torno([[0.232, 0.03], [0.25, 0.06], [0.225, 0.13]], '#2f7f86', { y: 2.56, rz: 0.08, n: 22 });
  return m.geometria();
}

/** El ave: alas abiertas, un poco en alto. La bandada la mueve con instancias; el aleteo es su alto. */
function azacuan() {
  const m = new Modelo();
  m.esfera(1, ['#4a3a34', '#6e564a'], { sx: 0.16, sy: 0.13, sz: 0.52, n: 10 }).esfera(0.13, '#5b463c', { z: 0.52, n: 8 });
  hoja(m, 0.6, [[0, 0.09], [0.6, 0.18], [1, 0.2]], 0.02, '#54423a', { z: -0.42, rx: -1.57, lleno: 0.1, n: 5 });
  for (const l of [-1, 1]) hoja(m, 1.45, [[0, 0.2], [0.35, 0.27], [0.7, 0.2], [1, 0.05]], 0.02, ['#5b463c', '#3c2f2b'], { x: l * 0.08, y: 0.02, z: 0.06, rz: -l * 1.12, ry: l * 0.12, lleno: 0.1, n: 7 });
  return m.geometria();
}
/** El pez de la laguna: plateado, con su cola. */
function pez() {
  const m = new Modelo();
  m.torno([[0, -0.52], [0.1, -0.36], [0.19, 0], [0.15, 0.3], [0, 0.5]], ['#4fa3b8', '#c9eef0'], { sz: 0.6, n: 14 });
  for (const l of [-1, 1]) hoja(m, 0.34, [[0, 0.04], [0.6, 0.11], [1, 0.03]], 0.02, '#3c8ca6', { y: -0.46, rz: Math.PI + l * 0.5, lleno: 0.1, n: 5 });
  hoja(m, 0.24, [[0, 0.13], [1, 0.03]], 0.02, '#3c8ca6', { x: 0.13, y: 0.02, rz: -0.9, lleno: 0.1, n: 4 });
  for (const l of [-1, 1]) m.esfera(0.028, '#22323f', { x: 0.06, y: 0.32, z: l * 0.075, n: 6 });
  return m.geometria();
}

/** El chuzo para sembrar: un palo largo con punta; se cuelga de la mano. */
const CLAVA = { en: [30, 41, 22], dedos: [-0.2, 0.15, 1], palma: [-1, 0, 0.1], polo: [42, 24, -4] };
const chuzo = () => { const m = new Modelo(); m.cil(1.7, 1.5, 62, ['#8a5a34', '#b07c4a'], { y: 0, n: 9 }).cil(0.2, 1.7, 9, '#5d6a72', { y: -35, n: 9 }); const o = new T.Mesh(m.geometria(), mate()); o.castShadow = true; return o; };
/** Lo cosechado: un canasto de mazorcas y dos ayotes en el suelo. */
const cosecha = () => {
  const m = new Modelo();
  m.torno([[0, 0], [0.5, 0], [0.62, 0.3], [0.7, 0.62], [0.74, 0.66], [0.68, 0.68], [0.6, 0.6], [0, 0.5]], ['#a26c38', '#cf9a58'], { n: 22 });
  for (const y of [0.18, 0.36, 0.54]) m.torno([[0.55 + y * 0.2, y - 0.03], [0.6 + y * 0.2, y], [0.55 + y * 0.2, y + 0.03]], '#8a5a2c', { n: 22 });
  for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.08 + (i / 12) * 0.44; mazorca(m, { x: Math.cos(a) * r, y: 0.66 - r * 0.16, z: Math.sin(a) * r, rz: Math.cos(a) * 0.9 + 0.5, rx: Math.sin(a) * 0.9 }, true); }
  for (const [x, z, k] of [[1.15, 0.2, 1.1], [1.0, -0.55, 0.85]]) { for (let i = 0; i < 9; i++) m.esfera(1, ['#e98a2b', '#f5a13a'], { x: x + Math.cos(i * 0.698) * 0.2 * k, y: 0.27 * k, z: z + Math.sin(i * 0.698) * 0.2 * k, sx: 0.21 * k, sy: 0.28 * k, sz: 0.21 * k, n: 12 }); m.tubo([[x, 0.46 * k, z], [x + 0.03, 0.62 * k, z], [x + 0.12, 0.7 * k, z + 0.03]], 0.045 * k, '#6f8a3c', { n: 6, tramos: 5 }); }
  const o = new T.Mesh(m.geometria(), mate());
  o.castShadow = o.receiveShadow = true;
  o.scale.setScalar(1.2);
  return o;
};

const N = 27, SALTO = 1.5, CADA = 46, AGUAS = [[33.6, 96.9], [35.4, 98.6], [32.4, 98.9], [33.4, 94.4]];
export function temporada() {
  const G = new T.Group(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), W = new T.Vector3(), campo = new T.Group(), sombra = sombras(2);
  let etapa = '', faena = '', peon = null, cosas = null, pasan = false, bandada = null, toque = -99, brinco = NaN, salto = AGUAS[0], suelo = null, matas = null, mono = null;
  G.add(campo);
  const pinta = (g, capa = 0) => { const o = new T.Mesh(g, mate({ side: T.DoubleSide })); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; if (capa) o.layers.set(capa); return o; };
  // El pez y sus dos anillos en el agua.
  const p = pinta(pez(), 1), aro = () => { const o = new T.Mesh(new T.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#eafcff', transparent: true, depthWrite: false })); o.layers.set(1); o.visible = false; return o; }, aros = [aro(), aro()];
  p.visible = false;
  G.add(p, ...aros);

  function siembra(cual, brote) {
    if (cual === etapa && cual !== 'siembra') return;
    for (const o of [suelo, matas]) if (o) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); }
    etapa = cual;
    suelo = matas = null;
    if (!cual) { if (mono) mono.visible = false; return; }
    campo.add(suelo = pinta(tierra(cual)));
    if (cual !== 'rastrojo') {
      const az = semilla(41), l = [], { al } = MILPA;
      for (let s = 0; s < SURCOS; s++) for (let i = 0; i < MATAS; i++) {
        const u = (i - (MATAS - 1) / 2) * 0.94 + (az() - 0.5) * 0.16, v = (s + 0.5 - SURCOS / 2) * (al / SURCOS) + (az() - 0.5) * 0.1, k = 0.88 + az() * 0.24, g = az() * 6.28, falta = az();
        if (Math.hypot(u - 0.4, v + 0.6) < 0.75 || (cual === 'tapisca' && falta < 0.3)) continue;
        const [x, z] = aqui(u, v);
        // Doblada, la caña cae siempre hacia el mismo lado, más o menos.
        l.push([x, altura(x, z) + 0.16, z, k * (cual === 'siembra' ? 0.45 + 0.75 * brote : 1), cual === 'doblada' || cual === 'tapisca' ? (g / 6.28 - 0.5) * 1.5 : g]);
      }
      matas = new T.InstancedMesh(maiz(cual), mate({ side: T.DoubleSide }), l.length);
      l.forEach(([x, y, z, k, g], i) => matas.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, g, 0)), W.set(k, k, k))));
      matas.castShadow = matas.receiveShadow = true;
      matas.frustumCulled = false;
      campo.add(matas);
      mono ??= (() => { const o = pinta(espanta()), [x, z] = aqui(0.4, -0.6); o.position.set(x, altura(x, z), z); o.rotation.y = 0.05; o.scale.setScalar(1.24); campo.add(o); return o; })();
    }
    if (mono) mono.visible = cual !== 'rastrojo';
  }
  return {
    grupo: G,
    /** @param {{ milpa?: string, brote?: number, faena?: string, azacuanes?: '' | 'sur' | 'norte' }} d */
    pon(d = {}) {
      siembra(d.milpa ?? '', d.brote ?? 1);
      faena = d.faena ?? '';
      if (faena && !peon) {
        peon = oso('pescador', { alto: 3.55, fase: 2.2 });
        peon.guarda(true);
        cosas = { siembra: chuzo(), otras: cosecha() };
        peon.da(1, cosas.siembra, CLAVA);
        const [x, z] = aqui(-MILPA.an / 2 - 0.1, MILPA.al / 2 + 0.7);
        cosas.otras.position.set(x, altura(x, z), z);
        G.add(peon.obj, sombra, cosas.otras);
      }
      if (peon) {
        const [x, z] = aqui(-MILPA.an / 2 - 1.1, 1.2);
        peon.obj.visible = sombra.visible = Boolean(faena);
        peon.obj.position.set(x, altura(x, z), z);
        peon.obj.rotation.y = 0.75;
        cosas.siembra.visible = faena === 'siembra';
        cosas.otras.visible = Boolean(faena) && faena !== 'siembra';
        sombra.setMatrixAt(0, M.makeScale(3, 1, 2.2).setPosition(x, altura(x, z) + 0.03, z));
        sombra.setMatrixAt(1, M.makeScale(0, 0, 0));
        sombra.instanceMatrix.needsUpdate = true;
      }
      pasan = d.azacuanes ?? '';
      if (pasan && !bandada) {
        bandada = new T.InstancedMesh(azacuan(), mate({ side: T.DoubleSide }), N);
        bandada.frustumCulled = false;
        bandada.layers.set(1);
        G.add(bandada);
      }
      if (bandada) bandada.visible = Boolean(pasan);
    },
    /** Lo que ocupa quien trabaja la milpa: el muelle queda solo mientras tanto. */
    get enFaena() { return Boolean(faena); },
    salta(t) { toque = t; },
    /** @param {(sitios: number[][]) => number} [lejos] en cuál de esos sitios del agua no hay patos (patos.js) @param {boolean} [mesa] con la maqueta puesta */
    mueve(t, lejos, mesa = false) {
      if (peon?.obj.visible) {
        // Sembrando, clava el chuzo y espera a que caiga el grano; en la dobla y la tapisca, mira lo que falta y se da un respiro.
        const c = t % 3.4, hinca = paso(0.2, 0.9, c) * (1 - paso(1.2, 1.9, c)), r = t % 9, frente = paso(5, 5.8, r) * (1 - paso(7.4, 8.2, r));
        if (faena === 'siembra') peon.anima(t, { manos: [null, { ...CLAVA, en: [CLAVA.en[0], CLAVA.en[1] - 9 * hinca, CLAVA.en[2]] }], baja: 0.16 * hinca, mece: 0.3 * Math.sin(t * 0.9) });
        else peon.anima(t, { manos: [POSE.abre, [POSE.abre, POSE.frente ?? POSE.abre, frente]], mece: 0.5 * Math.sin(t * 1.1), cielo: 0.25 * frente });
      }
      if (bandada?.visible) {
        // Van despacio, casi sin aletear, en una fila larga que se abre y se cierra. En octubre, hacia el sur; en abril, de vuelta.
        const de = pasan === 'norte' ? -1 : 1, u = (t / 95) % 1, cx = de * (-150 + u * 300), sube = mesa ? 30 : 0;
        for (let i = 0; i < N; i++) {
          const f = Math.ceil(i / 2), l = i % 2 ? 1 : -1, x = cx - de * (f * 3.9 + 1.3 * Math.sin(i * 7.3)), y = 43 + sube + Math.sin(t * 0.21 + i * 0.7) * 1.6 + Math.cos(i * 3.1) * 2.4 - f * 0.25, z = -34 + l * f * 2.7 + Math.sin(i * 5.7) * 2;
          const bate = Math.max(0, Math.sin(t * 0.33 + i * 0.9) - 0.72) * 3.5, ala = 1 + bate * 1.3 * Math.sin(t * 7 + i);
          // (649) En la maqueta pasan por encima de la cumbre y solo sobre el valle: cada una crece al entrar y se encoge al salir. Sobre la mesa parecían rayones.
          const k = 2.3 * (mesa ? paso(BORDE.x0, BORDE.x0 + 16, x) * (1 - paso(BORDE.x1 - 16, BORDE.x1, x)) : 1);
          M.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, de * (Math.PI / 2 + 0.06 * Math.sin(t * 0.3 + i)), 0.1 * Math.sin(t * 0.4 + i * 1.7))), W.set(k, k * ala, k));
          bandada.setMatrixAt(i, M);
        }
        bandada.instanceMatrix.needsUpdate = true;
      }
      // El pez: solo de vez en cuando, o cuando tocan el agua.
      const n = Math.floor(t / CADA), solo = t - n * CADA - 21, s = t - toque < SALTO + 1.2 && t >= toque ? t - toque : solo, cual = toque > -9 && s === t - toque ? toque : n + 0.5, q = s / SALTO;
      // (613) Salta en el sitio que les quede más lejos a los patos, y ahí se queda hasta acabar.
      if (cual !== brinco && q > 0) { brinco = cual; salto = AGUAS[lejos ? lejos(AGUAS) : Math.floor(cual) % AGUAS.length]; }
      const [ax, az] = salto;
      p.visible = q > 0 && q < 1;
      if (p.visible) {
        const alto = 2.1 * (4 * q * (1 - q)) - 0.3;
        p.position.set(ax + (q - 0.5) * 2.1, AGUA + alto, az + (q - 0.5) * 0.5);
        p.rotation.set(0, 0.2, -Math.PI / 2 + Math.atan(1 - 2 * q) * 1.9 + 0.12 * Math.sin(t * 22));
      }
      aros.forEach((o, i) => {
        const e = (s - (i ? SALTO * 0.93 : 0.05)) / 1.15;
        o.visible = e > 0 && e < 1;
        if (!o.visible) return;
        o.position.set(ax + (i ? 0.95 : -0.95), AGUA + 0.05, az + (i ? 0.22 : -0.22));
        o.scale.setScalar(0.25 + 1.5 * paso(0, 1, e));
        o.material.opacity = 0.75 * (1 - e) * (1 - 0.45 * U.uNoche.value);
      });
    },
  };
}
