// Las cuatro horas, y la luz de la tarde de lluvia, que se mezcla con ellas (clima.js). Los colores del cielo son los de la app (`cielo.js: P`); la luz se ajusta para que la roca, el prado y los osos
// queden como en su paleta (`macizo.js`). `cuarto` es la pared que hay detrás de la maqueta (622). Al cambiar de hora se mezclan poco a poco.
import * as T from 'three';
import { rayo, OJO } from './encuadre.js';
import { AIRE } from './mundo.js';
import { mezcla, paso } from './util.js';

const hacia = (px, py) => rayo(px, py, 100).sub(OJO).normalize();
export const HORAS = {
  amanecer: {
    cuarto: '#f6dcc6', cielo: ['#86b6d4', '#b4d0d8', '#f3dcc3', '#ffc596', '#fb9d78'], astro: '#fff4dc', halo: '#ffdcae', haloF: 0.75, astroEn: hacia(1625, 318), astroR: 0.03,
    luz: '#ffcf9f', luzF: 2.85, luzDe: new T.Vector3(0.86, 0.36, 0.5), cenit: '#c3cdf0', suelo: '#b0908c', cenitF: 1.72, relleno: '#a9b8ea', rellenoF: 0.5,
    niebla: '#f1cdb4', nieblaSol: '#ffe0b4', nieblaD: 0.00115, agua: '#6d9db4', aguaBaja: '#c9c0b4', rio: '#4a87b4', rioBajo: '#a9cbe0', espuma: '#fff6ea', brillo: '#ffeacb', nube: '#fff0e4', nubeS: '#dba79e', noche: 0.16, estrellas: 0.05, sat: 1.08, exp: 1.0, faroles: 0.4, tinte: new T.Vector3(1.03, 0.95, 1.05),
  },
  lluvia: {
    cuarto: '#bccbd6', cielo: ['#57718c', '#70899c', '#93a8b0', '#b7c3c0', '#d2d3c4'], astro: '#eef2ee', halo: '#dfe6e0', haloF: 0.16, astroEn: hacia(1610, 200), astroR: 0.03,
    luz: '#dfe9f0', luzF: 1.55, luzDe: new T.Vector3(0.6, 0.78, 0.44), cenit: '#bed2e2', suelo: '#8d978c', cenitF: 2.05, relleno: '#9db6d0', rellenoF: 0.5,
    niebla: '#a7b8bf', nieblaSol: '#c6d0cd', nieblaD: 0.0014, agua: '#3f7486', aguaBaja: '#7ba7a6', rio: '#2f6c92', rioBajo: '#7caec2', espuma: '#eef6f8', brillo: '#d5e4e9', nube: '#b1bec8', nubeS: '#697a8c', noche: 0.2, estrellas: 0, sat: 1.04, exp: 1.0, faroles: 0.75, tinte: new T.Vector3(0.95, 1.02, 1.03),
  },
  dia: {
    cuarto: '#f4e8d0', cielo: ['#5fbccd', '#8fd6db', '#c4ebdf', '#fdebc0', '#ffd9a0'], astro: '#fff0b4', halo: '#ffdf8c', haloF: 0.5, astroEn: hacia(1610, 200), astroR: 0.03,
    luz: '#ffeccb', luzF: 3.35, luzDe: new T.Vector3(0.7, 0.66, 0.42), cenit: '#c3e4f2', suelo: '#b3b184', cenitF: 1.62, relleno: '#a9cfe6', rellenoF: 0.42,
    niebla: '#bfe3dc', nieblaSol: '#ffeec4', nieblaD: 0.00076, agua: '#159aa6', aguaBaja: '#6fd3c4', rio: '#1c84b4', rioBajo: '#5cc3dc', espuma: '#f6fdff', brillo: '#ffffff', nube: '#ffffff', nubeS: '#c9dfe6', noche: 0, estrellas: 0, sat: 1.1, exp: 1.0, faroles: 0, tinte: new T.Vector3(1, 1, 1),
  },
  tarde: {
    cuarto: '#efbd98', cielo: ['#2a2159', '#4f2d70', '#8f4176', '#ec7565', '#ffbb66'], astro: '#ffe9ae', halo: '#ffb45e', haloF: 0.85, astroEn: hacia(1615, 268), astroR: 0.031,
    luz: '#ffa67a', luzF: 3.2, luzDe: new T.Vector3(0.9, 0.34, 0.4), cenit: '#a284d6', suelo: '#8e5f7c', cenitF: 1.75, relleno: '#7a6cc8', rellenoF: 0.5,
    niebla: '#c97c94', nieblaSol: '#ffb27a', nieblaD: 0.00105, agua: '#6f5c9c', aguaBaja: '#a58fb6', rio: '#3c5a94', rioBajo: '#93a6d8', espuma: '#ffeee2', brillo: '#ffe3a6', nube: '#ffc9a4', nubeS: '#9c5c86', noche: 0.42, estrellas: 0.25, sat: 1.08, exp: 1.0, faroles: 0.75, tinte: new T.Vector3(0.98, 0.8, 1.22),
  },
  noche: {
    cuarto: '#1a2a54', cielo: ['#081226', '#0f1d40', '#1a3060', '#35457e', '#6d5c97'], astro: '#fff4d6', halo: '#a9bdf2', haloF: 0.42, astroEn: hacia(1610, 170), astroR: 0.03,
    luz: '#a9c2ff', luzF: 1.55, luzDe: new T.Vector3(0.62, 0.7, 0.44), cenit: '#5b74c8', suelo: '#2c3560', cenitF: 1.2, relleno: '#5f7ad0', rellenoF: 0.35,
    niebla: '#32427a', nieblaSol: '#6a78b4', nieblaD: 0.00098, agua: '#14305f', aguaBaja: '#2b5a86', rio: '#1b4c8a', rioBajo: '#3f82bd', espuma: '#c8defa', brillo: '#cfe0ff', nube: '#7f92c6', nubeS: '#2f3f74', noche: 1, estrellas: 1, sat: 1.06, exp: 1.0, faroles: 1, tinte: new T.Vector3(0.9, 0.95, 1.1),
  },
};
// (531) La noche de luna llena: la misma noche con más luna y menos cielo. La luz es de plata, las sombras se marcan, el lago brilla y hay menos estrellas.
HORAS.luna = {
  ...HORAS.noche, cuarto: '#2a3d72', cielo: ['#0c1a38', '#16305c', '#254681', '#48639c', '#7d72ac'], astro: '#fffaf0', halo: '#cfdcff', haloF: 0.72, astroR: 0.034, estrellas: 0.42,
  luz: '#d2e1ff', luzF: 2.35, cenit: '#6680d0', suelo: '#303b6a', cenitF: 0.94, relleno: '#7f98dc', rellenoF: 0.4,
  niebla: '#42558e', nieblaSol: '#94a6da', agua: '#2b5287', aguaBaja: '#5b8fb8', rio: '#3c70b0', rioBajo: '#7db0dc', espuma: '#eaf3ff', brillo: '#f1f6ff', nube: '#a9bbe6', nubeS: '#3f5290', tinte: new T.Vector3(0.92, 0.97, 1.08),
};
// (501) La noche de la incursión: el cielo de una noche honda que se pone verde hacia el horizonte (incursion.js).
HORAS.incursion = {
  ...HORAS.noche, cuarto: '#173f50', cielo: ['#050b22', '#0b1f3d', '#144458', '#2c7f80', '#86b98c'], halo: '#9ff0d8', haloF: 0.3, luz: '#9fe6e4', cenit: '#4f86b8', suelo: '#27405a', relleno: '#4fb0b4', rellenoF: 0.45,
  niebla: '#2a5c70', nieblaSol: '#5fa79c', agua: '#103a58', aguaBaja: '#2b7480', rio: '#1a5f8a', rioBajo: '#46a5b5', brillo: '#c9fff0', nube: '#6f9fb4', nubeS: '#254b62', tinte: new T.Vector3(0.9, 1, 1.06),
};
for (const [k, { cielo, astro, tonos }] of Object.entries(AIRE)) Object.assign(HORAS[k], cielo && { cielo }, astro && { astroEn: hacia(...astro) }, tonos); // (661)
const COLOR = /^#/;
/** Prepara una hora para mezclarla: textos a colores. */
const lista = (h) => Object.fromEntries(Object.entries(h).map(([k, v]) => [k, Array.isArray(v) ? v.map((c) => new T.Color(c)) : typeof v === 'string' && COLOR.test(v) ? new T.Color(v) : v?.isVector3 ? (k === 'tinte' ? v : v.clone().normalize()) : v]));
export const LISTAS = Object.fromEntries(Object.entries(HORAS).map(([k, v]) => [k, lista(v)]));
export function mezclaHoras(a, b, t, en = {}) {
  for (const k of Object.keys(a)) {
    const u = a[k], v = b[k];
    if (Array.isArray(u)) en[k] = u.map((c, i) => c.clone().lerp(v[i], t));
    else if (u.isColor) en[k] = u.clone().lerp(v, t);
    else if (u.isVector3) en[k] = k === 'tinte' ? u.clone().lerp(v, t) : u.clone().lerp(v, t).normalize();
    else en[k] = u + (v - u) * t;
  }
  return en;
}

// (472) «Un día en medio minuto»: la luz de una hora cualquiera (0 a 24), sin saltos. El resto del tiempo el sol se queda a la derecha, que es
// donde mejor se ve el valle; aquí sale por la derecha, pasa por encima de la montaña y se pone sobre el pueblo, y detrás va la luna.
const TRAMOS = [[0, 'noche'], [4.8, 'noche'], [6.1, 'amanecer'], [8, 'dia'], [15.4, 'dia'], [17.6, 'tarde'], [19.2, 'noche'], [24, 'noche']];
const SALE = 5.3, CAE = 18.5;
export function luzDelPaso(h) {
  const i = Math.max(1, TRAMOS.findIndex(([x]) => x > h)), [de, a] = TRAMOS[i - 1], [hasta, b] = TRAMOS[i], l = mezclaHoras(LISTAS[a], LISTAS[b], paso(de, hasta, h));
  const deDia = h >= SALE && h < CAE, u = deDia ? (h - SALE) / (CAE - SALE) : (h - CAE + (h < SALE ? 24 : 0)) / (24 - CAE + SALE), sube = Math.sin(Math.PI * u), borde = paso(0, 0.1, u) * (1 - paso(0.9, 1, u));
  l.astroEn = hacia(mezcla(1840, 90, u), 520 - 470 * sube ** 0.72);
  l.luzDe = new T.Vector3(Math.cos(Math.PI * u) * 0.92, 0.26 + 0.7 * sube, 0.46).normalize();
  l.luzF *= mezcla(0.3, 1, borde);
  l.haloF *= mezcla(0.4, 1, borde);
  return l;
}
