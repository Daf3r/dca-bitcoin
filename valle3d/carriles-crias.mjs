// (846) Busca a qué hora y por dónde baja cada tortuguita de la luna llena para que ninguna se encime con otra, e imprime la `TABLA` de fuente/tortuga/bajan-crias.js. Tarda cerca de un minuto. Se corre solo si cambian el camino, el paso o cuántas son:
//   node valle3d/carriles-crias.mjs
import { carga } from '../tests/medidas_3d.mjs';

const { hermana, dondeVa, DURA } = await carga('tortuga', "export { hermana, dondeVa, DURA } from './bajan-crias.js';");
/** Cuántas son, cada cuánto se mira y a cuánto pueden pasar: con las aletas abiertas miden un metro de lado a lado. */
const CUANTAS = 60, CADA = 0.5, CERCA = 1.02, N = Math.ceil(DURA / CADA), { abs, hypot } = Math, l = [];
for (let i = 0, n = 1; i < CUANTAS; i++) {
  // Primero, unas cuantas; luego muchas de un tirón; al final, las que se atrasaron.
  const u = i / (CUANTAS - 1); let sale = Math.round(2 * (12 + 172 * (u < 0.12 ? u * 1.6 : 0.19 + 0.81 * ((u - 0.12) / 0.88) ** 1.12)));
  for (let k = 0; ; k++, n++) {
    const q = hermana([sale, n]), van = []; for (let j = sale; j < N; j++) { const h = dondeVa(q, j * CADA); if (!h) break; van.push(h.p[0], h.p[1]); }
    const choca = l.some((o) => { const d = (sale - o.sale) * 2; for (let j = 0; j < van.length && j + d < o.van.length; j += 2) if (j + d >= 0 && abs(o.van[j + d] - van[j]) < CERCA && hypot(o.van[j + d] - van[j], o.van[j + d + 1] - van[j + 1]) < CERCA) return true; return false; });
    if (!choca && sale * CADA + van.length / 2 * CADA < DURA - 4) { l.push({ sale, van, n }); n++; break; }
    if (k % 12 === 11) sale++; if (k > 3000) throw new Error(`no cabe la ${i}`);
  }
}
console.log(`const TABLA = [${l.map((q) => `[${q.sale}, ${q.n}]`).join(', ')}];`);
