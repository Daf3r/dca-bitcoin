// El paisaje entero con el dibujo del pueblo y de los osos: contorno cálido, dos tonos por pieza y la luz por la derecha.
// Medidas de la escena a 1920 px (viewBox 0 -200 1920 1080). La silueta de la montaña, el camino, el río y la laguna salen de geometria.mjs: son los de hoy.
import {n1,mez,rgb,hex,os,cl,azar,pa,li,el,re,bor,mata} from './valle.mjs';
import {MONTE,RUTA,RIO,LAGO,PLAYA,PRADERA,SALIDA,ENTRADA,LEJOS} from './geometria.mjs';
const TRZ='#4a3242';
/** El bulto: luz por arriba a la derecha, sombra propia al otro lado y sombra que cae al suelo. `r`, en unidades de la escena. */
export const BULTOS={b1:[1.1,.42,.42,.32],b2:[2.1,.46,.4,.36],b3:[3.2,.44,.42,.36],b5:[5,.42,.4,.34],b7:[7,.4,.34,.3],b10:[10,.36,.3,.3]};
export const bultos=(m)=>Object.entries(BULTOS).map(([id,[r,s,l,c]])=>`<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="${r}" result="a"/><feOffset in="a" dx="${r*1.1}" dy="${-r*1.1}" result="u"/><feComposite in="SourceAlpha" in2="u" operator="out" result="so"/><feFlood flood-color="${m==='noche'?'#050a26':'#2a1648'}" flood-opacity="${s}"/><feComposite in2="so" operator="in" result="som"/><feOffset in="a" dx="${-r*.9}" dy="${r*.9}" result="v"/><feComposite in="SourceAlpha" in2="v" operator="out" result="lo"/><feFlood flood-color="${m==='dia'?'#fff3c4':m==='tarde'?'#ffc08a':'#a9bcff'}" flood-opacity="${m==='noche'?l*.55:l}"/><feComposite in2="lo" operator="in" result="luz"/><feOffset in="a" dx="${-r*1.5}" dy="${r*.8}" result="c"/><feFlood flood-color="${m==='noche'?'#040820':'#1c1238'}" flood-opacity="${c}"/><feComposite in2="c" operator="in" result="cae"/><feMerge><feMergeNode in="cae"/><feMergeNode in="SourceGraphic"/><feMergeNode in="som"/><feMergeNode in="luz"/></feMerge></filter>`).join('')+`<linearGradient id="g-pie" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="rgb(255,246,200)" stop-opacity="${m==='noche'?.05:.2}"/><stop offset=".3" stop-color="rgb(30,24,60)" stop-opacity="0"/><stop offset="1" stop-color="rgb(24,22,58)" stop-opacity=".42"/></linearGradient><linearGradient id="g-roca" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="rgb(255,250,235)" stop-opacity="${m==='noche'?.04:.16}"/><stop offset=".45" stop-color="rgb(40,34,80)" stop-opacity="0"/><stop offset="1" stop-color="rgb(40,34,80)" stop-opacity=".34"/></linearGradient><filter id="f-suave" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="26"/></filter><filter id="f-bruma" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="22 9"/></filter>`;
export const bulto=(id,s)=>`<g filter="url(#${id})">${s}</g>`;
// ---- la hora: un solo filtro para todo, con la bruma de lo lejano
const AIRE={dia:{m:[1,1,1],s:[0,0,0],f:'#c6e4dc'},tarde:{m:[.93,.75,.73],s:[8,2,20],f:'#e29a83'},noche:{m:[.40,.45,.56],s:[5,12,34],f:'#35416f'}};
export const aire=(svg,m,d=0)=>{const {m:k,s,f}=AIRE[m];return svg.replace(/#[0-9a-f]{6}\b/gi,h=>mez(hex(rgb(h).map((v,i)=>v*k[i]+s[i])),f,d))};
// ---- geometría
export function puntos(d,paso=4){const T=d.match(/[MLQCZ]|-?\d+(?:\.\d+)?/g),o=[];let i=0,c='',x=0,y=0;const n=()=>+T[i++];const seg=(f,l)=>{const k=Math.max(1,Math.round(l/paso));for(let j=1;j<=k;j++)o.push(f(j/k))};
 while(i<T.length){if(/[A-Z]/.test(T[i]))c=T[i++];if(c==='Z')break;if(c==='M'){x=n();y=n();o.push([x,y]);c='L'}else if(c==='L'){const a=n(),b=n(),p=x,q=y;seg(t=>[p+(a-p)*t,q+(b-q)*t],Math.hypot(a-x,b-y));x=a;y=b}
  else if(c==='Q'){const u=n(),v=n(),a=n(),b=n(),p=x,q=y;seg(t=>[(1-t)**2*p+2*t*(1-t)*u+t*t*a,(1-t)**2*q+2*t*(1-t)*v+t*t*b],Math.hypot(u-x,v-y)+Math.hypot(a-u,b-v));x=a;y=b}
  else {const u=n(),v=n(),w=n(),z=n(),a=n(),b=n(),p=x,q=y;seg(t=>{const s=1-t;return [s**3*p+3*s*s*t*u+3*s*t*t*w+t**3*a,s**3*q+3*s*s*t*v+3*s*t*t*z+t**3*b]},Math.hypot(u-x,v-y)+Math.hypot(w-u,z-v)+Math.hypot(a-w,b-z));x=a;y=b}}
 return o}
const cinta=(P,w,dy=0)=>{const A=[],B=[];P.forEach((p,i)=>{const a=P[Math.max(0,i-2)],b=P[Math.min(P.length-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=w(p[1],i)/2,nx=-(b[1]-a[1])/l*k,ny=(b[0]-a[0])/l*k;A.push([p[0]+nx,p[1]+ny+dy]);B.unshift([p[0]-nx,p[1]-ny+dy])});return 'M'+[...A,...B].map(q=>q.map(n1).join(' ')).join('L')+'Z'};
const PM=[[269,871.2],[370.2,794],[434,707.9],[536.2,638.6],[595.9,560.8],[724.2,495.6],[768.8,411.8],[850.8,346.1],[943.5,276.5],[1028.9,214.7],[1107.7,148.8],[1123.7,126.4],[1144.5,102.4],[1162.1,92.8],[1176.5,78.4]],PD=[[1176.5,78.4],[1187.7,108.8],[1197.3,134.4],[1205.3,152],[1222.1,265.5],[1328.8,380.7],[1434.9,476.2],[1545.1,543.8],[1650.5,637.8],[1746,699.1],[1828.9,781.5],[1951.3,845.1]];
const porY=(P,y)=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if((y-a[1])*(y-b[1])<=0)return a[0]+(b[0]-a[0])*(y-a[1])/((b[1]-a[1])||1)}return y<100?1176:P[y>800?(P===PM?0:P.length-1):0][0]};
export const izq=y=>porY(PM,y),der=y=>porY(PD,y);
const cumbreY=x=>{const P=x<1176.5?PM:PD;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if((x-a[0])*(x-b[0])<=0)return a[1]+(b[1]-a[1])*(x-a[0])/((b[0]-a[0])||1)}return 880};
const arbolado=x=>512+13*Math.sin(x/57)+8*Math.sin(x/23)-Math.max(0,x-1240)*.27; // hasta aquí llega el verde
const eje=y=>y<301?1176+(y-78)*.01:y<506?1178+(y-301)*.3:1239; // el filo que separa la cara de la luz
export const CAMINO=puntos(RUTA,5),AGUA=puntos(RIO.slice(0,RIO.indexOf('L1496.5')>0?RIO.indexOf('L1496.5'):900),5);
export const libre=(x,y,r,h)=>!CAMINO.some(p=>Math.abs(p[0]-x)<r+9&&p[1]>y-h-7&&p[1]<y+10)&&!AGUA.some(p=>Math.abs(p[0]-x)<r+8&&p[1]>y-h-4&&p[1]<y+7);
// ---- árboles
/** Pino de cuento: faldas onduladas, luz por la derecha. */
export function pino(x,y,h,{c='#3f8a62',s=1,t=.05}={}){const r=azar(s),n=h>26?4:3,w=h*(.26+r()*.05);let o=el(x-h*.08,y+.6,w*.95,Math.max(1,h*.045),'#1d2a2a','opacity=".22"'),sil='',cu='',lu='';
 o+=re(x-h*.035,y-h*.14,h*.07,h*.15,'#7a4e2f',.5,`stroke="${TRZ}" stroke-width="${n1(h*t*.8)}"`);
 for(let i=0;i<n;i++){const a=y-h*.1-i*h*.2,k=1-i/(n+.35),W=w*k,H=h*(.36-i*.015),p=Math.max(3,Math.round(W/3.4)),q=2*W/p;let d=`M${n1(x)} ${n1(a-H)}Q${n1(x-W*.38)} ${n1(a-H*.42)} ${n1(x-W)} ${n1(a)}`;for(let j=0;j<p;j++)d+=`q${n1(q/2)} ${n1(q*.5)} ${n1(q)} 0`;sil=d+`Q${n1(x+W*.38)} ${n1(a-H*.42)} ${n1(x)} ${n1(a-H)}Z`+sil;
  cu+=pa(d+`Q${n1(x+W*.38)} ${n1(a-H*.42)} ${n1(x)} ${n1(a-H)}Z`,mez(os(c,.2),c,i/n));cu+=pa(`M${n1(x+W*.02)} ${n1(a-H*.96)}Q${n1(x+W*.38)} ${n1(a-H*.42)} ${n1(x+W*.93)} ${n1(a-.3)}Q${n1(x+W*.5)} ${n1(a+q*.1)} ${n1(x+W*.2)} ${n1(a-H*.06)}Q${n1(x+W*.24)} ${n1(a-H*.5)} ${n1(x+W*.02)} ${n1(a-H*.96)}Z`,cl(c,.2+.05*i))}
 return o+bulto(h>30?'b3':h>15?'b2':'b1',`<path d="${sil}" fill="${TRZ}" stroke="${TRZ}" stroke-width="${n1(h*t*.72)}" stroke-linejoin="round"/>`+cu)}
/** Árbol redondo. */
export function copa(x,y,h,{c='#5f9a48',s=1,t=.05,fl}={}){const r=azar(s),R=h*(.36+r()*.06),ry=R*(.78+r()*.12),cy=y-h+ry,w=h*.05,q=mata(x,cy,R,ry,9,s);const suelo=el(x-R*.4,y+.8,R*1.1,Math.max(1,h*.06),'#1d2a2a','opacity=".3"');let o='';
 const tr=`M${n1(x-w*1.3)} ${n1(y+.6)}Q${n1(x-w*.6)} ${n1(y-h*.3)} ${n1(x-w*.7)} ${n1(cy+ry*.4)}H${n1(x+w*.7)}Q${n1(x+w*.6)} ${n1(y-h*.3)} ${n1(x+w*1.4)} ${n1(y+.6)}Z`;
 o+=`<path d="${tr}${q}" fill="${TRZ}" stroke="${TRZ}" stroke-width="${n1(h*t*.8)}" stroke-linejoin="round"/>`+pa(tr,'#8a5a38')+pa(q,os(c,.24))+pa(mata(x+R*.1,cy-ry*.12,R*.82,ry*.78,8,s+3),c)+pa(mata(x+R*.32,cy-ry*.36,R*.48,ry*.4,7,s+7),cl(c,.28));
 if(h>24)for(let i=0;i<5;i++){const a=r()*6.28,k=Math.sqrt(r())*.7,px=x+Math.cos(a)*R*k,py=cy+Math.sin(a)*ry*k;o+=li(`M${n1(px-h*.05)} ${n1(py)}q${n1(h*.05)} ${n1(-h*.05)} ${n1(h*.1)} 0`,i%2?cl(c,.4):os(c,.3),n1(Math.max(.6,h*.024)))}
 if(fl)for(let i=0;i<8;i++){const a=i*2.4,k=.2+.7*r();o+=el(x+Math.cos(a)*R*k,cy+Math.sin(a)*ry*k,h*.034,h*.032,fl)}
 return suelo+bulto(h>30?'b3':h>15?'b2':'b1',o)}
const mato=(x,y,w,c,s)=>bulto(w>8?'b2':'b1',pa(mata(x,y,w,w*.62,8,s),c,`stroke="${TRZ}" stroke-width="${n1(Math.min(2,w*.16))}"`)+pa(mata(x+w*.14,y-w*.14,w*.68,w*.38,7,s+4),cl(c,.26)));
const hierba=(x,y,k,c)=>li(`M${n1(x-2.4*k)} ${n1(y)}q0-${n1(3*k)}-${n1(1.6*k)}-${n1(5*k)}M${n1(x)} ${n1(y)}v-${n1(6.4*k)}M${n1(x+2.4*k)} ${n1(y)}q0-${n1(3*k)} ${n1(1.6*k)}-${n1(5*k)}`,c,n1(1.05*k));
// ---- cielo
const CIELO={dia:['#7ccbd4','#8fd6da','#b9e4d8','#e6e8c4','#fbdda6'],tarde:['#262357','#4a2f68','#8b4a72','#dc7b62','#ffb163'],noche:['#101b38','#172648','#26375f','#39487a','#5a5a90']};
const NUBE={dia:['#fffaf0','#dcefe9','#9cc9c6'],tarde:['#ffd9b0','#ea9f88','#a9627a'],noche:['#6b77a8','#4b5688','#2c3763']};
export function nube(m,x,y,k,s=1){const [a,b,c]=NUBE[m],C=s%2?[[-62,2,15],[-40,-8,21],[-10,-20,27],[22,-14,24],[48,-3,19],[68,5,12]]:[[-50,2,15],[-26,-12,22],[6,-18,25],[34,-5,19],[54,4,12]];const base=C.map(([u,v,q])=>`M${u-q} ${v}a${q} ${q} 0 1 0 ${2*q} 0a${q} ${q} 0 1 0 ${-2*q} 0Z`).join(''),ex=C[C.length-1],pl=`M${C[0][0]-13} 6H${ex[0]+11}Q${ex[0]+13} 17 ${ex[0]} 17H${C[0][0]}Q${C[0][0]-15} 17 ${C[0][0]-13} 6Z`;
 return `<g transform="translate(${x} ${y}) scale(${k})"><path d="${base}${pl}" fill="${c}" stroke="${c}" stroke-width="3.4" stroke-linejoin="round"/><path d="${base}${pl}" fill="${b}"/>${C.map(([u,v,q])=>`<circle cx="${u+q*.1}" cy="${v-q*.12}" r="${n1(q*.84)}" fill="${a}"/>`).join('')}${li(`M${C[1][0]-8} ${C[1][1]+4}q7-9 16-3M${C[2][0]-6} ${C[2][1]+8}q10-10 21-2`,b,2.6)}</g>`}
function cielo(m){const G=CIELO[m],r=azar(9);let o=`<defs><linearGradient id="p-cielo" x1="0" x2="0" y1="-200" y2="430" gradientUnits="userSpaceOnUse">${G.map((c,i)=>`<stop offset="${[0,.34,.62,.82,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient><radialGradient id="p-sol"><stop offset="0" stop-color="${m==='noche'?'#cfd6ff':'#fff1b8'}" stop-opacity="${m==='noche'?.34:.75}"/><stop offset="1" stop-color="${m==='tarde'?'#ff9a5a':m==='dia'?'#ffe9a8':'#8e9be0'}" stop-opacity="0"/></radialGradient></defs><rect x="-10" y="-210" width="1940" height="1100" fill="url(#p-cielo)"/>`;
 // pinceladas largas de aire
 const p=m==='dia'?'#ffffff':m==='tarde'?'#ff9f7a':'#7f8fd0';for(let i=0;i<34;i++){const y=-190+i*15+r()*8,x=r()*1900,w=90+r()*260;o+=li(`M${n1(x)} ${n1(y)}q${n1(w/2)} ${n1(-4-r()*7)} ${n1(w)} ${n1(r()*3)}`,p,n1(1.4+r()*3.2),`opacity="${(.05+r()*.08).toFixed(2)}"`)}
 if(m==='noche'){for(let i=0;i<150;i++){const y=-195+r()*r()*560,x=r()*1920,R=.5+r()*r()*1.7;o+=`<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(R)}" fill="#fff6d8" opacity="${(.4+r()*.6).toFixed(2)}"/>`}
  for(const [x,y,k] of [[330,-90,3.4],[905,-120,3],[1330,-60,3.6],[690,60,2.6],[1840,20,3]])o+=pa(`M${x} ${y-k*1.7}Q${x+.5} ${y-.5} ${x+k*1.7} ${y}Q${x+.5} ${y+.5} ${x} ${y+k*1.7}Q${x-.5} ${y+.5} ${x-k*1.7} ${y}Q${x-.5} ${y-.5} ${x} ${y-k*1.7}Z`,'#fff3c8')}
 const X=1610,Y=186;o+=`<circle cx="${X}" cy="${Y}" r="260" fill="url(#p-sol)"/>`;
 if(m==='noche'){o+=`<circle cx="${X}" cy="186" r="70" fill="#26345f"/><circle cx="${X}" cy="186" r="70" fill="#5a689c" opacity=".55"/>`+pa(`M${X+20} ${186-67}A70 70 0 0 1 ${X+20} ${186+67}A92 92 0 0 0 ${X+20} ${186-67}Z`,'#ffedc0')+[[-26,-20,9],[-8,18,13],[-38,16,6],[4,-34,6]].map(([a,b,q])=>el(X+a,186+b,q,q*.86,'#4a578a','opacity=".7"')).join('')}
 else{const c=m==='dia'?['#ffe9a0','#fff4c4','#ffd672']:['#ffc65a','#ffe08a','#ff9a4a'];o+=`<circle cx="${X}" cy="${Y}" r="92" fill="${c[0]}" opacity=".22"/><circle cx="${X}" cy="${Y}" r="78" fill="${c[0]}" opacity=".34"/><circle cx="${X}" cy="${Y}" r="64" fill="${c[2]}"/><circle cx="${X+3}" cy="${Y-3}" r="57" fill="${c[0]}"/><circle cx="${X+9}" cy="${Y-10}" r="40" fill="${c[1]}" opacity=".8"/>`}
 return o}
// ---- lo lejano
const yL=x=>{for(let i=1;i<LEJOS.length;i++){const a=LEJOS[i-1],b=LEJOS[i];if(x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return 330};
function volcanes(){const r=azar(31),c='#7fa884';let o=pa('M'+LEJOS.map(p=>p.join(' ')).join('L')+'L1970 470L-40 470Z',c);
 // laderas: barrancos y lomos que bajan de cada cráter
 for(const [cx,a,b,H,n] of [[156,-30,440,84,17],[1442,1260,1606,92,14],[1702,1646,1850,70,9]])for(let i=0;i<n;i++){const x=a+(b-a)*(i+r()*.6)/n,y=yL(x),k=(x-cx)/((b-a)/2),L=H*(.55+r()*.45),dx=k*L*.8,w=7+r()*9;if(Math.abs(k)>.96)continue;
   o+=pa(`M${n1(x)} ${n1(y+1)}Q${n1(x+dx*.4-w)} ${n1(y+L*.45)} ${n1(x+dx)} ${n1(y+L)}Q${n1(x+dx*.5+w*.5)} ${n1(y+L*.5)} ${n1(x)} ${n1(y+1)}Z`,os(c,.2),'opacity=".55"')+pa(`M${n1(x+2)} ${n1(y+2)}Q${n1(x+dx*.45+w)} ${n1(y+L*.4)} ${n1(x+dx+w*1.5)} ${n1(y+L*.86)}Q${n1(x+dx*.5+w*.9)} ${n1(y+L*.5)} ${n1(x+2)} ${n1(y+2)}Z`,cl(c,.3),'opacity=".55"')}
 o+=pa('M1676 263L1686 256.500 1696 262 1706 256.500 1722 256.500 1730 262 1718 268 1700 266 1686 269Z','#8a7a70');
 return o+li('M'+LEJOS.map(p=>p.join(' ')).join('L'),os(c,.42),1.8)}
/** Una sierra baja: lomo ondulado con copas en el filo. */
function sierra(x0,x1,f,c,s,{alto=5,fin=480,pinos=0,paso=9}={}){const r=azar(s);let d=`M${x0} ${fin}L${x0} ${n1(f(x0))}`,b='',x=x0;while(x<x1){const w=paso*(.7+r()*.8),y=f(x+w),q=alto*(.7+r()*.9);d+=`Q${n1(x+w/2)} ${n1((f(x)+y)/2-q)} ${n1(x+w)} ${n1(y)}`;x+=w}
 for(let i=0;i<(x1-x0)/26;i++){const u=x0+r()*(x1-x0),v=f(u)+6+r()*34,w=8+r()*18;b+=li(`M${n1(u-w/2)} ${n1(v)}q${n1(w/4)} ${n1(-w*.28)} ${n1(w/2)} 0q${n1(w/4)} ${n1(-w*.28)} ${n1(w/2)} 0`,r()>.45?cl(c,.22):os(c,.16),n1(1.2+r()))}
 let p='';for(let i=0;i<pinos;i++){const u=x0+(x1-x0)*(i+r()*.8)/pinos,h=9+r()*13;p+=pino(u,f(u)+4,h,{c:os(c,.12),s:s*7+i,t:.07})}
 return p+pa(d+`L${n1(x)} ${fin}Z`,c)+li(d.replace(/^M[^L]*L/,'M'),os(c,.4),1.3)+b}
const AGUAS={dia:['#cfeadb','#8fd3c9','#4fb9b8','#38a3a8'],tarde:['#ffc08c','#e08f86','#a9647f','#7a4c7c'],noche:['#6670a6','#46568e','#31437a','#263665']};
function lago(m){const G=AGUAS[m],r=azar(71),b=m==='dia'?'#f4fff8':m==='tarde'?'#ffdcae':'#b9c8f4',s=m==='dia'?'#2c8f99':m==='tarde'?'#6b3f70':'#1c2b57';let o=`<defs><linearGradient id="p-agua" x1="0" x2="0" y1="480" y2="700" gradientUnits="userSpaceOnUse">${G.map((c,i)=>`<stop offset="${[0,.3,.72,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect x="-10" y="480" width="1940" height="402" fill="url(#p-agua)"/>`;
 for(let i=0;i<230;i++){const t=Math.sqrt(r()),y=500+t*195,x=r()*1920;if(x>640&&x<1360)continue;const w=(7+r()*16)*(.4+t),q=r()>.42;o+=li(`M${n1(x)} ${n1(y)}q${n1(w/4)} ${n1(-w*.12)} ${n1(w/2)} 0t${n1(w/2)} 0`,q?b:s,n1(.7+t*1.3),`opacity="${(q?.25+r()*.45:.18+r()*.25).toFixed(2)}"`)}
 return o}
// ---- roca
const ROCA={luz:'#e4dcd4',som:'#8f92b0'};
/** Un espolón: cresta quebrada, cara en luz a la derecha y cara en sombra a la izquierda. */
function espolon(x,y,w,h,s,L,S,niv=0,cae=0){const r=azar(s),q=[[x,y]];for(let i=1;i<=4;i++)q.push([x+w*((r()-.5)*.16+(i%2?.04:-.05))+w*.03*i,y+h*i/4]);const inc=([a,b])=>[a+cae*(b-y),b];
 const A=[[x,y],[x-w*(.1+r()*.05),y+h*.16],[x-w*(.15+r()*.05),y+h*.3],[x-w*(.32+r()*.06),y+h*.5],[x-w*(.36+r()*.05),y+h*.66],[x-w*.56,y+h]],B=[[x,y],[x+w*(.09+r()*.05),y+h*.14],[x+w*(.2+r()*.05),y+h*.32],[x+w*(.25+r()*.05),y+h*.48],[x+w*(.42+r()*.06),y+h*.7],[x+w*.56,y+h]];
 const P=l=>l.map(p=>inc(p).map(n1).join(' ')).join('L');let o=pa(`M${P(A)}L${P([...q].reverse())}Z`,S)+pa(`M${P(B)}L${P([...q].reverse())}Z`,L);
 // facetas: un corte hondo junto a la cresta y un plano que coge más luz
 o+=pa(`M${P([q[1],q[2],[q[2][0]-w*.13,q[2][1]+h*.14],[q[3][0]-w*.05,q[3][1]+h*.1],[x-w*.2,y+h*.98],[x-w*.24,y+h*.6],[x-w*.08,y+h*.34]])}Z`,os(S,.17))+pa(`M${P([B[1],B[2],[B[3][0]-w*.02,B[3][1]],[x+w*.2,y+h*.66],[x+w*.13,y+h*.42]])}Z`,cl(L,.45))+pa(`M${P([q[3],[x+w*.2,y+h*.62],[x+w*.32,y+h*.98],q[4]])}Z`,mez(L,S,.36));
 if(niv)o+=pa(`M${P([A[0],A[1],A[2],[x-w*.09,y+h*.22],[x-w*.04,y+h*.36],q[1],[x+w*.07,y+h*.33],[x+w*.11,y+h*.22],[x+w*.17,y+h*.36],B[2],B[1],B[0]])}Z`,'#fff9ee')+pa(`M${P([A[0],A[1],A[2],[x-w*.09,y+h*.22],[x-w*.04,y+h*.36],q[1]])}Z`,'#ccd0e8');
 for(let i=0;i<3;i++){const t=.4+r()*.5,u=x+w*(r()-.4)*.6*t,v=y+h*t;const g=inc([u,v]);o+=li(`M${g.map(n1).join(' ')}l${n1(w*.03+cae*h*.05)} ${n1(h*.05)}l${n1(-w*.02+cae*h*.05)} ${n1(h*.05)}`,os(S,.3),1)}
 return bulto(w>90?'b5':w>45?'b3':'b2',o+pa(`M${P(A)}L${P([...B].reverse())}Z`,'url(#g-roca)')+li(`M${P(q)}`,os(S,.22),.9)+li(`M${P([...A].reverse())}L${P(B.slice(1))}`,os(S,.34),1.1))}
/** Un lomo de pasto. */
function lomo(x,y,w,h,c,s){const r=azar(s),a=-.5-r()*.05,b=.5+r()*.05,k=r()*.16-.08,T=`M${n1(x+w*a)} ${n1(y+h)}C${n1(x+w*(a*.72))} ${n1(y+h*.34)} ${n1(x+w*(k-.22))} ${n1(y)} ${n1(x+w*k)} ${n1(y)}C${n1(x+w*(k+.24))} ${n1(y)} ${n1(x+w*b*.74)} ${n1(y+h*.4)} ${n1(x+w*b)} ${n1(y+h)}`;
 let o=pa(T+'Z',c)+pa(`M${n1(x+w*a)} ${n1(y+h)}C${n1(x+w*(a*.72))} ${n1(y+h*.34)} ${n1(x+w*(k-.22))} ${n1(y)} ${n1(x+w*k)} ${n1(y)}C${n1(x+w*(k-.16))} ${n1(y+h*.3)} ${n1(x+w*(k-.2))} ${n1(y+h*.6)} ${n1(x+w*(k-.12))} ${n1(y+h)}Z`,os(c,.15))+pa(`M${n1(x+w*k)} ${n1(y+1)}C${n1(x+w*(k+.24))} ${n1(y)} ${n1(x+w*b*.74)} ${n1(y+h*.4)} ${n1(x+w*b)} ${n1(y+h)}C${n1(x+w*b*.66)} ${n1(y+h*.56)} ${n1(x+w*(k+.2))} ${n1(y+h*.2)} ${n1(x+w*k)} ${n1(y+1)}Z`,cl(c,.27));
 for(let i=0;i<w/9;i++){const u=(r()-.5)*.8,v=.24+r()*.7;if(Math.abs(u)>v*.52)continue;const X=x+w*(k*(1-v)+u),Y=y+h*v;o+=r()>.5?hierba(X,Y,.75,u<0?os(c,.26):cl(c,.34)):li(`M${n1(X)} ${n1(Y)}q${n1(3+r()*4)}-2 ${n1(8+r()*8)} 0`,u<0?os(c,.2):cl(c,.24),1.1)}
 return bulto('b7',o+pa(T+'Z','url(#g-pie)')+li(T,os(c,.26),1))}
const VERDES=['#79ac54','#699f52','#88b85a','#5d9653','#93bb58','#6fa65a'];
/** La montaña: silueta de siempre; por dentro, espolones arriba y lomos de pasto abajo. */
function monte(m){const r=azar(12);let o=`<clipPath id="p-monte"><path d="${MONTE}"/></clipPath><g clip-path="url(#p-monte)">`+pa(MONTE,'#8a8dab');
 const E=[];for(let y=70;y<520;y+=44){const a=izq(Math.max(82,y+50)),b=der(Math.max(82,y+50)),n=Math.max(1,Math.round((b-a)/92));for(let i=0;i<=n;i++){const x=a+(b-a)*(i+(r()-.5)*.62)/n,yy=y+(r()-.5)*30;if(yy>arbolado(x)-26)continue;E.push([x,yy,112+r()*64,132+r()*84,Math.floor(r()*9e3)])}}
 E.sort((p,q)=>p[1]+p[3]-q[1]-q[3]);
 for(const [x,y,w,h,s] of E){const d=(x-eje(y))/170,t=Math.max(-1,Math.min(1,d)),L=mez(t<0?'#cdccd6':'#e6dccf',t<0?'#b7bacd':'#f6ead6',Math.abs(t)),S=mez(t<0?'#8a90b2':'#a7a4bb',t<0?'#767ea4':'#b3a9b8',Math.abs(t));o+=espolon(x,y,w,h,s,L,S,y<268&&s%5<3?1:0,Math.max(-.62,Math.min(.5,(x-1176)*.0022)))}
 // la nieve de la cumbre
 const N='M880 60H1400V172Q1262 176 1240 190 1231 173 1220 171 1213 188 1206 200 1198 184 1188 178 1183 196 1175 208 1168 190 1158 181 1150 200 1143 212 1134 191 1126 183 1112 197 1103 214 1096 196 1088 189 1070 203 1058 222 1052 205 1044 200 1022 214 1004 236 1000 216 992 206 960 214 940 240L880 250Z';
 o+=pa(N,'#fff8ec')+pa('M880 60H1172L1166 100 1174 128 1160 150 1168 176 1158 181Q1150 200 1143 212 1134 191 1126 183 1112 197 1103 214 1096 196 1088 189 1070 203 1058 222 1052 205 1044 200 1022 214 1004 236 1000 216 992 206 960 214 940 240L880 250Z','#cdd0e8')+pa('M1162 92L1146 112 1134 130 1122 152 1140 146 1148 132 1160 118ZM1110 156L1080 180 1052 202 1066 200 1092 184 1112 168Z','#e9e9f6')+pa('M1178 84L1184 118 1180 150 1190 172 1196 150 1190 120Z','#e7dfe0')
  +li('M1240 190Q1231 173 1220 171 1213 188 1206 200 1198 184 1188 178 1183 196 1175 208 1168 190 1158 181 1150 200 1143 212 1134 191 1126 183 1112 197 1103 214 1096 196 1088 189 1070 203 1058 222 1052 205 1044 200 1022 214 1004 236','#6a6c92',1.7)+li('M1174 84L1168 104 1175 128 1162 150 1169 176','#a9acd0',1.3);
 // el verde
 {let d='M200 900';for(let x=560;x<=1720;x+=20)d+=`L${x} ${n1(arbolado(x)+14)}`;o+=pa(d+'L2000 900Z','#699f52')}
 const V=[];for(let y=478;y<880;y+=40){const a=Math.max(300,izq(y+14)),b=Math.min(1980,der(y+14)),n=Math.max(1,Math.round((b-a)/(176+(y-450)*.2)));for(let i=0;i<=n;i++){const x=a+(b-a)*(i+(r()-.5)*.7)/n,yy=y+(r()-.5)*24;if(yy<arbolado(x)-14)continue;V.push([x,yy,270+r()*190,58+r()*34,Math.floor(r()*9e3)])}}
 V.sort((p,q)=>p[1]-q[1]);const B=[];
 for(const [x,y,w,h,s] of V){let c=VERDES[s%6];const t=Math.max(-1,Math.min(1,(x-1190)/380));c=t<0?os(c,.16*-t+.05):cl(c,.12*t);c=mez(c,'#3f7f5a',Math.max(0,(y-560)/900));B.push([y+h*.1,lomo(x,y,w,h,c,s)]);
  const q=azar(s+5),n=4+Math.floor(q()*6);for(let i=0;i<n;i++){const u=x+w*(q()-.5)*.8,v=y+h*(.12+(Math.abs(u-x)/w)**1.6*2.2)+q()*9,k=.72+(v-450)/520;if(u<izq(v)+16||u>der(v)-16)continue;const H=(15+q()*13)*k;if(!libre(u,v,H*.36,H)||v>850)continue;if([[875,586,62,44],[1050,366,60,46],[1505,655,34,30],[1281,520,34,46],[1316,440,34,34],[1012,672,46,34]].some(([a,b,c,d])=>Math.abs(u-a)<c&&v>b-8&&v-H<b+12))continue;
   const e=q(),ver=['#3f8a5c','#357a58','#4f9a5c','#2f7560'][Math.floor(q()*4)];B.push([v,e<.6?pino(u,v,H*1.25,{c:t<0?os(ver,.12):ver,s:s+i}):e<.88?copa(u,v,H,{c:['#5f9a48','#4f8f4c','#78a84a'][Math.floor(q()*3)],s:s+i}):copa(u,v,H,{c:'#e9ab3c',s:s+i})])}}
 // en el borde de la roca, pinos sueltos que suben
 for(let i=0;i<46;i++){const x=720+i*15.6+r()*9,y=arbolado(x)+r()*26-8;if(x>der(y)-14||x<izq(y)+14||!libre(x,y,6,24))continue;B.push([y+20,pino(x,y,15+r()*11,{c:'#3f7f68',s:900+i})])}
 B.sort((p,q)=>p[0]-q[0]);o+=B.map(b=>b[1]).join('');
 // el volumen grande: la cara izquierda, en sombra
 o+=pa('M1176 78L1168 180 1178 301 1216 420 1239 506 1226 640 1180 720 1090 800 1020 880H240V480L900 280Z','#2a2a5a','opacity=".3" filter="url(#f-suave)"')+pa('M1176 78L1210 150 1226 262 1560 545 1960 850V880H1420L1300 660 1250 480 1184 300Z','#ffe6a8','opacity=".2" filter="url(#f-suave)"');
 return o+'</g>'+li(MONTE.slice(0,MONTE.lastIndexOf('L3871')),TRZ,1.9)}
export {TRZ,cielo,volcanes,sierra,lago,espolon,lomo,monte,cinta,mato,hierba,cumbreY,arbolado,AGUAS,ROCA};
