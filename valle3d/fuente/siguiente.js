// (555) La montaña que sigue: más alta que esta, al otro lado del lago. Solo se ve desde la cumbre (otra-orilla.js). Las nubes la tapan y se van
// abriendo conforme «Tú» sube; el día que se llega a la cumbre se ve entera. Su camino todavía no tiene ni un farol. A sus pies, el apeadero de la
// otra orilla, adonde cada tanto llega un tren.
import * as T from 'three';
import { brillo, halos } from './camino.js';
import { mate } from './materiales.js';
import { fbm, mezcla, Modelo, paso, ruido, semilla, tinta } from './util.js';

const { abs, atan2, cos, exp, hypot, max, min, PI, sin } = Math;
/** Dónde está, visto desde la cumbre: el rumbo y los metros hasta su centro; y la altura de quien la mira. */
const F = 0.88, LEJOS = 880, ALTO = 190, OJO = 55;
/** Sus picos: [a la derecha, hacia acá, alto, ancho del pie, semilla]. El primero manda. */
const PICOS = [[0, 0, ALTO, 250, 4], [84, 14, 146, 220, 19], [-74, 30, 112, 230, 33], [-158, 40, 82, 190, 61], [172, 40, 92, 190, 71], [-20, 128, 62, 170, 47]];

/** La altura del suelo a `u` metros a la derecha de su centro y `w` hacia acá: aristas que bajan del pico y canales entre ellas. */
function alza(u, w) {
  let y = -20;
  for (const [a, b, H, R, s] of PICOS) {
    const x = u - a, z = w - b, r = hypot(x, z), g = atan2(x, z), k = r / R;
    const arista = 1 - abs(2 * ruido(g * 1.9 + s, k * 1.1) - 1), fina = 1 - abs(2 * ruido(g * 5.2 + s * 3, k * 3.4) - 1);
    const q = k * (1.24 - 0.36 * arista - 0.13 * fina * paso(0.03, 0.3, k));
    if (q < 1) y = max(y, H * (1 - q) ** (s === 4 ? 1.34 : 1.1) - 20 * paso(0.8, 1, q));
  }
  return y + (fbm(u * 0.021 + 7, w * 0.021, 3) - 0.5) * 13 * paso(-10, 60, y);
}

function monte() {
  const N = 132, M = 30, P = [], pos = [], col = [], c = new T.Color(), tono = (l) => l.map(tinta);
  const [bosque, prado, roca, rocaC, nieve, nieveS] = tono(['#4b8a70', '#6c9f7a', '#7c90a6', '#9caebd', '#f3f7fb', '#cfdceb']);
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    const g = mezcla(-1.95, 1.95, i / N), r = 340 * (j / M) ** 1.12 * (1 + (ruido(i * 0.9, j) - 0.5) * 0.03), u = sin(g) * r, w = cos(g) * r;
    P.push(new T.Vector3(u, alza(u, w), w));
  }
  const a = new T.Vector3(), b = new T.Vector3(), n = new T.Vector3();
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const q = j * (N + 1) + i, cara = (i + j) % 2 ? [[q, q + N + 1, q + 1], [q + 1, q + N + 1, q + N + 2]] : [[q, q + N + 1, q + N + 2], [q, q + N + 2, q + 1]];
    for (const t of cara) {
      const [p0, p1, p2] = t.map((k) => P[k]);
      n.crossVectors(a.subVectors(p1, p0), b.subVectors(p2, p0));
      if (n.lengthSq() < 1e-6) continue;
      n.normalize();
      const y = (p0.y + p1.y + p2.y) / 3, x = (p0.x + p1.x + p2.x) / 3, z = (p0.z + p1.z + p2.z) / 3, o = ruido(x * 0.035 + 3, z * 0.035 + y * 0.02), llano = abs(n.y), h = y / ALTO + (o - 0.5) * 0.12;
      c.copy(bosque).lerp(prado, paso(0.13, 0.25, h)).lerp(ruido(x * 0.06, y * 0.05) > 0.5 ? roca : rocaC, paso(0.24, 0.33, h + (0.6 - llano) * 0.12));
      if (h + (llano - 0.52) * 0.34 > 0.56) c.copy(nieve).lerp(nieveS, n.x > 0.1 ? 0.75 : o * 0.35);
      c.multiplyScalar(0.96 + ruido(i * 1.7, j * 2.3) * 0.08);
      for (const p of [p0, p1, p2]) { pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** El camino, del pie a la punta en zigzag: una cinta clara pegada a la ladera. */
function camino() {
  const n = 420, pos = [], ix = [], p = (s) => { const w = mezcla(196, 7, s ** 0.86), u = sin(s * PI * 9) * mezcla(46, 3, s ** 0.62) + mezcla(-34, 1, s ** 0.7); return new T.Vector3(u, alza(u, w), w); };
  // Se acerca un poco a quien mira: así no se mete en la ladera y sigue viéndose en su sitio.
  const ojo = new T.Vector3(0, OJO, LEJOS), e = new T.Vector3(), t = new T.Vector3(), N = new T.Vector3(), l = new T.Vector3();
  for (let i = 0; i <= n; i++) {
    const s = i / n, a = p(s), an = mezcla(1.9, 1, s);
    t.subVectors(p(min(1, s + 0.004)), p(max(0, s - 0.004))).normalize();
    N.set(alza(a.x - 6, a.z) - alza(a.x + 6, a.z), 12, alza(a.x, a.z - 6) - alza(a.x, a.z + 6)).normalize();
    l.crossVectors(t, N).normalize();
    for (const k of [-1, 1]) { e.copy(a).addScaledVector(l, an * k).lerp(ojo, 0.011); pos.push(e.x, e.y, e.z); }
    if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

/** Los bancos de nubes que la tapan: [a la derecha, alto de la base, hacia acá, ancho, semilla]. Los de cada lado se van juntos. */
const BANCOS = [
  [[-92, 66, 214, 280, 3], [-44, 104, 168, 230, 8], [-26, 142, 112, 175, 15]],
  [[104, 76, 206, 290, 5], [58, 116, 150, 220, 11], [30, 154, 92, 165, 21]],
];
function banco(lista, material, base) {
  const en = [], dato = [];
  for (const [u, y, w, ancho, s] of lista) {
    const az = semilla(s * 131), n = 12, pico = 0.36 + az() * 0.28;
    for (let i = 0; i < n + 5; i++) {
      const suelto = i >= n, t = suelto ? pico + (az() - 0.5) * 0.4 : i / (n - 1), sube = exp(-(((t - pico) / 0.3) ** 2)), r = ancho * (suelto ? 0.075 + az() * 0.04 : 0.062 + 0.09 * sube + az() * 0.03);
      en.push(u + (t - 0.5) * ancho * 0.94, y + (suelto ? ancho * (0.09 + az() * 0.07) : r * (0.3 + 0.5 * sube * az())), w + (az() - 0.5) * 22, r);
      dato.push(y, s, (t - 0.5) * 2, az());
    }
  }
  const g = new T.InstancedBufferGeometry();
  g.index = base.index;
  g.setAttribute('position', base.attributes.position);
  g.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(en), 4));
  g.setAttribute('dato', new T.InstancedBufferAttribute(new Float32Array(dato), 4));
  g.instanceCount = en.length / 4;
  const m = new T.Mesh(g, material);
  m.frustumCulled = false;
  return m;
}

// ── El tren de la otra orilla ──
/** La vía corre sobre arcos, por la orilla, a `VIA` metros de alto y `RIEL` de la cumbre: del cerro del poniente (`DE`) al apeadero (`HASTA`). */
const VIA = 10, RIEL = 447, DE = 1.12, HASTA = 0.79, COCHES = 4;
/** ¿Ese punto cae en la vía o en el apeadero? Ahí no se plantan pinos. */
export const enLaVia = (f, R) => f > HASTA - 0.1 && R > RIEL - 9 && R < RIEL + 17;
/** Cada cuánto viene, y sus tiempos: llega, espera y se devuelve. */
const VUELTA = 150, VIENE = 34, ESPERA = 60, SE_VA = 94;
/** Por dónde va en el segundo `t`, de 0 (tras el cerro) a 1 (en el andén). */
export function trenDeEnfrente(t) {
  const s = ((t % VUELTA) + VUELTA) % VUELTA, suave = (k) => k * k * (3 - 2 * k);
  return s < VIENE ? suave(s / VIENE) : s < ESPERA ? 1 : s < SE_VA ? 1 - suave((s - ESPERA) / (SE_VA - ESPERA)) : 0;
}
function linea(alli) {
  const m = new Modelo(), v = new Modelo(), P = '#d8c7a2', PO = '#a8946f', n = 34;
  for (let i = 0; i < n; i++) {
    const f = mezcla(HASTA - 0.05, DE, (i + 0.5) / n), [x, z] = alli(f, RIEL), largo = ((DE - HASTA + 0.05) / n) * RIEL;
    m.en({ x, y: 0, z, ry: -f }, () => {
      m.bloque(largo + 0.3, 2, 6, P, { y: VIA - 1, r: 0.1 });
      m.bloque(2.6, VIA + 3, 4.6, PO, { x: -largo / 2, y: VIA / 2 - 2.5, r: 0.1 });
    });
  }
  const [x, z] = alli(HASTA, RIEL + 5);
  m.en({ x, y: VIA - 1, z, ry: -HASTA + PI }, () => {
    m.bloque(34, 2.4, 9, '#e6d8b8', { y: 0, r: 0.1 });
    m.bloque(17, 8.4, 7, '#f3e6c8', { y: 5, z: -1, r: 0.15 });
    const T3 = new T.Shape();
    T3.moveTo(-10.5, 0).lineTo(10.5, 0).lineTo(0, 6.4).lineTo(-10.5, 0);
    m.placa(T3, 9, '#c9502f', { y: 9, z: -5.5 });
    for (const k of [-5, 0, 5]) { m.bloque(2.4, k ? 3 : 4.6, 0.4, '#5b4632', { x: k, y: k ? 5.4 : 3.6, z: 2.6 }); v.bloque(1.8, k ? 2.4 : 3.8, 0.4, '#ffdf9e', { x: k, y: k ? 5.4 : 3.6, z: 2.8 }); }
  });
  return [m.geometria(), v.geometria()];
}
function coches() {
  const m = new Modelo(), v = new Modelo();
  for (let i = 0; i < COCHES; i++) {
    const x = (i - (COCHES - 1) / 2) * 12.6;
    m.bloque(11.6, 5.2, 4.6, i < COCHES - 1 ? '#2f6f8f' : '#c4472e', { x, y: 4, r: 0.4 });
    m.bloque(11.9, 0.9, 5, '#f1e4c6', { x, y: 6.9, r: 0.2 });
    m.bloque(10.6, 1.2, 3.8, '#2b2a33', { x, y: 0.9 });
    for (const k of [-3.4, 0, 3.4]) v.bloque(2.1, 1.8, 4.8, '#ffe2a6', { x: x + k, y: 4.7 });
  }
  return [m.geometria(), v.geometria()];
}

/**
 * @param {(f: number, R: number) => number[]} alli un punto a `R` metros de la cumbre, en el rumbo `f`
 * @param {T.Mesh} nube un banco de nubes de los del cielo: de ahí salen la bola y su material
 * @param {string} tinte el color que toma lo lejano de noche
 */
export function siguiente(alli, nube, tinte) {
  const G = new T.Group(), [x, z] = alli(F, LEJOS), lejano = mate({}, { color: tinte });
  const monteG = new T.Group();
  monteG.position.set(x, 0, z);
  monteG.rotation.y = PI - F;
  const lados = BANCOS.map((l) => banco(l, /** @type {T.Material} */ (nube.material), nube.geometry));
  monteG.add(new T.Mesh(monte(), lejano), new T.Mesh(camino(), mate({ vertexColors: false, color: '#dccba6', side: T.DoubleSide }, { color: tinte })), ...lados);
  const [via, luces] = linea(alli), [caja, ventanas] = coches(), tren = new T.Group(), prende = brillo({ vertexColors: true }), [ex, ez] = alli(HASTA, RIEL);
  tren.add(new T.Mesh(caja, mate()), new T.Mesh(ventanas, prende));
  G.add(monteG, new T.Mesh(via, mate()), new T.Mesh(luces, prende), halos([[ex, VIA + 5, ez, 15], [ex + 12, VIA + 6, ez + 8, 9]], '#ffb45a', 0.8), tren);
  let abre = -1;
  return {
    grupo: G,
    /** Cuánto se ha destapado, de 0 a 1. */
    get abre() { return abre; },
    /** `sube`: por dónde va «Tú», de 0 a 1. `llega`: hoy se llegó a la cumbre. */
    mueve(t, dt, { sube = 0, llega = false, deUna = false } = {}) {
      const va = llega ? 1 : 0.86 * paso(0.2, 0.97, sube);
      abre = abre < 0 || deUna ? va : abre + (va - abre) * (1 - exp(-dt * 0.35));
      lados.forEach((l, i) => { l.position.set((i ? 1 : -1) * abre * 235, -abre * 46, abre * 20); });
      const k = trenDeEnfrente(t), f = mezcla(DE, HASTA + 0.092, k), [a, b] = alli(f, RIEL);
      tren.visible = k > 0;
      tren.position.set(a, VIA, b);
      tren.rotation.y = -f;
    },
  };
}
