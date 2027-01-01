import { M, ROBLE, NOGAL, MIEL, TRIGO, PINO, LATON, BRONCE, SOGA, CREMA, CORAL, TURQ, HIERRO, MAR, AZUL } from './paleta.js';
import { TAU, mezcla, radio, suelo } from './forma.js';
import { ambos, deZ } from './astillero.js';
import { PUESTOS } from './puestos.js';

export function tarima(m,[x,y,z,w,d],c = TRIGO) {
  m.caja([x,y-.21,z],[w-.04,.32,d-.04],ROBLE);
  m.caja([x,y-.08,z],[w,.16,d],c,M.tablas);
  for (const i of ambos) {
    const u = x+i*(w*.5-.24);
    for (const j of ambos) {
      const v = z+j*(d*.5-.24);
      if (radio(u,v) < .99) {
        const apoyo = Math.min(y-.74,suelo(u,v)-.42);
        m.palo([u,apoyo,v],[u,y-.28,v],.15,NOGAL);
      } else {
        const a = mezcla(u,31,.23), b = mezcla(v,-9,.4);
        m.palo([u,y-.25,v],[a,y-3.65,b],.17,ROBLE);
      }
    }
    m.caja([x,y-.26,z+i*(d*.5-.02)],[w,.11,.13],MIEL);
  }
}
export function ojo(m,p,r,giro = 0) {
  m.en(p,[0,giro,0],() => {
    m.cilindro([0,0,-.075],r*1.13,.22,HIERRO,M.hierro,16,deZ);
    m.cilindro([0,0,.05],r*.95,.056,'#508996',M.ventana,16,deZ);
    m.curva([[.52*r,.27*r,.084],[.42*r,.43*r,.084],[.26*r,.52*r,.084]],.023*r,'#9ededb',M.lente,4,5);
    m.aro([0,0,.045],r,.13*r,LATON,M.laton,null,20);
    m.aro([0,0,.078],.83*r,.038*r,BRONCE,M.laton);
    for (let k = 0; k < 6; k++) {
      const a = k*TAU/6;
      m.cilindro([r*Math.sin(a),r*Math.cos(a),.051+r*.135],.049*r,.04,HIERRO,M.hierro,5,deZ);
    }
  });
}
export function farol(m,p,s = 1) {
  m.en(p,null,() => {
    m.cilindro([0,.05,0],[.31,.26],.13,BRONCE,M.laton,8);
    m.cilindro([0,.37,0],[.22,.26],.53,CREMA,M.luz,8);
    m.cilindro([0,.68,0],[.36,.09],.26,BRONCE,M.laton,8);
    m.aro([0,.1,0],.26,.038,LATON,M.laton,deZ,8);
    for (const i of ambos) for (const j of ambos) {
      m.palo([i*.16,.11,j*.16],[i*.2,.6,j*.2],.021,BRONCE,M.laton,4);
    }
    m.aro([0,.9,0],.115,.03,BRONCE,M.laton,null,10,4);
  },[s,s,s]);
}
export function barril(m,p,s = 1,abierto = false,rot) {
  m.en(p,rot,() => {
    const perfil = [.45,.515,.53,.515,.45];
    m.paño(14,4,(u,v,i,j) => [perfil[j]*Math.cos(u*TAU),v*1.19,perfil[j]*Math.sin(u*TAU),v*1.19,u*3.17],
      NOGAL,M.madera,true);
    // La junta sigue cada duela de canto a canto, sin clavos entre aros.
    for (let i=0; i<14; i++) {
      const a=TAU*i/14;
      m.paño(1,4,(u,v,k,j) => {
        const b=a+.021*(u-.5), r=perfil[j]+.003;
        return [r*Math.cos(b),v*1.19,r*Math.sin(b),v*1.19,u*.01];
      },ROBLE,M.madera);
    }
    for (const h of [.13,.95]) m.cilindro([0,h+.05,0],.507,.12,HIERRO,M.hierro,14);
    m.aro([0,1.19,0],.45,.041,BRONCE,M.laton,deZ,14,4);
    m.cilindro([0,abierto ? 1.10 : 1.17,0],.452,.047,abierto ? MAR : MIEL,abierto ? M.agua : M.tablas);
    m.cilindro([0,.025,0],.46,.05,ROBLE,M.madera);
  },[s,s,s]);
}
export function cajon(m,p,d = [1.15,1,1],rot) {
  const [w,h,f] = d;
  m.en(p,rot,() => {
    m.caja([0,h/2,0],d,MIEL,M.madera);
    for (const a of ambos) {
      for (const b of ambos) m.caja([a*(w/2-.06),h/2,b*f/2],[.13,h,.08],PINO);
      m.palo([.45*w,.07,a*f*.5],[-.45*w,h-.07,a*f*.5],.068,PINO,M.madera,5);
      m.caja([0,.5*h+a*(h*.5-.055),0],[w+.04,.11,f+.1],TRIGO);
    }
  });
}
export function soga(m,a,b,f,r = .048,c = SOGA) {
  const en = u => a.map((v,i) => mezcla(v,b[i],u)-(i === 1 ? f*4*u*(1-u) : 0));
  m.curva([a,en(.25),en(.5),en(.75),b],r,c,M.cuerda,5,8);
  return en;
}
export function rollo(m,p,r = .4,c = SOGA) {
  for (let i = 0; i < 3; i++) m.aro([p[0]+i*.013,p[1]+i*.106+.06,p[2]],r-.05*i,.062,c,M.cuerda,deZ,14,4);
  m.curva([[p[0]+r-.11,p[1]+.32,p[2]],[p[0]+r+.14,p[1]+.1,p[2]+.2],
    [p[0]+r+.44,p[1]+.06,p[2]-.23]],.05,c,M.cuerda,4);
}
export function escala(m,a,b,w = .96,cuerda = true) {
  const [x,y,z] = a, [u,v,f] = b, n = Math.max(2,Math.round(Math.abs(v-y)/.48));
  for (const i of ambos) m.palo([x+i*w/2,y,z],[u+i*w/2,v,f],.062,cuerda ? SOGA : NOGAL,cuerda ? M.cuerda : M.madera);
  for (let j = 0; j < n; j++) {
    const t = (j+.5)/n;
    m.caja([mezcla(x,u,t),mezcla(y,v,t),mezcla(z,f,t)],[w+.12,.096,.14],TRIGO);
  }
}
export function mesa(m,p,w,d,h,c = TRIGO) {
  const [x,y,z] = p;
  m.caja([x,y+h-.11,z],[w,.22,d],c,M.tablas,.052);
  for (const s of ambos) {
    for (const q of ambos) m.palo([x+s*w*.389,y,z+q*d*.34],[x+s*w*.389,y+h-.16,z+q*d*.34],.117,ROBLE);
    m.caja([x,y+h-.265,z+s*d*.35],[w*.86,.2,.13],NOGAL);
    m.caja([x,y+h-.07,z+s*(d/2-.008)],[w-.075,.066,.046],PINO);
  }
}
// En el molde sentado del Libro el centro del tronco queda un 4,74 % de la talla sobre los talones.
// El cojín se centra en la misma ancla que su ocupante y deja las dos patas fuera del borde.
export function cojines(m,rincon,origen = [0,0,0]) {
  let i = 0;
  for (const p of PUESTOS) {
    if (p.rincon!==rincon || p.postura!=='sentado') continue;
    const x = p.x-origen[0], y = p.y-origen[1], z = p.z-origen[2];
    const r = .159*p.talla, c = i++%2 ? TURQ : CORAL;
    m.cilindro([x,y+.018,z],r*.95,.042,c,M.lona,12);
    m.bola([x,y+.034,z],[r,.0474*p.talla-.034,r],c,M.lona,12);
    m.aro([x,y+.034,z],r,.015,CREMA,M.cuerda,deZ,12,4);
  }
}
export function taburete(m,p,r = .53,h = .67) {
  const [x,y,z] = p;
  m.cilindro([x,y+h-.087,z],r,.174,MIEL,M.tablas,12);
  m.aro([x,y+h-.042,z],r-.02,.04,PINO,M.madera,deZ,12,4);
  for (let i = 0; i < 3; i++) {
    const a = i*TAU/3, u = Math.cos(a)*r, v = Math.sin(a)*r;
    m.palo([x+u*.84,y,z+v*.84],[x+u*.55,y+h-.16,z+v*.55],.082,ROBLE);
  }
}
export function brasas(m,p,r) {
  const [x,y,z] = p;
  m.cilindro([x,y+.046*r,z],r*.658,.37*r,'#7e3524',M.hierro,9);
  for (let i = 0; i < 6; i++) {
    const a = i*TAU/6, h = r*(.869+.242*Math.sin(16*a));
    // La brasa es ancha abajo y estrecha en la punta, que se mueve con el aire.
    m.paño(7,4,(u,v) => {
      const b = TAU*u, d = r*(.019+.234*Math.sin((.18+.82*v)*Math.PI));
      return [x+r*Math.sin(a)*.38+d*Math.cos(b)+v*v*.05,y+.099*r+h*v,
        z+r*Math.cos(a)*.381+d*Math.sin(b),r*v,u];
    },i%2 ? '#ffcb67' : '#f57044',M.fuego);
  }
}
export function humo(t,nombre,p,s = 1) {
  const [x,y,z] = p;
  for (let i = 0; i < 4; i++) t.pieza(nombre+' '+i,m => {
    for (const [u,h,v,r] of [[0,.11,0,.41],[.28,0,.17,.32],[-.24,.01,.07,.31]]) {
      m.bola([u,h,v],[r,r*.77,r],'#f7eadb',M.nube,7);
    }
  },p,(obj,reloj,e) => {
    const q = (reloj*.241+i*.25+.06)%1, tam = s*Math.pow(Math.sin(q*Math.PI),.76)*(.77+q);
    obj.position.set(x+s*q*q*(1.15+e.viento*3.12),y+s*(q*4.4+.14),z+s*Math.sin(q*5.7)*.28);
    obj.scale.setScalar(Math.max(tam,.0001));
  });
}
export function pez(m,p,s,c,rot) {
  m.en(p,rot,() => {
    m.bola([0,0,0],[.63,.32,.26],c,M.hoja,8);
    m.talla([-.73,0,0],[[-.29,.29],[.23,0],[-.29,-.29],[-.17,0]],.065,c);
    for (const a of ambos) {
      m.bola([.31,.07,.21*a],.084,CREMA,M.pintura,6);
      m.bola([.34,.083,.266*a],.043,AZUL,M.hierro,6);
      m.bola([-.03,-.08,.24*a],[.22,.082,.07],c,M.hoja,6,[0,0,.36]);
    }
  },[s,s,s]);
}
