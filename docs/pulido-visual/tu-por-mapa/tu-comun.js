// Lo que «Tú» lleva en todos los mapas: su cara, su talla y su mochila naranja. Cada mapa pone la ropa, lo que lleva en la mano y lo que va encima de la mochila (tu-valle.js, tu-reino.js…).
import * as T from 'three';
import { conVara } from './tu-motor.js';
import { ponRecuerdos } from './tu-recuerdos.js';
import { mezcla, paso, tope } from './util.js';

const CUERO = '#7a4526', ORO = '#ffce5a', NARANJA = '#ff8f2e', BLANCO = '#ffffff';
/** Los huesos que usa: 0 fijo (lo que apoya en el suelo), 1 cuerpo, 2 cabeza, 5 y 6 patas, 13 y 14 pies. De 50 en adelante, una pieza con hueso propio (osos.js: molde). */
export const FIJO = 0, CUERPO = 1, CABEZA = 2, PATAS = [5, 6], SUELTO = 8, PIES = [13, 14], FALDA = 17, PIEZA = 50;
/** Por dónde pasa lo que lleva en la mano, a `y` de alto; `l` y `f` lo apartan hacia afuera y hacia delante. La patita derecha se cierra ahí. */
export const palo = (y, l = 0, f = 0) => [28.2 + (y - 32.6) * 0.2047 + l, y, 18.6 + (y - 32.6) * 0.125 + f];

/** Pinta de metal lo que se ponga en `f`: cada punto toma el tono de lo que reflejaría. [sombra, medio, claro, brillo] */
const MIRA = new T.Vector3(-0.32, 0.84, 0.44).normalize(), N = new T.Vector3(), C = new T.Color();
export function metal(m, f, tonos = ['#5d6b73', '#93a3aa', '#ccd7da', '#ffffff']) {
  const n = m.partes.length, t = tonos.map((c) => new T.Color(c)), L = [[-1, t[1]], [-0.42, t[0]], [0.06, t[1]], [0.5, t[2]], [0.82, t[3]], [1, t[2]]];
  f(m);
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
  if (peana) m.cil(24.5, 25.5, 6.4, NARANJA, { y: -4.2, z: 2, n: 56 }).torno([[23.2, -1], [26.4, -1.4], [26.6, 0.2], [25.6, 1], [23.4, 0.8]], BLANCO, { z: 2, n: 56 }).cil(23.6, 23.6, 1.4, NARANJA, { y: -0.5, z: 2, n: 56 });
  const [a, b = a] = t.mangas, brazo = (manga) => ({ manga, puno: t.puno, ...(t.manga && { largo: t.manga }) });
  base(m, { orejas: 'lado', cejas: false, pantalon: '#28375a', bota: '#8a4a24', canaMas: 6, ...t.base, brazos: [brazo(a), { ...brazo(b), codo: [26.5, 34, 6], agarra: { p: [28.2, 32.6, 18.6], eje: [13.1, 64, 8] }, fija: true }] }, () => {
    t.ropa(m);
    for (const l of [-1, 1]) cinta(m, enRopa, [[1.18 * l, 28], [0.9 * l, 34], [0.8 * l, 42], [0.98 * l, 48.6], [1.6 * l, 50.8], [2.3 * l, 48.6], [2.6 * l, 44]], 1.8, '#c4622a', 0.9, 24, 7);
    mochila(m, t);
    if (recuerdos) ponRecuerdos(m, recuerdos);
  });
  if (echado) enOtroHueso(m, CABEZA, SUELTO, () => t.gorro(m)); else t.gorro(m);
  // En la orilla del mundo remendado a veces la guarda: ahí va en el hueso de la falda, que con pantalón no se usa (remiendo/detenido.js).
  m.hueso = suelta ? FALDA : FIJO;
  const vara = suelta ? (t.mano(m), -1) : pieza(m, new T.Matrix4(), t.mano);
  m.mueve = (anima, _quien, b, art) => conVara(anima, b, art, { vara, suelta, gesto: t.gesto, mejilla: t.mejilla, gira: t.gira, fuera: t.fuera });
}
export { mezcla, paso, tope };
