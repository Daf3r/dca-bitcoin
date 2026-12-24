// Cierres civiles compartidos por el río, la cámara y sus talleres.
// R.items contiene las salidas, incluidos gastos y comisiones, ya normalizadas.
import {altitud,entero,escalaMontana,estratosMes,fechaCorta,fechasDeMes,fechaLarga,satsEn,tituloMes} from './lib.js';

export function cierresDelViaje(items,hoy) {
  const vigentes=items.filter(c=>c.fecha<=hoy);
  const meses=estratosMes(vigentes,hoy);
  if(!meses.length)return [];
  const primera=vigentes.reduce((d,c)=>c.tipo!=='venta'&&c.fecha<d?c.fecha:d,hoy);
  for(const mes of meses) {
    const rango=fechasDeMes(mes.mes);
    mes.desde=mes.i===0?primera:rango.desde;
    mes.hasta=mes.enCurso?hoy:rango.hasta;
  }
  return meses;
}

export function compararFechas(items,desde,hasta) {
  // Al final del día se incluyen todas las compras de esa fecha.
  const antes=satsEn(items,desde),despues=satsEn(items,hasta);
  return {antes,despues,cambio:despues-antes};
}

export const cantidadSats = n=>entero(n)+' sats';
export const diferenciaSats = n=>(n<0?'−':n>0?'+':'')+cantidadSats(Math.abs(n));

export function textoCamara(desde,hasta,{antes,despues,cambio}) {
  return `${fechaLarga(desde)}, ${cantidadSats(antes)}. ${fechaLarga(hasta)}, ${cantidadSats(despues)}. Diferencia de ${diferenciaSats(cambio)}.`;
}
export function textoRio(meses) {
  if(!meses.length)return 'El viaje empieza con la primera compra.';
  const inicio=tituloMes(meses[0].mes),fin=tituloMes(meses.at(-1).mes);
  return (meses.length===1?inicio:`${inicio} a ${fin}`)+'. Cada farol es un mes y brilla más cuanto más se compró. La canoa está en el mes elegido.';
}

/** Lo que enseña cada mitad de la cámara: la fecha y a qué altura de la montaña de hoy llegaba el saldo (la misma escala de la escena). */
function diasDeLaCamara(items,desde,hasta) {
  const escala=escalaMontana(satsEn(items,'9999-12-31'),3);
  return [desde,hasta].map(fecha=>({fecha,alto:altitud(satsEn(items,fecha),escala),dice:fechaCorta(fecha)+' '+fecha.slice(0,4)}));
}

// Solo el paisaje visible necesita el módulo de ilustraciones. La reserva
// pertenece a su caja. Si se abre otra obra antes de terminar, la anterior
// no puede sustituirla ni recuperar cifras de la cuenta anterior.
let arte, pendiente;
function cargarPaisajes() {
  // WebKit puede lanzar varias peticiones paralelas para la misma URL
  // si se cambia de vista o se mueve el selector durante la descarga.
  if (!pendiente) {
    const url=new URL('./arte-viajes.js',import.meta.url);
    url.search=new URL(import.meta.url).search;
    pendiente=import(url.href).then(modulo=>{ arte=modulo; return modulo; })
      .finally(()=>{ pendiente=null; });
  }
  return pendiente;
}
function pintarEscena(caja,ilustrar) {
  if(arte) {
    caja.innerHTML=ilustrar(arte);
    return;
  }
  const reserva=document.createElement('div');
  reserva.className='rv-reserva';
  reserva.textContent='Cargando el paisaje…';
  caja.replaceChildren(reserva);
  cargarPaisajes().then(modulo=>{
    if(reserva.parentElement===caja)caja.innerHTML=ilustrar(modulo);
  },()=>{
    reserva.textContent='No se pudo cargar el paisaje.';
  });
}

export function viajeDe(vista,items,hoy,{tele,galeria}) {
  const lista=cierresDelViaje(items,hoy);
  // En Historia se añade otro prefijo al duplicar la obra en la portada.
  const p=tele?'tv-paisaje-':galeria?'h-paisaje-':'hoy-paisaje-';
  const preparar=arte?null:cargarPaisajes;
  if(vista==='estratos')return {
    tipo:'rio',lista,desc:textoRio(lista),p,preparar,
    montar:(caja,sel)=>pintarEscena(caja,a=>a.viajeRio(lista,{sel,p})),
  };
  const desde=lista[0]?.desde??hoy;
  const comparar=hasta=>compararFechas(items,desde,hasta);
  return {
    tipo:'camara',lista,p,desde,hasta:hoy,corte:50,preparar,
    desc:textoCamara(desde,hoy,comparar(hoy)),
    montar:(caja,i)=>pintarEscena(caja,a=>a.camaraTiempo(diasDeLaCamara(items,desde,lista[i]?.hasta??hoy),{p})),
    detalle:i=>textoCamara(desde,lista[i].hasta,comparar(lista[i].hasta)),
  };
}

const id=nombre=>document.getElementById('dh-'+nombre);
export function disponerViaje(tipo) {
  const fig=id('objeto'), camara=tipo==='camara', rio=tipo==='rio';
  if(camara||rio)fig.dataset.viaje=tipo;
  else delete fig.dataset.viaje;
  id('viaje').hidden=!camara&&!rio;
  id('cauda').hidden=!rio;
  id('mes-rio').hidden=!rio;
  id('fechas').hidden=!camara;
  id('cortina').hidden=!camara;
  id('detalle').classList.toggle('sr',camara||rio);
  id('lienzo').tabIndex=camara?-1:0;
  const campo=id('recorrer');
  campo.min=rio?'1':'0';
  if(camara) {
    id('cortina').append(campo);
  } else if (campo.parentElement===id('cortina')) {
    fig.querySelector('.dh-pista').append(campo);
  }
}

export function moverCorte(d,valor) {
  d.corte=valor;
  const x=+(6.4*valor).toFixed(2);
  id('lienzo').querySelector('.rv-corte')?.setAttribute('width',String(x));
  id('lienzo').querySelector('.rv-linde')?.setAttribute('d',`M${x} 0V480`);
  id('cortina').style.setProperty('--division',valor+'%');
  id('recorrer').setAttribute('aria-valuetext',`${valor}% del ${fechaLarga(d.desde)}, ${100-valor}% del ${fechaLarga(d.hasta)}`);
}

export function pintarComparacion(d,items) {
  const desde=id('desde'),hasta=id('hasta');
  desde.min=d.lista[0].desde;
  desde.max=d.hasta;
  hasta.min=d.desde;
  hasta.max=d.lista.at(-1).hasta;
  desde.value=d.desde;
  hasta.value=d.hasta;
  desde.previousElementSibling.textContent=fechaLarga(d.desde);
  hasta.previousElementSibling.textContent=fechaLarga(d.hasta);
  const saldos=compararFechas(items,d.desde,d.hasta);
  const sentido=Math.sign(saldos.cambio);
  // La escena se repinta solo si cambia una de las dos fechas, no al mover la raya.
  const fechas=d.desde+d.hasta;
  if(d.fechas!==fechas){
    d.fechas=fechas;
    pintarEscena(id('lienzo'),a=>a.camaraTiempo(diasDeLaCamara(items,d.desde,d.hasta),{p:d.p,corte:d.corte}));
  }
  id('antes').textContent=cantidadSats(saldos.antes);
  id('despues').textContent=cantidadSats(saldos.despues);
  id('diferencia').dataset.signo=String(sentido);
  id('diferencia').querySelector('strong').textContent=diferenciaSats(saldos.cambio);
  const detalle=textoCamara(d.desde,d.hasta,saldos);
  id('detalle').textContent=detalle;
  id('desc').textContent='La misma montaña en dos fechas. '+detalle;
  const campo=id('recorrer');
  campo.setAttribute('aria-label','Deslizar entre las dos fechas');
  campo.max='100';
  campo.value=String(d.corte);
  moverCorte(d,d.corte);
  id('ver').hidden=!items.some(c=>c.tipo!=='venta'&&d.desde<=c.fecha&&c.fecha<=d.hasta);
  id('ver').textContent='Ver compras del período';
  id('limpiar').textContent='Restablecer fechas';
  id('limpiar').hidden=d.desde===desde.min && d.hasta===hasta.max;
}

export function pintarMes(d,i) {
  const mes=d.lista[i];
  id('mes-rio').textContent=tituloMes(mes.mes);
  id('entradas').textContent=diferenciaSats(mes.comprados);
  id('salidas').textContent=diferenciaSats(-mes.vendidos);
  id('saldo-mes').textContent=cantidadSats(mes.saldoFin);
  id('cierre').textContent=mes.enCurso?'Saldo actual':'Saldo final';
  id('limpiar').textContent='Volver a hoy';
  id('limpiar').hidden=i===d.lista.length-1;
  id('ver').textContent=mes.nCompras===1?'Ver la compra':'Ver compras del mes';
  id('desc').textContent=d.desc+' '+id('detalle').textContent;
}

export function encenderMes(d,i) {
  // La canoa cambia de muelle; el agua y el vaivén siguen a su ritmo.
  const caja=id('lienzo'), muelles=caja.querySelector('.rv-muelles');
  if(!muelles)d.montar(caja,i);
  else {
    muelles.innerHTML=arte.lucesDelRio(d.lista,i,d.p);
    caja.querySelector('.rv-barca').innerHTML=arte.canoa(d.lista[i]);
  }
}
