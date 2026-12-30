import * as T from 'three';
import { ARROYO, TAU, semilla } from './forma.js';
import { M, ROBLE, MIEL, TURQ, MAR } from './paleta.js';
import { desagues, imbornales } from './desagues.js';
import { salpicaduras } from './salpicaduras.js';
import { ambos } from './astillero.js';
import { AGUA_ALTA } from './monte.js';
import { LEE, RUIDO_LEIDO } from './texturas.js';

function arroyo(m) {
  const az = semilla(819);
  const niveles = [42.898,42.764,41.431,40.174,39.409,39.013];
  const puntos = ARROYO.map(([x,z],i) => new T.Vector3(x,niveles[i],z));
  puntos.push(new T.Vector3(40.5,37.879,6.768),new T.Vector3(40.5,37.616,7.7));
  const curva = new T.CatmullRomCurve3(puntos);
  function punto(u,v) {
    const {x,y,z} = curva.getPoint(v), a = u*2-1;
    return [x+a*(.626-.132*v),y+.048*Math.sin(v*14)*Math.cos(u*7),z,u,v*12];
  }
  m.paño(6,35,punto,'#56c9d9',M.agua);
  m.bola([41.6,42.757,-2.4],[.681,.216,.826],TURQ,M.agua,11);
  for (let j = 0; j < 14; j++) {
    const a = j*TAU/14;
    m.bola([41.6+.635*Math.cos(a),42.696,-2.4+.761*Math.sin(a)],[.267,.314,.236],
      j%2 ? '#dbad85' : '#8a8573',M.losa,7);
  }
  for (const s of ambos) {
    const k = (s+1)/2;
    for (let j = 0; j < 23; j++) {
      const [x,y,z] = punto(k,j/28);
      const altura = .231+az()*.233;
      m.bola([x+s*.111,y-.15,z],[.23+az()*.13,altura,.301],j%3 ? '#cf9f7e' : '#809675',M.losa,6);
    }
    m.paño(1,35,(u,v) => {
      const [x,y,z] = punto(k,v);
      return [x,y-u*.578,z,u,v*14];
    },MAR,M.agua);
    const p = Array.from({length:7},(_,i) => punto(k,.748+i*.042).slice(0,3));
    m.curva(p,.141,MIEL,M.madera,6,14);
    m.palo([40.5+s*.472,37.379,7.613],[40.5+s*.482,35.83,5.034],.145,ROBLE);
  }
}
// En la cresta la corriente aún lleva velocidad horizontal. El tiempo de vuelo
// es la raíz de 2h/g, así que el último tercio de la caída se recorre más deprisa.
export const ejeDelAgua = v => [40.5+.701*v*v,37.611-29.314*v*v,7.699+3.902*v];
const [pieX,,pieZ] = ejeDelAgua(1), nivel = AGUA_ALTA;

function caida(m) {
  const az = semilla(36), corte = m.detalle ? 63 : 41;
  // Núcleo continuo, aplanado solo donde el arroyo sale por la borda. Las
  // hebras van en la misma malla que el agua, cada una con su propia curvatura.
  function vena(u,v,abre,hilo) {
    const a = TAU*u, [x,y,z] = ejeDelAgua(v);
    const r = 1+.061*Math.cos(5*a+12*v)+.076*Math.cos(9*a-7*v);
    const ancho = (.49-.18*v+.422*v*v+abre*v)*r;
    const fondo = (.061+.42*v+.65*abre*v)*r;
    return [x+Math.cos(a)*ancho,y,z+Math.sin(a)*fondo,u,v,hilo,6];
  }
  m.paño(18,corte,(u,v)=>vena(u,v,0,0),'#63bdd2',M.salto);
  // Hebras de sección cerrada. En lugar de cortar triángulos en mitad
  // de la caída, cada hebra afina su garganta entre dos pulsos de agua.
  for (let i=0; i<11; i++) {
    const t=(i+.34*az())/11, abre=.105+.433*az(), w=.057+.049*az();
    const fase=az()*TAU;
    m.paño(m.detalle?7:5,corte,(u,v)=>{
      const a=t+v*(.032*Math.sin(fase+v*9.5)+.019*Math.cos(19*v-fase));
      const [x,y,z]=vena(a,v,abre*(1+.19*Math.cos(fase+v*27)),1);
      const b=TAU*u, r=w*(.41+.42*v+.271*Math.sin(fase+v*17));
      return [x+Math.cos(b)*r,y,z+Math.sin(b)*r*(.18+.76*v),a,v,1,6];
    },i%3 ? '#dbf5f8' : '#9cdbea',M.salto);
  }
  // Trazos de burbujas que se separan de la espuma y acaban bajo la superficie.
  for (let j=0; j<14; j++) {
    const a=az()*TAU, largo=.43+az()*1.12, fase=(j+.2*az())/14;
    m.paño(16,1,(u,v)=>{
      const b=a+u*largo, w=.125*Math.sin(u*Math.PI)*(.68+.29*Math.sin(b*21));
      const r=1.51+.087*Math.cos(b*7)+.045*Math.sin(b*14)+v*w;
      return [pieX+r*Math.cos(b),nivel+.021+.016*(1-v),pieZ+r*Math.sin(b),u,v,fase,9];
    },j%3 ? '#bce9e9' : '#e2f7f5',M.estela);
  }
}
// La bruma necesita transparencia, pero solo una llamada. Nace en el impacto,
// se abre con el viento y desaparece antes de empezar el ciclo siguiente.
function bruma(t, ambiente, casco) {
  const g = new T.BufferGeometry(), p = [], uv = [], indices = [];
  const capas = t.detalle ? 13 : 8;
  for (let i=0; i<capas; i++) {
    const k=4*i;
    for (const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
      p.push(x,y,(i+.5)/capas);
      uv.push(x,y);
    }
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  g.setIndex(indices);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.boundingSphere = new T.Sphere(new T.Vector3(pieX,nivel+1.35,pieZ),6.5);
  const vapor = new T.ShaderMaterial({
    transparent:true, depthWrite:false, uniforms:ambiente,
    vertexShader: /* glsl */ `
      uniform float islaReloj,islaLluvia,islaViento;
      varying vec2 punto;
      varying float vida, fase;
      void main(){
        punto=uv;
        fase=position.z;
        vida=fract(islaReloj*(.51+.09*sin(43.*fase))+fase);
        float a=119.23*fase+vida*.63;
        float d=.63+vida*(1.63+.68*islaLluvia);
        float subida=.27+vida*(1.19+.83*islaLluvia);
        vec3 sitio=vec3(${pieX}+cos(a)*d+vida*islaViento*.79,${nivel}+subida,${pieZ}+sin(a)*d);
        vec4 centro=modelViewMatrix*vec4(sitio,1.);
        centro.xy+=punto*vec2(1.40,1.)*(.72+1.23*vida+.28*islaLluvia);
        gl_Position=projectionMatrix*centro;
      }
    `,
    fragmentShader: /* glsl */ `
      ${LEE}
      ${RUIDO_LEIDO}
      #endif
      uniform float islaReloj,islaLluvia,islaNoche;
      varying vec2 punto;
      varying float vida, fase;
      void main(){
        vec2 p=punto*2.8+vec2(41.*fase,-islaReloj*.57);
        float n=ruido(p)+.46*ruido(p*2.31)-.73;
        float orla=1.-smoothstep(.02,1.,dot(punto,punto)+n*.48);
        float alfa=orla*sin(3.14159*vida)*(.25+.29*islaLluvia);
        gl_FragColor=vec4(mix(vec3(.80,.95,1.),vec3(.126,.296,.409),islaNoche),alfa);
        #include <colorspace_fragment>
      }
    `,
  });
  const o=new T.Mesh(g,vapor);
  o.name='bruma de la cascada';
  o.userData.entera=true;
  t.grupo.add(o);
  casco.addEventListener('dispose',()=>{ g.dispose(); vapor.dispose(); });
}
export function cascada(t, ambiente, casco) {
  const salidas=desagues();
  bruma(t, ambiente, casco);
  salpicaduras(t,ambiente,casco,[pieX,nivel,pieZ],salidas);
  t.pieza('arroyo y cascada',m => {
    arroyo(m);
    caida(t.telas);
    imbornales(m,t.telas,salidas);
  });
}
