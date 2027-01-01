import { M, ROBLE, NOGAL, CREMA, PINO, CORAL, MAR, LILA, BRONCE, LATON } from './paleta.js';
import { PISOS } from './forma.js';
import { ambos, tonos } from './astillero.js';
import { tarima, ojo, farol } from './enseres-barco.js';

// Una quilla invertida. Cada duela termina en los dos arcos de la fachada.
export function techo(m,w,d,h,c) {
  const r = w/2, alto = w*.341;
  for (let i = 0; i < 12; i++) {
    const punto = (u,v) => {
      const a = (i+u)*Math.PI/12;
      return [r*Math.cos(a),h+Math.sin(a)*alto,(v-.5)*d,v*d,a*alto];
    };
    m.paño(2,2,punto,tonos(c,.86+.14*(i%3)),M.pintura);
    if (i) m.palo(punto(0,0),punto(0,1),.036,tonos(c,.56),M.madera,5);
  }
  for (const s of ambos) {
    m.paño(18,1,(u,v) => [Math.cos(u*Math.PI)*r,h+v*Math.sin(u*Math.PI)*alto,s*d*.48,u*w,v*alto],PINO,M.tablas);
    m.curva(Array.from({ length:11 },(_,i) => [r*Math.cos(i*Math.PI/10),h+alto*Math.sin(i*Math.PI/10),s*d*.5]),
      .101,CREMA,M.pintura,6,18);
    m.caja([0,h,s*d*.5],[w+.12,.18,.139],CREMA,M.pintura);
    m.caja([s*r,h,0],[.14,.19,d+.08],NOGAL);
    ojo(m,[0,h+.46*alto,s*(.48*d+.013)],w*.074,s<0 ? Math.PI : 0);
  }
  m.caja([0,h+alto,0],[.28,.15,d+.25],CREMA,M.pintura,.041);
}
function cuarto(m,p,c,pared,giro,s = 1) {
  const [x,y,z] = p;
  tarima(m,p);
  m.en([x,y,z],[0,giro,0],() => {
    m.caja([0,1.42,0],[3.37,2.84,2.88],pared,M.pared,.14);
    m.caja([0,.27,0],[3.5,.54,3.01],NOGAL,M.tablas);
    m.caja([-.68,1.16,1.49],[1.16,2.29,.16],ROBLE,M.madera,.064);
    m.caja([-.68,1.09,1.583],[1.019,2.17,.093],MAR,M.pintura,.037);
    m.bola([-.31,1.04,1.67],.078,LATON,M.laton);
    ojo(m,[-.68,1.68,1.64],.236);
    for (const s of ambos) {
      ojo(m,[.69,1.59,s*1.487],.556,s<0 ? Math.PI : 0);
      ojo(m,[s*1.694,1.58,.09],.498,s*Math.PI/2);
      m.caja([s*1.42,1.43,1.425],[.114,2.86,.118],ROBLE);
    }
    m.caja([.69,.97,1.53],[1.24,.102,.31],PINO,M.madera);
    m.caja([-.68,.079,1.77],[1.36,.158,.38],PINO,M.madera);
    const humo = c === CORAL ? -1.14 : 1.14;
    m.cilindro([humo,3.56,-.69],.22,1.16,BRONCE,M.laton);
    m.cilindro([humo,4.16,-.69],.28,.15,ROBLE);
    farol(m,[.19,1.17,1.62],.43);
    m.caja([0,2.822,0],[3.742,.099,3.277],ROBLE);
    techo(m,3.79,3.34,2.86,c);
  },[s,s,s]);
}
export function camarotes(t) {
  t.pieza('dormitorios',m => {
    cuarto(m,PISOS.dormitorioCoral,CORAL,'#ecf2df',.021,.888);
    cuarto(m,PISOS.dormitorioLila,LILA,'#f8d6bd',-.23);
  });
}
