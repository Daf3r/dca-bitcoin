import { casco } from './casas.js';
export { pebetero, adornaArco } from '../ribera.js';

// El letrero queda bajo una pequeña quilla con la proa mirando al paseo.
export function postes(m, an) {
  m.en({ y:3.62, z:-.1 }, () => casco(m,an/2+.12,.5,.62,'#e2735a','#b5503f',1,{filas:4,timon:false,t0:.62,lanza:.5}));
  for (const x of [-1.75,1.75]) {
    m.cil(.15,.13,4.1,'#79432a',{x,y:1.55,z:-.2,n:9});
    for (const d of [.47,.57,.67,3.44]) m.cil(.19,.19,.09,'#e9c98b',{x,y:d,z:-.2,n:9});
  }
}
const tonos = ['#d8b083','#d2a676','#deb98d','#cda06f'];
export const SENDA = {
  piso:'#a0683f', canto:'#bd8455', raya:null,
  losas(m,pts,a,b,x0,paso,k) {
    for (let i=a;i<b;i++) {
      const {p,t}=pts[i],d=pts[i+1].p, fase=i+Math.round(x0/paso);
      m.caja(paso-.028,.04,1.36*k,tonos[(fase*7+(fase>>2))&3],{
        x:(p.x+d.x)/2, y:(p.y+d.y)/2+.086, z:(p.z+d.z)/2,
        ry:-Math.atan2(t.z,t.x), rz:Math.atan2(d.y-p.y,paso),
      });
    }
  },
};
