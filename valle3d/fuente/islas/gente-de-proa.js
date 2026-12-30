import {hacer,prenda,cabello,cinta,delantera,galon,botones,redondo,hebra,mechon,sobre,aro,disco,pieza,estrella,lados,pi,tau,sal,oro,cobre,azul,rojo,carbon,reposo,PELO,caraZ,SUELTO,CUERPO,CABEZA} from './costura-de-mar.js';

import { costadillo, dorso, nuca, lazada, patente } from './costuras.js';

function paja(m) {
  const pajita=['#c8812e','#ffdc73'];
  m.en({y:91.4,z:-2.1,rx:-.108,rz:-.028,sy:1.12},()=>{
    m.torno([[0,.2],[18,-1],[31,-1.6],[39,-2.12],[41,-.67],[39.7,.2],[32,.55],[25,1.2],[0,2]],pajita,{n:48,sz:.91});
    m.torno([[23,-.2],[25,1.4],[24.7,6],[23,10.2],[20,14],[14,17.3],[7,18.9],[0,19.5]],pajita,{n:44,sz:.94});
    for(const [r,y] of [[39.2,-.41],[37,.21],[34,.40],[30,.62],[26.6,1.14],[23.7,8.8],[22.5,11.1],[20.7,13.4],[18.2,15.3],[14,17.4],[9,18.6]]){
      aro(m,r,.48,'#efb747',{rx:pi/2,y,sy:r>25?.91:.94},44);
    }
    m.torno([[24.6,1.3],[25.8,1.6],[25.7,4.9],[25.1,7.6],[24,7.8]],['#ae1833','#ee3c40'],{sz:.94,n:44});
    // El lazo gira con la copa, por fuera de la cinta y por encima del ala.
    lazada(m,5.28,-24.58,'#a71c39','#e8454c');
    for(let i=0;i<36;i++){
      const a=tau*i/36;
      const pts=[[24.14,8.11],[23.45,10.0],[20.78,13.22],[19.9,14.06],[15.24,16.82],[11.8,17.96],[5.95,19.13]].map(([r,y],j)=>[r*Math.sin(a+.021*j),y,r*.94*Math.cos(a+.021*j)]);
      hebra(m,pts,.16,'#d28c2d',{n:4,tramos:7,tapas:false});
    }
    for(let i=0;i<32;i++){
      const a=tau*i/32;
      hebra(m,[[39*Math.sin(a),-.27,35.6*Math.cos(a)],[40.1*Math.sin(a+.016),-.7,36.5*Math.cos(a+.016)],[39.7*Math.sin(a+.03),-1.21,36*Math.cos(a+.03)]],.23,'#a96822',{n:4,tramos:3,tapas:false});
    }
  });
}
export function Lucho(m,sentado){
  // Al saludar desde la proa se ve el relieve de la almohadilla.
  const saluda=()=>m.sin(()=>redondo(m,'#f0a58c',0,2.5,5.37,3.95,3.08,1.32,{n:16}));
  hacer(m,{sentado,orejas:'no',ojos:'felices',boca:'abierta',pantalon:'#295bb1',brazos:lados.map(l=>reposo(l,rojo,{largo:.6,puno:'#a0182c',mano:[27*l,28,19],cierra:l<0?.8:.11,enPalma:l>0?saluda:null}))},()=>{
    prenda(m,rojo,16,{borde:'#8f2332'});
    delantera(m,.39,()=>48,()=>19,PELO,1.06);
    for(const l of lados){
      galon(m,[[8*l,23],[9.1*l,30],[8.2*l,38],[6*l,44],[5*l,47]],1.15,'#9d222f',1.15);
      galon(m,[[5*l,27.1],[0,32.6],[-5*l,38.8]],1.15,'#dd9177',1.62);
    }
    botones(m,-12,[26,33,40]);
    costadillo(m,'#9f2635',24);
    // El canesú describe la curva de la espalda y entra bajo el cuello.
    dorso(m,[[-13,39],[-7,37.6],[0,37],[7,37.6],[13,39]],.56,'#f28b61');
    for(const l of lados) galon(m,[[14*l,40.5],[11*l,44],[7*l,45.6]],1.53,'#b72238',1.41);
    cinta(m,15.8,4.4,'#db7725',2);cinta(m,18.6,4.6,'#ffc839',2.8);
    redondo(m,oro,17,20,19,4.6,4.6,3,{rz:.55});
    m.bloque(5.6,10,2.3,oro,{x:20,y:15,z:19,rz:.24,rx:-.38,r:1});
  },()=>{
    cabello(m,carbon,90,66);
    for(const [x,y,giro,r] of [[-18,82,-5,5.1],[-9,82.6,-2.9,5.6],[2,84.3,3.7,6.3],[11,83,4.5,5.7],[20,82,3.9,4.6]]){
      mechon(m,[[x*.61,95,12],[x-giro*.4,89,Math.max(13,caraZ(x,89)+1.5)],[x+giro,y,caraZ(x+giro,y)+1.65]],r,['#161322','#413041']);
    }
    nuca(m,['#191528','#34293a'],62,{r:5.93,curva:-.13});
    // El ala cae hacia la nuca. Las dos orejas quedan por debajo al girarse y saludar.
    for (const l of lados) {
      m.orejas[l < 0 ? 0 : 1] = [24.9 * l, 74.9, .3];
      m.hueso = l < 0 ? 15 : 16;
      m.en({x:30.35*l, y:79.15, z:.3, rz:-.68*l, ry:.12*l}, () => {
        m.esfera(8.72, PELO, {sz:.62,n:18});
        m.sin(() => m.esfera(5.71, '#ee9f88', {z:3.54,y:-.62,sz:.42,n:14}));
      });
    }
    m.hueso = CABEZA;
    paja(m);
    sobre(m,[[15.9,62.4],[19.3,62.8],[22.7,64.4],[24.2,66]],.45,'#6b3730',1.07);
    for (const [x,y] of [[18,62.7],[21.5,63.8]])sobre(m,[[x-.65,y+1.5],[x+.74,y-1.3]],.49,'#6b3326',1.15);
  },null,{rz:.033,rx:-.085});
}

export function Zeno(m,sentado){
  const musgo='#18583f',banda='#ae1c35';
  hacer(m,{sentado,ojos:'no',boca:'sonrisa',pantalon:musgo,brazos:[reposo(-1,musgo,{mano:[-25,24,20],puno:'#397853'}),reposo(1,musgo,{mano:[20,18.8,18.4],puno:'#397853'})]},()=>{
    prenda(m,musgo,13,{borde:'#0f392d'});
    for(const l of lados){
      galon(m,[[-12*l,46],[-5*l,37],[3*l,29],[10*l,23]],2.35,'#2a7950',1.03);
      galon(m,[[-9.96*l,46],[-3.2*l,38],[4.9*l,29],[11.4*l,23]],.44,'#e5c884',3.32);
    }
    costadillo(m,'#1d684f',21.8);
    dorso(m,[[-11,43],[-5,39.44],[0,38.55],[5,39.44],[11,43]],.61,'#448860',.84);
    cinta(m,17,8.5,banda,2.2);
    cinta(m,21,2.8,'#cf3545',3.1);
    redondo(m,'#ad1733',14,21,19.2,5.3,4.1,3.4);
    m.bloque(6.4,13,2.7,'#c12842',{x:16,y:15,z:20.2,rz:.27,r:1});
  },()=>{
    const c=['#33743b','#a9dc69'];
    cabello(m,'#549443',88,71);
    nuca(m,['#377535','#a6e15b'],69,{n:11,r:5.31,curva:-.04});
    for(let i=-3;i<=3;i++) {
      const a=i*.43,s=Math.sin(a),c=Math.cos(a);
      mechon(m,[[23*s,78,-21*c],[28*s,86,-25*c],[30*s,94+Math.abs(i),-26.4*c]],6.52,['#3f8d3b','#9eda55'],{ancho:.91,detalle:8});
    }
    for(const z of [-9,4,15]){
      const cant=z===15?6:7;
      for(let i=0;i<cant;i++){
        const u=2*i/(cant-1)-1,x=u*(z===15?18:20),altura=(z===15?94:100)+5*(1-u*u);
        mechon(m,[[x*.89,altura-14,z],[x,altura-7,z+2.6],[x*1.31+1.35,altura+3.4+2.5*Math.sin(i*3.6),z+1]],5.11,c,{ancho:.88,raiz:.9,detalle:10});
      }
    }
    for(let i=-2;i<=2;i++)mechon(m,[[i*7.3,94,15],[i*8,90,19],[i*8.4+1.2,85.2+Math.abs(i)*.8,caraZ(i*8.4+1.2,85.2+Math.abs(i)*.8)+1.3]],4.55,c);
    const x=-11.2,z=caraZ(x,73.2);
    redondo(m,'#24110f',x,73.2,z,4,5.15,1.97,{ry:-.37});
    redondo(m,'#fff8df',x-1,74.9,z+1.62,1.54,1.77,.68);
    sobre(m,[[8.7,84.6],[11.35,75.5],[12.1,69.9],[12.46,66.6]],.55,'#ad5a49',.96);
    sobre(m,[[6.9,72],[10.8,71.7],[15.52,73.8]],.92,carbon,.92);
    for(const l of lados)sobre(m,[[6.9*l,78.5],[11.4*l,80.5],[15.9*l,81.1]],.88,'#365d2e');
    // Cada pendiente acompaña el gesto de la oreja.
    m.hueso=16;
    for(let i=0;i<3;i++){
      const x=30.3+i*2.8,y=78.5+(i-1)**2*.64;
      m.cil(.53,.53,3.6,oro,{x,y:y+1.08,z:2.04,rx:pi/2,n:7});
      aro(m,1.06,.43,oro,{x,y,z:3.7},12);
      m.cil(.84,.84,6.7,'#d4861c',{x,y:y-4.1,z:3.7,n:9});
      redondo(m,oro,x,y-7.45,3.7,1.18,1.47,1.2,{n:10});
    }
  },()=>{
    const pal=['#efe2d1','#233650','#8a1932'];
    // Las tres guardas nacen del fajín. Sus empuñaduras se abren en abanico.
    // El tahalí pasa por detrás del codo y sujeta también la última funda.
    hebra(m,[[-22.3,20.4,-7.1],[-26.8,21,-10.5],[-25.8,21.5,-16.4],[-22,21.5,-19.2],[-14.6,21,-16.3]],1.98,'#63372b');
    for(let i=0;i<3;i++)m.en({x:-29+.74*i,y:20.62+2.69*i,z:-8.74-i*5.46,rz:1.354-.297*i,rx:.094},()=>{
      m.cil(1.92,1.88,10.2,'#272537',{y:-5.35,n:10});
      m.cil(2.01,2.01,1.35,oro,{y:-2.22,n:10});
      m.cil(3.3,3.3,1.55,oro,{y:.2,n:16});
      m.cil(1.73,1.73,14,pal[i],{y:7.8,n:10});
      m.cil(1.86,1.86,.72,oro,{y:2.24,n:10});
      for(const l of lados)for(let j=0;j<3;j++)m.bloque(1.36,1.36,.42,i===0?'#b32731':sal,{y:4+j*3.3,z:l*1.59,rz:.785,r:.18});
      m.cil(1.97,1.92,1.69,oro,{y:14.9,n:10});
      redondo(m,oro,0,15.56,0,1.85,.74,1.85,{n:10});
    });
  });
}

export function Marina(m,sentado){
  const naranja=['#c04b11','#ff9b36'],pelo='#ea6819',mar='#039bbf';
  hacer(m,{sentado,boca:'abierta',cejas:pelo,pestanas:true,pantalon:'#1b4776',brazos:[reposo(-1,sal,{largo:.39,puno:mar,agarra:{p:[-21,25,26],eje:[.22,1,.09]},dedos:[1,0,.4],palma:[.3,0,-1]}),reposo(1,sal,{largo:.36,puno:mar,mano:[22,19,20]})]},()=>{
    prenda(m,sal,16.2,{borde:azul});
    for(const y of [19,29,39])cinta(m,y,4.45,mar,.59);
    cinta(m,16.78,1.4,'#284c85',1.32);
    for(const l of lados) galon(m,[[l*11.9,45],[l*7.75,42],[l*2,39],[0,38.4]],.59,oro,2.8);
    redondo(m,oro,0,38.28,19.97,1.97,2.1,1,{n:12});
    redondo(m,'#26bed9',0,38.28,20.72,1.41,1.58,.84,{n:11});
  },()=>{
    cabello(m,pelo,88,48);
    nuca(m,['#bc4814','#ffa343'],58,{r:7.53,n:8,largo:23.5,curva:.087,flecha:2.6});
    for(const l of lados){
      for(let k=0;k<3;k++){
        const x=(22+3*k)*l,z=-12+9*k;
        mechon(m,[[x*.73,89,z],[x*1.01,75,z],[x*1.05,57,z-3],[x*1.21,42,z-3],[x*1.29,35-k*2,z],[x*.94,30-k*1.8,z+4]],7.35,naranja,{ancho:.93,punta:.25,detalle:12});
      }
    }
    for(let i=0;i<3;i++){
      const w=9+i*6;
      mechon(m,[[-8+i*2,97,9],[3+i*5,93,18-i],[w,86+i*1.2,caraZ(w,86+i)+1.35],[w+4,80+i*1.67,caraZ(w+4,80+i*1.67)+1]],5.7-i*.24,naranja);
    }
    mechon(m,[[-3.6,98,7],[-16,90,14],[-22,81,17],[-24,68,15.7]],6.2,naranja);
    m.bloque(9.6,3.2,2.8,'#1ab4df',{x:19.7,y:86.5,z:16.9,ry:.59,rz:.54,r:1.1});
    redondo(m,'#84ebf8',18.8,87.14,18.36,2.8,.45,.35,{rz:.48});
  },()=>{
    m.hueso=SUELTO;
    m.en({x:-21,y:25.2,z:26.7,rz:-.22,rx:.09},()=>{
      m.cil(3.3,3.85,24,['#c79556','#ffedc2'],{n:22});
      for(const y of [-10.5,-8.5,7.4,10.2])aro(m,y>0?3.7:3.34,.19,'#bf8235',{y,rx:pi/2});
      for(let k=0;k<3;k++)aro(m,3.55-1.04*k,.36,'#e8bd7e',{y:12.06,rx:pi/2});
    });
    m.hueso=CUERPO;
    m.en({x:15,y:22,z:18.2,rx:-.29,ry:.5},()=>{
      disco(m,5,2.1,cobre,{});disco(m,4.2,1.8,sal,{z:.7});aro(m,4.6,.62,oro,{z:1.43});
      estrella(m,4,3.4,.29,'#15405d',{z:1.77,rz:-.48});
      pieza(m,[[-.67,0],[0,3.1],[.65,0]],'#de453b',{z:2.46,rz:-.48},.33,.1);
      redondo(m,oro,0,0,2.86,.7,.7,.39);
    });
  });
}
export function Santi(m,sentado){
  const c=['#d38b2c','#fff09a'],traje='#192949';
  hacer(m,{sentado,ojos:'no',pantalon:traje,brazos:[reposo(-1,traje,{puno:'#354363'}),reposo(1,traje,{codo:[30,25,7],mano:[31,27.7,23.3],dedos:[.3,.12,1],palma:[0,1,-.15],cierra:.1,puno:sal})]},()=>{
    prenda(m,traje,12,{borde:'#283451'});
    costadillo(m,'#384765',17.5);
    dorso(m,[[0,47],[0,39],[0,30],[0,17]],.27,'#101529');
    dorso(m,[[-10.8,24],[-7,23.8],[0,23.7],[7,23.8],[10.8,24]],1.14,'#364365',.51);
    for(const l of lados){
      redondo(m,oro,10*l,24,-20.77,1.27,1.34,.89,{n:9});
      dorso(m,[[7*l,23.8],[8*l,20.9],[10*l,17.1]],.33,'#090f21',.39);
    }
    patente(m,0,25.45,-22.61,'#633b32',.49);
    delantera(m,.4,()=>48,a=>32+Math.abs(a)*32,'#ffcd55',.96);
    for(const l of lados){
      galon(m,[[12*l,44],[10*l,41],[6*l,37],[0,30]],1.7,'#304264');
      botones(m,8*l,[19,27,35]);
    }
    galon(m,[[0,45],[0,42],[0,37]],2.1,'#21192c',1.46);
  },()=>{
    cabello(m,'#f7c246',88.4,61);
    nuca(m,c,60.3,{n:8,curva:.27,r:6.2});
    const z=caraZ(11.2,73.2);
    redondo(m,'#24110f',11.2,73.2,z,4.17,5.25,2.04,{ry:.4,n:20});
    redondo(m,'#fff9ec',10,75.08,z+1.97,1.55,1.75,.72);
    redondo(m,'#ffe9dd',12.65,71.04,z+1.03,.78,.86,.45);
    mechon(m,[[3.2,96.3,12],[-8.5,91,20],[-20,85,19],[-24.4,80,15.8]],5.16,c,{ancho:.73});
    for(let i=0;i<4;i++){
      const dx=i*5,l=-24+dx,h=71-i*1.34;
      mechon(m,[[8-3*i,97.9,6],[-9+2*i,90,20],[-15+dx*.6,78,caraZ(-15+dx*.6,78)+4.45],[l,h,caraZ(l,h)+3.93]],6.67-i*.25,c,{ancho:.66});
    }
    mechon(m,[[1,96,11],[13,94,14.7],[22,84,14.8],[25,63,15]],6,c);
    mechon(m,[[4,95,6],[17,98,3],[24,93,8],[29,87,5]],4.5,c);
    mechon(m,[[12,92,2],[1,99,-1],[-15,100,-1],[-21,104,-1]],4.8,c);
    sobre(m,[[6,79],[10,80.8],[15.4,82.4],[14.3,85],[11.7,84.8],[12,83.4]],.73,'#4d311f');
    for(let k=-2;k<=2;k++)hebra(m,[[k*1.45,52.8,29.55],[k*1.72,51.2,27.56]],.44,'#58371e');
    mechon(m,[[-.08,51.4,27.4],[0,50.2,25],[0,48,23]],2.14,carbon);
  },()=>{
    m.hueso=SUELTO;
    m.en({x:33.24,y:34.3,z:26.45},()=>{
      m.torno([[0,-1],[10.7,-1.08],[13.6,-.16],[13.75,.46],[13,1],[0,.38]],['#667088','#e0dee3'],{n:34});
      m.torno([[10.6,.81],[10.96,2.01],[10,5.4],[7.2,8.7],[4.6,9.7],[0,10]],['#8796ad','#fcf7ea'],{n:34});
      aro(m,10.52,.4,'#cfd9ee',{rx:pi/2,y:2.64});
      redondo(m,oro,0,10.6,0,1.6,1.83,1.6);
      hebra(m,[[-7.06,5.5,6.87],[-5.7,7.1,6.3],[-3.6,8.71,5.91]],.38,'#ffffff');
      aro(m,12.8,.26,'#efb445',{rx:pi/2,y:.87});
    });
  });
}
