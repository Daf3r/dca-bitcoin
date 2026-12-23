// 374 · Entrar y salir del paisaje nunca equivale a mostrar el libro.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { tocarAjuste } from './cuenta.mjs';

const srv=await servidor('anio'), b=await chromium.launch();
try {
  const {p,abrir,cerrar}=await pagina(b,srv.url,{width:1366,height:768,tema:'oscuro',hora:'14',efectos:'ninguno'});
  p.setDefaultTimeout(30000);
  await p.addInitScript(()=>{
    // Medir exclusivamente las señales que llegan a la salida de este
    // documento. El analizador no modifica las conexiones ni usa micrófono.
    const conectar=AudioNode.prototype.connect;
    window.canales=[];
    AudioNode.prototype.connect=function(destino,...args) {
      if (destino===this.context.destination) {
        const medidor=this.context.createAnalyser();
        conectar.call(this,medidor);
        window.canales.push(medidor);
      }
      return conectar.call(this,destino,...args);
    };
    window.destellos=0;
    window.expuestos=0;
    const vigilar=()=>{
      if (location.hash==='#discreto' || location.pathname==='/ambiente') {
        const cifra=document.getElementById('s-sats');
        const visible=cifra?.checkVisibility?.({visibilityProperty:true});
        const titulo=/sats|\$| BTC/.test(document.title);
        if (visible || titulo) window.destellos++;
        if ((visible && /\d/.test(cifra.textContent)) || titulo) window.expuestos++;
      }
      requestAnimationFrame(vigilar);
    };
    requestAnimationFrame(vigilar);
  });
  async function comprobarCubierta(){
    await p.waitForSelector('#d-privado[open] #pr-abrir');
    assert.equal(await p.evaluate(()=>location.hash),'#discreto');
    assert.equal(await p.title(),'Libro DCA');
    for (const id of ['s-sats','tv-ultimo','cuenta-btn','cotizacion']) assert.ok(await p.isHidden('#'+id),id);
    assert.equal(await p.evaluate(()=>window.destellos),0);
  }
  async function soloPaisaje(doc) {
    await doc.waitForSelector('#am-juegos button');
    assert.equal(await doc.locator('#s-sats,#tv-ultimo,#cuenta-btn,#m-etiquetas > *,[data-cuenta]').count(),0);
    assert.doesNotMatch(await doc.locator('body').innerText(),/sats| BTC|\$/);
    assert.deepEqual(await doc.evaluate(()=>performance.getEntriesByType('resource').filter(r=>new URL(r.name).pathname.startsWith('/api/')).map(r=>r.name)),[]);
  }
  await abrir();
  await p.click('#s-ocultar');
  await comprobarCubierta();
  await p.click('#pr-ambiente');
  await soloPaisaje(p);
  assert.equal(await p.evaluate(()=>window.canales.length),0);
  await p.click('#am-sonido');
  await p.waitForFunction(()=>window.canales.some(m=>{
    const onda=new Float32Array(m.fftSize);
    m.getFloatTimeDomainData(onda);
    return onda.some(v=>Math.abs(v)>.0001);
  }));
  await p.click('#am-sonido');
  await p.waitForFunction(()=>window.canales.every(m=>m.context.state==='closed'));
  assert.equal(await p.getAttribute('#am-sonido','aria-pressed'),'false');
  await p.click('#am-salir');
  await p.waitForURL('**/#discreto');
  await comprobarCubierta();
  await p.reload();
  await comprobarCubierta();
  await p.keyboard.press('Escape');
  await comprobarCubierta();
  await p.click('#pr-abrir');
  await p.waitForSelector('#s-sats');
  await p.click('#cuenta-btn');
  await tocarAjuste(p, '#dc-tv');
  await p.waitForFunction(()=>!!document.fullscreenElement && document.documentElement.hasAttribute('data-tv'));
  assert.ok(await p.isVisible('#s-sats'));
  assert.match(await p.getAttribute('#tv-salir','aria-label'),/pantalla completa/);
  await p.keyboard.press('Tab');
  // El mando puede cancelar una carga detenida sin salir de pantalla completa.
  let liberar;
  const seguir=new Promise(fin=>{liberar=fin;});
  await p.route('**/ambiente/tv',async ruta=>{await seguir; await ruta.abort();},{times:1});
  await Promise.all([p.waitForRequest('**/ambiente/tv'),p.click('#tv-visitas')]);
  await p.waitForSelector('#pr-cancelar');
  assert.ok(await p.isHidden('#s-sats'));
  await p.keyboard.press('Enter');
  liberar();
  await comprobarCubierta();
  assert.ok(await p.evaluate(()=>!!document.fullscreenElement));
  await p.evaluate(()=>{location.hash='#tv';});
  await p.waitForFunction(()=>location.hash==='#discreto');
  await comprobarCubierta();
  await p.click('#pr-ambiente');
  const marco=await p.waitForSelector('#pr-paisaje');
  const doc=await marco.contentFrame();
  await soloPaisaje(doc);
  assert.ok(await p.evaluate(()=>!!document.fullscreenElement));
  assert.equal(await p.title(),'Libro DCA');
  assert.ok(await p.isHidden('#s-sats'));
  assert.ok(await p.isHidden('#pr-abrir'));
  assert.equal(await doc.getAttribute('#am-pantalla','aria-pressed'),'true');
  await doc.click('#am-luz');
  assert.match(await doc.innerText('#am-franja'),/Alba/);
  await doc.click('#am-salir');
  await comprobarCubierta();
  assert.ok(await p.evaluate(()=>!!document.fullscreenElement));
  assert.equal(await p.locator('#pr-paisaje').count(),0);
  await p.click('#pr-ambiente');
  const ambiente=await (await p.waitForSelector('#pr-paisaje')).contentFrame();
  await soloPaisaje(ambiente);
  await p.evaluate(()=>document.exitFullscreen());
  await ambiente.waitForSelector('#am-pantalla[aria-pressed="false"]');
  await ambiente.click('#am-salir');
  await comprobarCubierta();
  await p.click('#pr-abrir');
  await p.waitForSelector('#s-sats');
  await p.click('#cuenta-btn');
  await tocarAjuste(p, '#dc-tv');
  await p.waitForFunction(()=>!!document.fullscreenElement);
  await p.click('#tv-album');
  await p.waitForSelector('#tv-mando');
  await p.evaluate(()=>document.exitFullscreen());
  await p.waitForSelector('#tv-salir[aria-label="Salir de TV"]',{state:'attached'});
  await p.keyboard.press('v');
  await p.waitForSelector('#tv-marco',{state:'hidden'});
  assert.equal(await p.evaluate(()=>document.activeElement.id),'tv-album');
  assert.equal(await p.evaluate(()=>location.hash),'#tv');
  await p.click('#tv-visitas');
  await soloPaisaje(p);
  await p.keyboard.press('Escape');
  await comprobarCubierta();
  // 388 · Al recargar sin tema.js puede pintarse la silueta inicial.
  // Ni las cifras ni el rótulo de la pestaña deben quedar al descubierto.
  let sinTema=false;
  await p.route('**/tema.js*', ruta=>{ sinTema=true; return ruta.abort(); });
  await p.reload();
  await p.waitForFunction(()=>document.getElementById('sk-cards')?.hidden && /\d/.test(document.getElementById('s-sats')?.textContent));
  assert.ok(sinTema);
  assert.ok(await p.isVisible('#d-privado[open] #pr-abrir'));
  for (const id of ['s-sats','tv-ultimo','cuenta-btn','cotizacion']) assert.ok(await p.isHidden('#'+id),id);
  assert.equal(await p.title(),'Libro DCA');
  assert.equal(await p.evaluate(()=>window.expuestos),0);
  await p.click('#pr-abrir');
  await p.waitForSelector('#s-sats');
  assert.notEqual(await p.evaluate(()=>location.hash),'#discreto');
  // Desde TV, cambiar solo el fragmento de la dirección conserva el documento.
  await p.evaluate(()=>{ location.hash='#tv'; });
  await p.waitForFunction(()=>document.documentElement.hasAttribute('data-tv'));
  await p.evaluate(()=>{ location.hash='#discreto'; });
  await p.waitForSelector('#d-privado[open] #pr-abrir');
  assert.ok(await p.evaluate(()=>!document.documentElement.hasAttribute('data-tv')));
  assert.ok(await p.isHidden('#s-sats'));
  assert.equal(await p.title(),'Libro DCA');
  await cerrar();
  console.log('374 y 388 · Importes cubiertos antes de pintar, al salir, tras recargar y con pantalla completa real de Chromium.');
} finally { srv.parar(); await b.close(); }
