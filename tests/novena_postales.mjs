import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { servidor,pagina } from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
const guardadas=[];
try {
  for(const width of [1100,360]) {
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:820,muestra:true,lector:width===360,
      efectos:'ninguno',tema:width===360?'claro':'oscuro',config:width===360?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(20000);
    await abrir();
    await p.click('#pestanas [data-pestana=historia]');
    await p.click('#dh-anuario');
    await p.click('#an-tab-familia');
    assert.equal(await p.locator('#an-postales').count(),1);
    await p.click('#an-postales');
    const d=p.locator('#d-postales');
    for(let i=0;i<3;i++){
      await p.locator('#po-motivos button').nth(i).click();
      // (462) Son fotos del valle: lo que se guarda no lleva letras, cifras ni nada de quien mira.
      assert.equal(await d.locator('#po-arte .po-foto').count(),1);
      assert.equal((await p.locator('#po-arte').textContent()).trim(),'');
      assert.doesNotMatch(await p.getAttribute('#po-arte','aria-label'),/\d|sats|BTC|Luna|Ana\b/);
      const promesa=p.waitForEvent('download');
      await p.click('#po-guardar');
      const file=await promesa;
      const jpg=await readFile(await file.path());
      assert.match(file.suggestedFilename(),/^valle-[a-z]+\.jpg$/);
      assert.equal(jpg.subarray(0,3).toString('hex'),'ffd8ff');
      assert.ok(jpg.length>60000,'La foto llega entera: '+jpg.length);
      assert.doesNotMatch(jpg.toString('latin1'),/Exif|http:|sats|Luna/);
      if(width===1100) guardadas[i]=jpg;
      else assert.ok(jpg.equals(guardadas[i]),'La misma postal para todos');
      assert.ok(await d.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
      await foto('postal-'+i+'-'+width);
    }
    assert.equal(new Set(guardadas.map(g=>g.toString('base64'))).size,3);
    await p.keyboard.press('Escape');
    await p.waitForSelector('#an-postales:focus');
    // El foco vuelve antes del evento close que libera la foto y su URL.
    await p.waitForSelector('#po-arte .po-foto',{state:'detached'});
    assert.equal(await p.getAttribute('#po-guardar','href'),null);
    await p.click('#an-cerrar');
    await cerrar();
    console.log('OK · postales',width);
  }
} finally { await b.close();s.parar() }
