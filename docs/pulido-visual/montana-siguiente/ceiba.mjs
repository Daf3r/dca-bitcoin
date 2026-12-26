// «La ceiba»: dos composiciones, en bloques. `m-ceiba-a`, la ceiba hueca; `m-ceiba-b`, la de los pisos. El pueblo es el de hoy, tal cual: el suyo va después de escoger.
import { prado, pueblo } from './ceiba-valle.mjs';
import { SOMBRA_LIGERA } from './sombra-ligera.mjs';
import { CABLE, COPAS, RETULOS } from './volcan.mjs';
const PIEDRA = { losa: ['#ead9b8', '#d9c39a', '#f3e6cb', '#cdb488'], grada: ['#d9c39a', '#cdb488'], muro: ['#a98e6c', '#927657', '#bfa583', '#7d6449'], muroPie: '#5a4630', bordillo: ['#f6ead0', '#e9d5ac'], canto: { tonos: ['#f3e6cb', '#d3bd95', '#b89f78'], cubre: 0.4, alto: 0.24 }, fin: 0, musgo: ['#6fa04a', '#88b457', '#5a8b40'], mata: ['#5f9a3f', '#8abf50', '#4a8436'], hastaMata: 24 };
/** Quien vive en la ventana grande del tronco: apoya las dos patitas en el alféizar, mira a un lado y a otro y, cada tanto, saluda. De noche se mete y queda la luz. */
const VIVE = (cambia, lee) => ({
  'osos.js': [(t) => `${t}\n${lee('ceiba-ropa')}`],
  'vida.js': [(t) => [["import { mate } from './materiales.js';", "import { mate, U } from './materiales.js';"], ["import { rellanos } from './terreno.js';", "import { rellanos, SUYO } from './terreno.js';"], ["const NOMBRE = { farolero:", "const NOMBRE = { hila: 'Quien hila el algodón', farolero:"],
    ['  // Los que caminan: andan,', `  // Asoma por la ventana del tronco. Las patitas se quedan en el alféizar; cuando saluda, la otra no se mueve.
  const [vx, vy, vz] = SUYO.VENTANA, REPOSA = { en: [15, 41.5, 31], dedos: [-0.35, -0.1, 1], palma: [0, -1, 0.05], polo: [40, 25, -4] };
  pon('hila', vx, vy - 4.36, vz - 0.7, { alto: 4.8, ry: -0.12 }, (t, s) => {
    s.obj.position.y = U.uNoche.value > 0.5 ? -99 : s.casa.p.y;
    const u = (t + 9) % 26, k = paso(0, 0.6, u) * (1 - paso(3, 3.7, u)), v = (t % 17) / 17, lado = paso(0.1, 0.2, v) * (1 - paso(0.42, 0.52, v)) - paso(0.6, 0.7, v) * (1 - paso(0.9, 1, v));
    return { manos: [k > 0.001 ? { capas: [[REPOSA, 1 - k]] } : REPOSA, REPOSA], saluda: k, brazo: -1, mira: [lado * 0.5 * (1 - k), -0.1], gira: 0.16 * lado * (1 - k) };
  });
  // Los que caminan: andan,`]].reduce((q, [de, a]) => cambia(q, de, a), t)],
});
export const ceibas = (V, { PUERTAS, con, lee, terreno, esculpida, roca, CERRO, COMUN, TIERRA, FAROLES, conNubes, teleferico, cambia, entre }) => {
  const PROPIOS = [(t) => entre(t, '  m.en({ x: c.x + 0.2, y: c.y + 0.14, z: c.z - 0.4, s: 1.12 }', '  // 1M: la torre vigía sobre patas.', ''), (t) => entre(t, '  m.en({ x: t.x, y: t.y + 0.14, z: t.z - 0.3, s: 1.08 }, () => {', '  llegada(m, v, ha, b, rellanos.cumbre);', ''), ['  repisa(t, 3.7, 2.7);\n', '']];
  for (const [k, tele] of [['a', [70, 28]], ['b', [70, 28]]]) V[`m-ceiba-${k}`] = con('hoy', {
    'terreno.js': [terreno(`ceiba-${k}`, (q) => `${lee('cuerpo-comun')}\n${lee('ceiba-comun')}\n${q}`), ['.map((k) => largos[junto(rellanos[k])])]', ".map((k) => (k === 'cumbre' ? largos.at(-1) : largos[junto(rellanos[k])]))]"], ...(k === 'b' ? [PUERTAS] : [])],
    'camino.js': [(t) => cambia(t, '  G.userData.pano = pano;', '  G.userData.pano = pano; G.userData.astas = b;'), ...esculpida(`ceiba-${k}`, { cama: '#8a6a48', observatorio: false, piedra: PIEDRA, retoca: (q) => `${lee('ceiba-piezas-comun')}\n${k === 'a' ? lee('ceiba-copa') : ''}\n${q}` }), ...PROPIOS],
    ...COMUN, 'montar.js': [...COMUN['montar.js'], ...RETULOS(cambia, k === 'a' ? { millon: '19, 9.2', cien: '-7.7, 4.6', enTel: "if (an < 600 && k === 'c1M') { const r = enPantalla(p, 4, 14.4); return [an - 8, r[1]]; }\n    if (an < 600 && k === 'c100k') return [96, enPantalla(p, 0, 12.6)[1]];" } : { millon: '-4, -4.6', cien: '-6.2, 3.4', enTel: "if (k === 'cima') return enPantalla(p, -8.4, 8.4);\n    if (an < 600 && k === 'c1M') return [118, enPantalla(p, 0, 13)[1]];\n    if (an < 600 && k === 'c100k') return [104, enPantalla(p, 0, -4.6)[1]];" })], 'vegetacion.js': [...COMUN['vegetacion.js'], ...COPAS], 'suelo.js': [roca(CERRO), ...TIERRA, ['nieve = 38.2', 'nieve = 99']], 'teleferico.js': [teleferico(tele), ...CABLE], 'faroles.js': FAROLES,
    'globo.js': [['[-28, 34], [-15, 43], [-6, 58]', '[-34, 46], [-24, 56], [-9, 63]'], ['[-20, 54], [-18, 45], [-12, 47], [-4, 58]', '[-21, 57], [-19.4, 51], [-13, 53], [-4, 61]']], // más abierta, hacia el pueblo: pasaba rozando la casa de los 100 mil
    'lejania.js': [conNubes[0], [/G\.add\(im, segunda\(\)\);/, 'G.add(im); G.add(nubesPropias()); void segunda;']],
  });
  // Encima de lo común: quien vive en el tronco y el prado bajo la copa.
  const pares = (l) => (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t), mas = (o) => { for (const [n, l] of Object.entries(o)) V['m-ceiba-a'][n] = [...(V['m-ceiba-a'][n] ?? []), ...l]; };
  mas({ 'camino.js': [(t) => cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { lejosDelRio } from './terreno.js';")] }); mas(VIVE(cambia, lee)); mas(prado({ pares, lee })); if (!process.env.PUEBLO_DE_HOY) mas(pueblo({ pares, lee }));
  if (!process.env.SOMBRA_DE_HOY) { const { 'pueblo.js': _teja, ...ligera } = SOMBRA_LIGERA; mas(ligera); } // la palma ya dice sola qué no hace sombra
};
