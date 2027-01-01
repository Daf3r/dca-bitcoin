// Cómo se mueven los ositos. Cada brazo tiene hombro, codo y muñeca: aquí se dice dónde va la patita y hacia dónde mira la palma, y el
// brazo se dobla solo para llegar. Al caminar, el brazo de un lado va con la pata del otro; el pie se apoya plano y empuja con la punta.
import * as T from 'three';
import { oficiosMundo } from './gestos-mundo.js';
import { brazoLargo, capaQueCuelga, SIENTA } from './huesos-de-mas.js';
import { PATAS_CUELGAN } from './mundo.js';
import { peso } from './peso.js';
import { mezcla, paso, tope } from './util.js';

const { PI, abs, cos, max, min, sin } = Math;
const EJE = { x: new T.Vector3(1, 0, 0), z: new T.Vector3(0, 0, 1) }, UNO = new T.Quaternion();
const W = new T.Vector3(), E = new T.Vector3(), D = new T.Vector3(), P = new T.Vector3(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), QS = new T.Quaternion(), QE = new T.Quaternion(), inv = new T.Quaternion();
const suave = (u) => { const v = tope(u); return v * v * v * (v * (v * 6 - 15) + 10); };
/** Un gesto que pasa cada tanto: 0 en reposo, 1 mientras dura. Devuelve [cuánto, segundos desde que empezó]. */
const cada = (t, ciclo, desde, dura, entra = 0.55) => {
  const u = (((t - desde) % ciclo) + ciclo) % ciclo;
  return [suave(u / entra) * (1 - suave((u - dura + entra) / entra)), u];
};
/** La orientación de una patita con los dedos hacia `y` y la palma hacia `z`. */
const palma = (y, z) => {
  const Y = new T.Vector3(...y).normalize(), Z = new T.Vector3(...z);
  Z.addScaledVector(Y, -Z.dot(Y)).normalize();
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(Y, Z), Y, Z));
};

/**
 * Posturas de una patita que lleva algo, dichas para la derecha (la izquierda es su espejo): dónde va (`en`), hacia dónde apuntan los dedos,
 * a dónde mira la palma y hacia dónde dobla el codo.
 */
export const TOMA = {
  vara: { en: [29, 41, 25], dedos: [-0.1, 0.12, 1], palma: [-1, 0.1, 0], polo: [38, 26, 0] },
  vela: { en: [10.5, 37, 28], dedos: [-0.25, 0.5, 0.8], palma: [-1, 0, -0.2], polo: [32, 24, 8] },
  vaso: { en: [27, 40, 26], dedos: [-0.35, 0.15, 0.9], palma: [-0.9, 0, -0.3], polo: [38, 26, 0] },
  brindis: { en: [35, 75, 20], dedos: [-0.3, 0.5, 0.8], palma: [-0.9, 0, 0], polo: [44, 46, 2] },
  chispa: { en: [39, 64, 17], dedos: [0.25, 0.75, 0.6], palma: [-0.7, 0, 0.7], polo: [44, 38, 2] },
  caja: { en: [15.5, 33, 28], dedos: [-0.15, 0.1, 1], palma: [-1, 0.25, 0], polo: [36, 24, 4] },
  /** Un abrazo de lado: una patita por la espalda del otro y la otra por delante. */
  rodea: { en: [39, 43, -5], dedos: [0.9, 0.15, -0.4], palma: [0, 0, 1], polo: [40, 22, -6] },
  cruza: { en: [-5, 37, 31], dedos: [-0.92, 0.3, 0.2], palma: [-0.2, 0, -1], polo: [30, 20, 14] },
  // Las dos patitas en el mismo palo, que baja inclinado (enseres.js: escoba).
  escobaA: { en: [15, 43, 26], dedos: [-0.6, 0.2, 0.7], palma: [-0.6, 0, -0.8], polo: [36, 30, 4] },
  escobaB: { en: [1.6, 28.6, 29], dedos: [-0.6, 0.1, 0.7], palma: [-0.6, 0, -0.8], polo: [30, 14, 8] },
  // Las uvas del 31 (fin-de-ano.js): el tazón entre las dos patitas, los dedos que toman una y la uva a la boca.
  cuna: { en: [10.5, 35, 30], dedos: [-0.3, 0.12, 0.95], palma: [-0.85, 0.5, 0], polo: [36, 24, 4] },
  pizca: { en: [2, 45, 33], dedos: [-0.35, -0.55, 0.75], palma: [-0.3, -0.75, -0.6], polo: [40, 34, 4] },
  bocado: { en: [9, 48, 38], dedos: [-0.55, 0.6, -0.1], palma: [-0.3, -0.1, -0.95], polo: [42, 32, 6] },
  /** En el flotador (verano.js): el antebrazo apoyado en el hule. */
  flota: { en: [35, 40, 13], dedos: [0.35, -0.15, 0.9], palma: [0, -1, 0], polo: [44, 32, -10] },
  /** Echado boca arriba (geminidas.js): la patita, en la barriga. */
  panza: { en: [12, 27.5, 27], dedos: [-0.9, -0.1, 0.25], palma: [-0.1, -0.15, -1], polo: [40, 22, 4] },
  junta: { en: [4.6, 37, 29], dedos: [-0.1, 0.85, 0.45], palma: [-1, 0, 0], polo: [32, 26, 6] },
  // El resto del año (guiones.js): el paraguas a un lado de la mejilla, las patitas al fuego, dos que bailan, señalar el cielo, el hilo de la piscucha, el tambor y el garrote.
  parasol: { en: [38, 47, 28], dedos: [0.05, 0.12, 1], palma: [-1, 0.1, 0], polo: [46, 28, -4] },
  calienta: { en: [13, 41, 31], dedos: [0, 0.25, 1], palma: [0, -1, 0.15], polo: [36, 26, 4] },
  pareja: { en: [25, 50, 29], dedos: [0.1, 0.2, 1], palma: [-0.7, -0.4, 0], polo: [43, 34, 2] },
  senala: { en: [42, 78, 14], dedos: [0.55, 0.75, 0.3], palma: [-0.4, -0.3, 0.6], polo: [47, 46, 0] },
  hilo: { en: [22, 60, 27], dedos: [-0.35, 0.55, 0.75], palma: [-0.85, 0, 0.35], polo: [42, 38, 2] },
  palillo: { en: [14, 47, 30], dedos: [-0.35, -0.25, 1], palma: [0, -1, -0.1], polo: [36, 32, 4] },
  redoble: { en: [18, 60, 27], dedos: [-0.3, 0.35, 1], palma: [0, -1, 0.2], polo: [40, 42, 4] },
  libroA: { en: [12, 42, 29], dedos: [-0.2, 0.25, 0.9], palma: [-0.3, 1, -0.1], polo: [36, 26, 4] },
  libroB: { en: [12, 42, 29], dedos: [-0.2, 0.25, 0.9], palma: [-0.3, 1, -0.1], polo: [36, 26, 4] },
  boca: { en: [13, 47, 33], dedos: [-0.5, 0.35, 0.7], palma: [-0.8, 0, -0.4], polo: [38, 32, 6] },
  garroteA: { en: [17, 52, 28], dedos: [-0.5, 0.3, 0.8], palma: [-0.7, 0, -0.6], polo: [40, 36, 4] },
  garroteB: { en: [2, 46, 30], dedos: [-0.6, 0.3, 0.7], palma: [-0.6, 0, -0.8], polo: [32, 26, 8] },
  // Entre dos (juntos.js): la fuente en la palma, la mano que la espera a un lado, la que la da cruzando por delante; quien lleva a otro en hombros, y quien va arriba.
  bandeja: { en: [13, 44, 38], dedos: [-0.2, 0, 1], palma: [0, 1, 0], polo: [38, 26, 8] },
  recibe: { en: [41, 47, 24], dedos: [0.85, 0.05, 0.5], palma: [0, 1, 0], polo: [38, 26, 0] },
  cruzada: { en: [-9, 44, 39], dedos: [-0.8, 0, 0.6], palma: [0, 1, 0], polo: [30, 22, 16] },
  sube: { en: [34, 77, 1], dedos: [-0.5, 0.85, -0.1], palma: [-0.85, -0.4, 0.3], polo: [48, 56, 0] },
  agarra: { en: [11, 41, 28], dedos: [-0.1, -0.3, 1], palma: [0, -1, -0.3], polo: [34, 30, 6] },
  alas: { en: [47, 51, 6], dedos: [1, 0.15, 0.1], palma: [0, -1, 0.1], polo: [32, 46, -14] },
  enfoca: { en: [24, 58, 22], dedos: [-0.2, 0.6, 0.75], palma: [0.2, -0.6, 0.8], polo: [38, 30, 0] },
  // El periódico del domingo (voceador.js): en alto y de frente, la patita junto a la boca para llamar, y abierto, tomado por los bordes.
  pregon: { en: [43, 80, 16], dedos: [-0.1, 0.8, 0.5], palma: [-0.35, -0.3, 0.9], polo: [48, 46, 0] },
  bocina: { en: [25, 53, 36], dedos: [-0.15, 0.9, 0.35], palma: [-0.95, 0, -0.1], polo: [44, 32, 8] },
  diario: { en: [20.5, 37, 31], dedos: [-0.45, 0.35, 0.85], palma: [-0.9, 0.1, -0.3], polo: [42, 24, 4] },
  // La sábana entre dos (tormenta.js): una esquina arriba y otra abajo; juntas, para doblarla; y la mano que sujeta el sombrero.
  sabanaAlta: { en: [18, 68, 31], dedos: [-0.1, 0.35, 0.95], palma: [-0.85, -0.3, 0], polo: [40, 40, 4] },
  sabanaBaja: { en: [18, 30, 33], dedos: [-0.1, 0.05, 1], palma: [-0.95, 0.2, 0], polo: [38, 20, 4] },
  sabanaJunta: { en: [21, 88, 25], dedos: [-0.1, 0.8, 0.6], palma: [-0.85, -0.3, 0], polo: [40, 46, 6] },
  sabanaJuntaB: { en: [17, 41, 35], dedos: [-0.1, 0.2, 1], palma: [-0.95, 0, 0], polo: [38, 28, 6] },
  // El farolero de la barra (barra.json): una patita apoyada en el canto y la otra que sube el farol, para que el canto no lo corte.
  borde: { en: [22, 41.5, 23.5], dedos: [0.08, -0.72, 0.68], palma: [0, -0.65, -0.75], polo: [30, 36, 12] },
  farolAlto: { en: [40, 69.4, 19], dedos: [0.1, 0.1, 1], palma: [0, -1, 0.1], polo: [44, 44, 6] },
  // El farolero acerca su luz al farol, todo lo alto que da el brazo.
  enciende: { en: [21, 80, 37], dedos: [-0.05, 0.45, 0.9], palma: [0, -0.9, 0.45], polo: [46, 50, 10] },
  // Las mañas de cada uno: la mano en el aro de los lentes, los dedos en las clavijas de la guitarra y el soplador de palma.
  lentes: { en: [33, 65, 23], dedos: [-0.62, 0.62, 0.45], palma: [-0.65, -0.3, -0.7], polo: [46, 40, 2] },
  clavija: { en: [41, 50, 24], dedos: [0.5, 0.05, 0.75], palma: [0.1, -1, 0], polo: [44, 28, -2] },
  sopla: { en: [31, 38, 25], dedos: [-0.1, 0.25, 0.95], palma: [-1, 0.05, 0.1], polo: [42, 24, -2] },
  soplaB: { en: [26, 39.5, 30], dedos: [-0.55, 0.3, 0.8], palma: [-0.85, -0.05, -0.5], polo: [42, 24, 0] },
  // Lo que cuelga del brazo (forasteros.js): la maleta y las cajas de sombreros; y el apretón de manos.
  maleta: { en: [35, 21.5, 7], dedos: [0.06, -1, 0.12], palma: [-1, 0, 0.1], polo: [42, 28, -6] },
  aprieta: { en: [1, 39, 40], dedos: [-0.3, 0.12, 0.95], palma: [-0.95, 0, -0.3], polo: [32, 22, 12] },
  aprietaB: { en: [1, 32.5, 40], dedos: [-0.3, 0, 0.95], palma: [-0.95, 0, -0.3], polo: [32, 18, 12] },
  asombra: { en: [31, 76, 13], dedos: [-0.35, 0.85, 0.3], palma: [-0.8, -0.2, -0.3], polo: [48, 48, 2] },
  reposa: { en: [19, 33, 28], dedos: [-0.4, 0.05, 0.9], palma: [-1, 0.2, -0.3], polo: [36, 24, 4] },
  abre: { en: [41, 44, 15], dedos: [0.75, 0.3, 0.5], palma: [-0.35, 0.65, 0.65], polo: [38, 26, -4] },
};
/** Por dónde pasa lo que agarra una patita, desde la muñeca: hacia los dedos y hacia la palma. */
export const AGARRE = [0, 4.6, 4.8];
/** (817) La postura de un puño en un palo o en una cuerda, dicha para la derecha: `p`, por dónde pasa; `eje`, hacia dónde va; `dedos` y `palma`, hacia dónde caen, más o menos: se acomodan solos a lo que agarran. */
export function empuna(p, eje, dedos, palma, polo) {
  const a = new T.Vector3(...eje).normalize(), y = new T.Vector3(...dedos), z = new T.Vector3();
  y.addScaledVector(a, -y.dot(a)).normalize();
  if (z.crossVectors(a, y).dot(W.set(...palma)) < 0) z.negate();
  return { en: p.map((v, k) => v - AGARRE[1] * y.getComponent(k) - AGARRE[2] * z.getComponent(k)), dedos: y.toArray(), palma: z.toArray(), polo };
}

/** (941) Cuánto cierra cada patita lo que hace: una postura puede llevar su `cierra`, de 0 (la palma abierta) a 1 (el puño), y se reparte como las demás. Lo que no lo dice va como siempre. Para `osos.js: dedos`. @param {any[] | undefined} manos */
export const cierre = (manos) => manos?.map((m) => {
  let pide = false, k = 0, n = 0;
  for (const [p, w] of m?.capas ?? []) { pide ||= p.cierra !== undefined; k += w * (p.cierra ?? 0.42); n += w; }
  return pide ? (n > 1 ? k / n : k + (1 - n) * 0.42) : undefined;
});

/** @param {string} quien @param {T.Bone[]} b @param {number[][]} puntos @param {any} art lo que dejó dicho el molde: brazos, orejas, sentado */
export function gestos(quien, b, puntos, art, { fase, giro, dy }) {
  const base = b.map((h) => h.position.clone()), [, cu, ca, , , pi, pd, oj, su, , , , , fi, fd, oi, od] = b, sentado = art.sentado, ocupado = ['panadera', 'maestra', 'musico'].includes(quien), bajo = new T.Vector3(0, dy, 0);
  const brazos = [0, 1].map((i) => {
    const a = art.brazos[i], l = i ? 1 : -1, h = a.h.clone().add(bajo), c = a.c.clone().add(bajo), f = a.f.clone().add(bajo);
    const gira = (y, z) => palma(y, z).multiply(a.giro.clone().invert());
    return {
      l, h, c, f, fija: a.fija, hombro: b[3 + i], codo: b[9 + i], mano: b[11 + i], L1: c.distanceTo(h), L2: f.distanceTo(c),
      u: c.clone().sub(h).normalize(), v: f.clone().sub(c).normalize(), meta: new T.Vector3(), pone: new T.Quaternion(), polo: new T.Vector3(),
      hola: gira([0.12 * l, 1, 0.05], [-0.12 * l, 0.06, 1]), arriba: gira([0.1 * l, 1, 0.1], [-0.5 * l, 0, 0.85]), dentro: gira([-0.25 * l, 0.55, 0.8], [-1, 0, 0].map((v) => v * l)),
      baja: gira([-0.8 * l, 0.25, 0.25], [0, -1, -0.2]), pie: gira([-0.2 * l, 0.1, 1], [-0.6 * l, -0.7, 0]), punta: gira([0.75 * l, 0.5, 0.42], [-0.3 * l, -0.8, 0.3]), ofrece: gira([0.45 * l, 0.25, 0.85], [-0.2 * l, 0.95, -0.2]), pagina: gira([-0.75, 0.45, 0.5].map((v, k) => (k ? v : v * l)), [0, -0.6, -0.8]),
    };
  });
  const [zurdo, diestro] = brazos;
  /** (831) Si esa patita lleva algo suyo que no se mece al andar. */
  const llena = (a) => Boolean(art.brazos[a.l < 0 ? 0 : 1].llena);
  // (772) Al andar, la patita libre del pescador cuelga con los dedos hacia el suelo, por fuera del peto.
  const libre = quien === 'pescador' ? palma([-0.12, -1, 0.22], [1, -0.12, 0.06]).multiply(art.brazos[0].giro.clone().invert()) : null;
  if (art.demas) for (const a of brazos) if (art.brazos[a.l < 0 ? 0 : 1].elastico) { a.giro0 = art.brazos[a.l < 0 ? 0 : 1].giro; a.tiras = brazoLargo(a, b, dy); }
  const capa = art.demas ? capaQueCuelga(b) : null, fal = b[17];
  /** (780) Si cambia el punto de contacto, las direcciones ya vienen en
   * el espacio del torso y duran un solo cuadro. No se guardan en giros. */
  const giroVivo = (i, y, z) => palma(y, z).multiply(art.brazos[i].giro.clone().invert());
  /** El giro de la patita de ese lado en una postura (se calcula una vez). */
  const giros = new WeakMap(), giroDe = (i, p) => {
    const c = giros.get(p) ?? [];
    if (!c[i]) {
      const l = i ? 1 : -1, y = [p.dedos[0] * l, p.dedos[1], p.dedos[2]], z = [p.palma[0] * l, p.palma[1], p.palma[2]];
      c[i] = giroVivo(i, y, z);
      giros.set(p, c);
    }
    return c[i];
  };
  /**
   * Un gesto que cambia de golpe no se ve cortado: lo que falte para llegar se reparte en un momento. Lo que ya se mueve parejo pasa igual, sin
   * retraso. De un salto a otra hora (una foto), manda el gesto tal cual; el mismo instante otra vez (`dt` 0, el modo foto) se queda como iba. `trote`: cuánto avanzó el paso en este cuadro, en radianes. Corriendo, el
   * brazo va y viene deprisa (`a.vaiven`): sin apartarlo, a 30 cuadros por segundo cada paso parecía un tirón y la patita se iba subiendo sola. (521)
   */
  function enlaza(a, t, dt, trote) {
    const s = a.sigue ??= { va: new T.Vector3(), v: new T.Vector3(), meta: new T.Vector3(), polo: new T.Vector3(), pone: new T.Quaternion(), giro: new T.Quaternion(), p0: new T.Vector3(), v0: new T.Vector3(), vm: new T.Vector3(), vp: new T.Vector3(), vq: new T.Quaternion(), dm: new T.Vector3(), dp: new T.Vector3(), dq: new T.Quaternion(), ini: -99, dura: 1 };
    if (dt > 0 && dt < 0.2) {
      const suya = a.meta.clone().sub(a.vaiven), brusco = W.copy(suya).sub(s.va).addScaledVector(s.v, -dt).length() > 2.4 + 900 * dt * dt || P.copy(a.vaiven).sub(s.p0).addScaledVector(s.v0, -dt).length() > max(2.4 + 900 * dt * dt, 24 * trote * trote) || a.pone.angleTo(s.giro) > 0.3 + 5 * dt;
      s.v.copy(suya).sub(s.va).divideScalar(dt);
      s.v0.copy(a.vaiven).sub(s.p0).divideScalar(dt);
      if (brusco) { // sigue por donde iba, con la velocidad que traía
        s.v.set(0, 0, 0);
        s.dm.copy(s.meta).addScaledVector(s.vm, dt).sub(a.meta);
        s.dp.copy(s.polo).addScaledVector(s.vp, dt).sub(a.polo);
        s.dq.copy(s.vq).multiply(s.pone).multiply(inv.copy(a.pone).invert());
        s.ini = t;
        s.dura = min(0.55, 0.24 + max(s.dm.length() / 210, s.dq.angleTo(UNO) * 0.09)); // una muñeca que da media vuelta necesita su tiempo
      }
    } else if (dt) { s.ini = -99; s.v.set(0, 0, 0); s.v0.set(0, 0, 0); }
    s.va.copy(a.meta).sub(a.vaiven);
    s.p0.copy(a.vaiven);
    s.giro.copy(a.pone);
    const u = (t - s.ini) / s.dura;
    if (u < 1) {
      const k = 1 - suave(u), arco = sin(PI * k) * min(1, s.dm.length() / 34);
      a.meta.addScaledVector(s.dm, k);
      a.meta.x += a.l * 3.4 * arco;
      a.meta.z += 3.4 * arco;
      a.polo.addScaledVector(s.dp, k);
      a.pone.premultiply(Q.copy(UNO).slerp(s.dq, k));
    }
    if (dt > 0 && dt < 0.2) {
      s.vm.copy(a.meta).sub(s.meta).divideScalar(dt);
      s.vp.copy(a.polo).sub(s.polo).divideScalar(dt);
      s.vq.copy(a.pone).multiply(s.pone.invert());
    } else if (dt) { s.vm.set(0, 0, 0); s.vp.set(0, 0, 0); s.vq.identity(); }
    s.meta.copy(a.meta);
    s.polo.copy(a.polo);
    s.pone.copy(a.pone);
  }
  /** Lo mismo para la cabeza, que va con tres ángulos. */
  const cuello = { va: [0, 0, 0], v: [0, 0, 0], sale: [0, 0, 0], vs: [0, 0, 0], d: [0, 0, 0], ini: -99 };
  function enlazaCuello(r, t, dt) {
    const s = cuello, va = [r.x, r.y, r.z], sigue = dt > 0 && dt < 0.2;
    if (sigue && va.some((x, i) => abs(x - s.va[i] - s.v[i] * dt) > 0.07 + 8 * dt * dt)) { s.d = s.sale.map((x, i) => x + s.vs[i] * dt - va[i]); s.ini = t; s.v = [0, 0, 0]; } else if (dt) s.v = sigue ? va.map((x, i) => (x - s.va[i]) / dt) : [0, 0, 0];
    if (!sigue && dt) s.ini = -99;
    s.va = va;
    const k = 1 - suave((t - s.ini) / 0.42), sale = va.map((x, i) => x + s.d[i] * k);
    if (dt) s.vs = sigue ? sale.map((x, i) => (x - s.sale[i]) / dt) : [0, 0, 0];
    s.sale = sale;
    r.set(...sale);
  }
  /** Al pasar de un gesto a otro la patita rodea el cuerpo: si el camino corto lo atraviesa, sale por donde le quede más cerca. */
  function rodea(m) {
    const y = m.y - dy;
    if (y < 11 || y > 50) return;
    const x = m.x / 22, z = m.z / 20, e = Math.hypot(x, z, (y - 28) / 23), k = 1.02 - e;
    if (k <= 0) return;
    const l = Math.hypot(x, z + 0.35) || 1;
    m.x += (22 * k * x) / l;
    m.z += (20 * k * (z + 0.35)) / l;
  }
  /** Lleva la patita a `meta`, dobla el codo hacia `polo` y la gira hasta `pone`. Si no alcanza, el brazo se estira un poco; más, solo en la postura que lo dice (`estira`), que es la de quien pasa el brazo por detrás de algo. */
  function llega(a) {
    D.copy(a.meta).sub(a.h);
    const pide = max(0.5, D.length()), k = tope(pide / ((a.L1 + a.L2) * 0.985), 1, a.estira ?? 1.3), L1 = a.L1 * k, L2 = a.L2 * k, d = tope(pide, abs(L1 - L2) + 0.4, (L1 + L2) * 0.997);
    D.divideScalar(pide);
    const m = (L1 * L1 - L2 * L2 + d * d) / (2 * d), alto = Math.sqrt(max(0, L1 * L1 - m * m));
    P.copy(a.polo).sub(a.h);
    P.addScaledVector(D, -P.dot(D)).normalize();
    W.copy(a.h).addScaledVector(D, d);
    E.copy(a.h).addScaledVector(D, m).addScaledVector(P, alto);
    QS.setFromUnitVectors(a.u, P.copy(E).sub(a.h).normalize());
    QE.setFromUnitVectors(a.v, P.copy(W).sub(E).normalize());
    a.hombro.quaternion.copy(QS);
    a.codo.quaternion.copy(inv.copy(QS).invert()).multiply(QE);
    a.mano.quaternion.copy(inv.copy(QE).invert()).multiply(a.pone);
    a.codo.position.copy(a.c).sub(a.h).multiplyScalar(k);
    a.mano.position.copy(a.f).sub(a.c).multiplyScalar(k);
  }
  /** Mezcla la meta de un brazo con un gesto: por un arco hacia fuera, no en línea recta. */
  function lleva(a, k, x, y, z, giroMano, { arco = 7, vaiven = 0, polo, porDentro = 0, porAbajo = 0 } = {}) {
    if (k <= 0.0005) return;
    a.meta.lerp(W.set(x, y + dy, z), k);
    a.vaiven.multiplyScalar(1 - k);
    // (772) Para tomar o soltar un plato, la patita se acerca por debajo del borde.
    const vuelta = sin(PI * k);
    if (porDentro) a.meta.x -= a.l * porDentro * vuelta;
    if (porAbajo) a.meta.y -= porAbajo * vuelta;
    a.meta.x += a.l * arco * vuelta * 0.6;
    a.meta.z += arco * vuelta * 0.5;
    Q.copy(giroMano);
    if (vaiven) Q.premultiply(Q2.setFromAxisAngle(EJE.z, vaiven));
    a.pone.slerp(Q, k);
    if (polo) a.polo.lerp(P.set(polo[0], polo[1] + dy, polo[2]), k);
  }
  const mueve = (a, x, y, z) => { a.meta.x += x; a.meta.y += y; a.meta.z += z; };
  const inclina = (a, x, z) => { a.pone.premultiply(Q2.setFromAxisAngle(EJE.x, x)); if (z) a.pone.premultiply(Q2.setFromAxisAngle(EJE.z, z)); };

  /** Lo suyo: el gesto del oficio de cada uno. `k` lo apaga mientras saluda o camina. Devuelve lo que hace la cabeza: [baja, gira, ladea]. */
  const OFICIO = {
    guia(t, k) { // enseña el valle con la patita, delante del pecho: a los lados tiene las cabezas de los otros dos (546)
      const [g, u] = cada(t, 14, 9, 3.6, 0.8);
      lleva(diestro, g * k, 9.5 + 2.4 * sin(u * 0.9), 35 + 1.6 * sin(u * 0.9 + 1), 36, diestro.ofrece, { arco: 3, polo: [38, 22, 4] });
      return [0, g * k * 0.32, 0];
    },
    camisita(t, k) { // aplaude
      const [g, u] = cada(t, 12, 2.5, 2.7), p = abs(sin(u * 7.2)) * 7.5;
      for (const a of brazos) lleva(a, g * k, a.l * (5.2 + p), 39, 27, a.dentro, { polo: [30 * a.l, 24, 8] });
      return [-g * k * 0.06, 0, g * k * 0.06 * sin(u * 3.6)];
    },
    chiquitin(t, k) { // juega con sus pies y, a ratos, da palmas
      const [g, u] = cada(t, 15, 4, 3.4), [p, v] = cada(t, 15, 11.5, 2.2), q = abs(sin(v * 7.6)) * 7;
      fi.rotation.x -= g * k * (0.22 + 0.16 * sin(u * 5));
      fd.rotation.x -= g * k * (0.22 - 0.16 * sin(u * 5));
      for (const a of brazos) {
        lleva(a, g * k, a.l * 16.5, 24 + 2.4 * sin(u * 5 + a.l), 27, a.pie, { polo: [30 * a.l, 26, 6] });
        lleva(a, p * k, a.l * (5.4 + q), 38, 26.5, a.dentro, { polo: [29 * a.l, 24, 8] });
      }
      return [g * k * 0.22, 0, 0];
    },
    tu(t, k) { // se acomoda la visera y mira a lo lejos
      const [g, u] = cada(t, 16, 7, 3.2, 0.7);
      lleva(zurdo, g * k, -36, 82.5 + 0.6 * sin(u * 3), 17, zurdo.baja, { arco: 12, polo: [-50, 52, 6] });
      return [-g * k * 0.08, g * k * 0.2, 0];
    },
    panadera(t, k) { // ofrece el pan; `brinda`, cuando se le pide (819)
      const [suyo, u] = cada(t, 11, 3, 3), g = max(suyo, brinda), y = g * k * (4.5 + 0.7 * sin(u * 4)), z = g * k * 5.5;
      su.position.set(base[8].x, base[8].y + y, base[8].z + z);
      for (const a of brazos) mueve(a, 0, y, z);
      return [-g * k * 0.05, 0, g * k * 0.09];
    },
    abuela(t, k) { // se arropa con el chal
      const [g, u] = cada(t, 13, 5, 2.6);
      lleva(zurdo, g * k, -11 + 2 * sin(u * 5), 37 + 1.4 * sin(u * 5), 20.5, UNO, { arco: 4 });
      return [g * k * 0.1, 0, 0];
    },
    pescador(t, k) { // tantea la caña
      const [g, u] = cada(t, 12, 6, 2.6, 0.4), tira = g * k * (0.5 + 0.5 * sin(u * 6.5)), v = sin(t * 0.8) * 0.012;
      inclina(diestro, -tira * 0.16 + v);
      mueve(diestro, 0, tira * 3.4, -tira * 2.6);
      return [-tira * 0.05, 0.14, 0];
    },
    globero(t, k) { // ofrece los globos
      const [g] = cada(t, 13, 8, 2.8, 0.8), v = sin(t * 0.9 + fase);
      mueve(diestro, g * k * 1.5, 1.1 * v + g * k * 6, g * k * 4);
      inclina(diestro, 0, -g * k * 0.14 + v * 0.03);
      return [0, g * k * 0.18, 0];
    },
    maestra(t, k) { // pasa la página y levanta la vista; cada tres páginas, se acomoda los lentes
      const [g, u] = cada(t, 9, 4, 1.9, 0.5), p = suave((u - 0.5) / 0.9), lee = 1 - cada(t, 9, 6.2, 2.4, 0.6)[0], [a, w] = cada(t, 27, 6.1, 2.5, 0.6), L = TOMA.lentes;
      lleva(diestro, g * k, 13 - 23 * p, 34 + 5 * sin(PI * p), 33, diestro.pagina, { arco: 4, polo: [31, 26, 12] });
      lleva(diestro, a * k, L.en[0], L.en[1] + 1.6 * sin(PI * tope((w - 0.8) / 0.7)), L.en[2], giroDe(1, L), { arco: 6, polo: L.polo });
      return [0.2 * lee * k, (0.06 - 0.12 * p * g) * lee, 0];
    },
    cartero(t, k) { // enseña la carta
      const [g] = cada(t, 7, 1.4, 2.2);
      mueve(diestro, g * k * 2, g * k * 3.5, g * k * 4);
      return [0, 0, 0];
    },
    osezna(t, k) { // se mece la falda
      const v = sin(t * 1.7 + fase) * k;
      for (const a of brazos) mueve(a, v * 1.6, abs(v) * 0.8, 0);
      cu.rotation.y += v * 0.09;
      return [0, 0, v * 0.04];
    },
    osezno(t, k) { // levanta el rehilete al viento
      const [g, u] = cada(t, 8, 2, 2.8);
      mueve(diestro, g * k * 1.5, g * k * (7 + sin(u * 5)), g * k * 3);
      return [-g * k * 0.12, g * k * 0.16, 0];
    },
    musico(t) { // rasguea al compás y cambia de acorde; antes de otra canción, afina
      // (778) El dedo deja el traste poco a poco al ir a la clavija.
      // También al volver, aunque caiga en medio de un cambio de acorde.
      const v = t * 5.2, r = sin(v), traste = Math.floor(t / 1.7), va = suave((t / 1.7 - traste) * 4), T5 = [0, -5, 2.5, -3], x = T5[(traste + 3) % 4] * (1 - va) + T5[traste % 4] * va;
      const q = 1 - afina;
      mueve(zurdo, r * 1.5 * q, -r * 4.6 * q, 0.6 * cos(v) * q);
      inclina(zurdo, 0, -r * 0.16 * q);
      mueve(diestro, x * 0.93, x * 0.36, 0);
      if (afina > 0) {
        // Pulsa una cuerda, la escucha y le da a la clavija: tres veces.
        const n = t * 1.5, u = n - Math.floor(n), da = suave((u - 0.35) / 0.4) - suave((u - 0.8) / 0.2), pulsa = u < 0.2 ? sin((PI * u) / 0.2) : 0, C = TOMA.clavija;
        mueve(zurdo, 0.6 * pulsa * afina, -3.4 * pulsa * afina, 0);
        lleva(diestro, afina, C.en[0], C.en[1], C.en[2], giroDe(1, C), { arco: 5, vaiven: -0.45 * da, polo: C.polo });
      }
      return [0.12 * afina + 0.05 * abs(sin(v / 2)) * q, 0.42 * afina, -0.16 * afina + 0.05 * sin(v / 2) * q];
    },
    ...oficiosMundo({ cada, mueve, inclina, zurdo, diestro, su, casa: base[8], quien, b, base, art, brazos, suave, palma, lleva }), // (652)
  }[quien] ?? (() => [0, 0, 0]);
  const ORO = new T.Quaternion();
  const pesa = peso(b, base, art.pisada);
  let afina = 0, brinda = 0, tAntes = -99, salto0 = 0, zanco0 = 0, trote0 = 0, trote = 0;

  /**
   * `anda` (0 a 1) y `zanco` (vueltas de paso) para caminar; `saluda` y `brinca` de 0 a 1; `brazo`: cuál saluda (-1, 1 o 0 para los
   * dos); `mira` = [x, y] hacia el puntero; `cielo` levanta la vista; `mece` lleva el compás; `manos` = [izquierda, derecha], cada una una
   * postura de `TOMA`, o [postura, otra, cuánto de la otra], o `{ capas: [[postura, peso]…] }` para ir de una a otra (camina.js); `barre` mueve la escoba; `ladea` recuesta la cabeza; `duerme` cierra los ojos;
   * `monta`, cuánto lleva las patas abiertas, a hombros de otro (juntos.js), y `abierto`, cuánto le salen a los lados (670); `sienta`, cuánto está sentado quien tiene cuerpo de pie, y `patalea`, cuánto mece las patas así (670); `afina`, cuánto deja de tocar para afinar; `sacude`, cuánto levanta la `pata` (0 o 1) para sacudirle el polvo;
   * `despega`, cómo recoge las piernas quien salta del muelle al agua (772).
   * `patas` = [izquierda, derecha], cada una { rx, rz, pie, x, y, z, k }: de rodillas, sentado o nadando; `dobla`, cuánto se inclina hacia delante; `firme` = [izquierda, derecha], cuánto obedece esa patita a lo que agarra,
   * sin el retraso que suaviza los cambios de gesto: lo que se sostiene ya se mueve parejo. (834)
   * `cierra` = [izquierda, derecha], de 0 (la palma estirada) a 1 (el puño), lo lee vida.js (817); `aparta`, cuánto separa de la cara la patita con que saluda (681); `apoya`, 0 si lo que lleva no llega al suelo, como un tazón. (732)
   */
  const anima = (t, { anda = 0, zanco = 0, apoyoCorto = false, zancadaTrote = 0, saluda = 0, enAlto = 0, aparta = 0, brinca = 0, mira = [0, 0], brazo: cual = -1, mece = 0, cielo = 0, brio = 1, manos, barre = 0, baja = 0, gira = 0, ladea = 0, duerme = 0, afina: af = 0, sacude = 0, pata = 0, monta = 0, despega, abierto = 0, prepara = 0, apoya = 1, sienta = 0, patalea = 0, asienta = 0, viento = 0, alarga = null, voltea = 0, vuela: flota = 0, bota = 0, patas = null, dobla = 0, firme = null, cambia = false, ofrece: pide = 0 } = {}) => {
    brinda = pide;
    afina = af;
    const dt = t - tAntes;
    tAntes = t;
    // Un brinco que se empieza se acaba, y a medias no se empieza.
    // (649) El mismo instante otra vez (el modo foto) se queda como iba; a otra hora de un salto, sin nada de lo de antes.
    const sigue = dt > 0 && dt < 0.2;
    if (dt === 0) brinca = salto0;
    else if (sigue) brinca = brinca < 0.02 && salto0 > 0.03 && salto0 < 0.97 ? min(1, salto0 + dt / 0.55) : brinca > 0.12 + 2 * dt && salto0 <= 0.01 ? 0 : brinca;
    salto0 = brinca;
    if (sigue) {
      const va = Math.sqrt(anda) * min(1.6, abs(zanco - zanco0) * PI * 2);
      trote = min(max(va, trote0), trote0 * 1.2 + 0.03);
      trote0 = va;
    } else if (dt) trote = trote0 = 0;
    zanco0 = zanco;
    // (641) Lo que de verdad avanza dice cómo pisa y cuánto pesa (peso.js).
    const pisada = pesa.mide(dt, anda, zanco, cambia, zancadaTrote), { w } = pisada;
    anda = pisada.anda;
    const f = t + fase * 7.3, res = sin(f * 1.9), s = sin(w) * anda, co = cos(w) * anda, quieto = 1 - anda;
    // El brinco: sube, cae y dobla las rodillas con la misma velocidad que traía; de ahí mismo sale el siguiente, sin enderezarse de golpe en medio.
    // (772) La suela y los brazos arrancan con velocidad cero, conservando la altura y la duración del brinco.
    const encoge = (brinca > 0.76 ? 0.5 * sin((PI * (1 - brinca)) / 0.24) : 0) + 0.5 * prepara, sal = sin(PI * tope(brinca / 0.76)) ** 1.35, vuela = sal * sal, mueve1 = sin(f * 0.43) * quieto;
    // El cuerpo: respira, pasa el peso de una pata a la otra y, al andar, se balancea sobre la que apoya.
    const { corre } = sentado ? { corre: 0 } : pesa.pisa(w, anda, cambia, bota, apoyoCorto, zancadaTrote), sube1 = (cos(w) ** 2 * (1 - corre) * 2.3 + sin(w) ** 2 * corre * 3) * anda - anda * 0.8;
    cu.position.set(base[1].x + (sentado ? 0 : mueve1 * 0.55) - co * 1.5, base[1].y + sube1 + sal * 9 - encoge * 2.4 - pesa.hunde, base[1].z);
    cu.scale.set(1 + res * 0.007 + encoge * 0.035 - sal * 0.012, 1 + res * 0.013 - encoge * 0.07 + sal * 0.03, 1 + res * 0.012 + encoge * 0.03);
    const ba = barre * sin(t * 2.7 + fase);
    cu.rotation.set(anda * 0.06 + (sentado ? res * 0.006 : 0) + barre * 0.07 + pesa.carga - prepara * 0.045, -s * 0.13 + ba * 0.3, co * 0.075 + mueve1 * 0.014 + mece * 0.05 + pesa.ladea);
    // La cabeza va por su cuenta: mira a un lado, se queda y vuelve. Al andar compensa el balanceo.
    const lado = paso(0.25, 0.75, sin(f * 0.37 + fase) * 0.5 + 0.5) * 2 - 1;
    // Las patas ya pisaron (peso.js): aquí, el brinco y el polvo de los zapatos.
    if (!sentado) {
      [[pi, fi], [pd, fd]].forEach(([p, pie], j) => {
        // (781) Al tomar impulso baja el torso, las plantas siguen en el suelo.
        p.position.y += sal * 9 - (art.pisada ? 0 : encoge * 0.8);
        pie.rotation.x += sal * 0.5;
        if (sacude && j === pata) {
          p.rotation.x -= sacude * (0.62 + 0.05 * sin(t * 19));
          p.position.y += sacude * 3.6;
          pie.rotation.set(-0.12 * sacude, 0, sacude * 0.34 * sin(t * 19));
        }
      });
      if (despega) despega(b, f, art.pisada === 'pata' ? 1.2 : 0); // (772) la carrera continúa en el aire antes de recoger las patas
      else if (monta) for (const [p, pie, l] of [[pi, fi, -1], [pd, fd, 1]]) { p.rotation.set((-1.05 + 0.75 * abierto) * monta, 0, (0.62 + 0.62 * abierto) * l * monta); pie.rotation.set(0.35 * monta + 0.12 * sin(f * 2.3 + l) * monta, 0, 0); }
      // (670) Quien está de pie se sienta en un borde: las patitas van al frente, y con `patalea` se mecen una y otra.
      if (sienta) for (const [p, pie, l] of [[pi, fi, -1], [pd, fd, 1]]) {
        p.rotation.set(mezcla(p.rotation.x, -1.32 + 0.2 * patalea * sin(t * 3.4 + l * 1.4), sienta), 0, mezcla(p.rotation.z, 0.26 * l, sienta));
        p.position.z += 5 * sienta;
        pie.rotation.set(mezcla(pie.rotation.x, 0.25 + 0.14 * sin(f * 1.7 + l), sienta), 0, mezcla(pie.rotation.z, 0.12 * l, sienta));
      }
      if (asienta) { cu.position.y -= SIENTA.baja * asienta; for (const [p, pie, l] of [[pi, fi, -1], [pd, fd, 1]]) { p.rotation.set(-1.32 * asienta, 0, 0.2 * l * asienta); p.position.set((9.6 + SIENTA.abre * asienta) * l, p.position.y - SIENTA.pata * asienta, (fal.userData.tela ? SIENTA.falda : SIENTA.sale) * asienta); pie.rotation.set((0.2 + 0.1 * sin(f * 1.7 + l)) * asienta, 0, 0); } }
      if (fal.userData.tela) fal.userData.sienta = asienta;
      b[0].rotation.z = Math.PI * voltea;
      if (flota) for (const [p, pie, l] of [[pi, fi, -1], [pd, fd, 1]]) { p.rotation.set((l < 0 ? 0.16 : -0.1) * flota + 0.05 * sin(t * 1.7 + l) * flota, 0, 0.05 * l * flota); pie.rotation.set((0.5 + 0.06 * sin(t * 2.1 + l)) * flota, 0, 0); }
      if (bota && !art.pisada) fd.rotation.x -= 0.6 * bota; // la punta, al compás; el talón, en el suelo
      if (patas) [[pi, fi, 5], [pd, fd, 6]].forEach(([p, pie, i], j) => {
        const q = patas[j], k = q.k ?? 1;
        p.rotation.set(mezcla(p.rotation.x, q.rx ?? 0, k), 0, mezcla(p.rotation.z, q.rz ?? 0, k));
        p.position.set(base[i].x + (q.x ?? 0), base[i].y + (q.y ?? 0), base[i].z + (q.z ?? 0));
        pie.rotation.set(mezcla(pie.rotation.x, q.pie ?? 0, k), 0, mezcla(pie.rotation.z, 0, k));
      });
      cu.rotation.x += dobla;
      // En una sola pata: el peso se va a la otra.
      if (sacude) { cu.position.x += (pata ? -2.6 : 2.6) * sacude; cu.rotation.z += (pata ? 0.075 : -0.075) * sacude; }
    } else {
      fi.rotation.set(0.05 * sin(f * 1.1) + 0.05, 0, 0.05 * sin(f * 0.7));
      fd.rotation.set(0.05 * sin(f * 1.1 + 2.2) + 0.05, 0, 0.05 * sin(f * 0.7 + 1.9));
      if (PATAS_CUELGAN && quien !== 'guia' && quien !== 'rey-trono') for (const [p, q] of [[pi, 0], [pd, 1.7]]) { const v = sin(f * 1.35 + q) * 0.5 + 0.5; p.rotation.set(0.4 + 0.34 * v * paso(-0.3, 0.5, sin(f * 0.21)), 0, 0); }
    }
    // El que ya está en su trono: mueve las piernas, y al sentarse o al levantarse (`sienta`) las canillas suben y bajan desde la rodilla.
    if (quien === 'rey-trono') for (const [p, pie, i, q] of [[pi, fi, 13, 0], [pd, fd, 14, 2.4]]) {
      p.rotation.set(-0.17 * (1 - sienta) * paso(-0.2, 1, sin(f * 0.9 + q)), 0, 0);
      const y = 12.6 - puntos[i][1], z = 22 - puntos[i][2], a = -1.4 * sienta;
      pie.position.set(base[i].x, base[i].y + y - (y * Math.cos(a) - z * sin(a)), base[i].z + z - (y * sin(a) + z * Math.cos(a)));
      pie.rotation.x += a;
    }
    // Los brazos, de reposo.
    for (const a of brazos) {
      const v = -a.l * s, suelto = libre && a === zurdo ? 0.65 : a === diestro && ['cartero', 'osezno', 'farolero', 'jose'].includes(quien) ? 0.22 : 1, x = -v * 0.62 * suelto; // delante cuando la pata de su lado va detrás
      a.pone.copy(UNO);
      a.polo.copy(a.c);
      a.meta.copy(a.f);
      if (anda > 0.001 && quien !== 'musico' && !llena(a)) {
        const g = x * -a.l * -a.l, y = a.f.y - a.h.y, z = a.f.z - a.h.z, C = cos(g), S = sin(g), dobla = max(0, -g) * 5 * suelto;
        a.meta.y = a.h.y + (y * C - z * S) + dobla;
        a.meta.z = a.h.z + (y * S + z * C) + dobla * 0.5;
        inclina(a, g * 0.85);
        // Con manto o con la falda abierta, el brazo que va hacia atrás pasa por fuera de la tela.
        const fuera = (['jose', 'maria'].includes(quien) ? 9.5 : b[17].userData.tela ? 3 : 0) * anda * (0.35 + 0.65 * paso(-0.25, 0.3, g));
        a.meta.x += a.l * fuera;
        a.polo.x += a.l * fuera * 0.8;
        if (libre && a === zurdo) {
          a.meta.x -= 11 * anda;
          a.polo.x -= 7.15 * anda;
          a.pone.slerp(libre, anda);
        }
      }
      (a.vaiven ??= new T.Vector3()).copy(a.meta).sub(a.f);
      if (sacude) mueve(a, a.l * 3.4 * sacude, 3 * sacude + 0.6 * sin(t * 19) * sacude, 0);
      if (!a.fija && !ocupado) mueve(a, quien === 'guia' ? 0 : a.l * vuela * 9, res * 0.25 + vuela * (quien === 'guia' ? 4 : 12) - encoge * 1.5, vuela * 3);
    }
    // La panadera recoge la canasta durante toda la subida y vuelve a ofrecerla al bajar.
    // Si la recoge de golpe, las muñecas siguen de largo y se apartan de la cesta.
    const ofrece = quien === 'panadera' ? 1 - vuela : 1 - tope(sal * 3);
    const k = manos ? 0 : quieto * (1 - tope(saluda * 1.6)) * ofrece, [cx, cy, cz] = OFICIO(t + fase * 3.1, k);
    for (const a of brazos) a.estira = 1.3;
    if (manos) brazos.forEach((a, i) => {
      const m = manos[i];
      if (!m) return;
      for (const [n, peso] of m.capas ?? [[m, 1]]) {
        if (n.estira) a.estira = max(a.estira, mezcla(1.3, n.estira, peso));
        const [p, o, cuanto] = Array.isArray(n) ? n : [n, n, 0];
        for (const [q, k] of [[p, peso], [o, cuanto * peso]]) if (k) lleva(a, k, q.en[0] * a.l, q.en[1], q.en[2], giroDe(i, q), { arco: 5, porDentro: q.porDentro, porAbajo: q.porAbajo, polo: [q.polo[0] * a.l, q.polo[1], q.polo[2]] });
      }
      mueve(a, ba * 5, res * 0.3 + abs(co) * 0.9 + sal * 5 - encoge * 2 + ba * ba * 1.5, 0);
    });
    const alza = tope(saluda), n = t * 8.4; // quien lo pide ya lo trae suave: suavizarlo dos veces era un tirón
    for (const a of brazos) {
      if (a.l !== cual && cual !== 0) continue;
      if (llena(a)) { mueve(a, 0, (5 + 1.4 * sin(n)) * alza, 2.4 * alza); continue; } // (831) con la mano ocupada, saluda alzando lo que lleva
      // Hola: el antebrazo se mece y la patita llega un poco después. El guía, entre los otros dos, lo hace delante del pecho: con el brazo abierto les metía la mano en la cabeza. (546) Solo, en una foto, sí los sube: `enAlto`. (656)
      if (quien === 'guia' && !enAlto) lleva(a, alza, a.l * (13.5 + 2.2 * brio * sin(n + (cual ? 0 : a.l))), 37, 33, a.hola, { arco: 3, vaiven: -0.3 * brio * sin(n - 0.65 + (cual ? 0 : a.l)), polo: [a.l * 38, 22, 4] });
      else if (cual) lleva(a, alza, a.l * (37.5 + 6 * aparta + 3.2 * brio * sin(n)), 66 - 5 * aparta, 15 + 3 * aparta, a.hola, { arco: 12, vaiven: -0.34 * brio * sin(n - 0.65), polo: [a.l * 40, 41, 2] });
      else lleva(a, alza, a.l * (38 + 2.4 * sin(n * 0.8 + a.l)), 76 + 1.5 * sin(n * 0.6), 12, a.arriba, { arco: 14, vaiven: 0.2 * sin(n * 0.8 - 0.6 + a.l), polo: [a.l * 44, 52, 0] });
    }
    // Lo que apoya en el suelo (el bastón, la vara) no se mueve aunque el cuerpo respire.
    cu.updateMatrix();
    for (const a of brazos) {
      if (a.fija && apoya && anda < 0.65) {
        // Al dar el primer paso se despega el bastón junto con la mano.
        const libre = (cual === a.l || cual === 0) ? paso(0, 0.4, alza) : 0;
        const planta = (1 - libre) * (1 - paso(0.16, 0.65, anda));
        inv.copy(cu.quaternion).invert();
        a.meta.lerp(W.copy(a.meta).sub(cu.position).applyQuaternion(inv).divide(cu.scale).add(base[1]), planta);
        a.pone.slerp(Q.copy(a.pone).premultiply(inv), planta);
      }
      const agarrada = firme?.[a.l < 0 ? 0 : 1] ?? 0;
      if (agarrada) { D.copy(a.meta); QS.copy(a.pone); }
      enlaza(a, t, dt, trote);
      if (agarrada) { a.meta.lerp(D, agarrada); a.pone.slerp(QS, agarrada); }
      rodea(a.meta);
      if (a.tiras) a.tiras.alarga(alarga && alarga.lado === (a.l < 0 ? 0 : 1) ? alarga : null, a, dy);
      llega(a);
      a.tiras?.sigue(a, E, W, dy);
    }
    ca.rotation.set(-0.02 + sin(f * 0.53) * 0.03 - mira[1] * 0.12 - alza * 0.04 - cielo * 0.26 + baja * 0.26 + cx + anda * (0.02 * cos(2 * w) - 0.05) + encoge * 0.05, giro + lado * 0.2 * (1 - anda * 0.6) * (1 - min(1, abs(cy) * 3)) + mira[0] * 0.28 + s * 0.1 + cy + gira - ba * 0.2, sin(f * 0.44 + 1.3) * 0.045 - alza * 0.1 * cual + cz - co * 0.06 + mece * 0.07 + ladea);
    enlazaCuello(ca.rotation, t, dt);
    ca.rotation.x -= pesa.carga * 0.55;
    ca.rotation.y += pesa.mira; // la cara ya está donde va; el cuerpo la sigue
    ca.rotation.z -= pesa.ladea * 0.6;
    capa?.(t + fase, { anda, viento, gira: cu.rotation.y, cae: sal });
    ca.position.y = base[2].y + res * 0.35 - encoge * 1.2;
    // Las orejas: un respingo de vez en cuando, y se quedan atrás al brincar.
    const [r1, u1] = cada(f, 6.1 + (fase % 1.9), 1.2, 0.55, 0.12), salto = r1 * sin(u1 * 26) * 0.16, cual2 = Math.floor(f / 6.1) % 2;
    pesa.despues(dt, ca.rotation, cu.rotation, cu.position.y);
    const [oa, ol, oz] = pesa.orejas;
    oi.rotation.set(oa, 0, (cual2 ? salto : 0) + ol + oz);
    od.rotation.set(oa, 0, (cual2 ? 0 : -salto) + ol - oz);
    // Parpadeo: cada 3 a 5 segundos; a veces, doble.
    const c0 = 3.4 + (fase * 1.7) % 1.8, u = f % c0, doble = Math.floor(f / c0) % 3 === 0, cierra = max(1 - abs(u - 0.09) / 0.09, doble ? 1 - abs(u - 0.33) / 0.09 : 0, 0);
    const sueno = duerme > 0.9; // con los párpados puestos (osos.js: OJO_Z)
    oj.rotation.x = sueno ? PI : 0;
    oj.scale.y = sueno ? 1 : 1 - 0.9 * paso(0, 0.8, max(cierra, duerme));
    // Lo que cuelga de una mano no se tuerce con ella: los globos suben y el hilo cae.
    if (['globero', 'pescador', 'farolero'].includes(quien)) {
      ORO.copy(cu.quaternion).multiply(diestro.hombro.quaternion).multiply(diestro.codo.quaternion).multiply(diestro.mano.quaternion);
      su.quaternion.copy(ORO.invert());
      const [atras, aUnLado] = pesa.cuelga; // los globos se quedan atrás por arriba; el farol y el hilo, por abajo
      if (quien === 'globero') su.quaternion.multiply(Q2.setFromAxisAngle(EJE.z, sin(f * 0.7) * 0.07 + aUnLado)).multiply(Q2.setFromAxisAngle(EJE.x, sin(f * 0.9) * 0.05 - atras));
      else su.quaternion.multiply(Q2.setFromAxisAngle(EJE.z, (quien === 'farolero' ? -s * 0.1 : sin(f * 1.1) * 0.012) - aUnLado * 0.7)).multiply(Q2.setFromAxisAngle(EJE.x, atras * 0.7));
    }
    if (quien === 'osezno') su.rotation.z = -t * 3.2 - zanco * 2;
  };
  return Object.assign(anima, { giroDe, giroVivo, brazos, llega });
}
