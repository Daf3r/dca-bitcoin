// El mueble, el corte de la montaña y el giro siguen siendo los de la maqueta del Libro.
// El frasco llega con lo de la espalda, al abrir la mesa. (905)
import { maqueta as mesa } from '../maqueta.js';
import { hay, trae } from './aparte.js';
import { sigueSaldo } from './acomoda.js';
import { verdeLejano } from './verde-lejano.js';
export * from '../maqueta.js';

export function maqueta(op) {
  sigueSaldo(op);
  const v = mesa(op), { ve, alista } = v, recoge = verdeLejano(op);
  let puesta = false, lista = null;
  const pon = () => {
    if (!puesta && (puesta = !!hay('espalda'))) v.grupo.add(...hay('espalda').botella());
  }, llega = () => trae('espalda').then(pon, () => {}); // con mala red, el frasco se pone cuando llega
  v.ve = si => {
    if (si) { pon(); llega(); }
    ve(si);
    if (si) recoge(v.grupo);
  };
  v.alista = compila => lista ??= Promise.race([llega(), new Promise(f => { setTimeout(f, 3000); })]).then(() => alista(compila)).then(() => { recoge(v.grupo); });
  return v;
}
