// Las linternas conservan el centro de la luz de cada tramo de orilla.
import { manguerote } from './casas.js';
export * from '../orilla-mundo.js';
export function capucha(m, x, y, z) {
  m.cil(.26,.085,.23,'#d65d43',{x,y:y+2.62,z,n:9}).esfera(.088,'#ffce5a',{x,y:y+2.78,z,n:8});
  for (let i=0;i<4;i++) m.cil(.021,.02,.43,'#ffce5a',{x:x+.176*Math.cos(i*1.571+.785),z:z+.176*Math.sin(i*1.571+.785),y:y+2.32,n:5});
  for(const k of [.32,.65,1.94]) m.cil(.097,.1,.14,'#dfb97c',{x,y:y+k,z,n:8});
}
export function alMolino(m,v) {
  manguerote(m,1.28,5.48,-.37,.82,-.9);
  m.tubo([[-1.64,3.27,2.12],[0,2.9,2.25],[1.64,3.27,2.12]],.044,'#e9c98b',{n:6,tramos:15});
  for (let i=-1;i<=1;i++) v.esfera(.088,'#ffecaa',{ x:1.52*i,y:2.9+Math.abs(i)*.27,z:2.23,n:7 });
}
