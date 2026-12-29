// (834) «Tú», detenido en una parada de la tortuga (../en-su-parada.js). Aquí no guarda el palo en la mano: lo clava en la arena, al lado del sendero, y si hace falta deja también la mochila (lo-que-deja.js). Toma el lugar de ../detenido.js.
import { detenido as deTodos } from '../en-su-parada.js';
import { loQueDeja } from './lo-que-deja.js';

export const detenido = (o) => deTodos({ ...o, cosas: loQueDeja(o) });
