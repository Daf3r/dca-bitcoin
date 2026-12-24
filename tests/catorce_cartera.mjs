import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(), dia='2026-12-14';
const s=await servidor('mil');
try {
  const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width:390,dia,tema:'oscuro'});
  await p.clock.setFixedTime(new Date(dia+'T18:00:00Z'));
  await abrir();
  await p.click('#pestanas [data-pestana=movimientos]');
  await p.locator('#ubicacion .ub-ver').first().click();
  await p.waitForSelector('#dw-conteo');
  const writes=[];
  p.on('request',r=>{if(r.method()!=='GET') writes.push(r.url().slice(-22));});
  const input=p.locator('#dw-conteo');
  await input.fill('4,500,000');
  assert.match(await p.innerText('#dw-resta'),/Coincide/);
  await input.fill('4500001');
  assert.match(await p.innerText('#dw-resta'),/\+1 sat\b/);
  await input.fill('1');
  assert.match(await p.innerText('#dw-resta'),/−4,499,999 sats/);
  await foto('290-cuadre');
  await input.fill('3.2');
  assert.equal(await input.getAttribute('aria-invalid'),'true');
  assert.equal(writes.length,0);
  await p.click('#dw-cerrar');
  await p.waitForFunction(()=>!document.querySelector('#dw-conteo').value);
  await p.click('#pestanas [data-pestana="graficos"]');
  await p.click('#ob-abrir');
  await p.click('#ob-menu [data-ob="actividad"]');
  await p.click('#ob-antes');
  await p.click('#ob-antes');
  const t=p.locator('#ob-dias [data-traslado]').first();
  assert.match(await t.getAttribute('aria-label'),/retiro/i);
  await t.click();
  assert.match(await p.innerText('#ob-dia'),/1,500,000/);
  await cerrar();
  console.log('290 y 291 · Cuadrar una wallet a mano, seguir un retiro en el calendario');
  // La compra existe en la wallet aunque falle la lectura de traslados.
  // No debe bastar para confirmar una cantidad con el libro a medias.
  const parcial=await pagina(b,s.url,{width:390,dia,lector:true,efectos:'ninguno'});
  const q=parcial.p;
  q.setDefaultTimeout(30000);
  await q.clock.setFixedTime(new Date(dia+'T18:00:00Z'));
  let retiro=null;
  await q.route('**/api/compras',async ruta=>{
    const lista=await (await ruta.fetch()).json();
    const modelo=lista.find(x=>x.tipo==='compra'&&!x.anulada_ts);
    await ruta.fulfill({json:[{...modelo,fecha:'2026-12-01',sats:10000,monto:5,precio:50000,destino:'billetera',wallet_id:null}]});
  });
  await q.route('**/api/traslados',r=>retiro==null?r.fulfill({status:503,json:{error:'Sin datos de prueba'}}):
    r.fulfill({json:retiro?[{id:971,sentido:'a_exchange',fecha:'2026-12-03',sats:retiro,wallet_id:null}]:[]}));
  const volver=async()=>{
    const lectura=q.waitForResponse('**/api/traslados');
    await q.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
    await lectura;
  };
  try{
    await parcial.abrir();
    await q.locator('#bm-abrir').press('Enter');
    await q.waitForSelector('#bm-cuentas .bm-incompleto');
    assert.equal(await q.textContent('#bm-concepto'),'Cambio sin desglose');
    assert.equal(await q.locator('#bm-cuentas .bm-extremos span').count(),2);
    assert.ok(await q.locator('#ubicacion .ub-ver').first().isHidden(),'no confirmar un saldo si faltan los traslados');
    await q.waitForSelector('#ub-incompleta:not([hidden])',{state:'attached'}); // (502) vive en Movimientos
    await q.locator('#bm-calendario').press('Enter');
    await q.click('#ob-menu [data-ob="informe"]');
    await q.waitForSelector('#ob-cuentas .bm-incompleto');
    assert.equal(await q.locator('#ob-cuentas .bm-eje').count(),0);
    assert.equal(await q.locator('#ob-cuentas .bm-extremos span').count(),2);
    retiro=0; // La respuesta completa puede estar vacía.
    await volver();
    await q.waitForSelector('#ob-cuentas dl');
    assert.equal(await q.locator('#ob-cuentas .bm-incompleto').count(),0);
    await q.click('#ob-cerrar');
    await q.waitForSelector('#bm-cuentas dl');
    assert.equal(await q.textContent('#bm-concepto'),'Cambio de valor');
    assert.equal(await q.locator('#bm-cuentas dd').count(),4);
    assert.equal(await q.locator('#bm-cuentas .bm-incompleto').count(),0);
    assert.ok(await q.locator('#ub-incompleta').isHidden());
    await q.click('#pestanas [data-pestana=movimientos]');
    await q.locator('#ubicacion .ub-ver').first().click();
    const conteo=q.locator('#dw-conteo');
    await conteo.fill('10000');
    assert.match(await q.innerText('#dw-resta'),/Coincide/);
    retiro=3000;
    await volver();
    await q.waitForFunction(()=>document.querySelector('#dw-total').textContent.includes('7,000'));
    assert.equal(await conteo.inputValue(),'10000');
    assert.match(await q.innerText('#dw-resta'),/\+3,000 sats/);
    assert.ok(await q.locator('#dw-conteo:focus').count());
    await conteo.fill('7000');
    assert.match(await q.innerText('#dw-resta'),/Coincide/);
    await q.keyboard.press('Escape');
    await q.waitForFunction(()=>!document.querySelector('#dw-conteo').value);
    console.log('308 · La conciliación espera el historial completo y se actualiza al volver');
  }finally{await parcial.cerrar();}
}finally{s.parar();await b.close();}
