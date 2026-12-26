// (583) Flores y Palmas, el primer domingo de mayo, como en Panchimalco: palmas cargadas de flores ensartadas que salen en procesión de la
// iglesia al pie de la montaña. Ahí, frente a un arco de flores, todos las alzan un rato, y vuelven a la iglesia por el otro lado de la plaza.
// Las palmas no se pegan a nadie: cada cuadro van adonde está la patita que las lleva. Sale del reloj: a la misma hora, van por el mismo sitio.
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { papelillos } from './enseres-ano.js';
import { TOMA as V } from './gestos.js';
import { mate } from './materiales.js';
import { PISO } from './pueblo.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { sin, cos, PI, floor, atan2, max } = Math, NADA = () => new T.Group();
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
const [ROSA, ROJO, ORO, BLANCO, NARANJA, MORADO, CREMA] = ['#f2529c', '#e2382f', '#ffc632', '#ffffff', '#ff8a2a', '#9b5bd6', '#fff1c4'], HOJA = '#4f9a3f', TALLO = '#7aa246';
/** Desde dónde se mira: un poco más a la derecha, para que se vea el arco al pie del sendero. */
export const MIRADOR_PALMAS = { p: [-35, 8.4, 136], o: [-35.2, 5.6, 100], fov: 36, ancho: 39 };

// ── El camino: de la puerta de la iglesia, entre el quiosco y la fuente, al pie de la montaña; y la vuelta por delante ──
const RUTA = new T.CatmullRomCurve3([[-46, 100], [-41.5, 100.3], [-36, 101.2], [-30, 101.5], [-24.8, 102], [-21.4, 103.6], [-21, 106.2], [-23.6, 108], [-29, 108.4], [-36, 108.5], [-43, 108.8], [-47.6, 108.2], [-50.3, 105.8], [-50.9, 102.8], [-49.3, 100.4]].map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal');
RUTA.arcLengthDivisions = 600;
const LARGO = RUTA.getLength(), P = new T.Vector3(), Q = new T.Vector3();
/** Los metros donde se detiene quien va adelante: frente al arco y frente a la iglesia. */
const donde = (x, z) => { let mejor = [99, 0]; for (let i = 0; i < 600; i++) { RUTA.getPointAt(i / 600, P); const d = Math.hypot(P.x - x, P.z - z); if (d < mejor[0]) mejor = [d, (i / 600) * LARGO]; } return mejor[1]; };
const IGLESIA = donde(-49.8, 101), ARCO = donde(-22.2, 103), IDA = ciclo(ARCO - IGLESIA, LARGO);
/** El compás de una vuelta: anda hasta el arco, espera ahí con las palmas en alto, vuelve y espera frente a la iglesia. */
const VA = 1.08, K = 1.5, ALZAN = 14, REZAN = 6, T1 = IDA / VA + K, T2 = (LARGO - IDA) / VA + K, VUELTA = T1 + ALZAN + T2 + REZAN;
/** `FORMAN`: lo que esperan, ya en su sitio, mientras llegan todos (el pescador viene desde la laguna). Empieza a las tres, y a las 17:45 ya están otra vez formados. */
const FORMAN = 40, EMPIEZA = 54000, ACABA = 63885;
/** Metros andados a los `u` segundos de un tramo que dura `d`, arrancando y parando despacio. */
const anda1 = (u, d) => { const x = tope(u, 0, d), f = (v) => (v < K ? (v * v) / (2 * K) : v - K / 2); return VA * (f(x) - (x > d - K ? (x - d + K) ** 2 / (2 * K) : 0)); };
const metros = (v) => { const n = floor(v / VUELTA), u = v - n * VUELTA; return n * LARGO + anda1(u, T1) + anda1(u - T1 - ALZAN, T2); };
/** Cuánto van alzadas las palmas: del todo frente al arco, un poco frente a la iglesia. */
const alzadas = (v) => { const u = ciclo(v, VUELTA); return max(entre(u, T1 - 0.4, T1 + 1.4, T1 + ALZAN - 2, T1 + ALZAN - 0.2), v < 1 ? 0 : 0.45 * entre(u, VUELTA - REZAN, VUELTA - REZAN + 1.4, VUELTA - 2, VUELTA - 0.2)); };

// ── Las flores ──
/** Una florecita de cinco pétalos que mira hacia `d`: pocas caras, que van muchas. */
function flor(l, [x, y, z], d, r, c, centro, hueso) {
  const a = new T.Vector3(d[0], d[1], d[2]).normalize(), b = new T.Vector3(0.3, 1, 0.2).cross(a).normalize(), e = b.clone().cross(a), en = (g, k, alto) => [0, 1, 2].map((i) => [x, y, z][i] + (b.getComponent(i) * cos(g) + e.getComponent(i) * sin(g)) * r * k + a.getComponent(i) * r * alto);
  for (let i = 0; i < 5; i++) {
    const g = i * 1.2566, p = [en(g, 0.1, 0.12), en(g - 0.52, 0.72, 0.3), en(g, 1.08, 0.18), en(g + 0.52, 0.72, 0.3)];
    l.push([[p[0], p[1], p[2]], c, hueso], [[p[0], p[2], p[3]], c, hueso]);
  }
  for (let i = 0; i < 4; i++) l.push([[en(i * 1.5708, 0.3, 0.26), en((i + 1) * 1.5708, 0.3, 0.26), en(0, 0, 0.56)], centro, hueso]);
}
/** Triángulos sueltos, con su color y cuánto los mece el aire. */
function tela(m, l) {
  const p = new Map();
  for (const [t, c, h] of l) { const k = `${c}|${h.toFixed(2)}`; (p.get(k) ?? p.set(k, []).get(k)).push(...t.flat()); }
  for (const [k, v] of p) { const g = new T.BufferGeometry(), [c, h] = k.split('|'); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); m.hueso = Number(h); m.pon(g, c); }
}
/** Los colores de cada palma: mayo, barbona, San José, veranera. */
const TONOS = [[ROSA, BLANCO, ORO], [NARANJA, CREMA, ROJO], [MORADO, ORO, ROSA], [ORO, BLANCO, ROJO]];
/** Una palma: el tallo y, arriba, las varitas que se abren y caen, ensartadas de flores. En metros, para un oso grande; el cero es por donde se toma. */
function palma(i) {
  const m = new Modelo(), l = [], az = semilla(31 + i * 7), C = TONOS[i % TONOS.length];
  m.hueso = 0;
  m.tubo([[0, -0.68, 0], [0, 0.6, 0], [0.01, 2.4, 0], [0, 4.35, 0]], (t) => mezcla(0.052, 0.024, t), TALLO, { n: 7, tramos: 10 }).torno([[0.045, 2.6], [0.1, 2.66], [0.1, 2.8], [0.045, 2.86]], C[0], { n: 12 });
  for (const [y, n, r, sube, cae, giro] of [[2.9, 9, 1.24, 0.66, 0.62, 0], [3.35, 7, 1.04, 0.84, 0.44, 0.4], [3.8, 6, 0.7, 0.92, 0.2, 0.15]]) for (let k = 0; k < n; k++) {
    const a = giro + (k / n) * 2 * PI + (az() - 0.5) * 0.24, R = r * (0.92 + az() * 0.16), en = (u) => [cos(a) * R * u, y + sube * u * (2 - u) * 0.9 - (cae + sube * 0.55) * u * u, sin(a) * R * u], c = C[(k + (y > 3 ? 1 : 0)) % 3];
    m.hueso = 0.35;
    m.tubo([en(0), en(0.3), en(0.6), en(0.85), en(1.04)], (t) => mezcla(0.02, 0.008, t), TALLO, { n: 4, tramos: 7 });
    for (let j = 0; j < 7; j++) { const u = 0.22 + (j / 6) * 0.8, p = en(u), h = 0.15 + 0.85 * u * u; flor(l, [p[0], p[1] + 0.02, p[2]], [cos(a) * (0.5 + 0.6 * u), 1.1 - u * 0.9, sin(a) * (0.5 + 0.6 * u)], 0.17 + 0.035 * az(), j % 4 === 3 ? C[(C.indexOf(c) + 1) % 3] : c, c === ORO || c === CREMA ? NARANJA : ORO, h); }
    // La hojita que queda en el nacimiento de cada varita.
    const b = en(0.16), o = en(0.5); l.push([[b, [o[0] + sin(a) * 0.09, o[1] - 0.14, o[2] - cos(a) * 0.09], [o[0] - sin(a) * 0.09, o[1] - 0.14, o[2] + cos(a) * 0.09]], HOJA, 0.3]);
  }
  flor(l, [0, 4.4, 0], [0, 1, 0.2], 0.24, C[0], ORO, 0.3);
  tela(m, l);
  const o = new T.Mesh(m.geometria(), mate({ side: T.DoubleSide }, {
    cabezaV: 'attribute float hueso;',
    vertice: 'float f0 = modelMatrix[3].x*.9 + modelMatrix[3].z*.5, w = uTiempo*2.2 + f0; transformed.x += (sin(w + position.y*1.3)*.07 + sin(w*2.3 + position.z*4.)*.025)*hueso; transformed.y += sin(w*1.7 + position.x*3. + position.z*2.)*.045*hueso; transformed.z += cos(w*.8 + position.x*1.7)*.06*hueso;',
    brillo: 'outgoingLight += diffuseColor.rgb*.14;', // el sol pasa por los pétalos
  }));
  o.castShadow = true;
  o.receiveShadow = false;
  return enCapa(new T.Group().add(o));
}
/** El arco del pie de la montaña, forrado de hojas y de flores, donde empieza el sendero. */
const PIE = { x: -16.3, z: 102.1, ry: -0.86, ancho: 1.95, alto: 3.1 };
function arcoDeFlores() {
  const m = new Modelo(), l = [], az = semilla(57), { ancho: A, alto: H } = PIE, L = 2 * H + PI * A, C = [ROSA, ORO, BLANCO, NARANJA, MORADO, ROJO];
  const en = (s) => (s < H ? [-A, s] : s > L - H ? [A, L - s] : [-A * cos((s - H) / A), H + A * sin((s - H) / A)]);
  m.hueso = 0;
  m.tubo(Array.from({ length: 34 }, (_, i) => [...en((i / 33) * L), 0]), 0.09, '#8a5f36', { n: 7, tramos: 60 });
  for (let i = 0; i < 74; i++) { const [x, y] = en(((i + 0.5) / 74) * L); m.esfera(0.2 + az() * 0.08, i % 3 ? HOJA : '#3d8238', { x: x + (az() - 0.5) * 0.2, y: max(0.16, y), z: (az() - 0.5) * 0.2, sz: 0.8, n: 6 }); }
  for (let i = 0; i < 230; i++) { const s = ((i + az()) / 230) * L, [x, y] = en(s), a = i * 2.4 + az() * 0.6, g = s < H ? PI : s > L - H ? 0 : PI - (s - H) / A, dx = cos(g) * cos(a), dy = sin(g) * cos(a), z = sin(a); flor(l, [x + dx * 0.3, max(0.14, y + dy * 0.3), z * 0.27], [dx, dy + 0.1, z], 0.16 + az() * 0.05, C[floor(i / 3) % 6], C[floor(i / 3) % 6] === ORO ? NARANJA : ORO, 0); }
  tela(m, l);
  const o = new T.Mesh(m.geometria(), mate({ side: T.DoubleSide }));
  o.castShadow = o.receiveShadow = true;
  return enCapa(new T.Group().add(o));
}

// ── Cómo la llevan ──
/** A plomo y por fuera del hombro, con una sola patita: así no le cruza la cara a nadie. Alzada, un poco más arriba. */
const LLEVA = { en: [46, 46, 3], dedos: [0.15, 0.1, 1], palma: [-0.95, 0.05, 0.15], polo: [50, 26, -16] }, ALZA = { en: [44, 60, 3], dedos: [0.15, 0.35, 1], palma: [-0.95, 0.05, 0.15], polo: [54, 38, -16] };
/** Quién va, de adelante hacia atrás: en este orden nadie se roza al irse, cada quien para su lado (medido con `--seguidos`). La abuela lleva su traje de Panchimalco (`pancha`, ropa-patria.js), así que ella misma queda fuera. */
const VAN = ['pancha', 'osezna', 'maestra', 'panadera', 'osezno', 'pescador', 'globero', 'cartero'], ENTRE = 2.5;
/** Cuántos metros va cada uno detrás de la primera: el globero, un poco más, por las alas de los dos sombreros. */
const ATRAS = VAN.map((_, i) => i * ENTRE + (i > 5 ? 0.6 : 0));

/** @param {{ pieza: any, lleva: any, de: any, reloj: (t: number) => number }} con lo que presta momentos.js */
export function palmas({ pieza, lleva, de, reloj }) {
  const A = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), EJES = new T.Matrix4(), DIRECTO = 9000, fuerza = { value: 0.1 };
  let desfase = NaN;
  /** Los segundos del día, parejos: se le pregunta al reloj, pero solo se le hace caso si se alejó. */
  const seg = (t) => { const d = reloj(t) - t; if (!(Math.abs(d - desfase) < 0.4)) desfase = d; return t + desfase; };
  /** Los segundos que llevan andando. Quien abre la app a media tarde los ve donde van; si llegaron a pie, salen formados. Dan las vueltas enteras que caben. */
  function van(u, t) {
    const s = seg(t), hoy = s >= EMPIEZA - 60 && s <= ACABA + 900, v = u >= DIRECTO ? (hoy ? s - EMPIEZA : ciclo(s, 8 * VUELTA) + FORMAN) : u;
    return max(0, hoy ? Math.min(v - FORMAN, VUELTA * max(0, floor((ACABA - s + v - FORMAN) / VUELTA))) : v - FORMAN);
  }
  const agarre = (q) => lleva(q, 'agarre', 0, NADA, V.vara);
  const camina = (i) => (u, s, t) => {
    const v = van(u, t), d = metros(v), k = tope((metros(v + 0.05) - metros(v - 0.05)) / 0.1 / VA), a = alzadas(v), g = ciclo(IGLESIA + d - ATRAS[i], LARGO) / LARGO;
    RUTA.getPointAt(g, P);
    RUTA.getTangentAt(g, Q);
    s.obj.position.set(P.x, PISO, P.z);
    s.obj.rotation.y = atan2(Q.x, Q.z);
    return { anda: k, zanco: d / (s.alto * 0.6), propio: true, manos: [[LLEVA, ALZA, a * (0.86 + 0.14 * sin(t * 1.9 + i))], null], mece: (0.22 + 0.5 * a) * sin(t * 1.9 + i * 0.5), cielo: 0.05 + 0.3 * a, gira: 0.16 * sin(t * 0.33 + i * 1.7) * (1 - a) };
  };
  return {
    palmas: () => ({
      corre: DIRECTO,
      fuera: ['abuela'],
      estan: { ...Object.fromEntries(VAN.map((q, i) => [q, [0, 0, 0, camina(i)]])), musico: [-56.3, 99.3, 0.7, (_u, _s, t) => ({ toca: 1, mece: 0.7 * sin(t * 1.9), cielo: 0.1 })] },
      saca: () => [pieza('arco de mayo', arcoDeFlores, PIE.x, PISO - 0.1, PIE.z, PIE.ry), pieza('petalos de mayo', () => papelillos(fuerza, [ROSA, BLANCO, ORO, NARANJA, MORADO], true, [-54, -16, 97, 112]), 0, 0, 0), ...VAN.map((q, i) => pieza(`pasa palma ${q}`, () => palma(i), 0, 0, 0))],
      lleva: () => VAN.map(agarre),
      mueve(u, t) { fuerza.value = 0.07 + 0.3 * alzadas(van(u, t)); },
      remata(u, t) {
        const a = alzadas(van(u, t));
        VAN.forEach((q, i) => {
          const o = pieza(`pasa palma ${q}`, () => palma(i), 0, 0, 0), s = de[q], g = s.obj.rotation.y, lado = -0.05 - 0.05 * a * sin(t * 1.9 + i * 0.5), alante = 0.03 * sin(t * 1.3 + i);
          s.obj.updateMatrixWorld(true);
          agarre(q).children[0].getWorldPosition(A);
          Y.set(cos(g) * lado + sin(g) * alante, 1, -sin(g) * lado + cos(g) * alante).normalize();
          Z.set(sin(g), 0, cos(g));
          X.crossVectors(Y, Z).normalize();
          Z.crossVectors(X, Y);
          o.position.copy(A);
          o.quaternion.setFromRotationMatrix(EJES.makeBasis(X, Y, Z));
          o.scale.setScalar(s.alto / 3.55);
        });
      },
    }),
  };
}
