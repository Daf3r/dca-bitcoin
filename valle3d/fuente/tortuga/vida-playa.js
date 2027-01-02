// (830) La vida de la playa de adelante: un nido marcado del que salen tortuguitas y bajan al mar, cangrejos que corren de lado entre sus hoyos, un castillo de arena y una sombrilla. Todo queda donde no
// pasa nadie: los vecinos y los cinco andan más arriba. Sale del reloj de esta hora y cada ciclo cabe entero en ella, así que todos los aparatos ven lo mismo. Lo pide pueblo.js.
import * as T from 'three';
import { tortugaDeArena } from './costa.js';
import { lineaDeMarea } from './linea-de-marea.js';
import { alBorde } from './maqueta-corte.js';
import { nido } from './marea.js';
import { mate, U } from './materiales.js';
import { MAR, estrella, manta, valva } from './piezas-mar.js';
import { aletaDeTortuguita, tortuguita } from './tortuguita.js';
import { hoyuelo, huella, otraOrilla, playaDeAbajo } from './playa-abajo.js';
import { NIDO, petateLargo, POZA, poza, troncoDeMar } from './pozas.js';
import { AGUA, altura, costa } from './terreno.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { PI, sin, cos, abs, atan2, hypot, floor, max } = Math, ARO = PI * 2, ARENA = ['#e4c58d', '#cfa568', '#f0d8a4'];
const CADA = 120, VEL = 0.36;
/** El paso de una tortuguita, en metros: lo que avanza con dos remadas. Es lo que barre la punta de la aleta, así que apoyada no resbala. */
export const REMA = 0.46, PASO_T = 4 * 0.42 * sin(REMA);

/** La arena que se ve, no la de la fórmula: su malla va por caras de uno a tres metros. La da el terreno ya hecho (borde-del-prado.js). */
let suelo = null;
export const piso = (x, z) => { const y = suelo?.(x, z) ?? altura(x, z); return Number.isFinite(y) ? y : altura(x, z); };
/** Un camino por cuatro puntos: `en(d)`, a los `d` metros, da [x, z, hacia dónde]. */
function camino(P) {
  const c = new T.CatmullRomCurve3(P.map(([x, z]) => new T.Vector3(x, 0, z))), L = c.getLength(), p = new T.Vector3(), t = new T.Vector3();
  return { L, en: (d) => { const u = tope(d / L); c.getPointAt(u, p); c.getTangentAt(u, t); return [p.x, p.z, atan2(t.x, t.z)]; } };
}
/** Seis hermanas: cada una por su lado, con su hora de salir. Bajan juntas entre los dos manchones de bejuco y luego se abren. */
const SALEN = [0, 7, 13.5, 20, 27.5, 35].map((sale, i) => {
  const k = i - 2.5, x = -40.7 + k * 0.42, X = -39.4 + k * 1.75 + (i % 2) * 0.5, Z = costa(X) + 4.2;
  return { sale, i, ...camino([[NIDO[0] + k * 0.16, NIDO[1] + 0.35], [mezcla(NIDO[0], x, 0.62) + k * 0.12, 121.6], [x, 124.6], [mezcla(x, X, 0.5) + (i % 2 ? 0.45 : -0.45), mezcla(124.6, Z, 0.36)], [mezcla(x, X, 0.9), mezcla(124.6, Z, 0.68)], [X, Z]]) };
});
/** Cuánto lleva andado a los `t` segundos de salir: camina, toma aire un momento y sigue, sin tirones. */
const andado = (L, t) => { const n = floor(L / 3.4), T1 = L / VEL, u = tope(t / T1); return L * (u - (0.86 * sin(ARO * n * u)) / (ARO * n)); };

/** El cangrejo, con cada pata y cada pinza en su hueso para moverlas: 1 a 6, las patas; 7 y 8, las pinzas. Anda de lado. */
function cangrejoVivo() {
  const m = new Modelo(), C = '#ee5a3c', C2 = '#ff8f6b';
  m.detalle = 0.8;
  m.esfera(1, (_x, y) => (y > 0.1 ? C2 : C), { y: 0.36, sx: 0.5, sy: 0.27, sz: 0.36, n: 14 });
  m.tubo([[-0.09, 0.37, 0.345], [0, 0.32, 0.36], [0.09, 0.37, 0.345]], 0.018, MAR.tinta, { n: 4, tramos: 4 });
  for (const l of [-1, 1]) {
    m.cil(0.028, 0.034, 0.24, C, { x: 0.15 * l, y: 0.68, z: 0.2, n: 5 }).esfera(0.095, '#ffffff', { x: 0.15 * l, y: 0.83, z: 0.21, n: 9 }).esfera(0.05, MAR.tinta, { x: 0.15 * l, y: 0.84, z: 0.285, n: 7 });
    for (let i = 0; i < 3; i++) { m.hueso = 1 + i + (l > 0 ? 0 : 3); m.tubo([[0.34 * l, 0.32, 0.14 - i * 0.18], [0.66 * l, 0.45, 0.2 - i * 0.24], [0.84 * l, 0.01, 0.24 - i * 0.29]], (t) => 0.055 - 0.025 * t, C, { n: 5, tramos: 5 }); }
    m.hueso = l > 0 ? 7 : 8;
    const k = l > 0 ? 1.25 : 0.95; m.tubo([[0.36 * l, 0.36, 0.22], [0.62 * l, 0.4, 0.4], [0.62 * l, 0.56, 0.46]], 0.07, C, { n: 6, tramos: 5 });
    m.en({ x: 0.62 * l, y: 0.56, z: 0.47, s: k, rz: -0.25 * l }, () => { m.esfera(1, C2, { y: 0.09, sx: 0.15, sy: 0.17, sz: 0.1, n: 9 }); for (const q of [-1, 1]) m.tubo([[0.08 * q, 0.16, 0], [0.13 * q, 0.3, 0], [0.03 * q, 0.41, 0]], (t) => 0.062 - 0.045 * t, C, { n: 5, tramos: 4 }); });
    m.hueso = 0;
  }
  return m.geometria();
}
/** De un hoyo a otro: [desde, hasta, tamaño, cuándo empieza]. Va, se queda un rato, y vuelve. */
const CORREN = [
  [[-52.6, 126.2], [-47.9, 127.6], 1, 3], [[-35.6, 128.6], [-31.6, 127.4], 0.82, 14], [[47.3, 130.4], [50.2, 129.2], 0.95, 24],
];
const VUELTA = 40, PASO_C = 0.5;
/** Dónde va: `d`, de 0 a 1 de hoyo a hoyo; `alza`, lo que levanta las pinzas mientras está quieto. */
function corre(t) {
  const ida = paso(4, 8.4, t), vuelve = paso(22, 26.6, t), quieto = (a, b) => paso(a, a + 1.2, t) * paso(b, b - 1.2, t);
  return { d: ida - vuelve, alza: max(quieto(10, 13.6), 0.8 * quieto(16.4, 19), quieto(29, 33.4)) };
}

/** Un objeto que se pone al día solo cuando lo van a dibujar: no hace falta avisarle a la escena. */
const alVerse = (o, pon) => { let quiere = true, visto = -1, mesa = 0; Object.defineProperty(o, 'visible', { get: () => { if (quiere && (U.uReloj.value !== visto || U.uMesa.value !== mesa)) { visto = U.uReloj.value; mesa = U.uMesa.value; pon(visto); } return quiere; }, set: (v) => { quiere = v; } }); return o; };
const deTantos = (g, m, n, x, z, r) => { const o = new T.InstancedMesh(g, m, n); o.castShadow = o.receiveShadow = true; o.boundingSphere = new T.Sphere(new T.Vector3(x, 0.5, z), r); g.setAttribute('va', new T.InstancedBufferAttribute(new Float32Array(n * 4), 4)); return o; };

/** La remada de una aleta en la parte `u` de su paso: [cuánto gira, cuánto se alza]. Apoyada, va hacia atrás lo mismo que ella avanza. */
export const remada = (u) => { const w = ((u % 1) + 1) % 1, aire = w > 0.5; return [aire ? mezcla(-REMA, REMA, paso(0.5, 1, w)) : mezcla(REMA, -REMA, w * 2), aire ? 0.55 * sin((w - 0.5) * ARO) : 0]; };
/** `n` tortuguitas en una sola malla, con sus aletas en `va` (remada de cada diagonal). Las usan estas y las de la luna llena (bajan-crias.js). */
export function hermanitas(n, x, z, r, brillo = '') {
  const m = new Modelo();
  tortuguita(m, { fina: false, aletas: false });
  // Las cuatro aletas, cada una en su hueso: adelante 1 y 2, atrás 3 y 4.
  for (const l of [-1, 1]) {
    m.hueso = l < 0 ? 1 : 2; m.en({ x: l * 0.28, y: 0.14, z: 0.2 }, () => aletaDeTortuguita(m, l, 0.6));
    m.hueso = l < 0 ? 3 : 4; m.en({ x: l * 0.24, y: 0.12, z: -0.27, ry: l * 0.75, s: 0.62 }, () => aletaDeTortuguita(m, l, 0.6));
  }
  return deTantos(m.geometria(), mate({}, {
    brillo,
    cabezaV: 'attribute float hueso; attribute vec4 va;',
    // `va`: cuánto gira y cuánto alza cada diagonal. Apoyada, la aleta va hacia atrás lo mismo que ella avanza; en el aire, vuelve.
    vertice: 'if (hueso > .5) { float iz = mod(hueso, 2.) > .5 ? -1. : 1., atras = hueso > 2.5 ? 1. : 0.; bool A = iz*(1. - 2.*atras) < 0.; vec2 g = (A ? va.xy : va.zw)*vec2(1. - .35*atras, 1. - .5*atras); vec3 P = vec3(.26*iz, .13, mix(.2, -.32, atras)), p = transformed - P; float a = g.x*iz, b = g.y*iz; p.xy = mat2(cos(b), sin(b), -sin(b), cos(b))*p.xy; p.xz = mat2(cos(a), sin(a), -sin(a), cos(a))*p.xz; transformed = P + p; }',
  }), n, x, z, r);
}
function tortuguitas() {
  const q = new T.Object3D(), N = SALEN.length, o = hermanitas(N, -40, 133, 16), va = o.geometry.attributes.va;
  return alVerse(o, (r) => {
    for (const { sale, i, L, en } of SALEN) {
      const t = (((r + 45 - sale) % CADA) + CADA) % CADA, d = andado(L, t - 2.2), nace = paso(0, 2, t), [x, z, ry] = en(d), y = piso(x, z), flota = paso(AGUA + 0.02, AGUA - 0.3, y), hunde = paso(L - 0.9, L, d);
      const f = d / PASO_T + i * 0.37 + (nace < 1 ? t * 1.4 : 0) + flota * r * 0.8;
      va.setXYZW(i, ...remada(f), ...remada(f + 0.5));
      if (hunde >= 1 || t > CADA - 0.1) { q.scale.setScalar(0); q.position.set(x, -3, z); } else { q.scale.setScalar((0.92 + (i % 3) * 0.06) * (U.uMesa.value > 0.5 ? paso(0.5, 1.6, alBorde(x, z)) : 1)); q.position.set(x, mezcla(y, max(y, AGUA - 0.1), flota) - 0.5 * (1 - nace) - 0.8 * hunde, z); }
      const cuesta = (piso(x + sin(ry) * 0.3, z + cos(ry) * 0.3) - piso(x - sin(ry) * 0.3, z - cos(ry) * 0.3)) / 0.6;
      q.rotation.set((1 - flota) * -Math.atan(cuesta) - 0.5 * (1 - nace) + 0.25 * hunde, ry + 0.05 * sin(f * ARO), 0.05 * cos(f * ARO), 'YXZ'); q.updateMatrix(); o.setMatrixAt(i, q.matrix);
    }
    o.instanceMatrix.needsUpdate = va.needsUpdate = true;
  });
}
/** `n` cangrejos en una sola malla; `va`: lo de cada uno. */
const tantosCangrejos = (n, x, z, r) => deTantos(cangrejoVivo(), mate({}, {
    cabezaV: 'attribute float hueso; attribute vec4 va;',
    // `va`: por dónde va el paso, cuánto anda, y las pinzas. El pie apoyado se queda en su lugar mientras el cuerpo pasa por encima.
    vertice: `if (hueso > .5 && hueso < 6.5) { float w = fract(va.x + (mod(hueso, 2.) > .5 ? 0. : .5)), pie = smoothstep(.42, .02, transformed.y)*smoothstep(.34, .8, abs(transformed.x)), x = w > .5 ? mix(-1., 1., smoothstep(.5, 1., w)) : 1. - 4.*w; transformed.x += x*${(PASO_C / 4).toFixed(3)}*pie*va.y; transformed.y += (w > .5 ? sin((w - .5)*6.2832) : 0.)*.14*pie*va.y; }
    else if (hueso > 6.5) { float l = hueso < 7.5 ? 1. : -1., k = hueso < 7.5 ? va.z : va.w, pin = smoothstep(.34, .62, transformed.y); transformed.y += .3*k*pin; transformed.x -= .10*l*k*pin; }`,
  }), n, x, z, r);
/** (832) El de la poza de los hermanos: `pon({ p, ry, va, anda, pinzas: [cuánto las alza, segundo] })`, o nada si está metido en el agua. */
export function unCangrejo(s = 0.68) {
  const q = new T.Object3D(), o = tantosCangrejos(1, 20, 99, 6), va = o.geometry.attributes.va;
  o.visible = false;
  return { malla: o, pon(c) {
    o.visible = Boolean(c);
    if (!c) return;
    const n = 0.5 + 0.5 * sin(c.pinzas[1] * 6);
    va.setXYZW(0, c.va / (PASO_C * s), c.anda, c.pinzas[0] * (0.55 + 0.45 * n), c.pinzas[0] * (1 - 0.6 * n)); va.needsUpdate = true;
    q.position.set(...c.p); q.rotation.set(0, c.ry, 0); q.scale.setScalar(s); q.updateMatrix(); o.setMatrixAt(0, q.matrix); o.instanceMatrix.needsUpdate = true;
  } };
}
function cangrejos() {
  const q = new T.Object3D(), o = tantosCangrejos(CORREN.length, 0, 127, 60), va = o.geometry.attributes.va;
  return alVerse(o, (r) => {
    CORREN.forEach(([[ax, az], [bx, bz], s, de], i) => {
      const t = (r + de) % VUELTA, { d, alza } = corre(t), L = hypot(bx - ax, bz - az), x = mezcla(ax, bx, d), z = mezcla(az, bz, d), v = abs(corre(t + 0.05).d - corre(t - 0.05).d) * L * 10;
      const anda = paso(0.02, 0.35, v), saluda = 0.5 + 0.5 * sin(t * 3.4);
      va.setXYZW(i, (d * L) / (PASO_C * s), anda, alza * (0.5 + 0.5 * saluda), alza * (1 - 0.7 * saluda));
      // Corre de lado: el costado va hacia donde corre, y siempre de cara a quien mira.
      q.position.set(x, piso(x, z) + 0.02 + 0.03 * anda * abs(sin(((d * L) / (PASO_C * s)) * ARO)) - 0.02 * alza, z); q.rotation.set(0, -atan2(bz - az, bx - ax), 0); q.scale.setScalar(s); q.updateMatrix(); o.setMatrixAt(i, q.matrix);
    });
    o.instanceMatrix.needsUpdate = va.needsUpdate = true;
  });
}

// ── Lo que no se mueve ──
/** Una torre de balde: el molde ancho abajo, sus dos aros y las almenas. */
function torre(m, r, h) {
  m.torno([[0, h], [r * 0.7, h], [r * 0.76, h - 0.05], [r * 0.8, h * 0.72], [r * 0.87, h * 0.7], [r * 0.9, h * 0.3], [r * 0.97, h * 0.28], [r, 0], [r * 1.2, -0.08]].reverse(), (_x, y, _z, i) => (y > h * 0.96 ? ARENA[2] : ARENA[i % 5 ? 0 : 1]), { n: 14 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * ARO; m.bloque(r * 0.34, 0.12, r * 0.26, ARENA[2], { x: sin(a) * r * 0.58, y: h + 0.05, z: cos(a) * r * 0.58, ry: a, r: 0.03 }); }
}
/** El castillo: cuatro torres, la del centro con su bandera, los muros con almenas de concha, el foso, el balde y la pala. Mide 3 m de ancho. */
export function castillo(m) {
  m.pon(...manta(4, 34, (i, j) => { const a = (j / 34) * ARO, r = [1.02, 1.2, 1.42, 1.62, 1.86][i] * (1 + 0.04 * sin(a * 5)); return [sin(a) * r * 1.05, [0.07, -0.02, 0.0, 0.13, -0.05][i], cos(a) * r * 0.92, i === 1 || i === 2 ? '#b98d58' : ARENA[i === 3 ? 2 : 0]]; }, true));
  const T4 = [[-0.72, 0.52], [0.72, 0.52], [0.72, -0.5], [-0.72, -0.5]];
  for (const [i, [x, z]] of T4.entries()) {
    m.en({ x, z }, () => torre(m, 0.34, 0.72 + (i > 1 ? 0.1 : 0)));
    const [a, b] = T4[(i + 1) % 4], L = hypot(a - x, b - z); m.en({ x: (x + a) / 2, z: (z + b) / 2, ry: -atan2(b - z, a - x) }, () => { m.bloque(L, 0.44, 0.24, ARENA[0], { y: 0.2, r: 0.05 }); for (let k = -1; k <= 1; k++) m.bloque(0.16, 0.12, 0.2, ARENA[2], { x: k * 0.24, y: 0.46, r: 0.03 }); });
  }
  m.en({ z: -0.02 }, () => { torre(m, 0.46, 1.28); m.cil(0.018, 0.022, 0.9, MAR.tronco3, { y: 1.68, n: 5 }).pon(...manta(3, 5, (i, j) => [j * 0.11, 2.08 - (i / 3 - 0.5) * 0.34 * (1 - j / 5.4) + 0.03 * sin(j * 1.3), 0.05 * sin(j * 1.5), MAR.coral])).pon(...manta(3, 5, (i, j) => [j * 0.11, 2.08 - (i / 3 - 0.5) * 0.34 * (1 - j / 5.4) + 0.03 * sin(j * 1.3), 0.05 * sin(j * 1.5) - 0.012, MAR.coral2], true)); });
  // La puerta es una concha; en los muros, caracolitos; y la estrella, junto al foso.
  m.en({ y: 0.03, z: 0.68, rx: -0.1 }, () => valva(m, { alto: 0.36, ancho: 1.15, rayos: 7, hondo: 0.12, C: [MAR.rosa2, MAR.cal, MAR.cal, MAR.rosa], n: 2, filas: 4 }));
  for (const [x, z] of [[-0.46, 0.68], [0.46, 0.68]]) m.esfera(0.075, MAR.poza, { x, y: 0.26, z, n: 7 });
  m.en({ x: -1.5, y: 0.1, z: 0.92, ry: 0.4 }, () => estrella(m, 0.34));
  // El balde, de lado con su asa, y la palita clavada.
  m.en({ x: 1.92, y: 0.3, z: 0.75, rz: PI / 2 - 0.12, ry: 0.5 }, () => { m.torno([[0, -0.3], [0.24, -0.3], [0.33, 0.24], [0.37, 0.26], [0.36, 0.3], [0.31, 0.28], [0.22, -0.22], [0, -0.22]], (_x, y) => (y > 0.22 ? MAR.cal : MAR.poza), { n: 16 }).tubo([[0.34, 0.24, 0], [0.3, 0.42, 0.2], [0, 0.5, 0.3], [-0.3, 0.42, 0.2], [-0.34, 0.24, 0]], 0.02, MAR.cal, { n: 5, tramos: 10 }); });
  m.en({ x: 1.5, y: 0.34, z: -0.35, rx: -0.16, rz: -0.14 }, () => { m.cil(0.03, 0.03, 0.62, MAR.miel, { y: 0.2, n: 6 }).bloque(0.22, 0.05, 0.05, MAR.miel, { y: 0.52, r: 0.02 }).bloque(0.25, 0.34, 0.035, MAR.coral, { y: -0.2, r: 0.015 }); });
}
/** La sombrilla de gajos, un poco vencida hacia el sol, con su toalla y un coco con pajilla. */
export function sombrilla(m) {
  m.en({ rz: -0.13, rx: 0.1 }, () => {
    m.cil(0.045, 0.05, 3.1, MAR.tronco3, { y: 1.45, n: 8 });
    // Ocho gajos con caída entre varilla y varilla, por arriba y por abajo, y su fleco.
    const G = 8, k = 4, copa = (abajo) => manta(4, G * k, (i, j) => { const u = i / 4, a = (j / (G * k)) * ARO, onda = abs(sin((j / k) * PI)), r = 1.95 * sin(u * 1.18) / sin(1.18) * (1 - 0.05 * onda * u); return [sin(a) * r, 3 - 0.98 * (1 - cos(u * 1.18)) - 0.09 * onda * u * u - (abajo ? 0.03 : 0), cos(a) * r, floor(j / k - 1e-6) % 2 ? (abajo ? '#e3cfae' : MAR.cal) : (abajo ? '#c95a4a' : MAR.coral)]; }, !abajo);
    m.pon(...copa(false)).pon(...copa(true));
    m.pon(...manta(1, G * k, (i, j) => { const a = (j / (G * k)) * ARO, onda = abs(sin((j / k) * PI)), r = 1.95 * (1 - 0.05 * onda) + 0.01; return [sin(a) * r, 2.395 - 0.09 * onda - i * (0.12 + 0.09 * onda), cos(a) * r, floor(j / k - 1e-6) % 2 ? MAR.coral : MAR.cal]; }, true));
    m.esfera(0.09, MAR.miel, { y: 3.06, n: 8 });
  });
  m.esfera(0.42, ARENA[0], { y: -0.02, sy: 0.34, n: 10 });
  // La toalla, estirada en la arena, con sus rayas y una esquina doblada.
  m.en({ x: -1.75, y: 0.05, z: 1.0, ry: 0.34 }, () => m.pon(...manta(12, 6, (i, j) => { const u = i / 12 - 0.5, v = j / 6 - 0.5; return [v * 1.15, 0.03 + 0.02 * sin(i * 1.1 + j) + (i > 11 && j > 5 ? 0.1 : 0), u * 2.5, i < 1 || i > 11 ? MAR.cal : ['#3f9fc4', '#fff3e0', '#3f9fc4', '#8fd3dc'][i % 4]]; }, false)));
  m.en({ x: -0.62, y: 0.2, z: 0.95 }, () => { m.esfera(0.27, (_x, y) => (y > 0.17 ? '#fff6e6' : '#7fae4c'), { sy: 1.05, n: 12 }).cil(0.018, 0.018, 0.5, MAR.coral, { x: 0.06, y: 0.38, rz: -0.24, n: 5 }); m.en({ x: -0.12, y: 0.27, rx: -0.3 }, () => m.torno([[0, 0.02], [0.13, 0], [0.14, 0.02], [0, 0.05]], MAR.miel, { n: 9 })); });
}
/** El hoyo de un cangrejo: su boca oscura y las bolitas de arena que va sacando. */
function hoyo(m, az) {
  m.pon(...manta(3, 14, (i, j) => { const a = (j / 14) * ARO, r = [0.03, 0.2, 0.3, 0.52][i]; return [sin(a) * r, [0.03, 0.045, 0.13, -0.05][i], cos(a) * r, i < 2 ? '#7d5a38' : ARENA[i === 2 ? 2 : 0]]; }));
  for (let i = 0; i < 9; i++) { const a = az() * ARO, r = 0.55 + az() * 0.45; m.esfera(0.05 + az() * 0.03, ARENA[1], { x: sin(a) * r, y: 0.03, z: cos(a) * r, n: 5, m: 4 }); }
}
/** Un modelo que solo toma lo que se planta donde diga `si(x, z)`. */
function plantaSi(m, si) { const en = m.en.bind(m); let hondo = 0; m.en = (o, f) => { if (hondo || si(o.x ?? 0, o.z ?? 0)) { hondo++; en(o, f); hondo--; } return m; }; return m; }
/** Lo que cae más allá del borde de la maqueta va aparte: sobre la mesa se guarda, que si no quedaría en la madera. */
const enLaTabla = (x, z) => alBorde(x, z) > 2.6;
function soloSinMesa(o) { let quiere = true; Object.defineProperty(o, 'visible', { get: () => quiere && U.uMesa.value < 0.5, set: (v) => { quiere = v; } }); return o; }
/** Lo de siempre: el nido, las huellas de las que ya bajaron, los hoyos, el castillo y la sombrilla. */
function quieto(dentro) {
  const m = plantaSi(new Modelo(), (x, z) => enLaTabla(x, z) === dentro), az = semilla(830), en = (x, z, o, f) => m.en({ x, z, ...o, y: piso(x, z) + (o.y ?? 0) }, f);
  en(NIDO[0], NIDO[1] - 0.55, { s: 1.15 }, () => nido(m));
  // Dos hileras de comas a cada lado del surco: así dejan la arena.
  for (const { L, en: por, i } of SALEN) if (i % 2 === 0) for (let d = 1.3; d < L; d += PASO_T / 2) { const [x, z, ry] = por(d); if (piso(x, z) < AGUA + 0.25) break; const l = Math.round(d / (PASO_T / 2)) % 2 ? 1 : -1; en(x + cos(ry) * 0.34 * l, z - sin(ry) * 0.34 * l, { y: 0.035, ry: ry + 0.7 * l }, () => hoyuelo(m, 0.17, 0.062, { coma: 0.32 * l })); }
  for (const [a, b, s] of CORREN) { const [ux, uz] = [(a[0] - b[0]) / hypot(a[0] - b[0], a[1] - b[1]), (a[1] - b[1]) / hypot(a[0] - b[0], a[1] - b[1])]; en(a[0] + ux * 1.35 * s, a[1] + uz * 1.35 * s, { s }, () => hoyo(m, az)); en(b[0] - ux * 1.35 * s, b[1] - uz * 1.35 * s, { s: s * 0.9 }, () => hoyo(m, az)); }
  // (835) Por donde llegan los tres a verlas: sus pasos, de la orilla de la plaza hasta el petate.
  { const c = new T.CatmullRomCurve3([[-27.6, 116.6], [-31.4, 116.3], [-35, 116.8], [-38.4, 116.2], [-40.2, 115.4]].map(([x, z]) => new T.Vector3(x, 0, z))), N = Math.round(c.getLength() / 0.92); for (let i = 0; i <= N; i++) { const p = c.getPointAt(i / N), d = c.getTangentAt(i / N), l = i % 2 ? 1 : -1; en(p.x + d.z * 0.34 * l, p.z - d.x * 0.34 * l, { y: 0.035, ry: Math.atan2(d.x, d.z) }, () => huella(m, i % 5 === 3 ? 0.62 : 0.86)); } }
  en(-55.4, 122.8, { ry: 0.25, s: 1.05 }, () => castillo(m));
  en(53.6, 126.6, { ry: -0.12 }, () => sombrilla(m));
  // La tortuga de arena, y lo que hay más abajo y en la orilla.
  en(-33.8, 118.8, { y: -0.02, ry: 0.3, s: 0.86 }, () => tortugaDeArena(m));
  if (enLaTabla(POZA.x, POZA.z) === dentro) { poza(m); troncoDeMar(m); petateLargo(m); }
  playaDeAbajo(m, piso);
  lineaDeMarea(m, piso);
  otraOrilla(m, piso, costa);
  const o = new T.Mesh(m.geometria(), mate()); o.castShadow = o.receiveShadow = true;
  return o;
}
let G = null;
/** El grupo, todavía vacío: el pueblo se arma antes que el suelo. */
export function vidaDePlaya() {
  const playa = G = new T.Group();
  // Un cierre tardío no debe soltar el suelo de la playa siguiente.
  playa.userData.suelta = () => { if (G === playa) G = suelo = null; };
  return playa;
}
/** Ya con el suelo: `alto(x, z)`, lo alto de su malla. */
export function llenaLaPlaya(alto) { if (!G || G.children.length) return; suelo = alto; G.add(quieto(true), soloSinMesa(quieto(false)), tortuguitas(), cangrejos()); }
