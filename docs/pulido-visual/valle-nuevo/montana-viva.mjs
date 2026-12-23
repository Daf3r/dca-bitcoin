// La montaña con vida, encima de la de hoy: nada de esto toca su forma. Todo va en las medidas de la escena a 1920 px (de x=560 a 1920).
import {VECINOS as V} from '../osos-del-valle/oso.mjs';
import {OSOS as O,duerme,zetas} from './osos-cumbre.mjs';
export const CAJA='560 0 1360 880';
/** La escena entera en 16:9: el mismo dibujo, con doscientos puntos más de cielo. */
export const TODA='0 -200 1920 1080';
const HECHO='M653 805.2L1018.7 731.8Q1121.8 711.1 1049.6 690.5L865.7 637.8Q793.5 617.1 870.6 596.4L1066.9 543.7Q1144 523 1096.2 502.3L974.6 449.7Q926.8 429 979.5 408.3L1122 352';
const TONO={
 dia:{nubes:.82,nube:'#fff8e8',nube2:'#dff1ec',pino:'#1f5a55',pino2:'#35806c',tronco:'#4b3a2f',agua:'#f2ffff',vapor:'#e8fbf7',lago:'#f3fff6',ciervo:'#a9713f',ciervo2:'#e9cfa4'},
 tarde:{nubes:.7,nube:'#ffd2a4',nube2:'#e59d86',pino:'#352a58',pino2:'#54407a',tronco:'#2b1f3d',agua:'#ffe9d2',vapor:'#ffd9bf',lago:'#ffd9a8',ciervo:'#7b4a4b',ciervo2:'#d9a183'},
 noche:{nubes:.5,nube:'#5b6796',nube2:'#434c7c',pino:'#122843',pino2:'#1d3b58',tronco:'#0d1a2c',agua:'#cfe7ff',vapor:'#aac4e6',lago:'#d6e0ff',ciervo:'#3a4260',ciervo2:'#69749a'}};
const r=n=>{let s=n;return()=>(s=(s*16807)%2147483647)/2147483647};
const espera=(s)=>`style="animation-delay:-${s.toFixed(2)}s"`;
const nube=(x,y,k,t,c)=>`<g transform="translate(${x} ${y}) scale(${k})"><g class="pasa ${c}" opacity="${t.nubes}"><path d="M-62 14q-14 0-14-11t15-12q2-15 19-15 7-15 25-13 14-14 31-3 17-2 20 14 19-2 22 12 16 1 16 14t-16 14z" fill="${t.nube2}"/><path d="M-50 6q-6-1-6-7t12-7q3-13 17-11 8-12 22-9 12-11 26-1 13-1 16 11 14-1 17 9 9 2 9 8t-10 7z" fill="${t.nube}"/></g></g>`;
const pino=(x,y,k,t,i)=>`<g transform="translate(${x} ${y}) scale(${k})"><g class="pinito" ${espera(i*.9)}><path d="M-2 0h4v-9h-4z" fill="${t.tronco}"/><path d="M0-58L-9-39h4L-13-22h5L-17-5H17L8-22h5L5-39h4z" fill="${t.pino}"/><path d="M0-58L9-39H5l8 17H8l9 17H2z" fill="${t.pino2}"/></g></g>`;
/** Una bandera de tela: mismo paño, tres posturas. */
const pano=(formas,relleno,resto,dur)=>`<path d="${formas[0]}" ${relleno}><animate attributeName="d" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.33;.66;1" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1" values="${[...formas,formas[0]].join(';')}"/></path>${resto}`;
const naranja=(x,y,k,d)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-1V33" stroke="#ffe9c3" stroke-width="2.2" stroke-linecap="round"/>${pano(['M0 0Q-6-3-12 1T-24 1L-20 7-24 14Q-18 16-12 13T0 13Z','M0 0Q-6 3-12 0T-24-2L-20 5-24 11Q-18 10-12 13T0 13Z','M0 0Q-6-1-12-2T-24 3L-19 8-23 15Q-18 13-12 11T0 13Z'],'fill="#ff7f2e"','',d)}<path class="cose" d="M-19 9l4-5 3 3 4-5 4 7-4-3-4 5-3-4z" fill="#ffe9c3"/></g>`;
const cima=(d)=>`<g transform="translate(1154.3 139.6) scale(1.92)">${pano(['M.2-19C4-20.2 7.2-17.2 11.6-17.9L9.7-15 11.4-12.3C7.2-11.6 4-14 .2-13.2Z','M.2-19C4-17.4 7.2-20.2 11.8-18.7L10.1-15.6 11.9-12.9C7.2-14.3 4-11.6 .2-13.2Z','M.2-19C4-18.8 7.2-18 11.4-19.2L9.8-16.2 11.7-13.7C7.2-12.2 4-13 .2-13.2Z'],'fill="#ffc062" stroke="#6b3e12" stroke-width="1.1" stroke-linejoin="round"','',d)}<path class="cose" d="M1.4-14.6L4.4-18 6.4-15.5 7.6-16.6 9-14 7.9-14.2 7.3-15.1 6.3-14.3 4.3-16.5 2.5-14.5Z" fill="#823e1d"/></g>`;
const ave=(x,y,k,i)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0Q-7-7-15-3M0 0Q7-7 15-3" fill="none" stroke="#17414a" stroke-width="2.4" stroke-linecap="round"><animate attributeName="d" dur=".9s" begin="${-i*.23}s" repeatCount="indefinite" values="M0 0Q-7-7-15-3M0 0Q7-7 15-3;M0-2Q-7 0-14 6M0-2Q7 0 14 6;M0 0Q-7-7-15-3M0 0Q7-7 15-3"/></path></g>`;
const venado=(x,y,k,t)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14-16v16M-9-15v15M8-15v15M12-16v16" stroke="${t.ciervo}" stroke-width="3" stroke-linecap="round"/><path d="M-17-24q2-6 12-5 12 1 17-3 6 6 2 15-14 6-29 1-4-3-2-8z" fill="${t.ciervo}"/><path d="M-13-17q12 5 25 0l-2 3q-11 3-21 0z" fill="${t.ciervo2}"/><path d="M-18-23l-4-3 1 6z" fill="${t.ciervo2}"/><g class="pasta"><path d="M9-27q5-8 6-15l7-2q8 3 9 7l-9 3q-2 10-9 15z" fill="${t.ciervo}"/><path d="M17-43q-4-6-1-13m1 9q-5-1-7-5m10 4q5-6 3-12m-2 8q5 0 7-4" fill="none" stroke="${t.ciervo2}" stroke-width="1.8" stroke-linecap="round"/><circle cx="23" cy="-40" r="1.2" fill="#1c1a1a"/></g></g>`;
const parapente=(m)=>`<g class="vuela"><g class="mece2"><path d="M-46-40Q0-78 46-40Q38-47 30-44Q22-52 14-49Q7-55 0-52Q-7-55-14-49Q-22-52-30-44Q-38-47-46-40Z" fill="#ff8a34" stroke="#5c2616" stroke-width="2.4" stroke-linejoin="round"/><path d="M-14-49Q-7-55 0-52Q7-55 14-49L9-59Q0-62-9-59Z" fill="#ffe2b0"/><path d="M-44-41L-3-8M-15-49L-2-8M15-49L2-8M44-41L3-8" stroke="#5c2616" stroke-width="1" opacity=".7"/>${V.osezno({x:0,y:26,k:.36,luz:m})}</g></g>`;

/** Los de la cumbre de hoy, para comparar. */
export const familiaHoy=c=>c.osos.h.replace(/ opacity="0"/,'').replace(/id="[^"]+"/g,'');
export const tuHoy=c=>c.yo.h.replace(/transform="translate\([^"]+\)"/,'transform="translate(1130 348)"').replace(/id="[^"]+"/g,'').replace(/<circle class="efecto-ambiente linterna"[^>]*><\/circle>/,'');
/** Los tres de la cumbre, cada uno a lo suyo según la hora. */
const K=.358,vive=(c,x,y,s)=>`<g transform="translate(${x} ${y})"><g class="vive ${c}">${s}</g></g>`;
export function familia(m){
 const n=m==='noche',o={esc:K,luz:m};
 return vive('grande',1182.500,195.500,O.grande({...o,cls:'d1',...(n?{cab:{giro:-4}}:{cab:{boca:'risa'}})}))
  +vive(n?'duerme':'mameluco',1163,199,O.mameluco({...o,...(n?duerme(9):{cls:'saludai d3',bi:{a:138,b:16}})}))
  +vive(n?'duerme b':'chico',1198.500,205,O.chico({...o,...(n?duerme(-8):{cls:'d2',cab:{ojos:m==='tarde'?'feliz':'normal'}})}))+(n?zetas(1203,164,.300):'');
}
/** «Tú»: la pisada naranja marca la altura exacta, como hoy. */
export const tu=m=>`<g transform="translate(1130 349)"><ellipse class="aro" rx="17" ry="4.8" fill="none" stroke="#ffb35c" stroke-width="2"/><ellipse rx="17.500" ry="5" fill="#fffaf0"/><ellipse rx="15.300" ry="3.700" fill="#ff8f2e"/></g>`+vive('viajero',1130,348.500,O.tu({esc:.415,luz:m,cls:'d2'}));

export function vida(m,c,rio,toda){
 const t=TONO[m],a=r(77),noche=m==='noche';let o='';
 const defs=`<clipPath id="cielo-${m}"><path d="${toda?'M-20-220H1940':'M560 0H1920'}V300Q1600 330 1500 300 1430 330 1345 330L1290 318 1222 240 1214 200 1177 79 1160 96 1112 146 1024 212 870 326 ${toda?'790 318H-20':'740 430 560 500'}Z"/></clipPath><clipPath id="rio-${m}"><path d="${rio}"/></clipPath><radialGradient id="farolito-${m}"><stop offset="0" stop-color="#fff1b8"/><stop offset=".3" stop-color="#ffc65a" stop-opacity=".75"/><stop offset="1" stop-color="#ff9c33" stop-opacity="0"/></radialGradient>`;
 // el cielo, por detrás de la montaña
 o+=`<g clip-path="url(#cielo-${m})">${noche?Array.from({length:26},(_,i)=>`<circle class="titila" ${espera(a()*4)} cx="${(toda?20+a()*1880:580+a()*1320).toFixed(0)}" cy="${(toda?-190+a()*420:10+a()*230).toFixed(0)}" r="${(.8+a()*1.1).toFixed(1)}" fill="#fff8df"/>`).join('')+`<g class="fugaz"><path d="M0 0L-74-26" stroke="#fff8df" stroke-width="2" stroke-linecap="round" opacity=".55"/><circle r="2.2" fill="#fffbe9"/></g>`:''}${nube(760,150,noche?.8:1,t,'n1')}${nube(1500,120,1.15,t,'n2')}${nube(1380,236,.8,t,'n3')}</g>`;
 if(m==='dia')o+=`<g class="bandada">${[[0,0,.8],[26,12,.62],[48,-5,.7],[-22,14,.6],[74,9,.55]].map(([x,y,k],i)=>ave(x,y,k,i)).join('')}</g>`;
 if(m==='tarde')o+=parapente(m);
 // agua
 const borde=rio.slice(0,rio.indexOf('L1496.5 777.5')+13);
 o+=`<g clip-path="url(#rio-${m})"><path class="corre" d="${borde}" transform="translate(1.6 0)" fill="none" stroke="${t.agua}" stroke-width="7" stroke-dasharray="4 15" opacity=".62"/><path class="corre2" d="${borde}" transform="translate(2.4 0)" fill="none" stroke="${t.agua}" stroke-width="5" stroke-dasharray="9 31" opacity=".5"/></g>`;
 o+=`<g transform="translate(1281 538)">${[0,1,2].map(i=>`<ellipse class="brisa" ${espera(i*1.1)} rx="15" ry="6" fill="${t.vapor}"/>`).join('')}</g>`;
 for(let i=0;i<22;i++){const x=1500+a()*400,y=522+a()*112;if(x<1510+(y-520)*1.36)continue;o+=`<path class="brilla" ${espera(a()*5)} d="M${x.toFixed(0)} ${y.toFixed(0)}h${(8+a()*18).toFixed(0)}" stroke="${t.lago}" stroke-width="1.7" stroke-linecap="round"/>`}
 o+=`<g transform="translate(1690 590)"><g class="vela"><path d="M-15 0h30l-6 7H-9z" fill="${noche?'#3b2f57':'#8a3f2a'}"/><path d="M0-1V-25L13-4H1z" fill="${noche?'#8f9cc9':'#fff4dc'}"/><path d="M-2-4V-21L-11-4z" fill="${noche?'#6b77a8':'#ffb066'}"/><path d="M-22 10h16m8 0h20" stroke="${t.lago}" stroke-width="1.4" stroke-linecap="round" opacity=".8"/></g></g>`;
 o+=`<g transform="translate(1530 800)"><g class="salta-pez"><path d="M-7 0q7-6 13 0l5-4v8l-5-4q-6 6-13 0z" fill="${noche?'#9fb2dd':'#ffb066'}"/></g><ellipse class="anillo" rx="11" ry="3" fill="none" stroke="${t.lago}" stroke-width="1.3"/></g>`;
 // el sendero: una luz que sube por lo recorrido, y faroles de tarde y de noche
 if(m!=='dia')o+=[[760,784],[880,760],[1000,736],[1076,706],[960,664],[838,620],[930,580],[1050,548],[1108,516],[1010,465],[950,428],[1040,384]].map(([x,y],i)=>`<circle class="farolito" ${espera(i*.77)} cx="${x}" cy="${y}" r="${noche?17:13}" fill="url(#farolito-${m})"/>`).join('');
 o+=[0,.16,.32].map((d,i)=>`<circle r="${[4.4,3.2,2.2][i]}" fill="#fff6cf" opacity="${[1,.7,.45][i]}"><animateMotion dur="11s" begin="${d}s" repeatCount="indefinite" path="${HECHO}" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .5 1"/></circle>`).join('');
 // los refugios
 o+=naranja(884,531.5,.98,2.6)+naranja(1060.5,312.5,.98,3.1);
 o+=`<g transform="translate(868 557)">${[0,1,2].map(i=>`<ellipse class="humito" ${espera(i*1.7)} rx="5" ry="4" fill="${noche?'#8b96bd':'#fff4e2'}"/>`).join('')}</g>`;
 if(!noche)o+=venado(1010,678,.62,t)+venado(1046,664,.46,t).replace('class="pasta"','class="pasta tarde"');
 o+=V.abuela({x:914,y:585,k:.34,f:-1,cls:'d1',luz:m})+V.osezno({x:1085,y:367,k:.25,cls:'salta',luz:m});
 if(noche)o+=`<circle class="farolito" cx="899" cy="570" r="20" fill="url(#farolito-noche)"/>`+Array.from({length:12},(_,i)=>`<circle class="luciernaga" ${espera(a()*9)} cx="${(1200+a()*420).toFixed(0)}" cy="${(620+a()*130).toFixed(0)}" r="1.9" fill="#ffe98a"/>`).join('');
 // el pinar del pie
 o+=[[822,813,.7],[862,817,.92],[905,811,.7],[968,818,.96],[1022,812,.72],[1062,820,.88],[1108,815,.66],[1160,822,.8]].map(([x,y,k],i)=>pino(x,y,k,t,i)).join('');
 o+=cima(2.4)+familia(m)+tu(m);
 // el rótulo va por encima del agua; el pescador de la laguna, también con el dibujo nuevo
 o+=`<g transform="translate(1173.500 366.500)"><rect x="-15.500" y="-11" width="31" height="22" rx="11" fill="#ffa84a" stroke="#4a2a14" stroke-width="1.200"/><text y="5" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="700" font-size="14.500" fill="#2b1a10">Tú</text></g>`;
 if(toda&&!noche)o+=V.pescador({x:1433,y:804,k:.2,cls:'d2',luz:m});
 return `<svg class="viva${toda?' toda':''}" viewBox="${toda?TODA:CAJA}" aria-hidden="true"><defs>${defs}${c.defs??''}</defs>${o}</svg>`;
}
/** Un recorte de cerca: los de hoy, o los nuevos. */
export const deCerca=(caja,c,m,que,hoy)=>`<svg class="viva" viewBox="${caja}" aria-hidden="true">${que==='cumbre'?cima(2.4)+(hoy?familiaHoy(c):familia(m)):naranja(1060.5,312.5,.98,3.1)+(hoy?tuHoy(c):V.osezno({x:1085,y:367,k:.25,cls:'salta',luz:m})+tu(m))}</svg>`;
/** Los momentos que ya viven en la cumbre, con el dibujo nuevo. */
export const MOMENTOS=[
 ['Saludan','Cuando te falta el último tramo.','#bfe3df',O.mameluco({x:-68,y:2,cls:'saludai d1',bi:{a:138,b:16}})+O.grande({cls:'saluda',bd:{a:-118,b:-36},cab:{ojos:'feliz',boca:'risa'}})+O.chico({x:72,y:4,cls:'salta',cab:{ojos:'feliz',boca:'risa'}})],
 ['Duermen','De diez de la noche a cinco.','#1d3350',O.mameluco({x:-58,y:2,luz:'noche',...duerme(10)})+O.grande({luz:'noche',...duerme(-5)})+O.chico({x:56,y:4,luz:'noche',...duerme(-10)})+zetas(44,-92,.9)],
 ['Miran el atardecer','A las cinco y media, de espaldas.','#f2b183',O.mameluco({x:-62,y:2,v:'espalda',luz:'tarde',cls:'d1'})+O.grande({v:'espalda',luz:'tarde',cls:'d2'})+O.chico({x:60,y:4,v:'espalda',luz:'tarde',cls:'d3'})],
 ['Navidad','Con su bufanda roja.','#c9dcec',O.mameluco({x:-62,y:2,frio:1,cls:'d1'})+O.grande({frio:1,cls:'d2'})+O.chico({x:60,y:4,frio:1,cls:'curioso'})],
 ['Cumpleaños','El guía, con su gorrito.','#ffe0a8',O.mameluco({x:-62,y:2,cls:'d1',bi:{a:140,b:14},bd:{a:-140,b:-14}})+O.grande({cls:'d2',cab:{gorro:'fiesta',ojos:'feliz',boca:'risa'}})+O.chico({x:60,y:4,cls:'salta'})],
 ['Marzo y abril','Sombrero de palma contra el sol.','#cfe9c9',O.mameluco({x:-66,y:2,cls:'curioso'})+O.grande({cls:'d2',cab:{gorro:'palma'}})+O.chico({x:64,y:4,cls:'d3'})],
];
export const CSSVIDA=`
.vive,.pinito,.pasta,.vela,.salta-pez,.anillo,.brisa,.humito,.cose,.fugaz,.pasa,.mece2,.aro{transform-box:fill-box}
.vive{transform-origin:50% 100%;animation:respira 3.6s ease-in-out infinite}
@keyframes respira{0%,100%{transform:scale(1,1)}50%{transform:scale(1.012,1.028)}}
.grande{animation:grande 9s ease-in-out infinite}@keyframes grande{0%,16%,32%,46%,100%{transform:none}8%,24%,39%{transform:scale(1.01,1.028)}54%,72%{transform:rotate(-7deg)}60%,66%{transform:rotate(-7deg) scale(1.01,1.03)}80%{transform:rotate(3deg)}88%{transform:none}}
.mameluco{animation:mameluco 7s ease-in-out infinite -2s}@keyframes mameluco{0%,30%,62%,100%{transform:none}10%,20%{transform:rotate(6deg)}15%{transform:rotate(6deg) scale(1.02,1.04)}40%,52%{transform:rotate(-6deg)}46%{transform:rotate(-6deg) scale(1.02,1.04)}80%{transform:scale(1.012,1.03)}}
.chico{animation:chico 5.4s ease-in-out infinite -1s}@keyframes chico{0%,44%,100%{transform:none}20%{transform:scale(1.02,1.04)}48%{transform:scale(1.1,.88)}54%{transform:translateY(-6px) scale(.95,1.07)}60%{transform:scale(1.08,.9)}66%{transform:translateY(-4px) scale(.97,1.05)}72%{transform:scale(1.06,.93)}77%{transform:none}}
.duerme{animation:sueno 5.2s ease-in-out infinite}.duerme.b{animation-delay:-2.1s}@keyframes sueno{0%,100%{transform:none}50%{transform:scale(1.02,1.035)}}
.saludai .bi .bzm{animation:saluda 2.8s ease-in-out infinite reverse}
.zetas{animation:zetas 4.4s ease-out infinite}@keyframes zetas{0%{opacity:0}30%,70%{opacity:1}100%{opacity:0}}
.viajero{animation:viajero 8s ease-in-out infinite}@keyframes viajero{0%,18%,36%,100%{transform:none}9%,27%{transform:scale(1.012,1.028)}42%{transform:scale(1.07,.92)}47%{transform:translateY(-9px) scale(.96,1.06)}52%{transform:scale(1.06,.93)}56%{transform:none}64%,76%{transform:rotate(7deg)}70%{transform:rotate(7deg) scale(1.01,1.03)}84%{transform:rotate(-3deg)}90%{transform:none}}
.aro{transform-origin:50% 50%;animation:aro 4s ease-out infinite}@keyframes aro{0%{opacity:.9;transform:none}70%,100%{opacity:0;transform:scale(1.9)}}
.cose{transform-origin:100% 50%;animation:cose 2.5s ease-in-out infinite}@keyframes cose{0%,100%{transform:none}35%{transform:translateY(-.7px) rotate(3deg)}70%{transform:translateY(.6px) rotate(-3deg)}}
.corre{animation:corre 1.5s linear infinite}@keyframes corre{to{stroke-dashoffset:-38}}.corre2{animation:corre2 2.6s linear infinite}@keyframes corre2{to{stroke-dashoffset:-80}}
.brisa{transform-origin:50% 50%;opacity:0;animation:brisa 3.3s ease-out infinite}@keyframes brisa{0%{opacity:0;transform:scale(.4)}25%{opacity:.38}100%{opacity:0;transform:translate(6px,-20px) scale(1.8)}}
.humito{transform-origin:50% 50%;opacity:0;animation:humito 5.1s ease-out infinite}@keyframes humito{0%{opacity:0;transform:scale(.4)}20%{opacity:.75}100%{opacity:0;transform:translate(11px,-32px) scale(2)}}
.brilla{opacity:0;animation:brilla 5s ease-in-out infinite}@keyframes brilla{0%,60%,100%{opacity:0}78%{opacity:.95}}
.vela{animation:vela 34s ease-in-out infinite alternate}@keyframes vela{from{transform:translateX(-90px)}to{transform:translateX(120px)}}
.salta-pez{transform-origin:50% 50%;opacity:0;animation:pez 9s ease-in-out infinite}@keyframes pez{0%,70%{opacity:0;transform:translate(-13px,3px) rotate(-60deg)}72%{opacity:1}79%{transform:translate(0,-20px) rotate(0)}85%{opacity:1}88%,100%{opacity:0;transform:translate(14px,3px) rotate(62deg)}}
.anillo{transform-origin:50% 50%;opacity:0;animation:anillo 9s ease-out infinite}@keyframes anillo{0%,86%{opacity:0;transform:translateX(12px) scale(.4)}89%{opacity:.9}100%{opacity:0;transform:translateX(12px) scale(2)}}
.farolito{animation:farolito 4.2s ease-in-out infinite}@keyframes farolito{0%,100%{opacity:.75}40%{opacity:1}55%{opacity:.6}70%{opacity:.95}}
.pinito{transform-origin:50% 100%;animation:pinito 5.6s ease-in-out infinite}@keyframes pinito{0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.8deg)}}
.pasta{transform-origin:10% 100%;animation:pasta 11s ease-in-out infinite}.pasta.tarde{animation-delay:-5s}@keyframes pasta{0%,34%{transform:rotate(72deg)}42%,78%{transform:none}60%{transform:rotate(-6deg)}88%,100%{transform:rotate(72deg)}}
.pasa.n1{animation:pasa 90s linear infinite -30s}.pasa.n2{animation:pasa 120s linear infinite -62s}.pasa.n3{animation:pasa 104s linear infinite -44s}.toda .pasa{animation-name:cruza!important;animation-duration:230s!important}.toda .pasa.n2{animation-duration:290s!important}@keyframes cruza{from{transform:translateX(-1700px)}to{transform:translateX(1500px)}}.toda .bandada{animation-name:bandada2}@keyframes bandada2{0%{transform:translate(-160px,230px)}55%{transform:translate(1180px,40px)}100%{transform:translate(2010px,-90px)}}
@keyframes pasa{from{transform:translateX(-520px)}to{transform:translateX(620px)}}
.bandada{animation:bandada 26s linear infinite}@keyframes bandada{0%{transform:translate(520px,250px)}55%{transform:translate(1420px,150px)}100%{transform:translate(2010px,60px)}}
.vuela{animation:vuela 38s linear infinite -9s}@keyframes vuela{0%{transform:translate(1960px,120px)}50%{transform:translate(1330px,196px)}100%{transform:translate(1950px,300px)}}.mece2{transform-origin:50% 0;animation:mece2 4.4s ease-in-out infinite}@keyframes mece2{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
.titila{animation:titila 4s ease-in-out infinite}@keyframes titila{0%,100%{opacity:.25}50%{opacity:1}}
.fugaz{opacity:0;animation:fugaz 13s ease-in infinite -9s}@keyframes fugaz{0%,90%{opacity:0;transform:translate(1330px,30px)}91%{opacity:1}97%{opacity:1}99%,100%{opacity:0;transform:translate(1660px,146px)}}
.luciernaga{animation:luciernaga 9s ease-in-out infinite}@keyframes luciernaga{0%,100%{opacity:0;transform:none}15%{opacity:1}35%{opacity:.2;transform:translate(16px,-14px)}55%{opacity:1}75%{opacity:.3;transform:translate(-10px,-22px)}}
.quieta *{animation-play-state:paused!important}`;
