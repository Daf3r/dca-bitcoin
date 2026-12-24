import {entero,fechaCorta,fechaLarga} from './lib.js';

// La portada de Línea admite solo hitos ocurridos. La instantánea de hoy
// sigue en la cronología completa. Las notas y cartas no salen en portada.
export function recuerdos(items, eventos) {
  const orden = new Map(), dias = new Map();
  for (const c of items) {
    if (c.tipo === 'venta') continue;
    const compra = { id:c.id, numero:orden.size+1, sats:c.sats };
    orden.set(c.id,compra);
    if (!dias.has(c.fecha)) dias.set(c.fecha,[]);
    dias.get(c.fecha).push(c);
  }
  const escenas = {primera:'primera',extra:'lluvia',racha:'racha',carta:'carta'};
  // Cada campamento tiene su página: la cabaña, la torre del vigía y, de los diez millones en adelante, la cumbre. Las etapas se turnan
  // tres sitios del valle, para que un libro con muchas no repita siempre el mismo.
  const camino = ['sendero','muelle','tren'];
  let vueltas = 0;
  const salida = [];
  for (const [posicion,e] of eventos.entries()) {
    if (e.clase==='hoy') continue;
    // Una venta posterior no borra el primer cruce. El orden del libro
    // resuelve también dos compras el mismo día y varias metas de una vez.
    const id = e.compra ?? (e.m && dias.get(e.fecha)?.find(c=>c.satsAcum>=e.m && c.satsAcum-c.sats<e.m)?.id);
    const arte = e.clase==='hito' ? (e.m>=1e7?'cumbre':e.m>=1e6?'torre':'campamento')
      : ['etapa','paso','pasos'].includes(e.clase) ? camino[vueltas++%3] : escenas[e.clase] ?? (id==null?'bosque':'racha');
    salida.push({posicion,clase:e.clase,arte,fecha:e.fecha,titulo:e.titulo,meta:e.m,carta:e.carta,...orden.get(id)});
  }
  return salida;
}

const paisajes = {
  primera:'M12 21v-4M3 17l5-6H5l4-5H7l5-6 5 6h-2l4 5h-3l5 6Z',
  sendero:'M1 18l7-10 3 3 5-8 7 15-7-9-3 6-5-3Z',
  campamento:'M5 22V2q4-2 9 0t8 1v10q-4 1-8-1t-9 0',
  torre:'M6 22l2-10h8l2 10h-3l-1-6h-4l-1 6ZM6 11V6h12v5ZM4 5l8-4 8 4Z',
  cumbre:'M1 21 10 8l3 4 2-3 8 12ZM10 7V0l6 2-6 2Z',
  muelle:'M2 16h20l-3 5H5ZM11 14V2l8 12Z',
  tren:'M3 17V5h9v6h5V6h4v11ZM4 20a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M15 20a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  racha:'M1 19v-5a11 10 0 0 1 22 0v5h-4a7 6 0 0 0-14 0ZM1 6v4M6 3v4M12 1v4M18 3v4M23 6v4',
  bosque:'M12 21V9m0 6L8 9m4 3 4-5M4 12Q0 4 8 4q4-7 9-1 9 0 5 9-3 6-10 4-8 3-8-4Z',
  lluvia:'M1 13a11 10 0 0 1 22 0q-3-3-6 0-5-3-10 0-3-3-6 0M12 1v18q3 5 5-1',
  carta:'M2 5h20v14H2ZM2 5l10 8L22 5',
};

const A_LA_VISTA = 5;
const icono = (arte) => `<svg viewBox="-1 -1 26 26" aria-hidden="true" focusable="false"><path d="${paisajes[arte]}"/></svg>`;

/**
 * El libro abierto y su índice (504): `raiz` lleva la página y sus flechas; `indice`, los recuerdos del año, del último al primero. Con muchos
 * se ven cinco, los de alrededor del abierto. Devuelve cómo ir a un año. `alCambiar` avisa del año que se está leyendo.
 */
export function presentar(raiz,indice,lista,abrirLibro,abrir,alCambiar) {
  const anterior=raiz.querySelector('[data-anterior]'), siguiente=raiz.querySelector('[data-siguiente]');
  const boton=raiz.querySelector('[data-abrir]'), dia=raiz.querySelector('time'), arte=raiz.querySelector('.rv-paisaje');
  const libro=abrirLibro(arte), anioDe=(f)=>Number(f.fecha.slice(0,4));
  // `actual` es el recuerdo abierto; en un año sin recuerdos cae entre dos (k + .5), y las flechas siguen llevando a los vecinos.
  let actual=-1, anio=0, todos=false;
  function listar() {
    const suyos=lista.map((_,i)=>i).filter(i=>anioDe(lista[i])===anio).reverse();
    const foco=indice.contains(document.activeElement);
    const lugar=Math.max(0,suyos.indexOf(actual));
    const desde=todos?0:Math.max(0,Math.min(lugar-2,suyos.length-A_LA_VISTA));
    const filas=suyos.slice(desde,todos?undefined:desde+A_LA_VISTA).map(i=>{
      const b=document.createElement('button'),f=lista[i],t=document.createElement('time'),n=document.createElement('span');
      b.type='button';
      b.className='rv-fila';
      b.setAttribute('aria-pressed',String(i===actual));
      b.innerHTML=icono(f.arte);
      t.dateTime=f.fecha;
      t.textContent=fechaCorta(f.fecha);
      n.textContent=f.titulo;
      b.append(t,n);
      b.onclick=()=>ir(i);
      return b;
    });
    if(suyos.length>A_LA_VISTA) {
      const b=document.createElement('button');
      b.type='button';
      b.className='enlace rv-todos';
      b.setAttribute('aria-expanded',String(todos));
      b.textContent=todos?'Ver menos':`Ver los ${suyos.length} recuerdos`;
      b.onclick=()=>{ todos=!todos; listar(); indice.querySelector('.rv-todos').focus({preventScroll:true}); };
      filas.push(b);
    }
    indice.replaceChildren(...filas);
    if(foco)indice.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  }
  function pon(ficha,titulo,leyenda,sentido) {
    anterior.disabled=actual<=0;
    siguiente.disabled=actual>=lista.length-1;
    raiz.querySelector('.rv-titulo').textContent=titulo;
    raiz.querySelector('.rv-pie').textContent=leyenda;
    boton.hidden=!ficha.titulo;
    listar();
    libro.pon(ficha,sentido);
  }
  function ir(i) {
    const ficha=lista[i];
    if(!ficha||i===actual)return;
    const sentido=i-actual, otro=anioDe(ficha);
    if(otro!==anio)todos=false;
    actual=i;
    anio=otro;
    raiz.querySelector('.rv-cuenta').textContent=`${i+1} de ${lista.length}`;
    dia.textContent=fechaLarga(ficha.fecha);
    dia.dateTime=ficha.fecha;
    boton.textContent=ficha.id!=null?'Ver comprobante':ficha.carta!=null?'Leer la carta':'Ver en el camino';
    pon(ficha,ficha.titulo,ficha.id!=null?`Compra n.º ${entero(ficha.numero)} · +${entero(ficha.sats)} sats`:'',sentido);
    alCambiar(anio);
  }
  function irAnio(nuevo) {
    if(nuevo===anio)return;
    const ultimo=lista.findLastIndex(f=>anioDe(f)===nuevo);
    if(ultimo>=0) { ir(ultimo); return; }
    const sentido=nuevo-anio;
    actual=lista.findLastIndex(f=>anioDe(f)<nuevo)+.5;
    anio=nuevo;
    todos=false;
    raiz.querySelector('.rv-cuenta').textContent='';
    dia.textContent='';
    dia.removeAttribute('datetime');
    pon({arte:'bosque',fecha:String(nuevo)},`Sin recuerdos en ${nuevo}`,'',sentido);
  }
  function avanzar(delta) {
    ir(delta<0?Math.ceil(actual)-1:Math.floor(actual)+1);
    // Si la flecha enfocada deja de estar disponible, el foco sigue en la otra.
    if(delta<0&&anterior.disabled)siguiente.focus({preventScroll:true});
    if(delta>0&&siguiente.disabled)anterior.focus({preventScroll:true});
  }
  anterior.onclick=()=>avanzar(-1);
  siguiente.onclick=()=>avanzar(1);
  boton.onclick=()=>abrir(lista[actual],boton);
  let inicio;
  arte.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    inicio={x:e.clientX,y:e.clientY};
    arte.setPointerCapture(e.pointerId);
  };
  arte.onpointercancel=()=>{inicio=null;};
  arte.onpointerup=e=>{
    if(!inicio||!e.isPrimary)return;
    const dx=e.clientX-inicio.x,dy=e.clientY-inicio.y;
    inicio=null;
    if(Math.abs(dx)>Math.max(28,Math.abs(dy)*1.5))ir(dx>0?Math.ceil(actual)-1:Math.floor(actual)+1);
  };
  return {irAnio};
}
