// (622) El corte de la maqueta: hasta dónde llega el valle cuando se pone sobre la mesa, y cómo se recorta cada pieza por ese borde. Se corta la forma,
// no el dibujo: un recorte en el sombreador lo pagarían todas las vistas en el iPhone. El suelo se parte justo por la línea; de lo demás (árboles,
// matas, sillares) se queda lo que cabe entero, así que nada sale cortado por la mitad.
import * as T from 'three';
import { SUYA } from './maqueta-suya.js';
import { mate, NIEBLA, RUIDO, U } from './materiales.js';
import { VUELTA_VELERO } from './mundo.js';
import { AGUA, altura } from './terreno.js';

const { abs, atan2, cos, hypot, max, min, PI, sign, sin } = Math;
/** El borde: un rectángulo de esquinas redondas. Al poniente quedan enteras la plaza y la playa; al frente, el prado; atrás, la orilla de la montaña. */
export const BORDE = { x0: -101, x1: 103, z0: -86, z1: 134, r: 11 };
/** Hasta dónde baja la tierra: ahí empieza la madera. */
export const HONDO = -13.5;
const CX = (BORDE.x0 + BORDE.x1) / 2, CZ = (BORDE.z0 + BORDE.z1) / 2, MX = (BORDE.x1 - BORDE.x0) / 2, MZ = (BORDE.z1 - BORDE.z0) / 2;
export const CENTRO = [CX, CZ];

/** Cuántos metros faltan para el borde: positivo, dentro. */
export function alBorde(x, z) {
  const a = abs(x - CX) - MX + BORDE.r, b = abs(z - CZ) - MZ + BORDE.r;
  return BORDE.r - hypot(max(a, 0), max(b, 0)) - min(max(a, b), 0);
}
/** (711) Por dónde va el velero en el segundo `t`: [x, z, hacia dónde mira]. Va por el agua de su mapa (mundo.js), y en todos igual de rápido. */
export function velero(t) {
  const [x, z, rx, rz] = VUELTA_VELERO, u = (t * 1.18) / rz;
  return [x + cos(u) * rx, z + sin(u) * rz, atan2(-cos(u) * rz, -sin(u) * rx)];
}
/** Cuánto más grande que en el lago. */
export const TALLA_VELERO = 1.3;
/** El contorno, `mas` metros más afuera: puntos [x, z] en orden, sin repetir el primero. `B`: el de otra pieza, como la del faro. */
export function contorno(mas = 0, n = 9, B = BORDE) {
  const l = [], r = B.r + mas, CX = (B.x0 + B.x1) / 2, CZ = (B.z0 + B.z1) / 2, MX = (B.x1 - B.x0) / 2, MZ = (B.z1 - B.z0) / 2;
  for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, PI * 1.5]]) for (let i = 0; i <= n; i++) {
    const a = a0 + (i / n) * (PI / 2);
    l.push([CX + sx * (MX - B.r) + cos(a) * r, CZ + sz * (MZ - B.r) + sin(a) * r]);
  }
  return l;
}
const LADOS = (() => { const l = contorno(); return l.map(([x, z], i) => { const [a, b] = l[(i + 1) % l.length], d = hypot(a - x, b - z), nx = -(b - z) / d, nz = (a - x) / d; return [nx, nz, nx * x + nz * z]; }).filter((q) => Number.isFinite(q[0])); })();

/**
 * Parte una malla por el borde. Devuelve la pieza y los tramos que quedaron justo en la línea: [xa, ya, za, xb, yb, zb].
 * @param {T.BufferGeometry} g
 */
export function parte(g) {
  const nombres = Object.keys(g.attributes).filter((k) => k !== 'uv'), At = nombres.map((k) => g.attributes[k]), P = g.attributes.position, tramos = [];
  const datos = At.map(() => []), sitio = new Int32Array(P.count).fill(-1), falta = new Float32Array(P.count), I = [], total = g.index ? g.index.count : P.count;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); let d = 1e9; for (const [nx, nz, c] of LADOS) { const q = nx * x + nz * z - c; if (q < d) d = q; } falta[i] = d; }
  let n = 0;
  const de = (i) => At.map((a) => Array.from({ length: a.itemSize }, (_, k) => a.getComponent(i, k)));
  const pone = (v) => { v.forEach((q, k) => datos[k].push(...q)); return n++; };
  const viejo = (i) => (sitio[i] < 0 ? (sitio[i] = pone(de(i))) : sitio[i]);
  const pos = nombres.indexOf('position');
  for (let t = 0; t < total; t += 3) {
    const v = [0, 1, 2].map((k) => (g.index ? g.index.getX(t + k) : t + k));
    if (v.every((i) => falta[i] >= 0)) { I.push(...v.map(viejo)); continue; }
    if (v.every((i) => falta[i] < -12)) continue; // ninguna cara del terreno mide tanto
    let poli = v.map(de);
    for (const [nx, nz, c] of LADOS) {
      const d = poli.map((q) => nx * q[pos][0] + nz * q[pos][2] - c);
      if (d.every((x) => x >= 0)) continue;
      const sale = [];
      poli.forEach((q, i) => {
        const j = (i + 1) % poli.length;
        if (d[i] >= 0) sale.push(q);
        if (d[i] >= 0 !== d[j] >= 0) { const u = d[i] / (d[i] - d[j]); sale.push(q.map((a, k) => a.map((x, m) => x + (poli[j][k][m] - x) * u))); }
      });
      poli = sale;
      if (poli.length < 3) break;
    }
    if (poli.length < 3) continue;
    const ix = poli.map(pone);
    for (let i = 1; i < ix.length - 1; i++) I.push(ix[0], ix[i], ix[i + 1]);
    poli.forEach((q, i) => {
      const a = q[pos], b = poli[(i + 1) % poli.length][pos];
      if (hypot(a[0] - b[0], a[2] - b[2]) < 1e-3) return;
      if (LADOS.some(([nx, nz, c]) => abs(nx * a[0] + nz * a[2] - c) < 1e-3 && abs(nx * b[0] + nz * b[2] - c) < 1e-3)) tramos.push([...a, ...b]);
    });
  }
  const s = new T.BufferGeometry();
  nombres.forEach((k, i) => s.setAttribute(k, new T.BufferAttribute(new Float32Array(datos[i]), At[i].itemSize)));
  s.setIndex(I);
  return { g: s, tramos };
}

/** De una siembra, los que caben enteros. `aire`: cuánto se aparta del borde por cada metro de talla. `null`: ya cabía toda. */
export function cabe(im, aire = 0.9, deja = () => true) {
  const M = new T.Matrix4(), van = [];
  for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M); const e = M.elements; if (alBorde(e[12], e[14]) > aire * M.getMaxScaleOnAxis() && deja(e[12], e[13], e[14])) van.push(i); }
  if (van.length === im.count) return null;
  const entera = im.geometry.userData.entera ?? im.geometry, forma = entera.userData.deMesa?.() ?? entera; // (876) la que cada mapa guarde para la mesa
  const s = new T.InstancedMesh(forma, im.material, max(1, van.length)), C = new T.Color();
  s.count = van.length;
  const copia = () => van.forEach((i, j) => { im.getMatrixAt(i, M); s.setMatrixAt(j, M); if (im.instanceColor) { im.getColorAt(i, C); s.setColorAt(j, C); } });
  copia();
  Object.assign(s, { castShadow: im.castShadow, receiveShadow: im.receiveShadow, frustumCulled: im.frustumCulled });
  s.layers.mask = im.layers.mask;
  s.computeBoundingSphere();
  // El maquilishuat y los demás cambian de color con el mes.
  s.userData.copia = () => { copia(); s.instanceMatrix.needsUpdate = true; if (s.instanceColor) s.instanceColor.needsUpdate = true; };
  return s;
}
/** De una malla, los triángulos que cumplen `si(x, y, z)` en sus tres puntas. */
export function soloDonde(o, si) {
  const g = o.geometry.userData.entera ?? o.geometry, P = g.attributes.position, bien = new Uint8Array(P.count), I = [], v = new T.Vector3(), total = g.index ? g.index.count : P.count;
  o.updateWorldMatrix(true, false);
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); bien[i] = Number(si(v.x, v.y, v.z)); }
  for (let t = 0; t < total; t += 3) { const [a, b, c] = [0, 1, 2].map((k) => (g.index ? g.index.getX(t + k) : t + k)); if (bien[a] && bien[b] && bien[c]) I.push(a, b, c); }
  const s = new T.BufferGeometry();
  for (const [k, a] of Object.entries(g.attributes)) s.setAttribute(k, a);
  s.setIndex(I);
  const m = new T.Mesh(s, o.material);
  Object.assign(m, { castShadow: o.castShadow, receiveShadow: o.receiveShadow, matrixAutoUpdate: false });
  m.matrix.copy(o.matrixWorld);
  m.layers.mask = o.layers.mask;
  return m;
}

/**
 * El canto: por cada tramo del borde, la tierra desde el suelo hasta la madera y, donde el suelo queda bajo el agua, el agua cortada encima.
 * `corte`: a qué altura empieza ahí, y si es tierra (0), agua (1) o la loma del túnel (2). `B`: el borde de la pieza.
 */
export function canto(tramos, loma = [], B = BORDE) {
  const pos = [], nor = [], corte = [], ix = [];
  const pared = (a, b, ya, yb, za, zb, clase, fuera = 0) => {
    const [nx, nz] = afuera((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, B), q = pos.length / 3, sx = nx * fuera, sz = nz * fuera;
    pos.push(a[0] + sx, ya, a[1] + sz, b[0] + sx, yb, b[1] + sz, a[0] + sx, za, a[1] + sz, b[0] + sx, zb, b[1] + sz);
    for (let i = 0; i < 4; i++) nor.push(nx, 0, nz);
    corte.push(ya, clase, yb, clase, ya, clase, yb, clase);
    // Que mire hacia fuera, venga el tramo en el orden que venga.
    if ((b[0] - a[0]) * nz - (b[1] - a[1]) * nx > 0) ix.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); else ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
  };
  for (const [xa, ya, za, xb, yb, zb] of tramos) {
    const a = [xa, za], b = [xb, zb];
    pared(a, b, ya, yb, HONDO, HONDO, 0);
    if (min(ya, yb) >= AGUA) continue;
    // Donde el suelo cruza la línea del agua, el agua acaba en punta.
    const u = max(ya, yb) > AGUA ? (AGUA - ya) / (yb - ya) : null, m = u === null ? null : [xa + (xb - xa) * u, za + (zb - za) * u];
    const [p, yp, q, yq] = m === null ? [a, ya, b, yb] : ya < yb ? [a, ya, m, AGUA] : [m, AGUA, b, yb];
    pared(p, q, AGUA, AGUA, yp, yq, 1, 0.02);
  }
  // La loma se apoya en el suelo: solo se ve lo que asoma de él.
  for (const [xa, ya, za, xb, yb, zb] of loma) { const a = altura(xa, za) - 0.3, b = altura(xb, zb) - 0.3; if (ya > a || yb > b) pared([xa, za], [xb, zb], max(ya, a), max(yb, b), a, b, 2, 0.05); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('corte', new T.Float32BufferAttribute(corte, 2));
  g.setIndex(ix);
  return g;
}
/** Hacia dónde mira el borde en ese punto. */
function afuera(x, z, B) {
  const CX = (B.x0 + B.x1) / 2, CZ = (B.z0 + B.z1) / 2, a = abs(x - CX) - (B.x1 - B.x0) / 2 + B.r, b = abs(z - CZ) - (B.z1 - B.z0) / 2 + B.r, l = a > 0 && b > 0 ? hypot(a, b) : 1;
  if (a > 0 && b > 0) return [(sign(x - CX) * a) / l, (sign(z - CZ) * b) / l];
  return a > b ? [sign(x - CX), 0] : [0, sign(z - CZ)];
}
const K = SUYA.capas;
/** Las capas de la tierra, como en una maqueta de escuela: zacate, tierra negra, barro con piedritas, talpetate claro y roca. */
export const materialCanto = (UA) => mate({ vertexColors: false, uniforms: UA }, {
  cabezaV: 'attribute vec2 corte; varying vec2 vCorte;', vertice: 'vCorte = corte;', seco: true,
  cabeza: `varying vec2 vCorte; uniform vec3 uAgua, uAguaBaja, uBrillo; uniform float uSeca;\n${RUIDO}`,
  color: /* glsl */ `
    float a = vMundo.x + vMundo.z*1.03, hondo = vCorte.x - vMundo.y, f = 0.;
    if (vCorte.y > .5 && vCorte.y < 1.5) {
      // Agua cortada, como resina: clara arriba y cada vez más honda, con unas burbujas.
      float b = smoothstep(.0, 5.2, hondo); vec3 c = mix(mix(uAguaBaja, vec3(1.), .16), uAgua*.72, b);
      vec2 q = vec2(a, vMundo.y)*.62; vec2 i = floor(q), r = azar2(i); float d = length(fract(q) - .25 - r*.5);
      c += uBrillo*.16*step(.8, azar1(i + 3.))*(smoothstep(.13, .10, d) - .6*smoothstep(.10, .06, d));
      c = mix(c, mix(uBrillo, vec3(1.), .3), smoothstep(.16, .06, hondo)*.8);
      diffuseColor.rgb = c; f = 1.;
    } else {
      // Cada capa ondea por su lado y sigue un poco la forma del suelo.
      float bajoAgua = step(vCorte.x, ${(AGUA - 0.15).toFixed(2)}), y = mix(hondo, 1.5 - vMundo.y, .42) + (ruido(vec2(a*.10, 2.)) - .5)*2.6 + (ruido(vec2(a*.41, 9.)) - .5)*.8, g = ruido(vec2(a*2.6, vMundo.y*2.6));
      vec3 negra = vec3(${K.negra}), barro = vec3(${K.barro}), clara = vec3(${K.clara}), roca = vec3(${K.roca});
      vec3 c = mix(negra, barro, smoothstep(1.7, 2.0, y));
      c = mix(c, clara, smoothstep(5.0, 5.3, y)); c = mix(c, barro*.72, smoothstep(6.6, 6.8, y)*smoothstep(7.5, 7.3, y)); c = mix(c, roca, smoothstep(9.3, 9.6, y));
      if (vCorte.y > 1.5) c = mix(c, mix(barro*.8, vec3(${K.peña})*1.3, smoothstep(2.2, 3.0, hondo + (g - .5))), smoothstep(.9, 1.3, hondo));
      c *= .86 + .24*g; c *= 1. - .16*smoothstep(.40, .5, abs(fract(y*.72 + ruido(vec2(a*.2, 4.))*.4) - .5));
      // Piedritas metidas en el barro, y guijarros más grandes en la roca.
      vec2 q = vec2(a, vMundo.y*1.35)*mix(.72, .42, step(9.4, y)), i = floor(q), r = azar2(i); float d = length((fract(q) - .28 - r*.44)*vec2(1., 1.25)), t = .10 + .17*r.x, hay = step(.52, azar1(i + 5.))*step(2.3, y);
      c = mix(c, mix(vec3(${K.piedra}), vec3(${K.guijarro}), r.y)*(1.12 - .5*smoothstep(-.2, .2, .28 + r.y*.44 - fract(q.y))), hay*smoothstep(t, t*.78, d));
      // El zacate asoma en el filo; bajo el agua, arena.
      vec3 filo = mix(mix(vec3(${K.filo}), vec3(${K.seco}), uSeca), vec3(${K.fondo}), bajoAgua);
      c = mix(c, filo, smoothstep(.62, .42, hondo + (g - .5)*.5 + (ruido(vec2(a*1.1, 7.)) - .5)*.34));
      diffuseColor.rgb = c*mix(uTinte, vec3(1.), .35);
    }`,
  // El agua guarda su color aunque le dé la sombra.
  brillo: 'if (vCorte.y > .5 && vCorte.y < 1.5) outgoingLight = mix(outgoingLight, diffuseColor.rgb*mix(.92, .8, uNoche), .72);',
});

/** El agua de la maqueta: la misma del lago, sin espejo. Un segundo valle dibujado del revés costaba más de sesenta llamadas y desde arriba no se nota. */
export function resina(lago, piezas = [BORDE]) {
  const g = new T.ShapeGeometry(piezas.map((B) => new T.Shape(contorno(0.01, 9, B).map(([x, z]) => new T.Vector2(x, -z))))).rotateX(-PI / 2), { uAlturas, uLim, uAgua, uAguaBaja, uBrillo } = lago.material.uniforms;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, uAlturas, uLim, uAgua, uAguaBaja, uBrillo },
    vertexShader: 'varying vec3 vMundo; void main(){ vMundo = (modelMatrix*vec4(position, 1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vMundo, 1.); }',
    fragmentShader: /* glsl */ `
      uniform sampler2D uAlturas; uniform vec4 uLim; uniform vec3 uAgua, uAguaBaja, uBrillo, uLuzDe; uniform float uLluvia; varying vec3 vMundo;
      ${NIEBLA}
      ${RUIDO}
      void main(){
        vec3 P = vMundo, v = normalize(P - cameraPosition); float t = uTiempo; vec2 lu = (P.xz - uLim.xy)/uLim.zw;
        float hondo = 5.; if (lu.x > 0. && lu.x < 1. && lu.y > 0. && lu.y < 1.) hondo = P.y - texture2D(uAlturas, lu).r;
        vec2 q = P.xz*.34; float a = ruido(q + vec2(t*.10, t*.07)), b = ruido(q*2.1 - vec2(t*.12, -t*.05));
        vec3 n = normalize(vec3((a - .5)*.20 + (b - .5)*.12, 1., (ruido(q*1.3 + 9. - t*.08) - .5)*.22));
        vec3 c = mix(uAguaBaja, uAgua, smoothstep(.1, 3.0, hondo));
        c = mix(c, uAgua*1.18, smoothstep(.46, .62, a*.6 + b*.4)*.35*smoothstep(1.2, 3., hondo));
        // A ras refleja el cuarto; y la luz de la hora le saca un brillo.
        c = mix(c, uNiebla, .46*pow(1. - max(-v.y, 0.), 3.));
        // El sol y la luna solo dejan destellos finos: con el agua cortada, un brillo entero era una mancha blanca (y de noche parecía nieve).
        float s = max(dot(reflect(v, n), normalize(uLuzDe)), 0.); c += uBrillo*smoothstep(.84, 1., s)*smoothstep(.72, .92, ruido(vec2(P.x*.34 - t*.08, P.z*1.1 + t*.12)))*mix(.13, .07, uNoche)*(1. - .7*max(uMojado, uLluvia));
        float r = ruido(vec2(P.x*.24 + t*.07, P.z*1.5 - t*.05)); c += uBrillo*smoothstep(.82, .90, r)*mix(.11, .05, uNoche)*smoothstep(.5, 1.6, hondo);
        float e = hondo + (ruido(P.xz*1.7 + t*.15) - .5)*.22 + sin(t*.7 + P.x*.25)*.05;
        c = mix(c, uBrillo*.55 + c*.5, smoothstep(.30, .12, e)*.72*step(0., hondo)); c = mix(c, uBrillo*.4 + c*.65, smoothstep(.07, .0, abs(e - .62))*.35);
        gl_FragColor = vec4(conNiebla(c, P), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  m.position.y = AGUA;
  return m;
}

/** El fondo del lago más allá de donde acaba el terreno del valle, para que la maqueta llegue a su borde de atrás. */
export function fondoDeAtras(z0) {
  const g = new T.PlaneGeometry(BORDE.x1 - BORDE.x0 + 16, z0 - BORDE.z0 + 6, 36, 2).rotateX(-PI / 2).translate(CX, 0, (z0 + BORDE.z0 - 6) / 2), p = g.attributes.position, n = p.count;
  for (let i = 0; i < n; i++) p.setY(i, altura(p.getX(i), p.getZ(i)));
  g.setAttribute('zona', new T.BufferAttribute(new Float32Array(n * 4), 4));
  g.setAttribute('sendero', new T.BufferAttribute(new Float32Array(n), 1));
  g.computeVertexNormals();
  return g;
}
