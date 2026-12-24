// (584) Las noches de cuento: la maestra lee entre velitas y las luciérnagas dibujan al personaje de esa noche, uno distinto cada vez. Detrás de
// la ceiba asoma el Cipitío, que cree que nadie lo ve: el sombrero le sale por los dos lados del tronco. Sale del reloj, como todo en la plaza.
// Los textos son de la app (app/static/cuentos-del-valle.js) y van en el mismo orden que `FIGURAS`.
import * as T from 'three';
import { suelo } from './camina.js';
import { arma, enCapa } from './enseres.js';
import { ALTO_AGUA, EN_MANO_ANO, velitas } from './enseres-ano.js';
import { TOMA as V } from './gestos.js';
import { LAMPARAS, U } from './materiales.js';
import { PISO } from './pueblo.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { sin, cos, PI, floor, max } = Math;
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
/** Más cerca que en otras noches, para que se vean las caritas y el tronco de la ceiba. */
export const MIRADOR_CUENTOS = { p: [-35.2, 8, 126.5], o: [-35.4, 4.9, 98], fov: 35 };

// ── Lo que dibujan las luciérnagas ──
/** Trazos en un cuadro de -1 a 1: `c` un óvalo [x, y, radio, alto]; `s` una curva; `o` una curva cerrada; `l` rectas. @type {[string, number[]][][]} */
const FIGURAS = [
  /* conejo   */ [['c', [0, -0.42, 0.52, 0.46]], ...[1, -1].map((k) => ['o', [0.1 * k, 0, 0.06 * k, 0.55, 0.26 * k, 1, 0.42 * k, 0.6, 0.34 * k, 0]]), ['c', [-0.2, -0.34, 0.06]], ['c', [0.2, -0.34, 0.06]], ['c', [0, -0.52, 0.05]]],
  /* farol    */ [['l', [-0.42, 0.35, 0, 0.8, 0.42, 0.35, -0.42, 0.35, -0.28, -0.35, 0.28, -0.35, 0.42, 0.35]], ['l', [0, -0.35, 0, -1]], ['l', [-0.26, -1, 0.26, -1]], ['o', [0, 0.22, -0.11, -0.04, 0, -0.2, 0.11, -0.04]]],
  /* piscucha */ [['l', [0, 1, -0.6, 0.35, 0, -0.45, 0.6, 0.35, 0, 1, 0, -0.45]], ['l', [-0.6, 0.35, 0.6, 0.35]], ['s', [0, -0.45, 0.22, -0.62, -0.12, -0.8, 0.16, -1.02]]],
  /* pez      */ [['o', [-0.8, 0, -0.25, 0.42, 0.35, 0.24, 0.58, 0, 0.35, -0.24, -0.25, -0.42]], ['l', [0.56, 0, 1, 0.4, 0.88, 0, 1, -0.4, 0.56, 0]], ['c', [-0.48, 0.1, 0.06]], ['s', [-0.22, 0.24, -0.1, 0, -0.22, -0.24]]],
  /* sombrero */ [['c', [0, -0.3, 1, 0.27]], ['s', [-0.44, -0.16, -0.3, 0.42, 0, 0.7, 0.3, 0.42, 0.44, -0.16]], ['s', [-0.41, 0.02, 0, -0.1, 0.41, 0.02]]],
  /* tortuga  */ [['s', [-0.66, -0.22, -0.48, 0.3, 0, 0.5, 0.48, 0.3, 0.66, -0.22]], ['l', [-0.78, -0.22, 0.7, -0.22]], ['c', [0.88, 0.04, 0.17]], ['c', [-0.38, -0.38, 0.13]], ['c', [0.38, -0.38, 0.13]], ['l', [-0.3, 0.38, -0.16, 0.06, 0.16, 0.06, 0.3, 0.38]]],
  /* tren     */ [['l', [-0.82, -0.4, -0.82, 0.6, -0.26, 0.6, -0.26, 0.12, 0.72, 0.12, 0.72, -0.4, -0.82, -0.4]], ['l', [0.36, 0.12, 0.36, 0.48, 0.56, 0.48, 0.56, 0.12]], ['c', [-0.52, -0.56, 0.18]], ['c', [0, -0.56, 0.14]], ['c', [0.46, -0.56, 0.18]], ['c', [0.58, 0.7, 0.1]], ['c', [0.84, 0.92, 0.15]], ['l', [-0.68, 0.18, -0.68, 0.44, -0.4, 0.44, -0.4, 0.18, -0.68, 0.18]]],
  /* torogoz  */ [['o', [-0.46, 0.62, -0.18, 0.84, 0.12, 0.66, 0.24, 0.24, 0.1, -0.08, -0.2, 0.04, -0.4, 0.34]], ['l', [-0.46, 0.68, -0.8, 0.52, -0.42, 0.5]], ['c', [-0.24, 0.62, 0.05]], ['s', [0.08, -0.06, 0.16, -0.4, 0.1, -0.76]], ['s', [0.18, 0.04, 0.42, -0.32, 0.46, -0.7]], ['c', [0.09, -0.88, 0.1]], ['c', [0.47, -0.82, 0.1]]],
  /* campana  */ [['s', [-0.72, -0.5, -0.5, -0.26, -0.4, 0.32, 0, 0.68, 0.4, 0.32, 0.5, -0.26, 0.72, -0.5]], ['l', [-0.72, -0.5, 0.72, -0.5]], ['c', [0, -0.68, 0.13]], ['c', [0, 0.82, 0.1]]],
  /* gato     */ [['c', [0, -0.12, 0.62, 0.52]], ...[1, -1].flatMap((k) => [['l', [0.54 * k, 0.16, 0.56 * k, 0.78, 0.2 * k, 0.4]], ['s', [0.36 * k, 0, 0.25 * k, -0.08, 0.14 * k, 0]], ['l', [0.4 * k, -0.24, 0.92 * k, -0.18]], ['l', [0.4 * k, -0.32, 0.9 * k, -0.42]]]), ['c', [0, -0.2, 0.05]]],
  /* ceiba    */ [['s', [-0.3, -0.98, -0.14, -0.7, -0.12, -0.2, -0.34, 0.12]], ['s', [0.3, -0.98, 0.14, -0.7, 0.12, -0.2, 0.34, 0.12]], ['o', [-0.92, 0.22, -0.74, 0.62, -0.3, 0.9, 0.22, 0.95, 0.72, 0.68, 0.95, 0.24, 0.5, 0.08, 0, 0.18, -0.5, 0.06]]],
  /* estrella */ [['l', Array.from({ length: 11 }, (_, i) => { const a = (i * PI) / 5, r = i % 2 ? 0.38 : 0.9; return [sin(a) * r, cos(a) * r]; }).flat()], ['c', [0.86, 0.72, 0.05]], ['c', [-0.84, -0.62, 0.05]]],
  /* barco    */ [['l', [-0.95, -0.05, -0.5, -0.55, 0.5, -0.55, 0.95, -0.05, 0.34, -0.05, 0, 0.62, -0.34, -0.05, -0.95, -0.05]], ['l', [0, 0.62, 0, -0.55]], ['s', [-1, -0.8, -0.66, -0.68, -0.33, -0.8, 0, -0.68, 0.33, -0.8, 0.66, -0.68, 1, -0.8]]],
  /* nube     */ [['o', [-0.84, -0.06, -0.72, 0.32, -0.36, 0.4, 0, 0.72, 0.4, 0.46, 0.78, 0.32, 0.86, -0.06, 0.4, -0.18, -0.4, -0.18]], ...[-0.44, 0, 0.44].map((x) => ['l', [x, -0.42, x - 0.12, -0.72]])],
  /* luciérnaga */ [['c', [0, -0.05, 0.2, 0.46]], ['c', [0, 0.56, 0.16]], ...[1, -1].flatMap((k) => [['o', [0.12 * k, 0.26, 0.6 * k, 0.5, 0.8 * k, 0.2, 0.42 * k, 0]], ['s', [0.06 * k, 0.7, 0.14 * k, 0.88, 0.28 * k, 0.94]], ['l', [0.22 * k, -0.62, 0.42 * k, -0.84]]]), ['l', [0, -0.68, 0, -0.96]]],
  /* carta    */ [['l', [-0.86, -0.54, -0.86, 0.54, 0.86, 0.54, 0.86, -0.54, -0.86, -0.54]], ['l', [-0.86, 0.54, 0, -0.08, 0.86, 0.54]], ['c', [0, -0.08, 0.12]]],
  /* casa     */ [['l', [-0.6, 0.06, -0.6, -0.7, 0.6, -0.7, 0.6, 0.06]], ['l', [-0.84, -0.08, 0, 0.72, 0.84, -0.08]], ['s', [-0.16, -0.7, -0.16, -0.26, 0, -0.1, 0.16, -0.26, 0.16, -0.7]], ['c', [0.36, -0.12, 0.1]], ['l', [0.36, 0.42, 0.36, 0.74, 0.54, 0.74, 0.54, 0.24]]],
  /* cerro    */ [['l', [-1, -0.22, -0.4, 0.6, 0, 0.08, 0.3, 0.46, 1, -0.22]], ...[-0.44, -0.72].map((y) => ['s', [-1, y, -0.66, y + 0.12, -0.33, y, 0, y + 0.12, 0.33, y, 0.66, y + 0.12, 1, y]]), ['s', [0.32, 0.8, 0.46, 0.92, 0.58, 0.8, 0.7, 0.92, 0.84, 0.8]]],
  /* flor     */ [...[0, 1, 2, 3, 4, 5].map((i) => ['c', [sin(i * 1.0472) * 0.4, 0.34 + cos(i * 1.0472) * 0.4, 0.21]]), ['c', [0, 0.34, 0.17]], ['s', [0, -0.28, 0.06, -0.6, 0, -1]], ['o', [0.02, -0.72, 0.28, -0.44, 0.52, -0.42, 0.34, -0.7]]],
  /* huellas  */ [...[[-0.4, -0.06], [0.4, 0.46]].flatMap(([x, y]) => [['c', [x, y, 0.22, 0.34]], ...[-0.2, 0, 0.2].map((d) => ['c', [x + d, y - 0.5 + Math.abs(d) * 0.4, 0.08]])])],
  /* búho     */ [['c', [0, -0.18, 0.56, 0.72]], ...[1, -1].flatMap((k) => [['c', [0.24 * k, 0.16, 0.21]], ['c', [0.24 * k, 0.16, 0.05]], ['l', [0.14 * k, 0.5, 0.48 * k, 0.84, 0.5 * k, 0.24]], ['s', [0.52 * k, 0, 0.3 * k, -0.3, 0.42 * k, -0.62]]]), ['l', [-0.09, 0, 0, -0.18, 0.09, 0]]],
  /* mariposa */ [...[1, -1].flatMap((k) => [['o', [0.06 * k, 0.12, 0.4 * k, 0.8, 0.94 * k, 0.72, 0.8 * k, 0.14, 0.3 * k, 0]], ['o', [0.06 * k, -0.06, 0.62 * k, -0.12, 0.7 * k, -0.62, 0.3 * k, -0.72]], ['s', [0.03 * k, 0.4, 0.14 * k, 0.72, 0.3 * k, 0.94]]]), ['l', [0, 0.4, 0, -0.5]]],
  /* paraguas */ [['s', [-0.92, 0.1, -0.7, 0.56, 0, 0.86, 0.7, 0.56, 0.92, 0.1]], ['s', [-0.92, 0.1, -0.62, 0.24, -0.31, 0.1, 0, 0.24, 0.31, 0.1, 0.62, 0.24, 0.92, 0.1]], ['s', [0, 0.86, 0, 0.1, 0, -0.66, 0.14, -0.86, 0.3, -0.64]]],
  /* botón    */ [['c', [0, 0, 0.86]], ['c', [0, 0, 0.66]], ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => ['c', [0.2 * a, 0.2 * b, 0.1]])],
  /* osito    */ [['c', [0, 0.3, 0.44, 0.4]], ...[1, -1].flatMap((k) => [['c', [0.36 * k, 0.68, 0.16]], ['c', [0.16 * k, 0.38, 0.045]], ['s', [0.36 * k, -0.2, 0.62 * k, -0.4, 0.5 * k, -0.62]]]), ['c', [0, 0.18, 0.13, 0.09]], ['c', [0, -0.5, 0.46, 0.42]]],
  /* caracol  */ [['s', Array.from({ length: 22 }, (_, i) => { const a = i * 0.62 - 1.1, r = 0.05 + i * 0.026; return [-0.12 + cos(a) * r, 0.1 + sin(a) * r]; }).flat()], ['s', [-0.95, -0.52, -0.3, -0.56, 0.4, -0.54, 0.7, -0.3, 0.74, 0.06]], ['l', [0.7, 0, 0.62, 0.36]], ['l', [0.78, 0, 0.9, 0.34]], ['c', [0.61, 0.42, 0.06]], ['c', [0.92, 0.4, 0.06]]],
];
/** Los puntos de una figura, repartidos por igual en todos sus trazos. */
function puntos(cual, N) {
  const trazos = FIGURAS[cual % FIGURAS.length].map(([q, l]) => {
    let p = [];
    if (q === 'c') p = Array.from({ length: 41 }, (_, i) => new T.Vector3(l[0] + sin(i * PI / 20) * l[2], l[1] + cos(i * PI / 20) * (l[3] ?? l[2]), 0));
    else { for (let i = 0; i < l.length; i += 2) p.push(new T.Vector3(l[i], l[i + 1], 0)); if (q !== 'l') p = new T.CatmullRomCurve3(p, q === 'o', 'centripetal').getPoints(80); }
    const c = new T.CurvePath();
    for (let i = 1; i < p.length; i++) if (p[i].distanceTo(p[i - 1]) > 1e-5) c.add(new T.LineCurve3(p[i - 1], p[i]));
    return { c, largo: c.getLength() };
  }), total = trazos.reduce((a, x) => a + x.largo, 0), r = [];
  trazos.forEach(({ c, largo }, k) => { const n = k === trazos.length - 1 ? N - r.length : max(3, Math.round((largo / total) * N)); for (let i = 0; i < n && r.length < N; i++) r.push(c.getPointAt((i + 0.5) / n)); });
  while (r.length < N) r.push(r[r.length - 7].clone());
  return r;
}
/** Dónde se dibuja, y de qué tamaño: sobre la copa de la ceiba y el cielo, que es lo más oscuro que hay detrás. Más abajo, los tejados con luz se comen el dibujo. */
const AIRE = [-36.9, 9.3, 102.6], TALLA = 1.95;
/** Las luciérnagas: andan sueltas sobre la rueda y, cuando `junta` sube, cada una va a su sitio del dibujo. Una llamada. */
function luces(cual, junta) {
  const N = 190, az = semilla(77), en = puntos(cual, N), g = new T.BufferGeometry(), a = new Float32Array(N * 3), k = new Float32Array(N * 4);
  en.forEach((p, i) => { a.set([p.x * TALLA, p.y * TALLA, 0], i * 3); k.set([az(), az(), az(), az()], i * 4); });
  g.setAttribute('position', new T.BufferAttribute(a, 3));
  g.setAttribute('k', new T.BufferAttribute(k, 4));
  const m = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uJunta: junta, uAlto: ALTO_AGUA },
    vertexShader: `uniform float uTiempo, uJunta, uAlto; attribute vec4 k; varying float vA; varying float vC;
      void main(){ float s = 6.2832, j = smoothstep(0., 1., clamp(uJunta*1.7 - k.x*.7, 0., 1.));
        vec3 libre = vec3((k.x - .5)*9. + sin(uTiempo*.31 + k.y*s)*.8, -3.6 + k.z*4.2 + sin(uTiempo*.43 + k.x*s)*.5, (k.y - .5)*5. + cos(uTiempo*.27 + k.z*s)*.8);
        vec3 p = mix(libre, position + .035*vec3(sin(uTiempo*1.9 + k.y*s), cos(uTiempo*1.6 + k.z*s), 0.), j);
        p.x += sin(j*3.1416)*(k.z - .5)*1.6; p.z += sin(j*3.1416)*(k.w - .2)*1.2;
        float parpadea = .5 + .5*sin(uTiempo*(1.1 + k.w*1.5) + k.y*s);
        vA = mix(k.w < .16 ? parpadea : 0., .72 + .28*parpadea, j); vC = k.z;
        vec4 e = modelViewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*e; gl_PointSize = clamp(uAlto*projectionMatrix[1][1]*mix(.26, .34, j)/-e.z, 3., 44.); }`,
    fragmentShader: `varying float vA; varying float vC; void main(){ float r = length(gl_PointCoord - .5)*2.; if (r > 1.) discard;
      vec3 c = mix(vec3(1., .86, .36), vec3(.86, 1., .5), vC); gl_FragColor = vec4(mix(c, vec3(1., 1., .9), smoothstep(.42, .1, r)), (smoothstep(.5, .16, r) + .42*(1. - r)*(1. - r))*vA);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 22;
  return m;
}
/** Los petates de los oseznos, tejidos a dos colores. */
function petates() {
  const m = new Modelo();
  for (const [x, z, ry, a, b] of [[-37.5, 104.7, 0.42, '#e8c987', '#c9572f'], [-31.7, 104.7, -0.42, '#e8c987', '#23807f']]) m.en({ x, z, ry }, () => {
    m.bloque(2.7, 0.05, 2.1, a, { y: 0.03, r: 0.02 });
    for (const s of [-1, 1]) { m.bloque(2.7, 0.02, 0.16, b, { y: 0.06, z: s * 0.78, r: 0.01 }).bloque(2.7, 0.02, 0.06, b, { y: 0.06, z: s * 0.52, r: 0.01 }); for (let i = 0; i < 14; i++) m.bloque(0.16, 0.025, 0.045, a, { x: s * 1.42, y: 0.025, z: -0.94 + i * 0.145, r: 0.01 }); }
    for (let i = 0; i < 5; i++) m.bloque(0.2, 0.02, 0.2, b, { x: (i - 2) * 0.5, y: 0.06, ry: PI / 4, r: 0.01 });
  });
  return enCapa(arma(m));
}

// ── Las velitas, que siguen ahí si esa noche se va la luz ──
const LUMBRE = [-34.6, 2.6, 104.4, 8];
/** @param {any} pieza lo que presta momentos.js */
const rueda = (pieza) => [pieza('velitas del cuento', () => velitas([[-1.6, 0], [-0.8, 0.6], [0, 0.8], [0.8, 0.6], [1.6, 0]]), -34.6, PISO, 105.2), pieza('petates', petates, 0, PISO, 0)];
/** (533) Si la luz se va un martes, acaba de terminar el cuento: nadie se mueve de la rueda, y las velitas y los petates son los mismos. */
export const TRAS_CUENTO = {
  sitios: { abuela: [-25.9, 103.8, -0.85], maestra: [-34.6, 101.5, 0], panadera: [-28.7, 102.2, -0.7], cartero: [-40.6, 102.4, 0.72], osezna: [-37.5, 104.6, 0.72], osezno: [-31.7, 104.6, -0.72] },
  guion: (pieza) => ({ luz: LUMBRE, saca: () => rueda(pieza), remata: () => LAMPARAS[16].set(...LUMBRE) }), // su luz no se apaga ni un momento mientras cambian de tarea
};

// ── Lo que hace cada quien en los 32 segundos que dura una página ──
const PAGINA = 32;
/** El dibujo se junta mientras la maestra levanta la vista del libro. */
const dibujo = (u) => entre(u, 8.5, 12.5, 23, 27);
/** Una patita en el ala, para que no se le vuele, y la otra en la panza. Cuando ve que lo miran, pide silencio. */
const ALA = { en: [43, 72, 12], dedos: [-0.35, 0.85, 0.35], palma: [-0.7, -0.5, 0.3], polo: [50, 44, -6] };
const PANZA = { en: [15, 25, 31], dedos: [-0.8, -0.1, 0.35], palma: [-0.2, 0, -1], polo: [38, 20, 2] };
/** Escondido, tapado por el tronco, y asomado, del lado del quiosco. */
const ESCONDE = [-39.5, 88.6], ASOMA = [-41.5, 89.1];

/** @param {{ pieza: any, lleva: any, copas: any }} con lo que presta momentos.js */
export function cuentos({ pieza, lleva, copas }) {
  const junta = { value: 0 }, en = (t) => ciclo(t, PAGINA);
  /** Quien oye: mira el libro, sube la carita cuando aparece el dibujo y se ríe cuando se deshace. */
  const oye = (f, extra = () => ({})) => (_u, _s, t) => {
    const u = en(t), d = entre(u, 9.6 + f * 0.3, 11.4 + f * 0.3, 22.4 + f * 0.2, 24 + f * 0.2), r = entre(u, 24.4, 25, 27.6, 28.6);
    return { manos: [V.junta, V.junta], cielo: 0.1 + 0.72 * d, mece: 0.26 * sin(t * 0.9 + f * 2) + 0.8 * r * sin(t * 6 + f), ...extra(u, t, d, r) };
  };
  const maestra = (_u, _s, t) => {
    const u = en(t), habla = entre(u, 9, 10.4, 21.6, 23), mano = habla * (0.62 + 0.38 * sin(t * 1.1)), pasa = entre(u, 29, 29.6, 30.4, 31.2);
    return { manos: [pasa > 0 ? [V.libroA, V.junta, 0.5 * pasa] : [V.libroA, V.abre, mano], V.libroB], baja: mezcla(0.24 + 0.08 * sin(t * 0.8), 0, habla), cielo: 0.22 * habla, gira: mezcla(0.16 * sin(t * 0.7), 0.42 * sin(t * 0.55), habla), mece: 0.28 * sin(t * 0.8) };
  };
  /** El Cipitío. Se asoma dos veces por página, de tres brinquitos, y se esconde justo antes de que la osezna voltee. */
  const cipitio = (_u, s, t) => {
    const u = en(t), va = (a, c) => paso(a, a + 2.4, u) * (1 - paso(c, c + 2.4, u)), k = max(va(1, 7.6), va(12.4, 21)), a = [1, 7.6, 12.4, 21].map((c) => (u - c) / 2.4).find((q) => q >= 0 && q < 1) ?? 0, x = mezcla(ESCONDE[0], ASOMA[0], k), z = mezcla(ESCONDE[1], ASOMA[1], k), rie = entre(u, 17.6, 18.2, 20, 20.8), shh = entre(u, 4, 4.8, 6.6, 7.4);
    s.obj.position.set(x, suelo(x, z), z);
    s.obj.rotation.y = 0.36;
    return { propio: true, brinca: (a * 3) % 1, cielo: 0.5 * entre(u, 14.4, 15.6, 18, 19), baja: 0.12 * (1 - k), gira: 0.2 * sin(t * 0.8) * k, mece: 0.35 * sin(t * 1.2) + rie * 0.7 * sin(t * 7), ladea: 0.1 * shh, manos: [{ capas: [[PANZA, 1], [V.boca, max(rie, shh)]] }, ALA] };
  };
  return {
    cuentos: (dato) => {
      const cual = Number(dato) || 0;
      return {
        luz: LUMBRE,
        estan: {
          maestra: [-34.6, 101.5, 0, maestra],
          // La osezna oye algo detrás y voltea hacia la ceiba. Ya no hay nadie: solo un sombrero.
          osezna: [-37.5, 104.6, 0.72, oye(0, (u) => ({ gira: 0.95 * entre(u, 23.4, 24.2, 27, 28), ...(u > 23 && u < 28.4 ? { mece: 0, cielo: 0.1 } : {}) }))],
          osezno: [-31.7, 104.6, -0.72, oye(1, (u) => { const k = entre(u, 13.4, 14.2, 17.4, 18.4); return { manos: [V.junta, [V.junta, V.senala, k]], brinca: u > 12.4 && u < 13.2 ? (u - 12.4) / 0.8 : 0 }; })],
          // La abuela viene de las pupusas: se queda de ese lado y no cruza la plaza.
          cartero: [-41.8, 102.5, 0.76, oye(2.6)], panadera: [-28.7, 102.2, -0.7, oye(2)], abuela: [-25.9, 103.8, -0.85, oye(1.5, () => ({ manos: [undefined, V.vaso] }))], globero: [-21.3, 100.3, -0.55, oye(3, () => ({ manos: undefined })), { suyo: true }],
          cipitio: [ESCONDE[0], ESCONDE[1], 0.36, cipitio],
        },
        saca: () => [...rueda(pieza), pieza(`luciernagas del cuento ${cual}`, () => luces(cual, junta), ...AIRE)],
        lleva: () => [lleva('maestra', 'libro', 1, EN_MANO_ANO.libro, V.libroB), ...copas('abuela')],
        mueve(_u, t) { junta.value = dibujo(en(t)); },
      };
    },
  };
}
