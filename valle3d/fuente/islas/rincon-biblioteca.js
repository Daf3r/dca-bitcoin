import { M, NOGAL, ROBLE, TRIGO, PINO, BRONCE, LATON, LILA, CORAL, TURQ, CREMA, SOL, MAR, HIERRO } from './paleta.js';
import { TAU, PISOS, semilla } from './forma.js';
import { ambos, deZ, tonos } from './astillero.js';
import { tarima, escala, ojo, cojines } from './enseres-barco.js';

function estantes(m) {
  const az = semilla(81), paleta = [CORAL,MAR,TRIGO,LILA,TURQ,'#a26053',SOL];
  for (let i = 0; i < 12; i++) {
    const a = 1.012+i*(TAU-2.024)/11;
    m.en([0,0,0],[0,a,0],() => {
      m.caja([0,2.05,2.407],[.97,4.1,.184],CREMA,M.pared);
      m.caja([-.439,2.051,2.174],[.098,4.102,.391],NOGAL);
      for (let j = 0; j < 6; j++) {
        const h = .21+j*.653;
        m.caja([0,h,2.16],[.88,.089,.385],NOGAL);
        for (let k = 0; k < 4; k++) {
          if ((i*13+j*7+k)%17 === 2) continue;
          const alto = .368+az()*.206, x = -.278+k*.185;
          const c = paleta[Math.floor(az()*paleta.length)];
          m.caja([x,h+.048+alto*.5,2.111],[.166,alto,.269],c,M.papel);
          if ((j+k)%2) m.caja([x,h+.147,1.976],[.165,.037,.013],PINO,M.pintura);
        }
      }
      if (i%2 === 0) ojo(m,[0,2.484,2.51],.347);
    });
  }
  for (const s of ambos) {
    m.cilindro([1.795*s,1.424,1.702],.172,2.85,ROBLE,M.madera);
    m.cilindro([1.795*s,2.717,1.702],.206,.166,BRONCE,M.laton);
  }
  const arco = Array.from({length:15},(_,i) => [Math.cos(Math.PI*i/14)*1.805,2.76+Math.sin(Math.PI*i/14)*1.19,1.71]);
  m.curva(arco,.177,ROBLE,M.madera,8,21);
  m.curva(arco.map(([x,y,z]) => [x*.974,y-.06,z+.158]),.042,LATON,M.laton,5,21);
  m.paño(18,2,(u,v) => {
    const h = 2.76+Math.sin(u*Math.PI)*1.19;
    return [Math.cos(u*Math.PI)*1.83,h+(4.126-h)*v,1.712,u*4.2,v*1.32];
  },CREMA,M.pared);
  escala(m,[1.34,.12,.35],[1.54,3.84,-.94],.63,false);
  for (const s of ambos) m.cilindro([1.34+s*.315,.134,.356],.13,.077,HIERRO,M.hierro,10,deZ);
}
function cupula(m) {
  for (let i = 0; i < 18; i++) {
    function punto(u,v) {
      const a = (i+u)*TAU/18, h = v*1.529, r = 2.643*Math.cos(h);
      return [Math.sin(a)*r,4.125+1.897*Math.sin(h),Math.cos(a)*r,v*3.63,u*.89];
    }
    m.paño(2,7,punto,tonos(SOL,.83+.076*(i%4)),M.madera);
    m.curva(Array.from({length:8},(_,j) => punto(0,j/7).slice(0,3)),.047,BRONCE,M.laton,4,7);
  }
  m.aro([0,4.104,0],2.631,.127,ROBLE,M.madera,deZ,30);
  m.aro([0,4.19,0],2.643,.048,CREMA,M.pintura,deZ,30);
  m.cilindro([0,6.046,0],.263,.19,BRONCE,M.laton,12);
  m.bola([0,6.25,0],.17,LATON,M.laton);
}
function sillon(t,m) {
  // El respaldo termina bajo el pelo. El cojín se hunde en el asiento
  // para sostener el cuerpo sin atravesar el bajo del vestido.
  m.en([45.32,43,-9.47],[0,.35,0],() => {
    m.caja([0,.28,-.072],[1.79,.54,1.664],MAR,M.lona,.13);
    m.caja([0,.546,-.104],[1.43,.1,1.127],TURQ,M.lona,.043);
    m.caja([0,.436,-1.043],[1.92,.87,.39],TURQ,M.lona,.164,[-.16,0,0]);
    for (const s of ambos) m.caja([.999*s,.61,-.187],[.286,.622,1.096],TURQ,M.lona,.129);
  });
  m.palo([44.54,43,-11.22],[44.54,46.85,-11.22],.089,ROBLE);
  m.palo([44.54,46.85,-11.22],[44.883,47.426,-9.52],.075,ROBLE);
  for (let k = 0; k < 10; k++) {
    t.telas.paño(4,5,(u,v) => {
      const a = TAU*(k+u)/10, r = .02+v*1.495;
      const h = 47.534-.532*v*v-.13*Math.sin(u*Math.PI)*v**5;
      return [44.863+Math.cos(a)*r,h,-9.5+Math.sin(a)*r,u,v*1.52,v*.082];
    },k%2 ? CREMA : CORAL,M.lona);
  }
  m.bola([44.86,47.54,-9.5],.158,BRONCE,M.laton);
  // El tablero gira en torno al herraje de estribor. Libro y hoja son
  // hijos del mismo eje, también con los aparejos reunidos en una malla.
  const eje = [46.59,.044,-8.524];
  m.cilindro([eje[0],43.056,eje[2]],[.216,.142],.112,BRONCE,M.laton,8);
  m.palo([eje[0],43.076,eje[2]],[eje[0],44.195,eje[2]],.068,ROBLE);
  const atril = t.pieza('atril de lectura', m => m.en([-eje[0],0,-eje[2]],null,() => {
    m.palo([46.59,44.13,-8.524],[45.729,44.466,-8.456],.045,BRONCE,M.laton);
    m.caja([45.78,44.484,-8.49],[1.16,.064,.664],ROBLE,M.madera,.023,[-.2,.22,0]);
    for (const s of ambos) {
      m.en([45.78+s*.274,44.548,-8.49-s*.053],[-.2,.22,.09*s],() => {
        m.caja([0,0,0],[.524,.072,.642],CREMA,M.papel);
        // Dos estampas de la travesía. Sol, luna y tres líneas de oleaje siguen el papel.
        m.cilindro([.081*s,.037,.131],.076,.005,s<0 ? SOL : LILA,M.papel,14);
        for (let j = 0; j < 3; j++) {
          const linea = Array.from({length:9},(_,i) =>
            [-.188+.047*i,.038,-.047-.077*j+.023*Math.sin(1.715*i+s)]);
          m.curva(linea,.008,j===1 ? MAR : TURQ,M.papel,4,12);
        }
        m.caja([0,.037,.243],[.365,.004,.019],CORAL,M.papel);
      });
    }
  }), eje, () => {});
  const hoja = t.pieza('página del cuento',p => {
    p.paño(5,3,(u,v) => [.492*u,.048*Math.sin(Math.PI*u),.628*(v-.5),u,v],CREMA,M.papel);
  },[45.78-eje[0],44.614,-8.49-eje[2]],()=>{});
  atril.add(hoja);
  hoja.rotation.set(-.2,.22,.114);
}
export function biblioteca(t) {
  t.pieza('biblioteca de duelas',m => {
    tarima(m,PISOS.lectura);
    m.en([48.517,43,-11.7],null,() => {
      estantes(m);
      cupula(m);
    });
    sillon(t,m);
    cojines(m,'biblioteca',[0,.083,0]);
  });
}
