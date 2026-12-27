// Los tres hermanos en la ola: arma `h-ola`, que es `m-ola-c` con los tres de pie (hermanos.mjs, tal cual) y con lo suyo de aquí (montes/hermanos-ola.js). El guion de sus escenas está en guion-hermanos-ola.mjs.
import { readFileSync } from 'node:fs';
import { conHermanos } from './hermanos.mjs';

const lee = (n) => readFileSync(new URL(`./montes/${n}.js`, import.meta.url), 'utf8');
const cambia = (t, de, a) => { if (!t.includes(de)) throw new Error(`no encuentro «${de.slice(0, 90)}»`); return t.replace(de, () => a); };
export const hermanosEnLaOla = (V) => {
  const W = { 'm-volcan-c': {}, 'm-reino-b': V['m-ola-c'], 'm-hoy': {}, '': {} }; conHermanos(W);
  // La puerta redonda y el paso con luz son los de la ceiba: se traen de su archivo, sin lo demás.
  const c = lee('hermanos-ceiba'), ayudas = c.slice(c.indexOf('/** Un paso con luz adentro'), c.indexOf('const DE_LA_CEIBA'));
  V['h-ola'] = { ...W['h-reino'], 'enseres-ano.js': [...W['h-reino']['enseres-ano.js'], (t) => cambia(cambia(t, 'export const EN_MANO_ANO = {', `${ayudas}\n${lee('hermanos-ola')}\nexport const EN_MANO_ANO = {`), '...DE_LOS_TRES,', '...DE_LOS_TRES, ...DE_LA_OLA,')] };
};
