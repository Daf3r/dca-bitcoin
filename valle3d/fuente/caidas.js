// (651, 660) El agua que cae en las montañas nuevas: las caídas, las pozas y cómo se ven sus velos. Las usan reino/cascada.js y el mundo remendado.
import * as T from 'three';
import { borde, caeCerca } from './caida-cerca.js';
import { mezcla, semilla, tope } from './util.js';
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
export const deAgua = (pos, uv, tipo, ix) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('tipo', new T.Float32BufferAttribute(tipo, 1)); g.setIndex(ix); return g; };
/** El agua quieta de una poza, con su orilla blanca. */
export function charco(x, y, z, a, b) {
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
export function unSoloRio(G, m) { const l = G.children.filter((o) => o.material === m); G.remove(...l); G.add(new T.Mesh(juntas(l.map((o) => o.geometry)), m)); }

/** Lo mismo que el río del valle, pero lo que cae sale con velos: hebras claras sobre un fondo azul, con el borde roto. */
export const AGUA = {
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
        if (vT > .9 && vT < 1.5) { float bo = ${borde('(vT > 1.1 ? .15 : s) + (ruido(vec2(vS.y*1.1 - uTiempo*2.4, vS.x*2. + 11.)) - .5)*.55', '(vT > 1.1 ? .15 : s)')}; if (bo > .92) discard; }
        if (vT > 1.5) c = mix(mix(uRio, uEspuma, .62), uEspuma, smoothstep(.30, .55, ruido(vMundo.xy*2.4 - vec2(0., uTiempo*1.4))));
      }
      ${caeCerca()}
      c *= mix(vec3(1.), vec3(.40, .50, .74), uNoche); /* (659) de noche la espuma guarda el azul: con el blanco del día parecía de papel */`,
};
