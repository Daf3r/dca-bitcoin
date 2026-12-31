// (846) Lo que las noches especiales le avisan a la tele: qué noche es, de qué hora a qué hora, cuál es el mejor momento y desde dónde se ve.
// Va en `valle3d/fuente/tortuga/` y sale de las mismas cuentas que las mueven (noches.js). La cámara se probó con fotos a esa hora.
import { DURA } from './bajan-crias.js';
import { ARRIBAN, hayArribada, lunaDe, nacenHoy, SALEN, sinLuna } from './noches.js';

/** El mar encendido: Fluffy en la bahía, con su estela; y la playa de atrás, donde entra una de las que anidan. */
export const TOMA_FLUFFY = { p: [72, 11, -104], o: [80, 0, -133], fov: 45 }, TOMA_ATRAS = { p: [-94, 5.6, -25], o: [-42, 10.4, -62], fov: 55 };
/** Las tortuguitas: al salir del nido y al llegar al agua. */
export const TOMA_BAJAN = { p: [9, 5, 134], o: [16, 0.6, 120], fov: 42 }, TOMA_LLEGAN = { p: [3, 3.4, 133], o: [11, -0.4, 140], fov: 44 };
/** La arribada: la playa entera, desde la izquierda; y Lola y sus vecinas, de cerca. */
export const TOMA_ARRIBAN = { p: [-30, 8, 152], o: [-20, 0, 132], fov: 50 }, TOMA_LOLA = { p: [13, 5.4, 137], o: [21, 0.4, 121], fov: 44 };
/** Los avisos de la noche que empieza en `hoy`, en segundos del día: `de` y `a`; `mejor`, de cuándo a cuándo conviene enseñarlo. Los de después de medianoche son del día siguiente y llevan `manana`. */
export function avisosDeNoche(hoy) {
  const l = [];
  if (sinLuna(lunaDe(hoy)) > 0.5) l.push({ dice: 'Hoy no hay luna, y el mar brilla', de: 68400, a: 86400, mejor: [69000, 73200], tomas: [TOMA_FLUFFY, TOMA_ATRAS] });
  if (nacenHoy(hoy)) for (const s of SALEN) l.push({ dice: 'Con la luna llena, las tortuguitas bajan al mar', de: s, a: s + DURA, mejor: [s + 60, s + 210], tomas: [TOMA_BAJAN, TOMA_LLEGAN], ...(s < 43200 ? { manana: true } : {}) });
  if (hayArribada(hoy)) for (const [de, a] of ARRIBAN) l.push({ dice: 'Esta noche llegan muchas golfinas a la vez', de, a, mejor: [de + 720, a - 900], tomas: [TOMA_ARRIBAN, TOMA_LOLA], ...(de < 43200 ? { manana: true } : {}) });
  return l;
}
