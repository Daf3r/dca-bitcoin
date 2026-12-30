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
  const {y,z,X,Z}=bocas(x,alcance), piso=suelo(X,Z);
  // En la pendiente el chorro termina en la superficie de la pila,
  // por encima incluso del borde más alto del bancal.
  const Y=piso<=AGUA_ALTA ? AGUA_ALTA : piso+.93;
  const alto=y-.036-Y;
  // Tiempo normalizado. El agua sale horizontal, luego gana velocidad vertical.
  const eje = v => [x+(X-x)*v,y-.036-alto*v*v,z+alcance*v];
  return {x,y,z,X,Y,Z,alto,alcance,eje};
}

const salidas=[[8.4,2.03],[33.6,2.52],[48.4,2.31],[53.6,1.92]];
// También sirve para mojar la tierra. No consulta el terreno mientras se está creando.
export const huellaProa = () => bocas(...salidas.at(-1));
export const desagues = () => salidas.map(([x,s])=>desague(x,s));

function pila(m,{X,Y,Z}) {
  const az=semilla(183), tonos=['#c4cdd4','#ccdbd9','#e7dcc7','#bed3d7'];
  // La base sigue el suelo a lo largo de la circunferencia. El brocal
  // permanece horizontal y las juntas de la segunda hilada van a matajunta.
  m.paño(24,2,(u,v)=>{
    const a=u*TAU, r=1.23-.06*v, x=X+Math.cos(a)*r, z=Z+Math.sin(a)*r;
    const h=altura(x,z)-.24;
    return [x,h+(Y-.17-h)*v,z,7.5*u,1.14*v];
  },'#b1bfc6',M.roca);
  m.cilindro([X,Y-.115,Z],1.081,.23,'#378a9a',M.agua,30);
  for(let j=0;j<2;j++) for(let i=0;i<12;i++) {
    const a=TAU*(i+.5*j)/12, r=1.172+.032*az();
    const h=.435+.057*az(), w=.437+.09*az();
    m.caja([X+r*Math.sin(a),Y-.476+.427*j,Z+r*Math.cos(a)],
      [.665+.057*az(),h,w],tonos[(i+2*j)%4],M.roca,.077,[0,a,.04*(az()-.5)]);
    if(!j && i%3!==2) {
      m.bola([X+1.41*Math.sin(a),Y-.29,Z+1.41*Math.cos(a)],[.267,.081,.143],
        i%2?'#779c49':'#608951',M.hoja,6,[.06,a,.086]);
    }
  }
}

function vierte(m,{alto,alcance,eje}) {
  const tiempo=Math.sqrt(alto/4.905);
  // La sección empieza dentro del labio del caño y gira con la tangente.
  m.paño(7,m.detalle?27:17,(u,w)=>{
    const v=.69*(.42*w+.58*w*w), a=TAU*u;
    const r=.124*(1-v*v*2.06)/Math.sqrt(1+6.1*v), b=Math.atan2(2*alto*v,alcance);
    const [x,y,z]=eje(v);
    return [x+r*Math.cos(a),y+r*Math.sin(a)*Math.cos(b),z+r*Math.sin(a)*Math.sin(b),u,v,tiempo,5];
  },'#8bdbea',M.surtidor);
}

export function imbornales(m,tela,salidas) {
  for(const caño of salidas) {
    const {x,y,z}=caño;
    m.palo([x,y,z-1.381],[x,y,z-.021],.209,BRONCE,M.laton,12);
    m.palo([x,y,z-.021],[x,y,z],.181,'#234450',M.hierro,12);
    for(const d of [-.731,-.091]) m.aro([x,y,z+d],.221,.049,LATON,M.laton,null,12,5);
    if(caño.Y>AGUA_ALTA) pila(m,caño);
    vierte(tela,caño);
  }
}
