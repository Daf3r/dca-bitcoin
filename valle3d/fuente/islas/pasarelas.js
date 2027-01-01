import * as T from 'three';
import { RUTA, fondo, mezcla, paso } from './forma.js';
import { M, ROBLE, NOGAL, TRIGO, PINO, LATON, BRONCE, CREMA, MIEL, SOGA } from './paleta.js';
import { ambos, deZ } from './astillero.js';
import { soga, farol, rollo } from './enseres-barco.js';

function trazado(puntos) {
  const curva = new T.CatmullRomCurve3(puntos.map(p => new T.Vector3(...p)));
  curva.arcLengthDivisions = puntos.length*14;
  const largo = curva.getLength(), puntosDePaso = new Map();
  function en(u,d = 0,h = 0) {
    let p = puntosDePaso.get(u);
    if (!p) {
      const {x,y,z} = curva.getPointAt(u), q = curva.getTangentAt(u);
      const k = 1/Math.hypot(q.x,q.z);
      p = {x,y,z,dx:q.z*k,dz:-q.x*k};
      puntosDePaso.set(u,p);
    }
    return [p.x+d*p.dx,p.y+h,p.z+d*p.dz];
  }
  return { largo,en };
}
function pasamanos(m,tramo,n,d,h,r,omitir) {
  for (const s of ambos) {
    let antes;
    for (let i = 0; i <= n; i++) {
      const k = i/n, a = tramo.en(k,s*d,-.195), b = tramo.en(k,s*d,h);
      if (omitir && omitir(b,i,s)) { antes = null; continue; }
      m.palo(a,b,r,NOGAL);
      m.bola(b,r*1.24,(i%3 ? PINO : LATON),i%3 ? M.madera : M.laton,6);
      if (antes) soga(m,antes,b,.153,r*.52);
      antes = b;
    }
  }
}
function muelle(m) {
  // La tabla que comunica con el taller y el descansillo. Las gradas del muelle
  // y de la subida las traza escalas.js con el mismo eje del escalador.
  m.caja([12.218,9.796,27.014],[2.64,.204,1.998],TRIGO,M.tablas);
  for (const z of [26.306,27.743]) m.palo([10.963,9.639,z],[13.586,9.639,z],.144,ROBLE);
  m.cilindro([12.4,10.456,22.85],3.089,.393,MIEL,M.tablas,22);
  for (const a of [.4,1.7,3,4.6]) {
    const x = 12.4+2.6*Math.cos(a), z = 22.85+2.6*Math.sin(a);
    m.palo([x,6.183,z],[x,10.521,z],.245,ROBLE);
  }
  let antes;
  for (const [i,[x,z]] of [[12.36,21.68],[12.19,20.08],[14.12,20.73],[15.19,22.36],[14.8,24.32],[13.73,25.25]].entries()) {
    const q=[x,11.79,z];
    if(i) {
      m.palo([x,10.51,z],q,.099,ROBLE);
      if(i===1 || i===4) farol(m,q,.81);
      else m.bola(q,.116,PINO,M.madera,6);
      soga(m,antes,q,.117,.058);
    }
    antes=q;
  }
  rollo(m,[13.727,10.656,21.512]);
}
// (905) Donde el cabo entra en la roca lleva su herraje y tres vueltas de amarre.
export function argolla(m,en,dentro,r) {
  let u = 1;
  while (u>.6 && dentro(en(u))) u -= .004;
  const p = en(u), q = en(u-.02), eje = new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...p).sub(new T.Vector3(...q)).normalize());
  m.en(p,eje,() => {
    m.bola([0,0,.1],[r*1.25,r*1.25,r*.6],BRONCE,M.laton,8);
    for (let i = 0; i<3; i++) m.aro([0,0,-r*(.55+.42*i)],r*.68,r*.2,SOGA,M.cuerda,null,10,4);
  });
}
function amarres(m) {
  for (const [a,b] of [[[-20,9.6,-6],[5.4,36.4,-8]],[[57,9.9,-26],[54,37.4,-9]]]) {
    const [x,y,z] = a;
    m.cilindro([x,y-.638,z],[.745,.541],1.217,ROBLE,M.tablas,10);
    m.cilindro([x,y+.06,z],.722,.212,BRONCE,M.laton,10);
    m.aro([x,y-.164,z],.593,.142,SOGA,M.cuerda,deZ,13,5);
    const en = soga(m,a,b,1.31,.304);
    argolla(m,en,([x,y,z]) => y>fondo(x,z),.62);
    for (let j = 0; j < 4; j++) {
      const s = j%2 ? 1 : -1, p = en(.129+j*.193), q = en(.151+j*.193);
      m.curva([p,[p[0]+s*.338,p[1]+.146,p[2]+.296],[q[0]+s*.473,q[1],q[2]+.263]],.029,CREMA,M.cuerda,4,6);
    }
  }
}
// Cada losa sigue la curva en sus dos extremos. Las horquillas tienen una vía más estrecha.
function sendero(m) {
  const tramo = trazado(RUTA), n = Math.round(tramo.largo/1.168);
  const ancho = u => {
    const [x,,z] = tramo.en(u);
    return 1.226-.496*(1-paso(0,2.379,Math.min(Math.hypot(x-7.89,z+5.168),Math.hypot(x-39.679,z+5.611))));
  };
  // El giro y las primeras tablas pertenecen a la subida (escalas.js). Las últimas, a la rampa del timón: la piedra acaba donde ella empieza. (905)
  const fin = n-7;
  for (let i = 4; i < fin; i++) {
    const a = (i+.019)/n, b = (i+.981)/n;
    const w = ancho(a), d = ancho(b);
    const p = (u,v,h) => tramo.en(mezcla(a,b,v),(u*2-1)*mezcla(w,d,v),h);
    const color = ['#f3e3c3','#e6d0a6','#fbf0d8'][i%3];
    m.paño(1,2,(u,v) => p(u,v,0),color,M.losa);
    m.paño(1,1,(u,v) => p(u,v,-.38),NOGAL,M.madera);
    for (const q of [0,1]) {
      m.paño(2,1,(u,v) => p(q,u,-.38*v),'#dcc4a7',M.losa);
      m.paño(1,1,(u,v) => p(u,q,-.38*v),'#caa17c',M.losa);
      m.paño(1,1,(u,v) => p(q+(.5-q)*u*.127,v,.014),'#fff6e2',M.losa);
    }
  }
  pasamanos(m,tramo,Math.round(tramo.largo/3.563),1.157,.813,.081,
    ([x,,z],i,s) => i<2 || (s<0 && i%4===0) || x<9.883 || x>35.615 || (x>30.963 && z<-4.091));
  for (let i = 4; i < fin; i += 4) {
    const [x,y,z] = tramo.en(i/n);
    m.palo([x,y-.261,z],[x,y-1.372,z],.179,ROBLE);
  }
}
export function pasarelas(t) {
  t.pieza('muelle y amarras',m => {
    muelle(m);
    amarres(m);
  });
  t.pieza('sendero de losas',sendero);
}
