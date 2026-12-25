// (631) El pueblo que crece: quién ha llegado, qué se está levantando y cuántos años tiene el árbol, en una fecha cualquiera. Todo sale de los movimientos
// del libro y del calendario: no se guarda nada, y a los mismos movimientos y la misma fecha, el mismo pueblo en todos los aparatos. Cómo se ve cada cosa
// está en `valle3d/fuente/barrio.js`. Quien no debe saber por dónde va el saldo (las visitas y la ventanita) no llama a nada de esto y ve el pueblo de siempre.

/** El día en que empieza a crecer. Lo que ya se había cruzado llega desde aquí, de uno en uno: nadie llega antes. */
export const SALIDA = '2026-12-28';
/** Cuántos días pasan, por lo menos, entre una llegada y la siguiente. */
const CADA = 7;
/**
 * Los dieciséis pasos, uno por cada etapa de 1.25M a 10M: `quien` llega a vivir (los nombres son los de valle3d/fuente/ropa-vecinos.js), y `cuenta` es lo que
 * se dice de ese día. `sigue`: cómo se anuncia mientras falta. `obra`: lo que se ve levantar, y `va`, cómo se dice cada parte si no es una casa. Sin cifras: quien lo lea no sabe por dónde va el saldo.
 * @type {{ id: string, m: number, quien?: string[], cuenta: string, sigue: string, obra?: string, va?: string[] }[]}
 */
export const PASOS = [
  { id: 'calle', m: 1_250_000, cuenta: 'Se abrió la calle nueva, con sus faroles.', sigue: 'la calle nueva', obra: 'La calle nueva', va: ['ya tiene sus estacas', 'ya va por la mitad', 'ya tiene todas sus piedras', 'ya le ponen los faroles', 'ya casi está'] },
  { id: 'costura', m: 1_500_000, quien: ['costurera'], cuenta: 'Llegó la costurera a la casa morada.', sigue: 'la costurera', obra: 'La casa morada' },
  { id: 'heladeria', m: 1_750_000, cuenta: 'Quedó lista la heladería.', sigue: 'la heladería', obra: 'La heladería' },
  { id: 'heladera', m: 2_000_000, quien: ['heladera'], cuenta: 'Llegó la heladera y abrió la heladería.', sigue: 'la heladera' },
  { id: 'floristeria', m: 2_250_000, cuenta: 'Quedó lista la floristería.', sigue: 'la floristería', obra: 'La floristería' },
  { id: 'florista', m: 2_500_000, quien: ['florista'], cuenta: 'Llegó la florista y abrió la floristería.', sigue: 'la florista' },
  { id: 'familia', m: 3_000_000, quien: ['mama'], cuenta: 'Llegaron una mamá y su bebé a la casa turquesa.', sigue: 'una mamá con su bebé', obra: 'La casa turquesa' },
  { id: 'relojeria', m: 3_500_000, quien: ['relojero'], cuenta: 'Llegó el relojero y abrió la relojería.', sigue: 'el relojero', obra: 'La relojería' },
  { id: 'clinica', m: 4_000_000, quien: ['doctora'], cuenta: 'Llegó la doctora y abrió la clínica.', sigue: 'la doctora', obra: 'La clínica' },
  { id: 'carpinteria', m: 4_500_000, quien: ['carpintero'], cuenta: 'Llegó el carpintero y abrió su taller.', sigue: 'el carpintero', obra: 'El taller del carpintero' },
  { id: 'radio', m: 5_000_000, quien: ['locutor'], cuenta: 'Llegó el locutor y ya hay radio en el pueblo.', sigue: 'el locutor de la radio', obra: 'La radio' },
  { id: 'gemelos', m: 6_000_000, quien: ['gemelo', 'gemela'], cuenta: 'Llegaron los gemelos a la casa turquesa.', sigue: 'los gemelos', obra: 'Su cuarto en la casa turquesa' },
  { id: 'bomberos', m: 7_000_000, quien: ['bombera'], cuenta: 'Llegó la bombera y abrió el cuartel.', sigue: 'la bombera', obra: 'El cuartel' },
  { id: 'arriba', m: 8_000_000, cuenta: 'Se terminó la fila de arriba: cinco casas más.', sigue: 'la fila de arriba', obra: 'La fila de arriba', va: ['ya tiene sus estacas', 'ya tiene una casa', 'ya tiene dos casas', 'ya tiene tres casas', 'ya tiene cuatro casas'] },
  { id: 'ultima', m: 9_000_000, cuenta: 'Se terminó la última casa, con sus faroles.', sigue: 'la última casa', obra: 'La última casa' },
  { id: 'todos', m: 10_000_000, cuenta: 'El pueblo está entero.', sigue: 'la fiesta del pueblo entero' },
];
/** Las obras del pueblo, una cada seis paradas de la orilla: lo que se ve, y lo que se dice cuando queda lista. */
export const OBRAS = [
  { id: 'palomar', nombre: 'El palomar' }, { id: 'horno', nombre: 'El horno de todos' }, { id: 'pozo', nombre: 'El pozo' },
  { id: 'juegos', nombre: 'Los juegos de los oseznos' }, { id: 'pergola', nombre: 'La pérgola' }, { id: 'caballitos', nombre: 'Los caballitos' },
];
export const POR_OBRA = 6;
/** Lo que suma el árbol con los años. Desde los quince, una pieza hecha por los vecinos cada cinco. */
export const DEL_ARBOL = [[1, 'Se plantó'], [3, 'Tiene banca'], [7, 'Tiene columpio'], [10, 'Da sombra a la calle'], [15, 'Tiene farolitos'], [20, 'Tiene casitas para los pájaros'], [25, 'Tiene mesa de damas'], [30, 'Tiene campanitas'], [35, 'Tiene un mirador'], [40, 'Tiene la rueda de los nombres']];
/** En cuántas partes sube una casa: con estacas (0), cimientos, paredes, techo a medias y casi lista (4). */
const PARTES = 5;

const ms = (f) => Date.parse(`${f}T12:00:00Z`), dias = (a, b) => Math.round((ms(b) - ms(a)) / 864e5), mas = (f, n) => new Date(ms(f) + n * 864e5).toISOString().slice(0, 10);
const mayor = (a, b) => (a > b ? a : b); // las fechas se comparan como texto

/** El día en que el saldo llegó por primera vez a cada etapa, en orden; se corta en la primera que falta. @param {{ fecha: string, satsAcum: number }[]} items */
function cruces(items) {
  const l = [];
  for (const c of items) while (l.length < PASOS.length && c.satsAcum >= PASOS[l.length].m) l.push(c.fecha);
  return l;
}
/** El día en que llega cada quien: cuando se cruzó su etapa, pero nunca antes de la salida ni a menos de una semana del anterior.
 * @param {string[]} cruzadas @param {string} [salida] @returns {string[]} */
export function llegadas(cruzadas, salida = SALIDA) {
  const l = [];
  for (const f of cruzadas) l.push(mayor(mayor(f, salida), l.length ? mas(l[l.length - 1], CADA) : ''));
  return l;
}
/** Cuántas partes lleva lo que sigue, según lo más alto que haya estado el saldo. `null`: todavía no se pone ni una estaca. */
function parte(tope, n) {
  const de = n ? PASOS[n - 1].m : 1e6, a = PASOS[n].m;
  return tope < 1e6 ? null : Math.max(0, Math.min(PARTES - 1, Math.floor(((tope - de) / (a - de)) * PARTES)));
}
/** Los años cumplidos desde un día, con la parte del año que va corriendo. */
export function edad(desde, f) {
  const y = Number(desde.slice(0, 4)), md = desde.slice(5) === '02-29' && !esBisiesto(Number(f.slice(0, 4))) ? '02-28' : desde.slice(5);
  const n = Number(f.slice(0, 4)) - y - (f.slice(5) < md ? 1 : 0), ultimo = `${y + n}-${md}`;
  return n + Math.min(0.99, Math.max(0, dias(ultimo, f)) / 365.25);
}
const esBisiesto = (a) => a % 4 === 0 && (a % 100 !== 0 || a % 400 === 0);

/** @typedef {{ n: number, parte: number | null, nuevo: string, recien: string, antes?: Pueblo, obras: number, lleva: number, arbol: number }} Pueblo */
/**
 * Cómo está el pueblo un día. `n`: cuántos pasos ya llegaron; `parte`: por dónde va el siguiente (0 a 4) o `null`; `nuevo`: quién llega ese día; `recien`: quién llegó en los últimos siete, que anda presentándose; `obras`: cuántas
 * hay terminadas, y `lleva`, cuántas paradas de seis tiene la que va; `arbol`: los años del árbol, o 0. Antes de la salida, nada: el pueblo es el de siempre.
 * @param {{ items: { fecha: string, satsAcum: number }[], pasadas?: { fecha: string, turno?: number | null, permanente?: boolean }[] }} libro
 * @param {string} f
 * @param {{ salida?: string, hoy?: string }} [op] `hoy`: la película, que pasa los años en un minuto: cada quien llega con su etapa, si para hoy ya llegó
 * @returns {Pueblo | undefined}
 */
export function puebloDelDia({ items, pasadas = [] }, f, { salida = SALIDA, hoy } = {}) {
  if (!items.length || (hoy ?? f) < salida) return undefined;
  const cruzadas = cruces(items), reales = llegadas(cruzadas, salida), vienen = hoy ? cruzadas.filter((_, i) => reales[i] <= hoy) : reales;
  let n = 0;
  while (n < vienen.length && vienen[n] <= f) n++;
  const tope = items.reduce((m, c) => (c.fecha <= f && c.satsAcum > m ? c.satsAcum : m), 0), desde = n ? vienen[n - 1] : salida;
  let va = n < PASOS.length ? parte(tope, n) : null;
  // Si su etapa ya se cruzó y solo espera su semana, la casa sube con los días.
  if (n < PASOS.length && tope >= PASOS[n].m) {
    const antes = cruzadas[n] > desde ? parte(items.reduce((m, c) => (c.fecha < cruzadas[n] && c.satsAcum > m ? c.satsAcum : m), 0), n) ?? 0 : 0;
    va = Math.max(antes, Math.min(PARTES - 1, Math.floor((dias(desde, f) * PARTES) / CADA)));
  }
  const paradas = pasadas.filter((p) => p.fecha <= f && p.turno != null && !p.permanente).length, listas = Math.min(OBRAS.length, Math.floor(paradas / POR_OBRA)), anios = items[0].fecha <= f ? edad(items[0].fecha, f) : 0;
  return { n, parte: va, nuevo: !hoy && n && vienen[n - 1] === f ? PASOS[n - 1].id : '', recien: !hoy && n && dias(vienen[n - 1], f) < CADA ? PASOS[n - 1].id : '', obras: listas, lleva: listas < OBRAS.length ? paradas % POR_OBRA : 0, arbol: anios >= 1 ? anios : 0 };
}
/** El pueblo de hoy y, si desde ayer cambió algo que se vea, también el de ayer en `antes`: así al abrir se ve subir la obra o llegar a quien llegó, sin guardar nada.
 * @param {Parameters<typeof puebloDelDia>[0]} libro @param {string} f @param {Parameters<typeof puebloDelDia>[2]} [op] @returns {Pueblo | undefined} */
export function puebloDeHoy(libro, f, op) {
  const p = puebloDelDia(libro, f, op);
  if (!p) return p;
  const a = puebloDelDia(libro, mas(f, -1), op) ?? { n: 0, parte: null, nuevo: '', recien: '', obras: 0, lleva: 0, arbol: 0 };
  const ve = (/** @type {Pueblo} */ q) => [q.n, q.parte, q.obras, q.lleva, Math.floor(q.arbol * 4)].join();
  return ve(a) === ve(p) ? p : { ...p, antes: a };
}
/** Lo que se cuenta en el cartel de la calle: quién llegó por último y quién sigue, sin una sola cifra. @param {Pueblo | undefined} p */
export function cuentaDelPueblo(p) {
  if (!p) return { ultimo: '', sigue: '' };
  const s = PASOS[p.n], VA = s?.va ?? ['ya tiene sus estacas', 'ya tiene cimientos', 'ya tiene paredes', 'ya le ponen el techo', 'ya casi está'];
  return { ultimo: p.n ? PASOS[p.n - 1].cuenta : '', sigue: !s || p.parte === null ? '' : `${s.quien ? 'Después llega' : p.n ? 'Después viene' : 'Viene'}${/^los /.test(s.sigue) ? 'n' : ''} ${s.sigue}${s.obra ? `: ${s.quien ? `${s.obra[0].toLowerCase()}${s.obra.slice(1)} ` : ''}${VA[p.parte]}` : ''}.` };
}
