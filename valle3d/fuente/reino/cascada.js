// (651) El agua que cae del reino, y cómo se ve en este mundo.
import * as T from 'three';
import { rio as rioDelValle } from './camino.js';
import { en, PENAS } from './forma.js';
import { ANCLAS, PIEDRAS, ROCAS, S, todos } from './taller.js';
import { rioAlto } from './terreno.js';
import { mezcla, paso, semilla, tope } from './util.js';
/** (656) Por dónde baja, de arriba abajo y siempre a la vista: sale del castillo, llena una poza en la repisa, sigue por la roca, pasa debajo de la subida, asoma en un arco de su muro
 * y sale por el arco de la muralla, que está a `SALE_AGUA` grados. Cada caída: [de, a, medio ancho arriba y abajo]. */
export const SALE_AGUA = 64;
const PUERTA = (() => { const [x, z] = en(0, SALE_AGUA, 0.2), [a, b] = en(0, SALE_AGUA, -1), L = Math.hypot(a - x, b - z), u = (a - x) / L, w = (b - z) / L; return { x, z, y: PENAS[0].piso(x), ry: Math.atan2(u, w), en: (d, y) => [x + u * d, y, z + w * d] }; })();
const CAIDAS = [[[42.4, 32.4, -4], [42.1, 26.5, 1.2], 1.5, 1.75], [[40.3, 26.45, 4], [39.9, 21.5, 7.7], 1.15, 1.3], [[35.2, 19.6, 13.7], [35.6, 16.6, 15.7], 0.95, 1.1], [PUERTA.en(-0.5, 14.9), PUERTA.en(1.9, 12.85), 1.3, 1.5]];
/** Las pozas: dónde, medio ancho y medio hondo. */
const POZAS = [[41.2, 26.5, 2.6, 1.9, 1.8], [35.8, 16.62, 16.7, 1.75, 1.15], [...PUERTA.en(2.6, 12.82), 2.2, 1.5]];
/** Lo que labraron para el agua: el brocal de cada poza y el pretil donde pasa por debajo de la subida. */
export function cauce() {
  const az = semilla(61);
  POZAS.forEach(([x, y, z, a, b], k) => { for (let i = 0; i < 17; i++) {
    const t = (i / 17) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    if ((k === 0 && (c > 0.3 || (s > 0.45 && c > -0.9))) || (k === 2 && Math.abs(c) < 0.62)) continue; // por ahí rebosa
    const X = x + c * (a + 0.22), Z = z + s * (b + 0.22);
    todos({ x: X, y: y + 0.02, z: Z, ry: -t + Math.PI / 2 }, () => S.bloque(((a + b) * Math.PI) / 17 + 0.06, k ? 0.5 : 0.62, 0.5, i % 2 ? '#f6edd8' : '#dccfae', { y: 0, r: 0.08 }).bloque(((a + b) * Math.PI) / 17, 0.8, 0.42, PIEDRAS[1], { y: -0.5, z: -0.02, r: 0.05 }));
  } });
  for (const [x, y, z, s] of [[38.7, 25.9, 5.1, 0.8], [33.9, 16.3, 16.2, 0.55]]) ROCAS.pon(new T.IcosahedronGeometry(s, 0), '#ffffff', { x, y, z, ry: az() * 6, sx: 1.25, sy: 0.85 });
}
/** Una caída de agua de `a` a `b`: el labio redondo, la lámina del medio y unas hebras a los lados, cada una de su ancho, y al pie la espuma. */
export function cortina(a, b, w0, w1, sale = 1.1, { hebras = true, espuma = true } = {}) {
  const pos = [], uv = [], ix = [], tipo = [], alto = a[1] - b[1], d = new T.Vector3(b[0] - a[0], 0, b[2] - a[2]).normalize(), l = new T.Vector3(-d.z, 0, d.x);
  for (const [dx, an, t0, t1, zi] of [[0, 1, 0, 1, 0], ...(hebras && alto > 3 ? [[-1.22, 0.2, 0.16, 1, -0.1], [1.16, 0.3, 0.3, 1, -0.06], [1.62, 0.12, 0.42, 0.96, -0.12]] : [])]) {
    const n = Math.max(6, Math.round(alto * (t1 - t0) * 1.6)), base = pos.length / 3, C = an > 0.5 ? 6 : 2;
    for (let i = 0; i <= n; i++) {
      // Sale horizontal y se curva: el labio no hace esquina. Las orillas empiezan más abajo que el centro.
      const t = mezcla(t0, t1, i / n), h = Math.min(1, 1 - (1 - t) ** 2.6), x = mezcla(a[0], b[0], h) - d.x * 0.5 * (1 - tope(t * 9)), z = mezcla(a[2], b[2], h) - d.z * 0.5 * (1 - tope(t * 9)), y = a[1] - alto * t ** 1.55, W = mezcla(w0, w1, tope(t * 1.6) ** 0.7), w = W * an * (an < 0.5 ? tope((i / n) * 3.2) * mezcla(1, 1.5, t) : 1);
      for (let j = 0; j <= C; j++) { const s = (j / C) * 2 - 1, q = s * w + dx * W, sa = (1 - s * s) * 0.3 * sale + zi; pos.push(x + l.x * q + d.x * sa, y - s * s * 0.5 * W * (1 - tope(t * 2.4)), z + l.z * q + d.z * sa); uv.push(s * (an > 0.5 ? 1 : 0.55) + dx * 3, t * alto * 0.8 + dx); tipo.push(an > 0.5 ? 1 : 1.2); if (i < n && j < C) { const k = base + i * (C + 1) + j; ix.push(k, k + C + 1, k + 1, k + 1, k + C + 1, k + C + 2); } }
    }
  }
  const g = deAgua(pos, uv, tipo, ix);
  if (!espuma) return g;
  // La espuma: bolas chatas de varios tamaños, amontonadas donde pega.
  const az = semilla(Math.round(a[0] * 7 + alto)), L = [g];
  for (let i = 0; i < 13; i++) { const u = (i / 12) * 2.5 - 1.25, r = (0.3 + az() * 0.34) * (1.15 - Math.abs(u) * 0.45) * Math.min(1.25, w1), e = new T.IcosahedronGeometry(1, 2).scale(r * 1.25, r * 0.8, r).translate(b[0] + l.x * u * w1 * 1.15 + d.x * (0.25 + az() * 0.45), b[1] + r * 0.2, b[2] + l.z * u * w1 * 1.15 + d.z * (0.25 + az() * 0.45)); L.push(deAgua([...e.attributes.position.array], [...e.attributes.uv.array], Array(e.attributes.position.count).fill(2), Array.from({ length: e.attributes.position.count }, (_, k) => k))); }
  return juntas(L);
}
const deAgua = (pos, uv, tipo, ix) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('tipo', new T.Float32BufferAttribute(tipo, 1)); g.setIndex(ix); return g; };
/** El agua quieta de una poza, con su orilla blanca. */
function charco(x, y, z, a, b) {
  const pos = [x, y, z], uv = [0, 0], ix = [], N = 24;
  for (let i = 0; i <= N; i++) { const t = (i / N) * Math.PI * 2; pos.push(x + Math.cos(t) * a, y, z + Math.sin(t) * b); uv.push(0.96, t * 2); if (i < N) ix.push(0, i + 2, i + 1); }
  return deAgua(pos, uv, new Array(N + 2).fill(0), ix);
}
/** Varias formas de agua en una sola: una llamada para todo el río. */
export function juntas(l) {
  const pos = [], uv = [], tipo = [], ix = [];
  for (const g of l) { const k = pos.length / 3, A = g.attributes; for (const v of A.position.array) pos.push(v); for (const v of A.uv.array) uv.push(v); for (const v of A.tipo.array) tipo.push(v); for (const v of g.index.array) ix.push(v + k); }
  return deAgua(pos, uv, tipo, ix);
}
function unSoloRio(G, m) { const l = G.children.filter((o) => o.material === m); G.remove(...l); G.add(new T.Mesh(juntas(l.map((o) => o.geometry)), m)); }

/** Lo mismo que el río del valle, pero lo que cae sale con velos: hebras claras sobre un fondo azul, con el borde roto. */
const AGUA = {
  vertice: 'attribute float tipo; uniform float uTiempo; varying vec2 vS; varying vec3 vMundo; varying float vT; void main(){ vS = uv; vT = tipo; vec3 p = position; if (tipo > 1.5) p.y += .10*sin(uTiempo*2.6 + position.x*4. + position.z*3.); vMundo = p; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }',
  color: `float s = abs(vS.x), cae = clamp(vT, 0., 1.); float v = 1.1; float y = vS.y - uTiempo*v;
      vec3 c = mix(uRio, uRioBajo, .25 + .5*ruido(vec2(vS.x*2.4, vS.y*.5 - uTiempo*.5)));
      float f = ruido(vec2(vS.x*4.5, y*.8)); c = mix(c, uEspuma, smoothstep(.70, .84, f)*.62);
      c += uBrillo*smoothstep(.80, .92, ruido(vec2(vS.x*2.2 + uTiempo*.3, vS.y*2.6 - uTiempo*1.6)))*.30;
      c = mix(c, uEspuma, smoothstep(.80, 1., s + (ruido(vec2(vS.y*1.6, uTiempo*.6 + vS.x*9.)) - .5)*.25)*.55);
      if (cae > .01) {
        float tu = ruido(vec2(vS.x*1.7 + 3., vS.y*.42 - uTiempo*1.3)) - .5;
        float h = ruido(vec2(vS.x*1.9 + tu*1.5, vS.y*.24 - uTiempo*1.1))*.50 + ruido(vec2(vS.x*5.3 + tu*2.6 + 7., vS.y*.55 - uTiempo*2.2))*.32 + ruido(vec2(vS.x*13. + tu*3.4, vS.y*1.3 - uTiempo*3.7))*.18;
        vec3 cc = mix(mix(uRio, uRioBajo, .35), mix(uRio, uEspuma, .52), smoothstep(.36, .47, h)); cc = mix(cc, uEspuma, smoothstep(.49, .57, h));
        c = mix(c, cc, cae);
        if (vT > .9 && vT < 1.5) { float bo = (vT > 1.1 ? .15 : s) + (ruido(vec2(vS.y*1.1 - uTiempo*2.4, vS.x*2. + 11.)) - .5)*.55; if (bo > .92) discard; }
        if (vT > 1.5) c = mix(mix(uRio, uEspuma, .62), uEspuma, smoothstep(.30, .55, ruido(vMundo.xy*2.4 - vec2(0., uTiempo*1.4))));
      }
      c *= mix(vec3(1.), vec3(.40, .50, .74), uNoche); /* (659) de noche la espuma guarda el azul: con el blanco del día parecía de papel */`,
};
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
  const G = rioDelValle({ agua: AGUA, hueco: [0.2, 1], cae: (c, i) => { const u = c[Math.max(0, i - 2)].p, w = c[Math.min(c.length - 1, i + 2)].p; return 0.9 * paso(0.4, 1.1, (u.y - w.y) / (Math.hypot(u.x - w.x, u.z - w.z) || 1)); } }), m = G.children[0].material;
  G.add(new T.Mesh(juntas([...CAIDAS.map(([a, b, w0, w1], i) => cortina(a, b, w0, w1, i ? 0.4 : 0.6, { hebras: false })), ...POZAS.map((q) => charco(...q)), labio()]), m));
  unSoloRio(G, m);
  // (654) Con lluvia fuerte la cascada crece, y escupen las gárgolas (murallas.js) y un hilo por el risco. Empieza delgado y llega abajo cayendo; al escampar se adelgaza.
  const llueve = { value: 0 }, ch = m.clone();
  ch.uniforms = { ...m.uniforms, uLlueve: llueve };
  ch.fragmentShader = ch.fragmentShader.replace('void main(){', 'uniform float uLlueve;\nvoid main(){ if (vT < 1.5 ? abs(vS.x) > .2 + .9*uLlueve || vS.y > 40.*uLlueve : ruido(vMundo.xz*5.) > 1.4*uLlueve - .3) discard;');
  const chorros = new T.Mesh(juntas([...ANCLAS.gargolas.map(([a, b]) => cortina(a, b, 0.24, 0.46, 0.5, { hebras: false })), ...CAIDAS.map(([a, b, w0, w1], i) => cortina([a[0], a[1] + 0.12, a[2] + 0.14], [b[0], b[1] + 0.05, b[2] + 0.4], w0 * (i ? 1.12 : 1.4), w1 * (i ? 1.2 : 1.5), i ? 0.55 : 0.9, { hebras: !i })), cortina([60.6, 31.6, 3], [60.9, 17.6, 5], 0.13, 0.25, 0.3, { hebras: false })]), ch);
  chorros.visible = false;
  chorros.layers.set(1);
  G.add(chorros);
  G.userData.llueve = (k) => { llueve.value = paso(0.15, 0.5, k); chorros.visible = llueve.value > 0.02; };
  return G;
}
