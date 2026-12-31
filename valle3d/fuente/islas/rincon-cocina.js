import { M, ROBLE, NOGAL, MIEL, TRIGO, PINO, BRONCE, LATON, TURQ, MAR, HIERRO, CREMA, CORAL, SOL } from './paleta.js';
import { PISOS, TAU } from './forma.js';
import { ambos, deZ } from './astillero.js';
import { tarima, mesa, cojines, taburete, barril, brasas, humo, farol } from './enseres-barco.js';
import { techo } from './camarotes.js';

function horno(m) {
  const barro = '#bd7150';
  m.cilindro([0,.52,0],[.78,.72],1.04,barro,M.tablas);
  m.bola([0,1.15,0],[.81,.93,.78],barro,M.pared,15);
  m.caja([0,.91,.54],[1.44,.16,.83],TRIGO,M.losa,.055);
  m.talla([0,1.29,.714],[[-.425,-.28],[-.425,.07],[-.31,.29],[-.18,.4],[0,.451],
    [.18,.4],[.31,.29],[.425,.07],[.425,-.28]],.17,HIERRO,M.hierro,null,.014);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI*i/8;
    m.caja([.471*Math.cos(a),1.33+.483*Math.sin(a),.801],[.151,.155,.108],
      i%2 ? PINO : MIEL,M.losa,0,[0,0,a]);
  }
  brasas(m,[0,1.024,.822],.334);
  m.cilindro([0,4.01,0],.25,4.51,'#bb704d',M.laton,14);
  for (const h of [2.04,3.1,5.68,6.22]) m.cilindro([0,h,0],.307,.115,BRONCE,M.laton,14);
  m.cilindro([0,6.39,0],[.454,.136],.245,'#9c6548',M.laton);
}
function olla(m,i) {
  const c = [BRONCE,HIERRO,'#c96f51'][i%3];
  m.aro([0,-.088,0],.103,.03,BRONCE,M.laton,null,9,4);
  m.palo([0,-.18,0],[0,-.43,0],.047,ROBLE);
  m.cilindro([0,-.61,0],[.156,.248],.35,c,M.laton,10);
  m.aro([0,-.44,0],.243,.035,LATON,M.laton,deZ,10,4);
  m.bola([0,-.75,0],[.166,.083,.166],c,M.laton,7);
}
// La barra se aparta de la salida por babor y conserva el espacio del
// horno a estribor. Los seis ganchos nacen en la misma recta.
const barra = x => [x,3.795,-1.14+.152*(x+2.53)];
function cocinaAbierta(m) {
  m.caja([0,1.92,-1.91],[5.2,3.84,.18],CREMA,M.pared);
  for (const s of ambos) {
    const paso = s < 0, alto = paso ? .52 : .86;
    m.caja([2.51*s,1.82,paso ? -1.4 : -1.29],[.175,3.64,paso ? 1.17 : 1.39],CREMA,M.pared);
    m.caja([2.49*s,alto/2,.5],[.18,alto,2.76],NOGAL,M.tablas);
    m.caja([2.472*s,3.711,0],[.158,.174,3.76],ROBLE);
    for (const z of [-1.86,1.85]) {
      m.cilindro([s*2.472,1.921,z],.144,3.85,ROBLE);
      for (const h of [.42,3.495]) m.cilindro([s*2.472,h,z],.169,.098,BRONCE,M.laton);
    }
  }
  m.en([1.66,0,-1.096],null,() => horno(m));
  for (const h of [1.31,2.17,3.09]) {
    m.caja([-.86,h,-1.58],[2.94,.14,.49],NOGAL);
    for (let i = 0; i < 5; i++) {
      const a = -2.066+i*.54;
      m.cilindro([a,h+.233,-1.565],[.168,.117],.325,[TURQ,MIEL,CREMA,CORAL][i%4],M.pintura,8);
      m.cilindro([a,h+.416,-1.565],.13,.055,ROBLE,M.madera,8);
    }
  }
  m.palo([-2.49,3.51,1.91],[-1.929,3.51,1.91],.044,BRONCE,M.laton);
  for (let i = 0; i < 2; i++) {
    const a = i ? -2.03 : -2.34;
    m.palo([a,3.51,1.91],[a,2,1.91],.021,ROBLE);
    for (let j = 0; j < 6; j++) {
      const p = [a+.073*(j%2),3.21-.184*j,1.91];
      m.bola(p,i ? [.069,.174,.067] : [.118,.127,.112],i ? '#cb463a' : CREMA,M.hoja,6,[0,0,j%2 ? -.4 : .38]);
    }
  }
  m.palo(barra(-2.53),barra(2.53),.07,HIERRO,M.hierro);
  m.en([0,0,.185],null,() => {
    m.caja([-.31,.629,1.638],[3.79,1.26,.336],MIEL,M.tablas);
    m.caja([-.31,1.305,1.665],[3.94,.158,.63],PINO,M.tablas,.045);
    for (const h of [.21,1.02]) m.caja([-.31,h,1.842],[3.76,.093,.08],ROBLE);
    m.caja([-.46,1.419,1.67],[1.05,.072,.44],NOGAL,M.madera,.024);
    m.palo([-.42,1.521,1.69],[.045,1.521,1.69],.069,'#8dc65a',M.hoja);
    for (let i = 0; i < 3; i++) m.bola([-.67-.134*i,1.489,1.67],.087,CORAL,M.hoja,6);
    farol(m,[-1.73,1.389,1.64],.54);
  });
  techo(m,5.67,4.45,3.92,TURQ);
  for (const s of ambos) m.caja([2.965*s,-.13,.32],[1.124,.26,1.82],TRIGO,M.tablas);
  barril(m,[2.94,0,.55],1.04,true);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4-j; i++) {
    m.cilindro([-2.83-.213*i+.03*j,.121+j*.204,.3],.116,1.46,i%2 ? NOGAL : MIEL,M.madera,7,deZ);
  }
}
function comedor(m) {
  const [x,y,z] = PISOS.comedor;
  tarima(m,PISOS.comedor);
  // Tres gradas entre la cocina y el comedor en voladizo.
  for (let i = 0; i < 3; i++) {
    const p = [x,41.533-i*.177,-1.981+i*.467];
    m.caja(p,[3.764,.178,.491],i%2 ? PINO : TRIGO,M.tablas,.031);
  }
  for (const s of ambos) {
    m.palo([x+1.684*s,41.409,-2.199],[x+1.684*s,41.079,-.848],.154,ROBLE);
    m.caja([x,y-.436,z+s*2.781],[11.971,.277,.27],ROBLE);
  }
  for (let i = 0; i < 4; i++) {
    const a = x-5.221+3.48*i;
    m.caja([a,y-.478,z],[.331,.32,6.244],NOGAL);
    m.palo([a,y-.514,5.122],[a-(i+1)*.82,37.63,-1.342],.213,ROBLE);
    m.palo([a,y-.514,5.122],[a-(i+1)*.82,36.517,-1.342],.173,NOGAL);
    m.cilindro([a,40.506,5.122],.252,.152,BRONCE,M.laton);
  }
  mesa(m,[x,y,z],7.6,1.7,1.28);
  const h = y+1.28;
  for (const s of ambos) {
    taburete(m,[x+s*4.88,y,z]);
    taburete(m,[x+s*3,y,z+1.89]);
    for (const a of [1,3]) taburete(m,[x+s*a,y,z-1.74]);
  }
  for (const s of ambos) for (const [a,b] of [[1,-.43],[3,-.43],[3,.43],[3.49,0]]) {
    m.cilindro([x+s*a,h+.045,z+b],[.188,.281],.091,CREMA,M.pintura,11);
    m.aro([x+s*a,h+.083,z+b],.254,.023,MAR,M.pintura,deZ,11,4);
    m.bola([x+s*a,h+.106,z+b],[.15,.062,.102],a===1 ? SOL : CORAL,M.hoja,6);
  }
  for (const a of [-2,-.5,.4,2]) {
    m.cilindro([x+a,h+.152,z-.235],[.134,.165],.31,TURQ,M.pintura,8);
    m.aro([x+a+.152,h+.15,z-.235],.083,.026,TURQ,M.pintura,null,8,4);
  }
  for (const a of [-1.57,1.57]) {
    m.cilindro([x+a,h+.117,z+.217],[.29,.383],.233,BRONCE,M.mimbre);
    for (let j = 0; j < 5; j++) {
      const k = j*TAU/5;
      m.bola([x+a+.2*Math.cos(k),h+.26,z+.217+.2*Math.sin(k)],.136,j%2 ? SOL : CORAL,M.hoja,7);
    }
  }
  farol(m,[x,h,z+.25],.668);
}
export function cocina(t) {
  const [x,y,z] = PISOS.cocina;
  t.pieza('cocina y mesa de ocho',m => {
    tarima(m,PISOS.cocina);
    m.en([x,y,z],null,() => cocinaAbierta(m));
    comedor(m);
    cojines(m,'cocina');
  });
  for (let i = 0; i < 6; i++) {
    const [a,b,c] = barra(-2.011+i*.8044);
    t.pieza('olla '+(i+1),m => olla(m,i),[x+a,y+b,z+c],(g,reloj,e) => {
      g.rotation.z = .116*e.viento*Math.sin(reloj*2.14-i*.409);
    });
  }
  humo(t,'humo del horno',[x+1.66,y+6.53,z-1.096]);
}
