// Una sola lámina en el DOM. La proyección vive en esta pestaña, sin
// sincronización, cuenta, escrituras ni audio. El diálogo conserva el foco.
import { sinMovimiento } from './movimiento.js';

const iconos = {
  anterior:'M15 5l-7 7 7 7', siguiente:'M9 5l7 7-7 7',
  pausa:'M8 5v14m8-14v14', seguir:'M7 4l12 8-12 8Z',
  lupa:'M18 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 5 6M8 10h6m-3-3v6',
  reducir:'M18 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 5 6M8 10h6',
  salir:'M9 6l-6 6 6 6M3 12h11q6 0 6 6',
};

export function proyectar({ n, dibujar, aumento=false, demora=6000, alSalir }) {
  const raiz = document.documentElement;
  if (!n || raiz.hasAttribute('data-discreto') || document.getElementById('proyeccion')) return;
  let i=0, zoom=false, pausa=sinMovimiento(), alarma, terminado=false;
  const d=document.createElement('dialog');
  d.id='proyeccion';
  d.setAttribute('aria-labelledby','proy-titulo');
  d.innerHTML=`<h2 id="proy-titulo"></h2><figure aria-hidden="true"></figure>
    <div role="group" aria-label="Mando de pantalla grande"></div>`;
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
  const salir=boton('salir','Volver',cerrar);
  salir.append('Volver');
  lupa.hidden=!aumento;
  anterior.hidden=reproducir.hidden=siguiente.hidden=n===1;

  function programar() {
    clearTimeout(alarma);
    if (!terminado && n>1 && !pausa && !document.hidden)
      alarma=setTimeout(()=>paso(1),demora);
  }
  function paso(delta) {
    i=(i+n+delta)%n;
    const lamina=dibujar(i,zoom);
    titulo.textContent=lamina.titulo;
    lienzo.innerHTML=lamina.svg;
    programar();
  }
  function estado() {
    d.toggleAttribute('data-pausa',pausa);
    rotular(reproducir,pausa?'seguir':'pausa',pausa?'Continuar':'Pausa');
    programar();
  }
  function alternar() {
    if(n===1)return;
    pausa=!pausa;
    estado();
  }
  function ampliar(valor) {
    if (!aumento || valor===zoom) return;
    zoom=valor;
    rotular(lupa,zoom?'reducir':'lupa',zoom?'Alejar':'Acercar');
    paso(0);
  }
  function cerrar() {
    if(terminado)return;
    terminado=true;
    obs.disconnect();
    clearTimeout(alarma);
    document.removeEventListener('visibilitychange',programar);
    d.close();
    d.remove();
    alSalir?.();
  }
  const obs=new MutationObserver(()=>{
    if(raiz.hasAttribute('data-discreto') || raiz.hasAttribute('data-tv-duerme')) cerrar();
  });
  d.addEventListener('keydown',e=>{
    e.stopPropagation();
    if (e.ctrlKey||e.metaKey||e.altKey) return;
    if (e.key==='Enter' || e.key===' ') {
      if(e.repeat)e.preventDefault();
      return;
    }
    const fn={
      ArrowLeft:()=>paso(-1), ArrowRight:()=>paso(1),
      ArrowUp:()=>ampliar(true), ArrowDown:()=>ampliar(false),
      Escape:cerrar, BrowserBack:cerrar, GoBack:cerrar, MediaPlayPause:alternar,
    }[e.key];
    if (!fn) return;
    e.preventDefault();
    if (!e.repeat) fn();
  });
  d.addEventListener('cancel',e=>{ e.preventDefault(); cerrar(); });
  d.addEventListener('close',cerrar);
  obs.observe(raiz,{attributeFilter:['data-discreto','data-tv-duerme']});
  document.addEventListener('visibilitychange',programar);
  document.body.append(d);
  paso(0);
  estado();
  (n===1 ? salir : reproducir).autofocus=true;
  d.showModal();
  return cerrar;
}
