// (477) Anotar escribiendo una línea: «25 ayer en Quantfury», «40 el 12 a 81000», «envié 100,000 sats a mi wallet comisión 300: retiro de
// diciembre». Solo entiende; la hoja se llena con lo que sale de aquí y se guarda como siempre. Lo que no se entiende se dice, no se adivina.
import { hoyISO, leerMonto, leerPrecio, leerSats, sumarDias } from './lib.js';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const MES = '(ene(?:ro)?|feb(?:rero)?|mar(?:zo)?|abr(?:il)?|mayo?|jun(?:io)?|jul(?:io)?|ago(?:sto)?|sept?(?:iembre)?|oct(?:ubre)?|nov(?:iembre)?|dic(?:iembre)?)';
const NUM = '(\\d[\\d.,]*|\\.\\d+)';
/** Las palabras que unen y no dicen nada por sí solas. */
const UNEN = new Set(['de', 'del', 'por', 'en', 'con', 'y', 'el', 'la', 'btc', 'bitcoin', 'precio', 'dia']);
const plano = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const dos = (n) => String(n).padStart(2, '0');
/** AAAA-MM-DD si ese día existe; si no, ''. */
function fechaDe(a, m, d) {
  const x = new Date(Date.UTC(a, m - 1, d));
  return x.getUTCMonth() === m - 1 && x.getUTCDate() === d ? `${a}-${dos(m)}-${dos(d)}` : '';
}
/** El día 12 más cercano hacia atrás; con mes, el de este año o el del pasado. Nunca un día que no ha llegado. */
function diaPasado(hoy, d, m, a) {
  if (m != null && (m < 1 || m > 12)) return '';
  if (a != null) return fechaDe(a < 100 ? 2000 + a : a, m, d);
  let [an, me] = hoy.split('-').map(Number);
  for (let i = 0; i < 12; i++) {
    const f = m ? fechaDe(an - i, m, d) : fechaDe(an, me, d);
    if (f && f <= hoy) return f;
    if (!m && --me < 1) { me = 12; an--; }
  }
  return '';
}

/**
 * @param {string} texto
 * @param {string} [hoy]
 * @param {{ id: number, nombre: string }[]} [wallets] las que tienen nombre, para reconocerlas
 * @param {string} [ficha] el tipo ya escogido cuando la frase no lo dice
 * @returns {null | { tipo: ''|'compra'|'venta'|'traslado', usd: number, sats: number, precio: number, fecha: string, extra: boolean, lugar: string,
 *   alExchange: boolean, comision: number, nota: string, no: string[] }}
 * `lugar` es '' (no lo dice), 'q' (Quantfury), 'wallet' (la de siempre) o el id de una wallet. `alExchange`: el traslado va hacia Quantfury.
 * `no` son los trozos que no se entendieron, tal como se escribieron. Sin nada escrito, null.
 */
export function leerLinea(texto, hoy = hoyISO(), wallets = [], ficha = 'compra') {
  const original = String(texto ?? '').trim();
  if (!original) return null;
  const corte = original.indexOf(':'), nota = corte < 0 ? '' : original.slice(corte + 1).trim();
  let s = ` ${plano(corte < 0 ? original : original.slice(0, corte)).replace(/\s+/g, ' ')} `;
  const r = { tipo: /** @type {''|'compra'|'venta'|'traslado'} */ (''), usd: 0, sats: 0, precio: 0, fecha: '', extra: false, lugar: '', alExchange: false, comision: 0, nota, no: /** @type {string[]} */ ([]) };
  /** Saca del texto lo que encaja, una vez. Si `f` devuelve algo falso, lo encontrado no vale y se dice. */
  const saca = (re, f) => {
    const m = re.exec(s);
    if (!m) return false;
    s = `${s.slice(0, m.index)} | ${s.slice(m.index + m[0].length)}`;
    if (!f(m)) r.no.push(m[0].trim());
    return true;
  };
  const pon = (campo, v) => { r[campo] = v || 0; return v > 0; };

  saca(/ (vendi|venta|vendo|gaste|gasto)(?= )/, () => (r.tipo = 'venta')) || saca(/ (compre|compra|compro)(?= )/, () => (r.tipo = 'compra'))
    || saca(/ (traslado|traslade|envio|envie|pase|mande|movi|retiro|retire)(?= )/, () => (r.tipo = 'traslado'));
  // Dónde: primero los nombres propios, el más largo antes; luego «la wallet», a secas.
  const traslado = (r.tipo || ficha) === 'traslado';
  const EN = '(?:(en|a|al|para|de|del|desde) )?(?:(?:la|mi|el) )?';
  // «De la wallet» y «al exchange» señalan el mismo sentido. Dos orígenes o dos destinos no son un traslado.
  let sentido;
  function extremo(prep, lugar) {
    if (lugar !== 'q' || !traslado) {
      if (r.lugar) return false;
      r.lugar = lugar;
    }
    if (!traslado || !prep || prep === 'en') return true;
    const alExchange = ['a', 'al', 'para'].includes(prep) === (lugar === 'q');
    if (sentido != null && sentido !== alExchange) return false;
    sentido = r.alExchange = alExchange;
    return true;
  }
  const nombres = wallets.map((w) => ({ id: String(w.id), n: plano(w.nombre).replace(/\s+/g, ' ').trim() })).filter((w) => w.n).sort((a, b) => b.n.length - a.n.length);
  for (const { id, n } of nombres) if (saca(new RegExp(` ${EN}(?:(?:wallet|billetera) )?${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?= )`), (m) => extremo(m[1], id))) break;
  if (!r.lugar) saca(new RegExp(` ${EN}(?:wallet|billetera)(?= )`), (m) => extremo(m[1], 'wallet'));
  saca(new RegExp(` ${EN}(?:quantfury|exchange)(?= )`), (m) => extremo(m[1], 'q'));
  saca(new RegExp(` (?:con )?(?:comision|fee)(?: de)? ${NUM}(?: sats?)?(?= )`), (m) => traslado && pon('comision', leerSats(m[1])));
  saca(/ extra(?= )/, () => (r.extra = true));
  saca(new RegExp(` (?:a|@) ?\\$? ?${NUM} ?(k|mil)?(?= )`), (m) => pon('precio', leerPrecio(m[1]) * (m[2] ? 1000 : 1)));

  const dia = (v) => { r.fecha = v; return v && v <= hoy; };
  saca(/ (?:antes de ayer|anteayer|antier)(?= )/, () => dia(sumarDias(hoy, -2)))
    || saca(/ (hoy|ayer)(?= )/, (m) => dia(m[1] === 'hoy' ? hoy : sumarDias(hoy, -1)))
    || saca(/ hace (\d{1,3}|un|una|dos|tres) (dias?|semanas?)(?= )/, (m) => dia(sumarDias(hoy, -({ un: 1, una: 1, dos: 2, tres: 3 }[m[1]] ?? Number(m[1])) * (m[2][0] === 's' ? 7 : 1))))
    || saca(/ (?:el )?(\d{4})-(\d\d)-(\d\d)(?= )/, (m) => dia(fechaDe(+m[1], +m[2], +m[3])))
    || saca(/ (?:el )?(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d\d))?(?= )/, (m) => dia(diaPasado(hoy, +m[1], +m[2], m[3] && +m[3])))
    || saca(new RegExp(` (?:el )?(\\d{1,2}) (?:de )?${MES}(?: (?:del? )?(20\\d\\d))?(?= )`), (m) => dia(diaPasado(hoy, +m[1], MESES.indexOf(m[2].slice(0, 3)) + 1, m[3] && +m[3])))
    || saca(new RegExp(` (?:el )?(${DIAS.join('|')})(?: pasado)?(?= )`), (m) => dia(sumarDias(hoy, -((new Date(`${hoy}T12:00:00Z`).getUTCDay() - DIAS.indexOf(m[1]) + 6) % 7) - 1)))
    || saca(/ el (?:dia )?(\d{1,2})(?= )/, (m) => dia(diaPasado(hoy, +m[1])));

  saca(new RegExp(` ${NUM} ?(k|mil|m|millon|millones)? ?(?:sats?|satoshis?)(?= )`), (m) => {
    const por = m[2] ? (m[2][0] === 'k' || m[2] === 'mil' ? 1e3 : 1e6) : 1;
    return pon('sats', por === 1 ? leerSats(m[1]) : Math.round(leerPrecio(m[1]) * por));
  }) || saca(new RegExp(` ${NUM} ?(?:btc|bitcoin)(?= )`), (m) => pon('sats', /^\d*(\.\d{1,8})?$/.test(m[1]) ? Math.round(Number(m[1]) * 1e8) : 0));
  // En un traslado solo se mueven sats: un número suelto lo es.
  if (!traslado) saca(new RegExp(` \\$? ?${NUM} ?(?:usd|dolar(?:es)?)?(?= )`), (m) => pon('usd', leerMonto(m[1])));
  else if (!r.sats) saca(new RegExp(` ${NUM}(?= )`), (m) => pon('sats', leerSats(m[1])));
  for (const p of s.split(' ')) if (p && p !== '|' && !UNEN.has(p)) r.no.push(p);
  return r;
}
