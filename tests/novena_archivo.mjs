import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { archivoDiario } from '../app/static/lib.js';
import { servidor, pagina } from './segunda_base.mjs';
const historial=[
  {fecha:'2025-12-29',satsAcum:102000,sats:102000},
  {fecha:'2025-12-29',tipo:'venta',satsAcum:92000,sats:10000},
  {fecha:'2026-03-04',tipo:'venta',satsAcum:91000,sats:1000},
  {fecha:'2026-03-05',satsAcum:192000,sats:101000},
];
const jornadas=archivoDiario(historial,'2026-03-04');
assert.deepEqual(jornadas.map(j=>[j.fecha,j.cierre,j.entradas,j.salidas,j.hito]),
  [['2026-03-04',91000,0,1000,null],['2025-12-29',92000,102000,10000,100000]]);
assert.deepEqual(archivoDiario([]),[]);
const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for (const width of [1250,390,320]) {
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:860,lector:width===320,muestra:true,
      efectos:'ninguno',tema:width===390?'claro':'oscuro',config:width===320?{letra:'muy-grande'}:{}});
    await abrir();
    if(width<700) await p.click('#dia-abrir');
    const actual=await p.innerText('#t-diario');
    assert.equal(await p.locator('#ar-dias button').count(),0);
    await p.click('#dia-archivo');
    const d=p.locator('#d-archivo');
    assert.ok(await d.isVisible());
    const inicial=await p.inputValue('#ar-mes');
    assert.ok(await p.locator('#ar-mes option').count()>10);
    await p.click('#ar-antes');
    assert.notEqual(await p.inputValue('#ar-mes'),inicial);
    await p.locator('#ar-dias button').last().click();
    assert.equal(await p.locator('#ar-dias button[aria-pressed=true]').count(),1);
    assert.doesNotMatch(await d.innerText(),/\$|Luna|USD|SE BUSCAN|pronóstico/i);
    assert.ok(await d.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await foto('archivo-'+width);
    await p.click('#ar-despues');
    assert.equal(await p.inputValue('#ar-mes'),inicial);
    await p.keyboard.press('Escape');
    await p.waitForSelector('#dia-archivo:focus');
    await p.waitForSelector('#ar-dias button',{state:'detached'});
    assert.equal(await p.getAttribute('#ar-fecha','datetime'),null);
    assert.equal(await p.innerText('#t-diario'),actual);
    await cerrar();
    console.log('OK · archivo',width);
  }
} finally { await b.close();s.parar() }
