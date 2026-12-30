import { M, ROBLE, NOGAL, MIEL, PINO, BRONCE, LATON, CREMA, MAR, TURQ, LILA, CORAL, SOL, HIERRO, SOGA } from './paleta.js';
import { frente, TAU } from './forma.js';
import { ambos, deZ } from './astillero.js';
import { ojo, barril, cajon, farol, rollo, pez, soga } from './enseres-barco.js';
import { hamaca } from './rincon-popa.js';

export const ESCOTILLA = [29,31.52,frente(29,31.52)+.577];

// El exterior puede montarse sin instanciar el cuarto ni sus articulaciones.
export function escotilla(t) {
  t.pieza('compuerta y cinco ojos de buey',m => {
    for (const [x,y,r] of [[17.6,33.4,.72],[22.4,33,.72],[36.4,33.2,.72],[44.6,33.6,.72],[49.4,34.4,.62]]) {
      const z = frente(x,y);
      const dx = (frente(x+1,y)-frente(x-1,y))*.5;
      const dy = (frente(x,y+1)-frente(x,y-1))*.5;
      m.en([x,y,z+.37],[0,-Math.atan(dx),0],() => {
        m.en([0,0,0],[Math.atan2(dy,Math.hypot(1,dx)),0,0],() => {
          m.cilindro([0,0,-.39],[r*1.39,r*1.19],1.041,ROBLE,M.tablas,16,deZ);
          ojo(m,[0,0,.113],r);
        });
      });
    }
    m.en(ESCOTILLA,[.704,0,0],() => {
      m.caja([0,0,-.407],[4.26,3.5,1.05],ROBLE,M.tablas,.185);
      m.caja([0,0,.099],[3.86,3.1,.23],MIEL,M.tablas,.131);
      ojo(m,[0,.133,.329],.812);
      for (const s of ambos) {
        m.caja([1.489*s,0,.263],[.144,3.02,.09],BRONCE,M.laton);
        for (const j of ambos) {
          m.caja([1.759*s,j*.938,.307],[.58,.265,.131],HIERRO,M.hierro);
          m.bola([1.644*s,j*.938,.393],.073,LATON,M.laton);
        }
      }
      m.cilindro([0,-.886,.318],.088,.25,HIERRO,M.hierro,7,deZ);
      m.aro([0,-1.087,.406],.202,.068,BRONCE,M.laton,null,10);
    });
  });
}
function pared(m) {
  // El hueco del ventanal es real. Los peces pasan entre la pared y la claridad exterior.
  m.en([29,33.587,-2],null,() => {
    m.paño(40,1,(u,v) => {
      const a = TAU*u, x = Math.cos(a), y = Math.sin(a);
      const r = v ? 2.6/Math.max(Math.abs(x),Math.abs(y)) : 1.104;
      return [r*x,r*y,0,r*x,r*y];
    },MIEL,M.tablas);
    for (const s of ambos) m.caja([4.8*s,-.087,-.13],[4.403,5,.261],MIEL,M.tablas);
    m.aro([0,0,.069],1.161,.135,ROBLE,M.madera,null,26);
    m.aro([0,0,.181],1.153,.065,LATON,M.laton,null,26);
    // El fondo se curva hasta tocar el casco a los lados. La zona central queda libre para los peces.
    m.paño(14,2,(u,v) => {
      const x = (2*u-1)*5.78, y = (v-.5)*4.79;
      return [x,y,-5.62+5.45*(2*u-1)**6,x,y];
    },'#ffffff',M.cielo);
    for (let i = 0; i < 10; i++) {
      const a = TAU*i/10;
      m.bola([1.15*Math.cos(a),1.15*Math.sin(a),.223],.062,HIERRO,M.hierro,6);
    }
  });
}
function redDePesca(m) {
  const a = [30.613,35.478,-1.702], b = [34.52,35.543,-1.737];
  m.bola(a,.101,LATON,M.laton);
  m.bola(b,.101,LATON,M.laton);
  const borde = soga(m,a,b,.368,.046,SOGA);
  function nudo(u,v) {
    const [x,y,z] = borde(u);
    return [x+.237*v,y-v*(1.168+.486*Math.sin(u*Math.PI)),z+.316*Math.sin(v*2.28)];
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
  m.en([31.293,32.013,3.936],[0,.316,0],() => {
    m.caja([0,0,0],[.717,.034,.481],CREMA,M.papel);
    m.talla([0,.024,0],[[-.35,-.23],[.354,-.23],[0,.097]],.017,PINO,M.papel,[Math.PI/2,0,0],0);
    m.cilindro([0,.044,.043],.077,.036,CORAL,M.pintura,8);
  });
}
// La cámara mira desde el acceso. Fuera de los catorce por siete del cuarto, el
// umbral completa el encuadre alto con las cuadernas y una alfombra de rumbo.
function entrada(m) {
  m.caja([29,30.865,7.05],[9.72,.27,4.1],NOGAL,M.tablas);
  m.caja([29,36.11,7.05],[9.72,.219,4.1],MIEL,M.tablas);
  for (const s of ambos) {
    m.caja([29+s*4.68,33.5,7.05],[.25,5,4.1],NOGAL,M.tablas);
    m.caja([29+s*.888,31.038,7.211],[.068,.012,3.281],CORAL,M.lona);
    m.caja([29+s*.761,31.038,7.211],[.028,.01,3.251],SOGA,M.cuerda);
    for (const z of [5.226,6.91,8.704]) {
      m.palo([29+s*4.36,30.929,z],[29+s*4.36,36.133,z],.19,ROBLE);
      m.curva([[29+s*4.36,34.225,z],[29+s*4.028,35.279,z],[29+s*3.21,35.825,z],
        [29+s*2.527,35.913,z]],.143,ROBLE,M.madera,6,8);
    }
  }
  for (const z of [5.226,6.91,8.704]) {
    m.caja([29,35.897,z],[8.844,.28,.321],ROBLE,M.madera,.061);
    for (const s of ambos) m.caja([29+s*1.188,35.866,z],[.144,.322,.35],BRONCE,M.laton);
  }
  // La luz queda arriba y a los lados, fuera de las caras de los tres puestos.
  for (const s of ambos) {
    const x = 29+s*1.366;
    m.palo([x,35.855,6.91],[x,35.582,6.91],.036,BRONCE,M.laton,6);
    farol(m,[x,35.03,6.91],.631);
    soga(m,[x,35.787,6.91],[29,35.781,6.91],.238,.04);
  }
  m.caja([29,31.017,7.211],[2.07,.034,3.29],MAR,M.lona);
  for (const z of [5.807,8.621]) m.caja([29,31.041,z],[1.79,.014,.057],CREMA,M.lona);
  for (const s of ambos) for (let j = 0; j < 15; j++) {
    const x = 28.069+j*.133;
    m.palo([x,31.029,7.211+s*1.612],[x+.017,31.024,7.211+s*(1.731+.032*Math.sin(j))],.022,SOGA,M.cuerda,4);
  }
  m.aro([29,31.043,7.204],.565,.018,CREMA,M.cuerda,deZ,26,4);
  for (let i = 0; i < 8; i++) {
    const r = i%2 ? .372 : .644;
    m.talla([29,31.048,7.204],[[0,r],[-.083,.141],[0,.07],[.083,.141]],.013,
      i===0 ? CORAL : i%2 ? TURQ : CREMA,M.lona,[Math.PI/2,0,TAU*i/8],0);
  }
  m.cilindro([29,31.049,7.204],.109,.027,SOL,M.lona,10);
}
function costillas(m) {
  m.caja([29,30.86,1.5],[14,.28,7],MIEL,M.tablas);
  m.caja([29,36.109,1.5],[14,.217,7],NOGAL,M.tablas);
  for (const s of ambos) m.caja([29+7*s,33.5,1.5],[.29,5,7],MIEL,M.tablas);
  for (let j = 0; j < 5; j++) {
    const z = -1.854+1.658*j;
    // Las dos costillas comparten una única viga transversal.
    m.palo([23.82,35.91,z],[34.18,35.91,z],.142,ROBLE);
    for (const s of ambos) {
      m.curva([[29+5.778*s,30.903,z],[29+6.55*s,31.837,z],[29+6.737*s,33.902,z],
        [29+6.25*s,35.52,z],[29+5.18*s,36.03,z]],.168,ROBLE,M.madera,6,10);
    }
  }
}
export function bodega(t) {
  t.pieza('bodega de catorce por siete',m => {
    costillas(m);
    entrada(m);
    redDePesca(m);
    pared(m);
    for (const [x,z,s] of [[24.68,-.844,.98],[25.792,-.88,1.18],[32.12,-1.13,1.43],[33.551,-1,.98]]) {
      barril(m,[x,31,z],s);
    }
    for (const [x,y,z] of [[27.162,31,-.88],[26.963,32,-.769],[30.79,31,-1.238],[31.268,31,3.871]]) {
      cajon(m,[x,y,z]);
    }
    rollo(m,[33.432,31,3.923]);
    rollo(m,[27.23,31,3.642]);
    for (const s of ambos) for (const z of [-1.337,3.857]) {
      m.cilindro([29+5.529*s,33.5,z],.136,5,ROBLE);
    }
    m.palo([27.606,35.903,-1.277],[27.606,34.915,-1.277],.078,BRONCE,M.laton);
    for (const x of [24.331,33.83]) {
      m.caja([x,33.36,-1.746],[.748,.186,.633],ROBLE);
      farol(m,[x,33.47,-1.565],.732);
    }
  });
  for (const [i,s] of ambos.entries()) {
    t.pieza('hamaca de bodega '+i,m => hamaca(m,5.194,1.32,.949,i ? TURQ : CORAL),[29+s*5.529,32.887,1.26],
      (p,reloj) => p.rotation.set(.159*Math.sin(1.2*reloj+i),Math.PI/2,0,'YXZ'));
  }
  t.pieza('litera de bodega',m => hamaca(m,4.135,1.262,.992,LILA),[25.543,34.918,-1.277],
    (p,reloj) => { p.rotation.x = .132*Math.sin(reloj*1.334+.7); });
  t.pieza('farol colgante',m => {
    m.palo([0,0,0],[0,-.626,0],.049,BRONCE,M.laton);
    farol(m,[0,-1.608,0]);
  },[30.747,35.952,1.469],(p,reloj) => { p.rotation.z = .148*Math.sin(reloj*1.11); });
  t.pieza('peces de la ventana',m => {
    // El grupo gira entero al terminar cada pasada. Su radio incluye el último coletazo.
    for (let i = 0; i < 5; i++) pez(m,[(i-2)*.784,.336*Math.sin(i*2.31),-.12*(i%2)],.485,[CORAL,SOL,MAR][i%3]);
  },[29,33.587,-4.486],(p,reloj) => {
    p.position.x = 29+1.876*Math.sin(reloj*.546);
    p.position.y = 33.559+.223*Math.sin(reloj*1.28);
    p.rotation.y = Math.PI*(.5-.5*Math.tanh(Math.cos(reloj*.546)*6));
  });
}
