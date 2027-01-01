// Los barquitos de papel (545): después de la lluvia, la osezna los suelta en la quebrada, bajan con la corriente hasta la laguna, el pescador los manda
// de vuelta con su red y el osezno los recoge en la orilla y se los lleva corriendo. Son cuatro, siempre los mismos, y cada uno hace todo el recorrido:
// dónde va cada cual sale del tiempo y no se guarda nada.
import * as T from 'three';
import { gira, paseo, suelo } from './camina.js';
import { arma, enCapa } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { MUELLE } from './laguna.js';
import { AGUA, rioBajo } from './terreno.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const { sin, cos, PI, floor, max, min, atan2, hypot } = Math;
const ciclo = (t, c) => ((t % c) + c) % c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
/** Desde dónde se mira. */
export const MIRADOR_BARQUITOS = { p: [24.6, 8.6, 113.4], o: [32.9, 0.9, 89.8], fov: 31, alto: 11.5 };

/** Cada cuánto sale uno y cuántos son: el recorrido dura CADA × SON. */
const CADA = 16, SON = 4, TODO = CADA * SON;
// ── Por dónde van ──
const ELLA = [30.45, 84.75], EL = [25.55, 94.8], JUNTO = [28.45, 85.5], RUMBO = { rio: 1.2, hermano: -1.2, laguna: 1.3, ella: 1.95 };
/** El agua de la quebrada, como la dibuja camino.js: su último tramo se hunde en la laguna. (Se copia aquí, antes de que él la mueva.) */
const CAUCE = rioBajo.map(({ p }, i) => [p.x, mezcla(p.y, AGUA + 0.05, paso(rioBajo.length - 7, rioBajo.length - 1, i)) - 0.3, p.z]).filter(([, , z]) => z > 84.6);
const AL_MUELLE = [36.35, 94.9], ORILLA = [26.55, 94.95], NIVEL = AGUA + 0.02;
/** Una línea por esos puntos que se recorre por metros. */
function linea(P) {
  const c = new T.CatmullRomCurve3(P.map((p) => new T.Vector3(...p)), false, 'centripetal'), n = 160, Q = c.getSpacedPoints(n), largo = c.getLength(), v = new T.Vector3();
  return { largo, en: (d) => { const k = tope(d / largo) * n, i = min(n - 1, floor(k)); return v.lerpVectors(Q[i], Q[i + 1], k - i).clone(); } };
}
const BAJA = linea([[31.75, CAUCE[0][1], CAUCE[0][2] - 0.1], ...CAUCE.slice(1).map(([x, y, z], i) => [x - 0.35 * (1 - paso(0, 3, i)), max(y, NIVEL), z]), [32.5, NIVEL, 94.1], [33.6, NIVEL, 95.1], [35.0, NIVEL, 95.35], [...[AL_MUELLE[0], NIVEL, AL_MUELLE[1]]]]);
const VUELVE = linea([[AL_MUELLE[0], NIVEL, AL_MUELLE[1]], [34.4, NIVEL, 94.55], [31.4, NIVEL, 94.75], [28.6, NIVEL, 95.2], [ORILLA[0], NIVEL, ORILLA[1]]]);
/** Los segundos de cada tramo, desde que ella lo suelta. */
const SUELTA = 0.7, VEL = 1.05, EN_CAUCE = 8.6, FRENA = (2 * (BAJA.largo - EN_CAUCE)) / VEL, LLEGA = SUELTA + 0.5 + EN_CAUCE / VEL + FRENA, EMPUJA = LLEGA + 0.4, REGRESA = 17.5, RECOGE = 44, ENTREGA = 51.6;
/** Cuánto lleva bajado: arranca, va con la corriente y en la laguna pierde el impulso. */
const bajado = (a) => { const w = a - SUELTA; if (w < 1) return (VEL * max(0, w) ** 2) / 2; const d = VEL * (w - 0.5); if (d < EN_CAUCE) return d; const r = tope((w - 0.5 - EN_CAUCE / VEL) / FRENA); return EN_CAUCE + (BAJA.largo - EN_CAUCE) * (1 - (1 - r) ** 2); };
const devuelto = (a) => { const k = tope((a - EMPUJA) / REGRESA), f = 0.2; return VUELVE.largo * (k < f ? (k * k) / f : f + (1 - f) * (1 - ((1 - k) / (1 - f)) ** 2)); };

// ── Lo que se ve ──
/** Un barquito de papel: el casco doblado, su vela del mismo papel y una franja de color. Mide lo que mide su proa, 1. (941) `dobla` lo escribe en un modelo, para la fuente: entero, solo el `casco` o solo la `vela`. */
export function dobla(m, color, solo = '') {
  const P = '#fffaf0', S = '#e9e0cf', B = [-0.5, 0.3, 0], E = [0.5, 0.3, 0], K1 = [-0.27, 0, 0], K2 = [0.27, 0, 0];
  const cara = (tris, c) => { const g = new T.BufferGeometry(), p = new Float32Array(tris.flat(2)); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setIndex(Array.from({ length: p.length / 3 }, (_, i) => i)); g.computeVertexNormals(); m.pon(g, c); };
  if (solo !== 'vela') for (const s of [-1, 1]) {
    const R = [0, 0.2, 0.2 * s], ar = (l) => (s > 0 ? l : l.map(([a, b, c]) => [a, c, b])), j = (p, q, k) => p.map((v, i) => mezcla(v, q[i], k)), C = [0, 0.1, 0.02 * s];
    // Por fuera, la mitad de arriba lleva la franja; por dentro, el papel en sombra.
    const b = j(B, K1, 0.42), e = j(E, K2, 0.42), r1 = j(R, K1, 0.42), r2 = j(R, K2, 0.42);
    cara(ar([[B, b, R], [b, r1, R], [E, R, e], [e, R, r2], [r1, r2, R]]), color);
    cara(ar([[b, K1, r1], [e, r2, K2], [r1, K1, K2], [r1, K2, r2]]), P);
    cara(ar([[B, R, C], [R, E, C]]), S);
    m.tubo([B, [-0.25, 0.25, 0.1 * s], R, [0.25, 0.25, 0.1 * s], E], 0.012, P, { n: 6, tramos: 14 });
  }
  if (solo === 'casco') return;
  // La vela: el pico del papel, con sus dos caras y su doblez.
  const vela = new T.Shape([new T.Vector2(-0.27, 0.12), new T.Vector2(0.27, 0.12), new T.Vector2(0, 0.6)]);
  m.placa(vela, 0.03, P, { z: -0.015, bisel: 0.006 }).tubo([[0, 0.13, 0.024], [0, 0.56, 0.02]], 0.006, S, { n: 5, tramos: 1 });
}
function barquito(color) {
  const m = new Modelo();
  dobla(m, color);
  const g = new T.Group(), o = enCapa(arma(m));
  o.scale.setScalar(0.92);
  g.add(o);
  return g;
}
/** La red del pescador: el mango hacia arriba desde donde la toma, y el aro con su malla en la punta. */
const LARGO_RED = 3.05;
function red() {
  const m = new Modelo();
  m.cil(0.045, 0.04, LARGO_RED + 0.15, ['#8a5a34', '#c08a52'], { y: (LARGO_RED - 0.75) / 2, n: 10 }).cil(0.055, 0.055, 0.3, '#2f8f8c', { y: -0.2, n: 10 });
  m.en({ y: LARGO_RED - 0.02 }, () => {
    const aro = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 2 * PI; return [0.3 * sin(a), 0.32 - 0.32 * cos(a), 0]; });
    m.tubo(aro, 0.03, '#ffce5a', { n: 7, tramos: 40, cerrado: true });
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI; m.tubo([[0.29 * sin(a), 0.32 - 0.31 * cos(a), 0], [0.2 * sin(a), 0.32 - 0.2 * cos(a), -0.22], [0.03 * sin(a), 0.32 - 0.03 * cos(a), -0.36]], 0.009, '#fff4de', { n: 4, tramos: 8 }); }
    for (const [r, z] of [[0.24, -0.13], [0.15, -0.28]]) m.tubo(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 2 * PI; return [r * sin(a), 0.32 - r * cos(a), z]; }), 0.009, '#fff4de', { n: 4, tramos: 24, cerrado: true });
  });
  return enCapa(arma(m));
}

/** Las dos patitas abajo, para dejarlo en el agua o levantarlo. */
const AL_AGUA = { en: [13, 21, 36], dedos: [-0.2, -0.35, 1], palma: [-1, 0.2, 0], polo: [34, 16, 8] };
const RUTA = [EL, [23.4, 92.8], [23.9, 90.3], [26.5, 87.8], [28.1, 86.6], JUNTO], SUBE = paseo(RUTA, 3), VIENE = paseo([...RUTA].reverse(), 3);

/** @param {{ pieza: any, de: any, charcos: any }} con lo que presta momentos.js */
export function barquitos({ pieza, de, charcos }) {
  const COLOR = ['#e0503a', '#2f8f8c', '#ffb52e', '#4b7fd1'];
  let cuatro = [], malla = null;
  const ella = (t, s) => {
    const u = ciclo(t, CADA), agua = entre(u + (u < 8 ? CADA : 0), 13.8, 15.2, 16.8, 18), toma = entre(u, 2.9, 3.6, 4.4, 5.2), vuelta = entre(u, 2.1, 3.1, 4.9, 6), adios = entre(u, 1.1, 1.5, 2.1, 2.6), ve = entre(u, 6.6, 7.4, 9.4, 10.4), tiene = u > 3 ? 1 : 1 - entre(u, 0.8, 1.2, 2.6, 3);
    s.obj.position.set(ELLA[0], suelo(...ELLA), ELLA[1]);
    s.obj.rotation.y = mezcla(mezcla(RUMBO.rio, 0.35, ve), RUMBO.hermano, vuelta);
    const m = { capas: [[V.reposa, 0.5 * (1 - tiene)], [V.caja, tiene], [AL_AGUA, agua]] };
    return { propio: true, manos: [m, m], saluda: adios, brazo: 0, baja: 0.55 * agua + 0.15 * toma, cielo: 0.2 * ve, gira: 0.25 * entre(u, 0.8, 1.6, 2.2, 2.8), mece: 0.3 * sin(t * 1.6) };
  };
  const el = (t, s) => {
    const u = ciclo(t, CADA), w = u < 8 ? u + CADA : u, SALE = 13.1, BAJA_YA = 5.1, sube = w >= SALE && w <= SALE + SUBE.dura, viene = u >= BAJA_YA && u <= BAJA_YA + VIENE.dura, arriba = w > SALE + SUBE.dura && w < BAJA_YA + CADA, [x, z, r, d, brio] = sube ? SUBE.en(w - SALE) : viene ? VIENE.en(u - BAJA_YA) : [...(arriba ? JUNTO : EL), 0, 0, 0];
    s.obj.position.set(x, suelo(x, z), z);
    const quieto = sube ? mezcla(RUMBO.laguna, RUMBO.ella, paso(1, SUBE.dura - 1, w - SALE)) : viene ? mezcla(RUMBO.ella, RUMBO.laguna, paso(1, VIENE.dura - 1, u - BAJA_YA)) : arriba ? RUMBO.ella : RUMBO.laguna;
    s.obj.rotation.y = brio ? gira(quieto, r, paso(0, 1, brio)) : quieto;
    const agacha = entre(u, 11.2, 12, 12.5, 13.1), da = entre(w, 19, 19.6, 20.2, 21), lleva = paso(11.4, 12, u) + (u < 5 ? 1 - paso(4.3, 5, u) : 0), llama = entre(u, 10, 10.5, 11, 11.5), m = { capas: [[V.reposa, 0.5 * (1 - lleva)], [V.caja, lleva], [AL_AGUA, agacha]] };
    return { propio: true, anda: paso(0, 1, brio), zanco: d * 0.8, manos: [m, m], saluda: llama, brazo: 0, baja: 0.75 * agacha + 0.15 * da, brinca: u > 10.1 && u < 11.3 ? ((u - 10.1) % 0.6) / 0.6 : 0, mece: 0.35 * sin(t * 1.8) * (1 - brio) };
  };
  /** Espera con la red en alto; al llegar uno, le pone el aro detrás y lo empuja despacio. */
  const empuja = (t) => { const a = ciclo(t, CADA) + CADA; return entre(a, EMPUJA - 1.9, EMPUJA - 0.5, EMPUJA + 1.6, EMPUJA + 3); };
  const pescador = (t, s) => {
    const k = empuja(t), u = ciclo(t, CADA), hola = entre(u, 10, 10.8, 13, 13.8);
    s.obj.rotation.y = mezcla(-0.55, -1.15, k);
    return { propio: true, manos: [{ capas: [[V.vara, 1], [V.bandeja, 0.6 * k]] }, { capas: [[V.reposa, 0.9]] }], saluda: hola, brazo: 1, baja: 0.4 * k, gira: 0.15 * (1 - k) * sin(t * 0.5), cielo: 0, mece: 0.25 * sin(t * 0.9) };
  };
  const p = new T.Vector3(), q = new T.Vector3(), v = new T.Vector3(), w2 = new T.Vector3(), ARRIBA = new T.Vector3(0, 1, 0);
  /** Entre las dos patitas de quien lo lleva. */
  const enManos = (s, r) => { s.huesos[11].getWorldPosition(v); s.huesos[12].getWorldPosition(r); return r.add(v).multiplyScalar(0.5).setY(r.y - 0.06); };
  const flota = (a, r) => {
    const alla = a < EMPUJA, d = alla ? bajado(a) : devuelto(a), L = alla ? BAJA : VUELVE;
    r.copy(L.en(d));
    const x = L.en(d + 0.25), y = L.en(d - 0.25), s = alla ? 1 : -1, w = hypot(x.x - y.x, x.z - y.z) || 1;
    return { ry: -atan2((x.z - y.z) * s, (x.x - y.x) * s), cabecea: atan2((x.y - y.y) * s, w) };
  };
  /** Con qué rumbo llega al muelle y con cuál sale: es de papel y va igual para los dos lados, así que solo dobla lo justo. */
  const EN_A = (() => { const a = flota(EMPUJA - 0.001, p).ry, c = flota(EMPUJA + 0.001, p).ry; return [a, gira(a, c, 1), c]; })();
  return {
    estan: { ...charcos.estan, osezna: [...ELLA, RUMBO.rio, ella, { y: suelo(...ELLA) }], osezno: [...EL, RUMBO.laguna, el, { y: suelo(...EL) }], pescador: [MUELLE.x, MUELLE.z, -0.35, pescador, { casa: true }] },
    saca() { cuatro = COLOR.map((c, i) => pieza(`pasa barquito ${i}`, () => barquito(c))); malla = pieza('pasa red', red); return [...cuatro, malla]; },
    remata(t) {
      for (const n of ['osezna', 'osezno', 'pescador']) de[n].obj.updateMatrixWorld(true);
      const la = de.osezna, lo = de.osezno;
      let cerca = null;
      cuatro.forEach((g, i) => {
        const a = ciclo(t - i * CADA, TODO), bob = 0.025 * sin(t * 2.3 + i * 2);
        const enElla = a < SUELTA || a > ENTREGA, enEl = a > RECOGE && a < ENTREGA + 0.6, gy = (s) => s.obj.rotation.y;
        const f = flota(tope(a, SUELTA, RECOGE), p), k = a < SUELTA ? 1 - paso(0, SUELTA, a) : paso(RECOGE, RECOGE + 0.6, a);
        // En el agua se mece; al llegar al muelle cambia de rumbo mientras lo empujan.
        const giro = mezcla(a < EMPUJA ? f.ry : EN_A[0], a < EMPUJA ? EN_A[1] : f.ry + EN_A[1] - EN_A[2], paso(EMPUJA - 1.6, EMPUJA + 1.8, a));
        g.children[0].scale.setScalar(mezcla(1.28, 0.95, k)); // en las patitas, del tamaño que cabe entre las dos
        g.position.copy(p).setY(p.y + bob * (1 - k));
        g.rotation.set(0.07 * sin(t * 1.9 + i) * (1 - k), giro, (f.cabecea + 0.05 * sin(t * 2.6 + i * 3)) * (1 - k), 'YXZ');
        if (enElla || enEl) {
          const s = enElla && !enEl ? la : lo;
          enManos(s, q);
          let ry = gy(s);
          if (enElla && enEl) { const da = paso(ENTREGA, ENTREGA + 0.6, a); q.lerp(enManos(la, w2), da); ry = gira(gy(lo), gy(la) + PI, da); } else if (enElla && a > ENTREGA) ry += PI;
          g.position.lerp(q, k);
          g.rotation.y = gira(giro, ry, k);
        }
        if (Math.abs(a - EMPUJA) < 3) cerca = { a, p: g.position.clone() };
      });
      // La red: de su patita a donde apunta. En reposo, en alto; al empujar, el aro queda detrás del barquito.
      const pe = de.pescador, h = pe.huesos[11].getWorldPosition(q), k = empuja(t), r = pe.obj.rotation.y;
      const alto = v.set(h.x + 1.1 * sin(r - 0.5), h.y + 2.6, h.z + 1.1 * cos(r - 0.5));
      if (k > 0) { const b = cerca?.p ?? new T.Vector3(AL_MUELLE[0], NIVEL, AL_MUELLE[1]), tras = tope(b.x, AL_MUELLE[0] - 0.9, AL_MUELLE[0] + 0.2); alto.lerp(p.set(tras + 0.62, NIVEL + 0.52, AL_MUELLE[1] + 0.12), k); }
      // El mango corre por la patita: al empujar, la punta llega justo hasta ahí y no se hunde.
      const lejos = alto.sub(h).length();
      malla.position.copy(h).addScaledVector(alto.normalize(), -max(0, LARGO_RED - lejos) * k);
      malla.quaternion.setFromUnitVectors(ARRIBA, alto);
    },
  };
}
