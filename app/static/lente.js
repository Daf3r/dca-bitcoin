// 269 · Cámara compartida. Cada apertura es una sesión desechable. No
// cambia la hora de la app, las preferencias del libro ni el URL del pase.
import {cartasDelCielo,encuadre,estacionesDelCielo,limitar,lugaresLente,paraje,poblado,reparto} from './ruta-lente.js';
import {panorama} from './arte-lente.js';
import {pigmentos} from './piezas-lente.js';
import {vecinos} from './habitantes-lente.js';
import {faunaDeCerca,interiorLente,planesLente} from './salas-lente.js';
import {calles} from './sonido-lente.js';
import {deFamilia,menuFamiliar,velada} from './velada-lente.js';

const iconos={
  cerrar:'M6 6l12 12M6 18 18 6',
  volver:'M21 12H4m7-7-7 7 7 7',
  hora:'M12 2a10 10 0 1 0 .01 0ZM12 6v6l4 2',
  audio:'M4 9h3l5-4v14l-5-4H4zM16 8q4 4 0 8m3-11q6 7 0 14',
  mudo:'M4 9h3l5-4v14l-5-4H4zM16 9l6 6m0-6-6 6',
  menos:'M5 12h14', mas:'M5 12h14M12 5v14',
  centro:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M9 12a3 3 0 1 0 0-.01',
  monte:'M2 20 11 4l5 8 2-4 5 12ZM7 11l3 2 2-3 3 2',
  rio:'M3 7q4-4 9 0t9 0M3 12q4-4 9 0t9 0M3 17q4-4 9 0t9 0',
  plaza:'M2 10 11 3l8 6v12H4V9m6 12v-7h4v7m3-14V3h3v7',
  estacion:'M4 13V6q0-3 4-3h8q4 0 4 3v7q0 4-4 4H8q-4 0-4-4ZM4 10h16M12 3v7m-4 4h.1m8 0h.1M8 17l-3 4m11-4 3 4',
  derecha:'M8 5l7 7-7 7',izquierda:'M16 5l-7 7 7 7',
};
const icono=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${iconos[id]}"/></svg>`;
const control=(id,t,ico)=>`<button id="lv-${id}" type="button" title="${t}" aria-label="${t}">${icono(ico)}</button>`;
const dedo=(k,n,etiqueta)=>`<button type="button" data-${k}="${n}">${etiqueta}</button>`;
const clima=[['real','Del valle'],['despejado','Sol'],['aguacero','Aguacero'],['escampa','Arcoíris'],['niebla','Niebla']];
const reloj=h=>[Math.floor(h),Math.floor((h%1)*60+1e-6)].map(i=>String(i).padStart(2,'0')).join(':');
const hora=t=>{const [h,m]=t.split(':').map(Number);return h+m/60;};
const fecha=d=>new Date(`${d}T12:00:00Z`).toLocaleDateString('es-SV',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).replace('.','');
const botonera=(k,entradas)=>entradas.map(([n,t])=>dedo(k,n,t)).join('');
const limiteAncho=w=>w<540?572:w<710?732:890;
const masCerca=x=>lugaresLente.reduce((mejor,l)=>Math.abs(l.x-x)<Math.abs(mejor.x-x)?l:mejor);
const exterior=plan=>['','fauna','canasta'].includes(plan);

function carcasa() {
  return `<header id="lv-cab">
      <button type="button" id="lv-regreso" aria-label="Volver al paseo" title="Volver al paseo" hidden>${icono('volver')}</button>
      <div><p id="lv-fecha"></p><h2 id="lv-titulo" tabindex="-1">El valle de cerca</h2></div>
      ${control('tiempo','Fecha, luz y época','hora')}
      ${control('sonido','Sonidos de las calles','mudo')}
      ${control('cerrar','Cerrar el paseo','cerrar')}
    </header>
    <div id="lv-cuerpo">
      <section id="lv-epoca" aria-label="Cambiar el paisaje" hidden>
        <div class="lv-hilera">
          <label>Fecha<input id="lv-dia" type="date" min="1976-01-01" max="2099-12-31"></label>
          <label>Hora<input id="lv-hora" type="time"></label>
        </div>
        <div class="lv-opciones" role="group" aria-label="El tiempo">${botonera('clima',clima)}</div>
        <div class="lv-opciones" role="group" aria-label="Historia imaginada del pueblo">
          ${botonera('era',[[1976,'1976'],[2001,'2001'],[2026,'2026']])}
        </div>
        <p id="lv-reforma"></p>
        <button id="lv-ahora" type="button">Volver al día y la hora del valle</button>
      </section>
      <div id="lv-visor">
        <div id="lv-foto" role="group" tabindex="0" aria-label="Cámara del valle" aria-describedby="lv-teclas lv-leyenda">
          <svg xmlns="http://www.w3.org/2000/svg" id="lv-papel" aria-hidden="true" focusable="false"></svg>
        </div>
        <div id="lv-zoom" role="group" aria-label="Encuadre">
          ${control('menos','Alejar','menos')}${control('restaurar','Centrar la cámara','centro')}${control('mas','Acercar','mas')}
        </div>
      </div>
      <span class="sr" id="lv-teclas">Usa las flechas para recorrer el valle, más y menos para cambiar el aumento y 0 para centrar.</span>
      <div id="lv-panel">
        <div id="lv-mapa" role="group" aria-label="Paradas">
          ${lugaresLente.map(l=>dedo('sitio',l.id,icono(l.id)+l.titulo.replace(/^(?:La |El )([a-z])/,(_m,c)=>c.toUpperCase()))).join('')}
        </div>
        <div id="lv-planes" class="lv-opciones" role="group" aria-label="En este lugar"></div>
        <div id="lv-cartas" class="lv-opciones" role="group" aria-label="Cartas celestes" hidden>
          ${cartasDelCielo.map(c=>dedo('carta',c.id,c.titulo)).join('')}
        </div>
        <div id="lv-estrellas" class="lv-opciones" role="group" aria-label="Noches del año" hidden>
          ${botonera('lluvia',estacionesDelCielo.map(([t],i)=>[i,t]))}
        </div>
        <div id="lv-fauna" class="lv-opciones" role="group" aria-label="Fauna" hidden>
          ${faunaDeCerca.map(c=>dedo('especie',c.id,c.nombre)).join('')}
        </div>
        ${menuFamiliar()}
        <p id="lv-leyenda" role="status"></p>
        <div class="lv-hilera" id="lv-turno" hidden>
          ${control('anterior','Paso anterior','izquierda')}
          <span id="lv-paso"></span>
          ${control('siguiente','Paso siguiente','derecha')}
        </div>
        <button type="button" id="lv-accion" class="lv-primario" hidden></button>
        <p id="lv-aviso" role="status"></p>
      </div>
    </div>`;
}

export function abrir(origen,{zona='plaza',ambiente=false,iniciar=''}={}) {
  if(document.getElementById('d-lente'))return;
  const d=document.createElement('dialog');
  d.id='d-lente';
  d.setAttribute('aria-labelledby','lv-titulo');
  d.innerHTML=carcasa();
  document.body.append(d);
  const raiz=document.documentElement;
  const $=id=>d.querySelector('#lv-'+id);
  const C=window.libroCielo,sonidos=calles();
  const vista=$('foto'),svg=$('papel');
  const baja=new AbortController();
  const oir=(el,tipo,fn,extra={})=>el.addEventListener(tipo,fn,{...extra,signal:baja.signal});
  const inicio=lugaresLente.find(l=>l.id===zona)??lugaresLente[2];
  let x=inicio.x,y=inicio.y,zoom=1,lugar=inicio;
  let dia='',horaFija=null,climaFijo='real';
  let plan='',accion=0,carta='',lluvia=2,especie=0,recuerdo;
  let ancho=0,firma='',fila='',pase,ajuste,turno,frente;
  function leer() {
    const f=dia||C.dia(),h=horaFija??C.hora();
    const tiempo=climaFijo==='niebla'?{estado:'niebla'}:
      climaFijo==='escampa'?{estado:'escampa',arcos:2}:
      climaFijo==='aguacero'?{estado:'aguacero',suelo:'saltos'}:
      climaFijo==='despejado'?{estado:'despejado'}:C.tiempo(f,h);
    return paraje({dia:f,hora:h,tiempo,figura:C.figuraDelCielo(f),eclipse:C.eclipse(f,h)});
  }
  const enfocar=el=>el.focus({preventScroll:true});
  const texto=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v;};
  const marcar=(k,n)=>{
    for(const b of d.querySelectorAll(`[data-${k}]`))b.setAttribute('aria-pressed',String(b.dataset[k]===String(n)));
  };
  const familia=velada({$,marcar,texto,ambiente,
    montura:ambiente?'':document.querySelector('#m-yo .oso-tu')?.dataset.traje,
    abrigo:ambiente?'auto':raiz.dataset.abrigo,
    alUsar:id=>{if(id==='auto')delete raiz.dataset.abrigo;else raiz.dataset.abrigo=id;},
  });
  function recordar() {return {x,y,zoom,lugar};}
  function encuadrar() {
    if(!exterior(plan))return;
    const f=encuadre(x,y,ancho,zoom);
    const g=$('planos');
    if(!g)return;
    g.style.transform=`scale(${f.k}) translate(${-f.x}px,${-f.y}px)`;
    vista.dataset.zoom=String(zoom);
    $('menos').disabled=zoom<=1;
    $('mas').disabled=zoom>=2.6;
    sonidos.mover(f.x+f.w/2,pase.lluvia);
  }

  function leyenda() {
    if(deFamilia(plan))return familia.mensaje(plan,pase);
    if(plan==='canasta') {
      const r=reparto[accion];
      texto('paso',`${accion+1} de ${reparto.length}`);
      $('anterior').disabled=accion===0;
      $('siguiente').disabled=accion===reparto.length-1;
      return r.texto;
    }
    if(plan==='observatorio') {
      let t=cartasDelCielo.find(c=>c.id===carta).texto;
      if(carta==='eclipse'){
        const a=C.eclipses.find(e=>e[0]>=pase.dia)??C.eclipses.at(-1);
        t+=` ${fecha(a[0])} · ${reloj(a[1])}–${reloj(a[2])} en El Salvador.`;
      }
      if(carta==='lluvia'){
        const [n,md]=estacionesDelCielo[lluvia];
        t=`${n} · ${fecha(pase.dia.slice(0,4)+'-'+md)}. ${t}`;
      }
      return t;
    }
    if(plan==='fauna')return faunaDeCerca[especie].nota;
    if(plan){
      const lugar=planesLente[plan];
      texto('accion',lugar.accion[accion]);
      return lugar.texto[accion];
    }
    return '';
  }
  function controles() {
    const hogar=!plan;
    d.dataset.zona=lugar.id;
    d.dataset.plan=plan;
    d.toggleAttribute('data-hecho',accion>0);
    const titulo=deFamilia(plan)?familia.titulo(plan,pase.dia):plan==='canasta'?reparto[accion].titulo:plan?planesLente[plan].titulo:lugar.titulo;
    texto('titulo',titulo);
    texto('fecha',`${fecha(plan==='cuento'?familia.fecha(pase.dia):pase.dia)} · ${reloj(pase.hora)}`);
    $('regreso').hidden=hogar;
    $('tiempo').hidden=!hogar;
    $('mapa').hidden=$('planes').hidden=!hogar;
    $('zoom').hidden=!hogar;
    familia.controles(plan);
    $('turno').hidden=plan!=='canasta'&&plan!=='cuento';
    $('cartas').hidden=plan!=='observatorio';
    $('estrellas').hidden=plan!=='observatorio'||carta!=='lluvia';
    $('fauna').hidden=plan!=='fauna';
    $('accion').hidden=!planesLente[plan]?.accion;
    const ley=leyenda();
    texto('leyenda',ley);
    $('leyenda').hidden=!ley;
    const calle=`${lugar.id}-${pase.epoca}`;
    if(fila!==calle) {
      fila=calle;
      const opciones=lugar.planes.filter(id=>id==='observatorio'?pase.epoca>=2026:!['escuela','estacion','canasta'].includes(id)||pase.epoca>=2001);
      $('planes').innerHTML=opciones.map(i=>dedo('plan',i,planesLente[i].nombre+icono('derecha'))).join('');
      if(!opciones.length) {
        const p=document.createElement('p');
        p.textContent=poblado(pase.epoca).texto;
        $('planes').append(p);
      }
    }
    marcar('sitio',lugar.id);
    marcar('carta',carta);
    marcar('especie',faunaDeCerca[especie].id);
    marcar('lluvia',lluvia);
    if(!$('epoca').hidden){
      if(document.activeElement!==$('dia'))$('dia').value=pase.dia;
      if(document.activeElement!==$('hora'))$('hora').value=reloj(pase.hora);
      marcar('clima',climaFijo);
      marcar('era',pase.epoca);
      texto('reforma',poblado(pase.epoca).texto);
    }
    vista.setAttribute('aria-label',plan?titulo:`Cámara del valle. ${titulo}. ${poblado(pase.epoca).nombre}.`);
  }

  function pintar() {
    if(!d.open || document.hidden)return;
    pase=leer();
    vista.toggleAttribute('data-nido',pase.noche||pase.tormenta);
    const tipo=exterior(plan)?'valle':plan;
    const id=[tipo,ancho,pase.dia,Math.floor(pase.hora*60),pase.epoca,climaFijo,pase.lluvia,pase.arcos,pase.niebla,
      tipo==='valle'?'':accion,plan==='observatorio'?carta:deFamilia(plan)?familia.firma():''].join('/');
    if(id!==firma) {
      firma=id;
      svg.setAttribute('viewBox',`0 0 ${ancho} 460`);
      vista.style.aspectRatio=`${ancho} / 460`;
      svg.innerHTML=tipo==='valle'?panorama(pase,{ancho}):
        deFamilia(plan)?familia.escena(pase,ancho):interiorLente(pase,ancho,plan,plan==='observatorio'?carta:accion);
      regiones.disconnect();
      for(const zona of svg.querySelectorAll('#lv-cauce, #lv-cafe, #lv-escuela, #lv-fuente, #lv-tren, #lv-de-calle, .lv-conejo, .lv-venado, .lv-ardilla, .lv-aspas, #lv-excursion'))regiones.observe(zona);
      frente='';
    }
    if(tipo==='valle'){
      const n=plan==='canasta'?String(accion):'normal';
      if(n!==frente && (frente||plan==='canasta'))$('de-calle').innerHTML=vecinos(pigmentos(pase),pase,reparto[plan==='canasta'?accion:-1]);
      frente=n;
      encuadrar();
    } else {
      const puntos={iglesia:1350,cafe:1490,escuela:1725,estacion:2190,observatorio:330};
      sonidos.mover(puntos[plan]??inicio.x,pase.lluvia);
    }
    controles();
  }

  function cambiarLugar(l) {
    lugar=l;
    x=l.x;y=l.y;zoom=1;
    pintar();
  }
  function centrar(c,k) {x=c.x;y=c.y;zoom=k;}
  function acercar(cambio) {
    zoom=limitar(Math.round((zoom+cambio)*10)/10,1,2.6);
    encuadrar();
  }
  function avanzar(i) {
    const boton=document.activeElement;
    if(plan==='cuento'){
      familia.avanzar(i);
      pintar();
      if(boton.disabled && boton.closest('#lv-turno'))(i>0?$('anterior'):$('siguiente')).focus();
      return;
    }
    accion=limitar(i,0,reparto.length-1);
    centrar(reparto[accion],2.12);
    pintar();
    if(boton.disabled && boton.closest('#lv-turno'))(accion?$('anterior'):$('siguiente')).focus();
  }
  function mirarFauna(i) {
    especie=i;
    const f=faunaDeCerca[i];
    const punto=f.id==='ave'&&(pase.noche||pase.tormenta)?{x:1096,y:270}:f;
    centrar(punto,2.5);
    pintar();
  }
  function entrar(id,boton) {
    if(!(id in planesLente))return;
    recordarHora(false);
    recuerdo={...recordar(),boton};
    plan=id;accion=0;
    if(plan==='canasta')avanzar(0);
    else if(plan==='fauna')mirarFauna(1);
    else {
      if(deFamilia(plan))familia.iniciar(pase,plan);
      if(plan==='observatorio'){
        carta=pase.eclipse?'eclipse':pase.meteoros?'lluvia':pase.figura||'orion';
        lluvia=Math.max(0,estacionesDelCielo.findIndex(([n])=>n===pase.meteoros));
      }
      pintar();
    }
    $('cuerpo').scrollTop=0;
    enfocar($('regreso'));
  }
  function regresar() {
    const {boton,...anterior}=recuerdo;
    ({x,y,zoom,lugar}=anterior);
    if(plan==='canasta'){dia='';horaFija=null;climaFijo='real';}
    plan='';accion=0;recuerdo=null;
    pintar();
    const destino=boton?.isConnected?boton:$('foto');
    destino.focus();
  }
  function recordarHora(si) {
    $('epoca').hidden=!si;
    $('tiempo').setAttribute('aria-expanded',String(si));
    if(si) {
      $('cuerpo').scrollTop=0;
      controles();
    }
  }
  function ahora() {
    dia='';horaFija=null;climaFijo='real';
    recordarHora(false);
    enfocar($('tiempo'));
    pintar();
  }
  function callar() {
    sonidos.parar();
    $('sonido').setAttribute('aria-pressed','false');
    $('sonido').innerHTML=icono('mudo');
  }
  async function oirCalles(){
    if(sonidos.activo()){callar();return;}
    try {
      await sonidos.empezar();
      if(!d.open || !sonidos.activo())return;
      $('sonido').setAttribute('aria-pressed','true');
      $('sonido').innerHTML=icono('audio');
      texto('aviso','');
    } catch {
      callar();
      texto('aviso','El audio no está disponible en este dispositivo.');
    }
  }
  function actuar() {
    const obj=planesLente[plan];
    if(!obj?.accion)return;
    accion=(accion+1)%obj.accion.length;
    if(accion)sonidos.tocar({iglesia:'campana',cafe:'comal',estacion:'tren'}[plan]);
    pintar();
  }
  function salir(){
    if(plan)regresar();
    else if(!$('epoca').hidden){recordarHora(false);enfocar($('tiempo'));}
    else d.close();
  }
  const acciones={
    cerrar:()=>d.close(),regreso:regresar,sonido:oirCalles,tiempo:()=>recordarHora($('epoca').hidden),
    ahora,restaurar:()=>cambiarLugar(lugar),mas:()=>acercar(.4),menos:()=>acercar(-.4),
    usar:()=>{
      familia.elegir('usar');
      pintar();
      d.querySelector('#lv-prendas [aria-pressed=true]')?.focus();
    },
    anterior:()=>avanzar(accion-1),siguiente:()=>avanzar(accion+1),accion:actuar,
  };
  oir(d,'click',e=>{
    const oso=e.target.closest('[data-oso]');
    if(oso && plan==='familia'){familia.elegir('actor',oso.dataset.oso);pintar();return;}
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    const a=b.dataset;
    const opcion=['juego','actor','ropa','cap'].find(k=>a[k]!==undefined);
    if(opcion){familia.elegir(opcion,a[opcion]);pintar();}
    else if(a.sitio)cambiarLugar(lugaresLente.find(l=>l.id===a.sitio));
    else if(a.plan)entrar(a.plan,b);
    else if(a.carta){carta=a.carta;pintar();}
    else if(a.lluvia){lluvia=Number(a.lluvia);pintar();}
    else if(a.especie)mirarFauna(faunaDeCerca.findIndex(f=>f.id===a.especie));
    else if(a.clima){climaFijo=a.clima;pintar();}
    else if(a.era){
      const mesDia=pase.dia.slice(5);
      dia=a.era+'-'+(mesDia==='02-29'&&Number(a.era)%4!==0?'02-28':mesDia);
      pintar();
    }
    else acciones[b.id.slice(3)]?.();
  });
  oir($('dia'),'change',()=>{if($('dia').validity.valid && $('dia').value){dia=$('dia').value;pintar();}});
  oir($('hora'),'change',()=>{horaFija=$('hora').value?hora($('hora').value):null;pintar();});

  function ir(n) {
    if(plan==='cuento')avanzar(n);
    else if(plan==='canasta')avanzar(accion+n);
    else if(plan==='fauna')mirarFauna((especie+n+faunaDeCerca.length)%faunaDeCerca.length);
    else if(plan==='observatorio'){
      const i=cartasDelCielo.findIndex(c=>c.id===carta);
      carta=cartasDelCielo[(i+n+cartasDelCielo.length)%cartasDelCielo.length].id;
      pintar();
    } else if(!plan)cambiarLugar(lugaresLente[(lugaresLente.indexOf(lugar)+n+lugaresLente.length)%lugaresLente.length]);
  }
  oir(d,'keydown',e=>{
    e.stopPropagation();
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    if(['Escape','BrowserBack','GoBack'].includes(e.key)){e.preventDefault();salir();return;}
    if(e.target.matches('input'))return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      const n=e.key==='ArrowLeft'?-1:1;
      const grupo=e.target.closest('[role="group"]');
      if(grupo && grupo!==vista && grupo.id!=='lv-mapa'){
        const bs=[...grupo.querySelectorAll('button:not([disabled])')];
        if(bs.length)bs[(bs.indexOf(e.target)+n+bs.length)%bs.length].focus();
      } else {
        ir(n);
        if(grupo?.id==='lv-mapa')d.querySelector('#lv-mapa [aria-pressed=true]')?.focus();
      }
    } else if(['ArrowUp','ArrowDown'].includes(e.key)){
      const botones=[...d.querySelectorAll('button:not([disabled]),input')].filter(el=>el.getClientRects().length);
      const n=e.key==='ArrowUp'?-1:1;
      const i=botones.indexOf(e.target);
      botones[(i+n+botones.length)%botones.length]?.focus();
    } else if(!plan && ['+','=','-','0'].includes(e.key)){
      if(e.key==='0')cambiarLugar(lugar);
      else acercar(e.key==='-'?-.4:.4);
    } else return;
    e.preventDefault();
  });
  oir(d,'cancel',e=>{e.preventDefault();salir();});
  // Solo capturar el gesto que empieza sobre la lámina. Una persona
  // que desliza verticalmente sin zoom sigue desplazando el panel.
  let dedoActivo;
  oir(vista,'pointerdown',e=>{
    if(plan || e.button!==0 || !e.isPrimary)return;
    dedoActivo={id:e.pointerId,ix:e.clientX,iy:e.clientY,x,y,r:vista.getBoundingClientRect()};
    vista.setPointerCapture(e.pointerId);
  });
  oir(vista,'pointermove',e=>{
    if(!dedoActivo || dedoActivo.id!==e.pointerId)return;
    const {ix,iy,r,x:ox,y:oy}=dedoActivo;
    if(!vista.hasAttribute('data-pan') && Math.hypot(ix-e.clientX,iy-e.clientY)<5)return;
    vista.toggleAttribute('data-pan',true);
    const f=encuadre(ox+(ix-e.clientX)*ancho/r.width/zoom,oy+(iy-e.clientY)*460/r.height/zoom,ancho,zoom);
    x=f.x+f.w/2;y=f.y+f.h/2;
    if(!ajuste)ajuste=requestAnimationFrame(()=>{ajuste=0;encuadrar();});
  });
  function terminarDedo(e) {
    if(!dedoActivo||e.pointerId!==dedoActivo.id)return;
    const {r}=dedoActivo;dedoActivo=null;
    if(vista.hasAttribute('data-pan')){
      vista.removeAttribute('data-pan');
      lugar=masCerca(x);
      controles();
    } else if(e.type==='pointerup'&&!plan) {
      const f=encuadre(x,y,ancho,zoom);
      const px=f.x+(e.clientX-r.left)*f.w/r.width,py=f.y+(e.clientY-r.top)*f.h/r.height;
      const puerta=[
        ['familia',404,361,57,27],['iglesia',1357,253,75,78],['cafe',1502,264,65,57],['escuela',1736,263,80,62],
        ['estacion',2182,263,166,80],['observatorio',320,235,64,48],
      ].find(([id,a,b,w,h])=>Math.abs(px-a)<=w&&Math.abs(py-b)<=h && (id==='observatorio'?pase.epoca>=2026:!['escuela','estacion'].includes(id)||pase.epoca>=2001));
      if(puerta)entrar(puerta[0],vista);
      else {x=px;y=py;lugar=masCerca(x);acercar(zoom>2?1-zoom:.6);controles();}
    }
  }
  for(const tipo of ['pointerup','pointercancel','lostpointercapture'])oir(vista,tipo,terminarDedo);
  function medir(){
    const nuevo=limiteAncho(vista.clientWidth);
    if(ancho===nuevo)return;
    ancho=nuevo;
    pintar();
  }
  // Las ruedas y las aspas descansan si solo se está viendo la cumbre.
  // Observar las cajas fijas de cada zona evita medirlas al arrastrar.
  const regiones=new IntersectionObserver(entradas=>{
    for(const e of entradas)e.target.toggleAttribute('data-lejos',!e.isIntersecting);
  },{root:vista,rootMargin:'50px'});
  const visible=new IntersectionObserver(([e])=>d.toggleAttribute('data-fuera',!e.isIntersecting));
  visible.observe(vista);
  const tamanos=new ResizeObserver(medir);
  function vigilar() {
    if(raiz.hasAttribute('data-discreto')||raiz.hasAttribute('data-reposo'))d.close();
    else pintar();
  }
  const observador=new MutationObserver(vigilar);
  function detener() {
    clearInterval(turno);turno=null;
    callar();
  }
  function reanudar() {
    if(document.hidden){detener();return;}
    if(!turno)turno=setInterval(pintar,15000);
    pintar();
  }
  oir(document,'visibilitychange',reanudar);
  oir(window,'pagehide',detener);
  oir(window,'pageshow',reanudar);
  for(const evento of ['libro:dia','libro:clima'])oir(window,evento,pintar);
  oir(d,'close',()=>{
    detener();
    baja.abort();
    observador.disconnect();
    tamanos.disconnect();
    visible.disconnect();
    regiones.disconnect();
    cancelAnimationFrame(ajuste);
    delete raiz.dataset.lente;
    d.remove();
    if(origen.isConnected&&!origen.closest('[hidden],dialog:not([open])')&&!raiz.hasAttribute('data-discreto'))enfocar(origen);
  });
  d.toggleAttribute('data-ambiente',ambiente);
  $('tiempo').setAttribute('aria-controls','lv-epoca');
  recordarHora(false);
  callar();
  raiz.dataset.lente='';
  d.showModal();
  medir();
  tamanos.observe(vista);
  observador.observe(raiz,{attributeFilter:['data-media-hora','data-cielo','data-reposo','data-discreto','data-fase-lluvia']});
  reanudar();
  if(iniciar&&planesLente[iniciar])entrar(iniciar,d.querySelector('#lv-planes [data-plan="'+iniciar+'"]'));
  else enfocar(vista);
}
