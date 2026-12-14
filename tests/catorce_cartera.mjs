import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(), dia='2026-12-14';
const s=await servidor('mil');
try {
  const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width:390,dia,tema:'oscuro'});
  await p.clock.setFixedTime(new Date(dia+'T18:00:00Z'));
  await abrir();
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
}finally{s.parar();await b.close();}
