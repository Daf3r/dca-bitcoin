// La entrada del archivo aparte. El valle la llama cuando ya bajó, con `llegan` (osos.js): desde ahí `oso('rey')` existe, y `COSAS` tiene lo que llevan.
export { COSAS } from './cosas-diez.js';
export { visten } from './gente-diez.js';
export { CEDE, oficioDe, oficios, TRABAJO } from './oficios-diez.js';
export { anchos, guiones, invitan, prenden } from './guiones-diez.js';

// El cartero pasa antes que el osezno y el músico deja que la panadera doble la esquina.
export function turnos(de, k) {
  if (k === 'patria') return { ancho: { osezno: 0.45 } }; // (859) ya está ondeando su banderita: quien entra con la suya lo rodea
  if (de === 'antorcha' && k === 'farolitos') return { salen: { osezno: 1 } };
  if (k === 'trueno') return { salen: { martillo: 4 } }; // (817) entra cuando los demás ya se guardaron: si no, da la vuelta por entre los puestos
  if (de === 'cruz' && k === 'palmas') return { salen: { osezno: 1, musico: 0.35 } };
}
