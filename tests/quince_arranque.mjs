// Las solicitudes pueden solaparse. El montaje siempre usa la última
// geometría y el último ajuste de movimiento, aunque la red llegue tarde.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {servidor,pagina} from './segunda_base.mjs';

const s=await servidor('portafolio'),b=await chromium.launch();
try {
  const {p,cerrar}=await pagina(b,s.url,{muestra:true,width:430,height:873,dia:'2026-12-15',hora:15});
  const veces=new Map();
  p.on('request',r=>{
    const ruta=new URL(r.url()).pathname;
    veces.set(ruta,(veces.get(ruta)??0)+1);
  });
  let soltarLibro,soltarCalle;
  const libro=new Promise(ok=>{soltarLibro=ok;});
  const calle=new Promise(ok=>{soltarCalle=ok;});
  await p.route('**/app.js*',async r=>{await libro;await r.continue();});
  await p.route('**/calle-viva.js*',async r=>{await calle;await r.continue();});
  const vivo='#montana > canvas.v-paseantes',quieto='#montana .v-lamina';
  try{
    const [peticion]=await Promise.all([
      p.waitForRequest('**/calle-viva.js*'),
      p.waitForRequest('**/app.js*'),
      p.goto(s.url+'/?motor=svg',{waitUntil:'domcontentloaded'}),
    ]);
    assert.ok(new URL(peticion.url()).searchParams.get('v'));
    await p.waitForSelector('#m-yo');
    assert.equal(await p.locator(vivo).count(),0,'los vecinos en movimiento esperan a su módulo');
    assert.equal(await p.locator('#principal').evaluate(e=>e.inert),true,'el valle abre incluso antes que la navegación');
    assert.ok(await p.locator('#s-valor .sd-v b').count(),'la cubierta sigue visible');

    soltarLibro();
    await p.waitForFunction(()=>document.getElementById('sk-cards').hidden);
    await p.waitForSelector('#montana .v-pueblo .v-vecinos');
    assert.equal(await p.locator(vivo).count(),0,'el valle abre mientras llega el reparto');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForSelector(quieto);
    soltarCalle();
    // Esperar la misma petición que el libro. Otro import() directo
    // durante la descarga añadiría una petición en WebKit.
    await p.evaluate(async()=>{
      const {tallerCalle}=await import(document.querySelector('link[href^="/movimiento.js"]').href);
      await tallerCalle('calle-viva').pendiente;
    });
    assert.equal(await p.locator(vivo).count(),0,'el cambio de preferencia sigue vigente');
    assert.equal(await p.locator(quieto).count(),1);

    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.waitForSelector(vivo+'[data-escena]');
    assert.equal(await p.locator(vivo).count(),1);
    assert.equal(await p.locator(quieto).count(),0);
    for(const archivo of ['calle-viva','calle-quieta','familia-lente','ruta-lente','arte-recreo']){
      assert.equal(veces.get('/'+archivo+'.js'),1,archivo+' se pide una sola vez');
    }
    console.log('347 · El pueblo abre por partes. La calle respeta el último ajuste y reutiliza cada descarga.');
  }finally{
    soltarLibro();
    soltarCalle();
    await cerrar();
  }
}finally{await b.close();s.parar();}
