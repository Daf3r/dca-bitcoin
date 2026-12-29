// (778–780) Se pide cuando hay un hueco en la plaza. Los tres géneros usan
// los mismos vecinos, el planificador de entradas y el reloj de momentos.js.
import { teatros } from './compania-teatro.js';
import { parejas } from './de-dos.js';
import { paseos } from './paseos-de-plaza.js';

export function guiones(op) {
  return { ...paseos(op.de), ...parejas(op.de, op.pieza), ...teatros(op) };
}

// En el primer plano se ven las patas y el objeto. Al abrir la toma para
// el retablo quedan dentro los dos intérpretes. En julio corren a la izquierda.
// La referencia estable evita reiniciar la cámara en cada cambio de hora.
const cerca = { p: [-32.45, 4.83, 117.25], o: [-33, 2.44, 103.19], fov: 23, alto: 5.4 };
const caja = { p: [-32.82, 5.99, 123.84], o: [-33.04, 3.06, 103.36], fov: 25.8, alto: 6.6 };
const carrera = { p: [-34.68, 6.13, 122.88], o: [-34.65, 2.98, 103.38], fov: 25.6, alto: 6.6 };
export function mirador(k) {
  if (k === 'dosCinco' || k === 'dosBalon' || k === 'dosAbrazo' || k === 'dosFlor') return cerca;
  if (k === 'retablo7') return carrera;
  if (k?.startsWith('retablo')) return caja;
}
