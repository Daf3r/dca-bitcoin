// (815) La cámara de la tele no se mete en nadie ni en nada. Su camino ya se busca despejado (tomas.js, acompana.js), pero la gente anda, y a la que se acercó a oír una canción se la encontraba delante. Esto es lo último antes de
// pintar: si le queda algo a menos de un metro y pico, se hace a un lado o sube, con calma, y vuelve cuando ya pasó. Lo que mira no cambia.
import * as T from 'three';
import { tope } from './util.js';

const { exp, hypot, max, min, PI, sin, cos } = Math;
/** Desde qué distancia se aparta de un cuerpo y de una pared, en metros; lo más que se aparta, y con qué soltura. */
const CUERPO = 1.5, PARED = 1.4, MAS = 2.6, SOLTURA = 3;
/** Cuánto antes ve venir a quien anda, en segundos: hay quien corre a cuatro metros por segundo. */
const VIENE = 1.3;
/** El cuerpo de alguien es un poste redondo: lo ancho, según lo que mide. */
export const ANCHO = 0.36;
/** A qué alturas se busca una pared: a la de la cámara, algo encima y algo debajo, que lo de abajo también se ve al pasar. La del gato ya va a ras de suelo. */
const ALTOS = [0, 0.4, -0.7], A_RAS = [0, 0.4];
const NADIE = { x: 0, z: 0 }, LADOS = Array.from({ length: 12 }, (_, i) => [sin((i * PI) / 6), cos((i * PI) / 6)]);

/** Cuánto le falta a la cámara para tener aire hasta cada cuerpo, sumado: 0, si no tiene a nadie encima. @param {{ x: number, y: number, z: number }} p @param {any[]} gente @param {number} [aire] */
export const encima = (p, gente, aire = 1.3) => gente.reduce((n, q) => n + max(0, aire - hypot(max(0, hypot(q.x - p.x, q.z - p.z) - ANCHO * q.alto), max(0, p.y - q.y - q.alto * 1.1, q.y - p.y))), 0);

/** @param {any} tapa @param {() => any[]} gente @param {() => boolean} [aRas] @returns {(p: T.Vector3, dt: number, frena?: number) => T.Vector3} le suma a `p` lo que haya que apartarse. `frena`: la cámara va volando, y todavía avanza lo que haría en esos segundos a su paso de ahora */
export function aparta(tapa, gente, aRas = () => false) {
  const va = new T.Vector3(), prisa = new T.Vector3(), quiere = new T.Vector3(), w = new T.Vector3(), antes = new T.Vector3(), vuela = new T.Vector3();
  const empuja = (/** @type {T.Vector3} */ p, /** @type {number} */ frena) => {
    quiere.set(0, 0, 0);
    const sobra = frena > 0 ? 2.6 : 1.3; // lo que se le deja sobre la cabeza
    for (const q of gente()) {
      const m = q.s.obj.matrixWorld.elements, { x: rx, z: rz } = q.rumbo ?? NADIE, v2 = rx * rx + rz * rz, x0 = p.x - m[12], z0 = p.z - m[14];
      // Por donde va a pasar más cerca: a quien viene de frente se le quita uno del camino, no se retrocede con él.
      let t = v2 > 0.05 ? tope((x0 * rx + z0 * rz) / v2, 0, VIENE) : 0, x = x0 - rx * t, z = z0 - rz * t;
      // Al volar la que llega de prisa es ella: se mira también por dónde va a pasar.
      if (frena > 0) for (t = 0.15; t <= VIENE; t += 0.15) { const k = min(t, frena), x1 = x0 + vuela.x * k - rx * t, z1 = z0 + vuela.z * k - rz * t; if (hypot(x1, z1) < hypot(x, z)) { x = x1; z = z1; } }
      const l = hypot(x, z) || 0.01, alto = q.alto * 1.12, gap = l - ANCHO * q.alto, sobre = p.y - m[13] - alto;
      if (gap > CUERPO || sobre > sobra || p.y < m[13] - 1) continue;
      // Hacia afuera; y si lo tiene justo encima, además hacia arriba, que por encima de la cabeza siempre se pasa.
      const f = (CUERPO - gap) * tope((sobra - sobre) / sobra), sube = tope(((frena > 0 ? 1.4 : 0.5) - gap) / 0.9); // volando se pasa por encima: de lado no da tiempo
      quiere.x += (x / l) * f; quiere.z += (z / l) * f; quiere.y += sube * min(2.2, max(0, sobra - 0.1 - sobre));
    }
    if (p.y < 60) {
      const altos = aRas() ? A_RAS : ALTOS;
      if (tapa.hay(p.x, p.y, p.z)) quiere.y += 2;
      for (const [a, b] of LADOS) for (const r of [0.45, 0.9, 1.35]) if (altos.some((h) => tapa.hay(p.x + a * r, p.y + h, p.z + b * r))) { quiere.x -= a * (PARED - r) * 0.5; quiere.z -= b * (PARED - r) * 0.5; break; }
      if (tapa.hay(p.x, p.y - 0.9, p.z)) quiere.y += 0.8;
      if (tapa.hay(p.x, p.y + 0.9, p.z) && !tapa.hay(p.x, p.y - 0.9, p.z)) quiere.y -= 0.6;
    }
    return quiere.clampLength(0, MAS);
  };
  return (p, dt, frena = 0) => {
    if (dt) { vuela.copy(p).sub(antes).divideScalar(dt); antes.copy(p); }
    // Se mide desde donde iba a estar: así, al volver, no brinca entre apartarse y no.
    const a = empuja(p, frena), n = max(1, Math.ceil(dt / 0.02)), h = dt / n;
    for (let i = 0; i < n && dt; i++) { prisa.addScaledVector(w.copy(a).sub(va), SOLTURA * SOLTURA * h).multiplyScalar(exp(-2 * SOLTURA * h)); va.addScaledVector(prisa, h); }
    return p.add(va);
  };
}
