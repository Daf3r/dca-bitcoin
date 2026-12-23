// 196 y 454 · El valle en 3D para guardarlo como fondo de pantalla. No se captura la
// pantalla ni se lee el contenido de los paneles, la sesión o las compras.
import {portal} from './viaje-tv.js';
import {portalAlto} from './arte-cartas.js';
import {orillas} from './incursion.js';
import {fondo,LAMINAS} from './fondos.js';

const luces=[['Alba','alba'],['Día','dia'],['Ocaso','ocaso'],['Azul','azul'],['Noche','noche'],['Portal','portal']];
const discreto=()=>document.documentElement.hasAttribute('data-discreto');
const ruta=nombre=>{
  const url=new URL(`./foto-${nombre}.webp`,import.meta.url);
  url.search=new URL(import.meta.url).search;
  return url.href;
};

/** El portal es un dibujo: se pasa a imagen con sus orillas dentro, sin copiar estilos ni direcciones del documento. */
async function mural(svg,w,h,signal) {
  const copia=new DOMParser().parseFromString(svg,'text/html').querySelector('svg');
  copia.setAttribute('width',String(w));
  copia.setAttribute('height',String(h));
  copia.setAttribute('preserveAspectRatio','xMidYMid slice');
  const usos=copia.querySelectorAll('use[href^="/orillas.svg"]');
  if(usos.length) {
    const r=await fetch(orillas,{signal,mode:'same-origin'});
    if(!r.ok)throw Error('Orillas sin conexión');
    const defs=new DOMParser().parseFromString(await r.text(),'image/svg+xml').querySelector('svg > defs');
    if(!defs || !['portal','baxter','latveria'].every(id=>defs.querySelector('#'+id)))throw Error('Orillas incompletas');
    copia.prepend(defs);
    for(const uso of usos)uso.setAttribute('href','#'+uso.getAttribute('href').split('#')[1]);
  }
  return URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copia)],{type:'image/svg+xml;charset=utf-8'}));
}

/** Se vuelve a pintar en un lienzo: el archivo sale en JPG, que cualquier equipo acepta de fondo, y sin una sola etiqueta. */
async function jpg(src,w,h,signal) {
  const imagen=new Image(), lienzo=document.createElement('canvas');
  try {
    imagen.src=src;
    await imagen.decode();
    if(signal.aborted)return;
    lienzo.width=w;
    lienzo.height=h;
    lienzo.getContext('2d').drawImage(imagen,0,0,w,h);
    const archivo=await new Promise(resolve=>lienzo.toBlob(resolve,'image/jpeg',.93));
    if(!archivo)throw Error('Sin espacio para la imagen');
    return archivo;
  } finally {
    if(src.startsWith('blob:'))URL.revokeObjectURL(src);
    lienzo.width=lienzo.height=1;
  }
}

export function cartas(indice,dia,origen) {
  if(discreto() || document.getElementById('d-cartas'))return;
  const postal=origen.id==='const-postal';
  const navidad=window.libroCielo.navidad(dia ?? window.libroCielo.dia());
  const paleta=postal?[1,2,4]:luces.map((_,i)=>i);
  const d=document.createElement('dialog');
  d.id='d-cartas';
  d.toggleAttribute('data-mirador',postal);
  d.setAttribute('aria-labelledby','cl-cab');
  d.innerHTML=`<div class="dt-cab">
    <h2 id="cl-cab">${postal?'Postal del mirador':'Fondos del valle'}</h2><button type="button" class="cerrar" autofocus>Cerrar</button>
  </div>
  <div class="cl-mesa">
    <div id="cl-arte" aria-hidden="true"></div>
    <div class="cl-hoja">
      <h3 id="cl-titulo" aria-live="polite"></h3>
      <div id="cl-luces" role="group" aria-label="Luz del valle">${paleta.map(i=>`<button type="button" value="${i}">${luces[i][1]==='portal'?portal():`<i data-luz="${postal?'mirador-':''}${luces[i][1]}${!postal&&navidad?'-navidad':''}" aria-hidden="true"></i>`}${luces[i][0]}</button>`).join('')}</div>
      <div id="cl-formato" role="group" aria-label="Formato de la imagen">
        <button type="button" value="movil">${postal?'Cuadrada':'Móvil'}</button>
        <button type="button" value="escritorio">${postal?'Panorámica':'Escritorio'}</button>
      </div>
      <button type="button" id="cl-guardar">Descargar imagen</button>
      <p id="cl-aviso" role="status"></p>
    </div>
  </div>`;
  const buscar=s=>d.querySelector(s), arte=buscar('#cl-arte'), aviso=buscar('#cl-aviso'), guardar=buscar('#cl-guardar');
  const temas=buscar('#cl-luces'), formato=buscar('#cl-formato');
  let movil=postal||matchMedia('(max-width:700px)').matches;
  const medidas=()=>!movil?[2560,1440]:postal?[2048,2048]:[1440,2880];
  let trabajo,descarga;
  function liberar() {
    trabajo?.abort();
    if(descarga)URL.revokeObjectURL(descarga);
    descarga=null;
    guardar.removeAttribute('aria-busy');
  }
  function dibujar() {
    liberar();
    const luz=luces[indice][1];
    buscar('#cl-titulo').textContent=postal?`${{dia:'Mediodía',ocaso:'Tarde',noche:'Noche'}[luz]} en el mirador`:luz==='portal'?'Doomsday':LAMINAS[luz][0];
    d.toggleAttribute('data-bolsillo',movil);
    if(luz==='portal')arte.innerHTML=movil?portalAlto(portal()):portal();
    else {
      const imagen=new Image();
      imagen.alt='';
      imagen.decoding='async';
      imagen.onload=()=>imagen.classList.add('lista');
      imagen.src=ruta(postal?`mirador-${luz}${movil?'-cuadrada':''}`:fondo(luz,navidad)+(movil?'-alta':''));
      arte.replaceChildren(imagen);
    }
    for (const b of temas.children)b.setAttribute('aria-pressed',String(+b.value===indice));
    for (const b of formato.children)b.setAttribute('aria-pressed',String(movil===(b.value==='movil')));
    aviso.textContent=medidas().join(' × ')+(postal?' px · Sin datos del libro':' px · Solo el paisaje');
  }
  temas.addEventListener('click',e=>{
    const boton=e.target.closest('button');
    if(boton && +boton.value!==indice){ indice=+boton.value; dibujar(); }
  });
  formato.addEventListener('click',e=>{
    const boton=e.target.closest('button');
    if(boton && movil!==(boton.value==='movil')){ movil=!movil; dibujar(); }
  });
  function descargar() {
    const a=document.createElement('a');
    a.download=`${postal?'mirador':'valle'}-${luces[indice][1]}-${postal?movil?'cuadrada':'panoramica':movil?'movil':'escritorio'}.jpg`;
    a.href=descarga;
    d.append(a);
    a.click();
    a.remove();
  }
  guardar.addEventListener('click',async()=>{
    if(discreto() || guardar.hasAttribute('aria-busy'))return;
    if(descarga){ descargar(); return; }
    trabajo=new AbortController();
    const {signal}=trabajo;
    guardar.setAttribute('aria-busy','true');
    aviso.textContent='Preparando el paisaje…';
    try {
      const [w,h]=medidas();
      const pieza=arte.firstElementChild;
      const src=pieza instanceof HTMLImageElement?pieza.src:await mural(pieza.outerHTML,w,h,signal);
      if(signal.aborted || !d.open || discreto())return;
      const archivo=await jpg(src,w,h,signal);
      if(signal.aborted || !d.open || discreto())return;
      descarga=URL.createObjectURL(archivo);
      descargar();
      aviso.textContent=`Imagen lista · ${w} × ${h} px`;
    } catch {
      if(!signal.aborted)aviso.textContent='No se pudo crear la imagen. Vuelve a intentarlo.';
    } finally { if(!signal.aborted)guardar.removeAttribute('aria-busy'); }
  });
  const obs=new MutationObserver(()=>{ if(discreto())d.close(); });
  buscar('.cerrar').addEventListener('click',()=>d.close());
  d.addEventListener('close',()=>{
    obs.disconnect();
    liberar();
    d.remove();
    if(!discreto())origen.focus({preventScroll:true});
  },{once:true});
  dibujar();
  document.body.append(d);
  d.showModal();
  obs.observe(document.documentElement,{attributeFilter:['data-discreto']});
}
