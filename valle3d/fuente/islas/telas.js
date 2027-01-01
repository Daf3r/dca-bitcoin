import { EJE, TAU, mezcla } from './forma.js';
import { M, CREMA, CORAL, TURQ, SOL, LILA, ROBLE, LATON, SOGA } from './paleta.js';
import { soga } from './enseres-barco.js';

function vela(m,[a,b,c,d],h,colores,primera,recoge=0) {
  // Las costuras siguen a cada franja. El puño de escota y los otros tres amarres no se mueven.
  const n = m.detalle ? 16 : 9;
  for (let i = 0; i < 7; i++) {
    m.paño(n,3,(u,k) => {
      const v = (i+k)/7;
      const [x,y,z] = a.map((q,j) => mezcla(mezcla(q,b[j],u),mezcla(d[j],c[j],u),v));
      const arco = Math.sin(u*Math.PI), panza = arco*Math.sin(Math.PI*(.91*v+.045));
      const fleco = Math.cos(12*u*Math.PI)*(.1+(i === 0 ? .025 : 0));
      // Junto a la cofa el borde se recoge por detrás del cesto. Se anula
      // en los dos puños, por lo que no cambia ningún punto de amarre.
      const pliegue = recoge*Math.sin(v*Math.PI)*(1-u)**3;
      return [x+.23*panza-.84*pliegue,y-arco*.32*(1-v),z+panza*(h+fleco)-.56*pliegue,u,v,panza*.39,(primera+i)*.001];
    },colores[i],M.vela);
  }
}
// El número de meta viaja con el paño. El de la cofa es una señal sin bordado.
export function bandera(m,p,w,h,meta=0) {
  m.paño(12,4,(u,v) => {
    const cola = .23*Math.pow(u,5)*(1-Math.abs(2*v-1));
    return [p[0]+w*(u-cola),p[1]+h*(v-.5)+u*.11*Math.sin(6*u),p[2]+u*.36*Math.sin(8*u),
      meta?u:u*w,meta?v:v*h,u*.39,-meta];
  },meta?'#ff7718':CORAL,meta?M.meta:M.lona);
}
export function tender(t,m,a,b) {
  const en = soga(m,a,b,.33,.037);
  const tintes = [CREMA,'#f59a86','#bfe3e8',SOL,CREMA,LILA];
  for (let i = 0; i < 6; i++) {
    const k = (i+.7)/6.4, h = [1.15,.82,1.04,.88,1,.9][i];
    const w = (.38+.084*(i%2))/6.4;
    t.telas.paño(5,5,(u,v) => {
      const [x,y,z] = en(k+w*(u*2-1));
      return [x+.11*v,y-h*v+.03*v*Math.sin(7*u),z+.07*v*Math.cos(10*u),u,v,.47*v];
    },tintes[i],M.lona);
    for (const s of [-.82,.82]) m.caja(en(k+s*w),[.072,.2,.09],ROBLE);
  }
}
export function aparejo(t,m) {
  const l = t.telas;
  vela(l,[[29.1,50.2,-14.5],[15.2,51,-13],[19.2,60.6,-13.6],[29.1,59.6,-14.5]],
    1.7,[CORAL,CREMA,CORAL,CREMA,CORAL,CREMA,CORAL],1,.48);
  const estay = u => [mezcla(29.6,66.4,u),mezcla(60.2,45.6,u),mezcla(-14.6,-9.4,u)];
  const [x,y,z] = estay(.84);
  vela(l,[[42.2,49,-11.2],[x,y,z],[x-.3,y+.3,z],estay(.1)],2,
    [SOL,SOL,'#ffedbd',SOL,SOL,SOL,SOL],8);
  vela(l,[[31.6,49.6,-15],[45.2,50.4,-15.4],[44.9,50.7,-15.4],[30.5,58.2,-15.2]],
    1.4,[TURQ,TURQ,'#a6e0d8',TURQ,TURQ,TURQ,TURQ],15);
  const en = soga(m,[9.8,59,-13.2],[18.6,60.9,-13.5],.7,.06);
  for (let i = 0; i < 9; i++) {
    l.paño(3,3,(u,v) => {
      const [x,y,z] = en((i+.5+(u-.5)*(.79-.76*v))/9);
      return [x,y-v,z,u,v,.21*v];
    },[SOL,TURQ,'#f59a86',LILA][i%4],M.lona);
    const [x,y,z] = en(i/9);
    m.bola([x,y-.12,z],.13,CREMA,M.luz,6);
  }
  l.efecto = 1;
  for (let i = 0; i < 4; i++) {
    l.en(EJE,[0,0,.42+i*TAU/4],() => {
      l.caja([0,1.9,0],[.14,3.8,.12],ROBLE);
      l.paño(3,5,(u,v) => [.05+1.1*u,.92+2.7*v,.085*Math.sin(u*Math.PI),u,v*2.7], [CORAL,CREMA,TURQ,LILA][i],M.lona);
      for (const f of [.25,.5,.75,.95]) l.caja([.6,f*3.8,.1],[1.22,.073,.08],ROBLE);
    });
  }
  l.efecto = 0;
  // La cometa toma su viento del mismo reloj que el cordel, con el pie clavado al poste.
  const inicio = [54.45,43.27,-4.55], fin = [57.4,56.4,-9];
  m.palo([54.45,38.42,-4.55],inicio,.122,ROBLE);
  m.bola(inicio,.15,LATON,M.laton);
  l.paño(1,22,(u,v) => [mezcla(inicio[0],fin[0],v)+(u-.5)*.067,mezcla(inicio[1],fin[1],v)-3.9*v*(1-v),
    mezcla(inicio[2],fin[2],v),u,v*12,v,2],SOGA,M.cuerda);
  l.en(fin,[-.24,0,.32],() => {
    for (const s of [-1,1]) {
      l.paño(5,6,(u,v) => [s*u*(.02+1.08*(1-Math.abs(v*2-1))),3.3*(v-.5),.15*Math.sin(u*Math.PI),u,v,1,2],
        s>0 ? '#f69a85' : CORAL,M.lona);
    }
    // Una sola cinta une los cuatro lazos de la cola a la punta de la cometa.
    l.paño(1,5,(u,v) => [v*1.414+(u-.5)*.064,-1.589-v*1.269,.028*v,u,v,1,2],SOGA,M.cuerda);
    for (let i = 0; i < 4; i++) {
      l.paño(4,2,(u,v) => [i*.39+u*.47,-1.77-i*.35+(v-.5)*(.13+.14*Math.abs(2*u-1)),.03,u,v,1,2],i%2 ? SOL : CORAL,M.lona);
    }
  });
}
