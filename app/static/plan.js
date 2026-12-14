// Plan personal. El formulario conserva la revisión con la que se abrió.
// Una nueva cotización o el regreso de otra pestaña no pisan un borrador.
import {$,R,S,api,esAdmin} from './estado.js';
import {enPausa,fechaLarga,hoyISO,sumarDias,tituloMes,usd} from './lib.js';
import {presupuesto,propuesta} from './cuentas.js';
import {pintarToca} from './cadencia.js';
import {pintarInsignia} from './insignia.js';
import {pintarCaida,pintarComienzo} from './reportes.js';

const editor=$('bp-editor'),boton=$('bp-abrir'),pausa=$('bp-pausar');
const semanal=$('bp-semanal'),extras=$('bp-extras'),dia=$('bp-dia');
const desde=$('bp-desde'),hasta=$('bp-hasta'),prevision=$('bp-prevision');
const moneda=n=>usd(n/100);
let revision='',mes='',ocupado=false;
const actual=()=>hoyISO().slice(0,7);
const editable=()=>esAdmin()&&document.body.dataset.mant!=='1';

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
  $('bp-avance').hidden=!p;
  $('bp-total').textContent='';
  if(!p){
    $('bp-saldo').textContent=$('bp-dias').textContent=$('bp-pausa').textContent='';
    return;
  }
  const datos=presupuesto(p,R.items,mes);
  $('bp-total').textContent=moneda(datos.mes);
  $('bp-dias').textContent=semana(p,datos);
  const barra=$('bp-barra');
  barra.max=datos.mes||1;
  barra.value=Math.min(datos.anotado,datos.mes);
  barra.hidden=!datos.mes;
  barra.setAttribute('aria-valuetext',moneda(datos.anotado)+' de '+moneda(datos.mes));
  const resto=datos.disponible<0?'en exceso':'disponibles';
  $('bp-saldo').textContent=moneda(datos.anotado)+' anotados · '+moneda(Math.abs(datos.disponible))+' '+resto;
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
    'Se omiten los días del plan en ese intervalo y se silencian los recordatorios de compra. La racha sigue las compras reales.':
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
  if(!p){prevision.textContent='';return;}
  const mesVista=actual(),datos=presupuesto(p,R.items,mesVista);
  prevision.textContent=tituloMes(mesVista)+' · '+semana(p,datos)+' = '+moneda(datos.mes);
}

function cerrar(aviso=''){
  editor.hidden=true;
  editor.reset();
  boton.setAttribute('aria-expanded','false');
  boton.textContent=S.plan?.plan?'Ajustar':'Planificar';
  boton.focus({preventScroll:true});
  boton.scrollIntoView({block:'nearest'});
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
  $('bp-pregunta').hidden=$('bp-cargar').hidden=$('bp-error').hidden=true;
  $('bp-borrar').hidden=!S.plan?.plan;
  $('bp-aviso').textContent='';
  editor.hidden=false;
  boton.setAttribute('aria-expanded','true');
  boton.textContent='Cerrar';
  prever();
  semanal.focus({preventScroll:true});
  editor.scrollIntoView({block:'nearest'});
}
function bloquear(si){
  ocupado=si;
  editor.setAttribute('aria-busy',String(si));
  for(const c of editor.elements)c.disabled=si;
  boton.disabled=si;
  if(!si)mostrarPausa();
}
async function guardar(borrar){
  if(!editable()||ocupado)return;
  const plan=borrar?null:leer();
  if(!borrar&&!plan){editor.reportValidity();return;}
  $('bp-error').hidden=true;
  bloquear(true);
  try{
    const resultado=await api('/api/plan',{metodo:'PUT',cuerpo:{revision,plan}});
    actualizarPlan(resultado);
    bloquear(false);
    cerrar(borrar?'Presupuesto eliminado.':'Presupuesto guardado.');
  }catch(err){
    bloquear(false);
    $('bp-error').textContent=err.message;
    $('bp-error').hidden=false;
    $('bp-cargar').hidden=err.status!==409;
    $('bp-error').scrollIntoView({block:'center'});
    if(err.status===409)$('bp-cargar').focus();
  }
}
$('bp-cargar').addEventListener('click',async()=>{
  if(ocupado)return;
  bloquear(true);
  try{
    const yo=await api('/api/yo');
    if(yo.usuario!==S.usuario||yo.rol!==S.rol||yo.mantenimiento){location.reload();return;}
    actualizarPlan(yo.plan??null);
    bloquear(false);
    abrir();
  }catch(err){
    bloquear(false);
    $('bp-error').textContent=err.message;
    $('bp-cargar').focus();
  }
});
boton.addEventListener('click',()=>{if(editor.hidden)abrir();else cerrar();});
editor.addEventListener('input',prever);
editor.addEventListener('submit',e=>{e.preventDefault();guardar(false);});
editor.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!ocupado){e.stopPropagation();cerrar();}
});
$('bp-cancelar').addEventListener('click',()=>cerrar());
$('bp-borrar').addEventListener('click',()=>{
  $('bp-borrar').hidden=true;
  $('bp-pregunta').hidden=false;
  $('bp-conservar').focus();
});
$('bp-conservar').addEventListener('click',()=>{
  $('bp-borrar').hidden=false;
  $('bp-pregunta').hidden=true;
  $('bp-borrar').focus();
});
$('bp-confirmar').addEventListener('click',()=>guardar(true));
