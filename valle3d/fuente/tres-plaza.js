// (675) Lo que pone el pueblo cuando los tres hermanos andan entre sus casas. `reparten`: de 11:30 a 12:15, el cartero está en la calle de atrás y ellos le ayudan. `comen`: de 12:15 a 13:30, la mesa y la banca frente a
// la panadería, y la panadera, que les guardó pan. Ellos se mueven aparte (tres.js), a la misma hora; mientras comen, otros tres de la plaza se van a almorzar a su casa: no se suma gente.
import { suelo } from './camina.js';
import { arma } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { delPan, MESA, PAN, PASA } from './tres-lugares.js';
import { Modelo, paso } from './util.js';

const { max, sin } = Math, entre = (a, b, c, d, u) => paso(a, b, u) * (1 - paso(c, d, u)), CALLE = [-47.9, 72.2];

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

/** @param {{ pieza: any, lleva: any, reloj: (t: number) => number, sombra: () => any }} con `sombra`, lo que hace el pueblo a esa hora cualquier otro día */
export function conLosTres({ pieza, reloj, sombra }, PISO) {
  const seg = (t) => ((reloj(t) % 86400) + 86400) % 86400;
  /** El cartero, en la calle de atrás: reparte lo que le queda y, de vez en cuando, los saluda. */
  const enLaCalle = [CALLE[0], CALLE[1], 0.35, (t) => { const u = seg(t) % 19, k = entre(1, 1.7, 5, 5.8, u), lee = entre(8, 9, 15, 16, u); return { saluda: k, brazo: -1, baja: 0.55 * lee, gira: 0.55 * k + 0.2 * sin(t * 0.4) * (1 - lee), mece: 0.3 * sin(t * 0.9) }; }, { suyo: true, y: suelo(...CALLE) }];
  return {
    reparten: () => { const s = sombra(); return { ...s, estan: { ...s.estan, cartero: enLaCalle } }; },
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
      saca: () => [pieza('mesa de los tres', mesa, MESA.x, PISO, MESA.z), pieza('banca de los tres', banca, MESA.x, PISO, MESA.z - 1.95)],
    }),
  };
}
