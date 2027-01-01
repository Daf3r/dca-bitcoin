// Un farol de cada lado por turno. En el puente quedan las cuerdas libres para las manos.
import { camino, largos } from './terreno.js';
import { PISA } from './monte.js';
import { Modelo } from './util.js';

/** (902) Metros de camino donde, del lado que toca, un pasamanos o un poste lo taparía desde la portada: ahí va del otro. */
const DEL_OTRO = [42.9, 73.5, 192.2];
export function sitios() {
  const sitios=[];
  for (let i=4; i<camino.length-4; i++) {
    const {p,w,que}=camino[i];
    if (que && que!=='rama') continue;
    if (camino[i-2].que!==que || camino[i+2].que!==que) continue;
    if (camino[i-2].t.dot(camino[i+2].t)<.82) continue;
    if (p.y>37 && (p.z>6 || p.x<10.5 || p.x>31.7 || p.z<-2)) continue;
    const s=largos[i];
    if (s-(sitios.at(-1)?.s??0)<1.69) continue;
    const d = (que && p.y>37 ? 1.15 : 1.21)*(sitios.length%2 ? 1 : -1)*(DEL_OTRO.some(q => Math.abs(q-s)<.4) ? -1 : 1);
    const x=p.x+w.x*d, z=p.z+w.z*d;
    if (sitios.some(o => (o.x-x)**2+(o.z-z)**2<1.15)) continue;
    sitios.push({x,y:p.y+PISA(s)-.012,z,s});
  }
  return sitios;
}

export const poste = () => new Modelo()
  .cil(.166,.118,.188,'#694f40',{y:.013,n:7})
  .cil(.091,.068,.696,'#395667',{y:.441,n:7})
  .cil(.116,.183,.092,'#d89953',{y:.79,n:7})
  .cil(.116,.114,.289,'#c3ced1',{y:.969,n:7})
  .cil(.249,.045,.155,'#305061',{y:1.19,n:7})
  .esfera(.061,'#ffce5a',{y:1.27,n:5}).geometria();
