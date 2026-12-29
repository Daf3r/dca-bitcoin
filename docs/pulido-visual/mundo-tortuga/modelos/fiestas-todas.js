// Las fiestas de la tortuga, juntas: de la fecha sale cuál toca, se arma la primera vez y se guarda o se saca entera. El resto del año no pesa.
import * as T from 'three';
import { U } from './materiales.js';
import { navidadDeLaTortuga } from './fiestas-navidad.js';
import { santaEnLaTortuga } from './fiestas-santa.js';
import { agostoEnLaTortuga } from './fiestas-agosto.js';
import { anoNuevoEnLaTortuga, metaEnLaTortuga } from './fiestas-meta.js';
import { difuntosEnLaTortuga, pascuaEnLaTortuga, septiembreEnLaTortuga } from './fiestas-resto.js';
const HACE = { navidad: navidadDeLaTortuga, ano: anoNuevoEnLaTortuga, santa: santaEnLaTortuga, pascua: pascuaEnLaTortuga, agosto: agostoEnLaTortuga, septiembre: septiembreEnLaTortuga, difuntos: difuntosEnLaTortuga, meta: metaEnLaTortuga };
/** El domingo de Pascua de un año, en días desde el 1 de marzo. */
const pascua = (a) => { const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7; return 28 + i - j; };
/** Qué fiesta toca: la de una meta manda; lo demás, por la fecha. */
export function queFiesta({ hoy, turno = '', navidad, meta, fiesta }) {
  if (fiesta !== undefined) return fiesta; if (meta) return 'meta'; if (/^f31-(doce|espera)/.test(turno)) return 'ano'; if (navidad) return 'navidad'; if (!hoy) return '';
  const [a, m, d] = hoy.split('-').map(Number), md = m * 100 + d, s = m === 3 ? d : m === 4 ? d + 31 : -99, p = pascua(a);
  return s === p ? 'pascua' : s >= p - 7 && s < p ? 'santa' : md >= 801 && md <= 806 ? 'agosto' : md >= 907 && md <= 915 ? 'septiembre' : md === 1101 || md === 1102 ? 'difuntos' : '';
}
export function fiestasDeLaTortuga() {
  const G = new T.Group(), hechas = {}; let cual = '';
  return Object.assign(G, {
    pon(dia) { const q = queFiesta(dia); for (const k of Object.keys(hechas)) hechas[k].visible = false; U.uFiK.value.set(0, 0, 0); if (cual !== q) cual = q; if (!q || !HACE[q]) return; if (!hechas[q]) G.add(hechas[q] = HACE[q]()); hechas[q].visible = true; hechas[q].userData.pon?.(dia); },
    /** `t`, el reloj de la escena; `doce`, los segundos desde la medianoche del 31 (negativos antes). */
    mueve(t, doce = -600) { if (cual && hechas[cual]) hechas[cual].userData.mueve?.(t, doce); },
  });
}
