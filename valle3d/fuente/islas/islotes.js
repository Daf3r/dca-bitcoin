// Tres islas pequeñas con el perfil de su planta. Solo las de paso tienen cortes para la senda.
import * as T from 'three';
import { ISLOTES } from './monte.js';
import { camino, altura } from './terreno.js';
import { TAU, mezcla, paso, semilla } from './forma.js';
import { ambos, deZ, tonos } from './astillero.js';
import { cristal } from './casco.js';
import { soga } from './enseres-barco.js';
import { argolla } from './pasarelas.js';
import { M, CREMA, ROBLE, LATON, BRONCE, SOGA, LILA, SOL } from './paleta.js';

const piedra = '#ffffff';
const hierba = new T.Color('#8dca78'), tierra = new T.Color('#d1a076');
const hojas = ['#79bc88','#6cc0a4','#57a985','#8ecf92'];
const flores = ['#d6b5f2','#ffc6d8','#a5e0b4','#ffdf8e'];

// La raíz de cada loma nace en la misma malla que la grama. El surco bajo las losas
// evita que los extremos de la vía queden tapados al entrar en las curvas.
function prado(i) {
  const pasos = camino.filter(({p}) => Math.abs(p.x-i.x)<i.w+2.5 && Math.abs(p.z-i.z)<i.d+2.5 && Math.abs(p.y-i.y)<6);
  return (x,z,r,tonos) => {
    let h = i.piso(x,z,r), d = 20, f;
    for (const {p} of pasos) {
      const l = (p.x-x)**2+(p.z-z)**2;
      if (l<d) { d=l; f=p.y; }
    }
    d = Math.sqrt(d);
    if (i.s===3) {
      // La parte de delante del zócalo queda a ras también bajo el torno y los rollos.
      const dx=x+17.4, dz=z-12, c=Math.cos(.229), s=Math.sin(.229);
      const casa = Math.max(Math.abs(dx*c-dz*s)-3.02,Math.abs(dx*s+dz*c-.859)-3.31);
      h = mezcla(22.595,h,paso(.09,1.18,casa));
    }
    if (i.s===8) {
      const jardin = Math.max(Math.abs(x-10.25)-1.92,Math.abs(z-13.8)-1.05);
      h = mezcla(26.56,h,paso(.12,1.41,jardin));
    }
    if (f) h = mezcla(Math.min(h,f-.29),h,paso(1.28,2.02,d));
    if (tonos) {
      const s = .91+.09*Math.cos(x*1.09+z*.75)+.065*Math.sin(2.67*z);
      tonos.push(tierra.clone().lerp(hierba,paso(1,1.94,d)).multiplyScalar(s*(1-.25*paso(.88,1,r))));
    }
    return h;
  };
}

function racimo(m,x,y,z,n,r,largo,az) {
  cristal(m,[x,y,z],r,largo,[.06,.13,.03]);
  for (let j=1;j<n;j++) {
    const a = (j+.4)*TAU/(n-1), c = Math.cos(a), s = Math.sin(a), k = .29+.49*az();
    cristal(m,[x+c*r*.92,y+r*1.04,z+s*r*.92],r*(.51+.16*az()),largo*(.54+.36*az()),
      [-s*k,a*.08,c*k],['#9cddec','#b79be7','#69cfe0'][j%3]);
  }
}

function raices(m,i,suelo,az) {
  for (let j=0;j<4;j++) {
    const a = TAU*(j+az()*.72)/4;
    const [x,z] = i.punto(a,.944), [u,v] = i.punto(a,1.025);
    const p = [u,i.y-.7,v], b = [u+Math.sin(a)*.3,i.y-1.33,v+.19*Math.cos(a)];
    m.curva([[x,suelo(x,z,1)-.62,z],[u,i.y-.52,v],p,b],.098,ROBLE,M.madera,5,7);
    for (const l of ambos) {
      const q = [b[0]+l*.12,i.y-1.86-az()*.6,b[2]+l*.17];
      const f = [q[0]+l*.23,q[1]-az()-.42,q[2]-.06];
      m.palo(b,q,[.077,.047],ROBLE,M.madera,5);
      m.palo(q,f,[.051,.009],ROBLE,M.madera,4);
      m.palo(q,[f[0]-.5*l,f[1]+.23,f[2]+.11],[.026,.005],ROBLE,M.madera,4);
    }
  }
}

function cantil(m,i,suelo,az) {
  const {x,z,y,raiz,punto} = i;
  const n = m.detalle?48:39, colores = [];
  const radial = (u,v) => {
    const a=u*TAU, [px,pz] = punto(a,v);
    return [px,pz,a];
  };
  m.paño(m.detalle?14:12,n,(v,u) => {
    const [x,z] = radial(1-u,v);
    return [x,suelo(x,z,v,colores),z,x,z];
  },j => colores[j],M.grama);

  // El borde y la cara inferior comparten la orilla de la cubierta punto a punto.
  m.paño(n,3,(u,v) => {
    const [x,z,a] = radial(u,1), [p,q] = punto(a,1+.019*Math.sin(v*Math.PI));
    return [p,mezcla(suelo(x,z,1),y-1.1,v),q,u*36,v*1.13];
  },piedra,M.roca);
  m.paño(m.detalle?13:11,n,(v,u) => {
    const [x,z,a] = radial(1-u,1-v), lado = Math.sin(7*a+.8)*.19;
    const h = y-1.1-raiz*(1-(1-v)**.8)**.85;
    const f = Math.sin(v*Math.PI);
    const junta = .31*Math.sin(1.42*x-.87*z)+.16*Math.cos(2.07*z)+.16*Math.sin(h*4.16);
    return [x+f*(lado+.17*Math.sin(3.21*a+h)),h+f*junta,z+f*(.22*Math.cos(.9*x+h)-lado),x,z];
  },piedra,M.roca);

  // (905) La grama cae por el canto en un faldón seguido, de orilla deshilachada. Antes eran matas sueltas de cinco caras.
  const fleco = [];
  m.paño(m.detalle?92:72,2,(u,v) => {
    const [x,z,a] = radial(u,1), [p,q] = punto(a,1+.022*Math.sin(v*1.9));
    const l = .3+.13*Math.sin(5*a+i.s)+.1*Math.sin(17*a)+.13*Math.abs(Math.sin(31*a+2*Math.sin(3*a)));
    const y = suelo(x,z,1,fleco)+.02;
    fleco.at(-1).multiplyScalar(1.18-.3*v);
    return [p,y-v*l,q,p,q+v*l];
  },j => fleco[j],M.grama);
  raices(m,i,suelo,az);
  racimo(m,x,y-.27-raiz,z,i.s===3?6:5,i.s===8?.75:.85,i.s===8?3.8:4.2,az);
}

function arbusto(m,p,s,c,az) {
  const [x,y,z] = p;
  m.palo([x,y-.21,z],[x+.1*s,y+1.36*s,z],[.164*s,.09*s],ROBLE);
  for (let j=0;j<5;j++) {
    const a = j*2.37, r = j===0?0:.54*s;
    const p = [x+r*Math.cos(a),y+(j===0?2.03:1.53+az()*.35)*s,z+r*Math.sin(a)];
    m.palo([x,y+.69*s,z],p,[.076*s,.04*s],ROBLE,M.madera,5);
    m.bola(p,[s*.61,s*(.61+.22*az()),s*.66],tonos(c,.8+.31*az()),M.hoja,7);
  }
}

function jardin(m,suelo,az) {
  const x=10.25,z=13.8,y=suelo(x,z,.49);
  m.caja([x,y+.067,z],[3.79,.27,1.98],ROBLE,M.tablas);
  for (const s of ambos) {
    m.caja([x,y+.18,z+s*.98],[4,.34,.152],'#b8794c');
    m.caja([x+1.94*s,y+.18,z],[.15,.34,1.92],'#cc9464');
  }
  for (let k=0;k<12;k++) {
    const p=x-1.5+(k%6)*.6, q=z+(k<6?.43:-.43), h=y+.29;
    for(const s of ambos) m.bola([p+.16*s,h+.094,q],[.113,.312,.179],hojas[k%4],M.hoja,5,[.31,-.35,-s*.71]);
    m.bola([p,h+.11,q],.184,tonos(k%3 ? SOL : '#cc7497',.83+.26*az()),M.pintura,6);
  }
}

function vegetacion(m,i,suelo,az) {
  if (i.s===8) jardin(m,suelo,az);
  for (let j=0;j<65;j++) {
    const a = TAU*(j+az()*.4)/65, r = .81+.15*az(), [x,z] = i.punto(a,r);
    if (i.s===12 && (Math.hypot(x-70.8,z+13.65)<6.7 || x>75.1 || (x>63.7 && x<77.4 && z>-18.2 && z<-8.6))) continue;
    if (i.s===3 && Math.abs(x+17.4)<3.75 && Math.abs(z-12)<2.7) continue;
    const y=suelo(x,z,r);
    if (camino.some(({p})=>Math.abs(p.y-y)<6 && (p.x-x)**2+(p.z-z)**2<3.75)) continue;
    if ((j===35 || j===48 || j===60) && i.s!==12) arbusto(m,[x,y,z],.73+.14*az(),j===60?LILA:hojas[j%4],az);
    const s = [.23,.36,.51][j%3];
    for (const k of ambos) m.bola([x+k*.09,y+.02,z],[.072,s,.135],hojas[j%4],M.hoja,5,[.27,a,-k*.56]);
    if (!(j%3)) {
      const h=y+s+.077;
      m.palo([x,y-.14,z],[x,h,z],.021,hojas[j%4],M.hoja,4);
      for (let k=0;k<4;k++) m.bola([x+.096*Math.sin(k*1.57),h,z+.09*Math.cos(k*1.57)],.094,flores[j%4],M.hoja,5);
      m.bola([x,h+.073,z],.06,SOL,M.hoja,5);
    }
  }
}
function amarres(m) {
  for (const [x,z,b] of [[71,-28,[71,25.2,-20.6]],[-23.4,24,[-18.6,18.6,16.4]]]) {
    const y = altura(x,z)+.91;
    m.cilindro([x,y-.707,z],[.82,.59],1.48,ROBLE,M.tablas,10);
    m.cilindro([x,y+.022,z],.708,.201,BRONCE,M.laton,10);
    m.aro([x,y-.16,z],.62,.127,SOGA,M.cuerda,deZ,13,5);
    const en = soga(m,[x,y,z],b,1.04,.206);
    const i = ISLOTES[x>0 ? 2 : 0];
    argolla(m,en,([a,h,c]) => { const r = i.radio(a,c); return r<1 && h>i.y-1.1-i.raiz*(1-r**.8)**.85; },.46);
    for (const u of [.095,.43,.79]) {
      const p = en(u), q = en(u+.038);
      m.curva([p,[p[0]+.319,p[1]+.49,p[2]+.18],q],.034,CREMA,M.cuerda,4,5);
    }
  }
}

export function islotes(m) {
  const az=semilla(366);
  for (const i of ISLOTES) {
    const suelo=prado(i);
    cantil(m,i,suelo,az);
    vegetacion(m,i,suelo,az);
  }
  for (const [x,y,z,r] of [[-25,34,-6,1.7],[60.5,22.6,-19,1.5]]) {
    m.cilindro([x,y-r*.49,z],[.29*r,r],1.25*r,piedra,M.roca,7);
    m.cilindro([x,y+.1*r,z],[r,r*.84],r*.27,'#7bbb70',M.grama,7);
    racimo(m,x,y-r*.71,z,4,r*.35,1.9*r,az);
  }
  amarres(m);
}
