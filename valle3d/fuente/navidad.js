// La Navidad del valle (del 1 de diciembre al 6 de enero): el árbol de la plaza, el nacimiento, luces de colores en las casas, el sendero y
// los pinos, y los cohetes de las doce. Se arma la primera vez que hace falta y se guarda o se saca entera.
import { ALERO } from './quiosco.js';
import * as T from 'three';
import { brillo, halos } from './camino.js';
import { mate, NIEBLA, U } from './materiales.js';
import { ALEROS, PISO, PUERTAS } from './pueblo.js';
import { altura, camino, rellanos } from './terreno.js';
import { mezcla, Modelo, semilla } from './util.js';

export const COLORES = ['#ff4d3d', '#ffc53a', '#3fc46a', '#48a8ff', '#ff7ac2'], ROJO = '#d93a32', ORO = '#ffc94d', VERDE = '#2c7d50', VERDEO = '#1c5a3c';
/** El árbol va detrás del arranque del sendero, a la derecha de la librería: desde la portada se ve entero y no tapa el camino. */
export const ARBOL = [-13.7, 0.42, 91.7];
/** El nacimiento va a la derecha de la plaza: así no tapa la mesa ni el coro. */
export const NACE = [-23.6, 107.6];

/** Bombillas de colores (en un mapa que pesa más, de veinte caras: miden unos píxeles): de día, vidrio pintado; de noche, encendidas y cada una con su parpadeo. [x, y, z, radio, color, halo]
 * `fuego`: son velas y no bombillas, y siguen cuando se va la luz. `entra`: un uniforme de 0 a 1 con que crecen al ponerlas. */
export function luces(lista, { fuego = false, entra = { value: 1 } } = {}) {
  const viva = fuego ? 'uNoche' : 'uFaroles';
  const G = new T.Group(), n = lista.length, C = new T.Color(), M = new T.Matrix4(), g = new T.CircleGeometry(1.03, 12).deleteAttribute('uv').deleteAttribute('normal'); // (874) un disco que mira siempre a quien ve, pintado como bola: redondo de cerca y ocho veces más liviano
  const cuerpo = new T.InstancedMesh(g, new T.ShaderMaterial({
    uniforms: { ...U, uEntra: entra },
    vertexShader: `varying vec2 vP; varying vec3 vC, vMundo; varying float vT; uniform float uTiempo, uEntra; void main(){ vec3 o = instanceMatrix[3].xyz; float R = instanceMatrix[0].x*uEntra; vMundo = (modelMatrix*vec4(o, 1.)).xyz; vP = position.xy; vC = instanceColor;
      vec4 p = viewMatrix*vec4(vMundo, 1.); p.xyz += vec3(vP.x*R, vP.y*R*1.2, R*.7); float f = o.x*3.7 + o.y*5.1 + o.z*2.3; vT = .62 + .38*sin(uTiempo*2.1 + f); gl_Position = projectionMatrix*p; }`,
    fragmentShader: `varying vec2 vP; varying vec3 vC, vMundo; varying float vT; uniform vec3 uLuz; ${NIEBLA} void main(){ vec3 n = (vec4(vP, sqrt(max(1. - dot(vP, vP), 0.)), 0.)*viewMatrix).xyz; float l = .62 + .38*max(dot(n, normalize(vec3(.4,.8,.45))), 0.);
      vec3 dia = vC*l*mix(vec3(1.), uLuz, .3), noche = mix(vC*1.25, vec3(1.,.96,.86), .28)*(.55 + .75*vT); gl_FragColor = vec4(conNiebla(mix(dia, noche, ${viva}), vMundo), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }), n);
  const en = new Float32Array(n * 4), co = new Float32Array(n * 3);
  lista.forEach(([x, y, z, r, c, h = 5.5], i) => {
    cuerpo.setMatrixAt(i, M.makeScale(r, r * 1.2, r).setPosition(x, y, z));
    cuerpo.setColorAt(i, C.set(c));
    en.set([x, y, z, r * h], i * 4);
    C.toArray(co, i * 3);
  });
  cuerpo.frustumCulled = false;
  const hg = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1);
  hg.index = b.index;
  hg.setAttribute('position', b.attributes.position);
  hg.setAttribute('en', new T.InstancedBufferAttribute(en, 4));
  hg.setAttribute('co', new T.InstancedBufferAttribute(co, 3));
  hg.instanceCount = n;
  const halo = new T.Mesh(hg, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uEntra: entra },
    vertexShader: 'attribute vec4 en; attribute vec3 co; varying vec2 vP; varying vec3 vC; uniform float uTiempo, uEntra; void main(){ vP = position.xy*2.; vec4 p = modelViewMatrix*vec4(en.xyz,1.); p.xy += position.xy*en.w*2.*uEntra; p.z += .3; vC = co*(.3 + .5*(.62 + .38*sin(uTiempo*2.1 + en.x*3.7 + en.y*5.1 + en.z*2.3))); gl_Position = projectionMatrix*p; }',
    fragmentShader: `varying vec2 vP; varying vec3 vC; uniform float ${viva}; void main(){ float a = pow(max(1. - length(vP), 0.), 2.4); gl_FragColor = vec4(vC*a*${viva}*.5, 1.); }`,
  }));
  halo.frustumCulled = false;
  halo.renderOrder = 21;
  G.add(cuerpo, halo);
  return G;
}

/** Un cable que cuelga entre dos puntos con bombillas cada `cada` metros. */
export function tira(m, lu, a, b, cae, cada, r, desde = 0) {
  const L = Math.hypot(...a.map((v, i) => v - b[i])), n = Math.max(2, Math.round(L / cada)), en = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)];
  m.tubo(Array.from({ length: 7 }, (_, i) => en(i / 6)), 0.02, '#3b2a26', { n: 4, tramos: 10, tapas: false });
  for (let i = 0; i < n; i++) {
    const [x, y, z] = en((i + 0.5) / n);
    lu.push([x, y - r * 1.1, z, r, COLORES[(i + desde) % 5]]);
  }
}
/** Una estrella con facetas, clara de un lado y dorada del otro. `cola`: la de Belén. */
export function estrella(m, R, r, fondo, donde, cola = 0) {
  const n = 5, pos = [], col = [], c = new T.Color(), P = Array.from({ length: n * 2 }, (_, i) => { const a = (i / n) * Math.PI + Math.PI / 2, k = i % 2 ? r : R; return [Math.cos(a) * k, Math.sin(a) * k, 0]; });
  const cara = (a, b, z, t) => { pos.push(...(z > 0 ? [...a, ...b, 0, 0, z] : [...b, ...a, 0, 0, z])); for (let i = 0; i < 3; i++) c.set(t).toArray(col, col.length); };
  P.forEach((p, i) => { for (const z of [fondo, -fondo]) cara(p, P[(i + 1) % (n * 2)], z, (i % 2 === 0) === z > 0 ? '#fff0b8' : '#ffb938'); });
  if (cola) for (const [dy, l, t] of [[0.16, 1, '#ffe59a'], [-0.05, 0.8, '#ffd062'], [-0.26, 0.58, '#ffb938']]) cara([r * 0.4, dy * R + 0.1 * R, 0], [r * 0.4, dy * R - 0.1 * R, 0], 0.02, t), pos.splice(-3, 3, cola * l, cola * l * 0.42 + dy, 0.02);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  m.pon(g, new Float32Array(col), donde);
}
/** Oro que brilla: de día, metal; de noche, encendido, sin perder las facetas. */
export const oroVivo = () => new T.ShaderMaterial({
  side: T.DoubleSide, uniforms: { ...U },
  vertexShader: 'varying vec3 vC, vMundo; void main(){ vC = color; vec4 p = modelMatrix*vec4(position, 1.); vMundo = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }', vertexColors: true,
  fragmentShader: `varying vec3 vC, vMundo; uniform vec3 uLuz; ${NIEBLA} void main(){ vec3 c = vC*mix(mix(vec3(1.), uLuz, .35)*.94, vec3(1.02,.98,.9)*(1.03 + .05*sin(uTiempo*1.6)), uFaroles); gl_FragColor = vec4(conNiebla(c, vMundo), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,
});
/** El destello de una estrella: un halo con cuatro rayos finos que respiran. [x, y, z, tamaño] */
export function destellos(lista) {
  const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1);
  g.index = b.index;
  g.setAttribute('position', b.attributes.position);
  g.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(lista.flat()), 4));
  g.instanceCount = lista.length;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U },
    vertexShader: 'attribute vec4 en; varying vec2 vP; void main(){ vP = position.xy*2.; vec4 p = modelViewMatrix*vec4(en.xyz,1.); p.xy += position.xy*en.w*2.; p.z += 1.; gl_Position = projectionMatrix*p; }',
    fragmentShader: `varying vec2 vP; uniform float uTiempo, uFaroles; void main(){ float r = length(vP), s = .8 + .2*sin(uTiempo*1.6); vec2 q = abs(vP); float fin = max(1. - r, 0.);
      float rayo = exp(-q.x*34.)*pow(fin, 1.6) + exp(-q.y*34.)*pow(max(1. - r*1.25, 0.), 1.6); float hueco = smoothstep(.02, .3, r); gl_FragColor = vec4((vec3(1.,.66,.26)*pow(fin, 3.)*.5 + vec3(1.,.86,.56)*rayo*.62)*mix(.22, 1., hueco)*s*uFaroles, 1.); }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 22;
  return m;
}

/** El árbol: seis faldas con las puntas caídas, esferas, guirnalda, luces en espiral y su estrella. */
export function arbol(m, v, lu, [X, Y, Z], alto) {
  const az = semilla(24), F = 6, R = alto * 0.31, en = (t) => R * (1 - t) ** 0.92 + 0.06;
  m.en({ x: X, y: Y, z: Z }, () => {
    // Su círculo de piedra en la hierba.
    m.cil(3.0, 3.0, 0.7, '#d9c39a', { y: -0.36, n: 40 });
    for (let i = 0; i < 26; i++) m.bloque(0.68, 0.34, 0.42, i % 2 ? '#e8d8b4' : '#cdb78c', { x: Math.sin(i * 0.24166) * 2.95, y: 0, z: Math.cos(i * 0.24166) * 2.95, ry: i * 0.24166, r: 0.07 });
    m.torno([[0, 0], [0.95, 0], [1.12, 0.12], [1.22, 1.0], [1.34, 1.05], [1.34, 1.2], [1.1, 1.2], [0, 1.1]], '#c65a38', { n: 24 });
    m.torno([[1.13, 0.42], [1.2, 0.44], [1.22, 0.68], [1.16, 0.7]], '#fff0d0', { n: 24 });
    m.cil(0.34, 0.26, 1.4, '#7a4a30', { y: 1.3, n: 10 });
    for (let i = 0; i < F; i++) {
      const t0 = i / F, r = en(t0), y = 1.55 + t0 * (alto - 1.6), h = ((alto - 1.6) / F) * 1.75, picos = Math.round(mezcla(15, 7, t0)), n = picos * 4;
      const g = new T.CylinderGeometry(r * 0.12, r, h, n, 4, true).translate(0, h / 2, 0), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const x = p.getX(k), z = p.getZ(k), a = Math.atan2(x, z), u = Math.max(0, 1 - p.getY(k) / h), o = 0.5 + 0.5 * Math.cos(a * picos + i * 1.3), s = 1 + (o - 0.55) * 0.3 * u ** 1.5;
        p.setXYZ(k, x * s, p.getY(k) - u * u * 0.22 * o * h + Math.sin(u * 3.1) * 0.05 * h, z * s);
      }
      g.computeVertexNormals();
      m.pon(g, (_x, py) => (py / h < 0.3 ? '#3f9663' : py / h < 0.62 ? VERDE : VERDEO), { y }).pon(new T.CircleGeometry(r * 0.9, n).rotateX(Math.PI / 2), '#123f2b', { y: y + h * 0.08 });
      // Las esferas cuelgan de las puntas, y una guirnalda dorada da la vuelta.
      for (let k = 0; k < picos; k += i > 3 ? 1 : 2) {
        const a = (k * 6.283 - i * 1.3) / picos, q = r * 1.1, rr = mezcla(0.27, 0.17, t0), c = [ROJO, ORO, '#3f8fe0', '#fff1dc', '#e0559a'][(k / (i > 3 ? 1 : 2) + i) % 5];
        m.esfera(rr, c, { x: Math.sin(a) * q, y: y - rr * 0.75 - 0.2 * h, z: Math.cos(a) * q, n: 10 }).cil(rr * 0.3, rr * 0.3, rr * 0.35, '#c99a3a', { x: Math.sin(a) * q, y: y + rr * 0.3 - 0.2 * h, z: Math.cos(a) * q, n: 6 });
      }
      if (i < F - 1) m.tubo(Array.from({ length: 25 }, (_, k) => { const a = (k / 24) * 6.283, q = r * 0.71 + 0.1; return [Math.sin(a) * q, y + h * 0.33 - 0.12 * h * Math.abs(Math.sin(a * 3 + i)), Math.cos(a) * q]; }), 0.075, ORO, { n: 5, tramos: 42, cerrado: true });
    }
    // La estrella.
    v.en({ x: X, y: Y, z: Z }, () => estrella(v, 1.0, 0.43, 0.3, { y: alto + 0.7, ry: -0.2 }));
  });
  for (let i = 0; i < 150; i++) {
    const t = (i + 0.5) / 150, a = t ** 0.8 * 44 + az() * 0.2, y = 1.7 + t * (alto - 2.1), q = en(t * 0.97) * (0.93 + az() * 0.14) + 0.05;
    lu.push([X + Math.sin(a) * q, Y + y, Z + Math.cos(a) * q, 0.105, i % 3 ? COLORES[i % 5] : '#ffe2a0', 7]);
  }
}
export function regalo(m, x, y, z, w, h, d, c, cinta, ry = 0) {
  m.en({ x, y, z, ry }, () => {
    m.bloque(w, h, d, c, { y: h / 2, r: 0.05 }).bloque(w + 0.08, h * 0.22, d + 0.08, c, { y: h * 0.92, r: 0.04 });
    m.caja(w * 0.17, h + 0.1, d + 0.1, cinta, { y: h / 2 + 0.03 }).caja(w + 0.1, h + 0.1, d * 0.17, cinta, { y: h / 2 + 0.03 });
    for (const s of [-1, 1]) m.pon(new T.TorusGeometry(w * 0.17, w * 0.055, 6, 14), cinta, { x: s * w * 0.17, y: h + w * 0.2, rz: s * 0.5, sy: 0.75 });
    m.esfera(w * 0.085, cinta, { y: h + w * 0.12, n: 8 });
  });
}
/** La carita de un osito de barro. */
function carita(m, R, fy, fz) {
  m.en({ y: fy, z: fz, s: R }, () => {
    m.esfera(1, '#fffaf2', { sx: 1.06, n: 18 });
    for (const l of [-1, 1]) m.esfera(0.36, '#fffaf2', { x: 0.72 * l, y: 0.74, z: -0.05, sz: 0.6, n: 10 }).esfera(0.22, '#f3b9a4', { x: 0.72 * l, y: 0.72, z: 0.13, sz: 0.5, n: 8 }).esfera(0.13, '#24110f', { x: 0.37 * l, y: 0.1, z: 0.92, sy: 1.25, sz: 0.5, n: 8 }).esfera(0.17, '#f6b8a6', { x: 0.66 * l, y: -0.24, z: 0.72, sz: 0.4, n: 8 });
    m.esfera(0.46, '#f7e6d2', { y: -0.27, z: 0.72, sy: 0.72, n: 12 }).esfera(0.17, '#3a211c', { y: -0.08, z: 1.14, sy: 0.72, sz: 0.6, n: 8 });
  });
}
/** Una figura del nacimiento, de pie. Sin `cofia`, el manto le queda de capa. */
export function figura(m, fx, fz, manto, tun, al, vuelve, { cofia = true, y = 0.16 } = {}) {
  m.en({ x: fx, z: fz, y, ry: vuelve, s: al }, () => {
    m.torno([[0, 0], [0.46, 0], [0.48, 0.12], [0.36, 0.62], [0.27, 0.86], [0, 0.9]], tun, { n: 18 });
    m.torno(cofia ? [[0.44, 0.06], [0.52, 0.08], [0.44, 0.62], [0.34, 0.92], [0.44, 1.12], [0.47, 1.36], [0.36, 1.6], [0, 1.72]] : [[0.5, 0.04], [0.57, 0.06], [0.46, 0.62], [0.34, 0.9], [0.2, 0.98]], manto, { n: 20, z: -0.13 });
    carita(m, 0.36, 1.2, 0.08);
    for (const l of [-1, 1]) m.tubo([[0.36 * l, 0.74, 0], [0.3 * l, 0.6, 0.3], [0.1 * l, 0.64, 0.42]], 0.105, manto, { n: 8, tramos: 6 }).esfera(0.11, '#fffaf2', { x: 0.08 * l, y: 0.65, z: 0.44, n: 8 });
  });
}
/** El nacimiento: un portal de palma con María, José, el Niño, el buey y la estrella. */
function nacimiento(m, v, ve, x, y, z, ry, s) {
  m.en({ x, y, z, ry, s }, () => v.en({ x, y, z, ry, s }, () => {
    m.bloque(5.0, 0.16, 2.9, '#caa36a', { y: 0.08, r: 0.06 });
    for (const [px, pz] of [[-2.1, -1.1], [2.1, -1.1], [-2.1, 1.0], [2.1, 1.0]]) m.cil(0.11, 0.09, 2.9, '#7a4b2c', { x: px, y: 1.55, z: pz, n: 8 });
    m.caja(4.2, 2.7, 0.08, '#c98f55', { y: 1.45, z: -1.15 });
    // Un farolito colgado alumbra la escena.
    m.cil(0.012, 0.012, 0.75, '#4a3026', { y: 3.35, z: 0.35, n: 4 }).cil(0.17, 0.05, 0.12, '#33404c', { y: 3.0, z: 0.35, n: 8 });
    v.cil(0.12, 0.12, 0.24, '#fff3d0', { y: 2.82, z: 0.35, n: 8 });
    for (let i = 0; i < 9; i++) m.caja(0.04, 2.2, 0.03, '#6f4526', { x: -1.9 + i * 0.475, y: 1.2, z: -1.09 });
    // El techo de palma.
    const az = semilla(61);
    for (const k of [1, -1]) {
      m.caja(5.1, 0.08, 1.8, '#a97c36', { y: 3.5, z: k * 0.78, rx: k * 0.62 });
      for (let f = 0; f < 5; f++) for (let i = 0; i < 27; i++) m.torno([[0, 0.05], [0.13, -0.1], [0.1, -0.5], [0, -0.78 - az() * 0.22]], ['#e8c873', '#d9b25a', '#c99e49', '#efd58a'][Math.floor(az() * 4)], { x: -2.55 + i * 0.196 + (f % 2) * 0.09, y: 4.02 - f * 0.23, z: k * (0.06 + f * 0.33), rx: -k * (0.94 + az() * 0.12), rz: (az() - 0.5) * 0.22, sz: 0.3, n: 5 });
    }
    m.tubo([[-2.6, 4.0, 0], [2.6, 4.0, 0]], 0.13, '#b3853a', { n: 7, tramos: 2 });
    // Todos son ositos: María, José y el Niño.
    figura(m, -1.02, 0.02, '#3f7fd0', '#fff3e0', 1.12, 0.45);
    figura(m, 1.02, 0, '#8a5a34', '#c98d4b', 1.22, -0.45);
    m.tubo([[1.62, 0.16, 0.45], [1.62, 1.75, 0.42], [1.5, 1.98, 0.42], [1.38, 1.82, 0.42]], 0.045, '#6b4022', { n: 6, tramos: 10 });
    // El Niño en su pesebre.
    m.en({ y: 0.16, z: 0.62 }, () => {
      for (const k of [-1, 1]) m.bloque(0.09, 0.8, 0.09, '#7a4b2c', { x: 0.36 * k, y: 0.26, rz: 0.55 }).bloque(0.09, 0.8, 0.09, '#7a4b2c', { x: 0.36 * k, y: 0.26, rz: -0.55 });
      m.pon(new T.SphereGeometry(1, 16, 8), '#f0cf6a', { y: 0.52, sx: 0.66, sy: 0.17, sz: 0.38 }).pon(new T.SphereGeometry(1, 14, 10), '#ffffff', { y: 0.67, x: 0.16, sx: 0.42, sy: 0.17, sz: 0.22 });
      m.en({ x: -0.27, y: 0.76, rx: -0.35 }, () => carita(m, 0.2, 0, 0));
    });
    // El buey, echado.
    m.en({ x: -1.62, y: 0.16, z: -0.5, ry: 0.7 }, () => {
      m.pon(new T.SphereGeometry(1, 16, 10), '#a86b42', { y: 0.36, sx: 0.42, sy: 0.38, sz: 0.62 }).esfera(0.27, '#a86b42', { y: 0.78, z: 0.6, n: 12 }).pon(new T.SphereGeometry(1, 12, 8), '#e9c3a0', { y: 0.68, z: 0.82, sx: 0.17, sy: 0.13, sz: 0.12 });
      for (const l of [-1, 1]) m.torno([[0, 0.24], [0.05, 0.1], [0.06, 0]], '#fff0d8', { x: 0.17 * l, y: 1.0, z: 0.58, rz: -0.5 * l, n: 6 }).esfera(0.03, '#2c1712', { x: 0.11 * l, y: 0.83, z: 0.82, n: 6 });
    });
    ve.en({ x, y, z, ry, s }, () => estrella(ve, 0.52, 0.22, 0.16, { y: 4.55, z: 0.15 }, 1.75));
  }));
}
/** Una flor de pascua en su maceta. */
let hojita;
/** (874) Una hoja de pascua: en punta, doblada por la vena y con la punta caída. Mide 1 de largo y 2 de ancho, con sus dos caras. */
const HOJA = () => {
  if (hojita) return hojita;
  const L = [[0, 0.16, 0], [0.24, 0.8, 0.07], [0.52, 1, 0.08], [0.78, 0.5, 0.02], [1, 0, -0.1]], q = [], i = [];
  for (const cara of [0, 1]) for (const [z, w, y] of L) q.push(-w, y + w * 0.13 - cara * 0.03, z, 0, y - cara * 0.03, z, w, y + w * 0.13 - cara * 0.03, z);
  for (let k = 0; k < 4; k++) for (const [d, da] of [[0, 1], [15, 0]]) for (const l of [0, 1]) {
    const a = d + k * 3 + l, b = a + 1, c = a + 3, e = b + 3, t = k < 3 ? [[a, c, b], [b, c, e]] : [[a, c, b]]; // en la punta las dos esquinas son la misma
    for (const [u, v, w] of t) i.push(...(da ? [u, v, w] : [u, w, v]));
  }
  hojita = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(q, 3)); hojita.setIndex(i); hojita.computeVertexNormals();
  return hojita;
};
function pascua(m, x, y, z, s, semi) {
  const az = semilla(semi);
  m.en({ x, y, z, s }, () => {
    m.torno([[0, 0], [0.34, 0], [0.46, 0.5], [0.52, 0.52], [0.52, 0.62], [0.4, 0.6], [0, 0.55]], '#c9683f', { n: 18 });
    const hoja = (a, alza, l, w, c, y0) => m.en({ y: y0, ry: a, rx: 0 }, () => m.pon(HOJA(), c, { rx: -alza, sx: w, sy: l * 0.5, sz: l * 1.06 }));
    for (let i = 0; i < 9; i++) hoja(i * 0.698 + az() * 0.3, 0.12 + az() * 0.2, 0.82, 0.22, i % 2 ? '#2c7d50' : '#246b44', 0.66);
    for (const [fx, fz, fy, k] of [[0, 0, 0.98, 1], [0.36, 0.16, 0.84, 0.78], [-0.34, 0.2, 0.86, 0.8], [0.04, -0.36, 0.86, 0.75]]) m.en({ x: fx, z: fz, y: fy - 0.66, s: k }, () => {
      for (let i = 0; i < 7; i++) hoja(i * 0.8976 + az() * 0.2, 0.34, 0.56, 0.16, i % 2 ? '#e2352f' : '#c92330', 0.66);
      for (let i = 0; i < 5; i++) hoja(i * 1.2566 + 0.4, 0.75, 0.34, 0.11, '#f0514a', 0.7);
      for (let i = 0; i < 5; i++) m.esfera(0.055, '#ffd45c', { x: Math.cos(i * 1.257) * 0.07, z: Math.sin(i * 1.257) * 0.07, y: 0.79, n: 6 });
    });
  });
}
/** Una corona de pino con su moño. */
export function corona(m, x, y, z, ry, r = 0.36) {
  m.en({ x, y, z, ry }, () => {
    m.pon(new T.TorusGeometry(r, r * 0.3, 6, 16), VERDE);
    for (let i = 0; i < 9; i++) m.esfera(r * 0.13, i % 3 ? ROJO : ORO, { x: Math.cos(i * 0.698) * r, y: Math.sin(i * 0.698) * r, z: r * 0.27, n: 6 });
    for (const s of [-1, 1]) m.pon(new T.TorusGeometry(r * 0.24, r * 0.085, 5, 9), ROJO, { x: s * r * 0.26, y: -r * 0.98, z: r * 0.3, rz: s * 0.5, sy: 0.7 }).bloque(r * 0.16, r * 0.55, 0.03, ROJO, { x: s * r * 0.16, y: -r * 1.35, z: r * 0.3, rz: s * 0.3, r: 0.01 });
  });
}

/** Los cohetes de las doce: suben con su estela y se abren sobre el lago. Todo lo cuenta el sombreador con el tiempo. */
export function cohetes(fuerza, ancho, cuantos = 9, ramas = 84, cola = 9) {
  const az = semilla(31), chispas = ramas * cola, n = cuantos * chispas, d = new Float32Array(n * 3), k = new Float32Array(n * 4);
  let y = 0, a = 0, v = 1, z = 0;
  for (let i = 0; i < n; i++) {
    // Cada rama es una chispa y su cola: el mismo rumbo, un poco más tarde.
    const j = Math.floor(i / cola) % ramas;
    if (i % cola === 0) [y, a, v, z] = [1 - (2 * (j + 0.5)) / ramas, j * 2.39996 + az() * 0.3, 0.88 + az() * 0.12, az()];
    const q = Math.sqrt(1 - y * y);
    d.set([q * Math.cos(a) * v, y * v, q * Math.sin(a) * v], i * 3);
    k.set([Math.floor(i / chispas), j / ramas, (i % cola) / cola, z], i * 4);
  }
  const g = new T.BufferGeometry(), alto = { value: 900 };
  g.setAttribute('position', new T.BufferAttribute(d, 3));
  g.setAttribute('k', new T.BufferAttribute(k, 4));
  const p = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uAlto: alto, uFuerza: fuerza, uAncho: ancho },
    vertexShader: `attribute vec4 k; uniform vec2 uAncho; uniform float uTiempo, uAlto, uFuerza, uMesa; varying vec3 vC; varying float vA;
      float h(float n){ return fract(sin(n*91.345)*4358.54); }
      vec3 tono(float n){ return n < .2 ? vec3(1.,.22,.14) : n < .4 ? vec3(1.,.62,.12) : n < .6 ? vec3(.16,.85,.42) : n < .8 ? vec3(.2,.5,1.) : vec3(1.,.28,.62); }
      void main(){
        float ciclo = 5.2, t0 = uTiempo + k.x*ciclo/${cuantos.toFixed(1)}, vez = floor(t0/ciclo), t = t0 - vez*ciclo, s = k.x*7.3 + vez*3.1;
        // Dónde se abre: sobre el lago, a un lado y otro de la montaña.
        vec3 c = vec3(mix(uAncho.x, uAncho.y, fract(k.x*.618 + h(s)*.25)), mix(48., 82., h(s + 1.7)), mix(-150., -85., h(s + 2.9)));
        c = mix(c, vec3(mix(-74., 78., fract(k.x*.618 + h(s)*.25)), mix(76., 104., h(s + 1.7)), mix(-52., 74., h(s + 2.9))), uMesa); // (622) sobre la maqueta
        float sube = 1.3, w = t - sube, clase = h(s + 5.3), sauce = step(.72, clase), R = mix(17., 27., h(s + 4.1))*(1. - .3*uMesa), a; vec3 p; float gordo = 1.;
        if (w < 0.) { // la estela de subida
          float q = k.y, u = clamp((t - q*.4)/sube, 0., 1.), e = 1. - (1. - u)*(1. - u);
          p = vec3(c.x + sin(e*9. + s)*.7, mix(3., c.y, e), c.z); a = step(k.z, .01)*step(.03, u)*pow(1. - q, 1.6)*.55*smoothstep(0., .25, -w); vC = vec3(1., .66, .28); gordo = .75;
        } else {
          float ww = max(w - k.z*mix(.34, .62, sauce)*smoothstep(0., .5, w), 0.), e = 1. - exp(-ww*mix(2.7, 2.1, sauce));
          vec3 dir = clase > .5 && sauce < .5 && k.y > .45 ? normalize(vec3(position.x, position.y*.08, position.z))*1.12 : position*(clase > .5 && sauce < .5 ? .5 : 1.);
          p = c + dir*R*e + vec3(0., -mix(2.1, 3.6, sauce)*ww*ww, 0.);
          float vive = mix(2.2, 3.3, sauce), titila = mix(1., .55 + .75*step(.4, fract(k.w*9. + uTiempo*(5. + k.w*4.))), smoothstep(vive*.45, vive*.7, w));
          a = smoothstep(0., .1, w)*(1. - smoothstep(vive*.5, vive, w))*pow(1. - k.z, 1.5)*titila*.62;
          float n = mod(k.x*2. + vez*3., 5.); vec3 A = tono(n/5. + .05), B = tono(fract(n/5. + .45)); vC = mix(clase > .5 && k.y > .45 ? B : A, vec3(1.,.6,.2), sauce);
          vC = mix(vec3(1.,.93,.78), vC, smoothstep(.05, .42, w)*(1. - .14*step(k.z, .01))); gordo = 1.25 - k.z*.75;
          // Recién abierto, las chispas están juntas y sumarían blanco: empiezan finas y tenues.
          float junta = smoothstep(.02, .42, w); a *= mix(.12, 1., junta); gordo *= mix(.55, 1., junta);
          // El fogonazo al abrirse, del color del cohete.
          if (k.y < .001 && k.z < .01) { p = c; a = exp(-w*5.5)*.3; gordo = 15.; vC = mix(A, B, .3); }
        }
        vA = a*uFuerza; vec4 q = modelViewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*q; gl_PointSize = clamp(uAlto*projectionMatrix[1][1]*.92*gordo/-q.z, 1.5, gordo > 5. ? 400. : 26.);
      }`,
    fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float r = length(gl_PointCoord*2. - 1.); gl_FragColor = vec4(vC*pow(max(1. - r, 0.), 1.35)*1.9*vA, 1.); }',
  }));
  p.frustumCulled = false;
  p.renderOrder = 1;
  p.userData.alto = alto;
  return p;
}
/** Volcancitos: fuentes de chispas en la plaza. Cada uno arde, se apaga y vuelve a prender a su ritmo. [x, y, z] */
function volcancitos(fuerza, lista, chispas = 320) {
  const az = semilla(77), n = lista.length * chispas, p = new Float32Array(n * 3), k = new Float32Array(n * 4);
  lista.forEach((l, i) => { for (let j = 0; j < chispas; j++) { p.set(l, (i * chispas + j) * 3); k.set([i, az(), az(), az()], (i * chispas + j) * 4); } });
  const g = new T.BufferGeometry(), alto = { value: 900 };
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('k', new T.BufferAttribute(k, 4));
  const m = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uAlto: alto, uFuerza: fuerza },
    vertexShader: `attribute vec4 k; uniform float uTiempo, uAlto, uFuerza; varying vec3 vC; varying float vA; void main(){
      float c = mod(uTiempo + k.x*4.3, 11.), arde = smoothstep(0., 1.6, c)*(1. - smoothstep(7.5, 9., c)), u = fract(uTiempo*(.5 + k.y*.35) + k.z), t = u*1.75, a = k.y*6.2832, v = mix(.3, 1., sqrt(k.w))*arde;
      vec3 q = position + vec3(cos(a)*t*.95*k.z, (8.2*t - 4.9*t*t)*v, sin(a)*t*.95*k.z);
      vC = mix(vec3(1.,.86,.5), vec3(1.,.36,.1), u); vA = arde*(1. - u)*step(position.y - .02, q.y)*uFuerza; vec4 e = modelViewMatrix*vec4(q, 1.); gl_Position = projectionMatrix*e; gl_PointSize = clamp(uAlto*projectionMatrix[1][1]*mix(.13, .07, u)/-e.z, 1.4, 18.); }`,
    fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float r = length(gl_PointCoord*2. - 1.); gl_FragColor = vec4(vC*pow(max(1. - r, 0.), 1.2)*1.6*vA, 1.); }',
  }));
  m.frustumCulled = false;
  m.renderOrder = 23;
  m.userData.alto = alto;
  return m;
}

/** @param {{ x: number, y: number, z: number, s: number }[]} pinos los pinos de la ladera, para encender algunos */
export function navidad(pinos) {
  const G = new T.Group(), m = new Modelo(), v = new Modelo(), ve = new Modelo(), lu = [], o = rellanos.osos;
  arbol(m, ve, lu, ARBOL, 9.4);
  const [ax, ay, azz] = ARBOL, y = ay + 0.1;
  for (const [dx, dz, w, h, d, c, ci, ry] of [[-1.95, 1.3, 1.0, 0.8, 0.9, '#3f8fe0', '#fff1dc', 0.3], [-0.85, 2.05, 0.8, 0.95, 0.8, ROJO, ORO, -0.2], [0.45, 2.0, 1.2, 0.55, 0.85, '#fff1dc', ROJO, 0.12], [1.75, 1.45, 0.85, 0.85, 0.85, '#3aa06a', ORO, -0.5], [0.5, 2.05, 0.6, 0.5, 0.6, ORO, ROJO, 0.7]])
    regalo(m, ax + dx, dz === 2.05 && w === 0.6 ? y + 0.6 : y, azz + dz, w, h, d, c, ci, ry);
  nacimiento(m, v, ve, NACE[0], PISO, NACE[1], -0.14, 0.78);
  for (const [x, z, k] of [[NACE[0] - 2.45, NACE[1] + 0.4, 0.95], [NACE[0] + 2.4, NACE[1], 0.95], [-49.9, 98.6, 1.1], [-46.6, 98.9, 0.9], [-42.3, 99.4, 0.85], [-19.9, 97.4, 1.15], [-18.9, 100.2, 0.95]]) pascua(m, x, PISO, z, k, Math.round(x * -7));
  // Los aleros con su tira de luces y las puertas con su corona.
  ALEROS.forEach(([a, b], i) => tira(m, lu, a, b, 0.07, 0.46, 0.1, i * 2));
  for (const [x, yy, z, ry] of PUERTAS) corona(m, x, yy, z, ry);
  corona(m, -51.2, PISO + 4.05, 95.95, 0, 0.62);
  // El frontón de la iglesia y el techo del kiosco, dibujados con luz.
  const F = [[-3.22, 5.0], [-3.05, 5.65], [-2.4, 5.86], [-1.75, 6.35], [-1.45, 7.1], [-1.05, 7.75], [-0.4, 8.12], [0.4, 8.12], [1.05, 7.75], [1.45, 7.1], [1.75, 6.35], [2.4, 5.86], [3.05, 5.65], [3.22, 5.0]];
  for (let i = 0; i < F.length - 1; i++) for (const t of [0.25, 0.75]) lu.push([-51.2 + mezcla(F[i][0], F[i + 1][0], t), PISO + mezcla(F[i][1], F[i + 1][1], t) + 0.24, 95.45, 0.1, (i * 2 + (t > 0.5 ? 1 : 0)) % 2 ? '#ffe2a0' : ROJO]);
  for (let i = 0; i < 24; i++) lu.push([-44.2 + Math.cos(i * 0.2618) * 2.72, PISO + 3.86 + ALERO, 96.6 + Math.sin(i * 0.2618) * 2.72, 0.1, COLORES[i % 5]]);
  // De farol en farol, el sendero.
  for (const l of [-1, 1]) {
    let ult = null;
    for (let i = 3; i < camino.length - 2; i += 6) {
      const q = camino[i], x = q.p.x + q.w.x * 1.38 * l, z = q.p.z + q.w.z * 1.38 * l, p = [x, q.p.y + q.k * 1.24 * l + 0.86, z];
      if (altura(x, z) < q.p.y - 0.75) { ult = null; continue; }
      if (ult && Math.hypot(p[0] - ult[0], p[2] - ult[2]) < 9) tira(m, lu, ult, p, 0.24, 1.05, 0.115, i);
      ult = p;
    }
  }
  // Unos cuantos pinos de la ladera, con sus luces en espiral.
  const az = semilla(8);
  let puestos = 0;
  for (const p of pinos) {
    if (puestos >= 34 || az() > 0.17 || p.y > 27) continue;
    puestos++;
    for (let i = 0; i < 15; i++) {
      const t = (i + 0.3) / 15, a = i * 2.05, r = p.s * mezcla(0.98, 0.1, t) * 1.02;
      lu.push([p.x + Math.sin(a) * r, p.y + p.s * mezcla(0.75, 3.55, t), p.z + Math.cos(a) * r, 0.05 + p.s * 0.045, i % 2 ? COLORES[(i + puestos) % 5] : '#ffe2a0', 5]);
    }
    lu.push([p.x, p.y + p.s * 3.8, p.z, 0.1 + p.s * 0.07, '#ffe9a8', 6]);
  }
  const quieto = new T.Mesh(m.geometria(), mate()), luz = new T.Mesh(v.geometria(), brillo({ vertexColors: true, fuerza: 1.4 })), oro = new T.Mesh(ve.geometria(), oroVivo());
  quieto.castShadow = quieto.receiveShadow = true;
  // Los regalos de los osos de la cumbre: de las 23:40 del 24 y todo el 25.
  const mr = new Modelo();
  regalo(mr, o.x - 3.1, o.y, o.z + 2.5, 1.15, 0.95, 1.0, ROJO, ORO, 0.25);
  regalo(mr, o.x + 0.36, o.y, o.z + 3.35, 0.9, 0.95, 0.85, '#2f9a62', '#fff1dc', -0.4); // le queda entre los pies al guía cuando se sientan en rueda (en-rueda.js)
  const regalos = new T.Mesh(mr.geometria(), mate()), fuerza = { value: 0 }, ancho = { value: new T.Vector2(-165, 130) }, co = cohetes(fuerza, ancho), CONOS = [[-49.6, PISO, 110.6], [-41.2, PISO, 111.6], [-32.4, PISO, 111.6]], mv = new Modelo();
  CONOS.forEach(([x, yy, z], i) => mv.torno([[0, 0], [0.24, 0], [0.24, 0.05], [0.07, 0.52], [0, 0.52]], (_x, py) => (Math.floor(py * 12) % 2 ? '#fff1dc' : ['#d9382f', '#2f8f5b', '#3f7fd0'][i]), { x, y: yy, z, n: 14 }));
  const conos = new T.Mesh(mv.geometria(), mate()), chispas = volcancitos(fuerza, CONOS.map(([x, yy, z]) => [x, yy + 0.52, z]));
  regalos.castShadow = true;
  const menudo = luces(lu), brillos = halos([[NACE[0] + 0.05, PISO + 1.75, NACE[1] + 0.4, 2.5], [ax, ay + 4, azz + 1, 7.5]], '#ffc860', 0.42), rayos = destellos([[ax, ay + 10.1, azz, 5.2], [NACE[0], PISO + 3.58, NACE[1] + 0.2, 2.3]]);
  G.add(quieto, luz, oro, menudo, brillos, rayos, regalos);
  G.traverse((h) => h.layers.set(1));
  // Las doce: los cohetes, que sí se reflejan en el lago, y los volcancitos de la plaza.
  const doce = new T.Group();
  doce.add(co, conos, chispas);
  conos.layers.set(1);
  chispas.layers.set(1);
  G.add(doce);
  return Object.assign(G, { regalos, doce, fuerza, ancho, puntos: [co.userData.alto, chispas.userData.alto] });
}
