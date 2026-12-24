// El mismo desglose de centavos en la tarjeta mensual y en cualquier
// intervalo del Observatorio. Nunca se estima un cierre con la vela vecina.
import {$,R,S} from './estado.js';
import {entero,fechaLarga,hoyISO,nombreHito,sumarMeses,tituloMes,usd,usdSigno} from './lib.js';
import {cierre,limitesMes} from './cuentas.js';
import {pintarPlan} from './plan.js';
import {fotoParada} from './arte-paradas.js';

const monto=n=>n==null?'Sin precio':usd(n/100);
const valor=n=>n==null?'Sin precio':n===0?usd(0):usdSigno(n/100);
function nodo(tipo,texto){
  const n=document.createElement(tipo);
  if(texto!=null)n.textContent=texto;
  return n;
}

// El libro conserva los centavos. Las cuatro barras se miden con la misma
// escala y parten del centro. No dibujar una barra vacía si se ignora el precio.
const emblemas = ['aportes', 'salidas', 'cubos', 'cumbre'];

const signo = n => n>0 ? 'positivo' : n<0 ? 'negativo' : '';
function desglose(c, cargando) {
  const tabla = nodo('dl');
  const cifras = [c.aportes,-c.salidas,-c.red,c.mercado];
  const mayor = Math.max(1,...cifras.map(n => Math.abs(n ?? 0)));
  for (const [i,nombre] of ['Aportes','Salidas','Red','Precio'].entries()) {
    const dato = cifras[i];
    const fila = nodo('div'), etiqueta = nodo('dt');
    const cantidad = nodo('dd',dato==null && cargando ? '…' : valor(dato));
    etiqueta.innerHTML = `<i class="pz pz-${emblemas[i]}" aria-hidden="true"></i>`;
    etiqueta.append(nombre);
    fila.dataset.signo = signo(dato);
    if (dato != null) {
      const barra = nodo('span');
      barra.className = 'bm-eje';
      barra.setAttribute('aria-hidden','true');
      const largo = 50 * Math.abs(dato) / mayor;
      barra.innerHTML = `<svg viewBox="0 0 100 8" preserveAspectRatio="none" focusable="false">
        <rect x="${dato<0 ? 50-largo : 50}" y="2" width="${largo}" height="4" rx="1.5" fill="currentColor"/>
      </svg>`;
      cantidad.append(barra);
    }
    fila.append(etiqueta,cantidad);
    tabla.append(fila);
  }
  return tabla;
}

export function pintarCambio(panel,c,{actual=false,cargando=false,total=false,completo=S.lecturaIntegra}={}){
  // Los traslados separan las salidas de las comisiones. El cambio total
  // solo depende del valor del saldo en los dos extremos.
  const importe = n => n == null && cargando ? '…' : monto(n);
  const franja = nodo('p');
  franja.className = 'bm-extremos';
  franja.append(nodo('span','Inicio · ' + importe(c.principio)),
    nodo('span',(actual?'Ahora':'Cierre') + ' · ' + importe(c.final)));
  const anterior = panel.querySelector('details');
  if (!anterior || !completo) {
    panel.replaceChildren();
    if (total) panel.append(nodo('strong'));
    panel.append(franja);
  } else {
    panel.querySelector('dl').remove();
    panel.querySelector('.bm-extremos').replaceWith(franja);
    panel.querySelector('.bm-huecos')?.remove();
  }
  if (total) {
    const cifra = panel.querySelector('strong');
    cifra.textContent = c.cambio == null && cargando ? '…' : valor(c.cambio);
    cifra.dataset.signo = signo(c.cambio);
  }
  if (!completo) {
    const aviso = nodo('p','Faltan los traslados para separar los gastos y las comisiones de red.');
    aviso.className = 'bm-incompleto';
    panel.append(aviso);
    return;
  }
  franja.before(desglose(c,cargando));
  const falta=c.principio==null||c.final==null;
  if(falta||c.diasSinPrecio){
    const huecos=nodo('p');
    huecos.className='bm-huecos';
    huecos.textContent=cargando?'Consultando precios…':falta?
      'Falta precio '+(c.principio==null?c.final==null?'al inicio y al final.':'al inicio.':'al final.')+' No se estima la variación.':
      (c.diasSinPrecio===1?'1 día sin precio.':entero(c.diasSinPrecio)+' días sin precio.')+' El cálculo usa los dos extremos.';
    panel.insertBefore(huecos,anterior);
  }
  const nota=anterior||nodo('details');
  if(!anterior){
    nota.append(nodo('summary','Cómo se calcula'),nodo('p'));
    panel.append(nota);
  }
  nota.querySelector('p').textContent='Los aportes suman. Las ventas, los gastos y las comisiones de red restan una sola vez. Precio recoge la variación de BTC y los redondeos. Se usan cierres diarios UTC'+(actual?' y la cotización actual.':'.');
}

const tarjeta=$('balance-mes'), hoja=$('bm-hoja');
let mes='',primero='',ultimo='',visible=false,pendiente=true,impreso='';
function dibujar(anunciar=false){
  if(tarjeta.hidden||!mes)return;
  pendiente=false;
  const hoy=hoyISO(),limites=limitesMes(mes,hoy);
  if(!limites)return;
  const actual=mes===hoy.slice(0,7);
  const precio=S.viejo||S.errorPrecio?null:S.precio;
  const c=cierre({items:R.items,traslados:S.traslados,precio,historico:S.historico,hoy,...limites});
  $('bm-antes').setAttribute('aria-disabled',String(mes===primero));
  $('bm-despues').setAttribute('aria-disabled',String(mes===ultimo));
  $('bm-titulo').textContent=tituloMes(mes);
  $('bm-periodo').textContent=actual?'Hasta el '+fechaLarga(hoy):'Cierre del mes';
  const cargando=S.histEstado==='cargando';
  const cifra=c.cambio==null&&cargando?'…':valor(c.cambio);
  $('bm-valor').textContent=cifra;
  $('bm-valor').dataset.signo=signo(c.cambio);
  $('bm-concepto').textContent=S.lecturaIntegra?'Cambio de valor':'Cambio sin desglose';
  $('bm-concepto').toggleAttribute('data-incompleto', !S.lecturaIntegra);
  // (502) Cerrado, el mes ya dice lo que se juntó: cuántas compras y cuántos sats.
  const juntado=R.items.reduce((n,x)=>x.tipo!=='venta'&&x.fecha.startsWith(mes)?n+x.sats:n,0);
  const compras=c.compras===1?'1 compra':entero(c.compras)+' compras';
  $('bm-sats').textContent=c.compras?`${compras} · +${entero(juntado)}\u00a0sats`:'Sin compras'; // la cifra y su unidad, juntas
  const hito=c.etapa?' · '+nombreHito(c.etapa)+(c.etapa<1e8?' sats':''):'';
  $('bm-recuento').textContent=compras+hito;
  // Cada mes, un lugar del camino. El hito sale del historial, nunca de la foto.
  if(impreso!==mes){$('bm-sello').innerHTML=fotoParada({orden:Number(mes.slice(5))-1});impreso=mes;}
  if (!hoja.hidden) pintarCambio($('bm-cuentas'),c,{actual,cargando});
  pintarPlan(mes);
  $('bm-accion').textContent=$('bp-plan').hidden?'Cierre del mes':'Cierre y presupuesto';
  if(anunciar)$('bm-anuncio').textContent=tituloMes(mes)+' · '+$('bm-concepto').textContent+' '+cifra;
}

export function pintarBalance(){
  tarjeta.hidden=!S.cargado||!R.items.length;
  if(tarjeta.hidden){mes=ultimo=impreso='';return;}
  const hoy=hoyISO().slice(0,7);
  primero=R.items[0].fecha.slice(0,7);
  if(!mes||mes===ultimo||mes>hoy)mes=hoy;
  if(mes<primero)mes=primero;
  ultimo=hoy;
  if(!visible)$('bm-titulo').textContent=tituloMes(mes);
  pendiente=true;
  if(visible)dibujar();
}

// El sello y el calendario quedan a la vista. Abrir solo lo que se
// quiere leer. El precio al actualizarse no cambia esta decisión.
$('bm-abrir').addEventListener('click',()=>{
  hoja.hidden=!hoja.hidden;
  $('bm-abrir').setAttribute('aria-expanded',String(!hoja.hidden));
  if (!hoja.hidden || pendiente) dibujar();
});

function paso(k){
  if(!mes)return;
  const nuevo=sumarMeses(mes+'-01',k).slice(0,7);
  if(nuevo<primero||nuevo>ultimo)return;
  mes=nuevo;
  dibujar(true);
}
$('bm-antes').addEventListener('click',()=>paso(-1));
$('bm-despues').addEventListener('click',()=>paso(1));
export function mesAbierto(){return mes;}
tarjeta.addEventListener('focusin',()=>{if(pendiente)dibujar();});
new IntersectionObserver(avisos=>{
  visible=avisos.at(-1).isIntersecting;
  if(visible&&pendiente)dibujar();
},{rootMargin:'360px 0px'}).observe(tarjeta);
