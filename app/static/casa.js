// La fachada elegida también pinta el primer paisaje si el paseo tarda.
import { $ } from './estado.js';
import { MAPA, REINO } from './mapa.js';

// La clave es la misma en todos los mapas; en estos dos, el tejado de siempre es azul. (669) Un mapa en obra enseña las fotos del valle: ahí, de barro.
const AZUL = REINO || (MAPA.id === 'remiendo' && !MAPA.obra);

export const temas = {
  pared: ['Fachada', { mango: 'Mango', jade: 'Jade', coral: 'Coral', lago: 'Lago' }],
  teja: ['Tejado', { barro: AZUL ? 'Azul' : 'Barro', cafe: 'Café', pino: 'Pino' }],
  jardin: ['Patio', { flores: 'Flores', huerto: 'Huerto' }],
  amigo: ['Mascota', { gato: 'Gato', perro: 'Perro' }],
};
const CLAVE = 'libro.pueblo.casa';
export function validar(obj) {
  const o = {};
  for (const [k, [, lista]] of Object.entries(temas)) {
    const v = obj?.[k];
    o[k] = typeof v === 'string' && Object.hasOwn(lista, v) ? v : Object.keys(lista)[0];
  }
  return o;
}

export function mostrar(o, destino) {
  destino.dataset.pared = o.pared;
  destino.dataset.teja = o.teja;
}
export let guardada;
try {
  const previo = JSON.parse(localStorage.getItem(CLAVE));
  if (previo && typeof previo === 'object') {
    guardada = validar(previo);
    mostrar(guardada, $('montana'));
  }
} catch { /* el paseo también funciona sin almacenamiento */ }


export function guardarCasa(o) {
  guardada = o;
  const escena = $('montana');
  if (o) mostrar(o, escena);
  else { delete escena.dataset.pared; delete escena.dataset.teja; }
  try {
    if (o) localStorage.setItem(CLAVE, JSON.stringify(o));
    else localStorage.removeItem(CLAVE);
    return true;
  } catch { return false; }
}
