// El río de los meses y la cámara del tiempo (493). Los dos escenarios son fotos del valle en 3D; aquí van los datos, en las medidas de la foto
// (640 × 480): el farol de cada mes, la estela, la canoa en su muelle y el sendero encendido hasta la altura de cada día. La galería, la portada
// y los dos marcos de la tele pueden coexistir: cada una lleva su prefijo.
import { foto } from './foto.js';

/** @typedef {{ mes: string, nCompras: number, espesor: number }} Mes */
const f = (v) => +v.toFixed(1);
/** @type {[number, number]} */
const LAMINA = [640, 480];
const enlace = (cual) => { const u = new URL(`./foto-${cual}.webp`, import.meta.url); return u.pathname + new URL(import.meta.url).search; };
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// ================================================================ el río
// Doce muelles, de enero a diciembre. Dónde cae cada cosa en la foto lo escribe `valle3d/puertos.mjs`: la luz del farol, el centro del letrero,
// por dónde baja el agua (cada seis pasos del río) y a qué altura del recorrido queda cada muelle.
const FAROLES = [[142,120],[233,120],[336,120],[429,129],[397,207],[315,206],[223,206],[128,230],[192,361],[321,365],[418,364],[512,386]];
const LETREROS = [[185,136],[274,134],[376,136],[469,146],[439,221],[360,222],[268,220],[172,240],[142,378],[269,387],[366,384],[456,400]];
const AGUA = [[-138,98],[-118,101],[-99,104],[-79,107],[-59,110],[-40,114],[-21,119],[-3,124],[14,131],[31,138],[48,146],[66,153],[86,159],[106,163],[128,167],[151,169],[174,170],[198,170],[221,169],[244,167],[268,167],[291,167],[314,167],[338,168],[361,170],[385,172],[408,175],[431,179],[454,185],[473,195],[489,208],[494,224],[481,238],[462,248],[440,255],[415,258],[389,260],[364,261],[338,260],[312,258],[287,257],[261,257],[236,258],[210,260],[184,265],[161,274],[141,288],[130,306],[138,324],[155,339],[177,350],[204,356],[231,360],[259,362],[288,362],[316,361],[344,358],[372,358],[400,359],[429,361],[457,365],[485,372],[513,381],[540,392],[568,404],[596,417],[623,431],[652,446],[680,462],[710,479],[740,495]];
const EN = [14.98,19.18,23.31,27.02,35.0,38.5,41.86,44.8,50.68,54.53,58.03,61.67];
// La canoa se retrató en cada muelle, con su inclinación: qué trozo de la tira es (izquierda, ancho y alto) y dónde va (izquierda y arriba), a 1280.
const CANOAS = [[0,222,267,154,104],[160,417,263,156,104],[322,614,266,156,104],[484,788,286,154,105],[644,747,441,169,105],[819,565,442,171,105],[996,392,440,172,105],[1174,249,468,150,112],[1330,278,608,176,120],[1512,477,628,188,121],[1706,679,620,188,120],[1900,899,648,183,122]];

/** Los meses del libro que caen en el año del elegido: como mucho, los doce muelles de la foto. */
export function muelles(lista, i) {
  const anio = lista[i]?.mes.slice(0, 4);
  return lista.flatMap((m, k) => (m.mes.startsWith(anio) ? [k] : []));
}
const muelleDe = (mes) => Number(mes.mes.slice(5)) - 1;
/** Un punto del agua, a `t` pasos del nacimiento. */
const enElAgua = (t) => {
  const k = Math.min(AGUA.length - 2, Math.floor(t)), [x, y] = AGUA[k], [a, b] = AGUA[k + 1];
  return `${f(x + (a - x) * (t - k))} ${f(y + (b - y) * (t - k))}`;
};
/** El agua recorrida, desde el primer mes de ese año hasta la canoa. */
function estela(lista, i) {
  const [primero] = muelles(lista, i), hasta = EN[muelleDe(lista[i])] - 1.4;
  // Si el libro viene del año anterior, la canoa ya bajaba por el río.
  const desde = primero ? 5 : EN[muelleDe(lista[primero])] - 2.6;
  const pasos = [desde, ...AGUA.keys()].filter((t) => t >= desde && t < hasta), d = `M${[...pasos, hasta].map(enElAgua).join('L')}`;
  return `<path class="rv-estela" d="${d}"/><path class="rv-estela-luz" d="${d}"/>`;
}

function embarcadero(p, m, j, elegido) {
  const k = muelleDe(m), [x, y] = FAROLES[k], [a, b] = LETREROS[k], ab = k > 7, r = 9 + 17 * Math.sqrt(m.espesor);
  // El farol se enciende si ese mes hubo compras, y alumbra más cuanto más se compró. Con su letrero elegido, un filo de oro.
  const luz = m.nCompras
    ? `<g${elegido ? ' class="rv-lumbre"' : ''}><circle cx="${x}" cy="${y}" r="${f(r)}" fill="url(#${p}halo)"/></g><circle cx="${x}" cy="${y}" r="${ab ? 4 : 3.4}" fill="#fff3b4"/>`
    : '';
  return `<g data-i="${j}" class="pieza rv-embarcadero${elegido ? ' sel' : ''}">${luz}
    ${elegido ? `<rect class="rv-elegido" x="${a - (ab ? 20.5 : 17)}" y="${b - (ab ? 10 : 8.5)}" width="${ab ? 41 : 34}" height="${ab ? 20 : 17}" rx="3"/>` : ''}
    <circle cx="${f((x + a) / 2)}" cy="${f(Math.max(y, b) + 4)}" r="35" fill="transparent"/>
  </g>`;
}
/** Lo que cambia al elegir otro mes: la estela, los faroles y los nombres de los doce letreros. */
export function lucesDelRio(lista, i, p) {
  if (!lista[i]) return '';
  const visibles = muelles(lista, i), con = new Set(visibles.map((j) => muelleDe(lista[j])));
  const nombres = LETREROS.map(([x, y], k) => `<text x="${x}" y="${y + (k > 7 ? 5 : 4)}"${k > 7 ? ' class="rv-cerca"' : ''}${con.has(k) ? '' : ' opacity=".42"'}>${MES[k]}</text>`).join('');
  return `${estela(lista, i)}<g class="rv-meses" text-anchor="middle">${nombres}</g>${visibles.map((j) => embarcadero(p, lista[j], j, j === i)).join('')}`;
}
/** La canoa en el muelle de ese mes. */
export function canoa(mes) {
  if (!mes) return '';
  const [t, x, y, an, al] = CANOAS[muelleDe(mes)];
  return `<ellipse cx="${(x + an * 0.52) / 2}" cy="${f((y + al * 0.86) / 2)}" rx="${f(an * 0.2)}" ry="${f(al * 0.075)}" fill="#0b3b66" opacity=".34"/>
    <svg class="rv-bote" x="${x / 2}" y="${y / 2}" width="${an / 2}" height="${al / 2}" viewBox="${t} 0 ${an} ${al}"><image href="${enlace('canoas')}" width="2089" height="122"/></svg>`;
}

export function viajeRio(lista, { sel = null, p = 'viaje-' } = {}) {
  const i = sel ?? lista.length - 1;
  return foto('gal-rio', LAMINA, 'rv-rio', '', `<defs><radialGradient id="${p}halo"><stop stop-color="#fff6c4"/><stop offset=".3" stop-color="#ffdc74" stop-opacity=".78"/><stop offset=".62" stop-color="#ffb347" stop-opacity=".34"/><stop offset="1" stop-color="#ff9d2e" stop-opacity="0"/></radialGradient></defs>
    <g class="rv-muelles">${lucesDelRio(lista, i, p)}</g>
    <g class="rv-barca" pointer-events="none">${canoa(lista[i])}</g>`);
}

// ================================================================ la cámara del tiempo
// La misma montaña en dos fechas: a la izquierda de la raya, la primera, y a la derecha, la segunda. Cada mitad es la foto de la estación de su
// fecha, con el sendero encendido hasta la altura que tenía el saldo ese día.
/** El centro del sendero y sus dos bordes, del pie a la cumbre, a pasos iguales de altura (lo escribe `valle3d/fotos.py`). */
const TRAZA = [[90,411,63,409,119,414],[137,408,109,406,167,410],[179,404,151,403,209,407],[216,402,189,400,246,403],[251,399,224,397,280,400],[282,396,257,395,310,397],[314,393,294,391,336,394],[349,388,331,386,368,389],[385,381,380,380,391,383],[419,369,394,368,446,369],[412,358,384,358,440,358],[395,359,367,359,422,359],[376,359,353,359,399,359],[353,356,332,356,372,356],[332,354,310,354,354,354],[314,353,293,353,334,353],[293,350,276,350,310,350],[272,347,254,347,290,347],[254,344,234,344,273,344],[243,338,220,338,266,338],[291,317,297,318,285,315],[310,312,308,313,310,310],[328,307,325,308,330,305],[346,302,345,303,348,300],[364,297,363,299,366,295],[383,292,380,294,385,290],[399,285,383,287,416,284],[404,274,381,274,426,274],[395,265,381,264,409,267],[383,264,365,262,400,265],[374,263,355,262,392,264],[366,263,348,262,384,264],[358,262,341,261,374,264],[349,261,333,259,364,262],[339,259,324,257,352,261],[327,256,317,253,337,258],[316,250,301,248,332,251],[315,240,299,242,332,240],[322,238,307,240,338,237],[330,237,317,239,344,235],[365,223,375,226,356,221],[378,218,373,221,383,215],[387,216,373,218,402,213],[399,212,397,215,400,208],[411,205,406,209,416,202],[417,199,399,199,434,199],[413,195,398,193,428,196],[408,192,392,192,422,194],[401,191,388,189,415,192],[394,186,389,182,398,190],[384,179,374,176,394,182],[378,176,364,175,392,177],[374,175,359,174,388,176],[370,173,355,172,384,174],[367,170,352,170,381,171],[367,166,353,167,381,164],[372,159,364,162,380,156],[378,151,375,155,381,146],[385,142,385,146,385,137],[392,133,381,137,402,130],[396,129,383,131,409,127]];
/** La estación de una fecha: flor en la seca, lluvia de mayo a octubre, viento en noviembre y enero, y diciembre. */
export const estacionDe = (fecha) => ['viento', 'flor', 'flor', 'flor', 'lluvia', 'lluvia', 'lluvia', 'lluvia', 'lluvia', 'lluvia', 'viento', 'diciembre'][Number(fecha.slice(5, 7)) - 1];
const enSenda = (alto) => {
  const t = Math.min(1, Math.max(0, alto)) * (TRAZA.length - 1), k = Math.min(TRAZA.length - 2, Math.floor(t));
  return { k, q: TRAZA[k].map((v, n) => v + (TRAZA[k + 1][n] - v) * (t - k)) };
};
/** El contorno del tramo recorrido, algo más ancho que el camino. */
function recorrido(alto) {
  const { k, q } = enSenda(alto), pasos = [...TRAZA.slice(0, k + 1), q];
  const lado = (n) => pasos.map((v) => { const dx = v[n] - v[0], dy = v[n + 1] - v[1], u = 1.6 + 4 / (Math.hypot(dx, dy) || 1); return `${f(v[0] + dx * u)} ${f(v[1] + dy * u)}`; });
  return `M${[...lado(2), ...lado(4).reverse()].join('L')}Z`;
}
function mitad(p, { fecha, alto }) {
  const cual = `gal-${estacionDe(fecha)}`, { q: [x, y] } = enSenda(alto), foto_ = (c) => `<image href="${enlace(c)}" width="640" height="480"/>`;
  return `${foto_(cual)}${alto > 0 ? `<g clip-path="url(#${p}senda)">${foto_(`${cual}-luz`)}</g>` : ''}
    <g transform="translate(${f(x)} ${f(y)})"><circle r="17" fill="url(#${p}luz)"/><circle class="rv-punta" r="5.2"/></g>`;
}

/**
 * @param {{ fecha: string, alto: number, dice: string }[]} dias la fecha de cada mitad, su altura en la montaña (0 a 1) y su rótulo
 * @param {{ p?: string, corte?: number }} [opciones] `corte`: qué parte del ancho enseña la primera fecha, de 0 a 100
 */
export function camaraTiempo(dias, { p = 'camara-', corte = 50 } = {}) {
  const x = f(6.4 * corte), [a, b] = dias;
  const defs = dias.map((d, k) => `<clipPath id="${p}${k}senda"><path d="${recorrido(d.alto)}"/></clipPath><radialGradient id="${p}${k}luz"><stop stop-color="#fff4c0" stop-opacity=".95"/><stop offset=".45" stop-color="#ffc85a" stop-opacity=".5"/><stop offset="1" stop-color="#ffab35" stop-opacity="0"/></radialGradient>`).join('');
  const rotulo = ({ dice }, der) => {
    const an = f(dice.length * 7.4 + 22);
    return `<g transform="translate(${der ? 624 : 16} 16)"><g class="rv-dia"><rect x="${der ? -an : 0}" width="${an}" height="28" rx="14"/><text x="${der ? -11 : 11}" y="19"${der ? ' text-anchor="end"' : ''}>${dice}</text></g></g>`;
  };
  return `<svg class="rv-camara" viewBox="0 0 640 480" aria-hidden="true" focusable="false">
    <defs>${defs}<clipPath id="${p}corte"><rect class="rv-corte" width="${x}" height="480"/></clipPath></defs>
    <g class="rv-despues">${mitad(`${p}1`, b)}${rotulo(b, true)}</g>
    <g class="rv-antes" clip-path="url(#${p}corte)">${mitad(`${p}0`, a)}${rotulo(a, false)}</g>
    <path class="rv-linde" d="M${x} 0V480"/>
  </svg>`;
}
