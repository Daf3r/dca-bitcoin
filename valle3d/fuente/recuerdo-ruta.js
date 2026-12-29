// (801) Por dónde va la cámara en un recuerdo: de la portada al pie del camino, de ahí a «Tú», y de vuelta por otro lado. Dos curvas que se empalman detrás de la nube: lo que se ve no tiene cortes ni se para del todo.
import * as T from 'three';
import { OJO } from './encuadre.js';
import { enLargo } from './terreno.js';
import { mezcla, tope } from './util.js';
import { encuadre } from './vuelo-tele.js';

/** Los segundos de cada cosa. `tapa`: la nube cubre la pantalla y se cambia el día; `llega`: «Tú» ya está en su sitio; `brota`: sale lo que se va a leer; `lee`: la fecha entera; `borra`: se guarda. */
export const PASOS = { sale: 1.2, sol: 1.3, nube: 4.3, tapa: 6.2, abre: 6.7, claro: 9, luz: 8.4, anda: 11.3, llega: 14.6, brota: 13.6, lee: 18.2, borra: 28.2, nube2: 29.8, tapa2: 31.7, abre2: 32.2, claro2: 34.4, corre: 33, hoy: 37.6, fin: 40 };
const PASO = 0.1, v = new T.Vector3();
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
/** La toma de «Tú» en el metro `s`, con lo medido (recuerdo-plano.js): `fila`, [metro, giro, lejos, alto, lado, abertura, corre, alza, x, y de la fecha]. */
export function tomaDe(s, fila, as) {
  const [, giro, lejos, alto, lado, fov, corre, alza] = fila;
  return encuadre(enLargo(s).p, { giro, lejos, alto, lado, fov, corre, alza, gorro: 9 }, as);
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
/**
 * La misma toma, un poco más abierta, mirando más abajo o más a un lado si a alguien lo corta el borde de la pantalla. `luego`: por dónde andarán los que caminan, [sitio, cuánto cuenta].
 * Si con eso no basta (uno pasa pegado a la cámara), también sube o se aleja, nunca se acerca: ahí hace falta `tapa` (tapado.js), que dice si algo se le pone delante a «Tú».
 */
function sinCortar(gente, s, fila, as, luego = [], tapa = null) {
  const yo = enLargo(s).p, cam = new T.PerspectiveCamera(31, as, 0.5, 900), cerca = [...gente.map((/** @type {T.Vector3} */ g) => [g, 1]), ...luego].filter(([g]) => g.distanceTo(yo) > 11), a = new T.Vector3();
  let mejor = { fila, nota: Infinity };
  const prueba = (abre, baja, mas, sube = 0, va = 0) => {
    const f = [...fila], F = (f[5] *= abre, f[7] -= baja, f[6] += mas, f[3] += sube, f[2] += va, tomaDe(s, f, as)), lado = v.subVectors(F.o, F.p).setY(0).normalize().clone();
    if (mas && (f[6] < 0.12 || f[6] > 0.58)) return; // ni en medio, que ahí le toca a lo que se lee, ni él en la orilla
    let nota = (abre - 1) * 2.2 + Math.abs(baja) * 1.6 + Math.abs(mas) + (sube + va) * 0.05;
    if (nota >= mejor.nota) return;
    if ((sube || va) && (tapa.hay(F.p.x, F.p.y, F.p.z, 3) || [1.5, 4, 7].some((y) => !tapa.llega(F.p, yo.x, yo.y + y, yo.z, 2)))) return;
    for (const m of [-2.4, 2.2]) {
      cam.position.copy(F.p).add(a.set(-lado.z * m * fila[4], 0, lado.x * m * fila[4]));
      cam.fov = F.fov;
      cam.lookAt(F.o);
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
      for (const [g, peso] of cerca) {
        const d = g.distanceTo(cam.position);
        if (d > 130 || d < 4 || a.subVectors(g, cam.position).dot(lado) < 0) continue;
        const al = 1 / (d * Math.tan((F.fov * Math.PI) / 360)), alto = g.alto ?? 3.5, H = (1.2 * alto + 0.6) * al, pie = a.copy(g).project(cam).y - 0.3 * al, x = a.x, an = ((0.35 * alto + 0.6) * al) / as, se = (tope(x + an, -1) - tope(x - an, -1, 1)) / (2 * an), ve = (Math.min(1, pie + H) - Math.max(-1, pie)) / H, queda = Math.max(0, Math.min(1, se)) * Math.max(0, ve);
        if (queda > 0.06 && queda < 0.97) nota += peso * (0.08 + 10 * al * (alto / 3.5)); // cuanto más cerca, más se nota
      }
    }
    if (nota < mejor.nota) mejor = { fila: f, nota };
  };
  for (const abre of [1, 1.07, 1.14, 1.21]) for (const baja of [0, -0.08, -0.16, 0.06, 0.12, 0.18, 0.24]) for (const mas of [0, 0.12, -0.12, 0.24, -0.24]) prueba(abre, baja, mas);
  if (mejor.nota > 1.8 && tapa?.mapa) for (const va of [0, 9, 18, 27]) for (const sube of [0, 6, 12]) if (sube || va) for (const abre of [1, 1.12]) for (const baja of [0, -0.12, 0.1, 0.2]) for (const mas of [0, 0.12, -0.12, -0.24]) prueba(abre, baja, mas, sube, va);
  return mejor.fila;
}
/** La misma, con quien anda ahora por el mapa. Los hermanos no se quedan quietos: de ellos cuenta por dónde andarán mientras se mira. @param {any} v */
export function filaSinCortar(v, s, fila, as, tapa) {
  const ya = v.her.irian?.(0) ?? [], ratos = [7, 9.5, 12, 14.5, 17, 19.5], luego = ya.length ? ratos.flatMap((d) => v.her.irian(d).map((q) => [q, 1.6 / ratos.length])) : [];
  return sinCortar(quienHay(v.e).filter((g) => !ya.some((q) => Math.hypot(q.x - g.x, q.z - g.z) < 1.2)), s, fila, as, luego, tapa);
}
/** El recuerdo entero, desde la cámara de la portada (`casa`) y otra vez en ella. */
export function rutaDelRecuerdo(s, fila, as, casa) {
  const F = tomaDe(s, fila, as), tu = enLargo(s).p, pie = enLargo(Math.min(9, s)).p, l = (/** @type {T.Vector3} */ q, x = 0, y = 0, z = 0) => [q.x + x, q.y + y, q.z + z], P = PASOS;
  const aLado = v.subVectors(F.o, F.p).setY(0).normalize().clone(), dx = -aLado.z, dz = aLado.x; // hacia la derecha de la toma
  const corre = (/** @type {number} */ m, atras = 0, sube = 0) => l(F.p, dx * m - aLado.x * atras, sube, dz * m - aLado.z * atras), lado = fila[4];
  // Primero, el pie del camino visto desde el prado: ahí asoma la luz. De ahí se va hacia arriba con ella.
  const A = [pie.x - 6, Math.max(15, F.p.y * 0.35 + 8), Math.max(pie.z + 34, 132)], medio = F.p.clone().lerp(v.set(...A), 0.42);
  const sale = tu.clone().lerp(casa.o, 0.35), alto = Math.max(F.p.y + 11, 26);
  // Mientras el sol corre hacia atrás, el valle entero: la cámara apenas se retira. Al pie del camino se pasa detrás de la nube, sin que se vea.
  const antes = ruta([
    [0, casa.p.toArray(), casa.o.toArray(), casa.fov, casa.aire], [P.sale, casa.p.toArray(), casa.o.toArray(), casa.fov, casa.aire],
    [P.tapa + 0.5, l(casa.p, -2.5, 1.2, 5), l(casa.o, 0, 0.6), casa.fov, casa.aire],
  ], P.tapa + 0.5);
  const luego = ruta([
    [P.tapa, [A[0] - 3, A[1] + 1.5, A[2] + 12], [pie.x - 3, 2.2, pie.z], 33, 0.3],
    [P.claro, A, [pie.x, 3.4, pie.z - 4], 34, 0.2],
    [(P.claro + P.llega) / 2, l(medio, 0, 3, 5), l(pie.clone().lerp(tu, 0.62), 0, 2.5), 35, 0.2],
    [P.llega, corre(-2.6 * lado, 2.6, 0.6), l(F.o), F.fov, 0.2],
    [P.borra, corre(2.2 * lado, 0, 0.2), l(F.o), F.fov, 0.2],
    [P.tapa2, corre(5 * lado, 13, 6), l(sale, 0, 2), F.fov + 1.5, 0.3],
    [P.claro2, [(F.p.x + casa.p.x) / 2, alto, (F.p.z + casa.p.z * 1.6) / 2.6], l(sale, 0, 4), 33, 0.4],
    [P.fin - 1.2, casa.p.toArray(), casa.o.toArray(), casa.fov, casa.aire], [P.fin, casa.p.toArray(), casa.o.toArray(), casa.fov, casa.aire],
  ], P.fin);
  return (/** @type {number} */ t) => (t < P.tapa ? antes : luego)(t);
}
/** La cámara de la portada, para medir sin pantalla. */
export const CASA = { p: OJO, o: new T.Vector3(0, 17.6, 23), fov: 29.8, aire: 1 };
