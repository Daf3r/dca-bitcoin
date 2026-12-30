// En la red, el asiento, los flecos y el cuerpo comparten el mismo hundimiento.
// En la velería, el extremo del hilo sigue al ojo de la aguja que lleva en la mano.
import * as T from 'three';
import { lamina } from './enseres-ano.js';
import { TOMA } from './gestos.js';
import { ovalo } from './obra-orilla.js';
import { mezcla, paso } from './util.js';
import { casco } from './casas.js';
import { cabo, fanal, paloDeOrilla } from './muelles.js';
import { orilla, anda, gira, visita, brisa, suela, intervalo, mano, junta, pieza, entrega, punto, cordel, tarima,
  sal, lino, palos, lados, pino, roble, agua, rojo, azul, miel } from './turno-orilla.js';
const { abs, max, sin, PI }=Math;
const yRed=1.42,zRed=.84, an=4.8;
function asiento(u,v) {
  const x=(2*u-1)*an, k=1-(x/an)**2, ancho=.11+1.54*k;
  return [x, yRed+1.38*(1-k)+.32*k*v*v, zRed+v*ancho];
}
function hamaca(m) {
  // Filetes marineros y dos orillos gruesos. La cuerda llega al anillo de cada mástil.
  const colores=[rojo,sal,agua,azul,sal,rojo,sal,agua,azul,sal,rojo];
  colores.forEach((color,i)=>lamina(m,24,3,(u,v)=>asiento(u,1-2*(i+v)/colores.length),color,.039));
  for(let j=0;j<=12;j++) {
    const v=-1+2*j/12;
    m.tubo(Array.from({length:19},(_,i)=>asiento(i/18,v)),j===0||j===12?.055:.014,lino,{n:5,tramos:23});
  }
  for(let i=1;i<18;i++) {
    const u=i/18;
    const p=asiento(u,1), q=asiento(u+.04,1);
    m.tubo([p,[p[0]+.17,p[1]-.28,p[2]+.06],q],.027,sal,{n:5,tramos:7});
    m.esfera(.066,i%2?miel:rojo,{x:p[0]+.17,y:p[1]-.31,z:p[2]+.06,n:7});
  }
  for(const l of lados) for(let j=0;j<6;j++) {
    const x=l*(3.28+.15*j),v=1-abs(x/an), y=yRed+.45+v*2.1;
    const q=asiento(x/an*.5+.5,1);
    m.tubo([q,[x+.04,y-.38,zRed+.25],[x,yRed+.67,zRed-.24],asiento(x/an*.5+.5,-1)],.025,lino,{n:5,tramos:10});
  }
}
export const redmar={
  ...orilla, va:[.25,2.64,1.45,3.95], dura:17.7, ramal:[1.45,4.3,.55],
  suelo:(x,z,y)=>mezcla(y,-1.42,ovalo(x,z,0,-1.6,6.7,5.3,.77,1)),
  gesto(w,c,de=[0,8.7]){
    const q=visita(w,de,[1.45,3.95],PI/2,14.25),h=intervalo(w,2.72,4.39,12.56,14.12);
    const peso=intervalo(w,3.58,4.38,12.85,13.57), oscila=brisa(w-3.56,3.76)*peso;
    const bota=.65*(sin(h*PI)**2), cambia=paso(3.22,4.17,w)*(1-paso(12.89,13.79,w));
    const libre=suela(c,q.x,q.z);
    q.z=mezcla(q.z,zRed+.31*oscila,h);
    q.x-=.08*h;
    q.y=mezcla(libre,yRed+1.22-.48*peso,h)+bota;
    q.rx=-1.34*h;
    q.rz=.12*oscila;
    q.hunde=peso;
    q.mecer=oscila;
    q.alza=h;
    Object.assign(q.pose,{cielo:.22*h,duerme:intervalo(w,5,5.8,11.5,12.29),manos:[mano(TOMA.panza,cambia),mano(TOMA.panza,cambia)]});
    return q;
  },
  haz(c) {
    const {m,v}=c;
    for(const l of lados) {
      const x=l*an;
      paloDeOrilla(m,x,-1.6,zRed,6.4,.24);
      m.pon(new T.TorusGeometry(.34,.074,6,18),miel,{x,y:yRed+1.36,z:zRed,rx:PI/2});
      fanal(m,v,x,5.35,zRed,1.32);c.hal(x,5.35,zRed,2.32);
      for(let k=0;k<4;k++)m.cil(.31,.31,.08,lino,{x,y:2.28+.1*k,z:zRed,n:14});
      cabo(m,[x,4.38,zRed],[x+l*1.75,c.y(x+l*1.75,-2.6),-2.6],.18,.048);
    }
    // El primer paso está sobre tierra firme. El peldaño final roza el borde de la red.
    const y=c.y(1.45,3.95);
    tarima(m,1.45,y+.048,3.16,2.55,1.8,7);
    for(const x of [.49,2.42]) m.cil(.125,.15,2.63,palos,{x,y:y-1.38,z:2.61,n:9});
    const o=pieza(c,'Red tejida entre dos mástiles',hamaca),p=o.geometry.attributes.position;
    const base=p.array.slice();
    o.frustumCulled=false;
    let previo=-1,va=-1;
    c.vive((t)=>{
      const k=c.tu.k??0,g=c.tu.g, d=(g?.hunde??0)*k, b=(g?.mecer??0)*k+.12*(1-d)*sin(t*1.34);
      if(d===previo&&b===va)return;
      previo=d;va=b;
      for(let j=0;j<base.length;j+=3) {
        const f=max(0,1-(base[j]/an)**2);
        p.array[j+1]=base[j+1]+f*(-.48*d+.094*(base[j+2]-zRed)*b);
        p.array[j+2]=base[j+2]+.31*b*f;
      }
      p.needsUpdate=true;
    });
    // Un cabo trenzado y su extremo rematado en el muelle.
    for(let i=0;i<3;i++)m.pon(new T.TorusGeometry(.58-i*.123,.062,6,22),lino,{x:-3.46,y:c.y(-3.46,4.83)+.07,z:4.83,rx:PI/2});
    c.oso('osezna',-5.38,4.57,{guarda:true,alto:2.23,ry:.74,pose:{cielo:.24,manos:[null,TOMA.hilo]}});
  },
};
const telaZ=3.54, frente=.24;
const coseBajo={en:[18,32,35],dedos:[-.45,-.24,.83],palma:[-.84,.02,-.4],polo:[38,26,5]};
const coseAlto={...coseBajo,en:[21,49,32]};
export const veleria={
  ...orilla,va:[.25,4.38,-.55,2.16],dura:21.1,ramal:[3.42,4.2,.67],
  suelo:(x,z,y)=>mezcla(y,.53,ovalo(x,z,0,.6,7.8,6.3,.71,1)),
  gesto(w,c,de=[0,8.7]){
    // La vuelta se hace por estribor. El banco y los carretes dejan un paso libre por ese lado.
    const esquina=[3.54,5.72], lado=[3.54,2.08], mesa=[-.55,2.16];
    const p=anda(w,[[.25,1.81,de,esquina],[1.81,3.01,esquina,lado],[3.01,4.38,lado,mesa],
      [16,17.37,mesa,lado],[17.37,18.57,lado,esquina],[18.57,20.13,esquina,de]]);
    let ry=.55;
    for(const [t,a] of [[.25,Math.atan2(esquina[0]-de[0],esquina[1]-de[1])],[1.81,PI],[3.01,-PI/2],
      [4.38,frente],[16,PI/2],[17.37,0],[18.57,Math.atan2(de[0]-esquina[0],de[1]-esquina[1])],[20.13,.55]])
      ry=gira(ry,a,paso(t-.29,t+.29,w));
    const q={x:p.x,z:p.z,ry,pose:{anda:p.anda,zanco:p.zanco}},k=intervalo(w,4.38,5.08,15.09,15.83);
    const avanza=paso(5.1,14.78,w),d=avanza*5, tira=sin(PI*d)**2;
    q.cose=k;q.avance=avanza;q.tira=tira;
    q.pose.manos=[mano(TOMA.calienta,k),junta(coseBajo,coseAlto,tira,k)];
    q.pose.baja=.56*k-.18*tira;q.pose.gira=.21*k;
    return q;
  },
  haz(c){
    const {m,v}=c;
    // Casco invertido, boca abierta y paño que se desenrolla hasta el caballete.
    const y=.53;
    m.bloque(8.4,3.74,4.52,palos,{y:2.32,z:-2.36,r:.12});
    for(let i=-4;i<=4;i++)m.bloque(.9,3.35,.12,i%2?pino:'#cd8052',{x:i*.93,y:2.39,z:-.064,r:.045});
    m.en({y:4.22,z:-2.36},()=>casco(m,5.1,3.17,2.4,agua,azul,1,{filas:7,timon:false}));
    m.bloque(3.45,3.5,.2,azul,{x:.12,y:2.19,z:.004,r:.08});
    for(const l of lados) {
      m.cil(.18,.19,3.76,roble,{x:.12+l*1.81,y:2.2,z:.086,n:12});
      m.pon(new T.TorusGeometry(.6,.12,7,20),miel,{x:l*3,y:2.65,z:.078});
      v.cil(.53,.53,.09,'#ffebb1',{x:l*3,y:2.65,z:.1,rx:PI/2,n:20});
      fanal(m,v,l*1.82,3.08,.43,1.06);c.hal(l*1.82,3.08,.43,2.2);
      for(const z of [3.07,3.99])m.caja(.19,.91,.18,roble,{x:l*1.87,y:.91,z,rz:.22*l});
    }
    tarima(m,0,1.39,telaZ,4.21,1.3,4);
    for(let i=0;i<12;i++) {
      const f=i/12;
      lamina(m,3,15,(u,t)=>{
        const x=.8+(f+u/12)*.94;
        return [x,1.44+1.62*(1-paso(.09,.81,t))+.1*sin(t*PI*4)*(1-t),.16+3.68*t];
      }, i<1||i===11?rojo:sal,.026);
    }
    for(let j=0;j<3;j++) {
      const x=-4.48+j*.86,rad=.44-j*.055,z=1.14+j*.23;
      m.cil(rad,rad,1.36-j*.19,[rojo,agua,lino][j],{x,y:y+.68-j*.095,z,n:14});
      for(const d of [y+.08,y+1.36-j*.19])m.cil(rad+.07,rad+.07,.09,pino,{x,y:d,z,n:12});
      for(let i=0;i<5;i++) m.cil(rad+.021,rad+.021,.033,sal,{x,y:y+.21+i*.148,z,n:14});
    }
    const lienzo=pieza(c,'Paño y parche coral',b=>{
      b.bloque(1.8,.046,.91,sal,{x:.01,y:1.42,z:telaZ,r:.022});
      b.bloque(.87,.05,.66,rojo,{x:.13,y:1.46,z:telaZ,r:.022});
    });
    const puntadas=Array.from({length:5},(_,i)=>pieza(c,'Puntada '+(i+1),p=>p.caja(.114,.035,.052,miel,{x:-.24+i*.172,y:1.502,z:telaZ-.18})));
    const aguja=entrega(c,'Aguja de velero',1,coseBajo,b=>{
      b.cil(1.5,.35,20,['#769096','#fbfaff'],{y:-3,n:8});
      b.pon(new T.TorusGeometry(2.11,.82,6,12),miel,{y:9,sy:1.51});
    });
    const hilo=cordel(c,'Hilo coral',.026,rojo), base=new T.Vector3();
    c.vive(()=>{
      const g=c.tu.g,k=(g?.cose??0)*c.tu.k;
      aguja.visible=k>.025;aguja.scale.setScalar(Math.max(k,.001));
      const f=g?.avance??0;
      lienzo.position.x=.07*(g?.tira??0)*k;
      puntadas.forEach((p,i)=>{p.visible=f*5>i+.66; p.position.x=lienzo.position.x;});
      hilo(base.set(-.24+f*.78,1.502,telaZ-.18),aguja.visible?punto(c,aguja,[0,9,0]):base,.16,aguja.visible);
    });
    c.oso('abuela',-4.89,3.4,{alto:2.63,guarda:true,ry:.84,pose:{manos:[mano(TOMA.libroA),mano(TOMA.libroB)]}});
  },
};
