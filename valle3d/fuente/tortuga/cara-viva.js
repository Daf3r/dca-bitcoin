// (843) La cara de Marea, viva: a dónde mira, cuánto cierra los ojos, cuándo bosteza y cuánto levanta la cabeza. Todo sale del segundo del día, así que todos los aparatos ven lo mismo; lo único de cada uno es mirar a «Tú» mientras sube y contestar al dedo.
// Los números van a los sombreadores por `uCara` y `uGiro`: su piel los dobla en respira.js y sus ojos los pinta mirada.js. La forma de la cara y la de los ojos no cambian.
import { UC } from './cielo.js';
import { haceLaCria } from './cria-dia.js';
import { PROPIOS } from './lumbres.js';
import { U } from './materiales.js';
import { tren } from './pasan.js';
import { mezcla, paso, tope } from './util.js';

const { abs, atan2, floor, hypot, max, sin, cos } = Math;
/** Dónde tiene los ojos, en el valle, y hacia dónde da la cara. */
const OJOS = [8, 16.4, 45], RUMBO = -0.22, PARED = 0.34;
/** Un gesto que entra y sale: de `a` a `b` sube, de `c` a `d` baja. */
const rato = (w, a, b, c, d) => paso(a, b, w) * paso(d, c, w);
const azar = (n) => { const x = sin(n * 91.7 + 3.1) * 43758.5453; return x - floor(x); };
/** Los bostezos: al despertar, y al caer la tarde, cada ocho minutos. Siempre en un minuto par: el saludo de la aleta va en los impares (respira.js). Lo leen también los carteles de la tele. */
export const BOSTEZO = { dura: 7.2, son: [5 * 3600 + 120, ...Array.from({ length: 13 }, (_, i) => 17 * 3600 + 52 * 60 + i * 480)] };
/** Con luna llena levanta la cara a verla: de las 19:40 a las 21:50. */
export const LUNA_LLENA = { sube: 19 * 3600 + 2400, arriba: 19 * 3600 + 2412, baja: 21 * 3600 + 3000, abajo: 21 * 3600 + 3012 };
/** El sol de la tarde le da en la cara: entrecierra los ojos. */
const SOL = [15 * 3600, 15.4 * 3600, 17.1 * 3600, 17.5 * 3600];

/** A dónde mira un punto del valle, visto desde su cara: [hacia los lados, hacia arriba], en radianes y sin pasarse. */
function hacia([x, y, z]) {
  const dx = x - OJOS[0], dy = y - OJOS[1], dz = z - OJOS[2], a = atan2(dx, dz) - RUMBO, lado = abs(a) > 1.6 ? Math.sign(a) * 1.6 : a;
  return [tope(lado * 0.42, -PARED, PARED), tope(atan2(dy, hypot(dx, dz)) * 0.62 + (abs(a) > 1.6 ? 0.1 : 0), -0.2, 0.3)];
}
/** La mirada de siempre: cada nueve segundos, despacio, y casi siempre vuelve al pueblo. */
const suelta = (n) => (azar(n * 1.7) < 0.42 ? [0, 0] : [(azar(n) - 0.5) * 0.42, (azar(n + 0.5) - 0.5) * 0.18]);
/** Lo que hace la cara en el segundo `doce` del día. `llena`, cuánta luna hay; `claro`, si no llueve. */
export function haceLaCara(de, { llena = 0, claro = 1, duerme = 0 } = {}) {
  const doce = ((de % 86400) + 86400) % 86400;
  const n = floor(doce / 9), k = paso(0, 0.6, doce - n * 9), A = suelta(n - 1), B = suelta(n), mira = [mezcla(A[0], B[0], k), mezcla(A[1], B[1], k)];
  let boca = 0, cierra = 0, alza = 0;
  for (const t of BOSTEZO.son) { const w = doce - t; if (w > 0 && w < BOSTEZO.dura) { boca = rato(w, 0.7, 2.9, 4.5, 6.3); cierra = rato(w, 1.3, 2.7, 4.9, 6.7); alza = 0.13 * rato(w, 0.2, 2.8, 4.4, 7.1); } }
  const sol = rato(doce, ...SOL) * claro, luna = llena * claro * paso(LUNA_LLENA.sube, LUNA_LLENA.arriba, doce) * paso(LUNA_LLENA.abajo, LUNA_LLENA.baja, doce);
  // A su cría la busca con los ojos cuando se alza a saludar o se ríe.
  const q = haceLaCria(doce), ve = max(q.saluda, 0.75 * (q.rie ?? 0)), C = hacia([q.x, 6, q.z]);
  mira[0] = mezcla(mira[0], C[0], ve); mira[1] = mezcla(mira[1], C[1], ve);
  mira[1] = mezcla(mira[1], 0.24, luna) - 0.06 * sol; mira[0] = mezcla(mira[0], -0.2, luna);
  const vivo = 1 - duerme;
  return { mira, boca: max(boca, 0.16 * ve) * vivo, cierra: max(cierra * 0.96, sol * 0.1), alza: (max(alza, 0.115 * luna) + 0.012 * sin(doce * 0.83776)) * vivo, gira: (0.05 * ve * Math.sign(C[0]) - 0.05 * luna) * vivo };
}

/** Lo que cambia de un cuadro a otro en este aparato: a quién sigue y cuándo la tocaron. */
let antes = null, sigue = 0, ultimo = null, toque = -99, visto = 0;
export const tocaLaCara = () => { if (visto - toque > 5 || visto < toque) toque = visto; };
/** La pone al día. `tu`: por dónde va «Tú». */
export function caraViva(doce, tu) {
  const fase = UC.uFase.value, llena = paso(0.055, 0.03, abs(fase - 0.5)), h = haceLaCara(doce, { llena, claro: 1 - tope(U.uLluvia.value * 3), duerme: PROPIOS.uDuerme.value }), dt = tope(doce - visto, 0, 0.2); visto = doce;
  // Uno de cada tres trenes lo ve pasar, y le sonríe.
  { const t = U.uReloj.value, [x, y, z, k] = tren(t); if (k > 0.002 && floor((t + 14) / 64) % 3 === 1) { const [a, b] = hacia([x, y, z]), v = k * (1 - PROPIOS.uDuerme.value) * (1 - h.cierra); h.mira = [mezcla(h.mira[0], a, v), mezcla(h.mira[1], b, v)]; h.gira -= 0.045 * v; h.boca = max(h.boca, 0.14 * v); } }
  // Mientras «Tú» camina, lo sigue con los ojos; cuando llega, se queda viéndolo un momento.
  if (tu) { if (antes && hypot(tu.x - antes[0], tu.z - antes[2]) > 0.02 * dt * 30 && tu.y > 8) { ultimo = doce; } antes = [tu.x, tu.y, tu.z]; }
  const quiere = ultimo !== null && doce - ultimo < 3.5 && doce >= ultimo ? 1 : 0; sigue += (quiere - sigue) * (1 - Math.exp(-dt * 2.6));
  if (sigue > 0.002 && antes) { const [a, b] = hacia([antes[0], antes[1] + 2, antes[2]]); h.mira = [mezcla(h.mira[0], a, sigue), mezcla(h.mira[1], b, sigue)]; }
  // Al tocarla: sonríe con los ojos cerrados y dice que sí con la cabeza.
  const w = doce - toque; if (w > 0 && w < 4.6) { const k = rato(w, 0, 0.5, 3.4, 4.4); h.cierra = max(h.cierra, rato(w, 0.35, 0.75, 2.6, 3.1)); h.boca = max(h.boca, 0.3 * k); h.alza += 0.05 * k * sin(w * 4.2) ** 2; h.mira = h.mira.map((v) => v * (1 - k)); }
  PROPIOS.uCara.value.set(h.mira[0], h.mira[1], h.cierra, h.boca); PROPIOS.uGiro.value.set(h.alza, h.gira);
}
/** Dónde queda su cabeza, para su letrero y para el dedo. */
export const CABEZA = [8, 15.6, 44];
/** Un punto de su cabeza, con lo que la levanta y la gira. Lo usa quien le cuelga algo. */
export const enLaCabeza = ([x, y, z]) => { const { x: a } = PROPIOS.uGiro.value, dy = y - 12.4, dz = z - 33.5; return [x, 12.4 + dy * cos(a) + dz * sin(a), 33.5 + dz * cos(a) - dy * sin(a)]; };
