// (583) Flores y Palmas, el primer domingo de mayo, como en Panchimalco: palmas cargadas de flores ensartadas que salen en procesión de la
// iglesia al pie de la montaña. Ahí, frente a un arco de flores, todos las alzan un rato, y vuelven a la iglesia por el otro lado de la plaza.
// Las palmas no se pegan a nadie: cada cuadro van adonde está la patita que las lleva. Sale del reloj: a la misma hora, van por el mismo sitio.
import * as T from 'three';
import { papelillos } from './enseres-ano.js';
import { TOMA as V } from './gestos.js';
import { arcoDeFlores, palma } from './palmas-piezas.js';
import { PISO } from './pueblo.js';
import { paso, tope } from './util.js';

const { sin, cos, floor, atan2, max } = Math, NADA = () => new T.Group();
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
const [ROSA, ORO, BLANCO, NARANJA, MORADO] = ['#f2529c', '#ffc632', '#ffffff', '#ff8a2a', '#9b5bd6'];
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

/** Dónde está el arco: al pie de la montaña, donde empieza el sendero. */
const PIE = { x: -16.3, z: 102.1, ry: -0.86, ancho: 1.95, alto: 3.1 };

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
      saca: () => [pieza('arco de mayo', () => arcoDeFlores(PIE), PIE.x, PISO - 0.1, PIE.z, PIE.ry), pieza('petalos de mayo', () => papelillos(fuerza, [ROSA, BLANCO, ORO, NARANJA, MORADO], true, [-54, -16, 97, 112]), 0, 0, 0), ...VAN.map((q, i) => pieza(`pasa palma ${q}`, () => palma(i), 0, 0, 0))],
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
