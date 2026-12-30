// (841) La cría de la montaña, viva: su cuerpo (cria-forma.js), lo que se ve de ella bajo el agua (cria-piel.js) y el ruedo que hace en el mar (cria-agua.js), puestos donde diga su día (cria-dia.js).
import * as T from 'three';
import { ruedo } from './cria-agua.js';
import { cos, haceLaCria, mezcla, paso, rato, sin, TAU, tope } from './cria-dia.js';
import { cria as cuerpo } from './cria-forma.js';
import { bajoElAgua, pielDeCria, pose } from './cria-piel.js';
import { AGUA } from './terreno.js';

/** Su talla: con la cabeza, unos catorce metros, como una casa del pueblo. Cuánto tarda una brazada, en segundos: entran justas en la hora, y así nada brinca al dar la siguiente. */
const TALLA = 1.3, BRAZADA = 3600 / 1000, FLOTA = 3600 / 720, RESPIRA = 3600 / 500, OLITA = 3600 / 1800, SACUDE = 3600 / 4500;
export function cria() {
  const G = new T.Group(), P = pose(), arriba = cuerpo(pielDeCria(P)), abajo = new T.Mesh(arriba.geometry, bajoElAgua(P)), agua = ruedo(), E = new T.Group();
  arriba.receiveShadow = true; arriba.frustumCulled = abajo.frustumCulled = false; abajo.renderOrder = 6; abajo.layers.set(1); agua.layers.set(1);
  E.rotation.order = 'YXZ'; E.add(arriba, abajo); G.add(E, agua); E.scale.setScalar(TALLA); agua.scale.set(TALLA, 1, TALLA);
  /** Cuándo la tocaron: contesta parándose a saludar. Dormida, solo entreabre los ojos. */
  let toque = -99;
  /** `s`, los segundos de esta hora; `doce`, los del día. */
  const mueve = (s, doce) => {
    const q = haceLaCria(doce), tk = s - toque, oye = tk >= 0 && tk < 9 ? rato(tk, 0, 1.8, 6, 8.6) : 0, puede = oye * (1 - q.duerme) * (1 - max2(q.hunde, q.asoma, q.burbuja)); q.saluda = max2(q.saluda, puede); q.va *= 1 - puede;
    const a = (s / BRAZADA) * TAU, f = (s / FLOTA) * TAU, r = (s / RESPIRA) * TAU, h = (s / OLITA) * TAU, z = (s / SACUDE) * TAU, { va, saluda: S, hunde: B, duerme: D, asoma: A, pica: C } = q, calma = (1 - va) * (1 - S);
    // A su mamá la busca con los ojos y volviendo la cabeza hacia ese lado: 1, a su izquierda; -1, a su derecha.
    const alla = atan2(MAMA[0] - q.x, MAMA[1] - q.z) - q.ry, busca = q.busca * (1 - puede) * sign(sin(alla));
    // El cuerpo: flota y se mece; en cada brazada sube un poco; para saludar se para en el agua, con el pecho afuera.
    const y = AGUA + TALLA * (mezcla(0.05 * sin(f), 0.09 * sin(a + 2.2), va) - 0.02 * D + 0.05 * sin(r) * D + 0.9 * S - 5.4 * B - 2.2 * A * (1 - B));
    E.position.set(q.x, y, q.z);
    E.rotation.set(-0.05 * va + 0.05 * va * sin(a + 1.2) + 0.018 * sin(f + 1) * (1 - va) - 1.02 * S + 0.62 * C + 0.06 * B * (1 - A) - 0.16 * A * (1 - B), q.ry + 0.04 * sin(f * 0.5) * calma, 0.03 * sin(f * 0.5 + 2) + 0.05 * S * sin(h));
    // La cabeza va siempre al frente, aunque el cuerpo se pare; de noche se recuesta en el agua.
    P.uCab.value.set(0.10 * sin(f * 0.5 + 1) * calma + 0.10 * q.ladea + 0.3 * busca + 0.12 * q.sacude * sin(z + 1) + 0.12 * S * sin(h * 0.5), -0.10 * va - 0.06 * va * sin(a + 1.2) + 0.03 * sin(f) * calma - 0.86 * S - 0.16 * B * (1 - A) + 0.12 * C - 0.14 * A - 0.1 * D, 0.05 * sin(f * 0.5) * calma + 0.10 * S * sin(h * 0.5 + 0.6) + 0.19 * q.ladea + 0.2 * q.sacude * sin(z), -0.18 * D + 0.1 * S);
    for (const i of [0, 1]) {
      const hola = sin(h + (i ? 0.5 : 0)), p = P.uAla.value[i];
      const nada = [-0.20 + 0.40 * sin(a), 0.42 * sin(a - 0.9), 0.02 + 0.22 * cos(a + 0.35), 0.16 * cos(a - 0.5)], flota = [-0.16 + 0.05 * sin(f + i), 0.06 * sin(f + i - 0.8), -0.12 + 0.03 * sin(f * 0.5), 0.05], saluda = [0.20 + 0.10 * hola, 0.16, 0.72 + 0.30 * hola, 0.34 + 0.24 * sin(h + (i ? 0.5 : 0) - 0.9)], duerme = [-0.14, 0.02 * sin(r), -0.42, -0.25], hunde = [0.55, 0.3, -0.3, -0.2];
      p.fromArray(nada.map((v, k) => mezcla(mezcla(mezcla(mezcla(flota[k], v, va), saluda[k], S), duerme[k], D), hunde[k], tope(C) * (1 - va))));
      P.uTuerce.value.setComponent(i, mezcla(0.55 * cos(a), 0, 1 - va) - 0.65 * S);
    }
    P.uTimon.value.set(-0.12 + 0.10 * sin(a + 2) * va + 0.05 * sin(f) - 0.2 * S, -0.12 + 0.10 * sin(a + 2.6) * va + 0.05 * sin(f + 1) - 0.2 * S, 0.12 * sin(a * 0.5) * va);
    const fp = (s + 2.1) % 5; P.uPar.value = tope(max2(D * (1 - 0.7 * oye), paso(0, 0.12, fp) * paso(0.42, 0.2, fp), 0.12 * S));
    // Ladea la cabeza y mira con curiosidad; al saludar se ríe, y al salir del agua coge aire. En la playa ve a las tortuguitas.
    P.uMira.value.set(0.16 * q.ladea + 0.3 * busca, 0.07 * Math.abs(q.ladea) + 0.1 * Math.abs(busca) - 0.15 * q.playa * (1 - S)); P.uBoca.value = tope(max2(S * (0.62 + 0.1 * sin(h)), 0.45 * q.sacude, 0.22 * Math.abs(busca), 0.2 * q.ladea)) * (1 - D); P.uMoja.value = S;
    agua.userData.pon(q, { alto: tope(1 - B * 1.3), va: va * (1 - B), S, cara: Math.max(D, A), sombra: B, burbuja: q.burbuja, aro: q.aro });
  };
  G.userData = { mueve, donde: haceLaCria, pose: P, cuerpo: E, toca: (s) => { if (s - toque > 8 || s < toque) toque = s; }, /** Dónde tiene la cabeza y el lomo, en el valle. */ cabeza: (v) => E.localToWorld(v.set(0, 2.5, 6.3)), lomo: (v) => E.localToWorld(v.set(0, 1, 0)) };
  return G;
}
const { atan2, sign } = Math, MAMA = [8, 44];
const max2 = (...a) => Math.max(...a);
