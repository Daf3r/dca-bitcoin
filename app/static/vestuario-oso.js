// Qué oso hace cada papel de la calle, qué lleva en la mano y qué se pone. La coreografía (`calle-viva.js`) solo conoce el papel
// («correo», «cesta», «paraguas»…): aquí se elige al vecino. Dos papeles de una misma función nunca caen en el mismo oso.
import { VECINOS, TALLA, GORROS, GLOBO, gato, el, pa, li, bor, os, cl, B } from './arte-oso.js';

const ORO = '#ffce5a', ROJO = '#d3382f', VERDE = '#1f8f6b', AZUL = '#2a62b5', AMARILLO = '#f8c534';

// ------------------------------------------------------------------------------------------------ objetos (la mano está en 0,0)
const flor = (x, y, r, q) => el(x, y, r, r, q, bor(q, 0.9)) + el(x, y, r * 0.32, r * 0.32, ORO);
const FLORES = `${pa('M-9 0 0 18 9 0Z', B, bor('#e0d2c2', 1))}${li('M-5 4 4 0', ROJO, 2)}${[[-11, -6, '#ef5a4c'], [0, -13, B], [11, -6, '#f58fa0'], [-6, -14, ORO], [7, -15, '#ef5a4c'], [-3, -4, '#f58fa0'], [5, -4, B]].map(([x, y, q]) => flor(x, y, 5.6, q)).join('')}`;
const CANTARO = `${li('M0-3V3', '#1d5c86', 3)}${pa('M-7 2H7L6 7C14 11 15 23 9 29H-9C-15 23-14 11-6 7Z', '#2f8fc4', bor('#2f8fc4'))}${pa('M-7 2H-1L-2 7C-8 12-9 23-4 29H-9C-15 23-14 11-6 7Z', '#226f9c')}${li('M-12 16Q0 20 12 16M-12.500 21Q0 25 12.500 21', B, 2)}`;
const FAROL = `${li('M0-2V5', '#5b3a22', 1.8)}${pa('M-6 5H6L4 9H-4Z', ORO, bor('#c98a24', 0.9))}${pa('M-9 9H9L7 27H-7Z', '#ffd873', bor(ROJO, 2))}${pa('M-3 11H3V25H-3Z', '#fff6cf')}${li('M-8 18H8', ROJO, 1.8)}${pa('M-6 27H6L4 31H-4Z', ROJO)}`;
const CARRETE = `${pa('M-5-4H5V4H-5Z', '#c9742f', bor('#7d4c20'))}${li('M-5-1.500H5M-5 1.500H5', B, 1.4)}`;
const PELOTA = `<g transform="translate(-2 6)">${el(0, 0, 11, 11, B, bor('#b7a99a'))}${pa('M0-4.500 4.300-1.400 2.700 3.600H-2.700L-4.300-1.400Z', '#23304f')}${li('M0-4.500V-10.500M4.300-1.400 10-3.500M2.700 3.600 6 8.600M-2.700 3.600-6 8.600M-4.300-1.400-10-3.500', '#23304f', 1.5)}</g>`;
const CAMARA = `${pa('M-14-6H12V11H-14Z', '#2b2f3f', bor('#1a1d29'))}${pa('M-10-10H-2V-6H-10Z', '#454b60')}${el(0, 2.500, 6.500, 6.500, '#8d97a3', bor('#454b60'))}${el(0, 2.500, 4.300, 4.300, '#1a2233')}${el(-1.500, 1, 1.39, 1.39, B)}${el(9, -3, 1.500, 1.500, ROJO)}`;
const REGALO = `<g transform="translate(0-1)">${pa('M-15-13H15V11H-15Z', VERDE, bor('#0f5f50'))}${pa('M-15-13H-6V11H-15Z', '#157564')}${pa('M-3.500-13H3.500V11H-3.500ZM-15-4H15V1.500H-15Z', ORO)}${pa('M0-13C-13-25-17-10 0-13 17-10 13-25 0-13Z', ORO, bor('#c98a24'))}</g>`;
const ESTRELLA = `${li('M0 24V-74', '#8a5626', 3)}<g class="tela" data-p="0 -74">${pa('M0-112 6-98 21-97 10-87 13-72 0-80-13-72-10-87-21-97-6-98Z', ORO, bor('#c98a24'))}${pa('M0-104 4-95 12-94 6-88 8-80 0-85Z', '#fff3c0')}${li('M-9-74-13-62M0-76V-62M9-74 13-62', ROJO, 2)}</g>`;
const PLATO = `<g transform="translate(6-2)">${el(0, 3, 19, 5.500, AZUL, bor('#1d4483'))}${el(0, 1, 16, 4.200, B)}${[0, 1, 2].map((i) => el(0, -1 - i * 3, 13.500, 3.900, i % 2 ? '#f3d492' : '#e9bf74', bor('#b9843e', 1))).join('')}${el(-3, -7.600, 3, 0.900, '#c98a4a')}${el(4, -6.800, 2.200, 0.69, '#c98a4a')}</g>`;
const mango = (x, y, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})">${pa('M-9 0C-9-8 4-10 9-4 12 1 8 8 0 8-6 8-9 5-9 0Z', '#f6a531', bor('#c4622a'))}${pa('M-1-7C5-9 10-4 9 0 4-4 2-4-1-7Z', '#e2553a')}${li('M-1-7.500l1-4', '#5b3a22', 1.5)}</g>`;
const cesta = (dentro) => `<g transform="translate(3-25)">${dentro}${pa('M-24-2Q3 4 30-2L24 15Q3 20-18 15Z', '#c08a4a', bor('#7d4c20'))}${li('M-21 4Q3 9 27 4M-19.500 9.500Q3 14.500 25.500 9.500', '#8a5626', 1.5)}${li('M-14 1l2 14M-5 2l1 14.500M4 2.500V17M13 2l-1 14.500M21 1l-2 14', '#8a5626', 1.3)}</g>`;
const MANGOS = cesta(mango(-14, -5, -20) + mango(16, -5, 15) + mango(1, -9) + mango(-4, -1, 30) + mango(12, 0, -10));
const FRUTAS = cesta(`${pa('M-18-4C-24-22-10-24-8-10Z', VERDE, bor('#0f5f50'))}${el(-10, -6, 8, 8, ROJO, bor('#8f2620'))}${el(5, -8, 8.500, 8.500, '#f2a02c', bor('#b9681f'))}${el(19, -5, 7.500, 7.500, '#7bb044', bor('#4c7a26'))}${el(-2, 0, 7, 7, '#ef5a4c', bor('#a8322a'))}`);
const paraguas = (a, b, g = -10) => `<g transform="rotate(${g})">${li('M0 16V-82', '#5b3a22', 3)}${li('M0 12v5q0 5-5 5t-5-5', '#5b3a22', 3)}${pa('M-52-64C-48-92-24-106 0-106 24-106 48-92 52-64 45-70 38-70 33-63 27-71 20-71 16-63 10-71-10-71-16-63-20-71-27-71-33-63-38-70-45-70-52-64Z', a, bor(a))}${pa('M-33-63C-30-88-14-104 0-106-7-98-15-84-16-63-20-71-27-71-33-63ZM33-63C30-88 14-104 0-106 7-98 15-84 16-63 20-71 27-71 33-63Z', b, bor(b === B ? '#cdbfae' : b, 0.9))}${pa('M-52-64C-48-90-28-104-8-105.700-26-97-40-82-42-69-46-69.500-49-67-52-64Z', os(a, 0.18))}${li('M0-106v-6', ORO, 3)}</g>`;
const HOJA = `<g transform="rotate(-8)">${li('M2 18C4-6 0-30-4-52', '#4f7d2e', 4)}${pa('M-50-50C-58-74-34-104-2-104 30-106 58-82 56-54 44-44 24-50 6-58-8-48-34-40-50-50Z', '#3f9a4b', bor('#22602f'))}${pa('M-50-50C-58-74-34-104-2-104-18-92-12-70 6-58-8-48-34-40-50-50Z', '#2f7f3e')}${li('M6-58C-4-72-6-90-2-104M4-61C-14-62-32-60-48-54M0-70C-14-76-26-80-38-78M6-60C22-64 38-62 54-57M0-74C16-82 30-84 42-80', '#8fd07a', 1.8)}</g>`;
const BANDERA = `${li('M0 26V-104', '#c9a56a', 3.2)}${el(0, -106, 3, 3, ORO, bor('#c98a24'))}<g class="tela" data-p="0 -84">${pa('M1-102C20-108 34-96 58-101V-64C34-59 20-71 1-65Z', B, bor('#c9d3e2'))}${pa('M1-102C20-108 34-96 58-101V-89C34-84 20-96 1-90ZM1-77C20-83 34-71 58-76V-64C34-59 20-71 1-65Z', '#1f55b0')}</g>`;
const globoEnMano = (q) => `<g class="ramo"><path d="M0 4Q3-26 0-52" fill="none" stroke="#5a3424" stroke-width="1.5" data-w="1.8"/>${GLOBO(0, -52, q, 1.2)}</g>`;

export { FLORES, CANTARO, FAROL, CARRETE, PELOTA, CAMARA, REGALO, ESTRELLA, PLATO, MANGOS, FRUTAS, HOJA, BANDERA, paraguas, globoEnMano };

// ------------------------------------------------------------------------------------------------ ropa de lluvia y de diciembre
const abrigo = (q, det = '') => pa('M-15-53C-25-44-29-28-31-13Q1-3 31-13C29-28 25-44 16-53Z', q, bor(q)) + pa('M-15-53C-25-44-29-28-31-13Q-22-10-14-8.900C-18-24-16-40-7-53Z', os(q, 0.18)) + det;
const oreja = (x, y, r, q) => el(x, y, r, r, q, bor(q)) + el(x + 0.6, y + 1, r * 0.54, r * 0.58, os(q, 0.2));
export const capucha = (q) => (v) => (v === 'perfil'
  ? [oreja(-8, -96, 10.5, q) + pa('M12-50C0-41-24-42-31-58-36-86-22-105 1-105.500 15-106 25-99 27-91 18-93 11-91 9.500-84 7-74 7.500-61 12-50Z', q, bor(q)) + pa('M12-50C0-41-24-42-31-58-34-76-29-91-19-99-23-84-22-60 1-48Z', os(q, 0.18)) + li('M27-91C18-93 11-91 9.500-84 7-74 7.500-61 12-50', cl(q, 0.45), 2), '', 1]
  : [pa('M-36-60C-39-84-27-104 3-104.500 31-104 42-84 38-60 34-46 22-40 3-40-17-40-32-46-36-60ZM-24.500-64C-27-82-15-91.500 5-91.500 25-91.500 33-80 31.500-64 30-52 18-47.500 4-47.500-11-47.500-22.500-53-24.500-64Z', q, `fill-rule="evenodd" ${bor(q)}`) + pa('M-36-60C-39-84-29-99-14-103-20-97-29-84-24.500-64-22.500-53-11-47.500-2-47.600L-4-40.200C-20-41-32-46-36-60Z', os(q, 0.18)) + li('M-24.500-64C-27-82-15-91.500 5-91.500 25-91.500 33-80 31.500-64', cl(q, 0.5), 1.8), oreja(-22, -93, 11, q) + oreja(22.5, -94.5, 10.3, q) + el(4, -70, 33, 25, os(q, 0.42)), 1]);
const gorroNavidad = (q) => (v) => [pa('M-23-86C-22-91-24-98-28-98-31-97-31-93-32-90L-40-93C-37-108-20-119 0-118 19-117 28-104 26-88Z', q, bor(q)) + pa('M-23-86C-22-91-24-98-28-98-31-97-31-93-32-90L-40-93C-38-104-26-114-12-116.500-20-108-19-96-13-87Z', os(q, 0.2)) + li('M-10-101q8-6 17-5', cl(q, 0.3), 2) + el(-36, -88, 6.8, 6.8, B, bor('#d9cbbd'))
  + (v === 'perfil' ? pa('M-26-88Q0-95 24-91C28-90 28-83 24-82.500Q0-86-25-79C-29-80-30-87-26-88Z', B, bor('#d9cbbd')) : pa('M-26-88.500Q1-97 27-91C31-90 31-83 27-82.500Q1-88-25-79.500C-29-80-30-87.500-26-88.500Z', B, bor('#d9cbbd'))), ''];
Object.assign(GORROS, { capucha: capucha(AMARILLO), navidad: gorroNavidad(ROJO), navidadVerde: gorroNavidad(VERDE) });
const IMPERMEABLE = { ropa: AMARILLO, puno: AMARILLO, rayas: '', pant: '#2a5f87', bota: ROJO, alta: true, cuerpo: abrigo(AMARILLO, li('M3-50V-9', '#c98a1e', 1.6) + [-40, -29, -18].map((y) => el(8, y, 2.1, 2.1, B, bor('#c98a1e', 0.9))).join('')), lado: abrigo(AMARILLO, li('M10-51Q18-30 17-11', '#c98a1e', 1.6)), cab: { gorro: 'capucha' } };

// ------------------------------------------------------------------------------------------------ papeles
const libre = { bd: { a: -10, b: -8 }, bi: { a: 12, b: -10 } }, sinFrente = { ...libre, frente: '' };
const enDerecha = (cosa, a = -36, b = -62) => ({ ...sinFrente, bd: { a, b, cosa } });
const abraza = (frente) => ({ bi: { a: 22, b: -74 }, bd: { a: -14, b: 62 }, frente, carga: true }); // la cesta, contra la barriga
/** Papel → quién puede hacerlo (en orden de preferencia) y con qué. */
const PAPELES = {
  pan: [['panadera'], () => ({ carga: true })],
  plato: [['abuela', 'panadera'], () => enDerecha(PLATO, -30, -84)],
  cesta: [['abuela', 'panadera', 'maestra'], () => abraza(FRUTAS)],
  fruto: [['pescador', 'maestra', 'globero'], () => abraza(MANGOS)],
  agua: [['pescador', 'maestra', 'cartero'], () => enDerecha(CANTARO, -20, -10)],
  flores: [['maestra', 'osezna'], () => enDerecha(FLORES, -34, -70)],
  correo: [['cartero']],
  libro: [['maestra']],
  musica: [['musico'], () => ({ carga: true })],
  globo: [['globero', 'osezno', 'osezna'], (quien, rol) => (quien === 'globero' ? {} : { ...libre, bd: { a: -124, b: -24, det: true, cosa: globoEnMano(rol % 2 ? '#e2452f' : ORO) } })],
  camara: [['cartero', 'pescador'], () => ({ ...libre, bi: { a: -26, b: -64 }, bd: { a: -20, b: -78, cosa: CAMARA } })],
  cometa: [['osezno', 'osezna'], () => ({ ...libre, bd: { a: -118, b: -26, det: true, cosa: CARRETE } })], // la piscucha vuela aparte
  pelota: [['osezno', 'osezna'], () => enDerecha(PELOTA, -20, -50)],
  juguete: [['osezno', 'osezna'], () => ({})],
  regalo: [['pescador', 'maestra', 'cartero'], () => enDerecha(REGALO, -24, -74)],
  farol: [['pescador', 'maestra', 'cartero', 'osezno'], () => enDerecha(FAROL, -52, -40)],
  estrella: [['osezna', 'osezno'], () => enDerecha(ESTRELLA, -34, -62)],
  bandera: [['maestra'], () => enDerecha(BANDERA, -34, -62)],
  paraguas: [['panadera', 'maestra', 'cartero', 'abuela'], (quien, rol) => (quien === 'maestra' ? enDerecha(HOJA, -40, -96) : enDerecha(paraguas([ROJO, AZUL, VERDE][rol % 3], B), -34, -98))],
  // Los tres con nombre propio de la escuela, el horno y el correo.
  alba: [['panadera'], () => sinFrente], lino: [['cartero'], () => libre], docente: [['maestra'], () => libre],
};
/** El reparto de una función: cada papel nuevo se lleva al primer oso libre y se queda con él. */
export function repartir() {
  const usados = new Set(), quien = new Map();
  return ({ tipo, rol }) => {
    const clave = `${tipo}-${rol}`, lista = PAPELES[tipo]?.[0];
    if (lista && !quien.has(clave)) {
      const elegido = lista.find((n) => !usados.has(n)) ?? lista[0];
      usados.add(elegido);
      quien.set(clave, elegido);
    }
    return quien.get(clave);
  };
}
export const conoce = (tipo) => tipo === 'gato' || tipo in PAPELES;
/** El SVG de un papel, visto de `v` («tres», «perfil»…), con la ropa y la luz del momento. */
export function figura({ tipo, rol }, quien, v, { luz, navidad, mojado, sentado, sinGorra }) {
  if (tipo === 'gato') return { svg: gato({ luz }), talla: 1, carga: false };
  const [lista, con] = PAPELES[tipo], nombre = quien ?? lista[0], o = con?.(nombre, rol) ?? {};
  const nino = nombre === 'osezno' || nombre === 'osezna';
  const abrigado = mojado && nino ? IMPERMEABLE : {};
  const gorro = sinGorra ? { gorro: nino ? 'mechon' : '' } : navidad && !mojado ? { gorro: rol % 2 ? 'navidadVerde' : 'navidad' } : {};
  return { svg: VECINOS[nombre]({ ...abrigado, ...o, v, luz, sentado, cab: { ...abrigado.cab, ...gorro } }), talla: TALLA[nombre] ?? 1, carga: Boolean(o.carga) };
}
