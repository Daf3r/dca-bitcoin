// Tobi conserva el paso de la tripulación. Las pezuñas obedecen a la muñeca
// y a los pies de siempre. Solo las orejas se pliegan, las astas van con el gorro.
import { CABEZA, CUERPO, PELO, azul, caraZ, disco, enRopa, galon, hacer, hebra, lados, mechon, oro, pi, prenda, redondo, reposo, sal, tau, trazo } from './costura-de-mar.js';
import * as T from 'three';

const piel = '#dca36b', pelo = ['#e6b577', '#be7546'], casco = '#563328', cacao = '#331c19', rosa = '#f05b7d';
const crema = '#fff1c3', miel = '#ffbe30', naranja = '#e66c30';
const OJOS = 7, OREJA_I = 15, OREJA_D = 16;
const acero = ['#68819b', '#e7f5ff'];

function asta(m, l) {
  m.en({ sx: l }, () => {
    const rama = (pts, r, k) => {
      hebra(m, pts, u => r * (1 - k * u), ['#563020', '#925033'], { n: 10, tramos: 9 });
      m.esfera(r * (1 - k), '#88482f', { x: pts.at(-1)[0], y: pts.at(-1)[1], z: pts.at(-1)[2], n: 9 });
    };
    rama([[28.6,87,0],[36,87,0],[43,90,-.7],[46,96,-1.3],[46.5,104,-1.7]],4.1,.38);
    rama([[40.2,88,0],[39.6,93,.6],[39.2,99,.8]],3.25,.31);
    rama([[44,92.5,-1],[49,94,-.5],[52.3,97.9,.2]],3.1,.31);
    if (l < 0) m.en({ x: 35.7, y: 86.82, z: .15, rz: -1.4 }, () => {
      m.cil(4.5,4.5,4.7,acero,{n:16});
      for (const x of [-1.25,1.25]) redondo(m,'#44576c',x,0,4.22,.67,.62,.55,{n:7});
    });
  });
}

function gorro(m) {
  // La copa envuelve la nuca. Detrás de la visera queda el ala de fieltro.
  m.torno([[25,77],[31.3,77],[33.6,79.8],[34.8,86],[34.35,95],[31.6,103],[26.6,108.6],[18.5,112.7],[9,114.7],[0,115.25]],
    ['#117cb5','#5edbf1'],{sz:.945,n:40});
  for (const l of lados) asta(m,l);
  for (let i=0; i<16; i++) {
    const a=tau*(i+.5)/16;
    if(Math.cos(a)>.91)continue;
    redondo(m,sal,34.66*Math.sin(a),92.1,32.78*Math.cos(a),2.4,2.57,.81,{ry:a,n:10});
  }
  // Bordado y cruz comparten la inclinación de la frente.
  m.en({ y: 98.83, z: 29.68, rx: -.33 }, () => {
    disco(m,12.1,3.5,'#b63361',{});
    disco(m,11.7,1.3,rosa,{z:1.81});
    m.sin(() => {
      for (let j=0;j<22;j++) {
        const a = j*tau/22;
        m.bloque(.58,1.84,.47,'#ffb3af',{x:10.76*Math.cos(a),y:10.76*Math.sin(a),z:2.47,rz:a});
      }
      for (const l of lados) m.bloque(4.3,17.6,1.09,'#fffdf7',{rz:l*pi/4,z:2.84,r:.52});
    });
  });
  m.en({ y: 83.9, z: 21.6, rx: -.054 }, () => {
    redondo(m,'#c33261',0,-1.18,-.6,30.8,3.37,18.4,{n:28});
    redondo(m,rosa,0,.21,.4,31.2,3.71,18.4,{n:32});
    hebra(m,[[-29,-.5,6.2],[-23,-1.25,12.47],[-13,-1.31,16.8],[0,-1.34,18],[13,-1.31,16.8],[23,-1.25,12.47],[29,-.5,6.2]],.4,'#ff9aab');
  });
  for(const l of lados){
    m.en({x:28.8*l, y:70, z:3.4,rz:.02*l,ry:l*.28},()=>{
      redondo(m,['#0f80bc','#3cbbe1'],0,0,0,6.74,12.34,11.8);
      redondo(m,'#268cc1',.85*l,-8.37,0,5.8,5.55,8.27);
      redondo(m,rosa,5.6*l,-6.7,.4,1.18,2.55,2.64);
    });
    // Orejas de reno, alargadas y finas. Reciben el mismo gesto al oír el timbre.
    const raiz=[30*l,77.65,5.9];
    m.orejas[l<0?0:1]=raiz;
    m.hueso=l<0?OREJA_I:OREJA_D;
    const curva=[[30*l,77.65,5.9],[36*l,77.3,7.8],[41*l,79.45,8.5],[46*l,81.87,8.9]];
    mechon(m,curva,4.7,pelo,{ancho:.66,raiz:.6});
    m.sin(()=>mechon(m,curva.map(([x,y,z])=>[x,y,z+1.94]),2.92,'#97523d',{ancho:.48,raiz:.35}));
    m.hueso=CABEZA;
  }
}

function cara(m) {
  for (const l of lados) {
    const x=l*12.55, y=71.75;
    m.hueso=OJOS;
    m.sin(()=>{
      // Al cerrar los ojos el párpado sustituye a la pupila al girar el hueso.
      hebra(m,[[-4,.7],[-2,-1.2],[0,-1.65],[2,-1.2],[4,.7]].map(([u,v])=>[x+u,146.4-y-v,40-caraZ(x+u,y+v)-.63]),.89,cacao);
      m.en({x,y,z:caraZ(x,y)-.23,ry:l*.423},()=>{
        redondo(m,cacao,0,0,0,6.18,6.55,2.04,{n:20});
        redondo(m,'#fffdf8',0,-.14,.45,5.63,5.83,1.9,{n:20});
        redondo(m,'#201116',-.15*l,-.13,1.77,4.25,4.73,1.59,{n:16});
        redondo(m,'#fffefe',-1.54,1.7,3.06,1.04,1.19,.41,{n:10});
      });
    });
    m.hueso=CABEZA;
    m.sin(()=>{
      trazo(m,[[10.9*l,79.8],[14.2*l,80.8],[17.9*l,80]],.66,caraZ,.5,'#633727');
      for(let k=0;k<3;k++){
        const d=l*(17.7+2.2*k);
        trazo(m,[[d-.54,61.2],[d+.54,63]],.52,caraZ,.56,'#d76a54');
      }
    });
  }
  redondo(m,['#ffe5ab','#e9ae6e'],0,59.84,21.37,13.4,10.32,9.94,{n:26});
  const boca=(x,y)=>21.37+9.94*Math.sqrt(Math.max(0,1-(x/13.4)**2-((y-59.84)/10.32)**2));
  m.sin(()=>{
    redondo(m,['#0852a1','#1594ce'],0,66.28,29.37,5.34,3.75,3.36,{n:19});
    redondo(m,'#8be3ff',-1.52,67.75,32.26,1.28,.7,.45,{n:9});
    trazo(m,[[0,63.4],[0,61.6],[0,60.1]],.73,boca,.56,cacao);
    redondo(m,'#64202b',0,57.31,30.04,4.64,4.93,1.94,{rx:.17,n:19});
    redondo(m,'#f78383',0,55.28,31.14,3.34,2.39,.86,{rx:.37,n:14});
    for(const l of lados)trazo(m,[[0,61.1],[2.9*l,59.67],[6.52*l,60.3],[7.71*l,62.4]],.9,boca,1,cacao);
  });
}

function mano(m) {
  m.torno([[0,-2.1],[4.4,-1.4],[5.6,1],[6.2,4.3],[5.3,6.1],[0,6.2]],casco,{sz:.84,n:12});
  for(const l of lados)redondo(m,casco,l*3.18,6,0,3.05,3.86,4.69,{rz:-l*.13,n:12});
}

function patas(m, sentado) {
  for(const l of lados){
    const x=9.6*l;
    m.hueso=l<0?5:6;
    if(sentado)hebra(m,[[11*l,13,4],[16.5*l,10,12],[19*l,9,18]],u=>8.4-2.8*u,naranja,{n:14});
    else{
      m.cil(4.9,4.8,12,piel,{x,y:11.8,n:14});
      m.cil(6.4,6.98,9,naranja,{x,y:18.72,n:14});
      m.cil(7.21,7.32,2.35,'#ff9950',{x,y:14.82,n:14});
    }
    m.hueso=l<0?13:14;
    m.en(sentado?{x:19*l,y:9,z:18,rx:-1.45}:{x},()=>{
      m.torno([[0,0],[5.7,0],[6.6,2.2],[6.25,5.7],[4.9,8.3],[0,8.5]],casco,{n:14});
      for(const k of lados)redondo(m,casco,k*3.32,3.67,5.7,3.18,3.67,6.13,{n:12,ry:k*.12});
    });
  }
}

// El torso es corto. Sube la cintura, el fondillo conserva su apoyo.
// El hombro y la muñeca mantienen su sitio para sujetar las dos sogas.
function uniforme(m) {
  const y=m.sentado?-9:0;
  const ajuste=new T.Matrix4().makeScale(.835,.825,.8).setPosition(0,.175*(y+49),0);
  for(const g of m.partes)if(g.attributes.hueso.getX(0)%100===CUERPO)g.applyMatrix4(ajuste);
  m.torno([[0,7.74],[8.1,7.84],[13.64,10.17],[16.83,14.5],[18.42,18.5],[19,24.4],[16.2,27.6],[0,29]],naranja,{sz:.79,n:22});
  m.en({sx:.835,sy:.825,sz:.8,y:8.575},()=>camiseta(m));
}

function camiseta(m) {
  prenda(m,crema,18,{borde:miel});
  // Rayas alrededor de la camiseta, también a la espalda bajo la mochila.
  for (let k=0;k<12;k++){
    const pts=[],ix=[];
    for(let i=0;i<=3;i++) for(let j=0;j<=9;j++){
      pts.push(...enRopa(k*tau/12+(i-1.5)*.08,19.25+j*3.14,.62));
      const a=i*10+j;
      if(i&&j)ix.push(a-11,a-1,a-10,a-10,a-1,a);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    g.setIndex(ix);g.computeVertexNormals();m.pon(g,miel);
  }
  m.bloque(30,23,11,'#145291',{y:29.5,z:-20.3,r:4.5});
  m.bloque(29,9.6,12,'#307dc3',{y:36,z:-21.1,r:3.1});
  m.bloque(5,5,1.86,oro,{y:31.5,z:-27.17,r:.85});
  redondo(m,'#8c4a30',0,31.08,-28.03,1.02,.86,.49,{n:7});
  // La hebilla de cada tirante tiene una continuación por detrás del hombro.
  for(const l of lados){
    hebra(m,[[11*l,47.95,7],[11*l,48.1,-7],[12.6*l,43,-12],[12*l,36,-20]],1.83,azul,{n:6});
  }
  // Bolsillo de primeros auxilios con una cruz cosida sobre el faldón.
  redondo(m,crema,0,36.42,-27.28,4.31,3.84,1.09,{n:13});
  for(const l of lados)m.bloque(1.7,5.94,.6,rosa,{y:36.42,z:-28.32,rz:l*pi/4,r:.22});
  for(const l of lados){
    galon(m,[[15*l,20],[15*l,32],[13*l,42],[11*l,48]],2.15,azul,1.49);
    m.bloque(4.9,4.39,1.7,oro,{x:13.9*l,y:37,z:17.7,r:.61,ry:l*.52});
  }
}

export function Tobi(m,sentado) {
  const antes=m.tinte, de=m.deOso;
  // Al cambiar el tono del pelaje, la piel sigue siendo solo luz. El gorro y
  // la camiseta conservan la selección de tejidos del modelo de la familia.
  if (de) m.deOso=(c,...args) => c===piel||c===pelo[0]||c==='#ffe5ab'||c==='#97523d'
    ? [255,0] : de(c,...args);
  m.tinte=c=>c===PELO?pelo:antes?antes(c):c;
  try {
    const brazos=lados.map(l=>reposo(l,miel,{largo:.38,grueso:.82,puno:sal,guante:piel,mano:[17*l,29,20],codo:[23*l,32,7],hierro:mano}));
    hacer(m,{sentado,careta:true,sinMechones:true,ojos:'no',orejas:'no',patas:()=>patas(m,sentado),brazos},
      uniforme,()=>{cara(m);gorro(m);});
    m.pisada='pata';
  } finally { m.tinte=antes; m.deOso=de; }
}
