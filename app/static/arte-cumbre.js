// Los cuatro de la montaña con el dibujo de los del valle (campamento 436): el guía, el de la camisita celeste y el chiquitín, en la
// cumbre, y «Tú», en el sendero. Aquí solo está el dibujo, como SVG en texto: `cumbre-viva.js` lo arma y le da la postura del momento.
// Los pies van en (0, 0) y el guía mide unos 104 de alto. Los cuatro son blancos: el de la camisita no lleva nada más, ni copete, y el
// chiquitín no lleva ropa.
import { oso, el, pa, li, bor, os, cl, B } from './arte-oso.js';
import { FAROL, abrigo } from './vestuario-oso.js'; // y, de paso, la capucha de la lluvia

const NAR = '#ff8f2e', ROJ = '#d8432f', MAR = '#1c4d70', CEL = '#79c4e8', ORO = '#ffce5a', BLA = '#fffaf2', SOM = '#d6c5b9', PIEL = '#f0a98e', CAQ = '#b98b54';

// ------------------------------------------------------------------------------------------------ piezas
/** Sentado con pantalón: el bajo de la pernera y la suela de la bota, con su dibujo. */
const suela=(x,s,q,b)=>`<g transform="translate(${x} -6.5) rotate(${s*15})">${pa('M-10.5-3C-11-13-5-15 0-15 6-15 11-12 10.5-2L9 5H-9Z',q,bor(q,1.2))}${pa('M-10.5-3C-11-13-5-15 0-15-6-11-7-4-5.5 5H-9Z',os(q,.2))}${pa('M-9.5-3C-9.5-12.5 9.5-12.5 9.5-3 9.5 .5 7.8 1.5 7.7 4 7.5 9.3-7.5 9.3-7.7 4-7.8 1.5-9.5 .5-9.5-3Z',b,bor(b,1.2))}${pa('M-6.7-3.2C-6.7-9.6 6.7-9.6 6.7-3.2 6.7-1.2 5.5-.3 5.3 .7H-5.3C-5.5-.3-6.7-1.2-6.7-3.2Z','#e9c793')}${pa('M-5 3H5C5 6.8-5 6.8-5 3Z','#e9c793')}${li('M-4-5.2q4 1.8 8 0M-4.5-2.3q4.5 1.8 9 0','#b98b54',1.3)}</g>`;
const botas=(q,b)=>suela(-18.5,-1,q,b)+suela(19,1,q,b);
/** La planta de una pata descalza, con sus almohadillas. */
const planta=(x,g)=>`<g transform="translate(${x} -5) rotate(${g})">${el(0,0,9.6,9.2,BLA,bor(SOM,1.2))}${el(.3,2.3,4.9,3.9,PIEL)}${[[-5.3,-2.7],[0,-4.9],[5.3,-2.7]].map(([a,b])=>el(a,b,1.9,2,PIEL)).join('')}</g>`;
const patas=planta(-19,-12)+planta(19.5,12);
/** La montaña bordada: el emblema del guía y el de la camisita. */
const pico=(x,y,k,a,b)=>`<g transform="translate(${x} ${y}) scale(${k})">${pa('M-9 6-2-7 2-1 4.5-4.5 10 6Z',a,bor(a,1))}${pa('M-4.5-2.3-2-7 .5-3.3-1.2-1.7-2.7-3Z',b)}</g>`;
const bufanda=pa('M-21-52C-10-45 14-44 26-53L27-45C14-35-10-35-22-43Z',ROJ,bor('#8f2620'))+pa('M-21-52C-14-47.5-8-46-2-45.7L-3-37.5C-11-37.7-18-40-22-43Z',os(ROJ,.2))+pa('M9-43 6-21 16-19.5 19-43Z',ROJ,bor('#8f2620'))+li('M7.5-33 17.5-32M6.8-27 16.8-25.5','#ffe3b0',2.2)+li('M7-20.5v4M11-20v4M15-19.5v4',ROJ,1.6);
/** Sentados de espaldas: la cadera redonda y los talones que asoman. */
const cadera=(q,s)=>el(-19,-1.5,8,3.6,q,bor(s,1.1))+el(19.5,-1.5,8,3.6,q,bor(s,1.1))+pa('M-22-19C-31-12-28 0-15 .5H16C29 0 32-12 23-19Q0-12-22-19Z',q,bor(s,1.2))+pa('M-22-19C-31-12-28 0-15 .5H-6C-17-3-18-11-12-16.3Z',s,'opacity=".5"');
const BASTON=`${li('M1 24V-44','#5a3018',4.6)}${li('M1.3 22V-43','#a4663a',2)}${el(1,-47,4.3,5,'#6f3f20',bor('#432311'))}${el(2.2,-49,1.3,1.6,'#b97a48')}${li('M3-41q9 3 3 13',NAR,2)}`;
/** De lado, un bastón corto: el alto le cruzaría la cara. */
const BORDON=`${li('M1 26V-17','#5a3018',4.6)}${li('M1.3 24V-16','#a4663a',2)}${el(1,-19,4.3,4.6,'#6f3f20',bor('#432311'))}${li('M3-14q8 3 3 12',NAR,2)}`;
/** El moño de los días de fiesta, al cuello del guía. */
const MONO=`<g transform="translate(3-47)">${pa('M0 0C-6-9-17-10-18-3-19 5-7 7 0 1Z',ORO,bor('#b9791c',1.1))}${pa('M0 0C6-9 17-10 18-3 19 5 7 7 0 1Z',ORO,bor('#b9791c',1.1))}${pa('M0 0C6-1 12-1 18-3 18 4 7 7 0 1ZM0 0C-6-1-12-1-18-3-18 4-7 7 0 1Z','#e0a136')}${el(0,.5,3.8,4,'#ffe08f',bor('#b9791c',1.1))}</g>`;

// ------------------------------------------------------------------------------------------------ lo que llevan en la mano (en 0, 0)
const CATALEJO=`<g transform="translate(8-4) rotate(-7) scale(.9)">${pa('M-13-5H3V5H-13Z','#8a4a24',bor('#4a2212'))}${pa('M2-6.5H17V6.5H2Z','#a55a2c',bor('#4a2212'))}${pa('M16-8H31V8H16Z',ORO,bor('#a87416'))}${li('M2-6V6M16-7.5V7.5','#ffe08f',2.4)}${pa('M31-9H35V9H31Z','#ffe08f',bor('#a87416'))}${li('M4-3H14M18-4.5H29','#fff0c4',1.6)}</g>`;
const BANDERIN=`${li('M0 12V-42','#8a5626',3)}${pa('M1-42C10-47 18-37 32-41L26-31 33-21C18-17 10-27 1-22Z',NAR,bor('#a8500f'))}${pa('M7-28 12-36 15.5-31.5 19-34 23-27Z','#ffe9c8')}`;
const LUCERO=`${li('M0 12V-18','#8a5626',2.8)}${pa('M0-46 5.5-33 19.5-32 9-23 12.5-9.5 0-17-12.5-9.5-9-23-19.5-32-5.5-33Z',ORO,bor('#c98a24'))}${pa('M0-39 3.5-30 12-29 5.5-24 7.5-16 0-20.5Z','#fff3c0')}`;
const CORAZON=`<g transform="translate(-6 2)">${pa('M0 11C-15 1-15-12-6.5-12-2.5-12 0-9 0-7 0-9 2.5-12 6.5-12 15-12 15 1 0 11Z',ROJ,bor('#8f2620'))}${li('M-9-5q0-3.5 3-3.5','#ffb3a0',2.2)}</g>`;
const MAPA=`<g transform="translate(5-3) rotate(6)">${pa('M-17-10-6-13 6-9.5 17-13V9L6 12.5-6 9-17 12Z','#fff1cf',bor('#b98b4a'))}${pa('M-6-13 6-9.5V12.500L-6 9Z','#ecd6a4')}${li('M-13 6q4-7 9-5t8-4 8-4',ROJ,1.9,'stroke-dasharray="2.6 2.6"')}${pa('M8-4 11-9 14-4Z','#2f8f77')}</g>`;
const TAZA=`<g transform="translate(-2-3)">${li('M8-4q8 0 7 5t-8 4','#c23a2b',3)}${pa('M-9-7H9L7.500 8Q0 11-7.5 8Z','#d8432f',bor('#8f2620'))}${el(0,-7,9,2.6,'#5a2f1a',bor('#8f2620',1))}${li('M-3-12q-3-4 0-7t0-6M4-12q-3-4 0-6.5','#ffffff',1.8,'opacity=".8"')}</g>`;
const TECOMATE=`<g transform="translate(-3 3)">${pa('M-3.5-16H3.500L3-10C8-8 8.5-3 5.5 0 12 3 12 17 0 17-12 17-12 3-5.5 0-8.5-3-8-8-3-10Z','#b9803a',bor('#6b4216'))}${li('M-5.5-.5Q0 1.5 5.5-.5',ROJ,2.6)}${pa('M-3.5-20H3.500V-15H-3.5Z','#6b4216')}${li('M-6.5 5q-1 6 2 8','#e6b872',2)}</g>`;
/** Cada cosa y cómo la sostiene: en qué mano, con qué brazo y si la tapan los dedos. */
const MANOS={
 catalejo:['d',{a:-150,b:-16,cosa:CATALEJO}],bandera:['d',{a:-126,b:-16,cosa:BANDERIN}],farol:['d',{a:-98,b:-10,cosa:FAROL}],estrella:['d',{a:-112,b:-22,cosa:`<g transform="scale(.82)">${LUCERO}</g>`}],
 saludo:['d',{a:-4,b:72,dedo:0,cosa:CORAZON}],mapa:['i',{a:4,b:-84,cosa:MAPA}],chocolate:['i',{a:-2,b:-100,cosa:TAZA}],tecomate:['i',{a:10,b:-62,cosa:TECOMATE}],
};
const enMano=(id)=>{const m=MANOS[id];return m?{['b'+m[0]]:m[1]}:{};};

// ------------------------------------------------------------------------------------------------ la mochila y los trajes de «Tú»
const PARCHES=[[-12.5,-15.5],[-5.5,-17],[-12.5,-9],[-5.5,-10],[-12.5,-2.8],[-5.5,-3.3],[-10.5,8.5],[-3.5,8.5]],
 PARCHES_ATRAS=[[-7,-13.5],[0,-15.5],[7,-13.5],[-7,-5],[0,-7],[7,-5],[-7,8.5],[7,8.5]], COLORES=['#48b3dc','#f6c22f','#e2573a','#77b66f'];
const flor=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">${[0,72,144,216,288].map(a=>`<g transform="rotate(${a})">${el(0,-5,4,4.4,'#f3a4c4',bor('#b8557f',.9))}</g>`).join('')}${el(0,0,2.8,2.8,ORO)}</g>`;
/** `equipo`: 1, la cuerda; 2, también el piolet. `parches`: uno por medalla de constancia. */
const mochila=(x,k,{equipo=0,parches=0,florece=false,sitios=PARCHES}={})=>`<g transform="translate(${x} -31) scale(${k})">${equipo>1?`<g transform="translate(-13 0) rotate(-9)">${li('M0 20V-30','#8a5626',3.6)}${pa('M-13-27C-7-34 5-35 12-29L2-28.5 1.5-25H-2L-2.5-28.5Z','#97a3b4',bor('#4a5566'))}</g>`:''}${pa('M-15-19C-15-25-9-28 0-28 9-28 15-25 15-19Z','#e9d3a6',bor('#a5783c'))}${li('M-10-22.5H10','#c79a5c',1.7)}${equipo>0?[0,3.6,7.2].map(y=>li(`M-13-${31-y}Q0-${36-y} 13-${31-y}`,'#5f7d3a',4.2)+li(`M-13-${31-y}Q0-${36-y} 13-${31-y}`,'#b5cf78',2.2)).join(''):''}${pa('M-17-14C-17-20-12-21-8-21H8C13-21 17-19 17-14L18 10Q18 17 11 17H-11Q-18 17-18 10Z',NAR,bor('#a8500f',1.3))}${pa('M-17-14C-17-20-12-21-8-21H-3C-9-10-9 6-5 17H-11Q-18 17-18 10Z',os(NAR,.17))}${pa('M-15 3H13V11Q13 14.5 9 14.5H-11Q-15 14.5-15 11Z',cl(NAR,.22),bor('#a8500f',1.1))}${sitios.slice(0,parches).map(([a,b],i)=>pa(`M${a-2.7} ${b-1.5}l2.7-1.5 2.7 1.5v3l-2.7 1.5-2.7-1.5z`,COLORES[i%4],bor(COLORES[i%4],.9))).join('')}${florece?flor(-9,-22,1.15):''}</g>`;
const tirantes=(q,s)=>pa('M-14-52C-21-44-23-36-23-28L-17-27C-17-37-13-45-7-51Z',q,bor(s,1.1))+pa('M14-52C20-44 23-36 23-28L18-27C18-37 14-45 9-51Z',q,bor(s,1.1));
const cinto=(q=ORO)=>li('M-24-19Q0-11 24-19','#8a4a24',3.6)+pa('M-1.5-18.5H7V-11.5H-1.5Z',q,bor('#a87416',1));
const pechera=(q)=>li('M2-42V-15',os(q,.3),1.5)+[-31,-23].map(y=>el(6,y,1.9,1.9,ORO)).join('');
const atado=(q,s,l)=>pa('M-17-51Q2-41 19-52L16-44Q3-36-15-43Z',q,bor(s,1.1))+pa('M-3-41 3-24 13-39Z',q,bor(s,1.1))+li('M-13-48Q2-40 16-49',l,1.3)+el(4,-41,2.7,2.7,ORO,bor('#a87416',1));
const delantal=(q,s,peto)=>li('M-11-51-9-36M13-51 12-36',q,3.2)+pa(`M-11-38H14L16-27C20-24 22-19 21-13Q2-8-18-13C-19-19-17-24-13-27Z`,q,bor(s,1.1))+pa('M-11-38H-4C-9-28-10-18-8-11.3L-18-13C-19-19-17-24-13-27Z',os(q,.13))+peto;
const DE_LADO=(q,s,t)=>pa('M-6-52C-13-44-13-34-9-27L-3-28C-6-36-5-45 1-52Z',NAR,bor('#a8500f',1.1))+li('M-22-19Q0-12 24-19','#8a4a24',3.6)+pa('M-14-51Q2-42 17-52L18-45Q4-36-13-44Z',q,bor(s,1.1))+pa('M6-42 15-29 19-46Z',q,bor(s,1.1))+(t??'');
/** Un traje por parada visitada: la gorra, la ropa y lo que va encima. El de fábrica es el de la gorra marina con su rombo. */
const TRAJES={
 tren:{gorro:'gorra',ropa:MAR,cuerpo:pechera(MAR)+cinto()+tirantes(NAR,'#a8500f')+atado(ROJ,'#8f2620','#ff8d70'),lado:DE_LADO(ROJ,'#8f2620')},
 senda:{gorro:'camino',ropa:'#f0e2c4',puno:'#e07a38',pant:'#5b4636',media:'#e07a38',cuerpo:pa('M-14-52C-21-43-25-30-23-19-20-14-13-13-8-13-6-26-7-40-4-53ZM15-52C21-43 25-30 23-19 20-14 16-13 13-13 12-26 12-40 8-53Z','#e07a38',bor('#8f4216',1.1))+[-38,-30,-22].map(y=>el(3,y,1.7,1.7,'#6f3b2c')).join('')+cinto()+tirantes('#6f3b2c','#3f1f16')+pa('M-14-52.5Q2-44 17-52.5L13-45 4-42-9-45Z','#fff6e2',bor('#c9b48a',1)),lado:DE_LADO('#e07a38','#8f4216')},
 faro:{gorro:'sueste',ropa:'#ffd14b',puno:'#ffd14b',pant:'#1d5078',bota:'#c23a2b',media:'',cuerpo:abrigo('#ffd14b',li('M2-50V-8','#b9861a',1.6)+[-39,-28,-17].map(y=>el(-6,y,2.2,2.2,'#1d5078')+el(10,y,2.2,2.2,'#1d5078')).join(''))+tirantes(NAR,'#a8500f')+pa('M-15-52Q2-42 18-52L16-44Q2-36-13-44Z','#1d5078',bor('#0e2c46',1.1)),lado:abrigo('#ffd14b',li('M10-51Q18-30 17-11','#b9861a',1.6))+DE_LADO('#1d5078','#0e2c46')},
 molino:{gorro:'panuelo',ropa:'#e2573a',puno:'#fff1da',pant:'#194e65',media:'#fff1da',cuerpo:delantal('#fff6e2','#c9b48a',pa('M-3-24 2-31 7-24 12-19H-8Z','#e9bf74',bor('#a87c2e',1))+li('M2-31V-19','#a87c2e',1.2))+tirantes(NAR,'#a8500f')+pa('M-14-52.5Q2-44 17-52.5L13-46 3-43-10-46Z','#194e65',bor('#0c2c3b',1)),lado:pa('M-2-38H20L24-13Q12-9-2-11Z','#fff6e2',bor('#c9b48a',1.1))+DE_LADO('#194e65','#0c2c3b')},
 cristal:{gorro:'jardin',ropa:'#77b66f',puno:'#fff1da',pant:'#4a5a8c',bota:'#a5482f',media:'#b84455',cuerpo:delantal('#4a5a8c','#26335a',pa('M-5-26H9V-19Q9-16 2-16-5-16-5-19Z',cl('#4a5a8c',.24),bor('#26335a',1))+el(-8,-36,1.9,1.9,ORO)+el(11,-36,1.9,1.9,ORO)+flor(2,-24,.62))+tirantes(NAR,'#a8500f')+atado('#b84455','#6f1f2e','#f08a9a').replace(/<path[^>]*M-3-41[^>]*>/,''),lado:pa('M-2-38H18L24-12Q12-9-2-11Z','#4a5a8c',bor('#26335a',1.1))+DE_LADO('#b84455','#6f1f2e')},
 nido:{gorro:'boina',ropa:'#a5482f',puno:'#ffbf49',pant:'#4b3a2e',media:'#ffbf49',cuerpo:pechera('#a5482f')+cinto()+tirantes(NAR,'#a8500f')+pa('M-17-51Q2-41 19-52L17-42Q3-33-16-41Z','#ffbf49',bor('#a86a14',1.1))+li('M-14-46Q3-37 16-47','#7c3020',1.6)+pa('M9-43 7-24 17-22.5 18-43Z','#ffbf49',bor('#a86a14',1.1))+li('M8-29 17.3-28','#7c3020',1.6),lado:DE_LADO('#ffbf49','#a86a14')},
 cabina:{gorro:'gafas',ropa:'#358bcc',puno:'#f3efe6',pant:'#203458',bota:'#5b6b7a',media:'#f3efe6',cuerpo:pa('M-22-34Q0-24 23-34L25-26Q0-16-24-26Z','#203458')+li('M2-44V-14','#f3efe6',2.2)+cinto('#c9d3e2')+tirantes(NAR,'#a8500f')+pa('M-19-53C-24-46-17-41-12-42-8-37 0-36 4-39 9-36 16-38 18-42 24-43 25-50 20-53Q2-44-19-53Z','#f3efe6',bor('#b9ae9c',1.2)),lado:pa('M-20-34H22L24-26H-22Z','#203458')+DE_LADO('#f3efe6','#b9ae9c')},
};
const CAPOTE={ropa:'#f8c534',puno:'#f8c534',pant:'#2a5f87',bota:'#c23a2b',media:'',cuerpo:abrigo('#f8c534',li('M3-50V-9','#c98a1e',1.6)+[-40,-29,-18].map(y=>el(8,y,2.1,2.1,B,bor('#c98a1e',.9))).join('')),lado:abrigo('#f8c534',li('M10-51Q18-30 17-11','#c98a1e',1.6)),espalda:'',cab:{gorro:'capucha'}};

// ------------------------------------------------------------------------------------------------ los cuatro
const con=(base,{frio,pies,...o})=>oso({...base,...o,bi:{...base.bi,...o.bi},bd:{...base.bd,...o.bd},cab:{...base.cab,...o.cab},frente:(o.v==='espalda'||pies?'':base.frente||'')+(frio?bufanda:'')+(o.frente||'')});
const FIGURAS={
 /** El guía: túnica marina, bandolera roja y la montaña bordada. En marzo y abril, su sombrero de palma; de fiesta, un moño. */
 grande:({cumple,palma,gala,...o})=>con({w:1.13,piel:'blanco',ropa:MAR,puno:NAR,pant:CAQ,sentado:true,bi:{a:26,b:-34},bd:{a:-24,b:30},frente:botas(CAQ,'#6f3f24'),
  cuerpo:pa('M-16-53 -6-53 23-23 20-14Z',ROJ,bor('#8f2620',1.1))+li('M-10-52 22-20','#ff8d70',1.3)+pico(-9,-29,.82,NAR,'#ffe9c8')+li('M-24-19Q0-11 24.5-19',NAR,3.6)+li('M-24-21.5Q0-13.5 24.5-21.5','#ffd9a0',1)+pa('M-14-52.5Q2-43 17-52.5L15-46.5 5-41.5 2-45-1-41.5-12-46Z',BLA,bor('#c9b8a6',1)),
  espalda:cadera(CAQ,'#7d5a30')+pa('M16-53 6-53 -23-23 -20-14Z',ROJ,bor('#8f2620',1.1))+li('M-24-19Q0-11 24.5-19',NAR,3.6),cab:{gorro:cumple?'fiesta':palma?'palma':'',cejas:'#b98a66',cejaW:3.2,boca:'son',k:1.05,w:1.05,nariz:1.14,grande:1}},{...o,frente:gala?MONO:''}),
 /** El de la camisita celeste: lo demás es pelaje blanco. */
 mameluco:({cumple,palma,gala,...o})=>con({k:.79,piel:'blanco',ropa:CEL,puno:B,pant:BLA,sentado:true,bi:{a:26,b:-30},bd:{a:-22,b:26},frente:patas,
  cuerpo:pa('M-24-21Q0-13 25-21C26-16 23-12.5 20-12Q0-7-20-12C-23-12.5-25-16-24-21Z',BLA,bor(SOM,1.1))+pa('M-24-21Q-17-18.5-10-17.5L-9-10.3-20-12C-23-12.5-25-16-24-21Z',SOM,'opacity=".55"')+li('M-24-21.5Q0-13.5 25-21.5',B,3)+li('M2-51V-18','#3f8fb8',1.5)+[-45,-38].map(y=>el(2,y,2.1,2.1,B,bor('#7fb3cc',.9))).join('')+pa('M-7-33.5H11V-25.5Q10-20.5 2-20.5-6-20.5-7-25.5Z',B,bor('#a9c7d6',1.1))+pico(2,-25.5,.5,NAR,'#ffe9c8')+li('M-12-50Q2-42 15-50.5',B,3),
  espalda:cadera(BLA,SOM)+li('M-23-20Q0-13 24-20',B,3)+li('M2-51V-17','#3f8fb8',1.5),cab:{liso:true,k:1.19,grande:1.24,sep:.8,cejas:'#c79a78',boca:'risa'}},o),
 /** El chiquitín: todo pelaje blanco, sin ropa. */
 chico:({cumple,palma,gala,...o})=>con({k:.64,piel:'blanco',ropa:BLA,puno:'no',pant:BLA,sentado:true,bi:{a:26,b:-26},bd:{a:-24,b:24},frente:patas,
  cuerpo:pa('M-13-36C-15-24-11-14 2-14 15-14 19-24 16-36 12-45-9-45-13-36Z','#fff0e2')+li('M2-22.5q-2 1.5-.5 3',SOM,1.5),espalda:cadera(BLA,SOM),cab:{k:1.26,gorro:'mechon',grande:1.36,sep:1.7,nariz:.86,cejas:'#d3b08f',boca:'diente'}},o),
 /** «Tú»: su mochila naranja, su bastón y el traje de la última parada. De pie, subiendo. */
 tu:({traje,capote,cumple,equipo,parches,florece,...o})=>{
  const {gorro,...ropa}=TRAJES[traje]??TRAJES.tren,q={equipo,parches,florece},v=o.v;
  return con({piel:'blanco',cola:false,puno:BLA,pant:'#28375a',bota:'#8a4a24',alta:true,media:ROJ,...ropa,tras:v==='espalda'?'':mochila(v==='perfil'?-21:-23,v==='perfil'?.92:1,q),bi:{a:26,b:-46},bd:{a:-56,b:42,cosa:BASTON},espalda:`<g transform="translate(1 0)">${mochila(0,1.08,{...q,sitios:PARCHES_ATRAS})}</g>`,
   ...(capote?CAPOTE:{}),cab:{gorro:cumple?'fiesta':capote?'capucha':gorro,cejas:'#c79a78',boca:'son',w:.98,sep:.6,grande:1.12}},{...o,...(v==='perfil'?{bi:{a:14,b:-26},bd:{a:-46,b:-34,cosa:BORDON,...o.bd}}:{})});
 },
};
/** Alto de cada uno frente al guía. */
export const TALLAS={grande:1,mameluco:.79,chico:.64,tu:1.16};
/** De pie, para cuando bajan a jugar a la plaza (`osos-calle.js`): sin el bastón y con una mano delante, para lo que lleven. */
const DE_PIE={
 guia:['tu',{}],grande:['grande',{bota:'#6f3f24',alta:true,media:NAR}],mameluco:['mameluco',{bota:BLA}],chico:['chico',{bota:BLA}],
};
export const deLaFamilia=(tipo)=>tipo in DE_PIE;
export function enLaPlaza(tipo,o={}){
 const [quien,ropa]=DE_PIE[tipo];
 return FIGURAS[quien]({...ropa,sentado:false,pies:true,cola:false,bi:{a:16,b:-14},bd:{a:-24,b:-62,cosa:''},...o});
}
/** El SVG de uno, visto de `v` («tres», «perfil» o «espalda»), con la luz, la ropa del día y lo que lleva en la mano (`mano`). */
export const figura=(quien,{mano='',...o}={})=>FIGURAS[quien]({...o,...enMano(mano)});
