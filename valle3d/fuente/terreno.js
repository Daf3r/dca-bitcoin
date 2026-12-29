// El terreno: la montaña de siempre con volumen, el valle, la orilla del lago y la laguna.
// La montaña, su camino y su río los pone `monte.js`, que cambia con el mundo (mundos.mjs).
import Delaunator from 'delaunator';
import * as T from 'three';
import { toca } from './cintas.js';
import { aLienzo, enPlano, parejo, puntosDe, rayo } from './encuadre.js';
import { LAGO, PLAYA, SALIDA } from './geometria.js';
import { alPieDelCamino, conDetalle, finura, monteEn, OCULTOS, trazaCamino, trazaRellanos, trazaRioAlto, trazaRioBajo } from './monte.js';
import { alCosta, alLago, entra, hunde, mojado, puntosDelMonte, puntosDeLaOrilla, seAparta, sembrado, sigueArroyo } from './suelo-suyo.js';
import { fbm, mezcla, paso, ruido, semilla, suave, tabla, tope } from './util.js';

export const AGUA = -0.42;

const loma = tabla([[30, 2.0], [41, 3.1], [50, 2.9], [60, 2.0], [70, 1.35], [80, 0.85], [88, 0.42], [93, 0.34], [118, 0.34], [125, 0.5], [150, 0.2]]);
/** Cuánto manda el pueblo (1) en un punto: ahí el suelo es suyo y la montaña no entra. */
const pueblo = (x, z) => paso(-17, -27, x) * paso(44, 58, z);

/**
 * (517) La orilla de acá: hasta dónde llega el prado antes de que siga el lago, con la franja de las paradas al otro lado (orilla.js). Pasa por
 * detrás de lo que alcanza a ver la portada en cualquier pantalla, así que desde ahí el valle es el de siempre.
 */
const COSTA = tabla([[-150, 152], [-108, 157], [-90, 168], [-70, 172], [-58, 168], [-46, 158], [-22, 156.5], [8, 156], [34, 153.5], [46, 147], [54, 139.5], [66, 137], [90, 138.5], [165, 137.5]]);
export const costa = (x) => COSTA(x) - entra(x) + (ruido(x * 0.09 + 5, 2.5) - 0.5) * 4 + (ruido(x * 0.33, 6) - 0.5) * 1.4;

function valleEn(x, z) {
  const orilla = mezcla(35, 20, paso(-16, 58, x)) + (ruido(x * 0.12 + 3, 1.5) - 0.5) * 6 + (ruido(x * 0.4, 8) - 0.5) * 1.6;
  const tierra = paso(orilla - 5, orilla + 4.5, z);
  const p = paso(-14, -30, x);
  let h = 0.24 + fbm(x * 0.05, z * 0.05, 2) * 0.5;
  if (p > 0) h = mezcla(h, loma(z) + (fbm(x * 0.07 + 8, z * 0.09, 2) - 0.5) * 1.1 * paso(88, 72, z), p);
  // El bosque de la derecha sube un poco y tiene lomas.
  const d = paso(52, 84, x) * paso(112, 84, z);
  if (d > 0) h += d * (0.9 + fbm(x * 0.05 + 30, z * 0.06, 2) * 4.2);
  // Dos lomos bajos antes de la playa. Quedan llanos el paso de los
  // venados (encuadre vertical) y el pie del marcador de la derecha.
  if (z > 121 && z < 145 && Math.abs(x) < 52) {
    const libre = Math.min(paso(10, 15, Math.abs(x + 24)), paso(9, 14, Math.abs(x - 31)));
    const entra = paso(121, 128, z) * paso(145, 136, z) * paso(52, 42, Math.abs(x));
    h += entra * Math.max(libre, paso(130, 136, z)) *
      (.52 + .34 * Math.sin(.22 * x + .38 * z) + .26 * Math.cos(.34 * x - .33 * z));
  }
  h = alCosta(mezcla(-4.6, h, tierra), x, z);
  if (z > 134) h = alLago(h, z - costa(x));
  // El espolón donde entra el tren.
  const ex = x + 33.5, ez = z - 17.5, e = Math.hypot(ex * (ex < 0 ? 1.12 : 0.62), ez * (ez > 0 ? 0.98 : 0.8));
  const cerro = 14.2 * paso(12.5, 4.2, e) ** 0.8 - 3.6 * paso(6, 20, e) + (ruido(x * 0.3, z * 0.3) - 0.5) * 1.5 * paso(18, 8, e);
  return e < 24 ? suave(h, cerro - 0.6, 1.6) : h;
}
const base = (x, z) => {
  const v = valleEn(x, z), q = pueblo(x, z);
  return suave(v, monteEn(x, z) - 9 * q - hunde(z), mezcla(2.2, 0.4, q));
};

/** Busca el punto más cercano de una cinta, con una rejilla para no recorrerla entera. */
function cerca(c, alcance) {
  const lado = alcance, rej = new Map();
  c.forEach((n, i) => {
    const a = Math.floor(n.p.x / lado), b = Math.floor(n.p.z / lado);
    for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) {
      const k = (a + u) * 4096 + b + v;
      if (!rej.has(k)) rej.set(k, []);
      rej.get(k).push(i);
    }
  });
  return (x, z) => {
    const l = rej.get(Math.floor(x / lado) * 4096 + Math.floor(z / lado));
    if (!l) return null;
    let m = 1e9, j = -1;
    for (const i of l) {
      const e = (c[i].p.x - x) ** 2 + (c[i].p.z - z) ** 2;
      if (e < m) [m, j] = [e, i];
    }
    if (m > alcance * alcance) return null;
    const n = c[j], ex = x - n.p.x, ez = z - n.p.z, s = ex * n.w.x + ez * n.w.z, l2 = ex * n.t.x + ez * n.t.z;
    const vecino = c[tope(j + (l2 > 0 ? 1 : -1), 0, c.length - 1)], lt = Math.hypot(vecino.p.x - n.p.x, vecino.p.z - n.p.z) || 1;
    return { d: Math.sqrt(m), s, y: mezcla(n.p.y, vecino.p.y, tope(Math.abs(l2) / lt)) + s * n.k, i: j };
  };
}

export const ANCHO = 1.15; // medio ancho del camino
export const camino = trazaCamino(base);
const caminoCerca = cerca(camino, 5);
const conCamino = (x, z, h) => {
  const c = caminoCerca(x, z);
  return c ? alPieDelCamino(c, camino[c.i], h, ANCHO) : h;
};
const conC = (x, z) => conCamino(x, z, base(x, z));
/** Los rellanos: discos planos tallados en la ladera. */
export const rellanos = {};
const listaRellanos = [], paran = {};
for (const { nombre, p, r, orla, largo, suelto, para } of trazaRellanos(conC)) {
  rellanos[nombre] = p;
  paran[nombre] = para; // (661) dónde se detiene «Tú», si no es en el punto del camino que le queda más cerca en planta
  if (!suelto) listaRellanos.push({ p, r, orla, largo });
}
const conRellanos = (x, z) => {
  let h = conC(x, z);
  for (const { p, r, orla, largo } of listaRellanos) {
    const e = Math.hypot((x - p.x) / largo, z - p.z);
    // Junto al camino manda el camino.
    if (e < r + orla) h = mezcla(h, mezcla(p.y, h, paso(r, r + orla, e)), paso(1.35, 2.6, caminoCerca(x, z)?.d ?? 9));
  }
  return h;
};
export const rioAlto = trazaRioAlto(conC), rioBajo = trazaRioBajo(conRellanos);
const altoCerca = cerca(rioAlto, 4), bajoCerca = cerca(rioBajo, 5);

// La laguna y su playa, en planta.
const poligono = (t) => parejo(puntosDe(t), 9).map(([x, y]) => enPlano(x, y, AGUA)).map((v) => [v.x, v.z]);
export const laguna = poligono(LAGO), playa = poligono(PLAYA);
function aPoligono(p, x, z) {
  let m = 1e9, dentro = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, az] = p[j], [bx, bz] = p[i], ex = bx - ax, ez = bz - az, t = tope(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1));
    m = Math.min(m, (ax + ex * t - x) ** 2 + (az + ez * t - z) ** 2);
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) dentro = !dentro;
  }
  return Math.sqrt(m) * (dentro ? -1 : 1);
}
/** Distancia a la orilla de la laguna: negativa dentro del agua. */
export const aLaguna = (x, z) => (x < 12 || x > 60 || z < 78 || z > 116 ? 99 : aPoligono(laguna, x, z));
export const arroyo = (() => {
  const c = [...parejo(puntosDe(SALIDA), 8).map(([x, y]) => enPlano(x, y, AGUA)), ...sigueArroyo.map(([x, z]) => new T.Vector3(x, AGUA, z))];
  return new T.CatmullRomCurve3(c).getSpacedPoints(60 + 6 * sigueArroyo.length).map((p) => ({ p, w: new T.Vector3(1, 0, 0), t: new T.Vector3(0, 0, 1), k: 0 }));
})();
const arroyoCerca = cerca(arroyo, 5);

export function altura(x, z) {
  let h = conRellanos(x, z);
  const a = altoCerca(x, z);
  if (a) h = mezcla(a.y - 0.75, h + 0.28 * paso(2.6, 1.1, a.d), paso(0.42, 1.25, a.d));
  const b = bajoCerca(x, z);
  if (b) h = mezcla(b.y - 0.85, h + 0.32 * paso(3.4, 1.4, b.d), paso(0.65, 1.6, b.d));
  if (x > 8 && x < 64 && z > 74 && z < 120) {
    const l = aLaguna(x, z);
    h = mezcla(h, Math.min(h, 0.32), paso(9, 4, l));
    h = mezcla(AGUA - 1.7, h, paso(-3.2, 1.7, l));
  }
  const s = arroyoCerca(x, z);
  if (s) h = Math.min(h, mezcla(AGUA - 0.65, 0.34, paso(0.7, 2.3, s.d)) + 9 * paso(2.4, 3, s.d));
  return h;
}
/** El punto del terreno que se ve en (px, py) del lienzo. */
export const sobre = (px, py) => {
  const d = toca(px, py, altura);
  return rayo(px, py, d);
};
export const lejosDelCamino = (x, z) => caminoCerca(x, z)?.d ?? 9;
export const lejosDelRio = (x, z) => Math.min(altoCerca(x, z)?.d ?? 9, bajoCerca(x, z)?.d ?? 9, arroyoCerca(x, z)?.d ?? 9);
export const lejosDeRellanos = (x, z) => Math.min(...listaRellanos.map(({ p, r, largo }) => Math.hypot((x - p.x) / largo, z - p.z) - r));
export const enPueblo = pueblo;

/** La pendiente: 0 llano, 1 a 45 grados. */
export const pendiente = (x, z) => Math.hypot(altura(x + 0.6, z) - altura(x - 0.6, z), altura(x, z + 0.6) - altura(x, z - 0.6)) / 1.2;

// ── Hasta dónde llega lo recorrido ──
/** Metros de camino desde la salida hasta cada punto. */
export const largos = camino.reduce((l, n, i) => (l.push(i ? l[i - 1] + camino[i - 1].p.distanceTo(n.p) : 0), l), []);
const junto = ({ x, z }, y) => camino.reduce((m, n, i) => { const d = Math.hypot(n.p.x - x, n.p.z - z, y === undefined ? 0 : n.p.y - y); return d < m[0] ? [d, i] : m; }, [1e9, 0])[1];
/** A cuántos metros de la salida están la cabaña, la torre y la cumbre. */
export const PARADAS = [0, ...['cabana', 'torre', 'cumbre'].map((k) => largos[paran[k] ? junto({ x: paran[k][0], z: paran[k][2] }, paran[k][1]) : junto(rellanos[k])])];
/** Los metros de camino a la vista hasta `s`, y al revés: los que tapa algo (`OCULTOS`) no se reparten, así que ninguna altitud cae ahí. */
const visto = (s) => OCULTOS.reduce((q, [a, b]) => q - Math.min(b - a, Math.max(0, s - a)), s), deVisto = (q) => OCULTOS.reduce((s, [a, b]) => (s >= a ? s + b - a : s), q);
/**
 * El punto del camino de una altitud de 0 a 1 (`lib.js: altitud`). Los campamentos se reparten a partes iguales esa altitud, así que
 * cada tramo del camino, de un refugio al siguiente, es una potencia de diez. Con menos de tres, los refugios son los de más arriba.
 */
export function enCamino(altitud, campos = 3) {
  const p = campos >= 3 ? PARADAS : [0, ...PARADAS.slice(4 - campos)], v = Math.min(1, Math.max(0, altitud)) * campos, k = Math.min(campos - 1, Math.floor(v)), s = deVisto(mezcla(visto(p[k] + (k ? 4.5 : 1.5)), visto(p[k + 1]), v - k)); // pasado un refugio, ya no lo tapa
  return enLargo(s);
}
/** El punto del camino que queda a `s` metros de la salida. */
export function enLargo(s) {
  let i = 1;
  while (i < largos.length - 1 && largos[i] < s) i++;
  const f = tope((s - largos[i - 1]) / (largos[i] - largos[i - 1] || 1)), p3 = camino[i - 1].p.clone().lerp(camino[i].p, f);
  return { p: seAparta(p3, s, PARADAS), s, i: f > 0.5 ? i : i - 1, t: camino[i].t };
}
/** Hacia dónde va el camino a `s` metros, en radianes: lo que se avanza en poco más de tres metros, y no el trocito que se pisa, que en una esquina cambia de golpe. (659) */
export function rumbo(s, w = 1.6) {
  const L = largos.at(-1), a = enLargo(tope(s - w, 0, L - 2 * w)).p, b = enLargo(tope(s + w, 2 * w, L)).p;
  return Math.atan2(b.x - a.x, b.z - a.z);
}
export const LIMITE = { x0: -150, x1: 165, z0: -78, z1: 190 };
export function mallaTerreno() {
  const az = semilla(71), pts = [], alt = [], rej = new Map(), lado = 3.2;
  const clave = (x, z) => Math.floor(x / lado) * 8192 + Math.floor(z / lado);
  const libre = (x, z, s) => {
    const a = Math.floor(x / lado), b = Math.floor(z / lado), n = Math.ceil(s / lado);
    for (let u = -n; u <= n; u++) for (let v = -n; v <= n; v++) for (const [px, pz] of rej.get((a + u) * 8192 + b + v) || []) if ((px - x) ** 2 + (pz - z) ** 2 < s * s) return false;
    return true;
  };
  const pone = (x, z, h = altura(x, z)) => {
    const k = clave(x, z);
    if (!rej.has(k)) rej.set(k, []);
    rej.get(k).push([x, z]);
    pts.push([x, z]);
    alt.push(h);
  };
  // Las orillas de las cintas van primero, para que el camino y el río tengan un borde limpio.
  for (const [c, anchos, salto] of [[camino, [0, ANCHO * 1.02, 2.1, 3.4], 2], [rioAlto, [0.42, 1.25, 2.3], 2], [rioBajo, [0.65, 1.6, 2.9], 2]]) {
    c.forEach((n, i) => {
      if (i % salto) return;
      for (const a of anchos) for (const s of a ? [-1, 1] : [1]) {
        const x = n.p.x + n.w.x * a * s, z = n.p.z + n.w.z * a * s;
        if (libre(x, z, a < 1.3 ? 0.75 : 1.05)) pone(x, z);
      }
    });
  }
  for (const { p, r, orla, largo } of listaRellanos) for (const R of [r * 0.5, r, r + orla * 0.5, r + orla]) for (let a = 0; a < 26; a++) {
    const x = p.x + Math.cos((a / 26) * 6.283) * R * largo, z = p.z + Math.sin((a / 26) * 6.283) * R;
    if (libre(x, z, 0.7)) pone(x, z);
  }
  puntosDelMonte({ altura, libre, pone });
  let alli = 0; // la altura que ya calculó `paso1`
  const paso1 = (x, z) => {
    alli = NaN;
    if (x < -112 || x > 132 || z > 134 || (z < -30 && !conDetalle(x, z))) return 6.5;
    const l = Math.abs(aLaguna(x, z));
    if (l < 2.4 || (arroyoCerca(x, z)?.d ?? 9) < 3.4) return 0.9;
    const h = (alli = altura(x, z));
    if (h < -3.5) return 5;
    const fina = finura(h);
    if (fina) return fina;
    return l < 8 ? 1.6 : 2.3;
  };
  const { x0, x1, z0, z1 } = LIMITE;
  // De fino a grueso: cada celda prueba unos puntos al azar y solo entran los que dejan aire a sus vecinos.
  for (const [cx, veces] of [[1, 1], [1.7, 2], [3, 2], [6, 3]]) for (let x = x0; x < x1; x += cx) for (let z = z0; z < z1; z += cx) for (let v = 0; v < veces; v++) {
    const a = x + az() * cx, b = z + az() * cx;
    if (!libre(a, b, 0.9 * 0.86)) continue; // ni el paso más corto cabe: no hace falta saber a qué altura está
    const s = paso1(a, b);
    if (s > cx * 1.9 && cx < 3) continue;
    if (libre(a, b, s * 0.86)) pone(a, b, alli || undefined);
  }
  puntosDeLaOrilla({ costa, libre, pone, x0, x1 });
  for (let x = x0; x <= x1; x += 7) for (const z of [z0, z1]) pone(x, z);
  for (let z = z0; z <= z1; z += 7) for (const x of [x0, x1]) pone(x, z);
  const tri = Delaunator.from(pts).triangles, pos = new Float32Array(pts.length * 3), zona = new Float32Array(pts.length * 4), senderos = new Float32Array(pts.length);
  pts.forEach(([x, z], i) => {
    pos.set([x, alt[i], z], i * 3);
    // Zonas que pinta el sombreador: arena, tierra apisonada y huerto.
    const l = aLaguna(x, z), o = alt[i];
    const arena = Math.max(paso(2.6, 0.9, l), paso(AGUA + 1.1, AGUA + 0.35, o) * paso(52, 44, z), z > 134 ? paso(-2.4, -0.6, z - costa(x)) : 0, paso(2.2, 1.3, arroyoCerca(x, z)?.d ?? 9));
    const c1 = caminoCerca(x, z), c = c1 && camino[c1.i].que && c1.y - o > 2.2 ? null : c1, senda = paso(3.1, 1.5, c?.d ?? 9), farol = c ? paso(4.8, 0.6, c.d) : 0;
    senderos[i] = c ? largos[c.i] : 0;
    const huerto = sembrado(x, z, { camino: lejosDelCamino, rio: lejosDelRio });
    // La orilla mojada del río va en el mismo dato que la senda, con signo contrario.
    const mojada = mojado(x, z, { alto: altoCerca(x, z)?.d ?? 9, bajo: bajoCerca(x, z)?.d ?? 9, laguna: l, arroyo: arroyoCerca(x, z)?.d ?? 9 });
    zona.set([arena, senda - mojada, huerto, farol], i * 4);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('zona', new T.BufferAttribute(zona, 4));
  g.setAttribute('sendero', new T.BufferAttribute(senderos, 1));
  const ix = new Uint32Array(tri.length);
  for (let i = 0; i < tri.length; i += 3) ix.set([tri[i], tri[i + 2], tri[i + 1]], i);
  g.setIndex(new T.BufferAttribute(ix, 1));
  g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) {
    for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
    g.computeVertexNormals();
  }
  return g;
}
/** Mapa de alturas para el agua: con él sabe dónde está la orilla. */
export function mapaAlturas(w = 360, h = 300) {
  const { x0, x1, z0, z1 } = LIMITE, d = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = altura(mezcla(x0, x1, (i + 0.5) / w), mezcla(z0, z1, (j + 0.5) / h));
  const m = new Uint16Array(w * h);
  for (let i = 0; i < m.length; i++) m[i] = T.DataUtils.toHalfFloat(tope(d[i], -20, 90));
  const t = new T.DataTexture(m, w, h, T.RedFormat, T.HalfFloatType);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}
