// 294 · Cada dispositivo conserva tres huellas de contenido, una por
// categoría. No se guarda el libro, el nombre de la cuenta, los importes,
// las notas, los identificadores de movimientos ni la hora de acceso.
import {$,S} from './estado.js';
import {comisionesDeRed} from './lib.js';
import {irAPestana} from './pestanas.js';

const panel=$('vueltas'),partes=['compras','salidas','traslados'];
const formato=/^[0-9a-f]{32}(?:\.[0-9a-f]{32}){2}$/;
const activo=()=>S.lecturaIntegra&&S.cargado&&!S.errorCarga&&!document.hidden
  &&!document.documentElement.matches('[data-tv],[data-discreto]')&&!$('d-privado').open;
let pendiente=false,previa=null,epoca=0;

async function huella(clave,objetos){
  const entrada=new TextEncoder().encode(clave+JSON.stringify(objetos));
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',entrada));
  return Array.from(hash.subarray(0,16),v=>v.toString(16).padStart(2,'0')).join('');
}
function grupos(compras,traslados){
  const a=[],b=[],c=[],red=comisionesDeRed(traslados);
  for(const m of compras){
    if(red.has(m.id))continue;
    (m.tipo==='venta'?b:a).push([m.id,m.fecha,m.monto,m.sats,m.precio,!!m.extra,m.destino||'exchange',
      m.wallet_id??null,m.nota||'',m.etiquetas??[],m.txid||'']);
  }
  for(const t of traslados){
    if(!t.anulada_ts)c.push([t.id,t.fecha,t.sats,t.sentido,t.wallet_id??null,t.wallet_destino_id??null,
      t.comision??0,t.nota||'',t.txid||'']);
  }
  // Una anotación de otro mes puede ir al final antes de la próxima lectura.
  for(const grupo of [a,b,c])grupo.sort((x,y)=>x[0]-y[0]);
  return [a,b,c];
}
async function revisar(){
  pendiente=false;
  if(!activo())return;
  const {compras,traslados,espacioLectura,visita}=S;
  if(!espacioLectura||!globalThis.crypto?.subtle)return;
  const clave='libro.ultima.'+espacioLectura;
  const turno=++epoca;
  try{
    const antes=localStorage.getItem(clave);
    const marcas=await Promise.all(grupos(compras,traslados).map((grupo,i)=>huella(clave+i,grupo)));
    if(turno!==epoca||!activo()||compras!==S.compras||traslados!==S.traslados||espacioLectura!==S.espacioLectura||visita!==S.visita)return;
    const entrada=previa?.visita!==visita||previa?.clave!==clave;
    previa={compras,traslados,clave,visita};
    // Una pestaña que dormía no debe sobreescribir la marca de otra.
    if(antes!==localStorage.getItem(clave))return;
    const actual=marcas.join('.');
    if(antes===actual)return;
    localStorage.setItem(clave,actual);
    if(!entrada||!formato.test(antes??''))return;
    const marcasViejas=antes.split('.');
    const cambios=partes.filter((_,i)=>marcas[i]!==marcasViejas[i]);
    const lista=new Intl.ListFormat('es',{type:'conjunction'}).format(cambios);
    $('vu-cambios').textContent='Cambios en '+lista;
    panel.hidden=false;
  }catch{ /* El libro sigue disponible sin almacenamiento local. */ }
}

export function revisarVisita(){
  if(!activo()||!S.espacioLectura||pendiente)return;
  if(previa&&previa.visita===S.visita&&previa.compras===S.compras&&previa.traslados===S.traslados
    &&previa.clave==='libro.ultima.'+S.espacioLectura)return;
  pendiente=true;
  if(window.requestIdleCallback)window.requestIdleCallback(revisar,{timeout:2200});
  else setTimeout(revisar,100);
}
$('vu-abrir').addEventListener('click',()=>{
  panel.hidden=true;
  irAPestana('movimientos',{desplazar:false});
  $('t-compras').focus({preventScroll:true});
  $('compras').scrollIntoView({block:'start'});
});
$('vu-cerrar').addEventListener('click',()=>{
  panel.hidden=true;
  const destino=$('tramo').hidden?$('t-saldo'):$('t-tramo');
  destino.tabIndex=-1;
  destino.focus({preventScroll:true});
});
