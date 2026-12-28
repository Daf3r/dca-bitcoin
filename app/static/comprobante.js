import { referencia } from './cuentas.js';
import { altitud, escalaMontana, satsConUnidad, unidadSats, textoMeta, comisionesDeRed, comprobante, entero, fechaEscrita, hoyISO, mempoolUrl, nombreHito, nombreWallet, pct, piedritasPorCompra, textoMinado, textoPiedritas, textoTramo, usdMovimiento, usd, usd0, usdSigno } from './lib.js';
import { billete } from './arte-editorial.js';
import { apacheta } from './arte.js';
import { selloSemana } from './arte-sellos.js';
import { copiarTexto } from './copiar.js';
import { tramoDeCompra } from './rumbo.js';
import { ico } from './iconos.js';
import { $, R, S, esAdmin, precioVigente, vozLibro } from './estado.js';
import { abrirAnularTraslado, abrirHoja } from './hoja.js';
import { datoDeTx, estadoDeTx, seguirTx } from './lista.js';
import { devolverFoco } from './ventanas.js';

// Comprobante de cada movimiento (campamento 18, idea 17): tocar una fila de la lista abre su ficha en papel, para quien anota y para
// quien solo mira. Reúne lo que ya se sabe de ese movimiento (número, sats, precio de ese día, altitud antes y después, sello de la
// semana, nota, TXID y piedritas); no calcula nada nuevo ni recomienda nada. Editar (o anular un traslado) queda a un toque más,
// dentro del comprobante. Todo lo que escribió una persona (nota, etiquetas, nombre de la wallet) entra con `textContent`.
const dlg = $('d-comp');
let abierto = null; // Movimiento a la vista y foco anterior al primer comprobante.

const nodo = (etiqueta, clase, texto) => {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto != null) el.textContent = texto;
  return el;
};
/** Un renglón del comprobante: rótulo, puntos y valor (el valor puede ser texto o un nodo). */
function fila(dl, rotulo, valor) {
  const d = nodo('div', 'cp-fila');
  const dd = nodo('dd');
  if (valor instanceof Node) dd.append(valor); else dd.textContent = valor;
  d.append(nodo('dt', '', rotulo), dd);
  dl.append(d);
  return dd;
}
const txCorto = (t) => `${t.slice(0, 8)}…${t.slice(-6)}`;
/** El TXID: abreviado, su estado en la cadena (lo consulta el servidor; aquí solo se pinta) y los botones de ver y copiar. */
function pintarTx(txid) {
  const caja = $('cp-tx');
  caja.hidden = !mempoolUrl(txid);
  caja.textContent = '';
  if (caja.hidden) return;
  const cab = nodo('p', 'cp-tx-cab');
  const est = nodo('span', 'cp-tx-est');
  cab.append(nodo('span', 'cp-k', 'TXID'), nodo('code', '', txCorto(txid)), est);
  const bot = nodo('p', 'cp-tx-bot');
  const ver = nodo('a', 'cp-enlace');
  ver.href = mempoolUrl(txid); ver.target = '_blank'; ver.rel = 'noopener noreferrer';
  ver.innerHTML = `Ver en mempool.space ${ico('externo')}<span class="sr"> (se abre en otra pestaña)</span>`;
  const copiar = nodo('button', 'cp-enlace');
  copiar.type = 'button';
  copiar.innerHTML = `${ico('copiar')} Copiar TXID`;
  copiar.addEventListener('click', async () => avisarEnPapel((await copiarTexto(txid)) ? 'TXID copiado' : 'No se pudo copiar el TXID'));
  bot.append(ver, copiar);
  caja.append(cab, bot);
  const clave = abierto?.clave;
  const pintarTx = (t) => {
    if (!t || abierto?.clave !== clave) return;
    est.textContent = t.txt;
    const d = datoDeTx(txid);
    // (69 · 54) Mientras espera su bloque se la sigue en vivo: tres pasos (el que va, marcado) y una frase; al entrar, el tercero.
    let via = caja.querySelector('.cp-via');
    if (d?.estado === 'pendiente' && !via) {
      via = nodo('ol', 'cp-via');
      for (const paso of ['Enviada', 'En la cola', 'En un bloque']) via.append(nodo('li', '', paso));
      via.setAttribute('aria-hidden', 'true');
      const frase = nodo('p', 'cp-via-t');
      frase.setAttribute('role', 'status');
      cab.after(via, frase);
      soltarTx?.();
      soltarTx = seguirTx(txid, pintarTx);
    }
    if (via) {
      const hecha = d?.estado === 'confirmada';
      via.dataset.paso = hecha ? '3' : '2';
      caja.querySelector('.cp-via-t').textContent = hecha
        ? `Ya entró en el bloque ${entero(d.bloque)}.`
        : `Espera su bloque. Se sigue con ${vozLibro() ? 'el nodo del libro' : 'tu nodo'} y se actualiza sola mientras este comprobante esté abierto.`;
    }
    // (69 · 53) Con el nodo: en qué bloque quedó y cuándo se minó (la hora del bloque, en la de El Salvador). Solo lo que el nodo dijo.
    if (d?.estado !== 'confirmada' || !d.bloque || caja.querySelector('.cp-tx-dl')) return;
    const dl = nodo('dl', 'cp-tx-dl');
    fila(dl, 'Bloque', entero(d.bloque));
    if (d.hora) fila(dl, 'Minado', textoMinado(d.hora));
    (caja.querySelector('.cp-via-t') ?? cab).after(dl);
  };
  estadoDeTx(txid).then(pintarTx);
}
let soltarTx = null; // (69 · 54) lo que suelta el seguimiento en vivo al cerrar o al abrir otro comprobante
/** Un aviso corto dentro del comprobante (el aviso de la página queda detrás del diálogo). */
function avisarEnPapel(texto) {
  const a = $('cp-aviso');
  a.textContent = texto;
  setTimeout(() => { if (a.textContent === texto) a.textContent = ''; }, 2500);
}
/**
 * La regla del avance: dónde estaba el saldo antes de este movimiento y dónde quedó (solo compras). Si cruzó una etapa de la montaña se
 * dice la etapa. Si no, la parada de aquel día, la misma meta del Resumen y de la hoja de anotar (434). Sin paradas, la etapa.
 */
/** (479) Al Modo ambiental, en el día del movimiento y, si es una compra, con «Tú» donde quedó. Va solo la altura en el camino, sin cifras. */
function pintarDia(c) {
  const esc = c.despues > 0 ? escalaMontana(R.sats, 3) : null, alto = esc ? altitud(c.despues, esc) : 0;
  $('cp-dia').setAttribute('href', `/ambiente?dia=${c.fecha}${alto > 0 ? `&alto=${Math.min(1, alto).toFixed(3)}` : ''}`);
}
function pintarAltitud(c) {
  const caja = $('cp-alt');
  caja.hidden = c.tipo !== 'compra';
  if (caja.hidden) return;
  const parada = c.etapa ? null : tramoDeCompra(R.items, c.id);
  const { p, q } = parada ?? c;
  caja.style.setProperty('--p', p.toFixed(3));
  caja.style.setProperty('--q', q.toFixed(3));
  const meta = (m) => (m >= 1e8 ? nombreHito(m) : `${nombreHito(m)} sats`);
  const llega = `Con esta compra ${vozLibro() ? 'el libro llegó' : 'llegaste'} a`;
  $('cp-alt-t').textContent = c.etapa ? `${llega} ${meta(c.etapa)}.`
    : !parada ? textoTramo(p, q, meta(c.meta))
    : parada.llega ? `${llega} la parada de ${textoMeta(parada.m)}.`
    : q ? textoTramo(p, q, textoMeta(parada.m), 'Parada') : `Próxima parada: ${textoMeta(parada.m)}.`;
}

// El precio anotado ya incluye la ejecución y los costes de compra.
// Una comparación diaria no permite deducir una comisión por separado.
function pintarReferencia(c){
  const caja=$('cp-referencia');
  caja.hidden=c?.tipo!=='compra';
  if(caja.hidden)return;
  const r=referencia(c,S.historico,precioVigente(),hoyISO());
  const titulo=$('cp-ref-t'),est=$('cp-ref-est'),dif=$('cp-ref-dif'),nota=$('cp-ref-nota');
  if(!r){
    titulo.textContent='Referencia de precio';
    est.textContent=dif.textContent='';
    dif.removeAttribute('data-igual');
    nota.textContent=S.histEstado==='cargando'&&c.fecha<hoyISO()?'Consultando el cierre…':
      'Falta la cotización de esa fecha para comparar.';
    return;
  }
  titulo.textContent=(r.actual?'Al precio actual':'Al cierre UTC')+' · '+usd(r.precio);
  est.textContent=entero(r.estimados)+(r.estimados===1?' sat':' sats');
  const d=Math.abs(r.diferencia);
  dif.toggleAttribute('data-igual',d===0);
  dif.textContent=d===0?'Coincide':entero(d)+(d===1?' sat':' sats')+(r.diferencia>0?' más en la compra':' menos en la compra');
  nota.textContent=d===0?'Referencia sin comisión.':'La hora, el precio, la comisión y el redondeo pueden influir.';
}

// El papel y sus controles permanecen en su sitio al llegar otra
// lectura. Solo cambia la valoración, que no forma parte del importe.
function pintarValor(c) {
  const dl = $('cp-datos');
  const anterior = dl.querySelector('.cp-valor');
  if (!c?.hoy) { anterior?.remove(); return; }
  const rotulo = precioVigente() ? (c.sats===1 ? 'Hoy vale' : 'Hoy valen') : 'Valor al último precio';
  const v = nodo('span', 'cp-hoy');
  const plano = Math.abs(c.hoy.variacion) < 0.05;
  v.innerHTML = `${usdMovimiento(c.hoy.valor)} <span class="cp-var">${plano ? '' : `${ico(c.hoy.variacion > 0 ? 'sube' : 'baja')}<span class="sr">${c.hoy.variacion > 0 ? 'sube' : 'baja'} </span>`}${pct(c.hoy.variacion)}</span>`;
  if (anterior) {
    anterior.querySelector('dt').textContent = rotulo;
    anterior.querySelector('dd').replaceChildren(v);
  } else {
    fila(dl, rotulo, v).parentElement.classList.add('cp-valor');
  }
}
export function refrescarReferencia(){
  if(!dlg.open||!abierto||abierto.clave.startsWith('t'))return;
  const id=Number(abierto.clave.slice(1));
  const registro = comprobante(R.items,id,{precio:S.precio});
  pintarValor(registro);
  pintarReferencia(registro);
}

function pintarCompra(c,comision) {
  const venta = c.tipo === 'venta';
  const libro = vozLibro();
  $('cp-t').textContent = comision ? 'Comisión de red' : venta ? `Venta o gasto n.º ${c.numero}` : `Compra n.º ${c.numero}`;
  $('cp-fecha').textContent = fechaEscrita(c.fecha, ''); // sin «hoy» con que comparar: siempre con su año
  const sats = $('cp-sats');
  sats.textContent = '';
  sats.append(nodo('b', '', `${venta ? '−' : '+'}${entero(c.sats)}`), nodo('small', '', ' '+unidadSats(c.sats)));
  $('cp-extra').hidden = !c.extra;
  const dl = $('cp-datos');
  dl.textContent = '';
  fila(dl, comision ? 'Valor de la comisión' : venta ? (libro ? 'Se recibió' : 'Recibiste') : libro ? 'Se pagó' : 'Pagaste', usdMovimiento(c.monto));
  // El precio con que quedó guardado (dólares ÷ sats): el que se escribió o el estimado con el del día. No se guarda cuál fue, así que el
  // renglón no dice «ese día» (sonaba al precio de mercado) sino de qué movimiento es.
  fila(dl, comision ? 'Precio de BTC al trasladar' : venta ? 'Precio de BTC en la venta' : 'Precio de BTC en la compra', usd0(c.precio));
  // Método de compra: dónde quedaron los sats al comprar (lo que pasó después lo dicen los traslados); en una venta o gasto (23), de dónde
  // salieron. La comisión de un traslado entre wallets sale de su wallet por el traslado: no lleva este renglón.
  const enW = c.destino === 'billetera' ? `«${nombreWallet(S.wallets, c.wallet_id ?? 0)}»` : '';
  if (!venta) fila(dl, 'Dónde quedó', enW ? `En ${enW}` : 'En Quantfury (el exchange)');
  else if (!comision) fila(dl, 'De dónde salió', enW ? `De ${enW}` : 'De Quantfury (el exchange)');
  fila(dl, 'Altitud antes', satsConUnidad(c.antes));
  fila(dl, 'Altitud después', satsConUnidad(c.despues));
  if (venta && c.realizada != null) fila(dl, comision ? 'Resultado realizado' : 'Ganancia realizada', usdSigno(Math.abs(c.realizada)<.005 ? 0 : c.realizada));
  pintarValor(c);
  pintarAltitud(c);
  pintarDia(c);
  const nota = $('cp-nota');
  nota.hidden = !c.nota || (comision && c.nota==='Comisión de red');
  nota.textContent = c.nota ? `«${c.nota}»` : '';
  const etq = $('cp-etq');
  etq.hidden = !c.etiquetas.length;
  etq.replaceChildren(...c.etiquetas.map((e) => nodo('li', '', e)));
  const sello = $('cp-sello');
  sello.hidden = !c.sello;
  if (c.sello) {
    // Los ids del dibujo salen de `idx`: se le da uno propio para no repetir los del pasaporte de «Tu historia».
    $('cp-sello-ico').innerHTML = selloSemana({ ...c.sello, idx: `cp${c.sello.idx}` });
    $('cp-sello-t').textContent = `Sello de la semana n.º ${c.sello.numero}`;
    $('cp-sello-d').textContent = `${c.sello.nombre}${c.primeraDeSemana ? ' · nació con esta compra' : ''}`;
  }
  pintarTx(c.txid);
  const pie = venta ? [] : (piedritasPorCompra(S.piedritas).get(c.id) ?? []);
  $('cp-pie').hidden = !pie.length;
  if (pie.length) { $('cp-pie-ico').innerHTML = apacheta(pie.length); $('cp-pie-t').textContent = `${textoPiedritas(pie)}.`; }
  const ed = $('cp-editar');
  ed.hidden = !esAdmin();
  ed.textContent = 'Editar';
}
function pintarTraslado(t) {
  const aW = t.sentido === 'a_wallet';
  const w = !S.wallets.length && !t.wallet_id ? (vozLibro() ? 'la wallet' : 'tu wallet') : (t.wallet_id ? `«${nombreWallet(S.wallets, t.wallet_id)}»` : 'Mi wallet');
  $('cp-t').textContent = 'Traslado';
  $('cp-fecha').textContent = fechaEscrita(t.fecha, '');
  const sats = $('cp-sats');
  sats.textContent = '';
  sats.append(nodo('b', '', entero(t.sats)), nodo('small', '', ' '+unidadSats(t.sats)));
  $('cp-extra').hidden = true;
  const dl = $('cp-datos');
  dl.textContent = '';
  if (t.sentido === 'entre_wallets') {
    // (70) De una wallet a otra: de dónde a dónde, la comisión de red (salió también del origen y bajó el saldo) y el total que salió.
    const de = nombreWallet(S.wallets, t.wallet_id ?? 0), a = nombreWallet(S.wallets, t.wallet_destino_id ?? 0);
    fila(dl, 'Salieron de', de);
    fila(dl, 'Llegaron a', `${a}: ${satsConUnidad(t.sats)}`);
    if (t.comision) {
      fila(dl, 'Comisión de red', satsConUnidad(t.comision));
      fila(dl, `En total salieron de ${de}`, satsConUnidad(t.sats + t.comision));
      fila(dl, 'El saldo', `baja ${satsConUnidad(t.comision)} (la comisión)`);
    } else fila(dl, 'El saldo', 'no cambia');
    fila(dl, 'El exchange', 'no cambia');
  } else {
    fila(dl, 'Salieron de', aW ? 'el exchange' : w);
    fila(dl, 'Llegaron a', aW ? w : 'el exchange');
    fila(dl, 'El saldo', 'no cambia');
  }
  $('cp-alt').hidden = true;
  pintarDia(t);
  const nota = $('cp-nota');
  nota.hidden = !t.nota;
  nota.textContent = t.nota ? `«${t.nota}»` : '';
  $('cp-etq').hidden = true;
  $('cp-sello').hidden = true;
  $('cp-pie').hidden = true;
  pintarTx(t.txid);
  const ed = $('cp-editar');
  ed.hidden = !esAdmin();
  ed.textContent = 'Anular';
}

// Al pasar del gasto al traslado y de vuelta se sigue en el mismo
// diálogo. Solo un vínculo explícito y vigente une los comprobantes.
function relacionado(clave) {
  const id = Number(clave.slice(1)), traslados = S.traslados ?? [];
  if (clave[0] === 'c') {
    const t = comisionesDeRed(traslados).get(id);
    if (t && R.items.some(c=>c.id===id && c.tipo==='venta')) return `t${t.id}`;
  } else {
    const t = traslados.find(t=>t.id===id);
    if (t?.comision_id && comisionesDeRed([t]).size && R.items.some(c=>c.id===t.comision_id && c.tipo==='venta')) return `c${t.comision_id}`;
  }
  return null;
}

$('cp-vinculo').addEventListener('click',()=>{
  if (!abierto) return;
  const otra = relacionado(abierto.clave);
  if (!otra) {
    $('cp-aviso').textContent = 'El otro movimiento ya no está disponible.';
    return;
  }
  abrirComprobante(otra, abierto.origen, abierto.inicial);
  $('cp-t').focus({ preventScroll:true });
});

/** Abre el comprobante de un movimiento de la lista: `c<id>` (compra o venta) o `t<id>` (traslado). */
export function abrirComprobante(clave, origen = null, inicial = clave) {
  const id = Number(clave.slice(1));
  const traslado = clave[0] === 't';
  const registro = traslado ? S.traslados.find(t => t.id === id) : comprobante(R.items, id, { precio: S.precio });
  if (!registro) return;
  soltarTx?.(); soltarTx = null;
  $('cp-aviso').textContent = '';
  const focoPrevio = dlg.open ? abierto?.focoPrevio : document.activeElement;
  abierto = { clave, origen, inicial, focoPrevio };
  const vinculo = $('cp-vinculo'), otra = relacionado(clave);
  vinculo.hidden = !otra;
  vinculo.textContent = otra ? traslado ? 'Ver comisión de red' : 'Ver traslado entre wallets' : '';
  $('cp-arte').innerHTML = billete(traslado ? 'traslado' : registro.tipo);
  pintarReferencia(traslado?null:registro);
  if (traslado) pintarTraslado(registro);
  else pintarCompra(registro,Boolean(otra));
  dlg.dataset.tipo = traslado ? 'traslado' : 'compra';
  if (!dlg.open) dlg.showModal();
  $('cp-rollo').scrollTop = 0;
}
/** La fila de la que salió: al cerrar, el foco vuelve ahí aunque la lista se haya repintado entre tanto (el precio llega cada 30 s). */
function filaDe(clave) {
  return document.querySelector(clave[0] === 't' ? `#lista .fila[data-tras="${clave.slice(1)}"]` : `#lista .fila[data-id="${clave.slice(1)}"]`);
}
dlg.addEventListener('close', () => {
  if (dlg.open) return; // Ya se abrió otro comprobante.
  soltarTx?.(); soltarTx = null;
  const { inicial: clave, origen, focoPrevio } = abierto ?? {};
  abierto = null;
  // El navegador puede devolver el foco antes de «close». Si ya se
  // eligió otro control, respetarlo incluso al volver a la misma vista.
  const activo = document.activeElement;
  if (activo !== document.body && activo !== focoPrevio && !dlg.contains(activo)) return;
  if (clave && !document.querySelector('dialog[open]') && $('hoja').hidden) devolverFoco(dlg, origen?.isConnected ? origen : filaDe(clave));
});
$('cp-cerrar').addEventListener('click', () => dlg.close());
// Tocar fuera del diálogo (el fondo oscuro) también cierra.
dlg.addEventListener('click', (e) => {
  if (e.target !== dlg) return;
  const r = dlg.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
});
$('cp-editar').addEventListener('click', () => {
  const clave = abierto?.clave;
  if (!clave || !esAdmin()) return;
  dlg.close();
  // (70) Abierto desde el detalle de una wallet, ese diálogo también se cierra: la hoja no es un diálogo y quedaría inerte detrás.
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  filaDe(clave)?.focus({ preventScroll: true }); // la hoja devuelve el foco a quien lo tenía al abrirse: la fila
  if (clave[0] === 't') abrirAnularTraslado(Number(clave.slice(1)));
  else abrirHoja(Number(clave.slice(1)));
});
