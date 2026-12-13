// 226 · El retiro y el gasto se guardan juntos incluso si se corta la primera respuesta.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('autores');
try{
  const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width:390,height:844,muestra:true,dia:'2026-12-12',tema:'oscuro'});
  p.setDefaultTimeout(45000);
  try{
    await abrir();
    const datos=()=>p.evaluate(async()=>Promise.all(['/api/compras','/api/traslados'].map(async r=>(await fetch(r)).json())));
    const [compras,traslados]=await datos();
    const envios=[];
    p.on('request',r=>{
      if(r.method()==='POST'&&/\/api\/(compras|traslados)$/.test(r.url()))envios.push([r.url(),r.headers()['idempotency-key'],r.postDataJSON()]);
    });
    await p.click('#anotar');
    await p.click('#h-tipo [data-tipo=traslado]');
    await p.click('#h-sentido [data-sentido="a_exchange"]');
    assert.doesNotMatch(await p.innerText('#h-av-t'),/comisión/);
    await p.click('#h-sentido [data-sentido="a_wallet"]');
    assert.match(await p.innerText('#h-av-t'),/comisión/);
    await p.fill('#h-sats','3000');
    await p.click('#h-avanzado summary');
    await p.fill('#h-comision','321');
    await p.route('**/api/traslados',async r=>{
      if(r.request().method()!=='POST')return r.continue();
      await r.fetch();
      return r.abort('connectionclosed');
    });
    await p.click('#guardar');
    await p.waitForSelector('#h-consultar:visible');
    await p.unroute('**/api/traslados');
    const [c,t]=await datos();
    assert.equal(t.length,traslados.length+1);
    assert.equal(c.length,compras.length+1,'Una única respuesta perdida debe conservar el gasto');
    assert.equal(envios.length,1);
    const gasto=c.find(x=>!compras.some(a=>a.id===x.id));
    assert.deepEqual([gasto.tipo,gasto.sats,gasto.nota,gasto.destino],['venta',321,'Comisión de retiro','exchange']);
    const retiro=t.find(x=>!traslados.some(a=>a.id===x.id));
    assert.equal(retiro.sats,3000);
    assert.equal(retiro.comision_id,null,'El retiro conserva la contabilidad histórica de un gasto independiente');
    // El precio en vivo no debe modificar el reintento.
    await p.evaluate(async()=>{
      const {S}=await import(document.querySelector('link[href*="/estado.js"]').href);
      S.precio+=12000;
    });
    await p.click('#guardar');
    await p.waitForSelector('#hoja',{state:'hidden'});
    assert.equal(envios.length,2);
    assert.deepEqual(envios[0],envios[1]);
    assert.deepEqual(await datos(),[c,t]);
    await p.click('#anotar');
    await p.click('#h-tipo [data-tipo=traslado]');
    await p.click('#h-avanzado summary');
    await p.fill('#h-comision','100');
    await p.fill('#h-sats','1');
    const disponible=await p.evaluate(async()=>{
      const {R,S}=await import(document.querySelector('link[href*="/estado.js"]').href);
      const {ubicacionSats,trasladosEfectivos}=await import(document.querySelector('link[href*="/lib.js"]').href);
      return ubicacionSats(trasladosEfectivos(S.traslados,S.compras),R.sats,S.wallets).exchange;
    });
    await p.fill('#h-sats',String(disponible-99));
    assert.ok(await p.isDisabled('#guardar'));
    assert.match(await p.innerText('#hc-uno'),/comisión/);
    await p.fill('#h-sats',String(disponible-100));
    assert.ok(await p.isEnabled('#guardar'));
    assert.match(await p.innerText('#hc-uno'),/0 en Quantfury/);
    await p.fill('#h-sats','12000');
    await p.locator('#hc-uno').scrollIntoViewIfNeeded();
    await foto('retiro-con-gasto');
    assert.equal(envios.length,2);
    // Otro retiro no lleva el mismo importe. Tras perder la respuesta se
    // anula el gasto desde otra sesión del libro y se comprueba el recibo.
    await p.route('**/api/traslados',async r=>{
      if(r.request().method()!=='POST')return r.continue();
      const recibo=await r.fetch();
      const {gasto}=await recibo.json();
      await p.evaluate(async id=>(await fetch('/api/compras/'+id,{method:'DELETE',headers:{'X-Libro':'1'}})).status,gasto.id);
      return r.abort('connectionclosed');
    });
    await p.click('#guardar');
    await p.waitForSelector('#h-consultar:visible');
    await p.click('#h-consultar');
    await p.waitForSelector('#h-incierto[data-estado=parcial]');
    assert.ok(await p.isDisabled('#guardar'));
    assert.match(await p.innerText('#h-alerta-envio'),/comisión/);
    assert.equal(envios.length,3);
    const [c2,t2]=await datos();
    assert.equal(t2.length,t.length+1);
    assert.equal(c2.length,c.length);
    await foto('retiro-parcial');
    console.log('OK · Retiro y gasto juntos tras corte, precio en vivo distinto y límite de saldo con comisión.');
  }finally{await cerrar()}
}finally{s.parar();await b.close()}
