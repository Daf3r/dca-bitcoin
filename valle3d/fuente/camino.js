// Las piezas con que se arma una ladera, sea la montaña que sea: una cinta con su perfil, el río con su salto y su poza, rellanos, puentes, ventanas, banderas,
// la cabaña, y lo que brilla. Lo que cada mundo levanta con ellas está en `ladera.js`.
import * as T from 'three';
import { LUZ_PROPIA } from './luz-propia.js';
import { LUZ, mate, NIEBLA, RUIDO, U } from './materiales.js';
import { altura, rellanos, rioAlto, rioBajo, arroyo, AGUA } from './terreno.js';
import { esDe } from './texturas.js';
import { Modelo, mezcla, paso, semilla, tope } from './util.js';
import { UA } from './agua.js';
import { boca } from './boca-cueva.js';

/** Extiende un perfil [[s, y], …] a lo largo de una cinta. `s` va a lo ancho y `y` sale de la ladera. */
export function barrido(c, perfil, de = 0, a = c.length - 1, puntas = true) {
  const pos = [], uv = [], ix = [], n = perfil.length, u = new T.Vector3(), up = new T.Vector3();
  let L = 0;
  for (let i = de; i <= a; i++) {
    const q = c[i], f = puntas ? Math.min(1, (i - de + 0.15) / 1.4, puntas === 'inicio' ? 1 : (a - i + 0.15) / 1.4) : (q.a ?? 1);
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


/** Vidrios y bombillas: de día, un color mate; de noche, encendidos. `vertexColors` da el color de día; `cuerda`: 1 si se apaga con la corriente; -1 si es fuego, que no sabe de faroles ni de cortes. */
export function brillo({ dia = '#ffffff', noche = '#ffc765', fuerza = 1.15, vertexColors = false, side = T.FrontSide, cuerda = 0 } = {}) {
  const m = new T.MeshBasicMaterial({ color: dia, vertexColors, side, fog: false });
  const uNocheC = { value: new T.Color(noche).multiplyScalar(fuerza) };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uNocheC, uCuerda: { value: cuerda } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uPaseo; varying vec3 vMundo; ' + (LUZ_PROPIA.pareja ?? '') + 'varying float vAz;').replace('#include <fog_vertex>', 'vec4 mm = vec4(transformed,1.);\n#ifdef USE_INSTANCING\nmm = instanceMatrix*mm;\n#endif\nvMundo = (modelMatrix*mm).xyz; vAz = fract(sin(floor((vMundo.x - uPaseo*step(200., vMundo.z))*.7)*12.9 + floor(vMundo.z*.5)*7.3)*437.5);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMundo; ${LUZ_PROPIA.pareja ?? ''}varying float vAz; uniform vec3 uNocheC, uLuz; uniform float uCuerda; ${NIEBLA} ${LUZ}${LUZ_PROPIA.cabeza}`)
      .replace('#include <opaque_fragment>', `float en = smoothstep(vAz*.5, vAz*.5 + .35, uFaroles);
        // Lo que de día es claro (faroles, vitrales) conserva su color al encenderse; el vidrio oscuro se vuelve ámbar.
        vec3 enc = uNocheC*(.86 + .14*vAz); float claro = 1.;
        #ifdef USE_COLOR
          claro = smoothstep(.42, .62, max(vColor.r, vColor.g)); enc = mix(enc, vColor.rgb*vec3(1.35, 1.02, .62)*1.1, claro);
          // (878) El vidrio refleja: el cielo por arriba, lo verde por abajo, y una franja clara en diagonal que se corre al moverse quien mira.
          if (claro < .9) { vec3 nV = normalize(cross(dFdx(vMundo), dFdy(vMundo))), dV = normalize(vMundo - cameraPosition), rV = reflect(dV, nV); vec2 uV = vec2(abs(nV.x) > abs(nV.z) ? vMundo.z : vMundo.x, vMundo.y);
            float hV = smoothstep(-.05, .16, rV.y + .05*sin(rV.x*17. + rV.z*9.) + .03*sin(rV.x*41. + 1.)), kV = (1. - claro)*step(abs(nV.y), .5), fV = fract(uV.x*.42 + uV.y*.30 + dot(cameraPosition.xz, vec2(.021, .013))), bV = smoothstep(.30, .33, fV)*smoothstep(.52, .49, fV) + smoothstep(.57, .59, fV)*smoothstep(.65, .63, fV);
            outgoingLight = mix(outgoingLight, mix(vec3(.030,.075,.060), mix(vec3(.16,.40,.55), uNiebla, .45), hV), kV*(.34 + .50*pow(1. - abs(dot(dV, nV)), 2.5))); outgoingLight += uNiebla*bV*kV*(.09 + .19*hV); }
        #endif
        if (uCuerda > -.5) en *= prendido(vMundo, ${LUZ_PROPIA.farol ?? 'claro'}, vAz)*(1. - uCuerda*uPueblo.w); // (533) las bombillas de colores van con la corriente
        outgoingLight = mix(outgoingLight*mix(vec3(1.), uLuz, .35)*mix(vec3(1.), vec3(.24,.28,.42), uNoche), enc, en); // de noche, apagado es oscuro${LUZ_PROPIA.color}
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

/** El agua del río: cómo se mueve cada punto y de qué color va. `tipo`, 1 donde cae. */
const AGUAS = {
  vertice: 'attribute float tipo; varying vec2 vS; varying vec3 vMundo; varying float vT; void main(){ vS = uv; vT = tipo; vMundo = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  color: `float s = abs(vS.x); float v = mix(1.1, 5.2, vT); float y = vS.y*mix(1., .55, vT) - uTiempo*v;
      vec3 c = mix(uRio, uRioBajo, .25 + .5*ruido(vec2(vS.x*2.4, vS.y*.5 - uTiempo*.5)));
      float f = ruido(vec2(vS.x*mix(4.5, 8., vT), y*.8)); c = mix(c, uEspuma, smoothstep(mix(.70,.36,vT), mix(.84,.70,vT), f)*mix(.62, .95, vT));
      c += uBrillo*smoothstep(.80, .92, ruido(vec2(vS.x*2.2 + uTiempo*.3, vS.y*2.6 - uTiempo*1.6)))*.30*(1. - vT);
      c = mix(c, uEspuma, smoothstep(.80, 1., s + (ruido(vec2(vS.y*1.6, uTiempo*.6 + vS.x*9.)) - .5)*.25)*.55);`,
};
/** El río entero. `agua`, lo suyo (AGUAS); `cae`, cuánto se pone blanca en cada punto de una cinta (0, si nada), `hueco`, lo oscuro de la cueva (boca-cueva.js), `ancho`, el de cada tramo donde empieza y donde acaba; `penas`, las piedras de más, en la misma malla, y `piel`, su grano (860); `gradas`, quien arma el tramo de abajo a su manera (reino/canal.js). (830) `tonos` y `piedra`, las del borde de la poza; `techo`, las de la boca de la cueva, y `mas`, lo que un mapa le pone al arroyo. */
export function rio({ agua = AGUAS, cae: blanca = () => 0, hueco, ancho: [a0, a1, b0, b1] = [0.42, 0.8, 0.8, 0.95], penas = (_m) => {}, piel, gradas, piedras: tonos = ['#8197a6', '#6b8294'], piedra = roca, techo, mas } = {}) {
  const G = new T.Group();
  const m = new T.ShaderMaterial({
    uniforms: { ...U, ...UA }, side: T.DoubleSide,
    vertexShader: agua.vertice,
    fragmentShader: `varying vec2 vS; varying vec3 vMundo; varying float vT; uniform vec3 uRio, uRioBajo, uEspuma, uBrillo; ${NIEBLA} ${RUIDO} ${agua.cabeza ?? ''}
      void main(){ ${agua.color}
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
    g.setAttribute('tipo', new T.BufferAttribute(Float32Array.from({ length: p.count }, (_, k) => blanca(c, Math.floor(k / n))), 1));
    g.setAttribute('uv', new T.BufferAttribute(g.attributes.uv.array, 2));
    return new T.Mesh(g, m);
  };
  // El último tramo del río se hunde en la laguna para que no quede un escalón.
  // Sobre una copia: el terreno usa los mismos puntos, y cada vez que se armaba el valle en la página el río quedaba más hundido y la orilla, corrida.
  const bajo = rioBajo.map((q, i) => {
    const t = paso(rioBajo.length - 7, rioBajo.length - 1, i), p = q.p.clone();
    p.y = mezcla(p.y, AGUA + 0.05, t);
    return { ...q, p, k: q.k * (1 - t) };
  });
  // El desagüe: la poza se vierte en el tramo de abajo, sin corte.
  const po = rellanos.poza, p0 = bajo[2], sale = [];
  for (let i = 0; i < 6; i++) {
    const t = i / 6, p = new T.Vector3(mezcla(po.x + 0.4, p0.p.x, t), mezcla(po.y + 0.44, p0.p.y + 0.16, t * t), mezcla(po.z + 0.7, p0.p.z, t)), d = new T.Vector3(p0.p.x - po.x, 0, p0.p.z - po.z).normalize().lerp(p0.t, t * t).normalize();
    sale.push({ p, t: d, w: new T.Vector3(-d.z, 0, d.x), k: p0.k * t * t });
  }
  G.add(cinta(rioAlto, a0, a1, -0.3, 'inicio', 0.42), gradas ? new T.Mesh(gradas([...sale, ...bajo.slice(2)]), m) : cinta([...sale, ...bajo.slice(2)], b0, b1, -0.34, false));
  // El salto: una cortina que cae del final del tramo alto a la poza.
  const a = rioAlto.at(-1).p.clone(), b = rellanos.poza.clone(), n = 10, pos = [], uv = [], ix = [], tipo = [];
  a.y += 0.14;
  const cae = new T.Vector3(b.x - 0.1, b.y, b.z - 1.2);
  for (let i = 0; i <= n; i++) {
    const t = i / n, h = Math.min(1, t * 1.6), x = mezcla(a.x, cae.x, h), z = mezcla(a.z, cae.z, 1 - (1 - h) ** 2), y = mezcla(a.y, cae.y - 0.1, t ** 1.7);
    for (let j = 0; j <= 4; j++) {
      const s = j / 2 - 1;
      pos.push(x + s * mezcla(0.95, 1.42, t), y + (1 - s * s) * 0.06, z + (1 - s * s) * 0.34 + 0.12);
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
    pi.pon(piedra(i), tonos[az() < 0.5 ? 0 : 1], { x, y: b.y + 0.1, z, s: Math.sin(an) < -0.2 ? s * 1.9 : s, ry: az() * 6 });
  }
  mas?.(pi, G, m, bajo);
  boca(pi, roca, hueco, techo); // (552) la entrada de la cueva
  penas(pi);
  const piedras = new T.Mesh(pi.geometria(), mate({}, piel));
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
  // (874) Gastada en las aristas, oscura al pie, clara arriba, con musgo donde mira al cielo y el grano de la piedra: era un cristal liso.
  const n = g.attributes.normal, c = new Float32Array(p.count * 3), suave = new Map(), de = (k) => `${p.getX(k).toFixed(2)},${p.getZ(k).toFixed(2)},${p.getY(k).toFixed(2)}`, V = new T.Vector3(), W = new T.Vector3();
  for (let k = 0; k < p.count; k++) { const q = de(k); if (!suave.has(q)) suave.set(q, [new T.Vector3(), az()]); suave.get(q)[0].add(V.fromBufferAttribute(n, k)); }
  for (let k = 0; k < p.count; k++) {
    const [q, t] = suave.get(de(k)), arriba = W.copy(q).normalize().y, l = (0.86 + t * 0.26) * mezcla(0.56, 1.1, tope((p.getY(k) + 0.3) / 0.9)), verde = paso(0.45, 0.95, arriba) * paso(0.35, 0.75, t) * 0.7;
    c.set([l * (1 - 0.40 * verde), l * (1 - 0.06 * verde), l * (1 - 0.62 * verde)], k * 3);
    V.fromBufferAttribute(n, k).lerp(W, 0.5).normalize(); n.setXYZ(k, V.x, V.y, V.z);
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  return (rocas[i] = esDe(g, 'piedra'));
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
    m.bloque(5.1, 0.2, 2.5, '#d9583a', { y: 2.98, z: 0.93 * s, rx: 0.72 * s, r: 0.05, de: 'tejuela' });
    for (let k = 0; k < 4; k++) m.bloque(5.16, 0.1, 0.62, k % 2 ? '#e8714a' : '#cf4f34', { y: 2.98 - (k - 1.5) * 0.4 + 0.12, z: (0.93 + (k - 1.5) * 0.46 + 0.06) * s, rx: 0.79 * s, r: 0.04, de: 'tejuela' });
  }
  m.cil(0.16, 0.16, 5.2, '#b8432c', { y: 3.86, rz: Math.PI / 2, n: 8 });
  m.bloque(0.7, 1.7, 0.7, '#8e9aa0', { x: -1.2, y: 3.9, z: -0.7, r: 0.08 }).bloque(0.9, 0.2, 0.9, '#6d7b84', { x: -1.2, y: 4.8, z: -0.7, r: 0.05 });
  m.bloque(0.95, 1.65, 0.16, '#5c3019', { x: 0.1, y: 0.88, z: 1.58, r: 0.05 }).bloque(1.2, 0.14, 0.24, MADC, { x: 0.1, y: 1.78, z: 1.6, r: 0.04 });
  m.esfera(0.07, '#ffce5a', { x: 0.4, y: 0.85, z: 1.7, n: 8 });
  for (const x of [-1.25, 1.35]) ventana(m, v, x, 1.15, 1.58, 0.75, 0.75, MADC);
  m.bloque(1.7, 0.16, 0.8, '#cdbb95', { x: 0.1, y: 0.06, z: 2.05, r: 0.05 });
}
/** Los tonos del zócalo de un rellano: la tapa y sus dos piedras. */
export const PIEDRA = ['#b9b7a4', '#9aa6a8', '#84959c'], NEVADA = ['#eef4fa', '#c3d3e2', '#aebfd1'];
/** El rellano de un campamento: su tapa y un zócalo de bloques de piedra que lo remata por delante. */
export function repisa(m, p, rx, rz, [tapa, a1, a2] = PIEDRA) {
  const az = semilla(Math.round(p.x * 10)), n = Math.round(rx * 5.2);
  m.pon(new T.CylinderGeometry(1, 0.94, 0.5, 40), tapa, { x: p.x, y: p.y - 0.12, z: p.z, sx: rx * 0.985, sz: rz * 0.985 });
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283;
    if (Math.sin(a) < -0.5) continue;
    m.bloque((6.283 * rx) / n + 0.02, 0.55 + az() * 0.12, 0.6, az() < 0.5 ? a1 : a2, { x: p.x + Math.cos(a) * rx, y: p.y - 0.1 + az() * 0.05, z: p.z + Math.sin(a) * rz, ry: -a + Math.PI / 2, r: 0.09 });
  }
}
/** Prisma triangular: el hastial de un tejado a dos aguas. */
export function prisma(w, h, d) {
  const s = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]);
  return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);
}
/** Las ventanas que se han puesto, con su centro, hacia dónde dan, lo que miden, su escala, a cuánto del centro queda el vidrio y si terminan en arco o son redondas: las de las casas las usa la tele (ventanas-vivas.js). @type {Map<string, { p: T.Vector3, n: T.Vector3, w: number, h: number, e: number, z: number, arco: boolean, redonda: boolean }>} */
export const VENTANAS = new Map();
/** Apunta una ventana. @param {T.Matrix4} M donde está, con su giro @param {boolean} [redonda] */
export function apuntaVentana(M, w, h, z = 0.034, arco = false, redonda = false) {
  const e = M.getMaxScaleOnAxis(), p = new T.Vector3().setFromMatrixPosition(M);
  VENTANAS.set(p.toArray().map((q) => q.toFixed(1)).join(), { p, n: new T.Vector3().setFromMatrixColumn(M, 2).normalize(), w: w * e, h: h * e, e, z, arco, redonda });
}
/** Ventana con marco, cruz y vidrio que se enciende. */
export function ventana(m, v, x, y, z, w, h, marco, o = {}) {
  const g = 0.09;
  m.en({ x, y, z, ry: o.ry || 0 }, () => {
    m.raso = true; // (864) va contra la pared, que ya hace la sombra
    m.bloque(w + g * 2, g * 1.5, 0.16, marco, { y: h / 2, r: 0.03 }).bloque(w + g * 2.6, g * 1.6, 0.24, marco, { y: -h / 2, r: 0.03 });
    for (const s of [-1, 1]) m.bloque(g * 1.5, h, 0.14, marco, { x: (s * w) / 2, r: 0.03 });
    m.caja(0.055, h, 0.09, marco).caja(w, 0.055, 0.09, marco);
    m.raso = false;
  });
  apuntaVentana(m.m.clone().multiply(new T.Matrix4().makeRotationY(o.ry || 0).setPosition(x, y, z)), w, h);
  const antes = v.m;
  v.m = m.m.clone();
  v.en({ x, y, z, ry: o.ry || 0 }, () => v.caja(w, h, 0.05, o.vidrio || '#3f7480'));
  v.m = antes;
}
/** Banderas que ondean: el paño se mueve en el sombreador; el mástil está quieto. `luz`: de noche, cada bandera izada se alumbra desde el pie. */
export const NARANJA = '#ff8420';
export function banderas(b, { luz = false, hasta = [22, 42], baja = 3.9, giroTorre = 0 } = {}) {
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
      p.pon(tela, color, { de: 'tela' });
      const tono = color === NARANJA ? '#fff3dc' : '#6e3410';
      p.pon(pico(0.03), tono, { de: 'tela' }).pon(pico(-0.03), tono, { de: 'tela' });
    });
  }
  const palo = new T.Mesh(m.geometria(), mate()), g = p.geometria();
  // La distancia al mástil va en `hueso`: así cada paño ondea desde su asta.
  const px = g.attributes.position, hu = g.attributes.hueso;
  for (let i = 0; i < px.count; i++) {
    const d = b.map((k) => [px.getX(i) - k[0], Math.abs(px.getY(i) - k[1] - k[3])]).filter(([dx, dy]) => dx > -0.1 && dx < 6 && dy < 3).map(([dx]) => dx);
    hu.setX(i, Math.min(...d));
  }
  const CUAL = `position.y < ${hasta[0]}. ? uIza.x : position.y < ${hasta[1]}. ? uIza.y : uIza.z`; // de qué campamento es: `hasta`, lo más alto que llega la de cada uno
  // La punta de la segunda tela roza la peña del reino. Se orienta el despliegue, sin mover el mástil ni girar el viento.
  const giro = giroTorre * Math.PI / 180;
  const pano = new T.Mesh(g, mate({ side: T.DoubleSide }, {
    cabezaV: `attribute float hueso; uniform vec3 uIza;${luz ? ' varying float vIza;' : ''}`, ...(luz && { cabeza: 'varying float vIza;', brillo: 'outgoingLight += diffuseColor.rgb*vec3(1.,.80,.58)*uNoche*vIza*.85;' }),
    // (773) La primera bandera se despliega al salir del pie de la ladera. Bordado y tela siguen el mismo viento.
    vertice: `${luz ? `vIza = ${CUAL}; ` : ''}float fb = hueso; float on = sin(fb*2.1 - uTiempo*3.1 + position.y*.5 + position.x*.05);
      transformed.z += on*.17*fb*.55; transformed.y += sin(fb*1.3 - uTiempo*2.2)*.05*fb - fb*fb*.012;
      float iza = ${CUAL}; bool primera = position.y < ${hasta[0]}.;
      float abre = primera ? smoothstep(.1, .7, iza) : smoothstep(0., .5, iza);
      transformed.x -= fb*(1. - abre);
      ${giro ? `if (!primera && position.y < ${hasta[1]}.) {
        transformed.x += fb*abre*(${(Math.cos(giro) - 1).toFixed(8)});
        transformed.z += fb*abre*(${Math.sin(giro).toFixed(8)});
      }` : ''}
      transformed.y -= (1. - iza)*(primera ? ${baja.toFixed(1)} : 4.6);`,
    normal: 'nm = normalize(nm + vec3(cos(vMundo.x*2.1 - uTiempo*3.1)*.35, 0., 0.));',
  }));
  pano.userData.entera = true; // se dobla al ondear: con menos cortes, el bordado se saldría del paño (detalle.js)
  palo.castShadow = pano.castShadow = true;
  const G = new T.Group();
  G.add(palo, pano);
  G.userData.pano = pano;
  G.userData.puntas = b.map(([x, y, z, alto, s]) => [x + 1.4 * s, y + alto - 1.05 * s, z]); // (809) el medio de cada tela, izada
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
