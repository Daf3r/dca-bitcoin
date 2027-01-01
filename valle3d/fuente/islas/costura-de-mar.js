// Las mismas caras, brazos y patas que el resto del Libro. Las prendas se cosen al
// recibir los moldes y los útiles a su propia articulación, en la misma malla.
import * as T from 'three';

export { MANO_I, MANO_D, SUELTO } from './huesos.js';
export let base, prenda, enRopa, enTorso, caraZ, trazo, PELO, CABEZA, CUERPO, anchoTorso;
export function cose(c) {
  ({ base, prenda, enRopa, enTorso, caraZ, trazo, PELO, CABEZA, CUERPO, anchoTorso } = c);
}
export const sal = '#fff4de', oro = '#ffcb55', cobre = '#ba6a2b', lino = '#ffd985',
 azul = '#203461', tinta = '#282035', rojo = '#cb2639', vino = '#8c1836', hierba = '#196645',
 turquesa = '#1fb7c6', madera = '#864326', carbon = '#241d2b', lados = [-1,1], pi = Math.PI, tau = pi*2;
const v3 = p => new T.Vector3(...p);
export function hebra(m,pts,g,c,extra={}){
  m.tubo(pts,g,c,{tramos:Math.max(5,pts.length*3),n:7,...extra});
}
export function redondo(m,c,x,y,z,sx,sy,sz,extra={}){
  m.esfera(1,c,{x,y,z,sx,sy,sz,n:16,...extra});
}
export function aro(m,r,t,c,donde,n=26){
  m.pon(new T.TorusGeometry(r,t,7,n),c,donde);
}
export function disco(m,r,g,c,donde){
  m.cil(r,r,g,c,{rx:pi/2,n:22,...donde});
}
export function pieza(m,pts,c,donde,g=.8,b=.28){
  const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
  s.closePath(); m.placa(s,g,c,{bisel:b,curva:6,...donde});
}
export function estrella(m,n,r,centro,color,donde){
  pieza(m,Array.from({length:2*n},(_,i)=>[Math.sin(pi*i/n)*r*(i%2?centro:1),Math.cos(pi*i/n)*r*(i%2?centro:1)]),color,donde,.45,.18);
}
export function flor(m,r,a,b,pos){
  m.en(pos,()=>{
    for(let i=0;i<5;i++)redondo(m,a,Math.sin(tau*i/5)*r*.59,Math.cos(tau*i/5)*r*.59,0,r*.33,r*.48,r*.16,{n:10,rz:-tau*i/5});
    redondo(m,b,0,0,.25,r*.35,r*.35,r*.23,{n:10});
  });
}
export function sobre(m,pts,g,c,offset=.68){
  trazo(m,pts,g,caraZ,offset,c,{tramos:3*pts.length});
}
// Un mechón curvo de sección oval termina en punta. El reflejo recorre la cresta, sin planos.
export function mechon(m,p,r,c,{ancho=.68,grosor=1,raiz=.7,punta=.035,detalle=12}={}){
  const linea = new T.CatmullRomCurve3(p.map(v3));
  const lon=14,lat=detalle, posiciones=[],ix=[];
  const orienta=new T.Vector3(0,0,1),direccion=new T.Vector3();
  let ultimo;
  for(let i=0;i<=lon;i++){
    const t=i/lon,centro=linea.getPointAt(t);
    linea.getTangentAt(t,direccion);
    const a=new T.Vector3().crossVectors(direccion,orienta);
    if (a.length()<.22) a.crossVectors(direccion,new T.Vector3(0,1,0));
    a.normalize();
    if(ultimo && a.dot(ultimo)<0)a.negate();
    const b=new T.Vector3().crossVectors(direccion,a).normalize(); ultimo=a;
    const R=r*((1-t)*raiz+t*punta+.61*Math.pow(Math.max(0,Math.sin(pi*t)),.82));
    for(let j=0;j<lat;j++){
      const u=tau*j/lat;
      posiciones.push(...centro.clone().addScaledVector(a,Math.cos(u)*R*grosor).addScaledVector(b,Math.sin(u)*R*ancho).toArray());
      if(i>0){
        const v=(i-1)*lat+j,w=(i-1)*lat+(j+1)%lat;
        ix.push(v,w,v+lat,w,w+lat,v+lat);
      }
    }
  }
  for(let k=1;k<lat-1;k++){const v=lon*lat;ix.push(0,k+1,k,v,v+k,v+k+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(posiciones,3));g.setIndex(ix);g.computeVertexNormals();
  m.pon(g,c);
}
// Casquete pegado a la cabeza, con la línea del flequillo más alta que la nuca.
export function cabello(m,c,frente=89,nuca=55){
  const N=48,H=11,pos=[],ix=[];
  for(let i=0;i<N;i++){
    const a=tau*i/N,alto=nuca+(frente-nuca)*Math.pow(.5+.5*Math.cos(a),1.3);
    const final=Math.acos((alto-71)/28);
    for(let j=0;j<=H;j++){
      const t=final*j/H, r=Math.sin(t);
      pos.push(Math.sin(a)*32*r,71+28.7*Math.cos(t),Math.cos(a)*28.8*r-.6);
      if(j){
        const v=i*(H+1)+j,w=(i+1)%N*(H+1)+j;
        ix.push(v-1,v,w,w,w-1,v-1);
      }
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();m.pon(g,c);
}
export function cinta(m,y,h,c,relieve=1.2){
  const R=(q)=>anchoTorso(q)+1.7+relieve;
  m.torno([[R(y)-1,y-.15],[R(y),y+.48],[R(y+h*.55)+.28,y+h*.55],[R(y+h),y+h-.2],[R(y+h)-1,y+h+.15]],c,{n:40,sz:.9});
}
export function botones(m,x,ys,c=oro){
  for(const y of ys) {
    const z=enTorso(.46)(x,y);
    redondo(m,cobre,x,y,z,1.7,1.7,.85,{n:10});
    redondo(m,c,x,y,z+.56,1.38,1.38,.76,{n:12});
  }
}
export function galon(m,p,g,c,h=1.1){
  hebra(m,p.map(([x,y])=>[x,y,enTorso(h)(x,y)]),g,c);
}
export function delantera(m,lim,sup,inf,color,alto=.9){
  const pts=[],ix=[],N=24,H=7;
  for(let i=0;i<=N;i++){
    const q=lim*(2*i/N-1);
    for(let j=0;j<=H;j++){
      const y=inf(q)+(sup(q)-inf(q))*j/H;
      pts.push(...enRopa(q,y,alto));
      if(i&&j){const a=i*(H+1)+j,b=a-H-1;ix.push(b-1,a-1,b,b,a-1,a);}
    }
  }
  const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(pts,3));f.setIndex(ix);f.computeVertexNormals();m.pon(f,color);
}
export const reposo=(l,col,ad={})=>({manga:col,largo:.68,codo:[27*l,31,4],mano:[23.6*l,20,16.5],dedos:[-.37*l,-.44,.50],palma:[-.5*l,-.78,-.52],cierra:.55,...ad});
export const alzada=(l,col,ad={})=>({manga:col,largo:.68,codo:[29*l,43,4],mano:[36*l,53,12],dedos:[.4*l,.92,0],palma:[0,-.3,1],cierra:.06,...ad});
export function hacer(m,o,cuerpo,cabeza,accesorios){
  const {sentado}=o;
  base(m,{orejas:'lado',cejas:false,cola:false,...o},()=>{m.hueso=CUERPO;cuerpo?.(m);});
  const baja=sentado?-9:0;
  m.en({y:baja},()=>{
    m.hueso=CABEZA;
    cabeza?.(m);
    m.hueso=CUERPO;
    accesorios?.(m);
  });
}
