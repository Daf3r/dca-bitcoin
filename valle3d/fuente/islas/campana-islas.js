import * as T from 'three';
import { TOMA } from './gestos.js';
import { ovalo } from './obra-orilla.js';
import { mezcla } from './util.js';
import { terron, cristales } from './orilla-lago.js';
import { fanal } from './muelles.js';
import { orilla, visita, intervalo, mano, junta, pieza, entrega, punto, cordel,
  sal, lino, palos, lados, roble, agua, rojo, azul, miel, metal, hierba, TAU } from './turno-orilla.js';

const { sin, cos, min, max, PI }=Math;
const jala={ en:[19,28,32], dedos:[.01,.51,.89], palma:[-.79,.13,-.44], polo:[42,24,4] };
const bellZ=.45;
function ruinas(m,v) {
  // Dovelas con cuñas, junta de cal y desgaste en los dos arranques del arco.
  for(const l of lados){
    const x=l*3.83;
    for(let i=0;i<8;i++){
      const y=.82+i*.86;
      m.bloque(1.53+i%2*.12,.835,1.83,i%3?['#af694d','#e5b887']:['#975e57','#e3ac8f'],{x,y:y+.42,z:bellZ,r:.083});
      if(i%3===0)m.bloque(1.79,.15,1.91,l>0?agua:azul,{x,y,z:bellZ,r:.039});
    }
    m.bloque(2.37,.51,2.43,roble,{x,y:7.68,z:bellZ,r:.073});
    m.bloque(2.16,.21,2.33,miel,{x,y:7.94,z:bellZ,r:.064});
    for(let j=0;j<3;j++){
      const a=l*(6.08+1.57*j), z=bellZ-.76*j;
      for(let i=0;i<6-j*2;i++)m.bloque(1.56,.71,1.34,['#995946','#dc9a6c'],{x:a,y:.88+i*.7,z,ry:i*.014*l,r:.06});
      m.esfera(1,['#337c57','#86c16c'],{x:a,y:.69+(6-j*2)*.7,z,sx:.98,sy:.213,sz:.76,n:9});
    }
    fanal(m,v,x,5.43,bellZ+1.21,1.47);
    m.tubo([[x,6.37,bellZ+.88],[x,6.37,bellZ+1.25],[x,5.96,bellZ+1.25]],.059,metal,{n:6,tramos:6});
  }
  for(let i=0;i<17;i++){
    const a=(i+.5)*PI/17;
    const r=3.86;
    m.bloque(i===8?2.03:1.52,.718,1.84,i%2?['#ba7c63','#f3c590']:['#ad5a4a','#de9579'],{x:cos(a)*r,y:8+sin(a)*r,z:bellZ,rz:a,r:.068});
    m.esfera(.15,i%2?miel:agua,{x:cos(a)*r,y:8+sin(a)*r,z:bellZ+.88,n:9});
  }
  m.tubo(Array.from({length:26},(_,i)=>[cos(i*PI/25)*3.17,7.95+sin(i*PI/25)*3.17,bellZ+.9]),.119,roble,{n:7,tramos:28});
  m.bloque(8.56,.64,1.19,palos,{y:8.64,z:bellZ,r:.12});
  for(const x of [-2.66,2.66])m.bloque(.24,.71,1.32,miel,{x,y:8.64,z:bellZ,r:.073});
  m.pon(new T.TorusGeometry(.62,.175,8,21),metal,{y:7.98,z:bellZ,ry:PI/2});
}
function enredadera(c) {
  const lista=[];
  const n=62;
  for(let i=0;i<=n;i++) {
    const u=i/n,a=max(0,(u-.61)/.39)*1.87;
    const x=-3.79*cos(a)+.78*sin(u*TAU*3.6),z=bellZ+1.35+.22*cos(u*TAU*3.6);
    lista.push([x,.72+7.34*min(1,u/.61)+4.12*sin(a),z]);
  }
  const o=pieza(c,'Guía de la enredadera',m=>{
    m.tubo(lista,.097,hierba,{n:6,tramos:n});
    lista.forEach(([x,y,z],i)=>{
      const s=i%2?1:-1;
      m.esfera(1,i%3?['#23644b','#72b954']:['#4c8d46','#c2d459'],{x:x+.19*s,y,z,rz:.37*s,sx:.39,sy:.181,sz:.22,n:8});
      if(i%5===2){
        for(let j=0;j<5;j++)m.esfera(.108,s>0?sal:rojo,{x:x+.156*sin(TAU*j/5),y:y+.156*cos(TAU*j/5),z:z+.166,n:7});
        m.esfera(.113,miel,{x,y,z:z+.247,n:8});
      }
    });
  });
  // La guía está enraizada junto a las piedras y sube en espiral hasta la clave.
  const p=o.geometry.attributes.position,base=p.array.slice();
  let era=-1;
  c.vive(()=>{
    const u=(c.tu.k||0)*intervalo(c.tu.w??0,4.7,9.52,16,20.3);
    if(u===era)return;
    era=u;
    const tope=4.82+u*8.68;
    const j=lista.findIndex(q=>q[1]>=tope);
    const a=lista[j>0?j-1:n],b=lista[j>0?j:n];
    const f=j>0?(tope-a[1])/(b[1]-a[1]):0;
    const x=mezcla(a[0],b[0],f),z=mezcla(a[2],b[2],f);
    for(let i=0;i<p.count;i++){
      if(base[3*i+1]<=tope){p.setXYZ(i,base[3*i],base[3*i+1],base[3*i+2]);continue;}
      // Los tramos que aún no afloran se recogen en la punta de la guía.
      p.setXYZ(i,x,tope,z);
    }
    p.needsUpdate=true;
  });
}
function islitas(c) {
  const {m,v}=c;
  const faros=[];
  for(const [i,[x,y,z]] of [[-11.23,4.64,-5.71],[-7.65,8.96,-7.9],[7.12,10.27,-8.29],[11.86,5.61,-5.22]].entries()){
    terron(m,{x,y,z,rx:2.14,rz:1.68,sube:.14,n:18,s:i+1,perfil:[[-.72,.83],[-1.43,.46],[-1.92,.11]]});
    cristales(v,x+.41,y-1.51,z+.26,.59,4+i,4);
    m.cil(.16,.19,1.62,palos,{x,y:y+.79,z,n:9});
    m.cil(.37,.44,.19,azul,{x,y:y+1.7,z,n:9}).cil(.49,.061,.47,rojo,{x,y:y+2.83,z,n:10});
    m.cil(.28,.28,.84,'#404254',{x,y:y+2.18,z,n:10});
    const luz=pieza(c,'Faro de respuesta '+(i+1),b=>{
      b.cil(.32,.32,.85,'#ffedac',{n:10});
      for(let j=0;j<8;j++)b.esfera(1,j%2?miel:sal,{x:cos(j*TAU/8)*.83,y:sin(j*TAU/8)*.83,sx:.31,sy:.069,sz:.081,rz:j*TAU/8,n:7});
    },true);
    luz.position.set(x,y+2.18,z);
    faros.push(luz);
  }
  c.vive(()=>{
    const w=c.tu.w??0,k=c.tu.k||0;
    faros.forEach((o,i)=>{
      const f=intervalo(w,6.25+i*1.23,6.72+i*1.23,17.03+i*.24,17.67+i*.24)*k;
      o.visible=f>.002;
      o.scale.setScalar(max(.001,f));
    });
  });
}
export const campanaislas={
  ...orilla,va:[.25,3.24,-1.23,2.72],dura:23.5, vista:[0,9.4], ramal:[-1.23,3.35,.84],
  arbol:[-13.48,3.17],faroles:[[-7.85,5.14],[8.19,5.38]],
  estorba:[[0,.2,6.73],[-7.62,-.73,3.99],[7.62,-.73,3.99],[-11.81,-4.6,3.16],[11.81,-4.77,3.16]],
  suelo:(x,z,y)=>mezcla(y,.73,ovalo(x,z,0,-1.16,13.18,7.93,.81,1)),
  gesto(w,c,de=[0,8.7]){
    const q=visita(w,de,[-1.23,2.72],.46,19.75,3.24),k=intervalo(w,3.22,4.61,7.49,8.34);
    q.tira=intervalo(w,4.72,5.45,5.77,6.23);q.amarra=k;
    q.pose.manos=[mano(TOMA.junta,k),junta(TOMA.hilo,jala,q.tira,k)];
    q.pose.gira=.65*intervalo(w,7.91,9.28,14.88,16.47)-.36*k;
    q.pose.baja=.72*q.tira;
    q.pose.cielo=.66*intervalo(w,5.96,7.39,15.52,17.32);
    q.pose.saluda=intervalo(w,11.96,12.68,15.39,16);q.pose.brazo=-1;
    return q;
  },
  haz(c){
    ruinas(c.m,c.v);enredadera(c);islitas(c);
    const campana=pieza(c,'Campana y yugo',b=>{
      b.torno([[0,0],[.65,-.11],[1.16,-.56],[1.34,-1.26],[1.48,-2.04],[1.91,-2.47],[2.06,-2.77],[1.81,-2.78],[1.49,-2.52],[1.13,-.99],[0,-.46]],['#8c491e','#ffd982'],{n:32});
      for(const [y,r] of [[-.84,1.28],[-1.89,1.49],[-2.6,2.02]])b.pon(new T.TorusGeometry(r,.08,7,26),miel,{y,rx:PI/2});
      for(let i=0;i<10;i++){
        const a=TAU*i/10;
        b.pon(new T.OctahedronGeometry(.29),agua,{x:1.44*sin(a),y:-1.46,z:1.44*cos(a),sx:.72,sz:.46,ry:a});
      }
    });
    const badajo=pieza(c,'Badajo',b=>b.cil(.078,.094,2.63,roble,{y:-1.54,n:9}).esfera(.33,metal,{y:-3.04,n:14}));
    const soga=cordel(c,'Cabo de la campana',.057,lino,19);
    const nudo=entrega(c,'Tirador',1,TOMA.hilo,b=>b.pon(new T.TorusGeometry(6.3,1.43,6,18),lino,{ry:-.31}));
    const final=new T.Vector3(.67,1.34,2.48), giro=new T.Vector3();
    for(const o of [campana,badajo])o.position.set(0,7.69,bellZ);
    c.hal(-3.83,5.39,bellZ+1.21,2.29);c.hal(3.83,5.39,bellZ+1.21,2.29);
    c.vive(()=>{
      const g=c.tu.g,k=c.tu.k||0,w=c.tu.w??0,u=max(0,w-5.2);
      const a=sin(4.86*u)*Math.exp(-.54*u)*.46;
      campana.rotation.z=k*a;badajo.rotation.z=k*(-a*.49+.08*g.tira);
      nudo.visible=g.amarra*k>.01;nudo.scale.setScalar(max(.01,g.amarra*k));
      giro.set(0,-3.23,0).applyEuler(badajo.rotation).add(badajo.position);
      const p=nudo.visible?punto(c,nudo,[0,4.81,0]).lerp(final,1-g.amarra*k):final;
      soga(giro,p,.19*(1-g.tira*k));
    });
    c.oso('abuela',4.57,3.73,{guarda:true,alto:2.64,ry:-.66,pose:{cielo:.43,manos:[mano(TOMA.calienta),mano(TOMA.calienta)]}});
  },
};
