// Una sola lámina en el DOM. La proyección vive en esta pestaña, sin
// sincronización, cuenta, escrituras ni audio. El diálogo conserva el foco.
import { sinMovimiento } from './movimiento.js';
import { alIrse } from './ventanas.js';

const iconos = {
  anterior:'M15 5l-7 7 7 7', siguiente:'M9 5l7 7-7 7',
  pausa:'M8 5v14m8-14v14', seguir:'M7 4l12 8-12 8Z',
  lupa:'M18 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 5 6M8 10h6m-3-3v6',
  reducir:'M18 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 5 6M8 10h6',
  postal:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  salir:'M9 6l-6 6 6 6M3 12h11q6 0 6 6',
};

export function proyectar({ n, dibujar, aumento=false, demora=6000, alSalir, sala=null }) {
  const raiz = document.documentElement;
  if (!n || raiz.hasAttribute('data-discreto') || raiz.hasAttribute('data-tv-duerme') || document.getElementById('proyeccion')) return;
  let i=0, zoom=false, pausa=sinMovimiento(), alarma, terminado=false;
  let limite=0, restante=demora, programa=0, actual, animacion, ocultar, ancho;
  const d=document.createElement('dialog');
  d.id='proyeccion';
  d.setAttribute('aria-labelledby','proy-titulo');
  d.innerHTML=`<h2 id="proy-titulo"></h2><figure aria-hidden="true"></figure>
    <div id="proy-mando" role="group" aria-label="Mando de pantalla grande"></div>`;
  const lienzo=d.querySelector('figure'), barra=d.querySelector('div'), titulo=d.querySelector('h2');
  function rotular(b,clave,texto) {
    b.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${iconos[clave]}"/></svg>`;
    b.title=texto;
    b.setAttribute('aria-label',texto);
  }
  function boton(id,nombre,accion) {
    const b=document.createElement('button');
    b.type='button';
    b.id='proy-'+id;
    rotular(b,id,nombre);
    b.onclick=accion;
    barra.append(b);
    return b;
  }
  const anterior=boton('anterior','Anterior',()=>paso(-1));
  const reproducir=boton('pausa','Pausa',alternar);
  const siguiente=boton('siguiente','Siguiente',()=>paso(1));
  const lupa=boton('lupa','Acercar',()=>ampliar(!zoom));
  const postal=sala&&boton('postal','Guardar postal',()=>sala.guardar(actual));
  const salir=boton('salir','Volver',cerrar);
  salir.append('Volver');
  lupa.hidden=!aumento;
  anterior.hidden=reproducir.hidden=siguiente.hidden=n===1;

  // Solo el paseo de la tele ofrece programas. La lupa del resto de la
  // galería conserva sus teclas y su orden de tabulación.
  let canales,cuenta;
  const vistas=()=>sala.programas[programa];
  const anchoEscena=()=>innerWidth>=innerHeight*1.42?816:innerWidth>innerHeight?696:572;
  if(sala){
    canales=document.createElement('div');
    canales.id='proy-programas';
    canales.setAttribute('role','group');
    canales.setAttribute('aria-label','Programas. Arriba y abajo cambian de programa. Izquierda y derecha cambian de escena.');
    for(const [j,g] of sala.programas.entries()){
      const b=document.createElement('button');
      b.type='button';
      b.dataset.canal=g.id;
      b.textContent=g.nombre;
      b.onclick=()=>elegir(j);
      canales.append(b);
    }
    cuenta=document.createElement('span');
    cuenta.id='proy-cuenta';
    cuenta.setAttribute('aria-hidden','true');
    d.prepend(canales);
    lienzo.after(cuenta);
    for(const ev of ['pointermove','pointerdown','focusin'])d.addEventListener(ev,despertar);
    window.addEventListener('resize',ajustar);
  }

  function despertar(){
    clearTimeout(ocultar);
    d.removeAttribute('data-inmersivo');
    if(!terminado&&d.dataset.programa==='reposo'&&!pausa&&!document.hidden&&!sinMovimiento())
      ocultar=setTimeout(()=>d.setAttribute('data-inmersivo',''),6500);
  }
  function elegir(j){
    programa=(j+sala.programas.length)%sala.programas.length;
    const g=vistas();
    d.dataset.programa=g.id;
    n=g.vistas.length;
    demora=g.demora;
    i=g.inicio??0;
    for(const [k,b] of Array.from(canales.children).entries())b.setAttribute('aria-pressed',String(k===programa));
    if(canales.contains(document.activeElement))canales.children[programa].focus();
    if(g.id==='paseo'&&document.activeElement===postal)reproducir.focus();
    despertar();
    paso(0);
  }
  function ajustar(){
    if(!terminado&&actual?.postal&&anchoEscena()!==ancho)pintar();
  }

  // El contador arranca antes de dibujar. El tiempo de pintar no se
  // acumula entre meses y la pausa conserva la fracción sin ver.
  function detener(){
    if(alarma!==undefined){
      clearTimeout(alarma);
      alarma=undefined;
      restante=Math.max(0,limite-performance.now());
    }
  }
  function programar(){
    if(terminado||n<=1||pausa||document.hidden)return;
    limite=performance.now()+restante;
    alarma=setTimeout(()=>paso(1),restante);
  }
  function movimiento(){
    animacion?.soltar();
    animacion=actual?.postal&&raiz.dataset.efectos==='todos'?sala.animar(lienzo):null;
    if(pausa||document.hidden)animacion?.pausar(true);
  }
  function pintar(){
    ancho=anchoEscena();
    actual=sala?vistas().vistas[i](ancho):dibujar(i,zoom);
    titulo.textContent=actual.titulo;
    lienzo.innerHTML=actual.svg;
    if(sala){
      cuenta.textContent=`${i+1} / ${n}`;
      cuenta.style.setProperty('--paso',String((i+1)/n));
      postal.hidden=!actual.postal;
      movimiento();
    }
  }
  function paso(delta){
    detener();
    i=(i+n+delta)%n;
    restante=demora;
    programar();
    pintar();
  }
  function estado(){
    detener();
    d.toggleAttribute('data-pausa',pausa||document.hidden);
    rotular(reproducir,pausa?'seguir':'pausa',pausa?'Continuar':'Pausa');
    animacion?.pausar(pausa||document.hidden);
    despertar();
    programar();
  }
  function alternar(){
    if(n===1)return;
    pausa=!pausa;
    estado();
  }
  function ampliar(valor){
    if(!aumento||valor===zoom)return;
    zoom=valor;
    rotular(lupa,zoom?'reducir':'lupa',zoom?'Alejar':'Acercar');
    paso(0);
  }
  function cerrar(){
    if(terminado)return;
    terminado=true;
    obs.disconnect();
    detener();
    clearTimeout(ocultar);
    animacion?.soltar();
    document.removeEventListener('visibilitychange',estado);
    window.removeEventListener('resize',ajustar);
    d.close();
    alIrse(d,()=>d.remove());
    alSalir?.();
  }
  const obs=new MutationObserver(registros=>{
    if(raiz.hasAttribute('data-discreto')||raiz.hasAttribute('data-tv-duerme')){cerrar();return;}
    if(registros.some(r=>r.attributeName==='data-efectos'&&r.oldValue!==raiz.dataset.efectos)){
      if(sinMovimiento())pausa=true;
      movimiento();
      estado();
    }
  });
  d.addEventListener('keydown',e=>{
    e.stopPropagation();
    despertar();
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Enter'||e.key===' '){
      if(e.repeat)e.preventDefault();
      return;
    }
    const fn={
      ArrowLeft:()=>paso(-1),ArrowRight:()=>paso(1),
      ArrowUp:()=>sala?elegir(programa-1):ampliar(true),
      ArrowDown:()=>sala?elegir(programa+1):ampliar(false),
      Home:()=>paso(-i),End:()=>paso(n-1-i),
      Escape:cerrar,BrowserBack:cerrar,GoBack:cerrar,MediaPlayPause:alternar,
    }[e.key];
    if(!fn)return;
    e.preventDefault();
    if(!e.repeat)fn();
  });
  d.addEventListener('cancel',e=>{e.preventDefault();cerrar();});
  d.addEventListener('close',cerrar);
  obs.observe(raiz,{attributeOldValue:true,attributeFilter:['data-discreto','data-tv-duerme','data-efectos']});
  document.addEventListener('visibilitychange',estado);
  document.body.append(d);
  if(sala)elegir(0);else paso(0);
  estado();
  (n===1?salir:reproducir).autofocus=true;
  d.showModal();
  return cerrar;
}
