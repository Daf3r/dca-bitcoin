// Los posaderos se quedan en tierra y las aves comparten la malla
// articulada de la gaviota del reparto. La quietud detiene el mismo reloj.
import { altura } from './terreno.js';
import { paso } from './forma.js';
import { M, NOGAL, ROBLE, SOGA } from './paleta.js';
import { gaviota } from './vida-marina.js';

// Cada pareja sigue dos elipses trasladadas. Una va un poco más alta. Al
// atardecer pierden radio antes que altura y pliegan las alas al posarse.
const nidos=[
  [15.1,44.7,.73,6.35,3.76,.44,1.31,0],
  [17.41,45.87,.61,6.35,3.76,.44,1.31,.68],
  [54.43,28.65,.76,6.76,4.2,.39,4.3,0],
  [56.97,29.61,.62,6.76,4.2,.39,4.3,.71],
  [28.7,-19.88,.7,8.06,4.19,.37,.16,.37],
];

export function posaderos(m) {
  for(const [x,z] of nidos) {
    const y=altura(x,z);
    m.cilindro([x,y+.63,z],[.204,.143],2.24,ROBLE,M.madera,8);
    m.caja([x,y+1.74,z],[1.13,.146,.51],NOGAL,M.madera,.033);
    for(const h of [1.39,1.49]) m.cilindro([x,y+h,z],.19,.086,SOGA,M.cuerda,9);
  }
}

export function bandada(t) {
  for(const [i,[x,z,s,rx,rz,v,fase,turno]] of nidos.entries()) {
    const pie=altura(x,z)+1.813+.394*s, techo=19.28+turno;
    let abre=0;
    gaviota(t,{
      nombre:'Gaviota del prado '+(i+1), inicio:[x,pie,z],
      mover(g,t,e) {
        const a=t*v+fase, k=paso(.89,.38,e.noche), r=k*k, alto=1-(1-k)**3;
        const u=Math.sin(a), w=Math.cos(a), sube=2*a+.27*turno;
        abre=paso(0,.45,k);
        g.scale.setScalar(s);
        g.position.set(x+r*rx*u,pie+(techo-pie+.67*Math.sin(sube))*alto,z+r*rz*w);
        // El pico acompaña a la tangente, incluso al entrar en el viraje.
        const rumbo=k>0 ? Math.atan2(rz*u,rx*w) : g.rotation.y;
        g.rotation.set(.29*r*(.56+.44*u*u),rumbo,.128*r*Math.cos(sube),'YXZ');
      },
      aleteo(g,t,lado) {
        const a=t*v+fase, baten=paso(-.7,.18,Math.cos(2*a+turno));
        g.rotation.set(-lado*(.19+abre*.49*baten*Math.sin(t*(7.8-s)+i)), -lado*(1-abre)*.93,0,'YXZ');
        g.scale.z=.52+.48*abre;
      },
    });
  }
}
