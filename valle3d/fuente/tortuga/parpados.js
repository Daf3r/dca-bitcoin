// (835) Los ojos de la tortuga, hundidos en su cuenca. El globo va dentro de la cabeza; alrededor de la abertura, el párpado es su misma piel: nace en la raya del ojo, tiene grueso, sube por encima del globo y se vuelve cara sin que
// se note dónde. Para cerrarse, cada punto gira sobre el eje del globo lo que le toca (respira.js): la raya de arriba baja hasta encontrar la de abajo, y no queda hueco ni pelota.
import * as T from 'three';
import { alDerecho, ARO, manta } from './pellejo.js';
import { mezcla, paso, tope } from './util.js';

const { abs, acos, atan2, cos, hypot, max, min, PI, sin } = Math, V = (...a) => new T.Vector3(...a);
/** Hasta dónde puede llegar un párpado, en radianes desde el frente del ojo: por arriba, hasta la nuca del globo; por abajo, sin tocar el pico. */
const lejos = (a) => mezcla(1.72, 2.45, paso(-0.1, 0.55, sin(a)));

/** Prepara los ojos de una cara. `dentro(p)`: menos de 0 dentro de la cabeza. Todo se calcula para el ojo de la derecha; el otro es su espejo. */
export function cuenca(O, dentro) {
  const C = V(O.x, O.y, O.z), M = new T.Matrix4().makeRotationFromEuler(new T.Euler(O.rx, O.ry, 0, 'YXZ')), X = V(), Y = V(), Z = V(); M.extractBasis(X, Y, Z);
  /** Un rumbo desde el centro del globo: `f`, hacia afuera; `t`, hacia arriba. */
  const rumbo = (f, t) => V().addScaledVector(X, sin(f)).addScaledVector(Y, cos(f) * sin(t)).addScaledVector(Z, cos(f) * cos(t)), polar = (a, p) => V().addScaledVector(X, cos(a) * sin(p)).addScaledVector(Y, sin(a) * sin(p)).addScaledVector(Z, cos(p));
  /** Cuánto hay desde el centro hasta salir de la cabeza por ese rumbo. */
  const sale = (d) => { const p = V(), en = (s) => dentro(p.copy(C).addScaledVector(d, s)) < 0; let a = 0.1, b = 0.1; while (b < 14 && en(b)) { a = b; b += 0.3; } for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (en(m)) a = m; else b = m; } return a; };
  const R = O.r * (1 + O.canto * 0.75), K = O.funde, N = 48;
  // Hasta dónde llega el párpado: donde la cabeza ya queda por encima del globo.
  const crudo = Array.from({ length: N }, (_, i) => { const a = (i / N) * ARO; for (let p = 1.05; p < lejos(a); p += 0.04) if (sale(polar(a, p)) > R + K) return p; return lejos(a); });
  const borde = crudo.map((_, i) => { let s = 0, w = 0; for (let k = -3; k <= 3; k++) { const q = 4 - abs(k); s += crudo[(i + k + N) % N] * q; w += q; } return max(s / w, crudo[i]) + 0.1; });
  const hasta = (a) => { const q = ((((a / ARO) * N) % N) + N) % N, i = q | 0; return mezcla(borde[i % N], borde[(i + 1) % N], q - i); };
  /** La raya del ojo abierto y la del cerrado: a `u` (de -1, adentro, a 1, afuera), a qué altura van. */
  const [W, UP, LO] = O.abre, arco = (u) => max(0, 1 - u * u) ** (0.5 * O.punta), esquina = (u) => O.cae * u, cerrada = (u) => esquina(u) - LO * O.cierra * 1.6 * arco(u);
  return { O, C, X, Y, Z, rumbo, polar, sale, R, K, hasta, W, UP, LO, arco, esquina, cerrada };
}
/** Un punto de la cabeza que queda debajo del párpado se hunde: ahí manda la piel del ojo. `p`, del lado derecho. */
export function hunde(q, p) {
  const d = p.clone().sub(q.C), l = d.length(); d.divideScalar(l || 1);
  const x = d.dot(q.X), y = d.dot(q.Y), z = d.dot(q.Z), ps = acos(tope(z * 0.5 + 0.5) * 2 - 1), a = atan2(y, x);
  if (ps > q.hasta(a) - 0.34 || l > q.sale(d) + 0.5) return p;
  return q.C.clone().addScaledVector(d, min(l, q.O.r * 0.8));
}
/** El globo y su párpado. `pon(geo, color, {piel, cierra})` los suma al cuerpo; `suelo(p)`: el color y la piel que tiene la cara en ese punto. */
export function ojo(q, l, pon, suelo) {
  const { O, C } = q, r = O.r, al = (v) => [v.x * l, v.y, v.z];
  // El globo: solo lo que se puede llegar a ver. Lo pinta su sombreador (mirada.js); el color de cada punto es la sombra que le echa el párpado.
  { const F = 13, S = 40, piel = [], g = manta(F, S, (i, f) => {
      const a = (i / S) * ARO, p = (f / (F - 1)) * 1.5, d = q.polar(a, p), x = d.dot(q.X), y = d.dot(q.Y), z = d.dot(q.Z), fi = Math.asin(x), t = atan2(y, z), u = fi / q.W, e = q.esquina(u), arr = e + q.UP * q.arco(u) - t, aba = t - (e - q.LO * q.arco(u)), s = abs(u) > 1 ? 0 : mezcla(0.30, 1, paso(-0.02, 0.34, arr)) * mezcla(0.5, 1, paso(-0.02, 0.16, aba));
      piel.push([p * cos(a) * l - O.centro[0] * l, p * sin(a) - O.centro[1], l > 0 ? 3 : 4]);
      return [...al(C.clone().addScaledVector(d, r)), `#${new T.Color(s, s * 0.98, s * 0.99 + 0.01).getHexString()}`]; });
    const P = g[0].attributes.position.array, n = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) { n[i] = (P[i] - C.x * l) / r; n[i + 1] = (P[i + 1] - C.y) / r; n[i + 2] = (P[i + 2] - C.z) / r; }
    alDerecho(g[0], (i) => ({ x: n[i * 3], y: n[i * 3 + 1], z: n[i * 3 + 2] })); g[0].setAttribute('normal', new T.BufferAttribute(n, 3)); pon(...g, { piel: (i) => piel[i] }); }
  // El párpado: cinco anillos hacen el grueso de la raya y los demás suben hasta ser cara.
  const G = O.canto, CANTO = [[0.9, 0.16], [0.992, 0.0], [1 + G * 0.42, -0.012], [1 + G * 0.8, 0.028], [1 + G, 0.085]], L = 12, F = CANTO.length + L, S = 56, piel = [], gira = [];
  const g = manta(F, S, (i, f) => {
    const a = (i / S) * ARO, u = cos(a), arriba = sin(a) >= 0, e = q.esquina(u), arc = q.arco(u), t0 = e + (arriba ? q.UP : -q.LO) * arc, d0 = q.rumbo(u * q.W, t0), d1 = q.polar(a, q.hasta(a)), an = acos(tope(d0.dot(d1) * 0.5 + 0.5) * 2 - 1), va = (k) => { const s = sin(an) || 1; return d0.clone().multiplyScalar(sin((1 - k) * an) / s).addScaledVector(d1, sin(k * an) / s).normalize(); };
    const total = t0 - q.cerrada(u), s = f < CANTO.length ? 0 : (f - CANTO.length + 1) / L, k0 = 0.085 / an, d = f < CANTO.length ? va(CANTO[f][1] / an) : va(mezcla(k0, 1, s)), D = q.sale(d), base = r * (1 + G);
    let R; if (f < CANTO.length) R = r * CANTO[f][0]; else { const h = max(q.K - abs(D - base), 0) / q.K; R = max(D, base) + h * h * q.K * 0.25; const pl = O.pliegues && arriba ? sin(PI * tope((s - 0.05) / 0.5)) * abs(sin(a)) : 0; R -= pl * 0.075 * (0.5 + 0.5 * cos(s * PI * 2 * (O.pliegues + 1.2))) * r * 0.55; R = mezcla(R, D, paso(0.62, 1, s)) + 0.02; if (f === F - 1) R -= 0.08; }
    gira.push(total * (1 - paso(0.02, arriba ? 0.86 : 0.5, s))); const p = C.clone().addScaledVector(d, D), en = suelo(p); piel.push([en.piel[0], en.piel[1], en.piel[2] * paso(0.12, 0.42, s)]);
    const raya = f < 4 ? 1 : f === 4 ? 0.45 : f === 5 ? 0.12 : 0, claro = f >= 4 ? 0.22 * paso(0.5, 0.05, s) * abs(sin(a)) : 0, K = new T.Color(en.color).lerp(new T.Color('#9fc0e6'), arriba ? claro : claro * 0.6).lerp(new T.Color(O.linea), raya * mezcla(0.42, 1, paso(-0.35, 0.3, sin(a))));
    return [...al(C.clone().addScaledVector(d, R)), `#${K.getHexString()}`];
  });
  const P = g[0].attributes.position.array; alDerecho(g[0], (i) => (i % F > 4 ? { x: P[i * 3] - C.x * l, y: P[i * 3 + 1] - C.y, z: P[i * 3 + 2] - C.z } : null));
  { const N = g[0].attributes.normal; for (let j = 0; j < F; j++) { const b = S * F + j, v = [0, 1, 2].map((k) => N.array[j * 3 + k] + N.array[b * 3 + k]), h = hypot(...v) || 1; for (const w of [j, b]) N.setXYZ(w, v[0] / h, v[1] / h, v[2] / h); } }
  pon(...g, { piel: (i) => piel[i], cierra: (i) => l * (10 + gira[i]) });
}
