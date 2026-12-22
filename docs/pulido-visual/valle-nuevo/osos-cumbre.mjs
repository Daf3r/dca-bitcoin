// Los osos de la montaña con el dibujo de los del valle: los tres de la cumbre y «Tú». Cada uno conserva lo que lo hace él.
import {oso,GORROS,el,pa,li,bor,os,cl,B} from '../osos-del-valle/oso.mjs';
import '../osos-del-valle/ropa.mjs';
const NAR='#ff8f2e',ROJ='#d8432f',MAR='#1c4d70',CEL='#79c4e8',ORO='#ffce5a',PIEL='#f0a98e',CAQ='#b98b54',VER='#2f9478';
/** La planta de una pata descalza, con sus almohadillas. */
const planta=(x,y,q,s,g=0)=>`<g transform="translate(${x} ${y}) rotate(${g})">${el(0,0,9.600,9.200,q,bor(s,1.200))}${el(.300,2.300,4.900,3.900,PIEL)}${[[-5.300,-2.700],[0,-4.900],[5.300,-2.700]].map(([a,b])=>el(a,b,1.900,2,PIEL)).join('')}</g>`;
/** Sentado con pantalón: el bajo de la pernera y la suela de la bota, con su dibujo. */
const suela=(x,s,q,b)=>`<g transform="translate(${x} -6.500) rotate(${s*15})">${pa('M-10.500-3C-11-13-5-15 0-15 6-15 11-12 10.500-2L9 5H-9Z',q,bor(q,1.200))}${pa('M-10.500-3C-11-13-5-15 0-15-6-11-7-4-5.500 5H-9Z',os(q,.2))}${pa('M-9.500-3C-9.500-12.500 9.500-12.500 9.500-3 9.500 .500 7.800 1.500 7.700 4 7.500 9.300-7.500 9.300-7.700 4-7.800 1.500-9.500 .500-9.500-3Z',b,bor(b,1.200))}${pa('M-6.700-3.200C-6.700-9.600 6.700-9.600 6.700-3.200 6.700-1.200 5.500-.300 5.300 .700H-5.300C-5.500-.300-6.700-1.200-6.700-3.200Z','#e9c793')}${pa('M-5 3H5C5 6.800-5 6.800-5 3Z','#e9c793')}${li('M-4-5.200q4 1.800 8 0M-4.500-2.300q4.500 1.800 9 0','#b98b54',1.300)}</g>`;
const botas=(q,b)=>suela(-18.500,-1,q,b)+suela(19,1,q,b);
const patas=(q,s)=>planta(-19,-5,q,s,-12)+planta(19.500,-5,q,s,12);
/** La montaña bordada: el emblema del guía y el parche de la gorra de «Tú». */
const pico=(x,y,k,a,b)=>`<g transform="translate(${x} ${y}) scale(${k})">${pa('M-9 6-2-7 2-1 4.500-4.500 10 6Z',a,bor(a,1))}${pa('M-4.500-2.300-2-7 .500-3.300-1.200-1.700-2.700-3Z',b)}</g>`;
const montuno=q=>os(q,.22);
Object.assign(GORROS,{
 // el fleco naranja del de celeste
 fleco:()=>[pa('M-9-94C-12-103-3-107 5-103 2-101.500 2-100 3.500-99 9-102 15-99 14-93.500 9-96 5-95 2-92.500-1-95-5-95.500-9-94Z','#f3a062',bor('#c96f36',1))+li('M-4-98.500q4-2.500 6-1M6-97q3-1 5 0','#ffd0a0',1.300),''],
 // la gorra azul de «Tú»: cinta roja y rombo naranja
 gorra:v=>v==='espalda'?[pa('M-26-78C-27-100-11-107 1-107 14-107 28-100 27-79 12-72-12-72-26-78Z',MAR,bor('#0f3149'))+li('M-26-80Q0-72 27-81',ROJ,5.500),'']
  :[pa('M-25-83C-28-103-10-108.500 4-107.500 21-106 30-96 27.500-83 10-90-8-90-25-83Z',MAR,bor('#0f3149'))+pa('M-25-83C-28-99-17-105.500-8-107-15-99-16-92-12.500-87Z',os(MAR,.28))+pa('M14-106C22-103 28-95 27-85L22-87C23-95 20-101 14-106Z',cl(MAR,.18))+pa('M-25.500-88Q1-96.500 28-88V-82Q1-90.500-25.500-81.500Z',ROJ,bor('#8f2620',1))+li('M-22-86.500Q1-93.500 25-86.500','#ff8d70',1.200)
   +`<g transform="translate(5-98.500)">${pa('M0-6.200 7.200 0 0 6.200-7.200 0Z',NAR,bor('#a8500f',1.100))}${pa('M0-3.400 3.900 0 0 3.400-3.900 0Z','#ffd9a0')}</g>`,''],
 // la palma del guía en marzo y abril, y el gorrito de cumpleaños
 fiesta:()=>[`<g transform="translate(4-94) rotate(8)">${pa('M-12 0Q0 4 12 0L0-27Z',NAR,bor('#a8500f'))}${pa('M-12 0Q-8 1.500-4 1.900L0-27Z',os(NAR,.18))}${[[-3,-6],[3,-11],[1,-2],[-1,-15]].map(([x,y])=>el(x,y,1.700,1.700,B)).join('')}${el(0,-28,4,4,ORO,bor('#c98a24',1))}</g>`,''],
});
const bufanda=pa('M-21-52C-10-45 14-44 26-53L27-45C14-35-10-35-22-43Z',ROJ,bor('#8f2620'))+pa('M-21-52C-14-47.500-8-46-2-45.700L-3-37.500C-11-37.700-18-40-22-43Z',os(ROJ,.2))+pa('M9-43 6-21 16-19.500 19-43Z',ROJ,bor('#8f2620'))+li('M7.500-33 17.500-32M6.800-27 16.800-25.500','#ffe3b0',2.200)+li('M7-20.500v4M11-20v4M15-19.500v4',ROJ,1.600);
const con=(base,{esc=1,...o})=>oso({...base,...o,k:(base.k||1)*esc,bi:{...base.bi,...o.bi},bd:{...base.bd,...o.bd},cab:{...base.cab,...o.cab},frente:(o.v==='espalda'?'':base.frente||'')+(o.frio?bufanda:'')+(o.frente||'')});
/** Sentados de espaldas: la cadera redonda y los talones que asoman. */
const cadera=(q,s)=>el(-19,-1.500,8,3.600,q,bor(s,1.100))+el(19.500,-1.500,8,3.600,q,bor(s,1.100))+pa('M-22-19C-31-12-28 0-15 .500H16C29 0 32-12 23-19Q0-12-22-19Z',q,bor(s,1.200))+pa('M-22-19C-31-12-28 0-15 .500H-6C-17-3-18-11-12-16.300Z',s,'opacity=".5"');
const mochila=(x,k=1)=>`<g transform="translate(${x} -31) scale(${k})">${pa('M-15-19C-15-25-9-28 0-28 9-28 15-25 15-19Z','#e9d3a6',bor('#a5783c'))}${li('M-10-22.500H10','#c79a5c',1.700)}${pa('M-17-14C-17-20-12-21-8-21H8C13-21 17-19 17-14L18 10Q18 17 11 17H-11Q-18 17-18 10Z',NAR,bor('#a8500f',1.300))}${pa('M-17-14C-17-20-12-21-8-21H-3C-9-10-9 6-5 17H-11Q-18 17-18 10Z',os(NAR,.17))}${pa('M-13 0H13V9Q13 13 9 13H-9Q-13 13-13 9Z',cl(NAR,.22),bor('#a8500f',1.100))}${li('M-13 3.500H13','#a8500f',1.200)}${[[-11,-12],[-3,-14],[-7.500,-6]].map(([a,b])=>pa(`M${a-3} ${b-1.700}l3-1.700 3 1.700v3.400l-3 1.700-3-1.700z`,'#48b3dc',bor('#1d6e92',.900))).join('')}</g>`;
const BASTON=`${li('M1 24V-44','#5a3018',4.600)}${li('M1.300 22V-43','#a4663a',2)}${el(1,-47,4.300,5,'#6f3f20',bor('#432311'))}${el(2.200,-49,1.300,1.600,'#b97a48')}${li('M3-41q9 3 3 13',NAR,2)}`;
export const OSOS={
 /** El guía: túnica marina, bandolera roja y la montaña bordada. */
 grande:(o={})=>con({w:1.130,piel:'blanco',ropa:MAR,puno:NAR,pant:CAQ,sentado:true,bi:{a:26,b:-34},bd:{a:-24,b:30},frente:botas(CAQ,'#6f3f24'),
  cuerpo:pa('M-16-53 -6-53 23-23 20-14Z',ROJ,bor('#8f2620',1.100))+li('M-10-52 22-20','#ff8d70',1.300)+pico(-9,-29,.820,NAR,'#ffe9c8')+li('M-24-19Q0-11 24.500-19',NAR,3.600)+li('M-24-21.500Q0-13.500 24.500-21.500','#ffd9a0',1)+pa('M-14-52.500Q2-43 17-52.500L15-46.500 5-41.500 2-45-1-41.500-12-46Z','#fffaf2',bor('#c9b8a6',1)),
  espalda:cadera(CAQ,'#7d5a30')+pa('M16-53 6-53 -23-23 -20-14Z',ROJ,bor('#8f2620',1.100))+li('M-24-19Q0-11 24.500-19',NAR,3.600),cab:{cejas:'#c79a78',boca:'son',k:1.050,grande:1.080}},o),
 /** El del mameluco celeste, con su fleco naranja. */
 mameluco:(o={})=>con({k:.790,piel:'perla',ropa:CEL,puno:B,pant:CEL,sentado:true,bi:{a:26,b:-30},bd:{a:-22,b:26},
  frente:[[-19,-12],[19.500,12]].map(([x,g])=>`<g transform="translate(${x} -5) rotate(${g})">${el(0,0,9.800,9.300,CEL,bor(CEL))}${el(.300,.600,6.600,6.200,'#e8f6fc')}${el(.300,1.600,2.800,2.300,NAR)}${[-2.700,.300,3.300].map((a,i)=>el(a,i%2?-2.300:-1.300,1.100,1.100,NAR)).join('')}</g>`).join(''),
  cuerpo:li('M2-51V-15','#3f8fb8',1.500)+[-45,-38].map(y=>el(2,y,2.100,2.100,B,bor('#7fb3cc',.9))).join('')+pa('M-8-32H12V-23Q11-17.500 2-17.500-7-17.500-8-23Z',B,bor('#a9c7d6',1.100))+pico(2,-23,.560,NAR,'#ffe9c8')+li('M-12-50Q2-42 15-50.500',B,3),
  espalda:cadera(CEL,'#4f9fc8')+li('M2-51V-15','#3f8fb8',1.500)+pa('M-13-27Q1-22 15-27V-17Q1-12-13-17Z',cl(CEL,.3),bor('#3f8fb8',1)),cab:{k:1.190,gorro:'fleco',grande:1.160,cejas:'#b79aa0',boca:'risa'}},o),
 /** El chico: pantaloncito verde con tirantes, descalzo. */
 chico:(o={})=>con({k:.640,piel:'blanco',ropa:'#fffaf2',pant:VER,sentado:true,bi:{a:36,b:-34},bd:{a:-34,b:32},
  frente:[-19,19.500].map(x=>el(x,-8,11,9.800,VER,bor(VER,1.200))).join('')+patas('#fffaf2','#d6c5b9'),
  cuerpo:pa('M-23-32Q1-26 25-32C27-20 23-13 20-12Q0-7-20-12C-24-14-25-22-23-32Z',VER,bor(VER,1.200))+pa('M-23-32Q-16-30-10-29.200C-14-21-12-14-9-10.200L-20-12C-24-14-25-22-23-32Z',os(VER,.2))+li('M-7-29-9-51M10-29 11-51','#1d6b56',5.600)+li('M-7-29-9-51M10-29 11-51','#3aa98a',3.600)+el(-7,-28.500,2.700,2.700,ORO,bor('#a87416',.9))+el(10,-28.500,2.700,2.700,ORO,bor('#a87416',.9)),
  espalda:cadera(VER,'#1d6b56')+li('M-12-20 12-52M13-20-11-52',VER,3.600)+pa('M-23-26Q1-20 25-26L23-15Q0-9-22-15Z',VER,bor(VER,1.100)),cab:{k:1.260,gorro:'mechon',grande:1.240,cejas:'#c79a78',boca:'diente'}},o),
 /** «Tú»: gorra con rombo, pañuelo rojo, mochila naranja y bastón. Ahora va de pie, subiendo. */
 tu:(o={})=>con({piel:'blanco',ropa:MAR,puno:'#fffaf2',pant:'#28375a',bota:'#8a4a24',alta:true,media:ROJ,tras:mochila(-23),bi:{a:26,b:-46},bd:{a:-56,b:42,cosa:BASTON},
  cuerpo:li('M2-40V-15',os(MAR,.3),1.500)+[-31,-23].map(y=>el(6,y,1.900,1.900,ORO)).join('')+li('M-24-19Q0-11 24-19','#8a4a24',3.600)+pa('M-1.500-18.500H7V-11.500H-1.500Z',ORO,bor('#a87416',1))+pa('M-14-52C-21-44-23-36-23-28L-17-27C-17-37-13-45-7-51Z',NAR,bor('#a8500f',1.100))+pa('M14-52C20-44 23-36 23-28L18-27C18-37 14-45 9-51Z',NAR,bor('#a8500f',1.100))
   +pa('M-17-51Q2-41 19-52L16-44Q3-36-15-43Z',ROJ,bor('#8f2620',1.100))+pa('M-3-41 3-24 13-39Z',ROJ,bor('#8f2620',1.100))+li('M-13-48Q2-40 16-49','#ff8d70',1.300)+el(4,-41,2.700,2.700,ORO,bor('#a87416',1)),
  espalda:`<g transform="translate(1 0)">${mochila(0,1.080)}</g>`,cab:{gorro:'gorra',cejas:'#c79a78',boca:'son',grande:1.060}},o),
};
/** Uno dormido: ojos cerrados y la cabeza vencida. */
export const duerme=g=>({cls:'d2',cab:{ojos:'dormido',boca:'calma',giro:g}});
export const zetas=(x,y,k)=>`<g class="zetas" transform="translate(${x} ${y}) scale(${k})">${[[0,0,1],[9,-11,1.350],[21,-24,1.700]].map(([a,b,q])=>`<path d="M${a} ${b}h${6*q}l${-6*q} ${7*q}h${6*q}" fill="none" stroke="#e8f1ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`;
