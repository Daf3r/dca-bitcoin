// El director del paseo y sus gestos viajan con las obras donde se usan.
// Hasta entonces solo hay prado, sin paradas ni herramientas prestadas.
import { hay } from './aparte.js';

export function detenido(op) {
  let d;
  const paseo = () => d ??= hay('orilla-islas')?.detenido(op);
  return {
    get libre() { return d?.libre ?? false; },
    get ocupado() { return d?.ocupado ?? false; },
    suelta: q => d?.suelta(q),
    deja: () => d?.deja(),
    arregla: dt => d?.arregla(dt),
    ropa: x => paseo()?.ropa(x) ?? '-suelta',
    mueve: (...a) => paseo()?.mueve(...a),
  };
}
