// 327 · Lino, Alba y un polizón. El reloj, las sombras y las poses
// salen de la calle principal. Todo se expresa en unidades de adoquín.
import {ovalo,puntos,estrella} from './arte-calle-viva.js';
const pi=Math.PI;
const crema='#fff4ce',tinta='#522539',miel='#ffbb44',cereza='#d73249',cobre='#aa4924';
const acotar=t=>Math.max(0,Math.min(1,t));
const tramo=(t,a,b)=>acotar((t-a)/(b-a));
const suave=(t,a,b)=>{const x=tramo(t,a,b);return x*x*(3-2*x);};
const arco=(t,a,b)=>{const x=tramo(t,a,b);return 4*x*(1-x);};
const unir=(a,b,v)=>a+(b-a)*v;

export function reparto(base,nivel,t){
  const {iz,der,k,y,u}=base;
  const cae=nivel<0,extra=Math.abs(nivel)===2;
  const ancho=(der-iz)/k;
  const paso=Math.min(11.3,ancho/3.12);
  const hueco=Math.min(24,ancho-paso*2-1);
  const salto=cae?0:suave(t,3,6.5)-suave(t,9.5,11.9);
  const traccion=cae?suave(t,2.3,7.4):suave(t,3,8)-.32*suave(t,9,12);
  const x=iz+(ancho-hueco-paso*2)*.5*k+hueco*k*traccion;
  const remate=cae?8.12:11.8;
  const marcha=cae?t>1.88&&t<7.55:t>3&&t<8.35;
  const sorpresa=t>1.65&&t<remate;
  const centro=x+paso*k;
  const actor=(tipo,rol,lado,z,escala,atras)=>{
    const prisa=cae?2.12:1.57;
    const fase=2*pi*(t*(marcha?prisa:.57)+rol*.27);
    const rebote=arco(t,remate+atras,remate+.66+atras)+.65*arco(t,remate+.66+atras,remate+1.19+atras);
    const salto=cae?arco(t,1.48+atras,2.19+atras)+rebote:rebote;
    const saltoK=salto*1.62+(marcha?.43*Math.abs(Math.cos(fase)):0);
    return {tipo,rol,lado,k:escala*k/u,marcha,fase,sorpresa,sinGorra:cae&&tipo==='lino',
      x:z,y:y-(rol===0?.2:0)*k,luz:1,salto:saltoK/escala,
      gesto:t>remate+.1?'saludo':'',inclina:(marcha?.097+.035*Math.sin(fase):-.087*salto)*lado};
  };
  const alba=actor('alba',0,1,x,1.08,.27);
  const lino=actor('lino',1,cae&&t>8.8?-1:1,centro,1.02,0);
  const cesta=centro+paso*k;
  // El piloto despega en la cesta. Las patas del gato y la cesta
  // comparten punto de anclaje también al cambiar el ancho de la calle.
  const altura=salto*(10.6+.65*Math.sin(2.8*t));
  const gato=extra?{tipo:'gato',rol:4,lado:-1,k:k/u*1.14,marcha:cae&&marcha,fase:2*pi*t*1.84,
    x:cesta,y:y-.65*k,luz:1,salto:altura/1.14}:null;
  return {osos:[alba,lino],gato,cesta,altura,paso};
}

function mover(g,x,y,tam,giro=0){
  g.save();
  g.translate(x,y);
  g.rotate(giro);
  g.scale(tam,tam);
}
function bollo(g,x,y,tam,giro){
  mover(g,x,y,tam,giro);
  ovalo(g,0,.19,1.97,1.36,cobre);
  ovalo(g,0,-.06,1.87,1.21,miel);
  ovalo(g,-.43,-.41,1.25,.66,'#ffd579');
  for(const i of [-1,0,1])puntos(g,[i*.8-.32,-1.03,i*.8+.02,-.69,i*.8+.23,-.21],crema,.36);
  g.restore();
}
function gorra(g,x,y,k,r){
  mover(g,x,y,k,r);
  ovalo(g,-.11,.17,2.17,1.21,'#173973');
  ovalo(g,-.13,0,2.04,1.18,'#237ce0');
  puntos(g,[-.98,.82,.01,-1.05,.82,.88],'#62c1fe',.18);
  ovalo(g,-.04,-1.19,.35,.26,miel);
  ovalo(g,.67,.98,2.94,.42,'#874123');
  ovalo(g,.66,.84,2.89,.34,'#ffcf48');
  estrella(g,1.06,-.09,.57,crema);
  g.restore();
}
function canasta(g,x,y,tam,giro=0){
  mover(g,x,y,tam,giro);
  puntos(g,[-2.9,-.67,2.9,-.67,2.31,1.26,1.64,1.67,-1.64,1.67,-2.38,1.28],tinta);
  puntos(g,[-2.67,-.57,2.68,-.57,2.17,1.04,1.59,1.39,-1.55,1.39,-2.19,1.09],'#d5752d');
  for(let i=-2;i<=2;i++)puntos(g,[i*.96,.04,i*.76,1.13],miel,.27);
  puntos(g,[-2.83,-.67,2.84,-.67],crema,1);
  puntos(g,[-1.94,-.66,0,.99,1.97,-.66],cereza);
  puntos(g,[-.98,-.68,0,.23,1.04,-.68],crema,.36);
  g.restore();
}
function viento(g,t,w,sube){
  const aire=suave(t,.7,1.9)-suave(t,6,8);
  if(aire<=0)return;
  for(let i=0;i<13;i++){
    const q=(t*(.42+.029*(i%4))+i*.37)%1;
    const x=sube?-.5*w+(i*17.04)%w+2*Math.sin(t*4+i):w*(q-.5);
    const y=sube?-q*28:-2-(i*4.44)%16+Math.sin(q*6+i)*1.37;
    mover(g,x,y,.9,sube?i+t*4:.36*Math.cos(q*6+i));
    g.globalAlpha*=aire*Math.sin(q*pi);
    if(i<4)puntos(g,[-5,-.47,-3,-.12,0,0,1,-.16],crema,.28);
    else puntos(g,[-1,0,.05,-.54,1,.16,.41,.56],['#ffdd62','#ff8640','#fff4ab'][i%3]);
    g.restore();
  }
}
function sorpresa(g,x,y,t){
  const p=tramo(t,0,1);
  if(p===0||p===1)return;
  mover(g,x,y,Math.sin(pi*p),.13);
  puntos(g,[-2,0,-3.6,-1.57,.03,-.8,0,-3.56,1.75,-.24,3.61,-2.42],miel,.62);
  g.restore();
}

function seFueElPan(g,t,a,b,c,gato){
  const tilt=.75*arco(t,1.3,3.1);
  const vuelco=1-.48*arco(t,2,5);
  const bandeja=a.x+2.14;
  ovalo(g,bandeja,a.y-3.01,3.71,.73,'#194571');
  ovalo(g,bandeja,a.y-3.24,3.62,.52,'#81dcd4');
  for(let i=0;i<3;i++){
    const inicio=1.78+i*.47;
    const termina=i===2&&gato?8.09:5.53+i*.88;
    const q=suave(t,inicio,termina);
    const alto=arco(t,inicio,termina);
    const caeEnCabeza=i===2&&gato;
    // La cesta se inclina a la izquierda. Los bollos despegan por el
    // hueco entre las dos caras antes de separarse en el aire.
    const x0=b.x-1-(1-i)*1.59;
    const x1=caeEnCabeza?b.x:bandeja+(i===0?-1.63:i===1?1.39:0);
    const hueco=b.x-5.18-1.24*i;
    const sale=suave(t,inicio,inicio+.65);
    const cae=suave(t,termina-1.04,termina);
    const x=unir(unir(x0,hueco,sale),x1,cae);
    const y0=b.y-3.8+.24*Math.abs(1-i);
    const y1=caeEnCabeza?b.y-10.23:a.y-(i===2?5.54:4.09);
    const y=unir(y0,y1,q)-alto*(10.2+3.62*i)-1.24*arco(t,termina,termina+.53);
    bollo(g,x,y,.78+alto*.41+(caeEnCabeza?.37*q:0),-.23+i*.17-q*pi*2);
  }
  canasta(g,b.x-1,b.y-2.63,vuelco,-tilt);
  // Un bote en el aire y la gorra aterriza en el gato. En la versión
  // breve vuelve al dueño con la visera al revés.
  const vuelo=tramo(t,1.47,7.54);
  const destino=gato?c:b.x;
  const x=unir(b.x,destino,suave(t,3.94,7.34))+Math.sin(vuelo*2*pi)*3.45;
  const y=unir(b.y-9.42,gato?-5.39:b.y-9.42,vuelo)-18.9*arco(vuelo,0,1)-1.73*arco(t,7.54,8.25);
  gorra(g,x,y,1-.18*vuelo,2*pi*vuelo-.11+(gato?.14:.36)*vuelo);
  sorpresa(g,a.x,a.y-12.6,t-1.45);
  sorpresa(g,b.x,b.y-11.17,t-1.91);
  if(gato)sorpresa(g,c,-8.15,t-7.52);
}

function globoDePan(g,x,y,k,t){
  mover(g,x,y,k,Math.sin(t*2.86)*.089);
  // Dos bollitos, una corteza dorada y tres cortes de greña.
  for(const lado of [-1,1]){
    ovalo(g,lado*4.31,-3.77,2.45,2.5,cobre);
    ovalo(g,lado*4.36,-3.98,2.27,2.18,miel);
    ovalo(g,lado*4.37,-3.96,1.41,1.41,cobre);
  }
  ovalo(g,0,.21,6.38,5.81,tinta);
  ovalo(g,0,.12,6.22,5.65,cobre);
  ovalo(g,0,-.36,6.06,5.36,'#ed8428');
  ovalo(g,-.31,-.67,5.67,4.95,'#ffa532');
  ovalo(g,-.46,-1.18,4.91,4.19,'#ffc75b');
  for(const i of [-1,0,1]){
    const x=i*1.81,y=Math.abs(i)*.37;
    puntos(g,[x-.73,-4.57+y,x-.05,-3.97+y,x+.42,-3.1+y],crema,.54);
  }
  ovalo(g,0,1.43,2.29,1.66,crema);
  for(const i of [-1,1]){
    ovalo(g,i*2.59,-.21,.53,.63,tinta);
    ovalo(g,i*2.59-.11,-.41,.19,.19,crema);
    ovalo(g,i*3.74,1.19,.86,.45,'#f17446');
    puntos(g,[0,1.38,.62*i,1.95,1.27*i,1.65],tinta,.31);
  }
  ovalo(g,0,.94,.86,.56,tinta);
  g.restore();
}

// Las patas se apoyan sobre el borde de la cesta. El casco y las
// gafas van encima de las orejas, con los ojos siempre a la vista.
function aviador(g,t,x,y){
  const asoma=suave(t,1.61,2.85)-suave(t,11.42,12.63);
  if(!asoma)return;
  mover(g,x,y-.65-2.54*asoma,asoma,-.09+.09*Math.sin(t*3.9));
  const pelo='#392236',turquesa='#7ff6eb';
  puntos(g,[1.05,1.24,3.37,.63,4.86,.77+.52*Math.sin(t*10),4.37,1.41,5.15,2.1,2.82,1.61,1.1,2.22],cereza);
  ovalo(g,0,1.81,1.87,1.5,pelo);
  for(const s of [-1,1]){
    puntos(g,[s*.49,-1.62,s*2.01,-3.13,s*2.21,-.29],pelo);
    puntos(g,[s*1.14,-1.21,s*1.86,-2.27,s*1.9,-.95],'#ff946e');
  }
  ovalo(g,0,0,2.33,1.86,pelo);
  for(const s of [-1,1]){
    const v=s*.91;
    ovalo(g,v,-1.37,1.06,.91,miel);
    ovalo(g,v,-1.39,.85,.64,'#146c91');
    ovalo(g,v-.17,-1.64,.38,.22,turquesa);
    ovalo(g,v-.14,.1,.31,.39,crema);
    ovalo(g,s*.33-.16,.84,.51,.41,'#ffd09e');
  }
  ovalo(g,-.15,.53,.28,.21,'#ff8185');
  g.restore();
}
function porLasNubes(g,t,b,c,h,piloto){
  const infla=suave(t,1.04,3.54)-suave(t,11.64,13.46);
  const vaiven=infla*1.78*Math.sin(t*2.54);
  const nudo=-1.86-h;
  const arriba=unir(nudo-1.73,nudo-13.91,infla);
  const k=.25+.75*infla+.13*arco(t,3.17,3.69);
  for(const i of [-1,1]){
    puntos(g,[c+i*2.28,nudo,c+vaiven+i*k*4,arriba+k*3.64],tinta,.48);
    puntos(g,[c+i*2.28,nudo,c+vaiven+i*k*4,arriba+k*3.64],crema,.22);
  }
  // La cuerda nace de la mano del repartidor. Cede al aterrizar.
  const mano=b.x+(b.sorpresa?3.44:2.25);
  const dy=b.y-(b.sorpresa?5.14:2.76);
  const curva=[mano,dy,mano+1.8,dy+unir(1,-2,h/10.6),c-2.32,nudo];
  puntos(g,curva,tinta,.52);puntos(g,curva,miel,.28);
  globoDePan(g,c+vaiven,arriba,k,t);
  if(piloto)aviador(g,t,c,nudo);
  canasta(g,c,nudo,1.12);
  if(piloto&&t>2.25&&t<12.12){
    for(const i of [-1,1])ovalo(g,c+i*1.48,nudo-.69,.55,.64,'#ffa85c');
  }
  sorpresa(g,b.x,b.y-11.94,t-2.01);
  if(h>2)for(let i=0;i<3;i++){
    const p=(i/3+t*.54)%1;
    estrella(g,c+Math.sin(i*7.9+2*p)*4.1,nudo+2.7+h*p*.74,.86*Math.sin(pi*p),crema);
  }
}

export function dibujarBroma(g,base,vientoActual,pintar){
  const {t,nivel,duracion}=vientoActual;
  const {osos,gato,cesta,altura}=reparto(base,nivel,t);
  const {iz,der,k,y,u}=base;
  const op=suave(t,0,.52)-suave(t,duracion-.66,duracion);
  g.save();
  g.lineCap=g.lineJoin='round';
  g.globalAlpha=op;
  mover(g,(iz+der)/2,y,k);
  viento(g,t,(der-iz)/k,nivel>0);
  g.restore();
  const locales=[];
  if(nivel>0)ovalo(g,cesta,y,3.1*k,.59*k,'#18203255');
  for(const oso of gato&&nivel<0?[...osos,gato]:osos){
    pintar(g,oso);
    locales.push({x:(oso.x-iz)/k,y:(oso.y-y-oso.salto*oso.k*u)/k,sorpresa:oso.sorpresa});
  }
  const [a,b]=locales,c=(cesta-iz)/k;
  mover(g,iz,y,k);
  if(nivel<0)seFueElPan(g,t,a,b,c,gato);
  else porLasNubes(g,t,b,c,altura,gato);
  g.restore();
  g.restore();
}
