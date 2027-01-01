// barrio.js construye una malla opaca por calle, y otra para el carrusel. Al llegar, ambas reciben
// las fibras del puerto. El propio barrio les aplica después su corte animado cuando sube la obra.
import { barrio as arma } from '../barrio.js';
import { encuadra } from './acomoda.js';
import { matePuerto } from './veta-puerto.js';

export function barrio(op) {
  const b = arma(op), suyas = new WeakSet();
  const mueve = b.mueve, ajusta = encuadra();
  b.mueve = (t, h, cam) => {
    ajusta(cam);
    mueve(t, h, cam);
  };
  b.grupo.addEventListener('childadded', ({ child }) =>
    child.traverse((o) => {
      if (!o.isMesh || !o.geometry.attributes.hueso || !o.material.isMeshLambertMaterial) return;
      // Solo el mate sin modificadores. Las hojas, los vidrios y las piezas animadas conservan sus programas.
      if (o.material.customProgramCacheKey() !== '{}') return;
      o.material = matePuerto();
      suyas.add(o.material);
    }),
  );
  b.grupo.addEventListener('childremoved', ({ child }) =>
    child.traverse((o) => {
      if (suyas.has(o.material)) o.material.dispose();
    }),
  );
  return b;
}
