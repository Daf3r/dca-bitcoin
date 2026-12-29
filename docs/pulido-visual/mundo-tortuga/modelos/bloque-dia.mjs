// El día en la plaza: los trece ratos con los diez vecinos, y el rato callado. Los guiones están en modelos/dia-guiones.js y lo que sale a la plaza, en modelos/dia-cosas.js.
// No toca los guiones de la app: añade los suyos con el nombre `dia-…` y cambia a cuál lleva cada turno.
// Para las fotos de los hermanos, los tres de pie (hermanos.mjs) y, ya posados, el más chico y Puppy (tomas/dia-dos.mjs). En la app ya existen los cinco; eso no entra.
import { conHermanos } from '../montana-siguiente/hermanos.mjs';
export default ({ mas, cambia }) => {
  mas({
    'guiones.js': [
      [`import { mezcla, paso, tabla, tope } from './util.js';`, `import { mezcla, paso, tabla, tope } from './util.js';\nimport { TURNO_DIA, TURNO_FIJO } from './dia-guiones.js';`],
      [`'playa'].map((k) => [k, k])),\n};`, `'playa'].map((k) => [k, k])),\n  ...TURNO_FIJO,\n};`],
      [`fresca: 'fresca' };`, `fresca: 'fresca', ...TURNO_DIA };`],
      // El animal que marca la hora sigue bajando a la orilla de la plaza en los mismos ratos.
      [`const COMPARTE = {`, `const COMPARTE = { 'dia-amanece': 'gallo', 'dia-siesta': 'garrobo', 'dia-pupusas': 'zanates', 'dia-tarde': 'zanates', 'dia-vuelta': 'zanates',`],
    ],
    'momentos.js': [
      [`import { voceador } from './voceador.js';`, `import { voceador } from './voceador.js';\nimport { delDia } from './dia-guiones.js';`],
      ['  conVisitas(GUION, { invita, brinda, copas });', `  conVisitas(GUION, { invita, brinda, copas });\n  delDia({ GUION, pieza, lleva, cinne, de, invita, cosas, puerta: () => pieza('puerta', () => puertaAbierta(-51.2, 95.2), -51.2, PISO, 95.2), nombre: gente.nombres });`],
    ],
    'vida.js': [
      ['const CABEN = 22;', 'const CABEN = 40;'],
      ["const NOMBRE = { ", "const NOMBRE = { cuidadora: 'La cuidadora', nidera: 'La nidera', coralero: 'El coralero', buza: 'La buza', caracolero: 'El caracolero', lanchero: 'El lanchero', redera: 'La redera', coquera: 'La coquera', vidriero: 'El vidriero', surfito: 'El surfito', "],
      ['    grupo: G, todos,\n', '    nombres: NOMBRE,\n    grupo: G, todos,\n'],
    ],
    'montar.js': [['/^(clases|pupusas|fresca)$/.test(momento)', '/^(clases|pupusas|fresca|dia-manana|dia-pupusas|dia-fresca)$/.test(momento)'],
      // La rockola cede el paso por nombre: se le dice el rato de siempre que corresponde, para que siga sonando cuando sonaba.
      ['const momentoDe = (d) => { const m = loSuyo(d); return roc.id && d === dia && !rockolaCalla({ momento: m,', 'const momentoDe = (d) => { const m = loSuyo(d); return roc.id && d === dia && !rockolaCalla({ momento: DE_SIEMPRE[m] ?? m,'],
      ['get sinRockola() { return loSuyo(dia); }', 'get sinRockola() { const m = loSuyo(dia); return DE_SIEMPRE[m] ?? m; }'],
      [`import { miraRockola, ROCKOLA, rockola } from './rockola.js';`, `import { miraRockola, ROCKOLA, rockola } from './rockola.js';\nimport { DE_SIEMPRE } from './dia-guiones.js';`]],
  });
  if (process.env.HERMANOS !== '1') return;
  // Los tres de pie, tal como los arma hermanos.mjs: se le pide su lista y se toma la del valle de siempre.
  const V = {}; conHermanos(V); const { 'enseres-ano.js': suyas, ...H } = V['h-siempre']; mas({ ...H, 'enseres-ano.js': suyas });
  mas({ 'enseres.js': [(t) => cambia(t, 'export const EN_MANO = {', "export const EN_MANO = {\n  /** El más chico y Puppy, posados. */\n  dos: (pose, alto) => { const g = globalThis.DIA_DOS(T, pose, pielYLinea()); g.scale.setScalar(alto / 100); return g; },\n  deDia: (cual, ...con) => { const o = DE_DIA[cual]; return con.length ? o(...con) : o(); },\n  deEscena: (cual, ...con) => DE_ESCENA[cual](...con),"),
    (t) => `${/import \{[^}]*pielYLinea/.test(t) ? '' : "import { pielYLinea } from './osos.js';\n"}import { PIEZAS as DE_DIA } from './dia-cosas.js';\nimport { ESCENA as DE_ESCENA } from './dia-escenas.js';\n${t}`] });
};
