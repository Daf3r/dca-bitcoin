// (835) Los ojos de la tortuga, hundidos en su cuenca. El globo va dentro de la cabeza; alrededor de la abertura, el párpado es su misma piel: nace en la raya del ojo, tiene grueso, sube por encima del globo y se vuelve cara sin que
// se note dónde. Para cerrarse, cada punto gira sobre el eje del globo lo que le toca (respira.js): la raya de arriba baja hasta encontrar la de abajo, y no queda hueco ni pelota.
import * as T from 'three';
import { alDerecho, ARO, manta } from './pellejo.js';
import { mezcla, paso, tope } from './util.js';

const { abs, acos, atan2, cos, hypot, max, min, round, sin } = Math, V = (...a) => new T.Vector3(...a);
/** Hasta dónde puede llegar un párpado, en radianes desde el frente del ojo: por arriba, hasta la nuca del globo; por abajo, sin tocar el pico. */
const lejos = (a) => mezcla(1.72, 2.45, paso(-0.1, 0.55, sin(a)));

/** Prepara los ojos de una cara. `dentro(p)`: menos de 0 dentro de la cabeza. Todo se calcula para el ojo de la derecha; el otro es su espejo. */
export function cuenca(O, dentro) {
  const C = V(O.x, O.y, O.z), M = new T.Matrix4().makeRotationFromEuler(new T.Euler(O.rx, O.ry, 0, 'YXZ')), X = V(), Y = V(), Z = V(); M.extractBasis(X, Y, Z);
  /** Un rumbo desde el centro del globo: `f`, hacia afuera; `t`, hacia arriba. */
  const rumbo = (f, t) => V().addScaledVector(X, sin(f)).addScaledVector(Y, cos(f) * sin(t)).addScaledVector(Z, cos(f) * cos(t)), polar = (a, p) => V().addScaledVector(X, cos(a) * sin(p)).addScaledVector(Y, sin(a) * sin(p)).addScaledVector(Z, cos(p));
  /** Cuánto hay desde el centro hasta salir de la cabeza por ese rumbo. */
  const sale = (d) => { const p = V(), en = (s) => dentro(p.copy(C).addScaledVector(d, s)) < 0; let a = 0.1, b = 0.1; while (b < 14 && en(b)) { a = b; b += 0.3; } for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (en(m)) a = m; else b = m; } return a; };
  const R = O.r * (1 + O.canto * 0.75), K = O.funde, N = 48, [W, UP, LO] = O.abre;
  /** La raya del ojo abierto y la del cerrado: a `u` (de -1, adentro, a 1, afuera), a qué altura van. */
  const arco = (u) => max(0, 1 - u * u) ** (0.5 * O.punta), esquina = (u) => O.cae * u, cerrada = (u) => esquina(u) - LO * O.cierra * 1.6 * arco(u);
  /** Un punto de la raya, por su vuelta: `u`, a lo ancho; `t`, a qué altura va. */
  const raya = (a) => { const u = cos(a), t = esquina(u) + (sin(a) >= 0 ? UP : -LO) * arco(u); return { u, t, d: rumbo(u * W, t) }; };
  // Hasta dónde llega el párpado: donde la cabeza ya queda por encima del globo. Se mide andando sobre la cara desde la raya: de la nariz para acá la cara se ve de canto, y ahí un poquito de ángulo es mucha piel.
  const PASO = 0.025, sigue = (a, p0, fin) => { const v = polar(a, p0), antes = v.multiplyScalar(sale(v)); let l = 0, p = p0; while (p < lejos(a)) { p += PASO; const d = polar(a, p), D = sale(d); d.multiplyScalar(D); l += d.distanceTo(antes); antes.copy(d); if (fin(D, l)) break; } return p; };
  const vueltas = (f) => { const t = Array.from({ length: N }, (_, i) => f((i / N) * ARO, i)); return (a) => { const q = ((((a / ARO) * N) % N) + N) % N, i = q | 0; return mezcla(t[i % N], t[(i + 1) % N], q - i); }; };
  const crudo = Array.from({ length: N }, (_, i) => { const a = (i / N) * ARO; return sigue(a, acos(raya(a).d.dot(Z)), (D, l) => (D > R + K && l > 1.5) || l > 2.6); });
  const hasta = vueltas((_, i) => { let s = 0, w = 0; for (let k = -2; k <= 2; k++) { const q = 3 - abs(k); s += crudo[(i + k + N) % N] * q; w += q; } return s / w; });
  /** Desde dónde la cabeza sigue en su sitio, medio metro antes de la orilla: ahí las dos pieles van juntas. */
  const cosido = vueltas((a) => { const h = hasta(a), p0 = acos(raya(a).d.dot(Z)), en = (p) => { const d = polar(a, p); return d.multiplyScalar(sale(d)); }, b = en(h); let p = h; while (p > p0 + 0.04 && en(p).distanceTo(b) < 0.62) p -= PASO; return p; });
  /** Lo que ya se midió para un ojo sirve para el otro. @type {number[]} */
  const visto = [];
  return { O, C, X, Y, Z, visto, polar, sale, dentro, R, K, hasta, cosido, W, UP, LO, arco, esquina, cerrada, raya };
}
/** Un punto de la cabeza que queda debajo del párpado se hunde: ahí manda la piel del ojo. `p`, del lado derecho. */
export function hunde(q, p) {
  const d = p.clone().sub(q.C), l = d.length(); d.divideScalar(l || 1);
  const x = d.dot(q.X), y = d.dot(q.Y), z = d.dot(q.Z), ps = acos(tope(z * 0.5 + 0.5) * 2 - 1), a = atan2(y, x);
  if (ps > q.cosido(a) || l > q.sale(d) + 0.5) return p;
  return q.C.clone().addScaledVector(d, min(l, q.O.r * (q.O.liso ? 0.5 : 0.8)));
}
/** El globo y su párpado. `pon(geo, color, {piel, cierra})` los suma al cuerpo; `suelo(p)`: el color y la piel que tiene la cara en ese punto. */
export function ojo(q, l, pon, suelo) {
  const { O, C } = q, r = O.r, al = (v) => [v.x * l, v.y, v.z];
  // El globo: solo lo que se puede llegar a ver. Lo pinta su sombreador (mirada.js); el color de cada punto es la sombra que le echa el párpado.
  { const F = 13, S = O.vueltas ? round(O.vueltas * 0.72) : 40, piel = [], g = manta(F, S, (i, f) => {
      const a = (i / S) * ARO, p = (f / (F - 1)) * 1.5, d = q.polar(a, p), x = d.dot(q.X), y = d.dot(q.Y), z = d.dot(q.Z), fi = Math.asin(x), t = atan2(y, z), u = fi / q.W, e = q.esquina(u), arr = e + q.UP * q.arco(u) - t, aba = t - (e - q.LO * q.arco(u)), s = abs(u) > 1 ? 0 : mezcla(0.30, 1, paso(-0.02, 0.34, arr)) * mezcla(0.5, 1, paso(-0.02, 0.16, aba));
      piel.push([p * cos(a) * l - O.centro[0] * l, p * sin(a) - O.centro[1], l > 0 ? 3 : 4]);
      return [...al(C.clone().addScaledVector(d, r)), `#${new T.Color(s, s * 0.98, s * 0.99 + 0.01).getHexString()}`]; });
    const P = g[0].attributes.position.array, n = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) { n[i] = (P[i] - C.x * l) / r; n[i + 1] = (P[i + 1] - C.y) / r; n[i + 2] = (P[i + 2] - C.z) / r; }
    alDerecho(g[0], (i) => ({ x: n[i * 3], y: n[i * 3 + 1], z: n[i * 3 + 2] })); g[0].setAttribute('normal', new T.BufferAttribute(n, 3)); pon(...g, { piel: (i) => piel[i] }); }
  // El párpado: cinco anillos hacen el grueso de la raya y los demás suben hasta ser cara.
  const G = O.canto, CANTO = [[0.9, 0.16], [0.992, 0.0], [1 + G * 0.42, -0.012], [1 + G * 0.8, 0.028], [1 + G, 0.085]], L = 22, F = CANTO.length + L, S = O.vueltas ?? 56, piel = [], gira = [];
  /** Hasta dónde es párpado y desde dónde ya es cara: ahí la piel es la de la cabeza. */
  const FIN = Array.from({ length: S + 1 }, (_, i) => { const a = (i / S) * ARO, { d } = q.raya(a), p0 = acos(d.dot(q.Z)), p1 = q.hasta(a), k = tope((q.cosido(a) - p0) / (p1 - p0)), e = q.polar(a, mezcla(p0, p1, k)); return { k, en: suelo(C.clone().addScaledVector(e, q.sale(e))) }; });
  const g = manta(F, S, (i, f) => {
    const a = (i / S) * ARO, arriba = sin(a) >= 0, { u, t: t0, d: d0 } = q.raya(a), d1 = q.polar(a, q.hasta(a)), an = acos(tope(d0.dot(d1) * 0.5 + 0.5) * 2 - 1), va = (k) => { const s = sin(an) || 1; return d0.clone().multiplyScalar(sin((1 - k) * an) / s).addScaledVector(d1, sin(k * an) / s).normalize(); };
    let honda = 0; const total = t0 - q.cerrada(u), s = f < CANTO.length ? 0 : (f - CANTO.length + 1) / L, k0 = 0.085 / an, d = f < CANTO.length ? va(CANTO[f][1] / an) : va(mezcla(k0, 1, s)), D = (q.visto[i * F + f] ??= q.sale(d)), base = r * (1 + G);
    let R; if (f < CANTO.length) R = r * CANTO[f][0]; else {
      // De la raya a la cara: donde la cabeza queda más adentro que el globo, la ceja la cubre y baja en curva; donde queda más afuera (el pico), la piel sube desde la raya como la orilla de un plato.
      const h = max(q.K - abs(D - base), 0) / q.K, lleno = max(D, base) + h * h * q.K * 0.25, fin = FIN[i].k; R = mezcla(base, lleno, paso(-0.12, fin, s));
      // Los pliegues siguen la raya: tres surcos que se abren al dormir.
      const w = arriba ? paso(0.05, 0.13, s) * paso(0.74, 0.5, s) * paso(0.1, 0.55, abs(sin(a))) : 0, on = s * O.pliegues / 0.62; R -= w * r * (O.liso ? 0.03 : 0.055) * (0.5 + 0.5 * cos(on * ARO)) ** 3; honda = w * (0.5 + 0.5 * cos(on * ARO)) ** 4;
      R = mezcla(R, D, paso(min(0.62, fin - 0.05), max(fin, 0.86), s)) + 0.02 + 0.12 * paso(fin - 0.35, fin - 0.05, s) * paso(1, 0.84, s); if (f === F - 1) R -= 0.08; }
    gira.push(total * (1 - paso(0.02, arriba ? 0.86 : 0.5, s))); const p = C.clone().addScaledVector(d, D), en = suelo(p), ya = paso(0.45, 1, s / FIN[i].k), w = arriba ? paso(0.15, 0.5, abs(sin(a))) : 0, b = FIN[i].en.piel;
    // Escama fina en el párpado, contada de la cara hacia la raya y apretada, para que al cerrarse quede de su tamaño.
    piel.push([mezcla(b[0] + (en.piel[0] - b[0]) * (1 + w), en.piel[0], ya), mezcla(b[1] + (en.piel[1] - b[1]) * (1 + w), en.piel[1], ya), O.liso ? en.piel[2] * paso(0.8, 1, s / FIN[i].k) : mezcla(en.piel[2] * paso(0.12, 0.42, s), s <= 0.03 ? 0 : mezcla(2, en.piel[2], ya), w)]);
    const raya = O.liso ? [1, 1, 1, 1, 1, 1, 0.85, 0.3][f] ?? 0 : f < 4 ? 1 : f === 4 ? 0.45 : f === 5 ? 0.12 : 0, claro = f >= 4 ? 0.22 * paso(0.5, 0.05, s) * abs(sin(a)) : 0, K = new T.Color(en.color).lerp(new T.Color('#9fc0e6'), arriba ? claro : claro * 0.6).lerp(new T.Color('#2f4690'), honda * (O.liso ? 0.3 : 0.7)).lerp(new T.Color(O.linea), raya * mezcla(0.42, 1, paso(-0.35, 0.3, sin(a))));
    return [...al(C.clone().addScaledVector(d, R)), `#${K.getHexString()}`];
  });
  const P = g[0].attributes.position.array; alDerecho(g[0], (i) => (i % F > 4 ? { x: P[i * 3] - C.x * l, y: P[i * 3 + 1] - C.y, z: P[i * 3 + 2] - C.z } : null));
  { const N = g[0].attributes.normal; for (let j = 0; j < F; j++) { const b = S * F + j, v = [0, 1, 2].map((k) => N.array[j * 3 + k] + N.array[b * 3 + k]), h = hypot(...v) || 1; for (const w of [j, b]) N.setXYZ(w, v[0] / h, v[1] / h, v[2] / h); } }
  // Al llegar a la cara, la luz le da igual que a la cabeza: así no se ve dónde empieza una y acaba la otra.
  { const N = g[0].attributes.normal, v = V(), n = V(), e = 0.05, en = (x, y, z) => q.dentro(v.set(x, y, z)); for (let j = 0; j < N.count; j++) {
    const k = paso(0.45, 0.95, max(0, (j % F) - CANTO.length + 1) / L / FIN[(j / F) | 0].k); if (!k) continue; const x = abs(P[j * 3]), y = P[j * 3 + 1], z = P[j * 3 + 2];
    n.set((en(x + e, y, z) - en(x - e, y, z)) * l, en(x, y + e, z) - en(x, y - e, z), en(x, y, z + e) - en(x, y, z - e)).normalize(); v.fromBufferAttribute(N, j).lerp(n, k).normalize(); N.setXYZ(j, v.x, v.y, v.z); } }
  pon(...g, { piel: (i) => piel[i], cierra: (i) => l * (10 + gira[i]) });
}
