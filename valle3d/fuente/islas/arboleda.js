// Solo en las Islas. La copa usa el nervio, el relieve «hoja» y la corteza
// de deHojas del pulido común. Cada limbo se dobla por el nervio central.
import { copa } from '../arboleda.js';
import { Modelo, semilla } from './util.js';

export * from '../arboleda.js';

export function redondo(semi) {
  const m=new Modelo(), az=semilla(semi);
  const ramas=semi%4===3
    ? [[-.48,1.78,.1,.73],[.16,2.4,-.06,.78],[.68,1.86,.16,.63]]
    : [[0,2.12,0,1],[.72,1.82,.26,.63],[-.64,1.78,-.3,.65]];
  m.tubo([[0,-.12,0],[.057,.55,.03],[-.05,1.1,0],[.02,1.7,.03]],
    t=>.17-.08*t+.1*(1-t)**6,'#7a5438',{n:6,tramos:5,tapas:false});
  for(const [x,y,z] of ramas) {
    if(Math.abs(x)<.2) continue;
    m.tubo([[0,1,0],[x*.86,y-.13,z*.86]],.066,'#7a5438',{n:4,tramos:1,tapas:false});
  }
  // El volumen interior da sombra y la punta clara sobresale del contorno.
  copa(m,ramas,az,{n:30,talla:.264,ancho:.268,abajo:-.57,
    tonos:['#718674','#c3d3bd','#ffffff']});
  return m.geometria();
}
