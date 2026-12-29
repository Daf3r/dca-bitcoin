// Los diez vecinos que solo viven en la tortuga. La ropa está en modelos/gente-ropa.js y gente-ropa-2.js; lo que hacen con las manos, en gente-gestos.js; con lo que se tapan de la lluvia, en gente-lluvia.js.
// Se cosen a osos.js y a gestos.js con parches cortos, que solo añaden. `quien~libre`: el mismo vecino sin nada en las manos, para misa y las fiestas.
export default ({ mas }) => {
  mas({
    'osos.js': [
      ["import { mezcla, Modelo, paso, tabla, tope } from './util.js';", "import { mezcla, Modelo, paso, tabla, tope } from './util.js';\nimport { vistenGente, SUELTOS_GENTE, SENTADOS_GENTE, PORTE_GENTE } from './gente-ropa.js';\nimport { vistenGente2 } from './gente-ropa-2.js';\nimport { lluviaGente } from './gente-lluvia.js';"],
      ['const SUELTOS = { ', 'const SUELTOS = { ...SUELTOS_GENTE, '],
      ['    if (ropa) m.tinte = tinte(q, ropa);', "    m.libre = ropa === 'libre'; if (ropa && !m.libre) m.tinte = tinte(q, ropa);"],
      ["const baja = SENTADOS.has(quien.split('~')[0]) ? -9 : 0;", "const baja = SENTADOS.has(quien.split('~')[0]) && !(SENTADOS_GENTE.has(quien.split('~')[0]) && quien.endsWith('~libre')) ? -9 : 0;"],
      ['  obj.scale.setScalar(alto / 100);\n  const anima', '  obj.scale.setScalar(alto / 100);\n  if (PORTE_GENTE[quien]) b[0].scale.set(...PORTE_GENTE[quien]);\n  const anima'],
      ['  moldes.set(clave, [g, c, { brazos: m.brazos,', '  if (m.libre) m.brazos.libre = true;\n  moldes.set(clave, [g, c, { brazos: m.brazos,'],
      (t) => `${t}\nconst COSE_GENTE = { ...COSE, PELO, pano, tela, saco, ala, rayada, peto, reparte, ovalo, caraZ, torsoZ, SUELTO, MANO_I, MANO_D, FIJO, OJOS, PATA_I, PATA_D };\nObject.assign(VESTIR, vistenGente(COSE_GENTE), vistenGente2(COSE_GENTE));\nObject.assign(PRENDAS, lluviaGente(COSE_GENTE));\nfor (const q of SENTADOS_GENTE) SENTADOS.add(q);\n`,
    ],
    'gestos.js': [
      ["import { paso, tope } from './util.js';", "import { paso, tope } from './util.js';\nimport { oficiosGente, TOMA_GENTE, PLOMO_GENTE, CUELLO_GENTE, LLENA_GENTE } from './gente-gestos.js';"],
      ['export const TOMA = {\n', 'export const TOMA = {\n  ...TOMA_GENTE,\n'],
      ['  const OFICIO = {\n', '  const mecida = { x: 0, z: 0, s: 1 };\n  const OFICIO = {\n    ...oficiosGente({ quien, brazos, zurdo, diestro, art, base, cu, su, fase, cada, suave, palma, lleva, mueve, inclina, mecida, b, pi, pd, fi, fd }),\n'],
      ["      if (anda > 0.001 && quien !== 'musico') {", "      if (anda > 0.001 && quien !== 'musico' && !(LLENA_GENTE[quien]?.[a.l > 0 ? 1 : 0] && !art.brazos.libre)) {"],
      ['      if (a.l !== cual && cual !== 0) continue;\n', '      if (a.l !== cual && cual !== 0) continue;\n      if (LLENA_GENTE[quien]?.[a.l > 0 ? 1 : 0] && !art.brazos.libre) { mueve(a, 0, (5 + 1.4 * sin(n)) * alza, 2.4 * alza); continue; }\n'],
      ["      if (quien !== 'guia') for (const [p, l, q] of [[pi, -1, 0], [pd, 1, 1.7]])", "      if (quien === 'redera') { pi.rotation.x = pd.rotation.x = 0.1; } else if (quien !== 'guia') for (const [p, l, q] of [[pi, -1, 0], [pd, 1, 1.7]])"], // sentada en la arena, no en una orilla: las patas no cuelgan
      ['    enlazaCuello(ca.rotation, t, dt);\n', '    if (CUELLO_GENTE[quien]) { ca.rotation.x *= CUELLO_GENTE[quien]; ca.rotation.y *= CUELLO_GENTE[quien]; ca.rotation.z *= CUELLO_GENTE[quien]; }\n    enlazaCuello(ca.rotation, t, dt);\n'],
      ["    if (quien === 'osezno') su.rotation.z", "    if (mecida.fin) mecida.fin();\n" + "    if (quien in PLOMO_GENTE) { const a = brazos[PLOMO_GENTE[quien]]; ORO.copy(cu.quaternion).multiply(a.hombro.quaternion).multiply(a.codo.quaternion).multiply(a.mano.quaternion); su.quaternion.copy(ORO.invert()).multiply(Q2.setFromAxisAngle(EJE.z, mecida.z + sin(f * 1.1) * 0.02 - s * 0.13)).multiply(Q2.setFromAxisAngle(EJE.x, mecida.x + sin(f * 0.9 + 1) * 0.02)); }\n    if (quien === 'osezno') su.rotation.z"],
    ],
  });
};
