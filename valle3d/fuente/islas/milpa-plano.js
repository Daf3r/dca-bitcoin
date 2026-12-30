import { cajonDe, LUGAR } from './senales-sitios.js';
import { brotes } from './alameda.js';
export * from '../milpa-plano.js';

// Esas dos raíces caían sobre las tablas. Corremos las plantas enteras al talud tras el bordillo.
export function alBorde({mag = [], matas, hierbas, flores},altura) {
  brotes({ matas, hierbas, flores }, altura);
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
