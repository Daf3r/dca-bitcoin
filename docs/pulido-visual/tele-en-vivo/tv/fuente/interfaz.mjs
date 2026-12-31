import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const {chromium}=await import(pathToFileURL(resolve('tests/node_modules/playwright/index.mjs')));
const {sinTarjeta,appSinTarjeta}=await import(pathToFileURL(resolve('tests/sin_tarjeta.mjs')));
const b=await chromium.launch({args:['--disable-gpu','--disable-accelerated-2d-canvas']});
const resultados=[];
try {
 for(const m of (process.env.MAPAS||'valle,reino,remiendo').split(',')){
   const ctx=await b.newContext({viewport:{width:1280,height:800},locale:'es-SV',timezoneId:'America/El_Salvador',reducedMotion:'reduce',offline:true});
   const p=await ctx.newPage();p.setDefaultTimeout(240000);
   await p.addInitScript(sinTarjeta);
   await p.addInitScript(appSinTarjeta);
   await p.addInitScript(()=>{
     window.cambios=0;
     const anterior=DOMTokenList.prototype.add;
     DOMTokenList.prototype.add=function(...nombres){
       if(nombres.includes('listo'))window.cambios++;
       return anterior.apply(this,nombres);
     }
   });
   const errores=[],externo=[];
   p.on('pageerror',e=>errores.push(e.message.slice(0,160)));
   p.on('console',e=>{if(e.type()==='error')errores.push(e.text().slice(0,100))});
   p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:'))externo.push(r.url().slice(0,100))});
   const archivo=resolve(dir,process.env.CARPETA||'prototipo',m+'.html');
   await p.goto(pathToFileURL(archivo).href);
   await p.waitForFunction(()=>window.cambios||document.querySelector('main span').textContent!=='Preparando la escena…');
   assert.deepEqual(errores,[]);
   const inicio=await p.evaluate(()=>{
     const cv=document.querySelector('canvas'), r=cv.getBoundingClientRect();
     return {title:document.title,cambios:window.cambios,escena:[cv.width,cv.height],tam:[r.width,r.height],cargaOculta:document.querySelector('main').hidden,estudio:Boolean(window.ensayo),fuente:document.fonts.check('740 55px Bricolage'),movimiento:matchMedia('(prefers-reduced-motion: reduce)').matches};
   });
   assert.equal(inicio.cambios,1);assert(inicio.movimiento&&inicio.fuente&&inicio.cargaOculta&&!inicio.estudio);
   assert.deepEqual(inicio.escena,[1920,1080]);assert.deepEqual(inicio.tam,[1280,720]);
   const marca=()=>p.evaluate(()=>window.cambios);
   await p.keyboard.press('ArrowRight');assert.equal(await marca(),2);
   await p.keyboard.press('ArrowLeft');assert.equal(await marca(),3);
   await p.keyboard.press('Space');await p.waitForFunction(()=>window.cambios>6);
   await p.keyboard.press('Space');const detenido=await marca();
   await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
   assert.equal(await marca(),detenido);
   await p.locator('canvas').click();await p.waitForFunction(n=>window.cambios>=n+2,detenido);
   await p.keyboard.press('r');await p.keyboard.press('k');
   await p.setViewportSize({width:390,height:844});
   const mov=await p.locator('canvas').boundingBox();
   assert(mov&&mov.width===390&&Math.abs(mov.height-390*9/16)<.02);
   assert.deepEqual(errores,[]);assert.deepEqual(externo,[]);
   const cuenta=await marca();
   resultados.push({m,inicio,mov,cuenta,errores,externo});console.log(m,cuenta,'ok');
   await ctx.close();
 }
 const p=await b.newPage({offline:true});
 await p.addInitScript(()=>{
  const origen=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(x,...args){return x==='webgl2'?null:origen.call(this,x,...args)};
 });
 await p.goto(pathToFileURL(resolve(dir,process.env.CARPETA||'prototipo','valle.html')).href);
 assert.match(await p.locator('main span').textContent(),/WebGL 2/);
 console.log('Sin WebGL 2, aviso de la captura visible');
 writeFileSync(resolve(dir,'taller/interfaz.json'),JSON.stringify(resultados,null,2));
}finally{await b.close()}
