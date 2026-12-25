import { $, S, R } from './estado.js';
import { agenda, cierre, limitesMes } from './cuentas.js';
import { abrirPuerta } from './pestanas.js';
import { pintarCambio } from './balance-mes.js';
import { escenaDiciembre } from './diciembre.js';
import { efemeride, entero, parteCustodia, usd, haceCuanto, haceRato, textoComision, sumarDias, sumarMeses, hoyISO, fechaCorta, fechaLarga, fechaHablada } from './lib.js';
import { informePeriodo, simularDca, csvInforme, csvComparacion } from './analisis.js';
import { portadaObservatorio, curvaObservatorio } from './arte-observatorio.js';
import { alIrse } from './ventanas.js';

const d = $('d-observatorio'), hoja = $('ob-hoja'), inicio = $('ob-inicio'), fin = $('ob-fin');
const cursor = $('ob-cursor'), lienzo = $('ob-curva'), plan = $('ob-plan');
const sats = (n) => n === 1 ? '1 sat' : `${entero(n)} sats`;
const monto = (v) => v == null ? 'Sin precio' : usd(v);
const opciones = (id, marca, valor) => {
  for (const b of $(id).children) b.setAttribute('aria-pressed', String(b.dataset[marca] === valor));
};
function el(tag, txt, clase = '') {
  const e = document.createElement(tag);
  if (txt != null) e.textContent = txt;
  if (clase) e.className = clase;
  return e;
}
const filas = (valores) => valores.map(([titulo,valor,clase]) => {
  const fila = el('div',null,clase);
  fila.append(el('dt',titulo),el('dd',valor));
  return fila;
});
let seccion, plazo, serie, corte, lectura, graf, hoy, muestra, mes, fechaActiva;
const comparador = $('ob-comparar'), desdeB = $('ob-desde-b'), hastaB = $('ob-hasta-b'), guia = $('ob-guia');
let baseInforme, corteB, manualB = false;
function rango(tipo) {
  plazo = tipo;
  const lente = $('ob-lente');
  if (!lente.firstChild) lente.innerHTML = portadaObservatorio(true);
  lente.dataset.plazo = tipo;
  if (tipo !== 'elegir') {
    fin.value = hoy;
    const desde = tipo === 'todo' ? R.items[0]?.fecha ?? S.historico[0]?.[0] ?? hoy :
      tipo === '30' ? sumarDias(hoy,-29) : sumarDias(sumarMeses(hoy, -Number(tipo)),1);
    inicio.value = desde < inicio.min ? inicio.min : desde;
  }
  opciones('ob-rangos','plazo',tipo);
  actualizar();
}
// La lectura normal permanece fija, incluso si llega otra cotización.
// Si se abrió sin traslados, completar ambos intervalos en cuanto lleguen.
export function completarInforme(){
  if(d.open&&lectura&&!lectura.completo&&S.lecturaIntegra)actualizar();
}
function actualizar() {
  const desde = inicio.value, hasta = fin.value;
  const faltaLibro = !S.cargado || (S.errorCarga && !R.items.length);
  const { precio, fuente, precioTs, viejo, errorPrecio, historico, histEstado, histPendiente, histError, errorCarga, cargado } = S;
  lectura = { completo:S.lecturaIntegra, precio, fuente, precioTs, viejo, errorPrecio, historico, histEstado, histPendiente, histError, errorCarga, cargado, hoyUTC: new Date().toISOString().slice(0,10) };
  // Ambos intervalos usan la misma lectura, incluso si se actualiza el precio durante la consulta.
  baseInforme = { items:R.items, traslados:S.traslados, wallets:S.wallets, historico, precio, hoy };
  // La selección pertenece al intervalo. Cambiar de pestaña o completar
  // los traslados del libro no debe devolver el calendario al último mes.
  if (corte?.desde !== desde || corte?.hasta !== hasta) fechaActiva = null;
  corte = !faltaLibro || seccion === 'dca' ? informePeriodo({ ...baseInforme, desde, hasta }) : null;
  comparar();
  opciones('ob-menu','ob',seccion);
  $('ob-fechas').hidden = plazo !== 'elegir' && seccion !== 'dca';
  $('ob-periodo').hidden = !$('ob-fechas').hidden || !corte;
  $('ob-periodo').textContent = corte ? `${fechaLarga(desde)} – ${fechaLarga(hasta)}` : '';
  const aviso = !corte && (!faltaLibro || seccion === 'dca') ? 'Revisa las fechas. El inicio debe ser anterior o igual al cierre y el cierre no puede ser futuro.' :
    seccion === 'dca' ? '' : !S.cargado ? 'El libro sigue cargando.' :
    S.errorCarga ? (corte ? 'Sin conexión al libro. Se muestran los últimos movimientos disponibles.' : 'No se pudo leer el libro.') : '';
  $('ob-aviso').hidden = !aviso;
  $('ob-aviso').textContent = aviso;
  for (const k of ['informe','actividad','dca']) $(`ob-${k}`).hidden = !corte || k !== seccion;
  fuentes();
  if (!corte) return;
  if (seccion === 'informe') informe();
  if (seccion === 'actividad') calendario((fechaActiva || hasta).slice(0,7),fechaActiva);
  if (seccion === 'dca') simular();
}
function comparar() {
  const panel = $('ob-comparacion'), aviso = $('ob-revisar-b');
  panel.hidden = true;
  corteB = null;
  $('ob-pares').replaceChildren();
  if (!comparador.open || !corte || seccion !== 'informe' || !baseInforme) return;
  $('ob-fecha-a').textContent = fechaLarga(corte.desde) + ' – ' + fechaLarga(corte.hasta);
  if (!manualB) {
    hastaB.value = sumarDias(corte.desde,-1);
    desdeB.value = sumarDias(corte.desde,-corte.dias.length);
    if (desdeB.value < inicio.min) desdeB.value = inicio.min;
    if (hastaB.value < inicio.min) hastaB.value = '';
  }
  corteB = informePeriodo({...baseInforme,desde:desdeB.value,hasta:hastaB.value});
  aviso.hidden = !!corteB;
  aviso.textContent = corteB ? '' : 'Elige fechas de B en orden, desde el 3 ene 2009 hasta hoy.';
  if (!corteB) return;
  guia.max = Math.max(corte.dias.length,corteB.dias.length);
  guia.value = '0';
  panel.hidden = false;
  pares();
}

function pares() {
  if (!corteB || !corte) return;
  const i = Number(guia.value);
  const par = [corte,corteB].map(r=>i ? r.dias[i-1] : r);
  const rotulo = i ? 'Día ' + i + ' de ' + guia.max : 'Periodos completos';
  $('ob-franja').textContent = rotulo;
  const tabla = $('ob-pares'), cab = el('tr');
  cab.append(el('th',i ? 'Fecha' : 'Total'));
  const nombres = par.map((v,j)=>{
    const letra = j ? 'B' : 'A';
    const fecha = !v ? 'Fuera del periodo' : i ? fechaLarga(v.fecha) : cuentaDias(j ? corteB : corte);
    const th = el('th',letra);
    th.scope = 'col';
    th.append(el('small',fecha));
    cab.append(th);
    return letra+' · '+fecha;
  });
  guia.setAttribute('aria-valuetext',[rotulo,...nombres].join('. '));
  const encabezado = el('thead'), cuerpo = el('tbody');
  encabezado.append(cab);
  const cambio = n => n == null ? 'Sin precio' : (n>0?'+':'') + usd(n);
  for (const [campo,titulo,formato] of [
    ['aportado','Aportes',usd], ['entradas','Entradas · sats',entero], ['salidas','Salidas · sats',entero],
    ['comisiones','Comisión · sats',entero], ['saldo','Saldo · sats',entero],
    ['precio','1 BTC',monto], ['cambioBTC','Cambio de 1 BTC',cambio],
  ]) {
    const tr = el('tr'), th = el('th',titulo);
    th.scope = 'row';
    tr.append(th);
    const max = Math.max(...par.map(v=>v?.[campo]??0));
    for (const v of par) {
      const td = el('td',v ? formato(v[campo]) : '—');
      if (v && campo !== 'cambioBTC' && campo !== 'precio') {
        const barra = el('i');
        barra.setAttribute('aria-hidden','true');
        barra.style.setProperty('--parte',(max ? 100*v[campo]/max : 0)+'%');
        td.append(barra);
      }
      tr.append(td);
    }
    cuerpo.append(tr);
  }
  tabla.replaceChildren(encabezado,cuerpo);
}
const cuentaDias = r => r.dias.length === 1 ? '1 día' : entero(r.dias.length)+' días';
comparador.addEventListener('toggle',comparar);
for (const campo of [desdeB,hastaB]) campo.addEventListener('change',()=>{ manualB=true; comparar(); });
$('ob-anterior').addEventListener('click',()=>{ manualB=false; comparar(); });
guia.addEventListener('input',pares);

function informe() {
  const r = corte, u = r.ubicacion;
  const precio=lectura.viejo||lectura.errorPrecio?null:lectura.precio;
  pintarCambio($('ob-cuentas'),cierre({...baseInforme,precio,desde:r.desde,hasta:r.hasta}),
    {actual:r.hasta===hoy,total:true,completo:lectura.completo});
  $('ob-totales').replaceChildren(...filas([
    ['Saldo inicial', sats(r.inicial)],
    [`Entradas · ${r.compras} ${r.compras === 1?'compra':'compras'}`, sats(r.entradas)],
    ['Salidas y gastos', sats(r.salidas)],
    ['Saldo final', sats(r.saldo),'ob-saldo'],
    ['Aportes', usd(r.aportado)],
    ['Comisiones de red', lectura.completo ? sats(r.comisiones) : 'Sin datos'],
  ]));
  $('ob-aclaracion').textContent = !lectura.completo?'La custodia y las comisiones necesitan los traslados.':'Las comisiones entre billeteras ya están incluidas en las salidas. El costo base disminuye en proporción a los sats vendidos.';
  const partes = lectura.completo ? [...u.partes, { nombre: 'Exchange', sats: u.exchange }].filter((w) => w.sats > 0) : [];
  $('ob-descargar').disabled=!lectura.completo;
  const reparto = $('ob-reparto');
  reparto.replaceChildren();
  if (!partes.length) reparto.append(el('p',lectura.completo?'Sin saldo en esta fecha.':'Reparto pendiente de los traslados.'));
  for (const w of partes) {
    const fila = el('div'), barra = el('progress');
    barra.max = r.saldo;
    barra.value = w.sats;
    barra.setAttribute('aria-label',w.nombre);
    barra.setAttribute('aria-valuetext',parteCustodia(w.sats,r.saldo,true));
    const cuota = el('span',null,'ob-cuota'), porcentaje = el('b',parteCustodia(w.sats,r.saldo));
    porcentaje.setAttribute('aria-hidden','true');
    cuota.append(barra,porcentaje);
    fila.append(el('span',w.nombre),el('strong',sats(w.sats)),cuota);
    reparto.append(fila);
  }
  if (lectura.completo && r.diferencias.length) {
    const nota = el('aside', null, 'ub-revision');
    nota.append(el('strong','Revisar el reparto al cierre'));
    for (const w of r.diferencias) {
      nota.append(el('p',`${w.nombre} · ${sats(w.neto)} anotados y ${sats(w.mostrado)} en el reparto al ${fechaHablada(r.hasta)}.`));
    }
    reparto.append(nota);
  }
  dibujar(r.dias.length - 1);
}
function dibujar(i) {
  opciones('ob-series','curva',serie);
  graf = curvaObservatorio(corte.dias, serie);
  lienzo.innerHTML = graf.svg;
  cursor.max = String(corte.dias.length - 1);
  cursor.disabled = corte.dias.length === 1;
  $('ob-eje').replaceChildren(...[corte.desde,corte.hasta].map((f) => el('span',fechaCorta(f))));
  consultar(i);
}
function consultar(i) {
  const punto = corte.dias[i];
  if (!punto) return;
  cursor.value = String(i);
  const detalle = serie === 'saldo' ? sats(punto.saldo) :
    serie === 'promedio' ? (punto.promedio == null ? 'Sin saldo' : `${usd(punto.promedio)} / BTC`) : monto(punto.valor);
  let nota;
  if (serie === 'saldo') {
    const cambios = [];
    if (punto.entradas) cambios.push('+'+sats(punto.entradas));
    if (punto.salidas) cambios.push('−'+sats(punto.salidas));
    nota = cambios.join(' · ') || 'Sin cambio de saldo';
  } else nota = serie === 'promedio' ? 'Costo promedio ponderado' : `Costo base · ${usd(punto.base)}`;
  cursor.setAttribute('aria-valuetext', `${fechaHablada(punto.fecha)}, ${detalle}, ${nota}`);
  $('ob-dato').replaceChildren(el('span',fechaLarga(punto.fecha)),el('strong',detalle),el('span',nota));
  const y = graf.y(i);
  lienzo.querySelector('.ob-guia').setAttribute('transform', `translate(${graf.x(i)} 0)`);
  const marca = lienzo.querySelector('.ob-marca');
  marca.setAttribute('visibility', y == null ? 'hidden' : 'visible');
  if (y != null) marca.setAttribute('transform', `translate(0 ${y})`);
}
lienzo.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button) return;
  lienzo.setPointerCapture(e.pointerId);
  puntero(e);
});
function puntero(e) {
  if (!corte || !lienzo.hasPointerCapture(e.pointerId)) return;
  const caja = lienzo.getBoundingClientRect();
  const x = ((e.clientX - caja.left)/caja.width * 400 - 13) / 374;
  consultar(Math.round(Math.max(0,Math.min(1,x)) * (corte.dias.length - 1)));
}
lienzo.addEventListener('pointermove', puntero);
cursor.addEventListener('input', () => consultar(cursor.valueAsNumber));
$('ob-series').addEventListener('click', (e) => {
  if (!e.target.dataset.curva) return;
  serie = e.target.dataset.curva;
  dibujar(cursor.valueAsNumber);
});

const meses = new Intl.DateTimeFormat('es-SV',{ month:'long', year:'numeric', timeZone:'UTC' });
const mesDe = (delta) => sumarMeses(`${mes}-01`,delta).slice(0,7);
const fechasDelValle={
  ramos:'Domingo de Ramos',jueves:'Jueves Santo',viernes:'Viernes Santo',
  gloria:'Sábado de Gloria',pascua:'Pascua',madre:'Día de la Madre',padre:'Día del Padre',
  agosto5:'Fiestas Agostinas',agosto6:'Fiestas Agostinas',antorcha:'La antorcha',
  patria:'Independencia',nino:'Día de la Niñez',difuntos1:'Todos los Santos',
  difuntos2:'Día de los Difuntos',inditos:'Día de los Inditos',nochebuena:'Nochebuena',
  navidad:'Navidad',fin:'Fin de año',anio:'Año Nuevo',reyes:'Día de Reyes',
};
function fiestaDelDia(f){
  const cielo=window.libroCielo;
  const nombre=fechasDelValle[cielo.festivo(f)||cielo.fiestaDelAnio(f)];
  const diciembre=escenaDiciembre(f,19);
  const historia=diciembre?.id==='adviento'?'Adviento · '+diciembre.titulo:
    diciembre?.id==='posada'?'Posada · '+diciembre.titulo:diciembre?.titulo;
  return [nombre,historia,efemeride(f)?.texto].filter(Boolean).join(' · ');
}
function calendario(m, preferida) {
  if (m < corte.desde.slice(0,7) || m > corte.hasta.slice(0,7)) return;
  mes = m;
  const extras=agenda(baseInforme.items,baseInforme.traslados,m);
  const dias=corte.dias.filter(a=>a.fecha.startsWith(m)).map(a=>({
    ...a,...extras.get(a.fecha),fiesta:fiestaDelDia(a.fecha),
  }));
  $('ob-mes').textContent = meses.format(new Date(`${m}-01`));
  $('ob-antes').setAttribute('aria-disabled', String(m === corte.desde.slice(0,7)));
  $('ob-despues').setAttribute('aria-disabled', String(m === corte.hasta.slice(0,7)));
  const recuperarFoco = $('ob-dias').contains(document.activeElement);
  const elegida = dias.find(a=>a.fecha===preferida) || dias.findLast(a=>a.compras||a.ventas||a.traslados) || dias.at(-1);
  const inicio = (new Date(dias[0].fecha).getUTCDay() + 6) % 7;
  $('ob-dias').replaceChildren(...['L','M','X','J','V','S','D'].map(l=>el('span',l)), ...dias.map((a,i) => {
    const b = el('button',String(Number(a.fecha.slice(-2))));
    b.type = 'button';
    if (!i) b.style.gridColumnStart = String(inicio + 1);
    b.dataset.fecha = a.fecha;
    const marcas=el('i');
    marcas.setAttribute('aria-hidden','true');
    for(const [tipo,hay] of [['entra',a.entradas],['sale',a.salidas],['traslado',a.traslados],['etapa',a.etapa],['fiesta',a.fiesta]]){
      if(!hay)continue;
      b.toggleAttribute('data-'+tipo,true);
      marcas.append(el('i',null,'ob-'+tipo));
    }
    b.append(marcas);
    const etiqueta=[fechaHablada(a.fecha),sats(a.entradas)+' de entrada',sats(a.salidas)+' de salida'];
    if(a.retiros)etiqueta.push('retiro a wallet');
    if(a.regreso)etiqueta.push('regreso al exchange');
    if(a.entre)etiqueta.push('traslado entre wallets');
    if(a.etapa)etiqueta.push('etapa de '+sats(a.etapa));
    if(a.fiesta)etiqueta.push(a.fiesta);
    b.setAttribute('aria-label',etiqueta.join(', '));
    b.addEventListener('click', () => jornada(a));
    return b;
  }));
  jornada(elegida);
  if (recuperarFoco) $('ob-dias').querySelector('[aria-pressed=true]').focus();
}
function jornada(a) {
  fechaActiva = a.fecha;
  for (const b of $('ob-dias').querySelectorAll('button')) {
    const activa = fechaActiva === b.dataset.fecha;
    b.setAttribute('aria-pressed',String(activa));
    b.tabIndex = activa ? 0 : -1;
  }
  const panel=$('ob-dia'),cifras=el('dl');
  const lineas=[['Entradas',sats(a.entradas)],['Salidas',sats(a.salidas)]];
  if(a.red)lineas.push(['De ellas, red',sats(a.red)]);
  if(a.retiros)lineas.push(['Retiro a wallet',sats(a.retiros)]);
  if(a.regreso)lineas.push(['Regreso al exchange',sats(a.regreso)]);
  if(a.entre)lineas.push(['Entre wallets',sats(a.entre)]);
  lineas.push(['Saldo al cierre',sats(a.saldo)]);
  cifras.append(...filas(lineas));
  const dia = document.createDocumentFragment();
  dia.append(el('h3',fechaHablada(a.fecha)));
  if(a.etapa)dia.append(el('p','Etapa · '+sats(a.etapa),'ob-hito'));
  if(a.fiesta)dia.append(el('p',a.fiesta,'ob-fiesta-dia'));
  dia.append(cifras);
  if(!lectura.completo)dia.append(el('p','Faltan los traslados de este periodo.'));
  else if(a.traslados)dia.append(el('p','Los traslados cambian la ubicación de los sats.'));
  if(a.extras)dia.append(el('p',a.extras===1?'1 compra extra':a.extras+' compras extra'));
  dia.append(el('p',`${corte.diasActivos} ${corte.diasActivos===1?'día con compra o salida':'días con compras o salidas'} en el periodo.`));
  panel.replaceChildren(dia);
}
$('ob-antes').addEventListener('click', () => calendario(mesDe(-1)));
$('ob-despues').addEventListener('click', () => calendario(mesDe(1)));
$('ob-dias').addEventListener('keydown', (e) => {
  const origen = e.target.dataset.fecha;
  if (!origen || e.altKey || e.metaKey || e.ctrlKey) return;
  const paso = { ArrowLeft:-1, ArrowRight:1, ArrowDown:7, ArrowUp:-7 }[e.key];
  let fecha;
  if (paso) fecha = sumarDias(origen,paso);
  else if (e.key==='Home' || e.key==='End') {
    const columna = (new Date(origen).getUTCDay()+6)%7;
    fecha = sumarDias(origen,(e.key==='Home'?0:6)-columna);
  } else if (e.key==='PageUp' || e.key==='PageDown') {
    fecha = sumarMeses(origen,(e.key==='PageUp'?-1:1)*(e.shiftKey?12:1));
  } else return;
  e.preventDefault();
  // Las flechas mantienen el día de la semana. Los saltos de semana,
  // mes o año se detienen en la primera o la última fecha del informe.
  if (fecha < corte.desde || fecha > corte.hasta) {
    if (paso) return;
    fecha = fecha < corte.desde ? corte.desde : corte.hasta;
  }
  if (origen === fecha && origen === fechaActiva) return;
  if (!fecha.startsWith(mes)) return calendario(fecha.slice(0,7),fecha);
  const b = $('ob-dias').querySelector(`[data-fecha="${fecha}"]`);
  b.click();
  b.focus();
});

function borrarErrorPlan() {
  for (const campo of plan.querySelectorAll('[aria-invalid]')) {
    campo.removeAttribute('aria-invalid');
    campo.removeAttribute('aria-describedby');
  }
}
function simular() {
  const caja = $('ob-prueba'), aporte = $('ob-monto'), tasa = $('ob-tasa');
  const r = simularDca({ desde: corte.desde, hasta: corte.hasta, monto: aporte.valueAsNumber,
    comision: tasa.valueAsNumber, cada: $('ob-frecuencia').value,
    historico: lectura.historico, hoyUTC: lectura.hoyUTC });
  caja.replaceChildren();
  borrarErrorPlan();
  if (!r) {
    for (const [campo, texto] of [
      [aporte,'Usa de $0.01 a $1,000,000 por aporte, con un máximo de dos decimales.'],
      [tasa,'Usa una comisión desde 0 % e inferior al 100 %, con un máximo de dos decimales.'],
    ]) {
      if (campo.validity.valid) continue;
      const mensaje = el('p',texto,'ob-fallo');
      mensaje.id = campo.id+'-error';
      campo.setAttribute('aria-invalid','true');
      campo.setAttribute('aria-describedby',mensaje.id);
      caja.append(mensaje);
    }
    if (!caja.firstChild) caja.append(el('p','El resultado supera el límite de cálculo. Prueba un aporte menor.','ob-fallo'));
    return;
  }
  if (!r.puntos.length) {
    caja.append(el('p','No hay cierres disponibles para estas fechas de compra. Prueba un periodo anterior o más amplio.'));
    return;
  }
  const resumen = el('div',null,'ob-resultado');
  const n = r.puntos.length, cantidad = n + r.faltantes.length;
  resumen.append(el('span', `${n} de ${cantidad} aportes simulados`),el('strong',sats(r.sats)));
  let i = 0, saldo = 0;
  const serie = corte.dias.map(({ fecha }) => {
    if (r.puntos[i]?.fecha === fecha) saldo = r.puntos[i++].saldo;
    return { fecha, saldo };
  });
  const dibujo = el('div');
  dibujo.setAttribute('aria-hidden','true');
  dibujo.innerHTML = curvaObservatorio(serie,'saldo','ob-sim',r.inicial).svg;
  resumen.append(dibujo);
  if (r.inicial != null) {
    const referencia = el('div',null,'ob-unica');
    referencia.append(el('span','Una compra al inicio'),el('strong',sats(r.inicial)));
    const diferencia = r.sats-r.inicial;
    const compara = diferencia === 0 ? 'Misma cantidad en ambos casos' :
      `${sats(Math.abs(diferencia))} ${diferencia>0?'más':'menos'} con aportes periódicos`;
    resumen.append(referencia,el('div',compara,'ob-diferencia'));
  } else {
    const sinPrecio = r.faltantes[0] === corte.desde;
    resumen.append(el('div',sinPrecio ? 'Sin cierre inicial para comparar.' : 'Compra inicial fuera de rango.','ob-diferencia'));
  }
  const cifras = el('dl');
  cifras.append(...filas([['Total aportado',usd(r.pagado)],['Comisión incluida',usd(r.comisiones)],
    ['Costo medio por BTC',r.promedio == null ? 'Sin sats' : usd(r.promedio)],['Valor al cierre',monto(r.valor)]]));
  caja.append(resumen,cifras);
  if (r.faltantes.length) {
    const omitidas = el('details');
    omitidas.append(el('summary', `Fechas omitidas sin cierre (${r.faltantes.length})`), el('p',r.faltantes.map(fechaLarga).join(' · ')));
    caja.append(omitidas);
  }
  caja.append(el('p','Se usa el cierre diario UTC y se redondea hacia abajo a sats enteros. Ambos casos emplean el mismo total y la misma comisión. Se omiten las fechas sin cierre.','ob-metodo'));
}
plan.addEventListener('input', () => { if (corte) simular(); });
plan.addEventListener('submit', (e) => e.preventDefault());
function fuentes() {
  const red = S.red;
  const fuera = navigator.onLine === false || lectura.errorPrecio;
  const precios = fuera ? 'Sin conexión' : lectura.viejo ? 'Cotización sin actualizar' : 'Cotización del informe';
  $('ob-fuente').textContent = `${precios} · ${lectura.precio ? `${usd(lectura.precio)} por BTC · ${lectura.fuente} · ${haceCuanto(lectura.precioTs)}` : 'Sin precio disponible'}`;
  const ultimo = lectura.historico.findLast(([fecha]) => fecha < lectura.hoyUTC)?.[0];
  const estado = lectura.histError ? 'Sin conexión al histórico' : lectura.histEstado === 'cargando' ? 'Cargando cierres' :
    lectura.histPendiente ? 'Histórico parcial' : 'Histórico';
  $('ob-historico').textContent = `${estado} · ${ultimo ? `cierres diarios UTC hasta el ${fechaLarga(ultimo)}. El servidor consulta Coinbase y usa Kraken como respaldo.` : 'Sin cierres disponibles.'}`;
  const textos = [];
  if (red?.configurado) {
    textos.push(red.estado === 'sin-conexion' ? 'Nodo sin conexión' : red.estado === 'cargando' ? 'Actualizando nodo' : 'Nodo del libro');
    if (red.bloque) textos.push(`bloque ${entero(red.bloque.altura)}`);
    if (red.edad != null) textos.push(haceRato(red.edad + Math.max(0,Date.now() - (S.redRecibida || Date.now())) / 1000));
    if (red.cola) textos.push(`${entero(red.cola.total)} ${red.cola.total === 1 ? 'bloque en cola' : 'bloques en cola'}`);
    if (red.comisiones) textos.push(`${textoComision(red.comisiones.hora)} sat/vB para 1 h`);
    if (red.halving) textos.push(`halving en el bloque ${entero(red.halving.altura)}`);
  }
  $('ob-nodo').textContent = textos.join(' · ');
  $('ob-nodo').hidden = !textos.length;
  $('ob-red').hidden = $('red').hidden;
  $('ob-refrescar').hidden = lectura.historico === S.historico && lectura.precioTs === S.precioTs &&
    lectura.cargado === S.cargado && lectura.errorCarga === S.errorCarga && lectura.errorPrecio === S.errorPrecio && lectura.histError === S.histError;
}
$('ob-refrescar').addEventListener('click', () => {
  actualizar();
  $('ob-menu').querySelector('[aria-pressed="true"]').focus();
  hoja.scrollTop = 0;
});
$('ob-red').addEventListener('click', () => {
  if ($('red').hidden) { fuentes(); return; }
  d.close();
  abrirPuerta('red', true, true);
});
function descargar(csv,nombre) {
  const archivo = new Blob([csv], { type:'text/csv;charset=utf-8' });
  const a = el('a');
  a.href = URL.createObjectURL(archivo);
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
$('ob-descargar').addEventListener('click', () => {
  if (corte) descargar(csvInforme(corte.dias),`informe-${corte.desde}-${corte.hasta}.csv`);
});
$('ob-csv-pares').addEventListener('click', () => {
  if (corteB && corte) descargar(csvComparacion(corte,corteB),`comparacion-${corte.desde}-${corteB.desde}.csv`);
});

export function abrir(seleccion) {
  if (d.open) return;
  hoy = hoyISO();
  inicio.max = fin.max = desdeB.max = hastaB.max = hoy;
  serie = 'saldo';
  const intervalo=typeof seleccion==='string'&&limitesMes(seleccion,hoy);
  if(intervalo){
    seccion='actividad';
    inicio.value=intervalo.desde<inicio.min?inicio.min:intervalo.desde;
    fin.value=intervalo.hasta;
    rango('elegir');
  }else{
    seccion='informe';
    rango('12');
  }
  d.showModal();
  hoja.scrollTop = 0;
  // La vista se abre con un corte del libro. La hora de las fuentes
  // puede cambiar sin mover la guía mientras se está leyendo.
  muestra = setInterval(fuentes,30000);
}
$('ob-cerrar').addEventListener('click',() => d.close());
d.addEventListener('close', () => {
  clearInterval(muestra);
  alIrse(d, vaciar);
});
function vaciar() {
  plan.reset();
  borrarErrorPlan();
  comparador.open = manualB = false;
  desdeB.value = hastaB.value = $('ob-fecha-a').textContent = '';
  corte = lectura = graf = corteB = baseInforme = fechaActiva = null;
  comparar();
  for (const id of ['ob-prueba','ob-curva','ob-dias','ob-reparto','ob-dato','ob-dia','ob-totales','ob-cuentas']) $(id).replaceChildren();
}
$('ob-menu').addEventListener('click', (e) => {
  if (!e.target.dataset.ob) return;
  seccion = e.target.dataset.ob;
  actualizar();
  hoja.scrollTop = 0;
});
$('ob-rangos').addEventListener('click', (e) => {
  if (e.target.dataset.plazo) rango(e.target.dataset.plazo);
});
for (const campo of [inicio,fin]) campo.addEventListener('change', () => rango('elegir'));
window.addEventListener('offline', () => { if (d.open) fuentes(); });
window.addEventListener('online', () => { if (d.open) fuentes(); });
