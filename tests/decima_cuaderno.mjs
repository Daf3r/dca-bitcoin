import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(), s=await servidor('portafolio');
try {
  const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width:360,height:800,muestra:true,hora:'13.25'});
  p.setDefaultTimeout(30000);
  await abrir();
  const luz=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('libro.fauna.luz')));
  await p.evaluate(()=>{
    localStorage.setItem('libro.fauna.vistas',JSON.stringify({gato:'2026-01-15',rana:'2026-05-08'}));
    localStorage.setItem('libro.fauna.luz',JSON.stringify({rana:{fecha:'2026-05-08',minuto:1440},gato:{fecha:'2026-01-16',minuto:0}}));
  });
  await p.click('#m-fauna[data-visita=bandada]');
  for(const id of ['gato','rana']){
    await p.click('[data-especie='+id+']');
    assert.match(await p.innerText('#fa-desc'),/2026/);
    assert.equal(await p.isVisible('#fa-luz'),false);
  }
  assert.equal((await luz()).bandada,undefined);
  await p.click('[data-especie=bandada]');
  await p.click('#fa-marca');
  assert.deepEqual(await luz(),{bandada:{fecha:'2026-03-10',minuto:795}});
  await foto('campo');
  await p.evaluate(()=>window.libroCielo.fijarHora(21));
  await p.waitForSelector('[data-especie=buho][data-ahora]');
  assert.match(await p.innerText('#fa-luz'),/13:15 · Época seca/);
  await p.keyboard.press('Escape');
  await p.emulateMedia({reducedMotion:'reduce'});
  await abrir();
  await p.click('#m-fauna');
  assert.match(await p.innerText('#fa-luz'),/13:15 · Época seca/);
  await p.click('#fa-marca');
  assert.deepEqual(await luz(),null);
  await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new Error('Privado')}});
  await p.click('#fa-marca');
  assert.match(await p.innerText('#fa-aviso'),/visita/);
  await p.keyboard.press('Escape');
  await p.click('#m-fauna');
  assert.match(await p.innerText('#fa-luz'),/13:15/);
  assert.ok(await p.locator('#fa-hoja').evaluate(e=>e.scrollWidth<=e.clientWidth));
  await cerrar();
  console.log('OK · Cuaderno, fecha anterior, luz del valle, cambios de hora, borrado y almacenamiento bloqueado');
} finally {await b.close();s.parar()}
