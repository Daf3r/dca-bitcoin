// El mismo desglose de centavos en la tarjeta mensual y en cualquier
// intervalo del Observatorio. Nunca se estima un cierre con la vela vecina.
import {$,R,S} from './estado.js';
import {entero,fechaLarga,hoyISO,nombreHito,sumarMeses,tituloMes,usd,usdSigno} from './lib.js';
import {cierre,limitesMes} from './cuentas.js';
import {pintarPlan} from './plan.js';
import {dibujoParada} from './arte-paradas.js';

const monto=n=>n==null?'Sin precio':usd(n/100);
const valor=n=>n==null?'Sin precio':n===0?usd(0):usdSigno(n/100);
function nodo(tipo,texto){
  const n=document.createElement(tipo);
  if(texto!=null)n.textContent=texto;
  return n;
}

// El libro conserva los centavos. Las cuatro barras se miden con la misma
// escala y parten del centro. No dibujar una barra vacía si se ignora el precio.
const moneda = `<circle cx="13" cy="10" r="8" fill="#faac3b" stroke="#88462c" stroke-width="1.4"/>
  <circle cx="13" cy="10" r="5.8" fill="#ffe295"/><path fill="#b66025" d="m13 6 3 4-3 4-3-4Z"/>`;
const bolsa = `<path d="M2 11q9 6 21 1l-1 12Q12 29 2 23Z" fill="#237877" stroke="#183f4b" stroke-width="1.3"/>
  <path d="M3 14q8 4 18 1M6 22l4 1" fill="none" stroke="#8cdfbf" stroke-width="2"/>`;
const emblemas = [
  moneda + bolsa + '<path d="M20 2h4v5h4l-6 6-6-6h4Z" stroke="#17494f" fill="#92e7bc"/>',
  bolsa + moneda + '<path d="M20 13V8h-4l6-6 6 6h-4v5Z" stroke="#672e24" fill="#ff9565"/>',
  `<path stroke="#70aaa0" stroke-width="2.5" d="M8 20 14 6l7 14ZM1 21h26" fill="none"/>
    <path fill="#184e55" d="m7 6 7-4 7 4v8l-7 4-7-4Z"/>
    <path fill="#ffcf76" d="m7 6 7-4 7 4-7 4Z"/><path fill="#db7540" d="m7 6 7 4v8l-7-4Z"/>
    <path fill="#65c5be" stroke="#194b4b" d="m1 19 5-3 5 3v5l-5 3-5-3Zm16 0 5-3 5 3v5l-5 3-5-3Z"/>
    <path fill="#fff0bc" d="m1 19 5-3 5 3-5 3Zm16 0 5-3 5 3-5 3Z"/>`,
  `<circle cx="19" cy="10" r="8" fill="#ffb44e"/><path fill="#185962" stroke="#143c4a" d="m1 24 10-19 5 10 4-5 7 14Z"/>
    <path fill="#48a79a" d="m3 23 8-18-2 18Zm8 0 9-13-2 13Z"/>
    <path fill="#fff1c9" d="m6 14 5-9 5 10-5-4-1 3-1-2Zm11 1 3-5 3 6-3-2Z"/>
    <path d="M2 25h24" stroke="#c9753e" stroke-width="2"/>`,
];

const signo = n => n>0 ? 'positivo' : n<0 ? 'negativo' : '';
function desglose(c, cargando) {
  const tabla = nodo('dl');
  const cifras = [c.aportes,-c.salidas,-c.red,c.mercado];
  const mayor = Math.max(1,...cifras.map(n => Math.abs(n ?? 0)));
  for (const [i,nombre] of ['Aportes','Salidas','Red','Precio'].entries()) {
    const dato = cifras[i];
    const fila = nodo('div'), etiqueta = nodo('dt');
    const cantidad = nodo('dd',dato==null && cargando ? '…' : valor(dato));
    etiqueta.innerHTML = `<svg viewBox="0 0 28 28" focusable="false" aria-hidden="true">${emblemas[i]}</svg>`;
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

// Un grabado del valle para cada mes. Solo cambian las tintas y el
// lugar de la postal. El hito se obtiene del historial, nunca del dibujo.
function estampa(mes){
  const orden=Number(mes.slice(5))-1;
  const [cielo,horizonte,ladera,sombra]=[
    ['#47649b','#ffc699','#a6778a','#384470'],
    ['#78cccd','#ffdf97','#af837e','#4a6d70'],
    ['#6782a1','#a4e2d1','#4d9695','#285665'],
    ['#5a508a','#ffb37f','#a2677a','#393360'],
  ][Math.floor(orden/3)];
  return `<svg viewBox="0 0 160 130" focusable="false">
    <defs>
      <linearGradient id="bm-cielo" x1="0" x2="0" y2="1">
        <stop stop-color="${cielo}"/><stop offset=".74" stop-color="${horizonte}"/>
      </linearGradient>
      <clipPath id="bm-recorte"><path d="M8 114V74a72 66 0 1 1 144 0v40q-72 20-144 0"/></clipPath>
    </defs>
    <g clip-path="url(#bm-recorte)">
      <path fill="url(#bm-cielo)" d="M0 0h160v130H0z"/>
      <circle cx="${orden%2?48:108}" cy="44" r="18" fill="#ffe6a8"/>
      <path fill="#ffeac8" d="M1 48q6-7 15-4 6-10 18 0 11 1 15 4zm101-14q6-5 12-4 9-9 18 0 7-1 11 4z"/>
      <path fill="${ladera}" d="M0 83 31 44l13 13 30-32 14 20 10-7 32 33 10-18 20 22v45H0z"/>
      <path fill="#fff5db" d="M59 41 74 25l13 19-13-9-4 5-2-4zm-36 13 8-10 9 10-8-4z"/>
      <path fill="${sombra}" d="M0 59q94 61 160-1v76H0z"/>
      <path fill="#235457" d="M8 92q58-20 144 0v48H8z"/>
      <path fill="#d29c57" d="M36 136q95-17 36-39l9-2q64 21 9 38"/>
      <path fill="#133f46" d="M5 103 24 57l-2 19 8-12 10 35zm118-1 14-38 3 8 4-16 16 50z"/>
      <g transform="translate(14 16) scale(1.1)">${dibujoParada({orden},false)}</g>
    </g>
    <path d="M8 114V74a72 66 0 1 1 144 0v40q-72 20-144 0Z" stroke="#ffdfac" stroke-width="2.4" fill="none"/>
    <path fill="#ffd991" d="m22 21 2 6 6 2-6 2-2 6-2-6-6-2 6-2zm116 6 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
  </svg>`;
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
  const hito=c.etapa?' · '+nombreHito(c.etapa)+(c.etapa<1e8?' sats':''):'';
  $('bm-recuento').textContent=(c.compras===1?'1 compra':entero(c.compras)+' compras')+hito;
  if(impreso!==mes){$('bm-sello').innerHTML=estampa(mes);impreso=mes;}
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
