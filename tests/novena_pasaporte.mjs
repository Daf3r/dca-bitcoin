import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { pagina, servidor } from './segunda_base.mjs';
import { archivarSellos, sellosSemana } from '../app/static/lib.js';

// Un cambio de año a mitad de semana nunca divide un sello ni incorpora ventas.
const items = [
  {id:1,fecha:'2025-12-30',sats:51,satsAcum:51},
  {id:2,fecha:'2026-01-01',sats:14,satsAcum:65},
  {id:3,fecha:'2026-01-03',tipo:'venta',sats:3,satsAcum:62},
  {id:4,fecha:'2026-01-06',sats:11,satsAcum:73},
];
const ss=archivarSellos(sellosSemana(items,'2026-01-09'),items);
assert.deepEqual(ss.map(s=>[s.periodo,s.compras.map(c=>c.id)]),[['2025-4',[1,2]],['2026-1',[4]]]);
assert.deepEqual(archivarSellos([],[]),[]);

const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for (const width of [1180,390,320]) {
    const lector=width===320;
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:840,muestra:true,lector,tema:width===390?'claro':'oscuro',
      efectos:'ninguno',config:lector?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(25000);
    await abrir();
    await p.click('#pestanas [data-pestana=historia]');
    await p.click('#dh-pas-caja summary');
    const sellos=p.locator('#dh-pasaporte button');
    assert.equal(await sellos.count(),24);
    await p.evaluate(axe.source);
    const revisarNombres=async()=>{
      const problemas=await p.evaluate(async()=>(await axe.run(document.querySelector('#dh-pas-caja'),{
        runOnly:{type:'rule',values:['label-content-name-mismatch','button-name','aria-valid-attr-value']},
        resultTypes:['violations'],
      })).violations.map(v=>[v.id,v.nodes[0].target]));
      assert.deepEqual(problemas,[]);
      const primero=sellos.first();
      const texto=(await primero.locator('b,small').allTextContents()).join(' ');
      assert.equal(await p.getByRole('button',{name:texto,exact:true}).count(),1);
      const detalle=await primero.evaluate(e=>document.getElementById(e.getAttribute('aria-describedby'))?.textContent);
      assert.match(detalle,/Sello n.º \d+.*\d+ compras?.*Saldo al cierre.*sats/);
    };
    await revisarNombres();
    await p.click('#dh-pas-mas');
    assert.equal(await sellos.count(),48);
    assert.equal(await sellos.nth(24).evaluate(e=>e===document.activeElement),true);
    await p.click('#pas-ant');
    const periodo=await p.inputValue('#pas-periodo');
    assert.ok(periodo);
    assert.ok(await sellos.count()<=14);
    await revisarNombres();
    await p.locator('#dh-pas-caja').evaluate(e=>e.scrollIntoView({block:'center'}));
    await foto('calendario-'+width);
    const sello=sellos.nth(1);
    const fecha=await sello.locator('b').innerText();
    await sello.click();
    await p.waitForSelector('#d-semana[open]');
    assert.equal(await p.textContent('#pas-fecha'),fecha);
    await foto('semana-'+width);
    const compra=p.locator('#pas-compras button').first();
    await compra.click();
    await p.waitForSelector('#d-comp[open]');
    if(lector) assert.equal(await p.isVisible('#cp-editar'),false);
    await p.keyboard.press('Escape');
    await p.waitForSelector('#pas-compras button:focus');
    assert.equal(await p.textContent('#pas-fecha'),fecha);
    await p.keyboard.press('Escape');
    await p.waitForSelector('#dh-pasaporte button:focus');
    assert.equal(await sello.evaluate(e=>e===document.activeElement),true);
    assert.equal(await p.inputValue('#pas-periodo'),periodo);
    for(const id of ['#dh-pas-caja','#dh-pasaporte'])
      assert.ok(await p.locator(id).evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await p.selectOption('#pas-periodo','');
    assert.equal(await sellos.count(),24);
    await cerrar();
    console.log('OK · calendario y comprobante',width);
  }
} finally { await b.close();s.parar(); }
