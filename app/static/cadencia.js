// La semana del libro ya está en el resumen. No la hacemos depender de
// la lista, los diálogos o las ilustraciones de los reportes.
import { $, R, S, esAdmin } from './estado.js';
import { enPausa, hoyISO, aFecha, sumarDias, tocaComprar } from './calculos-portada.js';
import { pegado } from './cifras.js';

export const semanas = (n) => `${n} ${n === 1 ? 'semana' : 'semanas'}`;
// La racha cuenta semanas o quincenas según tu ritmo (`R.paso`).
export const rachaTxt = (n) => (R.paso === 2 ? `${n} ${n === 1 ? 'quincena' : 'quincenas'}` : semanas(n));
const dfSem = new Intl.DateTimeFormat('es-SV', { day: 'numeric', month: 'short' });
export const diaCorto = (f) => dfSem.format(aFecha(f)).replace('.', '');
const diaLimite = (semanasMas=0, hoy=hoyISO()) => sumarDias(hoy,(7-aFecha(hoy).getDay())%7+7*semanasMas);
const dfDomingo = new Intl.DateTimeFormat('es-SV', { weekday: 'long', day: 'numeric', month: 'short' });
/** Domingo que cierra la semana en curso (+7 días por cada semana más). */
export function domingo(semanasMas = 0) {
  return dfDomingo.format(aFecha(diaLimite(semanasMas))).replace('.', '');
}

// ------------------------------------------------------------- te toca comprar
// (502) La racha no se repite aquí: es la cifra grande que va justo debajo, en la misma tarjeta.
function textoToca(t) {
  if (t.estado === 'hecho' || t.estado === 'aldia') return 'Al día';
  if (t.estado === 'toca' || t.estado === 'ultimo') return R.paso === 2 ? 'Quincena pendiente' : 'Semana pendiente';
  return 'La próxima compra inicia una racha';
}
/** Recordatorio según tu ritmo; solo lo ve el admin (los lectores no compran). */
export function pintarToca() {
  const plan=S.plan?.plan;
  if(esAdmin()&&enPausa(plan,hoyISO())){
    $('toca').hidden=false;
    $('toca').dataset.estado='pausa';
    $('toca-plazo').hidden=true;
    $('toca-txt').textContent='Recordatorios en pausa';
    $('toca-ultima').textContent='Vuelven el '+diaCorto(sumarDias(plan.pausa.hasta,1));
    return;
  }
  const t = esAdmin() ? tocaComprar(R) : null;
  if(!t)$('toca').removeAttribute('data-estado');
  $('toca').hidden = !t;
  if (!t) return;
  $('toca').dataset.estado = t.estado;
  const texto = textoToca(t);
  if ($('toca-txt').textContent !== texto) pegado($('toca-txt'), texto);
  const ultima = R.items.findLast(c=>c.tipo !== 'venta');
  const cuando=diaLimite(t.vence);
  const fecha=$('toca-fecha');
  $('toca-plazo').hidden=t.estado==='perdida';
  const rotulo=cuando===hoyISO()?'Hoy':`Dom ${diaCorto(cuando)}`;
  if(fecha.dateTime!==cuando)fecha.dateTime=cuando;
  if(fecha.textContent!==rotulo)fecha.textContent=rotulo;
  // El recibo de debajo ya dice la última compra; aquí solo hace falta si lo último fue otra cosa.
  const otra = R.items.at(-1) !== ultima || S.traslados?.some(x => x.fecha >= ultima?.fecha);
  const pie = ultima && otra ? `Última compra · ${diaCorto(ultima.fecha)}` : '';
  if ($('toca-ultima').textContent!==pie) $('toca-ultima').textContent=pie;
}
