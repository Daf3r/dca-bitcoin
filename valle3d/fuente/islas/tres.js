// El viaje al prado vale para varias rondas. Cuando cambian de juego sin
// caminar, el letrero y la cámara siguen lo que hace el guía en ese instante.
import { tres as hermanos } from '../tres.js';
import { quienesNavegan } from './guiones-mundo.js';
import { RATOS } from './tres-lugares.js';

export function tres(op) {
  const familia = hermanos(op);
  const mueve = familia.mueve;
  familia.mueve = (t, opciones) => {
    const pueblo = quienesNavegan(familia.grupo)?.pueblo;
    if (pueblo) pueblo.juntos(familia, opciones, mueve);
    else mueve(t, opciones);
  };
  const viaje = Object.getOwnPropertyDescriptor(familia, 'anda').get;
  return Object.defineProperty(familia, 'anda', {
    get() {
      const a = viaje.call(familia);
      if (!a || a.van) return a;
      const plano = quienesNavegan(familia.grupo)?.pueblo?.encuadre(a.mira);
      if (plano) return { ...a, mira: plano };
      if (!RATOS[a.rato]?.prado) return a;
      const r = familia.sitios.guia?.rato;
      return r !== a.rato && RATOS[r]?.prado ? { ...a, rato: r, mira: r } : a;
    },
  });
}
