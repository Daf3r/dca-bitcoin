// 265 · El pase solo vive en este panel. La referencia que queda en
// el servidor permite anular sin tener que recuperar la dirección.
import { $, api } from './estado.js';
import { copiarTexto } from './copiar.js';
import { postalDelValle } from './postal-valle.js';
import { alIrse } from './ventanas.js';

const panel=$('dc-invitar'), cuenta=$('d-cuenta'), ruta='/api/valle/invitacion';
const fecha=new Intl.DateTimeFormat('es-SV',{timeZone:'America/El_Salvador',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const aviso=t=>{ $('pv-estado').textContent=t; };
const abierta=()=>cuenta.open && !panel.hidden;
let turno=0, enlace='', referencia='', caduca=0, vencimiento=0;

// El fragmento opcional elige una luz, no crea una segunda invitación.
const puesta=$('pv-ocaso');
const enPareja=()=>puesta.getAttribute('aria-pressed')==='true';
const destino=()=>enlace+(enPareja()?'.ocaso':'');
function seleccionarOcaso(si){
  puesta.setAttribute('aria-pressed',String(si));
  $('pv-compania').hidden=!si;
  $('pv-url').value='';
  $('pv-manual').hidden=true;
  borrarQR();
}
puesta.addEventListener('click',()=>{
  if(!vigente())return;
  turno++;
  seleccionarOcaso(!enPareja());
  aviso('');
});
$('pv-juntos').addEventListener('click',()=>{
  if(!vigente()||!enPareja())return;
  window.open(destino(),'_blank','noopener,noreferrer');
});

const verQR=$('pv-qr'), matriz=$('pv-matriz');
let revisarCodigo=0;

function borrarQR() {
  clearTimeout(revisarCodigo);
  const papel=matriz.querySelector('canvas');
  if(papel) papel.width=papel.height=1;
  matriz.replaceChildren();
  matriz.hidden=true;
  verQR.setAttribute('aria-expanded','false');
  verQR.querySelector('span').textContent='Mostrar QR';
}

async function comprobarCodigo() {
  const id=referencia, n=turno;
  if(matriz.hidden || !abierta() || !vigente())return;
  try {
    const r=await api(ruta);
    if(n!==turno||!abierta()||matriz.hidden)return;
    if(r.activa?.id!==id) {
      turno++;
      presentar(r);
      aviso('La invitación cambió en otra pantalla.');
      enfocar(r.activa?'pv-anular':'pv-crear');
    } else revisarCodigo=setTimeout(comprobarCodigo,40000);
  } catch {
    if(n===turno&&!matriz.hidden) {
      borrarQR();
      aviso('No se pudo comprobar la invitación. Vuelve a mostrar el código cuando tengas conexión.');
    }
  }
}

verQR.addEventListener('click',async()=>{
  if(!matriz.hidden){borrarQR();return;}
  if(verQR.hasAttribute('aria-busy')||!vigente())return;
  const n=turno;
  verQR.setAttribute('aria-busy','true');
  aviso('');
  try {
    const url=new URL('./qr-visita.js',import.meta.url);
    url.search=new URL(import.meta.url).search;
    const {qrVisita}=await import(url.href);
    if(n!==turno||!abierta()||document.hidden||$('pv-acciones').hidden||!vigente())return;
    const filas=qrVisita(destino());
    if(!filas)throw new Error();
    const lienzo=document.createElement('canvas');
    // Zona de silencio de cuatro módulos en cada lado, con independencia
    // del tema y del contraste del dispositivo.
    const lado=filas.length+8, paso=12, medida=lado*paso;
    lienzo.width=lienzo.height=medida;
    lienzo.style.width=`${Math.floor(252/lado)*lado}px`;
    lienzo.setAttribute('aria-hidden','true');
    const ctx=lienzo.getContext('2d',{alpha:false});
    ctx.fillStyle='#fff';
    ctx.fillRect(0,0,medida,medida);
    ctx.fillStyle='#001519';
    filas.forEach((fila,y)=>fila.forEach((bit,x)=>{
      if(bit)ctx.fillRect((x+4)*paso,(y+4)*paso,paso,paso);
    }));
    const pie=document.createElement('figcaption');
    pie.textContent='Escanea con la cámara para entrar al valle.';
    matriz.replaceChildren(lienzo,pie);
    matriz.hidden=false;
    verQR.setAttribute('aria-expanded','true');
    verQR.querySelector('span').textContent='Ocultar QR';
    matriz.scrollIntoView({block:'nearest',behavior:'instant'});
    revisarCodigo=setTimeout(comprobarCodigo,40000);
  } catch {
    if(n===turno&&abierta())aviso('No se pudo dibujar el código. Puedes copiar el enlace.');
  } finally { verQR.removeAttribute('aria-busy'); }
});

function limpiar() {
  seleccionarOcaso(false);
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
cuenta.addEventListener('close',()=>{if (!cuenta.open) alIrse(cuenta,guardarInvitacion)});
window.addEventListener('pagehide',guardarInvitacion);
window.addEventListener('pageshow',e=>{ if (e.persisted && abierta()) abrirInvitacion(); });

// Al volver de Mensajes, conserva el enlace recién creado si sigue
// disponible. Una anulación en otro aparato sí lo retira de esta pantalla.
document.addEventListener('visibilitychange',async()=>{
  if (document.hidden) { borrarQR(); return; }
  if (!abierta() || !referencia || panel.hasAttribute('aria-busy')) return;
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
  caduca=performance.now()+ms;
  vencimiento=setTimeout(()=>{if (abierta() && id===referencia) retirarPase();},ms);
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
  borrarQR();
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
// No conservar el pase en la pantalla mientras responde el servidor.
function retirarPase(){
  seleccionarOcaso(false);
  enlace='';
  $('pv-entrega').hidden=true;
  revisar('El enlace venció.');
}
function vigente() {
  if (!enlace || performance.now()>=caduca) { retirarPase(); return false; }
  return true;
}
$('pv-copiar').addEventListener('click',async()=>{
  if(!vigente())return;
  const n=turno, ok=await copiarTexto(destino());
  if (n!==turno||!abierta()) return;
  if(ok) { aviso('Enlace copiado.'); return; }
  $('pv-manual').hidden=false;
  $('pv-url').value=destino();
  enfocar('pv-url');
  $('pv-url').select();
  aviso('Selecciona y copia el enlace.');
});
$('pv-enviar').addEventListener('click',async()=>{
  if(!vigente())return;
  const n=turno;
  aviso('');
  try {
    await navigator.share({title:'Una visita al valle',text:enPareja()?'Veamos el atardecer en el valle.':'Te invito a conocer el valle.',url:destino()});
  } catch(e) {
    if (n===turno && abierta() && e.name!=='AbortError') aviso('Puedes copiar el enlace y enviarlo desde otra aplicación.');
  }
});
