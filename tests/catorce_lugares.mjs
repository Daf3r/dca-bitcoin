import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width:390,muestra:true,dia:'2026-12-14',tema:'oscuro'});
  await abrir();
  await p.click('#t-ruta');
  await p.click('#ru-cumbres');
  await p.locator('[data-editar="personal"]').waitFor();
  for(const [tipo,refugio] of [['personal','observatorio'],['familia','cabana']]){
    const portada=p.locator(`[data-cumbre="${tipo}"] .cm-portada`);
    assert.equal(await portada.locator('.cm-'+refugio).count(),1);
    assert.equal(await portada.locator('.cm-hito').count(),0);
  }
  await p.click('[data-editar="personal"]');
  assert.equal(await p.locator('#cm-lugares svg[aria-hidden=true][focusable=false]').count(),4);
  const meta='Ruta privada 349';
  await p.fill('#cm-nombre',meta);
  await p.fill('#cm-sats','1520000');
  for(const lugar of ['pinar','estacion','mirador','lago']){
    await p.check('#cm-lugares [value="'+lugar+'"]');
    await p.waitForSelector('#cm-muestra [data-paraje="'+lugar+'"]');
    assert.equal(await p.locator('#cm-muestra svg').first().evaluate((e,n)=>e.outerHTML.includes(n),meta),false);
    await p.locator('#cm-muestra').scrollIntoViewIfNeeded();
    await foto('292-'+lugar);
  }
  const filas=()=>p.locator('#cm-lugares input').evaluateAll(es=>new Set(es.map(e=>e.getBoundingClientRect().top)).size);
  assert.equal(await filas(),1);
  await p.setViewportSize({width:320,height:702});
  assert.equal(await filas(),2);
  assert.ok(await p.locator('#cm-editor').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await p.setViewportSize({width:390,height:844});
  // El editor muestra el mismo lago que la ficha. Retener la respuesta
  // para comprobar que no confundimos la vista previa con la meta guardada.
  const t=p.locator('article[data-cumbre="personal"]');
  let soltar;
  const espera=new Promise(resolve=>{soltar=resolve;});
  await p.route('**/api/yo/meta',async r=>{await espera;await r.continue();},{times:1});
  const peticion=p.waitForRequest(r=>r.url().endsWith('/api/yo/meta')&&r.method()==='PUT');
  await p.click('#cm-guardar');
  try{
    assert.equal((await peticion).postDataJSON().meta.lugar,'lago');
    assert.ok(await p.isVisible('#cm-muestra [data-paraje="lago"]')&&!await t.isVisible());
  }finally{soltar();}
  await t.locator('.cm-vista [data-paraje="lago"]').waitFor();
  assert.equal(await t.locator('h3').textContent(),meta);
  assert.match(await t.innerText(),/lago/i);
  assert.ok(await t.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  assert.equal(await p.evaluate(n=>['#montana','#d-privado','#escena'].some(x=>document.querySelector(x)?.outerHTML.includes(n)),meta),false);
  await p.click('[data-editar=personal]');
  assert.ok(await p.isChecked('#cm-lugares [value=lago]'));
  await p.fill('#cm-sats','1020000');
  await p.click('#cm-guardar');
  await t.locator('.cm-hito').waitFor();
  assert.match(await t.innerText(),/lago/i);
  await foto('292-llegada');
  await cerrar();
  console.log('292 · los cuatro lugares cambian la escena y el nombre queda fuera del paisaje');
}finally{s.parar();await b.close();}
