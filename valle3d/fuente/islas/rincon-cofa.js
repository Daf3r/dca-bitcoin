import { M, ROBLE, TRIGO, SOGA, BRONCE, LATON, MAR } from './paleta.js';
import { TAU } from './forma.js';
import { deX, deZ } from './astillero.js';
import { escala } from './enseres-barco.js';
import { bandera } from './telas.js';

export function cofa(t) {
  const x = 29.6, z = -13.04;
  t.pieza('cofa de mimbre', m => {
    m.cilindro([x,53.87,z],[1.27,1.51],.26,TRIGO,M.tablas,20);
    m.paño(24,5,(u,v) => {
      const a = u*TAU, r = 1.43+v*.17;
      return [x+Math.cos(a)*r,53.96+v*1.34,z+Math.sin(a)*r,u*9.1,v*1.34];
    },SOGA,M.mimbre);
    for (let i = 0; i < 12; i++) {
      const a = TAU*i/12;
      m.palo([x+Math.sin(a)*1.43,53.85,z+Math.cos(a)*1.43],
        [x+Math.sin(a)*1.6,55.32,z+Math.cos(a)*1.6],.063,ROBLE);
    }
    for (const [h,r] of [[53.98,1.44],[55.23,1.6],[55.36,1.6]]) {
      m.aro([x,h,z],r,.081,h>55.3 ? TRIGO : SOGA,M.cuerda,deZ,24,5);
    }
    for (const s of [-1,1]) m.palo([x,51.54,-14.41],[x+s*.82,53.92,-12.37],.12,ROBLE);
    m.palo([x-1.4,54,z+.38],[x-1.4,58.96,z+.38],.076,ROBLE);
    m.bola([x-1.4,58.97,z+.38],.15,LATON,M.laton);
    bandera(t.telas,[x-1.4,58.16,z+.38],1.77,.91);
    escala(m,[x-.86,46,-12.98],[x-.86,53.88,-12.19]);
    m.palo([31.01,55.24,-12.36],[31.01,55.99,-12.36],.079,BRONCE,M.laton);
  });
  t.pieza('catalejo',m => {
    for (const [p,r,d,c] of [[.163,.14,1.234,BRONCE],[.45,.177,.74,LATON],[.82,.23,.24,BRONCE],[-.39,.152,.13,ROBLE]]) {
      m.cilindro([p,0,0],r,d,c,M.laton,12,deX);
    }
    m.cilindro([.949,0,0],.179,.021,MAR,M.ventana,10,deX);
  },[31.01,55.93,-12.36],(obj,t) => obj.rotation.set(0,-.58-.43*Math.sin(t*.67),.11+.065*Math.sin(t*.83)));
}
