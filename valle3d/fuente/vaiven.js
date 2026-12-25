// (610) El perro y el gato de la plaza, cuando les toca estar en otra parte. Antes se esfumaban; ahora se van a pie desde donde los pille (al
// monte, por el callejón de la ceiba, al otro lado del tejado) y vuelven por el mismo camino. Mientras están en su sitio los lleva el reloj,
// como siempre; al volver esperan sentados hasta que su paseo del reloj también pasa por casa.
import { cerca, estado, guion } from './andanzas.js';
import { conGente, mapa, ruta } from './camina.js';
import { paso } from './util.js';

const LEVANTA = 0.45, SIENTA = 0.7, { hypot } = Math;
/** El camino por la plaza rodeando lo que estorba y a quien esté parado; `sale`, por qué callejón. Sin el punto de partida. */
export const porLaPlaza = (de, a, gente = [], sale = null) => ruta(conGente(mapa(), gente), de, a, { sale }).slice(1);
/** Los pasos de quien se levanta y se va, y los de quien llega y se sienta. */
export const irse = (d, pasos, op) => guion([{ nace: [d.x, d.y, d.z], ry: d.ry }, ...(d.sienta > 0.02 ? [{ fijo: LEVANTA * d.sienta, hace: 'levanta' }] : []), ...pasos], { ...op, ciclo: 0, falta: 0 });
export const llegar = (nace, pasos, ry, op) => guion([{ nace }, ...pasos, { fijo: SIENTA, hace: 'sienta', mira: ry }], { ...op, ciclo: 0, falta: 0 });

/**
 * Quién lo lleva en cada momento. `ida(d)` y `vuelta()` dan sus guiones; `casa`: su sitio, sentado.
 * @param {{ ida: (d: any) => ReturnType<typeof guion>, vuelta: () => ReturnType<typeof guion>, casa: any }} op
 */
export function vaiven({ ida, vuelta, casa }) {
  const o = estado();
  let modo = 'esta', desde = 0, g = null, sienta0 = 1, fin = casa;
  const empieza = (m, cual, t) => { modo = m; g = cual; desde = t; };
  /** A los `u` segundos del guion, o nulo si ya acabó. */
  const en = (u) => { if (u < 0 || u >= g.dura) return null; g.en(u, o); o.sienta = o.hace === 'levanta' ? sienta0 * (1 - paso(0, LEVANTA * sienta0, u)) : o.hace === 'sienta' ? paso(0, SIENTA, o.u) : 0; return o; };
  return {
    /** Dónde está a los `t` segundos: `d` es lo que dice el reloj. Nulo si no está. `yaEsta`: de golpe, sin verlo ir ni venir. */
    mueve(t, toca, d, yaEsta = false) {
      if (yaEsta) modo = toca ? 'esta' : 'fuera';
      // En el aire no cambia de idea: primero cae.
      if (modo === 'esta' && !toca && !d.vuela) { sienta0 = d.sienta; empieza('seVa', ida(d), t); }
      if (modo === 'seVa') { const q = en(t - desde); if (q) return q; modo = 'fuera'; }
      if (modo === 'fuera') { if (!toca) return null; fin = { ...casa }; empieza('vuelve', vuelta(), t); }
      if (modo === 'vuelve') {
        const q = en(t - desde);
        // Si su sitio se mece (la barca), el último brinco cae donde esté ahora.
        if (q) { const k = paso(g.dura - 1.4, g.dura - 0.75, t - desde); for (const c of ['x', 'y', 'z', 'ry']) q[c] += (casa[c] - fin[c]) * k; return q; }
        modo = 'espera';
      }
      if (modo === 'espera') {
        if (toca && !(hypot(d.x - casa.x, d.z - casa.z) < 0.15 && d.sienta > 0.97 && Math.abs(cerca(d.ry, casa.ry)) < 0.1)) return Object.assign(o, estado(), casa, { fuera: false, sienta: 1 });
        if (!toca) { sienta0 = 1; empieza('seVa', ida({ ...casa, sienta: 1 }), t); return en(0); }
        modo = 'esta';
      }
      return d;
    },
    get modo() { return modo; },
  };
}
