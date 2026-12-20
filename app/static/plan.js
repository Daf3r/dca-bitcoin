// Plan personal. El formulario conserva la revisión con la que se abrió.
// Una nueva cotización o el regreso de otra pestaña no pisan un borrador.
import {$,R,S,api,esAdmin} from './estado.js';
import {enPausa,fechaLarga,hoyISO,sumarDias,tituloMes,usd} from './lib.js';
import {presupuesto,propuesta} from './cuentas.js';
import {pintarToca} from './cadencia.js';
import {pintarInsignia} from './insignia.js';
import {pose} from './arte-osos-poses.js';
import {pintarCaida,pintarComienzo} from './reportes.js';

const editor=$('bp-editor'),boton=$('bp-abrir'),pausa=$('bp-pausar');
const semanal=$('bp-semanal'),extras=$('bp-extras'),dia=$('bp-dia');
const desde=$('bp-desde'),hasta=$('bp-hasta'),prevision=$('bp-prevision');
const moneda=n=>usd(n/100);
const nombreDia = n => [...dia.options].find(op => Number(op.value) === n).textContent;
let revision='',mes='',ocupado=false;
const actual=()=>hoyISO().slice(0,7);
const editable=()=>esAdmin()&&document.body.dataset.mant!=='1';

// La agenda usa las mismas fechas que el cálculo del presupuesto. Una casa
// encendida representa una fecha prevista, nunca una compra realizada.
const agenda = $('bp-agenda'), sello = $('bp-sello');
function dibujarSello(descanso) {
  const gesto = descanso ? 'duerme' : 'lee';
  if (sello.dataset.pose === gesto) return;
  sello.dataset.pose = gesto;
  sello.innerHTML = `<svg viewBox="0 0 104 94" class="oso-ilu" focusable="false" aria-hidden="true">
    <path fill="${descanso ? '#434175' : '#186260'}" d="M6 80V47a46 42 0 0 1 92 0V80Q52 100 6 80"/>
    <path stroke="#ffc87e" stroke-width="2.5" fill="none" d="M1 80V47a51 46 0 0 1 102 0v33"/>
    <path fill="#fdeabc" d="m15 29 2 5 4 1-4 2-2 5-2-5-4-2 4-1zm70-6 2 4 4 2-4 1-2 5-2-5-4-1 4-2z"/>
    <path fill="#8fb197" d="m5 55 10 6 14-13 24 18 22-20 21 14v18H5Z"/>
    <path fill="#f6b867" d="M3 73h98v9H3Z"/><path fill="#854348" d="M8 82h88v5H8Z"/>
    <g transform="translate(8 -1)">${pose(gesto,{tam:89,plantar:false})}</g>
    <path d="M5 70h16v14H5zm78 4h15v10H83Z" fill="#ce6b30"/>
    <path d="M4 69h18v4H4zm0 7h18v3H4zm78-3h17v4H82zm0 6h17v3H82z" fill="#ffdc81"/>
  </svg>`;
}

const sierra = `<svg viewBox="0 0 380 104" preserveAspectRatio="none" aria-hidden="true" focusable="false">
  <path fill="#ffefc5" d="M8 22h67q-4-8-13-6-7-17-20-3-10-7-18 3-8-3-16 6M216 30h62q-5-9-16-7-11-20-20-5-12-2-15 6l-11 6"/>
  <path fill="#796d8b" d="M0 73V53l34-24 43 16 31-16 22 6 32-29 44 36 20-10 29 11 40-26 37 17 22-8 26 12v39Z"/>
  <path fill="#514971" d="M162 6l8 33 37 14 17-18-18 7zm133 11 14 28 24-11z"/>
  <path fill="#fff1d9" d="m140 26 22-20 26 21-19-8-1 5-7-9-7 8-4-3zm137 3 18-12 18 9-13-2-4 5-6-6z"/>
  <path fill="#246264" d="M0 44q119 23 202 9t178-15v66H0Z"/>
  <path fill="#133f47" d="M0 65 9 40l3 12 9-20 10 28 9-10 16 20 82-8 8-26 4 11 6-14 11 28 71 4 7-29 4 9 5-13 9 28 87-4 8-17 5 8 10-22 7 23v56H0Z"/>
  <path fill="#387675" d="M0 86q91-20 186-8t194-7v33H0Z"/>
  <path fill="#ffd197" d="M0 99q55-12 161-6t219-6v6q-89 14-208 6T0 103Z"/>
</svg>`;

function casaDelDia(fecha, omitida, i) {
  const [teja, sombra] = omitida ? ['#657395','#3d456d'] :
    [['#d4522f','#9c403c'],['#238883','#11606b'],['#bc5534','#8b3a4b']][i%3];
  return `<li${omitida?' class="bp-luna"':''}>
    <svg viewBox="0 0 80 84" aria-hidden="true" focusable="false">
      <ellipse cx="40" cy="79" rx="38" ry="5" fill="#052d38" opacity=".44"/>
      <path fill="#583440" d="M10 47L40 23 70 47V79H10ZM54 19h10v22H54Z"/>
      <path fill="${omitida?'#cfd6ed':'#ffedba'}" d="M14 46L40 27 66 46V75H14Z"/>
      <path fill="${sombra}" d="M2 46 40 18 78 46V53L40 29 2 53Z"/>
      <path fill="${teja}" d="M0 42 40 13 80 42 77 47 40 23 3 47Z"/>
      <path stroke="#ffdf98" stroke-width="3" fill="none" d="M2 42 40 14 78 42M51 19h16"/>
      ${omitida ? '<path fill="#3d456d" d="M47 42a9 9 0 1 1-11-11q-1 11 11 11"/>' :
        '<path fill="#734335" d="m40 29 9 9-9 9-9-9z"/><path fill="#ffb134" d="m40 32 6 6-6 6-6-6z"/><circle class="bp-luz" cx="40" cy="38" r="3.5" fill="#fff4be"/>'}
    </svg>
    <time datetime="${fecha}"><span aria-hidden="true">${Number(fecha.slice(-2))}</span><span class="sr">${fechaLarga(fecha)}${omitida?', en pausa':''}</span></time>
  </li>`;
}

function dibujarAgenda(datos) {
  const fechas = [...datos.fechas,...datos.omitidas].sort();
  const clave = fechas.join('/') + ':' + datos.omitidas.join('/');
  agenda.hidden = false;
  if (agenda.dataset.serie === clave) return;
  agenda.dataset.serie = clave;
  const n = datos.omitidas.length;
  const diaPlan = new Date(fechas[0]).getUTCDay();
  const semana = nombreDia(diaPlan);
  $('bp-cuando').textContent = 'Plan · ' + semana + (n ? ' · ' + n + ' en pausa' : '');
  $('bp-pueblo').innerHTML = sierra + '<ol role="list" aria-labelledby="bp-cuando">' +
    fechas.map((f,i) => casaDelDia(f,datos.omitidas.includes(f),i)).join('') + '</ol>';
}

function semana(p,datos){
  const n=datos.fechas.length;
  return n+' × '+moneda(p.semanal)+(p.extras?' + '+moneda(p.extras)+' en extras':'');
}

export function pintarPlan(periodo){
  mes=periodo;
  const caja=$('bp-plan');
  caja.hidden=!editable()||periodo!==actual();
  if(caja.hidden)return;
  const p=S.plan?.plan;
  boton.textContent=!editor.hidden?'Cerrar':p?'Ajustar':'Planificar';
  $('bp-avance').hidden=!p||!editor.hidden;
  $('bp-total').textContent='';
  if (!editor.hidden) {
    if (!$('bm-hoja').hidden && !ocupado) prever();
    return;
  }
  if (!$('bm-hoja').hidden) dibujarSello(enPausa(p,hoyISO()));
  if(!p){
    agenda.hidden=true;
    $('bp-saldo').textContent=$('bp-dias').textContent=$('bp-pausa').textContent='';
    return;
  }
  const datos=presupuesto(p,R.items,mes);
  $('bp-total').textContent=moneda(datos.mes);
  $('bp-dias').textContent=semana(p,datos);
  if (!$('bm-hoja').hidden) dibujarAgenda(datos);
  const barra=$('bp-barra');
  barra.max=datos.mes||1;
  barra.value=Math.min(datos.anotado,datos.mes);
  barra.hidden=!datos.mes;
  barra.toggleAttribute('data-exceso',datos.disponible<0);
  barra.setAttribute('aria-valuetext',moneda(datos.anotado)+' de '+moneda(datos.mes));
  const resto=datos.disponible<0?'en exceso':'disponibles';
  const partes = [[datos.anotado, 'anotados'], [Math.abs(datos.disponible), resto]];
  $('bp-saldo').replaceChildren(...partes.map(([cantidad, texto]) => {
    const lado = document.createElement('span'), cifra = document.createElement('b');
    cifra.textContent = moneda(cantidad);
    lado.append(cifra, ' ' + texto);
    return lado;
  }));
  const hoy=hoyISO();
  $('bp-pausa').textContent=!p.pausa||p.pausa.hasta<hoy?'':
    (enPausa(p,hoy)?'En pausa':'Pausa desde el '+fechaLarga(p.pausa.desde))+' hasta el '+fechaLarga(p.pausa.hasta)+'.';
}

export function actualizarPlan(nuevo){
  S.plan=nuevo;
  pintarPlan(mes);
  if(S.cargado){
    pintarToca();
    pintarCaida();
    pintarInsignia();
    pintarComienzo();
  }
}

function mostrarPausa(){
  $('bp-fechas').hidden=!pausa.checked;
  desde.required=hasta.required=pausa.checked;
  desde.disabled=hasta.disabled=!pausa.checked;
  hasta.min=pausa.checked&&desde.value?desde.value:desde.min;
  $('bp-ayuda').textContent=pausa.checked?
    'Los días en pausa quedan fuera del plan y de los avisos. La racha sigue las compras reales.':
    'Plan privado y mensual. No mueve dinero ni modifica la racha.';
}

function leer(){
  if(![semanal,extras,dia,desde,hasta].every(c=>c.validity.valid))return null;
  return {semanal:Math.round(semanal.valueAsNumber*100),extras:extras.value?Math.round(extras.valueAsNumber*100):0,
    dia:Number(dia.value),pausa:pausa.checked?{desde:desde.value,hasta:hasta.value}:null};
}
function prever(){
  mostrarPausa();
  const p=leer();
  if (!comparacion.hidden) {
    if (p) resumenPlan($('bp-borrador'), p);
    else $('bp-borrador').textContent = 'Revisa los campos';
  }
  if(!p){prevision.textContent='';agenda.hidden=true;return;}
  const mesVista=actual(),datos=presupuesto(p,R.items,mesVista);
  dibujarSello(enPausa(p,hoyISO()));
  dibujarAgenda(datos);
  prevision.textContent=tituloMes(mesVista)+' · '+semana(p,datos)+' = '+moneda(datos.mes);
}

const comparacion = $('bp-revision'), reintentar = $('bp-reintentar'), pregunta = $('bp-pregunta');
let vista = '';

function enfocar(control, centro = false) {
  // Una respuesta puede llegar con el mes plegado o en otra pestaña del libro.
  if (!control.getClientRects().length || (document.activeElement !== document.body &&
      !editor.contains(document.activeElement) && document.activeElement !== boton)) return;
  control.focus({preventScroll:true});
  const alto = control.getBoundingClientRect().height;
  control.scrollIntoView({block:centro ? alto > innerHeight - 230 ? 'start' : 'center' : 'nearest'});
}

function resumenPlan(celda, plan) {
  if (!plan) {
    celda.textContent = 'Sin presupuesto';
    return;
  }
  const cifra = document.createElement('b');
  cifra.textContent = moneda(plan.semanal) + ' · ' + nombreDia(plan.dia);
  const extra = plan.extras ? moneda(plan.extras) + ' en extras' : 'Sin extras';
  const fechas = plan.pausa ?
    'Pausa del ' + fechaLarga(plan.pausa.desde) + ' al ' + fechaLarga(plan.pausa.hasta) : 'Sin pausa';
  celda.replaceChildren(cifra, extra, document.createElement('br'), fechas);
}

function acciones() {
  const confirmar = !pregunta.hidden;
  const revisar = !comparacion.hidden || !reintentar.hidden;
  $('bp-cancelar').hidden = confirmar;
  $('bp-cancelar').textContent = revisar ? 'Salir sin guardar' : 'Cancelar';
  $('bp-guardar').hidden = confirmar || revisar;
  $('bp-borrar').hidden = confirmar || revisar || !S.plan?.plan;
}

function limpiarRevision() {
  pregunta.hidden = comparacion.hidden = reintentar.hidden = $('bp-error').hidden = true;
  $('bp-guardado').textContent = $('bp-borrador').textContent = '';
  vista = '';
  acciones();
}

function cerrar(aviso=''){
  limpiarRevision();
  editor.hidden=true;
  editor.reset();
  boton.setAttribute('aria-expanded','false');
  $('bp-dias').after(agenda);
  prevision.textContent='';
  pintarPlan(mes);
  enfocar(boton);
  $('bp-aviso').textContent=aviso;
}

function abrir(){
  if(!editable()||ocupado)return;
  const p=S.plan?.plan||propuesta(R.items);
  revision=S.plan?.revision??'';
  semanal.value=p.semanal==null?'':(p.semanal/100).toFixed(2);
  extras.value=p.extras?(p.extras/100).toFixed(2):'';
  dia.value=String(p.dia);
  pausa.checked=!!p.pausa;
  desde.value=p.pausa?.desde??hoyISO();
  hasta.value=p.pausa?.hasta??sumarDias(hoyISO(),6);
  limpiarRevision();
  $('bp-aviso').textContent='';
  prevision.before(agenda);
  $('bp-avance').hidden=true;
  $('bp-total').textContent='';
  editor.hidden=false;
  boton.setAttribute('aria-expanded','true');
  boton.textContent='Cerrar';
  prever();
  semanal.focus({preventScroll:true});
  semanal.scrollIntoView({block:'nearest'});
}
function bloquear(si){
  ocupado=si;
  editor.setAttribute('aria-busy',String(si));
  for(const c of editor.elements)c.disabled=si;
  boton.disabled=si;
  if(!si)mostrarPausa();
}
function mostrarRevision() {
  vista = S.plan?.revision ?? '';
  pregunta.hidden = reintentar.hidden = $('bp-error').hidden = true;
  comparacion.hidden = false;
  $('bp-cargar').textContent = S.plan?.plan ? 'Usar el guardado' : 'Dejarlo sin plan';
  resumenPlan($('bp-guardado'), S.plan?.plan);
  acciones();
  prever();
  enfocar(comparacion, true);
}

function fallo(mensaje) {
  $('bp-error').textContent = mensaje;
  $('bp-error').hidden = false;
}

// El GET confirma la cuenta y recupera también el número de revisión de un
// plan eliminado. Ninguna lectura repite la escritura ni reemplaza el borrador.
async function contrastar() {
  const anterior = S.plan?.revision;
  bloquear(true);
  try {
    const yo = await api('/api/yo');
    if (yo.usuario !== S.usuario || yo.rol !== S.rol || yo.mantenimiento) {
      location.reload();
      return;
    }
    if (S.plan?.revision === anterior) actualizarPlan(yo.plan ?? null);
    bloquear(false);
    mostrarRevision();
  } catch (err) {
    bloquear(false);
    comparacion.hidden = pregunta.hidden = true;
    reintentar.hidden = false;
    acciones();
    fallo('El plan cambió. ' + err.message);
    enfocar(reintentar, true);
  }
}

async function guardar(borrar, base = revision) {
  if (!editable() || ocupado || editor.hidden) return;
  const plan = borrar ? null : leer();
  if (!borrar && !plan) {
    editor.reportValidity();
    return;
  }
  $('bp-error').hidden = true;
  bloquear(true);
  try {
    const resultado = await api('/api/plan',{metodo:'PUT',cuerpo:{revision:base, plan}});
    actualizarPlan(resultado);
    bloquear(false);
    cerrar(borrar ? 'Presupuesto eliminado.' : 'Presupuesto guardado.');
  } catch (err) {
    if (err.status === 409) return contrastar();
    bloquear(false);
    fallo(err.message);
    enfocar(borrar ? $('bp-conservar') : comparacion.hidden ? $('bp-guardar') : $('bp-sustituir'), true);
  }
}

reintentar.addEventListener('click', () => {
  if (!ocupado && !reintentar.hidden) contrastar();
});
$('bp-cargar').addEventListener('click', () => {
  if (ocupado || comparacion.hidden) return;
  if (vista !== (S.plan?.revision ?? '')) return mostrarRevision();
  if (S.plan?.plan) abrir();
  else cerrar('Continúas sin presupuesto.');
});
$('bp-sustituir').addEventListener('click', () => {
  if (ocupado || comparacion.hidden) return;
  if (vista !== (S.plan?.revision ?? '')) return mostrarRevision();
  guardar(false, vista);
});
boton.addEventListener('click',()=>{if(editor.hidden)abrir();else cerrar();});
editor.addEventListener('input',prever);
editor.addEventListener('submit', e => {
  e.preventDefault();
  if (ocupado) return;
  // Intro en un campo nunca acepta una sustitución ni confirma un borrado.
  if (!pregunta.hidden) return enfocar($('bp-conservar'));
  if (!reintentar.hidden) return enfocar(reintentar);
  if (!comparacion.hidden) return enfocar(comparacion, true);
  guardar(false);
});
editor.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!ocupado){e.stopPropagation();cerrar();}
});
$('bp-cancelar').addEventListener('click',()=>cerrar());
$('bp-borrar').addEventListener('click', () => {
  pregunta.hidden = false;
  $('bp-error').hidden = true;
  acciones();
  enfocar($('bp-conservar'));
});
$('bp-conservar').addEventListener('click', () => {
  pregunta.hidden = $('bp-error').hidden = true;
  acciones();
  enfocar($('bp-borrar'));
});
$('bp-confirmar').addEventListener('click', () => {
  if (!pregunta.hidden) guardar(true);
});
