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

// (520, 697) Lo que dice la tabla de la próxima parada, en el letrero del prado: adónde se va y cuánto falta. Dónde va lo decide letrero.js. Se mira al componer la escena y unas
// pocas veces por segundo; se escribe solo si cambió.
export function ponerLetrero(b,parada,sats) {
  if (!b) return;
  const falta=parada?entero(Math.max(0,parada.m-sats)):'', clave=parada?`${parada.m} ${falta}`:'';
  if (b.dataset.dice===clave) return;
  b.dataset.dice=clave;
  b.hidden=!parada;
  if (!parada) { b.replaceChildren(); b.value=''; b.removeAttribute('aria-label'); return; }
  const {id,nombre}=lugarDeParada(parada);
  if (!b.firstChild) b.innerHTML='<span><b></b> <small></small></span>';
  b.querySelector('b').textContent=nombre;
  b.querySelector('small').textContent=`faltan ${falta} sats`;
  b.value=String(parada.m);
  b.dataset.lugar=id;
  // Lo que se oye empieza por lo que se lee, igual: quien le habla al teléfono dice lo que ve.
  b.setAttribute('aria-label',`${nombre}, faltan ${falta} sats para llegar a ${entero(parada.m)} sats. Próxima parada: ir a la orilla`);
}
