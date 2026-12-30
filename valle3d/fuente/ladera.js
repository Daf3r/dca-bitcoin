// Lo que lleva encima la montaña de siempre: el camino encendido hasta «Tú» (sus faroles, en faroles.js), los refugios y el observatorio. Cada mundo trae la suya
// (mundos.mjs); las piezas comunes están en camino.js.
import { esDe } from './texturas.js';
import * as T from 'three';
import { baranda, puente } from './mirador-alto.js';
import { banderas, barrido, brillo, cabana, NARANJA, NEVADA, repisa } from './camino.js';
import { mate, NIEBLA, RUIDO, U } from './materiales.js';
import { camino, rellanos } from './terreno.js';
import { Modelo, paso } from './util.js';

export { rio } from './rio-vivo.js';
/** (657) Las caras de quienes viven en la montaña, que ningún rótulo debe pisar: en este mundo, solo los de la cumbre. @returns {number[][]} */
export const caras = () => [];

/** (622) Bajo la torre de la cumbre el camino sube casi de canto: visto de cerca en la maqueta parecía una cinta doblada. Ahí, y solo sobre la mesa (`uMesa`),
 * se ensancha un poco; desde la portada queda como siempre. Guarda en cada punto lo que se corre. */
function ensancha(g) {
  const p = g.attributes.position, s = g.attributes.uv, n = p.count / camino.length, a = new Float32Array(p.count * 3), u = new T.Vector3();
  camino.forEach((q, i) => {
    const mas = 0.5 * paso(40.5, 45, q.p.y) * paso(50, 46.8, q.p.y);
    if (mas) for (let j = 0; j < n; j++) u.set(q.w.x, q.k, q.w.z).normalize().multiplyScalar(s.getX(i * n + j) * mas).toArray(a, (i * n + j) * 3);
  });
  g.setAttribute('mesa', new T.BufferAttribute(a, 3));
  return g;
}
const EN_MESA = { cabezaV: 'attribute vec3 mesa; uniform float uMesa;', vertice: 'transformed += mesa*uMesa;' };

// La cama lleva una fila en el centro, como la brasa: con las mismas aristas, en las curvas torcidas ninguna asoma por encima de la otra.
export function caminoEncendido() {
  const G = new T.Group(), cama = barrido(camino, [[-1.2, -0.7], [-1.16, 0.06], [-1.02, 0.17], [-0.74, 0.17], [-0.7, 0.1], [0, 0.1], [0.7, 0.1], [0.74, 0.17], [1.02, 0.17], [1.16, 0.06], [1.2, -0.7]]);
  const col = new Float32Array(cama.attributes.position.count * 3), a = new T.Color('#33485b'), b = new T.Color('#5d7284'), s = cama.attributes.uv;
  for (let i = 0; i < s.count; i++) (Math.abs(s.getX(i)) > 0.72 && Math.abs(s.getX(i)) < 1.1 ? b : a).toArray(col, i * 3);
  cama.setAttribute('color', new T.BufferAttribute(col, 3));
  const m = new T.Mesh(esDe(ensancha(cama), 'asfalto'), mate({ side: T.DoubleSide }, EN_MESA));
  m.receiveShadow = true;
  G.add(m);
  // Lo recorrido: losas con la brasa por dentro. (878) Cada una arde a su modo, con el canto gastado, y entre una y otra queda la junta honda; un pulso sube despacio. De lejos, el
  // mismo color parejo de siempre: así se nota igual desde la tele. Lo que falta: piedra con su raya.
  const luz = new T.ShaderMaterial({
    uniforms: { ...U }, vertexShader: 'attribute vec3 mesa; uniform float uMesa; varying vec2 vS; varying vec3 vMundo; void main(){ vS = uv; vMundo = position + mesa*uMesa; gl_Position = projectionMatrix*modelViewMatrix*vec4(vMundo,1.); }',
    fragmentShader: `varying vec2 vS; varying vec3 vMundo; uniform float uTu; ${RUIDO} ${NIEBLA}
      // La losa que cae en q: a cuánto está de su orilla, su número y hacia dónde queda su centro.
      vec4 losa(vec2 q){ vec2 k = floor(q), f = fract(q), v = vec2(0.); float a = 9., b = 9., n = 0.; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 g = vec2(float(i), float(j)), o = g + .5 + (azar2(k + g) - .5)*.62 - f; float d = length(o); if (d < a) { b = a; a = d; n = azar1(k + g + 3.); v = o; } else b = min(b, d); } return vec4((b - a)*.5, n, v); }
      void main(){ if (vS.y > uTu + .35 - vS.x*vS.x*.7) discard; float s = abs(vS.x)/.68; vec3 c = mix(vec3(1.,.66,.20), vec3(1.,.30,.035), smoothstep(.12, 1., s)); c = mix(c, vec3(1.,.86,.52), smoothstep(.34, .02, s)*.8);
      float fw = fwidth(vS.x) + fwidth(vS.y), ce = smoothstep(.30, .07, fw);
      if (ce > .01) {
        vec2 q = vS; vec4 l = losa(vec2(q.x/.70 + .5, q.y/.92) + (ruido(q*2.1) - .5)*.16); float g1 = ruido(q*7.), g2 = ruido(q*21.), g3 = ruido(q*52. + 3.), an = max(.022, fw*.35), bo = l.x + (g1 - .5)*.045 + (g2 - .5)*.022, pi = smoothstep(an, an + .030, bo), ho = smoothstep(.02, .36, l.x);
        float arde = .86 + .22*l.y + .07*sin(uTiempo*(.35 + l.y*.4) + l.y*40.), can = dot(normalize(l.zw + 1e-4), vec2(.5, -.86))*smoothstep(.17, .05, bo);
        vec3 d = mix(vec3(.74,.20,.025), mix(vec3(.96,.40,.055), vec3(1.,.62,.17), ho*(.35 + .65*l.y)), smoothstep(.05, .80, ho*.70 + (1. - s)*.35))*arde; // la luz, desde el corazón de la losa
        float ve = abs(ruido(q*vec2(3.1, 2.3) + l.y*30.) - .5); d *= 1. - .34*smoothstep(.045, .012, ve)*smoothstep(.10, .03, fw); // sus vetas
        d *= (.78 + .44*g1)*(.84 + .32*g2)*(.90 + .20*g3)*(1. + .55*can); d = mix(d, vec3(.66,.36,.17)*(.62 + .4*g2 + .34*g3), smoothstep(.56, .78, ruido(q*2.7 + 11.) + (1. - ho)*.18)*.5); // donde la gastaron los pasos, piedra
        d = mix(vec3(.47,.185,.060)*(.8 + .4*g2) + vec3(.46,.17,.02)*smoothstep(.45, .85, ruido(q*1.6 + 5.)), d, pi);
        c = mix(c, d*1.22, ce);
      }
      float p = fract(vS.y*.011 - uTiempo*.045); c += vec3(.55,.34,.12)*exp(-pow((p - .5)*13., 2.))*(1. - s*.7);
      c *= mix(.98, 1.12, uFaroles); gl_FragColor = vec4(conNiebla(c, vMundo), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  G.add(new T.Mesh(ensancha(barrido(camino, [[-0.68, 0.13], [0, 0.17], [0.68, 0.13]], 0)), luz));
  const falta = ensancha(barrido(camino, [[-0.09, 0.14], [0.09, 0.14]])), p = falta.attributes.uv, ix = [], viejo = falta.index.array;
  for (let i = 0; i < viejo.length; i += 6) if (p.getY(viejo[i]) % 2.4 < 1.5) ix.push(...viejo.slice(i, i + 6));
  falta.setIndex(ix);
  falta.setAttribute('color', new T.BufferAttribute(new Float32Array(p.count * 3).fill(0.82), 3));
  G.add(new T.Mesh(falta, mate({}, { cabezaV: `${EN_MESA.cabezaV} varying float vPaso;`, vertice: `${EN_MESA.vertice} vPaso = uv.y;`, cabeza: 'varying float vPaso; uniform float uTu;', color: 'if (vPaso < uTu + 2.6) discard;' })));
  return G;
}

const MAD = '#a8683a', MADO = '#7a4526', MADC = '#d39a5b';
/** Los campamentos de la montaña de siempre, con sus banderas. */
export function refugios() {
  const m = new Modelo(), v = new Modelo(), b = [], ha = [];
  // 100k: la cabaña de troncos.
  const c = rellanos.cabana;
  repisa(m, c, 5.7, 3.9);
  m.en({ x: c.x + 0.2, y: c.y + 0.14, z: c.z - 0.4, s: 1.12 }, () => cabana(m, v));
  b.push([c.x + 3.9, c.y, c.z - 0.9, 7, 1.25, NARANJA]);
  ha.push([c.x + 0.3, c.y + 1.6, c.z + 2, 4.6]);
  // 1M: la torre vigía sobre patas.
  const t = rellanos.torre;
  repisa(m, t, 5, 3.3);
  m.en({ x: t.x, y: t.y + 0.14, z: t.z - 0.3, s: 1.08 }, () => {
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.tubo([[1.55 * x, 0, 1.35 * z], [1.02 * x, 2.6, 0.95 * z]], 0.15, MADO, { n: 6, tramos: 2 });
    for (const z of [-1, 1]) {
      m.tubo([[-1.45, 0.4, 1.28 * z], [1.08, 2.2, 1.0 * z]], 0.09, MAD, { n: 6, tramos: 2 }).tubo([[1.45, 0.4, 1.28 * z], [-1.08, 2.2, 1.0 * z]], 0.09, MAD, { n: 6, tramos: 2 });
    }
    m.cil(1.95, 1.95, 0.22, MADC, { y: 2.68, n: 8 });
    m.cil(1.28, 1.28, 1.35, '#e9d3a0', { y: 3.45, n: 8 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283 + 0.3927;
      m.en({ y: 3.45, ry: a }, () => {
        m.caja(0.14, 1.4, 0.14, MADO, { x: 1.29 });
        m.cil(0.05, 0.05, 0.75, MADO, { x: 1.82, y: -0.38, n: 6 });
      });
      m.en({ y: 3.5, ry: a + 0.3927 }, () => {
        v.en({ x: t.x, y: t.y + 0.14, z: t.z - 0.3, s: 1.08 }, () => v.en({ y: 3.5, ry: a + 0.3927 }, () => v.caja(0.62, 0.62, 0.06, '#4c7f8a', { z: 1.2 })));
        m.caja(1.42, 0.09, 0.09, MAD, { z: 1.7, y: -0.05 });
      });
    }
    m.cil(2.05, 0.18, 1.35, '#2f8a72', { y: 4.78, n: 8, de: 'tejuela' }).cil(2.12, 2.05, 0.14, '#246b5a', { y: 4.1, n: 8, de: 'tejuela' }).esfera(0.2, '#ffce5a', { y: 5.5, n: 10 });
  });
  b.push([t.x + 2.7, t.y, t.z - 0.9, 8.8, 1.25, NARANJA]);
  ha.push([t.x, t.y + 3.9, t.z + 1.2, 4]);
  // La cumbre: el observatorio.
  const o = rellanos.cumbre;
  repisa(m, o, 4.3, 3.4, NEVADA);
  m.en({ x: o.x + 0.6, y: o.y + 0.14, z: o.z - 0.55, s: 1.16 }, () => {
    const AZ = '#1f4d6d', CRE = '#f3e2bb', ORO = '#f2b544';
    m.cil(1.78, 1.72, 0.3, '#c6b48d', { y: 0.12, n: 28 }).cil(1.55, 1.5, 1.35, CRE, { y: 0.92, n: 28 }).cil(1.66, 1.66, 0.2, ORO, { y: 1.68, n: 28 });
    m.torno([[1.58, 0], [1.55, 0.4], [1.36, 0.86], [1.02, 1.24], [0.55, 1.47], [0, 1.55]], AZ, { y: 1.76, n: 28 });
    for (const a of [0.9, 1.9, 3.4, 4.6, 5.6]) m.en({ y: 1.76, ry: a }, () => m.tubo([[1.6, 0.02, 0], [1.57, 0.42, 0], [1.38, 0.88, 0], [1.03, 1.27, 0], [0.55, 1.5, 0]], 0.035, '#3d7396', { n: 5, tramos: 12 }));
    // La rendija de la cúpula y el telescopio, que miran a la derecha y arriba.
    m.en({ y: 1.76, ry: -0.62 }, () => {
      m.tubo([[1.56, 0.3, 0], [1.38, 0.86, 0], [1.03, 1.25, 0], [0.4, 1.53, 0]], 0.2, '#10293d', { n: 6, tramos: 12 });
      m.tubo([[0.7, 0.75, 0], [1.65, 1.4, 0]], 0.24, ORO, { n: 12, tramos: 2, tapas: false }).tubo([[1.6, 1.365, 0], [2.15, 1.74, 0]], 0.31, '#ffd27a', { n: 12, tramos: 2, tapas: false }).esfera(0.27, '#7fd0e8', { x: 2.12, y: 1.72, n: 12 });
      m.tubo([[1.55, 1.33, 0], [1.68, 1.42, 0]], 0.35, '#b97f22', { n: 12, tramos: 1, tapas: false });
    });
    m.bloque(0.72, 1.1, 0.14, '#6a3a1e', { y: 0.72, z: 1.55, r: 0.05 }).torno([[0.36, 0], [0.36, 0.08], [0, 0.08]], '#6a3a1e', { y: 1.27, z: 1.55, rx: Math.PI / 2, n: 16 });
    for (const a of [-0.95, 0.95, 1.75]) m.en({ y: 1, ry: a }, () => v.en({ x: o.x + 0.6, y: o.y + 0.14, z: o.z - 0.55, s: 1.16 }, () => v.en({ y: 1, ry: a }, () => {
      m.bloque(0.62, 0.7, 0.12, ORO, { z: 1.51, r: 0.05 });
      v.caja(0.42, 0.5, 0.06, '#4c7f8a', { z: 1.56 });
    })));
  });
  b.push([o.x - 2.9, o.y, o.z + 1.1, 7.4, 1.35, '#ffb43c']);
  ha.push([o.x + 0.6, o.y + 1.3, o.z + 1.6, 3.6]);
  // El mirador del otro lado del río y su puente colgante: ahí espera la próxima parada cuando «Tú» va por la parte alta.
  const mi = rellanos.mirador;
  repisa(m, mi, 3.1, 2.75);
  const sale = camino.reduce((a, q) => { const d = Math.hypot(q.p.x - mi.x, q.p.z - mi.z) + Math.abs(q.p.y - mi.y) * 1.5; return d < a[0] ? [d, q] : a; }, [1e9])[1], hacia = new T.Vector3(mi.x - sale.p.x, 0, mi.z - sale.p.z).normalize();
  puente(m, sale.p.clone().addScaledVector(hacia, 1.35).setY(sale.p.y + 0.15), new T.Vector3(mi.x, mi.y + 0.2, mi.z).addScaledVector(hacia, -2.7));
  baranda(m, mi, hacia);
  const malla = new T.Mesh(m.geometria(), mate()), vidrio = new T.Mesh(v.geometria(), brillo({ vertexColors: true }));
  malla.castShadow = malla.receiveShadow = true;
  return { malla, vidrio, halos: ha, banderas: banderas(b) };
}
