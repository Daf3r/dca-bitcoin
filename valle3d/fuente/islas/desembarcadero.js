// Un desembarcadero orientado a la caída de agua. Los peces salen al otro lado del tablón.
import { ambos, deX, deZ } from './astillero.js';
import { AGUA_ALTA } from './monte.js';
import { TAU } from './forma.js';
import { M, ROBLE, PINO, NOGAL, BRONCE, LATON, TURQ, CREMA, CORAL, HIERRO, SOGA } from './paleta.js';
import { soga, rollo } from './enseres-barco.js';

const x=42.68, y=9.42, z=22.08, giro=-.76;
const agua=AGUA_ALTA-y;
// Hueco libre de pie, de perfil a la cámara de la poza.
export const PESCADOR=[x-.56*Math.cos(giro)-.21*Math.sin(giro),y,z+.56*Math.sin(giro)-.21*Math.cos(giro),Math.PI+giro,2.4];

function pilotes(m) {
  for(const s of ambos) {
    for(const u of [-1.88,1.88]) {
      m.cilindro([u,-2.2,1.57*s],.16,4.12,ROBLE,M.madera,8);
      m.palo([u,-1.14,s*1.57],[u*.47,-.26,1.57*s],.099,NOGAL);
    }
    m.caja([0,-.28,s*1.47],[4.23,.25,.23],ROBLE);
    // El último tramo descansa sobre la orilla. La cuña encaja bajo el tablón de acceso.
    m.palo([2.02,-.24,.91*s],[5.72,.37,.91*s],.12,ROBLE);
    m.caja([6.48,.36,.91*s],[2.06,.24,.22],ROBLE);
    for(const [u,h] of [[2.08,0],[4.01,.32],[5.86,.64]]) {
      const v=1.13*s;
      m.cilindro([u,h-1.46,v],.14,4.52,NOGAL,M.madera,8);
      m.cilindro([u,h+.67,v],.14,.078,BRONCE,M.laton,8);
      m.cilindro([u,h+.82,v],.15,.053,TURQ,M.pintura,8);
      if(u>2.1) soga(m,[u-1.91,h+.34,v],[u,h+.65,v],.16);
    }
  }
  for(let j=0;j<10;j++) m.caja([(j-4.5)*.43,-.094,0],[.42,.19,3.7],j%3?'#cd9763':PINO,M.tablas);
  for(let j=0;j<13;j++) {
    const u=2.39+j*.45, h=Math.min(.64,.081*(j+1))-.12*Math.max(j-10,0);
    m.caja([u,h-.1,0],[.45,.21,2.23],j%3?PINO:'#dba875',M.tablas);
  }
  for(const s of ambos) {
    m.cilindro([-2.05,-.04,s*1.7],.15,1.44,ROBLE,M.madera,9);
    for(const h of [.16,.24,.32]) m.cilindro([-2.05,h,s*1.7],.17,.07,SOGA,M.cuerda,9);
    m.cilindro([-2.05,.68,s*1.7],.16,.11,TURQ,M.pintura,9);
  }
  soga(m,[-2.05,.29,1.7],[-2.05,.29,-1.7],.17);
}

function cana(m) {
  m.cilindro([.78,.49,-1.54],.12,.98,ROBLE,M.madera,9);
  m.cilindro([.78,.91,-1.54],.13,.2,LATON,M.laton,9);
  m.palo([.78,.64,-1.29],[.78,1.51,-2],.075,HIERRO,M.hierro,8);
  m.curva([[.78,1.46,-1.98],[.78,2.38,-2.83],[.78,3.18,-3.96],[.78,3.43,-5.05]],
    .048,PINO,M.madera,6,12);
  m.cilindro([.78,1.28,-1.95],.2,.12,BRONCE,M.laton,9,deX);
  m.aro([.85,1.28,-1.95],.16,.048,LATON,M.laton,[0,Math.PI/2,0],9,4);
  m.palo([.8,1.24,-2.06],[1.1,1.24,-2.06],.038,HIERRO,M.hierro,5);
  m.aro([.78,3.39,-5.04],.063,.019,BRONCE,M.laton,null,7,4);
  // El sedal sigue al corcho por un extremo y a la caña por el otro.
  m.efecto=-19;
  m.palo([.78,3.34,-5.04],[.78,agua+.21,-5.04],.012,CREMA,M.cuerda,4);
  m.cilindro([.78,agua+.18,-5.04],.041,.47,CREMA,M.pintura,5);
  m.bola([.78,agua+.028,-5.04],[.13,.21,.13],CORAL,M.pintura,9);
  m.cilindro([.78,agua+.081,-5.04],.13,.066,CREMA,M.pintura,10);
  m.efecto=0;
  for(const r of [.24,.46]) m.paño(24,1,(u,v)=>{
    const a=TAU*u,d=r+.032*v+.026*Math.sin(a*4);
    return [.78+d*Math.cos(a),agua+.017,-5.04+d*.88*Math.sin(a)];
  },CREMA,M.agua);
}

function cebo(m) {
  const c=[1.44,.35,1.18];
  m.cilindro(c,[.29,.37],.68,TURQ,M.pintura,10);
  m.aro([1.44,.68,1.18],.36,.049,LATON,M.laton,deZ,11,4);
  m.cilindro([1.44,.7,1.18],.32,.047,'#325368',M.agua,10);
  m.curva([[1.44,.6,.84],[1.83,.84,.85],[1.94,.91,1.21],[1.83,.84,1.53],[1.44,.6,1.53]],
    .027,BRONCE,M.laton,4,12);
  rollo(m,[-1.33,0,1.18],.31);
}
export function pesquero(m) {
  m.en([x,y,z],[0,giro,0],()=>{
    pilotes(m);
    cana(m);
    cebo(m);
  });
}
