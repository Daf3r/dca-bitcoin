import { M, ROBLE, NOGAL, MIEL, TRIGO, PINO, HIERRO, MAR, CREMA, CORAL, TURQ, BRONCE, LATON } from './paleta.js';
import { semilla } from './forma.js';
import { ambos, deZ } from './astillero.js';
import { mesa, brasas, humo, rollo } from './enseres-barco.js';

function quilla(u) {
  const f = (u-.5)*2;
  return [f*2.1,.32+.29*f**4,0];
}
function tabla(u,v,s) {
  const [x,y] = quilla(u), w = 1-(2*u-1)**2;
  return [x,y+.65*v,s*(.024+.7*Math.sin(v*1.36)*w),u*4.2,v*.83];
}
function bote(m,fase) {
  m.curva(Array.from({length:13},(_,i) => quilla(i/12)),.081,ROBLE,M.madera,7,12);
  for (const s of ambos) {
    m.palo([2.1*s,.54,0],[2.1*s,1.3,0],.079,ROBLE);
    m.caja([s*1.08,.15,0],[.23,.29,1.41],NOGAL);
  }
  if (fase < 1) return;
  for (let i = 1; i < 9; i++) {
    const u = i/9;
    const puntos = [];
    for (let j = -4; j <= 4; j++) {
      const [x,y,z] = tabla(u,Math.abs(j)*.25,Math.sign(j));
      puntos.push([x,y,z*.93]);
    }
    m.curva(puntos,.053,TRIGO,M.madera,5,9);
  }
  if (fase < 2) return;
  for (const s of ambos) {
    for (let j = 0; j < 4; j++) {
      const c = fase<5 ? [NOGAL,MIEL,TRIGO,PINO][j] : [MAR,TURQ,CREMA,CORAL][j];
      m.paño(16,2,(u,v) => tabla(u,(j+v)/4,s),c,fase<5 ? M.madera : M.pintura);
    }
    m.curva(Array.from({length:13},(_,i) => tabla(i/12,1,s).slice(0,3)),.059,
      fase<5 ? ROBLE : PINO,M.madera,6,12);
  }
  if (fase < 3) return;
  m.paño(14,5,(u,v) => {
    const [x,y,z] = tabla(u,.78,1);
    return [x,y,(2*v-1)*z,u*4.2,v*1.35];
  },TRIGO,M.tablas);
  for (const a of [-.86,.99]) m.caja([a,.93,0],[.29,.1,1.12],MIEL);
  if (fase < 4) return;
  m.cilindro([.76,2.01,0],[.1,.069],2.49,ROBLE);
  m.palo([-.9,2.36,0],[.85,2.51,0],.062,MIEL);
  m.cilindro([.76,1.06,0],.15,.19,BRONCE,M.laton,10);
  if (fase < 5) return;
  m.bola([.76,3.28,0],.12,LATON,M.laton);
  for (const s of ambos) {
    m.palo([1.63,1.14,0],[-1.43,1.1,s*.28],.052,TRIGO);
    m.bola([-1.2,1.1,s*.27],[.43,.095,.12],TURQ,M.pintura,7);
  }
}
function herramientas(m) {
  mesa(m,[15.9,9.9,26.36],4.11,1.14,1.23);
  m.caja([15.9,11.95,25.91],[3.97,1.66,.13],NOGAL,M.tablas);
  for (let i = 0; i < 6; i++) {
    const x = 14.28+i*.62;
    m.palo([x,11.66,26.07],[x+.021,12.26,26.06],.054,MIEL);
    if (i%2) m.caja([x,12.31,26.08],[.39,.19,.14],HIERRO,M.hierro,.023);
    else m.talla([x,12.23,26.11],[[-.079,-.097],[.079,-.097],[.2,.32],[-.2,.32]],.054,BRONCE,M.laton,null,.008);
    m.cilindro([x,12.35,26.05],.043,.2,LATON,M.laton,6,deZ);
  }
  for (let i = 0; i < 3; i++) {
    m.cilindro([17.14+.23*i,11.34,26.27],.13,.42,[CORAL,CREMA,MAR][i],M.pintura,9);
    m.aro([17.14+.23*i,11.55,26.27],.12,.016,BRONCE,M.laton,deZ,9,4);
  }
  for (let j = 0; j < 4; j++) {
    m.caja([14.26,9.98+.17*j,28.66],[.59,.17,2.79],j%2 ? TRIGO : MIEL,M.madera,0,[0,.048*j,0]);
  }
  const az = semilla(108);
  for (let i = 0; i < 16; i++) {
    const x = 14.94+az()*1.21,z = 28.69+az()*1.11;
    m.curva([[x,9.92,z],[x+.1,9.94,z+.019],[x+.11,10.02,z],[x+.031,10.02,z-.024]],.023,PINO,M.madera,4,5);
  }
}
export function taller(t,semana) {
  // El mismo mazo está en el banco al acabar el turno. La guardia
  // maneja su hueso a la vez que la pata, también en una foto.
  const mazo = t.pieza('mazo', m => {
    // El mango acaba dentro del guante, antes de tocar la manga al girar.
    m.palo([0,0,-.044],[0,0,.55],.065,MIEL);
    m.cilindro([0,0,.55],.14,.51,HIERRO,M.hierro,10);
  },[16.3,11.27,26.41],()=>{});
  mazo.rotation.set(0,-Math.PI/2,Math.PI/2);
  mazo.userData.semana=semana;
  t.pieza('taller del muelle',m => {
    m.caja([17,9.73,28.2],[7,.33,5],TRIGO,M.tablas);
    for (const s of ambos) {
      m.caja([17,9.47,28.2+2.38*s],[7.02,.23,.27],ROBLE);
      for (const a of [-1,0,1]) {
        const x = 17+3.22*a, z = 28.2+2.22*s;
        m.cilindro([x,8.15,z],.2,3.82,ROBLE,M.madera,8);
        m.cilindro([x,10.05,z],.23,.13,CREMA,M.pintura,8);
        if (a) m.palo([x,8.39,z],[x-a*1.41,9.48,z],.13,NOGAL);
      }
    }
    herramientas(m);
    m.en([17.29,9.9,29.84],null,() => bote(m,semana));
    rollo(m,[19.76,9.9,29.47],.31);
    m.cilindro([19.73,10.13,26.5],[.55,.41],.46,HIERRO,M.hierro);
    brasas(m,[19.73,10.39,26.5],.49);
    m.cilindro([19.73,10.82,26.5],[.33,.45],.59,BRONCE,M.laton);
    m.cilindro([19.73,11.12,26.5],.4,.021,'#283247',M.hierro);
    m.aro([19.73,11.13,26.5],.43,.044,HIERRO,M.hierro,deZ);
  });
  humo(t,'humo de la brea',[19.73,11.19,26.5],.53);
}
