// Las palmas de mayo y su arco, que cada mapa puede hacer a su manera: uno con las suyas pone su `palmas-piezas.js`. Quién las lleva y por dónde, en palmas.js.
import * as T from 'three';
import { enCapa } from './enseres.js';
import { mate } from './materiales.js';
import { mezcla, Modelo, semilla } from './util.js';

const { sin, cos, PI, floor, max } = Math, [ROSA, ROJO, ORO, BLANCO, NARANJA, MORADO, CREMA] = ['#f2529c', '#e2382f', '#ffc632', '#ffffff', '#ff8a2a', '#9b5bd6', '#fff1c4'], HOJA = '#4f9a3f', TALLO = '#7aa246';
// ── Las flores ──
/** Una florecita de cinco pétalos que mira hacia `d`: pocas caras, que van muchas. */
function flor(l, [x, y, z], d, r, c, centro, hueso) {
  const a = new T.Vector3(d[0], d[1], d[2]).normalize(), b = new T.Vector3(0.3, 1, 0.2).cross(a).normalize(), e = b.clone().cross(a), en = (g, k, alto) => [0, 1, 2].map((i) => [x, y, z][i] + (b.getComponent(i) * cos(g) + e.getComponent(i) * sin(g)) * r * k + a.getComponent(i) * r * alto);
  for (let i = 0; i < 5; i++) {
    const g = i * 1.2566, p = [en(g, 0.1, 0.12), en(g - 0.52, 0.72, 0.3), en(g, 1.08, 0.18), en(g + 0.52, 0.72, 0.3)];
    l.push([[p[0], p[1], p[2]], c, hueso], [[p[0], p[2], p[3]], c, hueso]);
  }
  for (let i = 0; i < 4; i++) l.push([[en(i * 1.5708, 0.3, 0.26), en((i + 1) * 1.5708, 0.3, 0.26), en(0, 0, 0.56)], centro, hueso]);
}
/** Triángulos sueltos, con su color y cuánto los mece el aire. */
function tela(m, l) {
  const p = new Map();
  for (const [t, c, h] of l) { const k = `${c}|${h.toFixed(2)}`; (p.get(k) ?? p.set(k, []).get(k)).push(...t.flat()); }
  for (const [k, v] of p) { const g = new T.BufferGeometry(), [c, h] = k.split('|'); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); m.hueso = Number(h); m.pon(g, c); }
}
/** Los colores de cada palma: mayo, barbona, San José, veranera. */
const TONOS = [[ROSA, BLANCO, ORO], [NARANJA, CREMA, ROJO], [MORADO, ORO, ROSA], [ORO, BLANCO, ROJO]];
/** Una palma: el tallo y, arriba, las varitas que se abren y caen, ensartadas de flores. En metros, para un oso grande; el cero es por donde se toma. */
export function palma(i) {
  const m = new Modelo(), l = [], az = semilla(31 + i * 7), C = TONOS[i % TONOS.length];
  m.hueso = 0;
  m.tubo([[0, -0.68, 0], [0, 0.6, 0], [0.01, 2.4, 0], [0, 4.35, 0]], (t) => mezcla(0.052, 0.024, t), TALLO, { n: 7, tramos: 10 }).torno([[0.045, 2.6], [0.1, 2.66], [0.1, 2.8], [0.045, 2.86]], C[0], { n: 12 });
  for (const [y, n, r, sube, cae, giro] of [[2.9, 9, 1.24, 0.66, 0.62, 0], [3.35, 7, 1.04, 0.84, 0.44, 0.4], [3.8, 6, 0.7, 0.92, 0.2, 0.15]]) for (let k = 0; k < n; k++) {
    const a = giro + (k / n) * 2 * PI + (az() - 0.5) * 0.24, R = r * (0.92 + az() * 0.16), en = (u) => [cos(a) * R * u, y + sube * u * (2 - u) * 0.9 - (cae + sube * 0.55) * u * u, sin(a) * R * u], c = C[(k + (y > 3 ? 1 : 0)) % 3];
    m.hueso = 0.35;
    m.tubo([en(0), en(0.3), en(0.6), en(0.85), en(1.04)], (t) => mezcla(0.02, 0.008, t), TALLO, { n: 4, tramos: 7 });
    for (let j = 0; j < 7; j++) { const u = 0.22 + (j / 6) * 0.8, p = en(u), h = 0.15 + 0.85 * u * u; flor(l, [p[0], p[1] + 0.02, p[2]], [cos(a) * (0.5 + 0.6 * u), 1.1 - u * 0.9, sin(a) * (0.5 + 0.6 * u)], 0.17 + 0.035 * az(), j % 4 === 3 ? C[(C.indexOf(c) + 1) % 3] : c, c === ORO || c === CREMA ? NARANJA : ORO, h); }
    // La hojita que queda en el nacimiento de cada varita.
    const b = en(0.16), o = en(0.5); l.push([[b, [o[0] + sin(a) * 0.09, o[1] - 0.14, o[2] - cos(a) * 0.09], [o[0] - sin(a) * 0.09, o[1] - 0.14, o[2] + cos(a) * 0.09]], HOJA, 0.3]);
  }
  flor(l, [0, 4.4, 0], [0, 1, 0.2], 0.24, C[0], ORO, 0.3);
  tela(m, l);
  const o = new T.Mesh(m.geometria(), mate({ side: T.DoubleSide }, {
    cabezaV: 'attribute float hueso;',
    vertice: 'float f0 = modelMatrix[3].x*.9 + modelMatrix[3].z*.5, w = uTiempo*2.2 + f0; transformed.x += (sin(w + position.y*1.3)*.07 + sin(w*2.3 + position.z*4.)*.025)*hueso; transformed.y += sin(w*1.7 + position.x*3. + position.z*2.)*.045*hueso; transformed.z += cos(w*.8 + position.x*1.7)*.06*hueso;',
    brillo: 'outgoingLight += diffuseColor.rgb*.14;', // el sol pasa por los pétalos
  }));
  o.castShadow = true;
  o.receiveShadow = false;
  return enCapa(new T.Group().add(o));
}
/** El arco del pie de la montaña, forrado de hojas y de flores, donde empieza el sendero. */
export function arcoDeFlores({ ancho: A, alto: H }) {
  const m = new Modelo(), l = [], az = semilla(57), L = 2 * H + PI * A, C = [ROSA, ORO, BLANCO, NARANJA, MORADO, ROJO];
  const en = (s) => (s < H ? [-A, s] : s > L - H ? [A, L - s] : [-A * cos((s - H) / A), H + A * sin((s - H) / A)]);
  m.hueso = 0;
  m.tubo(Array.from({ length: 34 }, (_, i) => [...en((i / 33) * L), 0]), 0.09, '#8a5f36', { n: 7, tramos: 60 });
  for (let i = 0; i < 74; i++) { const [x, y] = en(((i + 0.5) / 74) * L); m.esfera(0.2 + az() * 0.08, i % 3 ? HOJA : '#3d8238', { x: x + (az() - 0.5) * 0.2, y: max(0.16, y), z: (az() - 0.5) * 0.2, sz: 0.8, n: 6 }); }
  for (let i = 0; i < 230; i++) { const s = ((i + az()) / 230) * L, [x, y] = en(s), a = i * 2.4 + az() * 0.6, g = s < H ? PI : s > L - H ? 0 : PI - (s - H) / A, dx = cos(g) * cos(a), dy = sin(g) * cos(a), z = sin(a); flor(l, [x + dx * 0.3, max(0.14, y + dy * 0.3), z * 0.27], [dx, dy + 0.1, z], 0.16 + az() * 0.05, C[floor(i / 3) % 6], C[floor(i / 3) % 6] === ORO ? NARANJA : ORO, 0); }
  tela(m, l);
  const o = new T.Mesh(m.geometria(), mate({ side: T.DoubleSide }));
  o.castShadow = o.receiveShadow = true;
  return enCapa(new T.Group().add(o));
}
