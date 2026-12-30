// La boca, el hilo que se rompe y la salpicadura comparten los mismos extremos.
// La lluvia cambia el caudal. No cambia la altura de la orilla.
import { cubierta, frente, semilla, TAU } from './forma.js';
import { altura } from './terreno.js';
import { AGUA_ALTA, radioLago } from './monte.js';
import { M, LATON, BRONCE } from './paleta.js';

const suelo = (x,z) => {
  const a=(x-20)/36, b=(z-12)/26, h=altura(x,z);
  return Math.hypot(a,b)<radioLago(Math.atan2(b,a)) ? Math.max(AGUA_ALTA,h) : h;
};
function bocas(x, alcance) {
  const y=cubierta(x)-2.2, z=frente(x,y)+.991;
  return {x,y,z,X:x+.11*alcance,Z:z+alcance};
}
function desague(x, alcance) {
  const {y,z,X,Z}=bocas(x,alcance), Y=suelo(X,Z);
  const alto=y-.036-Y;
  // Tiempo normalizado. El agua sale horizontal, luego gana velocidad vertical.
  const eje = v => [x+(X-x)*v,y-.036-alto*v*v,z+alcance*v];
  return {x,y,z,X,Y,Z,alto,alcance,eje};
}

const salidas=[[8.4,2.03],[33.6,2.52],[48.4,2.31],[53.6,1.92]];
// También sirve para mojar la tierra. No consulta el terreno mientras se está creando.
export const huellaProa = () => bocas(...salidas.at(-1));
export const desagues = () => salidas.map(([x,s])=>desague(x,s));

function gota(m,p,r,l,a,s,f,k) {
  m.paño(4,3,(u,v)=>{
    const d=r*Math.sin(v*Math.PI), b=TAU*u;
    return [p[0]+d*Math.cos(b),p[1]+(v-.5)*l,p[2]+d*Math.sin(b),a,s,f,k];
  },'#cbf2ff',M.gota);
}

function vierte(m,{alto,alcance,eje,X,Y,Z},az) {
  const tiempo=Math.sqrt(alto/4.905);
  // La sección empieza dentro del labio del caño y gira con la tangente.
  m.paño(7,m.detalle?27:17,(u,w)=>{
    const v=.38*w+.62*w*w, a=TAU*u;
    const r=.124/Math.sqrt(1+6.1*v), b=Math.atan2(2*alto*v,alcance);
    const [x,y,z]=eje(v);
    return [x+r*Math.cos(a),y+r*Math.sin(a)*Math.cos(b),z+r*Math.sin(a)*Math.sin(b),u,v,tiempo,5];
  },'#8bdbea',M.surtidor);
  // El último tramo se desgrana. Cada gota comparte trayectoria con el caño,
  // sale en distinta fase y entra en la corona antes de volver al principio.
  const n=m.detalle?46:30;
  for(let i=0;i<n;i++) {
    const fase=(i+.63*az())/n, r=.042+.038*az();
    gota(m,eje(0),r,r*(4.1+4.1*az()),alcance,fase,tiempo,10);
  }
  const enAgua=Y===AGUA_ALTA;
  m.paño(m.detalle?29:19,5,(u,v)=>{
    const a=u*TAU, h=.39+.13*Math.sin(5*a+X)+.122*Math.sin(9*a);
    const r=.073+v*(.60+.116*Math.cos(4*a)+.097*Math.sin(7*a));
    const x=X+r*Math.cos(a), z=Z+r*Math.sin(a);
    const y=enAgua?AGUA_ALTA:suelo(x,z);
    return [x,y+(1-v)*.166-.063+h*.64*Math.sin(Math.PI*v),z,u,v,h,11];
  },'#dbfbff',M.espuma);
  for(let i=0;i<(m.detalle?13:8);i++) {
    const a=az()*TAU, r=.026+.027*az();
    gota(m,[X,Y,Z],r,3.1*r,a,az(),.38+.36*az(),12);
  }
}

export function imbornales(m,tela) {
  const az=semilla(761);
  for(const caño of desagues()) {
    const {x,y,z}=caño;
    m.palo([x,y,z-1.381],[x,y,z-.021],.209,BRONCE,M.laton,12);
    m.palo([x,y,z-.021],[x,y,z],.181,'#234450',M.hierro,12);
    for(const d of [-.731,-.091]) m.aro([x,y,z+d],.221,.049,LATON,M.laton,null,12,5);
    vierte(tela,caño,az);
  }
}
