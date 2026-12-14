import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(), dia='2026-12-14';
const s=await servidor('portafolio');
try {
  for (const width of [390,1280,320]) {
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,muestra:true,dia,hora:15,tema:width===390?'oscuro':'claro'});
    await p.clock.setFixedTime(new Date(dia+'T18:00:00Z'));
    await abrir();
    const cierre=p.locator('#balance-mes');
    await p.evaluate(()=>document.getElementById('tramo').scrollIntoView());
    await cierre.waitFor();
    await p.waitForFunction(()=>document.querySelector('#bm-valor')?.textContent.includes('$'));
    assert.match(await cierre.innerText(),/Diciembre 2026/);
    const portada=p.locator('#bm-abrir');
    assert.ok((await cierre.boundingBox()).height<=110,'el cierre ocupa un renglón de la página antes de entrar');
    assert.ok(await p.locator('#bm-calendario').isVisible(),'se puede entrar directo al calendario');
    assert.ok(await p.locator('#bm-cuentas').isHidden());
    assert.ok(await p.locator('#bm-sello svg').isVisible());
    await portada.press('Enter');
    assert.equal(await portada.getAttribute('aria-expanded'),'true');
    assert.ok(await p.locator('#bm-cuentas').isVisible());
    assert.equal(await p.getAttribute('#bm-despues','aria-disabled'),'true');
    await p.click('#bm-antes');
    await p.waitForFunction(()=>document.getElementById('bm-titulo').textContent==='Noviembre 2026');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'bm-antes');
    assert.match(await cierre.innerText(),/Precio/);
    assert.match(await cierre.innerText(),/Aportes/);
    assert.match(await cierre.innerText(),/Salidas/);
    await p.evaluate(()=>window.scrollBy({top:document.getElementById('balance-mes').getBoundingClientRect().top-(innerWidth>980?138:62),behavior:'instant'}));
    assert.ok(await cierre.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await foto('288-'+width);
    await p.click('#bm-despues');
    await portada.press('Space');
    assert.equal(await portada.getAttribute('aria-expanded'),'false');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'bm-abrir');
    assert.ok(await p.locator('#bm-cuentas').isHidden());
    if(width===390){
      await p.click('#t-recibo');
      await p.waitForSelector('#cp-ref-est:not(:empty)');
      assert.match(await p.innerText('#cp-referencia'),/sats/);
      assert.match(await p.textContent('#cp-referencia'),/comisión/i);
      await foto('289-'+width);
      await p.click('#cp-cerrar');
      await p.click('#bm-calendario');
      assert.equal(await p.inputValue('#ob-inicio'),'2026-12-01');
      assert.equal(await p.inputValue('#ob-fin'),dia);
      assert.ok(await p.locator('#ob-actividad').isVisible());
      await p.click('#ob-dias [data-fecha="2026-12-01"]');
      assert.match(await p.innerText('#ob-dia'),/Adviento|Navidad|Encendido/i);
      await p.keyboard.press('ArrowRight');
      assert.equal(await p.getAttribute('#ob-dias button:focus','data-fecha'),'2026-12-02');
      await p.click('#ob-menu [data-ob="informe"]');
      assert.match(await p.innerText('#ob-balance'),/Precio/);
      await p.click('#ob-cerrar');
      assert.equal(await p.evaluate(()=>document.activeElement.id),'bm-calendario');
    }
    await cerrar();
    console.log('286, 288, 289 y 291 · cierre y observatorio',width);
  }
}finally{s.parar();await b.close();}
