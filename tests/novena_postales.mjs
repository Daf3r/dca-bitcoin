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
      assert.equal(await d.locator('.andar').count(),3);
      const promesa=p.waitForEvent('download');
      await p.click('#po-guardar');
      const file=await promesa;
      const svg=await readFile(await file.path(),'utf8');
      assert.match(file.suggestedFilename(),/^valle-[a-z]+\.svg$/);
      assert.doesNotMatch(svg,/<text|<script|<foreignObject|<image|<title|href=|onload|sats|BTC|Luna|Ana\b|2026|iniciales/i);
      assert.match(svg,/xmlns="http:\/\/www.w3.org\/2000\/svg"/);
      assert.ok(await p.evaluate(txt=>!new DOMParser().parseFromString(txt,'image/svg+xml').querySelector('parsererror'),svg));
      if(width===1100) guardadas[i]=svg;
      else assert.equal(svg,guardadas[i]);
      assert.ok(await d.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
      await foto('postal-'+i+'-'+width);
    }
    assert.equal(new Set(guardadas).size,3);
    await p.keyboard.press('Escape');
    await p.waitForSelector('#an-postales:focus');
    // El foco vuelve antes del evento close que libera el SVG y su URL.
    await p.waitForSelector('#po-arte svg',{state:'detached'});
    assert.equal(await p.getAttribute('#po-guardar','href'),null);
    await p.click('#an-cerrar');
    await cerrar();
    console.log('OK · postales',width);
  }
} finally { await b.close();s.parar() }
