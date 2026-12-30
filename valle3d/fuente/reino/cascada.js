// (651) El agua que cae del reino, y cómo se ve en este mundo.
import * as T from 'three';
import { AGUA as VELOS, charco, cortina, deAgua, juntas, unSoloRio } from './caidas.js';
import { rio as rioDelValle } from './camino.js';
import { canal, EN_CANAL, gradas } from './canal.js';
import { HERVOR, hierve, ruedo } from './espuma.js';
import { en, PENAS } from './forma.js';
import { ANCLAS, PIEDRAS, ROCAS, S, todos } from './taller.js';
import { rioAlto } from './terreno.js';
import { mezcla, paso, semilla } from './util.js';
/** (656) Por dónde baja, de arriba abajo y siempre a la vista: sale del castillo, llena una poza en la repisa, sigue por la roca, pasa debajo de la subida, asoma en un arco de su muro
 * y sale por el arco de la muralla, que está a `SALE_AGUA` grados. Cada caída: [de, a, medio ancho arriba y abajo]. */
export const SALE_AGUA = 64;
const PUERTA = (() => { const [x, z] = en(0, SALE_AGUA, 0.2), [a, b] = en(0, SALE_AGUA, -1), L = Math.hypot(a - x, b - z), u = (a - x) / L, w = (b - z) / L; return { x, z, y: PENAS[0].piso(x), ry: Math.atan2(u, w), en: (d, y) => [x + u * d, y, z + w * d] }; })();
const CAIDAS = [[[42.4, 32.4, -4], [42.1, 26.5, 1.2], 1.5, 1.75], [[40.3, 26.45, 4], [39.9, 21.3, 6.3], 1.15, 1.2], [[35.2, 19.6, 13.7], [35.6, 16.6, 15.7], 0.95, 1.1], [PUERTA.en(-0.5, 14.9), PUERTA.en(1.9, 12.85), 1.02, 1.3]];
/** Las pozas: dónde, medio ancho y medio hondo. */
const POZAS = [[41.2, 26.5, 2.6, 1.9, 1.8], [35.8, 16.62, 16.7, 1.75, 1.15], [...PUERTA.en(2.6, 12.82), 2.2, 1.5], [39.95, 21.3, 6.42, 1.32, 0.66]]; // (879) la última, la pila que recibe la segunda caída al borde de la calle: caía en el pasto
const AGUA = { ...VELOS, cabeza: `${EN_CANAL.cabeza}\n${HERVOR}`, color: `${VELOS.color.replace('if (cae > .01) {', `${EN_CANAL.color}\n      if (cae > .01) {`).replace('c *= mix(vec3(1.), vec3(.40', `if (vT > 1.001 && vT < 1.1 || vT > 1.5) { vec4 h = hervor(vT > 1.5 ? smoothstep(0., .62, vS.x) : (vT - 1.)*8.5 - .12); if (vT > 1.5 && h.w < .5) discard; c = mix(c, h.rgb, h.w); }\n      c *= mix(vec3(1.), vec3(.40`)}` };
/** Lo que labraron para el agua: el brocal de cada poza y el pretil donde pasa por debajo de la subida. */
export function cauce() {
  const az = semilla(61);
  canal();
  POZAS.forEach(([x, y, z, a, b], k) => { for (let i = 0; i < 17; i++) {
    const t = (i / 17) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    if ((k === 0 && (c > 0.3 || (s > 0.45 && c > -0.9))) || (k === 2 && Math.abs(c) < 0.62)) continue; // por ahí rebosa
    const X = x + c * (a + 0.22), Z = z + s * (b + 0.22), w = k === 3 ? Math.hypot(s * (a + 0.22), c * (b + 0.22)) * 0.4 + 0.06 : ((a + b) * Math.PI) / 17;
    todos({ x: X, y: y + 0.02, z: Z, ry: k === 3 ? Math.atan2(c / (a + 0.22), s / (b + 0.22)) : -t + Math.PI / 2 }, () => S.bloque(w + 0.06, k ? 0.5 : 0.62, 0.5, i % 2 ? '#f6edd8' : '#dccfae', { y: 0, r: 0.08 }).bloque(w, 0.8, 0.42, PIEDRAS[1], { y: -0.5, z: -0.02, r: 0.05 }));
  } });
  for (const [x, y, z, s] of [[38.7, 25.9, 5.1, 0.8], [33.9, 16.3, 16.2, 0.55]]) ROCAS.pon(new T.IcosahedronGeometry(s, 0), '#ffffff', { x, y, z, ry: az() * 6, sx: 1.25, sy: 0.85 });
}
/** (659) Donde el riachuelo se asoma a las rocas: la orilla redonda que une la cinta de arriba con su caída. Sin ella quedaba una media luna de arena entre las dos. */
function labio() {
  const q = rioAlto.at(-1), pos = [], uv = [], tipo = [], ix = [], F = 5;
  for (let i = 0; i <= F; i++) for (let j = 0; j <= 6; j++) {
    const t = i / F, s = j / 3 - 1, u = 1 - s * s, x = mezcla(q.p.x - q.t.x * 0.4 + q.w.x * s * 0.82, q.p.x + s * 0.87, t), z = mezcla(q.p.z - q.t.z * 0.4 + q.w.z * s * 0.82, q.p.z + u * 0.36 + 0.2, t);
    pos.push(x, q.p.y + 0.165 + u * 0.05 - 0.05 * t * t, z); uv.push(s, t * 0.8); tipo.push(0.9 * t * t);
    if (i < F && j < 6) { const k = i * 7 + j; ix.push(k, k + 7, k + 1, k + 1, k + 7, k + 8); }
  }
  return deAgua(pos, uv, tipo, ix);
}
/** El río del reino: el de siempre y las que bajan del castillo al arco de la muralla. Todo en una llamada. */
export function rio() {
  // En lo empinado, el agua se pone blanca.
  const G = rioDelValle({ agua: AGUA, gradas, hueco: [0.2, 1], cae: (c, i) => { const u = c[Math.max(0, i - 2)].p, w = c[Math.min(c.length - 1, i + 2)].p; return 0.9 * paso(0.4, 1.1, (u.y - w.y) / (Math.hypot(u.x - w.x, u.z - w.z) || 1)); } }), m = G.children[0].material;
  G.add(new T.Mesh(juntas([...CAIDAS.flatMap(([a, b, w0, w1], i) => [hierve(cortina(a, b, w0, w1, i ? 0.4 : 0.6, { hebras: false, espuma: false }), b[1]), ruedo(a, b, i === 1 ? 0.8 : w1)]), ...POZAS.map((q) => charco(...q)), labio()]), m));
  unSoloRio(G, m);
  // (654) Con lluvia fuerte la cascada crece, y escupen las gárgolas (murallas.js) y un hilo por el risco. Empieza delgado y llega abajo cayendo; al escampar se adelgaza.
  const llueve = { value: 0 }, ch = m.clone();
  ch.uniforms = { ...m.uniforms, uLlueve: llueve };
  ch.fragmentShader = ch.fragmentShader.replace('void main(){', 'uniform float uLlueve;\nvoid main(){ if (vT < 1.5 ? abs(vS.x) > .2 + .9*uLlueve || vS.y > 40.*uLlueve : ruido(vMundo.xz*5.) > 1.4*uLlueve - .3) discard;');
  const chorros = new T.Mesh(juntas([...ANCLAS.gargolas.map(([a, b]) => cortina(a, b, 0.24, 0.46, 0.5, { hebras: false })), ...CAIDAS.flatMap(([a, b, w0, w1], i) => [cortina([a[0], a[1] + 0.12, a[2] + 0.14], [b[0], b[1] + 0.05, b[2] + 0.4], w0 * (i ? 1.12 : 1.4), w1 * (i ? 1.2 : 1.5), i ? 0.55 : 0.9, { hebras: !i, espuma: false }), ruedo(a, [b[0], b[1] + 0.06, b[2]], i === 1 ? 0.95 : w1 * 1.35)]), cortina([60.6, 31.6, 3], [60.9, 17.6, 5], 0.13, 0.25, 0.3, { hebras: false })]), ch);
  chorros.visible = false;
  chorros.layers.set(1);
  G.add(chorros);
  G.userData.llueve = (k) => { llueve.value = paso(0.15, 0.5, k); chorros.visible = llueve.value > 0.02; };
  return G;
}
