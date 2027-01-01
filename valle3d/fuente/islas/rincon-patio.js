import { M, ROBLE, TRIGO, PINO, MIEL, BRONCE, SOGA, TURQ, CORAL } from './paleta.js';
import { TAU, PISOS, RAD, paso } from './forma.js';
import { ambos } from './astillero.js';
import { tarima, escala, cojines } from './enseres-barco.js';

function tobogan(m) {
  const x = 24.05;
  const punto = (u,v) => {
    const a = (u-.5)*2.41;
    return [x+.92*Math.sin(a),45.793-1.743*paso(.072,.91,v)+.74*(1-Math.cos(a)),
      -15.544+2.837*v,v*3.513,u*2.369];
  };
  m.paño(12,14,punto,TRIGO,M.tablas);
  for (const s of ambos) {
    const p = Array.from({length:12},(_,i) => punto((s+1)/2,i/11).slice(0,3));
    m.curva(p,.082,TURQ,M.pintura,6,13);
    m.palo([x+.615*s,43.784,-15.369],[x+.615*s,46.179,-15.369],.108,ROBLE);
    m.palo([x+.651*s,43.789,-12.786],[x+.651*s,44.279,-12.786],.105,ROBLE);
    m.bola(p.at(-1),.113,BRONCE,M.laton);
  }
  m.caja([x,45.686,-15.704],[1.54,.192,.54],MIEL,M.tablas);
  escala(m,[x,43.818,-16.382],[x,45.699,-15.892],1.16,false);
}
export function patio(t) {
  const centro = [20.95,50.2,-13.58];
  t.pieza('patio de juegos',m => {
    tarima(m,PISOS.patio);
    tobogan(m);
    for (const s of ambos) {
      m.aro([centro[0]+.93*s,50.356-.044*s,centro[2]-.104*s],.302,.063,BRONCE,M.laton,[0,Math.PI/2,0],12);
    }
    m.bola([18.53,44.139,-12.37],.34,CORAL,M.lona,10);
    m.aro([18.53,44.139,-12.37],.339,.022,PINO,M.lona,[.42,.55,.64]);
  });
  t.pieza('columpio',m => {
    for (const s of ambos) {
      m.palo([.93*s,0,-.104*s],[.93*s,-5.677,0],.053,SOGA,M.cuerda);
      m.bola([.93*s,-5.728,0],.101,ROBLE,M.cuerda);
    }
    m.caja([0,-5.591,0],[2.193,.182,1.11],TRIGO,M.tablas,.067);
    cojines(m,'patio',centro);
    m.caja([0,-5.619,.536],[2.14,.072,.053],PINO);
  },centro,(p,reloj,e) => {
    p.rotation.x = 20*RAD*Math.sin(TAU*reloj/4.6)*e.viento;
  });
}
