// (664) Los colores que alumbran solos: uno con 2 de más (`deLuz`) se ve igual de día y de noche. Si es el verde del hilo, en las fiestas cambia con él. Toma el lugar de ../luz-propia.js.
import { HILADO } from './lumbres.js';

export const LUZ_PROPIA = {
  cabeza: `${HILADO}\nuniform float uPaseo;`,
  // (819) Las ventanas claras de las casas de atrás (la torre, el taller, las de la rama) no son faroles: se apagan cuando su gente se duerme.
  farol: 'claro*(uCuerda < .5 && (vMundo.x < -62. || (vMundo.z < 73. && vMundo.x < -19.5)) ? 0. : 1.)',
  color: `
        #ifdef USE_COLOR
          if (vColor.r > 1.9) { vec3 pr = vColor.rgb - 2.; if (pr.g > 1.3*max(pr.r, pr.b)) pr = hilado(pr, (vMundo.x - uPaseo*step(200., vMundo.z) + vMundo.y)*.1, vMundo.y); outgoingLight = pr*mix(.86, 1.12, uNoche); }
        #endif`,
};
