// (830) Los techos y la copa del pueblo de playa: dónde se posan los pájaros y por dónde sale el humo. Toma el lugar de ../posaderos.js.
import { PISO } from './pueblo.js';
import { altura } from './terreno.js';

export const CEIBA = [[-38.6, 7.12, 92.9], [-40.3, 6.66, 92.7], [-36.2, 5.42, 91.7]], CUMBRERA = [[-31.9, 5.4, 91.95], [-34, 5.35, 91.95], [-30.6, 4.5, 91.9]];
export const AL_SECARSE = [[-31.9, 5.38, 91.95], [-34, 5.33, 91.95]];
export const CHIMENEAS = [[-32.9, PISO + 6.3, 91.6, 1], [-52.6, altura(-52.6, 66.8) + 5.1, 64.6, 1], [-36.9, altura(-36.9, 66.4) + 5.1, 64.2, 1], [-67.2, altura(-67.2, 88.2) + 5, 86, 1]];
