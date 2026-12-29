// (681) El vuelo de la compra, en la tele: la cámara va hasta «Tú», donde sea que vaya, lo deja a un lado de la pantalla y al otro queda el cielo para la cifra. Desde dónde
// se mira en cada metro de camino está medido de antemano (`vuelo-plano.js`, que escribe vuelos.mjs); aquí se escoge y se encuadra.
import * as T from 'three';
import { hay } from './aparte.js';
import { OJO } from './encuadre.js';
import { CONTORNO } from './tu-traje.js';
import { tope } from './util.js';

const { abs, atan, atan2, cos, hypot, max, min, PI, sin, tan } = Math;
/** La toma que aprobó el dueño, con «Tú» en 500k: a la altura de sus ojos y casi de frente. Las demás se le parecen lo más que deja la montaña. */
export const DE_PIE = { giro: 0.08, lejos: 19.55, alto: 1.4 };
/** (871) Las tomas medidas se bajan al ponerse en modo TV (montar.js: `tele.pon`). Si no han llegado, sirve la aprobada. */
const plano = () => hay('vuelo-plano')?.PLANO ?? [[0, [DE_PIE.giro, DE_PIE.lejos, DE_PIE.alto, 1, 0], [DE_PIE.giro, DE_PIE.lejos, DE_PIE.alto, -1, 0]]];
/** La abertura, y dónde queda el centro de «Tú» en la pantalla, de −1 a 1. */
const FOV = 37, A_UN_LADO = 0.354, ARRIBA = 0.21, MEDIO = 4.2, GORRO = 8.7, TECHO = 0.87;
/** Lo que se puede mover la mirada para que quien ande cerca salga entero o no salga: cuánto se abre, cuánto se corre él y cuánto se alza o se baja. La cámara no se mueve de donde está medido. */
const ABERTURAS = [37, 40, 34, 43, 46, 49, 52], CORRE = [A_UN_LADO, 0.28, 0.42, 0.2, 0.5, 0.13], ALZA = [0, 0.1, -0.1, 0.2, -0.2, 0.35], CABE = 0.385, APRIETA = 0.325, PASOS = [0.05, -0.05, 0.1, -0.1];

/** De una toma a una cámara, con «Tú» parado en `p`. `lado`: 1, él a la derecha y la cifra a la izquierda; −1, al revés. En una pantalla de pie, la cifra va arriba. */
export function encuadre(p, { giro, lejos, alto, lado = 1, gorro = GORRO, fov = FOV, corre = A_UN_LADO, alza = 0 }, as) {
  const parado = as < 1.2, d = parado ? lejos * 1.35 : lejos, t = tan((fov * PI) / 360), o = new T.Vector3(p.x + sin(giro) * d, p.y + alto, p.z + cos(giro) * d);
  const g = PI + giro + (parado ? 0 : lado * atan(corre * t * min(as, 1.9))), c = parado ? atan2(MEDIO - alto, d) + atan(0.3 * t) : max(atan2(MEDIO - alto, d) - atan(ARRIBA * t), atan2(gorro - alto, d) - atan(TECHO * t)) + alza * t; // de cerca, que el gorro no se salga por arriba
  return { p: o, o: new T.Vector3(sin(g) * cos(c), sin(c), cos(g) * cos(c)).multiplyScalar(d).add(o), fov };
}
/** ¿Se cruza algo entre la cámara y él? `cosas`: lo que cambia de un libro a otro y no está en el plano, [x, y, z, medio ancho, alto]. */
function tapa(p, q, cosas) {
  const dx = q.p.x - p.x, dz = q.p.z - p.z, l = hypot(dx, dz);
  return cosas.some(([x, y, z, medio, alto]) => {
    const k = ((x - p.x) * dx + (z - p.z) * dz) / (l * l), lejos = abs((x - p.x) * dz - (z - p.z) * dx) / l, a = p.y + 5 + (q.p.y - p.y - 5) * k;
    return k > 0.08 && k < 1.12 && lejos < medio + 2.1 * (1 - k) + 0.5 && y + alto > a - 3.4 * (1 - k) - 0.6;
  });
}
/** Lo que ocupa «Tú» de frente, con la patita en alto y lo que lleva en su mapa. */
const [IZQ, DER, SILUETA] = CONTORNO;
/** ¿Cuáles de los letreros de atrás quedan medio escondidos detrás de él? Que no le tape a ninguno ni la cifra ni el día. */
export function pisados(p, { p: o }, cosas) {
  const d = new T.Vector3(p.x, p.y + 3.8, p.z).sub(o), l = d.length(), x = new T.Vector3(-d.z, 0, d.x).normalize(), y = new T.Vector3().crossVectors(x, d).normalize(), v = new T.Vector3();
  return cosas.flatMap(([a, b, c], i) => {
    v.set(a, b + 2.55, c).sub(o);
    const lejos = v.dot(d) / l, k = l / lejos, px = v.dot(x) * k, py = v.dot(y) * k + 3.8, an = 1.7 * k, al = 0.85 * k;
    return lejos > l - 1.5 && SILUETA.some(([x0, x1, y0, y1]) => px + an > x0 && px - an < x1 && py + al > y0 && py - al < y1) ? [i] : [];
  });
}
/** Cuánto se pierde de las caras que andan por ahí, sumado: de 0 a 1.6 cada una, y lo peor es la mitad cortada por el borde, porque la que casi no asoma no se echa de menos. Cuenta también la que queda bajo la cifra o detrás de «Tú». `caras`: el centro de cada una y su radio, [x, y, z, r]. Vale para quien sea: los de la cumbre se mueven. */
export function malVistos(p, { p: o, o: mira, fov, lado, libre = 0.5 }, as, caras) {
  const f = mira.clone().sub(o).normalize(), x = new T.Vector3(-f.z, 0, f.x).normalize(), y = new T.Vector3().crossVectors(x, f), t = tan((fov * PI) / 360), v = new T.Vector3(p.x, p.y, p.z).sub(o), tu = v.dot(f), tx = v.dot(x), ty = v.dot(y);
  return caras.reduce((suma, [a, b, c, r]) => {
    v.set(a, b, c).sub(o);
    const lejos = v.dot(f), py = v.dot(y) / lejos / t, px = v.dot(x) / lejos / t / as, ry = r / lejos / t, rx = ry / as, k = tu / lejos;
    if (lejos < 1.5 || ry < 0.02 || abs(px) > 1 + rx * 1.5 || abs(py) > 1 + ry * 1.5) return suma; // las orejas y los hombros salen de la cara
    const enLaCifra = as > 1.2 && px * lado < rx + libre * 2 - 1.02 && py > 0.1 - ry, x0 = v.dot(x) * k - tx, y0 = v.dot(y) * k - ty;
    const fuera = max(tope((abs(px) + rx * 1.1 - 1) / (rx * 2.6)), tope((abs(py) + ry - 1) / (ry * 2.5))), m = r * k * 0.8;
    // Con el pecho o los pies detrás de él y la cara asomando por arriba, parecería parado en su sombrero.
    const tras = (/** @type {number} */ alto) => (lejos > tu - 1 ? SILUETA.reduce((n, [q, w, e, g]) => n + (max(0, min(x0 + m, w) - max(x0 - m, q)) * max(0, min(alto + m, g) - max(alto - m, e))) / (4 * m * m), 0) : 0);
    // Entero detrás de él, como si no estuviera: no se ve ni una oreja.
    if (lejos > tu - 1 && abs(x0) + r * k * 1.5 < 2.8 && y0 + r * k * 1.1 < 8.2 && y0 - r * k * 2.4 > -1) return suma + 0.15;
    return suma + min(1.6, 4 * fuera * (1 - fuera) + tras(y0) * 2 + min(1, tras(y0 - m * 1.9) + tras(y0 - m * 3.2)) * 1.6 + (enLaCifra ? 1 : 0));
  }, 0);
}
/** Lo que mide un osito alrededor de su cara, en radios de ella: medio ancho, con los brazos, y hasta dónde llegan las orejas y los pies (los de la cumbre, sentados, los traen colgando: `tele.js` lo dice). Y el aire que tiene que quedarle, en partes de media pantalla: 40 px de 1920, y un poco más. */
const CUERPO = { medio: 2.1, orejas: 1.45, pies: 2.7 }, AIRE = 48 / 960, AIRE_ALTO = 40 / 540;
/** A cuántos parte el borde de la pantalla: 0 si cada quien cabe entero, con su aire, o no asoma; el de cerca pesa más. */
export function cortados({ p: o, o: mira, fov }, as, caras) {
  const f = mira.clone().sub(o).normalize(), x = new T.Vector3(-f.z, 0, f.x).normalize(), y = new T.Vector3().crossVectors(x, f), t = tan((fov * PI) / 360), v = new T.Vector3();
  return caras.reduce((suma, [a, b, c, r, pies = CUERPO.pies, medio = CUERPO.medio]) => {
    v.set(a, b - r * pies, c).sub(o);
    const l0 = v.dot(f), y0 = v.dot(y) / l0 / t;
    v.set(a, b + r * CUERPO.orejas, c).sub(o);
    const l1 = v.dot(f), y1 = v.dot(y) / l1 / t, l = (l0 + l1) / 2, px = v.dot(x) / l / t / as, w = (r * medio) / l / t / as, ry = r / l / t;
    if (l0 < 1.5 || l1 < 1.5 || ry < 0.02 || px - w > 1.14 || px + w < -1.14 || y0 > 1.24 || y1 < -1.04) return suma;
    if (px - w > AIRE - 1 && px + w < 1 - AIRE && y0 > AIRE_ALTO - 1 && y1 < 1 - AIRE_ALTO) return suma;
    const ve = tope(((min(1, px + w) - max(-1, px - w)) * (min(1, y1) - max(-1, y0))) / (2 * w * (y1 - y0)));
    return suma + min(1, (ry / 0.09) ** 2) * (1 + 1.6 * ve * (1 - ve));
  }, 0);
}
/** (691) Dónde cae en la pantalla, de −1 a 1, lo que «Tú» tiene a `u` metros a un lado. Lo que lleva va por delante de él, más cerca de la cámara: por eso se ve más afuera. */
function alBorde(p, { p: o, o: mira, fov }, as, u) {
  const f = mira.clone().sub(o).normalize(), d = new T.Vector3(o.x - p.x, 0, o.z - p.z).normalize(), v = new T.Vector3(p.x + d.z * u + d.x * 2.6, p.y + 7, p.z - d.x * u + d.z * 2.6).sub(o);
  return v.dot(new T.Vector3(-f.z, 0, f.x).normalize()) / v.dot(f) / tan((fov * PI) / 360) / as;
}
/** ¿«Tú» cabe entero, de la patita al bastón y del gorro, con el brinquito de cuando saluda, a los pies? */
function cabeYo(p, gorro, q, as) {
  const { p: o, o: mira, fov } = q, f = mira.clone().sub(o).normalize(), x = new T.Vector3(-f.z, 0, f.x).normalize(), y = new T.Vector3().crossVectors(x, f), t = tan((fov * PI) / 360), v = new T.Vector3(p.x, p.y, p.z).sub(o), l = v.dot(f);
  return alBorde(p, q, as, IZQ) > -0.96 && alBorde(p, q, as, DER) < 0.96 && (v.dot(y) - 0.7) / l / t > -0.95 && (v.dot(y) + (gorro + 0.2) * y.y) / (l + (gorro + 0.2) * f.y - 0.6) / t < 0.94; // la punta se le va medio metro adelante
}
/** Hasta dónde queda libre el lado de la cifra, en partes del ancho: de una orilla a la patita en alto o, si él está a la izquierda, al bastón. Si antes hay otra cara y la cifra cabe en lo que queda, hasta ella. */
function libreDe(p, q, as, caras) {
  const { p: o, o: mira, fov, lado } = q, f = mira.clone().sub(o).normalize(), x = new T.Vector3(-f.z, 0, f.x).normalize(), y = new T.Vector3().crossVectors(x, f), t = tan((fov * PI) / 360), v = new T.Vector3(), suyo = 0.496 + (lado * alBorde(p, q, as, lado > 0 ? IZQ : DER)) / 2;
  return caras.reduce((hasta, [a, b, c, r]) => {
    v.set(a, b, c).sub(o);
    const l = v.dot(f), py = v.dot(y) / l / t, ry = r / l / t, px = v.dot(x) / l / t / as, orilla = 0.5 + (lado * px - (ry / as) * 1.35) / 2;
    return l > 1.5 && ry > 0.02 && abs(px) < 1 && py + ry * 1.3 > 0.12 && py - ry < 0.9 && orilla > APRIETA ? min(hasta, orilla) : hasta;
  }, suyo);
}
/** La forma del globo, en bolas, desde el piso de la canasta: [alto, radio], y los puntos de «Tú» que se quieren ver: [a un lado, alto]. */
const BOLAS = [[1, 2.2], [5.6, 3], [8.2, 4.6], [11.6, 5.8]], PUNTOS = [[0, 7.4], [0, 5], [-3, 5], [3, 4], [0, 1]];
/** Cuánto estorba el globo: lo que tapa de «Tú» mientras se le mira, del segundo cuatro en adelante, y si roza a la cámara, que sale de la portada y llega en cinco. De 0 a 1 cada cosa. `globo`: dónde estará en cada segundo. */
function conGlobo(p, q, globo) {
  const a = new T.Vector3(), b = new T.Vector3(), x = new T.Vector3(q.p.z - p.z, 0, p.x - q.p.x).normalize();
  let tapado = 0, roza = 0;
  for (const [i, g] of globo.entries()) {
    if (i > 3) for (const [w, h] of PUNTOS) {
      a.set(p.x, p.y + h, p.z).addScaledVector(x, w).sub(q.p);
      const l = a.length();
      a.divideScalar(l);
      if (BOLAS.some(([y, r]) => { const k = b.set(g.x, g.y + y, g.z).sub(q.p).dot(a); return k > 0 && k < l && b.lengthSq() - k * k < r * r; })) tapado += 1 / ((globo.length - 4) * PUNTOS.length);
    }
    if (i < 7) for (const k of [0.2, 0.35, 0.5, 0.65, 0.8, 0.9, 1]) if (abs(k * 5 - i) < 1.6) roza = max(roza, tope((7.4 - b.copy(q.p).sub(OJO).multiplyScalar(k).add(OJO).distanceTo(a.set(g.x, g.y + 10, g.z))) / 1.4));
  }
  return tapado + roza;
}
/** Desde dónde mirar a «Tú» en el metro `s` del camino: la cámara, de qué lado queda él, si detrás de la cifra hay cielo y, si no hay toma sin eso, los letreros que quedarían a medias. */
export function haciaTu(p, s, as, cosas = [], gorro = GORRO, caras = [], globo = []) {
  const [, ...tomas] = plano().reduce((a, b) => (abs(b[0] - s) < abs(a[0] - s) ? b : a)), g = min(10.4, max(GORRO, gorro + 0.32));
  // La primera del plano que valga y, si parte o tapa a alguien, la misma con la mirada un poco más abierta, más a un lado o más alta.
  let toma = null, peor = Infinity;
  // (691) Aunque no haya nadie cerca, él tiene que caber con lo que lleva: `solo`, nada más en una pantalla de pie.
  const solo = as < 1.2, bultos = [...cosas, ...caras.map(([x, y, z, r]) => [x, y - r * 2.2, z, r, r * 3.2])], casi = [];
  const prueba = ([giro, lejos, alto, lado, cielo], fija, mas, tope, caras) => {
    const { fov = FOV, corre = A_UN_LADO, alza = 0, paso = 0 } = mas, ya = fija + abs(fov - FOV) * 0.4 + abs(corre - A_UN_LADO) * 7 + abs(alza) * 5 + abs(paso) * 12;
    if (ya >= tope) return ya;
    const q = { giro: giro + paso, lado, cielo: Boolean(cielo), libre: 0.5, ...encuadre(p, { giro: giro + paso, lejos, alto, lado, gorro: g, fov, corre, alza }, as) };
    // De lo que menos cuesta calcular a lo que más: la que ya va peor se deja ahí, para que el vuelo no arranque con un tirón.
    let nota = ya + (solo || cabeYo(p, g, q, as) ? 0 : 400);
    if (nota < tope) q.libre = libreDe(p, q, as, solo ? [] : caras);
    if (nota < tope && !solo) nota += q.libre < APRIETA ? 200 : q.libre < CABE ? 7 + (CABE - q.libre) * 260 : 0;
    if (nota < tope && !solo) nota += cortados(q, as, caras) * 32;
    if (nota < tope) nota += malVistos(p, q, as, caras) * 28;
    if (nota < tope) nota += pisados(p, q, cosas).length ? 5 : 0;
    if (nota < peor) [toma, peor] = [q, nota];
    return nota;
  };
  // Desde el mismo sitio también se le puede dejar del otro lado de la pantalla: la cámara no se mueve, solo mira a otra parte. Detrás de la cifra no se midió si hay cielo.
  const vuelta = solo ? [] : tomas.filter((t) => !tomas.some((x) => x[0] === t[0] && x[1] === t[1] && x[2] === t[2] && x[3] !== t[3])).map(([a, b, c, d, , ...mas]) => [a, b, c, -d, 0, ...mas]);
  for (const [n, t] of [...tomas, ...vuelta].entries()) {
    const [giro, lejos, alto, lado, , , sinCara = 0] = t, de = encuadre(p, { giro, lejos, alto, lado, gorro: g }, as), i = n < tomas.length ? n : tomas.findIndex((x) => x[0] === t[0] && x[1] === t[1] && x[2] === t[2]) + 4, fija = i * 0.8 + sinCara * 200 + (tapa(p, de, bultos) ? 100 : 0) + conGlobo(p, de, globo) * 160;
    if (fija >= peor) continue;
    // Las caras que desde ahí pueden salir: ni las que quedan atrás ni las que casi no se ven.
    const v = new T.Vector3(p.x, p.y, p.z).sub(de.p).setY(0).normalize(), w = new T.Vector3(), salen = caras.filter(([x, y, z, r]) => { const l = w.set(x, y, z).sub(de.p).length(); return l < r * 170 && w.dot(v) > l * 0.08; });
    let suya = Infinity, mejor = {};
    for (const fov of solo ? [FOV] : ABERTURAS) for (const corre of solo ? [A_UN_LADO] : CORRE) for (const alza of solo ? [0] : ALZA) {
      const mas = { fov, corre, alza }, nota = prueba(t, fija, mas, suya, salen);
      if (nota < suya) [suya, mejor] = [nota, mas];
    }
    casi.push([t, fija, mejor, salen]);
  }
  // Y si aún así alguien queda a medias, un paso de lado: hasta dos metros, que es lo que la cámara tiene libre a su alrededor.
  if (!solo && peor > 9) for (const [t, fija, mas, salen] of casi) for (const paso of PASOS) if (t[5] & (paso > 0 ? 1 : 2)) for (const fov of [mas.fov, mas.fov + 3]) for (const corre of [mas.corre, A_UN_LADO, 0.2]) prueba(t, fija, { ...mas, fov, corre, paso }, peor, salen);
  // Lo último: abrir más la mirada, para que quepan todos.
  if (!solo && peor > 20) for (const [t, fija, , salen] of casi) for (const fov of [55, 58]) for (const corre of CORRE) for (const alza of ALZA) for (const paso of [0, ...PASOS.filter((x) => t[5] & (x > 0 ? 1 : 2))]) prueba(t, fija, { fov, corre, alza, paso }, peor, salen);
  return { ...toma, guarda: pisados(p, toma, cosas) };
}
