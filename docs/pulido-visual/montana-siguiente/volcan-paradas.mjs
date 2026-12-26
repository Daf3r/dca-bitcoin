// (Boceto 56) Las seis paradas propias y los dos hitos del volcán. `m-volcan-p` es `m-volcan-c` con ocho lugares más en la orilla: las seis paradas (montes/volcan-paradas.js) y los dos hitos de etapa, de 36 metros
// (montes/volcan-hitos.js); lo demás del mapa no cambia. Se fotografían con `lugar: 'arena' | 'taller' | 'ladera' | 'cangrejos' | 'tubo' | 'chorro' | 'organo' | 'volcancito'` (tomas/volcan-paradas.json); `t` son los segundos desde que llega «Tú».
export const NUEVAS_DEL_VOLCAN = ['arena', 'taller', 'ladera', 'cangrejos', 'tubo', 'chorro', 'organo', 'volcancito'];
export const paradasDelVolcan = (V, { lee, cambia }) => {
  const pares = (l) => (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t), A = V['m-volcan-c'];
  // Los pasos y el «Tú» de las paradas son los mismos del mundo remendado: se escriben una vez.
  const R = lee('remiendo-paradas'), comun = R.slice(R.indexOf('/** Un camino a pie'), R.indexOf('// A. El alfiletero')), cuales = (process.env.PARADAS?.split(',') ?? NUEVAS_DEL_VOLCAN);
  V['m-volcan-p'] = {
    ...A,
    'lago.js': [...A['lago.js'], (t) => cambia(t, 'export const LUGARES = { ', `${comun}\n${lee('volcan-paradas')}\n${lee('volcan-hitos')}\nexport const LUGARES = { ${cuales.join(', ')}, `), pares([["import { mezcla, Modelo, paso, ruido, semilla } from './util.js';", "import { arranca, mezcla, Modelo, paso, ruido, semilla, tope } from './util.js';\nimport { NIEBLA as NIE_, RUIDO as RUI_, U as AIRE_ } from './materiales.js';\nimport { oso as osoDe } from './osos.js';"]])],
    'orilla.js': [...A['orilla.js'], pares([['chorro: materiales().chorro, obra: materiales().obra,', 'chorro: materiales().chorro, obra: materiales().obra, brilla: materiales().luz,']])],
    // «Tú» sin la vara, para lo que se hace con las dos manos, y con el sombrero suelto, para acostarse o recoger agua: la misma ropa. (Lo mismo que en remiendo-paradas.mjs.)
    'osos.js': [...(A['osos.js'] ?? []), pares([['/** Lo suelto: de qué hueso cuelga y por dónde se mece. */', "VESTIR['caminante-suelta'] = (m) => VESTIR.tu(m, false, { ...ATUENDO.senda, vara: false });\nVESTIR['caminante-echado'] = (m) => VESTIR.tu(m, false, { ...ATUENDO.senda, vara: false, gorro: (q) => sombrero(q, { hueso: SUELTO, ala: '#b87a45', copa: '#c58850', cinta: '#6b3a2c', r1: 41, alto: 21, punta: 0.78, alza: (a, v) => v * v * 5.5 * Math.sin(a) ** 2 - v * v * 1.6 }) });\n/** Lo suelto: de qué hueso cuelga y por dónde se mece. */"], ['function sombrero(m, { ala: a, copa, cinta, r1, alto, alza, punta = 0.8 }) {\n  m.hueso = CABEZA;', 'function sombrero(m, { ala: a, copa, cinta, r1, alto, alza, punta = 0.8, hueso = CABEZA }) {\n  m.hueso = hueso;']])],
    // `sienta`: las patas al frente, para la tabla. (Lo mismo que en hermanos.mjs.)
    'gestos.js': [...(A['gestos.js'] ?? []), pares([['sacude = 0, pata = 0, monta = 0 } = {}) => {', 'sacude = 0, pata = 0, monta = 0, sienta = 0, patalea = 0 } = {}) => {'], ['      // En una sola pata: el peso se va a la otra.', "      if (sienta) for (const [p, pie, l] of [[pi, fi, -1], [pd, fd, 1]]) { p.rotation.set((-1.32 + 0.2 * patalea * sin(t * 5.2 + l * 1.4)) * sienta, 0, 0.26 * l * sienta); p.userData.z0 ??= p.position.z; p.position.z = p.userData.z0 + 5 * sienta; pie.rotation.set((0.25 + 0.14 * sin(f * 1.7 + l)) * sienta, 0, 0.12 * l * sienta); }\n      // En una sola pata: el peso se va a la otra."]])],
  };
};
