import * as T from 'three';
import { TOMA } from './gestos.js';
import { ovalo } from './obra-orilla.js';
import { mezcla, Modelo, paso } from './util.js';
import { cabo, fanal, paloDeOrilla } from './muelles.js';
import { orilla, visita, intervalo, mano, junta, pieza, entrega, punto, nubecita,
  lino, lados, roble, agua, rojo, azul, miel, metal, TAU } from './turno-orilla.js';

const { abs, cos, max, PI, sin }=Math;
const entre=1.33, mitad=3, orla=entre*(mitad+.5), Z=8.6, profundidad=.163;
const tabla=x=>.465+.19*cos(x*.31);
const peso=(x,centro)=>paso(1.19,.15,abs(x-centro));
const estira={en:[56,44,6],dedos:[.88,.13,.11],palma:[.05,-.91,.14],polo:[38,27,4]};

function barril(m) {
  // Duela abombada, aros forjados y dos tapas. El tablero une dos duelas sin atravesar el aro.
  m.en({rx:PI/2},()=>{
    m.torno([[0,-1.14],[.518,-1.14],[.55,-1.08],[.593,-.72],[.631,0],[.593,.72],[.55,1.08],[.518,1.14],[0,1.14]],['#773b20','#e6a066'], {n:18});
    for(const l of lados) {
      m.cil(.518,.518,.045,'#ba7141',{y:1.146*l,n:18});
      m.cil(.11,.11,.059,roble,{x:.19,y:1.153*l,z:.084,n:9});
      for(const h of [.56,1.017])m.cil(.656-h*.059,.656-h*.059,.111,azul,{y:l*h,n:18});
      m.pon(new T.TorusGeometry(.462,.03,6,20),miel,{y:1.173*l,rx:PI/2});
    }
    for(let i=0;i<14;i++) {
      const a=i*TAU/14;
      m.tubo([-1.1,-.78,0,.78,1.1].map(b=>[(.639-.071*b*b)*cos(a),b,(.639-.071*b*b)*sin(a)]),.014,roble,{n:4,tramos:7});
    }
  });
  for(const j of [-1,0,1]){
    m.bloque(.425,.159,1.77,j?['#be8059','#f1bc7c']:['#ac673d','#e4a264'],{x:j*.436,y:.68,r:.029});
    for(const l of lados)m.cil(.041,.041,.029,metal,{x:j*.436,y:.756,z:l*.76,n:7});
  }
}
export const barriles={
  ...orilla, campo:-8.9, senda:()=>Z, vista:[0,5.16], ramal:undefined, arbol:[-7,3.8],
  estorba:[[0,7.8,5.93],[0,1.2,5.4],[0,-4.4,5],[0,-9.6,5],[0,12,5.78]],
  // (901) El canal se cierra hacia el prado y se abre al lago. Antes terminaba en punta, como un charco suelto.
  suelo:(x,z,y)=>mezcla(y,-1.69,paso(5.62,4.34,abs(x)+.026*max(0,z-8.5)**2+.028*max(0,4-z))),
  sinCama:x=>abs(x)<orla-.01, sinBrasa:x=>abs(x)<orla-.01,
  piso:(x,y)=>mezcla(y,tabla(x)-profundidad,paso(orla+.68,orla-.14,abs(x))),
  // El equilibrio depende de lo andado, aun cuando se llega, se vuelve o se para en un barril.
  alPaso(x,mira,tu) {
    const k=paso(orla+1.23,orla-.06,abs(x));
    const l=tu.anterior!==undefined&&abs(x-tu.anterior)<.55?Math.sign(x-tu.anterior):0;
    if(l)tu.sentido=l;
    tu.anterior=x;
    const ry=mezcla((tu.sentido||1)*PI/2,.21,mira);
    return { k,vara:1-paso(orla+1.9,orla+.6,abs(x)),ry,
      pose:{manos:[mano(estira,k),mano(estira,k)],mece:.49*k*sin(PI*x/entre),baja:.39*k*(1-mira)} };
  },
  haz(c) {
    const {m,v}=c;
    const molde=new Modelo();barril(molde);
    const piezas=c.extra(new T.InstancedMesh(molde.geometria(),c.obra,mitad*2+1)),eje=new T.Matrix4();
    piezas.name='Siete barriles que ceden con cada pisada';
    piezas.frustumCulled=false;piezas.castShadow=piezas.receiveShadow=true;
    let previo=NaN;
    c.vive(()=>{
      const lx=c.tu.lx??-27;
      if(previo===lx)return;
      previo=lx;
      for(let i=-mitad;i<=mitad;i++){
        const x=i*entre,b=peso(lx,x);
        eje.makeRotationZ(.059*b*(lx-x)).setPosition(x,tabla(lx)*b+tabla(x)*(1-b)-.765-profundidad*b,Z);
        piezas.setMatrixAt(i+mitad,eje);
      }
      piezas.instanceMatrix.needsUpdate=true;
    });
    for(const s of lados){
      for(const j of lados){
        const x=(orla+.59)*s,z=Z+1.44*j;
        paloDeOrilla(m,x,-1.67,z,3.12,.171);
        if(j<0){fanal(m,v,x,1.93,z,1);c.hal(x,1.9,z,1.58);}
      }
      cabo(m,[-orla-.59,1.24,Z+s*1.32],[orla+.59,1.24,Z+s*1.32],1.1,.061);
      for(const h of [0,1,2]) {
        const x=s*(orla+1.35+h*.53),z=Z-4.86+h*.36;
        m.esfera(1,['#ae7765','#edc9a7'],{x,y:c.y(x,z)+.21,z,sx:.71,sy:.56,sz:.83,n:8});
      }
    }
    c.oso('osezno',-7.2,6.05,{alto:2.04,guarda:true,ry:.79,pose:{manos:[mano(estira),mano(estira)]}});
  },
};

const palma={en:[21,41,36],dedos:[.2,.18,.92],palma:[-.06,.94,-.11],polo:[36,24,5]};
const levanta={...palma,en:[24,58,32]};
const sale=[1.13,1.85,2.23];
export const pozonubes={
  ...orilla,va:[.25,2.64,-.76,3.33],dura:18.6,
  suelo:(x,z,y)=>mezcla(y,.56,ovalo(x,z,0,1.43,6.8,5.54,.77,1)),
  gesto(w,c,de=[0,8.7]){
    const q=visita(w,de,[-.76,3.33],.58,15.37);
    q.gorra=intervalo(w,2.56,3.54,12.15,13.27);
    const sube=intervalo(w,6.29,7.93,9.32,10.87);
    q.pose.manos=[mano(TOMA.senala,intervalo(w,8.8,9.71,11.58,12.38)),junta(palma,levanta,sube,q.gorra)];
    q.pose.cielo=.73*intervalo(w,7,9.31,12.9,14.35);
    q.pose.gira=.29*sin(.66*w)*q.gorra;
    return q;
  },
  haz(c) {
    const {m,v}=c;
    const [x,,z]=sale;
    for(let j=0;j<3;j++)for(let i=0;i<16;i++) {
      const a=(i+j*.49)*TAU/16;
      m.bloque(.515,.39,.51,['#b66a53','#e7987e','#eec69f'][(i+j)%3],{x:x+1.33*sin(a),y:.72+j*.39,z:z+1.33*cos(a),ry:a,r:.047});
    }
    for(const [y,color] of [[.59,azul],[1.72,agua],[1.91,miel]]) m.pon(new T.TorusGeometry(1.32,.148,7,34),color,{x,y,z,rx:PI/2});
    v.cil(1.12,1.12,.09,'#b5edf1',{x,y:1.48,z,n:26});c.hal(x,1.75,z,2.72);
    for(const l of lados){
      const a=x+l*1.69,b=z-.48;
      paloDeOrilla(m,a,.29,b,4.71,.18);
      m.cil(.21,.21,.33,lino,{x:a,y:4.23,z:b,n:11});
      fanal(m,v,a,5.47,b,1);c.hal(a,5.42,b,1.35);
    }
    m.cil(.141,.141,4.14,roble,{x,y:4.87,z:z-.48,n:10,rz:PI/2});
    m.cil(.35,.35,.84,lino,{x:x+.65,y:4.87,z:z-.48,n:14,rz:PI/2});
    m.cil(.032,.032,2.04,lino,{x:x+.92,y:3.86,z:z-.14,n:7});
    m.torno([[0,0],[.32,0],[.41,.71],[.35,.71],[.27,.1],[0,.1]],agua,{x:x+.92,y:2.34,z:z-.14,n:14});
    m.pon(new T.TorusGeometry(.373,.039,5,16),miel,{x:x+.92,y:3.08,z:z-.14});
    // (905) Era la única parada sin nadie: quien vende los globos mira cómo suben las nubes.
    c.oso('globero',4.4,3.95,{alto:2.6,guarda:true,ry:-.8,t:1.9,pose:{cielo:.34,saluda:1,brazo:-1}});
    const gorra=entrega(c,'Gorra con visera',1,palma,b=>{
      b.torno([[0,.52],[7,.9],[12,4],[15,9],[15,12],[13.4,12],[13.4,9],[10.1,5.63],[6.8,2.96],[0,2.39]],rojo,{n:20,sz:.93});
      b.esfera(1,azul,{y:11.5,z:13,sx:10,sy:.96,sz:7.74,n:12});
      b.pon(new T.TorusGeometry(14.8,1.26,6,22),miel,{y:11.44,rx:PI/2,sy:.93});
    });
    const nube=pieza(c,'Nube que cabe en la gorra',b=>nubecita(b,0,0,0,.87));
    const inicio=new T.Vector3(...sale),rumbo=new T.Vector3(3.96,7.76,.56);
    const fondo=Array.from({length:3},(_,i)=>pieza(c,'Bocanada del pozo '+i,b=>nubecita(b,0,0,0,.59+.093*i)));
    c.vive(t=>{
      const g=c.tu.g,k=(g?.gorra??0)*(c.tu.k||0),w=c.tu.w??0;
      gorra.visible=k>.01;gorra.scale.setScalar(max(.001,k));
      const va=paso(3.6,5.94,w),vuela=paso(8.67,12.48,w);
      nube.visible=va>0&&vuela<1&&k>.01;
      if(nube.visible){
        const mano=punto(c,gorra,[0,9.4,0]);
        nube.position.copy(inicio).lerp(mano,va).lerp(rumbo,vuela);
        nube.position.y+=sin(PI*va)*1.26+.46*sin(vuela*PI);
        nube.scale.setScalar(max(.001,k*intervalo(w,3.61,4.35,11.59,12.48)));
      }
      fondo.forEach((o,i)=>{
        const u=(t/7.62+i*.333)%1;
        const j=paso(.04,.13,u)*(1-paso(.84,1,u));
        o.position.set(x+.19*sin(u*14)+u*(1.9+.15*i),1.71+u*5.37,z+u*(1.55-.35*i));
        o.scale.setScalar(max(.001,j*(1-.48*k)));
      });
    });
    for(let i=0;i<7;i++){
      const a=i*TAU/7,x=-3.94+.82*sin(a),z=-.38+.81*cos(a);
      m.pon(new T.IcosahedronGeometry(.54,0),['#c27762','#ffdaa6'],{x,y:c.y(x,z),z,sy:.72,rz:i});
      m.cil(.17,.06,.74,agua,{x,y:c.y(x,z)+.42,z,n:6});
      v.cil(.09,.012,.33,'#cbfaf6',{x,y:c.y(x,z)+.84,z,n:6});
    }
  },
};
