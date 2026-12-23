// Los osos del valle. Cada función devuelve SVG como texto. Los pies van en (0,0), el oso mide unos 100 de alto y mira a la
// derecha. Las articulaciones llevan clase (`bz`, `co`, `cosa`, `pi`, `pie`, `cab`, `ojo`, `oreja`…) y su eje en `data-p`: `muneco.js`
// pinta cada pieza una sola vez y después mueve las articulaciones. El boceto está en docs/pulido-visual/osos-del-valle.
import { sombreros } from './arte-gorros.js';
const n1=(n)=>+n.toFixed(2);
const rgb=h=>{h=h.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
export const mez=(a,b,t)=>{const A=rgb(a),B=rgb(b);return hex(A.map((v,i)=>v+(B[i]-v)*t))};
const os=(c,t=.24)=>mez(c,rgb(c).reduce((a,b)=>a+b)>600?'#5c2c12':'#2a1030',t), cl=(c,t=.2)=>mez(c,'#fff3d0',t);
/** Misma luz para todos: cada color pasa por el mismo filtro de noche o de tarde. */
export const luz=(svg,m)=>m==='dia'?svg:m==='lluvia'?svg.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi,h=>{const c=rgb(h);return hex([c[0]*.900+4,c[1]*.920+5,c[2]*.950+9])}):svg.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi,h=>{const c=rgb(h);return m==='noche'?hex([c[0]*.79+2,c[1]*.80+5,c[2]*.84+22]):hex([c[0]*.97+3,c[1]*.90+4,c[2]*.89+8])});
const PELOS={blanco:{pelo:'#fffaf2',som:'#d6c5b9',luz:'#ffffff',hoc:'#fff2e6'},crema:{pelo:'#fff8ee',som:'#d9c4b0',luz:'#ffffff',hoc:'#fff0e0'},perla:{pelo:'#faf8f8',som:'#c9c3cc',luz:'#ffffff',hoc:'#fff4ee'},miel:{pelo:'#fffaf0',som:'#d8c3af',luz:'#ffffff',hoc:'#fff1e2'}};
const RAS='#2a1512',ORE='#ea9f86',MEJ='#f08a6c';
const el=(cx,cy,rx,ry,f,x='')=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
const pa=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const li=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const bor=(c,w=1.2)=>`stroke="${os(c,.34)}" stroke-width="${w}" stroke-linejoin="round"`;
const CAB={ // contornos de la cabeza: mechón arriba y patillas a los lados
 tres:'M-20-89C-14-95-7-97-1-97L-1.500-101 3-98 6-102.500 7.500-97.500C18-95.500 26-87 28-76 28.700-71 30-67.500 32-64.500C32-63 31-62 30-61.500C31-59.500 30-57.500 26.500-56.500C21-48.500 12-45.500 2-45.500C-9-45.500-18-48-24-54C-27-53.500-28.500-55-28-57C-31-57.500-32.500-59.500-31.500-61.500C-32.500-63.500-31.500-66-29.700-67.500C-30.500-77-27-84.500-20-89Z',
 perfil:'M-25-71C-26-87-13-97 0-97L-.500-101 4-98 7-102 8.500-96.500C17-93.500 21.500-86 23.500-78.500 31-78.500 40-73.500 40-66 40-58 32-53.500 23-52.500 16-46.500 7-45.500-3-46L-6-42.500-9.500-47-16-44.500-16.500-50C-22-54.500-24.700-62-25-71Z',
 espalda:'M-22-88C-16-95-7-97-2-97L-1-101.500 2.500-98 6-102 7-97C15-96 21-93 24-87 29-80 30.500-73 29.700-67.500C31.500-66 32.500-63.500 31.500-61.500C32.500-59.500 31-57.500 28-57C28.500-55 27-53.500 24-54C18-48 10-45.500 0-45.500C-10-45.500-18-48-24-54C-27-53.500-28.500-55-28-57C-31-57.500-32.500-59.500-31.500-61.500C-32.500-63.500-31.500-66-29.700-67.500C-30.500-74-28-81.500-22-88Z'};
/** La misma cabeza sin el mechón de arriba. */
const sinPelo=d=>d.replace(/L[^C]* ([^ C]+)C/,'Q3-98 $1C');
export const RECORTES={...Object.fromEntries(Object.entries(CAB).flatMap(([v,d])=>[['k-'+v,d],['l-'+v,sinPelo(d)]])),'k-cuerpo':'M-14-52C-21-43-25-30-23-19-20-13 20-13 23-19 25-30 21-43 14-52Z'};
const TORSO='M-14-52C-21-43-25-30-23-19-20-13 20-13 23-19 25-30 21-43 14-52Z';
const FALDA='M-19-35C-25-25-30-14-31-6Q0 3 31-6C30-14 25-25 19-35Z';

function ojo(x,y,{ojos='normal',grande=1,pestanas},c){
  if(ojos==='feliz')return li(`M${x-4} ${y+1.500}q4-5.600 8 0`,RAS,2.29);
  if(ojos==='dormido')return li(`M${x-4} ${y}q4 3.600 8 0`,RAS,2.200);
  const rx=3.300*grande,ry=4.200*grande;
  return `<g class="ojo" data-p="${n1(x)} ${n1(y+.4)}">${el(x,y,rx,ry,RAS)}${el(n1(x+1.100*grande),n1(y-1.700*grande),n1(1.250*grande),n1(1.39*grande),'#ffffff')}${el(n1(x-1*grande),n1(y+1.700*grande),n1(.69*grande),n1(.69*grande),'#b98a78')}</g>`
   +(ojos==='entre'?pa(`M${x-4.600} ${y-5}h9.200v4.300q-4.600-1.600-9.200 0z`,c.pelo)+li(`M${x-4} ${n1(y-.900)}q4-1.700 8 0`,RAS,1.700):'')
   +(pestanas?li(pestanas<0?`M${n1(x+rx+.300)} ${n1(y-1.500)}q1.600-.200 2.600-1.700M${n1(x+rx*.750)} ${n1(y-ry*.850)}q1.300-.600 1.700-2.200`:`M${n1(x-rx-.300)} ${n1(y-1.200)}q-1.900-.200-3-2M${n1(x-rx*.750)} ${n1(y-ry*.850)}q-1.600-.600-2.200-2.600`,RAS,1.500):'');
}
function boca(x,y,b){
  if(b==='oh')return el(x,y+4,3.300,3.900,'#7c2a25')+el(x,n1(y+6.200),2,1.300,'#e87f6d');
  if(b==='risa')return pa(`M${x-6.500} ${y+1}Q${x} ${y+3} ${x+6.500} ${y+.500}Q${x+5} ${y+9} ${x} ${y+9}Q${x-5.500} ${y+9} ${x-6.500} ${y+1}Z`,'#7c2a25')+pa(`M${x-3.500} ${y+7.300}Q${x} ${y+4} ${x+3.600} ${y+7}Q${x} ${y+10} ${x-3.500} ${y+7.300}Z`,'#e87f6d');
  if(b==='diente')return pa(`M${x-6} ${y+1}Q${x} ${y+3.500} ${x+6} ${y+.500}Q${x+4} ${y+8} ${x} ${y+8}Q${x-5} ${y+8} ${x-6} ${y+1}Z`,'#7c2a25')+pa(`M${x-3} ${y+2}h3v3h-3z`,'#ffffff');
  if(b==='lado')return li(`M${x-5.500} ${y+2}q6 3.600 11.500-2.200m-.300-1.300q.300 1.800 1.900 2.300`,RAS,1.700);
  if(b==='calma')return li(`M${x-4} ${y+2.500}q4 2.600 8-.500`,RAS,1.600);
  return li(`M${x} ${y-1.500}v3m0 0q-3.400 4-7 .700m7-.700q3.200 3.700 6.200.300`,RAS,1.700);
}
const OJOS=['normal','feliz','dormido'],BOCAS=['son','risa','oh','calma','diente','lado'];
const alt=(clase,nombres,natural,f)=>nombres.map(n=>`<g class="${clase}" data-v="${n}"${n===natural?' data-natural=""':''}>${f(n)}</g>`).join('');
function rasgos(v,c,o){
  const {cejas,gafas,bigote,barba,pecas,arruga,harina,boca:b='son',sep=0,nariz=1}=o,abiertos=o.ojos==='entre'?'entre':'normal',natural=OJOS.includes(o.ojos)?o.ojos:'normal';
  if(v==='perfil')return (barba?pa('M-3-70C-7-62-6-53-2-48-4-42 1-37 6-38 8-32.500 16-31 20-34.500 26-32.500 31-37 30.500-42.500 36-46 36.500-52 33-56 26-52.500 18-53.500 13-57.500 5-58-1-62-3-70Z',barba,bor(barba,1.200))+li('M7-48q1 5 4 8M19-47q1 5 3 8',os(barba,.24),1.600):'')+pa('M17-74C26-77.500 38-73 38.500-65.500 38.500-58 30-54.800 21-54.500 14-58 11-68 17-74Z',c.hoc)+pa('M32.500-73.500C38-74.500 42.500-71 41.500-67.500 40-65 35-65.500 33-68 31.500-70 31-72.500 32.500-73.500Z',RAS)+el(37.500,-71.600,1.700,.900,'#8d6a62')
    +alt('boca',BOCAS,b,b=>b==='oh'?el(30,-58,3.300,3.600,'#7c2a25'):b==='risa'?pa('M36-60.500Q30-58 22-60 24-52.500 30-53 35-54 36-60.500Z','#7c2a25'):li('M35.500-60q-6 3.800-12-.600',RAS,1.700))
    +(bigote?pa('M40-66C36-67.500 31-66 27-62.500 23.500-59.200 19.500-58.500 17.500-61 16.800-63.200 14.200-63.200 13.800-61 13.300-56.500 18.500-53.500 24.500-54.800 32-56.500 38.500-60 40-66Z',bigote,bor(bigote,.900))+li('M35.500-63.300q-4 .600-7 3',cl(bigote,.24),1.4):'')+el(6,-61,5.600,3.600,MEJ,'opacity=".55"')+alt('ojos',OJOS,natural,ojos=>ojo(13.500,-74,{...o,ojos:ojos==='normal'?abiertos:ojos},c))
    +(cejas?li('M9.500-82.500q4-2.800 8.500-.600',cejas,o.cejaW||2.400):'')
    +(gafas?`<circle cx="14" cy="-74" r="7.200" fill="#ffffff" fill-opacity=".1" stroke="${gafas}" stroke-width="2"/>`+li('M7-75H-9M21-75l4 1',gafas,1.900):'');
  return (barba?pa('M-22-68C-27-60-26-52-21-47.500-22-41-16-37-10.500-38-8-31.500 0-29.500 6-32.500 12-28.500 20-30.500 22-36.500 28-36.500 32.500-41.500 31-47 34.500-52 34.500-60 31.500-67 29-59 25-55 19.500-55.500 14-52.500 4-52.500-1-56-9-54-18-58-22-68Z',barba,bor(barba,1.200))+pa('M-22-68C-27-60-26-52-21-47.500-22-41-16-37-10.500-38-8-31.500 0-29.500 6-32.500-3-36-11-45-13-56.200-17-58.500-20.300-62.500-22-68Z',os(barba,.09))+li('M-7-47q1 5 5 8M7-46q1 5 4 8.500M20-48q1 5-1 8.500',os(barba,.24),1.600):'')
    +el(10.500,-59.500,14.500,10.200,c.hoc)+pa('M-3-55Q9-45.500 24-55 20-49 10.500-49 2-49-3-55Z',c.som,'opacity=".45"')
    +`<g transform="translate(14.400-66) scale(${nariz}) translate(-14.400 66)">${pa('M8.600-68.500C12-70.300 18-70.300 20.300-68.700 21.800-66 17-62.400 14.300-62.400 11.500-62.400 7-66 8.600-68.500Z',RAS)}${el(12.200,-67.700,2.200,1.100,'#8d6a62')}</g>`
    +el(-10.500,-60.500,5.800,3.700,MEJ,'opacity=".55"')+el(26.300,-61.500,2.800,3.200,MEJ,'opacity=".5"')
    +alt('boca',BOCAS,b,b=>boca(14.300,-60.500,b))
    +(bigote?pa('M14-62.500C8-64.500 1-62-1.500-55 -4-55-5-57-4.500-59 -7.500-55-4-51 1-52 7-53 12-56 14-59.500 16-56 21-53.500 26-53 30.500-52.500 32.500-56 30.500-59 30.500-57 29-55.500 27-56 26-62 20-64.500 14-62.500Z',bigote,bor(bigote,.900))+li('M10-60.500q-6-.500-9 4M18.500-60.500q4.500-.500 7 3.500',cl(bigote,.24),1.4):'')
    +alt('ojos',OJOS,natural,ojos=>{const q={...o,ojos:ojos==='normal'?abiertos:ojos};return ojo(n1(-2-sep),-72.500,q,c)+ojo(n1(20+sep*.7),-73.500,{...q,grande:(o.grande||1)*.93,pestanas:o.pestanas&&!gafas?-1:0},c)})
    +(cejas?li(`M-7-${81+(o.cejaA||0)}q4.500-3.600 9.500-.800M16.500-82q3.600-2.700 7.500-.200`,cejas,o.cejaW||2.400):'')
    +(pecas?[[-9,-65],[-5.500,-63.600],[-12,-62.800],[25.500,-65.500],[23.500,-63.500]].map(([x,y])=>el(x,y,.950,.950,'#b9764e')).join(''):'')
    +(arruga?li('M-7.500-62.500q4 2.600 8 1M16.500-63q3.500 1.500 6 0',c.som,1.500):'')+(harina?el(-7,-66,3.400,2.200,'#ffffff')+el(-3.500,-64,1.300,1.100,'#ffffff')+el(21,-89,2,1.300,'#ffffff'):'')
    +(gafas?`<circle cx="-2" cy="-${o.gafaY||72}" r="8" fill="#ffffff" fill-opacity=".1" stroke="${gafas}" stroke-width="2"/><circle cx="20" cy="-${(o.gafaY||72)+1}" r="7.200" fill="#ffffff" fill-opacity=".1" stroke="${gafas}" stroke-width="2"/>`+li(`M6-${(o.gafaY||72)+1.500}q3.300-2.400 6.800 0M-10-${(o.gafaY||72)+1}l-15-2.500`,gafas,1.900)+li(`M-7.500-${(o.gafaY||72)+2.500}q1-2.500 3.500-3.300M15.500-${(o.gafaY||72)+3.500}q1-2.300 3-3`,'#ffffff',1.600):'');
}
function oreja(c,x,y,r,den,cls){return `<g class="oreja ${cls}" data-p="${n1(x+(cls==='oi'?.4:-.4)*r)} ${n1(y+.8*r)}">${el(x,y,r,n1(r*1.020),c.pelo,bor(c.som,1))}${den?el(n1(x+.59),n1(y+1),n1(r*.560),n1(r*.59),ORE):pa(`M${x-r} ${y}a${r} ${r} 0 0 1 ${r} ${-r}q-3 ${r} 0 ${2*r}a${r} ${r} 0 0 1 ${-r} ${-r}z`,c.som,'opacity=".6"')}</g>`;}
function cabeza(v,c,o={}){
  const g=o.gorro?GORROS[o.gorro](v,c):['',''];
  const orejas=v==='perfil'||g[2]?'':oreja(c,-20.500,-90,9.600,v!=='espalda','oi')+oreja(c,20.500,-91.500,9,v!=='espalda','od');
  const base=pa(o.liso?sinPelo(CAB[v]):CAB[v],c.som)+`<g clip-path="url(#${o.liso?'l':'k'}-${v})">${v==='perfil'?el(14,-75,31,28,c.pelo):el(v==='espalda'?9:8,-74.500,30,28,c.pelo)}${v==='perfil'?pa('M8-98C20-95 24-86 25-79 21-86 16-92 5-95Z',c.luz):pa('M10-98C24-95 32-82 31-66 28-80 21-91 6-95Z',c.luz)}${v==='espalda'?li('M-8-62q3 4 0 8M0-60q3 4 0 9M8-62q3 4 0 8',c.som,1.700,'opacity=".7"'):''}</g>`;
  return `<g class="cab" transform="translate(0 -47)" data-r="${o.giro||0}" data-k="${o.k||1}"><g transform="translate(0 47)${o.w?` scale(${o.w} 1)`:''}">${g[1]}${orejas}${base}${v==='perfil'&&!g[2]?oreja(c,-7,-91,9.300,true,'oi'):''}${v==='espalda'?'':`<g class="faz">${rasgos(v,c,o)}</g>`}${g[0]}</g></g>`;
}
const B='#fffdf6';
const GORROS={ // [delante, detrás, 1 si el sombrero pone las orejas]
 flor:()=>[`<g transform="translate(-18-91)">${pa('M5 6q9 0 11 7-9 2-13-3z','#1f8f6b')}${[0,72,144,216,288].map(a=>`<g transform="rotate(${a})">${pa('M0 0C-6-3-5-11 0-11 5-11 6-3 0 0Z','#ef5a4c',bor('#ef5a4c',.9))}</g>`).join('')}${el(0,0,3,3,'#ffce5a')}</g>`,''],
 mechon:()=>[li('M3-97q-6-6-1-11M5-97q4-4 7-6','#a9897a',3.200)+li('M3-97q-6-6-1-11M5-97q4-4 7-6','#fffaf2',2),''],
 ...sombreros({el,pa,li,bor,os,cl,B,oreja}),
};
function brazo(x,y,{a=8,b=-8,cosa='',dedo=1,puno,corta,col,l='d',det,mano='',rayas},c){
  const e=bor(col),p=bor(c.som,1.100);
  return `<g class="bz" data-l="${l}" transform="translate(${n1(x)} ${y})" data-r="${a}"${det?' data-det=""':''}>${corta?pa('M-5.400 4H5.400L5.200 13A5.200 5.200 0 0 1-5.200 13Z',c.pelo,p):''}${pa(corta?'M-7 1C-7.500-8 7.500-8 7 1L7.800 9.500Q0 12-7.800 9.500Z':'M-6.800 1C-7.200-8 7.200-8 6.800 1L6 12.500A6 6 0 0 1-6 12.500Z',col,e)}${rayas?li('M-5.600 1.500H5.600M-5.300 7.500H5.300',rayas,2.400):''}<g class="co" data-l="${l}" transform="translate(0 12.5)" data-r="${b}">${mano}${pa('M-6 8C-8.500 13-7.500 20.500 0 21 7 20.500 8 14 6 8Z',c.pelo,p)}${pa('M4.500 10.500C9 9.500 11 13.500 9 16 7 17.500 5 16 4.200 13.500Z',c.pelo,p)}${puno==='no'?pa('M-6-.500A6 6 0 0 1 6-.500L6.300 11.500H-6.300Z',c.pelo)+`<path d="M-6-.500L-6.300 10.500M6-.500L6.300 10.500" fill="none" ${p}/>`:corta?pa('M-5.200-.500A5.200 5.200 0 0 1 5.200-.500L5.900 11H-5.900Z',c.pelo):pa('M-6-.500A6 6 0 0 1 6-.500L6.700 9H-6.700Z',col,e)+(rayas?li('M-5.600 2.500H5.600',rayas,2.400):'')+pa('M-7.300 6.500H7.300V10.500Q0 12-7.300 10.500Z',puno||cl(col,.28),bor(puno||col,1))}${cosa?`<g class="cosa" data-l="${l}" transform="translate(0 15)">${cosa}</g>${dedo?pa('M-6.300 11.500C-2.500 9.800 2.800 10.800 3.600 13.200 4.200 15.500 1.500 17-1.500 16.700-4.500 16.500-6.800 15.500-7 13.600Z',c.pelo,p):''}`:''}</g></g>`;
}
function pierna(x,{pant,bota='#6a3524',alta,media},cls){
  return `<g class="pi" data-l="${cls}" transform="translate(${n1(x)} -20)">${pa('M-7.200-4H7.200L6.600 11H-6.800Z',pant,bor(pant))}${pa('M-7.200-4H-1.500L-3 11H-6.800Z',os(pant,.2))}${media?pa('M-6.200 8H6V12H-6.200Z',media):''}<g class="pie" data-l="${cls}" data-p="0 14">${pa(alta?'M-7 2.500H6.200V10.500C10.600 11 12 14.800 12 19H-7Z':'M-6.800 9.500H5.400C10.200 10 12 14.300 12 19H-7Z',bota,bor(bota))}${li(alta?'M3.400 5.500V11':'M3 12q3.600 .300 5.200 2.300',cl(bota,.4),1.500)}${pa('M-7.400 17H12.500V18.400Q12.500 20.200 10.600 20.200H-5.600Q-7.400 20.200-7.400 18.400Z',os(bota,.42))}</g></g>`;
}
// Un brazo se pinta en `hueco` (detrás del cuerpo) o en su sitio (delante de la cabeza): lo decide el gesto.
const hueco=l=>`<g class="hueco" data-l="${l}"></g>`;
export function oso(o={}){
  const {v='tres',luz:m='dia',piel='blanco',ropa='#2f6fae',pant='#28375a',bota,alta,media,falda,bi={},bd={},w=1,sentado,frente='',cuerpo='',puno,corta,rayas,cola=true,sobre='',tras=''}=o;
  const c=PELOS[piel],P={pant,bota,alta,media},ph=v==='perfil';
  const W=ph?w*.88:w, sx=ph?4:16.500*w, zapato=bota||'#6a3524';
  const ps=sentado?`<g>${pa('M-24-10C-25-21 25-21 24-10V-3H-24Z',pant,bor(pant))}${v==='espalda'?'':[-19,19].map(q=>el(q,-4,8,7.500,zapato,bor(zapato))+el(q+.800,-4,4.800,4.600,os(zapato,.3))).join('')}</g>`:pierna(ph?-3:-12.400*W,P,'i')+pierna(ph?3:9.500*W,P,'d');
  const torso=`<g transform="scale(${W} 1)">${pa(TORSO,ropa,bor(ropa))}<g clip-path="url(#k-cuerpo)">${pa('M-30-56H-5C-15-42-17-26-9-10H-30Z',os(ropa,.22))}${pa('M16-54C24-42 26-28 23-14 21-28 19-42 11-54Z',cl(ropa,.26))}</g>${falda?pa(FALDA,falda,bor(falda))+pa('M-19-35C-25-25-30-14-31-6Q-22-2.600-13-1.500C-17-14-16-25-9-35Z',os(falda,.22))+li('M2-30q-1 14-3 27M13-31q4 13 6 26',os(falda,.16),1.39):''}${v==='espalda'?(o.espalda||''):ph&&o.lado!==undefined?o.lado:cuerpo}</g>`;
  const arm=(q,x0,l)=>brazo(x0,-43,{col:ropa,puno,corta,rayas,l,...q},c);
  const rabo=cola&&!falda&&v!=='tres'?(ph?`<g class="cola" data-p="${n1(-16*W)} -24">${el(n1(-22*W),-24,6,5.600,c.pelo,bor(c.som,1.100))}</g>`:el(0,-21,6.500,6,c.pelo,bor(c.som,1.100))):'';
  return luz(`<g xmlns="http://www.w3.org/2000/svg">${v==='espalda'?frente:''}${tras}${ph?rabo:''}${hueco('d')}${hueco('i')}${ps}${torso}${ph?'':rabo}${cabeza(v,c,o.cab||{})}${v==='espalda'?'':frente}${arm(bd,ph?3:sx,'d')}${arm(bi,ph?-2:-sx,'i')}${sobre}</g>`,m);
}
// ---------------------------------------------------------------- objetos (la mano está en 0,0)
export const GLOBO=(x,y,col,s=1,tipo='')=>`<g transform="translate(${x} ${y}) scale(${s})">${tipo==='cor'?pa('M0 0C-20-12-22-28-14-33-7-37-1-32 0-27 1-32 7-37 14-33 22-28 20-12 0 0Z',col,bor(col))+li('M-13-24q0-5 4-5','#ffffff',2.600,'opacity=".75"'):pa('M0 0C-13-7-18-19-16-29-13-42 13-42 16-29 18-19 13-7 0 0Z',col,bor(col))+pa('M0 0C-13-7-18-19-16-29-14.500-36-9-39-4-39.500-13-30-12-12 0 0Z',os(col,.18))+li('M7-33q4 3 4 8','#ffffff',2.800,'opacity=".8"')+el(9.500,-20.500,1.200,1.500,'#ffffff','opacity=".8"')}${pa('M-3.400 3.600 0-1.200 3.400 3.600Z',col,bor(col,.9))}</g>`;
const RAMO=`<g class="ramo">${[[-26,-66],[0,-72],[26,-66],[-15,-100],[14,-101]].map(([x,y])=>`<path d="M0 0Q${x*.45} ${y*.42} ${x} ${y}" fill="none" stroke="#5a3424" stroke-width="1.100" data-w="1.4"/>`).join('')}${GLOBO(-15,-100,'#2f8fc4')}${GLOBO(14,-101,'#f2a02c')}${GLOBO(-26,-66,'#e2452f')}${GLOBO(26,-66,'#1f9d84')}${GLOBO(0,-72,'#f58fa0',1.050,'cor')}${li('M-3 2q-4 8 1 13M2 2q6 6 3 12','#5a3424',1.100)}</g>`;
const barra=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})">${pa('M-4.600 0V-22C-4.600-28 4.600-28 4.600-22V0Z','#d98a3c',bor('#a85c1e'))}${li('M-2-20l4-2.500M-2-13.500l4-2.500M-2-7l4-2.500','#ffe0a6',1.700)}</g>`;
const CANASTO=`<g class="canasto" transform="translate(3-25)">${barra(-9,-1,-20)}${barra(1,-2,-5)}${barra(11,-1,14)}${pa('M12 0c0-10 17-10 17 0z','#c9742f',bor('#a85c1e'))}${li('M16-4.500l3 2m2-4 3 2.500','#ffe0a6',1.500)}${pa('M-24-2Q3 4 30-2L24 15Q3 20-18 15Z','#c08a4a',bor('#7d4c20'))}${li('M-21 4Q3 9 27 4M-19.500 9.500Q3 14.500 25.500 9.500','#8a5626',1.500)}${li('M-14 1l2 14M-5 2l1 14.500M4 2.500V17M13 2l-1 14.500M21 1l-2 14','#8a5626',1.300)}${pa('M-24-3Q3 3 30-3L29 2Q20 0 17 7 11 0 4 8-3 0-9 7-13 0-23 2Z',B,bor('#e0d0ba',1))}${li('M-19-1.500l1 2M-8 .500V4M4 1.500v3M16 .500V4M25-1.500l-1 2','#e2452f',1.800)}</g>`;
const PEZ=`<g>${li('M0-2V5','#5a3424',1.300)}<g class="pez" transform="translate(0 4)">${pa('M0 0C8 5 8 17 1.500 22.500L7 30Q0 28-7 30L-1.500 22.500C-8 17-8 5 0 0Z','#5fb0bd',bor('#2f7280'))}${pa('M0 1C7 6 7 17 1.200 22 3 14 3 8 0 1Z','#bfe6e2')}${li('M-3.500 11q2 2 0 4M-3.500 15q2 2 0 4','#2f7280',1.100)}${el(-2.200,6.500,1.500,1.700,B)}${el(-2.200,6.700,.800,.900,RAS)}</g></g>`;
const CANA=`${li('M-7 26 22-84','#8a5626',3)}${li('M-1 3 1.500-6','#e0b070',4.200)}${el(3.500,-10,3.300,3.300,'#5b6b7a',bor('#2c3947',1))}<path class="sedal" d="M22-84Q44-66 42-28" fill="none" stroke="#fff8e8" stroke-width="1" data-w="1.2"/>${el(42,-26,2.600,3.200,'#e2452f')}`;
const CARTA=`<g transform="translate(9-6) rotate(-10)">${pa('M-10-10H15V8H-10Z',B,bor('#cdb491',1.100))}${pa('M-10-10 2.500 1 15-10','#ffffff',bor('#cdb491',1.100))}${pa('M10-1.500h3.500v4H10z','#e2452f')}${li('M-7 4.500h7','#cdb491',1.300)}</g>`;
const LIBRO=`<g transform="translate(5-3) rotate(6)">${pa('M-15-12 0-8.500 15-12V7L0 11-15 7Z','#c93a2c',bor('#c93a2c'))}${pa('M-13-14Q-6-14.500 0-10.500 6-14.500 13-14V4.500Q6 4 0 8-6 4-13 4.500Z',B,bor('#d8c4a4',1))}${li('M0-10.500V7.500','#cdb491',1.300)}${li('M-10-9.500q4 0 7 2M-10-5.500q4 0 7 2M-10-1.500q4 0 7 2M4-7.500q3-2 7-2M4-3.500q3-2 7-2','#a9967c',1.100)}${pa('M7-1l2.500-3L12-1z','#1f9d84')}</g>`;
const BASTON=`${li('M1 20V-8q0-8 8-8 6 0 6 6','#6f3a1e',4)}${li('M1 14V-7q0-6 6-6.500','#b06d3a',1.300)}`;
const MOLINILLO=`${li('M0 8V-20',B,2.400)}<g transform="translate(0-22)"><g class="gira">${[0,90,180,270].map((a,i)=>{const q=['#e2452f','#ffce5a','#12818a','#f2a02c'][i];return `<g transform="rotate(${a})">${pa('M0 0V-15Q11-13 11-3.500Z',q,bor(q,.900))}${pa('M0 0V-15L4 -8Z',os(q,.2))}</g>`}).join('')}</g>${el(0,0,2,2,B)}</g>`;
const GUITARRA=`<g transform="translate(-2-25) rotate(-22)">${pa('M10-3.200H56V3.200H10Z','#6f3a1e',bor('#4a2213'))}${li('M24-2.600V2.600M31-2.600V2.600M38-2.600V2.600M45-2.600V2.600','#d9b06a',1)}${pa('M54-5.500 68-4V4L54 5.500Z','#3e1c12',bor('#3e1c12'))}${[[58,-7],[64,-6.300],[58,7],[64,6.300]].map(([x,y])=>el(x,y,1.700,1.700,'#ffce5a')).join('')}${pa('M-25 0C-26-17-9-19-2-10 3-15.500 17-14.500 18 0 17 14.500 3 15.500-2 10-9 19-26 17-25 0Z','#dd8a35',bor('#8a4615',1.600))}${pa('M-25 0C-26-17-9-19-2-10-13-12-17 12-2 10-9 19-26 17-25 0Z','#b9681f')}${el(4,0,5.600,5.600,'#ffdf9a')}${el(4,0,4.300,4.300,'#2e130c')}${pa('M-16-5H-13V5H-16Z','#3e1c12')}${li('M-14-1.600H56M-14 1.600H56','#fff3d0',.69,'opacity=".9"')}</g>`;
const BOLSA=(x=-4)=>`<g class="bolsa">${li('M12-51-19-28','#7a3b1c',3.800)}<g transform="translate(${x} 0)">${pa('M-26-32 -22-39 -12-37 -10-31Z',B,bor('#cdb491',1))}${pa('M-16-32-13-40-5-37-6-31Z','#ffe9b8',bor('#cdb491',1))}${pa('M-29-31H-5Q-3-31-3.500-28L-5-12Q-5.500-9.500-8-9.500H-26Q-28.500-9.500-29-12L-30.500-28Q-31-31-29-31Z','#b2622f',bor('#7a3b1c'))}${pa('M-31-31.500H-3L-6-19Q-17-14.500-28-19Z','#cf7f43',bor('#7a3b1c'))}${pa('M-19.500-20H-14.500V-13.500H-19.500Z','#ffce5a',bor('#b07a1e',.900))}</g></g>`;
// ---------------------------------------------------------------- los ocho vecinos
const con=(base,o)=>oso({...base,...o,bi:{...(o.bi||base.bi)},bd:{...(o.bd||base.bd)},cab:{...base.cab,...(o.cab||{})}});
const lazo='<g>'+pa('M0-30C-12-38-14-24 0-29 14-24 12-38 0-30Z',B,bor('#d8c9b8',1.100))+li('M-1-29-6-16M1-29 6-16','#d8c9b8',3.600)+li('M-1-29-6-16M1-29 6-16',B,2.400)+'</g>';
export {el,pa,li,bor,os,cl,B,GORROS,RAMO};
/** La talla de cada uno: los niños y la abuela son más bajos. */
export const TALLA={abuela:.84,pescador:1,osezna:.62,osezno:.64,novia:.97};
export const VECINOS={
 panadera:(o={})=>con({w:1.220,ropa:'#17868c',pant:'#28375a',corta:true,bi:{a:22,b:-74},bd:{a:-14,b:62},
  cuerpo:pa('M-9-51H12L14-36C21-31 22-20 19-14Q3-9-15-14C-18-22-16-31-11-36Z',B,bor('#e0d2c2',1.100))+pa('M-9-51H-3C-9-40-10-26-8-12.300L-15-14C-18-22-16-31-11-36Z','#e6d9c8')+li('M-9-51-13-53M12-51 14-53',B,3),
  espalda:li('M-12-52 0-30 12-52M-22-30H22',B,3)+lazo,frente:CANASTO,cab:{gorro:'pan',w:1.070,pestanas:1,harina:1,cejas:'#c79a78',boca:'risa',k:1.040}},o),
 abuela:(o={})=>con({piel:'perla',ropa:'#8d2f4b',falda:'#34406b',bota:'#4a2a2a',bd:{a:-26,b:-6,cosa:BASTON},bi:{a:-20,b:-78},
  cuerpo:li('M-28.500-13Q0-5 28.500-13','#ffce5a',2.200)+li('M-30-8.500Q0-.500 30-8.500','#e2708a',1.700)+pa('M-25-26C-27-43-16-53 0-52 16-53 27-43 26-27L4-11Q1-9-2-11Z','#c8506e',bor('#8d2f4b'))+pa('M-25-26C-27-43-17-52-6-52-15-40-13-26-2-11Z','#9c3654')+li('M-19-32Q0-16 21-34','#ffce5a',1.600)+li('M-17-38l3 3 3-3 3 4M8-34l3-3 3 2 2-4','#ffe3b0',1.500)+li('M-21-23.500l-2 6M-15-19l-1.500 6M-8-14.500l-1 6M7-13.500l1 6M13-17.500l1.500 6M19-22l2 6','#ffce5a',1.900),
  espalda:li('M-28.500-13Q0-5 28.500-13','#ffce5a',2.200)+pa('M-25-28C-27-43-16-53 0-52 16-53 27-43 25-28L0-8Z','#c8506e',bor('#8d2f4b'))+pa('M0-46l8 9-8 9-8-9z','#ffce5a')+pa('M0-42.500l5 5.500-5 5.500-5-5.500z','#8d2f4b')+li('M-19-23l-1.500 6M-11-17l-1 6M11-17l1 6M19-23l1.500 6','#ffce5a',1.900),
  cab:{gorro:'mono',w:1.050,grande:.880,gafas:'#8a4a2c',gafaY:71.500,cejas:'#ffffff',cejaW:3.200,arruga:1,boca:'calma',giro:3}},o),
 pescador:(o={})=>con({w:.930,piel:'crema',ropa:'#f3ead8',pant:'#e3a72f',bota:'#2f6b57',alta:true,rayas:'#2a5f87',puno:'#2a5f87',bi:{a:40,b:-52,cosa:PEZ},bd:{a:-22,b:-72,cosa:CANA},
  cuerpo:li('M-17-44H17M-19.500-38H19.500M-21-32H-12M12-32H21','#2a5f87',2.600)+pa('M-11.500-42H13.500L15-32C18-30.500 20.500-29.500 22.500-28.500 23.500-24 23.200-20 22-17Q0-11-22-17C-23.200-20-23.500-24-22.500-28.500-19-29.500-15.500-30.500-13-32Z','#f0b63c',bor('#c98a1e'))+pa('M-11.500-42H-5.500C-9.500-31-10-21-8-13.900L-22-17C-23.200-20-23.500-24-22.500-28.500-19-29.500-15.500-30.500-13-32Z','#cf9426')+li('M-11-41-14-52M13-41 15-52','#f0b63c',4.200)+el(-10.500,-39.500,1.900,1.900,'#5b6b7a')+el(12.500,-39.500,1.900,1.900,'#5b6b7a')+pa('M-5-33H9V-25Q2-21.500-5-25Z','#e0a22c',bor('#c98a1e',1)),
  espalda:li('M-17-44H17M-19.500-38H19.500','#2a5f87',2.600)+pa('M-22-32Q0-28 22-32L22-17Q0-10-22-17Z','#f0b63c',bor('#c98a1e'))+li('M-14-31 12-52M14-31-12-52','#e0a22c',4.200),
  cab:{gorro:'pesca',cejas:'#aaa0a8',cejaW:3.800,barba:'#dcd6db',bigote:'#c4bbc4',nariz:1.120,ojos:'entre',boca:'calma'}},o),
 globero:(o={})=>con({w:1.020,ropa:'#fff8ea',pant:'#17757e',puno:'#d3432f',bi:{a:24,b:-46},bd:{a:-112,b:-34,cosa:RAMO,det:true},
  cuerpo:['M-14-52C-21-43-25-30-23-19-20-15.500-14-14-7-13.700L-5-50Z','M14-52C21-43 25-30 23-19 20-15.500 16-14 11-13.700L8-50Z'].map((d,i)=>pa(d,i?'#e04a35':'#b9362a',bor('#8f2620'))).join('')+li('M-14-46q-5 14-4 29M14-47q5 14 4 30','#ffe1c4',2)+el(1.500,-34,1.500,1.500,'#c9a56a')+el(2,-27,1.500,1.500,'#c9a56a')+el(2,-20,1.500,1.500,'#c9a56a')+pa('M1.500-46C-8-53-10-40 1.500-44.500 13-40 11-53 1.500-46Z','#17233a',bor('#17233a',.900))+pa('M8-25H18L17-16Q13-14 9-16Z','#8a5626',bor('#5a3013'))+li('M9-23.500h8','#ffce5a',1.500),
  espalda:pa('M-14-52C-21-43-25-30-23-19-20-13 20-13 23-19 25-30 21-43 14-52Z','#e04a35',bor('#8f2620'))+li('M0-51V-15M-11-50q-4 16-3 34M11-50q4 16 3 34','#ffe1c4',2)+li('M-9-26H9','#8f2620',3),
  cab:{gorro:'paja',w:1.060,nariz:1.200,grande:.900,sep:.6,bigote:'#7a4a30',cejas:'#7a4a30',cejaA:2}},o),
 maestra:(o={})=>con({w:.960,ropa:'#f2a62e',falda:'#f2a62e',bota:'#7a2f2a',puno:B,bi:{a:18,b:-22},bd:{a:-36,b:-62,cosa:LIBRO},
  cuerpo:pa('M-15-51C-20-45-21-41-21-37Q1-28 22-38C21-43 19-47 15-51Z',B,bor('#e0d2c2',1.100))+[[-13,-40,'#ef5a4c'],[-5,-37,'#2f8fc4'],[4,-36,'#ef5a4c'],[13,-38.500,'#2f8fc4']].map(([x,y,q])=>el(x,y,2.500,2.500,q)+el(x,y,.900,.900,'#ffce5a')).join('')+li('M-9-38.500l1.500 0M-.500-36.500h1.500M8-37.300h1.500','#1f8f6b',2)+li('M-22-31Q0-25 22-31','#c93a2c',3)+li('M-28.500-13Q0-5 28.500-13',B,3)+li('M-29.700-9Q0-1 29.700-9','#c93a2c',1.700),
  espalda:pa('M-15-51C-20-45-21-41-21-37Q1-28 22-38C21-43 19-47 15-51Z',B,bor('#e0d2c2',1.100))+li('M-22-31Q0-25 22-31','#c93a2c',3)+pa('M0-28C-10-34-11-22 0-27 11-22 10-34 0-28Z','#c93a2c',bor('#c93a2c'))+li('M-28.500-13Q0-5 28.500-13',B,3),
  cab:{gorro:'flor',w:.970,gafas:'#5a3424',pestanas:1,cejas:'#c79a78'}},o),
 musico:(o={})=>con({w:1.120,piel:'miel',ropa:'#23304f',pant:'#23304f',bota:'#2a1a1c',puno:'#ffce5a',bi:{a:12,b:-92},bd:{a:-62,b:-54},
  cuerpo:pa('M-7-52H9L6-14H-3Z',B,bor('#e0d2c2',1))+li('M-9-46h-6M-9-40h-7M-9-34h-8M11-46h6M11-40h7M11-34h8','#ffce5a',1.900)+pa('M-23-23Q0-15 23-23V-17Q0-9-23-17Z','#c93a2c',bor('#8f2620'))+pa('M-9-52C-3-47 6-47 11-52L9-45 1-40-7-45Z','#e2452f',bor('#8f2620'))+pa('M1-41-5-32 1-34 8-31Z','#e2452f',bor('#8f2620')),
  espalda:li('M-12-49Q0-40 12-49M-15-43Q0-33 15-43','#ffce5a',1.900)+pa('M-23-23Q0-15 23-23V-17Q0-9-23-17Z','#c93a2c',bor('#8f2620')),
  frente:GUITARRA,cab:{gorro:'charro',w:1.030,nariz:1.100,bigote:'#4a2618',cejas:'#4a2618',cejaW:3,ojos:'dormido',boca:'son'}},o),
 osezna:(o={})=>con({piel:'blanco',ropa:'#ef8ea6',falda:'#ef8ea6',bota:'#7a2f2a',puno:B,bi:{a:16,b:-14},bd:{a:-12,b:-10},
  cuerpo:pa('M-13-52C-13-45-6-42 1.500-42 9-42 15-45 14-52Z',B,bor('#e0d2c2',1))+li('M-22-32Q0-26 22-32',B,2.600)+li('M-28.500-12Q0-4 28.500-12',B,2.600)+[[-14,-20],[-2,-17],[11,-19],[-20,-26],[20,-26]].map(([x,y])=>el(x,y,1.500,1.500,B)).join(''),
  espalda:li('M-22-32Q0-26 22-32',B,2.600)+li('M-28.500-12Q0-4 28.500-12',B,2.600),cab:{k:1.260,gorro:'lazo',grande:1.280,sep:1.200,nariz:.860,pestanas:1,cejas:'#c79a78'}},o),
 cartero:(o={})=>con({ropa:'#2f6fae',pant:'#28375a',puno:'#22406b',bi:{a:16,b:-16},bd:{a:-34,b:-66,cosa:CARTA},
  cuerpo:pa('M-9-52 2-35 14-52Z',B,bor('#c9d3e2',1))+pa('M2-45.500-2-42 .200-31.500 2.300-29 4.400-31.500 6.200-42Z','#d3432f',bor('#8f2620',1))+pa('M-15-52-9-52 1.500-34-4-36.500-13.500-40.500Z','#4687c6',bor('#22548a',1))+pa('M18.500-52 14-52 3-34 8.500-36.500 17-40.500Z','#4687c6',bor('#22548a',1))+li('M2.500-32V-13.500','#22548a',1.4)+[-28,-21].map(y=>el(7.500,y,1.900,1.900,'#ffce5a',bor('#a87416',.800))).join('')+BOLSA(),
  espalda:li('M-12-52 20-22','#7a3b1c',3.800)+li('M-20-20H20','#22548a',2.400),lado:li('M10-51-12-28','#7a3b1c',3.800)+BOLSA(6),
  cab:{gorro:'cartero',w:.950,sep:1,grande:1.050,pecas:1,cejas:'#c79a78'}},o),
 osezno:(o={})=>con({piel:'miel',ropa:'#f4ead6',pant:'#1a8070',bota:'#d3432f',media:B,rayas:'#e2452f',puno:'#e2452f',bi:{a:22,b:-18},bd:{a:-62,b:-62,cosa:MOLINILLO},
  cuerpo:li('M-16-46H16M-18.500-40H18.500M-20.500-34H20.500','#e2452f',2.800)+pa('M-11.500-41H13.500L15-32C18-30.500 20.500-29.500 22.500-28.500 23.500-24 23.200-20 22-17Q0-11-22-17C-23.200-20-23.500-24-22.500-28.500-19-29.500-15.500-30.500-13-32Z','#1f9d84',bor('#0f5f50'))+pa('M-11.500-41H-5.500C-9.500-31-10-21-8-13.900L-22-17C-23.200-20-23.500-24-22.500-28.500-19-29.500-15.500-30.500-13-32Z','#157564')+li('M-11-39-13-52M13-39 14-52','#1f9d84',4.400)+el(-10.500,-38,2.100,2.100,'#ffce5a')+el(12.500,-38,2.100,2.100,'#ffce5a')+pa('M-4-32H9V-23Q2.500-19.500-4-23Z','#ffce5a',bor('#c98a24',1))+li('M-2-29h9','#c98a24',1.200,'stroke-dasharray="2 2"'),
  espalda:li('M-16-46H16M-18.500-40H18.500M-20.500-34H20.500','#e2452f',2.800)+pa('M-22-30Q0-26 22-30L22-17Q0-10-22-17Z','#1f9d84',bor('#0f5f50'))+li('M-14-29 12-52M14-29-12-52','#1f9d84',4.400),
  cab:{k:1.260,gorro:'mechon',grande:1.320,sep:1.600,nariz:.880,pecas:1,boca:'diente',cejas:'#b9835a'}},o),
};

/** El gato de la plaza, de perfil. Mide unos 40 de alto. */
export function gato({luz:m='dia'}={}){
  const q='#e5893c',p='#fff3e0',l=bor(q,1.200);
  const pata=(x,lado)=>`<g class="pi" data-l="${lado}" transform="translate(${x} -11)">${pa('M-3.200-2H3.200L2.800 9Q5.500 9.500 5.500 11.500H-3.200Z',q,l)}${pa('M-3.200 8H2.800Q5.500 9.500 5.500 11.500H-3.200Z',p)}</g>`;
  return luz(`<g xmlns="http://www.w3.org/2000/svg"><g class="cola" data-p="-17 -17">${pa('M-15-20C-25-19-30-27-27-37-25.500-42-20-41-21-36-23-29-20-26-13-26Z',q,l)}${pa('M-27-37C-25.500-42-20-41-21-36Q-24-34-27-37Z',p)}</g>`
    +pata(-11,'d')+pata(9,'i')+pa('M-19-19C-19-29-6-30 4-29 14-29 17-22 15-14 9-7-12-7-18-11Z',q,l)+pa('M-10-10C-4-6.500 8-7 14-13 12-6-9-6-10-10Z',p)+li('M-11-28l1 6M-4-29l1 6M3-29l.500 5',os(q,.3),2.200)
    +pata(-14,'i')+pata(12,'d')
    +`<g class="cab" transform="translate(11 -26)">${pa('M-9-7-10-17-2-12.500 6-12.500 13-17 12-6C14 2 8 7 2 7-6 7-11 1-9-7Z',q,l)}${pa('M-7.500-9.500-7.700-13.500-4-11Z','#ef9f86')}${pa('M10.500-9.500 10.800-13.500 7.500-11Z','#ef9f86')}${li('M1.500-12v4M-1.500-11.500v3M4.500-11.500v3',os(q,.3),1.500)}${el(5,2,5.500,3.800,p)}
<g class="ojo" data-p="-1.5 -2">${el(-1.500,-2.500,1.900,2.600,'#2a1512')}${el(-1,-3.400,.69,.800,'#ffffff')}</g><g class="ojo" data-p="8.5 -2">${el(8.500,-2.500,1.800,2.500,'#2a1512')}${el(9,-3.400,.69,.800,'#ffffff')}</g>${pa('M4-.500H7L5.500 1.200Z','#d9685a')}${li('M5.500 1.200v1.300q-1.600 1.700-3 .300m3-.300q1.500 1.600 3 .200','#2a1512',1)}</g></g>`,m);
}
