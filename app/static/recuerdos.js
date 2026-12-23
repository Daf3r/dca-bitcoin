import {entero,fechaLarga} from './lib.js';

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

// Como máximo ocho paradas a la vista. El campo nativo recorre el libro
// entero y anuncia tanto la fecha como la clase del momento.
function paradas(fila,lista,i) {
  // El centro de cada dibujo coincide con su paso real del campo nativo.
  // En un libro largo se reservan primero el paso elegido y luego los extremos.
  const fin=lista.length-1, distancia=Math.max(1,Math.ceil(fin/7));
  const visibles=[i];
  for (const extremo of [0,fin]) {
    const tramos=Math.floor(Math.abs(extremo-i)/distancia);
    for(let k=1;k<=tramos;k++)visibles.push(i+Math.round(k*(extremo-i)/tramos));
  }
  fila.replaceChildren(...visibles.sort((a,b)=>a-b).map(j=>{
    const hito=document.createElement('span');
    hito.className='rv-hito'+(i===j?' rv-elegido':'');
    hito.style.left=(fin?100*j/fin:50)+'%';
    hito.innerHTML=`<svg viewBox="-1 -1 26 26"><path d="${paisajes[lista[j].arte]}"/></svg>`;
    return hito;
  }));
}

export function presentar(raiz,lista,abrirLibro,abrir) {
  const anterior=raiz.querySelector('[data-anterior]'), siguiente=raiz.querySelector('[data-siguiente]');
  const camino=raiz.querySelector('input'), boton=raiz.querySelector('[data-abrir]');
  const dia=raiz.querySelector('time'), arte=raiz.querySelector('.rv-paisaje');
  const fila=raiz.querySelector('.rv-hitos'), libro=abrirLibro(arte);
  let actual;
  function ir(i) {
    const ficha=lista[i];
    if(!ficha||i===actual)return;
    const sentido=i-(actual??i);
    actual=i;
    anterior.disabled=i===0;
    siguiente.disabled=i===lista.length-1;
    camino.value=String(i+1);
    paradas(fila,lista,i);
    const cuenta=`${i+1} de ${lista.length}`;
    raiz.querySelector('.rv-cuenta').textContent=cuenta;
    dia.textContent=fechaLarga(ficha.fecha);
    dia.dateTime=ficha.fecha;
    raiz.querySelector('.rv-titulo').textContent=ficha.titulo;
    const leyenda=ficha.id!=null?`Compra n.º ${entero(ficha.numero)} · +${entero(ficha.sats)} sats`:'';
    raiz.querySelector('.rv-pie').textContent=leyenda;
    camino.setAttribute('aria-valuetext',[cuenta,dia.textContent,ficha.titulo,leyenda].filter(Boolean).join(' · '));
    boton.querySelector('span').textContent=ficha.id!=null?'Ver comprobante':ficha.carta!=null?'Leer la carta':'Ver en la línea';
    libro.pon(ficha,sentido);
  }
  function avanzar(delta) {
    ir(actual+delta);
    // Si la flecha enfocada deja de estar disponible, continuar con el deslizador.
    if (delta<0?anterior.disabled:siguiente.disabled) camino.focus({preventScroll:true});
  }
  anterior.onclick=()=>avanzar(-1);
  siguiente.onclick=()=>avanzar(1);
  boton.onclick=()=>abrir(lista[actual],boton);
  camino.max=String(lista.length);
  camino.disabled=lista.length===1;
  camino.oninput=()=>ir(camino.valueAsNumber-1);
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
    if(Math.abs(dx)>Math.max(28,Math.abs(dy)*1.5))ir(actual+Math.sign(-dx));
  };
  ir(lista.length-1);
}
