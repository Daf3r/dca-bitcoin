// (815) La cámara de la tele no se mete en nadie ni en nada. Su camino ya se busca despejado (tomas.js, acompana.js), pero la gente anda, y a la que se acercó a oír una canción se la encontraba delante. Esto es lo último antes de
// pintar: si le queda algo a menos de un metro y pico, se hace a un lado o sube, con calma, y vuelve cuando ya pasó. Lo que mira no cambia.
import * as T from 'three';
import { mezcla, tope } from './util.js';

const { abs, exp, hypot, max, min, PI, sin, cos } = Math;
/** Desde qué distancia se aparta de un cuerpo y de una pared, en metros; lo más que se aparta, y con qué soltura: con calma si hay tiempo, y de prisa (818) si ya lo tiene encima. */
const CUERPO = 1.7, PARED = 1.5, MAS = 3, SOLTURA = 4, PRISA = 6;
/** Cuánto antes ve venir a quien anda, en segundos: hay quien corre a cuatro metros por segundo. */
const VIENE = 1.6;
/** El cuerpo de alguien es un poste redondo: lo ancho, según lo que mide. */
export const ANCHO = 0.36;
/** A qué alturas se busca una pared: a la de la cámara, algo encima y algo debajo, que lo de abajo también se ve al pasar. La del gato ya va a ras de suelo. */
const ALTOS = [0, 0.4, -0.7], A_RAS = [0, 0.4];
/** (818) Cada cuánto se mira si hay algo alrededor, en metros (lo que mide un cuadrito de tapado.js), y hasta cuántos: con doce rayos, un poste se le escapaba entre dos. */
const CUADRO = 0.3125, MIRA = 8;
/** Las veces que se corrige: apartarse de uno puede acercarla a otro. */
const VECES = 4;
/** Y lo que se deja por encima de lo que se salta. */
const AIRE = 1.2;
const NADIE = { x: 0, z: 0 }, LADOS = Array.from({ length: 12 }, (_, i) => [sin((i * PI) / 6), cos((i * PI) / 6)]);

/** Cuánto le falta a la cámara para tener aire hasta cada cuerpo, sumado: 0, si no tiene a nadie encima. @param {{ x: number, y: number, z: number }} p @param {any[]} gente @param {number} [aire] */
export const encima = (p, gente, aire = 1.3) => gente.reduce((n, q) => n + max(0, aire - hypot(max(0, hypot(q.x - p.x, q.z - p.z) - ANCHO * q.alto), max(0, p.y - q.y - q.alto * 1.1, q.y - p.y))), 0);

/** @param {any} tapa @param {() => any[]} gente @param {() => boolean} [aRas] @returns {(p: T.Vector3, dt: number, frena?: number) => T.Vector3} le suma a `p` lo que haya que apartarse. `frena`: la cámara va volando, y todavía avanza lo que haría en esos segundos a su paso de ahora */
export function aparta(tapa, gente, aRas = () => false) {
  const va = new T.Vector3(), prisa = new T.Vector3(), quiere = new T.Vector3(), w = new T.Vector3(), antes = new T.Vector3(), vuela = new T.Vector3();
  /** Los cuadritos ocupados que tiene cerca, a la altura a la que va, y cuánto suben por encima de ella. @type {[number, number, number][]} */
  const cosas = [];
  /** Lo que le falta ahora mismo para tener aire, de 0 a 1: manda la prisa. */
  let apuro = 0, ritmo = SOLTURA;
  /** (818) De paseo, hacia dónde hacerse para que ni ahora ni en el próximo segundo le quede nadie encima. Se mira hacia dónde van los dos: antes solo se contaba el paso del otro, y a la que venía de frente la encontraba en el camino. */
  function sortea(/** @type {T.Vector3} */ p) {
    quiere.copy(va).multiplyScalar(0.5); // se sigue por el lado por el que ya iba
    apuro = 0;
    cosas.length = 0;
    const l = p.y < 60 ? gente() : [], rapida = min(1, 3 / (hypot(vuela.x, vuela.z) || 1)), vx = vuela.x * rapida, vz = vuela.z * rapida, altos = aRas() ? A_RAS : ALTOS;
    if (p.y < 60) {
      const x0 = (Math.floor(p.x / CUADRO) + 0.5) * CUADRO, z0 = (Math.floor(p.z / CUADRO) + 0.5) * CUADRO;
      for (let i = -MIRA; i <= MIRA; i++) for (let j = -MIRA; j <= MIRA; j++) {
        const x = x0 + i * CUADRO, z = z0 + j * CUADRO, h0 = altos.find((h) => tapa.hay(x, p.y + h, z));
        if (h0 === undefined) continue;
        let h = h0;
        while (h < MAS && tapa.hay(x, p.y + h + 0.3, z)) h += 0.3;
        cosas.push([x, z, h]);
      }
    }
    let toca = false, salta = 0;
    // Si su camino atraviesa algo, lo rodea por el lado más corto; y si es ancho y no muy alto (una ventana de pie, un puesto), por encima. Solo con alejarse de lo más cercano se quedaba contra él.
    const v1 = hypot(vx, vz);
    if (v1 > 0.2) {
      const ex = vz / v1, ez = -vx / v1, l1 = cosas.filter(([x, z]) => { const k = ((x - p.x) * vx + (z - p.z) * vz) / v1; return k > -1.2 && k < v1 * VIENE + 0.6; }).map(([x, z, h]) => ({ s: (x - p.x) * ex + (z - p.z) * ez, h })).sort((a, b) => a.s - b.s);
      let a = l1.findIndex((c) => abs(c.s) < 0.4), b = a;
      if (a >= 0) {
        while (a > 0 && l1[a].s - l1[a - 1].s < 0.9) a--;
        while (b < l1.length - 1 && l1[b + 1].s - l1[b].s < 0.9) b++;
        const van = (va.x * ex + va.z * ez) * 0.4, der = l1[b].s + PARED, izq = l1[a].s - PARED, lado = der - van < -izq + van ? der : izq, alto = max(...l1.slice(a, b + 1).map((c) => c.h));
        if (abs(lado) > 1.8 && alto < MAS - AIRE) salta = alto + AIRE; else if (l1[b].s - l1[a].s > 0.7) { toca = true; quiere.x = ex * lado; quiere.z = ez * lado; }
      }
    }
    for (let n = 0; n < VECES; n++) {
      for (const q of l) {
        const m = q.s.obj.matrixWorld.elements, { x: rx, z: rz } = q.rumbo ?? NADIE, ux = vx - rx, uz = vz - rz, u2 = ux * ux + uz * uz, ancho = ANCHO * q.alto;
        for (const pronto of [true, false]) {
          const x0 = p.x + quiere.x - m[12], z0 = p.z + quiere.z - m[14], t = pronto && u2 > 0.02 ? tope(-(x0 * ux + z0 * uz) / u2, 0, VIENE) : 0, sobre = p.y + quiere.y - m[13] - q.alto * 1.1;
          if (sobre > CUERPO || p.y < m[13] - 1) continue;
          let x = x0 + ux * t, z = z0 + uz * t, h = hypot(x, z);
          // Si le viene derecho, para el lado por el que ya se iba.
          if (h < 0.3) { const k = 1 / (Math.sqrt(u2) || 1), lado = va.x * -uz + va.z * ux >= 0 ? 1 : -1; x -= uz * k * lado * 0.3; z += ux * k * lado * 0.3; h = hypot(x, z) || 0.01; }
          const gap = h - ancho, falta = (CUERPO - (sobre > 0 ? hypot(max(0, gap), sobre) : gap)) * (t ? tope((VIENE - t) / 0.5) : 1);
          if (falta <= 0) continue;
          toca = true;
          // Ya casi por encima de su cabeza, se acaba de subir; si no, de lado.
          const arriba = tope(1 + sobre / 0.9);
          quiere.x += (x / h) * falta * (1 - arriba * 0.6); quiere.z += (z / h) * falta * (1 - arriba * 0.6); quiere.y += arriba * min(falta, CUERPO - sobre);
        }
      }
      for (const t of [0, 0.4, 0.8]) {
        let d = PARED, cx = 0, cz = 0;
        for (const [x, z, h] of cosas) { if (max(salta, va.y) > h + 0.7) continue; const l1 = hypot(p.x + quiere.x + vx * t - x, p.z + quiere.z + vz * t - z); if (l1 < d) { d = l1; cx = x; cz = z; } }
        if (d < PARED) { toca = true; const f = (PARED - d) / (d || 0.01); quiere.x += (p.x + quiere.x + vx * t - cx) * f; quiere.z += (p.z + quiere.z + vz * t - cz) * f; }
      }
    }
    if (!toca) quiere.set(0, 0, 0);
    quiere.y = max(quiere.y, salta);
    if (p.y < 60) {
      if (tapa.hay(p.x, p.y, p.z)) quiere.y += 2;
      if (tapa.hay(p.x, p.y - 0.9, p.z)) quiere.y += 0.8;
      if (tapa.hay(p.x, p.y + 0.9, p.z) && !tapa.hay(p.x, p.y - 0.9, p.z)) quiere.y -= 0.6;
    }
    // Y dónde está de verdad: cuanto más cerca ya lo tenga, más de prisa.
    for (const q of l) { const m = q.s.obj.matrixWorld.elements, gap = hypot(max(0, hypot(p.x + va.x - m[12], p.z + va.z - m[14]) - ANCHO * q.alto), max(0, p.y + va.y - m[13] - q.alto * 1.1)); apuro = max(apuro, tope((1.45 - gap) / 0.45)); }
    for (const [x, z, h] of cosas) apuro = max(apuro, tope((1.3 - hypot(p.x + va.x - x, p.z + va.z - z, max(0, va.y - h))) / 0.4));
    return quiere.clampLength(0, MAS);
  }
  /** Y volando, que de lado no da tiempo: por encima. */
  const empuja = (/** @type {T.Vector3} */ p, /** @type {number} */ frena) => {
    quiere.set(0, 0, 0);
    const sobra = 2.6; // lo que se le deja sobre la cabeza
    for (const q of gente()) {
      const m = q.s.obj.matrixWorld.elements, { x: rx, z: rz } = q.rumbo ?? NADIE, v2 = rx * rx + rz * rz, x0 = p.x - m[12], z0 = p.z - m[14];
      // Por donde va a pasar más cerca: a quien viene de frente se le quita uno del camino, no se retrocede con él.
      let t = v2 > 0.05 ? tope((x0 * rx + z0 * rz) / v2, 0, VIENE) : 0, x = x0 - rx * t, z = z0 - rz * t;
      // Al volar la que llega de prisa es ella: se mira también por dónde va a pasar.
      for (t = 0.15; t <= VIENE; t += 0.15) { const k = min(t, frena), x1 = x0 + vuela.x * k - rx * t, z1 = z0 + vuela.z * k - rz * t; if (hypot(x1, z1) < hypot(x, z)) { x = x1; z = z1; } }
      const l = hypot(x, z) || 0.01, alto = q.alto * 1.12, gap = l - ANCHO * q.alto, sobre = p.y - m[13] - alto;
      if (gap > CUERPO || sobre > sobra || p.y < m[13] - 1) continue;
      // Hacia afuera; y si lo tiene justo encima, además hacia arriba, que por encima de la cabeza siempre se pasa.
      const f = (CUERPO - gap) * tope((sobra - sobre) / sobra), sube = tope((1.4 - gap) / 0.9);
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
    const a = frena > 0 ? empuja(p, frena) : sortea(p), n = max(1, Math.ceil(dt / 0.02)), h = dt / n;
    ritmo += ((frena > 0 ? SOLTURA : mezcla(SOLTURA, PRISA, apuro)) - ritmo) * (1 - exp(-dt * 12));
    for (let i = 0; i < n && dt; i++) { prisa.addScaledVector(w.copy(a).sub(va), ritmo * ritmo * h).multiplyScalar(exp(-2 * ritmo * h)); va.addScaledVector(prisa, h); }
    return p.add(va);
  };
}
