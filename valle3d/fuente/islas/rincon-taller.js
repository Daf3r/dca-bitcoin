import { M, ROBLE, NOGAL, MIEL, TRIGO, PINO, HIERRO, MAR, CREMA, CORAL, TURQ, BRONCE, LATON } from './paleta.js';
import { semilla } from './forma.js';
import { ambos, deZ } from './astillero.js';
import { mesa, brasas, humo, rollo } from './enseres-barco.js';

function quilla(u) {
  const f = (u-.5)*2;
  return [f*2.1,.316+.294*f**4,0];
}
function tabla(u,v,s) {
  const [x,y] = quilla(u), w = 1-(2*u-1)**2;
  return [x,y+.648*v,s*(.024+.702*Math.sin(v*1.36)*w),u*4.2,v*.83];
}
function bote(m,fase) {
  m.curva(Array.from({length:13},(_,i) => quilla(i/12)),.081,ROBLE,M.madera,7,12);
  for (const s of ambos) {
    m.palo([2.1*s,.544,0],[2.1*s,1.298,0],.079,ROBLE);
    m.caja([s*1.079,.147,0],[.234,.294,1.407],NOGAL);
  }
  if (fase < 1) return;
  for (let i = 1; i < 9; i++) {
    const u = i/9;
    const puntos = [];
    for (let j = -4; j <= 4; j++) {
      const [x,y,z] = tabla(u,Math.abs(j)*.25,Math.sign(j));
      puntos.push([x,y,z*.927]);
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
    const [x,y,z] = tabla(u,.776,1);
    return [x,y,(2*v-1)*z,u*4.2,v*1.35];
  },TRIGO,M.tablas);
  for (const a of [-.86,.994]) m.caja([a,.931,0],[.29,.101,1.123],MIEL);
  if (fase < 4) return;
  m.cilindro([.76,2.011,0],[.102,.069],2.488,ROBLE);
  m.palo([-.902,2.359,0],[.85,2.513,0],.062,MIEL);
  m.cilindro([.76,1.061,0],.149,.187,BRONCE,M.laton,10);
  if (fase < 5) return;
  m.bola([.76,3.281,0],.121,LATON,M.laton);
  for (const s of ambos) {
    m.palo([1.627,1.136,0],[-1.431,1.103,s*.281],.052,TRIGO);
    m.bola([-1.195,1.102,s*.27],[.426,.095,.12],TURQ,M.pintura,7);
  }
}
function herramientas(m) {
  mesa(m,[15.896,9.9,26.36],4.109,1.14,1.232);
  m.caja([15.896,11.95,25.911],[3.967,1.655,.134],NOGAL,M.tablas);
  for (let i = 0; i < 6; i++) {
    const x = 14.28+i*.621;
    m.palo([x,11.657,26.069],[x+.021,12.257,26.064],.054,MIEL);
    if (i%2) m.caja([x,12.306,26.077],[.394,.194,.141],HIERRO,M.hierro,.023);
    else m.talla([x,12.227,26.112],[[-.079,-.097],[.079,-.097],[.196,.321],[-.196,.321]],.054,BRONCE,M.laton,null,.008);
    m.cilindro([x,12.35,26.053],.043,.202,LATON,M.laton,6,deZ);
  }
  for (let i = 0; i < 3; i++) {
    m.cilindro([17.136+.231*i,11.343,26.269],.127,.423,[CORAL,CREMA,MAR][i],M.pintura,9);
    m.aro([17.136+.231*i,11.551,26.269],.122,.016,BRONCE,M.laton,deZ,9,4);
  }
  for (let j = 0; j < 4; j++) {
    m.caja([14.263,9.985+.1705*j,28.661],[.591,.171,2.79],j%2 ? TRIGO : MIEL,M.madera,0,[0,.048*j,0]);
  }
  const az = semilla(108);
  for (let i = 0; i < 16; i++) {
    const x = 14.937+az()*1.21,z = 28.692+az()*1.11;
    m.curva([[x,9.921,z],[x+.1,9.94,z+.019],[x+.108,10.022,z],[x+.031,10.018,z-.024]],.023,PINO,M.madera,4,5);
  }
}
export function taller(t,semana) {
  // El mismo mazo está en el banco al acabar el turno. La guardia
  // maneja su hueso a la vez que la pata, también en una foto.
  const mazo = t.pieza('mazo', m => {
    // El mango acaba dentro del guante, antes de tocar la manga al girar.
    m.palo([0,0,-.044],[0,0,.55],.065,MIEL);
    m.cilindro([0,0,.55],.137,.506,HIERRO,M.hierro,10);
  },[16.3,11.269,26.41],()=>{});
  mazo.rotation.set(0,-Math.PI/2,Math.PI/2);
  mazo.userData.semana=semana;
  t.pieza('taller del muelle',m => {
    m.caja([17,9.735,28.2],[7,.33,5],TRIGO,M.tablas);
    for (const s of ambos) {
      m.caja([17,9.471,28.2+2.375*s],[7.02,.231,.267],ROBLE);
      for (const a of [-1,0,1]) {
        const x = 17+3.221*a, z = 28.2+2.221*s;
        m.cilindro([x,8.15,z],.203,3.82,ROBLE,M.madera,8);
        m.cilindro([x,10.051,z],.234,.127,CREMA,M.pintura,8);
        if (a) m.palo([x,8.389,z],[x-a*1.411,9.481,z],.13,NOGAL);
      }
    }
    herramientas(m);
    m.en([17.29,9.9,29.84],null,() => bote(m,semana));
    rollo(m,[19.76,9.9,29.47],.31);
    m.cilindro([19.73,10.128,26.501],[.546,.414],.456,HIERRO,M.hierro);
    brasas(m,[19.73,10.386,26.501],.486);
    m.cilindro([19.73,10.822,26.501],[.326,.446],.591,BRONCE,M.laton);
    m.cilindro([19.73,11.123,26.501],.401,.021,'#283247',M.hierro);
    m.aro([19.73,11.131,26.501],.431,.044,HIERRO,M.hierro,deZ);
  });
  humo(t,'humo de la brea',[19.73,11.188,26.501],.53);
}
