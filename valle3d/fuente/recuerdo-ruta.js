// (801) Por dónde va la cámara en una escena de la tele: una curva por puntos clave, sin cortes, y que no se para del todo.
import * as T from 'three';
import { mezcla, tope } from './util.js';
import { OJO } from './encuadre.js';

const PASO = 0.1;
/** Alisa una lista de números con una campana de `s` segundos: donde había una esquina queda una curva. */
function alisa(l, s) {
  const n = Math.round((s * 3) / PASO), w = Array.from({ length: 2 * n + 1 }, (_, i) => Math.exp(-(((i - n) * PASO) ** 2) / (2 * s * s))), todo = w.reduce((a, b) => a + b);
  return l.map((_, i) => w.reduce((a, k, j) => a + k * l[tope(i + j - n, 0, l.length - 1)], 0) / todo);
}
/** Una ruta por puntos clave: [segundo, desde dónde, hacia dónde, abertura, vaivén]. Entre uno y otro la velocidad no brinca, y al final se alisa entera. */
export function ruta(puntos, dura, suave = 0.55) {
  const k = puntos.map(([t, p, o, fov, aire]) => [t, [...p, ...o, fov, aire]]), N = Math.round(dura / PASO) + 1;
  const m = k.map(([t, a], i) => a.map((x, j) => {
    if (!i || i === k.length - 1) return 0;
    const [t0, b] = k[i - 1], [t1, c] = k[i + 1], u = (x - b[j]) / (t - t0), w = (c[j] - x) / (t1 - t);
    return u * w <= 0 ? 0 : (2 * u * w) / (u + w);
  }));
  const l = k[0][1].map((_, j) => alisa(Array.from({ length: N }, (_, n) => {
    const t = n * PASO;
    let i = 1;
    while (i < k.length - 1 && k[i][0] < t) i++;
    const d = k[i][0] - k[i - 1][0], u = tope((t - k[i - 1][0]) / d), a = k[i - 1][1][j], b = k[i][1][j];
    return a + (b - a) * u * u * (3 - 2 * u) + d * u * (1 - u) * ((1 - u) * m[i - 1][j] - u * m[i][j]);
  }), suave));
  const en = (j, t) => { const q = tope(t / PASO, 0, N - 1.001), i = Math.floor(q); return mezcla(l[j][i], l[j][i + 1], q - i); };
  return (t) => ({ p: new T.Vector3(en(0, t), en(1, t), en(2, t)), o: new T.Vector3(en(3, t), en(4, t), en(5, t)), fov: en(6, t), aire: en(7, t) });
}
/** Los osos que hay ahora en el mapa, por sus pies y con lo que miden (`alto`): los hay del doble que otros. @param {any} e */
export function quienHay(e) {
  /** @type {any[]} */
  const l = [], k = new T.Vector3();
  e.traverseVisible((/** @type {any} */ o) => {
    if (!o.isSkinnedMesh || !o.skeleton?.bones[0]) return;
    // Un oso se teje de cien de alto y se achica; lo que ya viene en metros es un animal o algo que lleva alguien.
    const q = o.skeleton.bones[0].getWorldPosition(new T.Vector3()), mide = 100 * o.getWorldScale(k).y, alto = mide > 20 ? 2 : mide, ya = l.find((g) => g.distanceTo(q) < 0.5);
    if (ya) ya.alto = Math.max(ya.alto, alto); else l.push(Object.assign(q, { alto }));
  });
  return l;
}
/** La cámara de la portada, para medir sin pantalla. */
export const CASA = { p: OJO, o: new T.Vector3(0, 17.6, 23), fov: 29.8, aire: 1 };
