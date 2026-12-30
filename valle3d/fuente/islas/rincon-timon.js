import { M, ROBLE, TRIGO, PINO, CREMA, BRONCE, LATON, TURQ, MAR, CORAL, HIERRO, SOGA } from './paleta.js';
import { TAU, PISOS, paso } from './forma.js';
import { ambos, deZ } from './astillero.js';
import { tarima, mesa, farol } from './enseres-barco.js';

function rueda(m) {
  m.cilindro([0,0,0],.249,.34,ROBLE,M.madera,14,deZ);
  m.cilindro([0,0,.189],.194,.08,BRONCE,M.laton,14,deZ);
  m.bola([0,0,.25],.101,LATON,M.laton);
  m.aro([0,0,0],.94,.127,ROBLE,M.madera,null,28,7);
  m.aro([0,0,.1],.94,.037,LATON,M.laton,null,28);
  m.aro([0,0,.05],.354,.053,BRONCE,M.laton);
  for (let i = 0; i < 8; i++) {
    m.en([0,0,0],[0,0,TAU*i/8],() => {
      m.cilindro([0,.61,0],[.088,.061],1.11,ROBLE,M.madera,7);
      m.bola([0,.543,0],[.093,.153,.093],TRIGO,M.madera);
      m.bola([0,1.176,0],[.091,.124,.091],PINO,M.madera);
      m.cilindro([0,1.034,0],.095,.079,BRONCE,M.laton,7);
      m.bola([0,.935,.127],.052,LATON,M.laton,6);
      if (i===0) {
        // Una vuelta de hilo turquesa señala la posición de reposo.
        m.cilindro([0,.786,0],.091,.156,TURQ,M.cuerda,8);
        m.aro([0,.761,0],.09,.016,CREMA,M.cuerda,deZ,8,4);
      }
    });
  }
}
function brujula(m) {
  m.cilindro([38.22,47.85,-9.13],[.37,.219],1.3,ROBLE);
  m.en([38.22,48.61,-9.13],[.59,0,0],() => {
    m.cilindro([0,0,0],.387,.2,BRONCE,M.laton,18);
    m.cilindro([0,.104,0],.343,.028,CREMA,M.luz,18);
    m.aro([0,.145,0],.365,.04,LATON,M.laton,deZ);
    for (let i = 0; i < 8; i++) {
      const a = i*TAU/8;
      m.bola([Math.sin(a)*.28,.127,Math.cos(a)*.28],.02,MAR,M.pintura,5);
    }
    m.talla([0,.142,0],[[-.055,0],[.01,.29],[.056,0],[.01,-.24]],.014,CORAL,M.pintura,[Math.PI/2,.42,0],0);
    m.bola([0,.17,0],.053,BRONCE,M.laton);
  });
}
function cartas(t,m) {
  const [x,y,z] = [37.8,44.9,-13.9];
  tarima(m,PISOS.cartas);
  mesa(m,[x,y,z],2.4,1.3,1.34);
  m.en([x,y+1.354,z],[0,-.064,0],() => {
    m.caja([0,0,0],[2.28,.025,1.179],CREMA,M.papel);
    for (const a of ambos) for (const b of ambos) m.bola([a*1.03,.053,b*.48],[.129,.074,.115],HIERRO,M.losa,7);
    for (const [u,v,r] of [[-.6,-.16,.19],[-.22,.23,.103],[.25,-.21,.265]]) {
      m.cilindro([u,.017,v],r,.01,TURQ,M.pintura,7);
      m.aro([u,.027,v],r+.039,.01,MAR,M.pintura,deZ,12,4);
    }
    m.curva([[-.74,.03,.31],[-.27,.03,.048],[.128,.03,.261],[.76,.03,-.22]],.014,CORAL,M.pintura,4,12);
    for (const s of ambos) m.palo([.46,.044,.29],[.87,.044,.29+s*.154],.031,LATON,M.laton,5);
    m.aro([.44,.04,.29],.063,.022,BRONCE,M.laton,deZ,9);
  });
  farol(m,[x+.79,y+1.375,z-.23],.58);
  for (const i of ambos) {
    for (const j of ambos) {
      const a = x+i*2.39, b = z+j*1.52;
      m.palo([a,y,b],[a,y+3.68-j*.174,b],.092,ROBLE);
      m.bola([a,y+3.72-j*.174,b],.127,BRONCE,M.laton);
    }
    m.palo([x-2.48,y+3.58-i*.174,z+i*1.52],[x+2.48,y+3.58-i*.174,z+i*1.52],.065,SOGA,M.cuerda);
  }
  for (let i = 0; i < 7; i++) {
    t.telas.paño(3,6,(u,v) => {
      const h = Math.sin(v*Math.PI);
      return [x-2.56+(i+u)*5.12/7,y+3.8-.36*v-.205*h,z-1.65+3.3*v,(i+u)*.73,v*3.3,h*.114];
    },i%2 ? CREMA : TURQ,M.lona);
  }
}
export function timon(t) {
  t.pieza('puente de mando y cartas',m => {
    tarima(m,PISOS.timon);
    m.caja([36.73,47.344,-10.14],[2.596,.252,1.84],TRIGO,M.tablas,.05);
    for (const s of ambos) {
      m.palo([38.433,46.92,-9.45+s*1.065],[36.49,45.149,-9.45+s*1.065],.142,ROBLE);
    }
    m.cilindro([36.8,47.966,-8.943],[.37,.191],1.53,ROBLE);
    m.cilindro([36.8,48.54,-8.875],.183,.43,BRONCE,M.laton,10,deZ);
    brujula(m);
    cartas(t,m);
  });
  const gira = (p,reloj) => {
    const k = reloj%18;
    p.rotation.z = Math.PI*(paso(1,7,k)-paso(10,16,k));
  };
  t.pieza('rueda',rueda,[36.8,48.54,-8.7],gira).userData.gira = gira;
}
