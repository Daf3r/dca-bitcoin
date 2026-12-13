import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const width of [1152,390,320]) {
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:865,muestra:true,tema:width===390?'claro':'oscuro',
      lector:width===320,efectos:width===1152?'todos':'ninguno',config:width===320?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(25000);
    await abrir();
    await p.click('#res-historia');
    const lista=p.locator('#dh-medallas');
    await p.waitForSelector('#dh-medallas .ganada');
    assert.equal(await lista.locator('section').count(),2);
    assert.equal(await lista.locator('.bloq button').count(),0);
    assert.ok(await lista.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await p.locator('#dh-sec-medallas').evaluate(el=>el.scrollIntoView({block:'center'}));
    await foto('colecciones-'+width);
    for(const [serie,clave] of [['compras','c10'],['tiempo','t6']]) {
      const ficha=lista.locator(`[data-serie="${serie}"] [data-medalla="${clave}"]`);
      const fecha=await ficha.locator('small').innerText();
      await ficha.click();
      await p.waitForSelector('#d-medalla[open]');
      assert.ok((await p.textContent('#med-dia')).includes(fecha.slice(-4)));
      await p.click('#med-girar');
      assert.equal(await p.locator('#med-cielo.med-vuelta .med-sello').count(),1);
      assert.equal(await p.getAttribute('#med-girar','aria-pressed'),'true');
      await foto('reverso-'+serie+'-'+width);
      await p.click('#med-ok');
      await p.waitForSelector(`#dh-medallas [data-medalla="${clave}"]:focus`);
    }
    await cerrar();
    console.log('OK · colecciones',width);
  }
} finally { await b.close();s.parar(); }
