// Los tres hermanos en la ceiba: arma `h-ceiba`, que es `m-ceiba-a` con los tres de pie (hermanos.mjs, tal cual) y con lo suyo de aquí (montes/hermanos-ceiba.js).
// El guion de sus escenas está en guion-hermanos-ceiba.mjs. No cambia nada del mapa ni de los otros tres guiones.
import { readFileSync } from 'node:fs';
import { conHermanos } from './hermanos.mjs';

const lee = (n) => readFileSync(new URL(`./montes/${n}.js`, import.meta.url), 'utf8');
const cambia = (t, de, a) => { if (!t.includes(de)) throw new Error(`no encuentro «${de.slice(0, 90)}»`); return t.replace(de, () => a); };
export const hermanosEnLaCeiba = (V) => {
  const W = { 'm-volcan-c': {}, 'm-reino-b': V['m-ceiba-a'], 'm-hoy': {}, '': {} }; conHermanos(W);
  V['h-ceiba'] = { ...W['h-reino'], 'enseres-ano.js': [...W['h-reino']['enseres-ano.js'], (t) => cambia(cambia(t, 'export const EN_MANO_ANO = {', `${lee('hermanos-ceiba')}\nexport const EN_MANO_ANO = {`), '...DE_LOS_TRES,', '...DE_LOS_TRES, ...DE_LA_CEIBA,')] };
};
