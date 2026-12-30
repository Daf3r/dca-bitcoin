// (861) El rincón de la puerta grande: la casa de guardia, el pilón, la hiedra de las torres, los robles, los cipreses y la ladera de la primera subida. Toma el lugar de los pinos y las
// matas que había ahí. La piedra de la muralla está en pena.js; las gradas del camino, en losas.js.
import * as T from 'three';
import { asiento } from './asiento.js';
import { LAVANDA } from './campo-plano.js';
import { piedra } from './canteria.js';
import { cipres, florecitas, hiedra, lavanda, roble } from './flora-viva.js';
import { PUERTAS, TERRAPLEN } from './forma.js';
import { AGUA, CASA, guardia, hilada, HIERRO, marco, PIEDRA } from './guardia.js';
import { verdeVivo, zacate } from './hierbas-vivas.js';
import { PROPIOS } from './lumbres.js';
import { pena } from './piedra-viva.js';
import { retira } from './retira.js';
import { PISADO } from './suelo-puerta.js';
import { camino, largos, lejosDelCamino } from './terreno.js';
import { mezcla, Modelo, semilla } from './util.js';

const { PI, cos, sin, hypot } = Math;
/** Robles, [x, z, talla]; cipreses, [x, z, alto]. */
const ROBLES = [[-18.6, 38.2, 1.12], [-14.6, 48.6, 1], [-22.4, 50.4, 0.92]];
const CIPRESES = [[-16.4, 31.4, 7.6], [-18.8, 44.2, 6.2], [-10.6, 45.4, 5.4], [-17.2, 55.2, 5.8], [-21.8, 43.4, 5.6]];
/** Las peñas de la ladera: [x, z, radio]. */
const PENAS = [[-8.6, 47.4, 0.7], [-7.5, 46.6, 0.42], [-13, 52, 0.6], [-3.4, 43.6, 0.55], [-2.5, 44.3, 0.3], [-20.6, 45.6, 0.8], [-15.6, 57.6, 0.5], [3.6, 45.4, 0.5], [4.4, 44.6, 0.28], [-12.2, 43.6, 0.45], [-5.2, 53.6, 0.5], [6.6, 41.6, 0.36]];
/** El pilón, entre la bandera y la torre. */
const PILON = { x: -4.55, z: 32.3, ry: 0.12 };
/** Los pinos, los árboles y las matas del azar que se retiran: la ladera de la izquierda y el pie de la muralla. */
const mio = (x, z) => x > -25 && x < 1.5 && z > 28.5 && z < 60 && !(z > 52 && x < -20);

/** El pilón: una losa con su caño, la pila de piedra y el agua que cae. */
function pilon(m, y, az) {
  m.en({ ...PILON, y }, () => {
    for (let i = 0; i < 5; i++) hilada(m, [-0.8, -0.5], [0.8, -0.5], -0.3 + i * 0.44, 0.44, 0.42, az);
    m.hueso = PIEDRA;
    m.pon(piedra(2, 0.2, 0.62, 0.05, true), '#d6c9a8', { y: 1.98, z: -0.5 }).pon(new T.CylinderGeometry(0.62, 0.62, 0.34, 14, 1, false, -PI / 2, PI), '#c9bd9f', { y: 2.06, z: -0.5, rx: -PI / 2, ry: 0 });
    // La pila: el frente en tres caras.
    const E = [[-1.15, -0.25], [-1.15, 0.5], [-0.6, 1.05], [0.6, 1.05], [1.15, 0.5], [1.15, -0.25]];
    for (let f = 0; f < 2; f++) for (let i = 0; i < 5; i++) hilada(m, E[i], E[i + 1], -0.32 + f * 0.42, 0.42, 0.26, az);
    for (let i = 0; i < 5; i++) { const [a, b] = [E[i], E[i + 1]], L = hypot(b[0] - a[0], b[1] - a[1]); m.hueso = PIEDRA; m.pon(piedra(Math.round((L + 0.16) * 100) / 100, 0.12, 0.38, 0.04, true), '#d6c9a8', { x: (a[0] + b[0]) / 2, y: 0.58, z: (a[1] + b[1]) / 2, ry: -Math.atan2(b[1] - a[1], b[0] - a[0]) }); }
    m.hueso = AGUA; m.pon(new T.ShapeGeometry(new T.Shape(E.map(([a, b]) => new T.Vector2(a, -b)))), '#ffffff', { y: 0.46, rx: -PI / 2 });
    // El caño y su chorro.
    m.hueso = HIERRO; m.cil(0.07, 0.09, 0.5, '#4a4d55', { y: 1.42, z: -0.1, rx: PI / 2 - 0.18, n: 9 }).cil(0.17, 0.17, 0.06, '#3a3d44', { y: 1.46, z: -0.27, rx: PI / 2, n: 12 });
    m.hueso = AGUA + 1; m.tubo([[0, 1.38, 0.12], [0, 1.3, 0.3], [0, 1.0, 0.42], [0, 0.46, 0.5]], (t) => 0.055 + 0.03 * t, '#ffffff', { n: 7, tramos: 12, tapas: false });
    m.hueso = 0;
  });
}
/** Lo que se pinta según de qué es la pieza. `k`: su `hueso`; `u`, a lo largo de la pared. */
const PIEZAS = {
  cabezaV: 'varying float vH;', vertice: 'vH = hueso;',
  cabeza: `varying float vH;\nfloat veta(vec2 p){ return 1. - abs(2.*ruido(p + (ruido(p*.7 + 4.) - .5)*.9) - 1.); }\n`,
  color: /* glsl */ `
  bool planta = vH > 9. || vH < -9. || vH == 0.; vec3 P = vMundo; float u = dot(P.xz, normalize(vec2(-nm.z, nm.x) + 1e-4)), agua = 0., alza = 0.;
  if (!planta) {
    vec3 c = diffuseColor.rgb/(.84 + .34*smoothstep(.3, .7, ruido(P.xz*2.1 + P.y*1.7)));
    if (vH < .5) { c *= .82 + .30*ruido(P.xz*3.1 + P.y*4.3); c = mix(c, vec3(.20,.30,.10), smoothstep(.62, .80, fbm(P.xz*1.3 + P.y*.6))*.55); } // barro cocido, con su musgo
    else if (vH < 1.5) { // la cal: manchada abajo, con grietas y algún desconchado donde asoma el adobe
      float g = fbm(vec2(u*.9, P.y*.8) + 3.), s = ruido(vec2(u*9., P.y*9.)); c *= .84 + .24*g + .07*s; float bajo = smoothstep(${(CASA.y + 2.3).toFixed(1)}, ${(CASA.y + 0.9).toFixed(1)}, P.y + (g - .5)*1.6); c = mix(c, c*vec3(.66,.60,.52), bajo*.7);
      float d = fbm(vec2(u*1.1 + 7., P.y*1.3)) + (s - .5)*.05, de = smoothstep(.585, .60, d); vec2 b = vec2(u/.5 + .5*mod(floor(P.y/.2), 2.), P.y/.2); vec2 fb = abs(fract(b) - .5); vec3 ad = mix(vec3(.50,.27,.15), vec3(.66,.38,.21), azar1(floor(b)))*mix(.62, 1., smoothstep(.49, .40, max(fb.x*1.02, fb.y*1.06)));
      c = mix(c*(1. - .30*smoothstep(.565, .585, d)*(1. - de)), ad, de); c *= 1. - .30*smoothstep(.988, .998, veta(vec2(u*1.3, P.y*1.1) + 2.))*smoothstep(.52, .60, fbm(vec2(u*.5, P.y*.5) + 20.))*(1. - de); }
    else if (vH < 2.9) { // la madera, con la veta a lo largo
      vec2 q = vH < 2.4 ? vec2((P.x + P.z*.8)*7., P.y*.9) : vec2(P.y*8. + P.z*.7, u*.9); if (vH > 2.1 && vH < 2.3) q = vec2((P.x + P.z*.9)*3.4 + ruido(P.xy)*2., P.y*1.1); float v = ruido(q + fbm(q*.35)*2.), l = veta(q*vec2(.8, .5)); c *= .66 + .52*v; c *= 1. - .30*smoothstep(.90, .985, l); }
    else if (vH < 3.2) { // la piedra
      float g = fbm(P.xz*2.4 + P.y*2.1), p = ruido(P.xz*9. + P.y*8.); c *= .72 + .46*g; c *= 1. - .28*smoothstep(.70, .84, p); float mu = smoothstep(.52, .70, fbm(P.xz*.9 + P.y*.7 + 5.) + .18*max(nm.y, 0.)); c = mix(c, mix(vec3(.13,.22,.07), vec3(.33,.42,.15), p), mu*.62); alza = g*.6 + p*.4; }
    else if (vH < 4.) c *= .72 + .5*ruido(P.xz*7. + P.y*9.);
    else { // el agua del pilón y la del chorro
      vec2 q = P.xz - vec2(${(PILON.x + 0.5 * sin(PILON.ry)).toFixed(2)}, ${(PILON.z + 0.5 * cos(PILON.ry)).toFixed(2)}); float r = length(q), o = sin(r*17. - uTiempo*5.)*exp(-r*1.7), f = vH > 7.5 ? smoothstep(.30, .75, ruido(vec2(atan(q.y, q.x)*2., P.y*3. + uTiempo*4.4))) : smoothstep(.34, .12, r + (ruido(q*9. + uTiempo) - .5)*.2);
      c = mix(mix(vec3(.05,.20,.22), vec3(.16,.44,.44), smoothstep(-.2, .9, r + o*.3)), vec3(.86,.95,.97), f*.8 + .16*max(o, 0.)); agua = 1.; alza = o; }
    diffuseColor.rgb = c;
  }`,
  normal: 'if (agua > .5) nm = normalize(vec3(alza*.3, 1., alza*.2)); else if (!planta) nm = normalize(nm + (vec3(ruido(P.yz*5.), ruido(P.xz*5.), ruido(P.xy*5.)) - .5)*(vH > 2.9 && vH < 3.2 ? .62 : .26)); else ',
  brillo: `if (agua > .5) { vec3 v = normalize(vMundo - cameraPosition), r = reflect(v, nm); outgoingLight = mix(outgoingLight, uNiebla*1.05, .10 + .5*pow(1. - abs(dot(v, nm)), 3.)) + vec3(1.,.95,.8)*pow(max(dot(r, normalize(vec3(.4,.8,.3))), 0.), 40.)*.5*(1. - uNoche); }
  else if (!planta && vH > 3.3 && vH < 4.) { vec3 v = normalize(vMundo - cameraPosition); outgoingLight += uNiebla*(.05 + .35*pow(1. - abs(dot(v, nm)), 3.)); }`,
};

export function rincon({ piso, veg }) {
  const surcos = [], m = new Modelo(), az = semilla(861), en = (x, z) => { const y = piso(x, z); return Number.isFinite(y) ? y : 12.4; };
  retira(veg, (o, x, z) => !o.userData.raizCorta && mio(x, z));
  guardia(m, az);
  pilon(m, en(PILON.x, PILON.z) - 0.02, az);
  // La hiedra: dos torres y lo que cuelga del arco.
  const [gx, gz, gy, gr] = PUERTAS[0];
  const torre = (l) => (u, v) => { const x = gx + l * 4.75 * cos(gr), z = gz - l * 4.75 * sin(gr), r = v < gy + 1.2 ? 1.84 + ((gy + 1.2 - v) / 4.6) * 0.72 : 1.82; return [[x + sin(u) * r, v, z + cos(u) * r], [sin(u), 0, cos(u)]]; };
  // Los tallos rodean las ventanas de la torre.
  m.pegado(() => hiedra(m, torre(-1), [[[-0.08, gy - 0.5], [-0.06, gy + 2.2], [-0.22, gy + 3.5], [-0.6, gy + 4.7], [-0.62, gy + 6.6], [-0.4, gy + 8.7]], [[-1.1, gy - 0.5], [-1.16, gy + 1.8], [-1.12, gy + 4.4], [-0.98, gy + 6.4]], [[0, gy + 2.4], [0.36, gy + 3.5], [0.6, gy + 4.7], [0.62, gy + 6]]], az, { ancho: 0.34, n: 78 }));
  m.pegado(() => hiedra(m, torre(1), [[[0.75, gy - 0.4], [0.82, gy + 2], [0.6, gy + 4], [0.72, gy + 5.6]], [[1.15, gy - 0.4], [1.1, gy + 2.6], [1.25, gy + 3.8]]], az, { ancho: 0.3, n: 64 }));
  const frente = (u, v) => [[gx + u * cos(gr) + 1.12 * sin(gr), v, gz - u * sin(gr) + 1.12 * cos(gr)], [sin(gr), 0, cos(gr)]];
  m.pegado(() => hiedra(m, frente, [[[2.9, gy + 9.5], [1.6, gy + 9.3], [0.7, gy + 9.35], [-0.3, gy + 9.1]], [[2.6, gy + 9.4], [2.5, gy + 8], [2.72, gy + 6.8]], [[1.5, gy + 9.3], [1.3, gy + 8.7]]], az, { ancho: 0.34, n: 66 }));
  // Las ventanas de las torres y de la casa redonda, metidas en su marco de piedra: el vidrio quedaba al ras, como pegado. Son las de taller.js (`torre`) y murallas.js (`apoyos`).
  m.pegado(() => {
    for (const l of [-1, 1]) for (let i = 0; i < 3; i++) m.en({ x: gx + l * 4.75 * cos(gr), y: gy - 3.4 + mezcla(5.76, 11.4, i / 2), z: gz - l * 4.75 * sin(gr), ry: gr + (i - 1) * 0.63 }, () => { marco(m, 0, -0.6, 1.83, 0.62, 1.22, 0.2, az, 5); m.pon(piedra(1.2, 0.16, 0.42, 0.04, true), '#c9bd9f', { y: -0.67, z: 1.86 }); });
    const [tx, tz, tr, ty] = TERRAPLEN;
    for (const [a, y, h] of [[-0.62, 23, 1.9], [0.1, 23, 1.9], [0.78, 23, 1.9], [-0.3, 18.4, 1.7], [0.6, 18.4, 1.7]]) m.en({ x: tx, y, z: tz, ry: a }, () => marco(m, 0, -h / 2 - 0.06, tr + (ty - 1 - y) * 0.05 + 0.16, 1.06, h + 0.12, 0.24, az, 7));
  });
  // El rosal de la casa: sube por la esquina y sigue el techo.
  const c = cos(CASA.ry), s = sin(CASA.ry), casa = (u, v) => [[CASA.x + u * c + 2.26 * s, CASA.y + v, CASA.z - u * s + 2.26 * c], [s, 0, c]];
  m.pegado(() => hiedra(m, casa, [[[2.72, -0.1], [2.62, 1.5], [2.68, 3.2], [2.3, 4.6], [1.5, 5.6]], [[2.5, 2.6], [2.2, 3.9], [1.2, 4.2]]], az, { ancho: 0.24, n: 56, talla: 0.2, tonos: ['#2a5a2c', '#5f9a3f', '#a5cc5c'], flor: ['#e84d6f', '#f58ab0', '#ffd3e2'] }));
  for (const [x, z, t] of ROBLES) roble(m, x, en(x, z), z, t, az);
  for (const [x, z, h] of CIPRESES) cipres(m, x, en(x, z), z, h, az);
  for (const [i, [x, z, r]] of PENAS.entries()) pena(m, { x, y: en(x, z) + r * 0.22, z, s: r, i, ry: az() * 6.3, tonos: ['#7d7660', '#d9cca8'], musgo: '#66883c' });
  // La orilla de la subida: piedras, zacate alto y flores, sin pisar las gradas. (876) Ni el zacate ni las florecitas hacen sombra, como en los otros mapas.
  for (let i = 0; i < camino.length; i++) {
    if (largos[i] < 47 || largos[i] > 90) continue;
    for (const l of [-1, 1]) for (let k = 0; k < 2; k++) {
      const q = 1.32 * (camino[i].a ?? 1) + az() ** 1.6 * 3, x = camino[i].p.x + camino[i].w.x * q * l, z = camino[i].p.z + camino[i].w.z * q * l, d = az(), y = en(x, z);
      if (lejosDelCamino(x, z) < 1.28 || (z < 34 && Math.abs(x - gx) < 6)) continue;
      if (d < 0.56) m.pegado(() => zacate(m, x, y, z, 0.6 + az() * 0.7, az, [0, 0], [['#3f7a35', '#b5cf62'], ['#4a8038', '#d3cf74']]));
      else if (d < 0.74) m.pegado(() => florecitas(m, x, y, z, 0.9 + az() * 0.4, az, d < 0.66 ? 'roja' : 'blanca'));
      else if (d < 0.82 && q < 2) pena(m, { x, y: y + 0.05, z, s: 0.14 + az() * 0.16, i: i % 8, ry: az() * 6, tonos: ['#8a8168', '#d9cca8'], musgo: '#66883c', fina: 1 });
    }
  }
  // El canto del camino, de la primera grada a la otra punta del arco: piedra rodada, en grupos.
  for (let i = 0; i < camino.length; i++) if (largos[i] > 45 && largos[i] < 96) for (const l of [-1, 1]) {
    if (Math.sin(i * 0.9 + l * 2) + az() * 1.3 < 0.62) continue;
    const q = 1.36 * (camino[i].a ?? 1) + az() * 0.16, x = camino[i].p.x + camino[i].w.x * q * l, z = camino[i].p.z + camino[i].w.z * q * l, s = 0.13 + az() ** 2 * 0.2;
    if (lejosDelCamino(x, z) > 1.2) pena(m, { x, y: Math.max(en(x, z), camino[i].p.y - 0.15) + s * 0.1, z, s, i: i % 8, ry: az() * 6, sy: 0.6, tonos: ['#8a8168', '#d9cca8'], musgo: '#66883c', fina: 1 });
  }
  for (let i = 0; i < 48; i++) { const x = -23 + az() * 34, z = 40 + az() * 20, y = en(x, z); if (lejosDelCamino(x, z) < 1.6) continue; if (az() < 0.42) m.pegado(() => florecitas(m, x, y, z, 1 + az() * 0.4, az, az() < 0.5 ? 'roja' : 'blanca')); else m.pegado(() => zacate(m, x, y, z, 0.7 + az() * 0.7, az, [0, 0], [['#3f7a35', '#b5cf62'], ['#4a8038', '#d3cf74']])); }
  // La lavanda del campo de al lado, por sus surcos.
  for (const [x0, x1, za, zb] of LAVANDA) for (let x = x0; x < x1; x += 0.62) { const z = mezcla(za, zb, (x - x0) / (x1 - x0)) + (az() - 0.5) * 0.16; surcos.push([x, z]); m.pegado(() => lavanda(m, x, en(x, z), z, 0.94 + az() * 0.3, az)); }
  // Lo que cada cosa oscurece al pie.
  const { mapa, marca } = asiento(PISADO);
  for (const [x, z, t] of ROBLES) { marca(x, z, 1.7 * t, 0.8); marca(x, z, 3.8 * t, 0.4); }
  for (const [x, z, h] of CIPRESES) marca(x, z, h * 0.2, 0.8);
  for (const [x, z] of surcos) marca(x, z, 0.75, 0.6);
  for (const [x, z, r] of PENAS) marca(x, z, r * 1.6, 0.8);
  for (let i = 0; i < 12; i++) for (const l of [-1, 0, 1]) { const u = -3.4 + i * 0.62, w = l * 1.6; marca(CASA.x + u * c + w * s, CASA.z - u * s + w * c, 1.5, 0.45); }
  marca(PILON.x, PILON.z, 2, 0.8); for (const l of [-1, 1]) marca(gx + l * 4.75, gz, 3.4, 0.85);
  PROPIOS.uAsiento.value = mapa;
  const o = new T.Mesh(m.geometria(), verdeVivo(PIEZAS));
  o.geometry.addEventListener('dispose', () => mapa.dispose());
  o.name = 'El rincón de la puerta grande';
  o.castShadow = o.receiveShadow = true;
  o.layers.set(1); // como lo pequeño del camino, no se repite en el espejo del agua
  o.geometry.computeBoundingSphere(); o.geometry.boundingSphere.radius += 0.6;
  return o;
}
