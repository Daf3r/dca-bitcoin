// En la plaza, el mismo oficio se lee por el gesto y su herramienta.
// Las coordenadas locales toman el ancho de la pata como unidad.
import {FIGURAS_CIELO} from './arte.js';
import {sociedad} from './taller-calle.js';

const noche='#112c45',tinta='#362333',oro='#ffc449',miel='#ea8333',azul='#35a7ca',hielo='#b0e7fe';
const papel='#fff8dc',cobre='#a04b2f',uva='#693043',sol='#ffdb75',verde='#0aa384',rojo='#ec3448';
const pi=Math.PI,tope=x=>Math.min(1,Math.max(0,x));
const sube=(t,a,b)=>{const q=tope((t-a)/(b-a));return q*q*(3-2*q);};
const asa=[[-5,-1],[-3.48,-1.4],[-1.93,-.79],[-.66,.37],[.05,2.17],[3.97,1.96],[4.96,-.5]];
const osa=[0,1,2,3,4,5,6,3];

// La tiza y el puntero llegan al siguiente vértice al mismo tiempo.
function dibujar(g,puntos,orden,n,color,grosor){
  let [x,y]=puntos[orden[0]];
  for(let j=1;j<=Math.min(Math.ceil(n),orden.length-1);j++){
    const [a,b]=puntos[orden[j]],p=tope(n-j+1);
    const u=x+(a-x)*p,v=y+(b-y)*p;
    g.l([x,y,u,v],color,grosor);
    x=u;y=v;
  }
  return [x,y];
}

function aula(g,t){
  const {a,o,l,sombra}=g;
  sombra(0,6.9);
  for(const i of [-1,1]){
    l([5.37*i,-.28,4.36*i,-8],tinta,.98);
    l([5.32*i,-.49,4.36*i,-8],cobre,.59);
  }
  a(-6.77,-11.78,13.54,9.64,uva);
  a(-6.71,-11.98,13.42,9.07,'#da8446');
  a(-6.27,-11.52,12.54,8.11,'#12514e');
  a(-6.71,-11.99,13.42,.28,'#ffda83');
  a(-6.76,-3.43,13.52,.55,'#f6bb6d');
  a(-5.32,-3.87,1.45,.47,'#ef8881');
  a(3.23,-4.12,1.84,.65,uva);
  a(3.23,-4.22,1.84,.23,oro);
  for(const i of [-1,1])o(i*6.48,-11.7,.14,uva);
  g.en(0,-9.04,.99,()=>{
    const pasos=sube(t,.56,8.45)*7,q=sube(t,8.95,13.28);
    const [x,y]=dibujar(g,asa,osa,pasos,'#a6fcdf',.17);
    asa.forEach(([cx,cy],i)=>{
      o(cx,cy,i<=pasos?.35:.24,i<=pasos?sol:papel);
      if(Math.abs(i-pasos)<.27)g.destello(cx,cy,.62);
    });
    const montes=[[-5.9,4.9],[-3.65,2.49],[-2.63,3.37],[-1.37,1.86],[.86,4.16],[2.78,2.91],[5.66,4.92]];
    const [px,py]=dibujar(g,montes,[0,1,2,3,4,5,6],6*q,'#69e5db',.37);
    if(t>13){
      l([-4.25,3.18,-3.53,3.26,-3.14,2.99],papel,.27);
      l([-2.1,2.73,-1.65,2.7,-1.22,3,-.77,2.51],papel,.28);
      g.destello(2.73,-.89,.56);
    }
    if(t<14.4){
      const cx=t<8.9?x:px,cy=t<8.9?y:py;
      l([-7.78,5.57,cx,cy],'#6a3624',.42);
      l([-7.78,5.51,cx,cy],'#deb77f',.22);
      o(cx,cy,.39,papel);
    }
  });
}

function semaforo(g,t,avanza){
  const {l,a,o,sombra,en,ctx}=g;
  sombra(0,4.38);
  a(-.69,-10.07,1.38,9.65,tinta);
  a(-.28,-10,.42,9.55,'#a86853');
  a(-2.22,-1.09,4.44,1.05,uva);
  a(-1.43,-1.63,2.86,.74,cobre);
  const paso=avanza&&t>1.18;
  en(0,-7.31,1,()=>{
    ctx.rotate(paso?-.91:0);
    a(-.47,-.74,4.54,1.32,uva);
    a(-.46,-.88,4.46,1.26,rojo);
    a(2.21,-.88,.87,1.26,papel);
  });
  l([-2.41,-6.12,-2.34,-11.48,-1.57,-12.52,1.4,-12.52,2.29,-11.45,2.27,-6.1],oro);
  l([-2.05,-6.45,-1.99,-11.24,-1.3,-12.16,1.23,-12.16,1.9,-11.26,1.9,-6.45],noche);
  for(const i of [0,1]){
    const c=i?'#55f7ae':'#ff6355',y=-10.7+i*2.76;
    const on=i===Number(paso);
    if(on)o(0,y,2+.15*Math.cos(t*3),c+'44');
    o(0,y,1.23,tinta);o(0,y,1.01,on?c:'#39455c');
    if(on)o(-.26,y-.21,.44,papel);
  }
  // Un silbato y una maleta con la chapa del destino.
  a(2.14,-2.74,2.14,1.46,tinta);
  a(2.49,-2.41,1.42,.76,sol);
  a(1.19,-2.17,4.03,2.1,cobre);a(1.19,-2.17,4.03,.55,miel);
  a(1.78,-2.17,.43,2.1,oro);a(4.13,-2.17,.43,2.1,oro);
  o(3.15,-1.14,.56,papel);o(3.15,-1.14,.33,azul);
}

function boleto(g,t){
  const {ctx,a,o,l}=g;
  ctx.rotate(Math.sin(3*t)*.11-.27);
  a(-1.9,-1.08,3.8,2.25,cobre);a(-1.9,-1.18,3.8,2.17,papel);
  a(1.08,-1.18,.51,2.17,rojo);
  l([-1.5,.31,-.34,-.79,.57,.31],verde);
  o(-1.08,-.55,.24,oro);
}
function banderin(g,t,paso){
  const {ctx,l,o}=g;
  ctx.rotate(-.19+.38*Math.sin(t*3));
  l([0,.06,1.24,-3.54],cobre,.38);
  l([1.16,-3.2,3.83,-2.27,3.02,-1.5,3.05,-.56,.53,-1.4],paso?verde:rojo);
  o(1.24,-3.64,.35,oro);
}

function dibujoCeleste(g,{cielo,meteoros},t) {
  const {o,ctx,l}=g;
  o(0,0,4.79,uva);o(0,-.11,4.67,sol);
  o(0,-.11,4.31,noche);
  if(cielo==='eclipse'){
    o(0,0,2.9,'#dd6145');o(-.59,.09,2.31,'#af423d');
    o(1,-.8,.78,'#963643');o(.29,1.44,.48,'#a04538');
    o(1.71,1.31,.46,'#de8b46');
  }else{
    const [pts,lineas]=cartas[cielo];
    ctx.save();
    ctx.rotate(.11*Math.sin(t*.29));
    for(const orden of lineas)dibujar(g,pts,orden,(orden.length-1)*sube(t,.88,10),'#82cbdc',.18);
    pts.forEach(([x,y,r],i)=>o(x,y,r,i===5&&cielo==='alacran'?'#ffa17b':papel));
    ctx.restore();
  }
  if(meteoros){
    const p=(t/2.6)%1;
    ctx.save();ctx.globalAlpha*=Math.sin(pi*p);
    l([3.64-3*p,-3.4+1.7*p,1.04-3*p,-1.91+1.7*p],azul,.34);
    g.destello(1.1-3*p,-1.98+1.7*p,.71);
    ctx.restore();
  }
}
const cartas={
  osa:[asa.map(([x,y])=>[x*.72,y*.72,.31]),[osa]],
  orion:[FIGURAS_CIELO.orion.slice(0,10).map(([x,y,r])=>[(x-.26)*5.69,(y-.32)*5.69,.25*r]),
    [[0,2,1,5,4,3,0],[3,8],[5,9],[4,6,7]]],
  alacran:[FIGURAS_CIELO.alacran.map(([x,y,r])=>[(x-.17)*5.18,(y-.03)*5.18,.24*r]),
    [[3,0,1,2,4,5,6,7,8,9,10,11,12,13,14,15]]],
};

function telescopio(g,oficio,t){
  const {o,l,a,en,ctx,sombra}=g;
  sombra(-1.69,6.07);
  // Planisferio sobre un trípode y otro ajustable para el catalejo.
  for(const s of [-1,1]){
    l([3.66,-5.19,3.66+s*2.18,-.35],tinta,.79);
    l([3.65,-5.19,3.67+s*2.18,-.51],miel,.39);
  }
  en(3.56,-6.32,.79,()=>dibujoCeleste(g,oficio,t));
  for(const i of [0,-1,1]){
    l([-2.51,-7.8,-2.52+3.29*i,-.46],uva,.88);
    l([-2.5,-7.8,-2.58+3.29*i,-.64],sol,.34);
  }
  o(-2.49,-7.72,1.17,uva);o(-2.56,-7.9,.81,oro);
  en(-2.6,-8.87,1,()=>{
    ctx.rotate(-.52-.092*Math.sin(t*1.22));
    a(-4.19,-.58,3.39,1.11,noche);
    a(-3.92,-.94,.61,1.91,azul);
    a(-2.63,-1.06,3.72,2.15,cobre);
    a(-2.64,-1.1,3.72,1.29,oro);
    a(-1.18,-1.42,5.14,2.94,'#155177');
    a(-1.18,-1.42,5.14,.88,azul);
    a(-.94,-1.04,4.7,.23,hielo);
    for(const x of [-1.46,2.25,3.9])a(x,-1.59,.53,3.32,oro);
    o(4.44,-.05,.79,sol,1.96);o(4.66,-.07,.57,azul,1.58);
    if(t%3<.79)g.destello(4.91,-.63,1.13*Math.sin(pi*(t%3)/.8));
  });
}


function repique(g,{x,y,k},campana,t){
  const {ctx,en,o,l}=g;
  const [u,v]=campana??[x-23*k,y-23*k];
  for(const i of [-1,1])for(let j=0;j<2;j++){
    const q=(t*1.07+j*.5)%1;
    en(u,v,k,()=>{
      ctx.globalAlpha*=1-q;
      ctx.beginPath();
      ctx.arc(0,0,1.93+3.43*q,-.83,.83);
      ctx.lineWidth=.63;ctx.strokeStyle=sol;ctx.stroke();
    },i);
  }
  for(let i=0;i<4;i++){
    const f=(t*.139+.71*i)%1;
    const a=u+(x-u+(i*3-4)*k)*f;
    const b=v+(.86*i-3.6*Math.sin(pi*f)+f*3)*k;
    en(a,b,k*(.78-i*.074),()=>{
      ctx.globalAlpha*=Math.min(1,f*10,(1-f)*6);
      const alas=1.42*Math.cos(16.7*t+i);
      l([-2,-alas,-.87,-.65*alas,0,0,.7,-.73*alas,1.97,-alas],papel,.62);
      o(0,0,.85,papel,.56);o(.43,-.14,.13,tinta);
      l([.6,0,.65,-.4,1.36,.06],oro);
    });
  }
}

function aves(g,t){
  for(const i of [-1,1]){
    const salta=Math.max(0,Math.sin(t*5+2*i));
    g.sombra(i*1.22,1.39);
    g.en(i*(1.36+.42*Math.cos(t*1.7)),-.84-salta,1,()=>{
      g.l([-.45,0,-1.84,-.71,-1.42,.33],uva);
      g.o(0,0,1.14,papel,.83);
      g.o(-.28,-.29,.82,'#c98a61',.56);
      g.o(.62,-.66,.89,uva);g.o(.85,-.82,.22,papel);
      g.l([1.27,-.82,2,-.41,1.24,-.35],oro);
    },-i);
  }
}

export function taller(g,base,oficio,t,pintar,{campana,paso}){
  const {x,y,k}=base;
  const [a,b]=sociedad(oficio,base,t);
  const {id}=oficio;
  if(id==='campana')repique(g,base,campana,t);
  pintar(g.ctx,a);
  pintar(g.ctx,b);
  g.en(x,y,k,()=>{
    if(id==='escuela')aula(g,t);
    if(id==='observatorio')telescopio(g,oficio,t);
    if(id==='campana')aves(g,t);
    if(id==='anden')semaforo(g,t,paso);
    if(id==='cafe')g.fogon(g,t);
  });
  if(id==='cafe'){
    g.mano(a,()=>g.en(.61,-2.88,.81,()=>g.taza(g,t)));
    g.mano(b,()=>g.en(.71,-2.94,.92,()=>{
      g.o(0,.15,2.31,cobre,.87);
      g.o(0,-.18,2.36,papel,.75);
      g.o(.38,-.52,1.74,oro,.55);
      g.o(-.52,-.83,1.39,miel,.5);
      g.l([.5,-1.41,1,-.87,1.6,-1.4,1.7,-.83,2.08,-1.25],verde,.33);
    }));
  }else if(id==='anden'){
    g.mano(a,()=>g.en(2.22,-3.67,.8,()=>banderin(g,t,paso)));
    g.mano(b,()=>g.en(.54,-2.73,.91,()=>boleto(g,t)));
  }else if(id==='observatorio'){
    g.mano(b,()=>g.en(.43,-2.81,.76,()=>g.mapa(g)));
  }else if(id==='escuela'){
    g.mano(b,()=>g.en(.37,-2.81,.68,()=>g.mapa(g)));
  }
}
