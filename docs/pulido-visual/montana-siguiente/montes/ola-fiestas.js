// ── La ola en fiestas (borrador; se cose en navidad.js). La fiesta se enciende por dentro del hielo y la flota se viste. Cada una tiene una cosa grande que aquí es suya: los tres árboles de luces del barco, las doce franjas, las flores de escarcha, la minuta, las nueve velas o las velitas del hielo. ──
// Sale de la fecha, dura el día entero y se suelta al terminar.
/*TRAIDO*/
const ARO = Math.PI * 2, CALLA = { value: 0 }, DOCE = { value: -99 };
/** Dónde está cada barco (ola-c-piezas.js), para colgarle cosas en sus propias medidas. */
const BARCO_DE = {
  navio: () => ({ x: 53, y: altura(53, 12) + 6.7, z: 12, ry: -0.1, s: 0.9, rz: 0.02 }), galeon: () => ({ x: 41.6, y: 60.2, z: -8.4, ry: -0.36, rz: 0.12, rx: 0.17, s: 1.26 }),
  popa: () => { const c = rellanos.cabana; return { x: c.x + 0.9, y: c.y + 0.3, z: c.z - 1.3, ry: 0.12, rz: -0.035, s: 1.06 }; }, cofa: () => { const t = rellanos.torre; return { x: t.x + 0.6, y: t.y - 0.4, z: t.z - 1, rz: 0.05, ry: 0.2 }; },
};
const abordo = (m, cual, f) => m.en(BARCO_DE[cual](), f), enM = (m, x, y, z) => new T.Vector3(x, y, z).applyMatrix4(m.m).toArray();
/** El barco grande: sus tres palos `[x, alto, verga]`, la borda y el medio ancho. */
const PALOS_N = [[-4.25, 13.6, 7], [2.25, 15.4, 8], [7.75, 12, 6]], bordaN = (u) => 2 * (3.2 * Math.max(0, u - 0.52) ** 1.75 + 1.6 * Math.max(0, 0.34 - u) ** 1.5), mediaN = (u) => 3.7 * (1 - Math.max(0, (u - 0.42) / 0.58) ** 2.6) * (0.86 + 0.14 * paso(0, 0.36, u)), pieN = (X) => bordaN(X / 25 + 0.5) - 0.3;
const PUNTAS_N = [[-12, bordaN(0) + 5.6, 0], ...PALOS_N.map(([X, h]) => [X, bordaN(X / 25 + 0.5) + h * 0.93, 0]), [16.7, bordaN(1) + 2.1, 0]];
/** Una tela lisa, con su color cuadro por cuadro. `f(u, v)`, el punto; `h(u, v)`, cuánto la mueve el aire (o su seña de luz). */
function pano_(m, nu, nv, f, c, h) {
  const g0 = new T.BufferGeometry(), P = [], I = [], a = [], n = [], col = [], hu = [], K = new T.Color(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...f(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; I.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); }
  g0.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g0.setIndex(I); g0.computeVertexNormals(); const N = g0.attributes.normal.array;
  I.forEach((k, q) => { const s = Math.floor(q / 6), i = s % nu, j = Math.floor(s / nu); a.push(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]); n.push(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]); K.set(c((i + 0.5) / nu, (j + 0.5) / nv)); K.toArray(col, col.length); hu.push(h((k % (nu + 1)) / nu, Math.floor(k / (nu + 1)) / nv)); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); con(m, 0.01, () => { m.pon(g, new Float32Array(col)); m.partes.at(-1).attributes.hueso.array.set(hu); });
}
/** Una vela tendida de una verga: `W` arriba y `W2` abajo, `al` de alto, con su barriga. */
const vela_ = (m, x, y, z, W, W2, al, hondo, c, { nu = 14, nv = 10, luz = 0, sube = 0.5 } = {}) => pano_(m, nu, nv, (u, v) => [x + (u - 0.5) * mezcla(W, W2, v), y - al * v + sube * v * Math.sin(Math.PI * u), z + hondo * Math.sin(Math.PI * Math.min(1, 0.08 + v * 0.84)) * (1 - (u * 2 - 1) ** 2 * 0.5)], c, (_u, v) => (luz || 0.02 + 0.62 * Math.sin(Math.PI * Math.min(1, 0.05 + v * 0.7))));
/** Las velas del barco grande: palo `k` y piso 0 (baja), 1 (gavia) o 2 (juanete, que lleva su verga). La baja se tiende alta: debajo pasa la gente. */
function velaDelNavio(m, k, piso, c, o = {}) {
  const [X, h, w] = PALOS_N[k]; m.en({ x: X, y: pieN(X), ry: 0.5 }, () => {
    if (piso === 0) vela_(m, 0, h * 0.5 - 0.3, 0.5, w * 0.92, w * 0.98, 2.3, 0.55, c, { nv: 7, sube: 0.45, ...o }); else if (piso === 1) vela_(m, 0, h * 0.78 - 0.22, 0.4, w * 0.62, w * 0.92, h * 0.28 - 0.35, 0.8, c, { sube: 0.35, ...o });
    else { m.cil(0.08, 0.08, w * 0.46, '#7a4a2c', { y: h * 0.985, z: 0.24, rz: Math.PI / 2, n: 6 }); vela_(m, 0, h * 0.985 - 0.1, 0.3, w * 0.42, w * 0.62, h * 0.2 - 0.32, 0.5, c, { nu: 10, nv: 8, sube: 0.25, ...o }); }
  });
}
/** Banderas de señales: ocho dibujos de barco, de dos colores. */
const SEN = [(u, v, a, b) => (u > 0.5 === v > 0.5 ? a : b), (u, v, a, b) => (Math.abs(u - 0.5) < 0.2 || Math.abs(v - 0.5) < 0.17 ? b : a), (u, v, a, b) => (Math.abs(v - 0.5) < 0.17 ? b : a), (u, v, a, b) => (Math.abs(u - 0.5) < 0.24 && Math.abs(v - 0.5) < 0.24 ? b : a), (u, _v, a, b) => (u > 0.5 ? b : a), (u, v, a, b) => (Math.floor(u * 4) % 2 ? b : a), (u, v, a, b) => (u + v > 1 ? b : a), (u, v, a) => a];
const senal = (m, x, y, z, i, L, s = 1) => { const a = L[i % L.length], b = L[(i + 2) % L.length] === a ? '#fff6e6' : L[(i + 2) % L.length], q = SEN[(i * 3) % 8]; pano_(m, 6, 5, (u, v) => [x + (u - 0.5) * 0.98 * s, y - 0.05 - v * 1.02 * s, z + 0.12 * s * Math.sin(u * 5 + i) * v], (u, v) => q(u, v, a, b), (_u, v) => 0.12 + v * 0.9); };
/** De punta a punta del barco grande, del de la cima y de la cofa: `f(m, x, y, z, i)` en cada paso de la cuerda. */
const PUNTAS_G = [[-6.6, 3.4, 0], [-0.9, 7.15, 0], [3.1, 6.15, 0], [9.3, 3.75, 0]];
function empavesa(m, cada, f, dibuja = false) {
  abordo(m, 'navio', () => PUNTAS_N.slice(1).forEach((b, j) => hilera(m, [PUNTAS_N[j], b, 0.9], cada, (x, y, z, i) => f(m, x, y, z, i + j * 5, 1.1), dibuja))); abordo(m, 'galeon', () => PUNTAS_G.slice(1).forEach((b, j) => hilera(m, [PUNTAS_G[j], b, 0.45], cada * 0.8, (x, y, z, i) => f(m, x, y, z, i + j * 3, 0.8), dibuja)));
  abordo(m, 'cofa', () => hilera(m, [[-0.2, 15.4, 0.2], [-6.4, 1.6, 2.6], 0.9], cada, (x, y, z, i) => f(m, x, y, z, i, 0.95), true));
}
/** El filo de la ola, del pie a la punta del labio: por ahí corre la espuma helada. */
const porElFilo = (cada, f, desde = 25, hasta = -24) => { let ant = null, s = 0, i = 0; for (let z = desde; z > hasta; z -= 0.12) { const [x, y] = OLA_.orilla(z, 0, 0.75), q = [x, y + 0.25, z + 0.5]; if (ant) s += largo(ant, q); ant = q; if (s >= cada) { s = 0; f(...q, i++); } } };
/** Por debajo del labio, de la izquierda a la punta: de ahí cuelgan las cosas largas, por delante de los carámbanos. */
const bajoElLabio = (n, f, de = 8, a = 33) => { for (let i = 0; i < n; i++) { const s = mezcla(de, a, n > 1 ? i / (n - 1) : 0); f(OLA_.enFrente(s, -1, 0.35), i, s / 37); } };
/** Por las dos sogas de la pasarela. */
const porLaBaranda = (cada, f, hasta = 1) => { let s = 0, ant = null, i = 0; for (const q of camino.slice(0, Math.floor(camino.length * hasta))) { if (ant) s += q.p.distanceTo(ant); ant = q.p; if (s < cada) continue; s = 0; const l = i % 2 ? 1 : -1; f(q.p.x + q.w.x * 1.22 * l, q.p.y + 1.02, q.p.z + q.w.z * 1.22 * l, i++, l); } };
/** Al pie de la pasarela, sobre el hielo, de un lado y del otro. */
const juntoALaPasarela = (cada, f, topeY = 15) => { let s = cada * 0.5, ant = null, i = 0; for (const q of camino) { if (ant) s += q.p.distanceTo(ant); ant = q.p; if (s < cada || q.p.y > topeY || q.p.z > 92) continue; s = 0; const l = (q.w.z < 0 ? -1 : 1) * (i % 3 === 2 ? -1 : 1), d = 2.5 + (i % 2) * 0.5, x = q.p.x + q.w.x * d * l, z = q.p.z + q.w.z * d * l; if (tierra(x, z) > -0.6) { i++; continue; } f(x, altura(x, z), z, i++); } };
/** El hielo abierto de la falda y la bahía: puntos sueltos, lejos del camino, de los hoyos y de la gente. */
function sobreElHielo(n, sem, f) { const az = semilla(sem); let i = 0; for (let k = 0; k < n * 30 && i < n; k++) { const x = mezcla(-26, 26, az()), z = mezcla(44, 113, az()), g = az(), y = altura(x, z); if (tierra(x, z) > -1.4 || [...rioAlto, ...rioBajo].some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.6) || camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.1) || [[-4.94, 111.1, 3.6], [-29.6, 115.2, 4], [-8.6, 100.4, 3.6], [-13.2, 111.6, 3], [-11.2, 94.2, 3.4], [-18.6, 73, 3.4]].some(([a, b, r]) => Math.hypot(a - x, b - z) < r)) continue; f(x, y, z, i++, g); } }
/** Las barcas de adorno del pueblo no se tocan: ahí ya está la fiesta de la plaza. */

// ── Las piezas de este mapa ──
/** Una nasa: la trampa de los langosteros, con su red verde y sus aros. Mira hacia afuera. */
function nasa(m, x, y, z, ry, i, nieve, k_ = 1) {
  const L = 1.3 * k_, R = 0.5 * k_, V = ['#2f8f5b', '#267a4d', '#379a64'];
  m.en({ x, y, z, ry }, () => {
    m.caja(L, 0.08, R * 2.05, '#9a6a3e', { y: 0.04 }); const NI = 8, NJ = 6, P = Array.from({ length: NJ + 1 }, (_, j) => Array.from({ length: NI + 1 }, (_, k) => { const a = (j / NJ) * Math.PI; return [(k / NI - 0.5) * L * 0.96, 0.08 + Math.sin(a) * R, Math.cos(a) * R]; }));
    pinta_(m, P, NI, NJ - 2, (k, j) => (nieve && j > 1 && j < 4 && (k + i) % 5 ? (j === 2 ? '#ffffff' : '#e8f3fa') : (k + j) % 2 ? V[i % 3] : '#7cc79a')); for (const s of [-1, 1]) m.pon(new T.CircleGeometry(R, 8, 0, Math.PI).rotateY((s * Math.PI) / 2), '#1c5a3c', { x: s * L * 0.475, y: 0.08 }).pon(new T.TorusGeometry(R * 0.4, 0.035, 3, 9), '#e9d3a4', { x: s * L * 0.49, y: 0.3, ry: Math.PI / 2 });
    for (const s of [-0.48, 0, 0.48]) m.pon(new T.TorusGeometry(R * 1.03, 0.048, 3, 8, Math.PI), '#c08a54', { x: s * L, y: 0.06, ry: Math.PI / 2 }); m.caja(L, 0.05, 0.07, '#c08a54', { y: 0.09 + R, z: 0.02 });
  });
}
/** Una boya chica, de esfera a dos colores con su argolla: las esferas de este árbol. */
const boyita = (m, x, y, z, r, c, i) => m.esfera(r, c, { x, y, z, n: 10, m: 6 }).cil(r * 1.04, r * 1.04, r * 0.42, i % 2 ? '#fff6e6' : '#ffc94d', { x, y, z, n: 10 }).cil(r * 0.22, r * 0.28, r * 0.5, '#6b4a33', { x, y: y + r * 1.15, z, n: 6 });
/** El árbol de la plaza: nasas apiladas en redondo, con una soga de pino, boyas y luces. En los puertos de langosteros es una costumbre de verdad. Va con el alto y la estrella del de siempre. */
export function arbolDeNasas(m, v, lu, [X, Y, Z], alto) {
  const E_ = (t) => { const a = t * 27, q = mezcla(2.5, 0.3, t ** 0.9) + 0.62; return [Math.sin(a) * q, 0.5 + t * (alto - 2.1), Math.cos(a) * q]; };
  const az = semilla(24), B = [ROJO, '#2c8f92', ORO, '#fff1dc', '#e0559a'], F = 13, h = (alto - 1.75) / F, R = (t) => mezcla(2.5, 0.3, t ** 0.9);
  m.en({ x: X, y: Y, z: Z }, () => {
    m.cil(3.05, 3.05, 0.5, '#8a5a34', { y: -0.26, n: 28 }); for (let i = 0; i < 9; i++) { const x = -2.6 + i * 0.65, w = 2 * Math.sqrt(9.1 - x * x); m.caja(0.6, 0.1, w, i % 2 ? '#c99a5e' : '#b98a50', { x, y: 0.03 }); } m.torno([[2.2, 0], [0.24, alto - 1.5], [0, alto - 1.4]], '#1f6b48', { n: 14 });
    for (let i = 0; i < F; i++) { const r = R(i / F), n = Math.max(3, Math.round((r * ARO) / 1.36)), y = 0.1 + i * h; if (i > F - 3) { nasa(m, 0, y, 0, i * 1.4, i, true, i === F - 1 ? 0.72 : 1); continue; } for (let k = 0; k < n; k++) { const a = ((k + (i % 2) * 0.5) / n) * ARO + (az() - 0.5) * 0.06; nasa(m, Math.sin(a) * r * 0.93, y, Math.cos(a) * r * 0.93, a, i + k, true); } }
    // La soga de pino da la vuelta de abajo arriba, y de ella cuelgan las boyas.
    const E = E_; m.cil(0.09, 0.07, 1.6, '#7a4a2c', { y: alto - 0.7, n: 7 }).torno([[0.34, 0], [0.2, 0.42], [0, 0.46]], ['#d9a45c', '#fff0d0'], { y: alto - 1.42, n: 12 }); m.tubo(Array.from({ length: 90 }, (_, i) => E(i / 89)), (t) => 0.13 + 0.035 * Math.sin(t * 420), ['#3f9a5c', '#2a7446'], { n: 6, tramos: 130 });
    for (let i = 0; i < 30; i++) { const t = ((i + 0.5) / 30) ** 1.12, [x, y, z] = E(t); boyita(m, x * 1.05, y - 0.34, z * 1.05, mezcla(0.27, 0.17, t), B[i % 5], i); }
    v.en({ x: X, y: Y, z: Z }, () => estrella(v, 1.0, 0.43, 0.3, { y: alto + 0.6, ry: -0.2 }));
  });
  // Las luces van en la soga: ninguna queda en el aire.
  for (let i = 0; i < 96; i++) { const [x, y, z] = E_(((i + 0.5) / 96) ** 1.18), d = 1 + 0.13 / Math.hypot(x, z); lu.push([X + x * d, Y + y + 0.05, Z + z * d, 0.1, i % 3 ? COLORES[i % 5] : '#ffe2a0', 7]); }
}
/** El techo del nacimiento: una lancha volteada, con sus tracas, su borda, su quilla y nieve encima. */
function lanchaDeTecho(m) {
  const NI = 14, NJ = 10, C = ['#fff1dc', '#e6a93c', '#c8452f', '#b93c29', '#c8452f', '#c8452f', '#b93c29', '#c8452f', '#e6a93c', '#fff1dc'], w = (u) => 0.12 + 1.72 * (1 - Math.abs(2 * u - 1) ** 2.6), P = Array.from({ length: NJ + 1 }, (_, j) => Array.from({ length: NI + 1 }, (_, k) => { const u = k / NI, a = (j / NJ) * Math.PI, q = Math.abs(2 * u - 1); return [(u - 0.5) * 5.9, 2.98 - 0.22 * q ** 3 + Math.sin(a) ** 0.8 * 1.12 * (1 - 0.3 * q ** 3), Math.cos(a) * w(u)]; }));
  pinta_(m, P, NI, NJ, (k, j) => ((j === 4 || j === 5) && k > 1 && k < 12 && (k + j) % 7 ? '#ffffff' : C[j])); for (const j of [0, NJ]) m.tubo(P[j], 0.07, '#8a5a34', { n: 5, tramos: 18 }); m.caja(5.3, 0.12, 0.1, '#8a5a34', { y: 4.13 });
}
/** Un farol de hielo: un balde de agua que se dejó helar, con su vela adentro. De noche, el hielo se pone ámbar. */
function farolDeHielo(m, lu, x, y, z, s, i = 0, morado = false) {
  con(m, 3, () => m.pon(new T.CylinderGeometry(0.36 * s, 0.46 * s, 0.92 * s, 10, 1, true), morado ? ['#b79ae0', '#efe2ff'] : ['#ffc27a', '#d8f4f2'], { x, y: y + 0.46 * s, z, ry: i })); m.pon(new T.TorusGeometry(0.37 * s, 0.08 * s, 5, 12), '#ffffff', { x, y: y + 0.92 * s, z, rx: Math.PI / 2 }).cil(0.62 * s, 0.56 * s, 0.14 * s, '#ffffff', { x, y: y + 0.03 * s, z, n: 11 });
  con(m, 3, () => m.pon(new T.OctahedronGeometry(0.15 * s, 0), ['#ffb03a', '#fff3c8'], { x, y: y + 0.98 * s, z, sy: 1.8 })); lu.push([x, y + 0.72 * s, z + 0.3 * s, 0.06 * s, '#ffa23c', 34]);
}
/** Una flor de escarcha: la que le sale de verdad al hielo nuevo en una mañana fría. Plumas de cristal en corona, y el centro de oro. */
const PLUMA = (() => { const p = [], q = (r, w, y) => [w, y, r], A = q(0.05, 0, 0.1), T_ = q(1.05, 0, 0.62), M = q(0.55, 0, 0.42); for (const l of [-1, 1]) { const a = q(0.42, 0.26 * l, 0.36), b = q(0.74, 0.17 * l, 0.56); const t = (x, y, z) => p.push(...(l > 0 ? [...x, ...y, ...z] : [...x, ...z, ...y])); t(A, a, M); t(M, a, b); t(M, b, T_); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; })();
function florDeEscarcha(m, x, y, z, s, c, i) { const n = 7; for (let k = 0; k < n; k++) m.pon(PLUMA, c[k % 2], { x, y: y - 0.05 * s, z, ry: (k / n) * ARO + i, s }); for (let k = 0; k < 4; k++) m.pon(PLUMA, '#ffffff', { x, y: y + 0.12 * s, z, ry: (k / 4) * ARO + i * 1.7, s: s * 0.6 }); m.pon(new T.OctahedronGeometry(0.17 * s, 0), '#ffc93c', { x, y: y + 0.46 * s, z }); }
/** Un cordón de cempasúchil por una lista de puntos. */
const CEMPA_F = [CEMPA, '#ffd23f', '#ef7d22', CEMPA, '#f8b13a', '#e8611c'], cordon = (m, L, cada, s) => { let d = 0, i = 0; for (let k = 1; k < L.length; k++) { const a = L[k - 1], b = L[k], n = Math.max(1, Math.round(largo(a, b) / 0.12)); for (let j = 0; j < n; j++) { d += largo(a, b) / n; if (d < cada) continue; d = 0; const t = j / n; con(m, 7, () => m.pon(new T.IcosahedronGeometry(s, 0), i % 6 === 5 ? '#fff6e2' : CEMPA_F[i % 6], { x: mezcla(a[0], b[0], t), y: mezcla(a[1], b[1], t), z: mezcla(a[2], b[2], t), rx: i, ry: i * 1.3 })); i++; } } };
/** Barquitos de papel con su velita: bajan por el arroyo, uno detrás de otro, y se pierden en la poza. */
function barquitosDePapel(n) {
  const m = new Modelo(), R = [...rioAlto, ...rioBajo].filter((q) => q.p.y > 0.4 && q.p.z > 44), L = [0]; for (let i = 1; i < R.length; i++) L.push(L[i - 1] + R[i].p.distanceTo(R[i - 1].p)); const LT = L.at(-1);
  const C = '#fffaf0', S = '#e4dcf0'; { const p = [], col = [], k = new T.Color(), cara = (t, ...v) => { for (const q of v) p.push(...q); k.set(t); for (let i = 0; i < v.length; i++) k.toArray(col, col.length); }; for (const l of [-1, 1]) { const A = [0.95, 0.55, 0], B = [-0.95, 0.55, 0], D = [0.42, 0, 0.12 * l], E = [-0.42, 0, 0.12 * l], M = [0, 0.42, 0.4 * l], N = [0, 1.05, 0]; cara(C, A, D, M); cara(S, D, E, M); cara(C, E, B, M); cara(l > 0 ? '#ffe1b8' : S, [0.42, 0.42, 0.1 * l], N, [-0.42, 0.42, 0.1 * l]); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); m.hueso = 3; m.pon(g, new Float32Array(col), { s: 1.05 }); m.pon(new T.OctahedronGeometry(0.14, 0), ['#ffb03a', '#fff3c8'], { y: 0.72, z: 0.4, sy: 1.8 }); m.hueso = 0; m.cil(0.07, 0.07, 0.3, '#fff6e2', { y: 0.5, z: 0.4, n: 5 }); }
  const o = new T.InstancedMesh(m.geometria(), TELA_F, n), M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), E1 = new T.Vector3(), UP = new T.Vector3(0, 1, 0), D = new T.Vector3(); o.frustumCulled = false; o.castShadow = false;
  o.userData.mueve = (reloj) => { for (let k = 0; k < n; k++) { const s = (((reloj * 0.55 + (k / n) * LT + (k % 3) * 1.1) % LT) + LT) % LT; let i = 1; while (i < L.length - 1 && L[i] < s) i++; const a = R[i - 1], b = R[i], t = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); P.lerpVectors(a.p, b.p, t); D.lerpVectors(a.t, b.t, t); const w = Math.sin(reloj * 0.9 + k * 2.1); P.x += (b.w?.x ?? 0) * w * 0.35; P.z += (b.w?.z ?? 0) * w * 0.35; P.y += 0.28; Q.setFromAxisAngle(UP, Math.atan2(-D.z, D.x) + w * 0.3); E1.setScalar(1.15 * paso(0, 2.5, s) * (1 - paso(LT - 2.5, LT, s)) + 0.001); o.setMatrixAt(k, M.compose(P, Q, E1)); } o.instanceMatrix.needsUpdate = true; };
  o.userData.mueve(0); return o;
}
/** El rocío de luz: gotas de oro que saltan del filo, como si la ola acabara de romper, y caen por delante del hueco. */
function rocioDeLuz(n) {
  const az = semilla(77), g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1), en = [], k = []; g.index = b.index; g.setAttribute('position', b.attributes.position); const F = []; porElFilo(0.8, (x, y, z) => { if (y > 34) F.push([x, y, z]); }); for (let i = 0; i < n; i++) { en.push(...F[Math.floor(az() * F.length)]); k.push(az(), az(), az(), az()); }
  g.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(en), 3)); g.setAttribute('k', new T.InstancedBufferAttribute(new Float32Array(k), 4)); g.instanceCount = n;
  const o = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uDoce: DOCE },
    vertexShader: 'attribute vec3 en; attribute vec4 k; varying vec2 vP; varying float vF; uniform float uReloj, uDoce; void main(){ vP = position.xy*2.; float T = mix(3.6, 5.6, k.x), u = fract(uReloj/T + k.y), t = u*T; vec3 p = en + vec3(mix(.4, 4.6, k.z)*t, mix(3.4, 8.2, k.w)*t - 1.55*t*t, mix(-.4, 2.2, fract(k.x*7.))*t); vF = smoothstep(0., .08, u)*smoothstep(1., .55, u)*smoothstep(9. + k.z*3., 11. + k.z*3., uDoce); vec4 q = modelViewMatrix*vec4(p, 1.); q.xy += position.xy*mix(1.0, 2.6, k.y*k.y); gl_Position = projectionMatrix*q; }',
    fragmentShader: 'varying vec2 vP; varying float vF; uniform float uNoche; void main(){ float r = length(vP), a = smoothstep(.30, .16, r) + pow(max(1. - r, 0.), 2.6)*.75; gl_FragColor = vec4(mix(vec3(1.,.72,.28), vec3(1.,.94,.72), smoothstep(.4, .0, r))*a*vF*mix(.55, 1.05, uNoche), 1.); }' }));
  o.frustumCulled = false; o.renderOrder = 22; return o;
}
/** Un carámbano grande que se enciende cuando le toca su campanada `k`. */
const carambanoDe = (m, [x, y, z], L, r, c, k) => con(m, 6 + k / 100, () => { m.cil(0.03, r, L, c, { x, y: y - L / 2 + 0.7, z, n: 7 }); m.cil(0.02, r * 0.6, L * 0.55, c, { x: x + r * 1.2, y: y - L * 0.27 + 0.7, z, n: 6 }); });
/** La estrella del palo mayor, y su resplandor. */
const estrellaEn = (x, [a, b, c], R) => { estrella(x.oro, R, R * 0.43, R * 0.28, { x: a, y: b, z: c }); x.halos.push([a, b, c + 0.8, R * 2.6]); x.rayos.push([a, b, c + 1.4, R * 2.4]); };

const ARMA = {
  // Navidad: cada palo del barco grande se vuelve un pino de luces, con su estrella; el filo de la ola lleva una guirnalda entera y adentro del hielo quedaron luces.
  navidad(m, lu, x, { nuevo }) {
    const L = ['#ffe2a0', '#ffe2a0', '#ff5a44', '#ffe2a0', '#5fd07f', '#ffe2a0', '#6fc0ff'];
    abordo(m, 'navio', () => PALOS_N.forEach(([X, h], j) => { const y1 = pieN(X) + h + 0.15, C = [[0.62, 0.9], [1.0, 1], [0.5, 0.86]][j]; for (let k = 0; k < 11; k++) { const a = (k / 11) * ARO + 0.2, bx = X + Math.sin(a) * [2.9, 3.1, 2.5][j], bz = Math.cos(a) * mediaN(tope_(bx / 25 + 0.5)) * 0.98, by = bordaN(tope_(bx / 25 + 0.5)) + 0.3, P = (t) => [mezcla(X, bx, t), mezcla(y1, by, t) - 0.35 * Math.sin(Math.PI * t), mezcla(0, bz, t)]; m.tubo([0, 0.33, 0.66, 1].map(P), 0.022, '#2f6b4a', { n: 3, tramos: 4, tapas: false }); const N = Math.round(h * 0.88); for (let i = 1; i <= N; i++) lu.push([...enM(m, ...P(i / N)), 0.17, (k + i * 2 + j) % 5 === 0 ? L[(k + i) % 2 ? 2 : 6] : (k + i) % 4 === 1 ? '#5fd07f' : '#ffe2a0', 5.5]); } estrellaEn(x, enM(m, X, y1 + 0.95, 0), j === 1 ? 1.5 : 1.05); void C; }));
    porElFilo(1.25, (a, b, c, i) => lu.push([a, b, c, 0.26, L[(i * 3) % 7], 6]));
    abordo(m, 'popa', () => { for (let i = 0; i <= 16; i++) { const u = i / 16 - 0.5; lu.push([...enM(m, u * 8.2, 4.86, 3.4), 0.13, i % 2 ? '#ff5a44' : '#ffe2a0', 6]); } for (const l of [-1, 1]) hilera(m, [[0, 13.6, 1.3], [5.4 * l, 4.9, 3.3], 0.5], 0.8, (a, b, c, i) => lu.push([...enM(m, a, b, c), 0.15, L[(i * 3 + (l > 0 ? 1 : 0)) % 7], 6]), false); });
    abordo(m, 'galeon', () => PUNTAS_G.slice(1).forEach((b, j) => hilera(m, [PUNTAS_G[j], b, 0.45], 0.85, (a, q, c, i) => lu.push([...enM(m, a, q - 0.1, c), 0.17, L[(i * 3 + j) % 7], 6]), false))); { const [a, b, c] = (() => { let q; abordo(m, 'galeon', () => { q = enM(m, -0.9, 7.55, 0); }); return q; })(); estrellaEn(x, [a, b, c], 0.85); }
    if (nuevo) bajoElLabio(12, (q, i) => { const l = 3.2 + 1.5 * Math.abs(Math.sin(i * 1.9)); carambanoDe(m, q, l, 0.42, ['#ffd98a', '#fff4d8'], i + 1); x.golpes.push([q[0], q[1] - l * 0.5, q[2] + 1, 4.6, i + 1]); });
  },
  // Semana Santa: lienzos morados y blancos de las vergas, de la cofa y del labio. Jueves y Viernes todo queda quieto, y por la pasarela va la alfombra.
  santa(m, _lu, _x, { calla }) {
    const T_ = [[MORA, MORO, X], [X, MORO, OROV], [MORO, MORA, X]], c = (i, L) => { const [a, b, f] = T_[i % 3]; return (u, v) => (v > 0.86 && v < 0.9 ? f : v > 0.92 ? b : Math.abs(u - 0.5) > 0.36 ? b : Math.abs(((v * L) % 4.2) - 2.1) + Math.abs(u - 0.5) * 4.4 < 1.05 ? f : a); }, o = { nu: 10, den: 2.4, onda: calla ? 0.2 : 0.55 };
    bajoElLabio(5, (q, i) => { const L = [7.5, 9.6, 8.6, 9.6, 7.5][i]; lienzo(m, q, L, 2.3, c(i, L), { ...o, fase: i }); }, 12, 29);
    abordo(m, 'navio', () => PALOS_N.forEach(([X, h, w], j) => m.en({ x: X, y: pieN(X), ry: 0.5 }, () => { const L = h * 0.78 - 5.2, [a, b, f] = T_[[0, 1, 0][j]]; lienzo(m, [0, h * 0.78 - 0.2, 0.7], L, w * 0.52, (u, v) => { const d = Math.abs(v - 0.46) * L + Math.abs(u - 0.5) * 3.4; return Math.abs(u - 0.5) > 0.4 || v > 0.9 ? b : d < 0.5 ? b : d < 1.15 ? f : a; }, { nu: 12, den: 2.6, onda: o.onda * 0.5, fase: j * 2 }); })));
    abordo(m, 'cofa', () => { for (const l of [-1, 1]) lienzo(m, [l * 2.7, 6.0, 0.95], 4.6, 1.5, c(l > 0 ? 0 : 1, 4.6), { ...o, onda: o.onda * 0.6, fase: l }); }); abordo(m, 'popa', () => { for (const l of [-1, 1]) lienzo(m, [l * 3.55, 6.5, 2.7], 4.2, 0.95, c(l > 0 ? 0 : 2, 4.2), { ...o, onda: 0.15, fase: l, flecos: false }); });
    juntoALaPasarela(4.6, (a, b, d, i) => farolDeHielo(m, _lu, a, b, d, 0.95, i, true)); if (calla) alfombra(m); else porElCamino(7.4, true, (a, b, d, i) => palmon(m, a, b - 0.1, d, i % 2 ? 0.4 : Math.PI - 0.4, 0.62));
  },
  // Pascua: al hielo le salen flores de escarcha, y el barco grande tiende velas blancas y rosas.
  pascua(m) {
    const C = [['#ffffff', '#ff9cc2'], ['#ff8fb8', '#ffd9e6'], ['#ffd65e', '#fff3c4'], ['#c3a2f2', '#efe4ff'], ['#ffffff', '#ffc4d9']];
    sobreElHielo(84, 14, (x, y, z, i, g) => florDeEscarcha(m, x, y, z, 1.25 + g * 1.25, C[(i * 3) % 5], i)); juntoALaPasarela(2.1, (a, b, c, i) => florDeEscarcha(m, a, b, c, 1.15 + (i % 3) * 0.35, C[i % 5], i), 58); porElFilo(2.5, (a, b, c, i) => m.en({ x: a, y: b - 0.35, z: c + 0.2, rx: 1.0 }, () => florDeEscarcha(m, 0, 0, 0, 1.75 + (i % 3) * 0.55, C[(i * 2) % 5], i)));
    const V = [['#ffffff', '#ffb7d2'], ['#fff6e6', '#ffd45e'], ['#ffffff', '#c9b6f2']]; abordo(m, 'navio', () => PALOS_N.forEach((_p, k) => { for (const p of [0, 1]) velaDelNavio(m, k, p, (u, v) => (v > 0.9 || v < 0.06 ? V[k][1] : Math.abs(((u * 5) % 1) - 0.5) < 0.17 ? V[k][1] : V[k][0])); }));
    abordo(m, 'cofa', () => { for (let i = 0; i < 9; i++) florDeEscarcha(m, -4 + i, 6.75, 0.5, 0.62, C[i % 5], i); }); abordo(m, 'popa', () => { for (let i = 0; i < 11; i++) florDeEscarcha(m, -4 + i * 0.8, 4.95, 3.3, 0.6, C[(i * 2) % 5], i); });
  },
  // Agosto: la ola entera es una minuta, con su jarabe (`uFiK.y`), y la flota va empavesada, con todas las velas afuera.
  agosto(m) {
    const L = ['#e2402f', '#f8c648', X, '#1c9aa0', '#e25f9f', '#2a63c4', '#ef8425'], V = [['#e2402f', X], ['#f8c648', '#1c9aa0'], ['#e25f9f', X]]; empavesa(m, 1.2, (m2, x, y, z, i, s) => senal(m2, x, y, z, i, L, s));
    abordo(m, 'navio', () => PALOS_N.forEach((_p, k) => { for (const p of [0, 1]) velaDelNavio(m, k, p, (u, v) => (p ? (Math.floor(v * 5) % 2 ? V[k][1] : V[k][0]) : Math.floor(u * 7) % 2 ? V[k][1] : V[k][0])); }));
    porLaBaranda(1.0, (a, b, c, i) => con(m, 0.65, () => m.pon(PICO, L[i % 7], { x: a, y: b, z: c, s: 0.78 }))); abordo(m, 'popa', () => { for (let i = 0; i < 9; i++) con(m, 0.65, () => m.pon(PICO, L[i % 7], { x: -4 + i, y: 4.9, z: 3.42, s: 0.8 })); });
  },
  // Septiembre: cada mañana, del 7 al 15, el barco grande amanece con una vela más. Azul, blanca y azul.
  patria(m, lu, _x, { va }) {
    const ORDEN = [[0, 1], [1, 1], [2, 1], [0, 0], [1, 0], [2, 0], [0, 2], [2, 2], [1, 2]], A = '#2461ba', c = (_u, v) => (v > 0.34 && v < 0.67 ? '#ffffff' : A); abordo(m, 'navio', () => ORDEN.slice(0, va).forEach(([k, p]) => velaDelNavio(m, k, p, c, { nv: p ? 12 : 9, luz: 2 })));
    const B = [A, X, '#5b9bff', X]; empavesa(m, 1.5, (m2, x, y, z, i, s) => con(m2, 0.7, () => m2.pon(PICO, B[i % 4], { x, y, z, s: s * 0.95 }))); porLaBaranda(1.7, (a, b, d, i) => (i % 3 ? con(m, 0.65, () => m.pon(PICO, i % 2 ? A : X, { x: a, y: b, z: d, s: 0.8 })) : farolito(m, lu, a, b + 0.35, d, ['#5b9bff', '#ffffff', '#ffc25a'][(i / 3) % 3], i, 0.6)));
    porElFilo(2.1, (a, b, d, i) => lu.push([a, b, d, 0.27, i % 2 ? '#7fb4ff' : '#ffffff', 6.5])); bajoElLabio(9, (q, i) => { m.cil(0.03, 0.03, 2 + (i % 3) * 1.5, '#5a4632', { x: q[0], y: q[1] - 0.9 - (i % 3) * 0.75, z: q[2], n: 3, abierto: true }); farolito(m, lu, q[0], q[1] - 2.3 - (i % 3) * 1.5, q[2], i % 2 ? '#ffffff' : '#5b9bff', i, 1.5); }, 9, 31);
  },
  // Los difuntos: cada luz de adentro del hielo recuerda a alguien (`uFiK.x`). Faroles de hielo por el camino y la bahía, cempasúchil en las bordas y barquitos de papel por el arroyo.
  difuntos(m, lu, x) {
    juntoALaPasarela(2.5, (a, b, c, i) => farolDeHielo(m, lu, a, b, c, 0.92 + (i % 3) * 0.14, i, i % 4 === 3)); sobreElHielo(26, 31, (a, b, c, i, g) => farolDeHielo(m, lu, a, b, c, 0.95 + g * 0.35, i, i % 5 === 4)); x.grupo.push(barquitosDePapel(11));
    abordo(m, 'navio', () => { cordon(m, Array.from({ length: 21 }, (_, i) => { const u = 0.3 + (i / 20) * 0.69; return [(u - 0.5) * 25, bordaN(u) - 0.05 - 0.55 * Math.abs(Math.sin(i * 0.785)), mediaN(u) + 0.14]; }), 0.42, 0.25); PALOS_N.forEach(([X, h]) => cordon(m, Array.from({ length: 40 }, (_, i) => { const t = i / 39, a = t * 26; return [X + Math.sin(a) * 0.36, pieN(X) + 0.6 + t * (h - 1), Math.cos(a) * 0.36]; }), 0.44, 0.23)); PUNTAS_N.slice(1).forEach((b, j) => { const en = cuerda(m, PUNTAS_N[j], b, 1.3, false); cordon(m, Array.from({ length: 12 }, (_, i) => en(i / 11)), 0.5, 0.24); }); });
    abordo(m, 'cofa', () => { cordon(m, Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * ARO; return [2.12 * Math.cos(a), 10.05, 2.12 * Math.sin(a)]; }), 0.42, 0.24); }); abordo(m, 'popa', () => { cordon(m, [[-4.1, 4.95, 3.4], [0, 4.7, 3.45], [4.1, 4.95, 3.4]], 0.4, 0.24); for (const l of [-1, 1]) { const en = cuerda(m, [0, 13.4, 1.3], [5.4 * l, 4.9, 3.3], 0.6, false); cordon(m, Array.from({ length: 8 }, (_, i) => en(i / 7)), 0.5, 0.22); } });
    porElFilo(0.62, (a, b, c, i) => con(m, 7, () => m.pon(new T.IcosahedronGeometry(0.36, 0), i % 7 === 6 ? '#fff6e2' : CEMPA_F[i % 6], { x: a, y: b - 0.1, z: c, rx: i, ry: i * 1.3 }))); porLaBaranda(1.4, (a, b, c, i) => con(m, 0.65, () => m.pon(HOJA, [MORA, CEMPA, ROSA, X][i % 4], { x: a, y: b, z: c, s: 0.8 })));
  },
  // La meta: la luz sube franja por franja desde el pie (`uFiK.z`) y, al llegar a la punta, la ola rompe en gotas de oro. El barco grande larga todo.
  meta(m, _lu, x) {
    const G = ['#ffcf6a', '#fff0b8', '#ff9a4a'], V = [['#f7931a', X], [X, '#f8c648'], ['#f7931a', X]]; x.grupo.push(rocioDeLuz(150)); abordo(m, 'navio', () => PALOS_N.forEach((_p, k) => { for (const p of [0, 1, 2]) velaDelNavio(m, k, p, (_u, v) => (Math.abs(v - 0.5) < 0.17 ? V[k][1] : V[k][0]), { luz: 2 }); }));
    porElFilo(1.3, (a, b, c, i) => con(m, 6 + (1 + Math.min(11, Math.round(i / 6))) / 100, () => m.pon(new T.OctahedronGeometry(0.34, 0), G[i % 3], { x: a, y: b, z: c }))); empavesa(m, 1.4, (m2, a, b, c, i, s) => con(m2, 0.7, () => m2.pon(PICO, ['#f7931a', X, '#f8c648'][i % 3], { x: a, y: b, z: c, s }))); porLaBaranda(1.2, (a, b, c, i) => con(m, 6 + (1 + (i % 12)) / 100, () => m.pon(new T.OctahedronGeometry(0.17, 0), G[i % 3], { x: a, y: b, z: c })));
  },
};
const tope_ = (u) => Math.max(0.02, Math.min(0.98, u));
/** Lo que se ve por dentro del hielo: chispas (dos colores), jarabe y marea de luz. */
const HIELO_F = { navidad: ['#ffc24a', '#ff5340', 0.5, 0], patria: ['#5b9bff', '#ffffff', 0.55, 0], difuntos: ['#ff9a30', '#ffc35a', 0.95, 0], agosto: ['#ffffff', '#ffffff', 0, 1] };
/** Cuántas velas van en septiembre: una el día 7 y las nueve el 15. */
const vanLasVelas = (dia) => Math.max(1, Math.min(9, +(dia.hoy ?? '').slice(8) - 6));
let TELA_F = null;
export function fiestasDeLaOla() {
  const G = new T.Group(); let puesta = null, nuevo = '', de = '', desde = null, vivos = [];
  const tela = mate({ side: T.DoubleSide, uniforms: { uCalla: CALLA, uDoce: DOCE } }, /*TELA*/); TELA_F = tela;
  const suelta = () => { vivos = []; for (const o of [...G.children]) { o.traverse((h) => { h.geometry?.dispose(); if (h.material && h.material !== tela) h.material.dispose(); }); G.remove(o); } };
  const arma = (nombre, q) => {
    const m = new Modelo(), oro = new Modelo(), lu = [], x = { oro, halos: [], rayos: [], golpes: [], grupo: [] }; m.detalle = 0.8; m.hueso = 0; ARMA[nombre](m, lu, x, q); const g = new T.Group();
    if (m.partes.length) { const o = new T.Mesh(m.geometria(), tela); o.receiveShadow = true; o.frustumCulled = false; g.add(o); } if (oro.partes.length) g.add(new T.Mesh(oro.geometria(), oroVivo())); if (lu.length) g.add(luces(lu)); if (x.halos.length) g.add(halos(x.halos, '#ffc860', 0.6)); if (x.rayos.length) g.add(destellos(x.rayos)); if (x.golpes.length) g.add(golpes(x.golpes)); if (x.grupo.length) g.add(...x.grupo);
    g.traverse((h) => { h.layers.set(1); if (h.userData.mueve) vivos.push(h); }); return g;
  };
  return Object.assign(G, {
    pon(dia) {
      const q = { ...fiestaDeIslas(dia), va: vanLasVelas(dia) }, clave = `${q.de}|${q.meta}|${q.calla}|${Boolean(q.nuevo)}|${q.de === 'patria' ? q.va : ''}`; nuevo = q.nuevo; if (clave === puesta) return; puesta = clave; suelta(); de = q.meta ? 'meta' : q.de; desde = null; CALLA.value = q.calla ? 1 : 0;
      const [a, b, chispas, jarabe] = HIELO_F[q.de] ?? ['#ffffff', '#ffffff', 0, 0]; U.uFiA.value.set(a); U.uFiB.value.set(b); U.uFiK.value.set(chispas, jarabe, 0); if (q.de && !(q.meta && q.de === 'navidad')) G.add(arma(q.de, q)); if (q.meta) G.add(arma('meta', q));
    },
    /** `doce`, los segundos desde las doce de la noche del 31, negativos antes: una campanada cada tres segundos. Cada una enciende una franja de la ola. */
    mueve(reloj, doce) {
      if (nuevo) DOCE.value = nuevo === '01-01' && !(doce >= 0 && doce < 60) ? 40 : doce / 3 + 1; else if (de === 'meta') { desde ??= reloj; DOCE.value = Math.max(0, reloj - Math.min(desde, reloj)) + 1; } else DOCE.value = -99;
      U.uFiK.value.z = DOCE.value < 0 ? 0 : Math.min(12.5, nuevo ? Math.floor(DOCE.value) - 1 + paso(0, 0.35, DOCE.value % 1) : DOCE.value) / 12.5;
      for (const o of vivos) o.userData.mueve(reloj);
    },
  });
}
