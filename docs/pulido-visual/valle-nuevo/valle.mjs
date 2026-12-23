// Boceto del pueblo con el lenguaje de los osos nuevos: contorno cálido, dos tonos por pieza y la luz por la derecha.
// Mismo encuadre que la calle de hoy a 1920 × 1080 (1280 × 444, dos píxeles por píxel de pantalla). Nada de esto está en la app.
export const n1=n=>+n.toFixed(1);
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
export const mez=(a,b,t)=>{const A=rgb(a),B=rgb(b);return hex(A.map((v,i)=>v+(B[i]-v)*t))};
const os=(c,t=.22)=>mez(c,'#2a1030',t),cl=(c,t=.22)=>mez(c,'#fff3d0',t);
const LIN='#43241a';
function azar(n){let a=n*7919+13;return()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296}}
// ---- luz: cada pieza pasa por el mismo filtro, según la hora y lo lejos que está (0 cerca, 1 lejos)
const TONO={dia:{m:[1,1,1],s:[0,0,0],f:'#cfe0b8',k:.28},tarde:{m:[.95,.79,.73],s:[6,2,14],f:'#d98a7c',k:.34},noche:{m:[.40,.44,.60],s:[6,12,36],f:'#1d3157',k:.42}};
export const luz=(svg,modo,d=0)=>{const {m,s,f,k}=TONO[modo];return svg.replace(/#[0-9a-f]{6}\b/gi,h=>mez(hex(rgb(h).map((v,i)=>v*m[i]+s[i])),f,k*d))};
const po=(p,f,x='')=>`<path d="M${p.map(q=>q.map(n1).join(' ')).join('L')}Z" fill="${f}" ${x}/>`;
const pa=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const li=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const el=(x,y,rx,ry,f,k='')=>`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${f}" ${k}/>`;
const re=(x,y,w,h,f,r=0,k='')=>`<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" fill="${f}" ${k}/>`;
const bor=(c,w=1.3)=>`stroke="${os(c,.42)}" stroke-width="${w}" stroke-linejoin="round"`;
const cont=(d,w=5)=>`<path d="${d}" fill="${LIN}" stroke="${LIN}" stroke-width="${w}" stroke-linejoin="round"/>`;
/** Borde de follaje: bultos redondos alrededor de una elipse. */
function mata(cx,cy,rx,ry,n,s){const r=azar(s),p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2+r()*.16,k=.93+r()*.13;p.push([cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k])}
 return 'M'+p.map((q,i)=>{const z=p[(i+1)%n],R=Math.hypot(z[0]-q[0],z[1]-q[1])*.56;return (i?'':q.map(n1).join(' '))+`A${n1(R)} ${n1(R)} 0 0 1 ${n1(z[0])} ${n1(z[1])}`}).join('')+'Z'}
export function arbol(x,y,h,rx,ry,{c='#5f9a48',tronco='#7a4e2f',s=1,fruta,w=4.5,lin=true}={}){
 const cy=y-h,r=azar(s+40),q=mata(x,cy,rx,ry,Math.max(9,Math.round(rx/3.6)),s);
 let o=el(x-rx*.35,y+1,rx*1.05,rx*.17,'#2b1409','opacity=".2"');
 const tr=`M${x-w} ${y+1}Q${x-w*.5} ${y-h*.4} ${x-w*.7} ${cy+ry*.5}H${x+w*.7}Q${x+w*.5} ${y-h*.4} ${x+w*1.2} ${y+1}Z`;
 if(lin)o+=cont(tr,3.6)+cont(q,4.6);
 o+=pa(tr,tronco)+pa(`M${x-w} ${y+1}Q${x-w*.5} ${y-h*.4} ${x-w*.7} ${cy+ry*.5}H${x-w*.1}Q${x-w*.2} ${y-h*.3} ${x-w*.1} ${y+1}Z`,os(tronco,.3));
 o+=pa(q,os(c,.26))+pa(mata(x+rx*.08,cy-ry*.1,rx*.84,ry*.8,Math.max(8,Math.round(rx/4)),s+3),c)+pa(mata(x+rx*.3,cy-ry*.34,rx*.5,ry*.42,8,s+7),cl(c,.26));
 for(let i=0;i<Math.round(rx/3.4);i++){const a=r()*6.28,k=Math.sqrt(r())*.74,px=x+Math.cos(a)*rx*k,py=cy+Math.sin(a)*ry*k;o+=li(`M${n1(px-2.4)} ${n1(py)}q2.4-2.6 4.8 0`,i%2?cl(c,.36):os(c,.3),1.3)}
 if(fruta)for(let i=0;i<9;i++){const a=i*2.4,k=.25+.6*r();o+=el(x+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k,2.3,2.4,fruta,bor(fruta,.8))}
 return o}
const flores=(x,y,w,s,cs=['#ef5a4c','#ffce5a','#f39db0'])=>{const r=azar(s);let o='';for(let i=0;i<w/3.2;i++){const px=x+r()*w,py=y-r()*4.4;o+=el(px,py+1.6,2.7,2.1,i%2?'#3f8a4a':'#2f7443')}for(let i=0;i<w/4;i++)o+=el(x+1+r()*(w-2),y-2-r()*3.4,1.7,1.6,cs[i%cs.length]);return o};
// ---- luces encendidas: van en rgb() para que el filtro de la noche no las toque
const VIDRIO={dia:'#2d5963',tarde:'#8a5a3a',noche:'rgb(255,205,112)'};
const vidrio=(x,y,w,h,m)=>re(x,y,w,h,VIDRIO[m])+(m==='noche'?re(x,y+h*.55,w,h*.45,'rgb(255,168,72)',0,'opacity=".55"'):pa(`M${n1(x+w*.12)} ${n1(y+h)}L${n1(x+w*.62)} ${n1(y)}H${n1(x+w*.9)}L${n1(x+w*.4)} ${n1(y+h)}Z`,m==='tarde'?'#ffd9a0':'#a9d3cf','opacity=".5"'));
function ventana(x,y,w,h,m,{marco='#7a4a2c',hoja,flor=0,arco}={}){let o='';
 if(hoja)for(const q of [x-w*.42-1,x+w+1])o+=re(q,y-1,w*.42,h+2,hoja,1,bor(hoja))+[.22,.42,.62,.82].map(t=>li(`M${n1(q+1.6)} ${n1(y+h*t)}h${n1(w*.42-3.2)}`,os(hoja,.24),1.1)).join('');
 o+=arco?pa(`M${x-2} ${y+h+2}V${y+w/2-2}a${w/2+2} ${w/2+2} 0 0 1 ${w+4} 0V${y+h+2}Z`,marco,bor(marco)):re(x-2,y-2,w+4,h+4,marco,1.4,bor(marco));
 o+=arco?`<g clip-path="inset(0)">${pa(`M${x} ${y+h}V${y+w/2}a${w/2} ${w/2} 0 0 1 ${w} 0V${y+h}Z`,VIDRIO[m])}</g>`:vidrio(x,y,w,h,m);
 o+=li(`M${n1(x+w/2)} ${y+1}V${y+h}M${x} ${n1(y+h*.46)}h${w}`,marco,1.6);
 if(flor)o+=re(x-4,y+h+2,w+8,6,'#a5532e',1.4,bor('#a5532e'))+flores(x-3,y+h+2,w+6,flor);
 return o}
function puerta(x,y,w,h,c,m,{arco}={}){const d=arco?`M${x} ${y}V${y-h+w/2}a${w/2} ${w/2} 0 0 1 ${w} 0V${y}Z`:`M${x} ${y}V${y-h}h${w}V${y}Z`;
 const D=arco?`M${x-3} ${y}V${y-h+w/2}a${w/2+3} ${w/2+3} 0 0 1 ${w+6} 0V${y}Z`:`M${x-3} ${y}V${y-h-3}h${w+6}V${y}Z`;
 return pa(D,cl('#c9925a',.1),bor('#c9925a'))+pa(d,c,bor(c))+[.25,.5,.75].map(t=>li(`M${n1(x+w*t)} ${n1(y-1)}V${n1(y-h+(arco?w*.24:2))}`,os(c,.3),1.2)).join('')
  +(arco?'':re(x+w*.24,y-h*.86,w*.52,h*.26,VIDRIO[m],1,bor(c,1)))+el(x+w*.82,y-h*.42,1.6,1.6,'#ffce5a')+re(x-5,y-1,w+10,4,'#cdb79c',1.5,bor('#cdb79c'))}
// ---- tejado de teja: filas con borde ondulado, de abajo arriba
function tejado({EL,ER,RL,RR},c,s,filas=7,paso=7.4){const r=azar(s);let o='';const L=t=>[EL[0]+(RL[0]-EL[0])*t,EL[1]+(RL[1]-EL[1])*t],R=t=>[ER[0]+(RR[0]-ER[0])*t,ER[1]+(RR[1]-ER[1])*t];
 for(let i=0;i<filas;i++){const a=L(i/filas),b=R(i/filas),A=L(Math.min(1,(i+1.25)/filas)),B=R(Math.min(1,(i+1.25)/filas)),n=Math.round((b[0]-a[0])/paso),w=(b[0]-a[0])/n,c1=mez(c,i%2?'#7a2417':'#f7a765',.05+.10*r());
  let d=`M${n1(A[0])} ${n1(A[1])}L${n1(a[0])} ${n1(a[1])}`;for(let j=0;j<n;j++)d+=`q${n1(w/2)} 3.6 ${n1(w)} 0`;
  o+=pa(d+`L${n1(B[0])} ${n1(B[1])}Z`,c1,`stroke="${os(c,.36)}" stroke-width=".9" stroke-linejoin="round"`);
  for(let j=0;j<n;j++){const q=r();if(q>.78){const px=a[0]+w*j,py=a[1];o+=pa(`M${n1(px+.6)} ${n1(py-.4)}q${n1(w/2)} 3.2 ${n1(w-1.2)} 0l${n1((A[0]-a[0])*.7)} ${n1((A[1]-a[1])*.7)}h${n1(1.2-w)}Z`,q>.9?cl(c,.24):os(c,.13))}}
 }
 o+=pa(`M${n1(ER[0]-16)} ${n1(ER[1])}L${n1(RR[0]-16)} ${n1(RR[1])}H${n1(RR[0])}L${n1(ER[0])} ${n1(ER[1])}Z`,'#ffe2a8','opacity=".2"');
 o+=li(`M${n1(RL[0]-1)} ${n1(RL[1])}L${n1(RR[0]+1)} ${n1(RR[1])}`,os(c,.4),6.4)+li(`M${n1(RL[0])} ${n1(RL[1]-.6)}L${n1(RR[0])} ${n1(RR[1]-.6)}`,cl(c,.2),4)+Array.from({length:Math.floor((RR[0]-RL[0])/9)},(_,i)=>li(`M${n1(RL[0]+5+i*9)} ${n1(RL[1]-2.4)}v3.6`,os(c,.3),1)).join('');
 return o}
/** Casa de tres cuartos: fachada, costado a la derecha y tejado a dos aguas. */
export function casa({x,y,w,h,s:lado,r:alto,muro,teja='#c8543a',zoc,seed=1,filas=7,paso,fino=1,m,frente='',ojo=true,chimenea}){
 const ye=y-h,EL=[x-8,ye+4],ER=[x+w+4,ye+4],RL=[x+alto*.36,ye-alto],RR=[x+w+lado*.5,ye-alto],F=[x+w+lado+6,ye+5],sil=`M${x} ${y}V${ye+4}L${EL}L${RL}L${RR}L${F}L${x+w+lado} ${ye+4}V${y-5}L${x+w} ${y}Z`;
 let o=po([[x-26,y+3],[x+4,y-7],[x+w+lado,y-5],[x+w,y+3]],'#2b1409','opacity=".17"');
 if(chimenea){const [cx,cy]=chimenea;o+=cont(`M${cx} ${cy}h13v26h-13Z`,4)+re(cx,cy,13,26,'#a5532e')+re(cx,cy,5,26,os('#a5532e',.28))+re(cx-2,cy-3,17,6,'#c9784a',1,bor('#a5532e'))}
 o+=cont(sil,5*fino);
 const som=os(mez(muro,'#7a5a90',.16),.13);
 o+=po([[x+w,y],[x+w+lado,y-5],[x+w+lado,ye+5],RR,[x+w,ye+2]],som)+po([[x+w,y],[x+w+lado,y-5],[x+w+lado,y-15],[x+w,y-11]],os(zoc||'#a5532e',.2));
 o+=re(x,ye,w,h,muro)+re(x,ye,w*.13,h,os(muro,.1))+re(x+w-6,ye,6,h,cl(muro,.4))+re(x,y-11,w,11,zoc||'#a5532e')+li(`M${x} ${y-11}h${w}`,os(zoc||'#a5532e',.3),1.2);
 {const q=azar(seed+90);for(let i=0;i<Math.round(w/18);i++){const px=x+8+q()*(w-22),py=ye+14+q()*(h-34);o+=li(`M${n1(px)} ${n1(py)}h${n1(5+q()*6)}`,q()>.5?cl(muro,.5):os(muro,.12),1.6)}}
 o+=pa(`M${x} ${ye+3}h${w}v7${Array.from({length:Math.round(w/8)},()=>`q-${n1(w/Math.round(w/8)/2)} 4 -${n1(w/Math.round(w/8))} 0`).join('')}Z`,'#2a1030','opacity=".24"')+li(`M${x+w} ${y}V${ye+4}`,os(muro,.36),1.3);
 if(ojo){const ox=x+w+lado*.52,oy=ye-alto*.16;o+=el(ox,oy,6,7.4,'#f6e6cb',bor('#b98a5a'))+el(ox,oy,3.6,5,VIDRIO[m])+li(`M${n1(ox-3.4)} ${n1(oy)}h6.8M${n1(ox)} ${n1(oy-4.6)}v9.2`,'#b98a5a',1)}
 o+=li(`M${RR}L${F}`,os(teja,.36),8*fino)+li(`M${RR}L${F}`,cl(teja,.08),4.6*fino);
 o+=tejado({EL,ER,RL,RR},teja,seed,filas,paso)+li(`M${n1(RR[0]-1)} ${n1(RR[1]+3)}L${n1(ER[0]-1.4)} ${n1(ER[1]+2)}`,os(teja,.36),6*fino)+li(`M${n1(RR[0]-1)} ${n1(RR[1]+3)}L${n1(ER[0]-1.4)} ${n1(ER[1]+2)}`,cl(teja,.14),3.4*fino);
 return o+frente}
const postes=(x,y,w,h)=>pa(`M${x-w} ${y+h*.3}h${2*w}l-7 ${h*1.05}h${-2*w}Z`,'#2a1030','opacity=".22"')+[-1,1].map(q=>li(`M${n1(x+q*w*.56)} ${y}V${n1(y+h+9)}`,LIN,4.6)+li(`M${n1(x+q*w*.56)} ${y}V${n1(y+h+8.4)}`,'#c98a4a',2)+re(x+q*w*.56-5,y+h+7,10,3.6,'#8a5230',1,bor('#8a5230',1.4))).join('');
const letrero=(x,y,rx,ry,c,dib)=>postes(x,y,rx,ry)+el(x,y,rx+2,ry+2,LIN)+el(x,y,rx,ry,'#e8b04a')+el(x,y,rx-3,ry-3,c)+dib;
const PAN=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${pa('M-15 3C-17-6-8-9 0-9 9-9 17-6 15 3 13 8-13 8-15 3Z','#e39a45',bor('#e39a45'))}${pa('M-11-4C-6-8 6-8 11-4 4-6-4-6-11-4Z','#ffdf9c')}${li('M-7-6-9 3M0-7-1 4M7-6 7 3','#a55f22',1.8)}</g>`;
const LIBRO=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${pa('M-15-7Q-7-11 0-6 7-11 15-7V7Q7 3 0 8-7 3-15 7Z','#fff6e0',bor('#c98a3a'))}${li('M0-6V7M-11-4q4-1.500 8 .5M-11 0q4-1.500 8 .5M3-3.500q4-2 8-.5M3 .5q4-2 8-.5','#c98a3a',1.2)}</g>`;
const toldo=(x,y,w,h,a,b)=>{const n=Math.round(w/9),q=w/n;let o=cont(`M${x+4} ${y}H${x+w-4}L${x+w+3} ${y+h}H${x-3}Z`,4);for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n,W=w-8,V=w+6;o+=pa(`M${n1(x+4+W*t)} ${y}H${n1(x+4+W*u)}L${n1(x-3+V*u)} ${y+h}a${n1(V/n/2)} ${n1(V/n/2.4)} 0 0 1 ${n1(-V/n)} 0Z`,i%2?a:b,bor(i%2?a:b,.9))}return o+pa(`M${x+4} ${y}H${x+w-4}L${x+w-2} ${y+h*.34}H${x+2}Z`,'#fff3d0','opacity=".28"')};
const maceta=(x,y,k=1,s=3)=>`<g transform="translate(${x} ${y}) scale(${k})">${el(-3,1,10,2.2,'#2b1409','opacity=".2"')}${[-46,-22,0,22,46].map((a,i)=>`<path transform="rotate(${a} 0 -12)" d="M0-12C-5-20-4-30 0-36 4-30 5-20 0-12Z" fill="${i%2?'#3f9a5b':'#2b7a4c'}" stroke="#1d4a33" stroke-width="1.2"/>`).join('')}${[[-9,-28],[4,-34],[11,-26]].map(([a,b])=>el(a,b,3,3,'#ef5a4c',bor('#ef5a4c',1))).join('')}${pa('M-8-13H8L6 1H-6Z','#e07a45',bor('#c25a2c',1.4))}${re(-9.5,-15,19,4.4,'#f09a5e',1.4,bor('#c25a2c',1.2))}</g>`;
export function farol(x,y,h,m){const t=y-h,on=m==='noche'||m==='tarde';return el(x-6,y+1,13,2.6,'#2b1409','opacity=".2"')+cont(`M${x-2.4} ${y}V${t+24}h4.800V${y}Z`,3)+pa(`M${x-8} ${y+1}Q${x-7} ${y-8} ${x-3} ${y-12}H${x+3}Q${x+7} ${y-8} ${x+8} ${y+1}Z`,'#2f4a55',bor('#1b2b36',2))+re(x-2.4,t+24,4.8,h-30,'#2f4a55')+re(x+.6,t+24,1.6,h-30,'#7fa3a6')+li(`M${x-9} ${t+34}Q${x} ${t+27} ${x+9} ${t+34}`,'#2f4a55',2.4)
 +pa(`M${x-8} ${t+4}H${x+8}L${x+5} ${t+24}H${x-5}Z`,on?'rgb(255,222,140)':'#e9f0dc',`stroke="#22333c" stroke-width="2.4" stroke-linejoin="round"`)+li(`M${x} ${t+5}V${t+23}`,'#22333c',1.4)+pa(`M${x-11} ${t+5}Q${x} ${t-8} ${x+11} ${t+5}Z`,'#2f4a55',bor('#1b2b36',2))+el(x,t-4,2.4,2.6,'#2f4a55',bor('#1b2b36',1.4))}
// ---- iglesia, kiosko, ceiba y fuente
function iglesia(m){const M='#fff3dc',T='#e2793f',Z='#d9b98f',y=292;let o=po([[18,y+4],[40,y-10],[276,y-8],[232,y+4]],'#2b1409','opacity=".17"');
 // nave (costado)
 o+=cont('M222 292V166H266V286Z',5)+po([[222,292],[266,286],[266,166],[222,166]],os(mez(M,'#7a5a90',.2),.16))+po([[222,292],[266,286],[266,274],[222,280]],os(Z,.2))+pa('M222 170H266V177H222Z','#2a1030','opacity=".22"');
 o+=cont('M176 170V113H227L278 166V171H176Z',5)+tejado({EL:[176,170],ER:[278,170],RL:[176,114],RR:[227,114]},'#cf5a3c',31,6,8)+li('M228 113L279 169',os('#cf5a3c',.36),6)+li('M228 113L279 169',cl('#cf5a3c',.1),3.4)+ventana(238,204,13,24,m,{marco:T,arco:true});
 // torre
 o+=cont('M40 292V62H102V292Z',5)+re(40,62,62,230,M)+re(40,62,11,230,os(M,.12))+re(95,62,7,230,cl(M,.5))+re(36,128,70,8,T,2,bor(T))+re(36,64,70,8,T,2,bor(T))+re(36,280,70,13,Z,1,bor(Z));
 o+=pa('M54 126V92a17 17 0 0 1 34 0V126Z',T,bor(T))+pa('M57 126V93a14 14 0 0 1 28 0V126Z',m==='noche'?'rgb(232,150,70)':'#3a2c3c')+`<g class="campana">${pa('M71 90C62 92 63 106 60 113H82C79 106 80 92 71 90Z','#e8b04a',bor('#a56a1e',1.6))}${pa('M74 92C78 95 77 106 80 112H76Z','#fff0b8','opacity=".7"')}${el(71,115,3,2.6,'#a56a1e')}</g>`;
 o+=cont('M44 62C42 40 54 26 71 24 88 26 100 40 98 62Z',5)+pa('M44 62C42 40 54 26 71 24 88 26 100 40 98 62Z','#e8894a')+pa('M44 62C42 40 54 26 71 24 60 32 56 46 57 62Z',os('#e8894a',.24))+pa('M84 62C86 46 82 34 74 25 90 29 98 42 97 62Z',cl('#e8894a',.3))+li('M57 62C56 44 62 30 71 24M71 62V24M85 62C86 44 80 30 71 24',os('#e8894a',.3),1.5)+el(71,20,4.4,5,'#ffce5a',bor('#a56a1e',1.6))+li('M71 16V2M66 7.500H76','#6a4226',2.8);
 o+=ventana(63,176,16,28,m,{marco:T,arco:true})+el(71,254,12,12,T,bor(T))+el(71,254,8,8,m==='noche'?'rgb(255,205,112)':'#7fc4c4')+li('M71 246V262M63 254H79','#fff3dc',1.6);
 // fachada con volutas
 const f='M108 292V164C108 152 120 156 124 148 128 138 124 132 134 128 146 124 146 108 166 104 186 108 186 124 198 128 208 132 204 138 208 148 212 156 224 152 224 164V292Z';
 o+=cont(f,5.4)+pa(f,M)+pa('M108 292V164C108 152 120 156 124 148 128 138 124 132 134 128 128 150 122 190 122 292Z',os(M,.1))+pa('M224 292V164C224 152 212 156 208 148L212 292Z',cl(M,.5));
 o+=li('M111 163C112 154 122 158 127 148 131 138 127 134 136 131 149 126 148 111 166 107.500 184 111 183 126 196 131 205 134 201 138 205 148 210 158 220 154 221 163',T,4.4)+re(104,196,124,7,T,2,bor(T))+re(104,278,124,15,Z,1,bor(Z));
 o+=el(166,156,22,22,T,bor(T,1.6))+el(166,156,18,18,m==='noche'?'rgb(255,196,98)':'#2b7f88')+Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return el(166+Math.cos(a)*11.5,156+Math.sin(a)*11.5,4.4,4.4,m==='noche'?['rgb(255,236,170)','rgb(255,140,96)'][i%2]:['#ffce5a','#ef8a5c'][i%2])}).join('')+el(166,156,5,5,m==='noche'?'rgb(255,250,220)':'#fff3dc');
 for(const q of [118,200])o+=ventana(q,214,14,28,m,{marco:T,arco:true});
 o+=pa('M138 292V238a28 28 0 0 1 56 0V292Z',T,bor(T,1.6))+pa('M144 292V239a22 22 0 0 1 44 0V292Z',m==='noche'?'rgb(255,190,96)':'#6a3f2a',bor('#4a2a1a'))+(m==='noche'?pa('M144 292V239a22 22 0 0 1 15-21V292ZM188 292V239a22 22 0 0 0 -15-21V292Z','#6a3f2a',bor('#4a2a1a')):li('M166 217V292M151 226V292M158 220V292M174 220V292M181 226V292','#432418',1.4)+el(162,262,2,2,'#ffce5a')+el(170,262,2,2,'#ffce5a'));
 o+=re(126,292,80,5,'#e6cfae',1.6,bor('#b99a72'))+re(118,297,96,5.500,'#d8bd98',1.6,bor('#b99a72'));
 // buganvilla que trepa por la torre
 o+=pa(mata(104,236,14,34,13,5),'#2f7a4a',bor('#1d4a33',2))+pa(mata(106,226,10,22,9,8),'#4c9a58')+Array.from({length:17},(_,i)=>{const r=azar(i+300);return el(94+r()*22,206+r()*56,3,2.7,['#e2488a','#f37bb0','#c93a78'][i%3],'stroke="#8a1f52" stroke-width=".7"')}).join('');
 return o+maceta(124,293,.9)+maceta(212,293,.9)}
function kiosko(m){const x=336,y=284;let o=el(x-12,y+3,60,7,'#2b1409','opacity=".18"');
 o+=cont(`M${x-45} ${y}V${y-18}H${x+45}V${y}Z`,5)+re(x-45,y-18,90,18,'#e6cfae')+re(x-45,y-18,14,18,os('#e6cfae',.18))+Array.from({length:7},(_,i)=>li(`M${x-34+i*12} ${y-17}V${y}`,os('#e6cfae',.24),1.1)).join('')+re(x-48,y-21,96,5,'#fff3dc',1.5,bor('#c9a880'));
 o+=re(x-38,y-86,76,65,m==='noche'?'#7a4a2c':'#2f7f86')+re(x-38,y-86,76,65,m==='noche'?'rgb(255,190,96)':'#1f5f68',0,`opacity="${m==='noche'?.5:.5}"`)+(m==='noche'?el(x,y-60,30,30,'url(#h-cal)'):'');
 for(const q of [-40,-20,14,34])o+=re(x+q,y-88,6,68,'#fff3dc',1,bor('#c9a880',1.6))+re(x+q+4,y-88,2,68,'#ffffff');
 o+=re(x-41,y-42,82,4,'#fff3dc',1,bor('#c9a880'))+Array.from({length:12},(_,i)=>li(`M${x-36+i*6.6} ${y-39}V${y-22}`,'#fff3dc',1.8)).join('')+pa(`M${x-42} ${y-88}q10 13 20 0q10 13 20 0q10 13 20 0q10 13 20 0V${y-91}H${x-42}Z`,'#fff3dc',bor('#c9a880',1.4));
 const R=[[-54,-88],[-30,-132],[-10,-150],[10,-150],[30,-132],[54,-88]].map(([a,b])=>[x+a,y+b]);
 o+=cont(`M${R[0]}Q${x-34} ${y-106} ${x-8} ${y-140}H${x+8}Q${x+34} ${y-106} ${R[5]}Z`,5);
 const g=(a,b,c)=>pa(`M${x+a} ${y-88}Q${x+a*.62} ${y-106} ${x+a*.15} ${y-140}H${x+b*.15}Q${x+b*.62} ${y-106} ${x+b} ${y-88}Z`,c,bor(c,1.3));
 o+=g(-54,-34,'#187f82')+g(-34,-12,'#f7e6c4')+g(-12,12,'#23a0a0')+g(12,34,'#fff3dc')+g(34,54,'#3bb8b2');
 o+=re(x-9,y-146,18,7,'#e2793f',1.5,bor('#e2793f'))+pa(`M${x-6} ${y-146}L${x} ${y-160} ${x+6} ${y-146}Z`,'#ffce5a',bor('#a56a1e',1.6));
 return o+`<g class="mece">${li(`M${x} ${y-86}v10`,'#6a4226',1.6)}${pa(`M${x-5} ${y-76}h10l2 11h-14Z`,m==='dia'?'#ffe9b0':'rgb(255,226,150)',bor('#a56a1e',1.5))}</g>`}
function ceiba(m){const x=492,y=279,c='#6f9f4a',t='#a58a6c';
 const tr='M446 281C462 276 470 268 474 250 477 222 462 186 424 136L434 130C456 158 472 178 484 180 486 160 484 140 482 116H498C497 142 497 162 503 178 516 172 536 152 552 128L562 134C540 172 512 208 512 238 513 262 522 274 540 281 526 283 516 281 508 277 504 283 484 284 478 277 470 282 458 284 446 281Z';
 let o=el(x-30,y+3,96,10,'#2b1409','opacity=".16"')+cont(tr,5)+pa(tr,t)+pa('M446 281C462 276 470 268 474 250 477 222 462 186 424 136L430 133C470 180 487 214 484 246 482 266 478 274 478 277 470 282 458 284 446 281Z',os(t,.24))+li('M496 200Q492 240 496 276M504 206Q500 240 508 272M488 196Q488 226 488 262',os(t,.28),1.8)+li('M508 214Q506 240 514 262',cl(t,.4),2.4);
 const q=[[430,122,40,26,1],[556,118,42,26,2],[492,92,72,34,3]];
 o+=q.map(([a,b,rx,ry,s])=>cont(mata(a,b,rx,ry,Math.round(rx/3.8),s),5.4)).join('');
 o+=q.map(([a,b,rx,ry,s])=>pa(mata(a,b,rx,ry,Math.round(rx/3.8),s),os(c,.28))+pa(mata(a+rx*.06,b-ry*.14,rx*.88,ry*.78,Math.round(rx/4.2),s+9),c)+pa(mata(a+rx*.24,b-ry*.4,rx*.58,ry*.42,9,s+13),cl(c,.26))).join('');
 const r=azar(77);for(let i=0;i<34;i++){const [a,b,rx,ry]=q[i%3],an=r()*6.28,k=Math.sqrt(r())*.8;o+=li(`M${n1(a+Math.cos(an)*rx*k-3)} ${n1(b+Math.sin(an)*ry*k)}q3-3.200 6 0`,i%2?cl(c,.4):os(c,.34),1.4)}
 return o}
function fuente(m){const x=262,y=344;const ag=m==='noche'?'#3f9ab8':'#2fb3bd';let o=el(x-10,y+22,90,12,'#2b1409','opacity=".2"');
 o+=cont(`M${x-76} ${y-14}V${y+2}A76 21 0 0 0 ${x+76} ${y+2}V${y-14}Z`,5)+pa(`M${x-76} ${y-14}V${y+2}A76 21 0 0 0 ${x+76} ${y+2}V${y-14}Z`,'#e6cfae')+pa(`M${x-76} ${y-14}V${y+2}A76 21 0 0 0 ${x-30} ${y+21.300}V${y}Z`,os('#e6cfae',.2))+Array.from({length:13},(_,i)=>{const a=Math.PI*(i+.5)/13,px=x-Math.cos(a)*76,py=y+Math.sin(a)*21;return li(`M${n1(px)} ${n1(py-12)}V${n1(py)}`,os('#e6cfae',.32),1.6)}).join('');
 o+=el(x,y-14,78,21,'#fff3dc',bor('#b99a72',1.8))+el(x,y-14,67,16.4,os(ag,.36))+el(x+2,y-12,64,14,ag)+`<g class="onda">${el(x-34,y-13,16,3.6,'none',`stroke="${cl(ag,.55)}" stroke-width="1.5"`)+el(x+34,y-11,16,3.6,'none',`stroke="${cl(ag,.55)}" stroke-width="1.5"`)}</g>`+li(`M${x-52} ${y-7}q14 7 34 8M${x+20} ${y-24}q18 1 30 6`,cl(ag,.5),1.8);
 o+=cont(`M${x-9} ${y-12}Q${x-4} ${y-32} ${x-6} ${y-44}H${x+6}Q${x+4} ${y-32} ${x+9} ${y-12}Z`,3.6)+pa(`M${x-9} ${y-12}Q${x-4} ${y-32} ${x-6} ${y-44}H${x+6}Q${x+4} ${y-32} ${x+9} ${y-12}Z`,'#e6cfae')+cont(`M${x-36} ${y-54}Q${x-30} ${y-42} ${x} ${y-41}Q${x+30} ${y-42} ${x+36} ${y-54}Z`,4)+pa(`M${x-36} ${y-54}Q${x-30} ${y-42} ${x} ${y-41}Q${x+30} ${y-42} ${x+36} ${y-54}Z`,'#e6cfae')+el(x,y-54,37,7,'#fff3dc',bor('#b99a72',1.6))+el(x,y-54,31,4.6,ag)+pa(`M${x-4} ${y-54}Q${x-2} ${y-66} ${x} ${y-70}Q${x+2} ${y-66} ${x+4} ${y-54}Z`,'#e6cfae',bor('#b99a72',1.4));
 o+=`<g class="chorro">${[-1,1].map(s=>li(`M${x+s*33} ${y-52}Q${x+s*46} ${y-46} ${x+s*46} ${y-16}`,'#e9fbf6',4.4,'opacity=".9"')+li(`M${x+s*26} ${y-51}Q${x+s*36} ${y-38} ${x+s*35} ${y-10}`,'#bfeee9',2.4,'opacity=".9"')).join('')}${li(`M${x-9} ${y-58}Q${x-8} ${y-76} ${x} ${y-72}Q${x+8} ${y-76} ${x+9} ${y-58}`,'#e9fbf6',2.8)}</g>`;
 // barquito
 return o+`<g class="barco">${pa(`M${x-28} ${y-10}h24l-4 7h-16Z`,'#ef5a4c',bor('#8f2620',1.4))}${pa(`M${x-16} ${y-29}V${y-12}h-10Z`,'#fff6e8',bor('#c9a880',1.2))}${pa(`M${x-14} ${y-27}V${y-12}h8Z`,'#ffce5a',bor('#a56a1e',1.2))}</g>`}
// ---- el suelo: empedrado suave, más marcado cerca de las casas y de la fuente
function suelo(m){const r=azar(5),B='#e6b680';let o=pa('M-4 268C120 262 420 262 640 268 860 262 1010 280 1210 284 1240 300 1262 322 1284 330V448H-4Z','#d8a26c')+pa('M-4 276C120 270 420 268 640 274 860 268 1010 287 1204 290 1232 304 1258 328 1284 338V448H-4Z',B);
 const tonos=['#efc794','#dba872','#f3d2a2','#d59f68'],P=tonos.map(()=>''),S=[''];let y=284,al=8;
 while(y<446){let x=-10-r()*20;const cerca=y<316;while(x<1290){const w=al*(1.5+r()*1.3);const lim=y<330?1196+(y-284)*1.3:1290;if(x+w<lim&&r()>(cerca?.05:y>400?.2:.3)){const i=Math.floor(r()*4),R=al*.36,d=`M${n1(x+R)} ${n1(y)}h${n1(w-2*R-1.6)}q${n1(R)} 0 ${n1(R)} ${n1(R)}v${n1(al-2*R-1.4)}q0 ${n1(R)} ${n1(-R)} ${n1(R)}h${n1(-(w-2*R-1.6))}q${n1(-R)} 0 ${n1(-R)} ${n1(-R)}v${n1(-(al-2*R-1.4))}q0 ${n1(-R)} ${n1(R)} ${n1(-R)}Z`;P[i]+=d;S[0]+=`M${n1(x+R)} ${n1(y+al-1.1)}h${n1(w-2*R-1)}`}x+=w+1}y+=al+.8;al*=1.058}
 o+=li(S[0],'#b98150',1.5,'opacity=".3"')+P.map((d,i)=>pa(d,tonos[i],'opacity=".55"')).join('');
 o+=pa('M640 292C860 286 1040 288 1206 292L1216 312C1040 304 860 306 640 312Z','#8a4f2a','opacity=".13"');
 // borde de hierba
 for(const [a,b,n,s] of [[8,268,34,1],[380,640,30,2],[840,872,6,3],[1010,1044,7,4],[1200,1262,12,6]]){const q=azar(s+60);for(let i=0;i<n;i++){const x=a+(b-a)*q(),yy=(x>1190?286+(x-1200)*.6:272+q()*4);o+=li(`M${n1(x-3)} ${n1(yy)}q0-4 -2-7M${n1(x)} ${n1(yy)}v-9M${n1(x+3)} ${n1(yy)}q0-4 2-7`,i%3?'#5f9a48':'#8cba57',1.8)}}
 return o}
// ---- fondo: cerros con surcos, casas de arriba y bosque
function fondo(m){let o=re(0,0,1280,444,'#9bb650');
 o+=pa('M0 0H700C600 30 420 60 380 128H0Z','#c3cf66');
 for(let i=0;i<13;i++){const a=-140+i*62;o+=pa(`M${a+90} -4C${a+92} 36 ${a+58} 84 ${a-6} 132h22C${a+80} 84 ${a+110} 36 ${a+106} -4Z`,i%2?'#a9bd52':'#b5c65c')}
 for(let i=0;i<13;i++){const a=-140+i*62,q=azar(i+500);for(let j=0;j<6;j++){const t=j/6+q()*.05,x=a+98-t*t*84,y=t*126-2,k=.7+t*.7;if(x<4||x>650-t*250)continue;o+=pa(mata(x,y,7*k,4.6*k,6,i*7+j),'#5d8c3c')+pa(mata(x+1.4,y-1.4,4.8*k,2.9*k,6,i+j),'#93bb50')}}
 o+=pa('M0 96C110 84 240 92 390 112V132H0Z','#d7a765')+li('M0 97C110 85 240 93 390 113','#f0cf94',2.4);
 for(let i=0;i<20;i++)o+=li(`M${6+i*20} ${n1(91+Math.abs(i-6)*.9)}v13`,'#8a5a34',2.4);o+=li('M0 97C110 87 240 92 392 111M0 102C110 92 240 97 392 116','#a8764a',1.8);
 // bosque de la derecha
 o+=pa('M640 0H1280V200H1180L640 60Z','#2f7a6d')+Array.from({length:40},(_,i)=>{const r=azar(i+700),x=640+i*16.5+r()*8,h=54+r()*60,b=74+(x-640)*.12+r()*14,c=['#246a60','#1d5a55','#2f7f6b'][i%3];return pa(`M${n1(x)} ${n1(b-h)}L${n1(x+h*.17)} ${n1(b-h*.6)}h-3L${n1(x+h*.25)} ${n1(b-h*.28)}h-4L${n1(x+h*.31)} ${n1(b)}H${n1(x-h*.31)}L${n1(x-h*.21)} ${n1(b-h*.28)}h-4L${n1(x-h*.14)} ${n1(b-h*.6)}h-3Z`,c)+pa(`M${n1(x)} ${n1(b-h)}L${n1(x+h*.17)} ${n1(b-h*.6)}h-3L${n1(x+h*.25)} ${n1(b-h*.28)}h-4L${n1(x+h*.31)} ${n1(b)}H${n1(x+2)}Z`,cl(c,.16))}).join('');
 return o}
function terrazas(m){let o=pa('M0 116C140 104 300 118 384 126 520 116 1100 118 1240 128 1256 150 1250 180 1262 220L1284 300H0Z','#6d9c50')+pa('M372 134C520 126 1100 128 1236 136 1254 156 1246 186 1256 206 1000 192 620 196 380 188Z','#5c8f52')+pa('M0 176C160 164 300 170 420 186 700 200 1000 192 1258 206L1284 300H0Z','#86ad54');
 o+=li('M372 134C520 126 1100 128 1236 136',cl('#6d9c50',.4),3)+li('M380 188C620 196 1000 192 1256 206',cl('#86ad54',.4),3);
 for(let i=0;i<7;i++)o+=li(`M${0+i*8} ${190+i*13}C${140} ${178+i*13} ${300} ${182+i*12} ${430} ${196+i*11}`,i%2?'#a3c263':'#6f9a48',2.4);
 for(const [x,y] of [[446,140],[566,140],[716,140],[880,140],[1012,140],[1170,140]])for(let i=0;i<4;i++)o+=re(x-13+i*4.4,y+i*10.6,30+i*2,6,'#f0ddb8',2,bor('#b99a72',1.1));
 const r=azar(900);for(let i=0;i<22;i++){const x=396+i*39+r()*12,y=170+r()*12;if([446,566,716,880,1012,1170].some(q=>Math.abs(q+4-x)<26))continue;o+=pa(mata(x,y,13,9,8,i),'#3f7a48',bor('#28583a',1.6))+pa(mata(x+2,y-2.4,9,5.4,7,i+4),'#6aa552')+(i%3?'':el(x-3,y-3,2,2,'#ef5a4c')+el(x+5,y-1,2,2,'#ffce5a'))}
 for(let i=0;i<9;i++){const x=6+i*34+r()*8,y=136+r()*26;o+=pa(mata(x,y,15,10,8,i+30),'#4f8a48',bor('#2f6238',1.4))+pa(mata(x+2,y-3,10,6,7,i+44),'#83b456')}
 return o}
const COL=[['#f7ead2','#c8543a','#2b8a8a'],['#f7ead2','#b94c38','#d98a3a'],['#f2c25c','#c8543a','#a5532e'],['#7fd0bd','#c8543a','#f7ead2'],['#5fa8dc','#b94c38','#f7ead2'],['#ee9a8c','#c8543a','#8a3f4a']];
function arriba(m,Q=s=>s){return [[392,136,92,46,24,34],[556,136,58,38,20,28],[668,134,80,44,26,34],[838,134,82,44,24,34],[962,134,94,46,30,40],[1126,134,72,40,22,32]].map(([x,y,w,h,s,r],i)=>{const [a,b,c]=COL[i],n=Math.max(2,Math.round(w/34));let f=puerta(x+w*.5-7,y,14,27,c==='#f7ead2'?'#7a4a2c':c,m,{arco:i%2});for(const q of [.16,.8])f+=ventana(x+w*q-6,y-31,12,14,m,{marco:'#8a5a34',hoja:i===5||i===2?'#fff3dc':'',flor:i%2?0:i+3});return Q(casa({x,y,w,h,s,r,muro:a,teja:b,zoc:c==='#f7ead2'?'#8a5a34':c,seed:i+20,filas:5,paso:6.2,fino:.78,m,frente:f,ojo:i%2===0}))}).join('')}
function tiendas(m,Q=s=>s){
 const pan=casa({x:660,y:294,w:134,h:66,s:38,r:60,muro:'#58a7dc',teja:'#cf5a3c',zoc:'#2f6fae',seed:3,m,chimenea:[760,150],frente:
  puerta(712,294,24,46,'#8a5230',m)+ventana(674,246,23,24,m,{marco:'#fff3dc',hoja:'#fff3dc'})+ventana(755,246,23,24,m,{marco:'#fff3dc',hoja:'#fff3dc'})+[[679.5,266],[690.500,266],[761,266],[772,266]].map(([x,y])=>PAN(x,y,.36)).join('')+letrero(716,192,27,15,'#b8462c',PAN(716,192,.96))});
 const med=casa({x:866,y:292,w:100,h:60,s:42,r:56,muro:'#f6c65c',teja:'#cf5a3c',zoc:'#c8763a',seed:8,m,frente:
  puerta(902,292,24,48,'#2b8a8a',m,{arco:true})+ventana(874,244,18,22,m,{marco:'#fff3dc',flor:7})+ventana(938,244,18,22,m,{marco:'#fff3dc',flor:9})});
 const lib=casa({x:1046,y:290,w:104,h:58,s:42,r:54,muro:'#fff3dc',teja:'#c8543a',zoc:'#2b8a8a',seed:12,m,frente:
  puerta(1050,290,19,42,'#2b8a8a',m)+re(1076,254,66,26,'#2b8a8a',2,bor('#1d5f66',1.6))+vidrio(1080,257,58,20,m)+Array.from({length:12},(_,i)=>re(1083+i*4.4,263+(i%3)*2,3.6,14-(i%3)*2,['#ef5a4c','#ffce5a','#3fa39c','#f39db0','#2f6fae'][i%5],.6)).join('')+re(1076,277,66,4,'#fff3dc',1,bor('#c9a880'))+toldo(1075,235,70,16,'#23a0a0','#fff6e8')+postes(1100,200,24,14)+re(1076,184,48,30,LIN,8)+re(1078,186,44,26,'#e8b04a',7)+re(1081,189,38,20,'#1f7a70',5)+LIBRO(1100,199,.9)});
 // caballete de la librería
 const cab=li('M1156 294 1168 250 1180 294M1160 280H1176',LIN,5)+li('M1156 294 1168 250 1180 294','#c98a4a',2.6)+re(1157,256,22,26,'#fff6e0',2,bor('#a5703a',1.8))+li('M1161 263h14M1161 268h10','#c98a3a',1.6)+el(1168,275,3.4,3,'#ef5a4c');
 const bici=`<g transform="translate(954 296)">${el(-4,18,36,3.6,'#2b1409','opacity=".2"')}${[-20,20].map(q=>el(q,4,13,13,'none',`stroke="${LIN}" stroke-width="5"`)+el(q,4,13,13,'none','stroke="#5b6470" stroke-width="2.4"')+Array.from({length:6},(_,i)=>li(`M${q} 4L${n1(q+Math.cos(i*1.047)*12)} ${n1(4+Math.sin(i*1.047)*12)}`,'#b9c0c4',.8)).join('')).join('')}${li('M-20 4-8-14H12L20 4M-8-14 2 4H-20M12-14 2 4M12-14 9-22M4-24q6-4 10 0M-11-14-12-20',LIN,6)}${li('M-20 4-8-14H12L20 4M-8-14 2 4H-20M12-14 2 4M12-14 9-22','#e5483a',3)}${li('M4-24q6-4 10 0M-18-20h12','#4a2a1a',3.6)}${pa('M12-16h20l-3-12h-14Z','#d99a4e',bor('#8a5a2a',1.8))}${flores(13,-28,18,21)}</g>`;
 return Q(pan)+Q(med)+Q(lib)+Q(cab,'b2')+Q(bici,'b2')+Q(maceta(1002,294,.8),'b2')+Q(maceta(842,298,.8),'b2')}
function delante(m){const h=(x,y,a,l,c,w=9)=>`<g transform="translate(${x} ${y}) rotate(${a})">${pa(`M0 0C${-w} ${-l*.35} ${-w*.8} ${-l*.75} 0 ${-l}C${w*.8} ${-l*.75} ${w} ${-l*.35} 0 0Z`,c,bor('#1d4a33',2.4))}${li(`M0-4V${-l*.8}`,cl(c,.3),1.6)}</g>`;
 let o=pa('M-6 450V392C20 384 56 400 84 446Z','#4a5a48',bor('#2a1030',3));for(const [a,l,c] of [[-34,84,'#2f7f57'],[-8,100,'#3f9a5b'],[16,86,'#5fb36a'],[42,72,'#2f7f57'],[64,56,'#3f9a5b']])o+=h(22,446,a,l,c,12);
 o+=[[52,420],[66,434],[38,402]].map(([x,y])=>el(x,y,6,6,'#ef5a4c',bor('#8f2620',2))+el(x,y,2.2,2.2,'#ffce5a')).join('');
 for(const [a,l,c] of [[-68,60,'#3f9a5b'],[-44,78,'#2f7f57'],[-20,88,'#5fb36a'],[6,80,'#3f9a5b'],[30,60,'#2f7f57']])o+=h(1244,450,a,l,c,12);
 for(const [a,l,c] of [[-50,34,'#2f7f57'],[-20,44,'#5fb36a'],[14,42,'#3f9a5b'],[44,32,'#2f7f57']])o+=h(1258,356,a,l,c,7);
 return o+[[1192,428],[1218,410],[1206,438],[1240,330],[1266,322]].map(([x,y])=>el(x,y,5.4,5.4,'#ffce5a',bor('#a56a1e',1.8))+el(x,y,2,2,'#e2793f')).join('')}
const halo=(x,y,r,k=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#h-luz)" opacity="${k}"/>`,charco=(x,y,rx,ry,k=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#h-sue)" opacity="${k}"/>`;
const guirnalda=(a,b,c,n,m)=>{const p=t=>[(1-t)**2*a[0]+2*t*(1-t)*c[0]+t*t*b[0],(1-t)**2*a[1]+2*t*(1-t)*c[1]+t*t*b[1]];let o=li(`M${a}Q${c} ${b}`,'#43241a',1.3);for(let i=1;i<n;i++){const [x,y]=p(i/n);o+=(m==='noche'?halo(n1(x),n1(y+4),13,.7):'')+el(x,y+4,2.6,3.2,m==='dia'?['#fff0c0','#ffd98a'][i%2]:'rgb(255,232,160)','stroke="#7a4a2c" stroke-width=".8"')}return o};
export const DEFS=`<radialGradient id="h-luz"><stop offset="0" stop-color="rgb(255,226,150)" stop-opacity=".95"/><stop offset=".35" stop-color="rgb(255,190,98)" stop-opacity=".42"/><stop offset="1" stop-color="rgb(255,160,70)" stop-opacity="0"/></radialGradient><radialGradient id="h-cal"><stop offset="0" stop-color="rgb(255,236,180)" stop-opacity=".9"/><stop offset="1" stop-color="rgb(255,190,98)" stop-opacity="0"/></radialGradient><radialGradient id="h-sue"><stop offset="0" stop-color="rgb(255,196,112)" stop-opacity=".62"/><stop offset=".6" stop-color="rgb(255,170,84)" stop-opacity=".24"/><stop offset="1" stop-color="rgb(255,150,70)" stop-opacity="0"/></radialGradient><linearGradient id="h-sol" x1="1" y1="0" x2="0" y2=".5"><stop offset="0" stop-color="rgb(255,206,120)" stop-opacity=".5"/><stop offset=".6" stop-color="rgb(255,150,90)" stop-opacity=".12"/><stop offset="1" stop-color="rgb(120,60,120)" stop-opacity=".2"/></linearGradient>`;
/** Las capas, de atrás a delante. Los osos van entre `medio` y `cerca`. */
export function valle(m,{solo}={}){const noche=m==='noche',L=(s,d=0)=>luz(s,m,d);
 const Q=(s,id='b5')=>solo?`<g filter="url(#${id})">${s}</g>`:s;
 let o=(solo?'':L(fondo(m),.9))+L(terrazas(m),.55)+L(Q(arbol(326,120,40,28,25,{fruta:'#f2a62e',s:4}))+Q(arbol(26,112,30,24,20,{s:6})),.45)+L(arriba(m,Q),.38)+L(Q(arbol(806,136,36,28,24,{s:9,c:'#4f9a5c'}))+Q(arbol(1246,150,34,24,24,{s:12,c:'#3f8a5c'})),.35);
 o+=L(Q(arbol(508,246,34,24,20,{s:15})),.2)+L(Q(arbol(588,250,32,24,18,{s:17,c:'#79a94c'})),.2)+L(suelo(m));
 if(noche)o+=charco(422,302,150,30)+charco(637,304,160,32)+charco(166,318,90,34,.9)+charco(724,310,110,22,.9)+charco(914,308,100,20,.8)+charco(1108,306,110,22,.95)+charco(700,350,520,80,.32)+charco(336,290,80,12,.7);
 o+=L(Q(iglesia(m),'b7'))+L(Q(kiosko(m)))+L(Q(ceiba(m),'b7'))+L(tiendas(m,Q))+L(Q(farol(422,289,108,m),'b2')+Q(farol(637,292,112,m),'b2'));
 o+=L(guirnalda([388,196],[422,190],[404,204],3,m)+guirnalda([430,190],[630,186],[530,236],15,m));
 if(m==='tarde')o+=(solo?'':`<rect width="1280" height="444" fill="url(#h-sol)"/>`)+halo(422,196,40,.6)+halo(637,194,40,.6);
 if(noche)o+=halo(422,196,74)+halo(637,194,78)+halo(166,156,46,.5)+halo(1108,266,60,.45)+halo(687,258,34,.5)+halo(766,258,34,.5);
 return {medio:o,cerca:L(Q(fuente(m)))+(noche?charco(262,332,70,14,.35):''),frente:L(Q(delante(m),'b3'))}}
export {flores,rgb,hex,os,cl,LIN,azar,po,pa,li,el,re,bor,cont,mata};
