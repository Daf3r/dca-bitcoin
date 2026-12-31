// (905) El río de las Islas es del astillero: una canaleta de tablones sobre caballetes que baja de tina en tina
// y se vacía en una poza de piedra. De ahí a la laguna va por el suelo, y por ahí bajan los barquitos de papel.
import * as T from 'three';
import { ambos } from './astillero.js';
import { barril } from './enseres-barco.js';
import { roca } from '../camino.js';
import { semilla, mezcla, paso } from './forma.js';
import { AGUA, altura, rioBajo } from './terreno.js';
import { M, ROBLE, NOGAL, MIEL, PINO, LATON } from './paleta.js';

export const PENAS = [];
export const rio = () => new T.Group();

const VIVA = '#56c9d9', Z = new T.Vector3(0,0,1), V = p => new T.Vector3(...p);
const TINAS = [[26.4,6.3,53.6],[30.35,4.95,66.3],[32.05,3.95,77.6]];
const TRAMOS = [
  [[27.4,8.12,37.4],[27.75,8.06,43.4],[27,7.95,50.7]],
  [[26.9,6.98,54.6],[28.2,6.84,59.2],[29.75,6.7,64.1]],
  [[30.6,5.62,67.4],[31.15,5.5,71.8],[31.8,5.38,75.4]],
  [[32.2,4.5,78.8],[32.35,4.38,81.1]],
];
const POZA = .95;
/** Cada salto: de dónde sale el agua, a dónde llega y su parábola. */
export const saltos = () => TRAMOS.map((t,i) => {
  const a = V(t.at(-1)), d = V(t.at(-1)).sub(V(t.at(-2))).setY(0).normalize(), Y = i<3 ? TINAS[i][1]+.93 : POZA;
  const alto = a.y+.2-Y, alcance = 2.25*Math.sqrt(alto/4.905);
  return { d, Y, alto, alcance, grande:i===3, X:a.x+d.x*alcance, Z:a.z+d.z*alcance,
    eje:v => [a.x+d.x*alcance*v,a.y+.2-alto*v*v,a.z+d.z*alcance*v] };
});

function canal(m,puntos) {
  puntos.slice(1).forEach((q,i) => {
    const p = puntos[i], v = V(q).sub(V(p)), L = v.length(), n = Math.round(L/1.3);
    m.en(p.map((c,k) => (c+q[k])/2),new T.Quaternion().setFromUnitVectors(Z,v.normalize()),() => {
      m.caja([0,-.09,0],[1.62,.15,L+.12],MIEL,M.tablas);
      m.caja([0,.1,.03],[1.36,.2,L+.18],VIVA,M.agua);
      for (const s of ambos) {
        m.caja([s*.75,.14,0],[.13,.36,L+.12],NOGAL,M.tablas);
        m.caja([s*.765,.4,0],[.15,.18,L+.12],PINO,M.tablas);
        for (let j=0;j<=n;j++) m.caja([s*.87,.16,L*(j/n-.5)],[.12,.8,.15],ROBLE);
      }
      for (let j=0;j<=n;j+=2) m.caja([0,.6,L*(j/n-.5)],[1.92,.11,.17],ROBLE);
    });
    // Los caballetes: dos patas abiertas, su travesaño y, si van altos, la cruz.
    for (const [x,y,z] of i ? [q] : [p,q]) {
      const w = [v.z,0,-v.x], pie = s => { const a = x+s*1.12*w[0], b = z+s*1.12*w[2]; return [a,altura(a,b)-.25,b]; }, cab = s => [x+s*.7*w[0],y-.12,z+s*.7*w[2]];
      for (const s of ambos) m.palo(pie(s),cab(s),.13,ROBLE);
      m.palo(cab(-1.25),cab(1.25),.12,NOGAL);
      if (y-altura(x,z)>1.2) for (const s of ambos) m.palo(pie(s).map((c,k) => mezcla(c,cab(s)[k],.18)),cab(-s).map((c,k) => mezcla(c,pie(-s)[k],.12)),.06,PINO);
    }
  });
}
export function canaleta(m) {
  const az = semilla(905);
  TRAMOS.forEach(t => canal(m,t));
  for (const [x,y,z] of TINAS) {
    m.en([x,y,z],[0,az()*3,0],() => barril(m,[0,0,0],1,true),[2.75,.86,2.75]);
    for (const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) { const p = x+a*.95, q = z+b*.95; m.palo([p,altura(p,q)-.3,q],[p,y+.05,q],.17,ROBLE); }
  }
  // El agua sale a todo lo ancho, se aprieta al caer y abajo se suelta en hilos.
  for (const {d,alto,eje,grande} of saltos()) {
    const seg = Math.sqrt(alto/4.905)/2.445;
    const hoja = (nx,ny,lado,ancho,desde,h,color,raya=1) => m.paño(nx,ny,(u,w) => {
      const v = mezcla(desde,1,w), [x,y,z] = eje(v), c = u*2-1, s = lado(v)+c*ancho(v), b = h*(1-c*c);
      return [x-d.z*s+d.x*b,y+b*(1-v),z+d.x*s+d.z*b,u*raya,v*seg,0,0];
    },color,M.salto);
    hoja(8,alto>2 ? 18 : 8,v => .05*Math.sin(v*11),v => mezcla(.66,.47,paso(0,.5,v))*(1+.07*Math.sin(v*23)*v),0,.13,'#63bdd2');
    if (grande) for (const [l,e,o] of [[-1,.36,.3],[1,.42,.45],[-1,.2,.62],[1,.24,.68]])
      hoja(2,10,v => l*(.4+e*(v-o+.12)),v => (.11+.03*Math.sin(v*31+e*9))*paso(o,o+.2,v),o,.1,'#b6e6ee',.14);
  }
  // La compuerta de arriba, con su rueda.
  const [cx,cy,cz] = TRAMOS[0][0];
  for (const s of ambos) m.palo([cx+s*1.05,cy-1,cz],[cx+s*1.05,cy+2,cz],.15,ROBLE);
  m.caja([cx,cy+1.95,cz],[2.7,.2,.26],NOGAL);
  m.caja([cx,cy+1.02,cz],[1.6,.9,.12],MIEL,M.tablas);
  m.palo([cx,cy+1.3,cz],[cx,cy+2.4,cz],.06,LATON,M.laton);
  m.aro([cx,cy+2.4,cz],.4,.06,LATON,M.laton,[Math.PI/2,0,0],14);
  // La poza y lo que corre por el suelo hasta la laguna: se aclara, se abre y sus orillas se meten debajo de la arena.
  const N = rioBajo.length, L = rioBajo.map(({p,w},i) => ({ x:p.x, z:p.z, w, y:mezcla(p.y,AGUA+.05,paso(N-7,N-1,i))-.3 })).filter(q => q.z>81.9), F = L.length-1, CLARA = new T.Color('#a8e6e0'), HONDA = new T.Color(VIVA);
  m.paño(8,F,(u,v,i,j) => {
    const {x,y,z,w} = L[j], c = u*2-1, s = c*(1.05+.42*paso(4,2,j)+.13*Math.sin(j*1.9+c))*Math.sqrt(paso(-1.2,1.6,j))*(1+.25*paso(F-4,F,j));
    return [x+w.x*s,y+.06-c*c*c*c*mezcla(.3,.45,paso(F-4,F,j)),z+w.z*s,u*1.6,j*.9];
  },(k,p) => HONDA.clone().lerp(CLARA,paso(86.5,91.5,p.z)),M.agua);
  // Las piedras son las del prado, a medio enterrar: en la ladera, desde su lado más bajo. En la cabeza de la poza van de dos en dos: una grande y otra que se le recuesta.
  const TINTE = new T.Color(), GRIS = ['#93a5ad','#7d929e','#a3aca6'].map(c => new T.Color(c));
  const piedra = (x,z,r,agua = -9) => {
    const suelo = Math.max(agua,Math.min(...ambos.map(s => altura(x+s*r,z)),altura(x,z+r)));
    if (altura(x,z)-suelo>r) return;
    const k = Math.floor(az()*6), g = roca(k), q = g.attributes.color;
    m.poner(g,[x,suelo-r*(.2+.25*az()),z],n => TINTE.fromBufferAttribute(q,n).multiply(GRIS[k%3]),M.losa,[az()*.4-.2,az()*6,az()*.4-.2],[r*(1+.4*az()),r*(.75+.3*az()),r],3*r,6*r);
  };
  const pie = saltos().at(-1);
  for (const [a,r,b0] of [[3.3,.62,-.42],[2.5,.4,-.3],[5.55,.44,.42],[6.15,.7,.42]]) for (const [b,e] of [[0,1],[b0,.55]]) {
    const x = pie.X+Math.cos(a+b)*1.75, z = pie.Z+Math.sin(a+b)*1.25;
    piedra(x,z,r*e,POZA-.05);
  }
  // En las orillas, de todos los tamaños, con huecos por donde baja el pasto.
  L.forEach(({x,y,z,w},j) => {
    for (const s of ambos) for (let k=0;k<2;k++) {
      if (az()<(j>F-4 ? .7 : .4)) continue;
      const r = .13+.45*az()**2, e = s*((j<3 ? 1.42 : 1.12)+az()*.5), p = x+w.x*e+az()*.4, q = z+w.z*e+az()*.5;
      piedra(p,q,r,y-.05);
    }
  });
  // Y unas pocas debajo de las patas, donde gotea la madera.
  for (let i=0;i<12;i++) {
    const t = TRAMOS[1+i%2], [a,b] = [t[0],t.at(-1)], k = az();
    piedra(mezcla(a[0],b[0],k)+(az()-.5)*2,mezcla(a[2],b[2],k),.16+.4*az()**2);
  }
}
