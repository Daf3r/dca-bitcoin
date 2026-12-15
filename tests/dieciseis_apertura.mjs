// 356 · La portada del valle puede llegar antes que las secciones interiores.
// Retener un módulo ajeno al paisaje permite medir el orden sin depender del reloj.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for (const caso of ['completa','giro','sin firmas','privacidad']) {
    const lector=caso==='giro';
    const config=lector?{rol:'admin'}:caso==='completa'?{incursion:1}:{};
    const {p,cerrar}=await pagina(b,s.url,{width:430,height:873,dia:'2026-12-15',hora:15,muestra:true,lector,config});
    // El primer dibujo debe entrar ya compuesto en la montaña. drawImage
    // sobre un lienzo conectado provocaba una medición de todo el paisaje.
    if(caso==='completa')await p.addInitScript(()=>{
      const pintar=CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage=function(...args){
        const resultado=pintar.apply(this,args);
        if(this.canvas.classList.contains('v-paseantes')){
          window.primerPaseo={lienzo:this.canvas,conectado:this.canvas.isConnected};
          CanvasRenderingContext2D.prototype.drawImage=pintar;
        }
        return resultado;
      };
    });
    if(lector)await p.emulateMedia({reducedMotion:'reduce'});
    if(caso==='sin firmas')await p.route('**/api/firmas',r=>r.fulfill({status:503,json:{error:'Firmas no disponibles'}}));
    const peticiones=new Map();
    p.on('request',r=>{
      const ruta=new URL(r.url()).pathname;
      peticiones.set(ruta,(peticiones.get(ruta)??0)+1);
    });
    let soltar;
    const galeria=new Promise(ok=>{soltar=ok;});
    await p.route('**/arte-historia.js*',async r=>{await galeria;await r.continue();});
    try {
      const app=p.waitForRequest('**/app.js*');
      await p.goto(s.url+(caso==='privacidad'?'/#discreto':'/'),{waitUntil:'domcontentloaded'});
      await app;
      if(caso==='sin firmas'||caso==='privacidad'){
        assert.equal(await p.locator('#m-yo').count(),0);
        if(caso==='privacidad'){
          assert.equal(await p.locator('html[data-discreto]').count(),1);
          assert.equal(peticiones.has('/api/firmas'),false);
        }
        soltar();
        await p.waitForFunction(()=>document.querySelector('#sk-cards').hidden);
        await p.waitForSelector('#m-yo',{state:'attached'});
        assert.equal(peticiones.get('/api/firmas'),1);
        assert.equal(await p.locator('#m-parada').evaluate(e=>e.inert),false);
        continue;
      }
      await p.waitForFunction(()=>performance.getEntriesByName('libro:saldo').length);
      await p.waitForSelector('#montana #m-yo');
      if(lector){
        await p.waitForSelector('#montana .v-lamina');
        assert.equal(await p.locator('html[data-lector]:not([data-boton])').count(),1);
        const antes=await p.locator('#m-yo').elementHandle();
        await p.setViewportSize({width:844,height:390});
        soltar();
        await p.waitForFunction(()=>document.getElementById('sk-cards').hidden);
        await p.waitForFunction(()=>document.querySelector('#montana > svg')?.viewBox.baseVal.width===document.getElementById('montana').clientWidth);
        assert.equal(await antes.evaluate(e=>e.isConnected),false,'se descarta la vista vertical');
        assert.equal(await p.locator('#m-yo').count(),1);
        assert.equal(await p.locator('#montana > canvas.v-paseantes').count(),0);
        assert.equal(await p.locator('#m-parada').evaluate(e=>e.inert),false);
        continue;
      }
      await p.waitForSelector('#montana > canvas.v-paseantes[data-escena]');
      const guia=await p.locator('#m-yo').elementHandle();
      const calle=await p.locator('#montana > canvas.v-paseantes').elementHandle();
      assert.ok(await calle.evaluate(l=>window.primerPaseo?.lienzo===l && !window.primerPaseo.conectado
        && !!(l.compareDocumentPosition(l.parentElement.querySelector('svg.frente')) & Node.DOCUMENT_POSITION_FOLLOWING)),
      'el lienzo se coloca ya pintado detrás del sendero');
      assert.equal(await p.locator('#principal').evaluate(e=>e.inert),true,'los interiores siguen cargando');
      assert.equal(await p.locator('#esc-datos').evaluate(e=>e.inert),true);
      assert.equal(await p.locator('#m-parada').evaluate(e=>e.inert),true);
      soltar();
      await p.waitForFunction(()=>document.getElementById('sk-cards').hidden);
      await p.waitForFunction(()=>!document.querySelector('#principal').inert);
      await p.evaluate(()=>document.fonts.ready);
      assert.equal(await guia.evaluate(e=>e.isConnected),true,'el escalador se conserva al llegar el resto del libro');
      assert.equal(await calle.evaluate(e=>e.isConnected),true,'la plaza se monta una vez');
      assert.equal(await p.locator('#m-parada').evaluate(e=>e.inert),false,'la meta se puede abrir');
      assert.equal(await p.locator('#m-yo').count(),1);
      // Historia se conecta después del primer relieve. Recupera su plano
      // sin otro cambio de tamaño, incluso con la preferencia ya guardada.
      assert.equal(await p.locator('#montana[data-incursion] .in-castillo').count(),1);
      assert.equal(await p.locator('#montana .in-orillas').count(),1);
      for(const nombre of ['compras','yo','precio','mensajes','firmas','fiesta','cumples']){
        assert.equal(peticiones.get('/api/'+nombre),1,nombre+' se consulta solo una vez');
      }
      for(const nombre of ['montana','valle-inicial','calle-viva','arte-historia']){
        assert.equal(peticiones.get('/'+nombre+'.js'),1,nombre+' se descarga solo una vez');
      }
      await p.click('#pestanas [data-pestana="historia"]');
      await p.click('#dh-vistas [data-vh="torre"]');
      await p.waitForSelector('#dh-lienzo .h-torre');
    } finally {soltar();await cerrar();}
  }
  console.log('356 · El paisaje y la calle se ven antes de Historia. Una sola descarga, también con giro, privacidad o sin firmas.');
} finally {await b.close();s.parar();}
