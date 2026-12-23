// Las tres horas. Los colores del cielo son los de la app (`cielo.js: P`); la luz se ajusta para que la roca, el prado y los osos
// queden como en su paleta (`macizo.js`). Al cambiar de hora se mezclan poco a poco.
import * as T from 'three';
import { rayo, OJO } from './encuadre.js';

const hacia = (px, py) => rayo(px, py, 100).sub(OJO).normalize();
export const HORAS = {
  dia: {
    cielo: ['#5fbccd', '#8fd6db', '#c4ebdf', '#fdebc0', '#ffd9a0'], astro: '#fff0b4', halo: '#ffdf8c', haloF: 0.5, astroEn: hacia(1610, 200), astroR: 0.03,
    luz: '#ffeccb', luzF: 3.35, luzDe: new T.Vector3(0.7, 0.66, 0.42), cenit: '#c3e4f2', suelo: '#b3b184', cenitF: 1.62, relleno: '#a9cfe6', rellenoF: 0.42,
    niebla: '#bfe3dc', nieblaSol: '#ffeec4', nieblaD: 0.00076, agua: '#159aa6', aguaBaja: '#6fd3c4', rio: '#1c84b4', rioBajo: '#5cc3dc', espuma: '#f6fdff', brillo: '#ffffff', nube: '#ffffff', nubeS: '#c9dfe6', noche: 0, estrellas: 0, sat: 1.1, exp: 1.0, faroles: 0, tinte: new T.Vector3(1, 1, 1),
  },
  tarde: {
    cielo: ['#2a2159', '#4f2d70', '#8f4176', '#ec7565', '#ffbb66'], astro: '#ffe9ae', halo: '#ffb45e', haloF: 0.85, astroEn: hacia(1615, 268), astroR: 0.031,
    luz: '#ffa67a', luzF: 3.2, luzDe: new T.Vector3(0.9, 0.34, 0.4), cenit: '#a284d6', suelo: '#8e5f7c', cenitF: 1.75, relleno: '#7a6cc8', rellenoF: 0.5,
    niebla: '#c97c94', nieblaSol: '#ffb27a', nieblaD: 0.00105, agua: '#6f5c9c', aguaBaja: '#a58fb6', rio: '#3c5a94', rioBajo: '#93a6d8', espuma: '#ffeee2', brillo: '#ffe3a6', nube: '#ffc9a4', nubeS: '#9c5c86', noche: 0.42, estrellas: 0.25, sat: 1.08, exp: 1.0, faroles: 0.75, tinte: new T.Vector3(0.98, 0.8, 1.22),
  },
  noche: {
    cielo: ['#081226', '#0f1d40', '#1a3060', '#35457e', '#6d5c97'], astro: '#fff4d6', halo: '#a9bdf2', haloF: 0.42, astroEn: hacia(1610, 170), astroR: 0.03,
    luz: '#a9c2ff', luzF: 1.55, luzDe: new T.Vector3(0.62, 0.7, 0.44), cenit: '#5b74c8', suelo: '#2c3560', cenitF: 1.2, relleno: '#5f7ad0', rellenoF: 0.35,
    niebla: '#32427a', nieblaSol: '#6a78b4', nieblaD: 0.00098, agua: '#14305f', aguaBaja: '#2b5a86', rio: '#1b4c8a', rioBajo: '#3f82bd', espuma: '#c8defa', brillo: '#cfe0ff', nube: '#7f92c6', nubeS: '#2f3f74', noche: 1, estrellas: 1, sat: 1.06, exp: 1.0, faroles: 1, tinte: new T.Vector3(0.9, 0.95, 1.1),
  },
};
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
