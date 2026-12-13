// El servidor es local y desechable. La respuesta antigua se entrega cuando
// la edición ya ha terminado. En la compra siguiente se corta solo la respuesta.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
const b=await chromium.launch(),s=await servidor('portafolio');
try {
  const {p,abrir,cerrar}=await pagina(b,s.url,{width:390,height:852,muestra:true,dia:'2026-12-12'});
  p.setDefaultTimeout(45000);
  try {
    await abrir();
    const compras=()=>p.evaluate(async()=> (await fetch('/api/compras')).json());
    const antes=await compras();
    await p.click('#pestanas [data-pestana=movimientos]');
    const id=await p.locator('#lista .fila[data-id]').first().getAttribute('data-id');
    const fila=p.locator('#lista .fila[data-id="'+id+'"]');
    await fila.click();await p.click('#cp-editar');
    await p.fill('#h-usd','25.13');
    let soltar,leido;
    const puerta=new Promise(r=>soltar=r),retenida=new Promise(r=>leido=r);
    await p.route('**/api/compras',async ruta=>{
      const response=await ruta.fetch();
      leido();await puerta;await ruta.fulfill({response});
    },{times:1});
    const recarga=p.evaluate(async()=>{
      const datos=await import(document.querySelector('link[href^="/datos.js"]').href);
      await datos.actualizarSuave({regreso:true});
    });
    await Promise.race([retenida,recarga.then(()=>assert.fail('Se esperaba una lectura en curso'))]);
    try{
      await p.click('#guardar');
      await p.waitForSelector('#hoja',{state:'hidden'});
      assert.equal((await compras()).find(c=>String(c.id)===id).monto,25.13);
    }finally{soltar()}
    await recarga;
    await fila.click();
    await p.waitForSelector('#d-comp[open]');
    assert.match(await p.innerText('#cp-datos'),/\$25\.13/);
    await p.click('#cp-cerrar');
    console.log('OK · La lectura antigua no deshace la corrección local');
    await p.click('#anotar');await p.fill('#h-sats','23456');await p.fill('#h-usd','19.12');
    const envios=[];
    await p.route('**/api/compras',async ruta=>{
      if(ruta.request().method()!=='POST')return ruta.continue();
      envios.push(ruta.request().headers()['idempotency-key']);
      if(envios.length===1){await ruta.fetch();return ruta.abort('connectionclosed')}
      await ruta.continue();
    });
    await p.click('#guardar');
    await p.waitForFunction(()=>document.querySelector('#hoja-error').textContent.includes('confirmación'));
    assert.equal(await p.inputValue('#h-sats'),'23,456');
    await p.click('#guardar');
    await p.waitForSelector('#hoja',{state:'hidden'});
    assert.ok(envios[0] && envios[1]===envios[0]);
    assert.equal((await compras()).length,antes.length+1);
    console.log('OK · Una sola compra al perder la confirmación y reintentar');
  }finally{await cerrar()}
}finally{await b.close();s.parar()}
