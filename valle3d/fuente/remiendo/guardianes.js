// Los tres guardianes del mundo remendado: sostienen el otro mundo en su sitio hasta que «Tú» llegue arriba. Es la escena entera: quiénes, dónde, a qué hora descansa cada uno, los dos gestos y la fuerza
// que sale de sus manos. Se arma con los diez (oficios-diez.js), en el archivo que se baja después de pintar. Todo sale del reloj; lo único que se recuerda es cuánto han llegado y el gesto que está corriendo.
import * as T from 'three';
import { brilla } from './luces-diez.js';
import { U } from './materiales.js';
import { oso } from './osos.js';
import { EN_OTRO, GUARDA, LARGO_T, OTRO } from './otro-mundo.js';
import { mezcla, paso, tope } from './util.js';

const { atan2, cos, floor, hypot, max, min, PI, sin } = Math;
const entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u)), suave = (k) => { const v = tope(k); return min(1, v * v * v * (v * (v * 6 - 15) + 10)); }, ronda = (t, c) => t - floor(t / c) * c;
const curva = (l, k) => { const a = (1 - k) ** 3, b = 3 * (1 - k) ** 2 * k, c = 3 * (1 - k) * k * k, d = k ** 3; return [0, 1, 2].map((i) => a * l[0][i] + b * l[1][i] + c * l[2][i] + d * l[3][i]); };
const vuelta = (a) => ((((a + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;
/** Miden 8 metros: medio más que «Tú». De lejos, unos 80 puntos de alto en el monitor y 65 en el teléfono. */
const ALTO = 8;
/**
 * Los puestos. `p`, en el monitor; `tel`, en una pantalla de pie, donde el otro mundo baja y se corre. `ry`, hacia dónde mira en cada una. Ninguno pisa el camino: el de los aros está en una plancha de la
 * bocamanga, debajo de la pasarela del puño, el del metal en el aire del lado de afuera y el del sol por encima de la capucha. `llega`, por dónde viene: de detrás de la montaña a su puesto.
 */
export const PUESTOS = [
  { quien: 'aros', p: [61.8, 29.4, 8.4], tel: [62.2, 31.7, 8.4], ry: [0.68, 0.68], fase: 0.4, llega: [[40, 24, -26], [58, 30, -34], [80, 42, -6]], tarda: 1.6 },
  { quien: 'metal', p: [75.8, 25.6, 2], tel: [77, 23, 2], ry: [-0.42, -0.86], fase: 1.7, llega: [[40, 10, -22], [64, 11, -26], [82, 17, -8]], tarda: 0.8 },
  { quien: 'sol', p: [43.6, 59.6, -8], tel: [43.6, 65.6, -8], ry: [1.12, 0.62], fase: 2.9, llega: [[44, 26, -26], [48, 48, -34], [46, 64, -22]], tarda: 0 },
];
/** Lo que tardan en llegar o en irse, en segundos. */
const DURA = 5.4;

// ── La hora de cada uno ──
/** De 22:00 a 4:30 se queda uno solo, y cada noche le toca a otro. `hoy` cambia a medianoche: la guardia, no. */
export const deGuardia = (hoy, h) => ((floor(Date.parse(`${hoy ?? '2026-12-24'}T12:00:00Z`) / 864e5) - (h < 12 ? 1 : 0)) % 3 + 3) % 3;
export const esDeNoche = (h) => h >= 22 || h < 4.5;
/** En cada hora, ocho minutos de descanso para cada uno: el de los aros, a y diez; el del metal, a y media; el del sol, a menos diez. Los otros dos cargan más. */
const DESCANSA = [600, 1800, 3000], LARGO_D = 480;
const descansa = (i, seg) => { const u = ronda(seg - DESCANSA[i], 3600); return entre(u, 0, 3.4, LARGO_D - 3.4, LARGO_D); };
/** La vuelta de los diez aros, de 24 segundos: se prenden, salen con el empuje de la palma, sostienen el borde, regresan uno a uno y se apagan. */
const VUELTA_A = 24, SALEN = 3, SOSTIENE = 12;
const aroEn = (c) => tope((c - SALEN) / 3.6) * (1 - tope((c - 17) / 3.6));

// ── Las posturas (dichas para la derecha; la izquierda es su espejo). En cada par, el primero es el lado izquierdo del oso. ──
const mano = (en, dedos, palma, polo) => ({ en, dedos, palma, polo, de: [...en] }), par = (...a) => [mano(...a), mano(...a)];
const P = {
  aros: {
    empuja: [mano([33, 34, -8], [0.35, 0.35, 0.85], [-0.2, -0.95, 0.25], [46, 26, -26]), mano([33, 66, 32], [0.2, 0.86, -0.3], [0.1, 0.3, 0.95], [52, 40, 2])],
    carga: [mano([34, 38, -2], [0.45, 0.3, 0.8], [-0.2, -0.95, 0.2], [48, 28, -24]), mano([29, 44, 25], [0.1, 0.92, 0.36], [-0.1, -0.35, 0.95], [48, 24, -4])],
    guardia: [mano([31, 32, 6], [0.3, 0.3, 0.9], [-0.35, -0.9, 0.2], [46, 22, -18]), mano([26, 48, 34], [0.05, 0.85, 0.5], [-0.35, -0.35, 0.9], [48, 28, 6])],
    alza: par([39, 78, 3], [0.4, 0.88, 0.2], [-0.45, -0.1, 0.9], [52, 50, -6]),
    vuela: par([43, 42, 6], [0.9, 0.1, 0.4], [0, -1, 0.1], [44, 30, -10]),
  },
  metal: {
    empuja: [mano([42, 32, 16], [0.45, 0.5, 0.7], [-0.3, -0.75, 0.6], [50, 18, 0]), mano([42, 62, 26], [0.3, 0.88, 0.36], [-0.12, -0.38, 1], [54, 40, 2])],
    alza: par([42, 66, 18], [0.42, 0.88, 0.22], [-0.4, -0.15, 0.9], [54, 44, 0]),
    vuela: par([39, 28, -2], [0.6, -0.72, 0.2], [-0.2, -0.5, -0.8], [48, 30, -14]),
  },
  sol: {
    empuja: [mano([31, 40, 45], [0.16, 0.86, 0.42], [-0.08, -0.4, 1], [50, 28, 14]), mano([33, 37, 45], [0.16, 0.86, 0.42], [-0.08, -0.4, 1], [50, 22, 14])],
    alza: par([41, 80, -3], [0.36, 0.9, 0.1], [-0.4, -0.05, 0.92], [54, 52, -10]),
    vuela: par([39, 28, -2], [0.6, -0.72, 0.2], [-0.2, -0.5, -0.8], [48, 30, -14]),
  },
};
/** El Jueves y el Viernes Santo, las manos juntas al frente. */
for (const q of Object.values(P)) q.calla = [mano([6.5, 30, 31], [-0.8, -0.2, 0.55], [-0.5, 0.1, -0.85], [36, 20, 8]), mano([7.5, 27, 29], [-0.8, -0.2, 0.55], [-0.5, 0.1, -0.85], [36, 18, 8])];
/** Lo que respira un esfuerzo parejo: la mano cede un poco y vuelve a empujar. Un vaivén de cinco segundos, sin saltos. */
const empuje = (t, f) => sin(t * 1.25 + f) * 0.7 + sin(t * 0.52 + f * 2) * 0.3;
/** Corre la mano `k` hacia adelante (o hacia atrás) sin hacer otra postura: así el giro de la palma se calcula una sola vez. */
const corre = (l, k) => { l.forEach((q, i) => { const n = i ? 1 : 0.6; q.en[0] = q.de[0] + 0.5 * k; q.en[1] = q.de[1] + 1.1 * k * n; q.en[2] = q.de[2] + 1.8 * k * n; }); return l; };

// ── La fuerza ──
const COLOR = [[1, 0.74, 0.26], [0.72, 0.44, 1], [1, 0.82, 0.42]];
/**
 * Dónde toca cada uno, en el monitor y en el teléfono. Los aros van a un punto fijo del otro mundo, contado desde su centro (`en`: a la derecha y arriba, en radios): llegan hasta ahí y lo empujan de frente. Los
 * otros dos lo sostienen por el borde que les queda enfrente, corrido `gira` radianes. Así la fila de los aros sube entre la pasarela y los hilos violetas sin cruzarse con ninguno.
 */
const TOCA = [{ en: [[0.5, -0.36], [0.77, -0.41]] }, { gira: [0.5, 0.62] }, { gira: [0, 0] }];
/**
 * Lo que sale de cada uno hacia el otro mundo, en un solo dibujo. Cada punto dice de quién es (`dato.x`), por dónde va (`dato.y`, de la mano, 0, al borde del otro mundo, 1), de qué lado (`dato.z`) y qué
 * pieza es (`dato.w`): 0, una línea del campo; 1, el velo; 2, la luz; 4, el resplandor de una mano. Va siempre a donde esté el otro mundo, mida lo que mida. Los aros no llevan nada: van ellos.
 */
function fuerza() {
  const V = [], D = [], I = [], punto = (x, y, z, ...d) => { V.push(x, y, z); D.push(...d); return V.length / 3 - 1; };
  const cinta = (de, que, n, lado) => { let a = null; for (let i = 0; i <= n; i++) { const b = [-1, 1].map((k) => punto(lado, k, 0, de, i / n, k, que)); if (a) I.push(a[0], b[0], a[1], a[1], b[0], b[1]); a = b; } };
  // El campo del señor del metal: siete líneas que salen de la palma y se abren hasta abrazar el borde, y un velo entre ellas.
  for (let i = -3; i <= 3; i++) cinta(1, 0, 14, i / 3);
  cinta(1, 1, 12, 0);
  // La luz del que lleva el sol: ancha y pareja.
  cinta(2, 2, 12, 0);
  // El resplandor de las dos manos del sol, y uno pequeño en las palmas de los otros dos. `position.z`: cuál mano.
  for (const [de, cual] of [[2, 0], [2, 1], [0, 2], [1, 3]]) { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => punto(x, y, cual, de, 0, 0, 4)); I.push(c[0], c[1], c[2], c[0], c[2], c[3]); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('dato', new T.Float32BufferAttribute(D, 4)); g.setIndex(I);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, side: T.DoubleSide, forceSinglePass: true,
    uniforms: { uTiempo: U.uTiempo, uNoche: U.uNoche, uTu: U.uTu, ...GUARDA },
    vertexShader: `attribute vec4 dato; varying vec4 vD; varying vec3 vL; varying float vA; varying vec2 vQ; uniform float uTu, uTiempo; uniform vec3 uToca[3], uPalma[4], uFuerza; ${EN_OTRO}
      void main(){
        vD = dato; vL = position; vA = 1.; vQ = vec2(dato.z, 1.); int de = int(dato.x + .5), que = int(dato.w + .5);
        vec3 C, r, u; float R, vTel, vCre; otro(C, r, u, R, vTel, vCre); vec3 f = normalize(C - cameraPosition), p; float F = uFuerza[de];
        if (que == 4) { int n = int(position.z + .5); float t = (n < 2 ? 2.7 : 1.5)*(.92 + .08*sin(uTiempo*2.1 + position.z*2.))*mix(.7, 1., min(F, 1.4)); p = uPalma[n] + (r*position.x + u*position.y)*t - f*.9; vA = F*(n < 2 ? 1. : .4); }
        else {
          // Lo toca en uToca, visto desde la cámara: el otro mundo está más lejos, así que se mide como se ve.
          vec3 A = de == 2 ? (uPalma[0] + uPalma[1])*.5 : uPalma[3], T = uToca[de]; float k = dot(C - cameraPosition, f)/dot(T - cameraPosition, f); vec3 h = cameraPosition + (T - cameraPosition)*k - C; float an = atan(dot(h, u), dot(h, r));
          // El camino: de la mano al borde. Lo que se abre en la punta se abre a lo largo del borde.
          float s = dato.y, L = que == 0 ? position.x : dato.z, abre = que == 2 ? .52 : mix(que == 0 ? .56 : .60, que == 0 ? .40 : .44, vTel), sale = que == 2 ? .8 : .12, aB = an + L*abre; vec3 B = C + (r*cos(aB) + u*sin(aB))*R*(que == 2 ? .97 : 1.03);
          vec3 v = normalize(cross(B - A, f)), A2 = A + v*L*sale, M = mix(A2, B, .45) + (que == 2 ? vec3(0.) : v*L*length(B - A2)*.16); float ab = s*s*(3. - 2.*s)*.4 + s*.6;
          p = mix(mix(A2, M, ab), mix(M, B, ab), ab);
          if (que == 0) { vec3 w = normalize(cross(B - A2, f)); p += w*dato.z*(.13 + .15*s); }
          if (que == 2) { vec3 g = cameraPosition + (A - cameraPosition)*dot(C - cameraPosition, f)/dot(A - cameraPosition, f) - C; vA = smoothstep(.94, 1.08, length(g)/R); } // con las manos ya encima no hay rayo: la luz cae ahí mismo (otro-mundo.js: toca)
          if (que > 0) { float an2 = mix(sale, R*abre, ab); vQ = vec2(dato.z*an2, an2); } // lo ancho de cada tramo: sin esto, las rayas de luz salen quebradas
          vA *= F;
        }
        gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.);
      }`,
    fragmentShader: `varying vec4 vD; varying vec3 vL; varying float vA; varying vec2 vQ; uniform float uTiempo, uNoche; uniform vec3 uFuerza;
      const vec3 K[3] = vec3[3](${COLOR.map((c) => `vec3(${c.map((n) => n.toFixed(3))})`).join(', ')});
      void main(){
        int de = int(vD.x + .5), que = int(vD.w + .5); float s = vD.y, z = vQ.x/vQ.y, l = abs(z), t = uTiempo; vec3 c = K[de]; float a = 0., luz = 0.; // a: lo que tapa; luz: lo que suma
        if (que == 0) { float o = smoothstep(.35, 1., sin(s*17. - t*2.2 + vL.x*2.4)*.5 + .5); luz = (.46 + .54*o)*smoothstep(1., .3, l)*smoothstep(0., .05, s)*smoothstep(1.02, .94, s); a = luz*.42; c = mix(c, vec3(1., .92, 1.), o*.45); }
        else if (que == 1) { luz = (.085 + .05*sin(s*17. - t*2.2))*smoothstep(1., .82, l)*smoothstep(0., .25, s); a = luz*.6; }
        else if (que == 2) { float b = smoothstep(1., .0, l), ray = .72 + .28*sin(z*13. + sin(t*.4)*1.4)*sin(z*7. - t*.5); luz = (.20 + .46*b*b)*ray*mix(1., .40, s)*smoothstep(1., .7, l)*smoothstep(0., .06, s); luz *= .90 + .10*sin(s*12. - t*2.4); a = luz*.62; c = mix(c, vec3(1., .95, .76), b*.4); }
        else { float d = length(vL.xy); luz = pow(max(1. - d, 0.), 2.2)*1.1 + smoothstep(.34, .22, d)*.8*(de == 2 ? 1. : 0.); a = luz*.6; c = mix(c, vec3(1., .97, .84), smoothstep(.5, .1, d)*(de == 2 ? .9 : .3)); }
        luz *= vA; a *= vA; gl_FragColor = vec4(c*luz, clamp(a, 0., 1.)); // ya en el color de la pantalla: por eso no pasa por el tono
      }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 22; return o;
}

const OJO = new T.Vector3(-20, 46, 200), CABE = new T.Sphere(new T.Vector3(0, 90, 0), 330), LADO = [-0.92, -0.39]; // LADO: hacia dónde le queda la manga a la plancha
/** Los dos gestos: el de una compra y el de una meta, en segundos. */
const COMPRA = 5.4, META = 15;
/**
 * `mueve(t, { h, dia, deUna, tu, ojo, aspecto })` va en cada cuadro, como en los oficios; `compra(t)`, cuando «Tú» echa a andar por una compra. `dia.guardia`, solo para las herramientas: `{ seg, compra, meta,
 * esta, fuera }`, el segundo del día, los segundos que lleva cada gesto, cuánto ha llegado cada uno y quién no sale.
 */
export function guardianes() {
  const grupo = Object.assign(new T.Group(), { name: 'guardianes' }), ARRIBA = new T.Vector3(0, 1, 0), L = new T.Vector3(), W = new T.Vector3(), E = new T.Vector3(), H = new T.Vector3(), C = new T.Vector3(), F = new T.Vector3(), D = new T.Vector3(), Z = new T.Vector3(), M1 = new T.Vector3(), N1 = new T.Vector3(), M = new T.Matrix4(), M2 = new T.Matrix4(), QA = new T.Quaternion(), { uToca: { value: TO }, uPalma: { value: PA }, uFuerza: { value: FU }, uGesto: { value: GE } } = GUARDA;
  const ellos = PUESTOS.map((q) => { const o = oso(q.quien, { alto: ALTO, fase: q.fase }); o.obj.name = `guardian-${q.quien}`; o.obj.rotation.order = 'YXZ'; o.obj.visible = false; grupo.add(o.obj); return { ...o, ...q, k: 0, mira: null }; });
  // Ninguno pide sombra al sol, que serían tres dibujos más: dos flotan y el otro está contra el cielo. La que importa, la del que lleva el sol, la pinta la capa. Y lo que ocupan, con sus aros y sus piezas.
  ellos.forEach((o) => o.obj.traverse((h) => { h.castShadow = false; if (h.isSkinnedMesh) h.boundingSphere = CABE; }));
  const luz = fuerza(); grupo.add(luz);
  let des = 0, hAntes = null, antes = null, tCompra = -99, tMeta = -99, cedido = 0, cal = 0, fies = 0, frente = 1, espera = 0;
  /** El segundo del día. El de la app avanza a saltos: entre uno y otro sigue el del dibujo. */
  const segundo = (t, h) => { if (h !== hAntes) { const s = h * 3600; if (hAntes === null || Math.abs(s - t - des) > 0.5) des = s - t; hAntes = h; } return t + des; };
  /** La palma de un oso, en el valle. */
  const palma = (o, lado, en) => { const b = o.huesos; M1.setFromMatrixPosition(b[11 + lado].matrixWorld); N1.setFromMatrixPosition(b[9 + lado].matrixWorld); return en.copy(M1).addScaledVector(N1.subVectors(M1, N1).normalize(), 0.55); };
  /** Dónde está el otro mundo visto desde `ojo`: la cuenta de `otro` (otro-mundo.js), hecha aquí. Deja su centro en `C`, su derecha en `W`, su arriba en `E`, la vista en `F`, y devuelve cuánto mide. */
  function otro(ojo, vTel) {
    let x = OTRO.x - 27, z = OTRO.z + 5; const q = ojo.x - 27, w = ojo.z + 5, az = atan2(q, w), gi = (az - 0.6 * sin(az) - 0.2 * sin(2 * az)) * paso(40, 90, hypot(q, w)), cg = cos(gi), sg = sin(gi);
    [x, z] = [x * cg + z * sg, z * cg - x * sg]; C.set(x + 27, OTRO.y, z - 5);
    F.subVectors(C, ojo).normalize(); W.crossVectors(F, ARRIBA).normalize(); E.crossVectors(W, F);
    const R = mezcla(OTRO.de, OTRO.a, paso(0, LARGO_T, U.uTu.value)) * mezcla(1, 0.84, vTel); C.addScaledVector(W, 0.42 * R * vTel).addScaledVector(E, -0.5 * R * vTel); F.subVectors(C, ojo).normalize();
    return R;
  }
  /** Dónde toca el guardián `i`, con la palma en `A`: el punto que se ve ahí mismo, pero a la distancia de su mano. */
  function apunta(i, A, ojo, R, pie, en) {
    const k = Z.subVectors(C, ojo).dot(F) / D.subVectors(A, ojo).dot(F), { en: fijo, gira } = TOCA[i]; let x, y;
    if (fijo) { x = mezcla(fijo[0][0], fijo[1][0], pie) * R; y = mezcla(fijo[0][1], fijo[1][1], pie) * R; } else { D.multiplyScalar(k).add(ojo).sub(C); const an = atan2(D.dot(E), D.dot(W)) + mezcla(gira[0], gira[1], pie); x = cos(an) * R; y = sin(an) * R; }
    return en.copy(C).addScaledVector(W, x).addScaledVector(E, y).sub(ojo).multiplyScalar(1 / k).add(ojo);
  }
  function mueve(t, { h = 12, dia = {}, deUna = false, tu = null, ojo = OJO, aspecto = 1.78 } = {}) {
    const G = dia.guardia ?? {}, seg = G.seg ?? segundo(t, h), dt = antes === null ? 0 : tope(t - antes, 0, 1), pie = 1 - paso(0.8, 1.05, aspecto), meta = Boolean(dia.meta), luces = brilla();
    antes = t; espera = deUna ? 99 : espera + dt;
    const calla = Number(dia.gala === 'calla'); cal = deUna ? calla : tope(cal + (Math.sign(calla - cal) * dt) / 3);
    // La fiesta entra y sale sin cortes: si acaba a medio gesto, lo terminan.
    if (meta && tMeta < 0) tMeta = t; else if (!meta && tMeta >= 0 && (deUna || ronda(t - tMeta, META) + dt >= META - 1)) tMeta = -99;
    fies = deUna ? Number(meta) : tope(fies + (meta ? dt : -dt) / 3);
    // Los gestos. El de una compra: recogen las manos, empujan los tres a la vez y le hacen una venia a «Tú». El de una meta: alzan los brazos, y los aros y el metal les hacen corona; se repite mientras dure la fiesta.
    const uc = G.compra ?? (deUna ? 99 : t - tCompra), um = G.meta ?? (tMeta < 0 ? 99 : deUna ? 5 : ronda(t - tMeta, META)), vivo = 1 - cal;
    const recoge = entre(uc, 0, 0.6, 0.75, 1.2) * vivo, empuja = entre(uc, 0.8, 1.3, 2.1, 3.3) * vivo, saluda = max(entre(uc, 2.9, 3.6, 4.5, COMPRA), entre(um, 9.6, 10.4, 12.2, 13.2)) * vivo, alza = entre(um, 0.2, 2, 7.6, 9.4) * vivo;
    GE.set(uc < 5 && cal < 0.5 ? tope((uc - 1) / 2.6) : 0, um < 9 && cal < 0.5 ? tope((um - 1.4) / 5.6) : 0);
    // Quién está, cuánto descansa cada uno y cuánto le toca cargar a los demás.
    const noche = esDeNoche(h) && !meta, toca = deGuardia(dia.hoy, h), c = deUna && G.seg === undefined ? SOSTIENE : ronda(seg, VUELTA_A);
    const kAros = max(aroEn(c), tope((uc - 0.9) / 1) * (1 - tope((uc - 3.4) / 1.8)));
    let suma = 0;
    ellos.forEach((o, i) => {
      const va = !noche || toca === i; o.va = va;
      o.k = G.esta ?? (deUna ? Number(va) : espera < o.tarda && !o.k ? 0 : tope(o.k + ((va ? 1 : -1) * dt) / DURA));
      o.obj.visible = o.k > 0 && !G.fuera?.includes(o.quien);
      o.desc = (G.descansa ? Number(G.descansa === o.quien) : noche ? 0 : descansa(i, seg) * (1 - paso(0, 1, fies))) * (1 - max(entre(uc, 0, 1.4, 3.1, COMPRA) * vivo, alza)); // el que descansa también arrima el hombro
      o.puesto = paso(0.84, 1, o.k);
      o.da = o.obj.visible ? o.puesto * (1 - o.desc) * (i ? 1 : mezcla(0.4, 1, max(kAros * (1 - o.desc), alza))) : 0;
      suma += o.da;
    });
    const carga = mezcla(1, 1.36, tope((3 - suma) / 2));
    // En el monitor «Tú» cruza el puente justo por debajo del que lleva el sol: le da paso, se corre hacia el otro mundo mientras pasa y vuelve. Depende de por dónde va «Tú», no de la hora.
    // En la maqueta se les ve también por detrás, y ahí el otro mundo les queda a la espalda: la fuerza se apaga y los aros vuelven a los brazos.
    const deFrente = 1 - paso(1.1, 1.55, Math.abs(atan2(ojo.x - 27, ojo.z + 5))); frente = deUna || !dt ? deFrente : frente + (deFrente - frente) * (1 - Math.exp(-dt * 4));
    const R = otro(ojo, pie), s = U.uTu.value / LARGO_T, quiereCeder = paso(0.882, 0.898, s) * (1 - paso(0.925, 0.945, s)) * (1 - pie);
    cedido = deUna ? quiereCeder : cedido + tope(quiereCeder - cedido, -dt / 2.6, dt / 2.6); const cede = paso(0, 1, cedido);
    ellos.forEach((o, i) => {
      FU.setComponent(i, 0);
      if (!o.obj.visible) { o.gira = o.vira = undefined; return; }
      const f = o.fase, ya = o.puesto, vuelo = 1 - ya, quieta = 1 - 0.85 * cal, e = empuje(t, f) * (0.75 + 0.25 * carga) * (1 - o.desc) * vivo, q = P[o.quien], j = o.obj, ry = mezcla(o.ry[0], o.ry[1], pie);
      // Su puesto; los que flotan suben y bajan un palmo, sin prisa. Al llegar o al irse, por su curva.
      const casa = o.p.map((v, n) => mezcla(v, o.tel[n], pie)); if (i) casa[1] += sin(t * 0.62 + f) * 0.22 * quieta; if (i === 2) { casa[0] += 10 * cede; casa[1] += 2.2 * cede; }
      const u = suave(o.k), l = [...o.llega, casa], p = o.k < 1 ? curva(l, u) : casa;
      j.position.set(...p);
      // Mira hacia donde va, se inclina un poco y, al llegar, se vuelve hacia el otro mundo.
      // El rumbo sale de la curva, y se cuenta desde el de un momento antes: al pasar por media vuelta no se devuelve por el otro lado.
      const [a, b] = [-0.01, 0.01].map((n) => curva(l, tope(u + n))), va = o.va ? 1 : -1, rumbo = atan2((b[0] - a[0]) * va, (b[2] - a[2]) * va) - ry;
      o.vira = o.k === 1 || o.vira === undefined ? vuelta(rumbo) : o.vira + vuelta(rumbo - o.vira);
      const quiere = ry + o.vira * (1 - paso(0.62, 0.97, o.k)); o.gira = deUna || !dt || o.gira === undefined ? quiere : o.gira + vuelta(quiere - o.gira) * (1 - Math.exp(-dt * mezcla(2.6, 14, ya))); j.rotation.set((i ? 0.42 : 0.14) * sin(PI * u) * vuelo, o.gira, 0);
      // La cabeza: a su trabajo; en el descanso mira a ratos cómo sube «Tú», y en la venia, a «Tú».
      const visita = o.desc * entre(ronda(seg + i * 13, 40), 6, 7.4, 13, 14.4), ve = tu ? max(saluda, visita) * ya : 0; let gira = 0, baja = 0;
      if (ve > 0) { const dx = tu.x - p[0], dz = tu.z - p[2]; gira = tope(vuelta(atan2(dx, dz) - o.gira), -1, 1) * ve; baja = tope(atan2(p[1] + 6 - tu.y - 5, hypot(dx, dz)) / 0.26, -1.8, 1.8) * ve; }
      const venia = saluda * (entre(uc, 3.7, 4.05, 4.1, 4.5) + entre(um, 10.7, 11.05, 11.1, 11.6));
      const comun = { gira: gira * vivo, baja: baja * vivo + 1.3 * venia + 1.5 * cal * ya, cielo: 1.1 * alza, mira: [0, 0] }, capas = (...l) => [0, 1].map((n) => ({ capas: l.map(([a, k]) => [a[n], k]) }));
      const firme = corre(q.empuja, e * mezcla(1, 1.5, carga - 1) - 7 * recoge + 5 * empuja), pesa = ya * (1 - o.desc);
      if (!i) {
        const k = max(kAros * (1 - o.desc) * vivo * frente, tope(alza * 1.2), vuelo * 1.2), A = PA[2].y < -90 ? PA[2].set(p[0], p[1] + 5, p[2]) : PA[2], largo = H.subVectors(apunta(0, A, ojo, R, pie, TO[0]), A).length(), fin = tope(largo / (ALTO / 100), 60, 280);
        H.divideScalar(largo); L.crossVectors(H, F).normalize(); Z.copy(H).addScaledVector(F, -0.62).normalize(); // de cara a quien mira: así se ven redondos y no de canto
        for (const v of [H, L, Z]) v.applyAxisAngle(ARRIBA, -o.gira);
        const prende = max(tope((c - 0.7) / 1.9) * (1 - tope((c - 21.2) / 1.9)) * (1 - o.desc) * vivo, tope(uc / 0.7) * (1 - tope((uc - 4.6) / 0.8)) * vivo, alza, vuelo);
        // La plancha sale de la manga cuando él se acerca, y se queda en su sitio.
        let placa = null; if (o.k < 1) { const sal = 1 - paso(0.08, 0.5, o.k); placa = M.compose(D.set(casa[0] + LADO[0] * 5.4 * sal, casa[1] - 0.5 * sal, casa[2] + LADO[1] * 5.4 * sal), QA.setFromAxisAngle(ARRIBA, ry), M1.setScalar(ALTO / 100)); j.updateMatrix(); placa.premultiply(M2.copy(j.matrix).invert()); }
        const listo = max(entre(c, 1.4, 2.6, 2.9, 3.9), 0.7 * entre(c, 16.4, 17.8, 20, 21.4)) * (1 - max(recoge, empuja)), floja = (paso(20.6, 22.2, c) + 1 - paso(1.2, 2.4, c)) * (1 - max(recoge, empuja));
        o.anima(t, { ...comun, manos: capas([firme, pesa], [q.guardia, pesa * floja], [q.carga, pesa * listo], [q.alza, alza], [q.vuela, vuelo], [q.calla, cal * ya]), planta: mezcla(1, 0.55, max(o.desc, cal)), inclina: (0.1 + 0.05 * empuja - 0.05 * recoge) * pesa * vivo * (1 - alza), mira: [0.1 * pesa, 0.5 * pesa * vivo], gira: comun.gira - 0.06 * pesa,
          aros: { k, prende, hacia: H.toArray(), lado: L.toArray(), eje: Z.toArray(), sale: 18, paso: (fin - 18 - 12) / 4, abre: 12, crece: [1.1, 2.4], corona: alza, pies: vuelo, gira: t * 0.35, placa } });
      } else o.anima(t, { ...comun, manos: capas([firme, pesa], [q.alza, alza], [q.vuela, vuelo], [q.calla, cal * ya]), vuela: 1, viento: mezcla((0.38 + 0.1 * e) * (1 - 0.3 * o.desc), 0.62, vuelo) * mezcla(1, 0.4, cal), inclina: (i === 1 ? -0.05 : 0.12) * pesa * vivo * (1 - alza), mira: i === 1 ? [0, 0.75 * pesa * vivo] : [-0.25 * pesa * vivo, 0.3 * pesa * vivo], metales: { gira: (calla ? 0 : (seg * PI) / 20) + 0.4, halo: alza, calma: cal } });
      j.updateMatrixWorld(true);
      if (!i) palma(o, 1, PA[2]); else if (i === 1) apunta(1, palma(o, 1, PA[3]), ojo, R, pie, TO[1]); else { palma(o, 0, PA[0]); palma(o, 1, PA[1]); apunta(2, L.addVectors(PA[0], PA[1]).multiplyScalar(0.5), ojo, R, pie, TO[2]); U.uSombra.value = ya; }
      FU.setComponent(i, luces ? frente * mezcla(o.da * carga * (0.93 + 0.07 * e) * (1 + 0.55 * empuja - 0.4 * recoge) * (1 + 0.3 * alza), 0.22, cal) * ya : 0.22 * ya);
    });
    if (!ellos[2].obj.visible) U.uSombra.value = 0;
    luz.visible = luces && cal < 1;
  }
  /** Dónde está la cara de cada uno: ahí no va ningún letrero. */
  const caras = () => ellos.filter((o) => o.obj.visible).map(({ obj: { position: p } }) => new T.Vector3(p.x, p.y + 5.6, p.z));
  return { grupo, mueve, ellos, luz, caras, compra(t) { if (t - tCompra > COMPRA) tCompra = t; } };
}
