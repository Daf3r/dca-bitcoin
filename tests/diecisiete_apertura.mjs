// 382 · Separar la silueta, el saldo y la hoja completa sin depender de la velocidad del equipo.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b=await chromium.launch(), s=await servidor('portafolio');
try {
  for (const [width,height,unidad,letra=''] of [
    [320,568,'sats'], [412,823,'sats'], [1440,900,'sats'],
    [390,844,'btc'], [320,640,'usd','muy-grande'], [844,390,'usd'],
  ]) {
    const {p,cerrar}=await pagina(b,s.url,{width,height,config:{unidad,letra},muestra:true,dia:'2026-12-12'});
    p.setDefaultTimeout(30000);
    let mostrar,terminar;
    const saldo=new Promise(fin=>{mostrar=fin;}), hoja=new Promise(fin=>{terminar=fin;});
    await p.route('**/saldo.js*',async ruta=>{await saldo;await ruta.continue();});
    await p.route('**/styles.css*',async ruta=>{await hoja;await ruta.continue();});
    const medir=()=>p.evaluate(()=>{
      const caja=id=>document.getElementById(id).getBoundingClientRect();
      const precio=caja('cotizacion'),cifra=caja('s-sats');
      const icono=document.querySelector('.cot-moneda').getBoundingClientRect();
      return {
        y:caja('s-valor').y,x:precio.x,unidad:document.getElementById('s-unidad').textContent,
        dentro:icono.left>=precio.left-1 && caja('precio').right<=precio.right+1 &&
          precio.right<=innerWidth+1 && cifra.right<=innerWidth+1,
      };
    });
    try {
      const cabecera=Promise.all(['yo','compras','precio'].map(nombre=>
        p.waitForResponse(r=>new URL(r.url()).pathname==='/api/'+nombre)));
      await p.goto(s.url+'/?motor=svg',{waitUntil:'commit'});
      await p.waitForSelector('.sk-grande');
      await cabecera;
      await p.evaluate(()=>document.fonts.ready);
      // 408 · El primer paisaje vive en el documento. No roba el gesto
      // del ojo ni deja una segunda ladera al llegar el valle completo.
      const fondo=p.locator('#montana > .albor');
      assert.deepEqual(await fondo.evaluateAll(nodos=>nodos.map(n=>[
        n.getAttribute('aria-hidden'),getComputedStyle(n).pointerEvents,
        n.querySelector('use')?.getBBox().height>0,n.clientWidth===n.parentElement.clientWidth,
      ])),[['true','none',true,true]]);
      const antes=await medir();
      assert.equal(antes.unidad,'','No adelantar sats si se ha elegido BTC o USD');
      assert.ok(antes.dentro,JSON.stringify({width,antes}));
      await p.locator('#s-saldo-v').evaluate(el=>el.focus());
      assert.equal(await p.locator('#s-saldo-v:focus').count(),0);
      mostrar();
      await p.waitForFunction(()=>performance.getEntriesByName('libro:saldo').length>0);
      const listo=await medir();
      assert.equal(listo.unidad,unidad==='sats'?'sats':unidad.toUpperCase());
      assert.ok(listo.dentro,JSON.stringify({width,listo}));
      if (unidad==='sats') {
        // Esta muestra tiene siete cifras. Usar el mismo alto evita un salto
        // de unos 26 a 38 px entre la silueta y el primer saldo.
        assert.ok(Math.abs(antes.y-listo.y)<2,JSON.stringify({width,antes,listo}));
        if (width>=400) assert.ok(Math.abs(antes.x-listo.x)<3,JSON.stringify({width,antes,listo}));
      }
      await p.locator('#s-saldo-v').focus();
      await p.keyboard.press('Enter');
      const despues=await p.textContent('#s-unidad');
      assert.notEqual(despues,listo.unidad);
      terminar();
      await p.waitForSelector('#m-yo');
      assert.equal(await fondo.count(),0);
      assert.equal(await p.textContent('#s-unidad'),despues);
      console.log(width,height,unidad,Math.round(antes.y),Math.round(listo.y),despues);
    } finally {
      mostrar(); terminar();
      await cerrar();
    }
  }
  // 386 · Una lectura cortada después de recibir las cabeceras es un
  // fallo de transporte. No debe vaciar las cartas ni envenenar un 304.
  const {p,abrir,cerrar}=await pagina(b,s.url,{width:320,height:640,muestra:true,efectos:'ninguno'});
  p.setDefaultTimeout(25000);
  let respuesta={status:200,contentType:'application/json',body:'[{"id":'};
  await p.route('**/api/capsulas',r=>r.fulfill(respuesta));
  await abrir();
  const cartas=()=>p.evaluate(async()=>{
    const {S}=await import(document.querySelector('link[href^="/estado.js"]').href);
    return S.capsulas?.map(c=>c.id) ?? null;
  });
  const actualizar=()=>p.evaluate(async()=>{
    const {actualizarSuave}=await import(document.querySelector('link[href^="/datos.js"]').href);
    await actualizarSuave({regreso:true});
  });
  assert.deepEqual(await cartas(),[]);
  respuesta={json:[{id:22,abierta:false,abre_fecha:'2030-01-01'}]};
  await actualizar();
  assert.deepEqual(await cartas(),[22]);
  for (respuesta of [{status:204},{body:'null'},{body:'{}'},{body:'['}]) {
    await actualizar();
    assert.deepEqual(await cartas(),[22]);
    assert.equal(await p.locator('#cap-lista [data-id="22"]').count(),1);
  }
  respuesta={json:[]};
  await actualizar();
  assert.deepEqual(await cartas(),[]);
  const marcas=[];
  await p.route(/\/api\/traslados\?corte$/,r=>{
    marcas.push(r.request().headers()['if-none-match']);
    if (marcas.length===1) return r.fulfill({json:[{id:8}],headers:{ETag:'"completa"'}});
    if (marcas.length===2) return r.fulfill({body:'null',headers:{ETag:'"erronea"'}});
    return r.fulfill({status:304});
  });
  const leer=()=>p.evaluate(async()=>{
    const {api}=await import(document.querySelector('link[href^="/estado.js"]').href);
    return api('/api/traslados?corte').catch(e=>e.status);
  });
  assert.deepEqual(await leer(),[{id:8}]);
  assert.equal(await leer(),0);
  assert.deepEqual(await leer(),[{id:8}]);
  assert.deepEqual(marcas,[undefined,'"completa"','"completa"']);
  await cerrar();
  console.log('386 · cartas interrumpidas y recuperación de la última lectura completa');
} finally {s.parar();await b.close();}
