// (841) El día de la cría, segundo a segundo: dónde está, hacia dónde mira y qué hace. Sale solo del reloj, igual en todos los aparatos, y sin dibujar nada: así lo leen también las pruebas y los avisos de la tele.
// De día nada en la bahía, a la derecha de su mamá, y cada dos horas se cruza por detrás a pasar una hora junto a la isla del faro (843). Cada cinco minutos se para frente al pueblo, en otro punto y con otro gesto
// (844): el plan va en cria-rutas.js y los gestos en cria-gestos.js. Al caer la tarde da la vuelta a la costa y llega a la playa, donde los hermanos y Puppy ven salir a las tortuguitas. De noche duerme junto a su mamá.
import { GESTOS, rato, trecho } from './cria-gestos.js';
import { DERECHA, IZQUIERDA, ruta, vira, vuelta, VUELTAS } from './cria-rutas.js';

const { PI, sin, cos, atan2, hypot, floor, max, min, abs, sign } = Math, TAU = PI * 2;
const tope = (v, a = 0, b = 1) => min(b, max(a, v)), mezcla = (a, b, t) => a + (b - a) * t, paso = (a, b, v) => { const t = tope((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const giro = (a, b, t) => a + vira(a, b) * t;
export { DERECHA, IZQUIERDA };
/** El primer punto de la derecha, por donde llega y se va; donde duerme, y su lugar en la playa. */
export const MIRADOR = DERECHA.son[0].slice(0, 2), CAMA = [78.5, -89], PLAYA = [-39.5, 159.5];
const COSTA = ruta([MIRADOR, [104, -86], [140, -84], [196, -66], [226, -20], [232, 50], [222, 118], [180, 160], [110, 178], [34, 184], [-10, 184], [-30, 178], [-38.8, 168], PLAYA]);
const DURA = 300;
/** El rato que pasa en la playa: sale a esta hora, llega, se queda y vuelve. Sale y regresa cuando empieza una vuelta de cinco minutos, y así no da ningún salto. */
export const TARDE = { sale: 209 * DURA, llega: 209 * DURA + 720, vuelve: 220 * DURA + 120, esta: 223 * DURA }, NOCHE = { va: 245 * DURA, duerme: 246 * DURA, despierta: 60 * DURA, nada: 61 * DURA };
/** Hacia dónde mira en la playa, a los hermanos, que están en su petate; y hacia dónde se queda dormida. */
const ALLA = -3.03, REPOSA = 0.42;
const quieta = (x, z, ry, o = {}) => ({ x, z, ry, va: 0, saluda: 0, hunde: 0, duerme: 0, mira: 0, asoma: 0, pica: 0, burbuja: 0, aro: 0, ladea: 0, busca: 0, sacude: 0, playa: 0, panza: 0, chapotea: 0, alza: 0, abre: 0, cierra: 0, rie: 0, achis: 0, ve: 0, rocio: null, visita: '', w: 0, ...o });
/** Hacia dónde va al empezar la vuelta `n`: por donde venía nadando. */
const deDonde = (n) => { if (n === VUELTAS.primera) return atan2(MIRADOR[0] - CAMA[0], MIRADOR[1] - CAMA[1]); if (n === VUELTAS.vuelve) return SALE; const R = vuelta(n - 1); return R.v.hacia(R.v.largo); };
/** Con qué rumbo sale hacia la playa, y con cuál vuelve de ella. */
const SALE = COSTA.hacia(0) + PI;
/** Lo que tarda en virar: mientras más vuelta, más despacio. */
const vuelca = (a) => max(6, abs(a) * 3.8);
/** En el mar, a los `s` segundos del día. */
function bahia(s) {
  const n = floor(s / DURA), w = s - n * DURA, R = vuelta(n), llega = deDonde(n), v = R.v;
  if (!GESTOS[R.hace]) { const [m, va] = trecho(w, DURA, v.largo, 14), [x, z] = v.en(m); return quieta(x, z, llega + vira(llega, v.hacia(0)) * paso(0, 12, w) + v.hacia(m) - v.hacia(0), { va, hace: R.hace }); }
  const G = GESTOS[R.hace], { para } = G, [m0] = G.anda(para), [m, va] = w < para ? G.anda(w) : trecho(w - para, DURA - para, v.largo - m0), M = w < para ? m : m0 + m, [x, z] = v.en(M);
  // Primero vira hacia el pueblo; al terminar, hacia donde se va. Los rumbos se cuentan desde el mismo lado, para que nunca se devuelva a medio camino.
  const d1 = vira(llega, R.cara), t1 = 1 + vuelca(d1), q = (w < para ? G.va(w, n * DURA) : G.luego?.(w)) ?? {}, d2 = vira(R.cara, v.hacia(0)), T = vuelca(d2 + v.hacia(m0) - v.hacia(0)), sigue = max(G.sigue?.(w) ?? 0, paso(para - 1 - T, para - 1, w));
  const ry = llega + d1 * paso(1, t1, w) + (q.da ?? 0) * (1 - paso(para - 1 - T, para - 1, w)) + (d2 + v.hacia(M) - v.hacia(0)) * sigue;
  const frente = paso(1, t1, w) * (1 - sigue), vira1 = tope(abs(d1)) * rato(w, 1, 1 + t1 * 0.4, t1 * 0.7, t1 + 1), vira2 = tope(abs(d2)) * rato(w, para - 1 - T, para - 1 - T * 0.6, para - 1 - T * 0.4, para);
  return quieta(x, z, ry, { ...q, va: max(va, w < para ? 0.4 * max(vira1, vira2) : 0), mira: (1 - (q.calla ?? 0)) * frente, hace: R.hace, w, R, m: M });
}
/** @param {number} doce los segundos que van desde las doce de la noche */
export function haceLaCria(doce) {
  const s = ((doce % 86400) + 86400) % 86400, { sale, llega, vuelve, esta } = TARDE, { va, duerme, despierta, nada } = NOCHE;
  if (s >= duerme || s < despierta) return quieta(...CAMA, REPOSA, { duerme: s >= duerme ? paso(duerme, duerme + 40, s) : paso(despierta, despierta - 40, s) });
  if (s < nada || s >= va) { const dentro = s < nada, [m, k] = trecho(dentro ? s - despierta : s - va, dentro ? nada - despierta : duerme - va, hypot(MIRADOR[0] - CAMA[0], MIRADOR[1] - CAMA[1]), 20), l = m / hypot(MIRADOR[0] - CAMA[0], MIRADOR[1] - CAMA[1]), u = dentro ? l : 1 - l, r0 = atan2(MIRADOR[0] - CAMA[0], MIRADOR[1] - CAMA[1]); return quieta(mezcla(CAMA[0], MIRADOR[0], u), mezcla(CAMA[1], MIRADOR[1], u), dentro ? giro(REPOSA, r0, u) : giro(deDonde(VUELTAS.ultima), REPOSA, l), { va: k * 0.7 }); }
  if (s >= sale && s < esta) {
    const r0 = deDonde(VUELTAS.playa);
    if (s < llega) { const [m, k] = trecho(s - sale, llega - sale, COSTA.largo, 14), [x, z] = COSTA.en(m); return quieta(x, z, giro(r0, COSTA.hacia(m), paso(0, 12, s - sale)), { va: k }); }
    // En la playa: mira a los hermanos, los saluda, y al rato se hunde y se asoma. Antes de irse da la media vuelta, despacio.
    if (s < vuelve) { const w = s - llega, c = w % 60, b = floor(w / 60) % 3, r = COSTA.hacia(COSTA.largo), libre = s < vuelve - 60 ? 1 : 0; return quieta(...PLAYA, giro(giro(r, ALLA, paso(0, 9, w)), r + PI, paso(vuelve - 26, vuelve - 2, s)), { mira: paso(0, 9, w) * paso(vuelve - 24, vuelve - 34, s), playa: paso(0, 9, w) * paso(vuelve - 24, vuelve - 34, s), saluda: b === 0 ? libre * rato(c, 14, 18, 28, 32) : 0, hunde: b === 2 ? libre * rato(c, 16, 20, 28, 32) : 0, asoma: b === 2 ? libre * rato(c, 28, 33, 48, 53) : 0 }); }
    const [m, k] = trecho(s - vuelve, esta - vuelve, COSTA.largo, 14), q = COSTA.largo - m, [x, z] = COSTA.en(q); return quieta(x, z, COSTA.hacia(q) + PI, { va: k });
  }
  return bahia(s);
}
export { giro, mezcla, paso, rato, tope, abs, cos, sin, sign, TAU };
