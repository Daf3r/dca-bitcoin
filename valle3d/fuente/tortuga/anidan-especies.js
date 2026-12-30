// (845) Las cuatro tortugas que anidan en El Salvador, con lo que distingue a cada una: la forma del caparazón, sus placas, la cabeza, el color y la talla. Se arman con cuerpo-de-tortuga.js, igual que la cría. Cuándo viene cada una, en anidan-dia.js.
// Golfina: casi redonda, verde oliva, con seis placas de un lado y siete del otro. Prieta: en gota, alta y oscura, con dos placas largas en la frente. Carey: angosta, de placas que montan una sobre otra y orilla de sierra, con pico de halcón.
// Baule: sin placas; cuero negro con pecas blancas y siete quillas, y una mancha rosada en la coronilla. Es la más grande del mundo.
import { BOCAS } from './boca.js';
import { cuerpoDe } from './cuerpo-de-tortuga.js';
import { alDerecho, manta } from './pellejo.js';
import { lomoDe } from './tortugas-de-orilla.js';
import { mezcla, paso, tope } from './util.js';

const { abs, atan2, cos, max, min, PI, sin } = Math, S = 4;
/** Por un lado y por el otro: [x, z] de las de la derecha, y las mismas del otro lado. */
const dosLados = (l) => [...l, ...l.map(([x, z]) => [-x, z])];
/** Una cabeza por anillos (cabeza-forma.js), más angosta o más ancha y con el pico más largo o más corto que la de la cría. */
const cabezaCon = ({ ancha = 1, alta = 1, pico = 0, cae = 0 } = {}) => [[-0.6, -8.6, 3.0, 2.2, 2.4], [-0.3, -6.6, 4.7, 3.6, 3.6], [0.4, -3.6, 6.7, 5.4, 5.0], [0.8, -0.4, 7.4, 6.0, 5.7], [0.4, 2.5, 7.1, 5.4, 5.5], [-0.3, 4.7, 6.0, 4.1, 4.7], [-0.9, 6.4, 4.6, 2.65, 3.5], [-1.3, 7.6, 3.0, 1.7, 2.2], [-1.45, 8.12, 1.6, 0.9, 1.1], [-1.5, 8.28, 0.004, 0.004, 0.004]].map(([y, z, w, a, b]) => { const k = paso(3.6, 8.2, z); return [y - cae * k, z + pico * k, w * ancha * mezcla(1, 0.86, pico ? k : 0), a * mezcla(alta, 1, k), b]; });
const OJO = { x: 4.3, y: 1.3, z: 2.75, ry: 0.52, rx: -0.06, r: 2.45, abre: [0.92, 0.80, 0.80], punta: 1, cae: -0.05, cierra: 0.56, canto: 0.1, funde: 1.5, pliegues: 1.4, liso: true, centro: [-0.27, 0], vueltas: 34 };
const ALETAS = ({ x = 1.7, L = 5.9, W = 1.02, atras = 2.3, z = 1.75, x2 = 1.5, z2 = -2.7, L2 = 2.6, nace } = {}) => ({ frente: { hombro: [x, -0.24, z], L, W, atras, de: 3, nace }, timon: { hombro: [x2, -0.42, z2], L: L2, W: 0.82, atras: 1.5, de: 7, nace } });
/** Lo que comparten. En tierra la cabeza va baja: el cuello sale casi derecho. */
const COMUN = { S, forma: lomoDe(), quilla: 0, fino: false, rayos: 12, anillos: [[1, -0.004, 0], [0.95, 0.02, 0.2], [0.8, 0.026, 0.4], [0.45, 0.036, 0.75], [0.002, 0.041, 1]], OJO: { ...OJO, linea: '#1c2320' }, SONRISA: BOCAS.cria, nuca: [3.2, 4.8], CAB: { x: 0, y: 0.98, z: 5.0, rx: -0.03, s: 0.25 }, cuello: [[0, 0.02, 1.6], [0, 0.2, 3.0], [0, 0.55, 3.8], [0, 0.88, 4.6]], gordo: [1.45, 1.1] };

// ── La baule ── Su lomo no lleva placas: es de cuero, con siete quillas que van de la nuca a la punta de la cola.
const ANCHO_B = 0.62, ALTO_B = 0.5;
/** Medio ancho del lomo a `w` de su largo: 0, la nuca; 1, la punta. */
const mitad = (w) => ANCHO_B * max(0, sin(PI * tope(w) ** 0.62)) ** mezcla(0.55, 1.3, paso(0.35, 1, w)), largoB = (w) => mezcla(0.93, -1.08, w);
const VUELTA_B = [1, -1].flatMap((l) => { const p = Array.from({ length: 65 }, (_, i) => { const w = l > 0 ? i / 64 : 1 - i / 64; return [mitad(w) * l, largoB(w)]; }); return l > 0 ? p : p.slice(1, -1); }).map(([x, z]) => [(atan2(x, z) + PI * 2) % (PI * 2), x, z]).sort((a, b) => a[0] - b[0]);
/** La orilla en un ángulo cualquiera, para el peto. */
const bordeB = (a) => { const q = ((a % (PI * 2)) + PI * 2) % (PI * 2), n = VUELTA_B.length; let i = VUELTA_B.findIndex(([b]) => b > q); if (i < 0) i = 0; const A = VUELTA_B[(i + n - 1) % n], B = VUELTA_B[i], d = (B[0] - A[0] + PI * 2) % (PI * 2) || 1, k = ((q - A[0] + PI * 2) % (PI * 2)) / d; return [mezcla(A[1], B[1], k), mezcla(A[2], B[2], k)]; };
function lomoDeCuero(c) {
  const F = 27, C = 48, piel = [];
  const g = manta(F, C, (i, j) => {
    const w = (j / (F - 1)) ** 0.9, t = (i / C) * 2 - 1, q = t * 3, cerca = abs(q - Math.round(q)), z = largoB(w), alza = max(0, sin(PI * min(1, w * 0.86 + 0.1))) ** 0.62 * mezcla(0.12, 1, paso(1.02, 0.7, w)), filo = max(0, 1 - cerca / 0.34) ** 1.6 * (0.8 + 0.2 * sin(z * 46 + Math.round(q) * 2)) * paso(0, 0.12, w) * paso(1, 0.9, w);
    piel.push([q, z, -1]); const bajo = i === 0 || i === C; return [mitad(w) * t * (bajo ? 0.985 : 1 + 0.02 * filo), (bajo ? 0.07 : 0.115) + ALTO_B * alza * max(0, 1 - abs(t) ** 2.3) ** 0.74 + 0.036 * filo, z, '#262d38'];
  });
  const P = g[0].attributes.position.array; alDerecho(g[0], (i) => ({ x: P[i * 3], y: 0.6, z: P[i * 3 + 2] * 0.3 })); c.en({ s: S }, () => c.pon(...g, { piel: (i) => piel[i] }));
}

/** Lo que mide de largo el lomo de cada una, en metros: las tallas de verdad, a la medida de los osos. */
export const LARGO = { golfina: 0.65, prieta: 0.85, carey: 0.82, baule: 1.58 };
const AL_VALLE = 4.74;
/** A qué tamaño va cada una en el valle. */
export const tallaDe = (k) => (LARGO[k] * AL_VALLE) / (1.95 * S);

const ESPECIES = {
  golfina: {
    ...COMUN, H: 0.56, forma: lomoDe({ ancho: 0.92, largo: 0.94, borde: (a) => { const c = cos(a), s = sin(a); return [s * 0.92 * (1 + 0.05 * c) * (1 - 0.1 * max(0, -c) ** 2), c > 0 ? c * 0.9 : c * 0.99]; }, placas: [...[0.74, 0.47, 0.19, -0.1, -0.4, -0.71].map((z) => [0, z]), ...[[0.4, 0.62], [0.52, 0.37], [0.56, 0.1], [0.54, -0.17], [0.46, -0.43], [0.32, -0.67]], ...[[-0.38, 0.64], [-0.5, 0.42], [-0.56, 0.18], [-0.56, -0.06], [-0.52, -0.29], [-0.43, -0.51], [-0.3, -0.71]]] }),
    CAREY: { junta: '#8d9468', orilla: '#6d7549', medio: '#7f8756', centro: '#98a068', panza: '#f2ecc9' }, PIEL: ['#6d7a5e', '#8a9874', '#aab58f'], PANZA: '#f4edcc', HONDO: '#56634a', CREMA: '#c3c9a0', enves: '#e9e4c4', canto: ['#a7ad7c', '#eee8c6'],
    CAB: { ...COMUN.CAB, s: 0.265 }, ANILLOS: cabezaCon({ ancha: 1.04 }), pico: '#d9d6b0', rubor: ['#f0a58e', 0.55], nariz: '#5b6350', pliegue: '#d3c79a', frente: [[0.4, 0, 1.9, 1.5, 1], [-2.6, 0.3, 1.8, 1.5, 0], [-2.6, -0.3, 1.8, 1.5, 0], [3.0, 0.19, 1.0, 0.85, 0], [3.0, -0.19, 1.0, 0.85, 0]], escudos: ['#7f8c69', '#8a9774', '#66735a'], tira: ['#a9b18a', '#8f9873', '#66735a'],
    ALETAS: ALETAS({ x: 1.95, z: 1.6, x2: 1.7 }),
    pinta: {
      escama: '.62', mota: '.0014',
      piel: 'base *= mix(1., .84 + .28*ce.z, hay); base *= 1. + (.12*smoothstep(.45, .05, ce.x) - .16*smoothstep(.3, .03, ce.y))*hay; base = mix(base, mix(base, vec3(.62,.64,.44), .5), junta*hay*.7); base *= .93 + .12*ruido(vSuyo.xy*1.1 + vSuyo.z*.7) + .08*poro;',
      carey: `float a3 = ruido(e*3.4 + id*5.3), ra = ruido(di*9. + id*2.3 + k*.5), mi = length(vec2(fwidth(di.x), fwidth(di.y))), suyo = azar1(vec2(id, 7.)), on = k*(ala ? 3. : 5.2) + (ruido(di*2.1 + id*3.1) - .5)*.5, an = fract(on), pa = fwidth(on), su = smoothstep(0., .30, an)*smoothstep(1., .70, an), lej = smoothstep(.45, .12, pa)*smoothstep(.10, .26, k);
        base = mix(vec3(.170,.195,.085), vec3(.285,.300,.135), smoothstep(1., .15, k + (a3 - .5)*.3))*(.88 + .24*suyo); base *= mix(1., .82 + .22*su, lej); base *= 1. + (ra - .5)*.34*smoothstep(.12, .03, mi)*smoothstep(.15, .4, k);
        base = mix(base, vec3(.10,.15,.055), .55*smoothstep(.50, .74, ruido(vSuyo.xz*.8 + 3.))*smoothstep(.2, .8, k)); base = mix(base, vec3(.095,.110,.050), .6*smoothstep(.84, .98, k)*(ala ? 0. : 1.)); cuesta = .0024*lej*(rampa(0., .3, an) - rampa(.7, 1., an))*vec2(dFdx(on), dFdy(on));`,
    },
  },
  prieta: {
    ...COMUN, H: 0.7, forma: lomoDe({ ancho: 0.8, largo: 0.96, borde: (a) => { const c = cos(a), s = sin(a), d = max(0, -c); return [s * 0.8 * (1 + 0.13 * c) * (1 - 0.2 * d ** 1.6 - 0.07 * Math.exp(-(((d - 0.62) / 0.16) ** 2))), c > 0 ? c * 0.92 : c * 1.03]; }, placas: [...[0.74, 0.4, 0.02, -0.38, -0.74].map((z) => [0, z]), ...dosLados([[0.4, 0.56], [0.47, 0.17], [0.42, -0.24], [0.28, -0.6]])] }),
    CAREY: { junta: '#20262a', orilla: '#2a3136', medio: '#39424a', centro: '#4c4c48', panza: '#c9cfc8' }, PIEL: ['#323d47', '#465460', '#637280'], PANZA: '#cfd5d0', HONDO: '#232c35', CREMA: '#5b6974', enves: '#a9b3b6', canto: ['#4b4c4a', '#c3c9c3'],
    CAB: { ...COMUN.CAB, s: 0.222, y: 0.94, z: 4.85 }, ANILLOS: cabezaCon({ ancha: 0.95 }), pico: '#9aa29c', rubor: ['#e09a8a', 0.45], nariz: '#20272e', pliegue: '#a3aaa4', frente: [[2.9, 0.23, 2.0, 1.15, 0], [2.9, -0.23, 2.0, 1.15, 0], [0.1, 0, 1.6, 1.6, 1], [-2.7, 0.33, 1.9, 1.5, 0], [-2.7, -0.33, 1.9, 1.5, 0]], escudos: ['#3f4c57', '#4a5863', '#7f8b8f'], tira: ['#5a6873', '#7d898d', '#6c787e'],
    ALETAS: ALETAS({ x: 1.6 }),
    pinta: {
      escama: '.58', mota: '.0014',
      piel: 'base *= mix(1., .78 + .36*ce.z, hay); base *= 1. + .18*smoothstep(.45, .05, ce.x)*hay; base = mix(base, vec3(.36,.41,.42), junta*hay*.62); base *= .92 + .14*ruido(vSuyo.xy*1.1 + vSuyo.z*.7) + .08*poro;',
      carey: `float a1 = ruido(di*4.2 + id*3.7 + k*.4), a2 = ruido(di*11. + id*1.9 - k*.6), a3 = ruido(e*3.4 + id*5.3), mi = length(vec2(fwidth(di.x), fwidth(di.y))), suyo = azar1(vec2(id, 7.)), on = k*(ala ? 3. : 6.) + (ruido(di*2.1 + id*3.1) - .5)*.5, an = fract(on), pa = fwidth(on), su = smoothstep(0., .28, an)*smoothstep(1., .72, an), lej = smoothstep(.45, .12, pa)*smoothstep(.10, .26, k), ray = smoothstep(.42, .74, mix(a1, .5*a1 + .5*a2, smoothstep(.2, .05, mi)))*smoothstep(1.02, .35, k);
        base = mix(vec3(.026,.032,.040), vec3(.060,.066,.072), smoothstep(1., .2, k))*(.85 + .3*suyo); base = mix(base, vec3(.170,.092,.048)*(.75 + .5*a3), ray*.55); base *= mix(1., .80 + .26*su, lej); base = mix(base, vec3(.012,.015,.020), .7*smoothstep(.86, .99, k)*(ala ? 0. : 1.)); cuesta = .0006*lej*(rampa(0., .28, an) - rampa(.72, 1., an))*vec2(dFdx(on), dFdy(on));`,
    },
  },
  carey: {
    ...COMUN, H: 0.5, teja: 0.016, sierra: 0.13, forma: lomoDe({ ancho: 0.76, largo: 0.97, borde: (a) => { const c = cos(a), s = sin(a), d = max(0, -c); return [s * 0.76 * (1 + 0.1 * c) * (1 - 0.14 * d ** 2), c > 0 ? c * 0.93 : c * 1.04]; }, placas: [...[0.74, 0.4, 0.02, -0.38, -0.74].map((z) => [0, z]), ...dosLados([[0.38, 0.56], [0.45, 0.17], [0.41, -0.24], [0.28, -0.6]])] }),
    CAREY: { junta: '#2c150a', orilla: '#5a2f14', medio: '#a8662a', centro: '#e2a64e', panza: '#f6e3ad' }, PIEL: ['#6b3f22', '#8a5832', '#b07c48'], PANZA: '#f8e7b6', HONDO: '#4c2a16', CREMA: '#e7c98a', enves: '#f0d9a0', canto: ['#c98a40', '#f4dfa6'],
    CAB: { ...COMUN.CAB, s: 0.23, y: 0.96, z: 4.9 }, ANILLOS: cabezaCon({ ancha: 0.86, pico: 1.15, cae: 0.45 }), OJO: { ...OJO, x: 3.65, linea: '#2a160c' }, SONRISA: { ...BOCAS.cria, W: 3.3, pico: 0.42, an: 0.16 }, pico: '#e8bf74', rubor: ['#f0977e', 0.6], nariz: '#5a3018', pliegue: '#d9b06c', frente: [[3.0, 0.2, 1.25, 0.95, 0], [3.0, -0.2, 1.25, 0.95, 0], [0.4, 0, 1.8, 1.35, 1], [-2.5, 0.3, 1.8, 1.35, 0], [-2.5, -0.3, 1.8, 1.35, 0]], escudos: ['#6a3a1c', '#75431f', '#f0cf8c'], tira: ['#8a5a30', '#f0cf8c', '#e6c07a'],
    ALETAS: ALETAS({ x: 1.55 }), tiras: 7,
    pinta: {
      escama: '.70', mota: '.0012',
      // Cada escama, café, con su orilla de miel ancha.
      piel: 'base *= mix(1., .74 + .40*ce.z, hay); float mar = smoothstep(.36 + fina*.3, .10, ce.y)*(1. - smoothstep(.6, 1.3, fina)); base = mix(base, vec3(.80,.58,.27), mar*hay*.80); base *= .93 + .12*ruido(vSuyo.xy*1.1 + vSuyo.z*.7) + .08*poro;',
      // El carey de verdad: rayos de ámbar que nacen en el botón de atrás y se abren, sobre café casi negro.
      carey: `vec2 v2 = ala ? vec2(e.x, e.y + 1.1) : e + vec2(0., .35); float k2 = length(v2), mi = 0., a3 = ruido(e*3.4 + id*5.3); vec2 d2 = normalize(v2 + (vec2(ruido(e*5.3 + id), ruido(e*5.3 - id + 9.)) - .5)*.10 + 1e-4); mi = length(vec2(fwidth(d2.x), fwidth(d2.y)));
        float a1 = ruido(d2*3.6 + id*3.7 + k2*.5), a2 = mix(ruido(d2*9. + id*1.9 - k2*.8), .5, smoothstep(.08, .24, mi)), a4 = mix(ruido(d2*23. + id*4.3 + k2), .5, smoothstep(.03, .09, mi)), he = a1*.44 + a2*.36 + a4*.20, ray = smoothstep(.44, .54, he), claro = smoothstep(.55, .66, he)*smoothstep(1.2, .3, k2), gota = smoothstep(.60, .72, fbm(e*2.6 + id*1.7)*1.25)*smoothstep(.2, .5, k), suyo = azar1(vec2(id, 7.));
        base = mix(vec3(.070,.022,.012), vec3(.150,.050,.020), a3); base = mix(base, mix(vec3(.62,.250,.050), vec3(.74,.340,.070), suyo)*(.85 + .3*a2), ray*(1. - .7*gota)); base = mix(base, mix(vec3(.96,.64,.22), vec3(1.,.76,.32), suyo), claro*.9*(1. - .5*gota));
        float on = k*(ala ? 3. : 6.) + (ruido(di*2.1 + id*3.1) - .5)*.5, an = fract(on), pa = fwidth(on), su = smoothstep(0., .28, an)*smoothstep(1., .72, an), lej = smoothstep(.45, .12, pa)*smoothstep(.10, .26, k); base *= mix(1., .86 + .18*su, lej); base = mix(base, vec3(.055,.018,.010), .6*smoothstep(.88, 1., k)*(ala ? 0. : 1.)); cuesta = .0006*lej*(rampa(0., .28, an) - rampa(.72, 1., an))*vec2(dFdx(on), dFdy(on));`,
    },
  },
  baule: {
    ...COMUN, H: ALTO_B, forma: lomoDe({ ancho: ANCHO_B, largo: 1, borde: bordeB, placas: [[0, 0]] }), suLomo: lomoDeCuero, MARGEN: 1,
    CAREY: { junta: '#262d38' }, PIEL: ['#232a35', '#2f3845', '#434e5d'], PANZA: '#dfe2e4', HONDO: '#171c25', CREMA: '#2b3340', enves: '#a8b0b8', canto: ['#262d38', '#cfd4d8'],
    CAB: { ...COMUN.CAB, s: 0.262, y: 0.95, z: 4.95 }, ANILLOS: cabezaCon({ ancha: 1.02, alta: 1.04 }), pico: '#59636f', rubor: ['#e39aa0', 0.5], nariz: '#10141b', pliegue: '#8d959d', frente: [], escudos: ['#2f3845', '#2f3845', '#2f3845'], tira: ['#2f3845', '#2f3845', '#2f3845'], tiras: 0,
    gordo: [1.45, 1.2], ALETAS: ALETAS({ x: 1.3, L: 7.4, W: 1.12, atras: 2.7, x2: 1.1, z2: -2.5, L2: 2.9, nace: 0.22 }), cola: [-3.7, -0.02, 0.2],
    pinta: {
      escama: '.80', mota: '.0006',
      // Sin escamas: cuero liso y mojado, arrugas finas y pecas blancas que se juntan hacia abajo. En la coronilla, la mancha rosada que cada una lleva distinta.
      piel: `{ vec3 gS; vec2 tS = grano(vec3(vPiel.xy*1.1, 0.), vec3(0., 0., 1.), CAPA_ARRUGA, 0., gS); vec3 p1 = celda(vPiel.xy*1.7 + 2.), p2 = celda(vPiel.xy*3.3 + 9.); float pe = smoothstep(.03, -.03, p1.x - .30*smoothstep(.35, 1., p1.z)) + smoothstep(.04, -.04, p2.x - .30*smoothstep(.45, 1., p2.z))*.8, osc = smoothstep(.30, .06, base.g); base *= .90 + .16*ruido(vSuyo.xy*1.1 + vSuyo.z*.7) + .10*poro; base *= 1. + uTrama.x*tS.x*.9; base = mix(base, vec3(.62,.68,.74), min(pe, 1.)*osc*.78*smoothstep(5.6, 3.4, vCara.z*step(abs(vCara.y), 20.))); base = mix(base, vec3(.045,.055,.075), smoothstep(.62, .72, ruido(vSuyo.xz*1.9 + vSuyo.y*2.3 + 11.))*(1. - osc)*smoothstep(.62, .30, base.g)*.75);
        if (vCara.y > 2. && vCara.y < 20. && vCara.z < 3.) { float ro = length(vec2(vCara.x*.9, vCara.z + 1.2)) + 1.4*(ruido(vCara.xz*1.1) - .5); base = mix(base, vec3(.80,.36,.40), smoothstep(2.5, 1.7, ro)*.85); } hay = 0.; }`,
      // El lomo: siete quillas gastadas en el filo, surcos entre ellas y pecas en hileras.
      carey: `float q7 = abs(fract(e.x + .5) - .5), filo = smoothstep(.16, .02, q7), pe = 0.; vec3 p1 = celda(vec2(e.x*2.2, e.y*7.) + 3.), p2 = celda(vec2(e.x*4.2, e.y*13.) + 9.); pe = smoothstep(.03, -.03, p1.x - .24*smoothstep(.45, 1., p1.z)) + .8*smoothstep(.04, -.04, p2.x - .26*smoothstep(.5, 1., p2.z)); vec3 gS; vec2 tS = grano(vec3(vSuyo.xz*.9, 0.), vec3(0., 0., 1.), CAPA_ARRUGA, 0., gS);
        base = mix(vec3(.016,.021,.032), vec3(.034,.043,.060), ruido(e*vec2(2., 6.))); base *= 1. + uTrama.x*tS.x*1.1; base = mix(base, vec3(.125,.150,.190), filo*(.60 + .4*ruido(vec2(e.x, e.y*19.)))); base = mix(base, vec3(.60,.66,.73), min(pe, 1.)*(1. - .6*filo)*.62); base *= mix(.55, 1., smoothstep(.5, .22, q7)); cuesta = uTrama.y*.004*vec2(dot(gS.xy, dFdx(vSuyo.xz)), dot(gS.xy, dFdy(vSuyo.xz)));`,
    },
  },
};
/** Arma una: su cuerpo y lo que hace falta para pintarla y moverla (piel-de-tortuga.js). */
export function especie(k) { const E = ESPECIES[k]; return { ...cuerpoDe(E), pinta: E.pinta, gira: [0, 0.35, 3.4] }; }
