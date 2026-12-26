// (675) Lo que pone el pueblo cuando los tres hermanos andan entre sus casas. `reparten`: de 11:30 a 12:15, el cartero está en la calle de atrás y ellos le ayudan; la última carta es para la maestra, que la espera delante de su librería y se las lee. `comen`: de 12:15 a 13:30, la mesa y la banca frente a
// la panadería, y la panadera, que les guardó pan. Ellos se mueven aparte (tres.js), a la misma hora; mientras comen, otros tres de la plaza se van a almorzar a su casa: no se suma gente.
import { suelo } from './camina.js';
import { arma } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { CARTERO, delPan, HOJEA, LEE, lectura, MESA, PAN, PASA } from './tres-lugares.js';
import { Modelo, paso } from './util.js';

const { max, sin } = Math, entre = (a, b, c, d, u) => paso(a, b, u) * (1 - paso(c, d, u)), CALLE = [-47.35, 71.95], capas = (...l) => ({ capas: l.filter(([, k]) => k > 0.01) });

/** La mesa de dos tablas con el almuerzo: pupusas, curtido y fruta. */
function mesa() {
  const m = new Modelo(), w = MESA.largo, Y = MESA.tabla - 0.4;
  for (const x of [-w / 2 + 0.4, w / 2 - 0.4]) for (const z of [-0.45, 0.45]) m.cil(0.08, 0.1, Y, '#7a4a2b', { x, y: Y / 2, z, n: 8 });
  m.bloque(w, 0.12, 1.4, '#b97d43', { y: Y, r: 0.05 }).caja(w * 0.98, 0.03, 0.74, '#fff4de', { y: Y + 0.07 });
  for (let i = 0; i < 9; i++) m.caja((w * 0.98) / 18, 0.032, 0.74, '#d9573a', { x: ((i + 0.25) / 9 - 0.5) * w * 0.98, y: Y + 0.071 });
  const plato = (x, z, k) => m.en({ x, y: Y + 0.09, z }, () => { m.torno([[0, 0], [0.3, 0], [0.4, 0.06], [0.37, 0.07], [0.28, 0.03], [0, 0.03]], '#ffffff', { n: 22 }); for (let i = 0; i < k; i++) m.cil(0.25, 0.26, 0.055, i % 2 ? '#e8b45c' : '#dca24a', { x: 0.03 * (i % 2), y: 0.06 + i * 0.056, z: 0.02 * i, n: 18 }).esfera(0.05, '#a86a2a', { x: 0.1, y: 0.09 + i * 0.056, z: 0.08, sy: 0.2, n: 7 }); });
  plato(-2.3, -0.24, 2);
  plato(0, -0.24, 3);
  plato(2.45, -0.24, 1);
  m.en({ x: -1.15, y: Y + 0.09, z: 0.22 }, () => m.torno([[0, 0], [0.2, 0], [0.26, 0.42], [0.21, 0.42], [0.18, 0.06], [0, 0.06]], '#cfe8ea', { n: 18 }).cil(0.2, 0.18, 0.3, '#c2352f', { y: 0.2, n: 18 }));
  m.en({ x: 1.2, y: Y + 0.09, z: 0.2 }, () => { m.torno([[0, 0], [0.22, 0], [0.42, 0.18], [0.38, 0.2], [0.2, 0.05], [0, 0.05]], '#a8673c', { n: 20 }); for (const [x, y, z, c, r] of [[-0.14, 0.2, 0, '#f0a23a', 0.15], [0.13, 0.2, 0.07, '#d9452f', 0.14], [0.02, 0.21, -0.14, '#8fbf4a', 0.14], [0.02, 0.35, 0.02, '#f3c94a', 0.13]]) m.esfera(r, c, { x, y, z, n: 12 }); });
  return arma(m);
}
/** La banca, sin respaldo. */
function banca() {
  const m = new Modelo(), w = MESA.largo + 0.5, y = MESA.asiento - 0.465, n = 2;
  for (let i = 0; i < n; i++) m.bloque(w, 0.13, 0.42, i % 2 ? '#c48a4e' : '#b97d43', { y, z: (i - 0.5) * 0.45, r: 0.05 });
  for (const x of [-w / 2 + 0.4, 0, w / 2 - 0.4]) m.bloque(0.14, y, 0.78, '#8a5230', { x, y: y / 2, r: 0.04 });
  return arma(m);
}

/** @param {{ pieza: any, lleva: any, reloj: (t: number) => number, hoy: () => any, sombra: () => any, meta: (cual: string) => any }} con `hoy().carta`, a qué hora pasa la última carta de una mano a otra (tres-plan.js); `sombra`, lo que hace el pueblo a esa hora cualquier otro día; `meta`, la fiesta de una meta */
export function conLosTres({ pieza, reloj, hoy, sombra, meta }, PISO) {
  const seg = (t) => ((reloj(t) % 86400) + 86400) % 86400;
  /** El cartero, en la calle de atrás: reparte lo que le queda y, de vez en cuando, los saluda. A la hora de la última carta se la da al de la camisita y saca otra de su bolsón. */
  const enLaCalle = [CALLE[0], CALLE[1], 0.35, (t, s) => {
    const h = seg(t), c = hoy().carta, w = c ? h - c.sale : -99, da = entre(-1.8, -0.7, 0.55, 1.5, w), busca = entre(1.3, 2.2, 2.9, 3.8, w), libre = 1 - entre(-3.4, -2.2, 4, 5.2, w), u = h % 19, k = entre(1, 1.7, 5, 5.8, u) * libre, lee = entre(8, 9, 15, 16, u) * libre;
    s.suelta(w > 0 && w < 2.5 ? 0 : 1);
    return { manos: [null, capas([CARTERO.da, da], [CARTERO.busca, busca])], saluda: k, brazo: -1, baja: 0.55 * lee + 0.3 * busca, gira: 0.55 * max(k, 1 - libre) * (1 - busca) + 0.2 * sin(t * 0.4) * (1 - lee) * libre, mece: 0.3 * sin(t * 0.9) };
  }, { suyo: true, y: suelo(...CALLE) }];
  /** La maestra: lee su libro delante de la librería. Cuando le traen la carta la toma, se la lee a los tres y la guarda entre las páginas. */
  const enSuPuerta = [-21.2, 100.6, -0.2, (t, s) => {
    const c = hoy().carta, u = c ? seg(t) - c.c0 : -99;
    if (!c || u < -8 || u > c.dura + 3) return {};
    const l = lectura(u, c.dura), v = paso(-6, -4.6, u) * (1 - paso(c.dura, c.dura + 1.6, u)), q = c.llega - c.c0, toma = entre(q - 1.5, q - 0.4, q + 0.5, q + 1.5, u), mano = paso(q + 0.5, q + 1.5, u) * l.mano * (1 - l.saca), alza = entre(6.4, 7.2, 8.6, 9.4, l.w) + l.rien, lee = l.lee * (1 - alza);
    s.obj.rotation.y = -0.2 + 0.42 * v;
    // Lee, levanta la vista para verlos y sigue; al final se ríen los cuatro.
    return { manos: [null, capas([PASA.toma, toma], [HOJEA, l.saca], [LEE, mano * (1 - toma)])], saluda: 0, gira: v * (0.45 - 0.3 * lee), baja: 0.36 * lee + 0.24 * l.saca, cielo: 0.05 * v, mece: 0.25 * sin(t * 0.9) + 0.5 * l.rien * sin(t * 6), ladea: 0.05 * lee * sin(t * 1.9) + 0.08 * l.piden };
  }, { suyo: true }];
  /** La mesa con su banca. */
  const servida = () => [pieza('mesa de los tres', mesa, MESA.x, PISO, MESA.z), pieza('banca de los tres', banca, MESA.x, PISO, MESA.z - 1.95)];
  /** Festeja sin moverse de su sitio, encima de lo que estuviera haciendo: los brazos arriba y brincos enteros. `f`, para que no brinquen todos a la vez; `trae`, si lleva algo en las manos. */
  const festeja = (f, hace, trae = false) => (t, s) => {
    const h = hace?.(t, s) ?? {}, k = paso(0.5 + f, 1.3 + f, t), p = (t - 1.2 - f) * 1.6;
    return { ...h, manos: trae ? h.manos : [0, 1].map((i) => capas(...(h.manos?.[i]?.capas ?? []).map(([q, w]) => [q, w * (1 - k)]), [V.sube, k * (0.75 + 0.25 * sin(t * 5 + i + f * 7))])), saluda: 0, baja: (h.baja ?? 0) * (1 - k), gira: (h.gira ?? 0) * (1 - k), cielo: 0.4 * k, mece: 0.5 * sin(t * 2.4 + f * 5), brinca: p > 0 && Math.floor(p) % 3 < 2 ? p % 1 : 0, propio: true };
  };
  return {
    reparten: () => { const s = sombra(); return { ...s, estan: { ...s.estan, cartero: enLaCalle, maestra: enSuPuerta } }; },
    comen: () => ({
      fuera: ['globero', 'osezno', 'osezna', 'abuela'],
      estan: {
        cartero: enLaCalle,
        // Saca un pan de la canasta, se lo da al guía y los mira comer.
        panadera: [-27.75, 103.35, -1.05, (t) => {
          const { w } = delPan(seg(t) - 12.25 * 3600, 3600), saca = w < 0 ? 0 : entre(0.2, 0.9, 1.5, 2.2, w), da = w < 0 ? 0 : entre(1.7, PAN.da - 0.9, PAN.da + 0.6, PAN.da + 1.5, w), rie = entre(9, 9.8, 13, 14, w);
          return { manos: [{ capas: [[V.junta, max(0.02, 1 - da) * (1 - saca)], [V.vaso, saca * (1 - da)], [PASA.da, da]].filter(([, k]) => k > 0.01) }, null], baja: 0.45 * saca + 0.12 * da, gira: 0.1 * sin(t * 0.4) * (1 - da), ladea: 0.08 * rie, mece: 0.25 * sin(t * 1.1) + 0.3 * rie * sin(t * 5), saluda: 0 };
        }, { suyo: true }],
      },
      saca: servida,
    }),
    /**
     * La fiesta de una meta (de 6 a 24 segundos) cuando ellos andan entre las casas: nadie desaparece. Si reparten, el cartero y la maestra la celebran con ellos, cada uno donde está, y los demás hacen la rueda. Si comen, la
     * mesa se queda y el pueblo llega a los lados: así se les ve la cara a los tres.
     */
    meta(cual) {
      const g = meta(cual), con = hoy().turno;
      if (con === 'reparten') return { ...g, estan: { ...g.estan, cartero: [...enLaCalle.slice(0, 3), festeja(0.4, null, true), enLaCalle[4]], maestra: [...enSuPuerta.slice(0, 3), festeja(0.2, enSuPuerta[3], true), enSuPuerta[4]] } };
      if (con !== 'comen') return g;
      const { pescador } = g.estan;
      return { ...g, estan: { cartero: [...enLaCalle.slice(0, 3), festeja(0.4, null, true), enLaCalle[4]], abuela: [-42, 102.8, 0.24, festeja(0.1)], osezna: [-40.4, 105.6, 0.2, festeja(0.3)], musico: [-39.6, 100.9, 0.12, (t) => ({ toca: 1, mece: sin(t * 3), propio: true })], panadera: [-27.75, 103.35, -0.3, festeja(0)], osezno: [-26, 106, -0.15, festeja(0.5)], maestra: [-23.7, 101.3, -0.2, festeja(0.2, null, true)], globero: [-20, 101.8, -0.35, festeja(0.35)], pescador }, saca: () => [...g.saca(), ...servida()] };
    },
  };
}
