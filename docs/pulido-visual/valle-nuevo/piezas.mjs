// Lo construido y lo vivo del paisaje: camino, río, refugios, viaducto, tren, laguna, animales. Mismo trazo que el pueblo.
import {n1,mez,os,cl,azar,pa,li,el,re,bor,mata,flores} from './valle.mjs';
import {lomo,bulto,TRZ,CAMINO,cinta,pino,copa,mato,hierba,puntos,espolon} from './paisaje.mjs';
import {RIO,LAGO,PLAYA,PRADERA,SALIDA,ENTRADA} from './geometria.mjs';
const b=(c,w=1)=>`stroke="${os(c,.5)}" stroke-width="${w}" stroke-linejoin="round"`,B=(w=1.6)=>`stroke="${TRZ}" stroke-width="${w}" stroke-linejoin="round"`;
const fin=CAMINO.reduce((k,p,i)=>Math.hypot(p[0]-1122,p[1]-352)<Math.hypot(CAMINO[k][0]-1122,CAMINO[k][1]-352)?i:k,0);
// ---- el camino: el mismo trazo de siempre, de tierra y piedra; lo recorrido, en naranja
export function camino(m){const N=m==='noche',H1=N?'rgb(214,118,46)':'#ff8f26',H2=N?'rgb(255,206,132)':'#ffe0a0';const w=y=>7+(y-147)/658*9.5,r=azar(44),hecho=CAMINO.slice(0,fin+1),falta=CAMINO.slice(fin);let o='';
 o+=pa(cinta(CAMINO,y=>w(y)+3,w(400)*.34),'#7d6a70',B(1.7));
 for(let i=2;i<CAMINO.length-2;i+=2){const [x,y]=CAMINO[i],k=w(y);if(r()>.25)o+=li(`M${n1(x)} ${n1(y+k*.5+2.6)}v${n1(k*.16+.8)}`,'#54465a',.9)}
 o+=pa(cinta(CAMINO,w),'#e2b27c',B(1.5))+pa(cinta(CAMINO,y=>w(y)*.8,-.5),'#f1cb98');
 for(let i=1;i<CAMINO.length-1;i+=2){const [x,y]=CAMINO[i],[p,q]=CAMINO[i+1],l=Math.hypot(p-x,q-y),k=w(y)*.5,s=i%4>1?1:-1,nx=-(q-y)/l*k*s,ny=(p-x)/l*k*s;if(r()>.3)o+=el(x+nx,y+ny,k*(.2+r()*.12),k*(.15+r()*.08),['#f4e3c4','#d9cbb4','#c9bdb4'][i%3],B(.8))}
 // lo que falta: huellas claras; lo recorrido: la cinta naranja
 for(let i=2;i<falta.length-1;i+=2){const [x,y]=falta[i],[p,q]=falta[i+1];o+=li(`M${n1(x)} ${n1(y)}L${n1(x+(p-x)*.55)} ${n1(y+(q-y)*.55)}`,'#a8764a',n1(w(y)*.16))}
 o+=pa(cinta(hecho,y=>w(y)*.5),H1,'stroke="#a84b12" stroke-width=".9"')+pa(cinta(hecho,y=>w(y)*.16,-.7),H2);
 // salida: un mojón
 o=bulto('b2',o);return o+el(653,805.500,8.6,6.6,'#f4e3c4',B(1.6))+el(653,805,5,3.7,'#ff8f26','stroke="#a84b12" stroke-width="1"')}
// ---- el río
export function rio(){let o=espolon(1257,497,32,44,5,'#cfc7c6','#8a8fae')+espolon(1306,494,32,44,8,'#dcd2c6','#9697b0')+`<path d="${RIO}" fill="${TRZ}" stroke="${TRZ}" stroke-width="7.6" stroke-linejoin="round"/><path d="${RIO}" fill="#cfc3ae" stroke="#cfc3ae" stroke-width="4.8" stroke-linejoin="round"/><path d="${RIO}" fill="#4fb6cb" stroke="#4fb6cb" stroke-width="1.6"/>`;
 const r=azar(15),A=puntos(RIO.slice(0,RIO.indexOf('L1496.5')>0?RIO.indexOf('L1496.5'):900),7);A.forEach(([x,y],i)=>{if(i%3===0&&y>250&&!(y>498&&y<541))o+=el(x+(i%2?-3:7+y*.004)+r()*2,y+r()*3,1.6+r()*1.8,1.2+r()*1.1,['#e6dac4','#b9afb4','#cfc3ae'][i%3],B(.8))});
 // la cascada, con sus peñas y su poza
 o+=pa('M1272 503Q1281 499 1290 503L1292 538H1270Z','#58bfd2',B(1.3))+[1274.5,1279,1283.5,1288].map((x,i)=>li(`M${x} ${504+i%2*3}V${536-i%2*4}`,'#f2ffff',i%2?1.6:2.4)).join('');
 o+=el(1281,540,25,6.6,'#4fb6cb',B(1.6))+el(1281,539,19,4,'#8fdde4')+[[-12,0,5],[-5,1.500,6],[4,1,6.500],[12,0,5]].map(([a,c,q])=>el(1281+a,537+c,q,q*.6,'#f6ffff')).join('');
 return o}
// ---- repisas y refugios
/** Terraza de piedra seca, metida en la ladera: el muro se pierde entre matas o peñas. */
function terraza(x0,x1,y,h,s,peñas){const r=azar(s),w=x1-x0;let o=pa(`M${x0-7} ${y+h+3}L${x0} ${y-1}H${x1}L${x1+7} ${y+h+3}Q${(x0+x1)/2} ${y+h+7} ${x0-7} ${y+h+3}Z`,'#8f86a0',B(1.7));
 for(let f=0,yy=y+1.5;yy<y+h+1;f++,yy+=4.300){let x=x0-1-f*1.6+r()*3;while(x<x1-3+f*1.6){const q=5+r()*6;o+=re(x,yy,Math.min(q,x1+f*1.6-x),3.700,['#d8ccc4','#b9aeb8','#c9bdc0','#e4d8cb'][Math.floor(r()*4)],1.500);x+=q+1}}
 o+=pa(`M${x0-3} ${y+1.6}Q${x0} ${y-3.4} ${x0+9} ${y-3.6}H${x1-9}Q${x1} ${y-3.4} ${x1+3} ${y+1.6}Q${(x0+x1)/2} ${y+4} ${x0-3} ${y+1.6}Z`,peñas?'#cfc9c0':'#a9c25f',B(1.5))+li(`M${x0+8} ${y-1.8}H${x1-10}`,peñas?'#efe8dc':'#cbdd88',1.6);
 if(peñas){for(const [k,W,H,e] of [[.02,40,30,1],[.3,34,24,2],[.56,44,34,3],[.82,34,24,4],[1,40,30,5]])o+=espolon(x0+(x1-x0)*k,y+5,W,H,e+s,'#d6cdd0','#878cae')}
 else for(let x=x0-5;x<x1+8;x+=9+r()*8)o+=!r?pa(`M${n1(x-6)} ${n1(y+h+6)}L${n1(x-2)} ${n1(y+h-3-r()*3)}L${n1(x+2)} ${n1(y+h-2)}L${n1(x+7)} ${n1(y+h+6)}Z`,'#8a8fae',B(1.2))+pa(`M${n1(x-2)} ${n1(y+h-3)}L${n1(x+2)} ${n1(y+h-2)}L${n1(x+7)} ${n1(y+h+6)}H${n1(x+1)}Z`,'#d6cdc8'):mato(x,y+h+3,4.5+r()*3.5,r()>.5?'#4f9150':'#5f9a48',s+Math.round(x));
 return o}
const luzV=n=>n?'rgb(255,205,112)':'#2d5963';
export const cabana=m=>bulto('b2',cabana0(m));
function cabana0(m){const n=m==='noche',x=874,y=587;let o=terraza(806,926,588,9,3)+el(x-6,y+1,30,3.4,'#2b1409','opacity=".25"');
 // costado, fachada de troncos y tejado a dos aguas
 o+=pa(`M${x+12} ${y}L${x+26} ${y-3}V${y-17}L${x+19} ${y-31}L${x+10} ${y-17}Z`,'#9a6338',B(2))+pa(`M${x-20} ${y}V${y-18}H${x+12}V${y}Z`,'#cf9256',B(2))+[4.5,9,13.5].map(k=>li(`M${x-19} ${y-k}H${x+11.4}`,'#9a6338',1)).join('')+[4,8.6,13].map(k=>li(`M${x+13} ${y-k}L${x+25.4} ${n1(y-k-2.6)}`,'#75482a',.9)).join('');
 o+=pa(`M${x-25} ${y-15.500}L${x-14} ${y-33}H${x+19.5}L${x+13} ${y-15.500}Z`,'#c8543a',B(2))+[0,1,2].map(i=>li(`M${n1(x-22+i*3.7)} ${n1(y-20.4-i*4.3)}q2.400 1.800 4.800 0t4.800 0 4.800 0 4.800 0 4.800 0 4.800 0${i?'':' 2.400 0'}`,'#8f3424',1)).join('')+pa(`M${x+8} ${y-15.500}L${x+15} ${y-33}H${x+19.5}L${x+13} ${y-15.500}Z`,'#ec8a5e')+li(`M${x+19.5} ${y-33}L${x+28.5} ${y-16}`,TRZ,4)+li(`M${x+19.5} ${y-33}L${x+28.5} ${y-16}`,'#d9694a',2)+li(`M${x-14} ${y-33}H${x+19}`,'#e98a66',2.2);
 o+=pa(`M${x-7} ${y-31}v-9h6v9Z`,'#b8a79a',B(1.5))+re(x-8.2,y-41.500,8.4,2.600,'#d9cbb8',.6,B(1.2));
 o+=re(x-5,y-13,8,13,'#6a3f2a',.8,B(1.3))+el(x+1.2,y-6,.8,.8,'#ffce5a')+[x-16,x+5].map(q=>re(q,y-13,6.5,6.5,n?'rgb(255,205,112)':luzV(n),.6,B(1.3))+li(`M${q+3.250} ${y-13}v6.500M${q} ${y-9.750}h6.500`,'#6a3f2a',.8)).join('')+el(x+19.500,y-19,2.200,2.600,luzV(n),B(1));
 return o+mato(x-29,y+1,5,'#4f9150',3)+mato(x+36,y+1,4.4,'#4f9150',6)}
export const torre=m=>bulto('b2',torre0(m));
function torre0(m){const n=m==='noche',x=1050,y=367;let o=terraza(998,1096,368,9,7,true)+el(x-4,y+1,22,2.6,'#2b1409','opacity=".25"');
 o+=[[-13,-8],[13,8]].map(([a,c])=>li(`M${x+a} ${y}L${x+c} ${y-24}`,TRZ,4.6)+li(`M${x+a} ${y}L${x+c} ${y-24}`,a<0?'#a86c3c':'#cf9256',2.4)).join('')+li(`M${x-12} ${y-4}L${x+9} ${y-20}M${x+12} ${y-4}L${x-9} ${y-20}`,TRZ,3.2)+li(`M${x-12} ${y-4}L${x+9} ${y-20}M${x+12} ${y-4}L${x-9} ${y-20}`,'#b87a46',1.5);
 o+=re(x-15,y-26,30,4,'#cf9256',.8,B(1.7))+re(x-11,y-37,22,11,'#f0c98e',.6,B(1.7))+re(x-11,y-37,6,11,'#d6a86c')+[x-8,x-1.500,x+5].map(q=>re(q,y-35,5,6,luzV(n),.4,B(1))).join('')+li(`M${x-15} ${y-30}H${x+15}M${x-14} ${y-30}v4M${x-7} ${y-30}v4M${x} ${y-30}v4M${x+7} ${y-30}v4M${x+14} ${y-30}v4`,TRZ,1.2);
 return o+pa(`M${x-18} ${y-36}L${x-6} ${y-47}H${x+6}L${x+18} ${y-36}Z`,'#3f8a72',B(2))+pa(`M${x+4} ${y-36}L${x+2} ${y-47}H${x+6}L${x+18} ${y-36}Z`,'#79bd96')+li(`M${x-12} ${y-40}H${x+12}`,'#2a6a58',1)}
export const observatorio=m=>bulto('b2',observatorio0(m));
function observatorio0(m){const n=m==='noche',x=1170,y=149;let o=pa(`M${x-46} ${y+1}Q${x-34} ${y+6} ${x-24} ${y+4} ${x-12} ${y+8} ${x} ${y+5} ${x+12} ${y+8} ${x+29} ${y+1}Z`,'#b4b8d8','stroke="#6a6c92" stroke-width="1.200"')+pa(`M${x-46} ${y+1}Q${x-10} ${y-4} ${x+29} ${y+1}Q${x-10} ${y+4} ${x-46} ${y+1}Z`,'#fffaf0','stroke="#6a6c92" stroke-width="1.200"');
 o+=re(x-13,y-12,26,12,'#f3e2c4',.8,B(1.8))+re(x-13,y-12,6,12,'#d3bf9f')+re(x-14.500,y-13.500,29,3,'#e2793f',.8,B(1.2))+[x-10,x+5.500].map(q=>re(q,y-8.500,4.600,4.600,luzV(n),.4,B(1))).join('')+re(x-3,y-8,6,8,'#6a3f2a',.6,B(1.1));
 o+=pa(`M${x-12} ${y-13.500}A12 12.500 0 0 1 ${x+12} ${y-13.500}Z`,'#2b7f88',B(1.8))+pa(`M${x+2} ${y-25.700}A12 12.500 0 0 1 ${x+12} ${y-13.500}H${x+6}Q${x+6} ${y-21} ${x+2} ${y-25.700}Z`,'#6cc4c0')+pa(`M${x-1} ${y-26}Q${x+4} ${y-22} ${x+4.500} ${y-14}H${x-1.500}Z`,'#1d3a4a');
 return o+`<g transform="rotate(-36 ${x+1} ${y-20})">${re(x-1,y-22.500,15,4.800,'#ffce5a',1,B(1.4))}${re(x+12,y-23.500,3.6,6.800,'#e2793f',.8,B(1.2))}</g>`}
// ---- cueva y nido
export const cueva=()=>bulto('b3',cueva0());
function cueva0(){const x=1505,y=664;return espolon(x-16,y-44,60,46,3,'#cfc7c6','#8a8fae')+espolon(x+17,y-40,56,42,9,'#e0d6c8','#a09fb6')+pa(`M${x-14} ${y+1}C${x-15} ${y-16} ${x-8} ${y-24} ${x+1} ${y-24} ${x+11} ${y-24} ${x+16} ${y-14} ${x+15} ${y+1}Z`,'#b8afba',B(1.8))+pa(`M${x-10} ${y+1}C${x-11} ${y-13} ${x-6} ${y-19} ${x+1} ${y-19} ${x+8} ${y-19} ${x+12} ${y-12} ${x+11} ${y+1}Z`,'#2a1c30')+mato(x-22,y+2,6,'#4f9150',4)+mato(x+22,y+2,7,'#5f9a48',8)+hierba(x-6,y+2,1,'#5f9a48')+hierba(x+8,y+2,1,'#8cba57')}
export const nido=()=>bulto('b3',nido0());
const nido0=()=>{const x=1316,y=440;return pa(`M${x-34} ${y+44}L${x-27} ${y+22} ${x-24} ${y+4} ${x-15} ${y-1}H${x+14}L${x+22} ${y+6} ${x+27} ${y+24} ${x+38} ${y+46} ${x+18} ${y+40} ${x+4} ${y+48} ${x-14} ${y+40}Z`,'#9196b4')+pa(`M${x+2} ${y-1}H${x+14}L${x+22} ${y+6} ${x+27} ${y+24} ${x+38} ${y+46} ${x+18} ${y+40}L${x+10} ${y+22}Z`,'#e3d9cc')+pa(`M${x-24} ${y+4}L${x-15} ${y-1} ${x-10} ${y+16} ${x-18} ${y+38} ${x-34} ${y+44} ${x-27} ${y+22}Z`,'#757ca2')+li(`M${x-34} ${y+44}L${x-27} ${y+22} ${x-24} ${y+4} ${x-15} ${y-1}H${x+14}L${x+22} ${y+6} ${x+27} ${y+24} ${x+38} ${y+46}`,'#4a4668',1.7)+li(`M${x+2} ${y}L${x+10} ${y+22} ${x+16} ${y+36}M${x-10} ${y+6}l-3 14`,'#5a5a80',1)+el(x-1,y-3.500,17,5.600,'#a5703a',B(1.7))+[-13,-7,-1,5,11].map(a=>li(`M${x+a-4} ${y-2}l8-3`,'#e0ac6a',1)).join('')+el(x-1,y-6,12,2.600,'#6a4226')};
export const aguila=`<path d="M-15 1Q-20 4-25 3-20-3-12-5Z" fill="#6a4a3a" ${B(1.5)}/><path d="M-14 0C-13-8-3-11 6-9 9-3 5 5-3 6-9 7-14 5-14 0Z" fill="#9a6a48" ${B(1.7)}/><path d="M-13-1C-8-8 0-8 4-5-1 2-8 3-13-1Z" fill="#6a4630"/><g class="asiente"><path d="M2-7C2-14 8-17 13-15 18-13 18-8 14-6 10-3 4-3 2-7Z" fill="#fff6e6" ${B(1.6)}/><path d="M16-12Q23-12 22-7 19-9 16-8Z" fill="#ffb02e" ${B(1.2)}/><circle cx="12.500" cy="-11" r="1.500" fill="#2a1410"/></g>`;
// ---- viaducto, túnel y tren
export const viaducto=()=>bulto('b3',viaducto0());
function viaducto0(){const Y=600;let o='';const P=[];for(let x=-6;x<470;x+=50)P.push(x);
 let d=`M-20 ${Y+7}H494V760H-20Z`;for(const x of P)d+=`M${x+8} 760V${Y+31}a17 18 0 0 1 34 0V760Z`;
 o+=`<path d="${d}" fill="#d9c5a6" fill-rule="evenodd" ${B(2)}/>`;
 for(const x of P){o+=re(x+2,Y+32,3.4,130,'#efdcc0')+re(x-7,Y+32,5,130,'#b79f8a')+pa(`M${x+8} ${Y+31}a17 18 0 0 1 34 0h-3.600a13.400 14.400 0 0 0-26.800 0Z`,'#efdcc0',B(1.1));for(let i=-2;i<3;i++){const a=i*.5;o+=li(`M${n1(x+25+Math.sin(a)*13.6)} ${n1(Y+31-Math.cos(a)*14.4)}L${n1(x+25+Math.sin(a)*17)} ${n1(Y+31-Math.cos(a)*18)}`,'#8a6f66',.8)}
  o+=li(`M${x-6} ${Y+44}h12M${x-6} ${Y+56}h12M${x-6} ${Y+68}h12`,'#a88f7e',.9)}
 o+=re(-20,Y+2,516,6,'#f0dfc4',.5,B(1.7));for(let x=-14;x<492;x+=12)o+=li(`M${x} ${Y+3}v4`,'#b79f8a',.9);
 return o+re(-20,Y-1.6,516,2.6,'#5a4a56',.4)}
export function tunel(m){const x=508,Y=600,n=m!=='dia';let o=lomo(650,566,250,150,'#5f9453',77)+lomo(596,540,190,120,'#6fa65a',78)+pa(`M476 700L481 640 484 582 494 556 512 541 541 533 566 541 588 554 600 575 590 640 560 760H476Z`,'#5f9453')+pa('M541 533L566 541 588 554 620 582Q580 566 548 560Z','#86b45e')+li('M481 660L484 582 494 556 512 541 541 533 566 541',TRZ,1.8);
 o+=pa('M484 582L494 556 512 541 541 533 553 545 540 562 534 604 520 690 478 700 481 640Z','#8f92b0')+pa('M512 541L541 533 553 545 540 562 534 604 528 640 526 570Z','#c9c2cc')+li('M541 533L553 545 540 562 534 604','#5a5676',1.3)+li('M484 582L500 574 496 600M560 552q14 8 24 24','#5a5676',1.1);
 o+=pa(`M${x-24} ${Y+8}V${Y-16}a24 25 0 0 1 48 0V${Y+8}Z`,'#d9c5a6',B(2))+pa(`M${x-16} ${Y+3}V${Y-15}a16 17 0 0 1 32 0V${Y+3}Z`,'#22182a',B(1.6));
 for(let i=-3;i<4;i++){const a=i*.46;o+=li(`M${n1(x+Math.sin(a)*16.6)} ${n1(Y-15-Math.cos(a)*17.4)}L${n1(x+Math.sin(a)*24)} ${n1(Y-16-Math.cos(a)*24.6)}`,'#8a6f66',1.2)}
 o+=pa(`M${x-5} ${Y-42}L${x-3.500} ${Y-31}H${x+3.500}L${x+5} ${Y-42}Z`,'#f0dfc4',B(1.4))+re(x-3.500,Y-54,7,10,n?'rgb(255,222,140)':'#ffe9b0',1,B(1.5))+pa(`M${x-5.500} ${Y-53}L${x} ${Y-59} ${x+5.500} ${Y-53}Z`,'#2f4a55',B(1.3));
 return o+mato(546,Y+10,9,'#4f9150',2)+mato(566,Y+22,11,'#5f9a48',5)+mato(536,Y+34,9,'#3f8a5c',7)+mato(600,Y+6,9,'#4f9150',12)+pino(584,Y-14,24,{c:'#357a58',s:61})+pino(606,Y-4,27,{c:'#3f8a5c',s:62})+copa(630,Y+18,22,{s:63})+pino(568,Y+8,26,{c:'#357a58',s:64})+pino(648,Y+42,28,{c:'#357a58',s:65})}
/** El tren, con los osos en las ventanas. Mide 214 × 46; las ruedas pisan y=44. */
export function tren(m,cara){const n=m==='noche',W=(x,c,i)=>re(x,12,50,24,c,2.5,B(2))+re(x+1.500,12.800,47,4.400,cl(c,.3),1.500)+re(x-2,8,54,5.500,'#4a3a4a',2,B(1.7))+[4,19,34].map((q,j)=>re(x+q,17,12,10.500,n?'rgb(255,214,130)':'#bfe6e4',1.500,B(1.4))+((i+j)%2?'':`<g transform="translate(${x+q+6} 27.500)">${cara}</g>`)).join('')+re(x,30,50,2.400,'#ffe2a0')+[10,40].map(q=>`<g class="rueda" style="transform-origin:${x+q}px 39px">${el(x+q,39,5.200,5.200,'#4a3a4a',B(1.7))}${li(`M${x+q-3} 39h6M${x+q} 36v6`,'#d9c5a6',1)}</g>`).join('')+li(`M${x+50} 34h6`,TRZ,3);
 let o=W(2,'#d9573a',0)+W(57,'#2f8f86',1)+W(112,'#e8a23a',2);const x=166;
 o+=re(x,6,19,30,'#c8432f',2,B(2))+re(x+3,12,12,10,n?'rgb(255,214,130)':'#bfe6e4',1.500,B(1.4))+`<g transform="translate(${x+9} 22)">${cara}</g>`+re(x-3,2.500,25,5,'#4a3a4a',2,B(1.7))+re(x+18,17,25,18,'#3f4f6a',6,B(2))+re(x+20,18.500,21,4,'#7f93b4',2)+re(x+31,6,6,12,'#3f4f6a',1,B(1.7))+pa(`M${x+28.500} 6L${x+27} 1H${x+41}L${x+39.500} 6Z`,'#ffce5a',B(1.4))+el(x+25,16.500,3.400,3,'#ffce5a',B(1.4))+el(x+44,23,2.600,3.200,'#fff3b8',B(1.3))+pa(`M${x+40} 35l9 7h-9Z`,'#d9573a',B(1.5))+[[8,39,5.400],[24,39,5.400],[36,40,4.300]].map(([q,v,R])=>`<g class="rueda" style="transform-origin:${x+q}px ${v}px">${el(x+q,v,R,R,'#c8432f',B(1.7))}${li(`M${x+q-3} ${v}h6M${x+q} ${v-3}v6`,'#ffe2a0',1)}</g>`).join('');
 return o}
export const carita=`<circle cx="-3.200" cy="-7.400" r="1.700" fill="#fffaf2" ${B(.9)}/><circle cx="3.200" cy="-7.400" r="1.700" fill="#fffaf2" ${B(.9)}/><path d="M-4.800 0C-5.400-8 5.400-8 4.800 0Z" fill="#fffaf2" ${B(1)}/><circle cx="-1.900" cy="-3.400" r=".7" fill="#2a1410"/><circle cx="1.900" cy="-3.400" r=".7" fill="#2a1410"/><ellipse cy="-2" rx=".9" ry=".7" fill="#2a1410"/>`;
// ---- la laguna
const bote=(x,y,k,c='#c8763a')=>`<g filter="url(#b2)" transform="translate(${x} ${y}) scale(${k})"><ellipse cx="-2" cy="8" rx="19" ry="2.600" fill="#1d2a2a" opacity=".25"/><path d="M-21-3Q-18-5-14-3.500 0-1 15-4 20-6 22-5 20 5 13 8H-11Q-19 5-21-3Z" fill="${c}" ${B(2)}/><path d="M-19-2Q0 3 20-3.500 12-6.500 0-6-13-6-19-2Z" fill="#6a4226" ${B(1.4)}/><path d="M-8-5.500 -7-.6M6-6 7-1.400" stroke="#f0c98e" stroke-width="2.600"/><path d="M-19 1Q0 6 20-.5" fill="none" stroke="#ffe2b0" stroke-width="1.500"/></g>`;
const tule=(x,y,k)=>[[-5,-13,-1],[-1,-19,0],[3,-15,1],[7,-11,2]].map(([a,h,d])=>li(`M${n1(x+a*k)} ${y}Q${n1(x+a*k)} ${n1(y+h*k*.6)} ${n1(x+(a+d)*k)} ${n1(y+h*k)}`,'#3f7a48',n1(1.6*k))+(h<-12?li(`M${n1(x+(a+d)*k)} ${n1(y+h*k)}v${n1(4*k)}`,'#8a4f2a',n1(2.8*k)):'')).join('');
export const vaca=(c,d)=>`<path d="M-12-5v11M-8-4v10M7-4v10M11-5v11" stroke="${TRZ}" stroke-width="4.400" stroke-linecap="round"/><path d="M-12-5v10.600M-8-4v9.600M7-4v9.600M11-5v10.600" stroke="${c}" stroke-width="2.200" stroke-linecap="round"/><path d="M-15-12Q-16-15-12-15H10Q15-15 14-8 13-3 8-3H-10Q-15-3-15-12Z" fill="${c}" ${B(1.700)}/><path d="M-8-15Q-9-8-3-8 2-9 1-15ZM7-15Q5-9 9-6 14-6 14-11 13-15 10-15Z" fill="${d}"/><path d="M-15-12q-4 3-3 9" fill="none" stroke="${TRZ}" stroke-width="1.500" stroke-linecap="round"/><g class="pasta"><path d="M12-16Q13-20 19-19L25-14Q26-10 22-9.500L15-10Q12-12 12-16Z" fill="${c}" ${B(1.600)}/><path d="M22-14.500l3 .8q1 3.400-2.600 4.200-2.600-1-.4-5Z" fill="#f3c9b0"/><path d="M14-19q-2-4 1-6M19-19.500q1-4 4-4" fill="none" stroke="#fff0d0" stroke-width="1.800" stroke-linecap="round"/><circle cx="19" cy="-15.500" r=".9" fill="#2a1410"/></g>`;
export function laguna(m){const G={dia:['#a9e4e0','#58c3cd','#36a4b4'],tarde:['#ffc896','#d58a8a','#96607e'],noche:['#7f8cc0','#4a5c98','#2f427c']}[m],r=azar(88);let o=`<defs><linearGradient id="p-lag" x1="0" x2="0" y1="770" y2="813" gradientUnits="userSpaceOnUse">${G.map((c,i)=>`<stop offset="${i/2}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
 return {suelo:bulto('b7',pa(PRADERA,'#8fb653',B(1.6))+pa(PRADERA,'url(#g-pie)','opacity=".55"'))+pa('M1190 846C1290 806 1230 790 1400 783Q1486 790 1594 772T1850 788L1990 850Q1800 810 1690 822 1500 838 1190 846Z','#a5c763','opacity=".75"')+Array.from({length:90},()=>{const x=1230+r()*640,y=812+r()*50;return hierba(x,y,.8+r()*.5,r()>.5?'#6d9c40':'#b9d67a')}).join('')
  +`<path d="${ENTRADA}" fill="none" stroke="${TRZ}" stroke-width="13"/><path d="${ENTRADA}" fill="none" stroke="#cfc3ae" stroke-width="10.500"/><path d="${ENTRADA}" fill="none" stroke="#4fb6cb" stroke-width="7"/>`
  +`<path d="${SALIDA}" fill="none" stroke="${TRZ}" stroke-width="16" stroke-linecap="round"/><path d="${SALIDA}" fill="none" stroke="#dfcfa6" stroke-width="13" stroke-linecap="round"/><path d="${SALIDA}" fill="none" stroke="#4fb6cb" stroke-width="8.400" stroke-linecap="round"/>`
  +bulto('b2',`<path d="${PLAYA}" fill="#ecd29c" ${B(1.5)}/>`),
  agua:o+`<path d="${LAGO}" fill="url(#p-lag)" ${B(1.7)}/>`+Array.from({length:26},()=>{const x=1385+r()*300,y=784+r()*19,w=8+r()*20;return li(`M${n1(x)} ${n1(y)}q${n1(w/4)}-1.500 ${n1(w/2)} 0t${n1(w/2)} 0`,m==='noche'?'#c4d0fa':'#f4fff8',1.1,`opacity="${(.3+r()*.5).toFixed(2)}"`)}).join(''),
  orilla:tule(1360,799,1)+tule(1378,811,.8)+tule(1704,790,1.1)+tule(1722,803,.8)+tule(1330,812,.9)
   +re(1340,801,108,4.600,'#cf9256',1,B(1.6))+[1348,1364,1380,1396,1412,1428].map(x=>li(`M${x} ${801.600}v3.600`,'#8a5a34',.9)).join('')+[1344,1384,1424,1445].map(x=>re(x-1.600,796,3.200,17,'#a86c3c',.6,B(1.3))).join('')
   +bote(1470,803,.62,'#d9573a')+bote(1652,816,.86,'#2f8f86')
   +`<path d="M1571 827V803M1603 827V803" stroke="${TRZ}" stroke-width="4.200" stroke-linecap="round"/><path d="M1571 827V803M1603 827V803" stroke="#cf9256" stroke-width="2" stroke-linecap="round"/><path d="M1571 807Q1587 826 1603 807 1600 822 1587 822 1574 822 1571 807Z" fill="#e8734a" ${B(1.4)}/><path d="M1577 812.500Q1587 824 1597 812.500" fill="none" stroke="#ffe2a0" stroke-width="1.500"/>`
   +[[1536,794],[1552,797],[1640,788]].map(([x,y])=>el(x,y,6,2.200,'#5fae5a',B(1))+el(x+1,y-1.600,1.800,1.500,'#f7b6c8',B(.7))).join('')}}
// ---- la orilla de delante
export function delante(m){const r=azar(61);let o='',d='M-10 890V868Q80 860 170 866T350 865 520 867Q590 868 624 859 648 852 676 854';for(let x=676;x<1930;x+=42)d+=`Q${n1(x+21)} ${n1(846+r()*7)} ${x+42} ${n1(851+r()*5)}`;o+=bulto('b5',pa(d+'V890Z','#5a9247',B(1.6)));
 for(let i=0;i<190;i++){const x=r()*1920,y=x<640?872+r()*10:861+r()*20;o+=hierba(x,y,1.1+r()*.9,['#7fb255','#3f7a3f','#a3c963'][i%3])}
 for(let i=0;i<26;i++){const x=640+i*49+r()*24,y=858+r()*10,k=r();if(k<.38)o+=mato(x,y,8+r()*9,['#4f9150','#3f8a5c','#6aa552'][i%3],i+3);else if(k<.6)o+=pa(`M${n1(x-11)} ${n1(y+3)}Q${n1(x-12)} ${n1(y-7)} ${n1(x-3)} ${n1(y-9)}Q${n1(x+9)} ${n1(y-9)} ${n1(x+12)} ${n1(y+3)}Z`,'#a9a2b0',B(1.8))+pa(`M${n1(x)} ${n1(y-8)}Q${n1(x+8)} ${n1(y-8)} ${n1(x+10)} ${n1(y+2)}H${n1(x+4)}Z`,'#d6ccc8')}
 for(let i=0;i<112;i++){const x=r()*1910,y=x<640?870+r()*8:854+r()*22,c=['#ffce5a','#ef5a4c','#f39db0','#fff6e0'][i%4];o+=li(`M${n1(x)} ${n1(y+5)}v-5`,'#3f7a3f',1.1)+el(x,y,2.600,2.500,c,B(.9))+el(x,y,.9,.9,'#a56a1e')}
 // la esquina de la derecha: peñas, magueyes y el tronco del arroyo
 o+=bulto('b5',pa('M1752 890L1768 858 1796 838 1822 826 1856 824 1890 836 1930 830V890Z','#9a94ac',B(2.4))+pa('M1822 826L1856 824 1890 836 1880 850 1846 846Z','#d8cdc8')+pa('M1768 858L1796 838 1822 826 1846 846 1810 864 1790 890H1752Z','#7f7a98')+li('M1822 826L1846 846 1880 850M1846 846L1810 864 1800 890','#4a4460',1.3));
 const hoja=(x,y,a,l,c)=>`<g transform="translate(${x} ${y}) rotate(${a})">${pa(`M0 0C-7 ${-l*.35}-5 ${-l*.75} 0 ${-l}C5 ${-l*.75} 7 ${-l*.35} 0 0Z`,c,B(1.7))}${li(`M0-3V${-l*.8}`,cl(c,.35),1)}</g>`;
 for(const [x,y,k] of [[1800,868,.8],[1884,858,1.1]])for(const [a,l,c] of [[-62,38,'#2f7f57'],[-34,50,'#3f9a5b'],[-8,58,'#5fb36a'],[20,52,'#3f9a5b'],[48,42,'#2f7f57']])o+=bulto('b2',hoja(x,y,a,l*k,c));
 o+=`<g transform="translate(1746 856) rotate(8)">${re(0,-9,52,17,'#a5703a',7,B(2))}${li('M12-3h30M16 3h22','#7a4e2a',1.3)}${el(3,-.5,6,8.500,'#eac48c',B(1.8))}${el(3,-.5,3,4.500,'none','stroke="#b98150" stroke-width="1.100"')}</g>`;
 return o}
export {B};
