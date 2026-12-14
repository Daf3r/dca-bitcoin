// La semana del libro ya está en el resumen. No la hacemos depender de
// la lista, los diálogos o las ilustraciones de los reportes.
import { $, R, esAdmin } from './estado.js';
import { hoyISO, aFecha, tocaComprar } from './lib.js';
import { pegado } from './cifras.js';

export const semanas = (n) => `${n} ${n === 1 ? 'semana' : 'semanas'}`;
// La racha cuenta semanas o quincenas según tu ritmo (`R.paso`).
export const rachaTxt = (n) => (R.paso === 2 ? `${n} ${n === 1 ? 'quincena' : 'quincenas'}` : semanas(n));
const dfSem = new Intl.DateTimeFormat('es-SV', { day: 'numeric', month: 'short' });
export const diaCorto = (f) => dfSem.format(aFecha(f)).replace('.', '');
const dfDomingo = new Intl.DateTimeFormat('es-SV', { weekday: 'long', day: 'numeric', month: 'short' });
/** Domingo que cierra la semana en curso (+7 días por cada semana más). */
export function domingo(semanasMas = 0) {
  const d = aFecha(hoyISO());
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7) + 7 * semanasMas);
  return dfDomingo.format(d).replace('.', '');
}

// ------------------------------------------------------------- te toca comprar
function textoToca(t) {
  const conRacha = t.racha >= 2;
  if (t.estado === 'hecho' || t.estado === 'aldia') return R.racha ? `Al día · ${rachaTxt(R.racha)}` : 'Al día';
  if (t.estado === 'toca') return conRacha ? `${rachaTxt(t.racha)} · Hasta el ${domingo(0)}` : 'Semana pendiente';
  if (t.estado === 'ultimo') return conRacha ? `${rachaTxt(t.racha)} · Cierre hoy` : 'La semana termina hoy';
  return 'La próxima compra inicia una racha';
}
/** Recordatorio según tu ritmo; solo lo ve el admin (los lectores no compran). */
export function pintarToca() {
  const t = esAdmin() ? tocaComprar(R) : null;
  $('toca').hidden = !t;
  if (!t) return;
  $('toca').dataset.estado = t.estado;
  const texto = textoToca(t);
  if ($('toca-txt').textContent !== texto) pegado($('toca-txt'), texto);
  const ultima = R.items.findLast(c=>c.tipo !== 'venta');
  const proxima = ['hecho','aldia'].includes(t.estado) ? ` · Plazo hasta el ${domingo(t.vence)}` : '';
  const pie = ultima ? `Última compra · ${diaCorto(ultima.fecha)}${proxima}` : '';
  if ($('toca-ultima').textContent!==pie) $('toca-ultima').textContent=pie;
}
