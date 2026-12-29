// (582) El concurso de piscuchas de octubre y noviembre: diez en el aire. Ocho salen de las patitas de los vecinos y dos, de los patios de atrás.
// La del osezno se enreda en la ceiba y se suelta; al final sube la del ganador, que cambia cada año, y la abuela enseña su cinta. Todas las
// piscuchas van en una pasada y todos los hilos en otra: moverlas es cambiar unos números por cuadro.
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { NIEBLA, U } from './materiales.js';
import { EN_LA_COPA } from './mundo.js';
import { PISO } from './pueblo.js';
import { mezcla, Modelo, paso } from './util.js';

const { sin, cos, PI, floor } = Math, FINAL = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
const [ROJO, ORO, TEAL, CREMA, AZUL, ROSA, VERDE, MORADO, NARANJA] = ['#e5412f', '#ffc02e', '#12a596', '#fff3d6', '#2c7be0', '#f0569a', '#43ad4f', '#8b52cc', '#ff8526'];
/** Desde dónde se mira: más abajo que la plaza y con más cielo. */
export const MIRADOR_CONCURSO = { p: [-35.5, 8.2, 136], o: [-36, 7.4, 100], fov: 38 };

/** Quiénes vuelan: dónde están, dónde vuela la suya cuando nadie la molesta, sus dos colores y su compás. El viento sopla hacia la derecha: así cada hilo pasa por encima de los demás. */
const VUELAN = [
  ['pescador', [-49.4, 100.4], [-44.2, 15.2, 95.5], [TEAL, CREMA], 0.4], ['cartero', [-47.4, 109.2], [-38.6, 13.2, 104.4], [AZUL, ORO], 2.1], ['osezno', [-41.6, 107.4], [-34.2, 11.6, 102], [ROJO, ORO], 3.4],
  ['farolero', [-38.6, 101.6], [-30.8, 15.6, 96], [MORADO, ROSA], 5.2], ['maestra', [-35.4, 106.6], [-28.4, 14.3, 101.2], [NARANJA, CREMA], 1.2], ['panadera', [-31.4, 101], [-23.8, 16, 96], [VERDE, ORO], 4.3],
  ['osezna', [-29.6, 107.6], [-22.4, 11.3, 103], [ROSA, CREMA], 0], ['globero', [-26.2, 102.2], [-16, 13.8, 97], [ORO, ROJO], 2.8],
];
/** Las de los patios: el hilo sube de detrás de las casas. */
const PATIOS = [[[-60, 4, 84], [-52, 18.4, 82], [CREMA, AZUL], 1.7], [[-46, 4, 82], [-34.4, 20.4, 80], [CREMA, ROJO], 3.9]];
const N = VUELAN.length + PATIOS.length, ENREDADA = 2, VUELTA = 74;
/** En qué va el concurso: cae (15 a 18), sigue enredada, se suelta (35.5) y vuelve a subir; de 47 a 66, el que gana. */
const [CAE, PRESA, SUELTA, ARRIBA, GANA, TERMINA] = [14.6, 18, 35.4, 41, 47, 67];
/** Gana uno distinto cada año, y en ocho años ganan todos. */
const ORDEN = [6, 3, 1, 5, 2, 7, 4, 0];
export const ganador = (anio) => ORDEN[((Number(anio) || 0) % 8 + 8) % 8];
/** La rama de la ceiba donde se queda, y cómo queda: de lado. */
const RAMA = new T.Vector3(-37.4, 9, EN_LA_COPA.frente), CAIDA = new T.Quaternion().setFromEuler(new T.Euler(-0.35, 0.2, 0.95));

// ── El papel ──
/** Un rombo de papel en dos colores, con sus varitas, sus dos tirantes, la cola y los lacitos. `hueso`: 0 en el cuerpo; en la cola, a cuántos metros de él. */
function papel() {
  const m = new Modelo(), g = [], R = 1.05, P = [[0, 1.3], [R, 0.25], [0, -1.35], [-R, 0.25]], [MAD, A, B] = ['#ffffff', '#ff0000', '#00ff00']; // los colores de aquí son señas: madera, uno y otro
  const cara = (c, ...p) => { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(p.flat(), 3)); b.computeVertexNormals(); m.pon(b, c); };
  m.hueso = 0;
  for (let i = 0; i < 4; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % 4], a = [x0, y0, 0], b = [x1, y1, 0], o = [0, 0.25, 0.13], q = (p, k) => p.map((v, j) => mezcla(o[j], v, k));
    // El centro, de un color, y la orilla, del otro.
    cara(i % 2 ? A : B, o, q(a, 0.5), q(b, 0.5));
    cara(i % 2 ? B : A, q(a, 0.5), a, b);
    cara(i % 2 ? B : A, q(a, 0.5), b, q(b, 0.5));
    m.tubo([a, b], 0.018, MAD, { n: 4, tramos: 1, tapas: false });
  }
  m.tubo([[0, 1.32, 0.02], [0, 0.25, 0.14], [0, -1.36, 0.02]], 0.028, MAD, { n: 5, tramos: 6 }).tubo([[-R, 0.25, 0.02], [0, 0.25, 0.15], [R, 0.25, 0.02]], 0.028, MAD, { n: 5, tramos: 6 });
  for (const y of [0.95, -0.7]) m.tubo([[0, y, 0.06], [0, 0.2, 0.62]], 0.009, MAD, { n: 3, tramos: 1, tapas: false });
  // La cola, derecha hacia abajo: el sombreador la dobla.
  const L = 3.4, T0 = 14;
  for (let i = 0; i < T0; i++) { const a = -(i / T0) * L, b = -((i + 1) / T0) * L; m.hueso = 1; cara(MAD, [-0.03, a, 0], [0.03, a, 0], [0.03, b, 0]); cara(MAD, [-0.03, a, 0], [0.03, b, 0], [-0.03, b, 0]); }
  for (let i = 0; i < 6; i++) { const y = -0.55 * (i + 1), c = i % 2 ? B : A; for (const k of [-1, 1]) { cara(c, [0, y, 0.02], [0.3 * k, y + 0.15, 0.05], [0.3 * k, y - 0.15, 0.05]); cara(c, [0, y, -0.02], [0.3 * k, y - 0.15, -0.03], [0.3 * k, y + 0.15, -0.03]); } }
  g.push(m.geometria());
  return g[0];
}
const materialPapel = () => new T.ShaderMaterial({
  side: T.DoubleSide, vertexColors: true, uniforms: { ...U },
  vertexShader: `attribute float hueso; attribute vec4 en, gira, cola; attribute vec3 ca, cb; varying vec3 vC, vM; uniform float uTiempo;
    vec3 rota(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
    void main(){ float f = en.w; vec3 p;
      if (hueso < .5) { p = position; p.z += .05*sin(uTiempo*7. + f*5. + p.y*3.)*smoothstep(.2, 1., abs(p.x) + abs(p.y - .25)*.6); p = en.xyz + rota(gira, p); }
      else { // la cola sigue al viento (cola.xyz) y ondea más cuanto más lejos (cola.w: cuánto)
        float s = -position.y, w = uTiempo*3.1 - s*1.9 + f*4.; vec3 D = normalize(cola.xyz), A = normalize(cross(D, vec3(.2, .1, 1.))), B = cross(D, A);
        p = en.xyz + rota(gira, vec3(0., -1.35, 0.)) + D*s + (A*sin(w)*.26 + B*cos(w*.8)*.16)*cola.w*smoothstep(0., 2.6, s)*1.15 + vec3(0., -.05, 0.)*s*s;
        float r = .8*cos(w)*cola.w; p += A*(position.x*cos(r)) + B*(position.x*sin(r)) - D*0. + (position.x == 0. ? vec3(0.) : D*(position.z*.5)); }
      vC = color.r > .5 && color.g > .5 ? vec3(.80, .60, .36) : color.r > .5 ? ca : cb; vM = p; gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.); }`,
  // El papel de china deja pasar el sol: por detrás también brilla.
  fragmentShader: `varying vec3 vC, vM; uniform vec3 uLuz; ${NIEBLA}
    void main(){ vec3 n = normalize(cross(dFdx(vM), dFdy(vM))); float l = .80 + .26*abs(n.y) + .10*abs(n.x); vec3 c = conNiebla(vC*mix(vec3(1.), uLuz, .45)*l*mix(1.08, .5, uNoche), vM); gl_FragColor = vec4(c, 1.); ${FINAL} }`,
});
/** Las diez, y sus hilos. `userData.pon(i, x, q, cola)` y `userData.tiende(j, a, b, comba)`. */
function piscuchas(colores, hilos) {
  const G = new T.Group(), b = papel(), g = new T.InstancedBufferGeometry(), n = colores.length, A = (d, k) => new T.InstancedBufferAttribute(new Float32Array(d), k).setUsage(T.DynamicDrawUsage);
  g.index = b.index;
  for (const k of ['position', 'color', 'hueso']) g.setAttribute(k, b.attributes[k]);
  const rgb = (k) => colores.flatMap((c) => new T.Color(c[k]).toArray()), en = A(n * 4, 4), gira = A(n * 4, 4), cola = A(n * 4, 4);
  for (const [k, a] of [['en', en], ['gira', gira], ['cola', cola], ['ca', A(rgb(0), 3)], ['cb', A(rgb(1), 3)]]) g.setAttribute(k, a);
  g.instanceCount = n;
  const m = new T.Mesh(g, materialPapel());
  // Los hilos: una cinta que siempre da la cara, del grueso de un hilo a cualquier distancia.
  const S = 26, p = [], ix = [], h = new T.InstancedBufferGeometry(), de = A(hilos * 4, 4), a = A(hilos * 3, 3);
  for (let i = 0; i <= S; i++) for (const s of [-1, 1]) p.push(i / S, s, 0);
  for (let i = 0; i < S; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  h.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  h.setIndex(ix);
  h.setAttribute('de', de);
  h.setAttribute('a', a);
  h.instanceCount = hilos;
  const l = new T.Mesh(h, new T.ShaderMaterial({
    side: T.DoubleSide, transparent: true, uniforms: { ...U },
    vertexShader: 'attribute vec4 de; attribute vec3 a; void main(){ float t = position.x; vec3 p = mix(de.xyz, a, t) - vec3(0., 1., 0.)*4.*t*(1. - t)*distance(de.xyz, a)*de.w; vec4 q = projectionMatrix*viewMatrix*vec4(p, 1.); q.x += position.y*.00055*q.w; gl_Position = q; }',
    fragmentShader: `uniform float uNoche; void main(){ gl_FragColor = vec4(mix(vec3(1.,.99,.95), vec3(.7,.75,.9), uNoche), .85); ${FINAL} }`,
  }));
  l.renderOrder = 7;
  for (const o of [m, l]) { o.frustumCulled = false; G.add(o); }
  G.userData.pon = (i, x, q, d, onda, fase) => { en.setXYZW(i, x.x, x.y, x.z, fase); gira.setXYZW(i, q.x, q.y, q.z, q.w); cola.setXYZW(i, d.x, d.y, d.z, onda); en.needsUpdate = gira.needsUpdate = cola.needsUpdate = true; };
  G.userData.tiende = (j, x, y, comba) => { de.setXYZW(j, x.x, x.y, x.z, comba); a.setXYZ(j, y.x, y.y, y.z); de.needsUpdate = a.needsUpdate = true; };
  G.userData.linea = (j) => [[de.getX(j), de.getY(j), de.getZ(j)], [a.getX(j), a.getY(j), a.getZ(j)], de.getW(j)];
  return enCapa(G);
}

// ── Cómo vuela cada una ──
const X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), BASE = new T.Matrix4(), P1 = new T.Vector3(), P2 = new T.Vector3(), VEL = new T.Vector3(), Q1 = new T.Quaternion(), SOPLA = new T.Vector3(0.78, -0.5, -0.24), ABAJO = new T.Vector3(0.1, -1, 0.12);
/** Dónde va la piscucha `i` en el segundo `t`: se mece, baja y sube, y la del ganador trepa y da dos vueltas. */
function sitio(i, t, gana, out) {
  const [x, y, z, f] = i < VUELAN.length ? [...VUELAN[i][2], VUELAN[i][4]] : [...PATIOS[i - VUELAN.length][1], PATIOS[i - VUELAN.length][3]], u = ciclo(t, VUELTA);
  out.set(x + 1.15 * sin(t * 0.43 + f) + 0.35 * sin(t * 1.07 + f * 2), y + 0.75 * sin(t * 0.57 + f * 2) + 0.2 * sin(t * 1.6 + f), z + 0.4 * sin(t * 0.37 + f));
  if (i === gana) {
    const k = entre(u, GANA, GANA + 5, TERMINA - 5, TERMINA), v = paso(GANA + 6, GANA + 12.4, u) * 4 * PI;
    out.y += (8.4 + (136 - z) * 0.258 - y) * k - 1.35 * (1 - cos(v));
    out.x += 1.35 * sin(v);
  } else if (i < VUELAN.length) out.y -= 1.3 * entre(u, GANA, GANA + 5, TERMINA - 5, TERMINA); // las demás le dejan sitio
  return out;
}
/** Cuánto está enredada, de 0 (libre) a 1 (en la rama). */
const presa = (u) => (u < 26 ? paso(CAE, PRESA, u) : 1 - paso(SUELTA, ARRIBA, u));

/** La abuela con la cinta: la toma de la mesa por los listones y la alza a un lado, que no le tape la cara. */
const A_LA_CINTA = { en: [13, 31, 38], dedos: [-0.2, 0.1, 1], palma: [-1, 0.1, 0], polo: [36, 22, 4] }, EN_ALTO = { en: [40, 70, 17], dedos: [0.1, 0.9, 0.4], palma: [-0.4, 0, 0.9], polo: [47, 40, 0] };
const PREMIO = [-22.5, 106.9], ELLA = [-22.8, 105.2];

/** El carrete: el palito va en la patita y el hilo, enrollado encima, a la vista. De `punta` sale. */
const carrete = () => {
  const m = new Modelo(), G = new T.Group(), p = new T.Object3D();
  m.cil(1.9, 1.9, 34, '#c98d4b', { y: 5, n: 10 }).cil(5.4, 5.4, 9, '#fff4de', { y: 14.5, n: 18 }).torno([[5.5, 11.6], [6, 13], [6, 16], [5.5, 17.4]], CREMA, { n: 18 });
  for (const y of [9.4, 19.6]) m.cil(8, 8, 1.8, ROJO, { y, n: 20 });
  p.position.set(0, 15, 6.4);
  G.add(arma(m), p);
  enCapa(G).userData.punta = p;
  return G;
};
/** La patita que lleva el hilo: adelante y arriba, lejos del hocico; al tirar, baja. */
const CON_HILO = { en: [25, 66, 35], dedos: [-0.25, 0.75, 0.6], palma: [-0.85, 0, 0.35], polo: [45, 42, 4] }, TIRA = { en: [23, 53, 36], dedos: [-0.3, 0.45, 0.85], palma: [-0.85, 0, 0.35], polo: [43, 34, 4] };

/** La mesa del premio, con mantel. */
function mesita() {
  const m = new Modelo();
  m.torno([[0.92, 0.14], [0.86, 0.62], [0.8, 1.06]], TEAL, { n: 30 }).torno([[0.9, 0.2], [0.935, 0.28], [0.9, 0.36]], ORO, { n: 30 }).torno([[0.8, 1.04], [0.83, 1.22], [0.78, 1.28], [0, 1.28]], CREMA, { n: 30 });
  m.cil(0.16, 0.2, 0.08, '#a8733f', { x: 0.34, y: 1.32, n: 14 });
  return arma(m);
}
/** La cinta de ganador: una roseta de pliegues con dos listones, en los colores de su piscucha. */
function cinta([a, b]) {
  const m = new Modelo(), rueda = (r0, r1, z, c, n) => { for (let i = 0; i < n; i++) { const g0 = (i / n) * 2 * PI, g1 = ((i + 1) / n) * 2 * PI, gm = (g0 + g1) / 2, p = (g, r, k) => [cos(g) * r, sin(g) * r, k], q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute([p(g0, r0, z + 0.03), p(g0, r1, z), p(gm, r1 * 1.03, z + 0.055), p(g0, r0, z + 0.03), p(gm, r1 * 1.03, z + 0.055), p(gm, r0, z + 0.05), p(gm, r0, z + 0.05), p(gm, r1 * 1.03, z + 0.055), p(g1, r1, z), p(gm, r0, z + 0.05), p(g1, r1, z), p(g1, r0, z + 0.03)].flat(), 3)); q.computeVertexNormals(); m.pon(q, c); } };
  for (const s of [-1, 1]) m.bloque(0.17, 0.62, 0.02, s > 0 ? a : b, { x: 0.13 * s, y: -0.52, z: -0.03, rz: 0.2 * s, r: 0.008 });
  rueda(0.1, 0.42, 0, a, 22);
  rueda(0.08, 0.3, 0.05, b, 18);
  m.cil(0.42, 0.42, 0.02, a, { z: -0.015, rx: PI / 2, n: 26 }).cil(0.17, 0.17, 0.05, CREMA, { z: 0.12, rx: PI / 2, n: 24 }).cil(0.12, 0.12, 0.05, ORO, { z: 0.14, rx: PI / 2, n: 22 });
  return arma(m);
}

/** @param {{ pieza: any, lleva: any, de: any, reloj: (t: number) => number }} con lo que presta momentos.js; `reloj`, los segundos del día: así todos los aparatos van en lo mismo */
export function concurso({ pieza, lleva, de, reloj }) {
  let desfase = NaN;
  /** Los segundos del día, parejos: se le pregunta al reloj, pero solo se le hace caso si se alejó. */
  const seg = (t) => { const d = reloj(t) - t; if (!(Math.abs(d - desfase) < 0.4)) desfase = d; return t + desfase; };
  const FILA = Object.fromEntries(VUELAN.map(([q], i) => [q, i]));
  return {
    concurso: (anio) => {
      const gana = ganador(anio), colores = [...VUELAN.map((v) => v[3]), ...PATIOS.map((v) => v[2])], ps = () => pieza('piscuchas del concurso', () => piscuchas(colores, N + VUELAN.length), 0, 0, 0);
      const vence = (u) => entre(u, GANA + 1, GANA + 2.4, TERMINA - 3, TERMINA - 1.4), dondeCinta = () => pieza(`pasa cinta ${gana}`, () => cinta(colores[gana]), PREMIO[0], PISO + 1.9, PREMIO[1]);
      /** Tira del hilo con la patita de atrás y lleva el carrete en la otra. */
      const vuela = (_u, s, t0) => {
        const t = seg(t0), i = FILA[s.quien], f = VUELAN[i][4], u = ciclo(t, VUELTA), v = ciclo(t + f * 3, 8.4), es = i === gana ? vence(u) : 0, mio = i === ENREDADA ? presa(u) * paso(PRESA, PRESA + 0.8, u) * (1 - paso(SUELTA, SUELTA + 0.8, u)) : 0;
        const tiron = i === ENREDADA ? mio * (0.5 + 0.5 * sin(t * 3.4)) ** 2 : 0, tira = 0.5 + 0.5 * sin(t * 1.7 + f), salto = es > 0.9 && u > GANA + 13 ? ciclo(t, 0.75) / 0.75 : 0, ay = i === ENREDADA ? entre(u, CAE + 1, CAE + 2, PRESA + 0.6, PRESA + 2) : 0;
        const suelta = entre(v, 5, 5.5, 6.6, 7.2) * (1 - mio);
        return {
          propio: true, manos: [{ capas: [[V.vaso, 1], [V.abre, 0.4 * ay], [V.junta, 0.35 * tiron]] }, [CON_HILO, TIRA, 0.4 * tira * (1 - mio) + tiron]],
          cielo: 0.62 + 0.14 * es - 0.2 * mio, gira: 0.1 * sin(t * 0.5 + f) - 0.1 * suelta, mece: 0.35 * sin(t * 1.1 + f), baja: 0.14 * tiron, ladea: -0.05 * tiron, brinca: salto,
        };
      };
      const cuenta = (u) => ({ toma: entre(u, GANA + 6, GANA + 7, TERMINA - 1.4, TERMINA - 0.4), alza: entre(u, GANA + 7.4, GANA + 9, TERMINA - 3.6, TERMINA - 1.8) });
      const abuela = (_u, _s, t0) => {
        const t = seg(t0), u = ciclo(t, VUELTA), { toma, alza } = cuenta(u), a = entre(u, GANA + 1, GANA + 2, GANA + 5, GANA + 5.8), p = 0.5 + 0.5 * sin(t * 5.4);
        return {
          propio: true, manos: [{ capas: [[V.junta, 1], [V.abre, 0.3 * a * p + 0.45 * alza]] }, { capas: [[V.junta, 1 - toma], [V.abre, 0.3 * a * p], [A_LA_CINTA, toma], [EN_ALTO, alza]] }],
          cielo: 0.42 * (1 - toma) + 0.12 * alza, baja: 0.3 * toma * (1 - alza), gira: -0.5 * (1 - toma) * (0.6 + 0.4 * sin(t * 0.31)), mece: 0.3 * sin(t * 1.2) + 0.4 * alza * sin(t * 2.6),
        };
      };
      const mano = new T.Vector3(), otra = new T.Vector3(), nudo = new T.Vector3();
      return {
        corre: 14, // al abrir la app ya van volando; a pie, primero las elevan
        estan: {
          ...Object.fromEntries(VUELAN.map(([q, [x, z], [a, , b]]) => [q, [x, z, Math.min(1.42, Math.atan2(a - x, b - z)), vuela]])),
          abuela: [...ELLA, -0.12, abuela], musico: [-52.6, 104.8, 0.5, (_u, _s, t0) => { const t = seg(t0), k = vence(ciclo(t, VUELTA)); return { toca: 1, mece: (0.5 + 0.4 * k) * sin(t * 1.6), cielo: 0.15, gira: 0.2 * sin(t * 0.3) }; }],
        },
        saca: () => [pieza('mesa del premio', mesita, PREMIO[0], PISO, PREMIO[1]), ps(), dondeCinta()],
        lleva: () => VUELAN.map(([q]) => lleva(q, 'carrete', 0, carrete, V.vaso)),
        remata(desde, t0) {
          const t = seg(t0), F = ps().userData, u = ciclo(t, VUELTA), k = presa(u);
          for (let i = 0; i < N; i++) {
            sitio(i, t, gana, P1);
            VEL.copy(sitio(i, t + 0.06, gana, P2)).sub(sitio(i, t - 0.06, gana, Y)).divideScalar(0.12);
            const o = i < VUELAN.length ? de[VUELAN[i][0]] : null;
            if (o) { o.obj.updateMatrixWorld(true); o.huesos[12].getWorldPosition(mano); mano.y += 0.1; } else mano.set(...PATIOS[i - VUELAN.length][0]);
            // De cara a quien la vuela y un poco a quien la mira; la punta, hacia donde va.
            Z.copy(mano).sub(P1).normalize().multiplyScalar(0.62).add(X.set(-0.02, 0.05, 0.62)).normalize();
            const giro = i === gana ? paso(GANA + 6, GANA + 12.4, u) * 4 * PI : 0;
            Y.set(sin(0.22 * VEL.x * (1 - entre(u, GANA + 6, GANA + 7, GANA + 11.6, GANA + 12.4) * (i === gana ? 1 : 0)) + giro), cos(giro), 0).addScaledVector(Z, -Y.dot(Z));
            Y.addScaledVector(Z, -Y.dot(Z)).normalize();
            BASE.makeBasis(X.crossVectors(Y, Z).normalize(), Y, Z);
            Q1.setFromRotationMatrix(BASE);
            X.copy(SOPLA).addScaledVector(VEL, -0.22);
            let comba = 0.05, onda = 1;
            if (i === ENREDADA && k > 0) {
              // Cae dando vueltas, se queda en la rama y, al soltarse, sale primero hacia afuera.
              const baja = u < 26, vaiven = sin(k * PI), tiron = paso(PRESA, PRESA + 0.8, u) * (1 - paso(SUELTA, SUELTA + 0.8, u)) * (0.5 + 0.5 * sin(t * 3.4)) ** 2;
              P1.lerp(P2.copy(RAMA), k).add(P2.set(baja ? 1.1 * sin(k * 9) * vaiven : 0.4 * vaiven, baja ? -0.3 * vaiven : 0.6 * vaiven, 1.7 * vaiven + 0.12 * tiron));
              Q1.slerp(CAIDA, k);
              Q1.multiply(X.length() ? new T.Quaternion().setFromAxisAngle(Z.set(0, 0, 1), (baja ? 1.1 * sin(k * 12) * vaiven : 0) + 0.09 * tiron) : Q1);
              X.copy(SOPLA).lerp(ABAJO, k);
              comba = mezcla(0.05, 0.13, vaiven) * (1 - k) + k * mezcla(0.1, 0.012, tiron);
              onda = mezcla(1, 0.35, k);
            }
            // Al empezar suben desde la patita, una tras otra.
            const alta = paso(0.2 + i * 0.35, 5 + i * 0.55, desde);
            if (alta < 1) P1.lerpVectors(P2.copy(mano).add(Z.set(1, 1.9, -0.3)), P1, alta);
            F.pon(i, P1, Q1, X, onda, i < VUELAN.length ? VUELAN[i][4] : PATIOS[i - VUELAN.length][3]);
            nudo.set(0, 0.2, 0.62).applyQuaternion(Q1).add(P1);
            F.tiende(i, mano, nudo, comba);
            if (o) { lleva(o.quien, 'carrete', 0, carrete, V.vaso).children[0].userData.punta.getWorldPosition(otra); F.tiende(N + i, otra, mano, 0.02); }
          }
          // La cinta: en la mesa, y de la mesa a las patitas de la abuela.
          const { toma, alza } = cuenta(u), c = dondeCinta(), a = de.abuela, l = paso(0.75, 1, toma);
          a.obj.updateMatrixWorld(true);
          a.huesos[12].getWorldPosition(mano);
          c.position.set(mezcla(PREMIO[0] + 0.34, mano.x, l), mezcla(PISO + 1.92, mano.y + 0.5, l), mezcla(PREMIO[1], mano.z + 0.12, l));
          c.rotation.set(mezcla(-0.12, 0, l), a.obj.rotation.y * l, 0.07 * alza * sin(t * 2.6));
        },
      };
    },
  };
}
