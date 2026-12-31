import * as T from 'three';
import {hacer,prenda,cabello,cinta,delantera,galon,redondo,hebra,mechon,sobre,aro,disco,pieza,estrella,flor,lados,pi,tau,sal,oro,azul,tinta,rojo,madera,carbon,reposo,PELO,enTorso,SUELTO} from './costura-de-mar.js';
import { costadillo, dorso, nuca, trabilla } from './costuras.js';

const ola=['#1488a8','#66edf2'];
// Cada pétalo nace en el paño y toma su inclinación. Una única placa
// plana se hundía en mitad de la espalda y asomaba por el hombro.
function bordaFlor(m, x, y, r, amarillo, centro) {
  const tela = enTorso(.31);
  const petalo = (u,v,a,c,k) => {
    const dx = (tela(u-.1,v) - tela(u+.1,v)) * 5;
    const dy = (tela(u,v-.1) - tela(u,v+.1)) * 5;
    redondo(m,c,u,v,-tela(u,v)-k*.26,r*.33,r*(k?.33:.48),r*(.16+.05*k),{
      n:10,ry:Math.atan2(dx,-1),rx:-Math.atan2(dy,Math.hypot(1,dx)),rz:a,
    });
  };
  for (let i = 0; i < 5; i++) {
    const a = i*tau/5;
    petalo(x + Math.sin(a)*r*.59, y + Math.cos(a)*r*.59, a, amarillo, 0);
  }
  petalo(x,y,0,centro,1);
}
export function Ferran(m,sentado){
  hacer(m,{sentado,boca:'diente',ojos:'no',pantalon:azul,bota:'#442f35',brazos:lados.map(l=>reposo(l,rojo,{largo:.63,codo:[30*l,34,7],mano:[28*l,24,19],guante:'#c52935',cierra:1}))},()=>{
    prenda(m,'#d92e37',15,{borde:'#a91f2b'});
    costadillo(m,'#b22938',19.2);
    for(const l of lados){
      bordaFlor(m,9*l,32,5.2,'#ffda77','#e66b32');
      bordaFlor(m,6.5*l,21.6,3.16,'#e8af72','#eb6730');
      dorso(m,[[7.7*l,21.8],[10.7*l,24.5],[9*l,29.1]],.63,'#66b887',.44);
    }
    bordaFlor(m,0,39,4.16,'#ffe584','#ec8a30');
    delantera(m,.34,()=>48,()=>18,PELO,1.07);
    for(const l of lados){
      galon(m,[[8*l,18],[8*l,26],[7.6*l,34],[5.74*l,42],[6*l,46]],1.02,'#ad2627',1.41);
      for(const [x,y,k] of [[14,37,4.2],[16,22,3.4],[10.3,28.8,2.75]])flor(m,k,'#ffcc52','#f47c31',{x:l*x,y,z:enTorso(1.1)(x,y),ry:l*.56,rx:-.18});
    }
  },()=>{
    cabello(m,'#2ea7bc',88,58);
    nuca(m,['#167da0','#43d4d8'],59,{n:8,r:5.7,curva:-.14});
    for(const l of lados){
      mechon(m,[[23*l,88,5],[28*l,77,5],[31*l,62,3],[35*l,60,4]],5.1,ola);
      const pts=[[1*l,77.8],[25*l,81.6],[18*l,70.3],[15*l,69.4]];
      m.en({x:l*1.35,y:74,z:28.56,ry:.31*l,rz:l*.028},()=>{
        pieza(m,pts.map(([x,y])=>[x,y-74]),'#171832',{},1.56,.66);
        pieza(m,[[4*l,3.05],[22*l,5.9],[17*l,-2.72],[14*l,-3.34]],'#303557',{z:1.89},.9,.28);
        pieza(m,[[10*l,3.24],[13.1*l,3.78],[18.5*l,1.1],[17.4*l,-.32]],'#7a819d',{z:3},.18,.08);
      });
      hebra(m,[[25*l,80,21],[28.6*l,78,14],[30*l,77,3]],.93,'#28222f');
    }
    m.bloque(7.1,2.65,2.78,carbon,{y:76.75,z:29,r:.83});
    for(const [x,y,r] of [[-19,104,6.6],[-12,113,8],[-5.5,122,9],[3,120,8.5],[11,110,7.6],[17,100,6.9]]){
      mechon(m,[[x*.62,90,15],[x-1.6,97,12],[x+1,y-4,6],[x+8.1,y+1.4,-2.1]],r,ola,{ancho:1,raiz:.91,detalle:14});
    }
  },()=>{
    for(const l of lados){
      m.hueso=l<0?3:4;
      redondo(m,['#b5182c','#fb4835'],25*l,41,3,11.8,11.8,11.8,{n:22});
      m.en({x:26.1*l,y:40,z:4,rz:.4*l,rx:.42},()=>{
        m.cil(12.18,12.18,4.1,oro,{n:25});
        for(let j=-2;j<=2;j++)redondo(m,'#ffde89',Math.sin(.46*j)*12.16,0,Math.cos(.46*j)*12.16,.77,.77,.77,{n:10});
      });
      m.hueso=l<0?9:10;
      m.en({x:28.6*l,y:29,z:13.6,rz:-.19*l,rx:-.98},()=>{
        m.torno([[0,-9.8],[9.4,-9.8],[10.2,-7.7],[11,4.5],[10.2,7],[9,8],[0,8]],['#2a94bb','#73dcee'],{n:24});
        m.cil(10.83,10.66,1.12,'#d1f3fc',{n:24,y:6});
        m.cil(10.67,10.56,1.17,'#195079',{n:24,y:-5.91});
        for(const j of [-2,-1,0,1,2])redondo(m,sal,Math.sin(j*.93)*10.68,-5.9,Math.cos(j*.93)*10.68,.68,.66,.71,{n:8});
        estrella(m,5,6.4,.53,'#164482',{z:10.61,rz:l*.17,rx:.27});
      });
      // La junta gira con el guante y entra en el brazalete al flexionar.
      m.hueso=l<0?11:12;
      redondo(m,'#c52935',28*l,24,19,5.49,5.49,5.49,{n:12});
    }
  });
}
function lentes(m,marco,vidrio,cy,cz,rx=-.56){
  m.en({y:cy,z:cz,rx},()=>{
    for(const l of lados)m.en({x:l*11,z:-1,ry:.295*l},()=>{
      disco(m,8,2.42,marco,{});aro(m,7.5,.91,marco,{z:1.8});
      redondo(m,vidrio,0,0,1.59,6.85,6.85,2.1,{n:20});
      hebra(m,[[-4,2.5,3.11],[-3.35,3.3,3.17],[-1.1,4.4,3.09]],.6,'#ffc5aa');
    });
    hebra(m,[[-4,0,0],[0,1.1,1],[4,0,0]],1.52,marco);
  });
}
export function Runa(m,sentado){
  // Al enseñar las palmas en el paso de página, el pelo tapaba el
  // centro de la almohadilla. Se remata a la altura de las yemas.
  const enPalma=()=>m.sin(()=>m.esfera(1,'#f0a58c',{y:2.2,z:4.9,sx:4.14,sy:3.1,sz:1.46,n:14}));
  hacer(m,{sentado,boca:'sonrisa',pestanas:true,pantalon:'#de536e',bota:'#6e4231',brazos:[reposo(-1,azul,{mano:[-14,26,28],dedos:[1,-.23,.11],palma:[0,.12,-1],largo:.47,enPalma}),reposo(1,azul,{largo:.47,enPalma})]},()=>{
    prenda(m,'#213c7b',16,{borde:'#162549'});
    cinta(m,14,7,'#f96380',1.45);cinta(m,18,3.5,'#f58691',2.81);
    galon(m,[[0,22],[0,33],[0,41]],.66,'#b9cbda');
    for(const l of lados)galon(m,[[0,41],[3*l,44],[7*l,47]],1.15,'#6585bb');
    flor(m,4.05,'#7ad4e6',sal,{x:11.7,y:35,z:enTorso(.98)(11.7,35),ry:.44});
    m.torno([[0,10],[24.5,9.76],[26,11.15],[26,15],[25.45,18]],'#e96776',{sz:.91,n:32});
    for(let i=-5;i<=6;i++)flor(m,2.6,'#ffdfae','#ea8045',{x:Math.sin(i*pi/6)*26,y:14.2,z:Math.cos(i*pi/6)*23.53,ry:i*pi/6});
  },()=>{
    const liso=['#171928','#2d3046'];
    cabello(m,'#1a1c2c',91,63);
    // Los mechones nacen en la raya y acaban a diferentes alturas, por encima del dobladillo.
    redondo(m,liso,0,63,-20,26,37,12.9,{n:25});
    for(let k=-4;k<=4;k++) {
      const x=k*5.68,z=-32+.64*k*k;
      mechon(m,[[x*.38,96,-9],[x*.86,87,z+6.79],[x,67,z],[x*1.09,46,z+.31],[x*.97,31,z+3.4],[x*1.18,20+Math.abs(k)*1.36,z+6.7]],6.46,k%2?liso:['#171a31','#363250'],{ancho:.82,punta:.29,detalle:9});
    }
    for(const l of lados){
      for(const [x,y,z] of [[19,17,-24],[21,19,-19],[23,23,-14]]){
        mechon(m,[[x*.6*l,90,z],[x*.96*l,78,z+3],[x*.96*l,55,z+1],[x*1.15*l,35,z+3],[x*1.27*l,y,z+1]],5.8,liso,{ancho:1,raiz:.65,punta:.23});
      }
      mechon(m,[[0,96.8,9],[14*l,92,16],[22*l,86,15],[27*l,78,9]],4.6,liso);
      sobre(m,[[7*l,81.7],[10*l,83],[14*l,82.4]],.55,'#282134');
    }
    lentes(m,sal,['#8e2334','#e45135'],94,20.4,-.79);
    for(const l of lados){
      hebra(m,[[l*16.4,94.6,17],[l*22.8,91.6,13.8],[l*25.4,86.6,4.2]],.97,sal);
      redondo(m,oro,l*21,90.85,14.57,1.67,1.62,1.72,{n:11});
    }
  },()=>{
    m.hueso=SUELTO;
    // Lomo delante de la bocamanga. El apoyo sobre la tapa está en ropa-de-mar.
    m.en({x:-7.17,y:29.04,z:18.18,rz:.1,ry:-.38,rx:-.18},()=>{
      for(const z of [-2.8,2.8])m.bloque(16,20.4,1.03,'#663228',{r:.5,z});
      m.bloque(14.8,18.9,4.83,'#f4dda3',{r:.39});
      m.bloque(2,20.32,6.2,'#9c503b',{x:-7.27,r:.9});
      for(const l of lados){
        m.bloque(13.7,.37,.5,oro,{y:8.6*l,z:3.44});
        m.bloque(.4,17.1,.5,oro,{x:6.6*l,z:3.44});
      }
      flor(m,3.63,oro,'#e37e2d',{z:3.72,y:2.5});
    });
  });
}
// El paño se ensancha al bajar desde los hombros. El ruedo y el bordado
// siguen los mismos pliegues. No se mueven por separado al girar el torso.
function manto(m) {
  const capa = new T.SphereGeometry(1, 46, 18), p = capa.attributes.position;
  const perfil = (x, y, z) => {
    const h = y < -.61 ? -.61 + (y + .61) * .27 : y;
    const ala = Math.max(0, -z) * (.77 - .36 * y);
    const onda = Math.cos(x * 17.5 + .4 * y);
    return [34.2 * x * (1 - .22 * y), 32 + 25 * h + .68 * ala * onda, -18.31 + 13.6 * (z - .15 * ala * onda)];
  };
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...perfil(p.getX(i), p.getY(i), p.getZ(i)));
  capa.computeVertexNormals();
  m.pon(capa, ['#462362', '#8c4ca5']);
  const puntada = (x, y) => {
    const u = perfil(x, y, -Math.sqrt(1 - x * x - y * y));
    u[2] -= .23;
    return u;
  };
  m.sin(() => {
    for (const h of [-.57, -.491]) {
      const pts = Array.from({length: 35}, (_,i) => puntada((i - 17) * .044, h + .034 * Math.cos(i * .55)));
      hebra(m, pts, .52, h < -.55 ? '#f4c471' : '#bc72a2', {n: 5, tramos: 33});
    }
    for (const l of lados) {
      const pts = Array.from({length: 14}, (_,i) => puntada(l * (.25 + .016 * i), .52 - .08 * i));
      hebra(m, pts, .46, '#a16aa8', {n: 5, tramos: 13});
    }
    // Dos rombos pequeños, a juego con las solapas del timonel.
    for (const r of [.206, .107]) {
      const pts = [[0,r],[.85*r,0],[0,-r],[-.85*r,0],[0,r]].map(([x,y]) => puntada(x, y - .012));
      hebra(m, pts, .52, r > .15 ? '#c58bb8' : '#e5b473', {n: 5, tramos: 16});
    }
  });
}

export function Jiro(m,sentado){
  const dorado='#ef942f',mora='#83529b';
  hacer(m,{sentado,pantalon:dorado,bota:'#703b26',brazos:lados.map(l=>reposo(l,dorado,{puno:'#d26b21',codo:[28*l,33,5],mano:[24*l,23,17],grueso:1.11}))},()=>{
    prenda(m,dorado,10,{borde:'#ca7024'});
    for(const l of lados){
      galon(m,[[13*l,45],[3*l,38],[-8*l,29],[-12*l,26]],2.8,'#ce6527');
      galon(m,[[12*l,46],[2*l,39],[-8*l,31],[-13*l,27]],1.73,'#ffbd4c',1.96);
      for(const [x,y,k] of [[13,34.5,5.7],[11.5,15.7,4.65]]){
        const d=enTorso(1.24)(x*l,y);
        m.en({x:l*x,y,z:d,ry:l*.53,rx:-.13,rz:pi/4},()=>{
          for(const [a,c] of [[1,sal],[.77,dorado],[.5,sal],[.28,dorado]])m.bloque(a*1.46*k,a*1.46*k,.53,c,{r:.2,z:1.1*(1-a)});
        });
      }
    }
    cinta(m,19.4,6.4,rojo,2.8);
    cinta(m,21.3,2,'#e6483e',3.35);
    redondo(m,rojo,0,22.6,25,4.4,3.5,2.51);
    for(const l of lados)m.bloque(4.3,10,1.85,'#c71f38',{x:l*3.7,y:17.9,z:23.84,rz:l*.31,r:.77});
    manto(m);
    for(const l of lados){
      for(let j=0;j<3;j++)redondo(m,['#67337d',mora,'#ab6ab8'][j],(25-1.77*j)*l,39.9+3.52*j,1.9,15.1,6.25,16.55,{rz:-.41*l,n:23});
      mechon(m,[[22*l,49,-10],[34*l,31,-9],[38*l,18,-6],[34*l,10,-7]],6.1,mora,{punta:.56,ancho:1.22});
    }
  },()=>{
    cabello(m,carbon,90,65);
    nuca(m,['#201929','#413348'],61,{n:9,r:5,curva:.08});
    for(const l of lados){
      // Las patillas se recogen detrás de la oreja, hacia el moño.
      for(let k=0;k<3;k++)redondo(m,carbon,(25-2.4*k)*l,76-6*k,-11-4*k,5.6,7.14,7.7);
      redondo(m,carbon,l*9,92.3,16,10,4.6,5.3,{rz:.28*l,n:19});
      const ceja=[[5*l,81],[11*l,82.46],[16*l,85],[14*l,88],[11.4*l,86.4],[13*l,85.2]];
      sobre(m,ceja,1.33,'#e5a633',2.53);
      sobre(m,ceja,.62,'#ffe293',3.84);
      for(let k=0;k<3;k++){
        const h=58.9+k*3.6;
        sobre(m,[[16.5*l,h],[20.5*l,h-.33],[24.2*l,h-.06]],.95,'#168fbd',1.21);
      }
      mechon(m,[[11.34*l,56.65,27.63],[11.99*l,59.1,29.02],[12.57*l,64.08,30.3]],2.37,['#edcba5','#fffdf2'],{ancho:.95,raiz:.96});
    }
    m.cil(6.3,6.25,5,oro,{y:99.8,n:20});
    for(let j=-2;j<=2;j++)redondo(m,carbon,5.43*j,108.1-1.02*j*j,-1.9,6.33,9.3,8.39,{rz:-j*.45,n:20});
    for(let j=-1;j<=1;j++)mechon(m,[[3.24*j,52.4,29],[3.2*j,49.4,26],[1.5*j,44.8+.4*Math.abs(j),22]],3.1,carbon,{ancho:.84,raiz:.89});
  },null,{rx:-.023,rz:-.016});
}
export function Ulises(m,sentado){
  const miel='#f5b333',canela='#945530';
  hacer(m,{sentado,boca:'abierta',cejas:carbon,pantalon:miel,bota:'#654130',brazos:[reposo(-1,sal,{boca:sal,agarra:{p:[-26,27,26.6],eje:[-.15,1,0]},dedos:[1,0,.45],palma:[.1,.1,-1]}),reposo(1,sal,{puno:'#31559a',largo:.53,mano:[19,25,18.5],cierra:.45})]},()=>{
    prenda(m,sal,14);cinta(m,13,14,miel,1.31);
    for (const l of lados) dorso(m,[[11*l,46],[9*l,39],[3*l,33],[0,30]],2.03,'#bd4231',1.8);
    dorso(m,[[-13,43],[-7,38],[6,28],[17,20]],1.73,'#c88148',2.64);
    m.bloque(16.9,13.2,6.54,'#84512f',{x:7.17,y:24.7,z:-21.46,ry:-.32,rz:.1,r:1.91});
    m.bloque(16.7,6.14,7.38,'#be7c3d',{x:7.33,y:28.83,z:-21.86,ry:-.32,rz:.1,r:1.65});
    trabilla(m,26.8,oro,8,-25.52);
    delantera(m,.74,()=>34,()=>20,miel,1.87);
    for(const l of lados){
      galon(m,[[13*l,28],[12.51*l,34],[12.6*l,42],[11*l,46]],2.24,'#bf3225',1.94);
      m.bloque(5.1,5.65,1.81,oro,{x:12.1*l,y:34,z:20.52,ry:l*.61,r:1});
      redondo(m,'#ba6827',l*12.1,33.9,21.37,1.3,1.3,1.04);
    }
    m.bloque(10.1,7.52,2.06,'#b7631f',{x:0,y:24.2,z:23.16,r:1.11});
    galon(m,[[-13,44],[-5,38],[5,31],[16,23],[22,18]],1.78,'#d29a57',2.87);
  },()=>{
    for(const l of lados){
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        const x=l*(18.4+3.85*i-1.92*j);
        redondo(m,['#17151c','#352932'],x,72-j*6.3-.9*i,-21+5.4*i-3.1*j,6.5,7.5,7.36,{n:13});
      }
      m.bloque(10.9,23.51,6.8,'#f8e5be',{x:l*27.52,y:79,z:7.2,rz:l*.29,ry:l*.25,r:2.89});
    }
    for(let k=-3;k<=3;k++)for(let j=0;j<3;j++) {
      const a=.387*k+.14*(j%2);
      redondo(m,['#1b1825','#393039'],(26-j*1.6)*Math.sin(a),78.61-j*9.25+.92*Math.sin(k*4.2),-25.6*Math.cos(a)-2.1*j,7.89,7.88,7.78,{n:11});
    }
    for (const l of lados) {
      redondo(m,'#c56927',30.4*l,75,6.9,3.6,7.24,7.85,{n:14});
      redondo(m,oro,32*l,75,7,3.96,6.51,6.69,{n:14});
      redondo(m,'#ffedb2',35*l,75,7,1.32,4.87,5.06,{n:12});
    }
    m.torno([[25,85.2],[28.99,86],[29.75,89],[27.9,96],[22.4,102.5],[13.7,106.5],[0,108]],['#e0bd84','#fff3cd'],{n:42,sz:.93});
    m.torno([[24,85.2],[31,84.9],[31.67,86.2],[28.75,88.53]],'#f8e5be',{n:42,sz:.96});
    m.torno([[28.87,87],[30.41,88.7],[29.3,93.6],[27.5,94.5]],canela,{n:42,sz:.94});
    lentes(m,oro,['#882033','#d52e39'],92.7,26.8,-.297);
    for(const l of lados)redondo(m,oro,21.8*l,91.5,19.28,1.2,1.2,1.2);
    mechon(m,[[0,51.7,27.3],[0,50.6,25.7],[.2,47.4,23.19]],3.0,carbon);
  },()=>{
    m.hueso=SUELTO;
    m.en({x:-26,y:27,z:26.8,rz:.15},()=>{
      hebra(m,[[0,-10,0],[0,0,0],[0,7.5,0]],1.79,madera,{n:11});
      for(const l of lados){
        hebra(m,[[0,6,0],[l*5.5,10,0],[l*6.9,16.3,0]],1.49,'#a66230',{n:10});
        redondo(m,oro,6.9*l,16.28,0,2.11,2.18,2.1);
        hebra(m,[[6.9*l,16,0],[3.25*l,14.41,-1],[0,13.55,-1]],.48,'#d6994e');
      }
    });
  });
}
function corazon(m,color,tam,z){
  const forma=new T.Shape();
  forma.moveTo(0,-7);forma.bezierCurveTo(-3,-4,-9,-.5,-8,4);
  forma.bezierCurveTo(-7,8.05,-2.77,8.6,0,5.17);forma.bezierCurveTo(2.77,8.6,7,8.05,8,4);
  forma.bezierCurveTo(9,-.5,3,-4,0,-7);
  m.placa(forma,1.24,color,{z,s:tam,bisel:.56,curva:8});
}
function guitarra(m){
  m.hueso=SUELTO;
  m.en({x:-7.85,y:27.8,z:25.53,rz:.47,ry:.064,rx:-.09},()=>{
    const cuerpo=[[-12,8],[-7,6],[-4,7],[0,6],[6,9],[5,4],[9,3],[13,6],[10,2],[9,-1],[11,-5],[15,-6],[14,-7],[9,-7.4],[4,-6.2],[1,-6],[-6,-9],[-12,-10],[-11,-6],[-8,-1]];
    pieza(m,cuerpo,'#125744',{z:-2.2},4.13,.8);
    pieza(m,cuerpo,'#20aa66',{z:2.23},.81,.36);
    m.bloque(32,4.14,2.74,'#7b4827',{x:20,z:.95,r:.38});
    m.bloque(28,3.7,1,'#17493c',{x:21.5,z:2.71});
    pieza(m,[[34,2.1],[36,4.35],[45,3.8],[46,1],[43,-.75],[35,-2]],'#19834c',{z:.14},3,.52);
    for(let i=9;i<=34;i+=2)m.bloque(.25,3.65,.36,'#eac997',{x:i,z:3.32});
    m.bloque(2.39,6.5,.83,sal,{x:-4,z:3.68,r:.21});
    m.bloque(1.5,5.6,.85,sal,{x:4.6,z:3.76,r:.15});
    for(let i=0;i<4;i++){
      const offset=(i-1.5)*.86;
      hebra(m,[[-4,offset,4.38],[24,offset,3.92],[37+i*2,offset+.42,3.49]],.114,'#ffefbe',{n:4,tapas:false,tramos:3});
      m.cil(.4,.4,2.43,'#ba976b',{x:36.82+i*2.38,y:4.3,z:1.5,n:6});
      redondo(m,sal,36.82+i*2.38,5.22,1.5,.92,.76,.93,{n:9});
    }
  });
}
export function Bruno(m,sentado){
  hacer(m,{sentado,boca:'abierta',pantalon:'#cd392e',bota:tinta,brazos:[reposo(-1,carbon,{mano:[-17.2,29.4,29.4],dedos:[.8,-.5,.35],cierra:.19}),reposo(1,carbon,{codo:[26,32,6],mano:[20,34,19],dedos:[-.1,1,.43],cierra:.59,palma:[-.32,.68,-1]})]},()=>{
    prenda(m,carbon,15,{borde:'#966037'});
    for(const l of lados){
      galon(m,[[13*l,43],[9*l,37],[5*l,33],[2*l,29]],.94,oro);
      for(let k=0;k<8;k++){
        const x=9+k*3;
        mechon(m,[[x*l,47,11.1-k],[x*l,44,16-k],[l*(x+7),41-.26*k*k,16-k]],4.4,k%2?'#ed761c':'#ffaf29',{ancho:1,raiz:.8});
      }
      for(const k of [-1,1])redondo(m,'#1c89d2',l*4.4,43+k*2.7,19,5.7,2.68,2.89,{rz:l*k*.56});
      redondo(m,oro,1.94*l,43,22.6,2.13,2.1,1.16);redondo(m,'#d82962',1.94*l,43,23.42,1.3,1.32,.65);
    }
  },()=>{
    redondo(m,carbon,0,83,-16,30.9,26.4,24.35,{n:22});
    // Los rizos se ensanchan en la coronilla y se recogen en la nuca.
    // El frente termina antes de las orejas, sin cerrar el óvalo por abajo.
    const vuelta = Math.PI * (3 - Math.sqrt(5));
    for(let k=0;k<30;k++){
      const z=(k+.42)/30, r=Math.sqrt(1-z*z);
      const x=Math.cos(k*vuelta)*r, y=Math.sin(k*vuelta)*r;
      redondo(m,['#171424',k%2?'#3b2d42':'#30293b'],x*(27.3+5*y),83+y*23.3,-17-21.7*z,8.5,8.92,8.53,{n:11});
    }
    for(let j=0;j<2;j++){
      const n=j ? 3 : 5;
      for(let i=-n;i<=n;i++){
        const a=i*(j ? .327 : .399), c=Math.cos(a);
        redondo(m,['#171522','#362935'],Math.sin(a)*(31+4*c-4*j),83+c*(23.8-5*j),-13+17*j-3.8*(1-c),8.5,8.38,10.4,{n:14});
      }
    }
    for(let i=-3;i<=3;i++)redondo(m,carbon,i*6.42,96.3-i*i*.32,13,6.86,7.97,6.66);
    for(const l of lados){
      m.en({x:l*9.8,y:88,z:21.72,ry:l*.35,rx:-.5},()=>{
        corazon(m,oro,1.02,0);corazon(m,['#c51b59','#ff699c'],.796,1.36);
        redondo(m,'#ffc0da',-2.23,3.51,3.06,1.5,.62,.42,{rz:.4});
      });
    }
    hebra(m,[[-3,89,23.7],[0,90,24.6],[3,89,23.7]],.86,oro);
    m.en({x:19.2,y:106.7,z:7.52,rz:-.39,rx:.11},()=>{
      m.cil(11.56,12.35,6,['#c57920','#f5b527'],{n:26});
      aro(m,11.5,1.1,oro,{rx:pi/2,y:-2},30);
      for(let i=0;i<6;i++){
        const a=tau*i/6;
        m.en({ry:a},()=>{
          pieza(m,[[-6.04,2.5],[0,11.7],[6.04,2.5]],['#efa82e','#ffdb65'],{z:10.51,rx:.21},1.22,.41);
          redondo(m,oro,0,11.55,13.37,1.92,1.92,1.92);
          redondo(m,'#c84049',0,2.5,12.7,1.33,1.95,1.04);
        });
      }
    });
  },()=>guitarra(m));
}
