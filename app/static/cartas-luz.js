// 196 · Solo se exporta el dibujo del paseo. No se captura la pantalla,
// ni se lee el contenido de los paneles, la sesión o las compras.
import {laminasPaseo} from './viaje-tv.js';
import {bolsillo,postalMirador} from './arte-cartas.js';
import {orillas} from './incursion.js';

const luces=[
  ['Alba','#458dba','#ffae7a'],['Día','#51a8c5','#fff7b9'],['Ocaso','#924b88','#ff8f4c'],
  ['Azul','#343982','#ffa385'],['Noche','#111a3f','#436ba0'],['Portal','#1a2455','#40be9f'],
];
const nombres=['alba','dia','ocaso','azul','noche','portal'];
const discreto=()=>document.documentElement.hasAttribute('data-discreto');

function muestra([nombre,cielo,agua],i) {
  return `<button type="button" value="${i}">
    <svg aria-hidden="true" viewBox="0 0 60 36">
      <rect width="60" height="36" fill="${cielo}"/>
      <circle cx="${i===0?19:39}" cy="${i===2?21:12}" r="${i===5?10:7}" fill="${i===5?'#0d172e':'#ffedb8'}" stroke="${agua}" stroke-width="2"/>
      <path fill="#143451" d="M0 12 10 17 21 6 41 23 60 9V36H0Z"/>
      <path fill="#dbf9ec" d="M15 12 21 6 29 13 21 10Z"/>
      <path fill="${agua}" d="M0 23H60V36H0Z"/>
      <path fill="#fff3c8" d="M31 25H45L41 27H26ZM36 29H48L31 31Z"/>
      <path fill="#091830" d="M0 18 7 25 4 24 10 31 23 36H0ZM60 19 54 29 57 28 48 36H60Z"/>
    </svg>${nombre}</button>`;
}

// Las tintas de pelo, ropa y luna viven en la hoja de estilo del libro.
// Conservar sus valores en la copia aislada, sin copiar CSS ni URLs del documento.
async function ilustracion(arte,w,h,signal) {
  const original=arte.firstElementChild, copia=original.cloneNode(true);
  copia.setAttribute('width',String(w));
  copia.setAttribute('height',String(h));
  copia.setAttribute('preserveAspectRatio','xMidYMid slice');
  const selector='[class*="oso-"], .astro, [class*="luna-"]';
  const elementos=original.querySelectorAll(selector);
  copia.querySelectorAll(selector).forEach((n,i)=>{
    const tinta=getComputedStyle(elementos[i]);
    for(const p of ['fill','stroke','stroke-width','opacity','fill-opacity','stroke-opacity','display']){
      const v=tinta.getPropertyValue(p);
      if(v && !v.includes('url('))n.setAttribute(p,v);
    }
  });
  const usos=copia.querySelectorAll('use[href^="/orillas.svg"]');
  if(usos.length) {
    const r=await fetch(orillas,{signal,mode:'same-origin'});
    if(!r.ok)throw Error('Orillas sin conexión');
    const fuente=new DOMParser().parseFromString(await r.text(),'image/svg+xml');
    const defs=fuente.querySelector('svg > defs');
    if(!defs || !['portal','baxter','latveria'].every(id=>defs.querySelector('#'+id)))throw Error('Orillas incompletas');
    copia.prepend(defs);
    for(const uso of usos)uso.setAttribute('href','#'+uso.getAttribute('href').split('#')[1]);
  }
  return new XMLSerializer().serializeToString(copia);
}

async function png(svg,w,h,signal) {
  const imagen=new Image(), lienzo=document.createElement('canvas');
  const src=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
  try {
    imagen.src=src;
    await imagen.decode();
    if(signal.aborted)return;
    lienzo.width=w;
    lienzo.height=h;
    const pincel=lienzo.getContext('2d');
    pincel.drawImage(imagen,0,0,w,h);
    const archivo=await new Promise(resolve=>lienzo.toBlob(resolve,'image/png'));
    if(!archivo)throw Error('Sin espacio para el PNG');
    return archivo;
  } finally {
    URL.revokeObjectURL(src);
    lienzo.width=lienzo.height=1;
  }
}

export function cartas(indice,dia,origen) {
  if(discreto() || document.getElementById('d-cartas'))return;
  const postal=origen.id==='const-postal';
  const html=document.documentElement;
  const estacion=html.hasAttribute('data-navidad')?'fiestas':html.dataset.flor?'flores':
    (postal && window.libroCielo.epoca(window.libroCielo.dia())==='lluviosa'?'lluvia':'seca');
  const album=postal?null:laminasPaseo(true,dia);
  const paleta=postal?[1,2,4]:luces.map((_,i)=>i);
  const d=document.createElement('dialog');
  d.id='d-cartas';
  d.toggleAttribute('data-mirador',postal);
  d.setAttribute('aria-labelledby','cl-cab');
  d.innerHTML=`<div class="dt-cab">
    <h2 id="cl-cab">${postal?'Postal del mirador':'Cartas de luz'}</h2><button type="button" class="cerrar" autofocus>Cerrar</button>
  </div>
  <div class="cl-mesa">
    <div id="cl-arte" aria-hidden="true"></div>
    <div class="cl-hoja">
      <h3 id="cl-titulo" aria-live="polite"></h3>
      <div id="cl-luces" role="group" aria-label="Luz del valle">${paleta.map(i=>muestra(luces[i],i)).join('')}</div>
      <div id="cl-formato" role="group" aria-label="Formato de la imagen">
        <button type="button" value="movil">${postal?'Cuadrada':'Móvil'}</button>
        <button type="button" value="escritorio">${postal?'Panorámica':'Escritorio'}</button>
      </div>
      <button type="button" id="cl-guardar">Descargar PNG</button>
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
    const vista=postal?{titulo:luces[indice][0],svg:postalMirador(nombres[indice],movil,estacion)}:album[indice]();
    buscar('#cl-titulo').textContent=vista.titulo;
    d.toggleAttribute('data-bolsillo',movil);
    // Los degradados del recuerdo pueden seguir dibujados detrás del diálogo.
    arte.innerHTML=(movil&&!postal?bolsillo(vista):vista.svg).replaceAll('id="sl-','id="cl-sl-').replaceAll('url(#sl-','url(#cl-sl-');
    arte.firstElementChild.setAttribute('preserveAspectRatio','xMidYMid slice');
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
    a.download=postal?`mirador-${nombres[indice]}-${movil?'cuadrada':'panoramica'}.png`:`valle-${nombres[indice]}-${movil?'movil':'escritorio'}.png`;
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
      const svg=await ilustracion(arte,w,h,signal);
      if(signal.aborted || !d.open || discreto())return;
      const archivo=await png(svg,w,h,signal);
      if(signal.aborted || !d.open || discreto())return;
      descarga=URL.createObjectURL(archivo);
      descargar();
      aviso.textContent=`PNG listo · ${w} × ${h} px`;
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
