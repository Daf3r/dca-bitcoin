// Los objetos no aparecen terminados el lunes. Cada día se añade la
// pieza que corresponda al cuento del paseo, sin tener que abrirlo.
import {enLaMesa,viajeDePapel} from './recreo.js';
import {torogoz} from './costumbres-calle.js';

const tinta='#362838',madera='#88442d',cedro='#d97e38',oro='#ffc548',luz='#fff4c6',leche='#fffef2';
const rio='#23879c',cielo='#6ad5dc',hoja='#1a865e',rojo='#e94c3e',azul='#2d5785';
const pi=Math.PI;
const suave=t=>{const n=Math.max(0,Math.min(1,t));return n*n*(3-2*n);};
const paso=(t,a,b)=>suave((t-a)/(b-a));
const lados=[-1,1];

function mesa(g){
  const {a,l,sombra}=g;
  sombra(0,5.8);
  for(const i of lados){
    a(3.25*i-.47,-2.24,.92,2.2,madera);
    a(3.25*i-.43,-2.24,.33,1.94,cedro);
  }
  l([-4.5,-2,-3.94,-2.96,3.7,-2.96,4.52,-2],oro);
  a(-4.52,-2,9.04,.62,madera);
  a(-4.45,-2,8.91,.21,cedro);
}
function molino(g,estado,t){
  const {ctx,en,o,l,a}=g;
  const {dia:i}=estado;
  if(i<4)mesa(g);
  else {
    g.sombra(0,3.49);
    l([-2.48,0,-1,-7.69,1,-7.69,2.48,0],madera);
    l([-2.03,-.37,0,-7.42,1.75,-.37],cedro);
    l([-1.9,-1.93,1.79,-1.93],oro,.42);
  }
  const y=i<4?-5.65:-7.7;
  const angulo=i===0?-.41*Math.sin(1.4*t):i<4?.08*Math.cos(t):i===4?-.36+.8*Math.sin(t):t*(i===5?.73:2.8);
  en(i===0?1.57*Math.sin(t*1.4):0,y,1,()=>{
    ctx.rotate(angulo);
    o(0,0,3.1,madera);o(-.04,-.1,2.77,oro);
    o(0,0,2.36,cedro);o(0,0,2.09,luz);
    for(let n=0;n<4;n++){
      ctx.rotate(pi*.5);
      if(i>=1)o(0,-1.49,.43,tinta);
      if(i>=4){
        const k=i>=5||n===0?1:.54;
        en(0,0,k,()=>{
          l([-.34,-.22,-1.66,-4.32,-.19,-5.39,1.62,-3.89,.32,-.48],[rojo,cielo,oro,hoja][n]);
          l([0,-.21,-1.66,-4.32,-.23,-5.18],n%2?luz:'#ff993b');
          l([.01,-.4,-.23,-4.81],leche,.16);
        });
      }
    }
    o(0,0,.82,madera);o(-.08,-.07,.46,i<3?tinta:oro);
  });
  if(i===2||i===3){
    for(const lado of lados)en(2.39*lado,-2.64,1,()=>{
      ctx.rotate(.3*Math.cos(t*2.02));
      l([0,0,.53,-2.33,2.23,-3.22,1.93,-1.32],hoja);l([0,0,1.74,-2.28],luz,.18);
    },lado);
  }
  if(i===3){
    ctx.translate(0,y);ctx.rotate(-.72);
    a(-.3,-.54,4.6,.96,oro);a(3.54,-.54,.76,.96,rojo);
    l([-.3,-.54,-1.21,-.04,-.3,.42],madera);
  }
  if(i>=4){
    for(let n=0;n<3;n++){
      const q=(t*.38+n*.36)%1,y=-10+2.28*n,x=q*14.74-9;
      ctx.save();ctx.globalAlpha*=.84*Math.sin(q*pi);
      l([x,y,x+1.35,y-.21,x+2.79,y],leche,.29);ctx.restore();
    }
  }
}
function vidrio(g,n){
  const {l,a}=g;
  const c=[rojo,cielo,oro,hoja][n];
  a(-.99,-1.24,1.98,2.48,madera);a(-.76,-1.05,1.52,2.1,c);
  l([-.47,.01,.3,-.75],leche,.22);
}
function puente(g,estado,t,foco){
  const {ctx,l,o,a,en}=g;
  const i=estado.dia;
  o(0,-.18,6.5,'#166379',1.36);
  l([-4.42,.09,-2.23,-.11,2.49,-.01,4.63,-.26],cielo,.34);
  for(let j=-4;j<=4;j++){
    const y=-2.36+j*j*.076;
    a(j-.62,y,1.26,.91,madera);a(j-.58,y,1.12,.41,oro);
  }
  for(const lado of lados)a(3.8*lado-.35,-3.85,.7,3.61,cedro);
  if(i<2){
    for(let j=0;j<3;j++){
      const d=Math.cos(t*.67+j*.7)*2;
      o(d,-3.7-j*1.16,4.42,'#cedfecca',.74);
    }
    if(i===1)en(0,-3.36,1.1,()=>g.mapa(g,Math.sin(t)**2));
    return;
  }
  l([-1.4,-2.53,-1.4,-4.58,1.48,-4.58,1.48,-2.56],madera);
  a(-1.72,-8.68,3.42,4.89,tinta);
  for(const lado of lados)a(lado*1.62-.22,-8.6,.44,4.92,cedro);
  if(i>=3)for(let n=0;n<4;n++)en(n%2?.73:-.73,n<2?-7.34:-5.24,.82,()=>vidrio(g,n));
  l([-2.42,-8.46,-.63,-10.31,.65,-10.31,2.33,-8.46],madera);
  a(-2.39,-8.58,4.8,.36,oro);o(0,-10.36,.61,oro);
  if(i>=4){
    const llama=.74+.23*Math.sin(t*1.84);
    o(0,-6.28,1.02,oro,1.53);
    o(0,-6.06,.54,leche,1.07);
    const alfa=ctx.globalAlpha;
    foco(ctx,0,-6.3,6.6,llama*alfa);
    ctx.globalAlpha=alfa;
    if(i===6){
      for(let n=0;n<3;n++)o(.41*Math.sin(3.4*t+n),-.45+n*.51,1.62-n*.27,n%2?luz:oro,.18);
      foco(ctx,0,.04,2.77,llama*alfa*.81);ctx.globalAlpha=alfa;
    }
  }else{
    for(let n=-1;n<=1;n++)a(n*.89-.35,-7.76,.69,3.42,cedro);
  }
}
function foto(g,estado,t){
  const {ctx,l,o,a,en}=g;
  const i=estado.dia;
  if(i<=2){
    mesa(g);
    if(i===0)for(let n=0;n<4;n++){
      en(-3.13+2.09*n,-4+.23*Math.sin(t+n),.87,()=>{
        ctx.rotate(.12*(n-1));
        a(-1.09,-1.49,2.18,3.01,leche);
        a(-.87,-1.25,1.74,1.88,azul);
        o(0,-.46,.79,luz,.73);
        o(-.29,-.51,.14,tinta);o(.29,-.51,.14,tinta);
      });
    }
    if(i===1){
      ctx.translate(-1,-3.36);
      ctx.rotate(.2*Math.sin(t*1.55));
      l([0,0,-.4,-2.5,.1,-4.18,2.6,-6.79,3.18,-4.1,2,-2.72,2.51,-2.81],rio);
      l([0,0,.1,-4.18,2.6,-6.79],cielo);
      l([-.41,1.23,1.87,-4.99],luz,.26);
    }
    if(i===2)en(0,-4.58,1.29,()=>g.mapa(g,1));
  }else{
    for(const lado of [-1,0,1])l([0,-4.92,3.04*lado,-.1],madera,.53);
    if(i>=4)en(0,-5.49,1.24,()=>g.lente(g,i===6?Math.sin(t*.95)**16:0));
    if(i===4||i===5){
      l([2.37,-6.2,2.74,-8.44,1.18,-9.19,1,-10.29],madera,.6);
      o(1.54,-10.27,.7,hoja,.45);
    }
    if(i>=5){
      const f=paso(t,1,6)-paso(t,12,16);
      const x=i===6?2.77+12*(1-f):10-18*paso(t,2,12);
      const y=i===6?-11.25-3.82*(1-f):-13.69+Math.sin(1.38*t);
      en(x,y,.89,()=>torogoz(ctx,i===6&&f===1?.14:t),i===6?1:-1);
    }
  }
}
function navegar(g,i,t){
  const {ctx,l,o}=g;
  ctx.rotate(.083*Math.sin(t*2.1));
  l([-3.9,-1.42,4,-1.42,2,.58,-2.1,.58],rojo);
  l([-3.92,-1.43,-.05,-2.87,4,-1.43],luz);
  l([0,-2.72,-2.36,-1.4,.21,-1.4],oro);
  if(i>=3)for(const lado of lados)o(lado*1.27,-.48,.37,leche);
  if(i>=4){
    l([.04,-1.31,.04,-6.36],madera,.33);
    l([.32,-6.35,3.25,-3.04,.31,-3.09],'#ff8b35');
    l([-.22,-5.95,-.31,-2.82,-2.04,-3.18],leche);
    l([.35,-4.02,1.71,-4.02],rojo,.31);
  }
}
function barco(g,base,estado,t,chico){
  const i=estado.dia;
  const {en,l}=g,{x,y,k,fuente}=base;
  if(i<5){
    en(x,y,k,()=>{
      mesa(g);
      if(i===0)en(0,-4.24,1.18,()=>g.mapa(g,.4));
      if(i===1){
        const f=paso(t,2,8);
        l([-3.33,-3.07,-2.85,-6.53,3.16,-6.53,3.69,-3.08],oro);
        l([-3.39,-3.05,.15,-6.52,-3.32+6.97*f,-3.09],luz);
      }
      if(i>=2)en(0,-3.29,1,()=>navegar(g,i,t));
    });
    return;
  }
  const papel=i===6&&fuente?viajeDePapel(base,chico,t):{x,y:y-2.44*k,k:k*.89};
  en(papel.x,papel.y,papel.k,()=>navegar(g,i,t));
}
export function dibujarCuento(g,base,estado,t,pintar,foco){
  const {ctx,en,mano}=g,{pieza,dia}=estado;
  const {x,y,k}=base;
  const personajes=enLaMesa(estado,base,t);
  for(const [n,v] of personajes.entries()){
    pintar(ctx,v);
    if(pieza==='farol'&&dia===5)mano(v,()=>en(1.45,-2.64,.85,()=>vidrio(g,n)));
    if(pieza==='molino'&&dia===1&&v.tipo==='grande')mano(v,()=>en(1.71,-2.8,.84,()=>g.lente(g)));
  }
  if(pieza==='barco')barco(g,base,estado,t,personajes[0]);
  else en(x,y,k,()=>{
    if(pieza==='molino')molino(g,estado,t);
    if(pieza==='farol')puente(g,estado,t,foco);
    if(pieza==='retrato')foto(g,estado,t);
  });
}
