// Arma la página del boceto: node docs/pulido-visual/valle-nuevo/pagina.mjs <carpeta> <osos.json>. En esa carpeta, i/ lleva las capturas de hoy.
// osos.json: el dibujo de los osos de la cumbre y de «Tú» copiado de la app a cada hora ({dia,tarde,noche: {osos,yo,defs}, rio}).
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {vida,deCerca,MOMENTOS,CSSVIDA} from './montana-viva.mjs';
import {valle,DEFS} from './valle.mjs';
import {VECINOS as V,DEFS as DEFOSO} from '../osos-del-valle/oso.mjs';
import {CSSOSO} from '../osos-del-valle/estilo.mjs';
import {ROPERO as R} from '../osos-del-valle/ropa.mjs';
const dir=process.argv[2],CUMBRE=JSON.parse(readFileSync(process.argv[3],'utf8'));mkdirSync(dir+'/i',{recursive:true});
const NOMBRES={dia:'Día',tarde:'Tarde',noche:'Noche'};
const svg=c=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 444"><defs>${DEFS}</defs>${c}</svg>`;
const humo=`<g class="humo">${[0,1,2].map(i=>`<ellipse class="h${i}" cx="767" cy="140" rx="9" ry="7" fill="#fff6e8"/>`).join('')}</g>`;
/** Quién está a cada hora. Pies en la plaza, de atrás a delante. */
const GENTE={
 dia:[['osezna',{x:404,y:306,k:.40,cls:'d1'}],['osezno',{x:446,y:311,k:.42,cls:'salta'}],['panadera',{x:688,y:312,k:.60,cls:'saluda'}],['novio',{x:842,y:322,k:.56,f:-1,cls:'d3'}],['abuela',{x:1118,y:316,k:.60,f:-1,cls:'d2'}],['maestra',{x:560,y:394,k:.80,cls:'d1'}],['osezno',{x:622,y:397,k:.52,f:-1,cls:'curioso'}],['cartero',{x:812,y:398,k:.80,f:-1,cls:'anda'}]],
 tarde:[['abuela',{x:404,y:308,k:.56,cls:'d1'}],['pescador',{x:884,y:322,k:.60,f:-1,cls:'d2'}],['panadera',{x:688,y:312,k:.60,cls:'d3'}],['musico',{x:560,y:392,k:.82,cls:'toca rasguea'}],['osezna',{x:640,y:398,k:.50,f:-1,cls:'baila'}],['osezno',{x:694,y:402,k:.50,f:-1,cls:'salta'}],['maestra',{x:1090,y:318,k:.60,f:-1,cls:'d1'}]],
 noche:[['osezna',{x:404,y:308,k:.40,cls:'curioso'}],['osezno',{x:446,y:312,k:.42,cls:'d2'}],['panadera',{x:688,y:312,k:.60,cls:'d3'}],['musico',{x:566,y:390,k:.82,cls:'toca rasguea'}],['novia',{x:664,y:396,k:.74,cls:'d1'}],['novio',{x:722,y:397,k:.76,f:-1,cls:'d2'}],['abuela',{x:1116,y:316,k:.60,f:-1,cls:'d1'}]]};
const lumbre=[[422,196,46],[637,194,48],[1108,266,40],[166,156,34]].map(([x,y,r],i)=>`<circle class="lumbre l${i}" cx="${x}" cy="${y}" r="${r}" fill="url(#h-luz)"/>`).join('');
const vivo=m=>{const v=valle(m),g=GENTE[m].map(([n,o])=>[o.y,V[n]({...o,luz:m})]);
 return `<svg class="viva" viewBox="0 0 1280 444" aria-hidden="true">${m==='noche'?lumbre:humo}${[...g,[367,v.cerca]].sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')}</svg>`};
for(const m in NOMBRES){const v=valle(m);writeFileSync(`${dir}/i/${m}.svg`,svg(v.medio));writeFileSync(`${dir}/i/${m}-frente.svg`,svg(v.frente))}
const SOMBREROS=[['Panadera',V.panadera()],['Cartero',V.cartero()],['Pescador',V.pescador()],['Vendedor',V.globero()],['Músico',V.musico()],['Abuela',V.abuela({k:1})],['Novia',V.novia({y:-22})],['Osezna',V.osezna({k:1,y:-4})],['Nochebuena',R.navidad.q.regalo({y:4})],['Pastor',R.disfraz.q.pastor({k:1})],['Indita',R.disfraz.q.indita({k:1})],['Desfile',R.septiembre.q.tambor({y:0,k:.9})]];
const PARES=[['casas','Casas y tiendas','Teja por teja, puerta con marco, macetas y el pan en la ventana. Cada tienda se reconoce de lejos.'],['iglesia','Iglesia y fuente','El mismo sitio y la misma silueta, con campana, vitral y buganvilla. El agua se mueve.'],['arbol','La ceiba y el kiosko','Copa con volumen, raíces y una guirnalda de luces entre los faroles.'],['luces','La noche','Las ventanas encendidas, luz en el suelo y faroles que titilan apenas.']];
const horas=Object.entries(NOMBRES).map(([m,t])=>`<button type="button" data-h="${m}" aria-pressed="${m==='dia'}">${t}</button>`).join('');
const estilos='<button type="button" data-v="1" aria-pressed="true">Con vida</button><button type="button" data-v="0" aria-pressed="false">Como hoy</button>';
const css=`
:root{color-scheme:light dark;--bg:light-dark(#f8f3e9,#06171f);--ink:light-dark(#0c3139,#fff7e8);--ink2:light-dark(#41595d,#bcd0d3);--raya:light-dark(#d6dcd2,#28505c);--hoja:light-dark(#fffdf7,#0e2832);--nar:#ff902f}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Instrument Sans",system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:Fraunces,Georgia,serif;line-height:1.1;margin:0;text-wrap:balance}h1{font-size:clamp(32px,4.4vw,50px)}h2{font-size:clamp(26px,3vw,34px)}h3{font-size:21px}p{margin:0;max-width:66ch}
.banda{padding-inline:max(5vw,16px)}.banda>*{max-width:1240px;margin-inline:auto}
header{background:#0c3a44;color:#fff7e8}header .banda{padding-block:clamp(20px,2.6vw,32px) 10px}header p{color:#d5e4e4;font-size:17px;margin-top:8px}
.barra{position:sticky;top:env(safe-area-inset-top,0px);z-index:5;background:#0c3a44;color:#fff7e8;padding-block:8px}.barra>div{display:flex;flex-wrap:wrap;gap:8px 28px;align-items:center}
.osc{background:#0c3a44;color:#fff7e8;padding-block:clamp(18px,2.4vw,30px)!important;border:0!important}.osc p{color:#d5e4e4;margin-top:6px}.osc .corte{margin-top:6px}
.pleno{background:#0c3a44}.todo{position:relative;width:min(100%,calc((100vh - 206px)*1.7778));min-width:min(100%,640px);aspect-ratio:16/9;margin-inline:auto;overflow:hidden}
.todo .hora svg.plaza{left:0;top:77.87%;width:33.334%;height:20.556%}.todo .hora img:nth-of-type(2){opacity:0}.todo.antes .hora img:nth-of-type(2){opacity:1}.todo.antes svg.viva{visibility:hidden}
.grande-b{font:600 16px "Instrument Sans",system-ui,sans-serif;min-height:48px;padding:0 24px;border:2px solid #fff7e8;border-radius:14px;background:none;color:#fff7e8;cursor:pointer}.grande-b:hover{background:#fff7e8;color:#0c3139}
.mando{display:none;position:absolute;left:50%;bottom:22px;transform:translateX(-50%);gap:12px;align-items:center;padding:8px;border-radius:22px;background:#0c3a44;color:#fff7e8;transition:opacity .35s;white-space:nowrap}.mando .grande-b{border-color:transparent}
.pleno:fullscreen,.pleno.llena{display:grid;place-items:center;width:100%;height:100%;background:#04141a}.pleno.llena{position:fixed;inset:0;z-index:20}
.pleno:fullscreen .todo,.pleno.llena .todo{width:min(100vw,177.78vh);min-width:0}.pleno:fullscreen .mando,.pleno.llena .mando{display:flex}.pleno.solo{cursor:none}.pleno.solo .mando:not(:focus-within){opacity:0;pointer-events:none}
.sombreros{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px;margin-top:18px}.sombreros figure{border:0;color:var(--ink)}.sombreros svg{display:block;width:100%;background:#bfe3df}.lupas{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-top:18px}.lupas figure,.momentos figure{border:0;color:var(--ink)}.lupas .foto{position:relative;aspect-ratio:1}.sub{margin-top:28px}.momentos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:14px}.momentos svg{display:block;width:100%}.momentos small{display:block;font:400 15px/1.35 "Instrument Sans",system-ui,sans-serif;color:var(--ink2)}.lupas .foto>*{position:absolute;inset:0;width:100%;height:100%}
.horas{display:flex;background:#082a32;border-radius:16px;padding:4px}.horas button{font:600 16px "Instrument Sans",system-ui,sans-serif;min-height:48px;padding:0 22px;border:0;border-radius:12px;background:none;color:#fff7e8;cursor:pointer}.horas button[aria-pressed=true]{background:#fff7e8;color:#0c3139}
.corte{display:flex;align-items:center;gap:12px;font-weight:600;flex:1 1 300px;max-width:520px}.corte input{flex:1;height:48px;accent-color:var(--nar);cursor:ew-resize}
button:focus-visible,input:focus-visible{outline:3px solid var(--nar);outline-offset:2px}
.marco{overflow-x:auto;overscroll-behavior-x:contain;background:#0c3a44}.escena{position:relative;width:100%;min-width:760px;aspect-ratio:1280/444;overflow:hidden}
.hora{position:absolute;inset:0}.hora[hidden]{display:none}.hora img,.hora svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.nuevo{position:absolute;inset:0;clip-path:inset(0 0 0 var(--c,0%))}.raya{position:absolute;top:0;bottom:0;left:var(--c,0%);width:4px;margin-left:-2px;background:#fff7e8;box-shadow:0 0 0 1px #0c313966}.raya.fin{display:none}
.rot{position:absolute;top:12px;padding:5px 13px;border-radius:11px;background:#0c3a44;color:#fff7e8;font-weight:600;font-size:15px}.rot.a{left:14px}.rot.b{right:14px}
.pares{display:grid;gap:34px;margin-top:22px!important}.pares article{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px 16px}.pares article>div{grid-column:1/-1}.pares p{color:var(--ink2);margin-top:4px}
figure{margin:0;border-radius:18px;overflow:hidden;background:var(--hoja);border:1px solid var(--raya)}figure img{display:block;width:100%;height:auto}figcaption{padding:8px 14px;font-weight:600}
section{padding-block:clamp(30px,4vw,54px)}section+section{border-top:1px solid var(--raya)}
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:26px 40px}.cols ul{margin:10px 0 0;padding-left:20px;color:var(--ink2)}.cols li{margin-top:7px}
${CSSOSO}
${CSSVIDA}
.humo ellipse{opacity:0;transform-box:fill-box;transform-origin:50% 50%;animation:humo 6s ease-out infinite}.humo .h1{animation-delay:-2s}.humo .h2{animation-delay:-4s}@keyframes humo{0%{opacity:0;transform:translateY(6px) scale(.5)}20%{opacity:.75}100%{opacity:0;transform:translate(16px,-46px) scale(1.9)}}
.onda{animation:onda 3.4s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 50%}@keyframes onda{from{transform:scale(.9);opacity:.5}to{transform:scale(1.06);opacity:1}}
.chorro{animation:chorro .9s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}@keyframes chorro{from{transform:scaleY(.985)}to{transform:scaleY(1.02)}}.barco{animation:barco 4.6s ease-in-out infinite alternate}@keyframes barco{from{transform:translate(-3px,.6px)}to{transform:translate(9px,-.8px)}}
.lumbre{animation:lumbre 3.2s ease-in-out infinite alternate}.l1{animation-delay:-1.3s}.l2{animation-delay:-2.2s}.l3{animation-delay:-.7s}@keyframes lumbre{0%{opacity:.25}45%{opacity:.6}60%{opacity:.4}100%{opacity:.7}}
@media(prefers-reduced-motion:reduce){.viva *{animation:none!important}}
@media(max-width:900px){.lupas,.momentos{grid-template-columns:repeat(2,minmax(0,1fr))}.sombreros{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:600px){.lupas figcaption,.momentos figcaption{padding:7px 9px;font-size:15px}.barra>div{gap:6px}.barra .grande-b{flex:1 0 100%}.barra .horas{flex:3}.barra .horas+.horas{flex:2.3}.horas button{flex:1;padding:0 3px;font-size:14px;line-height:1.1}}`;
writeFileSync(dir+'/index.html',`<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Valle y montaña con vida</title>
<meta name="claude:search" content="Boceto animado de una montaña con osos y su pueblo: río, nubes, banderas, pájaros y faroles se mueven. Abajo, iglesia, kiosko, ceiba, fuente y tiendas en la plaza. Se cambia entre día, tarde y noche y una barra compara el dibujo de hoy con el nuevo. Colores cálidos con contorno marrón.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Instrument+Sans:wght@400;500;600&display=swap">
<style>${css}</style></head><body>${DEFOSO}<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${DEFS}</defs></svg>
<header><div class="banda"><div><h1>El valle y la montaña, con vida</h1><p>Todo junto, tal como se vería en tu monitor. Con la tecla F, o el botón, lo ves a pantalla completa.</p></div></div></header>
<div class="barra banda"><div><div class="horas" role="group" aria-label="Hora del día">${horas}</div>
<div class="horas" role="group" aria-label="La escena">${estilos}</div><button type="button" class="grande-b" data-pleno>Pantalla completa</button></div></div>
<div class="pleno" id="pleno"><div class="todo" id="monte">${Object.keys(NOMBRES).map(m=>`<div class="hora" data-e="${m}"${m==='dia'?'':' hidden'}><img src="i/todo-${m}.webp" alt="El valle y la montaña enteros, ${NOMBRES[m].toLowerCase()}"><img src="i/todohoy-${m}.webp" alt="" loading="lazy">${vivo(m).replace('class="viva"','class="viva plaza"')}${vida(m,CUMBRE[m],CUMBRE.rio,true)}</div>`).join('')}
<div class="mando"><div class="horas" role="group" aria-label="Hora del día">${horas}</div><div class="horas" role="group" aria-label="La escena">${estilos}</div><button type="button" class="grande-b" data-pleno>Salir</button></div></div></div>
<section class="banda osc"><div><h2>Los osos de la montaña</h2><p>Los mismos cuatro, blancos y dibujados como los del valle. Arriba, el de la camisita celeste, el guía y el chiquitín, todo blanco. En el sendero, «Tú», que ahora sube de pie.</p>
<div class="lupas">${[['cumbre','1132 128 90 90','Cumbre'],['tu','1072 288 90 90','«Tú»']].flatMap(([q,caja,t])=>[1,0].map(h=>`<figure><div class="foto"><img src="i/${q}-cerca.webp" alt="${t}, ${h?'como hoy':'con el dibujo nuevo'}" loading="lazy">${deCerca(caja,CUMBRE.dia,'dia',q,h)}</div><figcaption>${t} · ${h?'Hoy':'Nuevo'}</figcaption></figure>`)).join('')}</div>
<h3 class="sub">Sus momentos</h3><p>Todo lo que ya hacen en la app sigue ahí, con el dibujo nuevo.</p>
<div class="momentos">${MOMENTOS.map(([t,s,f,d])=>`<figure><svg class="viva" viewBox="-112 -142 224 156" style="background:${f}" role="img" aria-label="${t}">${d}</svg><figcaption>${t}<small>${s}</small></figcaption></figure>`).join('')}</div>
<h3 class="sub">Los sombreros</h3><p>Rehechos todos: el ala tiene grosor, la copa es redonda y las orejas asoman.</p>
<div class="sombreros">${SOMBREROS.map(([t,d])=>`<figure><svg class="viva" viewBox="-60 -152 120 124" role="img" aria-label="${t}">${d}</svg><figcaption>${t}</figcaption></figure>`).join('')}</div></div></section>
<section class="banda osc"><div><h2>El valle, con el estilo de los osos</h2><p>Mueve la barra para comparar con el de hoy.</p><label class="corte" for="corte">Hoy <input id="corte" type="range" min="0" max="100" value="0" aria-label="Cuánto se ve del valle de hoy"></label></div></section>
<div class="marco"><div class="escena" id="escena">${Object.keys(NOMBRES).map(m=>`<div class="hora" data-e="${m}"${m==='dia'?'':' hidden'}><img src="i/hoy-${m}.webp" alt="La plaza como es hoy, ${NOMBRES[m].toLowerCase()}" loading="lazy"><div class="nuevo"><img src="i/${m}.svg" alt="La plaza con el dibujo nuevo, ${NOMBRES[m].toLowerCase()}" loading="lazy">${vivo(m)}<img src="i/${m}-frente.svg" alt="" loading="lazy"></div></div>`).join('')}<div class="raya fin" id="raya"></div><span class="rot a" id="ra" hidden>Hoy</span><span class="rot b" id="rb">Nuevo</span></div></div>
<main><section class="banda"><div><h2>De cerca</h2><div class="pares">${PARES.map(([f,t,d])=>`<article><div><h3>${t}</h3><p>${d}</p></div><figure><img src="i/${f}-a.webp" width="840" height="560" alt="${t}, hoy" loading="lazy"><figcaption>Hoy</figcaption></figure><figure><img src="i/${f}-b.webp" width="840" height="560" alt="${t}, con el dibujo nuevo" loading="lazy"><figcaption>Nuevo</figcaption></figure></article>`).join('')}</div></div></section>
<section class="banda"><div class="cols"><div><h2>Lo que no cambia</h2><ul><li>La forma de la montaña, el camino y la cumbre.</li><li>Quién es cada oso, su ropa y su lugar. Los pies de «Tú» siguen marcando la altura exacta.</li><li>Dónde está cada cosa y a qué hora pasa.</li><li>El director: pocas cosas se mueven a la vez.</li><li>Con menos efectos o sin tarjeta gráfica, el valle se queda quieto.</li></ul></div>
<div><h2>Cómo iría en la app</h2><ul><li>Aquí se ve todo a la vez para que lo juzgues. En la app se turnaría: un protagonista y tres cosas lentas.</li><li>El pueblo se pinta una sola vez y el motor mueve solo la luz, el agua, el humo y los osos.</li><li>Lluvia, Navidad y las fiestas se dibujan después, con las mismas piezas.</li><li>Primero en tu monitor. Luego, la versión del teléfono.</li></ul></div>
<div><h2>Lo que quiero saber</h2><ul><li>Si la montaña tiene el movimiento justo, o quieres más o menos.</li><li>Si te gusta el contorno grueso en las casas o lo prefieres más fino.</li><li>Si el empedrado va bien o prefieres el suelo liso de hoy.</li><li>Si la noche está bien de luz.</li></ul></div></div></section></main>
<script>{
const $=i=>document.getElementById(i),c=$('corte'),e=$('escena');
const corta=()=>{const v=+c.value;e.style.setProperty('--c',v+'%');$('raya').classList.toggle('fin',v<1||v>99);$('ra').hidden=v<8;$('rb').hidden=v>92};
c.addEventListener('input',corta);
const marca=(k,v)=>{for(const x of document.querySelectorAll('[data-'+k+']'))x.setAttribute('aria-pressed',x.dataset[k]===v)};
const pleno=$('pleno'),lleno=()=>document.fullscreenElement===pleno||pleno.classList.contains('llena');let t=0;
const asoma=()=>{pleno.classList.remove('solo');clearTimeout(t);if(lleno())t=setTimeout(()=>pleno.classList.add('solo'),2600)};
const llena=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else if(pleno.classList.contains('llena'))pleno.classList.remove('llena');else{try{await pleno.requestFullscreen()}catch{pleno.classList.add('llena')}}asoma()};
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
if('pleno' in b.dataset){llena();return}
if(b.dataset.h){marca('h',b.dataset.h);for(const x of document.querySelectorAll('[data-e]'))x.hidden=x.dataset.e!==b.dataset.h}
if(b.dataset.v){marca('v',b.dataset.v);$('monte').classList.toggle('antes',b.dataset.v==='0')}});
document.addEventListener('keydown',e=>{if(e.key==='f'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)llena();else if(e.key==='Escape')pleno.classList.remove('llena');else if(lleno())asoma()});
let px=0,py=0;pleno.addEventListener('pointermove',e=>{if(e.clientX===px&&e.clientY===py)return;px=e.clientX;py=e.clientY;asoma()});document.addEventListener('fullscreenchange',asoma);
const menos=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mira=new IntersectionObserver(l=>{for(const x of l){const q=menos||!x.isIntersecting;x.target.classList.toggle('quieta',q);if(q)x.target.pauseAnimations();else x.target.unpauseAnimations()}});
for(const v of document.querySelectorAll('svg.viva'))mira.observe(v);
corta();
}</script></body></html>`);
