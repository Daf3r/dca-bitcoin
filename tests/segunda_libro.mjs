// Pruebas de los capítulos 99–102. Base efímera con varios años.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { refugiosPorAnio } from '../app/static/lib.js';
import { pagina, servidor } from './segunda_base.mjs';

const ejemplo=[{fecha:'2024-12-01',satsAcum:29},{fecha:'2025-02-01',satsAcum:101},{fecha:'2025-02-01',satsAcum:68}];
assert.deepEqual(refugiosPorAnio(ejemplo,100).map(a=>[a.saldo,a.maximo,a.pasos.length]),[[29,29,1],[68,101,3]]);
assert.equal(refugiosPorAnio(ejemplo.slice(0,1),100)[0].fase,1);
assert.deepEqual(refugiosPorAnio([],100),[]);
const browser=await chromium.launch();
const srv=await servidor('mil');
try{
  const {p,abrir,foto,cerrar}=await pagina(browser,srv.url,{width:390,tema:'oscuro'});
  await abrir();
  await p.click('#t-ruta');
  await p.click('#ru-cumbres');
  await p.click('[data-editar="familia"]');
  await p.fill('#cm-nombre','Vistas del lago');
  await p.fill('#cm-sats','1000000');
  await p.click('#cm-guardar');
  const casa=p.locator('#cm-pareja [data-cumbre="familia"]');
  await casa.locator('.cm-botones button').first().click();
  await p.waitForSelector('.cm-lamina .caminata');
  await foto('99-llegada');
  await p.click('[data-saltar]');
  await casa.locator('summary').click();
  const select=casa.locator('.cm-archivo select');
  await select.waitFor();
  assert.ok(await select.locator('option').count()>1);
  await select.selectOption({index:0});
  await select.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  await foto('99-refugios');
  assert.ok(await casa.locator('dd').count()===2);
  await p.keyboard.press('Escape');
  await p.waitForSelector('#d-ruta',{state:'hidden'});
  assert.equal(await p.locator('#cm-pareja select').count(),0);
  console.log('99 · Archivo por año y celebración opcional');
  await cerrar();
}finally{srv.parar();await browser.close();}
