// Los paseos a pie siguen las mismas curvas de aceleración y el mismo largo de paso del Libro.
import * as T from 'three';
import { Modelo, paso, mezcla } from './util.js';
import { anda, gira, suela } from '../remiendo/pasos.js';
export { anda, gira, suela };
export const miel = '#ffcf58', metal = '#ae6532', sal = '#fff3db', lino = '#eac88d',
  pino = '#d89e62', roble = '#77402d', rojo = '#d95947', agua = '#2caca5', azul = '#215776', hierba = '#499760';
export const palos = [roble, pino], lados = [-1,1], TAU = 2*Math.PI;
export const intervalo = (w,a,b,c,d) => paso(a,b,w) * (1-paso(c,d,w));
export const mano = (postura,k=1) => ({ capas: [[postura,k]] });
export const junta = (a,b,k,f=1) => ({ capas: [[[a,b,k],f]] });
export const brisa = (w,periodo) => Math.sin(TAU*w/periodo);

// Va hasta el puesto y vuelve por el mismo ramal. El giro en la llegada se reparte entre los últimos pasos.
export function visita(w,de,[x,z],mira,fin,llega=2.64) {
  const p = anda(w,[[.25,llega,de,[x,z]],[fin,fin+llega-.25,[x,z],de]]);
  const a=Math.atan2(x-de[0],z-de[1]);
  let ry = gira(.55,a,paso(.04,.56,w));
  ry = gira(ry,mira,paso(llega-.34,llega+.35,w));
  ry = gira(ry,a+Math.PI,paso(fin-.34,fin+.34,w));
  ry = gira(ry,.55,paso(fin+llega-.6,fin+llega+.05,w));
  return {x:p.x,z:p.z,ry,pose:{anda:p.anda,zanco:p.zanco}};
}
export const faroles = [[-7.35,5.8],[7.42,5.65]];
export const orilla = {
  faroles, arbol:[-7.25,2.95], vista:[0,6.1], ramal:[0,4.2,.78],
  estorba:[[0,1,6.9],[0,5,3.9],[-6.1,2,1.29],[6.1,2,1.29]],
};
export function pieza(c,nombre,pinta,luz=false) {
  const m = new Modelo();
  pinta(m);
  const o = new T.Mesh(m.geometria(),luz?c.brilla:c.obra);
  o.name = nombre;
  o.castShadow=o.receiveShadow=!luz;
  return c.extra(o);
}
/** El objeto se da en unidades de la mano. Al salir lo retira y libera el director del paseo. */
export function entrega(c,nombre,lado,agarre,pinta) {
  const m = new Modelo();
  pinta(m);
  const o = new T.Mesh(m.geometria(),c.obra);
  o.name=nombre;
  o.castShadow=o.receiveShadow=true;
  o.layers.set(1);
  c.leDa(lado,o,agarre);
  return o;
}
/** El extremo del objeto en el sistema del puesto, incluida la inclinación de la cabeza y el vaivén del torso. */
export function punto(c,o,p) {
  const v=new T.Vector3(...p);
  return c.G.worldToLocal(o.localToWorld(v));
}
/** Un cabo entre dos piezas móviles. Se actualizan los vértices de la misma cuerda, sin crear geometría en cada cuadro. */
export function cordel(c,nombre,grosor,color,n=12) {
  const g=new T.BufferGeometry(), lados=5, v=(n+1)*lados, ix=[];
  for(const [a,d] of [['position',3],['normal',3],['color',3],['hueso',1]])g.setAttribute(a,new T.BufferAttribute(new Float32Array(v*d),d));
  const {position:p,color:col,normal:norm}=g.attributes;
  const k=new T.Color(color),u=new T.Vector3(),v2=new T.Vector3(),d=new T.Vector3();
  for(let i=0;i<v;i++) {
    col.setXYZ(i,k.r,k.g,k.b);
    if(i>=lados){
      const j=(i+1)%lados?i+1:i-lados+1;
      ix.push(i-lados,j-lados,i,j-lados,j,i);
    }
  }
  g.setIndex(ix);
  const o=c.extra(new T.Mesh(g,c.obra));
  o.name=nombre;o.frustumCulled=false;o.visible=false;
  const verd=new T.Vector3(0,1,0),otro=new T.Vector3(1,0,0);
  return (a,b,panza,activo=true)=>{
    o.visible=activo;
    if(!activo)return;
    for(let i=0;i<=n;i++){
      const w=i/n, x=mezcla(a.x,b.x,w), y=mezcla(a.y,b.y,w)-4*w*(1-w)*panza,z=mezcla(a.z,b.z,w);
      d.subVectors(b,a);d.y-=4*(1-2*w)*panza;
      if(d.lengthSq()<.000001)d.set(0,1,0);
      d.normalize();u.crossVectors(Math.abs(d.y)>.94?otro:verd,d).normalize();v2.crossVectors(d,u);
      for(let j=0;j<lados;j++){
        const q=TAU*j/lados, f=Math.cos(q),s=Math.sin(q),j0=i*lados+j;
        const X=f*u.x+s*v2.x,Y=f*u.y+s*v2.y,Z=f*u.z+s*v2.z;
        p.setXYZ(j0,x+grosor*X,y+grosor*Y,z+grosor*Z);
        norm.setXYZ(j0,X,Y,Z);
      }
    }
    p.needsUpdate=norm.needsUpdate=true;
  };
}
// En cada tabla varían la fibra, el bisel y los dos clavos. Las juntas quedan por debajo de las patas.
export function tarima(m,x,y,z,an,fondo,n=11) {
  const t=fondo/n;
  for(let i=0;i<n;i++) {
    const b=z+(i+.5)*t-fondo/2,alto=y-.083;
    m.bloque(an,.164,t-.014,i%3===0?['#a65f39','#eba96c']:['#a76b48','#f2c58b'],{x,y:alto,z:b,r:.027});
    if(i%2===0)for(const l of lados) m.cil(.047,.047,.032,roble,{x:x+l*(an/2-.16),y:y-.007,z:b,n:6});
    if(i%3===1) m.tubo([[-.37,.08],[-.29,.12],[-.15,.09],[.19,.06],[.37,.084]].map(([a,d])=>[x+a*an,y+.003,b+d*t]),.009,'#af7246',{n:4,tramos:6});
  }
  for(const l of lados) m.caja(.28,.36,fondo,roble,{x:x+l*(an/2-.3),y:y-.28,z});
}
export function nubecita(m,x,y,z,s=1) {
  m.en({x,y,z,s},()=>{
    for(const [a,b,r] of [[-.48,.22,.284],[-.21,.35,.406],[.15,.43,.46],[.5,.24,.29],[.03,.16,.41]])
      m.esfera(r,['#c2ddf0','#fff9e9'],{x:a,y:b,z:.08*Math.sin(a*6),sy:b>.25?.91:.58,sz:.88,n:10});
    m.esfera(1,'#d4e8f7',{y:.106,sx:.63,sy:.113,sz:.29,n:12});
  });
}
