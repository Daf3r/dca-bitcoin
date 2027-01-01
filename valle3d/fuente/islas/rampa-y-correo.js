import * as T from 'three';
import { TOMA } from './gestos.js';
import { ovalo } from './obra-orilla.js';
import { arranca, mezcla, paso } from './util.js';
import { casco } from './casas.js';
import { cabo, fanal, paloDeOrilla } from './muelles.js';
import { orilla, visita, intervalo, mano, junta, pieza, entrega, punto, cordel,
  sal, lino, palos, lados, pino, roble, agua, rojo, azul, miel, metal, TAU } from './turno-orilla.js';
const { cos, sin, PI, max }=Math;
const botar={ en:[22,36,29], dedos:[.1,.5,.8], palma:[-.76,-.4,-.3], polo:[38,21,0] };
export function lancha(m) {
  m.en({rx:PI},()=>casco(m,2.41,1.08,.94,rojo,'#a74038',1,{filas:5,timon:false,lanza:.42,arrufo:.04}));
  for (const x of [-1.39,-.47,.48,1.31])m.bloque(.33,.09,1.91-.35*x*x,pino,{x,y:.069,r:.041});
  m.cil(.062,.085,.91,palos,{x:1.67,y:.47,n:8});
  m.bloque(.63,.37,.068,agua,{x:1.35,y:.78,r:.029});
  m.pon(new T.TorusGeometry(.349,.083,6,16),sal,{x:.22,y:-.29,z:1.01});
  for(const s of lados)m.cil(.048,.048,2.74,lino,{x:-.21,y:.157,z:s*.45,rz:PI/2,n:8});
}
export const botadura={
  ...orilla,va:[.25,2.64,-1.44,4.28],dura:19.8,ramal:[-1.44,4.2,.7],
  suelo:(x,z,y)=>mezcla(mezcla(y,.71,ovalo(x,z,-1.74,4.08,3.48,2.8)), -1.78,ovalo(x,z,1.64,-4.23,6.8,6.72,.83,1)),
  gesto(w,c,de=[0,8.7]){
    const q=visita(w,de,[-1.44,4.28],1.21,16.2);
    const k=intervalo(w,2.59,3.4,5.16,5.77), tira=paso(3.46,4.53,w);
    q.tira=k;q.suelta=paso(4.48,4.94,w);
    q.pose.manos=[mano(TOMA.vaso,k),junta(botar,TOMA.hilo,tira,k)];
    q.pose.baja=.3*k;
    q.pose.saluda=intervalo(w,7.82,8.43,10.47,11.2);
    q.pose.brazo=1;q.pose.gira=intervalo(w,5.2,8.24,12.81,15.55)*.71;
    return q;
  },
  haz(c){
    const {m,v}=c;
    // El bote corre por las guías. Al llegar a la zona de flotación, la quilla deja de tocar la madera.
    const x=1.88;
    for(const l of lados) {
      const a=x+l*.68;
      m.bloque(.22,.25,10.33,palos,{x:a,y:.18,z:.1,rx:-.154,r:.04});
      for(let i=0;i<5;i++) {
        const z=4.34-1.84*i;
        m.cil(.12,.16,1.92+.155*z,roble,{x:a,y:-.77+.077*z,z,n:8});
        if(l<0)m.caja(2.1,.19,.31,pino,{x,y:.02+.155*z,z,rx:-.154});
      }
    }
    for(const u of [-.31,4.07]) {
      paloDeOrilla(m,u,-1.5,3.42,3.29,.148);
      m.cil(.19,.19,.19,lino,{x:u,y:1.41,z:3.42,n:12});
      m.bloque(.69,.16,.18,metal,{x:u,y:1.62,z:3.42,r:.04});
    }
    const amarra=new T.Vector3(-.31,1.53,3.42);
    for(let j=0;j<4;j++)m.pon(new T.TorusGeometry(.43-.044*j,.043,6,20),lino,{x:-2.61,y:c.y(-2.61,3.6)+.068+.038*j,z:3.6,rx:PI/2});
    const bote=pieza(c,'Bote de botadura',lancha);
    const cubre=pieza(c,'Abanico de espuma',b=>{
      for(let j=0;j<24;j++){
        const r=1.31+.34*sin(j*7),a=TAU*j/24;
        b.esfera(1,'#e8ffff',{x:r*cos(a),y:.23+.86*(.5+.5*sin(9*j)),z:r*sin(a),sx:.16,sy:.19+.27*(.5+.5*cos(8*j)),sz:.16,rz:-.53*cos(a),n:7});
      }
    });
    const onda=pieza(c,'Estela de la botadura',b=>{for(let i=0;i<3;i++)b.pon(new T.TorusGeometry(1.09+i*.31,.034,5,30),sal,{y:-i*.013,rx:PI/2,sy:.73});});
    const lazo=entrega(c,'Gaza del cabo',1,botar,b=>b.pon(new T.TorusGeometry(6,1.26,6,17),lino,{y:1.9,ry:PI/2}));
    const cuerda=cordel(c,'Amarra que se suelta',.046,lino);
    c.vive(t=>{
      const g=c.tu.g,k=c.tu.k||0,w=c.tu.w??0;
      const viaje=intervalo(w,4.84,10.5,12.43,16.59)*k;
      const a=arranca(viaje,.51,.28),z=1.81-9.86*a,flota=paso(-1.1,-4.34,z);
      // La espuma nace al tocar el agua. El regreso sin impulso no da un segundo golpe.
      const gol=paso(-1.72,-3.47,z)*(1-paso(-3.47,-5.88,z))*(1-paso(11,12,w))*k;
      const y=mezcla(1.32+.155*z,.28+.068*sin(1.77*t),flota)-.17*gol;
      bote.position.set(x+.31*flota*sin(t*1.1),y,z);
      bote.rotation.set(.043*flota*sin(1.4*t),PI/2+.41*flota,-.154*(1-flota)+.052*sin(t*1.3)*flota,'YXZ');
      const mano=(g?.tira??0)*k;
      lazo.visible=mano>.01;lazo.scale.setScalar(max(.001,mano));
      const sale=(g?.suelta??0)*k;
      const guia=piezaAmarre(bote);
      const inicio=lazo.visible?punto(c,lazo,[0,0,0]).lerp(amarra,1-mano):amarra;
      cuerda(inicio,guia,.21+.7*sale,sale<.93);
      cubre.visible=gol>.02;
      cubre.position.set(bote.position.x,-.27,z);cubre.scale.set(1+.45*gol,gol+.001,1+.26*gol);
      const aro=paso(7.86,10.5,w);
      onda.visible=aro>0&&aro<1&&k>.02;
      onda.position.set(x,-.22,-3.82);onda.scale.set(1+aro*1.67,1,1+aro*1.45);
      onda.position.y-=.13*paso(.62,1,aro);
    });
    for(const l of lados) {
      paloDeOrilla(m,l*5.54,-1.7,-1.81,5.64,.16);
      fanal(m,v,l*5.54,4.44,-1.81,1.11);c.hal(l*5.54,4.42,-1.81,2.12);
    }
    c.oso('pescador',5.26,4.21,{guarda:true,alto:2.36,ry:-.84,pose:{manos:[mano(TOMA.senala),null]}});
  },
};
function piezaAmarre(o) {return new T.Vector3(-1.95,0,0).applyEuler(o.rotation).add(o.position);}

function gaviota(m,s=1) {
  m.en({s},()=>{
    m.esfera(1,sal,{sx:.19,sy:.21,sz:.44,n:10});
    m.esfera(.193,sal,{z:.276,y:.15,n:12});
    for(const l of lados) {
      m.esfera(.037,azul,{x:l*.127,z:.403,y:.21,n:7});
      m.cil(.026,.025,.24,metal,{x:l*.064,y:-.21,n:6});
    }
    m.cil(.09,.015,.32,miel,{z:.57,y:.109,rx:PI/2,n:9});
    m.esfera(1,'#799ab9',{y:.038,z:-.374,sx:.164,sy:.055,sz:.27,n:9});
  });
}
function ala(m,l) {
  m.esfera(1,['#99b4cb',sal],{x:l*.47,y:.087,sx:.51,sy:.072,sz:.241,rz:l*.17,n:12});
  for(let i=0;i<3;i++)m.esfera(1,i===0?azul:'#7c9eb9',{x:l*(.91-i*.066),y:.131,z:-.11*i,sx:.37,sy:.044,sz:.081,ry:l*(.24+.18*i),n:8});
}
function diario(m) {
  m.bloque(27,20,1.8,sal,{r:.6});
  m.bloque(25,3,.93,rojo,{y:6.6,z:1,r:.23});
  m.caja(9.5,8,.86,agua,{x:-6.63,y:-.71,z:1});
  for(let i=0;i<4;i++)m.caja(i===3?23:10,1,.85,azul,{x:i===3?0:5.7,y:2.24-i*3.14,z:1});
}
const recibe={en:[18,47,34],dedos:[0,.47,.85],palma:[-.86,.15,-.31],polo:[36,23,4]};
const nido=[-4.27,6.27,-.54];
export const cofagaviotas={
  ...orilla,va:[.25,2.64,.25,3.25],dura:18.2,
  gesto(w,c,de=[0,8.7]) {
    const q=visita(w,de,[.25,3.25],.05,14.87);
    const espera=intervalo(w,2.54,3.28,5.45,6.35), lee=intervalo(w,5.4,6.43,11.32,12.51);
    const llega=intervalo(w,4.09,4.83,12.27,13.21);
    q.revista=llega;
    q.pose.manos=[mano(TOMA.libroA,lee),junta(recibe,TOMA.libroB,lee,max(espera,llega))];
    q.pose.baja=.46*lee;q.pose.cielo=.53*espera;q.pose.gira=-.55*espera;
    q.pose.saluda=intervalo(w,12.8,13.25,13.88,14.46);q.pose.brazo=-1;
    return q;
  },
  haz(c) {
    const {m,v}=c;
    // La cofa tiene cuatro puntos de anclaje. Uno queda vacío hasta que regresa la mensajera.
    paloDeOrilla(m,-3.13,-1,-.45,9.22,.31);
    for(let i=0;i<9;i++)m.bloque(.69,.095,.19,pino,{x:-3.13,y:.93+.46*i,z:-.12,r:.036});
    c.en({x:-3.13,y:5.3,z:-.45},()=>{
      m.cil(1.92,1.74,.27,palos,{n:24});
      for(let j=0;j<6;j++){
        const a=j*TAU/6;
        m.cil(.075,.09,.74,roble,{x:1.74*cos(a),y:.39,z:1.74*sin(a),n:9});
      }
      m.pon(new T.TorusGeometry(1.74,.05,7,25),lino,{y:.74,rx:PI/2});
    });
    for(const [x,y,z,i] of [[nido[0],5.43,nido[2],0],[-2.15,5.43,-.16,1],[-4.78,3.64,.09,2],[2.95,3.57,-1.2,3]]) {
      if(i>1)paloDeOrilla(m,x,-1,z,4.51,.16);
      m.cil(.35,.59,.43,palos,{x,y:y+.22,z,n:14});
      for(let j=0;j<3;j++)m.pon(new T.TorusGeometry(.39+.085*j,.053,5,17),lino,{x,y:y+.085+.138*j,z,rx:PI/2});
      if(i)m.en({x,y:y+.79,z,ry:(i-1.6)*.58},()=>gaviota(m,.94));
      for(let j=0;j<3;j++)m.esfera(.127,'#fffcd9',{x:x+.39*cos(j*2.1),z:z+.33*sin(j*2.1),y:y+.5,sy:1.35,n:8});
    }
    fanal(m,v,-3.13,8.75,-.45,1.36);c.hal(-3.13,8.75,-.45,2.16);
    cabo(m,[-3.13,7.9,-.45],[2.95,3.35,-1.2],.49,.046);
    const ave=pieza(c,'Gaviota mensajera',m=>gaviota(m,1.21));
    const alas=lados.map(l=>pieza(c,'Ala de la mensajera',m=>ala(m,l)));
    // Ambas palmas conducen la misma hoja. Si el brazo gira, el recorte no se pone de canto sobre el ojo.
    const correo=pieza(c,'El periódico de la cofa',diario);
    const inicio=new T.Vector3(...nido);
    const manos=[new T.Group(),new T.Group()];
    c.leDa(0,manos[0],TOMA.libroA);
    c.leDa(1,manos[1],recibe);
    const abajo=[0,0,0], destino=new T.Vector3(), pico=new T.Vector3(), extremo=new T.Vector3();
    c.vive(t=>{
      const w=c.tu.w??0,k=c.tu.k||0;
      const entra=intervalo(w,2.89,5.14,5.46,8.69)*k, recogen=paso(5.41,6.58,w);
      destino.copy(inicio);
      if(k&&manos[1].parent) {
        const der=punto(c,manos[1],abajo), izq=punto(c,manos[0],abajo);
        destino.copy(der);
        destino.x-=.31;
        destino.lerp(izq.lerp(der,.5),recogen);
        destino.y+=.048;
        destino.z+=.039;
      }
      // La mensajera rodea la cabeza por arriba. Entrega la esquina exterior con el pico.
      extremo.copy(destino); extremo.x+=.86; extremo.y+=.32; extremo.z-=.41;
      ave.position.copy(inicio).lerp(extremo,entra);
      ave.position.x+=1.19*sin(PI*entra);
      ave.position.y+=sin(PI*entra)*2.83+.031*sin(t*1.62);
      ave.position.z+=sin(PI*entra)*1.62;
      ave.rotation.y=.35-1.35*paso(.49,.98,entra);
      alas.forEach((a,i)=>{
        a.position.copy(ave.position);a.rotation.copy(ave.rotation);
        a.rotation.z=lados[i]*mezcla(-1.33,.69*sin(t*10),paso(.004,.15,entra));
      });
      pico.set(0,.132,.81).applyEuler(ave.rotation).add(ave.position);
      pico.y-=.28;
      pico.x-=.18;
      correo.visible=w>2.88&&w<13.23&&k>.02;
      correo.position.copy(pico).lerp(destino,paso(4.98,5.16,w));
      correo.rotation.set(-.14*recogen,.11-.08*recogen,.21*(1-paso(4.75,5.17,w)));
      correo.scale.setScalar(.032*max(.001,intervalo(w,2.89,3.54,12.52,13.22))*k);
    });
    c.oso('cartero',4.12,3.06,{guarda:true,alto:2.69,ry:-.82,pose:{cielo:.49,manos:[mano(TOMA.senala),null]}});
  },
};
