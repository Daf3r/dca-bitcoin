// 241 a 246 · Lectura comparada con un libro ficticio, solo en memoria.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina,servidor} from './segunda_base.mjs';
import {usd,usdSigno,entero} from '../app/static/lib.js';

async function cargar(p,datos) {
  return p.evaluate(async datos=>{
    const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
    const {S}=await modulo('estado'),{pintar}=await modulo('pintar');
    Object.assign(S,datos);
    pintar({montana:true});
    const {R}=await modulo('estado');
    return {total:R.total,realizada:R.realizada,gan:R.gan,inv:R.inv};
  },datos);
}
async function revisar(p,selector){
  assert.ok(await p.locator(selector).isVisible(),selector);
  const estado=await p.locator(selector).evaluate(async e=>{
    const errores=await axe.run(e,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
    return {axe:errores.violations.map(r=>[r.id,r.nodes.map(n=>n.target)]),pagina:document.documentElement.scrollWidth>innerWidth+1,
      seccion:e.scrollWidth>e.clientWidth+1,datos:/NaN|Infinity|undefined/.test(e.textContent)};
  });
  assert.deepEqual(estado,{axe:[],pagina:false,seccion:false,datos:false},selector);
}
const compra=(id,fecha,monto,sats,tipo='compra')=>({id,fecha,tipo,monto,sats,precio:1e8*monto/sats,destino:'exchange',extra:0,nota:''});
const libro=[
  compra(1,'2025-12-17',480,960000),compra(2,'2026-01-12',210,350000),
  compra(3,'2026-03-09',140,400000),compra(4,'2026-04-07',42,80000,'venta'),
  compra(5,'2026-10-10',.01,20),compra(6,'2026-12-11',175,302000),
];
async function anual(p){
  const anio=p.locator('#anios details[data-anio="2026"]');
  const bars=anio.locator('.an-barras i');
  const alto=i=>bars.nth(i).evaluate(e=>Number(e.dataset.h));
  assert.equal(await bars.count(),12);
  assert.equal(await p.locator('#anios dd').count(),0);
  assert.equal(await p.getAttribute('#an-usd','aria-pressed'),'true');
  assert.equal(await alto(0),210/480);
  assert.equal(await alto(3),0);
  assert.equal(await p.locator('#anios .an-tope').count(),1);
  assert.equal(await p.locator('#anios .an-tope').getAttribute('data-mes'),'Dic');
  assert.ok(await bars.evaluateAll(es=>es.every(e=>{
    const r=e.getBoundingClientRect(),c=e.parentElement.getBoundingClientRect();
    return r.left>=c.left && r.right<=c.right;
  })));
  assert.ok(await alto(9)>0);
  assert.equal(await bars.nth(9).getAttribute('data-mes'),'Oct');
  assert.notEqual(await bars.nth(9).getAttribute('class'),await bars.nth(3).getAttribute('class'));
  await anio.locator('summary').press('Enter');
  await anio.locator('dd').last().waitFor();
  assert.equal(await anio.locator('dd').count(),12);
  assert.equal(await anio.locator('button[data-periodo="2026-04"]').count(),0);
  const oct=anio.locator('button[data-periodo="2026-10"]');
  assert.match(await oct.innerText(),/0.01/);
  assert.match(await oct.innerText(),/20 sats/);
  await p.locator('#an-sats').press('Space');
  assert.equal(await p.getAttribute('#an-sats','aria-pressed'),'true');
  assert.equal(await alto(0),350000/960000);
  assert.equal(await alto(2),400000/960000);
  assert.equal(await anio.evaluate(e=>e.open),true);
  await oct.focus();
  await cargar(p,{precio:52800});
  assert.ok(await oct.evaluate(e=>e===document.activeElement));
  assert.equal(await anio.evaluate(e=>e.open),true);
  await revisar(p,'#rep-anios');
  await anio.locator('summary').press('Enter');
  await anio.locator('dd').last().waitFor({state:'detached'});
}

const browser=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const width of [390,1360,320]){
    const {p,abrir,cerrar}=await pagina(browser,s.url,{width,height:width===320?665:914,muestra:true,
      tema:width===320?'claro':'oscuro',dia:'2026-12-13',lector:width===320,
      efectos:width===390?'todos':'ninguno',config:width===320?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(23000);
    try{
      await abrir();
      await p.evaluate(axe.source);
      const datos=await cargar(p,{compras:libro,traslados:[],precio:48000});
      await p.click('#pestanas [data-pestana="graficos"]');
      await anual(p);
      console.log('OK · lectura del libro',width,entero(libro.length),usd(datos.inv),usdSigno(datos.total));
    }finally{await cerrar()}
  }
}finally{await browser.close();s.parar()}
