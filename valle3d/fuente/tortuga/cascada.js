// (830) El agua de la montaña tortuga: el arroyo de siempre, que aquí baja en gradas, y la que todavía le escurre a ella. Toma el lugar de ../cascada.js en los otros mapas; lo pide ladera.js.
import * as T from 'three';
import { UA } from './agua.js';
import { enPared } from './arrecife.js';
import { AGUA as AGUAS, charco, unSoloRio } from './caidas.js';
import { rio as rioDelValle } from './camino.js';
import { pozasEnGradas } from './costa.js';
import { FORMA } from './forma.js';
import { llanoDeMarea } from './marea.js';
import { mate, NIEBLA, RUIDO, U } from './materiales.js';
import { AGUA, altura, camino, rellanos, rioAlto } from './terreno.js';
import { esDe } from './texturas.js';
import { tortuga } from './tortuga.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { en: enCarey } = FORMA.suyo;
/** El arroyo entero: nace de lo que le escurre a ella, junto a la cabeza, llena una poza, pasa por la cueva y baja a la laguna en gradas. */
export function rio() {
  const mar = 'float mr = smoothstep(52., 58., vMundo.z);', suya = { ...AGUAS, color: `${mar} ${AGUAS.color.replace('smoothstep(.70, .84, f)*.62', 'smoothstep(.70, .84, f)*mix(.62, .16, mr)')} c *= mix(vec3(1.), vec3(.80,1.16,.94), mr);
      // Lo que cae a la laguna: hebras largas que se cruzan, la orilla blanca y rota, y el agua clara entre medio.
      float pe = 1. - abs(normalize(cross(dFdx(vMundo), dFdy(vMundo))).y), inc = max(cae, .5*smoothstep(.0002, .0008, pe) + .5*smoothstep(.004, .05, pe));
      if (mr*inc > .02) { float cu = ruido(vec2(vS.x*2.3 + 3., vS.y*.38 - uTiempo*1.0)), a2 = ruido(vec2(vS.x*30. + cu*3., vS.y*.8 - uTiempo*2.5)), he = (.5 + .5*sin(vS.x*17. + cu*9.))*.46 + (.5 + .5*sin(vS.x*41. - cu*13. + 2.))*.24 + a2*.30;
        vec3 cl = mix(mix(uRio, uRioBajo, .72), uEspuma, smoothstep(.34, .95, he)*.72); cl = mix(cl, uEspuma, smoothstep(.62, .98, s + (a2 - .5)*.5)*.85); c = mix(c, cl, mr*min(1., inc*1.3)); }` };
  const pende = (c, i) => { const a = c[Math.max(0, i - 2)].p, b = c[Math.min(c.length - 1, i + 2)].p; return Math.max(0, a.y - b.y) / (Math.hypot(b.x - a.x, b.z - a.z) || 1); };
  let material = null;
  const G = rioDelValle({
    agua: suya, cae: (c, i) => 0.9 * paso(0.4, 1.1, pende(c, i)), piedras: ['#e2b9a0', '#cfa992'], piedra: canto,
    mas: (pi, grupo, m, bajo) => {
      const pon = (g) => { if (!g.attributes.tipo) g.setAttribute('tipo', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1)); grupo.add(new T.Mesh(g, m)); };
      material = m; pozasEnGradas(pi, pon, bajo, altura); nacimiento(pi, pon); alaCueva(pon);
    },
  });
  G.add(delfines(), escurre(), siempreCae(), conchaDeLluvia(), tortuga(), llanoDeMarea(altura));
  unSoloRio(G, material);
  return G;
}
/** Un canto redondo del ruedo de la poza, gastado por el agua. */
const cantos = [];
function canto(i) {
  if (cantos[i %= 6]) return cantos[i];
  const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3();
  for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const l = 1 + 0.12 * Math.sin(v.x * 2.3 + i * 1.7) * Math.cos(v.z * 2.1 - i); p.setXYZ(k, v.x * l, v.y * l * 0.78, v.z * l); v.y *= 1.25; v.normalize(); n.setXYZ(k, v.x, v.y, v.z); }
  return (cantos[i] = g);
}
/** El último metro del arroyo antes de meterse en la cueva: junta la cinta con el salto que cae adentro. */
function alaCueva(agua) {
  const a = rioAlto.at(-1), l = [-1.1, -0.5, 0.1, 0.7], pos = [], uv = [], ix = [];
  l.forEach((d, i) => { for (let j = 0; j <= 4; j++) { const s = j / 2 - 1; pos.push(a.p.x + a.t.x * d + a.w.x * s * 0.86, a.p.y + 0.15 + 0.05 * (1 - s * s), a.p.z + a.t.z * d + a.w.z * s * 0.86); uv.push(s, d); if (i && j) { const k = i * 5 + j; ix.push(k - 6, k - 1, k - 5, k - 5, k - 1, k); } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); agua(g);
}
/** Donde cae lo que le escurre del borde, a la derecha de la cabeza: una poza con su ruedo de piedra, y de ahí sale el arroyo. */
const NACE = { a: 63, r: 1.125, y: 14.1, en: [19.2, 31.4], ancho: 1.75, hondo: 1.35 };
function nacimiento(m, agua) {
  const [X, Z] = NACE.en, y = altura(X, Z) + 0.12, az = semilla(77), sale = rioAlto[3].p, hacia = Math.atan2(sale.z - Z, sale.x - X);
  agua(charco(X, y, Z, NACE.ancho, NACE.hondo));
  for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2 + az() * 0.12; if (Math.cos(a - hacia) > 0.82) continue; const x = X + Math.cos(a) * (NACE.ancho + 0.16), z = Z + Math.sin(a) * (NACE.hondo + 0.16), s = 0.36 + az() * 0.26; m.pon(new T.IcosahedronGeometry(1, 1), (_x, h) => (h > 0.25 ? '#f3dcc4' : i % 2 ? '#e2b9a0' : '#d2a78f'), { x, y: Math.max(altura(x, z), y - 0.2) + 0.02, z, sx: s * 1.25, sy: s * 0.8, sz: s, ry: az() * 6 }); }
}
/** (841) Cuando la cría se para frente al pueblo, los delfines terminan su salto y la dejan: si no, le pasan por delante de la cara. */
export const DEJAN = { ver: false };
function delfines() {
  const m = new Modelo(); m.detalle = 1; const gris = '#5f86a6', panza = '#e6eef2';
  m.esfera(0.5, (_x, y) => (y < -0.28 ? panza : gris), { sx: 1.05, sy: 1.12, sz: 2.9, n: 20 }); m.esfera(0.36, (_x, y) => (y < -0.3 ? panza : gris), { y: 0.03, z: 1.12, sz: 1.2, n: 14 });
  m.esfera(0.15, (_x, y) => (y < -0.1 ? panza : gris), { y: -0.09, z: 1.68, sx: 0.95, sy: 0.62, sz: 1.9, n: 10 });
  m.esfera(0.24, gris, { y: 0.05, z: -1.5, sy: 0.9, sz: 2.2, n: 10 });
  m.esfera(0.42, gris, { y: 0.66, z: -0.12, sx: 0.16, sy: 0.95, sz: 0.62, rx: -0.55, n: 10 });
  for (const l of [-1, 1]) { m.esfera(0.045, '#16222c', { x: 0.31 * l, y: 0.09, z: 1.34, n: 6 }); m.esfera(0.36, gris, { x: 0.58 * l, y: -0.3, z: 0.5, sx: 1.1, sy: 0.16, sz: 0.5, ry: 0.5 * l, rz: -0.45 * l, n: 10 }); m.esfera(0.36, gris, { x: 0.32 * l, y: 0.1, z: -2.12, sx: 1.15, sy: 0.15, sz: 0.55, ry: -0.5 * l, n: 10 }); }
  const N = 4, o = new T.InstancedMesh(m.geometria(), mate(), N), q = new T.Object3D(); o.layers.set(1); o.frustumCulled = true; o.boundingSphere = new T.Sphere(new T.Vector3(76, 2, -62), 40); let quiere = true, visto = -1; const saltan = [];
  // Van de un lado al otro y vuelven a empezar lejos, donde no se nota; con lluvia o de noche se quedan abajo.
  const pon = () => {
    const t = U.uTiempo.value; if (t === visto) return; visto = t;
    for (let i = 0; i < N; i++) { const ciclo = (t * 0.34 + i * 0.23 + 0.12) % 1, u = ciclo / 0.62, x0 = 46 + ((Math.floor(t * 0.34 + i * 0.23 + 0.12) * 11 + i * 6.5) % 38), x = x0 + u * 9, y = u < 1 && saltan[i] !== false ? AGUA - 1.9 + Math.sin(Math.PI * u) * 5.2 : -9; if (u >= 1 || saltan[i] === undefined) saltan[i] = !DEJAN.ver; q.position.set(x, y, -60 - (i % 2) * 5); q.rotation.set(-Math.cos(Math.PI * Math.min(u, 1)) * 0.95, Math.PI / 2, 0, 'YXZ'); q.scale.setScalar(2.15 - (i % 3) * 0.2); q.updateMatrix(); o.setMatrixAt(i, q.matrix); }
    o.instanceMatrix.needsUpdate = true;
  };
  Object.defineProperty(o, 'visible', { get: () => { const si = quiere && U.uLluvia.value < 0.05 && U.uNoche.value < 0.6; if (si) pon(); return si; }, set: (v) => { quiere = v; } });
  return o;
}

// ── La lluvia sobre la tortuga ── Se cose al final de camino.js. El agua junta por las juntas de las placas, baja al borde y cae en hilos entre los pétalos del filo. Se corta antes de llegar al
// sendero y vuelve a salir del otro lado: por el camino no corre ni gotea. Una sola llamada, menos de tres mil triángulos, y no se dibuja si no está mojado.
/** Un punto de su lomo: `a`, por dónde de la vuelta; `r`, cuánto afuera. Del filo en adelante, encima de los pétalos. */
const enElLomo = (a, r) => { const [x, y, z] = enCarey(a, Math.min(r, 0.95)); if (r <= 0.95) return [x, Math.max(y, altura(x, z)) + 0.42, z]; const [X, , Z] = enCarey(a, r); return [X, 14.95 + 0.75 * Math.sin(Math.PI * tope((r - 0.95) / 0.16)), Z]; };
/** Cintas de agua que corren o caen, y el ruedo de espuma donde pegan. `pinta(llena)`: la malla; `llena`, en el sombreador, cuánta agua lleva. */
function hilos() {
  const pos = [], uv = [], tipo = [], ix = [];
  /** Una cinta por esos puntos: `w`, su medio ancho; `t`, 0 si corre, 1 si cae. */
  const cinta = (l, w, t, lado) => {
    if (l.length < 2) return; let s = 0; const b = pos.length / 3;
    l.forEach((p, i) => { const q = l[Math.min(l.length - 1, i + 1)], o = l[Math.max(0, i - 1)]; if (i) s += Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]); const d = [q[0] - o[0], 0, q[2] - o[2]], L = Math.hypot(d[0], d[2]) || 1, n = lado ?? [-d[2] / L, 0, d[0] / L], W = w(i / (l.length - 1)); for (const k of [-1, 1]) { pos.push(p[0] + n[0] * W * k, p[1], p[2] + n[2] * W * k); uv.push(k, s); tipo.push(t, i / (l.length - 1)); } if (i) { const a = b + i * 2; ix.push(a - 2, a - 1, a, a - 1, a + 1, a); } });
  };
  const ruedo = (x, y, z, r) => { const b = pos.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { pos.push(x + u * r, y + 0.05, z + v * r); uv.push(u, v); tipo.push(2, 0); } ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); };
  const pinta = (llena) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('tipo', new T.Float32BufferAttribute(tipo, 2)); g.setIndex(ix); const m = new T.Mesh(g, deHilos(llena)); m.renderOrder = 7; m.layers.set(1); return m; };
  return { cinta, ruedo, pinta };
}
/** Agua que corre, cae en hilos y levanta espuma. `llena`: cuánta lleva, de 0 a 1. */
const deHilos = (llena) => new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { ...U, uEspuma: UA.uEspuma, uRio: UA.uRio },
    vertexShader: 'attribute vec2 tipo; varying vec2 vQ, vT; varying vec3 vMundo; void main(){ vQ = uv; vT = tipo; vMundo = position; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vQ, vT; varying vec3 vMundo; uniform vec3 uEspuma, uRio; uniform float uLluvia; ${NIEBLA} ${RUIDO}
      void main(){
        float llena = ${llena}, a; vec3 c;
        if (vT.x < .5) { // corre por la junta
          float n = ruido(vec2(vQ.x*1.6 + vMundo.x*.3, vQ.y*.9 - uTiempo*3.2)), h = ruido(vec2(vQ.x*4., vQ.y*2.2 - uTiempo*5.)), filo = 1. - vQ.x*vQ.x; c = mix(uRio*1.15, uEspuma, .30 + .7*smoothstep(.42, .78, n*.6 + h*.4)); a = smoothstep(0., .55, filo)*(.52 + .42*smoothstep(.35, .7, n))*smoothstep(0., .12, vT.y)*smoothstep(1., .96, vT.y);
        } else if (vT.x < 1.5) { // cae en hilos
          float x = vQ.x + .10*sin(vQ.y*.7 - uTiempo*2.), hi = abs(fract(x*1.9 + .5*ruido(vec2(floor(x*1.9)*7., 3.))) - .5)*2., n = ruido(vec2(floor(x*3.8)*5.3, vQ.y*.62 - uTiempo*5.6)); c = mix(uRio*1.2, uEspuma, .62 + .38*n); a = smoothstep(1., .30, abs(vQ.x))*(.30 + .62*smoothstep(.30, .62, n))*mix(1., smoothstep(.95, .25, hi), smoothstep(.1, .7, vT.y));
        } else { float r = length(vQ), n = ruido(vQ*3.1 + vec2(uTiempo*1.1, -uTiempo*.8)), on = abs(fract(r*1.6 - uTiempo*.9) - .5)*2.; c = uEspuma; a = smoothstep(1., .25, r)*(.35*smoothstep(.45, .75, n) + .5*smoothstep(.5, .1, r) + .25*smoothstep(.8, 1., on)); }
        gl_FragColor = vec4(conNiebla(c, vMundo), a*smoothstep(.02, .55, llena));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
/** Lo que cae siempre, llueva o no: a la derecha de la cabeza, en la poza de donde sale el arroyo, y por los costados y atrás, al mar. Sale del borde de un pétalo, se abre en hilos y levanta espuma. */
function siempreCae() {
  const { cinta, ruedo, pinta } = hilos();
  for (const [a, w, en] of [[NACE.a, 0.95, NACE.en], [8, 1.15], [-14, 0.95], [-62, 1.05], [186, 1.05], [203, 0.8]]) {
    const g = (a * Math.PI) / 180, [x, , z] = enCarey(a, 1.125), [X, Z] = en ?? [x + Math.cos(g) * 1.5, z + Math.sin(g) * 1.5], y1 = en ? altura(X, Z) + 0.16 : Math.max(AGUA, altura(X, Z)) + 0.1, n = 14, lado = [-Math.sin(g), 0, Math.cos(g)];
    // Primero corre por el pétalo; después cae, cada vez más aprisa.
    cinta([0.97, 1.03, 1.08, 1.12].map((r) => enElLomo(a, r)).map((p) => [p[0], p[1] + 0.02, p[2]]), (t) => w * (0.35 + 0.65 * t), 0, lado);
    for (const [corre, k, atras] of [[0, 1, 0], [0.22, 0.55, -0.28], [-0.3, 0.4, -0.2]]) cinta(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, h = 1 - (1 - t) ** 2.4; return [mezcla(x, X, h) + lado[0] * corre * w * 2 + Math.cos(g) * atras, mezcla(NACE.y + 0.55, y1, t ** 1.6), mezcla(z, Z, h) + lado[2] * corre * w * 2 + Math.sin(g) * atras]; }), (t) => w * k * mezcla(1, 1.18, t), 1, lado);
    ruedo(X, y1, Z, w * 1.9);
  }
  // (842) Por la pared de atrás: tres chorritos que bajan de grada en grada, pegados a la roca, y un hilo que escurre a cada lado.
  for (const [a, y0, y1, w] of [[244, 47.5, 32.4, 0.55], [281, 49, 32.2, 0.62], [306, 45, 32.6, 0.5], [216, 42.5, 32.6, 0.45], [264, 43, 36.2, 0.3], [294, 42.6, 36.4, 0.3]]) {
    const l = [], N = 26; for (let i = 0; i <= N; i++) { const y = mezcla(y0, y1, i / N), q = enPared(a + 1.1 * Math.sin(y * 0.9 + a), y, -0.14 - 0.1 * Math.sin(y * 1.9) ** 2); l.push([q.x, q.y, q.z]); }
    const g = enPared(a, (y0 + y1) / 2).ry; cinta(l, (t) => w * (0.6 + 1.1 * t), 0, [Math.cos(g), 0, -Math.sin(g)]);
  }
  return pinta('1.');
}
function escurre() {
  const { cinta, ruedo, pinta } = hilos(), P = enElLomo;
  const libra = (x, y, z, m = 2.9) => camino.every((c) => Math.abs(c.p.y - y) > 7 || Math.hypot(c.p.x - x, c.p.z - z) > m);
  const N = 24, junta = (a) => { const k = Math.round((a - 8) / 15); return 8 + k * 15 - 0.25; };
  // Las juntas de arriba, por donde se junta el agua: entre placa y placa.
  for (const [a, r0, r1] of [[68.7, 0.7, 0.93], [89.1, 0.68, 0.93], [109.5, 0.66, 0.93], [48, 0.72, 0.94], [26.3, 0.58, 0.94], [152.7, 0.62, 0.94], [130, 0.62, 0.94], [177, 0.62, 0.94], [5.8, 0.6, 0.94], ...Array.from({ length: 6 }, (_, i) => [203.3 + i * 26, 0.62, 0.94])]) {
    const fin = junta(a), l = []; let va = [];
    for (let i = 0; i <= 14; i++) l.push(P(a, mezcla(r0, r1, i / 14))); if (r1 > 0.9) for (let i = 1; i <= 5; i++) l.push(P(mezcla(a, fin, Math.min(1, i / 3)), mezcla(r1, 1.11, i / 5)));
    for (const p of l) { if (libra(...p)) va.push(p); else { cinta(va, (t) => 0.44 + 0.5 * t, 0); va = []; } } cinta(va, (t) => 0.44 + 0.56 * t, 0);
  }
  // El borde: un hilo entre pétalo y pétalo, menos sobre la cabeza y donde pasa el sendero.
  const caen = [];
  for (let i = 0; i < N; i++) {
    const a = i * 15 + 7.75, p = P(a, 1.12), [x, , z] = p, g = (a * Math.PI) / 180, X = x + Math.cos(g) * 0.5, Z = z + Math.sin(g) * 0.5; if ((a > 62 && a < 108) || camino.some((c) => c.p.y < 15.5 && Math.hypot(c.p.x - X, c.p.z - Z) < 3.4)) continue;
    const y1 = Math.max(AGUA, altura(X, Z)) + 0.12; if (y1 > 13) continue; const n = 7, l = Array.from({ length: n + 1 }, (_, j) => { const t = j / n; return [mezcla(x, X, Math.min(1, t * 2.4) ** 0.6), mezcla(14.7, y1, t ** 1.25), mezcla(z, Z, Math.min(1, t * 2.4) ** 0.6)]; }), k = 0.62 + 0.42 * ((i * 7) % 5) / 4;
    cinta(l, (t) => k * (1 - 0.34 * t), 1, [-Math.sin(g), 0, Math.cos(g)]); caen.push([X, y1, Z, k]);
  }
  for (const [x, y, z, k] of caen) ruedo(x, y, z, 1.5 * k + 0.5);
  const m = pinta('max(uLluvia, uMojado*.45)'); let quiere = true;
  Object.defineProperty(m, 'visible', { get: () => quiere && Math.max(U.uLluvia.value, U.uMojado.value) > 0.04, set: (v) => { quiere = v; } });
  return m;
}

/** La concha que se abre detrás de los hermanos cuando llueve y les hace techo, como la de la plaza. Nace del plato y crece con la lluvia; sin lluvia no está. */
function conchaDeLluvia() {
  const V = 14, N = 132, L = [[-0.35, -2.9, 1.1], [1.4, -3.5, 2.6], [3.6, -3.8, 4.3], [5.7, -3.5, 5.6], [7.4, -2.5, 6.4], [8.5, -0.9, 6.9], [9.0, 1.0, 7.1], [9.0, 2.9, 7.0], [8.7, 4.5, 6.7]];
  const punto = (v, u) => { const q = v * (L.length - 1), i = Math.min(L.length - 2, Math.floor(q)), f = q - i, [y, z, w] = [0, 1, 2].map((k) => mezcla(L[i][k], L[i + 1][k], f)), c = Math.cos(u * 11 * Math.PI) * 0.16 * tope(v * 2), k = 1 + 0.05 * v * Math.cos(u * 11 * Math.PI); return [u * w * k, y - u * u * (0.4 + 2.5 * v) + c, z * (1 - 0.12 * u * u) + (v > 0.95 ? Math.cos(u * 11 * Math.PI) * 0.22 : 0)]; };
  // Dos caras: la de adentro y, por fuera, la misma empujada según su propia pared, que se junta con la otra en el borde. Empujarla solo hacia arriba las cruzaba en los lados.
  const A = new T.Vector3(), B = new T.Vector3(), O = new T.Vector3();
  const porFuera = (v, u) => { const e = 0.01, p = punto(v, u); A.fromArray(punto(Math.min(1, v + e), u)).sub(O.fromArray(punto(Math.max(0, v - e), u))); B.fromArray(punto(v, Math.min(1, u + e / 9))).sub(O.fromArray(punto(v, Math.max(-1, u - e / 9)))); A.cross(B).normalize().multiplyScalar(0.2 * tope((1 - v) * 9)); return [p[0] + A.x, p[1] + A.y, p[2] + A.z]; };
  const caras = [];
  for (const [de, fuera, tonos] of [[punto, false, ['#ffd9c4', '#fff3e0', '#ffc9b0']], [porFuera, true, ['#ff9a7e', '#ffd2b8', '#f27f6b']]]) {
    const pos = [], col = [], ix = [], C = new T.Color();
    for (let i = 0; i <= V; i++) for (let j = 0; j <= N; j++) { const u = (j / N) * 2 - 1; pos.push(...de(i / V, u)); C.set(i > V - 1 ? tonos[1] : Math.cos(u * 11 * Math.PI) > 0 ? tonos[0] : tonos[2]).toArray(col, col.length); if (i && j) { const a = i * (N + 1) + j, b = a - N - 1; fuera ? ix.push(b - 1, a - 1, b, b, a - 1, a) : ix.push(b - 1, b, a - 1, b, a, a - 1); } }
    caras.push([pos, col, ix]);
  }
  const g = new T.BufferGeometry(), pos = [], col = [], ix = []; for (const [p, c, i] of caras) { const b = pos.length / 3; pos.push(...p); col.push(...c); ix.push(...i.map((k) => k + b)); }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('hueso', new T.Float32BufferAttribute(new Float32Array(pos.length / 3), 1)); g.setIndex(ix); g.computeVertexNormals(); esDe(g, 'concha');
  const o = new T.Mesh(g, mate({ side: T.DoubleSide })), r = rellanos.osos; o.position.set(r.x, r.y, r.z); o.castShadow = true; let quiere = true, va = -1;
  Object.defineProperty(o, 'visible', { get: () => { const k = tope((U.uLluvia.value - 0.12) / 0.4), s = k * k * (3 - 2 * k); if (s !== va) { va = s; o.scale.set(0.25 + 0.75 * s, s || 0.001, 0.25 + 0.75 * s); o.updateMatrixWorld(true); } return quiere && s > 0.01; }, set: (v) => { quiere = v; } });
  return o;
}
