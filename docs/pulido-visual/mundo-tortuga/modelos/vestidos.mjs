// El mundo de la tortuga: la montaña escogida (m-tortuga-b, tal como está en la rama de bocetos) más lo que falta alrededor.
// Cada bloque vive en bloques/<nombre>.mjs y sus modelos en modelos/<nombre>*.js. BLOQUES=pueblo,gente elige cuáles; sin eso, todos.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { VESTIDOS as SUYOS } from '../montana-siguiente/vestidos.mjs';
const aqui = new URL('./', import.meta.url);
export const ORDEN = ['mar', 'pueblo', 'pueblo2', 'gente', 'dia', 'gente2', 'siempre', 'tu', 'campamentos', 'paradas', 'hitos', 'orilla', 'animales', 'sitios', 'tiempo', 'fiestas', 'medianas', 'fiestas2', 'peso'];
const pide = process.env.BLOQUES?.split(',');
/** El texto de un modelo, para coserlo dentro de un archivo de la fuente. */
export const lee = (n) => readFileSync(new URL(`modelos/${n}.js`, aqui), 'utf8');
const lee1 = (t, de) => { if (!t.includes(de)) throw new Error(`no encuentro «${de.slice(0, 110)}»`); };
/** Quita de `de` hasta `hasta`, los dos incluidos. */
export const quita = (t, de, hasta = '\n}\n') => { lee1(t, de); const i = t.indexOf(de), j = t.indexOf(hasta, i); if (j < 0) throw new Error(`no encuentro el final de ${de}`); return t.slice(0, i) + t.slice(j + hasta.length); };
/** Cambia lo que va de `de` (incluido) a `hasta` (sin incluir) por `por`. */
export const entre = (t, de, hasta, por) => { lee1(t, de); const i = t.indexOf(de), j = t.indexOf(hasta, i + de.length); if (j < 0) throw new Error(`no encuentro el final de ${de}`); return t.slice(0, i) + por + t.slice(j); };
export const cambia = (t, de, por) => { lee1(t, de); return t.replace(de, () => por); };
/** Varios cambios seguidos: [[de, por, todos?], …]. */
export const pares = (l) => (t) => l.reduce((q, [a, b, todos]) => (todos ? (lee1(q, a), q.replaceAll(a, b)) : cambia(q, a, b)), t);
const M = {}; for (const [f, l] of Object.entries(SUYOS['m-tortuga-b'])) M[f] = [...l];
const mas = (o) => { for (const [f, l] of Object.entries(o)) M[f] = [...(M[f] ?? []), ...(Array.isArray(l) ? l : [l])]; };
/** Texto que se cose al final de un archivo. */
const cose = (f, ...n) => mas({ [f]: [(t) => `${t}\n${n.map(lee).join('\n')}`] });
export const HECHOS = [];
for (const b of ORDEN) { const u = new URL(`bloques/${b}.mjs`, aqui); if (!existsSync(u) || (pide && !pide.includes(b))) continue; (await import(u.href)).default({ mas, cose, lee, quita, entre, cambia, pares }); HECHOS.push(b); }
void readdirSync;
export const VESTIDOS = { ...SUYOS, tortuga: M };
