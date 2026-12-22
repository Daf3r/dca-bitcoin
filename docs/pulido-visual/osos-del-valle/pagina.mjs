import {VECINOS as V,DEFS,GLOBO,RAMITO,luz,el,pa,li,bor,CANASTO} from './oso.mjs'; import {CSSOSO} from './estilo.mjs'; import {ROPERO as R,REGALO,manos} from './ropa.mjs'; import {readFileSync,writeFileSync} from 'node:fs';
const aqui=f=>new URL(f,import.meta.url);
const uri=f=>`data:image/webp;base64,${readFileSync(aqui(`fondos/${f}.webp`)).toString('base64')}`;
const orden=L=>L.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('');
const F=.560,M=.500,A=.470, lib={bd:{a:-10,b:-8},bi:{a:12,b:-10}}, aBd={a:-124,b:-24,det:true}, aBi={a:128,b:24,det:true};
const enMano=(col,t='')=>`<g transform="rotate(4)"><path d="M0 4Q3-26 0-52" fill="none" stroke="#5a3424" stroke-width="1.500" style="--w:1.800"/>${GLOBO(0,-52,col,1.200,t)}</g>`;
const nino=(o)=>V.osezno({k:F*.640,...lib,...o});
const escenas={
 globos:{fondo:'dia',alt:'El vendedor de globos en la plaza: un osezno pide uno, se le escapa y todos lo miran subir',svg:orden([
  [246,V.panadera({x:412,y:247,k:A,f:-1,cls:'d2 mira'})],
  [258,V.cartero({x:214,y:258,k:M,cls:'d1 mira'})],[259,V.pescador({x:548,y:262,k:M,f:-1,cls:'d3 mira'})],
  [283,V.globero({x:290,y:284,k:F*1.040,cls:'d3 mira dando'})],
  [286,V.maestra({x:150,y:287,k:F,cls:'d2 mira',...lib})],[287,V.osezna({x:181,y:289,k:F*.600,cls:'d1 mira',...lib,bi:{a:60,b:30}})],
  [285,V.abuela({x:476,y:285,k:F*.840,f:-1,cls:'d1 mira'})],
  [288,`<g class="a0">${nino({x:438,y:287,f:-1,cls:'curioso'})}</g><g class="a1">${nino({x:0,y:287,f:-1,v:'perfil',cls:'anda'})}</g>
   <g class="a2">${nino({x:348,y:287,f:-1,cls:'salta',bd:aBd,bi:aBi,cab:{boca:'risa'}})}</g>
   <g class="a3">${nino({x:348,y:287,f:-1,bd:{...aBd,cosa:enMano('#e2452f')},cab:{ojos:'feliz',boca:'risa'}})}</g>
   <g class="a4">${nino({x:348,y:287,f:-1,bd:aBd,bi:{a:110,b:40,det:true},cab:{giro:-15,boca:'oh',cejas:'#b9835a',cejaA:3}})}</g>
   <g class="a5">${nino({x:348,y:287,f:-1,cls:'salta',bd:{...aBd,cosa:enMano('#f58fa0','cor')},cab:{ojos:'feliz',boca:'risa'}})}</g>
   <g class="a6">${nino({x:0,y:287,v:'perfil',cls:'anda',bd:{a:-70,b:-60,cosa:enMano('#f58fa0','cor')},cab:{boca:'risa'}})}</g>`],
 ])+`<g class="vuela"><g class="vuelam"><g transform="translate(332 240)">${GLOBO(0,0,'#e2452f',.430)}<path d="M0 1Q3 9 0 17" fill="none" stroke="#5a3424" stroke-width=".7"/></g></g></g>`},
 cine:{fondo:'noche',alt:'Noche de cine: los vecinos, de espaldas, miran una película proyectada en una sábana',svg:(()=>{
  const q=(n,x,k,cls,o={})=>V[n]({x,y:281,k,luz:'noche',v:'espalda',sentado:true,...lib,frente:'',cls,contra:'#ffd48a',...o});
  return `<path d="M212 262V134M388 262V134" stroke="#3d271d" stroke-width="4.500" stroke-linecap="round"/><path d="M212 137Q300 145 388 137" stroke="#8d7a5c" stroke-width="1.200" fill="none"/>
  <ellipse cx="300" cy="262" rx="150" ry="20" fill="#ffd98f" opacity=".16"/>
  <path d="M218 141Q300 148 382 141V225Q300 233 218 225Z" fill="#fff1cf"/><g fill="#d3432f"><path d="M221 139h5v6h-5zM258 142h5v6h-5zM337 142h5v6h-5zM374 139h5v6h-5z"/></g>
  <svg x="223" y="149" width="154" height="72" viewBox="0 0 256 120"><rect width="256" height="120" fill="#ffdd9a"/><circle cx="196" cy="36" r="18" fill="#fff6dd"/><path d="M0 74Q60 50 120 70T256 62V120H0Z" fill="#eeb06a"/><g class="cinta"><path d="M0 92 40 58 74 86 116 44 160 88 200 60 256 92 296 58 330 86 372 44 416 88 456 60 512 92V120H0Z" fill="#c5794a"/><path d="M20 98v-16l-7 6 7-14 7 14-7-6M150 98v-18l-8 7 8-16 8 16-8-7M276 98v-16l-7 6 7-14 7 14-7-6M406 98v-18l-8 7 8-16 8 16-8-7" stroke="#8a4a35" stroke-width="3" fill="#8a4a35"/></g><rect y="98" width="256" height="22" fill="#5b2f2a"/><g class="somb">${V.pescador({x:98,y:102,k:.640,v:'perfil',cls:'anda',solo:true,...lib})}${V.osezno({x:146,y:102,k:.420,v:'perfil',cls:'anda d1',solo:true,...lib})}</g></svg>
  <path class="haz" d="M492 247 382 141V225Z" fill="#ffe7ae"/>
  <g transform="translate(508 284)">${li('M-9 0-3-24M11 0 5-24M1-24V-2','#2b1b2a',3)}${pa('M-15-41H15Q17-41 17-38V-26H-17V-38Q-17-41-15-41Z','#8f3f35',bor('#5a211c'))}${pa('M-17-38-24-40V-29L-17-31Z','#ffce5a')}${li('M-10-30H10','#c9695a',1.500)}${[-7,9].map(x=>`<g transform="translate(${x}-47)"><g class="gira">${el(0,0,7.500,7.500,'#2b2440','stroke="#d9a24d" stroke-width="1.700"')}${[0,120,240].map(a=>`<g transform="rotate(${a})">${el(0,-3.800,1.800,1.800,'#d9a24d')}</g>`).join('')}</g></g>`).join('')}</g>
  ${V.pescador({x:541,y:285,k:M,f:-1,luz:'noche',cls:'d1 curioso',bi:{a:12,b:-8},bd:{a:-56,b:-20}})}
  <path d="M186 279H408" stroke="#4a2f22" stroke-width="5.500" stroke-linecap="round"/><path d="M203 281v9M297 281v9M391 281v9" stroke="#33201c" stroke-width="4.500" stroke-linecap="round"/>
  ${q('panadera',207,M,'d1 rie')}${q('abuela',246,M*.880,'d2 rie')}${q('osezno',278,M*.700,'d3 rie')}${q('maestra',314,M*.980,'rie')}${q('osezna',345,M*.660,'d1 rie')}${q('cartero',380,M,'d2 rie')}
  ${V.osezno({x:430,y:286,k:M*.660,f:-1,luz:'noche',cls:'d1 salta',bd:aBd,bi:aBi,cab:{ojos:'feliz',boca:'risa'}})}`})()},
 boda:{fondo:'tarde',alt:'Boda en la plaza bajo un arco de flores: vuela el ramo y la maestra lo atrapa',svg:(()=>{const T={luz:'tarde'};
  const flor=(x,y,q,r=4.200)=>el(x,y,r,r,q,bor(q,.8))+el(x,y,r*.33,r*.33,'#ffce5a');
  const arco=Array.from({length:21},(_,i)=>{const a=Math.PI*(1-i/20),x=300+46*Math.cos(a),y=212-44*Math.sin(a);return el(x+(i%2?3:-3),y+2,5.500,4.400,'#2b7d5c')+flor(x,y,['#ffffff','#f39d97','#ef5a4c','#ffce5a'][i%4],i%3?4:5)}).join('');
  const papel=(x0,y0,x1,y1,n,cae)=>`<path d="M${x0} ${y0}Q${(x0+x1)/2} ${(y0+y1)/2+cae*2} ${x1} ${y1}" fill="none" stroke="#f3e4c6" stroke-width=".9"/>`+Array.from({length:n},(_,i)=>{const t=(i+.500)/n,x=(1-t)**2*x0+2*t*(1-t)*(x0+x1)/2+t*t*x1,y=(1-t)**2*y0+2*t*(1-t)*((y0+y1)/2+cae*2)+t*t*y1;return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="papel" style="animation-delay:${(-i*.370).toFixed(2)}s">${pa('M-5 0H5V9L2.500 7.500 0 9.500-2.500 7.500-5 9Z',['#e2452f','#ffce5a','#1f9d84','#ef8ea6','#2f8fc4'][i%5])}${el(0,3.800,1.400,1.400,'#fff6e0','opacity=".85"')}</g></g>`}).join('');
  const petalo=i=>`<g class="petalo" style="animation-delay:${(-i*.470).toFixed(2)}s"><g class="petm" style="animation-delay:${(-i*.310).toFixed(2)}s"><ellipse cx="${190+((i*71)%240)}" cy="150" rx="2.600" ry="1.700" fill="${['#ffffff','#f7a9b5','#ffce5a'][i%3]}"/></g></g>`;
  return luz(papel(195,184,293,184,8,10)+papel(293,184,470,176,13,13),'tarde')+orden([
   [240,luz(`<path d="M254 270V212M346 270V212" stroke="#f6ead6" stroke-width="4" stroke-linecap="round"/>${arco}${[0,1,2,3].map(i=>flor(253+(i%2)*3,222+i*12,['#f39d97','#ffffff'][i%2],3.500)+flor(347-(i%2)*3,222+i*12,['#ffffff','#f39d97'][i%2],3.500)).join('')}`,'tarde')],
   [250,V.panadera({...T,x:222,y:252,k:A,cls:'d2 aplaude',frente:'',bi:{a:-40,b:-76},bd:{a:26,b:80}})],
   [251,V.pescador({...T,x:382,y:252,k:A,f:-1,cls:'d3 saluda',bi:{a:12,b:-8},bd:aBd,cab:{boca:'risa',ojos:'feliz'}})],
   [270,V.novio({...T,x:281,y:271,k:F,cls:'d1 junto'})],[271,V.novia({...T,x:318,y:271,k:F*.970,f:-1,cls:'junto lanza'})],
   [284,V.musico({...T,x:186,y:285,k:F,cls:'toca'})],[287,V.osezna({...T,x:240,y:289,k:F*.620,cls:'baila',...lib,bd:aBd,cab:{ojos:'feliz',boca:'risa'}})],
   [286,V.osezno({...T,x:392,y:289,k:F*.640,f:-1,cls:'salta',...lib,bd:aBd,bi:aBi,cab:{boca:'risa'}})],
   [285,V.maestra({...T,x:446,y:287,k:F,f:-1,cls:'d2 atrapa',...lib,bi:aBi,bd:aBd,cab:{boca:'risa',giro:-8}})],
   [283,V.abuela({...T,x:496,y:284,k:F*.840,f:-1,cls:'d3 mira3'})],[284,V.cartero({...T,x:540,y:276,k:M,f:-1,cls:'d1 aplaude',bi:{a:-40,b:-76},bd:{a:26,b:80},cab:{ojos:'feliz'}})],
  ])+`<g class="rx"><g class="ry"><g class="rg"><g transform="translate(304 240) scale(.500)">${luz(RAMITO,'tarde')}</g></g></g></g>`+Array.from({length:20},(_,i)=>petalo(i)).join('')})()},
 navidad:{fondo:'navidad',alt:'Nochebuena en la plaza: los vecinos con gorros y estrellitas; el pescador le da un regalo a una osezna y ella salta',svg:(()=>{const T={luz:'noche'},N=R.navidad.q,D=R.disfraz.q;
  const fel={ojos:'feliz',boca:'risa'},cinta=`<g transform="translate(2 4)">${REGALO}</g>`;
  return orden([
   [256,D.angel({...T,x:266,y:259,k:M*.640,cls:'d2 curioso'})],[257,D.pastor({...T,x:388,y:247,k:A*.660,f:-1,cls:'d1'})],
   [262,N.reno({...T,x:196,y:262,k:M*.680,cls:'d1 baila'})],
   [284,N.gorro({...T,x:152,y:286,k:F,cls:'toca'})],[286,N.estrellita({...T,x:236,y:289,k:F*.620,f:1,cls:'baila d2'})],
   [276,V.panadera({...T,x:428,y:278,k:M,cls:'d1 junto2',frente:'',bi:{a:16,b:-12},bd:{a:-58,b:-40},cab:{gorro:'navidad',...fel}})],
   [277,V.cartero({...T,x:460,y:279,k:M,f:-1,cls:'junto2',cuerpo:'',ropa:'#1f8f6b',puno:'#fffdf6',bi:{a:16,b:-12},bd:{a:-58,b:-40},cab:{gorro:'navidadVerde',...fel}})],
   [285,N.taza({...T,x:522,y:286,k:F*.840,f:-1,cls:'d3 curioso'})],[262,D.metal({...T,x:496,y:254,k:M*.680,f:-1,cls:'d2'})],
   [287,`<g class="r0">${N.regalo({...T,x:300,y:288,k:F*.940,cls:'d1'})}</g><g class="r1">${N.regalo({...T,x:300,y:288,k:F*.940,cls:'d1',bd:{a:-18,b:-14,cosa:''},cab:{ojos:'feliz'}})}</g>`],
   [288,`<g class="r0">${D.indita({...T,x:347,y:290,k:F*.620,f:-1,cls:'curioso',bd:{a:-60,b:-40,cosa:''},cab:{gorro:'lazo'}})}</g><g class="r1">${D.indita({...T,x:347,y:290,k:F*.620,f:-1,cls:'salta',bi:{a:44,b:-88,cosa:''},bd:{a:-36,b:-70,cosa:cinta},cab:{gorro:'lazo',...fel}})}</g>`],
  ])})()},
 lluvia:{fondo:'lluvia',alt:'Aguacero en la plaza: un osezno de impermeable amarillo salta en un charco mientras los demás se cubren',svg:(()=>{const T={luz:'lluvia'},L=R.lluvia.q;
  const charco=(x,y,r)=>`<g>${el(x,y,r,r*.200,'#8a6a4e','opacity=".5"')}${el(x,y+.300,r*.940,r*.170,'#a9cdd6','opacity=".9"')}${li(`M${x-r*.500} ${y-.600}h${r*.420}M${x+r*.080} ${y+1.300}h${r*.300}`,'#ffffff',.900,'opacity=".8"')}</g>`;
  const onda=i=>{const x=24+((i*97)%560),y=246+((i*41)%58);return `<g transform="translate(${x} ${y})"><ellipse class="onda o${i%5}" rx="5" ry="1.300" fill="none" stroke="#eef8fb" stroke-width=".8"/></g>`};
  const gotas=(n,s,w,h)=>{let d='';for(let i=0;i<n;i++){const x=(i*173.300+s*31)%660,y=(i*67.700+s*13)%224;for(const q of [0,224])d+=`M${x.toFixed(0)} ${(y+q-136).toFixed(0)}l-${(h*.180).toFixed(1)} ${h}`}return `<path class="gotas g${s}" d="${d}" fill="none" stroke="#eef8fb" stroke-width="${w}" stroke-linecap="round"/>`};
  const salpica=`<g class="salpica" transform="translate(262 289)"><g class="salm">${[[-22,-9],[-15,-17],[-6,-12],[7,-13],[16,-18],[23,-8]].map(([x,y])=>pa(`M${x} ${y-3}q2.400 3.600 0 5.200-2.400-1.600 0-5.200z`,'#d9f1f6','stroke="#6fa3b0" stroke-width=".7"')).join('')}${li('M-20 0q-6-6-8-4M20 0q6-6 8-4','#d9f1f6',1.500)}</g></g>`;
  return `<rect y="88" width="600" height="224" fill="#2f4a63" opacity=".26"/>`+gotas(46,1,.700,9)+charco(262,290,34)+charco(436,268,24)+charco(118,296,26)+charco(560,292,22)+Array.from({length:15},(_,i)=>onda(i)).join('')+orden([
   [248,R.navidad.q.taza({...T,x:424,y:249,k:A*.840,f:-1,cls:'d2',frente:''})],
   [262,L.paraguas({...T,x:356,y:263,k:M,f:-1,cls:'d1'})],
   [284,L.hoja({...T,x:180,y:286,k:F,cls:'d2 curioso'})],[285,V.osezna({...T,x:214,y:290,k:F*.580,cls:'d1',...lib,bd:{a:-66,b:-40}})],
   [286,`<g class="pasa">${L.capote({...T,x:0,y:287,k:F,v:'perfil',f:-1,cls:'anda',bi:{a:4,b:4,det:true},bd:{a:-4,b:-4,det:true}})}</g>`],
   [289,L.charco({...T,x:262,y:290,k:F*.660,cls:'charquea',...lib,bi:aBi,bd:aBd})],
   [276,V.pescador({...T,x:516,y:277,k:F*.940,f:-1,cls:'d3',cab:{giro:-12,ojos:'feliz',boca:'risa'},bi:{a:58,b:-40,cosa:''},bd:{a:-58,b:-40,cosa:''}})],
  ])+salpica+gotas(26,2,1.100,14)})()},
};
const esc=(id,vb='0 88 600 224',cls='')=>{const e=escenas[id];return `<svg class="escena ${cls}" viewBox="${vb}" role="img" aria-label="${e.alt}"><image href="${uri('f-'+e.fondo)}" x="0" y="88" width="600" height="224" preserveAspectRatio="none"/>${e.svg}</svg>`};
const bloque=(id,extra='')=>`<div class="marco"><div class="lienzo" id="e-${id}">${esc(id)}<img class="hoy" src="${uri('h-'+escenas[id].fondo)}" width="1500" height="560" alt="La plaza de hoy en ese mismo día"></div><div class="mandos"><div class="par" role="group" aria-label="Comparar"><button type="button" data-ver="nuevo" aria-pressed="true">Propuesta</button><button type="button" data-ver="hoy" aria-pressed="false">Hoy</button></div>${extra}</div></div>`;
const nom={globero:['Vendedor de globos','Bigote, corbatín y chaleco a rayas'],panadera:['Panadera','Harina en la mejilla y pan caliente'],abuela:['Abuela','Rebozo con flecos, lentes y bastón'],pescador:['Pescador','Barba, peto de hule y su pescado'],maestra:['Maestra','Vestido bordado y el libro abierto'],musico:['Músico','Toca con los ojos cerrados'],cartero:['Cartero','Pecas, gorra y cartas que se asoman'],osezno:['Osezno','Mechón, un diente y su molinillo']};
const mov={panadera:'d1',abuela:'d2 curioso',pescador:'d3',globero:'d1',maestra:'d2',musico:'toca',cartero:'d3 curioso',osezno:'d1 salta'};
const kk=n=>n==='osezno'?.740:n==='abuela'?.900:1, vb=n=>n==='globero'?'-46 -190 130 206':n==='pescador'?'-50 -190 130 206':'-64 -190 130 206';
const ficha=n=>`<figure><svg viewBox="-74 -128 148 142" aria-hidden="true"><g class="ldia">${V[n]({cls:mov[n],k:kk(n)})}</g><g class="lnoche">${V[n]({cls:mov[n],k:kk(n),luz:'noche'})}</g></svg><figcaption><b>${nom[n][0]}</b>${nom[n][1]}</figcaption></figure>`;
const car=(o,cls)=>V.cartero({k:1,...lib,...o,cls,cab:o.cab||{}});
const gestos=[['Espera',car({},'d1')],['Camina',car({v:'perfil'},'anda')],['Saluda',car({bd:aBd,cab:{boca:'risa'}},'saluda')],['Curiosea',car({},'curioso')],['Mira arriba',car({cab:{giro:-14,boca:'oh'}},'d2')],['De espaldas',car({v:'espalda'},'d3')],['Baila',car({cab:{ojos:'feliz',boca:'risa'}},'baila')],['Celebra',car({cab:{ojos:'feliz',boca:'risa'},bi:aBi,bd:aBd},'salta')]]
 .map(([t,s])=>`<figure><svg viewBox="-52 -132 108 146" aria-hidden="true">${s}</svg><figcaption>${t}</figcaption></figure>`).join('');
const css=`:root{color-scheme:light dark;--fondo:light-dark(#f8f0e2,#070b15);--s2:light-dark(#fffaf1,#10172a);--txt:light-dark(#261b12,#f6eee0);--txt2:light-dark(#5a4a3c,#c3b8a6);--acento:light-dark(#9a4700,#ff9f45);--linea:light-dark(#dccdb4,#2a3552)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}*{box-sizing:border-box}
body{margin:0;background:var(--fondo);color:var(--txt);font:400 17px/1.550 "Bricolage Grotesque",system-ui,sans-serif}
main{max-width:1280px;margin:0 auto;padding:40px 20px 80px}h1,h2{font-family:Fraunces,Georgia,serif;font-weight:600;line-height:1.120;margin:0;text-wrap:balance}h1{font-size:clamp(34px,4.600vw,58px);letter-spacing:-.015em}h2{font-size:clamp(26px,3vw,38px)}
p{margin:0;max-width:66ch}.lead{margin:12px 0 24px;font-size:18px;color:var(--txt2)}h2+p{margin:10px 0 20px;color:var(--txt2)}section{padding-top:68px}figure{margin:0}img,svg{display:block}
.lienzo{position:relative;border-radius:16px;overflow:hidden}.escena{width:100%;height:auto}.hoy{position:absolute;inset:0;width:100%;height:100%;visibility:hidden}.verhoy .hoy{visibility:visible}
.mandos{display:flex;flex-wrap:wrap;gap:12px;margin-top:14px}button{min-height:48px;padding:0 20px;border-radius:99px;border:1px solid var(--linea);background:var(--s2);color:var(--txt);font:600 16px "Bricolage Grotesque",sans-serif;cursor:pointer}
.par{display:flex;padding:4px;border:1px solid var(--linea);border-radius:99px;background:var(--s2)}.par button{min-height:44px;border:0;background:none}.par button[aria-pressed=true]{background:var(--txt);color:var(--fondo)}
:focus-visible{outline:3px solid var(--acento);outline-offset:3px}
.reparto{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding-top:68px;border-radius:16px;overflow:hidden;background:#e3b680}.reparto figure{display:flex;flex-direction:column;padding:16px 12px 20px}.reparto svg{width:100%;height:auto;max-height:300px;overflow:visible}.reparto figcaption{margin-top:6px}
.reparto figcaption,.gestos figcaption{color:#3b2413;text-align:center;font-size:15px;line-height:1.400}.reparto b{display:block;font:600 20px/1.300 Fraunces,serif}.lnoche{display:none}.denoche{background:#4d4650}.denoche figcaption{color:#f6eee0}.denoche .lnoche{display:inline}.denoche .ldia{display:none}
.gestos{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 8px;padding:20px 12px;border-radius:16px;background:#e3b680}.gestos svg{width:100%;height:auto}
.real{display:grid;gap:24px}.real img,.real svg{width:520px;max-width:100%;height:auto;border-radius:10px}.real figcaption{margin-top:8px;font-size:15px;color:var(--txt2)}
.lista{margin:14px 0 0;padding-left:22px;max-width:60ch}.lista li+li{margin-top:8px}.dos{display:grid;gap:36px}
@media(min-width:820px){.reparto{padding-top:110px;grid-template-columns:repeat(4,minmax(0,1fr))}.reparto figure{padding:20px 20px 26px}.gestos{grid-template-columns:repeat(8,minmax(0,1fr))}.dos{grid-template-columns:1fr 1fr}}
@media(min-width:1120px){.real{grid-template-columns:repeat(2,520px)}}
${CSSOSO}
/* globos: 20 s */
.a0,.a1,.a2,.a3,.a4,.a5,.a6,.vuela{animation:20s linear infinite}.a0{animation-name:a0}.a1{animation-name:a1}.a2{animation-name:a2}.a3{animation-name:a3}.a4{animation-name:a4}.a5{animation-name:a5}.a6{animation-name:a6}.vuela{animation-name:vuela}
@keyframes a0{0%,5%{opacity:1}5.050%,100%{opacity:0}}@keyframes a1{0%,5%{opacity:0;transform:translateX(438px)}5.050%{opacity:1;transform:translateX(438px)}23%{opacity:1;transform:translateX(348px)}23.050%,100%{opacity:0;transform:translateX(348px)}}
@keyframes a2{0%,23%{opacity:0}23.050%,32%{opacity:1}32.050%,100%{opacity:0}}@keyframes a3{0%,32%{opacity:0}32.050%,43%{opacity:1}43.050%,100%{opacity:0}}@keyframes a4{0%,43%{opacity:0}43.050%,68%{opacity:1}68.050%,100%{opacity:0}}@keyframes a5{0%,68%{opacity:0}68.050%,80%{opacity:1}80.050%,100%{opacity:0}}
@keyframes a6{0%,80%{opacity:0;transform:translateX(348px)}80.050%{opacity:1;transform:translateX(348px)}98%,99.950%{opacity:1;transform:translateX(438px)}100%{opacity:0;transform:translateX(438px)}}
@keyframes vuela{0%,43%{opacity:0;transform:none}43.050%{opacity:1;transform:none;animation-timing-function:cubic-bezier(.3,0,.8,.7)}68%{opacity:1;transform:translateY(-190px)}68.050%,100%{opacity:0;transform:translateY(-190px)}}.vuelam{animation:mecev 1.900s ease-in-out infinite alternate}@keyframes mecev{from{transform:translateX(-5px)}to{transform:translateX(7px)}}
.mira .cabm{animation:mira 20s cubic-bezier(.4,0,.2,1) infinite}@keyframes mira{0%,43%{transform:none}48%,63%{transform:rotate(-17deg)}70%,100%{transform:none}}
.dando .bi .bzm{animation:dando 20s ease-in-out infinite}@keyframes dando{0%,26%{transform:none}30%,33%{transform:rotate(-66deg)}38%,64%{transform:none}67%,70%{transform:rotate(-66deg)}75%,100%{transform:none}}
/* cine */
.somb .sil{--l:#3a1c20!important}.haz{opacity:.16;animation:haz 1.300s steps(4) infinite alternate}@keyframes haz{from{opacity:.12}to{opacity:.2}}.cinta{animation:cinta 10s linear infinite}@keyframes cinta{to{transform:translateX(-256px)}}
.rie .cue{animation:rie 7s ease-in-out infinite}.rie.d1 .cue{animation-delay:-.110s}.rie.d2 .cue{animation-delay:-.230s}.rie.d3 .cue{animation-delay:-.340s}@keyframes rie{0%,64%,88%,100%{transform:none}66%,71%,76%,81%{transform:translateY(-3.500px) rotate(-1.500deg)}68.500%,73.500%,78.500%,84%{transform:translateY(0) rotate(1.500deg)}}
/* boda */
.papel{animation:papel 2.600s ease-in-out infinite alternate}@keyframes papel{from{transform:rotate(-7deg)}to{transform:rotate(8deg) scaleY(.94)}}
.petalo{animation:cae 7.500s linear infinite}@keyframes cae{0%{transform:translateY(-14px);opacity:0}8%,90%{opacity:1}100%{transform:translateY(134px);opacity:0}}.petm{animation:planea 2.200s ease-in-out infinite alternate}@keyframes planea{from{transform:translateX(-7px)}to{transform:translateX(9px)}}
.rx,.ry,.rg{animation:10s infinite}.rx{animation-name:rx;animation-timing-function:linear}.ry{animation-name:ry}.rg{animation-name:rg;transform-box:fill-box;transform-origin:center;animation-timing-function:linear}
@keyframes rx{0%,40%{transform:none}56%,92%{transform:translateX(126px)}92.050%,100%{transform:none}}@keyframes ry{0%,40%{transform:none;animation-timing-function:cubic-bezier(.15,.7,.5,1)}48%{transform:translateY(-62px);animation-timing-function:cubic-bezier(.5,0,.85,.3)}56%,92%{transform:translateY(-16px)}92.050%,100%{transform:none}}@keyframes rg{0%,40%{transform:none}56%,92%{transform:rotate(360deg)}92.050%,100%{transform:rotate(0)}}
.lanza .bi .bzm{animation:lanza 10s infinite}@keyframes lanza{0%,30%,60%,100%{transform:none}37%{transform:rotate(26deg)}42%,50%{transform:rotate(-70deg)}}
.junto .cabm{animation:junto 10s ease-in-out infinite}@keyframes junto{0%,8%,30%,66%,100%{transform:none}14%,24%{transform:rotate(9deg)}74%,90%{transform:rotate(9deg)}}.atrapa .cue{animation:atrapa 10s infinite}@keyframes atrapa{0%,48%,64%,72%,100%{transform:none}52%{transform:scale(1.060,.920)}56%{transform:translateY(-15px)}60%{transform:scale(1.050,.940)}68%{transform:translateY(-8px)}}
.mira3 .cabm{animation:mira3 10s ease-in-out infinite}@keyframes mira3{0%,42%,68%,100%{transform:none}48%,60%{transform:rotate(-9deg)}}.aplaude .bi .bzm{animation:palma .300s ease-in-out infinite alternate}.aplaude .bd .bzm{animation:palma .300s ease-in-out infinite alternate-reverse}@keyframes palma{from{transform:rotate(-7deg)}to{transform:rotate(8deg)}}
/* ropa */
.ropero{display:grid;gap:16px}.grupo{border-radius:16px;padding:22px 16px 24px;background:#e3b680;color:#3b2413}.g-navidad{background:#4d4650;color:#f6eee0}.g-lluvia{background:#c9ab88}h3{font:600 24px/1.200 Fraunces,Georgia,serif;margin:0}.grupo>p{font-size:16px;margin-top:4px}
.trajes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 10px;margin-top:8px}.trajes figure{display:flex;flex-direction:column}.trajes svg{width:100%;height:auto;max-height:270px;overflow:visible}.trajes figcaption{text-align:center;font-size:15px;line-height:1.400;margin-top:6px}.trajes figcaption{text-wrap:balance}.trajes figure:last-child:nth-child(odd){grid-column:1/-1;justify-self:center;width:50%}.trajes b{display:block;font:600 19px/1.300 Fraunces,serif}
@media(min-width:820px){.trajes figure:last-child:nth-child(odd){grid-column:auto;width:auto;justify-self:stretch}.grupo{padding:26px 24px 28px}.trajes{grid-template-columns:repeat(5,minmax(0,1fr))}.g-lluvia .trajes{grid-template-columns:repeat(4,minmax(0,1fr))}.g-septiembre .trajes{grid-template-columns:repeat(3,minmax(0,1fr))}}
.sil .halo,.sil .chispa,.sil .vapor{display:none}.chispa{animation:chispa .260s steps(2) infinite alternate}@keyframes chispa{from{transform:scale(.860) rotate(0)}to{transform:scale(1.120) rotate(22deg)}}.vapor{animation:vapor 2.600s ease-in-out infinite}@keyframes vapor{0%{opacity:0;transform:translateY(4px)}40%{opacity:1}100%{opacity:0;transform:translateY(-6px)}}
.gira2{animation:gira2 1.600s cubic-bezier(.5,0,.5,1) infinite}@keyframes gira2{to{transform:rotate(360deg)}}.tela{animation:tela 2.200s ease-in-out infinite alternate}@keyframes tela{from{transform:skewY(-3deg)}to{transform:skewY(3deg) scaleX(.970)}}
/* Nochebuena: 10 s */
.r0,.r1{animation:10s linear infinite}.r0{animation-name:r0}.r1{animation-name:r1}@keyframes r0{0%,38%{opacity:1}38.050%,99.900%{opacity:0}100%{opacity:1}}@keyframes r1{0%,38%{opacity:0}38.050%,99.900%{opacity:1}100%{opacity:0}}
.junto2 .cabm{animation:junto2 4.200s ease-in-out infinite alternate}@keyframes junto2{from{transform:rotate(3deg)}to{transform:rotate(10deg)}}
/* aguacero */
.gotas{animation:gotas .620s linear infinite;opacity:.55}.g1{animation-duration:.900s;opacity:.4}@keyframes gotas{to{transform:translate(-40px,224px)}}
.onda{animation:onda 1.500s ease-out infinite}.o1{animation-delay:-.300s}.o2{animation-delay:-.600s}.o3{animation-delay:-.900s}.o4{animation-delay:-1.200s}@keyframes onda{0%{transform:scale(.1);opacity:0}20%{opacity:.9}80%,100%{transform:scale(1.100);opacity:0}}
.charquea .cue{animation:charquea 1.800s infinite}@keyframes charquea{0%,46%,100%{transform:none;animation-timing-function:ease-in}10%{transform:scale(1.080,.880);animation-timing-function:cubic-bezier(.1,.6,.4,1)}24%{transform:translateY(-24px) scale(.960,1.050);animation-timing-function:cubic-bezier(.6,0,.9,.4)}37%{transform:scale(1.090,.880)}}
.salm{opacity:0;animation:salm 1.800s infinite}@keyframes salm{0%,35%{opacity:0;transform:scale(.4)}37%{opacity:1;transform:scale(.6);animation-timing-function:cubic-bezier(.1,.7,.4,1)}54%{opacity:.9;transform:scale(1.150)}66%,100%{opacity:0;transform:translateY(5px) scale(1.200)}}
.pasa{animation:pasa 17s linear infinite}@keyframes pasa{from{transform:translateX(650px)}to{transform:translateX(-50px)}}
.quieto *{animation-play-state:paused!important}`;
const js=`{const P=document.querySelectorAll('.pausa'),pon=q=>{document.body.classList.toggle('quieto',q);P.forEach(b=>b.textContent=q?'Mover':'Pausar')};P.forEach(b=>b.onclick=()=>pon(!document.body.classList.contains('quieto')));if(matchMedia('(prefers-reduced-motion:reduce)').matches)pon(true);
document.querySelectorAll('.par').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{g.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',o===b));const d=b.dataset;if(d.ver)g.closest('.marco').querySelector('.lienzo').classList.toggle('verhoy',d.ver==='hoy');if(d.luz)document.querySelector('.reparto').classList.toggle('denoche',d.luz==='noche')}));
const v=new IntersectionObserver(L=>L.forEach(e=>e.target.classList.toggle('quieto',!e.isIntersecting)));document.querySelectorAll('.lienzo,.reparto,.gestos,.real,.grupo').forEach(e=>v.observe(e))}`;
const traje={lluvia:{charco:['Osezno','Impermeable con orejas y botas rojas'],paraguas:['Panadera','Su paraguas de gajos'],hoja:['Maestra','Una hoja de huerta por paraguas'],capote:['Cartero','Capote largo sobre las cartas']},
 navidad:{gorro:['Músico','Gorro verde y suéter tejido'],taza:['Abuela','Bufanda y ponche caliente'],estrellita:['Osezna','Vestido rojo y su estrellita'],regalo:['Pescador','Poncho con flecos y un regalo'],reno:['Osezno','Diadema de reno y suéter']},
 disfraz:{angel:['Ángel','Alas, aureola y varita'],pastor:['Pastor','Manto, chaleco de lana y cayado'],indito:['Osezno','Sombrerito y bigote pintado'],indita:['Osezna','Trenzas, blusa bordada y flores'],metal:['Enmascarado','Capa verde y máscara de metal']},
 septiembre:{abanderada:['Maestra','Lleva la bandera'],tambor:['Cartero','El tambor de la banda'],baton:['Osezna','Abre el desfile con su bastón']}};
const mt={charco:'d1 salta',paraguas:'d2',hoja:'d3 curioso',capote:'d1 curioso',gorro:'toca',taza:'d2',estrellita:'d1 baila',regalo:'d3',reno:'d2 salta',angel:'d1',pastor:'d3 curioso',indito:'d2',indita:'d1 curioso',metal:'d3',abanderada:'d1',tambor:'d2 baila',baton:'d3 baila'};
const alto_={lluvia:154,navidad:122,disfraz:118,septiembre:160};
const chica=n=>/charco|estrellita|reno|angel|pastor|indit|metal|baton/.test(n)?.820:1;
const ropero=Object.entries(R).map(([g,{t,s,q}])=>`<div class="grupo g-${g}"><h3>${t}</h3><p>${s}</p><div class="trajes">${Object.entries(q).map(([n,f])=>`<figure><svg viewBox="-76 ${-alto_[g]} 164 ${alto_[g]+12}" aria-hidden="true">${f({k:chica(n),cls:mt[n],luz:g==='navidad'?'noche':g==='lluvia'?'lluvia':'dia'})}</svg><figcaption><b>${traje[g][n][0]}</b>${traje[g][n][1]}</figcaption></figure>`).join('')}</div></div>`).join('');
const pausa='<button class="pausa" type="button">Pausar</button>';
writeFileSync(process.argv[2]||'osos.html',`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Osos del valle</title>
<meta name="claude:search" content="Boceto animado del nuevo diseño de los osos del valle de la app Libro DCA, pensado para un monitor de 1920 por 1080. Muestra ocho vecinos con cara, ropa y oficio propios, de día y de noche, ocho gestos, diecisiete trajes para lluvia, Nochebuena, disfraces y el quince de septiembre, y cinco eventos con historia: globos, Nochebuena, aguacero, cine y boda. Cada evento se puede comparar con la plaza de hoy.">
<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600&family=Fraunces:opsz,wght@9..144,600&display=swap"><style>${css}</style></head><body>${DEFS}<main>
<h1>Los osos del valle, más pulidos</h1><p class="lead">Un osezno pide un globo, se le escapa y toda la plaza lo mira subir. Está montado sobre tu plaza a 1920×1080. Es un boceto; la app no ha cambiado.</p>
${bloque('globos',pausa)}
<section><h2>Cada vecino, con su cara y su oficio</h2><p>Cada uno tiene sus rasgos, su ropa y lo que lleva en las manos. De noche todos reciben la misma luz.</p><div class="reparto">${Object.keys(nom).map(ficha).join('')}</div><div class="mandos"><div class="par" role="group" aria-label="Luz"><button type="button" data-luz="dia" aria-pressed="true">De día</button><button type="button" data-luz="noche" aria-pressed="false">De noche</button></div></div></section>
<section><h2>Así de grandes en tu monitor</h2><p>El mismo trozo de plaza a tamaño real, en 1920×1080. Son dibujos vectoriales: si cambias a un monitor 2K o 4K, se ven igual de nítidos.</p><div class="real"><figure><svg viewBox="80 170 520 136" width="520" height="136" role="img" aria-label="Osos de hoy a tamaño real"><image href="${uri('h-dia')}" x="0" y="88" width="600" height="224" preserveAspectRatio="none"/></svg><figcaption>Hoy</figcaption></figure><figure>${esc('globos','80 170 520 136')}<figcaption>Propuesta</figcaption></figure></div></section>
<section><h2>Un mismo oso, ocho gestos</h2><p>Las orejas se mueven, parpadean y el cuerpo toma impulso antes de saltar. Al caminar, el bolso y la cabeza llegan un poco después.</p><div class="gestos">${gestos}</div></section>
<section><h2>Nochebuena en la plaza</h2><p>El pescador le da su regalo a la osezna y ella salta. Alrededor hay guitarra, estrellitas y abrazos.</p>${bloque('navidad',pausa)}</section>
<section><h2>El aguacero</h2><p>El osezno salta en el charco y salpica. Los demás se cubren como pueden, menos el pescador, que está feliz. El tono gris de la tarde también es propuesta.</p>${bloque('lluvia',pausa)}</section>
<section><h2>Su ropa para cada ocasión</h2><p>Son los mismos vecinos con otra ropa. Las fechas son las que tu pueblo ya celebra.</p><div class="ropero">${ropero}</div></section>
<section><h2>Noche de cine</h2><p>El pueblo ve la película de espaldas a ti y ríe a la vez. La luz de la sábana les dibuja el borde.</p>${bloque('cine',pausa)}</section>
<section><h2>La boda</h2><p>Arco de flores, papel picado y música. La novia lanza el ramo y la maestra salta a atraparlo.</p>${bloque('boda',pausa)}</section>
<section class="dos"><div><h2>Qué no cambia</h2><ul class="lista"><li>Los tres osos de la cumbre, que son los de tu familia.</li><li>«Tú» subiendo la montaña.</li><li>El pueblo, sus casas y sus fechas.</li></ul></div><div><h2>Qué falta por comprobar</h2><ul class="lista"><li>Que se muevan con fluidez dentro de la app, con toda la escena encendida.</li><li>Que en el iPhone se sigan leyendo bien, más pequeños.</li></ul></div></section>
</main><script>${js}</script></body></html>`);
