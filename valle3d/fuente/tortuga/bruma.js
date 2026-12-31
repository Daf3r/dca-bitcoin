// (830, 843) Bruma, la otra tortuga: se aleja despacio por el horizonte con su propio arrecife encima. Cuando la montaña saluda, vuelve la cabeza y le contesta con la aleta; al tocarla, también.
import * as T from 'three';
import { F, OJO } from './encuadre.js';
import { cocotero } from './marea.js';
import { RUIDO } from './materiales.js';
import { manta } from './piezas-mar.js';
import { AGUA } from './terreno.js';
import { mezcla, semilla } from './util.js';

const { abs, cos, PI, sin } = Math, ARO = PI * 2;
/** Un punto a flor de agua: `px`, dónde cae en el lienzo de la portada; `d`, a cuántos metros. */
export const flota = (px, d) => [((px - 960) / F) * d, OJO.z - d];
/** Dónde va, y hacia dónde: de espaldas, mar adentro. */
const [X, Z] = flota(1636, 1000), VA = 0.42, R = 33;
export const BRUMA = [X, 14, Z];
const CABEZA = [2.4, 18.4, -53], CUELLO = [2.2, 11, -51], HOMBRO = [-27, 1.6, -20];
/** Cuándo la tocaron, en segundos de la hora. */
export const TOQUE = { value: -99 };
export const tocaABruma = (s) => { if (s - TOQUE.value > 13 || s < TOQUE.value) TOQUE.value = s; };

const G = (v) => (Number.isInteger(v) ? `${v}.` : `${+v.toFixed(4)}`), V3 = (v) => `vec3(${v.map(G).join(',')})`;
/**
 * Cómo se mueve. `hueso`: 1, todo el cuerpo, que sube y baja con el mar; 2, la aleta que levanta; 3, la cabeza; 4, el lomo, que se pinta placa por placa. La montaña saluda cada dos minutos y termina a los once segundos (respira.js): ahí empieza ella. Primero
 * la busca con la cabeza, después levanta la aleta y la baja dos veces, despacio, que es grande; y sigue su camino.
 */
export const CONTESTA = {
  cabezaV: `attribute float hueso; uniform float uReloj, uToque, uDuerme, uCalla; varying vec3 vLomo;
  float gesto(float f, float a, float b, float c, float d){ return smoothstep(a, b, f)*smoothstep(d, c, f); }`,
  vertice: `vLomo = vec3(0.);
    if (hueso > .5) {
      if (hueso > 3.5) { vec3 q = transformed - vec3(${G(X)}, 0., ${G(Z)}); vLomo = vec3((q.x*${G(Math.cos(VA))} - q.z*${G(Math.sin(VA))})/${G(R)}, (q.x*${G(Math.sin(VA))} + q.z*${G(Math.cos(VA))})/${G(R * 1.16)}, 1.); }
      if (hueso > 1.5 && hueso < 3.5) {
        float f = mod(uReloj + 60., 120.) - 10.5, t = uReloj - uToque, D = 1. - max(uDuerme, uCalla), mira = max(gesto(f, 0., 2.6, 10.5, 13.5), gesto(t, 0., 2.2, 9.8, 12.8))*D, ala = max(gesto(f, 2., 4.4, 8.6, 11.4), gesto(t, 1.2, 3.6, 8., 10.8))*D;
        float w = f > -.5 && f < 14. ? f - 2. : t - 1.2, co = ${G(Math.cos(VA))}, se = ${G(Math.sin(VA))}; vec3 q = transformed - vec3(${G(X)}, ${G(AGUA)}, ${G(Z)}); q = vec3(q.x*co - q.z*se, q.y, q.x*se + q.z*co); vec3 n = vec3(normal.x*co - normal.z*se, normal.y, normal.x*se + normal.z*co);
        if (hueso > 2.5) { float a = 2.05*mira, b = .10*mira*sin(w*1.4), ca = cos(a), sa = sin(a); q -= ${V3(CUELLO)}; q = vec3(q.x*ca + q.z*sa, q.y + b*4., q.z*ca - q.x*sa); q += ${V3(CUELLO)}; n = vec3(n.x*ca + n.z*sa, n.y, n.z*ca - n.x*sa); }
        else { q -= ${V3(HOMBRO)}; float l = clamp(-q.x/26., 0., 1.), a = -ala*(.16 + .30*sin(w*2.05 - 1.2 - l*.7))*(.55 + .6*l), ca = cos(a), sa = sin(a); q = vec3(q.x*ca - q.y*sa, q.x*sa + q.y*ca, q.z); q += ${V3(HOMBRO)}; n = vec3(n.x*ca - n.y*sa, n.x*sa + n.y*ca, n.z); }
        transformed = vec3(q.x*co + q.z*se, q.y, q.z*co - q.x*se) + vec3(${G(X)}, ${G(AGUA)}, ${G(Z)}); vNormal = normalize(normalMatrix*vec3(n.x*co + n.z*se, n.y, n.z*co - n.x*se));
      }
      transformed.y += .55*sin(uTiempo*.42) + .25*sin(uTiempo*.27 + 2.);
    }`,
  cabeza: `varying vec3 vLomo;\n${RUIDO}`,
  // Cinco placas en medio, cuatro a cada lado y el filo de placas chicas, con sus juntas claras; cada una nace en un centro más verde y lleva sus anillos.
  color: `if (vLomo.z > .99) {
      vec2 p = vLomo.xy; float r = length(p), u = abs(p.x), fil = fract(atan(p.y, p.x)*3.5014 + .5), j, k;
      float me = .30 + .035*(abs(fract((p.y + .93)/.372) - .5) - .25)*4.;
      if (r > .905) { j = min((.5 - abs(fil - .5))*.26, r - .905); k = .25; }
      else if (u < me) { float c = fract((p.y + .93)/.372); j = min((.5 - abs(c - .5))*.372, me - u); k = 1. - length(vec2((c - .5)*1.7, u/.34)); }
      else { float c = fract((p.y + .93)/.465); j = min(min((.5 - abs(c - .5))*.465, u - me), .905 - r); k = 1. - length(vec2((c - .5)*1.7, (u - .6)/.42)); }
      float an = fwidth(j), pl = smoothstep(.014 - an, .014 + an, j), ani = .5 + .5*sin(j*120.); vec3 v = mix(vec3(.011,.112,.188), vec3(.050,.40,.275), smoothstep(-.1, .9, k)); v *= .90 + .10*ani*smoothstep(.05, .012, an) + .16*(ruido(p*9.) - .5);
      diffuseColor.rgb = mix(vec3(.80,.62,.31), v, pl);
    }`,
};

/** La otra tortuga: va de espaldas, mar adentro, con la cabeza en alto. Encima lleva su arrecife, tres cocoteros y dos casitas que de noche se encienden. */
export function viajera(m, v, ha) {
  const [x, , z] = BRUMA, H = 19, alto = (r) => H * (1 - r ** 2.3) ** 0.62;
  m.hueso = 1;
  const enTodo = (f) => m.en({ x, y: AGUA, z, ry: VA }, f);
  enTodo(() => {
    // El carey: sus placas las pinta CONTESTA. Va hacia −z.
    m.hueso = 4; m.pon(...manta(24, 60, (i, j) => { const a = (j / 60) * ARO, r = 1 - (i / 24) ** 1.15; return [cos(a) * r * R, 3.2 + alto(r), sin(a) * r * R * 1.16, '#2b8a86']; })); m.hueso = 1;
    m.pon(...manta(3, 44, (i, j) => { const a = (j / 44) * ARO, r = [1, 1.075, 1.05, 0.9][i], y = [3.6, 2.6, 1.2, -1][i]; return [cos(a) * r * R, y, sin(a) * r * R * 1.16, i < 2 ? '#d9b878' : '#9a7a52']; }));
    // La cabeza en alto, la cola y las aletas de atrás, a flor de agua.
    m.tubo([[0, 3, -34], [1, 8, -43], [2, 14, -50]], (t) => 8.2 - 2.6 * t, ['#2f6fb0', '#5b93d6'], { n: 14, tramos: 8 }); m.hueso = 3; m.esfera(8.6, ['#3f7cc4', '#6ea2e0'], { x: 2.4, y: 18.4, z: -53, sx: 0.92, sy: 0.9, sz: 1.12, n: 18 });
    for (const [a, b, c] of [[0, 25.8, -52], [-3.4, 24.6, -51], [5.6, 24.4, -51.4], [1, 25, -47.6]]) m.esfera(2.1, '#24508f', { x: a + 1.4, y: b, z: c, sy: 0.3, n: 8 });
    // La cara, que se le ve cuando vuelve la cabeza a contestar: el pico crema, los ojos grandes y su sonrisa.
    const [hx, hy, hz] = CABEZA; m.esfera(6.2, ['#e9dcb6', '#f6ecd0'], { x: hx, y: hy - 2.5, z: hz - 4.2, sy: 0.74, sz: 1.02, n: 14 });
    for (const l of [-1, 1]) m.esfera(3.1, '#f6f1e2', { x: hx + l * 5.5, y: hy + 1.5, z: hz - 5.3, n: 12 }).esfera(2.75, '#1f8f8e', { x: hx + l * 5.95, y: hy + 1.5, z: hz - 5.9, n: 12 }).esfera(2.1, '#0d1830', { x: hx + l * 6.4, y: hy + 1.6, z: hz - 6.5, n: 12 }).esfera(0.8, '#ffffff', { x: hx + l * 7.3, y: hy + 2.8, z: hz - 7.7, n: 8 }).esfera(1.5, '#ff9d92', { x: hx + l * 6.1, y: hy - 2.6, z: hz - 5.2, n: 8, sy: 0.8 });
    m.tubo(Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * 2.5; return [hx + sin(a) * 6.3, hy - 4.1 + 1.5 * (i / 4 - 1) ** 2, hz - 4.2 - cos(a) * 6.2]; }), 0.34, '#2f2540', { n: 6, tramos: 16 }); m.hueso = 1;
    m.pon(new T.ConeGeometry(2.8, 13, 10).rotateX(PI / 2 - 0.12), ['#2f6fb0', '#5b93d6'], { y: 1.4, z: 42 });
    for (const l of [-1, 1]) m.pon(...manta(6, 10, (i, j) => { const u = j / 10, w = (i / 6) * 2 - 1, an = 5.6 * sin(PI * (0.16 + 0.84 * u) ** 0.8) + 0.4; return [l * (22 + u * 17), 1.6 + 1.5 * (1 - w * w) - u * 1.4, 28 + u * 10 + w * an, (i + j) % 3 ? '#3f7cc4' : '#5b93d6']; }));
    // La que rema: una aleta larga que asoma del agua, adelante, a la izquierda. Es la que levanta para contestar.
    m.hueso = 2; m.pon(...manta(6, 16, (i, j) => { const u = j / 16, w = (i / 6) * 2 - 1, an = 6.4 * sin(PI * (0.2 + 0.78 * u) ** 0.85) + 0.5; return [-28 - u * 25, 2 + 17 * u ** 1.5 + 1.2 * (1 - w * w), -22 + u * 9 + w * an, (i * 3 + j) % 4 ? '#3f7cc4' : '#6ea2e0']; })); m.hueso = 1;
    // Su arrecife: dos mesas de coral, abanicos y cocoteros.
    m.pon(...manta(5, 24, (i, j) => { const a = (j / 24) * ARO, r = [17, 16, 14.6, 10.4, 9.6, 0][i] * (1 + 0.08 * sin(a * 3)), y = [15, 20, 21, 27, 28, 28.4][i]; return [cos(a) * r + 1, y, sin(a) * r - 3, i % 2 ? '#f7b9a0' : '#d8707c']; }));
    m.pon(...manta(3, 18, (i, j) => { const a = (j / 18) * ARO, r = [7.6, 6.8, 5.2, 0][i], y = [27.6, 33, 34.4, 34.8][i]; return [cos(a) * r + 3, y, sin(a) * r - 4, i % 2 ? '#c9a5ee' : '#9a6fd6']; }));
    const az = semilla(4); for (const [a, b, y, h, c] of [[-9, 2, 20, 12, 1], [10, 4, 20, 10, -1], [3, -5, 34, 11, 0.4]]) cocotero(m, a, y, b, h, 2 * abs(c) + 1, c > 0 ? 0 : PI, az);
    for (const [a, y, b, s, c] of [[-13, 17, 8, 1, '#ff8f7a'], [13.6, 18, 8, 0.8, '#ffd15c'], [-5, 27, 5, 0.7, '#7fd6cf']]) for (let i = -2; i <= 2; i++) m.cil(0.5 * s, 0.9 * s, 7 * s, c, { x: a + i * 1.7 * s, y: y + 3 * s - abs(i) * 0.5, z: b, rz: -i * 0.16, n: 6 });
    for (const [a, y, b, c] of [[-4.6, 21, 9, '#e9b84f'], [6.4, 28.4, 4, '#ff9d8c']]) m.cil(2.4, 2.4, 3.6, '#fff1dc', { x: a, y: y + 1.6, z: b, n: 10 }).pon(new T.ConeGeometry(3.7, 3.2, 10), c, { x: a, y: y + 5, z: b });
  });
  m.hueso = 0;
  v.en({ x, y: AGUA, z, ry: VA }, () => { for (const [a, y, b] of [[-4.6, 22.6, 11.5], [6.4, 30, 6.5]]) { v.caja(1.5, 1.8, 0.4, '#ffdf9e', { x: a, y, z: b }); const c = cos(VA), s = sin(VA); ha.push([x + a * c + b * s, AGUA + y, z - a * s + b * c, 15]); } });
  // Su estela: dos rayas claras que se abren hacia quien mira.
  for (const l of [-1, 1]) m.pon(...manta(2, 14, (i, j) => { const u = j / 14, w = i - 1, a = l * (27 + u * 34) + w * mezcla(3.4, 0.6, u), b = 8 + u * 96, c = cos(VA), s = sin(VA); return [x + a * c + b * s, AGUA + 0.2, z - a * s + b * c, w ? '#8fd6d6' : '#f4fffb']; }));
}
