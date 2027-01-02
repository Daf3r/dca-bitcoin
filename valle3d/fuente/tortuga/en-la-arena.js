// (834) Lo que comparten las paradas y los hitos de la tortuga: cómo va «Tú» hasta el lugar, cómo agarra, el agua que salpica y las telas y sogas que se mueven con él.
// Cada lugar cuenta sus propios segundos: `parada()` le da el tiempo de su dibujo (de cuando toma el sendero a cuando vuelve), y el camino se alarga o se acorta según de qué metro sale, siempre al mismo paso.
import * as T from 'three';
import { mate, U } from '../materiales.js';
import { gira, suela } from '../pasos-parada.js';
import { arranca, mezcla, Modelo, paso, ruido, semilla, tope } from './util.js';
import { MAR } from './piezas-mar.js';

const { PI, sin, cos, abs, hypot, max, min, atan2 } = Math;
export const ALTO = 3.3, U3 = ALTO / 100, ARO = PI * 2;
/** Un rato: 0 antes de `a`, 1 entre `b` y `c`, 0 después de `d`. */
export const rato = (w, a, b, c, d) => paso(a, b, w) * (1 - paso(c, d, w));

// ── El camino y el tiempo ──
/** A qué paso va, en metros por segundo; hasta dónde le llega la patita con el palo sin moverse de su metro; y hacia dónde se gira para clavarlo. */
const PASO = 2.75, ALCANZA = 1.15, RUMBO = 1.85, DEJA = 0.25;
const CURVAS = new Map();
const curva = (pts) => {
  const k = pts.join(' '); let c = CURVAS.get(k);
  if (!c) { if (CURVAS.size > 60) CURVAS.clear(); c = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'); c.arcLengthDivisions = 80; c.largo = c.getLength(); CURVAS.set(k, c); }
  return c;
};
/** Por dónde va en la curva `c` cuando lleva `s` de sus `d` segundos. */
function porLaCurva(c, s, d) {
  const u = tope(s / d), e = arranca(u, 0.14, 0.18), q = c.getPointAt(e), t = c.getTangentAt(tope(e, 0.004, 0.996)), k = min(0.3, 0.4 / d);
  return { x: q.x, z: q.z, ry: atan2(t.x, t.z), anda: u > 0 && u < 1 ? paso(0, k, u) * (1 - paso(1 - k, 1, u)) : 0, zanco: (e * c.largo) / 1.815 };
}
/**
 * Una parada. `ida` y `vuelta`, por dónde camina (sin su metro del sendero, que es de donde salga); `llega` y `sale`, en qué segundo de su dibujo está ya en el lugar y en cuál se va; `pausas`, [[segundo, cuántos espera]]: el dibujo se detiene.
 * `palo`, a cuántos metros de donde estaba lo clava, a la derecha: da un paso hacia allá, y así no queda delante de lo que hace.
 * `mochila`, [x, z, hacia dónde mira, por qué lado la baja, cuánto la acuesta y cuánto la alza entonces], contado desde su metro: la deja junto al sendero antes de ir, y la toma al volver. `una`, si solo lo hace una vez y queda hecho.
 * `hace(w, c, a, r)`: qué hace en el segundo `w`; `a`, por dónde va; `r`, los segundos de verdad. `queda`, cuánto sigue moviéndose el lugar cuando ya se fue. Devuelve lo que pide en-su-parada.js.
 */
export function parada({ ida, vuelta, llega, sale, pausas = [], palo = 1.95, mochila, hace, queda = 22, ...lugar }) {
  // Lo que tarda en clavarlo y salir, y en tomarlo y volver a su sitio; y lo que tarda con la mochila, si la deja ahí mismo.
  const D = max(0, palo - ALCANZA), CLAVA = 0.42 + 0.36 * D, TOMA = 0.36 + 0.36 * D, QUITA = mochila ? 1.7 : 0, SALE = CLAVA + QUITA, LLEGA = TOMA + QUITA;
  const tiempos = (de) => {
    const a = curva([de, ...ida]), b = curva([...vuelta, de]), t1 = SALE + a.largo / PASO + 0.35, espera = pausas.reduce((s, [, d]) => s + d, 0), t2 = t1 + sale - llega + espera, t3 = t2 + b.largo / PASO + 0.35;
    return { a, b, t1, t2, t3, dura: t3 + LLEGA };
  };
  /** De los segundos de verdad a los de su dibujo. */
  const suyo = (r, { t1, t2 }) => {
    if (r <= t1) return llega - 0.001 - max(0, 1.3 * (1 - max(0, r - SALE) / (t1 - SALE)));
    if (r >= t2) return sale + r - t2;
    let w = llega + r - t1;
    for (const [en, d] of pausas) if (w > en) w = max(en, w - d);
    return w;
  };
  /** Cuánto lleva de esa pausa, en segundos. */
  const pausa = (r, { t1 }, i) => { let w = llega + r - t1; for (const [j, [en, d]] of pausas.entries()) { if (j === i) return tope(w - en, 0, d); if (w > en) w = max(en, w - d); } return 0; };
  const DE = [0, 8.7];
  return {
    ...lugar,
    dura: (de = DE) => tiempos(de).dura,
    /** Ya está en ello: acaba, no se devuelve. */
    termina: (r, de = DE) => r > tiempos(de).t1 - 0.3,
    /** El segundo del dibujo y si ya acabó de moverse el lugar. */
    segundo: (r, de = DE) => { const t = tiempos(de); return lugar.una ? min(suyo(r, t), sale + queda) : r > t.t2 + t.dura - t.t3 + queda + 6 ? null : suyo(r, t); },
    gesto(r, c, de = DE) {
      const t = tiempos(de), w = suyo(r, t), va = r < (t.t1 + t.t2) / 2, a = va ? porLaCurva(t.a, r - SALE, t.t1 - SALE) : porLaCurva(t.b, r - t.t2, t.t3 - t.t2);
      const g = hace(w, c, a, { r, pausa: (i) => pausa(r, t, i) }), antes = paso(SALE - 0.12, SALE + 0.5, r), t4 = t.t3 + QUITA, luego = paso(t4 - 0.15, t.dura - 0.02, r), lado = paso(0, CLAVA - 0.05, r) * (1 - paso(CLAVA, CLAVA + 0.75, r)) + paso(t4 - (mochila ? 0.3 : 0.75), t4 + (mochila ? 0.25 : -0.05), r) * (1 - paso(t4 + (mochila ? 0.3 : 0.05), t.dura, r));
      // Antes de salir se gira hacia donde clava el palo, y al volver queda mirando como siempre.
      if (antes < 1) g.ry = gira(gira(gira(0.55, RUMBO, paso(0, 0.5, r)), DEJA, mochila ? paso(CLAVA, CLAVA + 0.5, r) : 0), a.ry, antes);
      if (mochila && r > t.t3 - 0.3) g.ry = gira(g.ry, DEJA, paso(t.t3 - 0.3, t.t3 + 0.2, r));
      if (luego) g.ry = gira(g.ry, 0.55, luego);
      if (mochila) g.mochila = { k: tope((r - CLAVA - 0.1) / (QUITA - 0.1)) * (1 - tope((r - t.t3) / (QUITA - 0.1))), en: [de[0] + mochila[0], de[1] + mochila[1], ...mochila.slice(2)] };
      if (lado > 0) { g.x += D * lado; g.y = undefined; const q = min(1, 2.4 * D * lado * (1 - lado)); if (q > (g.pose.anda ?? 0)) g.pose = { ...g.pose, anda: q, zanco: (g.pose.zanco ?? 0) + (D * lado) / 1.815 }; }
      g.y ??= suela(c, g.x, g.z);
      g.palo = tope((r - 0.06) / (CLAVA + 0.3)) * (1 - tope((r - t4 + (mochila ? 0.3 : 0.62)) / (TOMA + (mochila ? 0.26 : 0.58)))); g.clavado = palo;
      return g;
    },
  };
}
/** El lugar con su reloj: `vive(f)` recibe los segundos de su dibujo, y solo cuando cambian; `siempre(f)`, los suyos y los del mundo. Sin nadie, `w` es el de antes de empezar. */
export function conReloj(c, p) {
  const r = Object.create(c), ya = p.una && c.hecho && abs(c.tu.lx) > 6; let va = ya ? 1e4 : 0, w = -9, antes = NaN, quieto = false; const reposo = p.segundo(ya ? va : 0);
  c.tu.ya = Boolean(ya);
  const reloj = (dt) => {
    const { tu } = c;
    if (tu.oso && tu.k === 1) va = tu.w; else if (va > 0) va = p.termina(va, tu.de) ? va + dt : 0;
    const s = p.segundo(va, tu.de);
    if (s === null) va = 0;
    w = s ?? reposo; quieto = w === antes; antes = w;
  };
  c.vive((_t, dt = 0) => reloj(dt));
  r.vive = (f) => { let puesto = false; c.vive(() => { if (quieto && puesto) return; puesto = true; f(w); }); };
  r.siempre = (f) => c.vive((t, dt) => f(w, t, dt));
  return r;
}

// ── Las patitas ──
const X1 = new T.Vector3(), Y1 = new T.Vector3(), Z1 = new T.Vector3(), M1 = new T.Matrix4(), E1 = new T.Euler(0, 0, 0, 'YXZ');
/** De un punto del lugar a las medidas del cuerpo de «Tú» (las de `en`): deshace dónde está, cómo gira y cuánto se dobla. */
export function enSuCuerpo(g, [x, y, z]) {
  M1.makeRotationFromEuler(E1.set(g.rx ?? 0, g.ry ?? 0, g.rz ?? 0)).setPosition(g.x, g.y, g.z).invert(); X1.set(x, y, z).applyMatrix4(M1).divideScalar(U3);
  const d = g.pose?.dobla ?? 0, b = X1.y - 12, k = cos(-d), s = sin(-d); return [X1.x, 12 + b * k - X1.z * s, b * s + X1.z * k];
}
/** Una toma por lo que se agarra: lo que se sostiene pasa por `P` (en medidas del cuerpo), a lo largo de `U1`; los dedos van hacia `F`. La muñeca sale sola. `i`: 0, la izquierda; 1, la derecha. */
export function agarra(i, P, U1, F, polo = [38, 30, 4]) {
  const l = i ? 1 : -1; X1.set(U1[0] * l, U1[1], U1[2]).normalize(); Y1.set(F[0] * l, F[1], F[2]); Y1.addScaledVector(X1, -Y1.dot(X1)).normalize(); Z1.crossVectors(X1, Y1).negate(); // la palma, hacia dentro
  if (Z1.x > 0.05 && abs(X1.x) < 0.8) Z1.negate();
  return { en: [P[0] * l - Y1.x * 4.6 - Z1.x * 4.8, P[1] - Y1.y * 4.6 - Z1.y * 4.8, P[2] - Y1.z * 4.6 - Z1.z * 4.8], dedos: Y1.toArray(), palma: Z1.toArray(), polo, firme: 1 };
}
/** Una mano abierta puesta sobre algo: la palma toca `P` y mira hacia `N` (en medidas del cuerpo, para ese lado); los dedos, hacia `F`. */
export function apoya(i, P, N, F, polo = [40, 26, 0], grueso = 3) { const l = i ? 1 : -1; Z1.set(N[0] * l, N[1], N[2]).normalize(); Y1.set(F[0] * l, F[1], F[2]); Y1.addScaledVector(Z1, -Y1.dot(Z1)).normalize(); return { en: [P[0] * l - Y1.x * 5 - Z1.x * grueso, P[1] - Y1.y * 5 - Z1.y * grueso, P[2] - Y1.z * 5 - Z1.z * grueso], dedos: Y1.toArray(), palma: Z1.toArray(), polo, firme: 1 }; }
/** Cuánto obedece cada patita, sin suavizar, a lo que agarra (gestos.js: `firme`). */
export const firmes = (m) => m?.map((q) => max(0, ...(q?.capas ?? []).map(([t, k]) => (t?.firme ? k * k : 0)))) ?? null;
/** Las dos manos, cada una con sus capas [[toma, cuánto]…]; si nadie las pide, van sueltas. */
export const manos = (iz, de) => { const k = max(0, ...[...iz, ...de].map(([, q]) => q)); return k > 0.004 ? [{ capas: iz }, { capas: de }] : undefined; };
/** Sentado: las patas al frente, y cuánto patalea. Nadando: extendidas, dando aletazos. */
export const sentado = (t, k = 1, pat = 0, abre = 0.24) => [-1, 1].map((l) => ({ rx: (-1.32 + 0.2 * pat * sin(t * 5.2 + l * 1.4)) * k, rz: abre * l * k, z: 5 * k, pie: (0.25 + 0.14 * sin(t * 1.7 + l)) * k }));
export const nadando = (t, k = 1, prisa = 7) => [-1, 1].map((l) => ({ rx: (0.12 + 0.42 * sin(t * prisa + (l > 0 ? PI : 0))) * k, rz: 0.1 * l * k, pie: (0.9 + 0.25 * sin(t * prisa + (l > 0 ? PI : 0) - 0.9)) * k }));
/** Los brazos abiertos, para guardar el equilibrio. */
export const ALAS = { en: [46, 50, 6], dedos: [1, 0.2, 0.1], palma: [0, -1, 0.1], polo: [34, 44, -14] };
const Q9 = new T.Quaternion(), P9 = new T.Vector3();
/** Lo que se lleva con el torso: pone `o` en `C` (medidas del cuerpo) y lo gira con él. */
export function sigueTorso(c, s, o, C) { s.obj.updateMatrixWorld(true); const h = s.huesos[1]; P9.set(C[0], C[1] - 12, C[2]); h.localToWorld(P9); c.G.worldToLocal(P9); o.position.copy(P9); h.getWorldQuaternion(o.quaternion); c.G.getWorldQuaternion(Q9); o.quaternion.premultiply(Q9.invert()); }

// ── Lo que se mueve ──
/** Una malla suelta, con su sombra. */
export const pieza = (c, f, mat = c.obra, sombra = true) => { const q = new Modelo(); f(q); const o = c.extra(new T.Mesh(q.geometria(), mat)); o.castShadow = o.receiveShadow = sombra; o.frustumCulled = false; return o; };
/** Granos que saltan y caen: [segundo, [x, y, z], [vx, vy, vz], piso, tamaño]. Una sola malla. */
export function granos(c, geo, lista, vida = 1.6, mat = c.obra) {
  const o = new T.InstancedMesh(geo, mat, lista.length), M = new T.Matrix4(), R = new T.Matrix4(), E = new T.Euler(); o.frustumCulled = false; c.extra(o);
  c.vive((w) => { let hay = false; lista.forEach(([t0, p, v, piso, s = 1], i) => { const a = w - t0; if (a <= 0 || a >= vida) { M.makeScale(0, 0, 0); o.setMatrixAt(i, M); return; } hay = true; const D = v[1] * v[1] + 20.8 * (p[1] - piso), ta = (v[1] + Math.sqrt(max(0, D))) / 10.4, q = min(a, ta), y = p[1] + v[1] * q - 5.2 * q * q, e = s * (1 - paso(vida - 0.45, vida, a)); E.set(q * 7 + i, q * 5 + i * 2, 0); M.makeTranslation(p[0] + v[0] * q, max(y, piso), p[2] + v[2] * q).multiply(R.makeRotationFromEuler(E)).multiply(R.makeScale(e, e, e)); o.setMatrixAt(i, M); }); o.visible = hay; o.instanceMatrix.needsUpdate = true; });
  return o;
}
export const grano = (tono, r = 0.09) => { const q = new Modelo(); q.pon(new T.IcosahedronGeometry(r, 0), tono, { sy: 0.8 }); return q.geometria(); };
/** Agua que salta en corona: [segundo, x, y, z, cuántas, fuerza]. */
export const salpica = (c, l, tono = '#f2feff', mat) => granos(c, grano(tono, 0.1), l.flatMap(([t0, x, y, z, n, f], k) => { const az = semilla(k * 9 + 5); return Array.from({ length: n }, () => { const a = az() * ARO, v = f * (0.35 + az() * 0.65); return [t0 + az() * 0.1, [x + cos(a) * 0.35, y, z + sin(a) * 0.3], [cos(a) * v * 0.55, v * 1.25, sin(a) * v * 0.45], y - 0.05, 0.5 + az() * 0.9]; }); }), 1.3, mat);
/** Aros que se abren en el agua: [segundo, x, y, z, tamaño]. */
export function aros(c, lista, vida = 1.6, mat = c.obra, tono = '#f2fdff') { const g = new T.TorusGeometry(1, 0.035, 4, 30); g.rotateX(PI / 2); const q = new Modelo(); q.pon(g, tono); const o = c.extra(new T.InstancedMesh(q.geometria(), mat, lista.length)), M = new T.Matrix4(); o.frustumCulled = false; o.castShadow = false; c.vive((w) => { let hay = false; lista.forEach(([t0, x, y, z, s], i) => { const a = (w - t0) / vida; if (a <= 0 || a >= 1) M.makeScale(0, 0, 0); else { hay = true; const e = s * (0.2 + 0.8 * (1 - (1 - a) ** 2)); M.makeScale(e, (1 - a) * 1.2, e).setPosition(x, y, z); } o.setMatrixAt(i, M); }); o.visible = hay; o.instanceMatrix.needsUpdate = true; }); return o; }
/** Un hoyo o una loma ovalada: 1 en el centro y 0 donde sigue el suelo de siempre. */
export const ovalo = (x, z, cx, cz, rx, rz, a = 0.7, b = 1) => 1 - paso(a, b, hypot((x - cx) / rx, (z - cz) / rz) + (ruido(x * 0.7 + cx, z * 0.7) - 0.5) * 0.16);
/** Una tela que se mueve, con sus dos caras. `en(u, v)`: dónde va cada punto; `tono(u, v)`: su color. */
export function tela(c, nx, ny, en, tono, voltea = false) {
  const g = new T.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position, C1 = new Float32Array(p.count * 3), UV = Array.from({ length: p.count }, (_, i) => [p.getX(i) + 0.5, 0.5 - p.getY(i)]), K = new T.Color(); UV.forEach(([u, v], i) => K.set(tono(u, v)).toArray(C1, i * 3)); g.setAttribute('color', new T.BufferAttribute(C1, 3)); g.setAttribute('hueso', new T.BufferAttribute(new Float32Array(p.count), 1));
  if (voltea) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; }
  const mat = (c.compartidos.tela ??= mate({ side: T.DoubleSide }, { brillo: 'outgoingLight += diffuseColor.rgb*mix(.26, .05, uNoche);' })), o = c.extra(new T.Mesh(g, mat)); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const mueve = (f) => { UV.forEach(([u, v], i) => p.setXYZ(i, ...f(u, v))); p.needsUpdate = true; g.computeVertexNormals(); }; mueve(en); return { o, mueve };
}
/** Una soga que se mueve entre puntos: `f(pts)`. */
export function sogaViva(c, n, r, tono) {
  const N = 5, g = new T.BufferGeometry(), P = new Float32Array((n + 1) * N * 3), Q = new Float32Array(P.length), K = new Float32Array(P.length), ix = []; const t = new T.Color(tono), o2 = new T.Color(tono).multiplyScalar(0.82); for (let i = 0; i <= n; i++) for (let j = 0; j < N; j++) ((i + j) % 2 ? t : o2).toArray(K, (i * N + j) * 3); for (let i = 0; i < n; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + ((j + 1) % N); ix.push(a, b, a + N, b, b + N, a + N); }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); g.setAttribute('color', new T.BufferAttribute(K, 3)); g.setAttribute('hueso', new T.BufferAttribute(new Float32Array((n + 1) * N), 1)); g.setIndex(ix); const o = c.extra(new T.Mesh(g, c.obra)); o.frustumCulled = false; o.castShadow = true; const A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3(), S = new T.Vector3();
  const f = (pts) => { const cr = pts.length > 2 ? new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), false, 'centripetal') : new T.LineCurve3(...pts.map((p) => new T.Vector3(...p))); for (let i = 0; i <= n; i++) { const p = cr.getPoint(i / n); cr.getTangent(i / n, D); A.set(0, 0, 1).cross(D); if (A.lengthSq() < 0.01) A.set(1, 0, 0).cross(D); A.normalize(); B.crossVectors(D, A); for (let j = 0; j < N; j++) { const a = (j / N) * ARO; S.copy(A).multiplyScalar(cos(a)).addScaledVector(B, sin(a)); const k = (i * N + j) * 3; P[k] = p.x + S.x * r; P[k + 1] = p.y + S.y * r; P[k + 2] = p.z + S.z * r; S.toArray(Q, k); } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }; f.o = o; return f;
}
/** Luz del mar: lo que brilla solo, más de noche que de día. `userData.k`: cuánto. Suma luz, así que no hace falta que haya farol. */
export const brilla = (tono = '#4ff3e6', dia = 0.35) => { const u = { value: 1 }, m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { ...U, uK: u, uC: { value: new T.Color(tono) }, uDia: { value: dia } }, vertexShader: 'attribute vec3 color; varying vec3 vC; varying vec2 vU; void main(){ vC = color; vU = uv; vec4 p = vec4(position, 1.);\n#ifdef USE_INSTANCING\np = instanceMatrix*p;\n#endif\ngl_Position = projectionMatrix*modelViewMatrix*p; }', fragmentShader: 'varying vec3 vC; uniform vec3 uC; uniform float uK, uNoche, uDia; void main(){ gl_FragColor = vec4(uC*vC*uK*mix(uDia, 1., uNoche), 1.); }' }); m.userData.k = u; return m; };
let RES = null;
/** Una mancha redonda de luz, hecha de números: no es una imagen. */
export function resplandor() { if (RES) return RES; const n = 64, d = new Uint8Array(n * n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const r = hypot(i - 31.5, j - 31.5) / 31.5, k = 255 * max(0, 1 - r) ** 2; d.set([k, k, k, 255], (i * n + j) * 4); } RES = new T.DataTexture(d, n, n); RES.magFilter = RES.minFilter = T.LinearFilter; RES.needsUpdate = true; return RES; }
export { abs, arranca, atan2, cos, gira, hypot, MAR, max, mezcla, min, Modelo, paso, PI, ruido, semilla, sin, suela, T, tope, U };
