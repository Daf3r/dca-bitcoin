// Osos del archivo. La ilustración no recibe los movimientos ni los nombres.
import { osito } from './ositos.js';

/** El oso con su objeto (496): la carpeta para buscar, la billetera o el libro. @param {'buscar'|'wallet'|'listo'} tarea */
export function archivo(tarea) {
  const leyendo = tarea !== 'wallet', pieza = { buscar: 'carpeta', wallet: 'cartera' }[tarea] ?? 'carpeta';
  return `<span class="ar-oso ar-${tarea}" aria-hidden="true">${osito(leyendo ? 'lee' : 'mochila', { tam: 76 })}<i class="pz pz-${pieza}"></i></span>`;
}

// 345 · Una sola cara para las tres fichas. El objeto que lleva el oso
// identifica la acción incluso cuando se edita y el selector está oculto.
export function escribano(tipo) {
  const [oso, pieza] = { compra: ['lee', 'escribe'], venta: ['mochila', 'cartera'] }[tipo] ?? ['sobre', ''];
  return `<span class="ar-oso ar-${tipo}" aria-hidden="true">${osito(oso, { tam: 76 })}${pieza && `<i class="pz pz-${pieza}"></i>`}</span>`;
}

/** 122 · Viñetas de la bitácora: la fiesta de cada mes, retratada en el valle (461; valle3d/fotos.py).
 * Va con el calendario, sin relación con importes, transacciones ni rendimiento. */
export function sierraDelMes(mes) {
  return `<span class="mes-sierra mes-f${Number(mes.slice(5))}" aria-hidden="true"><i></i></span>`;
}

// 406 y 496 · La primera página: el prado del valle al amanecer en Historia, y de noche en el archivo. El oso se para encima.
export const primeraPagina = (historia) => `<span class="ar-paisaje ar-${historia ? 'alba' : 'noche'}" aria-hidden="true"></span>`;
