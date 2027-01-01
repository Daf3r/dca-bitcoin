// El barco, las islas de paso y la laguna alta comparten el reloj del Libro.
import * as T from 'three';
import { barco } from './barco.js';
import { astillero } from './astillero.js';
import { U } from './materiales.js';
import { campamentos } from './campamentos.js';
import { logros, reunir } from './alcanzados.js';
import { islotes } from './islotes.js';
import { escalas, marcarRumbo } from './escalas.js';
import { farolas } from './farolas.js';
import { quienesNavegan } from './guiones-mundo.js';
import { bandada, posaderos } from './gaviotas.js';
import { aguasAltas, pecesDeLuna } from './laguna-alta.js';

import { canaleta } from './rio-vivo.js';
import { loma } from './loma.js';
export { rio } from './rio-vivo.js';
export const caminoEncendido = aguasAltas;
// (902) La tripulación va y viene, y sus caras las da quien la mueve (guardia-islas.js). Aquí iban los 21 puestos, casi todos vacíos, y el letrero de «Tú» se quedaba sin sitio.
export const caras = () => [];

// Una instancia por escena, incluso con la tele y las herramientas de fotos abiertas a la vez.
const montajes=new WeakMap();
export function refugiosDe(escena) {
  for(const m of escena.children) if(montajes.has(m)) return montajes.get(m);
}
export const barcoDe = escena => refugiosDe(escena)?.barco;

export function refugios() {
  const nave=barco({compacto:true,orilla:bandada}), velas=nave.grupo.getObjectByName('telas');
  const t=astillero(velas.material,1);
  const malla=t.pieza('islotes de paso',islotes);
  const halos=[[-17.4,24.7,13.8,3.3],[9.4,54,-11,3.6]];
  const senda=t.pieza('sendero de las islas',m=>{
    escalas(m);
    farolas(m,halos);
    posaderos(m);
    canaleta(m);
    loma(m);
  });
  marcarRumbo(nave.grupo);
  malla.add(senda,nave.grupo);
  const banderas=new T.Group(), vidrio=new T.Group();
  pecesDeLuna(t);
  banderas.add(campamentos(t));
  const animar=t.terminar();
  // Sacamos primero el barco. Una búsqueda recursiva encontraría sus propias telas.
  t.grupo.remove(malla);
  const pano=reunir(velas,t.grupo.getObjectByName('telas'));
  banderas.userData.pano=pano;
  const alDia=logros(pano.material);
  vidrio.add(t.grupo);
  const estado={};
  let primera=true;
  function mover(tiempo,dia={},quieto=false) {
    const reloj=quieto?0:tiempo;
    estado.viento=dia.viento??1;
    pano.skeleton.bones[1].rotation.z=-.42*reloj*T.MathUtils.clamp(estado.viento,0,1);
    estado.mojado=dia.mojado??U.uMojado.value;
    estado.lluvia=U.uLluvia.value;
    estado.noche=dia.noche??U.uNoche.value;
    estado.segundo=dia.segundo??quienesNavegan(malla)?.segundo??dia.alAbrir;
    estado.apagon=!!dia.apagon;
    estado.luna=dia.luna??0;
    estado.quieto=quieto;
    alDia(reloj,estado,primera || dia.deUna);
    primera=false;
    nave.mover(reloj,estado);
    animar(reloj,estado);
  }
  mover(0);
  primera=true;
  const ref={ malla,vidrio,banderas,halos,barco:nave,mover };
  montajes.set(malla,ref);
  return ref;
}
