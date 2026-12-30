// (873) El río del reino baja por un canal viejo de piedra: de la poza de arriba a la laguna, grada por grada, con sus muros de sillar, su musgo y un puentecito que va de la escuela a la estación.
// Los tramos con sus alturas salen de aquí, y con ellos se arma el agua (`gradas`) y la piedra (`canal`), que va con la peña y no suma llamadas.
import * as T from 'three';
import { deAgua } from './caidas.js';
import { CANTO, piedra, tallada } from './canteria.js';
import { GUIJAS } from './guijas.js';
import { P, S } from './taller.js';
import { AGUA as NIVEL, altura, rioBajo } from './terreno.js';
import { mezcla, paso, semilla } from './util.js';

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
/** Medio ancho del agua y el de la piedra por dentro. */
const AGUA_W = 0.92, MURO = 0.9, N = rioBajo.length, FIN = 32;
const LOSA = ['#d8d0bb', '#bdb6a2', '#e2dac4', '#a8a391'], MUSGOSA = ['#a8ac84', '#98a378', '#b2b68e'], VERDE = [['#2f5a28', '#6d963f'], ['#27522b', '#5c8a3e'], ['#3d692b', '#86a34a']];
/** Lo que mide el río a cada paso: sitio, hacia dónde va, de lado, y la altura del agua si no hubiera gradas. */
const L = [0];
for (let i = 1; i < N; i++) L.push(L[i - 1] + hypot(rioBajo[i].p.x - rioBajo[i - 1].p.x, rioBajo[i].p.z - rioBajo[i - 1].p.z));
export function en(s) {
  let i = 1; while (i < N - 1 && L[i] < s) i++;
  const k = (s - L[i - 1]) / (L[i] - L[i - 1]), a = rioBajo[i - 1], b = rioBajo[i], tx = mezcla(a.t.x, b.t.x, k), tz = mezcla(a.t.z, b.t.z, k), l = hypot(tx, tz) || 1, q = i - 1 + k;
  return { x: mezcla(a.p.x, b.p.x, k), z: mezcla(a.p.z, b.p.z, k), y: mezcla(mezcla(a.p.y, b.p.y, k), NIVEL + 0.05, paso(N - 7, N - 1, q)) - 0.3, tx: tx / l, tz: tz / l, wx: -tz / l, wz: tx / l, q };
}
/** Las gradas: [dónde empieza, dónde acaba, a qué altura va el agua]. Donde baja mucho, saltos de casi un metro; en lo llano, remansos largos. */
export const TRAMOS = (() => {
  const r = [], a0 = L[2], a1 = L[24]; let a = a0, y = en(a0).y;
  for (let s = a0; s <= a1; s += 0.05) { const w = en(s).y; if (y - w > (w > 2.4 ? 0.86 : 0.42) || s + 0.05 > a1) { r.push([a, s, mezcla(y, w, 0.3)]); a = s; y = w; } }
  r[0][2] = en(a0).y + 0.02;
  return r;
})();

/** El agua: en cada grada, llana; en cada labio, una lámina que cae. `tipo`: de -1 (quieta) a -2 (espuma al pie), y -3 lo que cae. `antes` y `despues`: lo que ya traía el río. */
export function gradas(puntos) {
  const pos = [], uv = [], tipo = [], ix = [], F = 7; let v = 0, ant = null;
  const fila = (e, y, t, w = AGUA_W, sale = 0) => {
    if (ant) v += hypot(e.x - ant[0], y - ant[1], e.z - ant[2]);
    ant = [e.x, y, e.z];
    for (let j = 0; j < F; j++) { const s = (j / (F - 1)) * 2 - 1, u = 1 - s * s; pos.push(e.x + e.wx * s * w + e.tx * sale * u, y + u * 0.035, e.z + e.wz * s * w + e.tz * sale * u); uv.push(s, v); tipo.push(t); }
    const k = pos.length / 3 - 2 * F; if (k >= 0) for (let j = 0; j < F - 1; j++) ix.push(k + j, k + j + F, k + j + 1, k + j + 1, k + j + F, k + j + F + 1);
  };
  // De la poza al primer labio, por donde siempre.
  for (const q of puntos.slice(0, 6)) { const l = hypot(q.w.x, q.w.z); fila({ x: q.p.x, z: q.p.z, tx: q.t.x, tz: q.t.z, wx: q.w.x / l, wz: q.w.z / l }, q.p.y - 0.31, -1.35, 0.84); }
  TRAMOS.forEach(([a, b, y], k) => {
    const n = max(3, Math.round((b - a) / 0.45));
    for (let i = k ? 0 : 1; i <= n; i++) { const t = i / n; fila(en(mezcla(a, b, t) + (i ? 0 : 0.16)), y, -1 - max(k ? paso(0.75, 0, (b - a) * t) : 0, 0) * 0.98); }
    const baja = TRAMOS[k + 1]?.[2] ?? en(b + 0.3).y;
    for (let i = 1; i <= 3; i++) { const t = i / 3; fila(en(b + 0.05 + 0.13 * t ** 0.6), mezcla(y - 0.02, baja, t ** 1.7), -3, AGUA_W, 0.07); }
  });
  // El último: sale del canal y se hunde en la laguna.
  for (let i = 25; i < N; i++) { const s = L[i], e = en(s), t = paso(FIN - 1, N - 1, i); fila(e, e.y, i === 25 ? -1.7 : i < 29 ? -1.12 : i < N - 3 ? -3 : -1.56, mezcla(AGUA_W, 1.2, t), t * 0.12); }
  return deAgua(pos, uv, tipo, ix);
}

/** Lo que se le suma al agua del reino (caidas.js: AGUA) para verse dentro del canal. */
export const EN_CANAL = {
  cabeza: `uniform vec3 uAgua, uAguaBaja;\n${GUIJAS}`,
  color: /* glsl */ `
      if (vT < -.5) {
        float t = uTiempo, pie = clamp(-vT - 1., 0., 1.), salta = smoothstep(-2.35, -2.75, vT), noche = uNoche, dista = smoothstep(48., 120., distance(cameraPosition, vMundo));
        // Dos corrientes que se relevan, para que nunca se estire.
        float f1 = fract(t*.5), f2 = fract(f1 + .5), k = abs(1. - 2.*f2), des = 2.;
        vec2 q = vec2(vS.x*2.1, vS.y*1.25);
        float lomo = mix(ruido(q*1.4 - vec2(0., des*f2)), ruido(q*1.4 + 8.6 - vec2(0., des*f1)), k), hilo = mix(veta(q*1.3 - vec2(0., des*1.3*f2)), veta(q*1.3 + 5.3 - vec2(0., des*1.3*f1)), k);
        // El fondo: losas viejas, con musgo en las juntas y a los lados.
        vec2 F = vec2(vS.x*1.5 + .25, vS.y*1.35) + (lomo - .5)*.10, fi = floor(vec2(F.x + .5*mod(floor(F.y), 2.), F.y)), ff = fract(vec2(F.x + .5*mod(floor(F.y), 2.), F.y)); float jun = smoothstep(.0, .09, min(min(ff.x, 1. - ff.x), min(ff.y, 1. - ff.y)));
        vec3 losa = mix(vec3(.42,.40,.30), vec3(.76,.69,.52), azar2(fi).x)*mix(.55, 1., jun), musgo = mix(vec3(.10,.24,.10), vec3(.30,.44,.16), lomo);
        losa = mix(losa, musgo, clamp(smoothstep(.55, .98, s + (lomo - .5)*.5) + (1. - jun)*.55, 0., 1.))*mix(vec3(1.), uEspuma, .7)*mix(1., .20, noche);
        float hon = (1. - s*s*.7)*(.55 + .35*ruido(vec2(vS.x + 3., vS.y*.4)));
        vec3 pasa = exp(-hon*vec3(1.9, .62, .46)*(1. + noche)), honda = mix(uRio*vec3(.80,1.02,1.), uAgua, .45);
        c = losa*pasa + mix(honda, uRioBajo, .26 + .34*lomo)*(1. - pasa);
        c = mix(c, uNiebla, smoothstep(.55, .88, lomo)*.26);
        c += uBrillo*smoothstep(.80, 1., hilo)*mix(.16, .08, noche)*(1. - salta);
        c = mix(c, mix(uRio*vec3(.92,1.03,1.02), uRioBajo, .15 + .62*lomo)*mix(1., 1.06, noche), dista*.62*(1. - salta));
        // Lo que cae: hebras que se abren, y la espuma al pie.
        float h1 = ruido(vec2(vS.x*8., vS.y*.62 - t*1.7)), h2 = ruido(vec2(vS.x*21. + 5., vS.y*1.1 - t*2.9)), he = h1*.62 + h2*.38;
        vec3 lam = mix(mix(uRio*vec3(.80,.94,1.), uRioBajo, smoothstep(.22, .50, he)), uEspuma, smoothstep(.47, .66, he + .12*smoothstep(.60, 1., s))*.92);
        c = mix(c, lam, salta);
        float bur = mix(ruido(vMundo.xz*5.2 + vec2(0., t*.5)), ruido(vMundo.xz*11. - vec2(t*.7, 0.)), .4), es = smoothstep(.0, .18, pie*1.02 - bur*1.05)*(1. - salta);
        float ori = smoothstep(.80, .97, s + (ruido(vec2(vS.y*2.1 - t*.4, vS.x*5.)) - .5)*.22)*.55*(1. - salta);
        c = mix(c, uEspuma*(.90 + .14*bur), max(es*.94, ori));
      }`,
};

/** El puentecito: dónde cruza (metros de río) y lo que mide. */
const CRUZA = L[13] + 0.1;
/** La obra: los labios, los muros con su remate, el musgo y el puente. Cada piedra, a plomo en su grada. */
export function canal() {
  const az = semilla(873), puente = en(CRUZA);
  const musgo = (x, y, z, r) => P.pon(CANTO[floor(az() * 4)], VERDE[floor(az() * 3)], { x, y, z, sx: r * 1.25, sy: r * 0.62, sz: r, ry: az() * 6 });
  /** Un muro de `a` a `b`, del lado `l`, con el agua a la altura `y`. */
  const muro = (a, b, y, l, alza = 0.2) => {
    const n = max(1, Math.round((b - a) / 0.68)), d = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const e = en(a + d * (i + 0.5)), g = 0.38 + az() * 0.08, m = MURO + g / 2, x = e.x + e.wx * m * l, z = e.z + e.wz * m * l, afuera = altura(e.x + e.wx * (MURO + g + 0.2) * l, e.z + e.wz * (MURO + g + 0.2) * l), alto = y + alza + (az() - 0.5) * 0.05, pie = min(afuera, y - 0.4) - 0.35, ry = atan2(e.tx, e.tz);
      S.en({ x, y: 0, z, ry }, () => {
        S.pon(piedra(g, alto - pie, d + 0.02, 0.03), LOSA[floor(az() * 4)], { y: (alto + pie) / 2 });
        S.pon(piedra(g + 0.12, 0.13, d - 0.03, 0.035, true), az() < 0.42 ? MUSGOSA[floor(az() * 3)] : LOSA[floor(az() * 3)], { y: alto + 0.06, x: 0.01 * l, rz: (az() - 0.5) * 0.05 });
      });
      if (az() < 0.2) musgo(x + e.wx * 0.16 * l, alto + 0.05, z + e.wz * 0.16 * l, 0.12 + az() * 0.07);
      if (az() < 0.5) musgo(e.x + e.wx * (MURO + g + 0.06) * l, max(afuera, pie + 0.4) + 0.04, e.z + e.wz * (MURO + g + 0.06) * l, 0.2 + az() * 0.16);
    }
  };
  TRAMOS.forEach(([a, b, y], k) => {
    for (const l of [-1, 1]) {
      muro(a + 0.02, b + 0.1, y, l, 0.24);
      // Donde salta, un dado de piedra que remata el muro.
      if (abs(b - CRUZA) < 1.05) continue; // ahí va el puente
      const e = en(b + 0.06), m = MURO + 0.24, x = e.x + e.wx * m * l, z = e.z + e.wz * m * l;
      S.en({ x, y: y + 0.12, z, ry: atan2(e.tx, e.tz) }, () => S.pon(piedra(0.5, 0.82, 0.34, 0.05), (k * 2 + l) % 3 ? LOSA[(k + (l > 0 ? 1 : 0)) % 4] : MUSGOSA[k % 3]));
    }
    // El labio, apenas bajo el agua, y la cara por donde cae.
    const e = en(b - 0.06), sig = TRAMOS[k + 1]?.[2] ?? y - 0.5;
    S.en({ x: e.x, y: 0, z: e.z, ry: atan2(e.tx, e.tz) }, () => { S.pon(piedra(MURO * 2 + 0.1, 0.16, 0.34, 0.05), LOSA[2], { y: y - 0.1 }); S.pon(piedra(MURO * 2, y - sig + 0.5, 0.2, 0.03), LOSA[3], { y: (y + sig - 0.7) / 2 }); });
  });
  // De la última grada a la laguna: los muros bajan con el agua y acaban en dos machones.
  for (const l of [-1, 1]) {
    for (let i = 24; i < FIN; i++) muro(L[i] + (i === 24 ? 0.12 : 0), L[i + 1], en((L[i] + L[i + 1]) / 2).y, l, 0.24);
    const e = en(L[FIN] + 0.16), m = MURO + 0.26, x = e.x + e.wx * m * l, z = e.z + e.wz * m * l;
    S.en({ x, y: 0, z, ry: atan2(e.tx, e.tz) }, () => { S.pon(piedra(0.62, 2.7, 0.6, 0.05), LOSA[1], { y: e.y - 0.65 }).pon(piedra(0.76, 0.16, 0.74, 0.04, true), LOSA[2], { y: e.y + 0.76 }).pon(tallada(new T.ConeGeometry(0.42, 0.34, 4).rotateY(PI / 4)), LOSA[0], { y: e.y + 1 }); });
    musgo(x + 0.2, e.y + 0.84, z + 0.1, 0.17);
  }
  // ── El puentecito ──
  const y0 = TRAMOS.find(([, b]) => b > CRUZA)[2], W = 2.25, sube = (q) => y0 + 1.5 - 0.72 * (q / W) ** 2, r = MURO + 0.22, arco = (k, g = 0) => { const a = PI - k * PI; return new T.Vector2(cos(a) * (r + g), y0 - 0.1 + sin(a) * (1.1 + g)); };
  const arriba = Array.from({ length: 9 }, (_, i) => { const q = mezcla(-W, W, i / 8); return new T.Vector2(q, sube(q) - 0.1); });
  S.en({ x: puente.x, y: 0, z: puente.z, ry: atan2(-puente.wz, puente.wx) }, () => {
    const cuerpo = new T.Shape([new T.Vector2(-W, y0 - 1), ...Array.from({ length: 9 }, (_, i) => (i % 8 ? arco(i / 8) : new T.Vector2(i ? r : -r, y0 - 1))), new T.Vector2(W, y0 - 1), ...[...arriba].reverse()]);
    S.pon(tallada(new T.ExtrudeGeometry(cuerpo, { depth: 1.2, bevelEnabled: false }).translate(0, 0, -0.6)), LOSA[1]);
    for (const l of [-1, 1]) {
      for (let i = 0; i < 9; i++) { const a = i / 9 + 0.006, b = (i + 1) / 9 - 0.006, g = i === 4 ? 0.3 : 0.2; S.pon(tallada(new T.ExtrudeGeometry(new T.Shape([arco(a), arco(a, g), arco(b, g), arco(b)]), { depth: 0.09, bevelEnabled: false }).translate(0, 0, -0.045)), LOSA[i % 2 ? 0 : 2], { z: l * 0.62 }); }
      // El pretil: bajo, de piedras sueltas, y una bola en cada punta.
      for (let i = 0; i < 6; i++) { const q = mezcla(-W, W, (i + 0.5) / 6); S.pon(piedra((2 * W) / 6 - 0.03, 0.3 + az() * 0.03, 0.2, 0.04), LOSA[floor(az() * 4)], { x: q, y: sube(q) + 0.1, z: l * 0.5, rz: -q / W * 0.56 }); }
      for (const q of [-W, W]) S.pon(piedra(0.32, 1, 0.32, 0.04), LOSA[2], { x: q, y: sube(q) + 0.05, z: l * 0.5 }).pon(CANTO[1], LOSA[0], { x: q, y: sube(q) + 0.68, z: l * 0.5, s: 0.17 });
    }
    for (let i = 0; i < 8; i++) { const q = mezcla(-W, W, (i + 0.5) / 8); S.pon(piedra((2 * W) / 8 - 0.03, 0.1, 0.86, 0.02, true), LOSA[floor(az() * 4)], { x: q, y: sube(q) - 0.04, rz: -q / W * 0.56 }); }
  });
  for (const [u, v] of [[-1.6, 0.6], [-0.7, -0.64], [0.9, 0.66], [1.75, -0.6]]) musgo(puente.x + puente.wx * u + puente.tx * v, sube(u) - 0.12, puente.z + puente.wz * u + puente.tz * v, 0.17);
  // Y las losas por donde se llega, de un lado y del otro.
  for (const l of [-1, 1]) for (let i = 0; i < 5; i++) {
    const m = W + 0.42 + i * 0.7, z0 = (az() - 0.5) * 0.2 + i * i * 0.13 * -l, x = puente.x + puente.wx * m * l + puente.tx * z0, z = puente.z + puente.wz * m * l + puente.tz * z0;
    S.pon(piedra(0.54 + az() * 0.12, 0.12, 0.8 + az() * 0.2, 0.04), LOSA[floor(az() * 4)], { x, y: altura(x, z) + 0.03, z, ry: az() * 0.8 });
  }
}
