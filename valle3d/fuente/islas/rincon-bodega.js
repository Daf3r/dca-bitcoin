import { M, ROBLE, NOGAL, MIEL, PINO, BRONCE, LATON, CREMA, MAR, TURQ, LILA, CORAL, SOL, HIERRO, SOGA } from './paleta.js';
import { frente, TAU } from './forma.js';
import { ambos, deZ } from './astillero.js';
import { ojo, barril, cajon, farol, rollo, pez, soga } from './enseres-barco.js';
import { hamaca } from './rincon-popa.js';

export const ESCOTILLA = [29,31.52,frente(29,31.52)+.58];

// El exterior puede montarse sin instanciar el cuarto ni sus articulaciones.
export function escotilla(t) {
  t.pieza('compuerta y cinco ojos de buey',m => {
    for (const [x,y,r] of [[17.6,33.4,.72],[22.4,33,.72],[36.4,33.2,.72],[44.6,33.6,.72],[49.4,34.4,.62]]) {
      const z = frente(x,y);
      const dx = (frente(x+1,y)-frente(x-1,y))*.5;
      const dy = (frente(x,y+1)-frente(x,y-1))*.5;
      m.en([x,y,z+.37],[0,-Math.atan(dx),0],() => {
        m.en([0,0,0],[Math.atan2(dy,Math.hypot(1,dx)),0,0],() => {
          m.cilindro([0,0,-.39],[r*1.39,r*1.19],1.04,ROBLE,M.tablas,16,deZ);
          ojo(m,[0,0,.11],r);
        });
      });
    }
    m.en(ESCOTILLA,[.7,0,0],() => {
      m.caja([0,0,-.41],[4.26,3.5,1.05],ROBLE,M.tablas,.18);
      m.caja([0,0,.099],[3.86,3.1,.23],MIEL,M.tablas,.13);
      ojo(m,[0,.13,.33],.81);
      for (const s of ambos) {
        m.caja([1.49*s,0,.26],[.14,3.02,.09],BRONCE,M.laton);
        for (const j of ambos) {
          m.caja([1.76*s,j*.94,.31],[.58,.27,.13],HIERRO,M.hierro);
          m.bola([1.64*s,j*.94,.39],.073,LATON,M.laton);
        }
      }
      m.cilindro([0,-.89,.32],.088,.25,HIERRO,M.hierro,7,deZ);
      m.aro([0,-1.09,.41],.2,.068,BRONCE,M.laton,null,10);
    });
  });
}
function pared(m) {
  // El hueco del ventanal es real. Los peces pasan entre la pared y la claridad exterior.
  m.en([29,33.59,-2],null,() => {
    m.paño(40,1,(u,v) => {
      const a = TAU*u, x = Math.cos(a), y = Math.sin(a);
      const r = v ? 2.6/Math.max(Math.abs(x),Math.abs(y)) : 1.1;
      return [r*x,r*y,0,r*x,r*y];
    },MIEL,M.tablas);
    for (const s of ambos) m.caja([4.8*s,-.087,-.13],[4.4,5,.26],MIEL,M.tablas);
    m.aro([0,0,.069],1.16,.14,ROBLE,M.madera,null,26);
    m.aro([0,0,.18],1.15,.065,LATON,M.laton,null,26);
    // El fondo se curva hasta tocar el casco a los lados. La zona central queda libre para los peces.
    m.paño(14,2,(u,v) => {
      const x = (2*u-1)*5.78, y = (v-.5)*4.79;
      return [x,y,-5.62+5.45*(2*u-1)**6,x,y];
    },'#ffffff',M.cielo);
    for (let i = 0; i < 10; i++) {
      const a = TAU*i/10;
      m.bola([1.15*Math.cos(a),1.15*Math.sin(a),.22],.062,HIERRO,M.hierro,6);
    }
  });
}
function redDePesca(m) {
  const a = [30.61,35.48,-1.7], b = [34.52,35.54,-1.74];
  m.bola(a,.1,LATON,M.laton);
  m.bola(b,.1,LATON,M.laton);
  const borde = soga(m,a,b,.37,.046,SOGA);
  function nudo(u,v) {
    const [x,y,z] = borde(u);
    return [x+.24*v,y-v*(1.17+.49*Math.sin(u*Math.PI)),z+.32*Math.sin(v*2.28)];
  }
  for (let j = 0; j <= 5; j++) {
    const v = j/5;
    m.curva(Array.from({length:12},(_,i) => nudo(i/11,v)),j===5 ? .034 : .019,j===5 ? SOGA : MAR,M.cuerda,4,13);
  }
  for (let i = 0; i <= 11; i++) {
    const u = i/11;
    m.curva(Array.from({length:6},(_,j) => nudo(u,j/5)),.023,TURQ,M.cuerda,4,6);
    if (i%2) m.bola(nudo(u,1),.094,i%3 ? CORAL : CREMA,M.pintura,6);
  }
  m.en([31.29,32.01,3.94],[0,.32,0],() => {
    m.caja([0,0,0],[.72,.034,.48],CREMA,M.papel);
    m.talla([0,.024,0],[[-.35,-.23],[.35,-.23],[0,.097]],.017,PINO,M.papel,[Math.PI/2,0,0],0);
    m.cilindro([0,.044,.043],.077,.036,CORAL,M.pintura,8);
  });
}
// La cámara mira desde el acceso. Fuera de los catorce por siete del cuarto, el
// umbral completa el encuadre alto con las cuadernas y una alfombra de rumbo.
function entrada(m) {
  m.caja([29,30.86,7.05],[9.72,.27,4.1],NOGAL,M.tablas);
  m.caja([29,36.11,7.05],[9.72,.22,4.1],MIEL,M.tablas);
  for (const s of ambos) {
    m.caja([29+s*4.68,33.5,7.05],[.25,5,4.1],NOGAL,M.tablas);
    m.caja([29+s*.89,31.04,7.21],[.068,.012,3.28],CORAL,M.lona);
    m.caja([29+s*.76,31.04,7.21],[.028,.01,3.25],SOGA,M.cuerda);
    for (const z of [5.23,6.91,8.7]) {
      m.palo([29+s*4.36,30.93,z],[29+s*4.36,36.13,z],.19,ROBLE);
      m.curva([[29+s*4.36,34.23,z],[29+s*4.03,35.28,z],[29+s*3.21,35.83,z],
        [29+s*2.53,35.91,z]],.14,ROBLE,M.madera,6,8);
    }
  }
  for (const z of [5.23,6.91,8.7]) {
    m.caja([29,35.9,z],[8.84,.28,.32],ROBLE,M.madera,.061);
    for (const s of ambos) m.caja([29+s*1.19,35.87,z],[.14,.32,.35],BRONCE,M.laton);
  }
  // La luz queda arriba y a los lados, fuera de las caras de los tres puestos.
  for (const s of ambos) {
    const x = 29+s*1.37;
    m.palo([x,35.85,6.91],[x,35.58,6.91],.036,BRONCE,M.laton,6);
    farol(m,[x,35.03,6.91],.63);
    soga(m,[x,35.79,6.91],[29,35.78,6.91],.24,.04);
  }
  m.caja([29,31.02,7.21],[2.07,.034,3.29],MAR,M.lona);
  for (const z of [5.81,8.62]) m.caja([29,31.04,z],[1.79,.014,.057],CREMA,M.lona);
  for (const s of ambos) for (let j = 0; j < 15; j++) {
    const x = 28.07+j*.13;
    m.palo([x,31.03,7.21+s*1.61],[x+.017,31.02,7.21+s*(1.73+.032*Math.sin(j))],.022,SOGA,M.cuerda,4);
  }
  m.aro([29,31.04,7.2],.56,.018,CREMA,M.cuerda,deZ,26,4);
  for (let i = 0; i < 8; i++) {
    const r = i%2 ? .37 : .64;
    m.talla([29,31.05,7.2],[[0,r],[-.083,.14],[0,.07],[.083,.14]],.013,
      i===0 ? CORAL : i%2 ? TURQ : CREMA,M.lona,[Math.PI/2,0,TAU*i/8],0);
  }
  m.cilindro([29,31.05,7.2],.11,.027,SOL,M.lona,10);
}
function costillas(m) {
  m.caja([29,30.86,1.5],[14,.28,7],MIEL,M.tablas);
  m.caja([29,36.11,1.5],[14,.22,7],NOGAL,M.tablas);
  for (const s of ambos) m.caja([29+7*s,33.5,1.5],[.29,5,7],MIEL,M.tablas);
  for (let j = 0; j < 5; j++) {
    const z = -1.85+1.66*j;
    // Las dos costillas comparten una única viga transversal.
    m.palo([23.82,35.91,z],[34.18,35.91,z],.14,ROBLE);
    for (const s of ambos) {
      m.curva([[29+5.78*s,30.9,z],[29+6.55*s,31.84,z],[29+6.74*s,33.9,z],
        [29+6.25*s,35.52,z],[29+5.18*s,36.03,z]],.17,ROBLE,M.madera,6,10);
    }
  }
}
export function bodega(t) {
  t.pieza('bodega de catorce por siete',m => {
    costillas(m);
    entrada(m);
    redDePesca(m);
    pared(m);
    for (const [x,z,s] of [[24.68,-.84,.98],[25.79,-.88,1.18],[32.12,-1.13,1.43],[33.55,-1,.98]]) {
      barril(m,[x,31,z],s);
    }
    for (const [x,y,z] of [[27.16,31,-.88],[26.96,32,-.77],[30.79,31,-1.24],[31.27,31,3.87]]) {
      cajon(m,[x,y,z]);
    }
    rollo(m,[33.43,31,3.92]);
    rollo(m,[27.23,31,3.64]);
    for (const s of ambos) for (const z of [-1.34,3.86]) {
      m.cilindro([29+5.53*s,33.5,z],.14,5,ROBLE);
    }
    m.palo([27.61,35.9,-1.28],[27.61,34.91,-1.28],.078,BRONCE,M.laton);
    for (const x of [24.33,33.83]) {
      m.caja([x,33.36,-1.75],[.75,.19,.63],ROBLE);
      farol(m,[x,33.47,-1.56],.73);
    }
  });
  for (const [i,s] of ambos.entries()) {
    t.pieza('hamaca de bodega '+i,m => hamaca(m,5.19,1.32,.95,i ? TURQ : CORAL),[29+s*5.53,32.89,1.26],
      (p,reloj) => p.rotation.set(.16*Math.sin(1.2*reloj+i),Math.PI/2,0,'YXZ'));
  }
  t.pieza('litera de bodega',m => hamaca(m,4.13,1.26,.99,LILA),[25.54,34.92,-1.28],
    (p,reloj) => { p.rotation.x = .13*Math.sin(reloj*1.33+.7); });
  t.pieza('farol colgante',m => {
    m.palo([0,0,0],[0,-.63,0],.049,BRONCE,M.laton);
    farol(m,[0,-1.61,0]);
  },[30.75,35.95,1.47],(p,reloj) => { p.rotation.z = .15*Math.sin(reloj*1.11); });
  t.pieza('peces de la ventana',m => {
    // El grupo gira entero al terminar cada pasada. Su radio incluye el último coletazo.
    for (let i = 0; i < 5; i++) pez(m,[(i-2)*.78,.34*Math.sin(i*2.31),-.12*(i%2)],.48,[CORAL,SOL,MAR][i%3]);
  },[29,33.59,-4.49],(p,reloj) => {
    p.position.x = 29+1.88*Math.sin(reloj*.55);
    p.position.y = 33.56+.22*Math.sin(reloj*1.28);
    p.rotation.y = Math.PI*(.5-.5*Math.tanh(Math.cos(reloj*.55)*6));
  });
}
