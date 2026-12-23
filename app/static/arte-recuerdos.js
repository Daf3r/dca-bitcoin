// 366 · Un recuerdo por estampa. Desde el campamento 443 son fotos del valle en 3D: la escena la pone la hoja de estilos (foto.js) y aquí
// queda lo que se dice de cada una, y la lluvia, que cae encima.
import {serie} from './arte-relieve.js';
import {foto} from './foto.js';

const escena = {
  primera:'Tú saludas al pie de la montaña, con todo el camino por delante.',
  campamento:'Dos osos saludan frente a la cabaña del campamento.',
  sendero:'El caminante mira la laguna desde el mirador.',
  racha:'El sendero brilla de noche hasta la cumbre.',
  lluvia:'La abuela y la osezna comparten el paraguas en la plaza.',
  bosque:'Los oseznos juegan con un rehilete entre los pinos.',
  carta:'El cartero trae una carta a la plaza.',
};

export function postalRecuerdo(arte) {
  const gotas=arte==='lluvia'?`<path class="rv-gotas" fill="none" stroke="#e3f6ff" stroke-width="1.6" stroke-opacity=".6" d="${serie(64,i=>`M${i*103%560} ${i*71%367-54}l-4 11`)}"/>`:'';
  return foto(`recuerdo-${arte}`,[560,308],'rv-lamina',escena[arte],gotas);
}
