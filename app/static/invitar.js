// 265 · El pase solo vive en este panel. La referencia que queda en
// el servidor permite anular sin tener que recuperar la dirección.
import { $, api } from './estado.js';
import { copiarTexto } from './copiar.js';
import { postalDelValle } from './postal-valle.js';

const panel=$('dc-invitar'), cuenta=$('d-cuenta'), ruta='/api/valle/invitacion';
const fecha=new Intl.DateTimeFormat('es-SV',{timeZone:'America/El_Salvador',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const aviso=t=>{ $('pv-estado').textContent=t; };
const abierta=()=>cuenta.open && !panel.hidden;
let turno=0, enlace='', referencia='', caduca=0, vencimiento=0;

function limpiar() {
  clearTimeout(vencimiento);
  enlace='';
  referencia='';
  caduca=0;
  $('pv-url').value='';
  $('pv-manual').hidden=true;
  $('pv-entrega').hidden=true;
  $('pv-activa').hidden=true;
  $('pv-libre').hidden=true;
  $('pv-revisar').hidden=true;
  $('pv-pregunta').hidden=true;
  $('pv-acciones').hidden=false;
  $('pv-hasta').textContent='';
  $('pv-hasta').removeAttribute('datetime');
  delete panel.dataset.vigente;
}
export function guardarInvitacion() {
  if (!referencia && !$('pv-postal').hasChildNodes()) return;
  turno++;
  limpiar();
  ocupado(false);
  aviso('');
  $('pv-postal').replaceChildren();
}
cuenta.addEventListener('close',()=>{if (!cuenta.open) guardarInvitacion()});
window.addEventListener('pagehide',guardarInvitacion);
window.addEventListener('pageshow',e=>{ if (e.persisted && abierta()) abrirInvitacion(); });

// Al volver de Mensajes, conserva el enlace recién creado si sigue
// disponible. Una anulación en otro aparato sí lo retira de esta pantalla.
document.addEventListener('visibilitychange',async()=>{
  if (document.hidden || !abierta() || !referencia || panel.hasAttribute('aria-busy')) return;
  const n=turno;
  try {
    const r=await api(ruta);
    if(n!==turno || !abierta() || r.activa?.id===referencia) return;
    turno++;
    presentar(r);
    aviso('La invitación cambió en otra pantalla.');
    enfocar(r.activa?'pv-anular':'pv-crear');
  } catch { /* El plazo local sigue activo si no hay red. */ }
});

function ocupado(si) {
  if (si) panel.setAttribute('aria-busy','true');
  else panel.removeAttribute('aria-busy');
  for(const b of panel.querySelectorAll('button')) b.disabled=si;
}
function enfocar(id) {
  if(abierta()) $(id).focus({preventScroll:false});
}
function presentar(r) {
  const anterior=r.activa?.id===referencia?enlace:'';
  limpiar();
  if (!r.activa) {
    $('pv-libre').hidden=false;
    return;
  }
  const {id,caduca:fin}=r.activa;
  referencia=id;
  enlace=r.pase?`${location.origin}/visita#${r.pase}`:anterior;
  panel.dataset.vigente='';
  $('pv-activa').hidden=false;
  $('pv-entrega').hidden=!enlace;
  $('pv-perdido').hidden=!!enlace;
  $('pv-enviar').hidden=typeof navigator.share!=='function';
  const hora=new Date(fin*1000);
  $('pv-hasta').textContent='Hasta el '+fecha.format(hora);
  $('pv-hasta').dateTime=hora.toISOString();
  const ms=Math.max(1,fin-r.ahora)*1000;
  caduca=Date.now()+ms;
  vencimiento=setTimeout(()=>{if (abierta() && id===referencia) revisar('El enlace venció.');},ms);
}
async function solicitar(metodo,texto) {
  if(panel.hasAttribute('aria-busy') || !abierta()) return;
  const n=++turno;
  const destino=metodo==='DELETE'?ruta+'/'+referencia:ruta;
  const foco=document.activeElement;
  ocupado(true);
  aviso(metodo==='POST'?'Creando el enlace…':metodo==='DELETE'?'Anulando…':'Comprobando…');
  try {
    const r=await api(destino,{metodo});
    if (n!==turno || !abierta()) return;
    presentar(r);
    aviso(texto);
    ocupado(false);
    if (metodo==='POST') enfocar('pv-copiar');
    else if (metodo==='DELETE' || panel.contains(foco)) enfocar(r.activa?enlace?'pv-copiar':'pv-anular':'pv-crear');
  } catch(e) {
    if (n!==turno || !abierta()) return;
    ocupado(false);
    if (e.status===409 || e.status===404 && metodo==='DELETE') {
      await revisar('La invitación cambió en otra pantalla.');
      return;
    }
    limpiar();
    aviso(e.status===503?'El servidor está en mantenimiento. Vuelve a comprobarlo más tarde.'
      :'No se pudo confirmar el estado del enlace. Vuelve a comprobarlo.');
    $('pv-revisar').hidden=false;
    if(metodo!=='GET'||panel.contains(foco)) enfocar('pv-revisar');
  }
}
function revisar(texto='') { return solicitar('GET',texto); }
export function abrirInvitacion() {
  if(!abierta()) return;
  $('pv-postal').innerHTML=postalDelValle('sobre');
  revisar();
}
$('pv-crear').addEventListener('click',()=>solicitar('POST',''));
$('pv-revisar').addEventListener('click',()=>revisar());
$('pv-anular').addEventListener('click',()=>{
  $('pv-acciones').hidden=true;
  $('pv-pregunta').hidden=false;
  aviso('');
  enfocar('pv-cancelar');
});
$('pv-cancelar').addEventListener('click',()=>{
  $('pv-pregunta').hidden=true;
  $('pv-acciones').hidden=false;
  enfocar('pv-anular');
});
$('pv-confirmar').addEventListener('click',()=>solicitar('DELETE','Enlace anulado. Las visitas se cerrarán en un minuto.'));
function vigente() {
  if (!enlace || Date.now()>=caduca) { revisar('El enlace venció.'); return false; }
  return true;
}
$('pv-copiar').addEventListener('click',async()=>{
  if(!vigente())return;
  const n=turno, ok=await copiarTexto(enlace);
  if (n!==turno||!abierta()) return;
  if(ok) { aviso('Enlace copiado.'); return; }
  $('pv-manual').hidden=false;
  $('pv-url').value=enlace;
  enfocar('pv-url');
  $('pv-url').select();
  aviso('Selecciona y copia el enlace.');
});
$('pv-enviar').addEventListener('click',async()=>{
  if(!vigente())return;
  const n=turno;
  aviso('');
  try {
    await navigator.share({title:'Una visita al valle',text:'Te invito a conocer el valle.',url:enlace});
  } catch(e) {
    if (n===turno && abierta() && e.name!=='AbortError') aviso('Puedes copiar el enlace y enviarlo desde otra aplicación.');
  }
});
