import { M, NOGAL, ROBLE, TRIGO, PINO, BRONCE, LATON, LILA, CORAL, TURQ, CREMA, SOL, MAR, HIERRO } from './paleta.js';
import { TAU, PISOS, semilla } from './forma.js';
import { ambos, deZ, tonos } from './astillero.js';
import { tarima, escala, ojo, cojines } from './enseres-barco.js';

function estantes(m) {
  const az = semilla(81), paleta = [CORAL,MAR,TRIGO,LILA,TURQ,'#a26053',SOL];
  for (let i = 0; i < 12; i++) {
    const a = 1.01+i*(TAU-2.02)/11;
    m.en([0,0,0],[0,a,0],() => {
      m.caja([0,2.05,2.41],[.97,4.1,.18],CREMA,M.pared);
      m.caja([-.44,2.05,2.17],[.098,4.1,.39],NOGAL);
      for (let j = 0; j < 6; j++) {
        const h = .21+j*.65;
        m.caja([0,h,2.16],[.88,.089,.39],NOGAL);
        for (let k = 0; k < 4; k++) {
          if ((i*13+j*7+k)%17 === 2) continue;
          const alto = .37+az()*.21, x = -.28+k*.18;
          const c = paleta[Math.floor(az()*paleta.length)];
          m.caja([x,h+.048+alto*.5,2.11],[.17,alto,.27],c,M.papel);
          if ((j+k)%2) m.caja([x,h+.15,1.98],[.17,.037,.013],PINO,M.pintura);
        }
      }
      if (i%2 === 0) ojo(m,[0,2.48,2.51],.35);
    });
  }
  for (const s of ambos) {
    m.cilindro([1.79*s,1.42,1.7],.17,2.85,ROBLE,M.madera);
    m.cilindro([1.79*s,2.72,1.7],.21,.17,BRONCE,M.laton);
  }
  const arco = Array.from({length:15},(_,i) => [Math.cos(Math.PI*i/14)*1.8,2.76+Math.sin(Math.PI*i/14)*1.19,1.71]);
  m.curva(arco,.18,ROBLE,M.madera,8,21);
  m.curva(arco.map(([x,y,z]) => [x*.97,y-.06,z+.16]),.042,LATON,M.laton,5,21);
  m.paño(18,2,(u,v) => {
    const h = 2.76+Math.sin(u*Math.PI)*1.19;
    return [Math.cos(u*Math.PI)*1.83,h+(4.13-h)*v,1.71,u*4.2,v*1.32];
  },CREMA,M.pared);
  escala(m,[1.34,.12,.35],[1.54,3.84,-.94],.63,false);
  for (const s of ambos) m.cilindro([1.34+s*.32,.13,.36],.13,.077,HIERRO,M.hierro,10,deZ);
}
function cupula(m) {
  for (let i = 0; i < 18; i++) {
    function punto(u,v) {
      const a = (i+u)*TAU/18, h = v*1.53, r = 2.64*Math.cos(h);
      return [Math.sin(a)*r,4.12+1.9*Math.sin(h),Math.cos(a)*r,v*3.63,u*.89];
    }
    m.paño(2,7,punto,tonos(SOL,.83+.076*(i%4)),M.madera);
    m.curva(Array.from({length:8},(_,j) => punto(0,j/7).slice(0,3)),.047,BRONCE,M.laton,4,7);
  }
  m.aro([0,4.1,0],2.63,.13,ROBLE,M.madera,deZ,30);
  m.aro([0,4.19,0],2.64,.048,CREMA,M.pintura,deZ,30);
  m.cilindro([0,6.05,0],.26,.19,BRONCE,M.laton,12);
  m.bola([0,6.25,0],.17,LATON,M.laton);
}
function sillon(t,m) {
  // El respaldo termina bajo el pelo. El cojín se hunde en el asiento
  // para sostener el cuerpo sin atravesar el bajo del vestido.
  m.en([45.32,43,-9.47],[0,.35,0],() => {
    m.caja([0,.28,-.072],[1.79,.54,1.66],MAR,M.lona,.13);
    m.caja([0,.55,-.1],[1.43,.1,1.13],TURQ,M.lona,.043);
    m.caja([0,.44,-1.04],[1.92,.87,.39],TURQ,M.lona,.16,[-.16,0,0]);
    for (const s of ambos) m.caja([1*s,.61,-.19],[.29,.62,1.1],TURQ,M.lona,.13);
  });
  m.palo([44.54,43,-11.22],[44.54,46.85,-11.22],.089,ROBLE);
  m.palo([44.54,46.85,-11.22],[44.88,47.43,-9.52],.075,ROBLE);
  for (let k = 0; k < 10; k++) {
    t.telas.paño(4,5,(u,v) => {
      const a = TAU*(k+u)/10, r = .02+v*1.5;
      const h = 47.53-.53*v*v-.13*Math.sin(u*Math.PI)*v**5;
      return [44.86+Math.cos(a)*r,h,-9.5+Math.sin(a)*r,u,v*1.52,v*.082];
    },k%2 ? CREMA : CORAL,M.lona);
  }
  m.bola([44.86,47.54,-9.5],.16,BRONCE,M.laton);
  // El tablero gira en torno al herraje de estribor. Libro y hoja son
  // hijos del mismo eje, también con los aparejos reunidos en una malla.
  const eje = [46.59,.044,-8.52];
  m.cilindro([eje[0],43.06,eje[2]],[.22,.14],.11,BRONCE,M.laton,8);
  m.palo([eje[0],43.08,eje[2]],[eje[0],44.2,eje[2]],.068,ROBLE);
  const atril = t.pieza('atril de lectura', m => m.en([-eje[0],0,-eje[2]],null,() => {
    m.palo([46.59,44.13,-8.52],[45.73,44.47,-8.46],.045,BRONCE,M.laton);
    m.caja([45.78,44.48,-8.49],[1.16,.064,.66],ROBLE,M.madera,.023,[-.2,.22,0]);
    for (const s of ambos) {
      m.en([45.78+s*.27,44.55,-8.49-s*.053],[-.2,.22,.09*s],() => {
        m.caja([0,0,0],[.52,.072,.64],CREMA,M.papel);
        // Dos estampas de la travesía. Sol, luna y tres líneas de oleaje siguen el papel.
        m.cilindro([.081*s,.037,.13],.076,.005,s<0 ? SOL : LILA,M.papel,14);
        for (let j = 0; j < 3; j++) {
          const linea = Array.from({length:9},(_,i) =>
            [-.19+.047*i,.038,-.047-.077*j+.023*Math.sin(1.72*i+s)]);
          m.curva(linea,.008,j===1 ? MAR : TURQ,M.papel,4,12);
        }
        m.caja([0,.037,.24],[.36,.004,.019],CORAL,M.papel);
      });
    }
  }), eje, () => {});
  const hoja = t.pieza('página del cuento',p => {
    p.paño(5,3,(u,v) => [.49*u,.048*Math.sin(Math.PI*u),.63*(v-.5),u,v],CREMA,M.papel);
  },[45.78-eje[0],44.61,-8.49-eje[2]],()=>{});
  atril.add(hoja);
  hoja.rotation.set(-.2,.22,.11);
}
export function biblioteca(t) {
  t.pieza('biblioteca de duelas',m => {
    tarima(m,PISOS.lectura);
    m.en([48.52,43,-11.7],null,() => {
      estantes(m);
      cupula(m);
    });
    sillon(t,m);
    cojines(m,'biblioteca',[0,.083,0]);
  });
}
