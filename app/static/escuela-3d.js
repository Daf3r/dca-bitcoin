// (570, 571) La escuela del valle: cuánto miden los oseznos, cuándo se miden y qué va pintado en la pared. Todo sale de la fecha y del calendario
// del pueblo (`cielo.js`): no se guarda nada y aquí no entra ningún dato del libro. Lo usan la escena (valle3d/fuente/escuela.js) y la app.

const { exp, max, min } = Math, mediodia = (f) => Date.parse(`${f}T12:00:00Z`), diaDe = (f) => new Date(mediodia(f)).getUTCDay();
/** Lo que mide la osezna en `CUANDO`, en metros del valle, y lo que le falta por crecer: cada año un poquito menos, hasta quedar casi como los mayores. */
const HOY = 2.55, FALTA = 0.6, CUANDO = mediodia('2026-12-24'), ANIO = 365.25 * 864e5, LENTO = 5;
/** Lo que le lleva el osezno a su hermana; María y José, los de la posada, son ellos dos, y los tres chiquitos del desfile van con su traje puesto (581). @type {Record<string, number>} */
export const LLEVA = { osezna: 1, osezno: 1.04, maria: 1.02, jose: 1.04, cachiporrista: 1, companera: 1.02, redoblante: 1.04 };
/** Lo que mide la osezna ese día (AAAA-MM-DD). @param {string} f */
export const talla = (f) => max(1.55, HOY + FALTA * (1 - exp((CUANDO - mediodia(f)) / ANIO / LENTO)));

/** Un número fijo de 0 a 1 para cada texto: el mismo en todos los aparatos. @param {string} f */
const suerte = (f) => { let k = 570 * 2654435761; for (const c of f) k = Math.imul(k ^ c.charCodeAt(0), 16777619); k = Math.imul(k ^ (k >>> 15), 2246822507); return ((k ^ (k >>> 13)) >>> 0) / 4294967296; };

// ── Las rayitas de la puerta ──
/** El día en que se miden: el 15 de enero o, si cae en fin de semana, el lunes. @param {string | number} anio */
export function diaDeMedirse(anio) {
  const w = diaDe(`${anio}-01-15`);
  return `${anio}-01-${15 + (w === 6 ? 2 : w === 0 ? 1 : 0)}`;
}
/** Se miden por la mañana, al entrar. @param {string} f @param {number} h */
export const seMide = (f, h) => f === diaDeMedirse(f.slice(0, 4)) && h >= 8 && h < 12;
/** La primera raya es de cuando empezaron a ir a la escuela. */
const PRIMERA = 2024;
/** Las rayitas del marco hasta ese momento: el día y cuánto medía la osezna. Se escribe la fecha solo en las que caben sin encimarse.
 * @param {string} f @param {number} [h] @returns {{ dia: string, alto: number, dice: boolean }[]} */
export function rayas(f, h = 12) {
  const l = [];
  for (let a = PRIMERA; a <= Number(f.slice(0, 4)); a++) {
    const d = diaDeMedirse(a);
    if (d > f || (d === f && h < 8)) break;
    l.push({ dia: d, alto: talla(d), dice: false });
  }
  let ultima = Infinity;
  for (const r of [...l].reverse()) if (ultima - r.alto > 0.1) { r.dice = true; ultima = r.alto; }
  return l;
}

// ── El mural ──
/** Lo que pasa cada mes en el pueblo, siempre; en la pared va una de esas cosas o una visita que haya venido (`VISITAN`). */
const DEL_MES = [['cadena', 'cafe'], ['corazon', 'maquilishuat'], ['mango', 'lago'], ['fuego', 'libro'], ['flores', 'pizza'], ['arbolito', 'paraguas'], ['arcoiris', 'pupusa'], ['elote', 'papel'], ['bandera', 'farolito'], ['pinata', 'carta'], ['ayote', 'guitarra'], ['arbol', 'estrella']];
const VISITAN = ['boda', 'cine', 'globos', 'telescopio', 'paletero', 'fotografo'];
/** De qué hora a qué hora pintan. */
const DE = 9.5, A = 12;
/** El día del mes en que pintan: el último de clases y, en diciembre, antes de las fiestas. @param {string} mes AAAA-MM */
export function diaDePintar(mes) {
  const [a, m] = mes.split('-').map(Number);
  let d = m === 12 ? 22 : new Date(Date.UTC(a, m, 0)).getUTCDate();
  while ([0, 6].includes(diaDe(`${mes}-${String(d).padStart(2, '0')}`))) d--;
  return `${mes}-${String(d).padStart(2, '0')}`;
}
/** @param {string} f @param {number} h */
export const sePinta = (f, h) => f === diaDePintar(f.slice(0, 7)) && h >= DE && h < A;
/** Lo que lleva la pared ese día: los dibujos del año, por mes, cuánto lleva el de este mes (de 0 a 1) y si ya está el boceto. Del 1 de enero en
 * adelante está recién encalada. @param {string} f @param {number} h @param {(f: string) => { id: string } | null} [visita] quién vino ese día (`cielo.js`)
 * @returns {{ anio: string, dibujos: string[], va: number, boceto: boolean }} */
export function mural(f, h, visita = () => null) {
  const anio = f.slice(0, 4), este = Number(f.slice(5, 7)), dibujos = [];
  for (let m = 1; m <= este; m++) {
    const mes = `${anio}-${String(m).padStart(2, '0')}`, pintan = diaDePintar(mes), vino = [];
    for (let d = 1; d <= Number(pintan.slice(8)); d++) { const v = visita(`${mes}-${String(d).padStart(2, '0')}`)?.id ?? ''; if (VISITAN.includes(v) && !vino.includes(v)) vino.push(v); }
    const hay = [...DEL_MES[m - 1], ...vino].filter((x) => !dibujos.includes(x));
    dibujos.push(hay[Math.floor(suerte(mes) * hay.length)]);
  }
  const hoy = diaDePintar(f.slice(0, 7));
  return { anio, dibujos, va: f > hoy ? 1 : f < hoy ? 0 : min(1, max(0, (h - DE) / (A - DE - 0.3))), boceto: Number(f.slice(8)) >= Number(hoy.slice(8)) - 7 };
}
