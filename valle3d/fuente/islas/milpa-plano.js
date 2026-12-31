import { cajonDe, LUGAR } from './senales-sitios.js';
import { brotes } from './alameda.js';
import { verdor } from './loma.js';
export * from '../milpa-plano.js';
import { reservaAnterior as comun } from '../milpa-plano.js';

/** (902) Entre la obra de la biblioteca y el huerto no crecen pinos: desde la plaza tapaban a la maestra y al osezno que siembra. Las matas bajas sí. */
export const reservaAnterior = (x, z, r) => comun(x, z, r) || (r > .95 && Math.hypot(x + 1, z - 92) < 4);

// Esas dos raíces caían sobre las tablas. Corremos las plantas enteras al talud tras el bordillo.
export function alBorde({mag = [], matas, hierbas, flores},altura) {
  // (901) El sorteo común deja cada flor a la altura del pasto de al lado. En una ladera quedaba en el aire, hasta 25 cm.
  for (const flor of flores) flor[1] = Math.min(flor[1], altura(flor[0], flor[2]) - .02);
  // Dos matas crecían dentro de la pared de su casa. Salen a un lado, con la misma raíz.
  for (const [a, b, x, z] of [[-23.802, 65.436, -23.802, 64.42], [-34.333, 63.45, -32.3, 62.7]]) {
    const mata = matas.find(([u,, w]) => Math.hypot(u - a, w - b) < .01);
    if (mata) mata.splice(0, 3, x, mata[1] + altura(x, z) - altura(a, b), z);
  }
  brotes({ matas, hierbas, flores }, altura);
  verdor({ matas, hierbas, flores });
  // Las matas bajas conservan su color y su escala. Las que salían por los
  // cajones de los cinco pasan al borde del ruedo con su misma profundidad.
  const sitios = Object.values(LUGAR).map(p => [p, cajonDe(p)]);
  for (const plantas of [hierbas, flores]) for (const planta of plantas) {
    const [x,,z] = planta;
    if (x < -7 || x > 11 || z < 103 || z > 108) continue;
    if (!sitios.some(([[u,v],[a,b]]) => Math.hypot(x-u,z-v) < 1.11 ||
      (Math.abs(x-a) < 1.31 && Math.abs(z-b) < 1.01))) continue;
    planta[2] = z + 4.88;
    planta[1] = altura(x, planta[2]) - (plantas === hierbas ? .03 : 0);
  }

  for(const planta of mag) {
    const [x,,z]=planta;
    if(x<-46&&x>-58&&z>109&&z<115.1) {
      planta[2]=116.82+(x<-54?.37:0);
      planta[1]=altura(x,planta[2])-.1;
    }
  }
}
