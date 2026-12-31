// Cómo mueve «Tú» lo que lleva. La vara (el piolet, el bastón, la aguja) tiene su hueso y la patita va pegada a ella: se dice dónde está la vara y el brazo la sigue, así nunca se le suelta. Al andar la planta con el pie
// contrario, la deja quieta en el suelo mientras avanza y la levanta para el paso que sigue. También van aquí lo que hace al llegar de una compra y al estar parado, uno por mapa. Todo sale de `t` y de lo que de verdad camina.
import * as T from 'three';
import { mezcla, paso, tope } from './util.js';

const { cos, hypot, max, min, PI, round, sin, sqrt } = Math, HUESOS = 18;
/** Por dónde pasa la vara parada, a `y` de alto (tu-comun.js: `palo`). */
const palo = (y) => new T.Vector3(28.2 + (y - 32.6) * 0.2047, y, 18.6 + (y - 32.6) * 0.125);
const AGARRE = palo(32.6), PUNTA = palo(-1), RECTA = AGARRE.clone().sub(PUNTA), LARGO = RECTA.length(), EJE = RECTA.clone().normalize();
/** Lo que avanza en una vuelta de paso, en sus medidas (peso.js: `VUELTA`; vida.js: 4.2 metros), y cuánto de esa vuelta va plantada la punta. */
const ZANCADA = 55.3, PLANTADA = 0.42;
/** Hasta dónde llega el bracito sin soltarse: lo que estira de más. */
const ALCANZA = 1.12;
/** Dónde va la punta al andar, en la vuelta `f`: `a`, a lo largo del camino, y `sube`. Va con el pie contrario, el izquierdo: plantada retrocede justo lo que él avanza, y por el aire sale y llega con esa misma velocidad. */
function clava(f) {
  const u = f - round(f), A = (PLANTADA * ZANCADA) / 2;
  if (Math.abs(u) <= PLANTADA / 2) return [-u * ZANCADA, 0];
  const s = ((u > 0 ? u : u + 1) - PLANTADA / 2) / (1 - PLANTADA), s2 = s * s, s3 = s2 * s;
  return [A * (6 * s2 - 4 * s3 - 1) - ZANCADA * (1 - PLANTADA) * (2 * s3 - 3 * s2 + s), sin(PI * s) ** 2];
}
/** El suelo, visto desde sus pies: va parado en su ficha, o en la orilla, sobre el sendero. */
const SUELO = -2.9;
/** De qué alto a qué alto la patita ya va por la cabeza. */
const ALTA = [58, 76];
/** Sube, se queda y baja: de `a` a `b`, y de `c` a `d`. */
export const entre = (x, a, b, c, d) => paso(a, b, x) * (1 - paso(c, d, x));
/** Una vuelta de `n` segundos: cuánto lleva. */
const vuelta = (t, n) => ((t % n) + n) % n;

/**
 * (834) `op.deja` = { k, M }: cuánto lleva dejándola clavada, y dónde, en sus medidas (tortuga/lo-que-deja.js).
 * @param {any} anima gestos.js: la de siempre @param {T.Bone[]} b @param {any} art
 * @param {{ vara: number, suelta?: boolean, gesto?: (b: T.Bone[], art: any) => any }} o `vara`, cuál de las piezas es; `suelta`, si va en el hueso de la falda, para poder guardarla (en-su-parada.js); `gesto`, lo de su mapa; `mejilla`, hasta dónde sube la otra patita cuando se acomoda lo de la cabeza; `gira`, lo que la vara da de vuelta sobre sí misma al usarla: la palma queda detrás, que es como se empuja, y lo de arriba se aparta de la cara
 */
export function conVara(anima, b, art, { vara: n, suelta = false, gesto, mejilla = [-38.5, 60, 14], gira = 0.6, fuera = 3.4 }) {
  const [raiz, cu, ca] = b, [zurdo, diestro] = anima.brazos, pieza = suelta ? null : b[HUESOS + n], alto = cu.position.y, suyo = gesto?.(b, art, anima);
  const PA = new T.Vector3(), QB = new T.Quaternion(), G = new T.Vector3(), A = new T.Vector3(), W = new T.Vector3(), V = new T.Vector3(), Q = new T.Quaternion(), QG = new T.Quaternion(), inv = new T.Quaternion(), M = new T.Matrix4(), N = new T.Matrix4(), POLO = new T.Vector3();
  let antes = -99, K = 0, junta = 0, cuesta = 0, x0 = 0, y0 = 0, z0 = 0;
  if (pieza) pieza.matrixAutoUpdate = false;
  /** Cuánto sube o baja el camino por donde va. */
  function mideCuesta(dt) {
    const p = raiz.parent.position, d = hypot(p.x - x0, p.z - z0), sube = p.y - y0;
    x0 = p.x; y0 = p.y; z0 = p.z;
    if (dt > 0 && dt < 0.2 && d > 1e-4 && d < 3) cuesta += (tope(sube / d, -0.4, 0.4) - cuesta) * (1 - Math.exp(-dt / 0.25));
  }
  /** (834) De la patita a donde la deja clavada: `M` va hacia `al` por un arco, `k` de camino. */
  function clavala(al, k) {
    PA.copy(AGARRE).applyMatrix4(M).lerp(W.copy(AGARRE).applyMatrix4(al), k); PA.y += 7 * sin(PI * k);
    QB.setFromRotationMatrix(M).slerp(QG.setFromRotationMatrix(al), k);
    M.compose(PA, QB, W.set(1, 1, 1)).multiply(N.makeTranslation(-AGARRE.x, -AGARRE.y, -AGARRE.z));
    Q.copy(QB);
  }
  const mueve = (t, op = {}) => {
    const dt = t - antes, anda = op.anda ?? 0, dejada = op.deja?.k ? op.deja : null;
    antes = t;
    K = dt > 0 && dt < 0.2 ? K + tope(anda - K, -dt / 0.34, dt / 0.16) : dt ? anda : K;
    mideCuesta(dt);
    junta = dt > 0 && dt < 0.2 ? junta + tope(Number(Boolean(op.arrima)) - junta, -dt / 0.9, dt / 0.7) : Number(Boolean(op.arrima));
    // Si esa patita está en otra cosa, suelta y retoma la vara al mismo paso que deja lo otro: no de golpe.
    const lleva = (op.manos?.[1]?.capas ?? (op.manos?.[1] ? [[0, 1]] : [])).reduce((r, [, v]) => r * (1 - tope(v)), 1) * (suelta ? b[17].scale.x : 1) * (dejada ? 1 - paso(0.5, 1, dejada.k) : 1), g = suyo?.antes(t, op, 1 - K) ?? { op }, sube = K * lleva;
    anima(t, g.op);
    // El cuerpo se echa a la cuesta y carga un poco sobre la vara; la cara se queda mirando al frente.
    const [pz, py] = clava(op.zanco ?? 0), carga = K * (0.035 + 0.3 * max(0, cuesta)) + 0.02 * K * (1 - py);
    cu.rotation.x += carga; cu.rotation.z -= 0.025 * sube * (1 - py);
    ca.rotation.x -= carga * 0.8 + 0.25 * K * tope(cuesta, -0.3, 0.3);
    const alza = lleva * (g.alza ?? 0);
    if (lleva > 0.0005 || (dejada && dejada.k < 1)) {
      // La punta: parada, donde siempre; andando, por fuera de la ficha, con el pie contrario. Al cambiar de una a otra se levanta, no se arrastra.
      const k = paso(0, 1, sube), cambia = 9 * k * (1 - k);
      V.set(mezcla(PUNTA.x, 26.8, k), mezcla(PUNTA.y, SUELO + (20 + pz) * cuesta + py * 7, k) + cambia, mezcla(PUNTA.z, 20 + pz, k));
      const j = paso(0, 1, junta);
      G.set(mezcla(AGARRE.x, 36 - 2.2 * j, k), 0, mezcla(AGARRE.z, 17 + 0.5 * pz, k));
      const h = min(LARGO * 0.8, hypot(G.x - V.x, G.z - V.z));
      G.y = V.y + sqrt(LARGO * LARGO - h * h);
      A.copy(G).sub(V).normalize();
      if (alza) { // en el aire: `en`, por dónde la toma; `eje`, hacia dónde apunta
        W.set(...g.en); W.x += cu.position.x; W.y += cu.position.y - alto; W.z += cu.position.z;
        const u = sin(PI * alza);
        W.x -= 5 * j; W.z += 8 * j;
        G.lerp(W, alza); G.x += 5 * u * (1 - j); G.z += 3 * u;
        W.set(...g.eje); W.x *= 1 - 0.55 * j; W.z += 0.3 * j; A.lerp(W.normalize(), alza).normalize();
      }
      Q.setFromUnitVectors(EJE, A).multiply(QG.setFromAxisAngle(EJE, gira * max(k, alza)));
      // Con alguien a ese lado, el brazo va más recogido y la vara gira en la patita: el pico o la vuelta de arriba miran al frente, y no a quien tiene junto.
      M.compose(G, inv.setFromAxisAngle(EJE, -1.5 * j).premultiply(Q), W.set(1, 1, 1)).multiply(N.makeTranslation(-AGARRE.x, -AGARRE.y, -AGARRE.z));
      if (dejada) clavala(dejada.M, paso(0, 0.62, dejada.k));
      // La patita, pegada a la vara; el codo, hacia afuera.
      cu.updateMatrix();
      inv.copy(cu.quaternion).invert();
      const d = diestro;
      W.copy(d.f).applyMatrix4(M).sub(cu.position).applyQuaternion(inv).divide(cu.scale); W.y += alto;
      // Si el bracito no llega, la vara se acerca: la patita no la suelta.
      const falta = min(0, ((d.L1 + d.L2) * ALCANZA) / W.distanceTo(d.h) - 1);
      if (falta) {
        V.copy(W).sub(d.h).multiplyScalar(falta); W.add(V);
        if (!dejada) { V.multiply(cu.scale).applyQuaternion(cu.quaternion); M.elements[12] += V.x; M.elements[13] += V.y; M.elements[14] += V.z; }
      }
      const r = max(k, alza);
      if (lleva > 0.999) { d.meta.copy(W); d.pone.copy(inv).multiply(Q); } else { d.meta.lerp(W, lleva); d.pone.slerp(inv.multiply(Q), lleva); }
      d.polo.lerp(POLO.set(mezcla(42, 47, alza), mezcla(24, 40, alza), mezcla(-8, -4, alza)), dejada ? r * lleva : r);
      anima.llega(d);
    } else if (dejada) M.copy(dejada.M); else M.identity();
    // La otra patita, por fuera de la ropa al andar. Y cuando va a la visera, que no la alcanza, se acomoda la correa o la bufanda junto a la mejilla, con jaloncitos y sin metérsele.
    const arriba = op.manos || g.op.manos ? 0 : paso(...ALTA, zurdo.meta.y) * (1 - tope((op.saluda ?? 0) * 1.6));
    if (K > 0.0005 || arriba || op.saluda) { zurdo.meta.x -= max(3.4 * K, fuera * (op.saluda ?? 0)); if (arriba) { W.set(...mejilla); W.y += 1.7 * sin(t * 4.4); zurdo.meta.lerp(W, arriba); } anima.llega(zurdo); }
    mueve.vara = M;
    if (pieza) { pieza.matrix.copy(M); pieza.matrixWorldNeedsUpdate = true; }
    suyo?.despues(t, op, { g, M, K, dt });
  };
  return Object.assign(mueve, { giroDe: anima.giroDe, brazos: anima.brazos, llega: anima.llega, cargando: n });
}
/** Lo que dura el gesto de una compra, en segundos. */
export const COMPRA = 4.4;
/** Mueve una pieza suelta: `m`, dónde va; `casa`, dónde está hecha. */
export const lleva = (hueso, m, casa) => { hueso.matrixAutoUpdate = false; hueso.matrix.copy(m).multiply(casa); hueso.matrixWorldNeedsUpdate = true; };
/** A la patita izquierda se le suma una postura, encima de lo que ya hacía. */
export const conLaOtra = (op, toma, k) => (k > 0.0005 ? { ...op, manos: [{ capas: [...(op.manos?.[0]?.capas ?? (op.manos?.[0] ? [[op.manos[0], 1]] : [])), [toma, k]] }, op.manos?.[1] ?? null] } : op);
/** Los dos brinquitos de alegría que empiezan en `a`. */
export const brinquitos = (u, a, n = 2, dura = 0.62) => (u > a && u < a + n * dura ? ((u - a) % dura) / dura : 0);
/**
 * Sabe cuándo acaba de llegar andando: eso es una compra. `sube`, cómo camina; `op`, lo que haría; `campo`, si en ese campamento ya hace algo suyo (remiendo/gestos-mundo.js), que entonces manda eso.
 * Añade `compra`, los segundos desde que llegó.
 */
export function alLlegar() {
  let anduvo = 0, llego = -99, antes = 0;
  return (t, sube, op, campo) => {
    const dt = t - antes;
    antes = t;
    if (!(dt >= 0 && dt < 0.5)) { anduvo = 0; llego = -99; }
    if (sube.anda > 0.01) { anduvo += sube.baja ? -9 : max(0, dt); llego = -99; } else { if (anduvo > 0.9) llego = t; anduvo = 0; }
    const u = t - llego;
    return u < COMPRA && !campo?.manos ? { ...op, compra: u, saluda: (op.saluda ?? 0) * paso(COMPRA - 0.4, COMPRA, u) } : op;
  };
}
export { HUESOS, PUNTA, vuelta };
