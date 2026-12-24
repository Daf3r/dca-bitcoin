// Seis escalas pequeñas del camino. La ilustración conserva su identidad
// cuando pasa de tercera a segunda y a primera. Sin datos ni identificadores
// en el dibujo, que se comparte entre el sendero y el mapa.
import { entero, textoMeta } from './lib.js';
import { lugares } from './rumbo.js';
import { lugarDeParada } from './orilla.js';
import { foto } from './foto.js';

export { lugarDeParada };

// Las visitas son las únicas que visten al guía. El cartel indica el futuro.
// (516) Si el último lugar no tiene traje propio, sigue con el del anterior.
export function trajeDeRuta(ruta) {
  for (let i=ruta.pasadas.length-1;i>=0;i--) {
    const {id}=lugarDeParada(ruta.pasadas[i]);
    if (lugares.some(([l])=>l===id)) return id;
  }
  return 'senda';
}

// (455) Cada lugar, en 3D. Las seis fotos salen de una sola franja (valle3d/fuente/lugares.js): tres seguidas encajan una con otra.
export const fotoParada=(p,clase='')=>{const {id}=lugarDeParada(p); return foto(`lugar-${id}`,[480,453],`ru-lugar pa-${id}${clase && ` ${clase}`}`);};
/** Un tramo de la franja con lo que se mueve en él: el fondo sin el actor, el actor y lo que pasa por delante. Las capas se piden solo al verse. */
export const tramoVivo=p=>{const {id}=lugarDeParada(p); return `<span class="foto foto-lugar-${id} ru-lugar pa-${id}">${id==='cristal'?'':`<i class="vivo vivo-${id}"><i></i><i></i>${id==='cabina'||id==='molino'?'':'<i></i>'}</i>`}</span>`;};

// El botón ocupa su propia repisa. No mueve al escalador, la familia,
// la cumbre ni sus áreas táctiles. Se coloca al componer el relieve, nunca
// durante los fotogramas de la subida, del tiempo o de la cotización.
const fuera=(x,y,w,h,[l,t,r,b],gap=4)=>x+w+gap<=l || x>=r+gap || y+h+gap<=t || y>=b+gap;
function repisa({W,H,p,base,cajas,senda},w,h) {
  let mejor=null;
  for(const lado of [-1,1]) {
    for(let alto=0;alto<=126;alto+=6) for(const dy of alto?[-alto,alto]:[0]) {
      const y=Math.round(p.y-h+dy);
      if(y<5 || y+h>Math.min(H-6,base+8)) continue;
      for(let dx=12;dx<=160;dx+=9) {
        const x=Math.round(p.x+(lado>0?dx:-w-dx));
        if (x<6||x+w>W-6) break;
        const costo=dx+Math.abs(dy)*1.09+(dy>24?9:0);
        if(mejor&&mejor.costo<=costo) break;
        if(cajas.some(q=>!fuera(x,y,w,h,q))) continue;
        if(senda.some(q=>!fuera(x,y,w,h,q,7))) continue;
        mejor={x,y,w,h,lado,costo};
        break;
      }
    }
  }
  return mejor;
}

// Medir con la placa y la plaza. Montar solo cuando ya se conoce
// el espacio exacto de la familia y de sus adornos en la cumbre.
export function ponerPoste(b,parada,{host,W,H,p,yo,k,by,placa,camino,L,l,tren,papel}) {
  const escena=host.parentElement;
  const {left,top}=host.getBoundingClientRect();
  const cajas=[[yo.x-24*k,yo.y-43*k,yo.x+24*k,yo.y+8*k]];
  // El último punto del cordel también debe respetar el nombre.
  if (placa) cajas.push([placa.x-6,placa.y-4,placa.x+placa.w+6,placa.y+placa.h+4]);
  const reserva='.cima,.saldo,.m-bandera,#m-agua,#m-fauna,#m-pueblo,#m-etiquetas text,#m-etiquetas rect,#m-eco .eco-anillo,#m-campos .campo-ico,#m-campos .banderin';
  for (const el of escena.querySelectorAll(reserva)) {
    const r=el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    cajas.push([r.left-left,r.top-top,r.right-left,r.bottom-top]);
    // Un titular bajo el saldo, incluso si el saludo llega más tarde.
    if (W<1100 && el.classList.contains('saldo'))
      cajas.push([r.left-left,r.bottom-top,r.left-left+154,r.bottom-top+(H<625?30:40)]);
  }
  // El tren debe verse también al pasar por detrás de la cota.
  if (tren) cajas.push([tren.x,tren.y,tren.x+tren.w,tren.y+tren.h]);
  if (papel) cajas.push(papel);
  const senda=[];
  for (let i=Math.max(0,l-220);i<=Math.min(L,l+220);i+=10) {
    const {x,y}=camino.getPointAtLength(i);
    senda.push([x,y,x,y]);
  }
  return osos=>dibujarPoste(b,parada,escena,{W,H,p,base:by,cajas:[...cajas,...osos],senda});
}

function dibujarPoste(b,parada,escena,geo) {
  const {p,cajas}=geo;
  const cifra=textoMeta(parada.m,false);
  const {id,nombre}=lugarDeParada(parada);
  // Una cota con ocho decimales de BTC ocuparía casi todo el cielo
  // en móvil. El nombre del lugar cabe sin redondear una llegada.
  const corto=nombre.split(' ')[0];
  // Las paradas fraccionarias conservan todos sus dígitos. Si no
  // cabe la unidad, primero se prueba la cifra sola y después el lugar.
  const unidad=parada.m<1e8 ? (parada.m===1?' sat':' sats') : '';
  const buscar=texto=>{
    const w=Math.max(68,Math.ceil(texto.length*8.7)+26);
    const grande=repisa(geo,w,62);
    if (grande && grande.costo<=45) return grande;
    const chica=repisa(geo,w,48);
    return !grande || (chica && chica.costo+9<grande.costo) ? chica : grande;
  };
  let rotulo=cifra.length>11?corto:cifra+unidad;
  let sitio=buscar(rotulo);
  if (!sitio && rotulo===cifra+unidad && unidad) {
    rotulo=cifra;
    sitio=buscar(rotulo);
  }
  if (!sitio && corto.length<rotulo.length) {
    rotulo=corto;
    sitio=buscar(rotulo);
  }
  if(!sitio) {
    b.hidden=true;
    b.replaceChildren();
    b.value='';
    b.removeAttribute('aria-label');
    b.removeAttribute('title');
    delete b.dataset.lugar;
    return;
  }
  const {x,y,w,h,lado}=sitio;
  b.value=String(parada.m);
  b.title=`${nombre} · ${entero(parada.m)} sats`;
  b.setAttribute('aria-label',`${rotulo}. Próxima parada, ${nombre}. ${entero(parada.m)} sats. Abrir mapa.`);
  b.dataset.lugar=id;
  b.toggleAttribute('data-corto',h<60);
  b.toggleAttribute('data-derecha',lado<0);
  b.style.left=x+'px'; b.style.top=y+'px'; b.style.width=w+'px';
  const palo=b.querySelector('b');
  if (!palo || palo.textContent!==rotulo || b.querySelector('.pa-'+id)===null) {
    b.innerHTML=`<i aria-hidden="true"></i>${fotoParada(parada)}<b></b>`;
    const etiqueta=b.querySelector('b');
    if (unidad && rotulo===cifra+unidad) {
      const sufijo=document.createElement('small');
      sufijo.textContent=unidad;
      etiqueta.append(cifra,sufijo);
    } else etiqueta.textContent=rotulo;
  }
  // Un cordel corto hasta la cota. Si la cota cae justo detrás de
  // una figura, se llega hasta el borde y se deja su silueta intacta.
  const sx=w/2,sy=h-15;
  const angulo=Math.atan2(p.y-y-sy,p.x-x-sx);
  const distancia=Math.hypot(p.x-x-sx,p.y-y-sy);
  let largo=0;
  for (;largo<distancia;largo+=2) {
    const a=x+sx+largo*Math.cos(angulo),c=y+sy+largo*Math.sin(angulo);
    if (cajas.some(q=>!fuera(a,c,1,1,q,2))) break;
  }
  const linea=b.querySelector('i');
  // No dejar una bolita suelta entre «Tú» y la punta del letrero.
  const borde=Math.min(sx/Math.abs(Math.cos(angulo)),(angulo>0?15:9)/Math.abs(Math.sin(angulo)));
  linea.hidden=largo<borde+14 || distancia>155;
  linea.style.width=largo+'px';
  linea.style.transform=`rotate(${angulo}rad)`;
  b.hidden=false;
  // La señal puede quedar por encima o por debajo de una bandera.
  // Insertarla a su altura real mantiene Tab en el sentido de lectura
  // y la tarjeta que abre una bandera queda después de las señales.
  const caja=escena.querySelector('#m-banderas');
  if (caja) {
    const despues=[...caja.querySelectorAll('.m-bandera')].find(e=>parseFloat(e.style.top)>y)
      ?? caja.querySelector('#m-tarjeta');
    if (b.parentNode!==caja || b.nextElementSibling!==despues) {
      const foco=b===document.activeElement;
      caja.insertBefore(b,despues);
      if (foco) b.focus({preventScroll:true});
    }
  }
  return rotulo!==corto;
}
