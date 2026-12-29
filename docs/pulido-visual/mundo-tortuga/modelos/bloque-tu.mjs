// «Tú», vestido del arrecife (modelos/tu-arrecife.js), con lo común de docs/pulido-visual/tu-por-mapa: la mochila naranja, la vara con su hueso, los seis recuerdos y el capote de lluvia.
import { readFileSync } from 'node:fs';
import { conTuDe } from '../montana-siguiente/tu-en-mapa.mjs';
export default ({ mas, lee: lee_, pares }) => {
  const suyo_ = (t) => { const P = { tinta: "{ pala: '#46306b', brillo: '#6d4f9e', nervio: '#6d4f9e', filo: '#ffe27a', hule: '#241831', boca: '#ffe27a' }", mango: "{ pala: '#ffc21c', brillo: '#ffe27a', nervio: '#33233f', filo: '#33233f', hule: '#241831', boca: '#ffe27a' }" }[process.env.TU_ALETA]; return P ? t.replace(/const ALETA = \{[^}]*\}/, `const ALETA = ${P}`) : t; }; // TU_ALETA=tinta|mango: la misma aleta en otro color, solo para la lámina que las compara
  const lee = (n) => (process.env.TU_ANTES ? readFileSync(process.env.TU_ANTES, 'utf8') : suyo_(lee_(n))); // TU_ANTES=ruta: el traje de la primera vuelta, solo para comparar
  const suyo = conTuDe({}, { id: 'tortuga', Nombre: 'Tortuga', texto: process.env.TU_COLOR ? lee('tu-arrecife').replace(/MANGO = '#\w+', MANGO2 = '#\w+', MANGO3 = '#\w+'/, () => { const [a, b, c] = process.env.TU_COLOR.split(','); return `MANGO = '${a}', MANGO2 = '${b}', MANGO3 = '${c}'`; }) : lee('tu-arrecife') }); // TU_COLOR=a,b,c: solo para la prueba de contraste
  mas(suyo);
  mas({ 'osos.js': [
    (t) => `import * as MARES from './mar.js';\n${t}`,
    pares([
      ["const TU_M = { './util.js'", "const TU_M = { './mar.js': MARES, './util.js'"],
      ["trajeTu(COSE), quien === 'tu'", "trajeTu(COSE, resto === ':'), quien === 'tu'"], // «:» es mojado: con el capote, las aletas se guardan
      ["    for (const [clase, lugar, region] of prendidos) {\n", "    for (const [clase, lugar, region] of prendidos) {\n      const aqui = PROPIO[`${region}_sitio`]; if (aqui) { m.en({ ry: PI }, () => aqui(m, clase, () => (PROPIO[`${region}_${clase}`] ?? DE_CLASE[clase])(m, COLOR[region]))); continue; }\n"], // en este mapa cuelgan de las correas y del cinturón, no solo de la espalda
      ['(PROPIO[lugar] ?? DE_CLASE[clase])', "(PROPIO[lugar] ?? (region === 'arrecife' ? PROPIO[`arrecife_${clase}`] : null) ?? DE_CLASE[clase])"], // en este mapa, el de su clase aunque la parada cambie de nombre
    ]),
    (t) => `${t}\nexport const RECUERDOS_TU = TU_M['./tu-comun.js'].TU_REC.PROPIO;\n`, // para la lámina de recuerdos sueltos (modelos/tu-piezas.js)
  ] });
};
