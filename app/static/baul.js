// (481) El baúl de lo anulado: lo que se anula no se borra, y aquí está con su fecha. Solo para quien anota. Se pide al abrirlo.
import { api, normalizar, S } from './estado.js';
import { fechaEscrita, hoyISO, nombreWallet, satsConUnidad, usdMovimiento } from './lib.js';
import { anotarOtraVez } from './hoja.js';

const ventana = document.createElement('dialog');
ventana.id = 'd-baul';
ventana.className = 'd-baul';
ventana.setAttribute('aria-labelledby', 'ba-t');
ventana.innerHTML = `<div class="ba-foto" aria-hidden="true"></div>
  <h2 id="ba-t" tabindex="-1">El baúl de lo anulado</h2>
  <p class="ba-res" id="ba-res" role="status"></p>
  <ol class="ba-lista" id="ba-lista"></ol>
  <div class="d-bot"><button type="button" id="ba-cerrar">Cerrar</button></div>`;
document.body.append(ventana);
const $ = (id) => ventana.querySelector(`#${id}`);
$('ba-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('click', (e) => { if (e.target === ventana) ventana.close(); });

const nuevo = (que, clase, texto) => Object.assign(document.createElement(que), { className: clase, textContent: texto });
/** El día en El Salvador de un momento guardado en segundos. */
const dia = (ts) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/El_Salvador' }).format(new Date(ts * 1000));
const CORTA = new Intl.DateTimeFormat('es-SV', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });
/** «9 dic», y con el año si no es este. */
const corta = (f) => CORTA.formatToParts(new Date(`${f}T00:00:00Z`)).filter((x) => ['day', 'month'].includes(x.type) || (x.type === 'year' && x.value !== hoyISO().slice(0, 4))).map((x) => x.value.replace('.', '')).join(' ');
const enWallet = (id) => nombreWallet(S.wallets, id ?? 0);
function titulo(m) {
  if (m.tipo) return `${m.tipo === 'venta' ? 'Venta o gasto' : m.extra ? 'Compra extra' : 'Compra'} de ${usdMovimiento(m.monto)}`;
  if (m.sentido === 'entre_wallets') return `Traslado de ${enWallet(m.wallet_id)} a ${enWallet(m.wallet_destino_id)}`;
  return m.sentido === 'a_wallet' ? `Traslado de Quantfury a ${enWallet(m.wallet_id)}` : `Traslado de ${enWallet(m.wallet_id)} a Quantfury`;
}
function renglon(m) {
  const li = nuevo('li', '', ''), arriba = nuevo('p', 'ba-que', titulo(m)), hoy = hoyISO();
  arriba.append(nuevo('b', '', satsConUnidad(m.sats)));
  const boton = nuevo('button', 'enlace', 'Volver a anotar');
  boton.type = 'button';
  boton.setAttribute('aria-label', `Volver a anotar: ${titulo(m)}, del ${fechaEscrita(m.fecha, hoy)}`);
  boton.addEventListener('click', () => { ventana.close(); anotarOtraVez(m); });
  const abajo = nuevo('div', 'ba-abajo', '');
  abajo.append(nuevo('p', 'ba-dia', `${corta(m.fecha)} · se anuló el ${corta(dia(m.anulada_ts))}`), boton);
  li.append(arriba, ...(m.nota ? [nuevo('p', 'ba-nota', `«${m.nota}»`)] : []), abajo);
  return li;
}
export async function abrirBaul() {
  $('ba-lista').replaceChildren();
  $('ba-res').textContent = 'Abriendo…';
  if (!ventana.open) ventana.showModal();
  $('ba-t').focus();
  try {
    const j = await api('/api/anulados');
    const todo = [...j.compras.map((c) => ({ ...normalizar(c), anulada_ts: c.anulada_ts })), ...j.traslados].sort((a, b) => b.anulada_ts - a.anulada_ts);
    $('ba-res').textContent = todo.length ? 'Nada de esto cuenta en el saldo. Si algo iba bien, puedes anotarlo de nuevo.' : 'Está vacío: no has anulado nada.';
    $('ba-lista').replaceChildren(...todo.map(renglon));
  } catch (e) {
    $('ba-res').textContent = e.message;
  }
}
