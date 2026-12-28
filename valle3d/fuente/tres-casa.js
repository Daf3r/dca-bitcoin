// (680) Lo que los tres hermanos tienen siempre en su sitio, en el valle de siempre: su nieve, la manta, la tablita, la trampilla y las dos puertas de la bodega. Otro mapa trae lo suyo (`<mundo>/tres-casa.js`), con
// los mismos nombres. Cómo es cada pieza, en `tres-cosas.js`; dónde va, en `tres-lugares.js`; aquí solo se junta.
import { alero, almohada, bodega, manta, nieveDeEscalera, osoDeNieve, pescado, salpicadura, tablado, tablita, trampilla } from './tres-cosas.js';
import { ESCALERA, PUESTOS, TABLADO } from './tres-lugares.js';

/** Las puertas de abajo: dónde va cada una; `lejos`, si del pueblo no se ve. */
export const PUERTAS = { bodega: { sitio: PUESTOS.bodega }, postigo: { sitio: PUESTOS.postigo, lejos: true } };
/** Lo que no se mueve. `m`, lo que es de una pieza; `v`, lo que de noche va encendido. Devuelve dónde brilla cada farol, [x, y, z, cuánto]. */
export function casa(m, v) {
  const en = ([x, y, z, ry], f) => m.en({ x, y, z, ry }, f);
  en(PUESTOS.alero, () => alero(m));
  nieveDeEscalera(m, ESCALERA);
  en(PUESTOS.trampilla, () => trampilla(m));
  en(PUESTOS.manta, () => manta(m, TABLADO, TABLADO.z - PUESTOS.manta[2]));
  en(PUESTOS.almohada, () => almohada(m));
  en([TABLADO.x, PUESTOS.manta[1] + 0.01 - TABLADO.baja, TABLADO.z, 0], () => tablado(m, TABLADO));
  en(PUESTOS.tablita, () => tablita(m));
  en(PUESTOS.osoDeNieve, () => osoDeNieve(m));
  for (const [cual, mar] of [['bodega', false], ['postigo', true]]) { const [x, y, z, ry] = PUESTOS[cual]; m.en({ x, y, z, ry }, () => v.en({ x, y, z, ry }, () => bodega(m, v, mar))); }
  return [PUESTOS.bodega, PUESTOS.postigo].map(([x, y, z, r]) => [x + Math.sin(r) * 1.05, y + 3.7, z + Math.cos(r) * 1.05, 2.6]);
}
/** Quienes andan con ellos a ratos y no son del pueblo: aquí, nadie. */
export const CON_ELLOS = [];
/** Lo que se mueve con un rato (`RATOS[r].cosas`): el pescado que se les va y su salpicadura. @param {(f: (m: any) => void) => any} suelta @param {any} agua su material */
export function cosasDeRato(suelta, agua) {
  const pez = suelta(pescado), salta = salpicadura(0.8, agua);
  salta.malla.geometry.addGroup(0, Infinity, 0); // así nadie la simplifica ni la junta con otras: cambia en cada cuadro
  pez.visible = false;
  return {
    piezas: [pez, salta.malla],
    mueve(c) {
      const { pescado: p, salpica: s } = c ?? {};
      pez.visible = Boolean(p);
      if (p) { pez.position.set(...p.p); pez.rotation.set(...p.r); pez.scale.setScalar(p.s); }
      if (s) salta.malla.position.set(...s.p);
      salta.mueve(s?.k ?? 0);
    },
  };
}
