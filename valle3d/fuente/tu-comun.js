// Lo que «Tú» lleva en todos los mapas: su cara, su talla y su mochila naranja. Cada mapa pone la ropa, lo que lleva en la mano y lo que va encima de la mochila (tu-valle.js, tu-reino.js…).
import * as T from 'three';
import { conVara } from './tu-motor.js';
import { ponRecuerdos } from './tu-recuerdos.js';
import { CAPAS } from './texturas.js';
import { mezcla, paso, tope } from './util.js';

const CUERO = '#7a4526', ORO = '#ffce5a', NARANJA = '#ff8f2e', BLANCO = '#ffffff';
/** (878) De qué es lo que lleva en todos los mapas: la mochila y la cinta de la vara, de lona; las correas, de cuero; la manta, de punto. [material, cuánto se le nota: 255, todo] */
const LLEVA = { '#e8812f': ['tela', 235], '#f4964a': ['tela', 235], '#f08c3a': ['tela', 235], [NARANJA]: ['tela', 200], '#c4622a': ['cuero', 220], [CUERO]: ['cuero', 235], '#8fae5a': ['punto', 235], '#a9c474': ['punto', 235] };
/** Los huesos que usa: 0 fijo (lo que apoya en el suelo), 1 cuerpo, 2 cabeza, 5 y 6 patas, 13 y 14 pies. De 50 en adelante, una pieza con hueso propio (osos.js: molde). */
export const FIJO = 0, CUERPO = 1, CABEZA = 2, PATAS = [5, 6], SUELTO = 8, PIES = [13, 14], FALDA = 17, PIEZA = 50;
/** Por dónde pasa lo que lleva en la mano, a `y` de alto; `l` y `f` lo apartan hacia afuera y hacia delante. La patita derecha se cierra ahí. */
export const palo = (y, l = 0, f = 0) => [28.2 + (y - 32.6) * 0.2047 + l, y, 18.6 + (y - 32.6) * 0.125 + f];

/** Pinta de metal lo que se ponga en `f`: cada punto toma el tono de lo que reflejaría. [sombra, medio, claro, brillo] */
const MIRA = new T.Vector3(-0.32, 0.84, 0.44).normalize(), N = new T.Vector3(), C = new T.Color();
export function metal(m, f, tonos = ['#5d6b73', '#93a3aa', '#ccd7da', '#ffffff']) {
  const n = m.partes.length, de = m.de, t = tonos.map((c) => new T.Color(c)), L = [[-1, t[1]], [-0.42, t[0]], [0.06, t[1]], [0.5, t[2]], [0.82, t[3]], [1, t[2]]];
  m.de = 'metal'; f(m); m.de = de;
  for (const { attributes: { normal, color } } of m.partes.slice(n)) for (let i = 0; i < normal.count; i++) {
    const e = N.fromBufferAttribute(normal, i).dot(MIRA);
    let k = 0;
    while (k < L.length - 2 && e > L[k + 1][0]) k++;
    C.copy(L[k][1]).lerp(L[k + 1][1], paso(L[k][0], L[k + 1][0], e)).toArray(color.array, i * 3);
  }
  return m;
}
/** Una luz propia: lo que se ponga en `f` se ve encendido siempre, o, con `noche`, solo cuando oscurece (materialOso: su rojo va corrido treinta o diez). Sin contorno. */
export const alumbra = (m, f, c, k = 1.3, noche = false) => m.sin(() => {
  const n = m.partes.length, q = new T.Color(c).multiplyScalar(k);
  f(m);
  q.r -= noche ? 10 : 30;
  for (const { attributes: { color } } of m.partes.slice(n)) for (let i = 0; i < color.count; i++) q.toArray(color.array, i * 3);
});
/** Una cajita sin orillas redondas: en lo muy chico o muy delgado no se notan, y pesa la vigésima parte. */
export const caja = (m, x, y, z, color, o = {}) => m.pon(new T.BoxGeometry(x, y, z), color, o);
/** La misma, para lo que lleva contorno: sus ocho esquinas miran hacia afuera, y así la línea no se abre en las orillas. */
export function cajita(m, x, y, z, color, o = {}) {
  const g = new T.BufferGeometry(), p = [], n = [], k = 1 / Math.sqrt(3);
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) { p.push((a * x) / 2, (b * y) / 2, (c * z) / 2); n.push(a * k * 0.7, b * k * 0.7, c * k * 1.4); }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setIndex([0, 1, 3, 0, 3, 2, 4, 6, 7, 4, 7, 5, 0, 4, 5, 0, 5, 1, 2, 3, 7, 2, 7, 6, 0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3]);
  return m.pon(g, color, o);
}
/** Una pieza con hueso propio, en la misma malla: no cuesta un dibujo más. `donde`, por dónde gira. Devuelve su número. */
export function pieza(m, donde, f) {
  const n = (m.piezas ??= []).length, h = m.hueso;
  m.piezas.push(donde);
  m.hueso = PIEZA + n;
  f(m);
  m.hueso = h;
  return n;
}
/** Una tela con sus dos caras. `en(u, v)` da el punto y `grueso`, cuánto se separan. `vuela(y)`, cuánto obedece al hueso de la falda, que la mece. */
export function telaDoble(m, sabana, nu, nv, en, fuera, dentro, grueso = 0.9, vuela = null) {
  const a = sabana(nu, nv, en), P = a.attributes.position, S = a.attributes.normal, b = new T.BufferGeometry(), p = new Float32Array(P.count * 3), ix = a.index.array.slice(), n0 = m.partes.length;
  for (let i = 0; i < P.count; i++) for (const [k, g] of [[0, 'getX'], [1, 'getY'], [2, 'getZ']]) p[i * 3 + k] = P[g](i) - S[g](i) * grueso;
  for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]];
  b.setAttribute('position', new T.BufferAttribute(p, 3));
  b.setIndex(new T.BufferAttribute(ix, 1));
  b.computeVertexNormals();
  m.pon(a, fuera).pon(b, dentro);
  if (vuela) mece(m, n0, vuela);
}
/** Lo puesto desde la parte `n0` sigue al cuerpo arriba y a la falda abajo, según su altura. */
export const mece = (m, n0, vuela) => { for (const { attributes: { hueso, position } } of m.partes.slice(n0)) for (let i = 0; i < hueso.count; i++) hueso.setX(i, hueso.getX(i) + 0.96 * tope(vuela(position.getY(i)))); };
/** Un parche redondo cosido, mirando hacia +z: el fondo, su dibujo y la puntada de la orilla. */
export function parche(m, r, fondo, hilo, dibujo) {
  m.cil(r, r, 0.9, fondo, { rx: Math.PI / 2, n: 20 });
  m.sin(() => {
    dibujo(m, r);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832; m.bloque(1.7, 0.6, 0.6, hilo, { x: Math.cos(a) * r * 0.93, y: Math.sin(a) * r * 0.93, z: 0.45, rz: a, r: 0.2 }); }
  });
}
/** Una botella, una hebilla o un aro que cuelga: el eslabón ovalado de los escaladores. */
export const mosqueton = (m, color, o) => m.pon(new T.TorusGeometry(2.3, 0.62, 6, 14).scale(1, 1.55, 1), color, o);

/** Una cinta sobre la ropa, por los puntos [ángulo, altura]: lo mismo que la correa de los demás, con la mitad de triángulos. */
export function cinta(m, enRopa, puntos, r, color, mas = 1, tramos = 18, n = 6) {
  const c = new T.CatmullRomCurve3(puntos.map(([a, y]) => new T.Vector3(a * 20, y, 0)), false, 'centripetal');
  m.tubo(c.getPoints(tramos).map((p) => enRopa(p.x / 20, p.y, mas)), r, color, { n, tramos });
}
/** La mochila de siempre. `encima` pone lo que va arriba; sin eso, el saco enrollado. */
export function mochila(m, { encima, rollo = ['#8fae5a', '#a9c474'] } = {}) {
  m.bloque(43, 37, 17, '#e8812f', { y: 30.5, z: -27, r: 6 }).bloque(29, 15, 5, '#f4964a', { y: 23, z: -36.4, r: 2.2 }).bloque(43.6, 11, 17.8, '#f08c3a', { y: 45, z: -27.2, r: 4.6 });
  for (const x of [-11, 11]) m.bloque(3, 19, 1.4, CUERO, { x, y: 41.5, z: -36.4, r: 0.6 }).bloque(4.2, 3.4, 1.8, ORO, { x, y: 34, z: -36.7, r: 0.7 });
  if (encima) { encima(m); return; }
  m.cil(6.2, 6.2, 47, rollo[0], { y: 55.4, z: -30, rz: Math.PI / 2, n: 20 }).sin(() => [-1, 1].forEach((l) => m.cil(4.2, 4.2, 0.6, rollo[1], { x: 23.6 * l, y: 55.4, z: -30, rz: Math.PI / 2, n: 18 }).cil(2.1, 2.1, 0.8, rollo[0], { x: 23.8 * l, y: 55.4, z: -30, rz: Math.PI / 2, n: 14 })));
  for (const x of [-11, 11]) m.torno([[6.2, -1.5], [7.1, 0], [6.2, 1.5]], CUERO, { x, y: 55.4, z: -30, rz: Math.PI / 2, n: 18 });
}
/** De arriba abajo, por dónde pasa la espalda del capote: [cuánto se ha bajado, alto y fondo en medio, alto y frente en la orilla, medio ancho]. Sube por encima de lo que va en la mochila y se abre detrás de los brazos. */
const CAIDA = [[0, 50.6, -13, 50.8, 7, 13.5], [0.1, 58.5, -20, 50.4, 2, 19], [0.2, 64, -27, 49.5, -4.5, 27.5], [0.3, 63, -38.5, 47, -8.5, 30.5], [0.4, 54, -43, 41, -10, 31.5], [0.7, 30, -46, 24, -11, 34.5], [1, 9.5, -49, 10.5, -12, 39]];
/**
 * El capote de lluvia: va encima de la ropa y de la mochila, y deja libres los brazos. No trae capucha: el sombrero de cada mapa se queda, que para eso es uno solo.
 * `sube`, cuánto más alto es lo que lleva sobre la mochila; `broche(m)`, lo que lo cierra en el cuello, mirando hacia +z; `pecho`, cuánto más afuera pasa por delante; `cose(m, { atras, frente })`, lo que lleva cosido.
 * `cayo`, de 0 a 1, cuánto ha caído ya: la tela resbala por su propio camino, por encima de la mochila, y así nunca la atraviesa. En 0 está recogida en el cuello.
 */
export function capote(m, { sabana, enRopa }, { tela, forro, orilla, sube = 0, pecho = 0, broche, cose }, cayo = 1) {
  const sale = mezcla(0.7, 1, paso(0, 0.3, cayo)), va = (f) => (s, v) => { const [x, y, z] = f(s, v * cayo); return [x * sale, y, z * sale]; };
  const cae = (v, i) => { let k = 0; while (k < CAIDA.length - 2 && v > CAIDA[k + 1][0]) k++; const [a, b] = [CAIDA[k], CAIDA[k + 1]]; return mezcla(a[i], b[i], tope((v - a[0]) / (b[0] - a[0]))); };
  const atras = va((s, v) => {
    const w = (s * Math.PI) / 2, p = mezcla(1, 0.62, tope(v * 2.4)), lado = Math.abs(s) ** 4.2, alza = sube * paso(0.02, 0.2, v) * (1 - paso(0.3, 0.55, v));
    return [Math.sign(s) * Math.abs(Math.sin(w)) ** p * cae(v, 5), mezcla(cae(v, 1) + alza, cae(v, 3), lado), mezcla(cae(v, 4), cae(v, 2) - alza * 0.35, Math.cos(w) ** p) + 1.1 * v * Math.cos(s * 13)];
  });
  // Por delante, un paño que cae sobre el pecho y pasa por dentro de los brazos.
  const frente = va((s, v) => enRopa(s * mezcla(0.72, 1.02, v), mezcla(50.2, 20.5 + 3.5 * s * s, v), mezcla(1.4, 5.6, v ** 0.7) + pecho * paso(0, 0.2, v) * (1 - 0.6 * v) + 0.5 * v * Math.cos(s * 11)));
  const ruedo = (f, u0, u1, n) => Array.from({ length: n + 1 }, (_, i) => f(mezcla(u0, u1, i / n), 1)), canto = (f, s, n, al) => Array.from({ length: n }, (_, i) => f(s, al ? 1 - (i + 1) / n : i / n));
  m.hueso = CUERPO;
  telaDoble(m, sabana, 18, 8, (u, v) => atras(2 * u - 1, v), forro, tela, 1);
  telaDoble(m, sabana, 10, 4, (u, v) => frente(1 - 2 * u, v), forro, tela, 1);
  m.sin(() => m.tubo([...canto(atras, -1, 8), ...ruedo(atras, -1, 1, 18), ...canto(atras, 1, 8, true)], 1.05, orilla, { n: 5, tramos: 40 })
    .tubo([...canto(frente, -1, 5), ...ruedo(frente, -1, 1, 10), ...canto(frente, 1, 5, true)], 1.05, orilla, { n: 5, tramos: 24 }));
  m.torno([[13.2, 47.6], [17.6, 47.8], [19, 50.2], [17.6, 52.8], [13.6, 53.4]].map(([r, y]) => [r * sale, mezcla(48.4, y, sale ** 3)]), tela, { sz: 0.97, n: 18 });
  // Dos broches más, por el pecho.
  m.sin(() => { for (const v of [0.36, 0.68]) { const [x, y, z] = frente(0, v); m.esfera(1.5, orilla, { x, y, z: z + 3 * sale - 1.5, sz: 0.5, n: 7 }); } });
  cose?.(m, { atras, frente });
  if (broche) m.en({ y: 48.6, z: 19.6 * sale, rx: -0.1 }, () => broche(m));
}
/** Lo que tarda en caer o en recogerse, en segundos, y en cuántas formas se arma: entre una y otra se mezclan. */
const CAE = 0.5, FORMAS = [0.03, 0.1, 0.18, 0.27, 0.38, 0.55, 0.75, 1];
/**
 * El capote que cae desde los hombros cuando empieza a llover y se recoge al escampar. `viste(cayo)` da su malla. Lo que devuelve se llama en cada cuadro con si llueve, lo que pasó y si es de una vez; dice cuánto ha caído.
 */
export function conCapote(viste) {
  let capa = null, k = 0, pinta = -1;
  const formas = [], mallas = (g) => { const l = []; g.traverse((o) => o.geometry && l.push(o)); return l; };
  const forma = (i) => (formas[i] ??= (() => { const g = viste(FORMAS[i]), { position: p, normal: n } = mallas(g)[0].geometry.attributes; g.removeFromParent(); return [p.array, n.array]; })());
  function arma() {
    capa = viste(1);
    const l = mallas(capa), a = l[0].geometry.attributes;
    formas[FORMAS.length - 1] = [a.position.array, a.normal.array];
    const suyo = { position: new T.BufferAttribute(a.position.array.slice(), 3), normal: new T.BufferAttribute(a.normal.array.slice(), 3) };
    for (const o of l) { o.geometry = o.geometry.clone(); o.geometry.setAttribute('position', suyo.position).setAttribute('normal', suyo.normal); }
    return suyo;
  }
  let suyo = null;
  return (llueve, dt, deUna) => {
    if (!llueve && !k) return 0;
    suyo ??= arma();
    k = deUna ? Number(llueve) : tope(k + (llueve ? 1 : -1) * Math.min(dt, 0.05) / CAE);
    capa.visible = k > 0;
    if (k === pinta || !k) return k;
    pinta = k;
    const u = mezcla(FORMAS[0], 1, paso(0, 1, k)), i = Math.max(0, FORMAS.findIndex((f) => f >= u) - 1), w = (u - FORMAS[i]) / (FORMAS[i + 1] - FORMAS[i]), A = w < 1 ? forma(i) : null, B = forma(i + 1);
    ['position', 'normal'].forEach((q, j) => { const x = suyo[q].array, b = B[j]; if (A) { const a = A[j]; for (let n = 0; n < x.length; n++) x[n] = a[n] + (b[n] - a[n]) * w; } else x.set(b); suyo[q].needsUpdate = true; });
    return k;
  };
}
/** Lo que en `f` se pone en el hueso `de`, va en `a`: el sombrero que se resbala al recostarse. */
function enOtroHueso(m, de, a, f) {
  let h = m.hueso;
  Object.defineProperty(m, 'hueso', { configurable: true, get: () => h, set: (v) => { h = v === de ? a : v; } });
  f();
  Object.defineProperty(m, 'hueso', { configurable: true, enumerable: true, writable: true, value: h });
}
/**
 * «Tú» vestido. `t`: { base (lo que cambia del cuerpo: botas, pantalón, orejas), mangas: [izquierda, derecha], puno, ropa, gorro, mano (lo que lleva), encima (de la mochila), manga (lo larga que es) }.
 * @param {any} m @param {any} c con qué se cose (osos.js: COSE)
 */
export function visteTu(m, { base, enRopa }, t, peana = true, { suelta = false, echado = false, recuerdos = null } = {}) {
  m.hueso = FIJO;
  // (878) De qué es cada prenda, por su color (`telas`): con lo de todos los osos, la chaqueta, el casco y la vara eran del mismo algodón, y de cerca no se le veía.
  const deTodos = m.deOso, telas = { ...LLEVA, ...t.telas };
  if (deTodos) m.deOso = (c, de, ...resto) => (!de && telas[c] ? [CAPAS[telas[c][0]], telas[c][1]] : deTodos(c, de, ...resto));
  if (peana) m.cil(24.5, 25.5, 6.4, NARANJA, { y: -4.2, z: 2, n: 56 }).torno([[23.2, -1], [26.4, -1.4], [26.6, 0.2], [25.6, 1], [23.4, 0.8]], BLANCO, { z: 2, n: 56 }).cil(23.6, 23.6, 1.4, NARANJA, { y: -0.5, z: 2, n: 56 });
  const [a, b = a] = t.mangas, brazo = (manga) => ({ manga, puno: t.puno, ...(t.manga && { largo: t.manga }) });
  base(m, { orejas: 'lado', cejas: false, pantalon: '#28375a', bota: '#8a4a24', canaMas: 6, ...t.base, brazos: [brazo(a), { ...brazo(b), codo: [26.5, 34, 6], agarra: { p: [28.2, 32.6, 18.6], eje: [13.1, 64, 8] }, fija: true }] }, () => {
    t.ropa(m);
    const correas = () => { for (const l of [-1, 1]) cinta(m, enRopa, [[1.18 * l, 28], [0.9 * l, 34], [0.8 * l, 42], [0.98 * l, 48.6], [1.6 * l, 50.8], [2.3 * l, 48.6], [2.6 * l, 44]], 1.8, '#c4622a', 0.9, 24, 7); }, carga = () => { mochila(m, t); if (recuerdos) ponRecuerdos(m, recuerdos); };
    // (834) Donde se la quita, la mochila y sus correas llevan cada una su hueso, después de lo que ya va suelto encima (`seQuita`: cuántas piezas son).
    if (suelta && t.seQuita) { [carga, correas].forEach((f, i) => enOtroHueso(m, CUERPO, PIEZA + t.seQuita + i, () => { m.hueso = CUERPO; f(); })); m.piezas.push(null, null); } else { correas(); carga(); }
  });
  if (echado) enOtroHueso(m, CABEZA, SUELTO, () => t.gorro(m)); else t.gorro(m);
  // En la orilla del mundo remendado a veces la guarda: ahí va en el hueso de la falda, que con pantalón no se usa (en-su-parada.js).
  m.hueso = suelta ? FALDA : FIJO;
  const vara = suelta ? (t.mano(m), -1) : pieza(m, new T.Matrix4(), t.mano);
  m.deOso = deTodos;
  m.mueve = (anima, _quien, b, art) => conVara(anima, b, art, { vara, suelta, gesto: t.gesto, mejilla: t.mejilla, gira: t.gira, fuera: t.fuera });
}
export { mezcla, paso, tope };
