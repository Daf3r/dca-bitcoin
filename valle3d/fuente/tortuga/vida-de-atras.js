// (834) Lo que vive en la playa de atrás: una golfina que sube a dejar sus huevos y vuelve al mar por donde vino, los correlimos que le corren a la ola, la red tendida entre dos palmeras y la fogata
// de la tarde. Sale del reloj de esta hora, así que todos los aparatos ven lo mismo. Los días de playa todo esto se guarda: ahí van la hamaca, el castillo y la gente. Lo pide orilla-playa.js.
import * as T from 'three';
import { halos } from './camino.js';
import { fuego } from './enseres-ano.js';
import { mate, U } from './materiales.js';
import { flotador, MAR, manta, red, soga, tronco } from './piezas-mar.js';
import { HAMACA, moja, orillaEn, SUBE, turno } from './playa.js';
import { aleta, atras, cabeza, caparazon, PIEL } from './tortugas-de-orilla.js';
import { AGUA } from './terreno.js';
import { hecho, mezcla, Modelo, paso, semilla, tope } from './util.js';

const { PI, sin, cos, abs, atan2, max, round, hypot } = Math, ARO = PI * 2;
/** Un objeto que se pone al día solo cuando lo van a dibujar. */
const alVerse = (o, pon) => { let quiere = true, visto = -1; Object.defineProperty(o, 'visible', { get: () => { if (quiere && U.uReloj.value !== visto) { visto = U.uReloj.value; pon(visto); } return quiere; }, set: (v) => { quiere = v; } }); return o; };
const deTantos = (g, m, n, c, r) => { const o = new T.InstancedMesh(g, m, n); o.castShadow = o.receiveShadow = true; o.boundingSphere = new T.Sphere(new T.Vector3(...c), r); g.setAttribute('va', new T.InstancedBufferAttribute(new Float32Array(n * 4), 4)); return o; };

// ── La golfina ──
/** Por dónde sube y por dónde vuelve: del mar al nido y del nido al mar. */
const senda = (P) => { const c = new T.CatmullRomCurve3(P.map(([x, z]) => new T.Vector3(x, 0, z))), L = c.getLength(), p = new T.Vector3(), t = new T.Vector3(); return { L, en: (d) => { const u = tope(d / L); c.getPointAt(u, p); c.getTangentAt(u, t); return [p.x, p.z, atan2(t.x, t.z)]; } }; };
const NIDO = [-72.6, -47.6], SUBE_POR = senda([[-68.6, -33.6], [-69, -37.4], [-70.4, -41], [-71.3, -44.4], NIDO]), BAJA_POR = senda([NIDO, [-74.3, -45.6], [-74.8, -42.4], [-73.6, -38.4], [-72.6, -34]]);
const TALLA = 1.62, REMADA = 2.5, CICLO = 600, SUBIR = 165, PONER = 130, VOLVER = 40;
/** Cuánto lleva andado a los `t` segundos: a tirones suaves, uno por remada, con un descanso cada cinco. */
const anda = (L, t, dura) => { const u = tope(t / dura), n = round(dura / REMADA); return L * (u - (0.8 * sin(ARO * n * u)) / (ARO * n)); };
/** En qué va: { x, z, ry, rema: cuánto anda (0 a 1), cava, hunde }. */
function va(r) {
  const t = (r + 80) % CICLO;
  if (t < SUBIR) { const d = anda(SUBE_POR.L, t, SUBIR), [x, z, ry] = SUBE_POR.en(d); return { x, z, ry, t, rema: paso(0, 1, t) * paso(SUBIR, SUBIR - 1.5, t), cava: 0 }; }
  const a = SUBE_POR.en(SUBE_POR.L)[2], b = BAJA_POR.en(0)[2], q = t - SUBIR;
  if (q < PONER) return { x: NIDO[0], z: NIDO[1], ry: a, t, rema: 0, cava: paso(4, 8, q) * paso(PONER - 2, PONER - 8, q), alza: 0.08 * paso(0, 6, q) };
  const g = q - PONER;
  // Para irse da la vuelta en su sitio, remando con un solo lado; sale de la cama del nido (`alza`), que si no su borde le corta las aletas.
  if (g < VOLVER) { const k = tope(g / VOLVER), n = round(VOLVER / REMADA); return { x: NIDO[0], z: NIDO[1], ry: a + (((b - a + PI * 5) % ARO) - PI) * (k - sin(ARO * n * k) * 0.8 / (ARO * n)), t, rema: 0.7 * paso(0, 1, g) * paso(VOLVER, VOLVER - 1, g), cava: 0, alza: 0.08 + 0.09 * paso(0, 5, g) }; }
  const h = g - VOLVER, dura = CICLO - 100 - SUBIR - PONER - VOLVER; if (h > dura) return null;
  const [x, z, ry] = BAJA_POR.en(anda(BAJA_POR.L, h, dura)); return { x, z, ry, t, rema: paso(0, 1, h), cava: 0, alza: 0.17 * paso(26, 6, h) };
}
function golfina(arena) {
  const m = new Modelo(), C = PIEL.golfina, q = new T.Object3D();
  caparazon(m, C); atras(m, C);
  m.hueso = 3; m.en({ y: 0.05, z: 0.86 }, () => cabeza(m, C));
  for (const l of [-1, 1]) { m.hueso = l < 0 ? 1 : 2; m.en({ x: 0.56 * l, y: 0.06, z: 0.56 }, () => aleta(m, C, { l, L: 1.32, w: 0.38, cortes: 18, n: 16 })); }
  m.hueso = 0;
  const o = deTantos(m.geometria(), mate({}, {
    cabezaV: 'attribute float hueso; attribute vec4 va;',
    // `va`: cuánto lleva hacia atrás cada aleta (x, y), cuánto la alza la que vuelve (z) y cuánto agacha la cabeza (w).
    vertice: `if (hueso > .5 && hueso < 2.5) { float iz = hueso < 1.5 ? -1. : 1., a = (hueso < 1.5 ? va.x : va.y)*iz, b = -max(hueso < 1.5 ? -va.z : va.z, 0.)*iz; vec3 P = vec3(.5*iz, .1, .56), p = transformed - P; p.xy = mat2(cos(b), -sin(b), sin(b), cos(b))*p.xy; p.xz = mat2(cos(a), sin(a), -sin(a), cos(a))*p.xz; transformed = P + p; }
    else if (hueso > 2.5) { float a = va.w; vec3 P = vec3(0., .1, .8), p = transformed - P; p.yz = mat2(cos(a), -sin(a), sin(a), cos(a))*p.yz; transformed = P + p; }`,
  }), 1, [-71.5, 0.6, -41], 12), at = o.geometry.attributes.va, M0 = new T.Matrix4().makeScale(0, 0, 0);
  return alVerse(o, (r) => {
    const h = va(r);
    if (!h) { o.setMatrixAt(0, M0); o.instanceMatrix.needsUpdate = true; return; }
    const f = (h.t / REMADA) * ARO, y = arena(h.x, h.z), flota = paso(AGUA - 0.05, AGUA - 0.55, y), hondo = paso(AGUA - 0.5, AGUA - 1.05, y), dir = [sin(h.ry), cos(h.ry)], e = 1.1, cuesta = (arena(h.x + dir[0] * e, h.z + dir[1] * e) - arena(h.x - dir[0] * e, h.z - dir[1] * e)) / (2 * e);
    const lado = (arena(h.x + dir[1] * e, h.z - dir[0] * e) - arena(h.x - dir[1] * e, h.z + dir[0] * e)) / (2 * e);
    at.setXYZW(0, 0.1 - 0.42 * cos(f) * h.rema, 0.1 + 0.42 * cos(f) * h.rema, 0.42 * sin(f) * h.rema, 0.1 * sin(h.t * 0.5) - 0.12 * h.cava - 0.08 * h.rema * sin(f * 2)); at.needsUpdate = true;
    q.position.set(h.x, mezcla(y, max(y, AGUA - 0.34), flota) + (h.alza ?? 0) + 0.03 * h.rema * abs(sin(f)) - 0.9 * hondo, h.z);
    q.rotation.set(-Math.atan(cuesta) * (1 - flota) - 0.07 * h.cava + 0.02 * sin(h.t * 1.7) * h.cava, h.ry + 0.035 * sin(f) * h.rema, Math.atan(lado) * (1 - flota) + 0.05 * sin(h.t * 1.7) * h.cava + 0.03 * cos(f) * h.rema, 'YXZ'); q.scale.setScalar(TALLA); q.updateMatrix();
    o.setMatrixAt(0, q.matrix); o.instanceMatrix.needsUpdate = true;
  });
}
/** La huella que deja: dos hileras de medias lunas y, en medio, el surco del peto. Cada marca aparece cuando ella le pasa por encima y se borra después: las de abajo, con la ola que sigue; las de arriba, de a poco, del mar al nido, cuando ya se fue. */
function huellas(arena) {
  const m = new Modelo(), ve = [], borde = [], color = '#a8814f';
  /** Un hueco en la arena, acostado punto por punto sobre ella: hondo en medio y sin orilla. */
  const pon = (x, z, ry, sx, sz, cuando, borra) => {
    const S = 14, F = [0, 0.62, 1], P = [], I = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j <= S; j++) { const t = (j / S) * ARO, a = cos(t) * F[i] * sx, b = sin(t) * F[i] * sz, X = x + a * cos(ry) + b * sin(ry), Z = z - a * sin(ry) + b * cos(ry); P.push(X, arena(X, Z) + 0.035, Z); borde.push(i === 2 ? 0 : 1); ve.push(cuando, borra); if (i && j) { const k = i * (S + 1) + j; I.push(k - S - 2, k - S - 1, k - 1, k - S - 1, k, k - 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); { const N = g.attributes.normal; for (let i = 0; i < N.count; i++) if (N.getY(i) < 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); }
    m.pon(g, color);
  };
  const IDA = CICLO - 100, sale = SUBIR + PONER + VOLVER;
  hecho('seca', () => {
    for (const [por, de, dura] of [[SUBE_POR, 0, SUBIR], [BAJA_POR, sale, IDA - sale]]) {
      let t = 0; const hasta = (d) => { while (t < dura && anda(por.L, t, dura) < d) t += 0.1; return de + t; };
      for (let d = 0.3, i = 0; d < por.L; d += 0.44, i++) {
        const [x, z, ry] = por.en(d), alto = orillaEn(x) - z; if (alto < 0.5 || hypot(x - NIDO[0], z - NIDO[1]) < 1.7) continue;
        // Las que la ola alcanza duran lo que tarda en volver; las demás, hasta que la marea sube.
        const pasa = hasta(d + 0.1), borra = alto < SUBE + 0.4 ? pasa + 5 : IDA + 8 + 72 * tope((alto - SUBE) / 11);
        if (i % 2 === 0) pon(x, z, ry, 0.2, 0.6, pasa, borra);
        for (const l of [-1, 1]) pon(x + cos(ry) * 1.02 * l, z - sin(ry) * 1.02 * l, ry + 0.75 * l, 0.44, 0.15, pasa, borra);
      }
    }
  })(m);
  const g = m.geometria(); g.setAttribute('ve', new T.Float32BufferAttribute(ve, 2)); g.setAttribute('borde', new T.Float32BufferAttribute(borde, 1));
  const o = new T.Mesh(g, mate({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, {
    cabezaV: `attribute vec2 ve; attribute float borde; uniform float uReloj; varying float vHay;`,
    vertice: `{ float tc = mod(uReloj + 80., ${CICLO}.); vHay = borde*smoothstep(ve.x, ve.x + .7, tc)*(1. - smoothstep(ve.y, ve.y + 9., tc)); }`,
    cabeza: 'varying float vHay;', color: 'diffuseColor.a = smoothstep(0., .9, vHay)*.62;',
  }));
  o.receiveShadow = true; o.renderOrder = 1; return o;
}
/** El nido: la cama que se hace, con su borde de arena removida. */
const nido = hecho('seca', function nido(m, arena) {
  const F = [[0.01, 0.03], [0.5, 0.03], [1, 0.05], [1.3, 0.14], [1.6, 0.19], [1.9, 0.12], [2.2, 0.04], [2.45, -0.06]];
  m.pon(...manta(F.length - 1, 30, (i, j) => { const a = (j / 30) * ARO, r = F[i][0] * (1 + 0.07 * sin(a * 3 + 1) + 0.04 * sin(a * 7)), x = NIDO[0] + sin(a) * r, z = NIDO[1] + cos(a) * r; return [x, arena(x, z) + F[i][1] + (i > 2 && i < 6 ? 0.04 * sin(a * 11) : 0), z, ['#cba972', '#cba972', '#cba972', '#f3dfb2', '#f3dfb2', '#e6cd98', '#d8bc84', '#cfb27a'][i]]; }));
});

// ── Los correlimos ──
/** Una familia de ocho: le corre a la ola cuando sube y baja detrás de ella a picar. [en qué `x`, cuánto más arriba que el agua, a qué hora pica] */
const AVES = [[-86.3, 0.8, 0], [-85.1, 1.5, 1.7], [-83.8, 0.7, 3.1], [-82.5, 1.3, 0.6], [-63, 0.8, 2.2], [-61.8, 1.5, 4], [-60.6, 0.75, 1.1], [-59.3, 1.4, 2.9]];
function correlimos(arena) {
  const m = new Modelo(), q = new T.Object3D(), N = AVES.length;
  m.esfera(1, (_x, y) => (y > 0.06 ? '#a99680' : '#fffaf0'), { y: 0.4, z: -0.02, sx: 0.155, sy: 0.15, sz: 0.25, rx: 0.12, n: 14 }).pon(new T.ConeGeometry(0.085, 0.24, 6), '#7d6b5a', { y: 0.4, z: -0.3, rx: -PI / 2 + 0.1, sz: 0.5 });
  for (const l of [-1, 1]) m.esfera(1, '#8c7965', { x: 0.13 * l, y: 0.43, z: -0.07, sx: 0.045, sy: 0.09, sz: 0.21, rx: 0.16, n: 9 });
  m.hueso = 3; m.esfera(0.105, (_x, y) => (y > 0.01 ? '#a99680' : '#fffaf0'), { y: 0.62, z: 0.2, n: 12 }).cil(0.06, 0.08, 0.16, '#efe6d8', { y: 0.53, z: 0.16, rx: 0.35, n: 8 }).pon(new T.ConeGeometry(0.022, 0.2, 6), '#2c2a30', { y: 0.605, z: 0.385, rx: PI / 2 + 0.12 });
  for (const l of [-1, 1]) m.esfera(0.02, '#1c1a20', { x: 0.075 * l, y: 0.645, z: 0.265, n: 6 });
  for (const l of [-1, 1]) { m.hueso = l < 0 ? 1 : 2; m.tubo([[0.05 * l, 0.32, 0], [0.05 * l, 0.16, -0.03], [0.05 * l, 0.012, 0.01]], 0.014, '#3a3238', { n: 5, tramos: 4 }).bloque(0.03, 0.015, 0.09, '#3a3238', { x: 0.05 * l, y: 0.012, z: 0.035, r: 0.005 }); }
  m.hueso = 0;
  const o = deTantos(m.geometria(), mate({}, {
    cabezaV: 'attribute float hueso; attribute vec4 va;',
    // `va`: el vaivén de las patas, cuánto se agacha a picar y cuánto se estira.
    vertice: `if (hueso > .5 && hueso < 2.5) { float a = va.x*(hueso < 1.5 ? 1. : -1.); vec3 P = vec3(0., .32, 0.), p = transformed - P; p.yz = mat2(cos(a), -sin(a), sin(a), cos(a))*p.yz; p.y += max(a, 0.)*.05; transformed = P + p; }
    else { float a = va.y*(hueso > 2.5 ? 1.35 : .55); vec3 P = hueso > 2.5 ? vec3(0., .5, .12) : vec3(0., .32, 0.), p = transformed - P; p.yz = mat2(cos(a), sin(a), -sin(a), cos(a))*p.yz; transformed = P + p; if (hueso > 2.5) transformed.yz += vec2(-.09, .03)*va.y; }`,
  }), N, [-72, 0.5, -42], 20), at = o.geometry.attributes.va;
  /** Dónde está cada una a esa hora: cuántos metros arriba de la orilla. Se adelanta a la que sube y espera un poco a la que baja. */
  const alto = (t, x) => { const [a] = turno(t + 0.55, x), [b] = turno(t - 0.25, x), h = (u) => moja(u); return max(h(a), h(b)); };
  return alVerse(o, () => {
    const t = U.uTiempo.value;
    AVES.forEach(([x0, mas, pica], i) => {
      const x = x0 + 0.26 * sin(t * 0.21 + i * 1.7) + 0.12 * sin(t * 0.37 + i), s = alto(t, x) + mas, v = (alto(t + 0.12, x) - alto(t - 0.12, x)) / 0.24, z = orillaEn(x) - s, quieta = 1 - paso(0.12, 0.6, abs(v)), c = (t * 0.55 + pica) % 3, k = quieta * paso(0.3, 0.42, c % 0.7) * paso(0.68, 0.52, c % 0.7) * paso(2.3, 2, c);
      // Sube de frente a la arena y baja de frente al mar; entre una cosa y otra se voltea en su sitio.
      const [u] = turno(t + 0.15, x), sube = paso(0, 0.06, u) * paso(0.42, 0.34, u) + paso(0.965, 1, u), giro = PI * tope(sube) + 0.5 * sin(t * 0.8 + i * 2.1) * quieta;
      at.setXYZW(i, 0.75 * sin((s - mas) * 11 + i) * (1 - quieta), k, 0, 0);
      q.position.set(x, max(arena(x, z), AGUA) + 0.05 + 0.025 * abs(sin((s - mas) * 11 + i)) * (1 - quieta), z); q.rotation.set(0, giro + i * 0.12, 0); q.scale.setScalar(1.28 + (i % 3) * 0.08); q.updateMatrix(); o.setMatrixAt(i, q.matrix);
    });
    o.instanceMatrix.needsUpdate = at.needsUpdate = true;
  });
}

// ── Lo que no se mueve ──
const HOGUERA = [-64.6, -45.6];
/** La red a secar entre las dos palmeras donde los días de playa cuelga la hamaca: cae en ondas de una soga con corchos, y abajo lleva sus plomos. */
function redTendida(m, arena) {
  const y = arena(HAMACA.x, HAMACA.z) + HAMACA.alto + 0.25, a = [HAMACA.x - HAMACA.l + 0.35, y, HAMACA.z + 0.1], b = [HAMACA.x + HAMACA.l - 0.35, y + 0.1, HAMACA.z + 0.1], cae = 0.5;
  soga(m, a, b, cae, 0, 0.045);
  const en = (u, w) => { const U1 = mezcla(0.06, 0.94, u), Y = mezcla(a[1], b[1], U1) - cae * 4 * U1 * (1 - U1), onda = 0.16 * sin(u * 21) * w; return [mezcla(a[0], b[0], U1) + 0.1 * sin(u * 34) * w * w, Y - w * (1.75 + 0.3 * sin(u * 9 + 1)), a[2] + onda + 0.12 * w]; };
  red(m, en, 22, 6, { r: 0.017, c: '#3fa79a', filo: MAR.soga, gFilo: 0.034 });
  for (let i = 0; i < 9; i++) { const p = en((i + 0.5) / 9, 0); m.en({ x: p[0], y: p[1], z: p[2], rz: PI / 2 + 0.2 * (0.5 - i / 8) }, () => m.cil(0.11, 0.11, 0.24, i % 2 ? MAR.coral : MAR.cal, { n: 10 })); }
  // Al pie de la palmera, dos boyas de vidrio y un canasto.
  const [x, z] = [HAMACA.x + 3.1, HAMACA.z + 1.5]; flotador(m, m, x, arena(x, z) + 0.36, z, 0.42); flotador(m, m, x + 0.85, arena(x + 0.85, z + 0.3) + 0.24, z + 0.3, 0.3, '#ffc27a');
  m.en({ x: x - 1.5, y: arena(x - 1.5, z + 0.2), z: z + 0.2, ry: 0.4 }, () => { m.es('palma', () => m.torno([[0, 0.02], [0.42, 0], [0.56, 0.5], [0.6, 0.52], [0.58, 0.58], [0.52, 0.54], [0.4, 0.1], [0, 0.1]], (_x, h) => (h > 0.48 ? '#8a5f33' : '#c79a5c'), { n: 20 })); for (let i = 0; i < 5; i++) m.esfera(1, ['#8fc3cf', '#a9d6dc'][i % 2], { x: 0.24 * cos(i * 1.9), y: 0.46 + 0.05 * (i % 3), z: 0.24 * sin(i * 1.9), sx: 0.3, sy: 0.08, sz: 0.11, ry: i * 1.3, rz: 0.2, n: 8 }); });
}
/** Una piedra rodada por el mar: bulto suave, ninguna igual. */
function piedraRodada(i) {
  const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position, n = g.attributes.normal;
  for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), l = 1 + 0.13 * sin(x * 2.1 + i * 1.9) * cos(z * 2.4 - i) + 0.07 * sin(y * 4.1 + i * 3 + x * 2); p.setXYZ(k, x * l, y * l, z * l); n.setXYZ(k, x, y, z); }
  return g;
}
/** La fogata: su rueda de piedras, los leños en carpa y dos troncos para sentarse. */
function hoguera(m, v, arena) {
  const [x, z] = HOGUERA, y = arena(x, z), az = semilla(834);
  m.en({ x, y, z }, () => v.en({ x, y, z }, () => {
    m.torno([[0, 0.05], [0.7, 0.05], [1, 0.02], [1.25, -0.06]], (_x, h) => (h > 0.03 ? '#5d5148' : '#a98f6c'), { n: 20 });
    for (let i = 0; i < 11; i++) { const a = (i / 11) * ARO + (az() - 0.5) * 0.12, s = 0.21 + az() * 0.08; m.es('coral', () => m.pon(piedraRodada(i), ['#d9ae97', '#b98a80', '#e2c9ac', '#a58b80'][i % 4], { x: sin(a) * 0.97, y: 0.11, z: cos(a) * 0.97, sx: s * (1.05 + 0.3 * az()), sy: s * (0.72 + 0.16 * az()), sz: s, ry: a + (az() - 0.5) * 0.7, rx: (az() - 0.5) * 0.3 })); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * ARO + 0.3; tronco(m, [[sin(a) * 0.68, 0.08, cos(a) * 0.68], [sin(a) * 0.32, 0.5, cos(a) * 0.32], [-sin(a) * 0.06, 0.94, -cos(a) * 0.06]], 0.085, { sem: i + 3, c: ['#6b4a34', '#8d6748'], n: 7, nudos: 0 }); }
    // El rescoldo: carbones quebrados, y entre ellos apenas lo rojo.
    for (let i = 0; i < 16; i++) { const r = 0.12 * i ** 0.55, a = i * 2.4; m.pon(piedraRodada(i + 3), i % 3 ? '#3a302b' : '#8b8078', { de: 'madera', x: sin(a) * r, y: 0.09 + 0.05 * az(), z: cos(a) * r, sx: 0.09 + 0.05 * az(), sy: 0.055, sz: 0.06, ry: az() * 6 }); }
    for (let i = 0; i < 7; i++) v.pon(piedraRodada(i), i % 2 ? '#e8561f' : '#ff9a3c', { x: sin(i * 2.4 + 1) * 0.12 * i ** 0.6, y: 0.075, z: cos(i * 2.4 + 1) * 0.12 * i ** 0.6, sx: 0.06, sy: 0.045, sz: 0.04, ry: i });
  }));
  for (const [dx, dz, ry, L, s] of [[-2.35, -0.5, 1.25, 1.35, 11], [1.1, -2.15, 0.12, 1.5, 12]]) { const X = x + dx, Z = z + dz; m.en({ x: X, z: Z, ry }, () => tronco(m, [-1, -0.35, 0.35, 1].map((u) => { const px = u * L; return [px, arena(X + px * cos(ry), Z - px * sin(ry)) + 0.26 + 0.03 * sin(u * 5), 0.06 * sin(u * 3)]; }), 0.32, { sem: s, n: 10 })); }
}
/** @param {(x: number, z: number) => number} arena @param {(m: any, v: any) => T.Object3D} junta */
export function vidaDeAtras(arena, junta) {
  const G = new T.Group(), m = new Modelo(), v = new Modelo(), [fx, fz] = HOGUERA, fy = arena(fx, fz);
  nido(m, arena); redTendida(m, arena); hoguera(m, v, arena);
  const arde = new T.Group(); arde.add(fuego(fx, fy + 0.12, fz, 0.92), halos([[fx, fy + 0.9, fz + 0.3, 3.4], [fx, fy + 0.25, fz + 0.4, 6.5]], '#ff8a3a', 0.6));
  // Se prende al caer la tarde y se apaga cuando el pueblo se duerme o si llueve.
  let quiere = true; Object.defineProperty(arde, 'visible', { get: () => quiere && U.uNoche.value > 0.3 && U.uDuerme.value < 0.5 && U.uLluvia.value < 0.05, set: (s) => { quiere = s; } });
  G.add(junta(m, v), huellas(arena), golfina(arena), correlimos(arena), arde);
  return G;
}
