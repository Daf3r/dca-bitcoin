// Lo que comparten las seis paradas y los dos hitos de la tortuga: cómo camina «Tú» hasta el lugar, cómo agarra, qué deja puesto a un lado, el agua que salpica y los modelos que se repiten.
// Los pasos (ruta, suela, gira) siguen la mecánica de docs/pulido-visual/montana-siguiente/montes/{remiendo,volcan,ceiba}-paradas.js. Cada parada lleva `gesto(w, c)`: qué hace «Tú» a los `w` segundos de haber llegado.
import * as T from 'three';
import { mate, U } from './materiales.js';
import { MAR } from './mar.js';
import { luzDeTu, oso, pielYLinea, cosasDeTu } from './osos.js';
import { arranca, mezcla, Modelo, paso, ruido, semilla, tope } from './util.js';

const { PI, sin, cos, abs, hypot, max, min, atan2 } = Math;
export const ALTO = 3.3, U3 = ALTO / 100, ARO = PI * 2;
/** De un ángulo a otro por el lado corto. */
export const gira = (a, b, k) => { let d = (b - a) % ARO; if (d > PI) d -= ARO; if (d < -PI) d += ARO; return a + d * k; };
/** Un rato: 0 antes de `a`, 1 entre `b` y `c`, 0 después de `d`. */
export const rato = (w, a, b, c, d) => paso(a, b, w) * (1 - paso(c, d, w));
const RUTAS = new Map();
/** Por una curva: tramos [desde, hasta, pts [[x, z]…]] en segundos. Sin esquinas; entre uno y otro se está quieto, y antes de cada tramo ya mira hacia donde sale. */
function ruta0(w, tramos) {
  let p = null, ry = null, anda = 0, va = 0, antes = 0;
  for (const [t0, t1, pts, a = 0.16, b = 0.2] of tramos) {
    let cr = RUTAS.get(pts); if (!cr) { cr = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'); cr.arcLengthDivisions = 80; RUTAS.set(pts, cr); }
    if (w < t0 && p) break;
    const u = tope((w - t0) / (t1 - t0)), e = arranca(u, a, b), q = cr.getPointAt(e), d = cr.getTangentAt(tope(e, 0.004, 0.996)), k = min(0.3, 0.4 / (t1 - t0));
    p = [q.x, q.z]; ry = atan2(d.x, d.z); anda = u > 0 && u < 1 ? paso(0, k, u) * (1 - paso(1 - k, 1, u)) : 0; va = antes + e * cr.getLength(); antes += cr.getLength();
  }
  return { x: p[0], z: p[1], ry, anda, zanco: va / 1.815 };
}
export const ruta = (w, tr) => { const a = ruta0(w, tr), s = tr.find(([t0], i) => i && w < t0 && w > t0 - 0.5); return s ? { ...a, ry: gira(a.ry, ruta0(s[0] + 1e-4, [s]).ry, paso(s[0] - 0.5, s[0], w)) } : a; };
/** A qué altura pisa: en el sendero, sus placas; fuera, la arena. */
export const suela = (c, x, z) => { const d = abs(z - c.senda(x)); return mezcla(c.piso(x) + 0.08, c.y(x, z), paso(0.75, 1.6, d)); };
const X1 = new T.Vector3(), Y1 = new T.Vector3(), Z1 = new T.Vector3(), M1 = new T.Matrix4(), E1 = new T.Euler(0, 0, 0, 'YXZ');
/** De un punto del lugar a las medidas del cuerpo de «Tú» (las de `en`): deshace dónde está, cómo gira y cuánto se dobla. */
export function enSuCuerpo(g, [x, y, z]) {
  M1.makeRotationFromEuler(E1.set(g.rx ?? 0, g.ry ?? 0, g.rz ?? 0)).setPosition(g.x, g.y, g.z).invert(); X1.set(x, y, z).applyMatrix4(M1).divideScalar(U3);
  const d = g.pose?.dobla ?? 0, b = X1.y - 12, c = cos(-d), s = sin(-d); return [X1.x, 12 + b * c - X1.z * s, b * s + X1.z * c];
}
/** Una toma por lo que se agarra: lo que se sostiene pasa por `P` (en medidas del cuerpo), a lo largo de `U1`; los dedos van hacia `F`. La muñeca sale sola. `i`: 0, la izquierda; 1, la derecha. */
export function agarra(i, P, U1, F, polo = [38, 30, 4]) {
  const l = i ? 1 : -1; X1.set(U1[0] * l, U1[1], U1[2]).normalize(); Y1.set(F[0] * l, F[1], F[2]); Y1.addScaledVector(X1, -Y1.dot(X1)).normalize(); Z1.crossVectors(X1, Y1).negate(); // la palma, hacia dentro
  if (Z1.x > 0.05 && abs(X1.x) < 0.8) Z1.negate();
  return { en: [P[0] * l - Y1.x * 4.6 - Z1.x * 4.8, P[1] - Y1.y * 4.6 - Z1.y * 4.8, P[2] - Y1.z * 4.6 - Z1.z * 4.8], dedos: Y1.toArray(), palma: Z1.toArray(), polo, firme: 1 };
}
/** Una mano abierta puesta sobre algo: la palma toca `P` y mira hacia `N` (en medidas del cuerpo, para ese lado); los dedos, hacia `F`. */
export function apoya(i, P, N, F, polo = [40, 26, 0], grueso = 3) { const l = i ? 1 : -1; Z1.set(N[0] * l, N[1], N[2]).normalize(); Y1.set(F[0] * l, F[1], F[2]); Y1.addScaledVector(Z1, -Y1.dot(Z1)).normalize(); return { en: [P[0] * l - Y1.x * 5 - Z1.x * grueso, P[1] - Y1.y * 5 - Z1.y * grueso, P[2] - Y1.z * 5 - Z1.z * grueso], dedos: Y1.toArray(), palma: Z1.toArray(), polo, firme: 1 }; }
/** Las dos manos, cada una con sus capas [[toma, cuánto]…]; si nadie las pide, van sueltas. */
export const firmes = (m) => m?.map((q) => max(0, ...(q?.capas ?? []).map(([t, k]) => (t?.firme ? k * k : 0)))) ?? null;
export const manos = (iz, de) => { const k = max(0, ...[...iz, ...de].map(([, q]) => q)); return k > 0.004 ? [{ capas: iz }, { capas: de }] : undefined; };
/** Sentado: las patas al frente, y cuánto patalea. De rodillas: las patas hacia atrás. Nadando: extendidas, dando aletazos. */
export const sentado = (t, k = 1, pat = 0, abre = 0.24) => [-1, 1].map((l) => ({ rx: (-1.32 + 0.2 * pat * sin(t * 5.2 + l * 1.4)) * k, rz: abre * l * k, z: 5 * k, pie: (0.25 + 0.14 * sin(t * 1.7 + l)) * k }));
export const nadando = (t, k = 1, prisa = 7) => [-1, 1].map((l) => ({ rx: (0.12 + 0.42 * sin(t * prisa + (l > 0 ? PI : 0))) * k, rz: 0.1 * l * k, pie: (0.9 + 0.25 * sin(t * prisa + (l > 0 ? PI : 0) - 0.9)) * k }));
/** Pone a «Tú» en el lugar y lo mueve con su gesto. `quien`: 'caminante-suelta', sin el palo en la mano; 'ligero', además sin mochila. En la app hay un solo «Tú»; en las fotos, el de los lugares vecinos no sale. */
export function conTu(c, gesto, quien = 'caminante-suelta') {
  const s = oso(quien, { alto: ALTO, fase: 0.4 }), o = s.obj; o.rotation.order = 'YXZ'; o.userData.tu = true; c.G.add(o); const vara = s.huesos[17];
  c.vive((t) => { const g = gesto(t, c); g.y ??= suela(c, g.x, g.z); o.visible = abs(c.G.position.x + (c.G.parent?.position.x ?? 0) - 18) < c.w / 2 + 1; o.position.set(g.x, g.y, g.z); o.rotation.set(g.rx ?? 0, g.ry ?? 0.55, g.rz ?? 0); if (vara) vara.scale.setScalar(1e-4); s.anima(t, { suelto: true, firme: firmes(g.pose?.manos), ...g.pose }); });
  if (globalThis.process?.env?.MIDE) mide(c, s, gesto);
  return s;
}
/** MIDE=1: antes de fotografiar, recorre el gesto cada décima y dice dónde una mano no alcanza lo que agarra (más de 8 cm), dónde el cuerpo da un salto y dónde gira de golpe. */
function mide(c, s, gesto) {
  const mal = new Map(), H = new T.Vector3(), W = new T.Vector3(); let v = null; const anota = (k, w, e) => { const q = mal.get(k) ?? []; q.push([w, e]); mal.set(k, q); };
  for (let w = 0; w < 18; w += 1 / 60) { const g = gesto(w, c); g.y ??= suela(c, g.x, g.z); s.obj.position.set(g.x, g.y, g.z); s.obj.rotation.set(g.rx ?? 0, g.ry ?? 0.55, g.rz ?? 0); s.anima(w, { suelto: true, firme: firmes(g.pose?.manos), ...g.pose }); s.obj.updateMatrixWorld(true);
    if (v) { const d = hypot(g.x - v[0], g.y - v[1], g.z - v[2]) * 60, r = abs(atan2(sin(g.ry - v[3]), cos(g.ry - v[3]))) * 60; if (d > 8) anota('salta m/s', w, d); if (r > 9) anota('gira rad/s', w, r); } v = [g.x, g.y, g.z, g.ry];
    (g.pose?.manos ?? []).forEach((m, i) => { const l = [...(m?.capas ?? [])].reverse().find(([, k]) => k > 0.98); if (!l || (m.capas.indexOf(l) < m.capas.length - 1 && m.capas.slice(m.capas.indexOf(l) + 1).some(([, k]) => k > 0.02))) return; const t = Array.isArray(l[0]) ? null : l[0]; if (!t) return; W.set(t.en[0] * (i ? 1 : -1), t.en[1] - 12, t.en[2]); s.huesos[1].localToWorld(W); s.huesos[11 + i].getWorldPosition(H); const e = H.distanceTo(W); if (e > 0.08) anota(`mano ${i} capa ${m.capas.indexOf(l)}`, w, e); }); }
  console.log(`  MIDE ${c.w}:`, mal.size ? [...mal].map(([k, l]) => `${k}: ${l[0][0].toFixed(2)}–${l.at(-1)[0].toFixed(2)} (${l.length}) máx ${max(...l.map((q) => q[1])).toFixed(2)}${/gira|salta/.test(k) ? ` en ${[...new Set(l.map((q) => q[0].toFixed(1)))].slice(0, 9)}` : ''}`).join(' · ') : 'bien');
}
/** Lo que «Tú» deja a un lado: su palo clavado en la arena y, si hace falta, la mochila. Con la misma piel y el mismo contorno que lleva puesto. */
export function deja(c, { palo, mochila }) {
  const m = new Modelo(); m.detalle = 0.8; if (palo) { const [x, z, rz = 0.05, rx = 0] = palo, y = c.y(x, z); m.en({ x, y: y - 0.12, z, s: U3, rz: rz + 0.2, rx: rx - 0.12 }, () => m.en({ x: -21.5, z: -14.5 }, () => cosasDeTu.palo(m))); const L = luzDeTu; if (L) c.hal(x + 0.35, y + 1.75, z + 0.1, 1.5); }
  if (mochila) { const [x, z, ry = PI - 0.5, y = c.y(x, z), rx = 0.0] = mochila; m.en({ x, y, z, ry, rx, s: U3 }, () => m.en({ y: -11, z: 28 }, () => cosasDeTu.mochila(m))); }
  const g = m.geometria(), h = g.attributes.hueso, ix = g.index.array, k = g.clone(), [piel, linea] = pielYLinea(), f = []; for (let i = 0; i < ix.length; i += 3) if (h.getX(ix[i]) < 100) f.push(ix[i], ix[i + 1], ix[i + 2]); k.setIndex(f);
  const a = c.extra(new T.Mesh(g, piel)), b = c.extra(new T.Mesh(k, linea)); a.castShadow = a.receiveShadow = true; return [a, b];
}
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
  const mat = (tela.mat ??= mate({ side: T.DoubleSide }, { brillo: 'outgoingLight += diffuseColor.rgb*mix(.26, .05, uNoche);' })), o = c.extra(new T.Mesh(g, mat)); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const mueve = (f) => { UV.forEach(([u, v], i) => p.setXYZ(i, ...f(u, v))); p.needsUpdate = true; g.computeVertexNormals(); }; mueve(en); return { o, mueve };
}
/** Una soga que se mueve entre puntos: `f()` da la lista. */
export function sogaViva(c, n, r, tono) {
  const N = 5, g = new T.BufferGeometry(), P = new Float32Array((n + 1) * N * 3), Q = new Float32Array(P.length), K = new Float32Array(P.length), ix = []; const t = new T.Color(tono), o2 = new T.Color(tono).multiplyScalar(0.82); for (let i = 0; i <= n; i++) for (let j = 0; j < N; j++) ((i + j) % 2 ? t : o2).toArray(K, (i * N + j) * 3); for (let i = 0; i < n; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + ((j + 1) % N); ix.push(a, b, a + N, b, b + N, a + N); }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); g.setAttribute('color', new T.BufferAttribute(K, 3)); g.setAttribute('hueso', new T.BufferAttribute(new Float32Array((n + 1) * N), 1)); g.setIndex(ix); const o = c.extra(new T.Mesh(g, c.obra)); o.frustumCulled = false; o.castShadow = true; const A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3(), S = new T.Vector3();
  const f = (pts) => { const cr = pts.length > 2 ? new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), false, 'centripetal') : new T.LineCurve3(...pts.map((p) => new T.Vector3(...p))); for (let i = 0; i <= n; i++) { const p = cr.getPoint(i / n); cr.getTangent(i / n, D); A.set(0, 0, 1).cross(D); if (A.lengthSq() < 0.01) A.set(1, 0, 0).cross(D); A.normalize(); B.crossVectors(D, A); for (let j = 0; j < N; j++) { const a = (j / N) * ARO; S.copy(A).multiplyScalar(cos(a)).addScaledVector(B, sin(a)); const k = (i * N + j) * 3; P[k] = p.x + S.x * r; P[k + 1] = p.y + S.y * r; P[k + 2] = p.z + S.z * r; S.toArray(Q, k); } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }; f.o = o; return f;
}
/** Luz del mar: lo que brilla solo, más de noche que de día. `uK`: cuánto. Suma luz, así que no hace falta que haya farol. */
export const brilla = (tono = '#4ff3e6', dia = 0.35) => { const u = { value: 1 }, m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { ...U, uK: u, uC: { value: new T.Color(tono) }, uDia: { value: dia } }, vertexShader: 'attribute vec3 color; varying vec3 vC; varying vec2 vU; void main(){ vC = color; vU = uv; vec4 p = vec4(position, 1.);\n#ifdef USE_INSTANCING\np = instanceMatrix*p;\n#endif\ngl_Position = projectionMatrix*modelViewMatrix*p; }', fragmentShader: 'varying vec3 vC; uniform vec3 uC; uniform float uK, uNoche, uDia; void main(){ gl_FragColor = vec4(uC*vC*uK*mix(uDia, 1., uNoche), 1.); }' }); m.userData.k = u; return m; };
export { mezcla, Modelo, paso, ruido, semilla, tope, T, U, MAR, PI, sin, cos, abs, hypot, max, min, atan2, arranca };
/** Los brazos abiertos, para guardar el equilibrio. */
export const ALAS = { en: [46, 50, 6], dedos: [1, 0.2, 0.1], palma: [0, -1, 0.1], polo: [34, 44, -14] };
