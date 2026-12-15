// 365 · El encargo de la panadería. Las distancias están en las mismas
// unidades que el sendero. El único reloj es el de los vecinos de la plaza.
const acotar=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
const f=n=>n.toFixed(2);

// Parar en la curva más próxima al porche, antes de que la caja completa
// (gorra, panera, farol y pies) alcance una etiqueta o al guía. Si aparece
// un obstáculo nunca saltamos al otro lado para completar el trayecto.
function medirTramo({punto,final,casa,W,H},estorbos,k) {
  // Incluir todo el halo del farol incluso durante el saludo.
  const lado=23*k+2, alto=33*k+2, bajo=7*k+2, de=Math.ceil(lado+2);
  let hasta=de, cerca=Infinity;
  for(let l=de;l<=final;l+=2){
    const {x,y}=punto(l);
    if(x<lado||x+lado>W||y<alto||y+bajo>H)break;
    if(estorbos.some(r=>x+lado>r.x && x-lado<r.x+r.w && y+bajo>r.y && y-alto<r.y+r.h))break;
    const distancia=Math.hypot(x-casa.x,y-casa.y);
    if(distancia<cerca){cerca=distancia;hasta=l;}
  }
  return hasta-de>=48*k && cerca<=88*k ? {de,hasta,k} : null;
}

// En el televisor la gorra puede rozar el «100k» a la salida de la
// curva. Probar una talla menos sin encoger las etiquetas ni acercar
// el farol al texto. En móvil se conserva siempre su tamaño legible.
export function tramoReparto(ruta,estorbos) {
  const normal=medirTramo(ruta,estorbos,ruta.k);
  if(normal || ruta.k<1)return normal;
  return medirTramo(ruta,estorbos,ruta.k*.9);
}

function reservar(host,ruta) {
  const {casa,k}=ruta;
  const base=host.getBoundingClientRect();
  const cajas=[{x:casa.x-17*k,y:casa.y-42*k,w:34*k,h:42*k}];
  const ocupar=el=>{
    if(!el)return;
    const r=el.getBoundingClientRect();
    if(r.width&&r.height)cajas.push({x:r.left-base.left,y:r.top-base.top,w:r.width,h:r.height});
  };
  // La estela del eco es un trazo con la caja de la montaña entera.
  // Solo ocupan sitio el oso, la huella y el hilo que los une.
  host.querySelectorAll('#m-etiquetas > text, #m-etiquetas > rect, #m-yo .yo-anillo, #m-eco :is(.eco-anillo,.eco-punto,.eco-hilo)').forEach(ocupar);
  ocupar(host.parentElement.querySelector('#m-parada'));
  if(document.documentElement.hasAttribute('data-tv')){
    document.querySelectorAll('.tv-tarjeta[data-sitio="1"]:not([hidden])').forEach(ocupar);
  }
  return tramoReparto(ruta,cajas);
}

const regalo=`<g class="rep-paquete">
  <path fill="#c4363c" d="M-13-17h9v8h-9z"/><path fill="#f05a39" d="M-12-17h8v3h-8z"/>
  <path fill="#ffed87" d="M-14-17h10v1.5h-10zM-11-18h2v8h-2z"/>
  <path fill="none" stroke="#ffcb4a" stroke-width="1.5" d="M-10-17q-5-1-3-3 2-1 3 3 1-5 3-3 1 2-3 3"/>
</g>`;
const pan=`<g class="rep-pan" stroke-linecap="round">
  <path fill="#ae4f28" d="M-12-10l-1.8-7.2c-.8-3.6 3.1-5 4.1-1.8l1 2.4c.5-4.1 4.6-3.3 4 .4l-1.8 7Z"/>
  <path stroke="#ffc357" stroke-width="3" d="M-10-13l-1.9-5.6M-7.4-13l.8-4"/>
  <path stroke="#fff1b8" d="M-13-18l1.6-1M-12-16l1.5-1M-7.2-17l1.2.4"/>
</g>`;
const farol=`<g class="rep-farol">
  <circle cx="11" cy="-7" r="11" fill="url(#m-farol)"/>
  <path fill="none" stroke="#492d35" stroke-width="1.2" d="M9-9.6q2-7 4 0"/>
  <path fill="#68362d" d="M7.4-9l3.6-2.3 3.8 2.3-1.1 6H8.6Z"/>
  <path fill="#ffac28" d="M8.2-8.8h5.6l-.8 4.5H9Z"/>
  <path fill="#fff8bd" d="M9.5-8.6h3.1l-.2 3.9h-2.5Z"/>
  <path fill="#ffc04a" d="M7.5-9.5h7v1h-7zM8.1-4.6h6v1h-6z"/>
</g>`;

// Miel lleva dos botas independientes, una gorra de paño y una cesta
// sujeta a la espalda. Un mismo patrón sirve al doblar y al regresar.
function ilustrar({navidad,noche}) {
  const abrigo=navidad?'#b63143':'#0b7479';
  return `<svg class="rep-porche" viewBox="-17 -14 34 28" opacity="0">
    <ellipse rx="17" ry="14" fill="url(#m-farol)"/>
    <path fill="#fff8ad" d="M0-6L1.3-1.5 6 0 1.3 1.1 0 6-1.2 1.2-6 0-1.2-1.1Z"/>
    <circle r="1.7" fill="white"/>
  </svg>
  <svg class="rep-camina" viewBox="-23 -33 46 40">
    <ellipse rx="9" ry="1.85" cy=".6" fill="#24192f" opacity=".42"/>
    <g class="rep-pie"><path fill="#392637" d="M-5-7h4v4q4 2 1 3h-5Z"/><path fill="#ab562d" d="M-5-4h4l2 2h-6Z"/></g>
    <g class="rep-pie"><path fill="#3a2636" d="M.9-7H5v4q4 1 1.4 3H1Z"/><path fill="#ce6935" d="M1-4h4l2.3 2H1Z"/></g>
    <g class="rep-abrigo">
      <g class="rep-cesta">
        ${navidad?regalo:pan}
        <path fill="#753724" d="M-13.7-13h10v9h-7Q-13-4-13-6Z"/>
        <path fill="#e59237" d="M-13-12h8l-1 6h-5.3Z"/>
        <path fill="none" stroke="#ffda82" stroke-width="1.1" d="M-12-10h6M-11.7-7.7h6M-10-12l.8 6"/>
        <path fill="#fff0ce" d="M-14-13.7h10v2h-4l-3 2.3-2-2.3h-1Z"/>
        <path fill="#da4543" d="M-13-13h2v2h-2zM-11-11h2l-1.3 1.2Z"/>
      </g>
      <path fill="#342636" d="M-5-15q-4 2-2 11 7 3 13-.3 2-8-2-10Z"/>
      <path fill="${abrigo}" d="M-4-15q-4 4-2 9 6 2 11 0 2-6-2-9Z"/>
      <path fill="none" stroke="#f4b250" stroke-width="1.7" d="M-4-14l8 9"/>
      <path fill="#095060" d="M-4-14q-7 .4-5 6l3 1 4-5Z"/>
      <path fill="#f6bc7a" d="M-9-10c-5 2 0 7 2 3q1-2-2-3Z"/>
      <path fill="#ff6741" d="M-6-16L5-15l-.3 3.2Q-2-9-7-13l-4 1.8 1-3.6Z"/>
      <path fill="#ffe89d" d="M-4-14l5 .3v2l-5-.4Z"/>
      <g class="rep-brazo">
        <path fill="${abrigo}" stroke="#302b37" stroke-width=".7" d="M3-13Q5-15 9-11L8-8Q3-7 3-13Z"/>
        <circle cx="9" cy="-10.3" r="2.5" fill="#f1ab62" stroke="#632d27" stroke-width=".66"/>
        <circle cx="9.7" cy="-10.7" r="1.3" fill="#ffe2a9"/>
        ${noche?farol:''}
      </g>
      <g class="rep-cara">
        <path fill="#a05231" stroke="#4e2c34" stroke-width="1.2" d="M-7-19c-6-4-1-10 3-6 3-1 5-1 9 .2 5-4 9 3 4 6 .4 9-16 9-16-.2Z"/>
        <circle cx="-6.6" cy="-22" r="2" fill="#ed995d"/><circle cx="7.6" cy="-22" r="1.8" fill="#f6aa6c"/>
        <path fill="#e69a56" d="M-6.8-19c.4-8.9 15.6-8.2 15.5.5-.1 7.1-15.5 7.1-15.5-.5Z"/>
        <path fill="#ffcd8a" d="M-4.5-20c2-4.1 5.1-2.5 6.2-2 4-2 7.4 1 6.1 5-2.2 5-14.4 4.7-12.3-3Z"/>
        <ellipse cx="2" cy="-16.8" rx="4.2" ry="2.8" fill="#fff5d7"/>
        <path fill="#3f2730" d="M.4-17.8q1.6-1.1 3.3.1-.2 1.4-1.7 1.5-1.3 0-1.6-1.6Z"/>
        <path fill="none" stroke="#482933" stroke-linecap="round" stroke-width=".7" d="M.3-15.7q.8.9 1.7-.5.7 1.4 1.7.5"/>
        <g class="rep-ojos" fill="#392333">
          <circle cx="-1.6" cy="-19.3" r="1.12"/><circle cx="5.3" cy="-19.3" r="1.12"/>
          <path stroke="white" stroke-width=".7" d="M-2-19.8h.6M5-19.8h.6"/>
        </g>
        <path stroke="#ea7b4e" stroke-linecap="round" stroke-width="1.4" d="M-4-17.7h1.3M6.2-17.6h1.1"/>
        <path fill="#143850" d="M-6-23Q-4-31 4-27l3.5 4.8Q12-22 8-20.6L-6-22Z"/>
        <path fill="#29928a" d="M-5.4-24q5-7 11 .8Z"/>
        <path fill="#ffc04e" d="M-5.8-24l12 .6.4 1.4-13-.7ZM1-27.3l1.8 1.7L1-24l-1.4-1.6Z"/>
        ${navidad?'<circle cx="-2" cy="-27.1" r="1.9" fill="#ffeed4"/>':''}
      </g>
    </g>
  </svg>`;
}

// Aceleración al dejar la plaza y frenado antes del saludo. La zancada
// depende de la distancia recorrida, incluso en la bajada y en la curva.
function distancia(u){
  const a=.09;
  if(u>1-a)return 1-distancia(1-u);
  return (u<a?u*u/(2*a):u-a/2)/(1-a);
}
function figura(host,casa,k,programa) {
  // Dos superficies pequeñas. Mover una figura dentro del frente obligaría
  // a Safari a pintar el camino entero con cada pisada.
  const grupo=document.createElement('span');
  grupo.className='m-reparto';
  grupo.setAttribute('aria-hidden','true');
  grupo.innerHTML=ilustrar(programa);
  const el=nombre=>grupo.querySelector('.rep-'+nombre);
  const [izq,der]=grupo.querySelectorAll('.rep-pie');
  const camina=el('camina'),abrigo=el('abrigo'),cara=el('cara'),ojos=el('ojos');
  const brazo=el('brazo'),cesta=el('cesta'),porche=el('porche'),luzMano=el('farol');
  function situar(svg,x,y){
    const b=svg.viewBox.baseVal;
    Object.assign(svg.style,{
      left:f(x+b.x*k)+'px',top:f(y+b.y*k)+'px',
      width:f(b.width*k)+'px',height:f(b.height*k)+'px',
    });
  }
  situar(camina,0,0);
  situar(porche,casa.x,casa.y-5*k);
  host.append(grupo);
  let tramo,mirada=1,parpadeo=false;
  const giro=(g,a,x,y)=>g.setAttribute('transform',`rotate(${f(a)} ${x} ${y})`);
  function dibujar(ruta,camino,fase,t) {
    const ida=fase<1,vuelta=fase>=2;
    const actual=ida?'ida':vuelta?'vuelta':'entrega';
    if(tramo!==actual){
      tramo=actual;
      grupo.dataset.tramo=tramo;
      if(vuelta){
        cesta.setAttribute('opacity','0');
        porche.setAttribute('opacity','0');
      }
    }
    const u=ida?fase:vuelta?3-fase:1;
    const l=camino.de+(camino.hasta-camino.de)*distancia(u);
    const p=ruta.punto(l);
    const dx=ruta.punto(Math.min(camino.hasta,l+2)).x-ruta.punto(Math.max(camino.de,l-2)).x;
    if(!ida&&!vuelta)mirada=Math.sign(casa.x-p.x)||mirada;
    else if(Math.abs(dx)>.3)mirada=Math.sign(dx)*(vuelta?-1:1);
    const paso=Math.sin((l-camino.de)*.61/k)*acotar((1-u)*18);
    const enPuerta=acotar(fase-1),saludo=Math.sin(enPuerta*Math.PI);
    const luz=acotar((enPuerta-.28)*6)*acotar((1-enPuerta)*4);
    const vaiven=-.74*Math.abs(paso)+.54*saludo;
    camina.style.transform=`translate3d(${f(p.x)}px,${f(p.y)}px,0) scaleX(${mirada})`;
    camina.setAttribute('opacity',f(acotar(u*24)));
    giro(izq,25*paso,-3,-6);
    giro(der,-25*paso,3,-6);
    abrigo.setAttribute('transform',`translate(0 ${f(vaiven)}) rotate(${f(3*paso)} 0 -9)`);
    giro(cara,-3*paso-10*saludo,0,-14);
    // Al saludar, la manopla asoma al lado de la mejilla y la lámpara
    // sigue colgada del asa en lugar de girar con el brazo.
    const gesto=12*paso-saludo*(38+18*Math.sin(5*Math.PI*enPuerta));
    brazo.setAttribute('transform',`translate(${f(2.5*saludo)} ${f(-1.8*saludo)}) rotate(${f(gesto)} 4 -12)`);
    if(luzMano)giro(luzMano,3*paso-gesto,10,-11);
    if(parpadeo!==(t%4.6<.13)){
      parpadeo=!parpadeo;
      if(parpadeo)ojos.setAttribute('transform','translate(0 -17) scale(1 .12)');
      else ojos.removeAttribute('transform');
    }
    if(tramo==='entrega'){
      porche.setAttribute('opacity',f(luz*(.86+.14*Math.cos(enPuerta*15))));
      cesta.setAttribute('opacity',f(acotar(1-(enPuerta-.26)*6)));
    }
  }
  return {dibujar,quitar:()=>grupo.remove()};
}

// La calle pasa su propio dt, ya recortado al volver de segundo plano.
// La fase sobrevive a un giro sin guardar coordenadas del dibujo viejo.
// 0–1 subida, 1–2 entrega, 2–3 regreso. Entre viajes no queda ningún nodo.
export function montarReparto(host,ruta,reloj) {
  reloj.viaje??={fase:0,proximo:0};
  const viaje=reloj.viaje;
  const guia=host.querySelector('#m-yo');
  let oso,camino,carga;
  function guardar(){
    oso?.quitar();
    oso=null;
    camino=null;
  }
  function pasar(dt,programa){
    if(reloj.ahora<viaje.proximo)return;
    if(guia.classList.contains('anda')){guardar();return;}
    const prenda=Number(programa.navidad)+2*Number(programa.noche);
    if(carga!==prenda){guardar();carga=prenda;}
    if(!camino){
      camino=reservar(host,ruta);
      if(!camino){viaje.proximo=reloj.ahora+40;return;}
      oso=figura(host,ruta.casa,camino.k,programa);
    }
    const ida=acotar((camino.hasta-camino.de)/(22*camino.k),8,22);
    viaje.fase+=dt/(viaje.fase<1?ida:viaje.fase<2?2.9:ida*.85);
    if(viaje.fase>=3){
      guardar();
      viaje.fase=0;
      viaje.proximo=reloj.ahora+55;
    }else oso.dibujar(ruta,camino,viaje.fase,reloj.ahora);
  }
  return {pasar,guardar};
}
