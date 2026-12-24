// (572) La pizarra del domingo: la maestra cuenta la semana en tres renglones. Aquí se decide cuándo y qué dice. Lo del libro solo entra desde la
// portada (paisaje-3d.js); en el Modo ambiental y en las visitas, los tres renglones son del pueblo.
import { momentoSonoro } from './escenas-sonoras.js';
import { momentoEn } from './fechas-3d.js';
import { entero, semana } from './lib.js';

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const mas = (f, n) => new Date(Date.parse(`${f}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10), cual = (f) => new Date(`${f}T12:00:00Z`).getUTCDay();

/** Lo que se recuerda de cada momento, de lo más señalado a lo de todas las semanas. @type {[string, string][]} */
const CUENTA = [
  ['boda', 'hubo boda'], ['inaugura', 'estrenamos la biblioteca'], ['doce', 'vimos los cohetes'], ['finde', 'comimos las doce uvas'], ['genesis', 'cumplió años el primer bloque'], ['moneda', 'fue el día de la moneda'], ['pizza', 'comimos las dos pizzas'], ['aniversario', 'bailamos un vals'],
  ['desfile', 'hubo desfile'], ['pinata', 'rompimos la piñata'], ['calabiuza', 'salió la calabiuza'], ['mananitas', 'cantamos las mañanitas'], ['cruz', 'adornamos la cruz'], ['padre', 'abrazamos al cartero'], ['difuntos', 'llevamos flores'],
  ['mide', 'medimos a los oseznos'], ['funcion', 'fuimos al circo'], ['pinta', 'pintamos el mural'], ['abuelos', 'hubo flores para la abuela'], ['maestro', 'hubo flores para la maestra'], ['amistad', 'repartimos abrazos'], ['lectura', 'leímos a la sombra'], ['arbol', 'sembramos un arbolito'],
  ['cartas', 'hubo carta para todos'], ['musicos', 'hubo música en la plaza'], ['cine', 'hubo cine en la plaza'], ['telescopio', 'miramos las estrellas'], ['fotografo', 'vino el fotógrafo'], ['globos', 'vino el de los globos'], ['paletero', 'vino el paletero'],
  ['cosecha', 'cosechamos el huerto'], ['barquitos', 'echamos barquitos'], ['obra', 'trabajamos en la biblioteca'], ['ramos', 'trenzamos las palmas'], ['baile', 'bailamos en la plaza'], ['atolada', 'hubo atol de elote'], ['posada', 'salimos de posada'], ['fogata', 'asamos bombones'], ['charcos', 'saltamos charcos'], ['mejenga', 'hubo partido'], ['mercado', 'hubo mercado'], ['cafe', 'secamos el café'],
];
/** Lo de todas las semanas: si no hubo más, se alterna con lo que dice `SIEMPRE`, para que la pizarra no repita. */
const SEMANAL = /bombones|mercado|partido|café|charcos|atol/;
const SIEMPRE = ['Al globero se le fue un globo', 'La abuela terminó otra bufanda', 'El tren pasó a su hora', 'El pescador sacó tres mojarras', 'El músico estrenó una canción', 'Se acabó el pan antes de las ocho', 'El cartero cambió de zapatos', 'La ceiba echó hojas nuevas', 'Los oseznos contaron hasta cien'];
const deSiempre = (f, n = 0) => SIEMPRE[(((semana(f) + n) % SIEMPRE.length) + SIEMPRE.length) % SIEMPRE.length];
/** Se mira cada media hora de cada día, de las siete a las diez de la noche, y la medianoche. */
const HORAS = [...Array.from({ length: 31 }, (_, i) => 7 + i / 2), 23.99];
/** El nombre del momento, sin el del día en que cae: «vi-cine» es el cine y «p17-hombros», el del padre. */
const nombre = (m) => (m.startsWith('p17-') ? 'padre' : m === 'd-flores' ? 'difuntos' : m.replace(/^(vi|tp|n1)-/, ''));
/** La última que se contó: la escena la pregunta en cada aviso del reloj. @type {{ f: string, l: string[] }} */
const hecha = { f: '', l: [] };
/** Lo que pasó en el pueblo de lunes a domingo, lo más señalado primero. @param {string} f el domingo @param {any} C `cielo.js` @returns {string[]} */
export function semanaDelPueblo(f, C) {
  if (hecha.f === f) return hecha.l;
  const paso = new Map();
  for (let n = -6; n <= 0; n++) {
    const dia = mas(f, n);
    for (const h of HORAS) {
      if (n === 0 && h > 16.5) break;
      const m = nombre(momentoSonoro({ turno: momentoEn(C, dia, h, { tiempo: '' }) }));
      if (!paso.has(m)) paso.set(m, dia);
    }
  }
  hecha.f = f;
  hecha.l = CUENTA.filter(([k]) => paso.has(k)).map(([k, dice]) => (paso.get(k) === f ? `Hoy ${dice}` : `El ${DIAS[cual(paso.get(k))]} ${dice}`));
  return hecha.l;
}
/** «Semana del 14 al 20 de diciembre», o «del 28 de septiembre al 4 de octubre». */
function fechas(f) {
  const [d, m] = mas(f, -6).split('-').slice(1).reverse().map(Number), [d2, m2] = f.split('-').slice(1).reverse().map(Number);
  return `Semana del ${d}${m === m2 ? '' : ` de ${MESES[m - 1]}`} al ${d2} de ${MESES[m2 - 1]}`;
}
/** Los dos más señalados, en el orden en que pasaron: el lunes va antes que el sábado, y hoy al final. @param {string[]} l */
const enOrden = (l) => { const dia = (x) => (x.startsWith('Hoy') ? 7 : DIAS.indexOf(x.split(' ')[1])); return l.sort((a, b) => dia(a) - dia(b)); };
/** Los tres renglones sin el libro. @param {string} f @param {any} C @returns {string[]} */
export function renglonesDelPueblo(f, C) {
  const l = semanaDelPueblo(f, C), dos = l.filter((x, i) => i < 2 && (i === 0 || !SEMANAL.test(x)));
  return [fechas(f), ...(dos.length > 1 ? enOrden(dos) : [dos[0] ?? deSiempre(f, 4), deSiempre(f)])];
}
/** Los tres con el libro: la semana de las compras, cuántas semanas lleva y lo del pueblo. Cuenta lo que hay: una semana sin compras no se nombra.
 * @param {string} f @param {any} C @param {{ fecha: string, sats: number, tipo?: string }[]} items las compras y ventas vigentes, en orden @returns {string[]} */
export function renglonesDelLibro(f, C, items) {
  const compras = items.filter((c) => c.tipo !== 'venta' && c.fecha <= f), suyo = semanaDelPueblo(f, C)[0], pueblo = suyo && (!SEMANAL.test(suyo) || semana(f) % 2) ? suyo : deSiempre(f);
  if (!compras.length) return renglonesDelPueblo(f, C);
  const hoy = semana(f), van = compras.filter((c) => semana(c.fecha) === hoy), sats = van.reduce((a, c) => a + c.sats, 0), n = (x) => `${entero(x)} ${x === 1 ? 'compra' : 'compras'}`;
  return [van.length ? `El libro: ${n(van.length)}, ${entero(sats)} sats` : `El libro ya tiene ${n(compras.length)}`, `Semana ${entero(hoy - semana(compras[0].fecha) + 1)} del camino`, pueblo];
}
