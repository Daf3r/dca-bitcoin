// Lo que va tallado en la montaña: el camino encendido hasta «Tú» (sus faroles, en faroles.js), el río con el salto, los refugios y el observatorio.
import * as T from 'three';
import { LUZ, mate, NIEBLA, RUIDO, U } from './materiales.js';
import { altura, camino, rellanos, rioAlto, rioBajo, arroyo, AGUA } from './terreno.js';
import { Modelo, mezcla, paso, semilla } from './util.js';
import { UA } from './agua.js';
import { boca } from './boca-cueva.js';

/** Extiende un perfil [[s, y], …] a lo largo de una cinta. `s` va a lo ancho y `y` sale de la ladera. */
export function barrido(c, perfil, de = 0, a = c.length - 1, puntas = true) {
  const pos = [], uv = [], ix = [], n = perfil.length, u = new T.Vector3(), up = new T.Vector3();
  let L = 0;
  for (let i = de; i <= a; i++) {
    const q = c[i], f = puntas ? Math.min(1, (i - de + 0.15) / 1.4, puntas === 'inicio' ? 1 : (a - i + 0.15) / 1.4) : 1;
    u.set(q.w.x, q.k, q.w.z).normalize();
    up.crossVectors(q.t, u).normalize();
    if (up.y < 0) up.negate();
    if (i > de) L += c[i - 1].p.distanceTo(q.p);
    for (const [s, y] of perfil) {
      pos.push(q.p.x + u.x * s * f + up.x * y, q.p.y + u.y * s * f + up.y * y, q.p.z + u.z * s * f + up.z * y);
      uv.push(s, L);
    }
    if (i < a) for (let j = 0; j < n - 1; j++) {
      const k = (i - de) * n + j;
      ix.push(k, k + n, k + 1, k + 1, k + n, k + n + 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  // La cara de arriba tiene que mirar hacia arriba.
  if (g.attributes.normal.getY(Math.floor(n / 2) + n * 4) < 0) {
    for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
    g.setIndex(ix);
    g.computeVertexNormals();
  }
  return g;
}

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
  const m = new T.Mesh(ensancha(cama), mate({ side: T.DoubleSide }, EN_MESA));
  m.receiveShadow = true;
  G.add(m);
  // Lo recorrido: luz de brasa con el centro claro y un pulso que sube despacio. Lo que falta: piedra con su raya.
  const luz = new T.ShaderMaterial({
    uniforms: { ...U }, vertexShader: 'attribute vec3 mesa; uniform float uMesa; varying vec2 vS; varying vec3 vMundo; void main(){ vS = uv; vMundo = position + mesa*uMesa; gl_Position = projectionMatrix*modelViewMatrix*vec4(vMundo,1.); }',
    fragmentShader: `varying vec2 vS; varying vec3 vMundo; uniform float uTu; ${NIEBLA} void main(){ if (vS.y > uTu + .35 - vS.x*vS.x*.7) discard; float s = abs(vS.x)/.68; vec3 c = mix(vec3(1.,.66,.20), vec3(1.,.30,.035), smoothstep(.12, 1., s)); c = mix(c, vec3(1.,.86,.52), smoothstep(.34, .02, s)*.8);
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

/** Vidrios y bombillas: de día, un color mate; de noche, encendidos. `vertexColors` da el color de día; `cuerda`: 1 si se apaga con la corriente; -1 si es fuego, que no sabe de faroles ni de cortes. */
export function brillo({ dia = '#ffffff', noche = '#ffc765', fuerza = 1.15, vertexColors = false, side = T.FrontSide, cuerda = 0 } = {}) {
  const m = new T.MeshBasicMaterial({ color: dia, vertexColors, side, fog: false });
  const uNocheC = { value: new T.Color(noche).multiplyScalar(fuerza) };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uNocheC, uCuerda: { value: cuerda } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uPaseo; varying vec3 vMundo; varying float vAz;').replace('#include <fog_vertex>', 'vec4 mm = vec4(transformed,1.);\n#ifdef USE_INSTANCING\nmm = instanceMatrix*mm;\n#endif\nvMundo = (modelMatrix*mm).xyz; vAz = fract(sin(floor((vMundo.x - uPaseo*step(200., vMundo.z))*.7)*12.9 + floor(vMundo.z*.5)*7.3)*437.5);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMundo; varying float vAz; uniform vec3 uNocheC, uLuz; uniform float uCuerda; ${NIEBLA} ${LUZ}`)
      .replace('#include <opaque_fragment>', `float en = smoothstep(vAz*.5, vAz*.5 + .35, uFaroles);
        // Lo que de día es claro (faroles, vitrales) conserva su color al encenderse; el vidrio oscuro se vuelve ámbar.
        vec3 enc = uNocheC*(.86 + .14*vAz); float claro = 1.;
        #ifdef USE_COLOR
          claro = smoothstep(.42, .62, max(vColor.r, vColor.g)); enc = mix(enc, vColor.rgb*vec3(1.35, 1.02, .62)*1.1, claro);
        #endif
        if (uCuerda > -.5) en *= prendido(vMundo, claro, vAz)*(1. - uCuerda*uPueblo.w); // (533) las bombillas de colores van con la corriente
        outgoingLight = mix(outgoingLight*mix(vec3(1.), uLuz, .35)*mix(vec3(1.), vec3(.24,.28,.42), uNoche), enc, en); // de noche, apagado es oscuro
        #include <opaque_fragment>
        gl_FragColor.rgb = conNiebla(gl_FragColor.rgb, vMundo);`);
  };
  m.customProgramCacheKey = () => 'brillo';
  return m;
}
/** Halos de luz: cuadros que miran a la cámara, en una sola llamada. Solo se ven cuando oscurece. `brasa`: los de la orilla, que se encienden hasta donde va «Tú». */
export function halos(lista, color, fuerza = 0.5, brasa = null) {
  const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1);
  g.index = b.index;
  g.setAttribute('position', b.attributes.position);
  g.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(lista.flat()), 4));
  g.instanceCount = lista.length;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uC: { value: new T.Color(color) }, uF: { value: fuerza }, uHasta: brasa?.uHasta ?? { value: 1e9 } },
    vertexShader: 'attribute vec4 en; varying vec2 vP; uniform float uTiempo, uHasta; varying float vT; ' + LUZ + ' void main(){ vP = position.xy*2.; vec4 p = modelViewMatrix*vec4(en.xyz,1.); vec3 m = (modelMatrix*vec4(en.xyz, 1.)).xyz; if (m.z < 200.) m = en.xyz; p.xy += position.xy*en.w*2.; p.z += .35; vT = (.92 + .08*sin(uTiempo*1.7 + en.x*3. + en.z))*step(en.x, uHasta)*prendido(m, step(2.6, en.y)*step(93., en.z), fract(sin(en.x*12.9)*437.5))*(1. - uPueblo.w*step(m.x, -8.)*step(60., m.z)*step(m.z, 200.)*step(en.w, .9)); gl_Position = projectionMatrix*p; }',
    fragmentShader: 'varying vec2 vP; varying float vT; uniform vec3 uC; uniform float uF, uFaroles; void main(){ float r = length(vP); float a = pow(max(1. - r, 0.), 2.2); gl_FragColor = vec4(uC*a*uF*uFaroles*vT, 1.); }',
  }));
  m.frustumCulled = false;
  m.renderOrder = 20;
  m.layers.set(1);
  m.onBeforeRender = () => { g.instanceCount = m.material.uniforms.uFaroles.value > 0.004 ? lista.length : 0; }; // (631) apagados no se ven: de día no se dibujan
  return m;
}

export function rio() {
  const G = new T.Group();
  const m = new T.ShaderMaterial({
    uniforms: { ...U, ...UA }, side: T.DoubleSide,
    vertexShader: 'attribute float tipo; varying vec2 vS; varying vec3 vMundo; varying float vT; void main(){ vS = uv; vT = tipo; vMundo = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 vS; varying vec3 vMundo; varying float vT; uniform vec3 uRio, uRioBajo, uEspuma, uBrillo; ${NIEBLA} ${RUIDO}
      void main(){ float s = abs(vS.x); float v = mix(1.1, 5.2, vT); float y = vS.y*mix(1., .55, vT) - uTiempo*v;
      vec3 c = mix(uRio, uRioBajo, .25 + .5*ruido(vec2(vS.x*2.4, vS.y*.5 - uTiempo*.5)));
      float f = ruido(vec2(vS.x*mix(4.5, 8., vT), y*.8)); c = mix(c, uEspuma, smoothstep(mix(.70,.36,vT), mix(.84,.70,vT), f)*mix(.62, .95, vT));
      c += uBrillo*smoothstep(.80, .92, ruido(vec2(vS.x*2.2 + uTiempo*.3, vS.y*2.6 - uTiempo*1.6)))*.30*(1. - vT);
      c = mix(c, uEspuma, smoothstep(.80, 1., s + (ruido(vec2(vS.y*1.6, uTiempo*.6 + vS.x*9.)) - .5)*.25)*.55);
      gl_FragColor = vec4(conNiebla(c, vMundo), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  const cinta = (c, w0, w1, y, puntas, sube = 0) => {
    const g = barrido(c, [[-1, y], [-0.5, y + 0.03], [0, y + 0.05], [0.5, y + 0.03], [1, y]], 0, c.length - 1, puntas), p = g.attributes.position, n = 5;
    for (let i = 0; i < c.length; i++) {
      const w = mezcla(w0, w1, i / (c.length - 1)), q = c[i].p, alza = sube * paso(c.length - 8, c.length - 2, i);
      for (let j = 0; j < n; j++) {
        const k = i * n + j;
        p.setX(k, q.x + (p.getX(k) - q.x) * w);
        p.setZ(k, q.z + (p.getZ(k) - q.z) * w);
        p.setY(k, q.y + y + alza + (p.getY(k) - q.y - y) * w * 0.6);
      }
    }
    g.setAttribute('tipo', new T.BufferAttribute(new Float32Array(p.count).fill(0), 1));
    g.setAttribute('uv', new T.BufferAttribute(g.attributes.uv.array, 2));
    return new T.Mesh(g, m);
  };
  // El último tramo del río se hunde en la laguna para que no quede un escalón.
  rioBajo.forEach((q, i) => {
    const t = paso(rioBajo.length - 7, rioBajo.length - 1, i);
    q.p.y = mezcla(q.p.y, AGUA + 0.05, t);
    q.k *= 1 - t;
  });
  // El desagüe: la poza se vierte en el tramo de abajo, sin corte.
  const po = rellanos.poza, p0 = rioBajo[2], sale = [];
  for (let i = 0; i < 6; i++) {
    const t = i / 6, p = new T.Vector3(mezcla(po.x + 0.4, p0.p.x, t), mezcla(po.y + 0.66, p0.p.y + 0.16, t * t), mezcla(po.z + 0.7, p0.p.z, t)), d = new T.Vector3(p0.p.x - po.x, 0, p0.p.z - po.z).normalize().lerp(p0.t, t * t).normalize();
    sale.push({ p, t: d, w: new T.Vector3(-d.z, 0, d.x), k: p0.k * t * t });
  }
  G.add(cinta(rioAlto, 0.42, 0.8, -0.3, 'inicio', 0.42), cinta([...sale, ...rioBajo.slice(2)], 0.8, 0.95, -0.34, false));
  // El salto: una cortina que cae del final del tramo alto a la poza.
  const a = rioAlto.at(-1).p.clone(), b = rellanos.poza.clone(), n = 10, pos = [], uv = [], ix = [], tipo = [];
  a.y += 0.14;
  const cae = new T.Vector3(b.x - 0.1, b.y, b.z - 1.2);
  for (let i = 0; i <= n; i++) {
    const t = i / n, h = Math.min(1, t * 1.6), x = mezcla(a.x, cae.x, h), z = mezcla(a.z, cae.z, 1 - (1 - h) ** 2), y = mezcla(a.y, cae.y - 0.1, t ** 1.7);
    for (let j = 0; j <= 4; j++) {
      const s = j / 2 - 1;
      pos.push(x + s * mezcla(0.85, 1.25, t), y + (1 - s * s) * 0.06, z + (1 - s * s) * 0.34 + 0.12);
      uv.push(s, t * 5);
      tipo.push(1);
      if (i < n && j < 4) {
        const k = i * 5 + j;
        ix.push(k, k + 5, k + 1, k + 1, k + 5, k + 6);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('tipo', new T.Float32BufferAttribute(tipo, 1));
  g.setIndex(ix);
  G.add(new T.Mesh(g, m));
  // La poza, con su espuma y sus piedras.
  const poza = new T.CircleGeometry(2.9, 28).rotateX(-Math.PI / 2).translate(b.x + 0.2, b.y + 0.3, b.z), q = poza.attributes.uv;
  for (let i = 0; i < q.count; i++) q.setXY(i, Math.hypot(q.getX(i) - 0.5, q.getY(i) - 0.5) * 1.9, Math.atan2(q.getY(i) - 0.5, q.getX(i) - 0.5) * 2);
  poza.setAttribute('tipo', new T.BufferAttribute(new Float32Array(q.count), 1));
  G.add(new T.Mesh(poza, m));
  const az = semilla(5), pi = new Modelo();
  for (let i = 0; i < 15; i++) {
    const an = -0.4 + (i / 15) * 6.283, R = 3.0 + az() * 0.5, x = b.x + 0.2 + Math.cos(an) * R, z = b.z + Math.sin(an) * R, s = 0.42 + az() * 0.5;
    if (Math.cos(an - Math.atan2(rioBajo[2].p.z - b.z, rioBajo[2].p.x - b.x)) > 0.72) continue; // por ahí sale el agua
    pi.pon(roca(i), az() < 0.5 ? '#8197a6' : '#6b8294', { x, y: b.y + 0.1, z, s: Math.sin(an) < -0.2 ? s * 1.9 : s, ry: az() * 6 });
  }
  boca(pi, roca); // (552) la entrada de la cueva
  const piedras = new T.Mesh(pi.geometria(), mate());
  piedras.castShadow = piedras.receiveShadow = true;
  G.add(piedras);
  void arroyo;
  return G;
}
const rocas = [];
/** Una piedra de caras planas; hay seis distintas. */
export function roca(i) {
  i %= 6;
  if (rocas[i]) return rocas[i];
  const az = semilla(40 + i), g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position, m = new Map();
  for (let k = 0; k < p.count; k++) {
    const c = [p.getX(k), p.getY(k), p.getZ(k)].map((v) => v.toFixed(3)).join();
    if (!m.has(c)) m.set(c, 0.78 + az() * 0.4);
    const s = m.get(c);
    p.setXYZ(k, p.getX(k) * s * 1.15, Math.max(-0.35, p.getY(k) * s * 0.8), p.getZ(k) * s);
  }
  g.computeVertexNormals();
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3));
  return (rocas[i] = g);
}

/** Refugio de 100k, torre de 1M y observatorio de la cumbre. Devuelve la malla, los vidrios y las banderas. */
const MAD = '#a8683a', MADO = '#7a4526', MADC = '#d39a5b';
/** La cabaña de troncos, con la puerta al frente; los vidrios van en `v`. */
export function cabana(m, v) {
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
    m.cil(0.21, 0.21, 4.5, i % 2 ? MAD : '#b87643', { y: 0.2 + i * 0.36, z: 1.35 * s, rz: Math.PI / 2, n: 8 });
    m.cil(0.21, 0.21, 3.3, i % 2 ? '#b87643' : MAD, { x: 1.95 * s, y: 0.38 + i * 0.36, rx: Math.PI / 2, n: 8 });
  }
  m.caja(3.9, 2.1, 2.6, MADO, { y: 1.05 });
  for (const s of [-1, 1]) m.pon(prisma(3.3, 1.5, 0.3), '#b87643', { x: 1.85 * s, y: 2.2, ry: Math.PI / 2 });
  for (const s of [-1, 1]) {
    m.bloque(5.1, 0.2, 2.5, '#d9583a', { y: 2.98, z: 0.93 * s, rx: 0.72 * s, r: 0.05 });
    for (let k = 0; k < 4; k++) m.bloque(5.16, 0.1, 0.62, k % 2 ? '#e8714a' : '#cf4f34', { y: 2.98 - (k - 1.5) * 0.4 + 0.12, z: (0.93 + (k - 1.5) * 0.46 + 0.06) * s, rx: 0.79 * s, r: 0.04 });
  }
  m.cil(0.16, 0.16, 5.2, '#b8432c', { y: 3.86, rz: Math.PI / 2, n: 8 });
  m.bloque(0.7, 1.7, 0.7, '#8e9aa0', { x: -1.2, y: 3.9, z: -0.7, r: 0.08 }).bloque(0.9, 0.2, 0.9, '#6d7b84', { x: -1.2, y: 4.8, z: -0.7, r: 0.05 });
  m.bloque(0.95, 1.65, 0.16, '#5c3019', { x: 0.1, y: 0.88, z: 1.58, r: 0.05 }).bloque(1.2, 0.14, 0.24, MADC, { x: 0.1, y: 1.78, z: 1.6, r: 0.04 });
  m.esfera(0.07, '#ffce5a', { x: 0.4, y: 0.85, z: 1.7, n: 8 });
  for (const x of [-1.25, 1.35]) ventana(m, v, x, 1.15, 1.58, 0.75, 0.75, MADC);
  m.bloque(1.7, 0.16, 0.8, '#cdbb95', { x: 0.1, y: 0.06, z: 2.05, r: 0.05 });
}
export function refugios() {
  const m = new Modelo(), v = new Modelo(), b = [], ha = [];
  const repisa = (p, rx, rz, nieve) => {
    // Un zócalo de bloques de piedra remata el rellano por delante.
    const az = semilla(Math.round(p.x * 10)), n = Math.round(rx * 5.2);
    m.pon(new T.CylinderGeometry(1, 0.94, 0.5, 40), nieve ? '#eef4fa' : '#b9b7a4', { x: p.x, y: p.y - 0.12, z: p.z, sx: rx * 0.985, sz: rz * 0.985 });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283;
      if (Math.sin(a) < -0.5) continue;
      m.bloque((6.283 * rx) / n + 0.02, 0.55 + az() * 0.12, 0.6, nieve ? (az() < 0.5 ? '#c3d3e2' : '#aebfd1') : az() < 0.5 ? '#9aa6a8' : '#84959c', { x: p.x + Math.cos(a) * rx, y: p.y - 0.1 + az() * 0.05, z: p.z + Math.sin(a) * rz, ry: -a + Math.PI / 2, r: 0.09 });
    }
  };
  // 100k: la cabaña de troncos.
  const c = rellanos.cabana;
  repisa(c, 5.7, 3.9);
  m.en({ x: c.x + 0.2, y: c.y + 0.14, z: c.z - 0.4, s: 1.12 }, () => cabana(m, v));
  b.push([c.x + 3.9, c.y, c.z - 0.9, 7, 1.25, NARANJA]);
  ha.push([c.x + 0.3, c.y + 1.6, c.z + 2, 4.6]);
  // 1M: la torre vigía sobre patas.
  const t = rellanos.torre;
  repisa(t, 5, 3.3);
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
    m.cil(2.05, 0.18, 1.35, '#2f8a72', { y: 4.78, n: 8 }).cil(2.12, 2.05, 0.14, '#246b5a', { y: 4.1, n: 8 }).esfera(0.2, '#ffce5a', { y: 5.5, n: 10 });
  });
  b.push([t.x + 2.7, t.y, t.z - 0.9, 8.8, 1.25, NARANJA]);
  ha.push([t.x, t.y + 3.9, t.z + 1.2, 4]);
  // La cumbre: el observatorio.
  const o = rellanos.cumbre;
  repisa(o, 4.3, 3.4, true);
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
  repisa(mi, 3.1, 2.75);
  const sale = camino.reduce((a, q) => { const d = Math.hypot(q.p.x - mi.x, q.p.z - mi.z) + Math.abs(q.p.y - mi.y) * 1.5; return d < a[0] ? [d, q] : a; }, [1e9])[1], hacia = new T.Vector3(mi.x - sale.p.x, 0, mi.z - sale.p.z).normalize();
  puente(m, sale.p.clone().addScaledVector(hacia, 1.35).setY(sale.p.y + 0.15), new T.Vector3(mi.x, mi.y + 0.2, mi.z).addScaledVector(hacia, -2.7));
  const malla = new T.Mesh(m.geometria(), mate()), vidrio = new T.Mesh(v.geometria(), brillo({ vertexColors: true }));
  malla.castShadow = malla.receiveShadow = true;
  return { malla, vidrio, halos: ha, banderas: banderas(b) };
}
/** Puente de `a` a `b`: un arco suave de tablas que se apoya en la ladera donde ella sube más, con sus postes y sus cuerdas. */
function puente(m, a, b) {
  const largo = a.distanceTo(b), n = Math.max(6, Math.round(largo / 0.42)), dir = b.clone().sub(a), ry = Math.atan2(dir.x, dir.z), w = new T.Vector3(Math.cos(ry), 0, -Math.sin(ry)).multiplyScalar(0.62);
  const en = (t, alto = 0, l = 0) => { const p = a.clone().addScaledVector(dir, t); p.y = Math.max(p.y + Math.sin(t * Math.PI) * 0.75, altura(p.x, p.z) + 0.2) + alto; return p.addScaledVector(w, l); };
  for (let i = 0; i <= n; i++) {
    const p = en(i / n);
    m.bloque(1.36, 0.1, 0.33, i % 3 ? '#c98f52' : '#b47a40', { x: p.x, y: p.y, z: p.z, ry, rx: -Math.atan2(en(Math.min(1, (i + 0.5) / n)).y - en(Math.max(0, (i - 0.5) / n)).y, Math.hypot(dir.x, dir.z) / n), r: 0.03 });
  }
  for (const l of [-1, 1]) {
    for (const [t, y] of [[0, 1.15], [1, 1.15]]) { const p = en(t, 0, l); m.cil(0.12, 0.1, 1.9, '#7a4526', { x: p.x, y: p.y + y - 0.75, z: p.z, n: 7 }).esfera(0.13, '#ffce5a', { x: p.x, y: p.y + y + 0.22, z: p.z, n: 8 }); }
    m.tubo(Array.from({ length: 9 }, (_, i) => en(i / 8, 1.05 - Math.sin((i / 8) * Math.PI) * 0.28, l).toArray()), 0.05, '#e6cf9c', { n: 5, tramos: 20 });
    for (let i = 1; i < 8; i++) m.tubo([en(i / 8, 0, l).toArray(), en(i / 8, 1.05 - Math.sin((i / 8) * Math.PI) * 0.28, l).toArray()], 0.028, '#e6cf9c', { n: 4, tramos: 1, tapas: false });
  }
}
/** Prisma triangular: el hastial de un tejado a dos aguas. */
export function prisma(w, h, d) {
  const s = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]);
  return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);
}
/** Ventana con marco, cruz y vidrio que se enciende. */
export function ventana(m, v, x, y, z, w, h, marco, o = {}) {
  const g = 0.09;
  m.en({ x, y, z, ry: o.ry || 0 }, () => {
    m.bloque(w + g * 2, g * 1.5, 0.16, marco, { y: h / 2, r: 0.03 }).bloque(w + g * 2.6, g * 1.6, 0.24, marco, { y: -h / 2, r: 0.03 });
    for (const s of [-1, 1]) m.bloque(g * 1.5, h, 0.14, marco, { x: (s * w) / 2, r: 0.03 });
    m.caja(0.055, h, 0.09, marco).caja(w, 0.055, 0.09, marco);
  });
  const antes = v.m;
  v.m = m.m.clone();
  v.en({ x, y, z, ry: o.ry || 0 }, () => v.caja(w, h, 0.05, o.vidrio || '#3f7480'));
  v.m = antes;
}
/** Banderas que ondean: el paño se mueve en el sombreador; el mástil está quieto. */
const NARANJA = '#ff8420';
function banderas(b) {
  const m = new Modelo(), p = new Modelo();
  const NX = 12, w = 3.15, h = 1.85, tela = new T.PlaneGeometry(w, h, NX, 6).translate(w / 2, 0, 0);
  // El corte en cola de golondrina.
  const q = tela.attributes.position;
  for (let i = 0; i < q.count; i++) q.setX(i, q.getX(i) - 0.6 * (1 - Math.abs(q.getY(i)) / (h / 2)) * Math.max(0, (q.getX(i) / w - 0.55) / 0.45));
  // La montañita de la app (`montana.js: bordado-cima`), a la escala del paño.
  const BORDADO = [[1.4, -14.6], [4.4, -18], [6.4, -15.5], [7.6, -16.6], [9, -14], [7.9, -14.2], [7.3, -15.1], [6.3, -14.3], [4.3, -16.5], [2.5, -14.5]];
  const pico = (d) => {
    let g = new T.ShapeGeometry(new T.Shape(BORDADO.map(([x, y]) => new T.Vector2((x - 0.45) * 0.265, (-y - 15.95) * 0.345))), 1).toNonIndexed();
    // Más cortes, para que el dibujo se doble con el paño.
    for (let k = 0; k < 2; k++) g = parte(g);
    return g.translate(0, 0, d);
  };
  for (const [x, y, z, alto, s, color] of b) {
    m.cil(0.09, 0.07, alto, '#8a5a34', { x, y: y + alto / 2, z, n: 8 }).esfera(0.17, '#ffce5a', { x, y: y + alto + 0.08, z, n: 10 });
    p.en({ x: x + 0.05, y: y + alto - 1.05 * s, z, s }, () => {
      p.pon(tela, color);
      const tono = color === NARANJA ? '#fff3dc' : '#6e3410';
      p.pon(pico(0.03), tono).pon(pico(-0.03), tono);
    });
  }
  const palo = new T.Mesh(m.geometria(), mate()), g = p.geometria();
  // La distancia al mástil va en `hueso`: así cada paño ondea desde su asta.
  const px = g.attributes.position, hu = g.attributes.hueso;
  for (let i = 0; i < px.count; i++) {
    const d = b.map((k) => [px.getX(i) - k[0], Math.abs(px.getY(i) - k[1] - k[3])]).filter(([dx, dy]) => dx > -0.1 && dx < 6 && dy < 3).map(([dx]) => dx);
    hu.setX(i, Math.min(...d));
  }
  const pano = new T.Mesh(g, mate({ side: T.DoubleSide }, {
    cabezaV: 'attribute float hueso; uniform vec3 uIza;',
    vertice: 'float fb = hueso; float on = sin(fb*2.1 - uTiempo*3.1 + position.y*.5 + position.x*.05); transformed.z += on*.17*fb*.55; transformed.y += sin(fb*1.3 - uTiempo*2.2)*.05*fb - fb*fb*.012; float iza = position.y < 22. ? uIza.x : position.y < 42. ? uIza.y : uIza.z; transformed.x -= fb*(1. - smoothstep(0., .5, iza)); transformed.y -= (1. - iza)*4.6;', // (484) sin izar, plegada al pie del asta
    normal: 'nm = normalize(nm + vec3(cos(vMundo.x*2.1 - uTiempo*3.1)*.35, 0., 0.));',
  }));
  pano.userData.entera = true; // se dobla al ondear: con menos cortes, el bordado se saldría del paño (detalle.js)
  palo.castShadow = pano.castShadow = true;
  const G = new T.Group();
  G.add(palo, pano);
  G.userData.pano = pano;
  return G;
}
function parte(g) {
  const p = g.attributes.position, r = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + 1);
    c.fromBufferAttribute(p, i + 2);
    const ab = a.clone().lerp(b, 0.5), bc = b.clone().lerp(c, 0.5), ca = c.clone().lerp(a, 0.5);
    for (const t of [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]]) for (const v of t) r.push(v.x, v.y, v.z);
  }
  const n = new T.BufferGeometry();
  n.setAttribute('position', new T.Float32BufferAttribute(r, 3));
  n.computeVertexNormals();
  return n;
}
void altura;
