// Los juguetes y los útiles se dibujan donde los sostienen las patas.
// Todas las figuras se reutilizan desde el telar de la calle.
import {puntos,ovalo,estrella} from './arte-calle-viva.js';
import {elenco,patio,primerPlano,escenificar,orilla,lance} from './recreo.js';
import {lugarTaller} from './taller-calle.js';
import {taller} from './arte-taller-calle.js';
import {dibujarCuento} from './cuentos-calle.js';
const tinta='#382633',cuero='#84442c',teja='#bc5838',oro='#ffbb42',rojo='#ef3544',hoja='#12836c';
const azul='#286090',hielo='#91e5fa',luz='#fff6d6',leche='#fffef2',mar='#18bcca';
const par=[-1,1],pi=Math.PI;
const onda=t=>.5-.5*Math.cos(pi*t);
const suave=t=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u);};
const animar=(t,a,b)=>suave((t-a)/(b-a));
function dibujo(ctx){
  const o=(x,y,r,c,h=r)=>ovalo(ctx,x,y,r,h,c);
  const l=(p,c,w)=>puntos(ctx,p,c,w);
  const a=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const en=(x,y,k,fn,vuelta=1)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(k*vuelta,k);fn();ctx.restore();
  };
  const sombra=(x,w)=>o(x,-.1,w,'#16203d55',.7);
  const mano=(v,fn)=>en(v.x,v.y,v.unidad,fn,v.lado);
  const g={ctx,o,l,a,en,sombra,mano,mapa,lente,taza,fogon};
  const destello=(x,y,r)=>estrella(ctx,x,y,r,leche);
  g.destello=destello;
  return g;
}

function mapa(g,f=0){
  const {o,l}=g;
  l([-3.6,-1.53,-1.1,-1.82,1,-1.14,3.47,-1.61,3.64,1.8,1,2.26,-1.13,1.77,-3.47,2.15],cuero);
  l([-3.47,-1.75,-1.13,-1.97,-1.04,1.35,-3.43,1.84],luz);
  l([-1.13,-1.97,1,-1.43,1,1.96,-1.04,1.35],'#f7c887');
  l([1,-1.43,3.29,-1.83,3.56,1.46,1,1.96],leche);
  l([-2.99,.7,-2.49,-.47,-1.07,.3,-.17,-.51,.76,.64,2.31,-.71],hoja,.33);
  o(2.31,-.71,.48,rojo);o(2.31,-.71,.22,leche);
  if(f)g.destello(2.31,-1.15,1.25*f);
}
function lente(g,t=0){
  const {o,l,a}=g;
  l([-2.39,-.83,-1.12,-.96,-.93,-1.7,.69,-1.62,1,-.83,2.4,-.83,2.45,1.26,-2.4,1.19],tinta);
  a(-2.27,-.39,4.56,.75,'#7b5a4e');
  a(-1.96,-.68,.75,.49,oro);
  o(.47,.03,1.39,cuero);o(.47,-.02,1.28,oro);
  o(.47,-.02,1.02,'#123e59');o(.47,-.05,.6,mar);o(.26,-.44,.33,leche);
  if(t>0)g.destello(-1.65,-1,2.3*t);
}
function veleta(g,t,cantidad=4){
  const {ctx,l,o}=g;
  l([0,0,0,-4.18],cuero,.52);l([-.1,0,-.1,-4.18],oro,.17);
  ctx.save();ctx.translate(0,-4.17);ctx.rotate(t);
  for(let i=0;i<cantidad;i++){
    ctx.rotate(pi/2);
    l([0,0,-1.5,-1.88,.21,-3.18,.82,-1.74],[oro,mar,rojo,hoja][i]);
    l([0,0,.21,-3.18,.82,-1.74],i%2?hielo:luz);
  }
  o(0,0,.73,cuero);o(-.1,-.1,.54,oro);
  ctx.restore();
}
function cojin(g){
  const {o,l}=g;
  l([-2.74,-1.72,-.91,-1.3,2.68,-1.55,2.44,.48,2.68,1.34,1.33,1.12,-2.77,1.47,-2.41,.03],'#4b5098');
  o(0,-.24,2.39,'#a19ae3',1.42);
  l([-2.3,.71,.02,.92,2.32,.66],leche,.21);
  estrella(g.ctx,.58,-.32,.89,luz);
}
function brujula(g,t){
  const {o,ctx,l}=g;
  o(0,0,1.73,cuero);o(.08,-.12,1.51,oro);o(.08,-.1,1.16,azul);
  ctx.rotate(.65+.53*Math.sin(t*2.4));
  l([-.43,0,0,-1.53,.45,0],rojo);l([-.43,0,0,1.37,.45,0],leche);o(0,0,.24,oro);
}
function vapor(g,t,c=leche){
  const {ctx,l}=g;
  for(let j=0;j<2;j++){
    const p=(t*.56+j*.51)%1,x=-.74+j*.94,y=-2.4*p;
    ctx.save();ctx.globalAlpha*=Math.sin(pi*p);
    l([x,y,x+.37,y-.62,x-.14,y-1.16,x+.37,y-1.81],c,.32);
    ctx.restore();
  }
}
function taza(g,t,c=rojo){
  const {o,l,en}=g;
  o(1.88,-.18,1.09,c);o(1.86,-.21,.6,luz);
  l([-1.91,-1.56,1.97,-1.56,1.53,.76,.89,1.34,-.99,1.34,-1.63,.67],c);
  o(0,-1.53,1.94,luz,.48);o(0,-1.44,1.61,cuero,.33);
  estrella(g.ctx,-.1,-.27,.8,leche);
  en(.21,-1.72,.93,()=>vapor(g,t));
}
function porterias(g,t){
  const {l,o,a,ctx}=g;
  const m=onda(t/2.65),vuelo=Math.abs(Math.sin(pi*t/2.65));
  for(const lado of par){
    const x=11.4*lado;
    l([x,-.51,x,-6.62,x+1.66*lado,-6.24,x+2.8*lado,-.51],'#46304c47');
    for(let i=1;i<5;i++)l([x,-i*1.24,x+lado*(2.82-.21*i),-i*1.24+.24],'#fff7dc9e',.18);
    l([x,-.2,x,-6.64,x+1.67*lado,-6.18,x+2.96*lado,-.44,x,-.22],luz,.45);
    for(let i=0;i<3;i++)a(x-.28,-6.15+2*i,.56,.92,rojo);
  }
  l([-11.44,.39,0,.67,11.44,.4],'#fff1c69c',.29);
  g.sombra(7*(2*m-1),1.59-.45*vuelo);
  ctx.translate(7*(2*m-1),-1.63-4.11*vuelo);
  ctx.rotate(t*3.07);
  o(0,0,1.69,tinta);o(.04,-.06,1.48,leche);
  for(let i=0;i<5;i++){ctx.rotate(pi*.4);o(0,-1.36,.41,'#31506b',.33);}
  l([0,.81,-.76,.14,-.52,-.68,.52,-.68,.75,.12],tinta);
}
function muñeco(g,t){
  const {o,l,a}=g;
  for(const lado of par){
    l([lado*1.81,-3.1,lado*3.71,-4.64,lado*4.07,-5.91],cuero,.38);
    l([lado*3.71,-4.64,lado*4.67,-4.9],cuero,.29);
  }
  o(0,-.29,4.37,'#9fe4fc',.77);o(.32,-.48,3.83,leche,.55);
  o(0,-2.85,3.07,hielo,2.86);o(-.29,-3.07,2.78,leche,2.69);
  for(let i=0;i<2;i++)o(-.39,-1.62-1.32*i,.33,tinta);
  l([-1.95,-4.72,.34,-4.16,1.63,-4.49,2.62,-3.04],rojo,1.17);
  l([1.28,-4.54,2.5,-2.91],oro,.4);
  o(.13,-6.77,2.36,hielo,2.01);o(-.16,-6.99,2.15,leche,1.92);
  for(const lado of par)o(-.33+lado*1.06,-7,.31,tinta);
  a(-1.75,-10.42,3.41,2.45,azul);a(-2.47,-8.41,5,.73,tinta);a(-1.72,-9.11,3.37,.64,rojo);
  const q=animar(t,6.9,9.6);
  l([-.67-(1-q)*4,-6.68+(1-q)*4,-3.38-(1-q)*4,-6.12+(1-q)*4,-.32-(1-q)*4,-5.86+(1-q)*4],'#ff720f');
  for(let i=0;i<7;i++){
    const f=(t*.28+i*.28)%1;
    o(-4.64+(i*5.1%10)+Math.sin(t+i),-13+12.29*f,.22,leche);
  }
}

function fogon(g,t){
  const {a,l,o,en}=g;
  const giro=(t%6)/6;
  // Sobre el fogón: la pupusa sube, se voltea, y termina en el plato.
  a(-3.62,-2.45,5.66,2.27,cuero);
  a(-3.79,-2.16,5.96,.52,teja);
  o(-1,-.82,1.36,tinta,.82);
  for(const i of [-1,0,1])o(-.91+.42*i,-.66,.36,i?rojo:oro,.57+.22*Math.sin(t*6+i));
  o(-.88,-2.53,3.42,tinta,.8);o(-.88,-2.79,3.42,'#485666',.64);
  o(3.02,-.63,2.6,cuero,.72);o(3.04,-.91,2.6,luz,.76);
  o(3.17,-1.1,1.86,'#e59044',.51);
  const p=animar(giro,.18,.64),q=animar(giro,.69,.98),r=Math.sin(pi*p);
  en(-.94+q*4.1,-3.17-r*2.96+1.85*q-1.09*Math.sin(q*pi),1,()=>{
    const alto=.63*Math.abs(Math.cos(pi*p))+.14;
    o(0,0,1.88,'#dd872e',alto);
    o(.03,-.16,1.77,p>.5?oro:luz,alto*.91);
    o(-.34,-.23,.43,p>.5?cuero:oro,.16);
    o(.92,-.31,.32,p>.5?teja:oro,.15);
  });
  en(1.21,-3.1,.76,()=>vapor(g,t));
  l([4.03,-1.33,4.99,-1.96,4.33,-1.17],hoja,.46);
}
function pescar(g,base,guia,t){
  const {l,o,ctx,en}=g;
  const {k}=base;
  const {inicio,mano,x,y,nado,lanza,salto,punta,alto}=lance(base,guia,t);
  l([inicio-1.36*k,mano+1.5*k,inicio,mano,punta,alto],tinta,k*.57);
  l([inicio,mano,punta,alto],oro,k*.28);
  o(inicio,mano,.55*k,luz);
  o(inicio-.61*k,mano+.82*k,.62*k,tinta);
  o(inicio-.61*k,mano+.82*k,.39*k,oro);
  l([punta,alto,x,y-k*(1.36+lanza*2)],leche,k*.18);
  en(x,y,k,()=>{
    for(let i=0;i<2;i++){
      const u=(t*.92+i*.5)%1;
      ctx.save();
      ctx.globalAlpha*=1-u;
      ctx.beginPath();ctx.ellipse(0,0,1+3.2*u,.28+1.13*u,0,0,2*pi);
      ctx.lineWidth=.25;ctx.strokeStyle=hielo;ctx.stroke();ctx.restore();
    }
    o(0,-.67-2.06*lanza,.88,rojo);
    o(0,-.98-2.06*lanza,.84,leche,.33);
    if(salto>0){
      ctx.save();
      ctx.globalAlpha*=Math.min(1,5*salto);
      ctx.translate(-4.64+9.28*animar(nado,.41,.8),1.01-6.1*salto);
      ctx.rotate((nado-.59)*8);
      l([-1.4,0,-3.28,-1.24,-3.34,1.1],rojo);
      o(0,0,2.04,oro,1.13);o(.85,-.21,.34,tinta);
      l([-.48,-.8,.19,-1.7,-1.54,-1.08],'#ff743d');
      l([.15,.8,-.84,1.54,-.57,.35],'#ff743d');
      ctx.restore();
    }
  });
}
function cubeta(g,t){
  const {ctx,o,l}=g;
  ctx.rotate(.065*Math.sin(2.1*t));
  l([-1.81,1.14,-.94,-.06,.96,-.06,1.82,1.14],cuero,.33);
  l([-1.96,.94,1.96,.94,1.47,3.24,.41,3.41,-1.49,3.24],tinta);
  l([-1.77,1.13,1.74,1.13,1.34,3.02,-1.32,3.02],'#2380ac');
  o(0,.99,2,oro,.5);
  o(0,1,1.61,'#225579',.31);
  o(.46*Math.sin(t*2),1,.78,hielo,.17);
  l([-.88,1.74,-.69,2.73],hielo,.34);
  o(.59,2.23,.41,oro,.27);
  l([.92,2.25,1.2,1.91,1.2,2.62],oro);
  o(0,-.07,.6,leche);
}
function cuerpo(g,oso,t,id){
  const {en,mano,o,l}=g;
  mano(oso,()=>{
    const objeto=oso.tipo;
    const paseo=id==='paseo';
    if(objeto==='guia'){
      if(id==='mapa')en(1.5,-2.78,1,()=>mapa(g,onda(t*.89)));
      if(id==='chocolate')en(1.93,-3.18-.56*onda(t),.92,()=>taza(g,t));
      if(paseo)en(1.64,-2.83,.85,()=>brujula(g,t));
    }
    if(objeto==='mameluco'&&id==='pesca')en(2.36,-2.97,.78,()=>cubeta(g,t));
    if(objeto==='mameluco'&&paseo)en(2.27,-1.21,.49,()=>veleta(g,2.04*t));
    if(objeto==='grande')en(1.8,-2.68-.42*onda(t),.97,()=>lente(g,onda(t*.56)**8));
    if(id==='siesta'||paseo&&objeto==='chico')en(2.7,-2.96,.72,()=>cojin(g)); // delante de la mano: sobre la barriga parecía una camisa
    if(objeto==='chico'&&id==='comal'&&t>10){
      o(1.61,-2.77,2.1,leche,.53);
      o(1.66,-3.13,1.88,oro,.55);
      l([.49,-3.33,1.22,-3.06,2.31,-3.38],teja,.27);
    }
    o(2.31,-2.4,.52,luz);
  });
}
function escenaDeFamilia(g,base,t,id,pintar) {
  const {ctx,en,o}=g;
  const {k,x,y,u}=base;
  const cama=id==='siesta',pesca=id==='pesca'&&base.lago;
  const osos=pesca?orilla(base,t):elenco(id,base,t);
  if(cama){
    en(x,y,k,()=>{
      o(0,0,11.72,cuero,1.93);o(0,-.27,11.45,'#884774',1.79);o(0,-.28,10.24,'#ee816f',1.36);
    });
  }
  for(const v of osos){
    v.unidad=v.k*u;
    if(cama){
      v.sueno=t>2.73&&t<17.3;
      v.inclina=v.sueno?.17+.04*Math.sin(t*1.7):0;
      v.gesto='';
    }
    if(id==='futbol'){
      const chuta=Math.max(0,1-Math.abs(onda(t/2.65)-(v.rol?1:0))*6);
      v.inclina=-.1*chuta;
      v.y-=chuta*v.unidad*.7;
    }
    pintar(ctx,v);
    cuerpo(g,v,t,id);
    if(cama&&v.sueno){
      en(v.x,v.y,v.unidad,()=>{
        const p=(t*.39+v.rol*.63)%1;
        ctx.translate(-2.29-p*1.68,-10-p*2.47);
        ctx.globalAlpha*=Math.sin(pi*p);
        g.l([-.69,-1,.73,-1,-.74,.64,.88,.64],leche,.34);
      });
    }
  }
  if(pesca)pescar(g,base,osos[0],t);
  if(id==='comal')en(x,y,k,()=>fogon(g,t));
  if(id==='futbol')en(x,y,k,()=>porterias(g,t));
  if(id==='nieve')en(x,y,k,()=>muñeco(g,t));
}

export function prepararRecreo(obra,plan,ctx){
  const plaza=patio(obra),base=primerPlano(plaza),g=dibujo(ctx);
  const familia=plan.actividad==='pesca'&&base.lago?plaza:base;
  const episodio=escenificar(plan.episodio);
  const sala=lugarTaller(plan.taller,base,obra.fijos);
  function pintarTurno(q,pintar,foco,senales){
    if(q.luz<=0||base.k<=0)return;
    ctx.save();
    ctx.globalAlpha=q.luz;
    ctx.lineCap=ctx.lineJoin='round';
    if(q.escena==='taller')taller(g,sala,plan.taller,q.t,pintar,senales);
    else if(q.escena==='cuento')dibujarCuento(g,base,episodio,q.t,pintar,foco);
    else escenaDeFamilia(g,familia,q.t,plan.actividad,pintar);
    ctx.restore();
  }
  return pintarTurno;
}
