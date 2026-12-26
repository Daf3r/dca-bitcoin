// (664) El arco de las campanas en el mundo remendado: un arco de arenisca del desierto, gastado por el viento. Es una sola piedra: doce capas de dureza distinta, unas que aguantan y otras que se
// comen, con vetas, grietas y las chorreras oscuras que deja la lluvia. Una grieta la baja entera por la izquierda, y el hilo de luz la cierra. Las cuatro campanas y la gente van donde siempre.
import * as T from 'three';
import { roca } from '../camino.js';
import { TOMA } from '../gestos.js';
import { mate, RUIDO } from '../materiales.js';
import { banderines, luces, ovalo } from '../obra-orilla.js';
import { P } from '../plantas.js';
import { fbm, paso } from '../util.js';
import { biznaga, cacto } from './arboles-orilla.js';
import { hebra, ORO, puntadas } from './hilo-suelto.js';

const { abs, cos, max, min, PI, sin, sqrt } = Math, CB = new T.Color();
/** Las capas, de abajo arriba: su grueso, cuánto sale o se mete (en metros) y su color. */
const CAPAS = [[1.7, 0.16, '#c06a3a'], [0.45, -0.2, '#efc28a'], [1.5, 0.08, '#d98c50'], [0.3, -0.24, '#a5552d'], [1.95, 0.14, '#e4a662'], [0.5, -0.18, '#c6703c'], [1.9, 0.08, '#db9150'], [0.4, -0.2, '#f1cb98'], [1.5, 0.15, '#cc7a46'], [0.35, -0.22, '#a5552d'], [1.15, 0.05, '#e2a05c'], [0.75, 0.12, '#cf8650']];
const ALTO = CAPAS.reduce((s, [g]) => s + g, 0), LUZ = CAPAS.slice(0, 8).reduce((s, [g]) => s + g, 0); // hasta dónde sube, y a qué alto se cierra el vano
/** El contorno: por fuera baja como una mesa, más ancha al pie; por dentro, el vano. `l`: el lado. */
const fuera = (h, l) => { const t = h / ALTO; return 8.1 - 1.5 * t - 21.6 * max(0, t - 0.62) ** 2 + 0.4 * sin(t * 17 + l * 1.1) + 0.7 * Math.exp(-h / 0.7); };
const dentro = (h, l) => { const k = h / LUZ; return k >= 1 ? 0 : 5.0 * sqrt(max(0, 1 - k ** 2.6)) + 0.16 * sin(h * 2.1 + l) * paso(1, 0.86, k); };
/** Media anchura de la piedra hacia la cámara. */
const fondo = (h) => (3.9 - 1.1 * (h / ALTO) + 0.26 * sin(h * 2.6) + 0.8 * Math.exp(-h / 0.7)) / 2;
/** Las filas de la malla: [alto, cuánto sale, color]. En cada capa el canto va redondo, y donde el vano se cierra van más juntas. */
const FILAS = (() => {
  const l = []; let h = 0;
  CAPAS.forEach(([g, s, c], i) => {
    const antes = CAPAS[i - 1]?.[1] ?? s, sigue = CAPAS[i + 1]?.[1] ?? s, canto = min(0.13, g * 0.28), n = max(1, Math.round((g - canto * 2) / 0.42));
    l.push([h + 0.015, (s + min(s, antes)) / 2 - (antes < s ? 0.05 : 0), c]);
    for (let k = 0; k <= n; k++) l.push([h + canto + ((g - 2 * canto) * k) / n, s + 0.05 * sin((k / n) * PI), c]);
    l.push([h + g - 0.015, (s + min(s, sigue)) / 2 - (sigue < s ? 0.05 : 0), c]); h += g;
  });
  for (const a of [0.2, 0.12, 0.05]) l.push([LUZ - a, CAPAS[7][1] * 0.8, CAPAS[7][2]]);
  return l.sort((a, b) => a[0] - b[0]);
})();
const bulto = (x, h, z) => (fbm(x * 0.5 + z * 0.23 + 40, h * 0.55 + z * 0.17 + 9) - 0.47) * 0.9;
/** La cara de adelante de la piedra en `x`, a la altura `h`: donde se posa la costura. */
function cara(x, h) { const f = FILAS.reduce((a, b) => (abs(b[0] - h) < abs(a[0] - h) ? b : a)), z = fondo(h) + f[1]; return z + bulto(x, h, z); }
/** La costura: por dónde baja la grieta, desde el pie. */
const GRIETA = [[-6.7, 1.0], [-6.1, 2.9], [-6.45, 5.0], [-5.75, 6.9], [-5.2, 8.6], [-4.3, 10.1]];

/** La piedra entera. Cada fila es un anillo de esquinas gastadas; hasta donde se cierra el vano hay dos, uno por pata. */
function piedra() {
  const pos = [], col = [], ix = [], K = new T.Color(), R = 0.75;
  /** Un anillo de `a` a `b`, con `nf` tramos por la cara. */
  const anillo = (a, b, [h, sale, c], nf) => {
    const F = fondo(h), xc = (a + b) / 2, w = max(R * 0.55, (b - a) / 2), r = min(R, w * 0.9), de = pos.length / 3; K.set(c);
    const pon = (x, z, nx, nz) => { const q = sale + bulto(x, h, z), X = xc + x + nx * q, Z = z + nz * q; pos.push(X, h + 0.13 * sin(X * 0.45 + 0.8) + (fbm(X * 0.35, Z * 0.5 + 3) - 0.5) * 0.24, Z); K.toArray(col, col.length); };
    for (let l = 0; l < 4; l++) {
      const L = l % 2 ? F - r : w - r, n = l % 2 ? 4 : nf, [ux, uz, nx, nz] = [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0]][l], cara = l % 2 ? w : F;
      for (let i = 0; i < n; i++) { const t = (i / n) * 2 - 1; pon(ux * t * L + nx * cara, uz * t * L + nz * cara, nx, nz); }
      for (let i = 0; i < 4; i++) { const g = (i / 4) * (PI / 2), n1 = nx * cos(g) + ux * sin(g), n2 = nz * cos(g) + uz * sin(g); pon((nx + ux) * (w - r) + n1 * r, (nz + uz) * (F - r) + n2 * r, n1, n2); }
    }
    return [de, pos.length / 3 - de];
  };
  const une = (anillos) => { for (let j = 1; j < anillos.length; j++) { const [p, n] = anillos[j - 1], [q] = anillos[j]; for (let i = 0; i < n; i++) { const k = (i + 1) % n; ix.push(p + i, p + k, q + i, q + i, p + k, q + k); } } };
  const tapa = ([de, n], arriba) => { const c = pos.length / 3, m = [0, 0, 0]; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) m[k] += pos[(de + i) * 3 + k] / n; pos.push(m[0], m[1] + (arriba ? 0.18 : 0), m[2]); col.push(...col.slice(de * 3, de * 3 + 3)); for (let i = 0; i < n; i++) { const a = de + i, b = de + ((i + 1) % n); ix.push(...(arriba ? [a, b, c] : [b, a, c])); } };
  const patas = FILAS.filter(([h]) => h < LUZ), viga = FILAS.filter(([h]) => h > LUZ);
  une(patas.map((f) => anillo(-fuera(f[0], 0), -dentro(f[0], 0) + 0.02, f, 9))); une(patas.map((f) => anillo(dentro(f[0], 1) - 0.02, fuera(f[0], 1), f, 9)));
  const v = viga.map((f) => anillo(-fuera(f[0], 0), fuera(f[0], 1), f, 24)); une(v); tapa(v[0], false); tapa(v.at(-1), true);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
  return g;
}
let ARENISCA = null; const n2 = (v) => v.toFixed(2);
/** Lo fino de la piedra: las vetas, las grietas, las chorreras y el polvo claro de los rellanos. */
const arenisca = () => (ARENISCA ??= mate({}, {
  cabezaV: 'varying vec3 vPiedra;', vertice: 'vPiedra = position;',
  cabeza: `varying vec3 vPiedra; ${RUIDO}
    float aLaGrieta(vec2 p){ vec2 q[${GRIETA.length}] = vec2[${GRIETA.length}](${GRIETA.map((q) => `vec2(${q.map(n2)})`).join(', ')}); float d = 9.; for (int i = 1; i < ${GRIETA.length}; i++) { vec2 a = p - q[i - 1], b = q[i] - q[i - 1]; d = min(d, length(a - b*clamp(dot(a, b)/dot(b, b), 0., 1.))); } return d; }`,
  color: `
    vec3 pp = vPiedra; float lado = pp.x*(abs(nm.z) + .15) + pp.z*(abs(nm.x) + .1), ho = pp.y + .13*sin(pp.x*.45 + .8) + (ruido(pp.xz*.5) - .5)*.5;
    float v1 = ruido(vec2(ho*5.5, lado*.16)), v2 = ruido(vec2(ho*17., lado*.3 + 7.)), grano = ruido(vec2(lado, pp.y)*9.);
    float plano = smoothstep(.55, .92, nm.y), pared = 1. - plano;
    diffuseColor.rgb *= mix(1., .70 + .42*v1 + .22*v2, pared)*(.92 + .16*grano);
    // Vetas finas de hierro, que no van del todo parejas.
    float ve = abs(fract(ho*.86 + .35*ruido(vec2(lado*.35, ho*.4))) - .5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30,.085,.03), smoothstep(.055, .012, ve)*.55*pared*smoothstep(.25, .6, ruido(vec2(lado*.5 + 3., ho*.7))));
    // Las chorreras: lo que la lluvia deja oscuro, de arriba abajo.
    float ch = smoothstep(.56, .86, ruido(vec2(lado*1.5, pp.y*.13 + 4.))); diffuseColor.rgb *= 1. - .34*ch*pared*smoothstep(.2, .7, ruido(vec2(lado*.3 + 11., pp.y*.3)));
    // Las grietas: bajan torcidas y se acaban.
    float gr = abs(ruido(vec2(lado*.62 + 2.4*ruido(vec2(lado*.4, pp.y*.42)), pp.y*.2 + 5.)) - .5), hay = smoothstep(.46, .62, ruido(vec2(lado*.33 + 21., pp.y*.3)));
    float gt = smoothstep(.026, .006, gr)*hay*pared, gf = nm.z > .3 ? smoothstep(.24, .07, aLaGrieta(pp.xy) + (ruido(pp.xy*3.) - .5)*.16) : 0.; gt = max(gt, gf);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.085,.026,.012), gt*.85);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80,.50,.24)*(.86 + .2*grano), plano*.7);
    // Al pie, la arena que se le va cayendo.
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78,.47,.22), smoothstep(.9, .1, pp.y + .4*v1)*.55);`,
  normal: 'nm = normalize(nm + vec3(0., (v1 - .5)*.55 + (v2 - .5)*.35, 0.)*pared + vec3(grano - .5)*.10);',
}));

const MADO = '#6e4026', MAD = '#a9683a', FIERRO = '#2b3f4c', CUERDA = '#e6cf9c', MORADO = '#6d5abb', HIERRO = '#33463f';
export const arco = {
  ramal: [0, 5.2, 0], estorba: [[0, -2, 9.0], [-7, 3, 3], [7, 3, 3], [0, 4, 5], [-10.6, 2, 2.2], [10.6, 2, 2.2]], faroles: [[-15.4, 5.8], [15.4, 5.8]], arbol: [-13.2, 3.2],
  suelo: (x, z, y, H) => ovalo(x, z, 0, -1.4, 12.6, 7.8, 0.8, 1) * (H + 0.8 - y) + y,
  tinte: (c, x, z, _y, { g }) => { const d = max(abs(x) / 9.8, abs(z - 0.6) / 6); c.lerp(CB.set(g > 0.55 ? '#efc48c' : g > 0.4 ? '#e6b377' : '#dba567'), 0.92 * paso(1.06, 0.8, d + (g - 0.5) * 0.3)); },
  haz(c) {
    const { m, h, v, az, H } = c, y = H + 0.78, Z = -2.2, Y0 = y - 0.2, alto = Y0 + ALTO + 0.1;
    const p = c.extra(new T.Mesh(piedra(), arenisca())); p.position.set(0, Y0, Z); p.castShadow = p.receiveShadow = true;
    // La viga de donde cuelgan tres; la mayor va arriba, en su horca.
    m.cil(0.17, 0.17, 8.4, [MADO, MAD], { y: y + 6.9, z: Z, rz: PI / 2, n: 10 });
    const campana = (x, yy, s, g = 0) => m.en({ x, y: yy, z: Z, s, rz: g }, () => { m.bloque(1.5, 0.26, 0.4, MADO, { y: 0.12, r: 0.06 }).torno([[0, -0.12], [0.2, -0.12], [0.32, -0.26], [0.38, -0.62], [0.46, -0.98], [0.66, -1.22], [0.68, -1.34], [0.58, -1.34], [0.4, -1.05], [0, -0.9]], ['#ff9d1f', '#ffcf5c'], { n: 30 }).torno([[0.4, -0.72], [0.44, -0.77], [0.42, -0.82]], '#8a5a14', { n: 30 }).cil(0.05, 0.05, 0.7, FIERRO, { y: -1.1, n: 7 }).esfera(0.15, FIERRO, { y: -1.46, n: 10 }); });
    campana(-2.5, y + 6.72, 1.12, 0.16); campana(0, y + 6.72, 1.12, -0.08); campana(2.5, y + 6.72, 1.12, 0.1);
    for (const s of [-1, 1]) m.bloque(0.3, 3.1, 0.34, [MADO, MAD], { x: s * 1.25, y: alto + 1.2, z: Z, rz: s * 0.1, r: 0.06 }); m.bloque(3.4, 0.32, 0.42, MAD, { y: alto + 2.72, z: Z, r: 0.07 }); campana(0, alto + 2.5, 1.36, -0.12);
    for (const [x, yy] of [[-2.5, y + 6], [0, y + 6], [2.5, y + 6], [0, alto + 1.6]]) c.hal(x, yy, Z + 1.2, 1.7);
    // El remiendo: la grieta, cerrada con hilo de luz.
    { const q = []; for (let i = 1; i < GRIETA.length; i++) for (let k = i > 1 ? 1 : 0; k <= 3; k++) { const [a, b] = GRIETA[i - 1], [d, e] = GRIETA[i], x = a + ((d - a) * k) / 3, t = b + ((e - b) * k) / 3; q.push([x, Y0 + t, Z + cara(x, t) + 0.1]); } hebra(v, q, 0.085, 64); puntadas(m, q, 0.92, 0.95, 0.085); }
    // Las dos cuerdas.
    m.tubo([[-2.5, y + 5.2, Z + 0.1], [-2.7, y + 3.4, Z + 1.5], [-2.9, y + 1.5, Z + 3.0]], 0.045, CUERDA, { n: 5, tramos: 16 }); m.tubo([[2.5, y + 5.2, Z + 0.1], [2.8, y + 3.6, Z + 1.35], [3.4, y + 2.2, Z + 2.5]], 0.045, CUERDA, { n: 5, tramos: 16 }).esfera(0.1, MORADO, { x: 3.4, y: y + 2.15, z: Z + 2.5, sy: 1.6, n: 8 });
    // El desierto de alrededor: cactos, y las piedras que se le han caído.
    for (const [x, z, s] of [[-10.4, 0.6, 1.1], [10.7, -0.2, 1.2], [-12.6, -1.8, 0.85]]) cacto(h, x, c.y(x, z), z, s, az); biznaga(h, 10.8, c.y(10.8, 2.6), 2.6, 0.9, az); biznaga(h, -11.0, c.y(-11, 4.4), 4.4, 0.8, az);
    for (const [x, z, s] of [[-9.6, 1.9, 0.8], [9.5, 1.5, 0.9], [-10.2, 3.6, 0.45], [12.4, 1.2, 0.7], [11.6, 3.6, 0.45], [-5.2, 0.9, 0.34], [5.9, 1.0, 0.4], [8.3, 2.3, 0.32]]) m.pon(roca((s * 10) | 0), ['#b9622f', '#eaad6b'], { x, y: c.y(x, z) + s * 0.3, z, s, ry: x });
    for (const s of [-1, 1]) { const a = [s * (fuera(8.3, s > 0 ? 1 : 0) - 0.1), Y0 + 8.3, Z + 0.4], b = [s * 13.6, c.y(s * 13.6, 1) + 3.7, 1]; m.cil(0.1, 0.08, 3.8, MAD, { x: b[0], y: b[1] - 1.85, z: 1, n: 9 }).esfera(0.15, ORO, { x: b[0], y: b[1], z: 1, n: 10 }); banderines(m, a, b, 0.8, 11, ['#2a8a60', '#f4e6c4', MORADO, ORO]); }
    // Los dos faroles de capucha y las luces que lo bañan de noche.
    for (const s of [-1, 1]) { m.cil(0.09, 0.07, 2.6, HIERRO, { x: s * 9.0, y: y + 0.7, z: 2.2, n: 8 }).cil(0.3, 0.03, 0.62, '#1d6b4a', { x: s * 9.0, y: y + 2.7, z: 2.2, n: 6 }); v.cil(0.15, 0.22, 0.42, '#fff3d0', { x: s * 9.0, y: y + 2.2, z: 2.2, n: 6 }); c.hal(s * 9.0, y + 2.2, 2.2, 1.7); c.lamp(s * 8.0, y + 2.8, 3.0, 7); } c.lamp(0, y + 3.0, Z + 3.0, 7.5); c.lamp(-1.6, y + 7.4, Z + 4.0, 8.5); c.lamp(1.4, alto + 1.0, Z + 3.2, 7);
    // Dos bancas de la misma piedra.
    for (const s of [-1, 1]) m.bloque(2.6, 0.42, 0.85, ['#b9622f', '#e39a58'], { x: s * 8.3, y: c.y(s * 8.3, 4.4) + 0.2, z: 4.4, ry: s * -0.08, r: 0.16 });
    // El campanero cuelga de la cuerda; otros se tapan las orejas.
    c.oso('cartero', -1.9, Z + 2.75, { y: y + 0.1, alto: 2.5, ry: -0.35, t: 1.2, guarda: true, pose: { manos: [TOMA.pregon, null] } }); c.oso('osezno', 1.15, 2.7, { alto: 1.95, ry: -0.5, guarda: true, t: 1.6, pose: { manos: [TOMA.sube, TOMA.sube] } }); c.oso('osezna', 3.15, 3.5, { alto: 1.95, ry: -0.7, t: 1.2, pose: { saluda: 1, brazo: 0 } }); c.oso('musico', -5.0, 4.9, { alto: 2.55, ry: 0.4, t: 1.7 }); c.oso('tallador', 5.4, 5.0, { alto: 2.4, ry: -0.4, t: 1.3 });
    for (const [x, z] of [[13.4, -4.4], [-13.6, -4.6]]) P.maguey(h, x, c.y(x, z), z, 1.7, az, 0); for (const [x, z] of [[-11.6, 2.6], [12.8, 3.4]]) P.maguey(h, x, c.y(x, z), z, 0.95, az, 0);
    luces(c, Array.from({ length: 9 }, (_, i) => { const a = PI * (0.1 + 0.8 * (i / 8)), x = -cos(a) * 5.3, t = sin(a) * 9.0; return [x, Y0 + t, Z + cara(x, t) + 0.12]; }), 0.16, 0.34); luces(c, [[-1.7, alto + 2.6, Z + 0.4], [1.7, alto + 2.6, Z + 0.4]], 0.16, 0.32);
  },
};
