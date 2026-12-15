// Miniaturas vistas desde el sendero. Una sola pieza o rutina en primer
// plano. No hay ninguna suma del libro ni otra cámara en este programa.
import {puntos,ovalo,estrella} from './arte-calle-viva.js';
import {cajaVecino,COSAS,ESTRUCTURAS} from './arte-vecinos.js';
import {relojDeFiesta} from './diciembre.js';
import {lugarDeLaCanasta} from './pan-de-yema.js';
const oro='#ffbd45',rojo='#f2373d',verde='#17826e',luz='#fff2c5',tinta='#422736',pan='#e68133';
const borde=n=>Math.max(0,Math.min(1,n));
const paso=n=>{const a=borde(n);return a*a*(3-2*a);};
const curva=(a,b,p)=>a+(b-a)*p;
const par=[-1,1];
function pinceles(g){
  const o=(x,y,r,c,h=r)=>ovalo(g,x,y,r,h,c);
  const l=(pts,c,w=0)=>puntos(g,pts,c,w);
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  g.lineJoin=g.lineCap='round';
  return {o,l,r};
}
function monito(g,x,y) {
  for(const lado of par)ovalo(g,x+lado*.8,y-.6,.42,.42,luz);
  ovalo(g,x,y,1.18,1.07,luz);
  for(const lado of par)ovalo(g,x+lado*.51,y-.03,.146,.18,tinta);
  ovalo(g,x+.05,y+.31,.23,.17,tinta);
}
function tren(g,n){
  const {o,l,r}=pinceles(g);
  const pintura=n>=7;
  function ruedas(x,k,ancho){
    for(const lado of par){
      const u=x+lado*ancho;
      o(u,-k,k,tinta);o(u,-k,k*.79,pan);o(u-.05,-k,k*.39,luz);
    }
  }
  if(n>=6){
    l([-6,-1.24,-18,-1.24],tinta,.62);
    r(-14,-3.28,6.41,2.05,pintura?verde:pan);
    r(-14.1,-3.55,6.66,.6,oro);ruedas(-10.83,.92,2.2);
    if(n>=9){
      r(-21.91,-3.22,6.71,2,pintura?rojo:pan);
      r(-22,-3.55,6.8,.59,oro);ruedas(-18.5,.91,2.18);
      for(let i=0;i<4;i++)monito(g,-9.53-(i%2)*2.68-(i>1?7.83:0),-4.07);
    }
  }
  if(n>2){
    r(-6,-2.76,11.77,1.57,tinta);
    r(-6.28,-3,12.25,.77,pintura?oro:'#ffc582');
  }
  if(n>3){
    r(-5.37,-7.37,4.93,4.57,pintura?rojo:'#d6763b');
    r(-4.49,-6.68,3.25,2.62,'#2b4a59');r(-5.99,-8.11,6.12,1.07,pintura?verde:tinta);
    r(-.52,-5.41,5.63,2.58,pintura?'#329999':pan);
    r(4.58,-5.17,.81,2.1,oro);
  }
  if(n>4){r(2.06,-7.02,1.46,1.73,rojo);r(1.61,-7.55,2.32,.74,tinta);}
  if(n>1)ruedas(0,1.49,3.22);
  l([-3.17,-1.16,3.22,-1.16],n===1?tinta:oro,.62);
  if(n===1)l([-3.17,-1.4,3.22,-1.4],pan,.4);
  if(n===10) {
    l([-3,-8.14,-6,-10.2,-5.88,-8.51,-3,-8.14,.41,-9.95,0,-7.8],'#0ec377',1.09);
    o(-3,-8.57,.84,oro);
  }
}

// Siluetas de cinco a siete unidades, a escala de la copa del pino.
function pendiente(g,id){
  const {o,l,r}=pinceles(g);
  switch(id){
    case 'farol':r(-1.91,-2,3.82,4.56,rojo);r(-1.2,-1.22,2.4,3.02,luz);l([-2.6,-1.9,0,-3.6,2.6,-1.9],oro);break;
    case 'moña':o(-1.38,0,1.87,rojo,1.2);o(1.38,0,1.87,rojo,1.22);l([-1.28,2.39,0,0,1.21,2.36],rojo,1.11);o(0,0,.79,oro);break;
    case 'cafe':o(1.97,.42,1.22,luz);r(-2.51,-1.07,4.52,3.78,rojo);o(-.19,-1.29,2.31,luz,.62);l([-.5,-2.4,.1,-3.3],luz,.46);break;
    case 'papel':estrella(g,0,0,3.49,'#8cffff');estrella(g,0,0,1.81,luz);break;
    case 'tren':g.scale(.51,.51);g.translate(0,3.9);tren(g,7);break;
    case 'bota':r(-1.9,-2.73,2.92,4.83,rojo);o(.56,1.56,2.35,rojo,1.38);r(-2.4,-3.04,3.94,1,luz);break;
    case 'vela':r(-1.21,-.19,2.41,3.08,rojo);o(0,-1.68,.99,oro,1.8);o(-.17,-1.31,.68,luz);break;
    case 'corona':for(let i=0;i<9;i++)o(2.31*Math.cos(i*.7),2.31*Math.sin(i*.7),1,i%3?'#7cdb72':rojo);break;
    case 'campana':o(0,-.35,2.05,oro,2.54);r(-2.88,1.16,5.76,1.04,oro);o(0,2.3,.71,rojo);o(-.71,-1,.56,luz);break;
    case 'galleta':l([-1.58,2.38,0,0,1.58,2.38],pan,1.49);r(-2.86,-.95,5.71,1.55,pan);o(0,-1.85,1.53,pan);o(-.44,-2,.22,tinta);o(.44,-2,.22,tinta);o(0,0,.42,rojo);break;
    case 'carta':r(-3,-2,6,4,luz);l([-2.68,-1.8,0,.57,2.68,-1.8],pan,.62);o(0,.51,.75,rojo);break;
    case 'flor':for(let i=0;i<6;i++)o(1.78*Math.cos(i*1.04),1.78*Math.sin(i*1.04),1.35,rojo);o(0,0,.91,oro);break;
    case 'guitarra':l([-.61,1,2.35,-2.76],luz,.8);o(-1.23,1.22,1.95,oro);o(.17,-.26,1.45,oro);o(-.42,.43,.73,tinta);break;
    case 'cesta':l([-2.41,.3,-1.47,-2.13,1.47,-2.13,2.41,.3],luz,.71);r(-2.6,-.21,5.2,2.76,pan);r(-2.87,-.34,5.74,.82,oro);break;
    default:estrella(g,0,0,3.75,oro);estrella(g,-.09,-.15,2.23,luz);
  }
}
function figura(d,x,y,w,h,dibujar) {
  const c=document.createElement('canvas');
  c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);
  const g=c.getContext('2d');
  if(!g)return null;
  g.setTransform(d,0,0,d,x*d,y*d);
  dibujar(g);
  return {ver(ctx){ctx.drawImage(c,-x,-y,c.width/d,c.height/d);},soltar(){c.width=c.height=1;}};
}
// El torogoz lleva el adorno desde el kiosco. El pico guía la cinta
// mientras sube. Al llegar, se suelta la cinta y el adorno queda quieto.
export function viajeDelAdorno(p){
  const vuelo=paso(p/9),aleteo=Math.sin(3.72*p)*(1-vuelo);
  const px=-13.25*(1-vuelo)+Math.sin(vuelo*Math.PI*2)*.46;
  const py=-12.3-vuelo*5.34-1.48*Math.sin(vuelo*Math.PI)-.28*aleteo;
  const salida=paso((p-9.1)/6.2);
  const pico=p>=15.3?null:{
    x:px+.61*Math.cos(p*1.72)*(1-vuelo)+salida*23,
    y:py-4.19+salida*5-Math.sin(salida*Math.PI)*5.4+aleteo*.21,
    op:paso((15.3-p)/1.7),
  };
  return {px,py,pico};
}
export function torogoz(g,tiempo){
  const {o,l}=pinceles(g);
  const ala=Math.sin(tiempo*13.9),cola=Math.sin(tiempo*1.73)*.61;
  // Dos raquetas turquesas al final de la cola.
  for(const j of par){
    const y=2.1+j*.45+cola;
    l([-3.6,.15,-7.12,y],tinta,.22);
    o(-7.26,y,.82,'#03c4cc',.37);
    o(-7.8,y+.14,.39,tinta,.31);
  }
  o(-3.81,.55,1.97,'#10766f',1.05);
  o(-3.4,.93,1.37,'#f99945',.86);
  o(-2.14,.02,1.14,'#38d2be',1.12);
  l([-3.14,-.4,-1,-.56,-.84,.11,-2.48,.64,-3.34,.1],tinta);
  l([-1.14,-.22,.09,.03,-1.25,.39],oro);
  o(-1.69,-.14,.22,luz);
  l([-3.28,.41,-5.14,-.84+ala*1.91,-6.52,-.94+ala*2.65,-5.74,.43+ala*1.7,-4.43,1+ala*.69],'#10b69d');
  l([-3.71,.72,-5.23,.26+ala*1.11,-6.2,-.33+ala*2.5],'#85edff',.31);
}
function deAdviento(g,obra,adorno,t,foco) {
  const {centro:x,yg:y,pino:k}=obra.calle;
  if(!adorno||!k)return;
  const p=t%31,{px,py,pico}=viajeDelAdorno(p);
  const op=paso(p/1.5)*paso((31-p)/1.6);
  g.save();
  g.globalAlpha=op;
  g.translate(x,y);
  g.scale(k,k);
  if(pico){
    if(p<9.1)puntos(g,[px,py-2.21,pico.x,pico.y],luz,.29);
    g.save();
    g.globalAlpha=op*pico.op;
    g.translate(pico.x,pico.y);
    torogoz(g,p);
    g.restore();
  }
  g.translate(px,py);
  g.rotate(.18*Math.cos(p*2)*(1-paso((p-8.5)/1.5)));
  adorno.ver(g);
  g.restore();
  if(p>=9){
    const q=(p-9)%7;
    if(q<2.2)for(let i=0;i<6;i++){
      const a=i*Math.PI/3,r=(2+q*2.72)*k;
      foco(g,x+px*k+r*Math.cos(a),y+py*k+r*Math.sin(a),1.62*k,.83*Math.sin(Math.PI*q/2.2)*op);
    }
  }
}

// El lucero sale del respiradero de la casa, gana altura antes de
// cruzar los rótulos y baja justo sobre el nacimiento. El último
// farol se une a la estrella que queda encendida en el portal.
export function viajePosada({calle,portal,lucero},t){
  const [a,b,r]=lucero,[x,y,k]=portal;
  const p=(t-26)/7;
  const avance=paso((p-.21)/.58);
  const alto=calle.yg-(16.4+1.75*Math.sin(Math.PI*avance))*calle.u;
  const altura=p<.5?curva(b,alto,paso(p/.26)):curva(alto,y-13.3*k,paso((p-.74)/.26));
  return [curva(a,x,avance),altura,1.5*Math.min(k,r)];
}

function proceso(g,obra,t,foco){
  const {programa:p,portal,lucero}=obra;
  const [x,y,k]=portal;
  if(lucero){
    const [a,b,r]=lucero;
    const q=paso((t-17)/5)*paso((33-t)/6);
    // Vitral en el hastial. La luz toma el color del anfitrión y
    // se recoge en la ventana para que se vean las caras de la puerta.
    foco(g,a,b,(3.3+3*q)*r,.43+.46*q);
    ovalo(g,a,b,1.84*r,1.94*r,tinta);
    ovalo(g,a,b,1.6*r,1.73*r,p.color);
    estrella(g,a,b,1.58*r,oro);
    estrella(g,a,b,(.93+.4*q)*r,luz);
    if(t>25&&t<37){
      const op=borde(t-25)*borde((37-t)/3);
      const [u,v,z]=viajePosada(obra,t);
      foco(g,u,v,5.3*z,op*.93);
      if(t>26&&t<33.5)for(let i=1;i<=3;i++){
        const [sx,sy]=viajePosada(obra,t-i*.14);
        foco(g,sx,sy,(2.5-i*.51)*z,(1-i*.23)*op);
      }
      estrella(g,u,v,z*op,luz);
    }
  }
  if(p.aportes===8){
    foco(g,x,y-13.3*k,6.4*k,.74+.16*Math.sin(t*1.5));
    estrella(g,x,y-13.3*k,2.7*k,oro);
    estrella(g,x,y-13.3*k,1.89*k,luz);
  }
}

function taller(g,obra,juguete,tramo,t,pintar) {
  const {calle:{u:k,centro:x},programa:p}=obra;
  const n=p.piezas,f=n>=8;
  const reloj=f?tramo-(deRegalo(p)?salidaTren:0):tramo-16;
  if(!juguete||reloj<0||reloj>=(f?25:12))return;
  const v=paso((reloj-2.1)/14),q=borde((reloj-2.1)/14);
  const entra=paso(reloj/1.5),op=(deRegalo(p)?1:entra)*paso(((f?25:12)-reloj)/2);
  const {inicio,fin,py,tam}=via(obra);
  const px=f?curva(inicio,fin-5*k,v*.56+q*.44):x+k*1.26;
  // La vía de madera sigue el borde de los adoquines. La chimenea
  // queda por debajo de las caras y los vagones pasan delante del corro.
  if(tam<=.2)return;
  const z=tam*k;
  g.save();
  g.translate(px,py);g.scale(z,z);g.globalAlpha=op;
  const {o,l,r}=pinceles(g);
  if(!f) {
    o(0,0,9,'#2713336e',.88);
    r(-8.1,-1.42,16.2,1.42,tinta);r(-8.1,-1.42,16.2,.51,oro);
    g.translate(0,-1.38);
    if(n<4) {
      const a=Math.sin(t*4.1);
      l([-5,-.33,-7+a,-5.44],pan,.62);
      l([-8.3+a,-4.79,-5.7+a,-6.14],tinta,1.52);
    }
  }else{
    o(n>=6?-6:0,0,n>=6?16:7,'#2713336e',.93);
    g.translate(0,Math.sin(4.4*t)*.2*entra);
    g.globalAlpha*=entra;
    l([5.3,-2.31,10.21,-2.14,12.55,-3.34],oro,.46);
    g.globalAlpha=op;
    if(q>0&&q<1)for(let i=0;i<2;i++){
      const nube=(t*.76+i*.5)%1;
      o(2.8-4.1*nube,-8.1-4.96*nube,.38+1.13*nube,'#fff3c596');
    }
  }
  juguete.ver(g);
  g.restore();
  if(f)pintar(g,{x:px+12.78*z,y:py,rol:3,k:tam*.95,tipo:'juguete',marcha:q>0&&q<1,
    fase:t*10.36,luz:deRegalo(p)?op*entra:op,lado:1,gesto:q>=1?'saludo':'espera'});
}
function doce(g,{calle,programa},t,foco,cifra) {
  const {centro,yg,u:k}=calle;
  if(cifra) {
    const x=calle.umbrales?.[0]?.puerta?.[0]??centro;
    const y=yg-21*k;
    const size=Math.max(10,Math.min(16,k*4.82));
    g.save();g.translate(x,y);g.scale(size,size);
    g.fillStyle='#172b40';
    g.beginPath();g.roundRect(-2.1,-.78,4.2,1.56,.28);g.fill();
    g.strokeStyle=oro;g.lineWidth=.1;g.stroke();
    g.fillStyle=luz;g.font='bold 1px monospace';g.textAlign='center';g.textBaseline='middle';
    g.fillText(cifra,0,.03,3.82);
    g.restore();
  }
  if(programa.relato!=='nuevo')return;
  // Guirnaldas y flores de bengala a ras de los tejados, por debajo de
  // los cohetes del cielo. Se disuelven sin fogonazo ni fondo blanco.
  for(const lado of par){
    const q=(t*.22+(lado<0?.48:0))%1;
    if(q>.74)continue;
    const a=centro+lado*k*16,b=yg-k*(lado>0?23:19);
    const r=1+paso(q/.79)*7;
    const luz=Math.sin(Math.PI*q/.74);
    foco(g,a,b,k*5,.47*luz);
    g.save();g.globalAlpha=luz;
    for(let j=0;j<10;j++){
      const ang=j*Math.PI/5+t*.05,x=a+Math.cos(ang)*k*r,y=b+k*(Math.sin(ang)*r+q*q*8);
      estrella(g,x,y,k*.78,j%2?oro:lado===1?'#ffa592':'#a2f8df');
    }
    g.restore();
  }
}

function sobremesa(g,obra,t) {
  const {programa:p,calle:{centro:x,yg:y,u:k}}=obra;
  g.save();g.translate(x,y+(obra.calle.fondo??10.24*k)-1.55*k);g.scale(k,k);
  const {o,l,r}=pinceles(g);
  const cena=p.relato==='cena';
  o(0,.1,8,'#28132166',.82);
  r(-4.36,-2.83,.82,2.92,tinta);r(3.54,-2.83,.82,2.92,tinta);
  r(-6,-3.28,12,2.21,cena?rojo:verde);r(-6.24,-3.4,12.48,.47,luz);
  for(const i of par){
    o(i*3.55,-3.7,1.74,luz,.56);
    l([i*4.42,-3.62,i*2.77,-3.62,i*3.6,-4.7],cena?oro:'#60b03f');
  }
  if(cena){
    r(-.44,-5.4,.88,2,oro);o(0,-6,.42+.1*Math.sin(t*4),luz,.88);
  }else{
    r(-1.67,-5.8,3.34,2.33,'#344e5f');
    o(0,-5.73,2.05,luz,.43);
    for(let i=0;i<3;i++){
      const a=(t*.64+i*.33)%1;
      g.globalAlpha=Math.sin(a*Math.PI)*.75;
      o(Math.cos(a*7+i),-6.3-2.63*a,.47+a*.22,luz);
    }
  }
  g.restore();
}
// La cola se mece por encima de la fila de fondo, también cuando la
// lleva el más pequeño. El extremo del hilo corresponde a su manita.
export function vueloPiscucha(calle,a,t){
  const k=calle.u*a.k;
  const lado=a.rol===0?-1:1;
  const aire=lado>0?calle.limites[1]-a.x:a.x-calle.limites[0];
  const x=lado*Math.min(11+Math.cos(.53*t)*3.76,Math.max(4.4,aire/k-4));
  const y=(calle.yg-a.y)/k-21+Math.sin(.94*t)*2.48;
  return {x,y,k,lado,mano:a.lado*2.2};
}
// Una sola máscara por turno. El hilo se pierde detrás de los vecinos
// de la acera, dibujados en el SVG que está debajo del lienzo.
function pasoDelHilo(calle){
  const vecinos=calle.presentes?.();
  if(!vecinos?.length||typeof Path2D==='undefined')return null;
  const paso=new Path2D();
  paso.rect(0,0,calle.W,calle.H);
  for(const v of vecinos){
    if(COSAS.has(v.t)||ESTRUCTURAS.has(v.t))continue;
    const {x0,y0,x1,y1}=cajaVecino(v);
    paso.rect(x0,y0,x1-x0,y1-y0);
  }
  return paso;
}
function piscucha(g,a,t,calle,mascara){
  const {x,y,luz:op}=a;
  const {x:u,y:v,k,mano}=vueloPiscucha(calle,a,t);
  g.save();
  if(mascara)g.clip(mascara,'evenodd');
  g.globalAlpha=op;g.translate(x,y);g.scale(k,k);
  const {o,l}=pinceles(g);
  g.strokeStyle=luz;g.lineWidth=.16;
  g.beginPath();g.moveTo(mano,-3.32);
  g.quadraticCurveTo(u*.78,-5.39,u,v);g.stroke();
  // Cintas anudadas a la cola de una piscucha de barrilete.
  g.translate(u,v);
  g.rotate(.35+.27*Math.sin(t*1.8));
  l([0,-3.74,3.49,-.8,0,4.32,-3.44,-.8],oro);
  l([0,-3.74,0,-.8,-3.44,-.8],rojo);
  l([0,4.32,0,-.8,3.49,-.8],'#019db2');
  l([0,4.32,0,-3.74],luz,.23);l([-3.4,-.81,3.45,-.81],luz,.23);
  o(0,-.81,.42,luz);
  let x0=0;
  for(let i=0;i<3;i++){
    const q=i*1.58+4.3;
    const x1=.7*Math.sin(t*4.7-i*1.61);
    l([x0,q,x1,q+1.58],luz,.18);
    l([x1-.89,q+1.19,x1+.87,q+1.97,x1+.73,q+.98,x1-.87,q+1.98],i%2?luz:rojo);
    x0=x1;
  }
  g.restore();
}

function panDeYema(g){
  const {o,l}=pinceles(g);
  // Cuatro bollos en una cesta de mimbre, con el paño de cuadros
  // doblado hacia fuera. La misma silueta que en la cámara cercana.
  for(let i=0;i<4;i++){
    const x=i*1.23-1.82,y=-.53-(i%2)*.29;
    o(x,y,.86,'#a04422',.82);o(x-.05,y-.17,.78,i%2?oro:'#ffd784',.72);
    l([x-.43,y-.54,x-.14,y-.21],luz,.25);
  }
  l([-2.71,-.49,2.65,-.49,1.96,1.51,-2,1.51],'#78331e');
  l([-2.56,-.25,2.54,-.25],oro,.38);
  l([-2.15,.48,2.15,.48],pan,.32);
  l([-1.95,1.09,1.96,1.09],'#f2a84d',.3);
  l([-2.52,-.41,1.56,-.41,-.52,1.23],'#fffee3');
  l([-1.66,-.29,-.57,.68,.54,-.29],rojo,.28);
  l([-1.35,.24,.23,.24],rojo,.21);
}
function gorrion(g,tramo,v,k){
  const lino=v.find(a=>a.tipo==='lino');
  if(!lino||tramo<16.4||tramo>24.6)return;
  const vuelo=paso((18.72-tramo)/2.32)+paso((tramo-21.31)/3.29);
  const ala=Math.sin(tramo*22)*vuelo,q=paso((tramo-18.88)/.83);
  const y=-1.2-12*vuelo-Math.abs(Math.sin(tramo*6.42))*.5;
  g.save();g.translate(lino.x,lino.y);g.scale(k,k);
  const {o,l}=pinceles(g);
  g.globalAlpha=paso((tramo-16.4)*1.62)*paso((24.6-tramo)*1.52);
  if(tramo>=18.8&&tramo<20.7){
    o(-2-2.15*q,-3.92+3.39*q*q,.39,oro);
    o(-2.62-1.82*q,-3.64+3.03*q*q,.26,luz);
  }
  g.translate(-6.97+q*.79-11*vuelo,y);
  g.rotate(.28*q*Math.sin(tramo*9));
  l([-1,.09,-2.89,-.66,-2,-.01,-2.62,.13,-1,.62],tinta);
  o(-.38,0,1.6,tinta,1.05);
  o(.04,.27,1.1,'#fff4d9',.78);
  o(.74,-.46,.93,'#7e3c29');
  o(.99,-.37,.58,'#ffeac3',.52);
  l([1.43,-.54,2.38,-.17,1.38,.06],oro);
  o(1.15,-.49,.23,tinta);
  l([-.21,.34,-1.32,.28,-1.71,-.51+ala*2.08,-.94,-.6+ala*1.09,-.22,-.43],'#bb683c');
  g.restore();
}
function desayuno(g,obra,tramo,vecinos,cesta){
  const {u:k}=obra.calle;
  const pan=lugarDeLaCanasta(vecinos,tramo,k);
  if(!pan)return;
  gorrion(g,tramo,vecinos,k);
  const {x,y,op,baja}=pan;
  g.save();
  g.translate(x,y);g.scale(k,k);
  const {o,l,r}=pinceles(g);
  g.globalAlpha=op;
  if(tramo>=33.42){
    // La mesa queda en su sitio al salir la maestra por la puerta.
    const dx=-3.98*(1-baja);
    g.save();g.translate(dx,-.3*(1-baja));
    g.globalAlpha*=paso((tramo-33.5)/1.03);
    for(const i of par)r(i*3.17-.26,1.64,.58,2.27,'#6a3024');
    r(-4.1,1.38,8.2,.74,'#a84324');r(-4.21,1.38,8.42,.33,oro);
    l([-1.88,1.63,.01,2.88,1.82,1.63],rojo);
    g.restore();
  }
  cesta.ver(g);
  if(tramo<7.9||tramo>9.11&&tramo<31.3||tramo>32.9){
    g.globalAlpha*=1-baja;
    for(const i of par){
      o(2.18*i,.39,.66,'#c26a48');
      o(2.18*i,.28,.57,'#fff8dd');
    }
  }
  g.restore();
}

// El tren de la mañana del 25 sale de su propia caja. Primero se ve
// la máquina, luego los vagones y por último la cuerda del maquinista.
const salidaTren=12.9;
function deRegalo(p){return p.relato==='regalos'&&p.motivo==='regalos';}
function via({calle,programa:p,destino,estacion}){
  const {u:k,centro:x,yg:y,H,limites}=calle;
  const fin=Math.min(limites[1]-5*k,p.relato==='reyes'?destino[0]:calle.escuela?.[0]??destino[0]);
  const inicio=deRegalo(p)?estacion:x+3*k;
  // El tren que sale del regalo avanza entre las botas y el borde
  // inferior. La copa de su chimenea queda a la altura del empedrado.
  const regalo=deRegalo(p),margen=regalo?.74:1.3;
  const py=Math.min(y+(calle.fondo??10.23*k)-margen*k,H-1.78*k);
  return {inicio,fin,py,tam:Math.min(regalo?.47:.57,(fin-x)/(30*k))};
}
export function desenvolver(t){
  const abre=paso((t-5.68)/1.42),asoma=paso((t-6.7)/1.83),sale=paso((t-10)/2.9);
  return {abre,asoma,sale,luz:paso(t/1.8)*(1-paso((t-10)/1.9))};
}
function abrirRegalo(g,obra,t,juguete){
  const k=obra.calle.u;
  const {inicio,py,tam}=via(obra);
  const {abre,asoma,sale,luz:op}=desenvolver(t);
  g.save();
  g.translate(inicio,py);g.scale(k,k);
  const {o,l,r}=pinceles(g);
  g.globalAlpha=op;
  o(0,0,4.22,'#1e192b77',.53);
  // Bisagra en el lado izquierdo de la caja. Las chispas pasan detrás
  // de las dos caras y se extinguen antes de que el juguete toque la vía.
  g.save();
  g.translate(-2.98,-2.88);
  g.rotate(-2.42*abre);
  r(-.26,-.91,6.44,1.12,'#9c2641');
  r(-.26,-1.01,6.44,.85,'#ff7752');r(2.43,-1.02,1.16,1.21,luz);
  for(const i of par){
    o(3+1.05*i,-1.62,1.1,oro,.68);o(3+1.1*i,-1.62,.58,'#c45a2b',.29);
  }
  o(3,-1.42,.6,luz);g.restore();
  if(abre>0&&asoma<1)for(let i=-2;i<=2;i++){
    const f=abre*(1-asoma);
    estrella(g,i*(1.46+.83*asoma),-2.31-(abre+asoma)*(4.19-.82*Math.abs(i)),.72*f,i%2?oro:luz);
  }
  if(juguete&&asoma>0&&tam>.2){
    const z=tam*(.66+.34*sale);
    g.save();
    g.translate(0,-asoma*(1-sale)*3.24);
    g.scale(z,z);
    g.globalAlpha=asoma;
    g.beginPath();g.rect(-6.32-16.68*sale,-12,13.32+16.68*sale,13);g.clip();
    juguete.ver(g);
    g.restore();
  }
  l([-2.87,-2.88,2.89,-2.88,2.68,-.18,-2.63,-.18],'#9c2641');
  l([-2.66,-2.72,2.56,-2.72,2.45,-.38,-2.37,-.38],rojo);
  r(-.58,-2.86,1.16,2.61,oro);r(-2.84,-2.88,5.67,.26,luz);
  o(0,-1.41,.86,verde);estrella(g,0,-1.41,.77,luz);
  g.restore();
}

// Los pies interiores marcan los límites del pase. La parábola se
// acorta al acercarse y acompaña el desnivel entre los dos jugadores.
export function pase(a,b,u,t){
  const fase=t*2*Math.PI/4.6;
  const m=.5-.5*Math.cos(fase);
  const lado=Math.sign(b.x-a.x)||1;
  const inicio=a.x+lado*2.98*a.k*u,fin=b.x-lado*2.98*b.k*u;
  const r=.99*u,x=curva(inicio,fin,m),piso=curva(a.y,b.y,m);
  const bote=4*m*(1-m)*Math.min(u*.96,Math.abs(fin-inicio)*.115);
  const op=Math.min(a.luz,b.luz);
  return {x,y:piso-r-bote,r,piso,op,giro:(x-inicio)/r,m};
}
function mejenga(g,vecinos,t,u){
  const a=vecinos.find(o=>o.rol===0),b=vecinos.find(o=>o.rol===1);
  if(!a||!b)return;
  const {x,y,r,piso,op,giro,m}=pase(a,b,u,t);
  if(!op)return;
  const pie=m<.5?a:b;
  if(!pie.marcha&&pie.tipo==='pelota'&&(m<.048||m>.952)){
    pie.trato='patea';
    pie.inclina=-.06;
  }
  g.save();
  g.globalAlpha*=op;
  ovalo(g,x,piso,r*(.64+.38*(y+r-piso)/r),.21*r,'#4422375c');
  g.translate(x,y);g.scale(r,r);g.rotate(giro);
  const {o,l}=pinceles(g);
  o(0,0,1,tinta);o(0,0,.91,luz);
  l([0,-.46,.44,-.15,.27,.36,-.27,.36,-.44,-.15],'#293558');
  for(let i=0;i<5;i++){
    l([0,-.43,0,-.92],tinta,.094);
    l([-.28,-.87,0,-.72,.28,-.87],tinta);
    g.rotate(Math.PI*.4);
  }
  g.restore();
}
function chapoteo(g,vecinos,u){
  for(const a of vecinos){
    if(!a.marcha||a.tipo==='gato'||!a.luz)continue;
    const k=u*a.k,q=(a.fase/Math.PI)%1;
    g.save();
    g.translate(a.x,a.y);g.scale(k,k);
    g.globalAlpha*=a.luz*(1-q);
    g.strokeStyle='#cafaff';g.lineWidth=.21;
    g.beginPath();g.ellipse(0,0,1.46+q*2,.15+.63*q,0,0,Math.PI*2);g.stroke();
    for(const i of par)ovalo(g,i*(1.81+q*1.44),-1.64*Math.sin(q*Math.PI),.28,.39,'#c1fcff');
    g.restore();
  }
}
// Las escenas habituales tienen pausas. Entre dos recorridos pasan
// golondrinas junto al chorro. Al atardecer responden las luciérnagas.
function golondrinas(g,{calle,programa:p},t) {
  if(p.mojado||p.noche||!calle.fuente||p.motivo==='posada')return;
  const [x,y,k]=calle.fuente;
  const a=(t*.026+.61)%1;
  if(a>.49)return;
  const q=a/.49;
  g.save();
  g.globalAlpha=paso(q*6)*paso((1-q)*6);
  g.translate(x+k*(25-47*q),y-k*(6+17*Math.abs(Math.cos(Math.PI*q))));g.scale(k,k);
  for(let i=0;i<2;i++){
    const f=Math.cos(t*(i?11:14))*1.15;
    const u=i*3.5,v=i*-2.35;
    puntos(g,[u-1.35,v+f,u-.46,v-.28,u,v,u+2.73,v+f-.62,u+.63,v+.33,u+.6,v+.74,u-.66,v+.26],tinta);
    ovalo(g,u-.2,v+.21,.87,.35,'#fff9dc');
  }
  g.restore();
}
export function relatoEnCalle(obra,escala) {
  const {calle,programa:p}=obra;
  const d=Math.min(10,Math.max(2,calle.u*escala));
  const cesta=obra.pan?figura(d,3,2,6,4,panDeYema):null;
  const adorno=p.adorno?figura(d,4,4,8,8,g=>pendiente(g,p.adorno)):null;
  const trabaja=p.piezas&&p.motivo!=='ronda'&&!['posada','abrazo','nuevo','cuenta','cena','misa','tamales'].includes(p.relato);
  const juguete=trabaja?figura(d,23,12,30,13,g=>tren(g,p.piezas)):null;
  const hayCometa=!p.mojado&&obra.actores.some(v=>v.tipo==='cometa');
  const mascara=hayCometa?pasoDelHilo(calle):null;
  function juegos(g,t,vecinos){
    if(hayCometa){
      const guia=vecinos.find(o=>o.tipo==='cometa');
      if(guia)piscucha(g,guia,t,calle,mascara);
    }
    if(p.motivo==='partido'||p.relato==='juegos')mejenga(g,vecinos,t,calle.u);
    if(p.motivo==='charcos'||p.mojado)chapoteo(g,vecinos,calle.u);
  }
  let segundo=-1,cifra='';
  function fondo(g,t,tramo,foco){
    if(deRegalo(p)&&tramo<salidaTren)abrirRegalo(g,obra,tramo,juguete);
    if(adorno)deAdviento(g,obra,adorno,tramo,foco);
    if(p.aportes)proceso(g,obra,tramo,foco);
    if(p.relato==='cuenta'&&segundo!==Math.floor(Date.now()/1000)){
      segundo=Math.floor(Date.now()/1000);
      const ahora=new Date(segundo*1000),C=window.libroCielo;
      const h=C.hora(ahora);
      cifra=h<23?'':relojDeFiesta(C.dia(ahora),h,ahora.getUTCSeconds()).slice(-5);
      if(cifra==='00:00'&&h===23)cifra='60:00';
    }
    if(cifra||p.relato==='nuevo')doce(g,obra,t,foco,cifra);
  }
  function frente(g,t,tramo,vecinos,pintar){
    if(cesta)desayuno(g,obra,tramo,vecinos,cesta);
    // La mesa y la carpintería se turnan en el primer plano.
    if(juguete&&(!obra.pan||tramo>=43)){
      const reloj=obra.pan?(tramo-43)*(p.piezas>=8?1.33:.65)+(p.piezas>=8?0:16):tramo;
      taller(g,obra,juguete,reloj,t,pintar);
    }
    if(p.relato==='cena'||p.relato==='tamales'&&p.motivo==='tamales')sobremesa(g,obra,t);
    if(!p.navidad)golondrinas(g,obra,t);
  }
  return {fondo,juegos,frente,liberar(){adorno?.soltar();juguete?.soltar();cesta?.soltar();}};
}
