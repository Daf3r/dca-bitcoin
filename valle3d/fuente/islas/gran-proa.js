// La gran proa. Dos vueltas y un mirador. Al entrar una compra se vuelve
// por los mismos peldaños, incluso si la escena estaba a la mitad de la subida.
import * as T from 'three';
import { lamina } from './enseres-ano.js';
import { TOMA } from './gestos.js';
import { ovalo } from './obra-orilla.js';
import { arranca, mezcla, paso, tope } from './util.js';
import { fanal, cabo, paloDeOrilla } from './muelles.js';
import { gajos } from './casas.js';
import { anda, gira, suela, mano, tarima, sal, lino, palos, lados, pino, roble, agua, rojo, azul, miel, TAU } from './turno-orilla.js';

const { sin, cos, min, max, PI, hypot }=Math;
const r=3.07,z0=-r, base=.83, alto=8.82, inicio=3.48, fin=16.7, balcon=18.62;
const peldano=u=>[sin(TAU*2*u)*r,base+u*alto,z0+cos(TAU*2*u)*r];
function sube(w,c,de) {
  // El pasamanos queda del lado del eje. La cabeza asoma por la parte abierta.
  if(w<inicio){
    const q=anda(w,[[.25,inicio,de,[0,0]]]);
    return {x:q.x,y:mezcla(suela(c,q.x,q.z),base,paso(inicio-1.4,inicio,w)),z:q.z,
      ry:gira(gira(.55,q.ry??.55,paso(.13,.53,w)),PI/2,paso(inicio-.44,inicio,w)),pose:{anda:q.anda,zanco:q.zanco}};
  }
  const u=arranca(tope((w-inicio)/(fin-inicio)),.041,.057), [x,y,z]=peldano(u);
  const va=paso(inicio,inicio+.38,w)*(1-paso(fin-.45,fin,w)), sale=paso(fin,balcon,w);
  const avanza=paso(fin,fin+.27,w)*(1-paso(balcon-.34,balcon,w)), saluda=w>balcon?.47+.43*sin((w-balcon)*2.2):0;
  const l=hypot(de[0],de[1])+u*hypot(2*TAU*r,alto)+sale*3.39;
  const ry=gira(PI/2+u*2*TAU,.03,paso(fin-.48,fin+.27,w));
  return {x,y:y+.029*sale,z:z+3.39*sale,ry,alza:paso(inicio,inicio+.25,w),
    pose:{anda:max(va,avanza),zanco:l/1.815,cielo:.25*va,manos:[mano(TOMA.flota,va*.56),null],saluda:saluda*paso(balcon,balcon+.61,w),brazo:-1}};
}
function armazon(c){
  const {m,v}=c;
  // El casco clavado en la playa se estrecha hacia la quilla. Entre las costillas
  // quedan troneras reales para ver la escalera, incluso desde la otra orilla.
  const piel=(a,y,k=0)=>{
    const alto=paso(9,17.4,y),l=5.84+.62*sin(y*.24)-3.53*alto;
    return [sin(a)*(l+k),y,z0+cos(a)*(5.08-.42*alto+k)-3.1*alto];
  };
  const orden=[rojo,'#c64430',rojo,sal,agua,azul,'#237785','#1c777c',agua,agua,sal,'#aa532c','#c7743c','#d98c4c'];
  const ancho=y=>.42+.41*paso(3.8,6.64,y)-.28*paso(7.41,9.46,y)+1.36*paso(9.44,15.74,y);
  for(let j=0;j<18;j++){
    const y=.04+j*.94;
    // Hay dos portillos en las bandas centrales, sin una pared detrás.
    for(const lado of lados){
      const ventanas=(j===5||j===6||j===10||j===11);
      const desde=ancho(y), huecos=ventanas?[[desde,1.12],[1.72,PI]]:[[desde,PI]];
      for(const [a,b] of huecos){
        if(a>=b-.015)continue;
        const color=orden[j]??[sal,rojo,agua,miel][j-14];
        lamina(m,17,3,(u,w)=>{
          const f=y+w*.938, inicio=a===desde?ancho(f):a;
          return piel(mezcla(inicio,b,lado>0?u:1-u)*lado,f,.068*sin(PI*w));
        },(u,w)=>new T.Color(color).multiplyScalar(.87+.11*w+.039*sin(13*u+8*w+j)),.093);
      }
    }
  }
  for(const l of lados){
    // El trancanil marca el borde desde la arena hasta la punta.
    for(const d of [0,.12]){
      const ps=Array.from({length:38},(_,i)=>{
        const y=i/37*16.94;
        return piel(l*(ancho(y)+d),y,.095);
      });
      m.tubo(ps,d?.107:.21,d?miel:roble,{n:8,tramos:46});
    }
    for(const a of [.99,1.81,2.66]){
      const ps=Array.from({length:18},(_,i)=>piel(l*a,.5+i*(a>2?16.3:a>1?14.07:10.8)/17,.089));
      m.tubo(ps,.124,roble,{n:7,tramos:24});
    }
    for(const y of [2.71,8.4]){
      const a=l*1.05,p=piel(a,y,.14);
      m.en({x:p[0],y:p[1],z:p[2],ry:a},()=>{
        m.cil(.67,.67,.14,azul,{rx:PI/2,n:18});
        m.pon(new T.TorusGeometry(.72,.13,7,18),miel);
        for(let i=0;i<8;i++)m.esfera(.078,sal,{x:.72*cos(TAU*i/8),y:.72*sin(TAU*i/8),z:.118,n:6});
      });
    }
    const p=piel(l*.52,2.84,.21);
    fanal(m,v,p[0],p[1],p[2]+.37,1.52);c.hal(p[0],p[1],p[2]+.37,2.32);
    m.tubo([p,[p[0],p[1],p[2]+.35]],.065,roble,{n:7,tramos:3});
  }
  m.tubo(Array.from({length:22},(_,i)=>piel(PI,i*.82,.05)),.23,roble,{n:9,tramos:25});
  const p=piel(PI,16.96);
  m.esfera(.68,miel,{x:p[0],y:p[1],z:p[2],n:18});
}
export const granproa={
  va:[.25,inicio,0,0],vista:[0,10.04],ramal:[0,3,.87],faroles:[[-8.49,5.3],[8.34,5.23]],arbol:[-11.58,1.34],
  estorba:[[0,-1.9,8.8],[0,4.33,4.18],[-8.53,-2.36,2.85],[8.68,1.31,2.95]],
  suelo:(x,z,y)=>mezcla(y,.798,ovalo(x,z,0,-2.4,10.3,8.61,.79,1)),
  gesto:(w,c,de=[0,8.7])=>sube(w,c,de),
  salida:w=>w>inicio-.5?[[min(w,balcon),.27]]:[],
  haz(c){
    const {m,v}=c;
    armazon(c);
    const n=104;
    for(let i=0;i<n;i++){
      const u=(i+.5)/n,[x,y,z]=peldano(u);
      m.bloque(.672,.128,2.91,i%4?pino:'#e6b374',{x,y:y-.081,z,ry:TAU*2*u,r:.024});
      const a=u*TAU*2;
      if(i%5===0)m.cil(.061,.076,.96,roble,{x:1.66*sin(a),y:y+.43,z:z0+1.66*cos(a),n:7});
    }
    m.tubo(Array.from({length:n+1},(_,i)=>[1.655*sin(i*2*TAU/n),base+alto*i/n+.91,z0+1.655*cos(i*2*TAU/n)]),.063,lino,{n:7,tramos:n});
    m.cil(.39,.51,11.69,palos,{y:6.03,z:z0,n:16});
    // La plataforma delantera empieza después del primer peldaño para no techar la escalera.
    tarima(m,0,base+alto+.025,2.72,3.68,5.44,12);
    for(const l of lados) {
      m.tubo([[l*2.93,6.05,.62],[l*1.52,9.29,4.45]],.186,roble,{n:8,tramos:4});
      for(let i=0;i<4;i++)paloDeOrilla(m,l*1.76,base+alto-.09,.33+i*1.65,1.42,.11);
      cabo(m,[l*1.76,base+alto+1.22,.33],[l*1.76,base+alto+1.22,5.28],.26,.076);
      fanal(m,v,l*1.76,base+alto+1.87,5.28,.92);c.hal(l*1.76,base+alto+1.87,5.28,2.5);
      for(let i=0;i<3;i++){
        const x=l*(8.2+.87*i),z=1.12-i*.58;
        m.pon(new T.IcosahedronGeometry(.98,1),['#b55c4c','#efad79'],{x,y:c.y(x,z)+.23,z,sy:.83,ry:i});
      }
    }
    m.bloque(3.7,.23,.21,roble,{y:base+alto+.92,z:5.33,r:.052});
    m.en({x:9.17,y:c.y(9.17,2.78),z:2.78},()=>{
      m.cil(.09,.12,4.67,palos,{y:2.2,n:9});
      gajos(m,[[.32,-2.34],[1.35,-1.37],[1.78,-.08],[1.51,1.24],[.81,2.04],[.06,2.17]],12,[rojo,sal,miel,sal],6.28);
      for(const x of [-.74,.74])m.tubo([[x,.16,.2],[x*1.28,3.43,.29],[x*1.67,5.04,.3]],.052,lino,{n:6,tramos:7});
    });
    c.oso('astronomo',-4.92,4.18,{ry:.74,guarda:true,alto:2.82,pose:{cielo:.52,manos:[null,TOMA.senala]}});
    c.lamp(0,base+alto+2.62,5.57,7.2);
  },
};
