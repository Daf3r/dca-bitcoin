// Las seis fiestas del volcán (montes/volcan-fiestas.js), cosidas en navidad.js. Las piezas sueltas son las de las islas.
/** De un archivo de piezas, solo las que se piden: cada una va del principio de su renglón al de la siguiente. */
const trae = (t, nombres) => { const L = t.split('\n'), R = []; for (const n of nombres) { const i = L.findIndex((l) => new RegExp(`^(const|function) ${n}\\b`).test(l)); if (i < 0) throw new Error(`No está la pieza ${n}`); let j = i + 1; while (j < L.length && !/^(const|function|\/\/|\/\*\*|let|export)/.test(L[j])) j++; R.push(...L.slice(i, j)); } return R.join('\n'); };
/** El árbol redondo de la plaza le tapaba el de Navidad: pasa al otro lado de la curva, como en el reino y en las islas, con sus pericos. */
const ARBOL_EN = [2.8, 97.6];
export const fiestasEnElVolcan = ({ pares, lee }) => ({
  'navidad.js': [pares([["import { altura, camino, rellanos } from './terreno.js';", "import { altura, camino, rellanos, SUYO } from './terreno.js';"], ["import { mezcla, Modelo, semilla } from './util.js';", "import { mezcla, Modelo, paso, semilla } from './util.js';"],
    // Las bombillas, de 20 caras: se ven de tres a seis píxeles, y con 80 eran la mitad de lo que pesaba la Navidad.
    ['export function luces(lista) {', 'export function luces(lista, caras = 0) {'], ['g = mergeVertices(new T.IcosahedronGeometry(1, 1)', 'g = mergeVertices(new T.IcosahedronGeometry(1, caras)']]),
    (t) => `${t}\n${lee('volcan-fiestas').replace('/*TRAIDO*/', () => `${trae(lee('cielo-a-fiestas').replace(/^export /gm, ''), ['PASCUA', 'fiestaDeIslas', 'X', 'cuerda', 'largo', 'HOJA', 'PICO', 'con', 'hilera', 'pano', 'farolito', 'ayote', 'palmon', 'vela', 'flor', 'porElCamino', 'alfombra'])}\n${trae(lee('volcan-c-piezas'), ['petalos'])}`)}`],
  'vegetacion.js': [pares([['export const FLOR = [-15.4, 95.6];', `export const FLOR = [${ARBOL_EN}];`], ['  ocupado.push([FLOR[0], FLOR[1], 3.4]);', '  ocupado.push([FLOR[0], FLOR[1], 3.8], [-15.4, 95.6, 3.4], [-13.7, 92.6, 4.2]);']])],
  'rutas.js': [pares([['ALMENDRO = [[-15.2, 7.95, 96.9], [-16.7, 7.9, 96.6], [-13.8, 7.95, 96.6]]', `ALMENDRO = [[${ARBOL_EN[0] + 0.2}, 8.25, ${ARBOL_EN[1] + 1.3}], [${ARBOL_EN[0] - 1.3}, 8.2, ${ARBOL_EN[1] + 1}], [${ARBOL_EN[0] + 1.6}, 8.25, ${ARBOL_EN[1] + 1}]]`]])],
  // En la meta, los farolitos del cielo suben por la izquierda, sobre el lago, sin pasar por la ladera ni por las banderas.
  'guiones.js': [pares([['mezcla(-37 + i * 2.2, 2 + i * 3.4, w ** 1.25) + 1.3 * sin(t * 0.8 + i * 2), mezcla(4.5, 47 + (i % 3) * 4, w), mezcla(101, 30, w)', 'mezcla(-37 + i * 2.2, -47 + i * 2.6, w ** 1.25) + 0.9 * sin(t * 0.8 + i * 2), mezcla(4.5, 31 + (i % 3) * 2.6, w), mezcla(101, 40, w)']])],
  'montar.js': [pares([["import { ARBOL, cohetes, NACE, navidad } from './navidad.js';", "import { ARBOL, cohetes, fiestasDelVolcan, NACE, navidad } from './navidad.js';"], ['  const fiesta = { value: 0 }, ancho', '  const fie = fiestasDelVolcan(); e.add(fie);\n  const fiesta = { value: 0 }, ancho'], ['    far.pon(Boolean(dia.navidad));', '    far.pon(Boolean(dia.navidad));\n    fie.pon(dia);'],
    ['nev.mueve(reloj, frio.nevada, ', 'fie.mueve(reloj, op.doce ? op.doce() : (dia.doce ?? (dia.turno === "f31-doce" ? 45 : -600)) + reloj); nev.mueve(reloj, frio.nevada, ']])],
});
