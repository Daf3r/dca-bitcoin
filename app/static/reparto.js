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
export function tramoReparto(ruta,estorbos,eco=null) {
  const probar=r=>medirTramo(r,estorbos,r.k)??(r.k>=1?medirTramo(r,estorbos,r.k*.9):null);
  const entrega=probar(ruta);
  if(entrega||!eco)return entrega;
  // Si la huella de hace un año está en la primera curva, Miel puede
  // saludar al otro oso. Mantener las mismas distancias de seguridad.
  const encuentro=probar({...ruta,casa:eco});
  return encuentro?{...encuentro,eco}:null;
}

function reservar(host,ruta) {
  const {casa,k}=ruta;
  const base=host.getBoundingClientRect();
  const cajas=[{x:casa.x-17*k,y:casa.y-42*k,w:34*k,h:42*k}];
  let eco;
  const ocupar=el=>{
    if(!el)return;
    const r=el.getBoundingClientRect();
    if(!r.width||!r.height)return;
    const caja={x:r.left-base.left,y:r.top-base.top,w:r.width,h:r.height};
    cajas.push(caja);
    if(el.classList.contains('eco-anillo'))eco={x:caja.x+r.width/2,y:caja.y+r.height/2};
  };
  // La estela del eco es un trazo con la caja de la montaña entera.
  // Solo ocupan sitio el oso, la huella y el hilo que los une.
  host.querySelectorAll('#m-etiquetas > text, #m-etiquetas > rect, #m-yo .yo-anillo, #m-eco :is(.eco-anillo,.eco-punto,.eco-hilo)').forEach(ocupar);
  ocupar(host.parentElement.querySelector('#m-parada'));
  if(document.documentElement.hasAttribute('data-tv')){
    document.querySelectorAll('#s-saldo-v, #tv-fija, #tv-turno > :last-child').forEach(ocupar);
  }
  return tramoReparto(ruta,cajas,eco);
}

// Preparar una sola tira recortable por viaje. Cada pieza tiene su propio
// pivote, con los pies de Miel en (0,0). Durante la marcha se combinan
// las piezas sin reconstruir trazos ni redibujar el frente de la montaña.
function ovalo(x,y,rx,ry=rx) {
  const p=new Path2D();
  p.ellipse(x,y,rx,ry,0,0,2*Math.PI);
  return p;
}
function halo(ctx,x,y,r) {
  const luz=ctx.createRadialGradient(x,y,0,x,y,r);
  luz.addColorStop(0,'rgba(255,226,166,.95)');
  luz.addColorStop(.42,'rgba(255,179,87,.36)');
  luz.addColorStop(1,'rgba(255,156,61,0)');
  ctx.fillStyle=luz;
  ctx.fill(ovalo(x,y,r));
}

function recortes(ctx,escala,{navidad,noche}) {
  const color=navidad?'#b63143':'#0b7479';
  const tira=document.createElement('canvas');
  const trazos=[];
  let anchoTira=0,altoTira=0;
  function pinta(trazo,relleno,borde=null,ancho=1) {
    const p=typeof trazo==='string'?new Path2D(trazo):trazo;
    if(relleno){g.fillStyle=relleno;g.fill(p);}
    if(borde){g.strokeStyle=borde;g.lineWidth=ancho;g.stroke(p);}
  }
  // El margen transparente evita que se cuele el color de otra pieza
  // cuando una bota gira o la cara se inclina durante el saludo.
  function pieza(x,y,w,h,trazar) {
    const sx=anchoTira*escala;
    anchoTira+=w+1;
    altoTira=Math.max(altoTira,h);
    trazos.push(()=>{
      g.setTransform(escala,0,0,escala,sx-x*escala,-y*escala);
      trazar();
    });
    return ()=>ctx.drawImage(tira,sx,0,w*escala,h*escala,x,y,w,h);
  }
  const izq=pieza(-6,-8,9,10,()=>{
    pinta('M-5-7h4v4q4 2 1 3h-5Z','#392637');
    pinta('M-5-4h4l2 2h-6Z','#ab562d');
  });
  const der=pieza(0,-8,10,10,()=>{
    pinta('M.9-7H5v4q4 1 1.4 3H1Z','#3a2636');
    pinta('M1-4h4l2.3 2H1Z','#ce6935');
  });
  const cesta=pieza(-16,-23,15,21,()=>{
    if(navidad){
      pinta('M-13-17h9v8h-9z','#c4363c');
      pinta('M-12-17h8v3h-8z','#f05a39');
      pinta('M-14-17h10v1.5h-10zM-11-18h2v8h-2z','#ffed87');
      pinta('M-10-17q-5-1-3-3 2-1 3 3 1-5 3-3 1 2-3 3',null,'#ffcb4a',1.5);
    }else{
      pinta('M-12-10l-1.8-7.2c-.8-3.6 3.1-5 4.1-1.8l1 2.4c.5-4.1 4.6-3.3 4 .4l-1.8 7Z','#ae4f28');
      pinta('M-10-13l-1.9-5.6M-7.4-13l.8-4',null,'#ffc357',3);
      pinta('M-13-18l1.6-1M-12-16l1.5-1M-7.2-17l1.2.4',null,'#fff1b8',1);
    }
    pinta('M-13.7-13h10v9h-7Q-13-4-13-6Z','#753724');
    pinta('M-13-12h8l-1 6h-5.3Z','#e59237');
    pinta('M-12-10h6M-11.7-7.7h6M-10-12l.8 6',null,'#ffda82',1.1);
    pinta('M-14-13.7h10v2h-4l-3 2.3-2-2.3h-1Z','#fff0ce');
    pinta('M-13-13h2v2h-2zM-11-11h2l-1.3 1.2Z','#da4543');
  });
  const abrigo=pieza(-12,-17,21,16,()=>{
    pinta('M-5-15q-4 2-2 11 7 3 13-.3 2-8-2-10Z','#342636');
    pinta('M-4-15q-4 4-2 9 6 2 11 0 2-6-2-9Z',color);
    pinta('M-4-14l8 9',null,'#f4b250',1.7);
    pinta('M-4-14q-7 .4-5 6l3 1 4-5Z','#095060');
    pinta('M-9-10c-5 2 0 7 2 3q1-2-2-3Z','#f6bc7a');
    pinta('M-6-16L5-15l-.3 3.2Q-2-9-7-13l-4 1.8 1-3.6Z','#ff6741');
    pinta('M-4-14l5 .3v2l-5-.4Z','#ffe89d');
  });
  const brazo=pieza(1,-16,13,10,()=>{
    pinta('M3-13Q5-15 9-11L8-8Q3-7 3-13Z',color,'#302b37',.7);
    pinta(ovalo(9,-10.3,2.5),'#f1ab62','#632d27',.66);
    pinta(ovalo(9.7,-10.7,1.3),'#ffe2a9');
  });
  const farol=noche?pieza(-1,-19,24,24,()=>{
    halo(g,11,-7,11);
    pinta('M9-9.6q2-7 4 0',null,'#492d35',1.2);
    pinta('M7.4-9l3.6-2.3 3.8 2.3-1.1 6H8.6Z','#68362d');
    pinta('M8.2-8.8h5.6l-.8 4.5H9Z','#ffac28');
    pinta('M9.5-8.6h3.1l-.2 3.9h-2.5Z','#fff8bd');
    pinta('M7.5-9.5h7v1h-7zM8.1-4.6h6v1h-6z','#ffc04a');
  }):null;
  const cara=pieza(-12,-31,25,22,()=>{
    pinta('M-7-19c-6-4-1-10 3-6 3-1 5-1 9 .2 5-4 9 3 4 6 .4 9-16 9-16-.2Z','#a05231','#4e2c34',1.2);
    pinta(ovalo(-6.6,-22,2),'#ed995d');
    pinta(ovalo(7.6,-22,1.8),'#f6aa6c');
    pinta('M-6.8-19c.4-8.9 15.6-8.2 15.5.5-.1 7.1-15.5 7.1-15.5-.5Z','#e69a56');
    pinta('M-4.5-20c2-4.1 5.1-2.5 6.2-2 4-2 7.4 1 6.1 5-2.2 5-14.4 4.7-12.3-3Z','#ffcd8a');
    pinta(ovalo(2,-16.8,4.2,2.8),'#fff5d7');
    pinta('M.4-17.8q1.6-1.1 3.3.1-.2 1.4-1.7 1.5-1.3 0-1.6-1.6Z','#3f2730');
    pinta('M.3-15.7q.8.9 1.7-.5.7 1.4 1.7.5',null,'#482933',.7);
    pinta('M-4-17.7h1.3M6.2-17.6h1.1',null,'#ea7b4e',1.4);
    pinta('M-6-23Q-4-31 4-27l3.5 4.8Q12-22 8-20.6L-6-22Z','#143850');
    pinta('M-5.4-24q5-7 11 .8Z','#29928a');
    pinta('M-5.8-24l12 .6.4 1.4-13-.7ZM1-27.3l1.8 1.7L1-24l-1.4-1.6Z','#ffc04e');
    if(navidad)pinta(ovalo(-2,-27.1,1.9),'#ffeed4');
  });
  const ojos=pieza(-4,-22,12,6,()=>{
    pinta(ovalo(-1.6,-19.3,1.12),'#392333');
    pinta(ovalo(5.3,-19.3,1.12),'#392333');
    pinta('M-2-19.8h.6M5-19.8h.6','#392333','white',.7);
  });
  const sombra=pieza(-10,-3,20,7,()=>{
    pinta(ovalo(0,.6,9,1.85),'rgba(36,25,47,.42)');
  });
  tira.width=anchoTira*escala;
  tira.height=altoTira*escala;
  const g=tira.getContext('2d');
  if(!g)return null;
  g.lineCap='round';
  for(const trazar of trazos)trazar();
  return {izq,der,cesta,abrigo,brazo,farol,cara,ojos,sombra};
}

// Aceleración al dejar la plaza y frenado antes del saludo. La zancada
// depende de la distancia recorrida, incluso en la bajada y en la curva.
function distancia(u){
  const a=.09;
  if(u>1-a)return 1-distancia(1-u);
  return (u<a?u*u/(2*a):u-a/2)/(1-a);
}
function figura(host,casa,{k,eco},programa) {
  // Dos superficies pequeñas. Mover una figura dentro del frente obligaría
  // a Safari a pintar el camino entero con cada pisada.
  const grupo=document.createElement('span');
  grupo.className='m-reparto';
  grupo.setAttribute('aria-hidden','true');
  const densidad=Math.min(devicePixelRatio||1,3);
  function lienzo(nombre,x,y,w,h) {
    const el=document.createElement('canvas');
    el.className='rep-'+nombre;
    el.width=Math.ceil(w*k*densidad);
    el.height=Math.ceil(h*k*densidad);
    Object.assign(el.style,{
      left:f(x*k)+'px',top:f(y*k)+'px',
      width:f(w*k)+'px',height:f(h*k)+'px',
    });
    grupo.append(el);
    return el;
  }
  const senal=eco?lienzo('corazon',-6,-6,12,12):lienzo('porche',-17,-14,34,28);
  senal.style.opacity='0';
  const brillo=senal.getContext('2d');
  if(!brillo)return null;
  if(eco){
    brillo.setTransform(senal.width/12,0,0,senal.height/12,senal.width/2,senal.height/2);
    const corazon=new Path2D('M0 4.7L-4-0.1C-6-4.2-2.4-6 0-3.2C2.4-6 6-4.2 4-.1Z');
    brillo.lineWidth=1.2;
    brillo.strokeStyle='#fff1b8';
    brillo.stroke(corazon);
    brillo.fillStyle='#f94b41';
    brillo.fill(corazon);
    brillo.fillStyle='#ffd38f';
    brillo.fill(ovalo(-2.4,-2.2,1));
  }else{
    senal.style.transform=`translate(${f(casa.x)}px,${f(casa.y-5*k)}px)`;
    brillo.setTransform(senal.width/34,0,0,senal.height/28,senal.width/2,senal.height/2);
    brillo.save();
    brillo.scale(17,14);
    halo(brillo,0,0,1);
    brillo.restore();
    brillo.fillStyle='#fff8ad';
    brillo.fill(new Path2D('M0-6L1.3-1.5 6 0 1.3 1.1 0 6-1.2 1.2-6 0-1.2-1.1Z'));
    brillo.fillStyle='white';
    brillo.fill(ovalo(0,0,1.7));
  }

  const camina=lienzo('camina',-23,-33,46,40);
  const ctx=camina.getContext('2d');
  if(!ctx)return null;
  ctx.setTransform(camina.width/46,0,0,camina.height/40,camina.width/2,33*camina.height/40);
  const partes=recortes(ctx,Math.max(3,Math.ceil(k*densidad)+1),programa);
  if(!partes)return null;
  host.append(grupo);
  let mirada=1;
  function giro(a,x,y){
    ctx.translate(x,y);
    ctx.rotate(a*Math.PI/180);
    ctx.translate(-x,-y);
  }
  function dibujar(ruta,camino,viaje,t) {
    const {fase}=viaje;
    const ida=fase<1,vuelta=fase>=2;
    const tramo=ida?'ida':vuelta?'vuelta':eco?'saludo':'entrega';
    if(grupo.dataset.tramo!==tramo){
      grupo.dataset.tramo=tramo;
      if(vuelta)senal.style.opacity='0';
    }
    const u=ida?fase:vuelta?3-fase:1;
    const l=camino.de+(camino.hasta-camino.de)*distancia(u);
    const p=ruta.punto(l);
    const dx=ruta.punto(Math.min(camino.hasta,l+2)).x-ruta.punto(Math.max(camino.de,l-2)).x;
    if(!ida&&!vuelta)mirada=Math.sign((eco??casa).x-p.x)||mirada;
    else if(Math.abs(dx)>.3)mirada=Math.sign(dx)*(vuelta?-1:1);
    const paso=Math.sin((l-camino.de)*.61/k)*acotar((1-u)*18);
    const enPuerta=acotar(fase-1),saludo=Math.sin(enPuerta*Math.PI);
    const luz=acotar((enPuerta-.28)*6)*acotar((1-enPuerta)*4);
    const vaiven=-.74*Math.abs(paso)+.54*saludo;
    camina.style.transform=`translate3d(${f(p.x)}px,${f(p.y)}px,0) scaleX(${mirada})`;
    camina.style.opacity=f(acotar(u*24));
    ctx.clearRect(-24,-34,48,42);
    partes.sombra();
    ctx.save();
    giro(25*paso,-3,-6);
    partes.izq();
    ctx.restore();
    ctx.save();
    giro(-25*paso,3,-6);
    partes.der();
    ctx.restore();
    ctx.save();
    ctx.translate(0,vaiven);
    giro(3*paso,0,-9);
    // Al girar la pantalla, no recuperar un paquete que ya se dejó.
    if(!eco && tramo==='entrega' && enPuerta>.43)viaje.entregado=true;
    const carga=viaje.entregado?0:(eco||vuelta)?1:acotar(1-(enPuerta-.26)*6);
    if(carga){
      ctx.globalAlpha=carga;
      partes.cesta();
      ctx.globalAlpha=1;
    }
    partes.abrigo();
    // Al saludar, la manopla asoma al lado de la mejilla y la lámpara
    // sigue colgada del asa en lugar de girar con el brazo.
    const gesto=12*paso-saludo*(38+18*Math.sin(5*Math.PI*enPuerta));
    ctx.save();
    ctx.translate(2.5*saludo,-1.8*saludo);
    giro(gesto,4,-12);
    partes.brazo();
    if(partes.farol){
      giro(3*paso-gesto,10,-11);
      partes.farol();
    }
    ctx.restore();
    giro(-3*paso-10*saludo,0,-14);
    partes.cara();
    if(t%4.6<.13){ctx.translate(0,-17);ctx.scale(1,.12);}
    partes.ojos();
    ctx.restore();
    if(tramo==='entrega')senal.style.opacity=f(luz*(.86+.14*Math.cos(enPuerta*15)));
    if(tramo==='saludo'){
      // El corazón sale de la manopla y se queda dentro de la caja ya
      // reservada para el farol y la gorra, aunque mire a la izquierda.
      senal.style.transform=`translate(${f(p.x+15*k*mirada)}px,${f(p.y-(17+9*enPuerta)*k)}px)`;
      senal.style.opacity=f(luz);
    }
  }
  return {dibujar,quitar:()=>grupo.remove()};
}

// La calle pasa su propio dt, ya recortado al volver de segundo plano.
// La fase sobrevive a un giro sin guardar coordenadas del dibujo viejo.
// 0–1 subida, 1–2 entrega o saludo, 2–3 regreso. Entre viajes no queda ningún nodo.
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
      oso=figura(host,ruta.casa,camino,programa);
      // Si WebKit alcanza el límite de lienzos, dejar libre el reloj
      // para el resto de la plaza y volver a probar en el próximo turno.
      if(!oso){camino=null;viaje.proximo=reloj.ahora+55;return;}
    }
    const ida=acotar((camino.hasta-camino.de)/(22*camino.k),8,22);
    viaje.fase+=dt/(viaje.fase<1?ida:viaje.fase<2?2.9:ida*.85);
    if(viaje.fase>=3){
      guardar();
      viaje.fase=0;
      viaje.entregado=false;
      viaje.proximo=reloj.ahora+55;
    }else oso.dibujar(ruta,camino,viaje,reloj.ahora);
  }
  return {pasar,guardar};
}
