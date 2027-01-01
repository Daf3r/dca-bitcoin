// El quinqué alto en cada curva es alumbrado de calle. Los pequeños
// faroles del libro conservan su sitio, su cómputo y su propia luz.
import { camino, largos, altura } from './terreno.js';
import { M, MAR, LATON, NOGAL, ROBLE, SOGA } from './paleta.js';
import { farol } from './enseres-barco.js';

// Distancia sobre el camino y margen. El gancho mira siempre a la senda.
const curvas=[[38.5,1],[45.3,-1],[54.5,1],[61.8,-1],[69.4,1],[77.4,-1]];
export function farolas(m,halos) {
  for(const [s,l] of curvas) {
    const {p,w}=camino[largos.findIndex(d=>d>=s)];
    const x=p.x+w.x*l*3.21, z=p.z+w.z*l*3.21, y=altura(x,z);
    m.en([x,y,z],[0,Math.atan2(w.z*l,-w.x*l),0],()=>{
      m.cilindro([0,.12,0],[.42,.29],.81,ROBLE,M.madera,8);
      m.cilindro([0,1.82,0],[.146,.101],2.73,NOGAL,M.madera,8);
      m.cilindro([0,.53,0],.294,.183,MAR,M.pintura,8);
      for(const h of [.36,.74,2.49,2.94]) m.cilindro([0,h,0],h<.5?.343:h<1?.168:.147,.067,SOGA,M.cuerda,8);
      m.palo([0,2.4,0],[.66,3.01,0],.081,ROBLE,M.madera,6);
      m.caja([.438,3.02,0],[1.52,.155,.199],MAR,M.pintura,.031);
      m.bola([0,3.19,0],.142,LATON,M.laton,7);
      m.cilindro([1.03,2.878,0],.044,.316,ROBLE,M.hierro,6);
      farol(m,[1.03,1.665,0],1.24);
    });
    halos.push([x-1.03*l*w.x,y+2.124,z-1.03*l*w.z,3.78]);
  }
}
