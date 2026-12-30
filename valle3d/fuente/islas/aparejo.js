import { BAUPRES, EJE, MASTIL, PISOS, POPA, TAU, mezcla } from './forma.js';
import { M, ROBLE, NOGAL, MIEL, PINO, CREMA, BRONCE, LATON, CORAL, TURQ, SOGA } from './paleta.js';
import { ambos, deZ } from './astillero.js';
import { tarima, soga, escala, farol, ojo, rollo } from './enseres-barco.js';
import { aparejo, bandera } from './telas.js';

function molino(m) {
  const [x,y,z] = PISOS.molino;
  m.en([x,y,z],null,() => {
    m.cilindro([0,6.1,0],[.78,.49],13.65,ROBLE);
    m.cilindro([0,.1,0],[1.5,1.2],.88,MIEL,M.tablas);
    for (const s of ambos) for (const a of ambos) {
      m.palo([a*2.1,-.64,s*1.7],[a*.3,5.6,s*.3],.21,NOGAL);
    }
    for (const s of ambos) m.caja([0,2,s*1.16],[3,.2,.18],NOGAL);
    for (const h of [6.2,9.4]) {
      m.cilindro([0,h,0],.743,.28,BRONCE,M.laton);
      m.aro([0,h+.12,0],.735,.048,LATON,M.laton,deZ);
    }
    escala(m,[0,0,1.92],[0,12.96,1.65],.91);
    m.cilindro([0,12.8,0],[1.9,1.75],.28,ROBLE,M.tablas,16);
    m.cilindro([0,14.9,0],[1.34,1.2],4.12,'#ffe6b9',M.pared,16);
    m.cilindro([0,17,0],1.4,.31,CORAL,M.pintura,16);
    m.cilindro([0,18.04,0],[1.62,.11],1.9,'#7a5bb0',M.tablas,16);
    m.aro([0,17.14,0],1.56,.08,BRONCE,M.laton,deZ);
    m.bola([0,19.16,0],.26,LATON,M.laton);
    m.cilindro([0,15.3,1.57],.24,1.54,ROBLE,M.madera,8,deZ);
    m.bola([0,15.3,2.42],.34,LATON,M.laton,11);
    for (let i = 0; i < 12; i++) {
      const a = TAU*i/12;
      m.cilindro([Math.sin(a)*1.72,13.26,Math.cos(a)*1.72],.058,.78,CREMA,M.pintura,5);
      if (i%2 === 1) ojo(m,[Math.sin(a)*1.3,14.34,Math.cos(a)*1.3],.36,a);
    }
    m.aro([0,13.62,0],1.72,.062,CREMA,M.cuerda,deZ,16);
  });
  soga(m,[x,EJE[1]+3,z],[3.4,40,-15.4],.08,.06);
  m.palo([3.4,37.5,-15.4],[3.4,40.2,-15.4],.14,ROBLE);
}
function mastil(t,m) {
  const [x,,z] = MASTIL;
  m.cilindro([x,53.3,z],[.64,.34],16.6,NOGAL);
  m.cilindro([x,45.8,z],[1.47,1.02],1.14,MIEL,M.tablas);
  m.cilindro([x,60.76,z],[.72,1.3],.86,ROBLE);
  m.cilindro([x,61.16,z],1.34,.14,CREMA,M.pintura);
  for (const [h,r] of [[46.4,1.02],[49.83,.6],[53.5,.54],[59.46,.46],[61.38,.45]]) {
    m.cilindro([x,h,z],r,.2,BRONCE,M.laton);
  }
  const pico = [18.6,60.9,-13.5], botavara = [14.6,50.7,-12.9];
  m.palo([29.4,49.9,-14.5],botavara,.24,ROBLE);
  m.palo([29.4,59.5,-14.5],pico,.2,ROBLE);
  for (const e of [pico,botavara]) m.bola(e,.253,BRONCE,M.laton);
  soga(m,[x,60.8,z],pico,0);
  soga(m,pico,botavara,0);
  soga(m,[30.5,58.2,-15.2],[x,59.1,z],0);
  soga(m,[x,50.1,z],[31.6,49.6,-15],0);
  soga(m,[45.2,50.4,-15.4],[48,43.25,-14.14],.12);
  soga(m,[42.2,49,-11.2],[42.92,43.8,-10.61],.13);
  const bajo = [43.02,43.15,-10.65];
  m.palo([43.02,42,-10.65],bajo,.16,ROBLE);
  m.palo(bajo,[42.92,43.8,-10.61],.126,ROBLE);
  m.palo([59,41.4,-9.4],BAUPRES,[.62,.4],NOGAL,M.madera,11);
  m.palo([56.17,40.32,-9.4],[59,41.4,-9.4],[.72,.61],ROBLE,M.madera,11);
  for (const a of [.02,.055,.18,.82,.86]) {
    const en = k => BAUPRES.map((q,i) => mezcla([59,41.4,-9.4][i],q,k));
    m.palo(en(a),en(a+.029),.67-.22*a,a<.1 ? SOGA : BRONCE,a<.1 ? M.cuerda : M.laton,10);
  }
  m.bola(BAUPRES,.465,LATON,M.laton,10);
  const en = soga(m,[x,60.36,z],BAUPRES,0,.088);
  for (let i = 1; i < 15; i++) {
    const [a,h,b] = en(i/15);
    m.palo([a,h,b],[a,h-.19,b],.05,ROBLE);
    m.bola([a,h-.24,b],.167,CREMA,M.luz,6);
  }
  // La bandera anaranjada marca únicamente el final de la subida.
  m.palo([x,61.25,z],[x,64.95,z],.095,ROBLE);
  m.bola([x,64.98,z],.167,LATON,M.laton);
  bandera(t.telas,[x,63.34,z],4.53,2.75,3);
}
function balcon(t,m) {
  const [x,y,z] = POPA;
  tarima(m,[x+2.7,y,z,7.2,3],PINO);
  for (const s of ambos) {
    m.palo([x-.4,y-.3,z+s*1.12],[x+5.2,y-3.4,z+s*.8],.2,ROBLE);
    let antes;
    for (let i = 0; i <= 3; i++) {
      const a = x-.7+i*1.7, b = z+s*1.4;
      m.cilindro([a,y+.53,b],.098,1.13,CREMA,M.pintura,7);
      m.cilindro([a,y+1.11,b],.123,.12,BRONCE,M.laton,7);
      const ahora = [a,y+1.03,b];
      if (antes) soga(m,antes,ahora,.13,.073);
      antes = ahora;
    }
  }
  soga(m,[x-.7,y+1.05,z-1.4],[x-.7,y+1.05,z+1.4],.13,.07);
  m.palo([x,y,z],[x,y+7.7,z],.133,ROBLE);
  m.bola([x,y+7.76,z],.21,LATON,M.laton);
  bandera(t.telas,[x,y+6.2,z],4.1,2.52,2);
  m.palo([x+1.4,y,z+1.32],[x+1.4,y+2.1,z+1.32],.1,NOGAL);
  farol(m,[x+1.4,y+2.1,z+1.32]);
  rollo(m,[x+3.5,y,z-.67]);
}
export function ladera(t) {
  t.pieza('palos y balcón',m => {
    molino(m);
    mastil(t,m);
    balcon(t,m);
    aparejo(t,m);
    tarima(m,PISOS.mastil,PINO);
    m.cilindro([32.4,46.379,-9.6],[3.6,3.79],1.584,ROBLE,M.tablas,24);
    m.cilindro([32.4,47.122,-9.6],3.72,.156,PINO,M.tablas,24);
    m.aro([32.4,47.14,-9.6],3.65,.046,TURQ,M.pintura,deZ,28);
  });
}
