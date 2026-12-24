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
    await p.click('#pestanas [data-pestana=historia]');
    const lista=p.locator('#dh-medallas');
    await p.waitForSelector('#dh-medallas .ganada');
    assert.equal(await lista.locator('section').count(),2);
    assert.equal(await lista.locator('.bloq button').count(),0);
    assert.ok(await lista.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    // 487 · El taller: la más adelantada está en el atril, con el paso de su talla, y se puede mirar la otra.
    await p.locator('#vi-taller').evaluate(el=>el.scrollIntoView({block:'center'}));
    const taller=()=>p.evaluate(()=>({nombre:document.getElementById('vi-nombre').textContent,paso:document.getElementById('vi-paso').textContent,
      pieza:document.querySelector('#vi-pieza .med').getAttribute('class'),puesta:document.querySelector('#vi-elige [aria-pressed=true]').textContent,
      cabe:document.getElementById('vi-taller').scrollWidth<=document.getElementById('vi-taller').clientWidth+1}));
    const uno=await taller();
    assert.ok(uno.cabe&&uno.puesta===uno.nombre&&/foto-tallada-[ct]\d+ .*talla-[0-4]/.test(uno.pieza),JSON.stringify(uno));
    assert.match(uno.paso,width===320?/\. Faltan? \d+ (compras?|mes(es)?)\.$/:/\. Te faltan? \d+ (compras?|mes(es)?)\.$/);
    await foto('taller-'+width);
    await p.click('#vi-elige [aria-pressed=false]');
    const dos=await taller();
    assert.ok(dos.nombre!==uno.nombre&&dos.puesta===dos.nombre&&dos.pieza!==uno.pieza,JSON.stringify(dos));
    await p.locator('#dh-vitrina').evaluate(el=>el.scrollIntoView({block:'start'}));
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
