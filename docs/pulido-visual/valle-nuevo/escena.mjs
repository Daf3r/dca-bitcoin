// La escena entera, de atrás a delante: `base('dia' | 'tarde' | 'noche')` devuelve el dibujo quieto. Lo que se mueve va aparte (vida.mjs).
import {n1,mez,os,cl,azar,pa,li,el,mata,valle,DEFS} from './valle.mjs';
import {bultos,bulto,TRZ,aire,cielo,volcanes,sierra,lago,espolon,monte,nube,pino,copa,mato,hierba,izq} from './paisaje.mjs';
import * as Z from './piezas.mjs';
const B=Z.B;
const G=(s,x='')=>`<g ${x}>${s}</g>`;
/** Las orillas del lago: bosque de lejos y su reflejo. */
function orillas(m){const ci=x=>404+(x+20)*.075+9*Math.sin(x/61)+5*Math.sin(x/27)+Math.max(0,x-470)*.14,cd=x=>472-(x-1480)*.12+8*Math.sin(x/53)-Math.max(0,x-1700)*.02;let o='';
 const isla=(f,a,b,s,base)=>{const r=azar(s);let d=`M${a} ${base(a)}L${a} ${n1(f(a))}`;for(let x=a;x<b;x+=14)d+=`Q${x+7} ${n1((f(x)+f(x+14))/2-6)} ${x+14} ${n1(f(x+14))}`;let e='';for(let x=b;x>=a;x-=22)e+=`L${n1(x)} ${n1(base(x)+(r()-.5)*3)}`;let t='';for(let i=0;i<(b-a)/8.5;i++){const x=a+(b-a)*(i+r())/((b-a)/8.5),y=f(x)+5+r()*Math.max(2,base(x)-f(x)-8)*.8;t+=`${n1(y).toString().padStart(6,'0')}|`+(r()>.3?pino(x,y,10+r()*13,{c:r()>.5?'#4b8d6d':'#3d7f66',s:s*9+i,t:.075}):copa(x,y,10+r()*7,{c:r()>.85?'#d9a648':'#6a9f58',s:s*9+i,t:.08}))+'\n'}
  t=t.trim().split('\n').sort().map(q=>q.slice(7)).join('');
  return `<g transform="translate(0 ${2*base((a+b)/2)}) scale(1 -1)" opacity=".28">${pa(d+e+'Z','#2f7a6d')}</g>`+pa(d+e+'Z','#74a86a',B(1.6))+t+li('M'+e.slice(1),'#f2e2b8',2.2)};
 return o+isla(ci,-20,710,5,x=>486+(x+20)*.014)+isla(cd,1400,1945,8,x=>498-(x-1470)*.012)}
function pico(){const E=[[1352,372,120,150,3],[1430,352,110,170,6],[1482,398,110,120,9],[1391,312,112,190,12],[1330,420,120,110,15],[1540,440,120,80,18],[1448,430,120,96,21],[1390,440,130,90,24],[1590,480,120,50,27],[1510,470,120,60,30]];return `<clipPath id="p-pico"><path d="M1240 520L1335 388 1360 350 1391 312 1410 334 1428 348 1441 352 1470 394 1492 398 1508 402 1540 440 1600 486 1610 492H1240Z"/></clipPath>`+G(pa('M1240 520L1391 300 1650 512Z','#9aa0bc')+E.map(([x,y,w,h,s])=>espolon(x,y,w,h,s,'#e3dcd4','#979cba',y<400?1:0,(x-1391)*.0016)).join(''),'clip-path="url(#p-pico)"')+li('M1335 388L1360 350 1391 312 1410 334 1428 348 1441 352 1470 394 1492 398 1508 402 1540 440 1600 486 1650 512','#4a4668',2)}
function bosque(){const r=azar(52),f=x=>668-22*Math.sin((x-1560)/150);let o=pa('M1560 890V760Q1650 662 1780 648T1940 672V890Z','#4f8a56',B(2)),L=[];for(let i=0;i<74;i++){const x=1652+r()*290,y=f(x)+4+r()*150,h=34+r()*30;L.push([y,r()>.2?pino(x,y,h*1.25,{c:['#2f7560','#357a58','#3f8a5c'][i%3],s:700+i}):copa(x,y,h*.9,{c:r()>.5?'#e9ab3c':'#5f9a48',s:700+i})])}
 return o+L.sort((a,b)=>a[0]-b[0]).map(q=>q[1]).join('')}
/** El cerro del pueblo: cafetal a la izquierda y bosque a la derecha; las casas van delante. */
function cerro(){const K='M-10 640C100 621 240 624 360 640 450 652 552 662 612 696 648 718 668 752 672 792',r=azar(23);const k=x=>x<360?640-18*Math.sin(Math.PI*Math.min(1,(x+10)/370)):640+(x-360)*.1+Math.max(0,x-540)**2*.0052;let o=bulto('b7',pa(K+'L656 880H-10Z','#86b04f')+li(K,TRZ,1.6));
 for(let j=0;j<7;j++){let d='';for(let x=-6;x<352-j*8;x+=3)d+=`${d?'L':'M'}${x} ${n1(k(x)+5+j*8.4+Math.sin(x/40+j)*1.4)}`;o+=li(d,j%2?'#86aa49':'#b3cd6c',3.6);for(let x=2+j*4;x<344-j*8;x+=13+r()*3){const y=k(x)+7+j*8.4+Math.sin(x/40+j)*1.4;o+=pa(mata(x,y,4.6+j*.22,3.3+j*.16,6,j*31+Math.round(x)),'#4f8a42',`stroke="${TRZ}" stroke-width=".9" stroke-opacity=".7"`)+pa(mata(x+.8,y-1,3+j*.2,1.800,5,j*7+Math.round(x)),'#86b652')+(r()>.55?el(x-1.500,y+.4,.9,.9,'#e0503f'):'')}}
 const L=[];for(let i=0;i<70;i++){const x=338+r()*306,y=k(x)+3+r()*44,h=20+r()*17;L.push([y,r()>.24?pino(x,y,h*1.2,{c:['#357a58','#3f8a5c','#2f7560'][i%3],s:400+i}):copa(x,y,h,{c:r()>.75?'#e9ab3c':'#5f9a48',s:400+i})])}
 return o+L.filter(q=>q[0]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]).join('')}
/** Donde la plaza se vuelve sendero: tierra, mojones y matas. */
const junta=()=>pa('M604 792C622 788 640 794 653 798L656 812C640 820 622 830 604 838Z','#e6b680')+li('M606 791C622 788 640 794 652 798M606 838C622 832 640 821 655 812','#a5703a',1.4)+[[632,722,10,1],[655,745,13,2],[638,772,9,5],[640,838,10,7],[632,852,13,8],[654,848,9,9]].map(([x,y,w,s])=>mato(x,y,w,['#4f9150','#5f9a48','#3f8a5c'][s%3],s)).join('')+copa(646,730,26,{s:81})+pino(660,772,32,{s:82})+pino(646,786,26,{s:83,c:'#357a58'});
const halo=(x,y,r,k)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#h-luz)" opacity="${k}"/>`;
export function base(m){const n=m==='noche',A=(s,d=.02)=>aire(s,m,d),v=valle(m,{solo:true}),L=Z.laguna(m);
 let o=`<defs>${DEFS}${bultos(m)}</defs>`+cielo(m)+[[60,318,1.25,1],[205,330,.9,2],[1800,330,1.2,1],[1905,344,1,2],[560,330,.8,2]].map(([x,y,k,s])=>G(nube(m,x,y,k,s),`opacity="${n?.5:.8}"`)).join('');
 o+=A(volcanes(),n?.56:.42)+A(sierra(-10,1930,x=>378+13*Math.sin(x/170+1)+7*Math.sin(x/61),'#7fb08a',3,{fin:492,alto:4}),n?.46:.38)+A(sierra(-10,1930,x=>408+14*Math.sin(x/130+2.4)+8*Math.sin(x/47),'#73a876',7,{fin:492,pinos:46,paso:11}),n?.36:.27);
 o+=lago(m)+A(pico(),.2)+A(orillas(m),.13)+A(Z.viaducto(),.05)+A(bosque(),.06)+A(monte(m))+A(Z.nido())+A(Z.cueva())+A(Z.rio())+A(Z.camino(m))+A(Z.cabana(m))+A(Z.torre(m))+A(Z.observatorio(m))+A(Z.tunel(m));
 o+=A(L.suelo)+L.agua+A(L.orilla)+A(cerro());
 o+=`<clipPath id="p-pueblo"><path d="M-10-200H1246L1256 210 1284 330V452H-10Z"/></clipPath><g transform="translate(0 641) scale(.5)"><g clip-path="url(#p-pueblo)">${v.medio}${v.cerca}</g></g>`+A(junta())+A(Z.delante(m))+`<g transform="translate(0 641) scale(.5)">${v.frente}</g>`;
 if(n)o+=halo(868,578,30,.75)+halo(1050,334,34,.75)+halo(1170,140,30,.8)+halo(508,550,34,.9);else if(m==='tarde')o+=halo(868,578,22,.5)+halo(508,550,26,.7)+'<path d="M1176 78L1210 150 1226 262 1560 545 1960 850V890H1420L1300 660 1250 480 1184 300Z" fill="rgb(255,150,80)" opacity=".13"/>';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -200 1920 1080">${o}</svg>`}
