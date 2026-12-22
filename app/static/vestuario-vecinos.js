// Los vecinos quietos con el dibujo nuevo (campamento 435). `arte-vecinos.js` sigue decidiendo quién está, dónde y con qué color; aquí
// se mira lo que cada tipo lleva (`despiece`) y se le pone el oso que toca. Lo que carga y no tiene dibujo propio conserva su forma.
import { COSAS, SIN_PIE, despiece } from './arte-vecinos.js';
import { oso, VECINOS, GORROS, luz as aLaLuz, el, pa, li, bor, os, cl, B } from './arte-oso.js';
import { BANDERA, FAROL, FLORES, HOJA, REGALO, capucha, globoEnMano, paraguas } from './vestuario-oso.js';

/** Unidades de vecino por unidad del dibujo: un oso de 100 mide 8.8, algo más que los 8.4 de antes. */
const PASO = 0.088, U = 1 / PASO;
const ORO = '#ffce5a', ROJ = '#d3382f';
const ROPAS = { diario: ['#1f8f6b', '#d8452f', '#ee9a2e'], navidad: ['#127a58', '#cf3a37', '#efa62e'], patrias: ['#2a62b5', '#1f55b0', '#f3ead6'], agostinas: ['#1f8f6b', '#cf3761', '#ffb520'] };
const TONOS = { pelo: '#fff0da', pelo2: '#fffdf6', som: '#dcb999', chapa: '#ef9f86', palma: '#e9b45c', rasgo: '#5a3424', azul: '#2f6fae', brasa: '#ff9a3c', perro: '#b9763f', metal: '#c3ccd6', capa: '#24785a', x: '#fffdf6' };
/** Lo que va pegado al suelo o suelto en el aire: sin contorno. */
const SIN_LINEA = new Set(['confeti', 'charcos1', 'charcos2', 'charcos3', 'aserrin', 'palmas', 'velita', 'polvora']);

// ------------------------------------------------------------------------------------------------ prendas y objetos
const CAPA_V=pa('M-14-53C-31-45-37-26-39-8Q1 4 40-8C38-26 32-45 16-53Z','#2b7d4f',bor('#17492e'))+pa('M-14-53C-31-45-37-26-39-8Q-26-3.500-16-2.300C-21-22-18-40-7-53Z','#1d5c39')+pa('M-5-50C-9-34-10-20-9-3Q3-2 14-3.500C14-20 12-36 9-50Z','#8f9baa',bor('#5b6673'))+li('M-9.500-26Q2-22 13.500-26.500M-8-38Q2-34.500 11.500-38.500','#5b6673',1.500)+el(-10,-48,3.600,3.600,ORO,bor('#c98a24'))+el(13,-48.500,3.600,3.600,ORO,bor('#c98a24'));
const TAZA=`${pa('M-9-9H8V2Q8 8-.500 8-9 8-9 2Z',B,bor('#cdbfae'))}${li('M8-6q6-1 6 3.500T8 2','#cdbfae',2.200)}${li('M-9-4H8',ROJ,2.200)}${el(-.500,-9,8.500,2.200,'#6d3a22')}<g class="vapor">${li('M-4-14q-4-5 0-9t0-9M3-14q-4-5 0-9t0-8','#fff6e8',1.600,'opacity=".7"')}</g>`;
const CUELLO = pa('M-15-51C-20-45-21-41-21-37Q1-28 22-38C21-43 19-47 15-51Z', B, bor('#e0d2c2', 1.1));
const DELANTAL = pa('M-9-51H12L14-36C21-31 22-20 19-14Q3-9-15-14C-18-22-16-31-11-36Z', B, bor('#e0d2c2', 1.1)) + li('M-9-51-13-53M12-51 16-53M-14-35-24-33M16-35 24-34', B, 2.4) + li('M-8-26H10V-19Q1-15-8-19Z', '#cdbfae', 1.5);
const pechera = (q) => pa('M-13-40H15L16-30C24-28 24-21 22-17Q0-10-22-17C-24-22-22-28-14-30Z', q, bor(q)) + pa('M-13-40H-6C-11-30-11-20-8-13.500L-22-17C-24-22-22-28-14-30Z', os(q, 0.2)) + li('M-12-39-15-52M14-39 16-52', q, 4.2) + el(-11, -38, 1.7, 1.7, ORO) + el(13, -38, 1.7, 1.7, ORO);
const SILLA = li('M-25-6V-47M27-6V-47', '#7d4c20', 4.6) + li('M-25-40H27M-25-28H27', '#9c6532', 3.6);
const PATAS = li('M-22-6V1M24-6V1', '#7d4c20', 4.6);
const CANASTO = pa('M-24-98C-14-93 18-93 28-99L23-113Q2-119-20-112Z', '#c08a4a', bor('#7d4c20')) + el(-10, -114, 7.5, 7, '#ef5a4c', bor('#a8322a')) + el(13, -115, 7.5, 7, ORO, bor('#c98a24')) + el(2, -117, 7.8, 7.4, '#d8452f', bor('#8f2620')) + pa('M-24-98C-14-93 18-93 28-99L25.500-107Q2-100-22-106.500Z', '#d9a860') + li('M-23-102Q2-96 27-103', '#8a5626', 1.6) + li('M-24-96Q2-89 28-97', ROJ, 4.4);
const CHISPA = `${li('M0 6V-24', '#8d97a3', 2)}<g class="gira" data-p="0 -28">${[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => `<g transform="translate(0 -28) rotate(${a})">${li(`M0-3V${i % 2 ? -10 : -15}`, i % 2 ? '#ffd66e' : '#fff4c4', 2.2)}</g>`).join('')}</g>${el(0, -28, 5, 5, '#fff4c4')}`;
const SARTA = `${li('M0-2V6', '#5a3424', 1.5)}<g class="pez" data-p="0 4">${[-6, 0, 6].map((x, i) => pa(`M${x} ${4 + i % 2 * 3}c7 5 7 14 1 19l4 6q-5-2-10 0l4-6c-6-5-6-14 1-19z`, i % 2 ? '#7fc1c9' : '#5fb0bd', bor('#2f7280'))).join('')}</g>`;
const ESCOBA = `<g transform="rotate(-16)">${li('M0-40V26', '#c79255', 3.4)}${pa('M-6 26H6L11 46H-11Z', '#e9b45c', bor('#a8752a'))}${li('M-5 30-8 45M0 30V45M5 30 8 45', '#a8752a', 1.5)}${li('M-6 28H6', ROJ, 3)}</g>`;
const LIBRITO = `<g transform="translate(3 -4)">${pa('M-15-12 0-8.500 15-12V7L0 11-15 7Z', '#2f6fae', bor('#22548a'))}${pa('M-13-14Q-6-14.500 0-10.500 6-14.500 13-14V4.500Q6 4 0 8-6 4-13 4.500Z', B, bor('#d8c4a4', 1))}${li('M0-10.500V7.500M-10-8q4 0 7 2M-10-3q4 0 7 2M4-6q3-2 7-2M4-1q3-2 7-2', '#a9967c', 1.2)}</g>`;
const bici = (pedalea) => {
  const rueda = (x) => `<g>${`<circle cx="${x}" cy="-17" r="15.5" fill="none" stroke="#3b2a2a" stroke-width="3.4"/>`}<g class="${pedalea ? 'gira' : 'rayos'}" data-p="${x} -17">${[0, 60, 120].map((a) => `<g transform="translate(${x} -17) rotate(${a})">${li('M0-13V13', '#b9c0c9', 1)}</g>`).join('')}</g>${el(x, -17, 3, 3, ORO)}</g>`;
  return `${rueda(-31)}${rueda(33)}${li('M-31-17-14-40 25-39 33-17M-14-40 0-17 25-39M-31-17H0M-14-40l-3-9M25-39l-2-11', ROJ, 3.4)}${li('M-25-49H-9', '#3b2a2a', 5)}${li('M23-50q8-1 9 5', '#3b2a2a', 3.4)}`;
};
const PAN = `<g transform="translate(-44 -46)">${pa('M-12-4c-1-9 9-12 12-3 3-9 13-6 12 3z', '#d98a3c', bor('#a85c1e'))}${pa('M-15-4H15L11 10H-11Z', '#c08a4a', bor('#7d4c20'))}${li('M-14 1H14', '#8a5626', 1.6)}</g>`;
Object.assign(GORROS, {
  canasto: () => [CANASTO, ''],
  metal:v=>{const h=capucha('#2b7d4f')(v);return [`${v==='perfil'?'':pa('M-24-64C-26-81-14-90 5-90 24-90 32-79 30.500-64 29-52.500 17-48.500 4-48.500-10-48.500-22.500-53.500-24-64Z','#b7c1cb',bor('#5b6673'))+pa('M-24-64C-26-81-16-89-3-89.800-14-80-15-60-6-49.200-15-50.500-22.900-55-24-64Z','#8f9baa')+pa('M20-87C30-81 31-70 30-61 27-70 24-80 14-88.500Z','#dfe6ec')+pa('M-8-76H4.500V-70.500Q-2-68.500-8-71.500ZM14.500-76.500H26V-72Q20-69 14.500-71Z','#1f2830')+el(-1,-73.300,1.600,1.700,ORO)+el(20.500,-74,1.500,1.600,ORO)+li('M9-76 7.500-67H13L12-76M4-60H21M9-62.500v5M14-62.500v5','#5b6673',1.500)+[[-18,-62],[-14,-55],[26,-60],[22,-54],[5,-86]].map(([x,y])=>el(x,y,1.300,1.300,'#5b6673')).join('')}`+h[0],h[1],1]},
  indito:()=>[pa('M-34-85C-18-91 20-92 37-87 22-79.500-18-78-34-85Z','#efcf86',bor('#b98134'))+pa('M-34-85C-18-81 20-82 37-87 22-79.500-18-78-34-85Z','#b9803a')+pa('M-15-86C-15-106-6-112 3-112 12-112 19-105 19-88Q3-82-15-86Z','#f8e0a4',bor('#b98134'))+pa('M-15-86C-15-103-9-110-2-111.500-8-103-9-93-7-84.500Z','#dcb05c')+li('M-14-94q16 5 32-1M-12-102q14 4 28-.500','#dcb05c',1.200)+li('M-15-88Q3-83 19-89.500',ROJ,3.400),''],
  arlequin: () => [pa('M-22-86C-14-93 18-94 27-87L6-128Z', ROJ, bor(ROJ)) + pa('M-22-86C-14-93-6-93 0-92.500L5-124Z', os(ROJ, 0.2)) + el(6, -129, 5, 5, ORO, bor('#c98a24')) + el(4, -103, 3, 3, ORO), ''],
  velo: () => [pa('M-23-86C-18-100 22-102 28-87 20-92-14-91-23-86Z', '#ffffff', bor('#e0cfc0')) + [-12, 0, 12].map((x) => el(x + 3, -96, 3.8, 3.8, '#f58fa0', bor('#c9606f', 0.9))).join(''), pa('M-24-92C-44-70-44-40-38-14L-16-20-10-88Z', '#ffffff', `opacity=".9" ${bor('#e0cfc0')}`)],
  venda: () => [pa('M-28-79Q2-86 31-80V-70Q2-76-29-68Z', ROJ, bor(ROJ)) + li('M-28-74l-9 5M-28-72l-6 9', ROJ, 4), ''],
});

// ------------------------------------------------------------------------------------------------ cuerpos
const suma = (t) => [...String(t)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
const PELAJE = ['blanco', 'crema', 'perla', 'miel'];
function mujer(q, n, { delantal, gorro }) {
  return { w: 1 + (n % 3) * 0.05, ropa: q, falda: q, puno: B, bota: '#7a2f2a', piel: PELAJE[n % 4],
    cuerpo: CUELLO + (delantal ? DELANTAL : li('M-22-31Q0-25 22-31', os(q, 0.3), 3)) + li('M-28.500-13Q0-5 28.500-13', cl(q, 0.55), 2.6),
    cab: { gorro: gorro ?? ['flor', 'lazo', 'mono', '', 'lazo'][n % 5], pestanas: 1, cejas: '#c79a78', gafas: n % 7 === 3 ? '#5a3424' : '' } };
}
function hombre(q, n, { sombrero, gorro }) {
  return { w: 1 + (n % 3) * 0.06, ropa: q, pant: ['#28375a', '#5a4030', '#3d4f6d'][n % 3], bota: '#6a3524', puno: os(q, 0.25), piel: PELAJE[(n + 1) % 4],
    cuerpo: pa('M-8-52 2-41 12-52 7-54H-4Z', B, bor('#e0d2c2', 1)) + li('M2-40V-16', os(q, 0.32), 1.5) + [-34, -26].map((y) => el(2, y, 1.6, 1.6, ORO)).join('') + li('M8-37h9v7h-9z', os(q, 0.32), 1.4),
    cab: { gorro: gorro ?? (sombrero ? (n % 2 ? 'paja' : 'palma') : ''), bigote: n % 4 === 1 ? '#7a4a30' : '', cejas: '#a87b58', cejaW: 2.8 } };
}
function chico(q, n) {
  if (n % 2) return ['osezna', { ropa: q, falda: q, piel: PELAJE[n % 4], cuerpo: CUELLO + li('M-28.500-12Q0-4 28.500-12', B, 2.6), espalda: li('M-28.500-12Q0-4 28.500-12', B, 2.6) }];
  return ['osezno', { rayas: q, puno: q, pant: '#2c5f8f', piel: PELAJE[n % 4], cuerpo: li('M-22-46H22M-24-40H24M-24-34H24', q, 2.8) + pechera('#2c5f8f') }];
}
const caido = { bd: { a: -14, b: -12 }, bi: { a: 14, b: -12 }, frente: '' }, ALTO = { d: { a: -150, b: -8, det: true }, i: { a: 150, b: 8, det: true } };
const alza = (cosa) => ({ bd: { ...ALTO.d, cosa } }), lleva = (cosa) => ({ bd: { a: -30, b: -66, cosa } });

/** Las piezas de siempre, en las unidades y con el trazo del dibujo nuevo. */
function deSiempre(piezas, ropas, borde = true) {
  const n = (v) => +(v * U).toFixed(1);
  return piezas.map(([tono, q]) => {
    const c = /^r[012]$/.test(tono) ? ropas[+tono[1]] : TONOS[tono] ?? tono, linea = borde ? bor(c) : '';
    if (q[0] === 'p') return pa(`M${q[1].map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`, c, linea);
    if (q[0] === 'a') return `<circle cx="${n(q[1])}" cy="${n(q[2])}" r="${n(q[3] - q[4] / 2)}" fill="none" stroke="${c}" stroke-width="${Math.max(1.5, n(q[4]))}"/>`;
    return el(n(q[1]), n(q[2]), n(q[3]), n(q[4]), c, q[3] > 0.5 ? linea : '');
  }).join('');
}
const MANITA = ([tono, q]) => tono === 'pelo2' && q[0] === 'e' && q[3] >= 0.35 && q[3] <= 0.66 && Math.abs(q[1]) > 0.9;

/** Tipos con un dibujo propio: lo que cambia sobre el cuerpo que ya se dedujo. `extra: false`: su carga vieja no hace falta. */
const PROPIOS = {
  vendedora: { gorro: 'canasto', extra: false }, vendedoraSaluda: { gorro: 'canasto', extra: false },
  regalo: { ...lleva(REGALO), extra: false }, flores: { ...lleva(FLORES), extra: false }, maestraRamo: { base: 'maestra', ...lleva(FLORES), extra: false },
  maestra: { base: 'maestra', extra: false }, globero: { base: 'globero', extra: false }, guitarra: { base: 'musico', extra: false },
  paraguas: { extra: false, con: (q) => alzado(paraguas(q, B)) }, hojaHuerta: { extra: false, con: () => alzado(HOJA) },
  abanderado: { ...alza(BANDERA), bd: { a: -34, b: -62, cosa: BANDERA }, extra: false },
  pescador: { base: 'pescador', sin: true }, pescadorSaluda: { base: 'pescador', sin: true }, pescadorSarta: { base: 'pescador', sin: true, bd: { a: -24, b: -14, cosa: SARTA }, extra: false },
  escoba: { bd: { a: -44, b: -26, cosa: ESCOBA }, bi: { a: -12, b: -62 }, extra: false, gesto: 'barre' },
  brindis: { bd: { a: -112, b: -30, det: true, cosa: TAZA }, extra: false, gesto: 'brinda' },
  cura: { extra: false, ropa: '#3a2c30', falda: '#3a2c30', puno: '#3a2c30', cuerpo: pa('M-6-53H9L6-46H-3Z', '#ffffff') + li('M1-44V-12', '#5b4a4e', 1.6), gorro: '' },
  oseznoFlores: { ...lleva(FLORES), extra: false }, oseznoFarol: { ...alza(FAROL), bd: { a: -70, b: -50, cosa: FAROL }, extra: false },
  oseznoGlobo: { ...alza(globoEnMano('#e2452f')), extra: false }, oseznoLuz: { bd: { a: -84, b: -40, cosa: CHISPA }, extra: false }, oseznoLuzSin: { bd: { a: -84, b: -40, cosa: CHISPA }, extra: false },
  oseznoIndito: { extra: false, chico: 'osezno', ropa: '#fffaf0', puno: '#fffaf0', rayas: '', pant: '#fffaf0', bota: '#8a5626', media: '', cuerpo: li('M-22-19Q0-12 23-19', ROJ, 4) + pa('M-15-52Q1-43 17-52L20-46 4-36 1-26-3-36-19-46Z', ROJ, bor('#8f2620')), gorro: 'indito' },
  vendado: { chico: 'osezno', gorro: 'venda', extra: 1 }, tortillera: { gesto: 'palmea' }, tortilleraCuerpo: { gesto: 'palmea' },
  oseznoEspaldas: { v: 'espalda' }, viajeroEspaldas: { v: 'espalda' }, espaldas: { v: 'espalda', extra: false },
  estira: { extra: false, hombre: true, bi: { a: 158, b: 6, det: true }, bd: { a: -158, b: -6, det: true } }, sacristan: { hombre: true },
};
function alzado(cosa) { return { bd: { a: -40, b: -96, cosa } }; }
const DISFRAZ = { ropa: '#8f9baa', puno: '#5b6673', rayas: '', pant: '#5b6673', bota: '#5b6673', alta: true, cuerpo: CAPA_V };

/** Un oso de pie (o sentado) a partir de lo que lleva su tipo. */
function uno(t, r, clave, amb, extras, mas = {}) {
  const n = suma(clave), ropas = amb.ropas, q = /^r?\d$/.test(String(r)) ? ropas[+String(r).at(-1) % 3] : typeof r === 'number' ? ropas[r % 3] : TONOS[r] ?? ropas[0];
  const d = despiece(t, 'r0', mas.sitios), propio = { ...PROPIOS[t], ...mas.propio }, sentado = Boolean(mas.sentado);
  const nino = d.nino || Boolean(propio.chico), suyo = propio.base && !propio.sin, fiesta = amb.navidad && !d.sombrero && !propio.gorro && n % 2 === 0 ? { gorro: n % 4 ? 'navidad' : 'navidadVerde' } : {};
  let base = propio.base, o;
  if (nino) [base, o] = chico(q, propio.chico ? 0 : n);
  else if (!base) o = !propio.hombre && (d.vestido || !d.camisa) ? mujer(q, n, { delantal: d.delantal }) : hombre(q, n, { sombrero: d.sombrero });
  o = { ...o };
  const brazos = suyo ? {} : { ...caido };
  if (d.arriba.d && !propio.bd && !suyo) brazos.bd = ALTO.d;
  if (d.arriba.i && !propio.bi && !suyo) brazos.bi = ALTO.i;
  const { gorro, extra, con, gesto, v = 'tres', sin, chico: _c, base: _b, hombre: _h, ...resto } = propio;
  Object.assign(o, brazos, resto, con?.(q));
  // Lo que carga con las dos manos a la altura del pecho lo abraza.
  const carga = extra === false ? [] : (extras ?? d.extra).filter((x) => !MANITA(x));
  if (carga.length && !propio.bd && !d.arriba.d && !d.arriba.i) {
    const xs = carga.flatMap(([, p]) => (p[0] === 'p' ? p[1].map((c) => c[0]) : [p[1]])), cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    if (Math.abs(cx) > 0.9) o.bd = { a: 2, b: -76 }; else { o.bd = { a: -14, b: 58 }; o.bi = { a: 20, b: -66 }; }
  }
  // Sin nada que añadir, cada oso conserva lo suyo delante (la guitarra, el delantal del pescador).
  const delante = (o.frente ?? '') + deSiempre(carga, ropas) + (sentado ? PATAS : '');
  if (delante || !suyo && !propio.sin) o.frente = delante;
  if (sentado) { o.sentado = true; o.tras = mas.suelo ? '' : SILLA; if (mas.suelo) o.frente = o.frente?.replace(PATAS, ''); }
  if (amb.disfraz) Object.assign(o, DISFRAZ);
  o.cab = { ...o.cab, ...(gorro !== undefined ? { gorro } : {}), ...(sin ? { ojos: 'normal' } : {}), ...fiesta, ...(amb.disfraz ? { gorro: 'metal' } : {}), ...mas.cab };
  const arma = base ? VECINOS[base] : oso;
  return { svg: arma({ ...o, v, luz: amb.luz }), gesto, vista: v, lleno: o.bd !== caido.bd }; // `lleno`: su brazo derecho ya hace algo
}

/**
 * Las figuras de un vecino, de atrás a delante: [{ svg, dx, dy, f, s, gesto, quieta, linea, cuelga, rueda }] (`dx`, `dy` en unidades
 * de vecino, antes de la talla y de la mirada; `quieta`: no es un oso). Un abrazo son dos osos; una mesa, una cosa quieta.
 * `amb`: { luz, navidad, fiesta }.
 */
export function elenco(v, amb) {
  const ropas = ROPAS[amb.fiesta] ?? (amb.navidad ? ROPAS.navidad : ROPAS.diario), a = { ...amb, ropas, disfraz: v.disfraz }, t = v.t, r = v.r ?? 0, clave = `${v.quien ?? t}${r}`;
  const cosa = (piezas, mas) => ({ svg: aLaLuz(`<g xmlns="http://www.w3.org/2000/svg">${deSiempre(piezas, ropas, !SIN_LINEA.has(t))}</g>`, amb.luz), quieta: true, linea: !SIN_LINEA.has(t), ...mas });
  if (t === 'bicicleta') return [{ svg: aLaLuz(`<g xmlns="http://www.w3.org/2000/svg">${bici(false)}${PAN}</g>`, amb.luz), quieta: true, linea: true }];
  if (t === 'hamaca') return ['hamacaPostes', 'hamacaSola'].flatMap((x) => elenco({ ...v, t: x }, amb)); // los postes no se mecen
  if (COSAS.has(t) || SIN_PIE.has(t) && t !== 'tortilleraManos') return [cosa(despiece(t, `r${+r % 3 || 0}`).extra, { cuelga: t !== 'hamacaPostes' })];
  const una = (...x) => uno(...x), silla = (tipo, mas) => ({ ...una(tipo, r, clave, a, [], { sentado: true, ...mas }), sentado: true });
  switch (t) {
    case 'panadero': {
      const p = uno('vecino', 1, 'panadero', a, [], { propio: { base: 'panadera', sin: true, v: 'perfil', frente: '', bd: { a: -52, b: -34 }, bi: { a: -46, b: -38 } }, cab: { gorro: 'pan' } });
      return [{ svg: aLaLuz(`<g xmlns="http://www.w3.org/2000/svg">${bici(true)}${PAN}</g>`, amb.luz), rueda: true, linea: true }, { ...p, dx: -1.1, dy: -2.5, gesto: 'pedalea' }];
    }
    case 'abuela': return [{ svg: VECINOS.abuela({ luz: amb.luz, sentado: true, tras: SILLA, frente: PATAS, bd: { a: -10, b: 30 }, bi: { a: 14, b: -34 } }), sentado: true }];
    case 'sentado': return [silla('vecino')];
    case 'lee': return [silla('vecina', { propio: { bd: { a: -14, b: -66, cosa: LIBRITO }, bi: { a: 14, b: -60 } }, cab: { gafas: '#5a3424' } })];
    case 'remienda': { const q = silla('pescador', { propio: { bd: { a: -10, b: 40 }, bi: { a: 14, b: -40 } } }); return [q, cosa(despiece('remienda', 'r0').extra.filter(([tono, p]) => p[0] === 'p' && p[1].every(([, y]) => y > -3.2 && y < 0) && tono !== 'pelo').slice(-4))]; }
    case 'siesta': return [silla('vecino', { suelo: true, cab: { gorro: 'palma', ojos: 'dormido', giro: 12 } })];
    case 'oseznoSuelo': return [silla('osezno', { suelo: true })];
    case 'abrazo': return [[-1.83, 1, 'vecina', 0], [1.83, -1, 'vecino', 2]].map(([dx, f, tipo, c]) => ({ ...una(tipo, c, tipo + c, a, [], { propio: { v: 'perfil', bd: { a: -76, b: -14 }, bi: { a: -64, b: -24 } }, cab: { ojos: 'feliz' } }), dx, f }));
    case 'novios': return [
      { ...una('vecina', 'x', 'novia', a, [], { propio: { v: 'tres', falda: '#fffaf2', ropa: '#fffaf2', ...lleva(FLORES) }, cab: { gorro: 'velo', ojos: 'feliz', gafas: '' } }), dx: -1.9 },
      { ...una('vecino', 'rasgo', 'novio', a, [], { propio: { ropa: '#26304c', pant: '#26304c', puno: B }, cab: { gorro: '', ojos: 'feliz' } }), dx: 1.9, f: -1 }];
    case 'hombros': return [una('vecino', r, clave, a, [], { propio: { bd: ALTO.d, bi: ALTO.i } }), { ...una('osezno', 1, 'hijo', a, [], { sentado: true, suelo: true }), dy: -6.9, s: 0.62 }];
    case 'escalera': return [cosa(despiece(t, 'r0', [[0, -5.2]]).extra), { ...una('vecino', r, clave, a, [], { propio: { v: 'espalda', bd: ALTO.d, bi: ALTO.i } }), dy: -4.2 }];
    case 'zancos': return [cosa(despiece(t, 'r0', [[0, -4.6]]).extra.slice(0, 2)), { ...una('vecino', r, clave, a, [], { propio: { bi: ALTO.i }, cab: { gorro: 'arlequin' } }), dy: -4.6 }];
    case 'fotografo': return [{ ...una('campesino', r, clave, a, []), dx: -3.6 }, cosa(despiece(t, 'r0', [[-3.6, 0]]).extra)];
    case 'oseznoSalta': return [{ ...una('oseznoArriba', r, clave, a, [], { propio: { bi: ALTO.i } }), dy: -0.6 }];
    case 'tortilleraManos': return [];
    default: return [una(t, r, clave, a)];
  }
}
export { PASO };
