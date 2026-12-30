// Un desembarcadero orientado a la caída de agua. Los peces salen al otro lado del tablón.
import { ambos, deX, deZ } from './astillero.js';
import { AGUA_ALTA } from './monte.js';
import { TAU } from './forma.js';
import { M, ROBLE, PINO, NOGAL, BRONCE, LATON, TURQ, CREMA, CORAL, HIERRO, SOGA } from './paleta.js';
import { soga, rollo } from './enseres-barco.js';

const x=42.68, y=9.42, z=22.08, giro=-.764;
const agua=AGUA_ALTA-y;
// Hueco libre de pie, de perfil a la cámara de la poza.
export const PESCADOR=[x-.56*Math.cos(giro)-.21*Math.sin(giro),y,z+.56*Math.sin(giro)-.21*Math.cos(giro),Math.PI+giro,2.4];

function pilotes(m) {
  for(const s of ambos) {
    for(const u of [-1.876,1.876]) {
      m.cilindro([u,-2.2,1.572*s],.156,4.117,ROBLE,M.madera,8);
      m.palo([u,-1.138,s*1.572],[u*.47,-.26,1.572*s],.099,NOGAL);
    }
    m.caja([0,-.284,s*1.471],[4.225,.25,.23],ROBLE);
    // El último tramo descansa sobre la orilla. La cuña encaja bajo el tablón de acceso.
    m.palo([2.02,-.24,.91*s],[5.72,.37,.91*s],.119,ROBLE);
    m.caja([6.48,.36,.91*s],[2.064,.24,.22],ROBLE);
    for(const [u,h] of [[2.077,0],[4.013,.32],[5.856,.641]]) {
      const v=1.134*s;
      m.cilindro([u,h-1.46,v],.136,4.52,NOGAL,M.madera,8);
      m.cilindro([u,h+.672,v],.141,.078,BRONCE,M.laton,8);
      m.cilindro([u,h+.816,v],.148,.053,TURQ,M.pintura,8);
      if(u>2.1) soga(m,[u-1.914,h+.338,v],[u,h+.645,v],.162);
    }
  }
  for(let j=0;j<10;j++) m.caja([(j-4.5)*.432,-.094,0],[.422,.188,3.696],j%3?'#cd9763':PINO,M.tablas);
  for(let j=0;j<13;j++) {
    const u=2.387+j*.453, h=Math.min(.644,.081*(j+1))-.118*Math.max(j-10,0);
    m.caja([u,h-.102,0],[.449,.205,2.233],j%3?PINO:'#dba875',M.tablas);
  }
  for(const s of ambos) {
    m.cilindro([-2.05,-.04,s*1.697],.151,1.442,ROBLE,M.madera,9);
    for(const h of [.16,.24,.32]) m.cilindro([-2.05,h,s*1.697],.166,.07,SOGA,M.cuerda,9);
    m.cilindro([-2.05,.68,s*1.697],.158,.106,TURQ,M.pintura,9);
  }
  soga(m,[-2.05,.294,1.697],[-2.05,.294,-1.697],.17);
}

function cana(m) {
  m.cilindro([.781,.486,-1.541],.124,.975,ROBLE,M.madera,9);
  m.cilindro([.781,.909,-1.541],.131,.197,LATON,M.laton,9);
  m.palo([.781,.637,-1.292],[.781,1.51,-1.999],.075,HIERRO,M.hierro,8);
  m.curva([[.781,1.464,-1.975],[.781,2.38,-2.83],[.781,3.18,-3.957],[.781,3.427,-5.046]],
    .048,PINO,M.madera,6,12);
  m.cilindro([.78,1.276,-1.951],.204,.117,BRONCE,M.laton,9,deX);
  m.aro([.852,1.276,-1.951],.16,.048,LATON,M.laton,[0,Math.PI/2,0],9,4);
  m.palo([.803,1.241,-2.055],[1.104,1.241,-2.055],.038,HIERRO,M.hierro,5);
  m.aro([.781,3.385,-5.038],.063,.019,BRONCE,M.laton,null,7,4);
  // El sedal sigue al corcho por un extremo y a la caña por el otro.
  m.efecto=-19;
  m.palo([.781,3.341,-5.038],[.781,agua+.212,-5.038],.012,CREMA,M.cuerda,4);
  m.cilindro([.781,agua+.175,-5.038],.041,.47,CREMA,M.pintura,5);
  m.bola([.781,agua+.028,-5.038],[.13,.213,.13],CORAL,M.pintura,9);
  m.cilindro([.781,agua+.081,-5.038],.134,.066,CREMA,M.pintura,10);
  m.efecto=0;
  for(const r of [.242,.456]) m.paño(24,1,(u,v)=>{
    const a=TAU*u,d=r+.032*v+.026*Math.sin(a*4);
    return [.781+d*Math.cos(a),agua+.017,-5.038+d*.88*Math.sin(a)];
  },CREMA,M.agua);
}

function cebo(m) {
  const c=[1.44,.349,1.18];
  m.cilindro(c,[.291,.367],.684,TURQ,M.pintura,10);
  m.aro([1.44,.684,1.18],.363,.049,LATON,M.laton,deZ,11,4);
  m.cilindro([1.44,.699,1.18],.319,.047,'#325368',M.agua,10);
  m.curva([[1.44,.597,.839],[1.83,.84,.846],[1.94,.913,1.213],[1.83,.84,1.529],[1.44,.597,1.531]],
    .027,BRONCE,M.laton,4,12);
  rollo(m,[-1.329,0,1.176],.311);
}
export function pesquero(m) {
  m.en([x,y,z],[0,giro,0],()=>{
    pilotes(m);
    cana(m);
    cebo(m);
  });
}
