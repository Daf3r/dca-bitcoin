// (580) Los farolitos de septiembre: la noche del 7, víspera del nacimiento de la Virgen, en Ahuachapán se apagan los postes y todo el
// pueblo se alumbra con faroles de papel, en las puertas, en las ventanas y en el suelo. Los postes y las ventanas los deja sin corriente
// luces.js, como la noche del apagón (533); aquí van los faroles, el arco de madera de donde cuelgan y quienes los miran.
import { ALERO, gancho } from './quiosco.js';
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { NIEBLA, U } from './materiales.js';
import { FAROL_SENDA } from './mundo.js';
import { ALEROS, CABLE_CEIBA, PISO, PLAZA, PUERTAS } from './pueblo.js';
import { altura } from './terreno.js';
import { mezcla, Modelo, paso, semilla } from './util.js';

const { sin, cos, PI, floor, hypot } = Math, FINAL = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
const [ROJO, AMBAR, VERDE, AZUL, MORADO, ROSA, NARANJA, CREMA] = ['#ea3f2c', '#ffc02e', '#2cab57', '#2b78dd', '#8d4fd0', '#f2559b', '#ff8424', '#fff0cf'];
/** Los colores van en parejas: el papel y el de los flecos o las otras caras. */
const PAPEL = [[ROJO, AMBAR], [VERDE, CREMA], [AZUL, AMBAR], [ROSA, CREMA], [NARANJA, ROJO], [MORADO, ROSA], [AMBAR, VERDE], [CREMA, AZUL]];

// ── Las tres formas, que cuelgan de (0, 0, 0). `hueso` dice de qué es cada vértice: 0, varitas de madera; 1 y 2, papel de un color o del otro; 3, flecos ──
const [MADERA, UNO, OTRO, FLECO] = [0, 1, 2, 3], PALO = '#8a5a30';
/** Caras planas, dadas por sus esquinas (en abanico). */
function cara(m, que, ...caras) {
  const p = [];
  for (const c of caras) for (let i = 1; i < c.length - 1; i++) p.push(...c[0], ...c[i], ...c[i + 1]);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  m.hueso = que;
  m.pon(g, CREMA);
  m.hueso = MADERA;
}
const varas = (m, r, ...l) => { for (const [a, b] of l) m.tubo([a, b], r, PALO, { n: 4, tramos: 1, tapas: false }); };
const vuelta = (r, y, n, g0 = 0) => Array.from({ length: n }, (_, i) => { const a = g0 + (i / n) * 2 * PI; return [sin(a) * r, y, cos(a) * r]; });
/** Un cuerpo de varias bandas: cada anillo es [radio, altura]; las caras alternan de color si `alterna`. */
function cuerpo(m, anillos, n, g0, alterna) {
  const A = anillos.map(([r, y]) => vuelta(r, y, n, g0));
  for (let k = 0; k < A.length - 1; k++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    cara(m, alterna && (i + k) % 2 ? OTRO : UNO, [A[k + 1][i], A[k + 1][j], A[k][j], A[k][i]]);
    varas(m, 0.013, [A[k][i], A[k + 1][i]]);
  }
  for (const a of A) a.forEach((p, i) => varas(m, 0.016, [p, a[(i + 1) % n]]));
}
/** De papel recortado: picos que cuelgan de la orilla de abajo. */
const flecos = (m, r, y, n, g0, largo) => { const a = vuelta(r, y, n, g0); a.forEach((p, i) => { const q = a[(i + 1) % n], en = (u, d) => [mezcla(p[0], q[0], u), y - d, mezcla(p[2], q[2], u)]; for (let k = 0; k < 3; k++) cara(m, FLECO, [en(k / 3, 0), en((k + 0.5) / 3, largo * (k === 1 ? 1.25 : 1)), en((k + 1) / 3, 0)]); }); };
const FORMAS = {
  /** La casita: cuatro caras, un techito y sus flecos. En el suelo va sin ellos. */
  casita() {
    const m = new Modelo(), g = PI / 4;
    varas(m, 0.012, [[0, 0, 0], [0, -0.1, 0]]);
    cuerpo(m, [[0.335, -0.27], [0.27, -0.85]], 4, g, false);
    const t = vuelta(0.36, -0.27, 4, g);
    cara(m, OTRO, ...t.map((p, i) => [[0, -0.08, 0], p, t[(i + 1) % 4]]));
    for (const p of t) varas(m, 0.013, [[0, -0.08, 0], p]);
    flecos(m, 0.27, -0.86, 4, g, 0.13);
    return m.geometria();
  },
  /** El de seis lados: angosto arriba y abajo, ancho al medio, con los colores alternados. */
  farol() {
    const m = new Modelo();
    varas(m, 0.012, [[0, 0, 0], [0, -0.16, 0]]);
    cuerpo(m, [[0.15, -0.16], [0.35, -0.44], [0.15, -0.76]], 6, 0, true);
    cara(m, OTRO, vuelta(0.15, -0.16, 6));
    flecos(m, 0.15, -0.76, 6, 0, 0.2);
    return m.geometria();
  },
  /** La estrella de cinco picos, con volumen, y dos colas de papel. */
  estrella() {
    const m = new Modelo(), R = 0.5, r = 0.21, y0 = -0.58, p = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 2 * PI, k = i % 2 ? r : R; return [sin(a) * k, y0 + cos(a) * k, 0]; });
    varas(m, 0.012, [[0, 0, 0], p[0]]);
    for (const s of [1, -1]) p.forEach((a, i) => { const b = p[(i + 1) % 10]; cara(m, i % 2 ? UNO : OTRO, s > 0 ? [[0, y0, 0.16], b, a] : [[0, y0, -0.16], a, b]); });
    p.forEach((a, i) => varas(m, 0.017, [a, p[(i + 1) % 10]]));
    for (const i of [4, 6]) { const [x, y] = p[i]; cara(m, FLECO, [[x - 0.035, y, 0], [x - 0.05, y - 0.3, 0.02], [x, y - 0.25, 0.02], [x + 0.05, y - 0.32, 0.02], [x + 0.035, y, 0]]); }
    return m.geometria();
  },
};
/** A qué altura arde la candela y cuánto cuelga cada forma. */
const CANDELA = { casita: -0.6, farol: -0.46, estrella: -0.58 }, ALTO = { casita: 0.86, farol: 0.77, estrella: 1 };

/** El papel deja ver la candela: brilla más donde el ojo pasa cerca de ella, y tiembla un poco. Cada farol se prende cuando le toca. */
const materialPapel = (sale) => new T.ShaderMaterial({
  side: T.DoubleSide, uniforms: { ...U, uSale: sale },
  vertexShader: `attribute float hueso; attribute vec4 en, como; attribute vec3 ca, cb; varying vec3 vC, vM, vFoco; varying float vPapel, vAz, vT; uniform float uTiempo, uSale, uViento;
    void main(){ vAz = como.z; float t = uTiempo*(1.05 + .3*vAz) + vAz*40., g = como.y*(1. + 1.6*uViento), k = como.x*smoothstep(vAz*.7, vAz*.7 + .3, uSale);
      vec3 p = position; bool fleco = hueso > 2.5; if (fleco && como.w < 0.) p = vec3(0., -.86, 0.);
      if (fleco) p.xz += .05*sin(t*2.3 + p.y*9.)*max(0., -.8 - p.y)*3.;
      float a = .055*g*sin(t), b = .04*g*sin(t*.83 + 1.7), c = cos(en.w), s = sin(en.w);
      vec3 q = vec3(p.x*c + p.z*s, p.y, -p.x*s + p.z*c)*k, f = vec3(0., abs(como.w), 0.)*-k;
      q.xz += vec2(sin(a), sin(b))*q.y; f.xz += vec2(sin(a), sin(b))*f.y;
      vPapel = step(.5, hueso); vC = hueso < .5 ? color : hueso < 1.5 ? ca : cb; vT = .93 + .07*sin(uTiempo*(6. + vAz*5.) + vAz*50.);
      vM = q + en.xyz; vFoco = f + en.xyz; if (como.w < 0.) { vM.y -= .86*(como.x - k); vFoco.y -= .86*(como.x - k); }
      gl_Position = projectionMatrix*viewMatrix*vec4(vM, 1.); }`,
  fragmentShader: `varying vec3 vC, vM, vFoco; varying float vPapel, vAz, vT; uniform vec3 uLuz; ${NIEBLA}
    void main(){ vec3 r = normalize(vM - cameraPosition), h = vFoco - cameraPosition; float d = length(cross(r, h)), g = exp(-d*d*13.), en = smoothstep(vAz*.6, vAz*.6 + .3, uFaroles);
      vec3 dia = vC*mix(uLuz*.92, vec3(.12,.14,.24), uNoche), noche = vPapel > .5 ? vC*(.52 + .95*g)*vT + mix(vec3(1., .66, .26), vC*1.25, .5)*g*g*.62*vT : vC*(.10 + .34*g);
      vec3 c = conNiebla(mix(dia, noche, en), vM); gl_FragColor = vec4(c, 1.); ${FINAL} }`,
  vertexColors: true,
});
/** Su luz: un halo de cara a quien mira y, bajo los del suelo, el charco de color en la piedra. Todo de una pasada. */
const materialBrasa = (sale) => new T.ShaderMaterial({
  transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uSale: sale },
  vertexShader: `attribute vec4 en; attribute vec3 ca; attribute vec2 como; varying vec2 vP; varying vec3 vC; varying float vA; uniform float uTiempo, uSale, uFaroles;
    void main(){ vP = position.xy*2.; vC = ca; float az = como.y; vA = smoothstep(az*.7, az*.7 + .3, uSale)*smoothstep(az*.6, az*.6 + .3, uFaroles)*(.92 + .08*sin(uTiempo*(6. + az*5.) + az*50.));
      if (como.x > .5) { vec4 p = viewMatrix*vec4(en.xyz, 1.); p.xy += position.xy*en.w*2.; p.z += .3; vA *= .34; gl_Position = projectionMatrix*p; }
      else gl_Position = projectionMatrix*viewMatrix*vec4(en.x + position.x*en.w*2., en.y, en.z + position.y*en.w*2., 1.); }`,
  fragmentShader: 'varying vec2 vP; varying vec3 vC; varying float vA; void main(){ float r = length(vP), a = pow(max(1. - r, 0.), 2.); gl_FragColor = vec4(vC*a*vA*1.5, 1.); }',
});
const SUELTO = new T.PlaneGeometry(1, 1);
function pasada(g, mat, n, capa) {
  g.instanceCount = n;
  const h = new T.Mesh(g, mat);
  h.frustumCulled = false;
  h.layers.set(1);
  h.renderOrder = capa;
  return h;
}
/**
 * Muchos faroles en cuatro pasadas. Cada uno: { x, y, z, forma, k (tamaño), ry, c (qué pareja de colores), piso }. `y` es de donde cuelga; con `piso`,
 * donde se apoya. Van en metros del valle: lo que crece el grupo al salir (momentos.js) lo lee `uSale`, y así aparecen de uno en uno, cada cual en su
 * lugar. `userData.pon(i, x, y, z, ry)` mueve el que alguien toma en las patitas.
 */
export function enjambre(lista) {
  const G = new T.Group(), sale = { value: 1 }, az = semilla(58), mP = materialPapel(sale), mB = materialBrasa(sale), luces = [], donde = [];
  const attr = (l, n) => new T.InstancedBufferAttribute(new Float32Array(l), n);
  for (const forma of Object.keys(FORMAS)) {
    const suyos = lista.filter((x) => (x.forma ?? 'casita') === forma);
    if (!suyos.length) continue;
    const b = FORMAS[forma](), g = new T.InstancedBufferGeometry(), en = [], como = [], ca = [], cb = [];
    g.index = b.index;
    for (const k of ['position', 'color', 'hueso']) g.setAttribute(k, b.attributes[k]);
    for (const x of suyos) {
      const k = x.k ?? 1, a = az(), [p, q] = PAPEL[x.c ?? floor(a * 8)].map((c) => new T.Color(c)), y = x.piso ? x.y + ALTO[forma] * k : x.y, l = p.clone().lerp(new T.Color('#ffa63c'), 0.45);
      donde[lista.indexOf(x)] = { g, n: en.length / 4, luz: luces.length, piso: x.piso, baja: CANDELA[forma] * k };
      en.push(x.x, y, x.z, x.ry ?? 0);
      como.push(k, x.piso ? 0 : x.mece ?? 1, a, x.piso ? CANDELA[forma] : -CANDELA[forma]);
      ca.push(p.r, p.g, p.b);
      cb.push(q.r, q.g, q.b);
      luces.push([x.x, y + CANDELA[forma] * k, x.z, 0.95 * k, l, 1, a]);
      if (x.piso) luces.push([x.x, x.y + 0.05, x.z, 1.75 * k, l, 0, a]);
    }
    g.setAttribute('en', attr(en, 4));
    g.setAttribute('como', attr(como, 4));
    g.setAttribute('ca', attr(ca, 3));
    g.setAttribute('cb', attr(cb, 3));
    G.add(pasada(g, mP, suyos.length, 0));
  }
  const g = new T.InstancedBufferGeometry();
  g.index = SUELTO.index;
  g.setAttribute('position', SUELTO.attributes.position);
  g.setAttribute('en', attr(luces.flatMap((l) => l.slice(0, 4)), 4));
  g.setAttribute('ca', attr(luces.flatMap((l) => [l[4].r, l[4].g, l[4].b]), 3));
  g.setAttribute('como', attr(luces.flatMap((l) => [l[5], l[6]]), 2));
  const h = pasada(g, mB, luces.length, 20);
  h.onBeforeRender = () => { sale.value = G.scale.y; };
  G.add(h);
  G.userData.pon = (i, x, y, z, ry = 0) => {
    const d = donde[i], q = d.g.attributes.en, l = g.attributes.en;
    q.setXYZW(d.n, x, y, z, ry);
    l.setXYZ(d.luz, x, y + d.baja, z);
    q.needsUpdate = l.needsUpdate = true;
  };
  return G;
}

// ── Dónde va cada uno ──
/** El centro de la estrella del suelo y dónde se pone el osezno, que acomoda el de la punta. */
const CENTRO = [-35, 105], EL = [-32.05, 105], R_ESTRELLA = 1.8, MANO = -0.92;
/** El arco de madera: los dos postes, la viga de arriba, la de abajo y el brazo del que cuelga la estrella que acomoda el cartero. */
const ARCO = { x0: -36.4, x1: -31.9, z: 99.4, alta: 5.15, baja: 4.05, brazo: -31.1 };
const POSTES = [[-47.6, 95.6, [-0.9, 0.1, 1]], [-36.9, 95.7, [-1.2, -0.2]], [-29.1, 95.6, [-1, 1]], [-22.4, 97.3, [-0.9, 0.1, 1]], [-58.4, 107.5, [-0.9, 0.1, 1]], [FAROL_SENDA[0], FAROL_SENDA[1], [-0.9, 0.1, 1], FAROL_SENDA[2]]];
/** Las cuerdas de las bombillas (pueblo.js): de dónde a dónde y cuánto cuelgan. */
const CUERDAS = [[gancho(1), [-36.9, CABLE_CEIBA.alto, 95.7], CABLE_CEIBA.caida, [0.3, 0.62]], [[-36.9, 3.9, 95.7], [-29.1, 3.9, 95.6], 0.75, [0.16, 0.86]], [[-29.1, 3.9, 95.6], [-22.4, 3.9, 97.3], 0.65, [0.2, 0.44, 0.7]]];
const CEIBA = [[-42.7, 6.4, 93.6], [-40.7, 6.1, 94.4], [-38.4, 6.3, 94.7], [-36.7, 6.5, 94.1], [-34.9, 6.2, 93.4]];
function sitios() {
  const l = [], pon = (x, y, z, o = {}) => l.push({ x, y, z, ...o }), P = PISO;
  // Los que alguien toma (`remata` los pone donde van): la estrella del cartero, la casita del osezno y los de quienes pasean.
  pon(ARCO.brazo + 0.02, P + ARCO.baja - 0.02, ARCO.z, { forma: 'estrella', k: 1.35, ry: -PI / 2 + 0.35, c: 2, mece: 0.25 });
  pon(EL[0] + MANO, P, EL[1], { piso: true, k: 0.92, c: 0, ry: PI / 4 });
  for (const [, forma, c, k] of PASEAN) pon(0, -9, 0, { forma, c, k, mece: 1.3 });
  // En el suelo: una estrella de faroles, al pie de los postes apagados, a la entrada de la iglesia y por la orilla de la plaza.
  for (let i = 0; i < 10; i++) { const a = PI / 2 + (i / 10) * 2 * PI, r = i % 2 ? R_ESTRELLA * 0.52 : R_ESTRELLA; if (i) pon(CENTRO[0] + sin(a) * r, P, CENTRO[1] + cos(a) * r, { piso: true, k: i % 2 ? 0.72 : 0.92, c: i % 2 ? 6 : 0, ry: a + PI / 4 }); }
  for (const [x, z, g, y = P] of POSTES) g.forEach((a, i) => pon(x + sin(a) * 0.95, y, z + cos(a) * 0.95, { piso: true, k: 0.8 + 0.1 * (i % 2), ry: a }));
  for (const [x, z] of [[-53, 97], [-49.4, 97], [-53.2, 98.5], [-49.5, 98.3]]) pon(x, P, z, { piso: true, k: 0.9, ry: 0.2 });
  const orilla = PLAZA.slice(7, 12).map(([x, z]) => [x, z - 1.35]);
  let falta = 0.6;
  for (let i = 0; i < orilla.length - 1; i++) {
    const [a, b] = [orilla[i], orilla[i + 1]], L = hypot(b[0] - a[0], b[1] - a[1]);
    for (; falta < L; falta += 2.35) { const u = falta / L; if (mezcla(a[0], b[0], u) > -58) pon(mezcla(a[0], b[0], u), P, mezcla(a[1], b[1], u), { piso: true, k: 0.86, ry: falta }); }
    falta -= L;
  }
  // En las casas: una estrella en cada puerta, una casita frente a cada ventana y, a los lados de las puertas de atrás, dos en el suelo.
  PUERTAS.forEach(([x, y, z, ry], i) => {
    const en = (a, b) => [x + cos(ry) * a + sin(ry) * b, z - sin(ry) * a + cos(ry) * b], [sx, sz] = en(0, 0.42);
    pon(sx, y + 1.02, sz, { forma: 'estrella', k: 0.86, ry });
    if (i > 2) for (const s of [-1, 1]) { const [px, pz] = en(s * 0.95, 0.75); pon(px, altura(px, pz) + 0.04, pz, { piso: true, k: 0.86, ry }); }
  });
  ALEROS.forEach(([a, b], i) => {
    const L = hypot(b[0] - a[0], b[2] - a[2]), off = ((L - 0.8) / 2 - 1.05) / L;
    for (const u of i === 2 ? [0.93] : [0.5 - off, 0.5 + off]) pon(mezcla(a[0], b[0], u), a[1] - 0.02, mezcla(a[2], b[2], u), { forma: i % 2 ? 'farol' : 'casita', k: 0.84 });
  });
  // Colgados: en el arco, en las cuerdas de las bombillas, en el quiosco y en la ceiba.
  for (let i = 0; i < 6; i++) pon(ARCO.x0 + 0.45 + i * 0.72, P + ARCO.alta - 0.05, ARCO.z, { forma: i % 2 ? 'farol' : 'casita', c: [0, 6, 1, 4, 2, 5][i], k: 0.9 });
  for (let i = 0; i < 5; i++) pon(ARCO.x0 + 0.65 + i * 0.8, P + ARCO.baja - 0.05, ARCO.z, { forma: i % 2 ? 'casita' : 'farol', c: [3, 2, 6, 0, 1][i], k: 0.78 });
  pon((ARCO.x0 + ARCO.x1) / 2, P + ARCO.alta + 1.25, ARCO.z, { forma: 'estrella', k: 1.1, c: 6, mece: 0 });
  for (const [a, b, cae, us] of CUERDAS) for (const u of us) pon(mezcla(a[0], b[0], u), P + mezcla(a[1], b[1], u) - cae * 4 * u * (1 - u) - 0.02, mezcla(a[2], b[2], u), { forma: 'farol', k: 0.72 });
  for (let i = 0; i < 5; i++) { const a = -1.1 + i * 0.55; pon(-44.2 + sin(a) * 2.72, P + 3.62 + ALERO, 96.6 + cos(a) * 2.72, { forma: i % 2 ? 'estrella' : 'casita', k: 0.68, ry: a }); }
  for (const [x, y, z] of CEIBA) pon(x, P + y - 1.3, z, { forma: 'estrella', k: 0.95, ry: (x + 39) * 0.06 });
  return l;
}
/** La madera del arco y los hilos de la ceiba. */
function armazon() {
  const m = new Modelo(), { x0, x1, z, alta, baja, brazo } = ARCO, P = PISO, A = '#9a6638', B = '#7d4f2a', cx = (x0 + x1) / 2;
  for (const x of [x0, x1]) {
    m.bloque(0.17, alta + 0.12, 0.17, A, { x, y: P + alta / 2, z, r: 0.03 }).bloque(0.42, 0.16, 1.25, B, { x, y: P + 0.08, z, r: 0.04 });
    for (const s of [-1, 1]) m.tubo([[x, P + 0.95, z], [x, P + 0.12, z + s * 0.52]], 0.05, B, { n: 6, tramos: 1 });
  }
  m.bloque(x1 - x0 + 0.5, 0.14, 0.14, A, { x: cx, y: P + alta, z, r: 0.03 }).bloque(brazo - x0 + 0.3, 0.12, 0.12, A, { x: (x0 + brazo) / 2, y: P + baja, z, r: 0.03 });
  m.tubo([[x1, P + baja - 0.75, z], [x1 + 0.62, P + baja - 0.05, z]], 0.04, B, { n: 6, tramos: 1 });
  // El remate: dos varas en punta, de donde sale la estrella.
  for (const s of [-1, 1]) m.tubo([[cx + s * 1.5, P + alta + 0.05, z], [cx, P + alta + 0.95, z]], 0.05, A, { n: 6, tramos: 1 });
  m.tubo([[cx, P + alta, z], [cx, P + alta + 1.3, z - 0.03]], 0.045, B, { n: 6, tramos: 1 });
  for (const [x, y, zc] of CEIBA) m.tubo([[x, P + y - 1.32, zc], [x, P + y + 0.6, zc]], 0.012, '#4a3026', { n: 4, tramos: 1 });
  return arma(m);
}

// ── La noche ──
/** La vara de los que pasean, en medidas de oso: de la `punta` cuelga su farol, siempre a plomo. */
const vara = (lado) => {
  const m = new Modelo(), G = new T.Group(), p = new T.Object3D(), g = 0.5 * lado, en = (d) => [sin(g) * d, cos(g) * d, 0];
  m.tubo([en(-14), en(30)], 1.15, '#a8733f', { n: 7, tramos: 1 }).tubo([en(29.5), [en(34)[0], en(34)[1], 1.6], [en(34)[0] + 1.5 * lado, en(34)[1] - 1.5, 4.4]], 0.8, '#7d4f2a', { n: 6, tramos: 6 });
  p.position.set(en(34)[0] + 1.5 * lado, en(34)[1] - 1.8, 4.4);
  G.add(arma(m), p);
  G.userData.punta = p;
  return enCapa(G);
};
/** Quiénes pasean, y el farol de cada quien: qué forma, qué colores y de qué tamaño. */
const PASEAN = [['maestra', 'farol', 0, 0.82], ['osezna', 'estrella', 3, 0.6], ['panadera', 'casita', 1, 0.74]];
/** Las dos patitas a los lados de la casita que está en el suelo, y a los lados de la estrella que cuelga. */
const AL_SUELO = { en: [12, 19, 37], dedos: [-0.15, -0.4, 1], palma: [-1, 0.2, 0], polo: [34, 16, 8] }, ALZADA = { en: [12, 38, 33], dedos: [-0.1, 0.15, 1], palma: [-1, 0.15, 0], polo: [36, 24, 4] };
const A_LA_ESTRELLA = { en: [20, 82, 30], dedos: [-0.3, 0.6, 0.75], palma: [-0.95, -0.1, 0.1], polo: [46, 52, 8] };
const ACOMODA = 15, CUELGA = 16;
/** La ronda da la vuelta a la fuente: ahí no pasa delante de quien acomoda sus faroles ni de la abuela. */
const RONDA = new T.CatmullRomCurve3(Array.from({ length: 16 }, (_, i) => new T.Vector3(-45.9 + 4.9 * sin((i / 8) * PI), PISO, 104.55 - 4.3 * cos((i / 8) * PI))), true, 'centripetal'), LARGO = RONDA.getLength();
/** @param {{ pieza: any, lleva: any, de: any }} con lo que presta momentos.js */
export function farolitos({ pieza, lleva, de }) {
  /** Pasean con su farol, uno tras otro, alrededor de la fuente. */
  const pasea = (i, zancada) => (t, s) => {
    const v = 1.05, r = t * v - i * 4.2, d = ((r % LARGO) + LARGO) % LARGO, p = RONDA.getPointAt(d / LARGO), q = RONDA.getTangentAt(d / LARGO), mira = 0.5 + 0.5 * sin(t * 0.33 + i * 2);
    s.obj.position.set(p.x, PISO, p.z);
    s.obj.rotation.y = Math.atan2(q.x, q.z);
    return { anda: 1, zanco: r / (zancada * s.crecio), manos: [null, V.vara], gira: 0.3 * sin(t * 0.41 + i * 1.7), cielo: 0.2 * mira };
  };
  /** Toma la casita, la alza para verla y la deja otra vez en la punta de la estrella. */
  const toma = (u) => entre(u, 3, 3.9, 9, 9.9), alza = (u) => entre(u, 4.1, 5.2, 7.6, 8.8);
  const osezno = (t, s) => {
    s.obj.position.x = EL[0] + MANO * (1 - s.crecio); // (570) crece: se arrima según su talla
    const u = ciclo(t, ACOMODA), k = toma(u), a = alza(u), alegre = entre(u, 10.6, 11.2, 13.4, 14.2), m = { capas: [[V.reposa, 0.7 * (1 - k)], [AL_SUELO, k], [ALZADA, a], [V.junta, 0.75 * alegre], [V.abre, 0.22 * alegre * (0.5 + 0.5 * sin(t * 5.2))]] };
    return { propio: true, manos: [m, m], baja: 0.65 * k * (1 - a) + 0.12 * a, cielo: 0.05, brinca: u > 11 && u < 12.6 ? ((u - 11) % 0.8) / 0.8 : 0, mece: 0.3 * sin(t * 1.4) * (1 - k), gira: 0.35 * alegre };
  };
  /** Endereza la estrella del brazo del arco, baja las patitas y la mira. */
  const endereza = (u) => entre(u, 1.2, 2.6, 8.4, 9.6);
  const cartero = (t) => {
    const u = ciclo(t, CUELGA), k = endereza(u), m = { capas: [[V.reposa, 0.8 * (1 - k)], [A_LA_ESTRELLA, k]] }, ya = entre(u, 10.2, 11, 14, 15);
    return { propio: true, manos: [{ capas: [...m.capas, [V.junta, 0.6 * ya]] }, { capas: [...m.capas, [V.junta, 0.6 * ya]] }], cielo: 0.42 * k + 0.3 * ya, mece: 0.25 * sin(t * 0.9) * (1 - k), gira: 0.4 * ya };
  };
  const p = new T.Vector3(), q = new T.Vector3();
  return {
    ahuachapan: () => ({
      fuera: ['globero'],
      luz: [-34.6, 3, 104.4, 10],
      estan: {
        maestra: [0, 0, 0, pasea(0, 1.95)], osezna: [0, 0, 0, pasea(1, 1.4)], panadera: [0, 0, 0, pasea(2, 1.95)],
        osezno: [...EL, -PI / 2, osezno], abuela: [-38.2, 104.7, 1.05, (t) => { const k = entre(ciclo(t, 15), 5, 6, 8.4, 9.4), a = entre(ciclo(t, 15), 10.6, 11.3, 13.4, 14.2); return { manos: [[V.junta, V.abre, 0.3 * a * (0.5 + 0.5 * sin(t * 6))], { capas: [[V.junta, 1], [V.abre, Math.max(0.7 * k, 0.3 * a * (0.5 + 0.5 * sin(t * 6)))]] }], baja: 0.16 + 0.1 * sin(t * 0.7), mece: 0.3 * sin(t * 0.8), propio: true }; }],
        cartero: [ARCO.brazo + 1.3, ARCO.z, -PI / 2, cartero], musico: [-21.4, 100.9, -0.62, (t) => ({ toca: 1, mece: 0.6 * sin(t * 1.4) })],
      },
      saca: () => [
        pieza('farolitos del pueblo', () => enjambre(sitios()), 0, 0, 0), pieza('arco de farolitos', armazon, 0, 0, 0),
        // Lo que ocupa la estrella del suelo, para que quien pase la rodee.
        pieza('sitio de la estrella', () => { const h = new T.Mesh(new T.BoxGeometry(3.9, 0.8, 3.9)); h.visible = false; return new T.Group().add(h.translateY(0.4)); }, CENTRO[0], PISO, CENTRO[1]),
      ],
      lleva: () => PASEAN.map(([q]) => lleva(q, 'vara', 1, vara, V.vara)),
      remata(t) {
        const F = pieza('farolitos del pueblo').userData, u = ciclo(t, ACOMODA), k = paso(3.8, 4.4, u) * (1 - paso(8.5, 9.1, u)), o = de.osezno;
        o.obj.updateMatrixWorld(true);
        o.huesos[11].getWorldPosition(p);
        o.huesos[12].getWorldPosition(q);
        p.add(q).multiplyScalar(0.5);
        // Entre las dos patitas: del suelo sube con ellas y con ellas vuelve.
        F.pon(1, mezcla(EL[0] + MANO, p.x, k), mezcla(PISO + 0.86 * 0.92, p.y + 0.42, k), mezcla(EL[1], p.z, k), PI / 4 + 0.35 * alza(u) * sin((u - 5.2) * 1.6));
        PASEAN.forEach(([n], i) => {
          const o = lleva(n, 'vara', 1, vara, V.vara), d = o.children[0].userData.punta;
          de[n].obj.updateMatrixWorld(true);
          d.getWorldPosition(p);
          // Mientras saca la vara (al llegar), el farol aún no está.
          F.pon(2 + i, p.x, o.visible && o.scale.x > 0.9 ? p.y : -9, p.z, de[n].obj.rotation.y + (i === 1 ? 0.9 : 0));
        });
        const v = ciclo(t, CUELGA), a = endereza(v), firme = 1 - a, bal = firme * 0.12 * sin(t * 1.3);
        F.pon(0, ARCO.brazo + 0.02, PISO + ARCO.baja - 0.02, ARCO.z, -PI / 2 + 0.55 - 0.3 * entre(v, 3, 4, 5, 6) + bal);
      },
    }),
  };
}
