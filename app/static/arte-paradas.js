// Seis escalas pequeñas del camino. La ilustración conserva su identidad
// cuando pasa de tercera a segunda y a primera. Sin datos ni identificadores
// en el dibujo, que se comparte entre el sendero y el mapa.
import { entero } from './lib.js';
import { lugares } from './rumbo.js';
import { conFoto, lugarDeParada } from './orilla.js';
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

/** (455, 518) La foto de un lugar del paseo; de los que aún no se hacen, el prado. */
export const fotoParada=(p,clase='')=>{const {id}=lugarDeParada(p); return foto(`lugar-${conFoto(id)?id:'prado'}`,[480,453],`ru-lugar pa-${id}${clase && ` ${clase}`}`);};

// (520) El letrero del prado: la puerta de la orilla. Dice adónde se va y cuánto falta; el poste es una pieza del valle (o, con el 3D encendido,
// está plantado en el prado). Se escribe al componer la escena y cuando cambia el libro, nunca en cada cuadro.
export function ponerLetrero(b,parada,sats) {
  if (!b) return;
  b.hidden=!parada;
  if (!parada) { b.replaceChildren(); b.value=''; b.removeAttribute('aria-label'); return; }
  const {id,nombre}=lugarDeParada(parada), falta=entero(Math.max(0,parada.m-sats));
  if (!b.firstChild) b.innerHTML='<span><b></b> <small></small></span><i class="pz pz-poste" aria-hidden="true"></i>';
  b.querySelector('b').textContent=nombre;
  b.querySelector('small').textContent=`faltan ${falta}`;
  b.value=String(parada.m);
  b.dataset.lugar=id;
  // Lo que se oye empieza por lo que se lee, igual: quien le habla al teléfono dice lo que ve.
  b.setAttribute('aria-label',`${nombre}, faltan ${falta} sats para llegar a ${entero(parada.m)} sats. Próxima parada: ir a la orilla`);
}
/** Su sitio en la portada dibujada: en el prado, a la izquierda del animal que visita. En el teléfono no cabe el nombre entre la plaza y el animal:
 * queda el poste, en la orilla derecha, y el animal le hace lugar. */
export function sitioLetrero(W,H,fauna) {
  const corto=W<700, lado=corto?52:64;
  if (corto) return {corto,x:W-6,y:H-lado-4,alto:lado,fauna:{...fauna,x:Math.min(fauna.x,W-lado-10-fauna.lado)}};
  // En ancho, el saludo del día sale abajo a la derecha: el letrero queda por encima.
  return {corto,x:fauna.x-10,y:H-lado-30,alto:lado,fauna};
}
