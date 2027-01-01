// Se consulta el mismo compás que ya mueve los pies. Cada tercera
// vuelta se ofrece una lección. La respuesta cabe en el descanso normal
// y solo se hace si llegaron y se quedan los cinco hasta terminarla.
import { enJuego, REVISA } from '../juegos.js';
export * from '../juegos.js';

export function visitasPrado({ plan, llegan, dias }) {
  const lista = [];
  if (dias?.length !== 2) return lista;
  for (const [r, desde] of Object.entries(llegan)) {
    const juego = REVISA.JUEGOS[r];
    if (!juego) continue;
    const { c0, dura } = plan.ratos[r];
    for (let c = desde; c < dura - 46;) {
      const { u, k, resto } = enJuego(r, c, dura, desde);
      if (u < 0) { c += Math.max(-u, 1); continue; }
      const inicio = c0 + c - u, T = juego.T, fin = inicio + T + 15;
      c = inicio - c0 + T + resto + .05;
      if (k % (r === 'senales' ? 2 : 3) || fin > c0 + dura - 45) continue;
      if (dias.every(d => d.some(g => g.r === r && g.t0 <= inicio && g.t1 >= fin))) {
        lista.push({ inicio, fin, turno: { r, T, n: lista.length } });
      }
    }
  }
  return lista;
}
