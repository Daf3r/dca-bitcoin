// Prueba: compila cada oso SVG a piezas (texturas) y mueve solo sus articulaciones.
const q=new URLSearchParams(location.search),gl=q.get('con')==='gl',W=1200,H=448,E=+(q.get('dpr')||1);
const D=await (await fetch('datos.json')).json(),taller=document.getElementById('taller');
taller.innerHTML=`<svg width="1200" height="448" viewBox="0 88 600 224" xmlns="http://www.w3.org/2000/svg">${D.svg}</svg>`;
const raiz=taller.firstChild,ART=['cue','cabm','bzm','pim','pieb','ojo','oi','od','ramo','gira','pez','bolsa','cola'],defs=document.querySelector('defs').outerHTML,t0=performance.now();
const esArt=n=>n.classList&&ART.find(c=>n.classList.contains(c)),cache=new Map();let area=0;
async function foto(nodos,lin,k){ // trozo quieto → mapa de bits a la escala justa
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');nodos.forEach(n=>g.append(n.cloneNode(true)));const lleva=lin?`class="sil" style="--l:${lin}"`:'';const clave=k+lleva+g.innerHTML;if(cache.has(clave))return cache.get(clave);
  const p=(async()=>{const caja=document.createElementNS('http://www.w3.org/2000/svg','g');caja.append(g);raiz.append(caja);const b=g.getBBox();caja.remove();if(!b.width&&!b.height)return null;
  const m=4,x=b.x-m,y=b.y-m,w=b.width+2*m,h=b.height+2*m,pw=Math.ceil(w*k),ph=Math.ceil(h*k),i=new Image();
  i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="${x} ${y} ${pw/k} ${ph/k}"><style>.sil *{fill:var(--l)!important;stroke:var(--l)!important;stroke-width:3.2;stroke-linejoin:round;opacity:1!important}.sil .m,.sil path[fill="none"]{fill:none!important;stroke-width:var(--w,3.2)}</style>${defs}<g ${lleva}>${g.innerHTML}</g></svg>`);await i.decode();
  const c=document.createElement('canvas');c.width=pw;c.height=ph;c.getContext('2d').drawImage(i,0,0);area+=pw*ph;return {c,x,y,w:pw/k,h:ph/k}})();cache.set(clave,p);return p}
const mat=n=>{const t=n.transform?.baseVal.consolidate();return t?t.matrix:new DOMMatrix()};
async function arbol(n,lin,k){ // conserva el orden de pintado
  const nodo={art:esArt(n),m:mat(n),h:[]};let quieto=[];const echar=async()=>{if(quieto.length){nodo.h.push({foto:await foto(quieto,lin,k)});quieto=[]}};
  const b=['ojo','oi','od'].includes(nodo.art)?n.getBBox():null;nodo.piv=b?[b.x+b.width*(nodo.art==='oi'?.7:nodo.art==='od'?.3:.5),b.y+b.height*(nodo.art==='ojo'?.6:.9)]:nodo.art==='pieb'?[0,14]:[0,0];
  for(const c of [...n.children]){if(esArt(c)||c.querySelector?.(ART.map(a=>'.'+a).join())){await echar();nodo.h.push(await arbol(c,lin,k))}else quieto.push(c)}await echar();return nodo}
const osos=await Promise.all([...raiz.querySelectorAll('.oso')].map(async(o,i)=>{const mo=mat(o),k=Math.abs(mo.d)*2*E,sil=o.querySelector('.sil'),cl=o.classList;
  return {i,m:mo,anda:cl.contains('anda'),salta:cl.contains('salta'),toca:cl.contains('toca'),som:await foto([o.querySelector('.som')],'',k),capas:[await arbol(sil.firstChild,sil.style.getPropertyValue('--l'),k),await arbol(o.querySelector('.osom').lastChild,'',k)]}}));
taller.remove();const listo=performance.now()-t0;
const sen=Math.sin,onda=(t,d,a,f=0)=>a*sen((t/d+f)*Math.PI*2);
function gesto(art,o,t,cuenta){const p=o.i*.37;let r=0,sx=1,sy=1,ty=0;
  if(art==='cue'){if(o.anda)ty=onda(t,.56,-2.5);else if(o.salta){const f=(t+p)%1.15/1.15;ty=f>.12&&f<.5?-17*sen((f-.12)/.38*Math.PI):0;sy=f<.12?1-f:1}else{sy=1+onda(t+p,3.6,.009);sx=2-sy}}
  else if(art==='cabm')r=o.anda?onda(t,1.12,3,.1):o.toca?onda(t,3.4,5):onda(t+p,6,5);else if(art==='bzm')r=o.anda?onda(t,1.12,21,cuenta%2?.5:0):onda(t+p,3.8,2);
  else if(art==='pim'&&o.anda)r=onda(t,1.12,27,cuenta%2?.5:0);else if(art==='pieb'&&o.anda)r=onda(t,1.12,15,cuenta%2?.5:0);
  else if(art==='ojo')sy=(t+p*3)%4.8<.12?.1:1;else if(art==='oi'||art==='od')r=(t+p*2)%7<.25?-12:0;else if(art==='ramo')r=onda(t,7.6,4.5);else if(art==='gira')r=t*128;else if(art==='pez')r=onda(t,4.8,7);
  return {r:r*Math.PI/180,sx,sy,ty}}
let pinta,sprites=0;
if(!gl){const c=document.createElement('canvas');c.width=W*E;c.height=H*E;c.style.cssText=`width:${W}px;height:${H}px`;document.body.append(c);const x=c.getContext('2d');x.imageSmoothingQuality='low';
  const ir=(n,o,t,z)=>{x.save();x.transform(n.m.a,n.m.b,n.m.c,n.m.d,n.m.e,n.m.f);if(n.art){if(n.art==='bzm'||n.art==='pim')z.n++;const g=gesto(n.art,o,t,z.n);x.translate(n.piv[0],n.piv[1]+g.ty);if(g.r)x.rotate(g.r);if(g.sx!==1||g.sy!==1)x.scale(g.sx,g.sy);x.translate(-n.piv[0],-n.piv[1])}for(const h of n.h){if(h.foto!==undefined){if(h.foto){sprites++;x.drawImage(h.foto.c,h.foto.x,h.foto.y,h.foto.w,h.foto.h)}}else ir(h,o,t,z)}x.restore()};
  pinta=t=>{sprites=0;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(2*E,0,0,2*E,0,-176*E);for(const o of osos){x.save();x.transform(o.m.a,o.m.b,o.m.c,o.m.d,o.m.e,o.m.f);x.drawImage(o.som.c,o.som.x,o.som.y,o.som.w,o.som.h);for(const n of o.capas)ir(n,o,t,{n:0});x.restore()}}}
else{const P=await import('./pixi-valle.js');window.P=Object.keys(P);const c=document.createElement('canvas');document.body.append(c);const r=new P.WebGLRenderer();await r.init({canvas:c,width:W,height:H,resolution:E,autoDensity:true,backgroundAlpha:0,antialias:false});
  const mov=[],R=new P.Container();R.scale.set(2);R.y=-176;const tex=new Map(),sp=f=>{if(!tex.has(f))tex.set(f,P.Texture.from(f.c));const s=new P.Sprite(tex.get(f));s.x=f.x;s.y=f.y;s.width=f.w;s.height=f.h;sprites++;return s},pon=(c,m)=>{const M=new (c.localTransform.constructor)(m.a,m.b,m.c,m.d,m.e,m.f);c.setFromMatrix(M)};
  const ir=(n,o,z)=>{const c=new P.Container();pon(c,n.m);let d=c;if(n.art){if(n.art==='bzm'||n.art==='pim')z.n++;d=new P.Container();d.pivot.set(...n.piv);d.position.set(...n.piv);c.addChild(d);mov.push([d,n,o,z.n])}for(const h of n.h)if(h.foto!==undefined){if(h.foto)d.addChild(sp(h.foto))}else d.addChild(ir(h,o,z));return c};
  for(const o of osos){const c=new P.Container();pon(c,o.m);c.addChild(sp(o.som));for(const n of o.capas)c.addChild(ir(n,o,{n:0}));R.addChild(c)}
  pinta=t=>{for(const [d,n,o,z] of mov){const g=gesto(n.art,o,t,z);d.rotation=g.r;d.scale.set(g.sx,g.sy);d.y=n.piv[1]+g.ty}r.render(R)}}
let gasto=0,n=0;const bucle=()=>{const a=performance.now();pinta(a/1000);gasto+=performance.now()-a;n++;requestAnimationFrame(bucle)};bucle();
window.medida=()=>({ms:+(gasto/n).toFixed(2),sprites,compilar:Math.round(listo),MB:+(area*4/1048576).toFixed(1)});
