// Segunda vuelta de los osos. Pies en (0,0), unos 100 de alto. Miran a la derecha; a la izquierda, f:-1. La luz llega por la derecha.
const n1=(n)=>+n.toFixed(2);
const rgb=h=>{h=h.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
export const mez=(a,b,t)=>{const A=rgb(a),B=rgb(b);return hex(A.map((v,i)=>v+(B[i]-v)*t))};
const os=(c,t=.24)=>mez(c,rgb(c).reduce((a,b)=>a+b)>600?'#5c2c12':'#2a1030',t), cl=(c,t=.2)=>mez(c,'#fff3d0',t);
/** Misma luz para todos: cada color pasa por el mismo filtro de noche o de tarde. */
export const luz=(svg,m)=>m==='dia'?svg:m==='lluvia'?svg.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi,h=>{const c=rgb(h);return hex([c[0]*.900+4,c[1]*.920+5,c[2]*.950+9])}):svg.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi,h=>{const c=rgb(h);return m==='noche'?hex([c[0]*.79+2,c[1]*.80+5,c[2]*.84+22]):hex([c[0]*.97+3,c[1]*.90+4,c[2]*.89+8])});
const PELOS={blanco:{pelo:'#fffaf2',som:'#d6c5b9',luz:'#ffffff',hoc:'#fff2e6'},crema:{pelo:'#fff8ee',som:'#d9c4b0',luz:'#ffffff',hoc:'#fff0e0'},perla:{pelo:'#faf8f8',som:'#c9c3cc',luz:'#ffffff',hoc:'#fff4ee'},miel:{pelo:'#fffaf0',som:'#d8c3af',luz:'#ffffff',hoc:'#fff1e2'}};
const RAS='#2a1512',ORE='#ea9f86',MEJ='#f08a6c',LIN='#43241a';
const el=(cx,cy,rx,ry,f,x='')=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
const pa=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const li=(d,c,w,x='')=>`<path class="m" d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" style="--w:${w+3}" ${x}/>`;
const bor=(c,w=1.2)=>`stroke="${os(c,.34)}" stroke-width="${w}" stroke-linejoin="round"`;
const CAB={ // contornos de la cabeza: mechón arriba y patillas a los lados
 tres:'M-20-89C-14-95-7-97-1-97L-1.500-101 3-98 6-102.500 7.500-97.500C18-95.500 26-87 28-76 28.700-71 30-67.500 32-64.500C32-63 31-62 30-61.500C31-59.500 30-57.500 26.500-56.500C21-48.500 12-45.500 2-45.500C-9-45.500-18-48-24-54C-27-53.500-28.500-55-28-57C-31-57.500-32.500-59.500-31.500-61.500C-32.500-63.500-31.500-66-29.700-67.500C-30.500-77-27-84.500-20-89Z',
 perfil:'M-25-71C-26-87-13-97 0-97L-.500-101 4-98 7-102 8.500-96.500C17-93.500 21.500-86 23.500-78.500 31-78.500 40-73.500 40-66 40-58 32-53.500 23-52.500 16-46.500 7-45.500-3-46L-6-42.500-9.500-47-16-44.500-16.500-50C-22-54.500-24.700-62-25-71Z',
 espalda:'M-22-88C-16-95-7-97-2-97L-1-101.500 2.500-98 6-102 7-97C15-96 21-93 24-87 29-80 30.500-73 29.700-67.500C31.500-66 32.500-63.500 31.500-61.500C32.500-59.500 31-57.500 28-57C28.500-55 27-53.500 24-54C18-48 10-45.500 0-45.500C-10-45.500-18-48-24-54C-27-53.500-28.500-55-28-57C-31-57.500-32.500-59.500-31.500-61.500C-32.500-63.500-31.500-66-29.700-67.500C-30.500-74-28-81.500-22-88Z'};
export const DEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(CAB).map(([k,d])=>`<clipPath id="k-${k}"><path d="${d}"/></clipPath>`).join('')}<radialGradient id="g-halo"><stop offset="0" stop-color="rgb(255,220,130)" stop-opacity=".75"/><stop offset="1" stop-color="rgb(255,190,80)" stop-opacity="0"/></radialGradient><clipPath id="k-cuerpo"><path d="M-14-52C-21-43-25-30-23-19-20-13 20-13 23-19 25-30 21-43 14-52Z"/></clipPath></defs></svg>`;
const TORSO='M-14-52C-21-43-25-30-23-19-20-13 20-13 23-19 25-30 21-43 14-52Z';
const FALDA='M-19-35C-25-25-30-14-31-6Q0 3 31-6C30-14 25-25 19-35Z';

function ojo(x,y,{ojos='normal',grande=1,pestanas},c){
  if(ojos==='feliz')return li(`M${x-4} ${y+1.500}q4-5.600 8 0`,RAS,2.300);
  if(ojos==='dormido')return li(`M${x-4} ${y}q4 3.600 8 0`,RAS,2.200);
  const rx=3.300*grande,ry=4.200*grande;
  return `<g class="ojo">${el(x,y,rx,ry,RAS)}${el(n1(x+1.100*grande),n1(y-1.700*grande),n1(1.250*grande),n1(1.400*grande),'#ffffff')}${el(n1(x-1*grande),n1(y+1.700*grande),n1(.700*grande),n1(.700*grande),'#b98a78')}</g>`
   +(ojos==='entre'?pa(`M${x-4.600} ${y-5}h9.200v4.300q-4.600-1.600-9.200 0z`,c.pelo)+li(`M${x-4} ${n1(y-.900)}q4-1.700 8 0`,RAS,1.700):'')
   +(pestanas?li(`M${x-3.600} ${y-2.600}l-2.600-1.800M${x-2} ${y-4.300}l-1.700-2.300`,RAS,1.300):'');
}
function boca(x,y,b){
  if(b==='oh')return el(x,y+4,3.300,3.900,'#7c2a25')+el(x,n1(y+6.200),2,1.300,'#e87f6d');
  if(b==='risa')return pa(`M${x-6.500} ${y+1}Q${x} ${y+3} ${x+6.500} ${y+.500}Q${x+5} ${y+9} ${x} ${y+9}Q${x-5.500} ${y+9} ${x-6.500} ${y+1}Z`,'#7c2a25')+pa(`M${x-3.500} ${y+7.300}Q${x} ${y+4} ${x+3.600} ${y+7}Q${x} ${y+10} ${x-3.500} ${y+7.300}Z`,'#e87f6d');
  if(b==='diente')return pa(`M${x-6} ${y+1}Q${x} ${y+3.500} ${x+6} ${y+.500}Q${x+4} ${y+8} ${x} ${y+8}Q${x-5} ${y+8} ${x-6} ${y+1}Z`,'#7c2a25')+pa(`M${x-3} ${y+2}h3v3h-3z`,'#ffffff');
  if(b==='calma')return li(`M${x-4} ${y+2.500}q4 2.600 8-.500`,RAS,1.600);
  return li(`M${x} ${y-1.500}v3m0 0q-3.400 4-7 .700m7-.700q3.200 3.700 6.200.300`,RAS,1.700);
}
function rasgos(v,c,o){
  const {cejas,gafas,bigote,barba,pecas,arruga,harina,boca:b='son'}=o;
  if(v==='perfil')return (barba?pa('M4-56C2-46 6-36 18-33 28-37 33-46 32-55 24-51 14-51 4-56Z',barba,bor(barba,1)):'')+pa('M17-74C26-77.500 38-73 38.500-65.500 38.500-58 30-54.800 21-54.500 14-58 11-68 17-74Z',c.hoc)+pa('M32.500-73.500C38-74.500 42.500-71 41.500-67.500 40-65 35-65.500 33-68 31.500-70 31-72.500 32.500-73.500Z',RAS)+el(37.500,-71.600,1.700,.900,'#8d6a62')
    +(b==='oh'?el(30,-58,3.300,3.600,'#7c2a25'):b==='risa'?pa('M36-60.500Q30-58 22-60 24-52.500 30-53 35-54 36-60.500Z','#7c2a25'):li('M35.500-60q-6 3.800-12-.600',RAS,1.700))
    +(bigote?pa('M36-63.500C30-64.500 24-62 20-56 26-55 33-57.500 36-63.500Z',bigote):'')+el(6,-61,5.600,3.600,MEJ,'opacity=".55"')+ojo(13.500,-74,o,c)
    +(cejas?li('M9.500-82.500q4-2.800 8.500-.600',cejas,o.cejaW||2.400):'')
    +(gafas?`<circle cx="14" cy="-74" r="7.200" fill="#ffffff" fill-opacity=".28" stroke="${gafas}" stroke-width="2"/>`+li('M7-75H-9M21-75l4 1',gafas,1.900):'');
  return (barba?pa('M-18-63C-20-50-10-37 8-33.500 25-37 33-49 30.500-62 26-52 20-50 11-50 0-50-12-52-18-63Z',barba,bor(barba,1))+li('M-6-46q2 5 6 7M8-46v7M20-47q-1 5-4 7',os(barba,.16),1.500):'')
    +el(10.500,-59.500,14.500,10.200,c.hoc)+pa('M-3-55Q9-45.500 24-55 20-49 10.500-49 2-49-3-55Z',c.som,'opacity=".45"')
    +pa('M8.600-68.500C12-70.300 18-70.300 20.300-68.700 21.800-66 17-62.400 14.300-62.400 11.500-62.400 7-66 8.600-68.500Z',RAS)+el(12.200,-67.700,2.200,1.100,'#8d6a62')
    +el(-10.500,-60.500,5.800,3.700,MEJ,'opacity=".55"')+el(26.300,-61.500,2.800,3.200,MEJ,'opacity=".5"')
    +boca(14.300,-60.500,b)
    +(bigote?pa('M14-62.500C8-64.500 1-62-1.500-55 -4-55-5-57-4.500-59 -7.500-55-4-51 1-52 7-53 12-56 14-59.500 16-56 21-53.500 26-53 30.500-52.500 32.500-56 30.500-59 30.500-57 29-55.500 27-56 26-62 20-64.500 14-62.500Z',bigote):'')
    +ojo(-2,-72.500,o,c)+ojo(20,-73.500,{...o,grande:(o.grande||1)*.93,pestanas:0},c)
    +(cejas?li(`M-7-${81+(o.cejaA||0)}q4.500-3.600 9.500-.800M16.500-82q3.600-2.700 7.500-.200`,cejas,o.cejaW||2.400):'')
    +(pecas?[[-9,-65],[-5.500,-63.600],[-12,-62.800],[25.500,-65.500],[23.500,-63.500]].map(([x,y])=>el(x,y,.950,.950,'#b9764e')).join(''):'')
    +(arruga?li('M-10.500-71.500l-3-1M-10.200-69l-3 .800',c.som,1.400):'')+(harina?el(-7,-66,3.400,2.200,'#ffffff')+el(-3.500,-64,1.300,1.100,'#ffffff')+el(21,-89,2,1.300,'#ffffff'):'')
    +(gafas?`<circle cx="-2" cy="-${o.gafaY||72}" r="8" fill="#ffffff" fill-opacity=".26" stroke="${gafas}" stroke-width="2"/><circle cx="20" cy="-${(o.gafaY||72)+1}" r="7.200" fill="#ffffff" fill-opacity=".26" stroke="${gafas}" stroke-width="2"/>`+li(`M6-${(o.gafaY||72)+1.500}q3.300-2.400 6.800 0M-10-${(o.gafaY||72)+1}l-15-2.500`,gafas,1.900)+li(`M-6.500-${(o.gafaY||72)+3}l3-2.500`,'#ffffff',1.400):'');
}
function cabeza(v,c,o={}){
  const g=o.gorro?GORROS[o.gorro](v,c):['',''],oreja=(x,y,r,den,cls)=>`<g class="ore ${cls}">${el(x,y,r,n1(r*1.020),c.pelo,bor(c.som,1))}${den?el(n1(x+.600),n1(y+1),n1(r*.560),n1(r*.600),ORE):pa(`M${x-r} ${y}a${r} ${r} 0 0 1 ${r} ${-r}q-3 ${r} 0 ${2*r}a${r} ${r} 0 0 1 ${-r} ${-r}z`,c.som,'opacity=".6"')}</g>`;
  const orejas=v==='perfil'||g[2]?'':oreja(-20.500,-90,9.600,v!=='espalda','oi')+oreja(20.500,-91.500,9,v!=='espalda','od');
  const base=pa(CAB[v],c.som)+`<g clip-path="url(#k-${v})">${v==='perfil'?el(14,-75,31,28,c.pelo):el(v==='espalda'?9:8,-74.500,30,28,c.pelo)}${v==='perfil'?pa('M8-98C20-95 24-86 25-79 21-86 16-92 5-95Z',c.luz):pa('M10-98C24-95 32-82 31-66 28-80 21-91 6-95Z',c.luz)}${v==='espalda'?li('M-8-62q3 4 0 8M0-60q3 4 0 9M8-62q3 4 0 8',c.som,1.700,'opacity=".7"'):''}</g>`;
  return `<g class="cab ${o.cls||''}" transform="translate(0-47) rotate(${o.giro||0}) scale(${o.k||1})"><g class="cabm"><g transform="translate(0 47)">${g[1]}${orejas}${base}${v==='perfil'&&!g[2]?oreja(-7,-91,9.300,true,'oi'):''}${v==='espalda'?'':rasgos(v,c,o)}${g[0]}</g></g></g>`;
}
const B='#fffdf6';
const GORROS={ // [delante, detrás]
 pan:()=>[pa('M-19-87C-33-90-33-109-17-109-15-121 4-123 8-114 18-121 33-112 28-101 34-95 29-87 20-87.500Z',B,bor('#e2d5c4',1.100))+pa('M-19-87C-33-90-33-109-17-109-22-101-19-93-12-87.600Z','#e0d2c2')+li('M-8-103q-2 8 0 14M4-107q0 9 1 17M16-103q2 7 0 13','#d8c9b8',1.700)+pa('M-20-90Q0-83.500 21-91.500L20-82Q0-75-19-81Z','#f6ecdd',bor('#e2d5c4',1.100))+pa('M11-88.300 21-91.500 20-82 11-79.300Z',B),''],
 palma:()=>[pa('M-43-83C-28-93 28-94 46-85 34-74.500-26-73-43-83Z','#e6b458',bor('#b98134'))+pa('M-43-83C-26-77.500 28-78.500 46-85 34-74.500-26-73-43-83Z','#b9803a')+pa('M-19-85C-20-106-9-111 0-106 10-111 23-106 22-87 9-81.500-8-81-19-85Z','#f2c971',bor('#b98134'))+pa('M-19-85C-20-103-12-109-4-107.500-12-100-13-90-10-82.600Z','#cf9a45')+li('M-3-103q-3 8-2 16M7-105q0 9 1 18M15-102q2 7 1 13','#d8a24b',1.200)+pa('M-19.500-90Q2-83 22-92V-86.500Q2-77.500-19-84.500Z','#b23f2c')+`<g transform="translate(15-89) rotate(-10)">${el(0,0,3.200,4.200,'#ffffff')}${pa('M-3.200 0a3.200 4.200 0 0 0 6.400 0z','#e2452f')}${li('M0-4v-4','#7a5a3a',1.200)}</g>`,''],
 paja:()=>[pa('M-34-85C-18-91 20-92 37-87 22-79.500-18-78-34-85Z','#eec56c',bor('#b98134'))+pa('M-34-85C-18-81 20-82 37-87 22-79.500-18-78-34-85Z','#c08a3e')+pa('M-17-86V-103Q2-107.500 20-104.500V-88Q2-81.500-17-86Z','#f7da92',bor('#b98134'))+pa('M-17-86V-103L-8-104.700V-84.200Z','#dcb05c')+pa('M-17-93Q2-88 20-95V-87.500Q2-81.500-17-86Z','#146a75')+pa('M-17-93Q-13-91.900-8-91.300V-84.200L-17-86Z','#0e4c57'),''],
 cartero:(v)=>v==='espalda'?[pa('M-25-80C-26-102-10-107 1-107 13-107 27-101 27-81Q2-74-25-80Z','#2c69a8',bor('#2c69a8'))+pa('M-25-80C-26-97-17-104-8-106-15-97-15-86-11-77.500Z','#1f4d80')+li('M1-107V-77','#1f4d80',1.300)+el(1,-107,2.400,1.700,'#1f4d80'),'']
  :[pa('M-24-84C-27-103-9-108 4-106 20-105 28-95 26-85 9-90-8-90-24-84Z','#2c69a8',bor('#2c69a8'))+pa('M-24-84C-27-98-17-104.500-8-106-15-98-16-91-13-87.200Z','#1f4d80')+li('M4-106q8 6 9 17','#1f4d80',1.200)+pa('M-24-87.500Q0-95 26-88.500V-84Q0-90.500-24-83Z','#17233a')+pa('M3-88.500C16-91 33-87.500 38-80 27-80.500 13-82 2-83.500Z','#17233a',bor('#17233a'))+li('M10-86.500q12-.500 20 3','#45587a',1.300)+pa('M5-101.500 7.300-98 11.300-97.500 8.500-94.500 9-90.500 5-92.300 1.300-90.500 2-94.500-1-97.500 3-98Z','#ffce5a',bor('#c98a24',.9)),''],
 mono:(v,c)=>[pa('M-22-84C-20-95-8-99 3-98 15-98 24-93 26-84 18-91 10-92 2-89-8-92-16-90-22-84Z','#cfc5c8',bor('#a898a0',1))+li('M2-89q2-5 1-9M-12-90q-1-4 3-7M15-91q0-4-4-6.500','#b4a6ac',1.200),el(-5,-104,11,9.500,'#cfc5c8',bor('#a898a0',1))+pa('M-15.500-104a10.500 9.500 0 0 1 9-9.300q-4 9 1 18.600a10.500 9.500 0 0 1-10-9.300z','#b4a6ac')+li('M-8-108q7-2 10 3M-9-103q6-2 10 2','#a898a0',1.100)+li('M-20-110 10-99','#c0392b',2)+el(-20,-110,2.600,2.600,'#ffce5a')],
 flor:()=>[`<g transform="translate(-18-91)">${pa('M5 6q9 0 11 7-9 2-13-3z','#1f8f6b')}${[0,72,144,216,288].map(a=>`<g transform="rotate(${a})">${pa('M0 0C-6-3-5-11 0-11 5-11 6-3 0 0Z','#ef5a4c',bor('#ef5a4c',.9))}</g>`).join('')}${el(0,0,3,3,'#ffce5a')}</g>`,''],
 charro:()=>[pa('M-47-89C-43-79-22-76 1-76 26-76 45-80 49-91 38-84 24-85 19-87L12-113Q2-118-9-113L-17-87C-23-85-38-82-47-89Z','#5b2430',bor('#5b2430'))+pa('M-47-89C-43-79-22-76 1-76 26-76 45-80 49-91 45-86 28-80 1-80-22-80-41-83-47-89Z','#3e1622')+li('M-41-83.500C-28-78.500 28-78 43-85','#ffce5a',1.700,'stroke-dasharray=".1 4.200"')+pa('M-17-90Q1-84 19-91V-86.500Q1-79.500-17-86Z','#ffce5a')+li('M-3-109q4 4 8 0M1-106v12','#ffce5a',1.500)+pa('M-17-87-9-113Q-6-114.500-3-115-9-100-8-84.500Z','#3e1622','opacity=".55"'),''],
 veloAdelante:()=>[[-17,-9,0,9,18].map((x,i)=>el(x,n1(-92-Math.sin((i+.5)/5*3.14)*5),4.600,4.600,i%2?B:'#f39d97',bor('#e2a7a0',.8))+el(x,n1(-92-Math.sin((i+.5)/5*3.14)*5),1.500,1.500,'#ffce5a')).join(''),pa('M-22-92C-42-70-50-34-46-6-24-13-4-12 6-20 14-50 12-84 6-96Z','#ffffff','opacity=".9" stroke="#e6dcd6" stroke-width="1.200"')+li('M-24-84C-36-60-38-34-34-12M-14-84C-24-60-24-36-20-14','#e6dcd6',1.300)],
 mechon:()=>[li('M3-97q-6-6-1-11M5-97q4-4 7-6','#a9897a',3.200)+li('M3-97q-6-6-1-11M5-97q4-4 7-6','#fffaf2',2),''],
 lazo:(v)=>[`<g transform="translate(${v==='espalda'?0:-9}-97) rotate(-8)">${pa('M0 0C-15-12-19 8 0 1 19 8 15-12 0 0Z','#ef6f8f',bor('#ef6f8f'))}${el(0,0,3.400,3.400,'#ffce5a',bor('#c98a24',.9))}</g>`,''],
};
function brazo(x,y,{a=8,b=-8,cosa='',puno,corta,col,cls='',mano='',rayas},c){
  const e=bor(col),p=bor(c.som,1.100);
  return `<g class="bz ${cls}" transform="translate(${n1(x)} ${y}) rotate(${a})"><g class="bzm">${corta?pa('M-5.400 4H5.400L5.200 13A5.200 5.200 0 0 1-5.200 13Z',c.pelo,p):''}${pa(corta?'M-7 1C-7.500-8 7.500-8 7 1L7.800 9.500Q0 12-7.800 9.500Z':'M-6.800 1C-7.200-8 7.200-8 6.800 1L6 12.500A6 6 0 0 1-6 12.500Z',col,e)}${rayas?li('M-5.600 1.500H5.600M-5.300 7.500H5.300',rayas,2.400):''}<g transform="translate(0 12.500) rotate(${b})"><g class="ante">${mano}${pa('M-6 8C-8.500 13-7.500 20.500 0 21 7 20.500 8 14 6 8Z',c.pelo,p)}${pa('M4.500 10.500C9 9.500 11 13.500 9 16 7 17.500 5 16 4.200 13.500Z',c.pelo,p)}${puno==='no'?pa('M-6-.500A6 6 0 0 1 6-.500L6.300 11.500H-6.300Z',c.pelo)+`<path d="M-6-.500L-6.300 10.500M6-.500L6.300 10.500" fill="none" ${p}/>`:corta?pa('M-5.200-.500A5.200 5.200 0 0 1 5.200-.500L5.900 11H-5.900Z',c.pelo):pa('M-6-.500A6 6 0 0 1 6-.500L6.700 9H-6.700Z',col,e)+(rayas?li('M-5.600 2.500H5.600',rayas,2.400):'')+pa('M-7.300 6.500H7.300V10.500Q0 12-7.300 10.500Z',puno||cl(col,.28),bor(puno||col,1))}${cosa?`<g transform="translate(0 15) rotate(${-(a+b)})"><g class="cosa">${cosa}</g></g>`:''}</g></g></g></g>`;
}
function pierna(x,{pant,bota='#6a3524',alta,media},cls){
  return `<g class="pi ${cls}" transform="translate(${x}-20)"><g class="pim">${pa('M-7.200-4H7.200L6.600 11H-6.800Z',pant,bor(pant))}${pa('M-7.200-4H-1.500L-3 11H-6.800Z',os(pant,.2))}${media?pa('M-6.200 8H6V12H-6.200Z',media):''}<g class="pieb">${pa(alta?'M-7 2.500H6.600V12C12 12 14 15 14 19H-7Z':'M-6.800 10H6C11.500 10.500 14 14.500 14 19H-7Z',bota,bor(bota))}${li(alta?'M3.600 5.500V11.500':'M4 12.800q4 .400 6 2.600',cl(bota,.4),1.500)}${pa('M-7.400 17.200H14.400V20H-7.400Z',os(bota,.4))}</g></g></g>`;
}
export function oso(o={}){
  const {v='tres',luz:m='dia',piel='blanco',ropa='#2f6fae',pant='#28375a',bota,alta,media,falda,bi={},bd={},x=0,y=0,k=1,f=1,cls='',sil=true,solo=false,w=1,sentado,frente='',cuerpo='',puno,corta,rayas,cola=true,sobre='',contra,tras=''}=o;
  const c=PELOS[piel],P={pant,bota,alta,media},ph=v==='perfil';
  const W=ph?w*.88:w, sx=ph?4:16.500*w;
  const ps=sentado?`<g>${pa('M-24-10C-25-21 25-21 24-10V-3H-24Z',pant,bor(pant))}${v==='espalda'?'':[[-19,-1],[19,1]].map(([q])=>el(q,-4,8,7.500,bota||'#6a3524',bor(bota||'#6a3524'))+el(q+.800,-4,4.800,4.600,os(bota||'#6a3524',.3))).join('')}</g>`:pierna(ph?-3:-11*W,P,'pa')+pierna(ph?3:9.500*W,P,'pb');
  const torso=`<g transform="scale(${W} 1)">${pa(TORSO,ropa,bor(ropa))}<g clip-path="url(#k-cuerpo)">${pa('M-30-56H-5C-15-42-17-26-9-10H-30Z',os(ropa,.22))}${pa('M16-54C24-42 26-28 23-14 21-28 19-42 11-54Z',cl(ropa,.26))}</g>${falda?pa(FALDA,falda,bor(falda))+pa('M-19-35C-25-25-30-14-31-6Q-22-2.600-13-1.500C-17-14-16-25-9-35Z',os(falda,.22))+li('M2-30q-1 14-3 27M13-31q4 13 6 26',os(falda,.16),1.400):''}${v==='espalda'?(o.espalda||''):ph&&o.lado!==undefined?o.lado:cuerpo}</g>`;
  const arm=(q,x0,cl)=>brazo(x0,-43,{col:ropa,puno,corta,rayas,cls:cl,...q},c);
  const der=arm(bd,ph?3:sx,'bd'),izq=arm(bi,ph?-2:-sx,'bi'),atD=ph||bd.det;
  const rabo=cola&&!falda&&v!=='tres'?(ph?`<g class="cola">${el(-22*W,-24,6,5.600,c.pelo,bor(c.som,1.100))}</g>`:el(0,-21,6.500,6,c.pelo,bor(c.som,1.100))):'';
  const dentro=`<g class="cue">${tras}${ph?rabo:''}${atD?der:''}${bi.det?izq:''}${ps}${torso}${ph?'':rabo}${cabeza(v,c,o.cab||{})}${frente}${atD?'':der}${bi.det?'':izq}${sobre}</g>`;
  const s=`<g class="oso ${cls}" transform="translate(${x} ${y}) scale(${n1(k*f*1000)/1000} ${n1(k*1000)/1000})">${el(2,1,28*Math.max(1,w),4.600,'#2b1409','opacity=".24" class="som"')}<g class="osom">${contra?`<g class="sil contra" style="--l:${contra}">${dentro}</g>`:''}${sil?`<g class="sil" style="--l:${LIN}">${dentro}</g>`:''}${solo?'':dentro}</g></g>`;
  return luz(s,m);
}
// ---------------------------------------------------------------- objetos (la mano está en 0,0)
export const GLOBO=(x,y,col,s=1,tipo='')=>`<g transform="translate(${x} ${y}) scale(${s})">${tipo==='cor'?pa('M0 0C-20-12-22-28-14-33-7-37-1-32 0-27 1-32 7-37 14-33 22-28 20-12 0 0Z',col,bor(col))+li('M-13-24q0-5 4-5','#ffffff',2.600,'opacity=".75"'):pa('M0 0C-13-7-18-19-16-29-13-42 13-42 16-29 18-19 13-7 0 0Z',col,bor(col))+pa('M0 0C-13-7-18-19-16-29-14.500-36-9-39-4-39.500-13-30-12-12 0 0Z',os(col,.18))+li('M7-33q4 3 4 8','#ffffff',2.800,'opacity=".8"')+el(9.500,-20.500,1.200,1.500,'#ffffff','opacity=".8"')}${pa('M-3.400 3.600 0-1.200 3.400 3.600Z',col,bor(col,.9))}</g>`;
const RAMO=`<g class="ramo">${[[-26,-66],[0,-72],[26,-66],[-15,-100],[14,-101]].map(([x,y])=>`<path d="M0 0Q${x*.45} ${y*.42} ${x} ${y}" fill="none" stroke="#5a3424" stroke-width="1.100" style="--w:1.400"/>`).join('')}${GLOBO(-15,-100,'#2f8fc4')}${GLOBO(14,-101,'#f2a02c')}${GLOBO(-26,-66,'#e2452f')}${GLOBO(26,-66,'#1f9d84')}${GLOBO(0,-72,'#f58fa0',1.050,'cor')}${li('M-3 2q-4 8 1 13M2 2q6 6 3 12','#5a3424',1.100)}</g>`;
const barra=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})">${pa('M-4.600 0V-22C-4.600-28 4.600-28 4.600-22V0Z','#d98a3c',bor('#a85c1e'))}${li('M-2-20l4-2.500M-2-13.500l4-2.500M-2-7l4-2.500','#ffe0a6',1.700)}</g>`;
const CANASTO=`<g class="canasto" transform="translate(3-25)">${barra(-9,-1,-20)}${barra(1,-2,-5)}${barra(11,-1,14)}${pa('M12 0c0-10 17-10 17 0z','#c9742f',bor('#a85c1e'))}${li('M16-4.500l3 2m2-4 3 2.500','#ffe0a6',1.500)}${pa('M-24-2Q3 4 30-2L24 15Q3 20-18 15Z','#c08a4a',bor('#7d4c20'))}${li('M-21 4Q3 9 27 4M-19.500 9.500Q3 14.500 25.500 9.500','#8a5626',1.500)}${li('M-14 1l2 14M-5 2l1 14.500M4 2.500V17M13 2l-1 14.500M21 1l-2 14','#8a5626',1.300)}${pa('M-24-3Q3 3 30-3L29 2Q20 0 17 7 11 0 4 8-3 0-9 7-13 0-23 2Z',B,bor('#e0d0ba',1))}${li('M-19-1.500l1 2M-8 .500V4M4 1.500v3M16 .500V4M25-1.500l-1 2','#e2452f',1.800)}</g>`;
const PEZ=`<g>${li('M0-2V5','#5a3424',1.300)}<g class="pez" transform="translate(0 4)">${pa('M0 0C8 5 8 17 1.500 22.500L7 30Q0 28-7 30L-1.500 22.500C-8 17-8 5 0 0Z','#5fb0bd',bor('#2f7280'))}${pa('M0 1C7 6 7 17 1.200 22 3 14 3 8 0 1Z','#bfe6e2')}${li('M-3.500 11q2 2 0 4M-3.500 15q2 2 0 4','#2f7280',1.100)}${el(-2.200,6.500,1.500,1.700,B)}${el(-2.200,6.700,.800,.900,RAS)}</g></g>`;
const CANA=`${li('M-7 26 22-84','#8a5626',3)}${li('M-1 3 1.500-6','#e0b070',4.200)}${el(3.500,-10,3.300,3.300,'#5b6b7a',bor('#2c3947',1))}<path class="sedal" d="M22-84Q44-66 42-28" fill="none" stroke="#fff8e8" stroke-width="1" style="--w:1.200"/>${el(42,-26,2.600,3.200,'#e2452f')}`;
const CARTA=`<g transform="rotate(-10)">${pa('M-10-10H15V8H-10Z',B,bor('#cdb491',1.100))}${pa('M-10-10 2.500 1 15-10','#ffffff',bor('#cdb491',1.100))}${pa('M10-1.500h3.500v4H10z','#e2452f')}${li('M-7 4.500h7','#cdb491',1.300)}</g>`;
const LIBRO=`<g transform="translate(5-3) rotate(6)">${pa('M-15-12 0-8.500 15-12V7L0 11-15 7Z','#c93a2c',bor('#c93a2c'))}${pa('M-13-14Q-6-14.500 0-10.500 6-14.500 13-14V4.500Q6 4 0 8-6 4-13 4.500Z',B,bor('#d8c4a4',1))}${li('M0-10.500V7.500','#cdb491',1.300)}${li('M-10-9.500q4 0 7 2M-10-5.500q4 0 7 2M-10-1.500q4 0 7 2M4-7.500q3-2 7-2M4-3.500q3-2 7-2','#a9967c',1.100)}${pa('M7-1l2.500-3L12-1z','#1f9d84')}</g>`;
const BASTON=`${li('M1 20V-8q0-8 8-8 6 0 6 6','#6f3a1e',4)}${li('M1 14V-7q0-6 6-6.500','#b06d3a',1.300)}`;
const MOLINILLO=`${li('M0 8V-20',B,2.400)}<g transform="translate(0-22)"><g class="gira">${[0,90,180,270].map((a,i)=>{const q=['#e2452f','#ffce5a','#12818a','#f2a02c'][i];return `<g transform="rotate(${a})">${pa('M0 0V-15Q11-13 11-3.500Z',q,bor(q,.900))}${pa('M0 0V-15L4 -8Z',os(q,.2))}</g>`}).join('')}</g>${el(0,0,2,2,B)}</g>`;
export const RAMITO=`${pa('M-8 0 0 17 8 0Z','#1f8f6b',bor('#1f8f6b'))}${li('M-3 6 3 3','#ffffff',2.400)}${[[-9,-5,B],[0,-10,'#f39d97'],[9,-5,B],[-4,1,'#ffce5a'],[5,1,'#ef5a4c']].map(([x,y,q])=>el(x,y,5.400,5.400,q,bor(q,.900))+el(x,y,1.700,1.700,os(q,.22))).join('')}`;
const GUITARRA=`<g transform="translate(-2-25) rotate(-22)">${pa('M10-3.200H56V3.200H10Z','#6f3a1e',bor('#4a2213'))}${li('M24-2.600V2.600M31-2.600V2.600M38-2.600V2.600M45-2.600V2.600','#d9b06a',1)}${pa('M54-5.500 68-4V4L54 5.500Z','#3e1c12',bor('#3e1c12'))}${[[58,-7],[64,-6.300],[58,7],[64,6.300]].map(([x,y])=>el(x,y,1.700,1.700,'#ffce5a')).join('')}${pa('M-25 0C-26-17-9-19-2-10 3-15.500 17-14.500 18 0 17 14.500 3 15.500-2 10-9 19-26 17-25 0Z','#dd8a35',bor('#8a4615',1.600))}${pa('M-25 0C-26-17-9-19-2-10-13-12-17 12-2 10-9 19-26 17-25 0Z','#b9681f')}${el(4,0,5.600,5.600,'#ffdf9a')}${el(4,0,4.300,4.300,'#2e130c')}${pa('M-16-5H-13V5H-16Z','#3e1c12')}${li('M-14-1.600H56M-14 1.600H56','#fff3d0',.700,'opacity=".9"')}</g>`;
const BOLSA=(x=-4)=>`<g class="bolsa">${li('M12-51-19-28','#7a3b1c',3.800)}<g transform="translate(${x} 0)">${pa('M-26-32 -22-39 -12-37 -10-31Z',B,bor('#cdb491',1))}${pa('M-16-32-13-40-5-37-6-31Z','#ffe9b8',bor('#cdb491',1))}${pa('M-29-31H-5Q-3-31-3.500-28L-5-12Q-5.500-9.500-8-9.500H-26Q-28.500-9.500-29-12L-30.500-28Q-31-31-29-31Z','#b2622f',bor('#7a3b1c'))}${pa('M-31-31.500H-3L-6-19Q-17-14.500-28-19Z','#cf7f43',bor('#7a3b1c'))}${pa('M-19.500-20H-14.500V-13.500H-19.500Z','#ffce5a',bor('#b07a1e',.900))}</g></g>`;
// ---------------------------------------------------------------- los ocho vecinos
const con=(base,o)=>oso({...base,...o,bi:{...(o.bi||base.bi)},bd:{...(o.bd||base.bd)},cab:{...base.cab,...(o.cab||{})}});
const lazo='<g>'+pa('M0-30C-12-38-14-24 0-29 14-24 12-38 0-30Z',B,bor('#d8c9b8',1.100))+li('M-1-29-6-16M1-29 6-16','#d8c9b8',3.600)+li('M-1-29-6-16M1-29 6-16',B,2.400)+'</g>';
export {el,pa,li,bor,os,cl,B,GORROS,CANASTO,BOLSA,GUITARRA};
export const VECINOS={
 panadera:(o={})=>con({w:1.220,ropa:'#17868c',pant:'#28375a',corta:true,bi:{a:22,b:-74},bd:{a:-14,b:62},
  cuerpo:pa('M-9-51H12L14-36C21-31 22-20 19-14Q3-9-15-14C-18-22-16-31-11-36Z',B,bor('#e0d2c2',1.100))+pa('M-9-51H-3C-9-40-10-26-8-12.300L-15-14C-18-22-16-31-11-36Z','#e6d9c8')+li('M-9-51-13-53M12-51 14-53',B,3),
  espalda:li('M-12-52 0-30 12-52M-22-30H22',B,3)+lazo,frente:CANASTO,cab:{gorro:'pan',harina:1,cejas:'#c79a78',boca:'risa',k:1.040}},o),
 abuela:(o={})=>con({k:.840,piel:'perla',ropa:'#8d2f4b',falda:'#34406b',bota:'#4a2a2a',bd:{a:-26,b:-6,cosa:BASTON},bi:{a:-20,b:-78},
  cuerpo:li('M-28.500-13Q0-5 28.500-13','#ffce5a',2.200)+li('M-30-8.500Q0-.500 30-8.500','#e2708a',1.700)+pa('M-25-26C-27-43-16-53 0-52 16-53 27-43 26-27L4-11Q1-9-2-11Z','#c8506e',bor('#8d2f4b'))+pa('M-25-26C-27-43-17-52-6-52-15-40-13-26-2-11Z','#9c3654')+li('M-19-32Q0-16 21-34','#ffce5a',1.600)+li('M-17-38l3 3 3-3 3 4M8-34l3-3 3 2 2-4','#ffe3b0',1.500)+li('M-21-23.500l-2 6M-15-19l-1.500 6M-8-14.500l-1 6M7-13.500l1 6M13-17.500l1.500 6M19-22l2 6','#ffce5a',1.900),
  espalda:li('M-28.500-13Q0-5 28.500-13','#ffce5a',2.200)+pa('M-25-28C-27-43-16-53 0-52 16-53 27-43 25-28L0-8Z','#c8506e',bor('#8d2f4b'))+pa('M0-46l8 9-8 9-8-9z','#ffce5a')+pa('M0-42.500l5 5.500-5 5.500-5-5.500z','#8d2f4b')+li('M-19-23l-1.500 6M-11-17l-1 6M11-17l1 6M19-23l1.500 6','#ffce5a',1.900),
  cab:{gorro:'mono',gafas:'#8a4a2c',gafaY:71.500,cejas:'#ffffff',cejaW:3.200,arruga:1,boca:'calma',giro:3}},o),
 pescador:(o={})=>con({w:.930,piel:'crema',ropa:'#f3ead8',pant:'#e3a72f',bota:'#2f6b57',alta:true,rayas:'#2a5f87',puno:'#2a5f87',bi:{a:40,b:-52,cosa:PEZ},bd:{a:-22,b:-72,cosa:CANA},
  cuerpo:li('M-22-44H22M-24-38H24M-24-32H-12M12-32H24','#2a5f87',2.600)+pa('M-13-42H15L17-30C24-28 24-21 22-17Q0-10-22-17C-24-22-22-28-15-30Z','#f0b63c',bor('#c98a1e'))+pa('M-13-42H-6C-11-30-11-20-8-13.500L-22-17C-24-22-22-28-15-30Z','#cf9426')+li('M-11-41-14-52M13-41 15-52','#f0b63c',4.200)+el(-10.500,-39.500,1.900,1.900,'#5b6b7a')+el(12.500,-39.500,1.900,1.900,'#5b6b7a')+pa('M-5-33H9V-25Q2-21.500-5-25Z','#e0a22c',bor('#c98a1e',1)),
  espalda:li('M-22-44H22M-24-38H24','#2a5f87',2.600)+pa('M-22-32Q0-28 22-32L22-17Q0-10-22-17Z','#f0b63c',bor('#c98a1e'))+li('M-14-31 12-52M14-31-12-52','#e0a22c',4.200),
  cab:{gorro:'palma',cejas:'#a87b58',cejaW:3.400,barba:'#efe2d2',ojos:'entre',boca:'calma'}},o),
 globero:(o={})=>con({w:1.020,ropa:'#fff8ea',pant:'#17757e',puno:'#d3432f',bi:{a:24,b:-46},bd:{a:-112,b:-34,cosa:RAMO,cls:'manoramo',det:true},
  cuerpo:['M-14-52C-21-43-25-30-23-19-20-15.500-14-14-7-13.700L-5-50Z','M14-52C21-43 25-30 23-19 20-15.500 16-14 11-13.700L8-50Z'].map((d,i)=>pa(d,i?'#e04a35':'#b9362a',bor('#8f2620'))).join('')+li('M-14-46q-5 14-4 29M14-47q5 14 4 30','#ffe1c4',2)+el(1.500,-34,1.500,1.500,'#c9a56a')+el(2,-27,1.500,1.500,'#c9a56a')+el(2,-20,1.500,1.500,'#c9a56a')+pa('M1.500-46C-8-53-10-40 1.500-44.500 13-40 11-53 1.500-46Z','#17233a',bor('#17233a',.900))+pa('M8-25H18L17-16Q13-14 9-16Z','#8a5626',bor('#5a3013'))+li('M9-23.500h8','#ffce5a',1.500),
  espalda:pa('M-14-52C-21-43-25-30-23-19-20-13 20-13 23-19 25-30 21-43 14-52Z','#e04a35',bor('#8f2620'))+li('M0-51V-15M-11-50q-4 16-3 34M11-50q4 16 3 34','#ffe1c4',2)+li('M-9-26H9','#8f2620',3),
  cab:{gorro:'paja',bigote:'#7a4a30',cejas:'#7a4a30',cejaA:2}},o),
 maestra:(o={})=>con({w:.960,ropa:'#f2a62e',falda:'#f2a62e',bota:'#7a2f2a',puno:B,bi:{a:18,b:-22},bd:{a:-36,b:-62,cosa:LIBRO},
  cuerpo:pa('M-15-51C-20-45-21-41-21-37Q1-28 22-38C21-43 19-47 15-51Z',B,bor('#e0d2c2',1.100))+[[-13,-40,'#ef5a4c'],[-5,-37,'#2f8fc4'],[4,-36,'#ef5a4c'],[13,-38.500,'#2f8fc4']].map(([x,y,q])=>el(x,y,2.500,2.500,q)+el(x,y,.900,.900,'#ffce5a')).join('')+li('M-9-38.500l1.500 0M-.500-36.500h1.500M8-37.300h1.500','#1f8f6b',2)+li('M-22-31Q0-25 22-31','#c93a2c',3)+li('M-28.500-13Q0-5 28.500-13',B,3)+li('M-29.700-9Q0-1 29.700-9','#c93a2c',1.700),
  espalda:pa('M-15-51C-20-45-21-41-21-37Q1-28 22-38C21-43 19-47 15-51Z',B,bor('#e0d2c2',1.100))+li('M-22-31Q0-25 22-31','#c93a2c',3)+pa('M0-28C-10-34-11-22 0-27 11-22 10-34 0-28Z','#c93a2c',bor('#c93a2c'))+li('M-28.500-13Q0-5 28.500-13',B,3),
  cab:{gorro:'flor',gafas:'#5a3424',pestanas:1,cejas:'#c79a78'}},o),
 musico:(o={})=>con({w:1.120,piel:'miel',ropa:'#23304f',pant:'#23304f',bota:'#2a1a1c',puno:'#ffce5a',bi:{a:12,b:-92,cls:'rasguea'},bd:{a:-62,b:-54},
  cuerpo:pa('M-7-52H9L6-14H-3Z',B,bor('#e0d2c2',1))+li('M-9-46h-6M-9-40h-7M-9-34h-8M11-46h6M11-40h7M11-34h8','#ffce5a',1.900)+pa('M-23-23Q0-15 23-23V-17Q0-9-23-17Z','#c93a2c',bor('#8f2620'))+pa('M-9-52C-3-47 6-47 11-52L9-45 1-40-7-45Z','#e2452f',bor('#8f2620'))+pa('M1-41-5-32 1-34 8-31Z','#e2452f',bor('#8f2620')),
  espalda:li('M-12-49Q0-40 12-49M-15-43Q0-33 15-43','#ffce5a',1.900)+pa('M-23-23Q0-15 23-23V-17Q0-9-23-17Z','#c93a2c',bor('#8f2620')),
  frente:GUITARRA,cab:{gorro:'charro',bigote:'#4a2618',cejas:'#4a2618',cejaW:3,ojos:'dormido',boca:'son'}},o),
 osezna:(o={})=>con({k:.600,piel:'blanco',ropa:'#ef8ea6',falda:'#ef8ea6',bota:'#7a2f2a',puno:B,bi:{a:16,b:-14},bd:{a:-12,b:-10},
  cuerpo:pa('M-13-52C-13-45-6-42 1.500-42 9-42 15-45 14-52Z',B,bor('#e0d2c2',1))+li('M-22-32Q0-26 22-32',B,2.600)+li('M-28.500-12Q0-4 28.500-12',B,2.600)+[[-14,-20],[-2,-17],[11,-19],[-20,-26],[20,-26]].map(([x,y])=>el(x,y,1.500,1.500,B)).join(''),
  espalda:li('M-22-32Q0-26 22-32',B,2.600)+li('M-28.500-12Q0-4 28.500-12',B,2.600),cab:{k:1.260,gorro:'lazo',grande:1.200,pestanas:1,cejas:'#c79a78'}},o),
 novio:(o={})=>con({ropa:'#26304c',pant:'#26304c',bota:'#1c1a26',puno:B,bi:{a:14,b:-12},bd:{a:-22,b:-14},
  cuerpo:pa('M-8-52 2-22 12-52Z',B)+pa('M-14-52-3-30-10-37-17-41Z','#35426a',bor('#26304c'))+pa('M14-52 5-30 12-37 18-41Z','#35426a',bor('#26304c'))+pa('M2-47C-8-54-9-41 2-45.500 13-41 12-54 2-47Z','#d3432f',bor('#8f2620',.9))+el(2,-36,1.300,1.300,'#26304c')+el(2,-30,1.300,1.300,'#26304c')+el(-14,-38,3.200,3.200,'#ef5a4c',bor('#b03a30',.9))+el(-14,-38,1.100,1.100,'#ffce5a'),cab:{gorro:'mechon',ojos:'feliz',cejas:'#c79a78',boca:'risa'}},o),
 novia:(o={})=>con({k:.970,ropa:'#fffaf2',falda:'#fffaf2',bota:'#efe0cf',puno:B,bi:{a:-24,b:-66},bd:{a:-20,b:-14},
  cuerpo:pa('M-13-52C-13-44-6-41 1.500-41 9-41 15-44 14-52Z','#ffffff',bor('#e0cfc0',1))+li('M-24-26q4 4 8 0t8 0 8 0 8 0 8 0 8 0M-28-15q4.500 4 9 0t9 0 9 0 9 0 9 0 9 0','#dcc9b8',1.500)+li('M-19-33Q0-28 19-33','#f3a6a0',2.600),
  cab:{gorro:'veloAdelante',ojos:'feliz',pestanas:1,cejas:'#c79a78'}},o),
 cartero:(o={})=>con({ropa:'#2f6fae',pant:'#28375a',puno:'#17233a',bi:{a:14,b:-14},bd:{a:-44,b:-56,cosa:CARTA},
  cuerpo:pa('M-10-52 2-41 13-52 8-54H-5Z',B)+pa('M2-44-1-41 2-30 5-41Z','#c93a2c')+li('M3-40V-15','#22548a',1.400)+[-35,-27,-19].map(y=>el(9,y,1.700,1.700,'#ffce5a')).join('')+BOLSA(),
  espalda:li('M-12-52 20-22','#7a3b1c',3.800)+li('M-20-20H20','#22548a',2.400),lado:li('M10-51-12-28','#7a3b1c',3.800)+BOLSA(6),
  cab:{gorro:'cartero',pecas:1,cejas:'#c79a78'}},o),
 osezno:(o={})=>con({k:.640,piel:'miel',ropa:'#f4ead6',pant:'#1a8070',bota:'#d3432f',media:B,rayas:'#e2452f',puno:'#e2452f',bi:{a:22,b:-18},bd:{a:-62,b:-62,cosa:MOLINILLO},
  cuerpo:li('M-22-46H22M-24-40H24M-24-34H24','#e2452f',2.800)+pa('M-13-40H15L16-30C24-28 24-21 22-17Q0-10-22-17C-24-22-22-28-14-30Z','#1f9d84',bor('#0f5f50'))+pa('M-13-40H-6C-11-30-11-20-8-13.500L-22-17C-24-22-22-28-14-30Z','#157564')+li('M-11-39-13-52M13-39 14-52','#1f9d84',4.400)+el(-10.500,-38,2.100,2.100,'#ffce5a')+el(12.500,-38,2.100,2.100,'#ffce5a')+pa('M-4-32H9V-23Q2.500-19.500-4-23Z','#ffce5a',bor('#c98a24',1))+li('M-2-29h9','#c98a24',1.200,'stroke-dasharray="2 2"'),
  espalda:li('M-22-46H22M-24-40H24M-24-34H24','#e2452f',2.800)+pa('M-22-30Q0-26 22-30L22-17Q0-10-22-17Z','#1f9d84',bor('#0f5f50'))+li('M-14-29 12-52M14-29-12-52','#1f9d84',4.400),
  cab:{k:1.260,gorro:'mechon',grande:1.260,pecas:1,boca:'diente',cejas:'#b9835a'}},o),
};
